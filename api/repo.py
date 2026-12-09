"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(q, theme, area, category, indoor, after_id, size, include_hidden, hidden) → (목록, 전체 개수 또는 None)
  get_spot(spot_id, include_hidden) → 한 곳 또는 None
  list_by_categories(categories) / list_by_titles(titles) → 목록
  add_spot(row) / update_spot(spot_id, changes) → 한 줄 (없으면 None)
  upsert_spots(rows) → 넣은 개수
  list_favorites(user_id, before_id, size) → [(찜 번호, 관광지)] / has_favorite / add_favorite / remove_favorite
  list_trips(user_id, before_id, size) / add_trip(user_id, title, itinerary) / delete_trip(user_id, trip_id) → 지웠으면 True
  is_suspended(user_id) / consent_version(user_id) / set_consent(user_id, email, version) / list_users(q, before_no, size) / set_suspended(user_id, suspended)
  list_local(name) → 도감 목록 하나(sort 차례) / upsert_local(name, rows) → 넣은 개수

목록은 모두 커서 방식입니다: "마지막으로 받은 줄의 번호"를 주면 그다음 묶음을 돌려줍니다.
"""

import re
from datetime import datetime, timezone
from functools import lru_cache

from supabase import Client, create_client

from config import settings
from constants import LOCAL_TABLES, SIDE_CATEGORIES


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def clean_email_word(q: str) -> str:
    """이메일 검색어에는 @ . _ - 까지만 더 허용합니다."""
    return re.sub(r"[^0-9A-Za-z@._\-]", "", q).strip()[:50]


def clean_search_word(q: str) -> str:
    """검색어에서 필터 문법에 쓰이는 기호를 지웁니다. (검색어로 필터를 조작하지 못하게)"""
    return re.sub(r"[^0-9A-Za-z가-힣ㄱ-ㅎ·\- ]", "", q).strip()[:30]


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, q=None, theme=None, area=None, category=None, indoor=None,
                   after_id=None, size=20, include_hidden=False, hidden=None):
        """조건에 맞는 관광지를 번호(id) 작은 순으로 돌려줍니다. → (목록, 전체 개수)

        after_id 는 커서입니다. 주면 "그 번호 다음부터" size 개를 가져옵니다.
        쪽 번호(3쪽 = 앞의 40개를 건너뛰기)와 달리, 뒤로 갈수록 느려지지 않고
        중간에 줄이 더해지거나 빠져도 같은 줄을 두 번 주거나 건너뛰지 않습니다.
        전체 개수는 첫 묶음(after_id 없음)에서만 셉니다. 이어지는 묶음에서는 None 입니다.
        """
        first = after_id is None
        query = self.db.table("spots").select("*", count="exact" if first else None)
        word = clean_search_word(q) if q else ""
        if word:
            # 이름 또는 한 줄 소개에 검색어가 들어 있는 것 (* 는 "아무 글자")
            query = query.or_(f"title.ilike.*{word}*,one_liner.ilike.*{word}*")
        if theme:
            query = query.contains("theme_tags", [theme])
        if area:
            query = query.eq("area", area)
        if category:
            query = query.eq("category", category)
        elif not include_hidden:
            # 분류를 고르지 않았으면 편의 시설(숙소 · 병원 …)과 추천 식당은 뺍니다. 홈 추천과 AI 일정에 약국이 섞이면 안 되니까요.
            query = query.not_.in_("category", SIDE_CATEGORIES)
        if indoor is not None:
            query = query.eq("indoor", indoor)
        if not include_hidden:
            query = query.eq("hidden", False)   # 관리자 화면이 아니면 숨긴 곳은 빼고
        elif hidden is not None:
            query = query.eq("hidden", hidden)
        if not first:
            query = query.gt("id", after_id)
        result = query.order("id").limit(size).execute()
        return result.data, (result.count or 0) if first else None

    def list_by_categories(self, categories: list[str], limit: int = 500) -> list[dict]:
        """주어진 분류에 드는 곳을 모두 돌려줍니다(숨긴 곳 제외). 근처 추천 식당의 후보를 받을 때 씁니다."""
        result = (self.db.table("spots").select("*").in_("category", categories)
                  .eq("hidden", False).order("id").limit(limit).execute())
        return result.data

    def list_by_titles(self, titles: list[str]) -> list[dict]:
        """이름이 정확히 같은 곳들(숨긴 곳 제외). 기업 주제의 외국인용 소개가 고른 곳의 사진 · 번호를 찾을 때 씁니다."""
        if not titles:
            return []
        result = self.db.table("spots").select("*").in_("title", titles).eq("hidden", False).order("id").execute()
        return result.data

    def get_spot(self, spot_id: int, include_hidden=False):
        query = self.db.table("spots").select("*").eq("id", spot_id)
        if not include_hidden:
            query = query.eq("hidden", False)
        result = query.limit(1).execute()
        return result.data[0] if result.data else None

    def add_spot(self, row: dict):
        return self.db.table("spots").insert(row).execute().data[0]

    def update_spot(self, spot_id: int, changes: dict):
        """고친 뒤의 한 줄을 돌려줍니다. 없는 번호면 None."""
        result = self.db.table("spots").update(changes).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    def upsert_spots(self, rows: list[dict]) -> int:
        """같은 원본(source, source_id)이 이미 있으면 고치고, 없으면 새로 넣습니다."""
        if not rows:
            return 0
        result = self.db.table("spots").upsert(rows, on_conflict="source,source_id").execute()
        return len(result.data)

    # ---------- 도감(탐라아라길) ----------
    def list_local(self, name: str) -> list[dict]:
        """도감 목록 하나(flowers · drinks · products · shops · breweries)를 적어 둔 차례(sort)대로."""
        return self.db.table(LOCAL_TABLES[name]).select("*").order("sort").execute().data

    def upsert_local(self, name: str, rows: list[dict]) -> int:
        """같은 id 가 있으면 고치고, 없으면 새로 넣습니다."""
        if not rows:
            return 0
        return len(self.db.table(LOCAL_TABLES[name]).upsert(rows, on_conflict="id").execute().data)

    def add_local(self, name: str, row: dict) -> dict:
        return self.db.table(LOCAL_TABLES[name]).insert(row).execute().data[0]

    def update_local(self, name: str, row_id: str, changes: dict):
        """없는 id 면 None."""
        result = self.db.table(LOCAL_TABLES[name]).update(changes).eq("id", row_id).execute()
        return result.data[0] if result.data else None

    # ---------- 찜 ----------
    def list_favorites(self, user_id: str, before_id=None, size=20):
        """최근에 찜한 순. → [(찜 번호, 관광지), ...]  before_id 는 커서(그 번호보다 먼저 찜한 것부터)."""
        # favorites 와 연결된 spots 를 한 번에 가져옵니다. 숨긴 곳은 뺍니다(!inner = 짝이 있는 것만).
        query = (
            self.db.table("favorites")
            .select("id, spots!inner(*)")
            .eq("user_id", user_id)
            .eq("spots.hidden", False)
        )
        if before_id is not None:
            query = query.lt("id", before_id)
        result = query.order("id", desc=True).limit(size).execute()
        return [(row["id"], row["spots"]) for row in result.data if row.get("spots")]

    def has_favorite(self, user_id: str, spot_id: int) -> bool:
        """이 한 곳을 찜했는가. 목록이 나뉘어 오므로 화면이 목록을 다 받아 찾지 않게 따로 묻습니다."""
        result = (
            self.db.table("favorites").select("spot_id").eq("user_id", user_id).eq("spot_id", spot_id).limit(1).execute()
        )
        return bool(result.data)

    def add_favorite(self, user_id: str, spot_id: int) -> None:
        self.db.table("favorites").upsert(
            {"user_id": user_id, "spot_id": spot_id}, on_conflict="user_id,spot_id"
        ).execute()

    def remove_favorite(self, user_id: str, spot_id: int) -> None:
        self.db.table("favorites").delete().eq("user_id", user_id).eq("spot_id", spot_id).execute()

    # ---------- 저장한 일정 ----------
    # 모든 질의에 user_id 조건을 붙입니다. 서버는 비밀 키로 접속해 RLS 를 건너뛰므로,
    # "내 것만" 보이게 하는 책임은 이 조건에 있습니다.
    def list_trips(self, user_id: str, before_id=None, size=20):
        """최근에 저장한 순. before_id 는 커서(그 번호보다 먼저 저장한 것부터)."""
        query = self.db.table("trips").select("id, title, itinerary, created_at").eq("user_id", user_id)
        if before_id is not None:
            query = query.lt("id", before_id)
        return query.order("id", desc=True).limit(size).execute().data

    def add_trip(self, user_id: str, title: str, itinerary: list[dict]):
        result = (
            self.db.table("trips")
            .insert({"user_id": user_id, "title": title, "itinerary": itinerary})
            .execute()
        )
        row = result.data[0]
        return {k: row[k] for k in ("id", "title", "itinerary", "created_at")}

    def delete_trip(self, user_id: str, trip_id: int) -> bool:
        """지웠으면 True. 내 일정이 아니거나 없으면 False."""
        result = self.db.table("trips").delete().eq("user_id", user_id).eq("id", trip_id).execute()
        return bool(result.data)

    # ---------- 사용자 (이용 정지 · 관리자 화면) ----------
    def is_suspended(self, user_id: str) -> bool:
        result = self.db.table("profiles").select("suspended").eq("id", user_id).limit(1).execute()
        return bool(result.data and result.data[0]["suspended"])

    def consent_version(self, user_id: str) -> str | None:
        """그 사람이 동의한 동의서의 판. 동의한 적이 없으면 None."""
        result = self.db.table("profiles").select("consent_version").eq("id", user_id).limit(1).execute()
        return result.data[0]["consent_version"] if result.data else None

    def set_consent(self, user_id: str, email: str | None, version: str) -> None:
        """동의를 적습니다. 가입 트리거보다 먼저 불려도 되도록 없으면 한 줄을 만듭니다(upsert)."""
        row = {"id": user_id, "consent_version": version, "consented_at": datetime.now(timezone.utc).isoformat()}
        if email:
            row["email"] = email
        self.db.table("profiles").upsert(row, on_conflict="id").execute()

    def list_users(self, q=None, before_no=None, size=20):
        """최근에 가입한 순. 찜 수 · 일정 수는 admin_users 보기(view)가 한 번에 세어 줍니다."""
        query = self.db.table("admin_users").select("*")
        word = clean_email_word(q) if q else ""
        if word:
            query = query.ilike("email", f"*{word}*")
        if before_no is not None:
            query = query.lt("no", before_no)
        return query.order("no", desc=True).limit(size).execute().data

    def set_suspended(self, user_id: str, suspended: bool):
        """고친 뒤의 한 줄을 돌려줍니다. 없는 사용자면 None."""
        changed = self.db.table("profiles").update({"suspended": suspended}).eq("id", user_id).execute()
        if not changed.data:
            return None
        result = self.db.table("admin_users").select("*").eq("id", user_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- AI 사용량 ----------
    def add_ai_usage(self, row: dict) -> None:
        """일정 짜기 한 번을 한 줄로 적습니다. (요청 글 · 일정 내용 · 키는 적지 않습니다)"""
        self.db.table("ai_usage").insert(row).execute()

    def list_ai_usage(self, since: str, user_id: str | None = None, limit: int = 1000) -> list[dict]:
        """since(시각 글자) 뒤의 기록을 최근 것부터. user_id 를 주면 그 사람 것만."""
        query = (
            self.db.table("ai_usage")
            .select("user_id,mode,key_source,tokens_in,tokens_out,tokens_total,created_at")
            .gte("created_at", since)
        )
        if user_id:
            query = query.eq("user_id", user_id)
        return query.order("id", desc=True).limit(limit).execute().data

    def count_free_chats(self, user_id: str | None, client_hash: str | None = None) -> int:
        """서버 키로 챗봇을 쓴 횟수. 로그인한 사람은 user_id 로, 로그인하지 않은 사람은 client_hash(기기 표시)로 셉니다."""
        query = self.db.table("ai_usage").select("id", count="exact").eq("mode", "chat").eq("key_source", "server")
        query = query.eq("user_id", user_id) if user_id else query.is_("user_id", "null").eq("client_hash", client_hash)
        return query.limit(1).execute().count or 0

    def count_anonymous_chats_since(self, since: str) -> int:
        """since 뒤에 로그인하지 않은 사람이 서버 키로 쓴 챗봇 횟수. (하루 전체 한도를 지키는 데 씁니다)"""
        result = (
            self.db.table("ai_usage").select("id", count="exact")
            .eq("mode", "chat").eq("key_source", "server").is_("user_id", "null").gte("created_at", since)
            .limit(1).execute()
        )
        return result.count or 0

    def count_server_plans_since(self, since: str) -> int:
        """since 뒤에 서버 키(key_source=server)로 일정을 짠 횟수. (일정 AI 의 하루 전체 한도를 지키는 데 씁니다)"""
        result = (
            self.db.table("ai_usage").select("id", count="exact")
            .in_("mode", ["ai", "rule"]).eq("key_source", "server").gte("created_at", since)
            .limit(1).execute()
        )
        return result.count or 0

    def profile_emails(self, user_ids: list[str]) -> dict[str, str]:
        """사용자 번호 → 이메일. (사용량 표에 이름을 붙이는 데 씁니다)"""
        if not user_ids:
            return {}
        rows = self.db.table("profiles").select("id,email").in_("id", user_ids).execute().data
        return {row["id"]: row["email"] for row in rows}


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())


def get_optional_repo() -> SupabaseRepo | None:
    """DB 설정이 없으면 None. DB 가 없어도 돌아야 하는 주소(도감)가 씁니다.
    (배포 서버에 Supabase 키를 아직 넣지 않았을 때도 도감 화면이 나오게 — 그때는 파일 자료를 씁니다)"""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        return None
    return get_repo()
