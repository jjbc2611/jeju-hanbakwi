"""관리자만 쓰는 주소: 제주 술 도감 내용(양조장 · 제주 술 · 꽃 · 특산품 · 시장 · 음식점) 목록 · 검색 · 추가 · 수정 · 숨김.

주소는 /admin/dogam/{kind} 하나이고 kind 가 여섯 가지 중 하나입니다(칸 목록 · 검사는 services/admin_local.py 의 KINDS).
지우는 주소는 일부러 만들지 않았습니다. 술의 '만드는 곳' 카드와 양조장의 '빚는 술' 등이 이름으로 서로를 가리켜서,
지우면 연결이 끊깁니다. 숨기면(hidden) 사용자 화면에서만 빠지고, 언제든 다시 보이게 할 수 있습니다.
python -m tools.sync_local 을 다시 돌리면 파일 자료가 이 표를 덮어쓰니, 화면에서 고친 것을 남기려면 돌리지 마세요.
"""

from typing import Any

from fastapi import APIRouter, Body, Depends, HTTPException, Query

from auth import get_admin_user
from repo import get_repo
from services import admin_local

router = APIRouter(prefix="/admin/dogam", tags=["관리자"], dependencies=[Depends(get_admin_user)])


def _kind(kind: str) -> dict:
    if kind not in admin_local.KINDS:
        raise HTTPException(status_code=404, detail="알 수 없는 도감 종류입니다.")
    return admin_local.KINDS[kind]


def _clean(kind: str, body: dict, partial: bool) -> dict:
    try:
        return admin_local.clean(kind, body, partial)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e)) from e


def _shown(row: dict) -> dict:
    return {"hidden": False, **row}   # hidden 칸이 없는 줄도 같은 모양으로


@router.get("/{kind}")
def list_rows(
    kind: str,
    q: str | None = Query(default=None, max_length=50, description="이름 · 마을 · 안주 등 일부"),
    hidden: bool | None = Query(default=None, description="true = 숨긴 것만, false = 보이는 것만"),
    cursor: int | None = Query(default=None, ge=0),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    spec = _kind(kind)
    result = admin_local.page(repo.list_local(kind), q, spec["search"], hidden, cursor, size)
    return {**result, "items": [_shown(row) for row in result["items"]]}


@router.post("/{kind}", status_code=201)
def add_row(kind: str, body: dict[str, Any] = Body(...), repo=Depends(get_repo)):
    spec = _kind(kind)
    row = _clean(kind, body, partial=False)
    row.update({"id": admin_local.new_id(spec["prefix"]), "sort": admin_local.next_sort(repo.list_local(kind))})
    return _shown(repo.add_local(kind, row))


@router.patch("/{kind}/{row_id}")
def update_row(kind: str, row_id: str, body: dict[str, Any] = Body(...), repo=Depends(get_repo)):
    _kind(kind)
    if not body:
        raise HTTPException(status_code=400, detail="고칠 내용이 없습니다.")
    row = repo.update_local(kind, row_id, _clean(kind, body, partial=True))
    if row is None:
        raise HTTPException(status_code=404, detail="찾을 수 없습니다.")
    return _shown(row)
