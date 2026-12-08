"""관리자의 양조장 · 술 관리에 쓰는 작은 계산: 이름 검색, 숨김 걸러내기, 나눠 받기(커서), 새 id, 새 차례(sort)."""

import uuid

from services.paging import cut_page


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
