"""관리자의 도감 관리(여섯 종류): 권한, 목록 · 검색 · 나눠 받기, 추가, 수정, 숨김."""

import pytest

import main
from repo import get_optional_repo
from tests.conftest import ADMIN, ALICE

KINDS = ["breweries", "drinks", "flowers", "products", "shops", "restaurants"]
NEW = {
    "breweries": {"name": "새 양조장", "area": "제주시", "town": "한림읍", "lat": 33.4, "lng": 126.3, "drinks": ["오메기술"]},
    "drinks": {"name": "새 술", "kind": "맑은 술(약주)", "pairing": ["빙떡"]},
    "flowers": {"name": "새 꽃", "months": [5, 4, 4], "aragil": ""},
    "products": {"name": "새 특산품", "kind": "과일", "months": [10, 11]},
    "shops": {"name": "새 시장", "area": "서귀포시", "lat": 33.25, "lng": 126.56, "kinds": ["과일"]},
    "restaurants": {"name": "새 식당", "area": "제주시", "lat": 33.5, "lng": 126.5, "dishes": ["국수"], "drinks": ["제주 소주"]},
}
base = lambda kind: f"/admin/dogam/{kind}"  # noqa: E731


def walk(client, path, **params):
    """next_cursor 가 null 이 될 때까지 따라가며 모든 묶음을 받습니다(화면의 '더 보기'와 같은 방식)."""
    pages, cursor = [], None
    while True:
        query = {**params, **({"cursor": cursor} if cursor is not None else {})}
        page = client.get(path, params=query).json()
        pages.append(page)
        cursor = page["next_cursor"]
        if cursor is None:
            return pages


# ---------------------------------------------------------------- 권한

def test_only_admin_can_use(client, login):
    assert client.get(base("breweries")).status_code == 401        # 로그인 안 함
    login(ALICE)
    for kind in KINDS:
        assert client.get(base(kind)).status_code == 403          # 관리자 아님 — 서버가 막아야 함
        assert client.post(base(kind), json=NEW[kind]).status_code == 403
    assert client.patch(base("drinks") + "/omegi", json={"hidden": True}).status_code == 403


def test_unknown_kind_and_no_delete(client, login):
    login(ADMIN)
    assert client.get(base("spots")).status_code == 404
    assert client.get(base("breweries") + "?size=1").json()["items"]
    first = client.get(base("breweries")).json()["items"][0]["id"]
    assert client.delete(f"{base('breweries')}/{first}").status_code == 405     # 지우는 주소는 없음


# ---------------------------------------------------------------- 여섯 종류 모두: 추가 · 수정 · 숨김 · 사용자 화면 반영

@pytest.mark.parametrize("kind", KINDS)
def test_create_update_hide_each_kind(client, login, repo, kind):
    main.app.dependency_overrides[get_optional_repo] = lambda: repo     # 사용자 화면도 같은 가짜 DB 를 읽게
    login(ADMIN)
    before = client.get(base(kind), params={"size": 50}).json()["total"]

    created = client.post(base(kind), json=NEW[kind])
    assert created.status_code == 201, created.text
    row = created.json()
    assert row["hidden"] is False and "-" in row["id"]                    # 손으로 넣은 줄의 id: 접두사-글자들
    assert client.get(base(kind), params={"size": 50}).json()["total"] == before + 1
    name = NEW[kind]["name"]
    assert row["id"] in [r["id"] for r in client.get(base(kind), params={"q": name}).json()["items"]]    # 이름으로 찾기

    changed = client.patch(f"{base(kind)}/{row['id']}", json={"name": name + "2"}).json()
    assert changed["name"] == name + "2" and changed["id"] == row["id"]

    public = lambda: [r["id"] for r in client.get("/topics/local").json()[kind]]  # noqa: E731
    assert row["id"] in public()
    client.patch(f"{base(kind)}/{row['id']}", json={"hidden": True})
    assert row["id"] not in public()                                                # 사용자 화면에서는 빠짐
    assert row["id"] in [r["id"] for r in client.get(base(kind), params={"hidden": True, "size": 50}).json()["items"]]
    client.patch(f"{base(kind)}/{row['id']}", json={"hidden": False})
    assert row["id"] in public()                                                    # 다시 보이기


def test_values_are_cleaned(client, login):
    login(ADMIN)
    flower = client.post(base("flowers"), json=NEW["flowers"]).json()
    assert flower["months"] == [4, 5] and flower["aragil"] is None      # 달은 정리, 빈 꽃술 이름은 null


# ---------------------------------------------------------------- 잘못된 입력

def test_rejects_bad_input(client, login):
    login(ADMIN)
    ok = NEW["breweries"]
    bad = [
        {**ok, "area": "서울"}, {**ok, "lat": 10}, {**ok, "lat": "x"}, {**ok, "name": ""}, {**ok, "name": " "},
        {**ok, "url": "javascript:x"}, {**ok, "drinks": "오메기술"}, {**ok, "drinks": [""]}, {**ok, "bogus": 1},
    ]
    for body in bad:
        assert client.post(base("breweries"), json=body).status_code == 422, body
    assert client.post(base("flowers"), json={"name": "꽃", "months": [13]}).status_code == 422
    assert client.post(base("flowers"), json={"name": "꽃"}).status_code == 422                 # 피는 달 필수
    first = client.get(base("breweries")).json()["items"][0]["id"]
    assert client.patch(f"{base('breweries')}/{first}", json={}).status_code == 400            # 고칠 칸 없음
    assert client.patch(f"{base('breweries')}/{first}", json={"note": None}).status_code == 422
    assert client.patch(f"{base('breweries')}/{first}", json={"sort": 3}).status_code == 422   # 차례는 못 바꿈
    assert client.patch(f"{base('breweries')}/{first}", json={"hidden": "yes"}).status_code == 422
    assert client.patch(f"{base('breweries')}/nope", json={"note": "x"}).status_code == 404


def test_edit_keeps_untouched_columns(client, login):
    """술의 profile · makers, 특산품의 uses · places 는 화면에서 안 고치므로 수정해도 남습니다."""
    login(ADMIN)
    omegi = next(d for d in client.get(base("drinks"), params={"size": 50}).json()["items"] if d["id"] == "omegi")
    assert omegi["makers"] and omegi["profile"]
    after = client.patch(f"{base('drinks')}/omegi", json={"taste": "새 맛 설명"}).json()
    assert after["taste"] == "새 맛 설명" and after["makers"] == omegi["makers"] and after["profile"] == omegi["profile"]
    tangerine = client.patch(f"{base('products')}/tangerine", json={"note": "고침"}).json()
    assert tangerine["uses"] and tangerine["places"]


# ---------------------------------------------------------------- 나눠 받기 · 검색 · 필터

def test_cursor_paging_has_no_overlap_or_gap(client, login, repo):
    login(ADMIN)
    total = len(repo.local["breweries"])
    pages = walk(client, base("breweries"), size=7)
    ids = [b["id"] for p in pages for b in p["items"]]
    assert [len(p["items"]) for p in pages] == [7, 7, total - 14]
    assert len(ids) == len(set(ids)) == total                       # 겹침 · 빠짐 없음
    assert pages[-1]["next_cursor"] is None and all(p["next_cursor"] is not None for p in pages[:-1])
    assert pages[0]["total"] == pages[1]["total"] == total


def test_size_limits(client, login):
    login(ADMIN)
    assert client.get(base("breweries"), params={"size": 0}).status_code == 422
    assert client.get(base("breweries"), params={"size": 51}).status_code == 422
    assert client.get(base("drinks"), params={"size": 50}).status_code == 200


def test_search_paging_and_filters_work_together(client, login, repo):
    login(ADMIN)
    assert client.get(base("breweries"), params={"q": "없는이름zzz"}).json() == {"items": [], "next_cursor": None, "total": 0}
    everything = client.get(base("breweries"), params={"q": "제주", "size": 50}).json()
    pages = walk(client, base("breweries"), q="제주", size=2)
    assert [b["id"] for p in pages for b in p["items"]] == [b["id"] for b in everything["items"]]
    assert pages[0]["total"] == everything["total"] > 2

    repo.update_local("breweries", pages[0]["items"][0]["id"], {"hidden": True})
    hidden_only = client.get(base("breweries"), params={"hidden": True, "size": 50}).json()
    visible_only = client.get(base("breweries"), params={"hidden": False, "size": 50}).json()
    assert [b["id"] for b in hidden_only["items"]] == [pages[0]["items"][0]["id"]]
    assert visible_only["total"] == len(repo.local["breweries"]) - 1
