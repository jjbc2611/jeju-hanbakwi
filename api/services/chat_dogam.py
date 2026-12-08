"""제주 술 도감(/dogam) 안내 챗봇. 이 홈페이지에 있는 내용(술 · 양조장 · 음식 짝 · 제철 · 구매처와 프로모션 · 탐라아라길)만 답합니다.

일반 여행 챗봇(chat_ai.py)과 달리 관광지 DB 가 아니라 도감 자료(topics.local_guide)를 도구로 읽습니다.
AI 가 자료에 없는 술 · 양조장 · 가게를 지어내지 않도록, 도구가 찾아 준 것만 말하게 하고
답에 이름이 나온 것만 도감 쪽으로 가는 링크(links)로 돌려줍니다.
"""

from services import topics
from services.chat_ai import converse

# 도감의 여섯 장. 링크의 주소이자 AI 에게 알려 줄 사이트 안내입니다. (web/src/lib/brand.ts 의 DOGAM.pages 와 같게 맞춥니다)
PAGES = {
    "mine": ("/dogam/mine", "나의 제주술", "색 · 맛 · 음식 · 전통으로 나에게 맞는 제주 술 찾기"),
    "aragil": ("/dogam/aragil", "탐라아라길", "탐라아라길 양조장의 꽃술 3종 · 푸드페어링 4종"),
    "season": ("/dogam/season", "제주알기", "달마다 피는 꽃과 제철 특산품"),
    "drinks": ("/dogam/drinks", "제주술도감", "제주 술을 갈래별로 보기"),
    "breweries": ("/dogam/breweries", "경험하기", "양조장 찾아가기(방문 · 체험 가능한 곳 표시)"),
    "table": ("/dogam/table", "즐기기", "축제 · 구매처와 프로모션 음식점 · 온라인 구매"),
}

SYSTEM_PROMPT = f"""너는 '제주 술 도감 · 탐라아라길' 홈페이지의 안내 챗봇이다. 이 홈페이지에 있는 내용만 안내한다.
홈페이지 구성(여섯 장):
{chr(10).join(f"- {name}: {line}" for _, name, line in PAGES.values())}
규칙:
- 제주 술, 양조장, 음식과의 어울림, 제철 꽃과 특산품, 구매처 · 프로모션 · 축제, 탐라아라길 이야기, 이 홈페이지 사용법만 답한다. 관련 없는 질문은 정중히 거절하고 도감 이야기로 돌린다.
- 술 · 양조장 · 가게 · 행사의 이름과 사실은 반드시 도구로 찾은 것만 말한다. 도구 결과에 없는 것은 지어내지 말고 "도감에는 아직 없어요"라고 답한다.
- 도구 결과에 dummy 가 true 이거나 이름에 '(예시)'가 있으면 "예시 자료예요"라고 꼭 밝힌다.
- 도수 · 가격 · 판매처 · 영업시간처럼 도구 결과에 없는 정보는 추측하지 않는다. 회사에 확인한 것만 말한다.
- 어떤 장에서 볼 수 있는지 알려 주면 좋다. 예: "경험하기 장에서 방문 가능한 양조장을 볼 수 있어요."
- 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않는다는 점을 술을 권할 때 가볍게 덧붙인다. 이 홈페이지는 학습용 결과물이며 공식 안내가 아니다.
- 도구는 한 번 답할 때 합쳐 3번 이내로 부른다.
- 답은 한국어 존댓말로, 최대 5문장 안에서 짧고 친절하게 쓴다. 목록이 필요하면 3개까지만.
- 개인정보나 비밀번호, API 키를 묻지 않는다."""

MAX_ITEMS = 5


def _match(keyword: str, *fields) -> bool:
    """keyword 가 비었으면 모두, 아니면 여러 칸 중 하나에라도 들어 있으면 참."""
    if not keyword:
        return True
    text = " ".join(str(f) for f in fields)
    return keyword.strip() in text


def _drink_brief(drink: dict) -> dict:
    return {
        "name": drink["name"], "kind": drink["kind"], "strength": drink.get("strength", ""), "taste": drink.get("taste", ""),
        "story": drink.get("story", "")[:140], "pairing": drink.get("pairing", []),
        "makers": [f'{m["name"]}({m["brewery"]}, {m.get("strength", "")})' for m in drink.get("makers", [])][:4],
    }


def ask_dogam(messages: list[dict], repo, get_weather_fn=None, api_key: str | None = None) -> tuple[str, list[dict], dict]:
    """대화(messages)를 도감 챗봇에게 보내 답을 받습니다. 돌려주는 값은 (답 글, 도감 링크들, 사용량)."""
    try:
        guide = topics.local_guide(topics.this_month(), repo)
    except Exception:   # DB 가 잠깐 안 돼도 파일 자료로 답합니다
        guide = topics.local_guide(topics.this_month(), None)
    # 도구가 찾아 준 것: 이름 → 링크. 답에 이름이 나온 것만 링크로 돌려줍니다.
    found: dict[str, dict] = {}

    def remember(name: str, page: str) -> None:
        found[name] = {"title": name, "href": PAGES[page][0]}

    def search_drinks(keyword: str = "") -> list[dict]:
        """제주 술(오메기술 · 고소리술 · 제주 맑은 술 · 제주 소주 · 감귤 술 …)을 찾는다. 이름 · 종류 · 맛 · 만드는 곳 낱말로 찾는다.

        Args:
            keyword: 술 이름이나 맛, 종류의 낱말. 예: 오메기, 소주, 달콤. 비우면 모든 술.
        """
        hits = [d for d in guide["drinks"] if _match(keyword, d["name"], d["kind"], d.get("taste", ""), d.get("story", ""), d.get("makers", []))]
        for d in hits[:MAX_ITEMS]:
            remember(d["name"], "drinks")
        return [_drink_brief(d) for d in hits[:MAX_ITEMS]]

    def search_breweries(keyword: str = "", area: str = "", visitable_only: bool = False) -> list[dict]:
        """제주 양조장을 찾는다. 이름 · 지역 · 빚는 술 낱말로 찾는다.

        Args:
            keyword: 양조장 이름이나 술 이름 낱말. 비우면 모두.
            area: 제주시 또는 서귀포시. 비우면 모두.
            visitable_only: 방문 · 체험(시음 · 술 빚기)이 가능한 양조장만 찾으려면 true
        """
        hits = [
            b for b in guide["breweries"]
            if _match(keyword, b["name"], b.get("drinks", []), b.get("products", []), b.get("note", ""))
            and (not area or b["area"] == area)
            and (not visitable_only or b.get("visit"))
        ]
        for b in hits[:MAX_ITEMS]:
            remember(b["name"], "breweries")
        return [
            {k: b.get(k, "") for k in ("name", "area", "town", "address", "phone", "url", "products", "visit", "note")}
            for b in hits[:MAX_ITEMS]
        ]

    def search_pairings(food: str = "", drink: str = "") -> list[dict]:
        """음식과 어울리는 제주 술(음식 짝)을 찾는다.

        Args:
            food: 음식 이름 낱말. 예: 옥돔, 흑돼지, 닭강정
            drink: 술 이름 낱말. 예: 오메기술
        """
        hits = [p for p in guide["pairings"] if _match(food, p["food"], p.get("food_group", "")) and _match(drink, p["drink"])]
        for p in hits[:MAX_ITEMS]:
            remember(p["food"], "mine")
        return [
            {"food": p["food"], "drink": p["drink"], "season": p.get("season", ""), "reason": p.get("reason", ""), "source": p.get("source", ""), "dummy": p.get("dummy", False)}
            for p in hits[:MAX_ITEMS]
        ]

    def search_places(keyword: str = "", kind: str = "") -> list[dict]:
        """제주 전통주를 사거나 맛볼 수 있는 곳을 찾는다. 구매처 · 프로모션 음식점 · 축제 · 온라인 사이트가 들어 있다.

        Args:
            keyword: 이름이나 술 이름 낱말. 비우면 모두.
            kind: 구매처, 프로모션(음식점), 축제, 온라인 중 하나. 비우면 모두.
        """
        enjoy = guide.get("enjoy") or {}
        rows: list[dict] = []
        for p in enjoy.get("promotions", []):
            label = "구매처" if p["kind"] == "구매처" else "프로모션"
            if _match(keyword, p["name"], p.get("drinks", []), p.get("offer", ""), p.get("town", "")) and (not kind or kind in (label, p["kind"])):
                rows.append({"type": p["kind"], "name": p["name"], "area": p.get("area", ""), "town": p.get("town", ""), "offer": p["offer"], "period": p["period"], "hours": p.get("hours", ""), "drinks": p.get("drinks", []), "dummy": p.get("dummy", False)})
        for f in enjoy.get("festivals", []):
            if _match(keyword, f["name"], f.get("summary", "")) and kind in ("", "축제"):
                rows.append({"type": "축제", "name": f["name"], "when": f["when"], "place": f["place"], "summary": f["summary"], "status": f.get("status", ""), "dummy": f.get("dummy", False)})
        for o in enjoy.get("online", []):
            if _match(keyword, o["name"], o.get("note", "")) and kind in ("", "온라인"):
                rows.append({"type": "온라인", "name": o["name"], "url": o.get("url", ""), "note": o["note"], "dummy": o.get("dummy", False)})
        for row in rows[:MAX_ITEMS]:
            remember(row["name"], "table")
        return rows[:MAX_ITEMS]

    def get_season(month: int = 0) -> dict:
        """그 달에 피는 꽃과 제철 특산품을 알려 준다.

        Args:
            month: 1~12. 0 이면 이번 달.
        """
        number = month if 1 <= month <= 12 else topics.this_month()
        data = topics.local_guide(number, None)
        flowers = [f for f in data["flowers"] if f["in_bloom"]]
        products = [p["name"] for p in data["products"] if p["in_season"]]
        for f in flowers:
            remember(f["name"], "season")
        return {"month": number, "flowers": [{"name": f["name"], "aragil": f.get("aragil", ""), "story": f["story"]} for f in flowers], "products_in_season": products[:8]}

    def get_company() -> dict:
        """탐라아라길 양조장 소개(이름의 뜻 · 역사 · 꽃술 3종과 푸드페어링 4종)를 알려 준다."""
        company = guide["company"]
        remember(company["name"], "aragil")
        return {k: company.get(k, "") for k in ("name", "where", "name_story", "history", "lineup", "confirm")}

    tools = {
        "search_drinks": search_drinks, "search_breweries": search_breweries, "search_pairings": search_pairings,
        "search_places": search_places, "get_season": get_season, "get_company": get_company,
    }

    def pick(reply: str) -> list[dict]:
        return [link for name, link in found.items() if name in reply][:4]

    return converse(messages, tools, SYSTEM_PROMPT, api_key, pick)
