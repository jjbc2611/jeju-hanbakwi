"""관리자만 쓰는 주소: 양조장 · 제주 술(도감 표) 목록 · 검색 · 추가 · 수정 · 삭제.

이 사이트의 주제(제주 술)의 본 자료라서 관리자가 직접 고칠 수 있게 했습니다.
여행지와 달리 '숨김' 칸이 없어 삭제 주소가 있습니다(화면이 한 번 더 물어봅니다).
python -m tools.sync_local 을 다시 돌리면 파일 자료가 이 표를 덮어쓰니, 화면에서 고친 것을 남기려면 돌리지 마세요.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Response

from auth import get_admin_user
from repo import get_repo
from schemas import (
    AdminBrewery, AdminBreweryPage, AdminDrink, AdminDrinkPage,
    BreweryCreate, BreweryPatch, DrinkCreate, DrinkPatch,
)
from services import admin_local

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(get_admin_user)])

BREWERY_FIELDS = ("name", "town", "area", "address", "note", "drinks", "products")
DRINK_FIELDS = ("name", "kind", "story", "taste", "pairing")


def _list(repo, table: str, q: str | None, fields: tuple[str, ...]) -> dict:
    items = admin_local.search(repo.list_local(table), q, fields)
    return {"items": items, "total": len(items)}


def _add(repo, table: str, prefix: str, body) -> dict:
    row = {**body.model_dump(), "id": admin_local.new_id(prefix), "sort": admin_local.next_sort(repo.list_local(table))}
    return repo.add_local(table, row)


def _patch(repo, table: str, row_id: str, body) -> dict:
    changes = body.model_dump(exclude_unset=True)   # 보낸 칸만
    if not changes:
        raise HTTPException(status_code=400, detail="고칠 내용이 없습니다.")
    if any(value is None for value in changes.values()):
        raise HTTPException(status_code=422, detail="빈 값(null)으로는 고칠 수 없습니다.")
    row = repo.update_local(table, row_id, changes)
    if row is None:
        raise HTTPException(status_code=404, detail="찾을 수 없습니다.")
    return row


def _delete(repo, table: str, row_id: str) -> Response:
    if not repo.delete_local(table, row_id):
        raise HTTPException(status_code=404, detail="찾을 수 없습니다.")
    return Response(status_code=204)


# ---------------------------------------------------------------- 양조장

@router.get("/breweries", response_model=AdminBreweryPage)
def list_breweries(q: str | None = Query(default=None, max_length=50, description="이름 · 마을 · 술 이름 일부"), repo=Depends(get_repo)):
    return _list(repo, "breweries", q, BREWERY_FIELDS)


@router.post("/breweries", response_model=AdminBrewery, status_code=201)
def add_brewery(body: BreweryCreate, repo=Depends(get_repo)):
    return _add(repo, "breweries", "brewery", body)


@router.patch("/breweries/{brewery_id}", response_model=AdminBrewery)
def update_brewery(brewery_id: str, body: BreweryPatch, repo=Depends(get_repo)):
    return _patch(repo, "breweries", brewery_id, body)


@router.delete("/breweries/{brewery_id}", status_code=204)
def delete_brewery(brewery_id: str, repo=Depends(get_repo)):
    return _delete(repo, "breweries", brewery_id)


# ---------------------------------------------------------------- 제주 술

@router.get("/drinks", response_model=AdminDrinkPage)
def list_drinks(q: str | None = Query(default=None, max_length=50, description="이름 · 분류 · 안주 일부"), repo=Depends(get_repo)):
    return _list(repo, "drinks", q, DRINK_FIELDS)


@router.post("/drinks", response_model=AdminDrink, status_code=201)
def add_drink(body: DrinkCreate, repo=Depends(get_repo)):
    return _add(repo, "drinks", "drink", body)


@router.patch("/drinks/{drink_id}", response_model=AdminDrink)
def update_drink(drink_id: str, body: DrinkPatch, repo=Depends(get_repo)):
    return _patch(repo, "drinks", drink_id, body)


@router.delete("/drinks/{drink_id}", status_code=204)
def delete_drink(drink_id: str, repo=Depends(get_repo)):
    return _delete(repo, "drinks", drink_id)
