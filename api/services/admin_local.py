"""관리자의 도감 관리(양조장 · 제주 술 · 꽃 · 특산품 · 시장 · 음식점)에 쓰는 계산.

여섯 표가 같은 모양(id · sort · 이름 · 숨김)이라 칸 목록을 아래 KINDS 표에 적어 두고 한 벌의 코드로 다룹니다.
칸을 더하거나 길이 제한을 바꿀 때는 이 표만 고치면 됩니다. (화면의 칸 목록은 web/src/lib/localForm.ts)
고치지 않는 칸(술의 profile · makers, 특산품의 uses · places)은 표에 없어서 화면에서 수정해도 그대로 남습니다.
"""

import uuid
from typing import NamedTuple

from services.paging import cut_page

AREAS = ("제주시", "서귀포시")


class Spec(NamedTuple):
    key: str
    label: str
    type: str = "text"          # text · choice · float · list · months
    required: bool = False
    max: int = 0                # text: 글자 수, list: 개수
    choices: tuple = ()
    low: float = 0
    high: float = 0
    nullable: bool = False      # 빈 글이면 null 로 저장


LAT = dict(type="float", required=True, low=32.5, high=34.5)
LNG = dict(type="float", required=True, low=125.5, high=127.5)
AREA = dict(type="choice", choices=AREAS)

KINDS: dict[str, dict] = {
    "breweries": {
        "prefix": "brewery",
        "search": ("name", "town", "area", "address", "note", "drinks", "products"),
        "fields": [
            Spec("name", "이름", required=True, max=40),
            Spec("area", "지역", required=True, **AREA),
            Spec("town", "마을", max=40),
            Spec("lat", "위도", **LAT),
            Spec("lng", "경도", **LNG),
            Spec("drinks", "빚는 술", type="list", max=20),
            Spec("products", "대표 술", type="list", max=20),
            Spec("note", "소개", max=300),
            Spec("address", "주소", max=120),
            Spec("phone", "전화", max=30),
            Spec("url", "누리집", max=300),
            Spec("visit", "방문 안내", max=300),
            Spec("icon", "지도 그림", max=20),
        ],
    },
    "drinks": {
        "prefix": "drink",
        "search": ("name", "kind", "story", "taste", "pairing"),
        "fields": [
            Spec("name", "이름", required=True, max=40),
            Spec("kind", "분류", required=True, max=40),
            Spec("sool_group", "찾기 갈래", max=20),
            Spec("strength", "도수", max=60),
            Spec("taste", "맛", max=200),
            Spec("story", "이야기", max=500),
            Spec("pairing", "어울리는 안주", type="list", max=20),
            Spec("icon", "그림", max=20),
        ],
    },
    "flowers": {
        "prefix": "flower",
        "search": ("name", "aragil", "story"),
        "fields": [
            Spec("name", "이름", required=True, max=20),
            Spec("months", "피는 달", type="months", required=True),
            Spec("aragil", "꽃술 이름", max=40, nullable=True),
            Spec("story", "이야기", max=300),
        ],
    },
    "products": {
        "prefix": "product",
        "search": ("name", "kind", "area", "note", "regions"),
        "fields": [
            Spec("name", "이름", required=True, max=40),
            Spec("kind", "종류", required=True, max=20),
            Spec("area", "나는 곳", max=40),
            Spec("months", "제철 달", type="months", required=True),
            Spec("regions", "지도 지역", type="list", max=20),
            Spec("note", "소개", max=300),
        ],
    },
    "shops": {
        "prefix": "shop",
        "search": ("name", "area", "town", "kinds", "note"),
        "fields": [
            Spec("name", "이름", required=True, max=40),
            Spec("area", "지역", required=True, **AREA),
            Spec("town", "마을", max=40),
            Spec("lat", "위도", **LAT),
            Spec("lng", "경도", **LNG),
            Spec("days", "여는 날", max=40),
            Spec("kinds", "파는 종류", type="list", max=20),
            Spec("note", "소개", max=300),
        ],
    },
    "restaurants": {
        "prefix": "restaurant",
        "search": ("name", "kind", "town", "dishes", "drinks", "note"),
        "fields": [
            Spec("name", "이름", required=True, max=40),
            Spec("kind", "종류", max=20),
            Spec("area", "지역", required=True, **AREA),
            Spec("region", "지도 지역", max=20),
            Spec("town", "마을", max=40),
            Spec("lat", "위도", **LAT),
            Spec("lng", "경도", **LNG),
            Spec("dishes", "대표 음식", type="list", max=20),
            Spec("drinks", "어울리는 술", type="list", max=20),
            Spec("note", "소개", max=300),
        ],
    },
}


# ---------------------------------------------------------------- 검사 (틀리면 ValueError 한국어 문장)

def _check(spec: Spec, value):
    if spec.type == "float":
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError(f"{spec.label}은(는) 숫자로 적어 주세요.")
        if not spec.low <= value <= spec.high:
            raise ValueError(f"{spec.label}이(가) 제주 근처 범위({spec.low}~{spec.high})를 벗어났어요.")
        return float(value)
    if spec.type in ("list", "months"):
        if not isinstance(value, list):
            raise ValueError(f"{spec.label}은(는) 목록이어야 해요.")
        if spec.type == "months":
            if not all(isinstance(m, int) and not isinstance(m, bool) and 1 <= m <= 12 for m in value):
                raise ValueError(f"{spec.label}은(는) 1~12 사이의 달 숫자여야 해요.")
            return sorted(set(value))
        if len(value) > spec.max or not all(isinstance(i, str) and 0 < len(i.strip()) <= 60 for i in value):
            raise ValueError(f"{spec.label}은(는) 60자 이하의 항목 {spec.max}개까지, 빈 항목 없이 적어 주세요.")
        return [i.strip() for i in value]
    if not isinstance(value, str):
        raise ValueError(f"{spec.label}은(는) 글로 적어 주세요.")
    text = value.strip()
    if spec.type == "choice" and text not in spec.choices:
        raise ValueError(f"{spec.label}은(는) {' · '.join(spec.choices)} 중에서 골라 주세요.")
    if spec.max and len(text) > spec.max:
        raise ValueError(f"{spec.label}은(는) {spec.max}자까지 적을 수 있어요.")
    if spec.required and not text:
        raise ValueError(f"{spec.label}을(를) 적어 주세요.")
    if spec.key == "url" and text and not text.startswith(("http://", "https://")):
        raise ValueError("누리집 주소는 http:// 또는 https:// 로 시작해야 해요.")
    return (text or None) if spec.nullable else text


def _empty(spec: Spec):
    if spec.type in ("list", "months"):
        return []
    return None if spec.nullable else ""


def clean(kind: str, data: dict, partial: bool) -> dict:
    """본문을 검사해 저장할 값으로. partial=True(수정)면 보낸 칸만, False(추가)면 빠진 칸을 기본값으로 채웁니다."""
    specs = {spec.key: spec for spec in KINDS[kind]["fields"]}
    unknown = [key for key in data if key not in specs and key != "hidden"]
    if unknown:
        raise ValueError(f"고칠 수 없는 칸이에요: {', '.join(unknown)}")
    out: dict = {}
    for key, value in data.items():
        if key == "hidden":
            if not isinstance(value, bool):
                raise ValueError("숨김은 true 또는 false 여야 해요.")
            out[key] = value
        elif value is None:
            raise ValueError("빈 값(null)으로는 고칠 수 없습니다.")
        else:
            out[key] = _check(specs[key], value)
    if not partial:
        for key, spec in specs.items():
            if key not in out:
                if spec.required:
                    raise ValueError(f"{spec.label}을(를) 적어 주세요.")
                out[key] = _empty(spec)
        out.pop("hidden", None)   # 추가는 항상 보이는 채로
    return out


# ---------------------------------------------------------------- 목록 · 검색 · 나눠 받기

def search(rows: list[dict], q: str | None, fields: tuple[str, ...]) -> list[dict]:
    """q 가 지정한 칸 중 어디에든 들어 있는 줄만(대소문자 무시). q 가 없으면 전부."""
    word = (q or "").strip().lower()
    if not word:
        return rows
    return [row for row in rows if any(word in _text(row.get(field)) for field in fields)]


def _text(value) -> str:
    """목록 칸(술 이름들 등)도 한 줄 글로 바꿔 찾습니다."""
    if isinstance(value, list):
        return " ".join(str(item) for item in value).lower()
    return str(value or "").lower()


def new_id(prefix: str) -> str:
    """손으로 넣은 줄의 id. 파일 자료의 id(jeju-saemju 등)와 겹치지 않게 접두사를 붙입니다."""
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def next_sort(rows: list[dict]) -> int:
    """맨 뒤에 보이도록 지금 가장 큰 차례 + 1."""
    return max((row.get("sort", 0) for row in rows), default=0) + 1


def page(rows: list[dict], q: str | None, fields: tuple[str, ...], hidden: bool | None, cursor: int | None, size: int) -> dict:
    """검색 → 숨김 걸러내기 → 커서(마지막으로 받은 sort)보다 뒤 size 개. total 은 커서와 상관없이 조건에 맞는 전체 수.

    줄 수가 스무 개 안팎이라 DB 에서 다 읽어 여기서 나눕니다. rows 는 sort 순서여야 합니다(repo.list_local 이 그렇게 줍니다).
    """
    found = search(rows, q, fields)
    if hidden is not None:
        found = [row for row in found if bool(row.get("hidden")) == hidden]
    total = len(found)
    if cursor is not None:
        found = [row for row in found if row["sort"] > cursor]
    items, next_cursor = cut_page(found[: size + 1], size, lambda row: row["sort"])
    return {"items": items, "next_cursor": next_cursor, "total": total}
