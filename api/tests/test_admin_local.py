"""관리자의 양조장 · 제주 술 관리: 권한, 목록 · 검색 · 나눠 받기, 추가, 수정, 숨김."""

import main
from repo import get_optional_repo
from tests.conftest import ADMIN, ALICE

BREWERY = {"name": "새 양조장", "area": "제주시", "town": "한림읍", "lat": 33.4, "lng": 126.3, "drinks": ["오메기술"]}
DRINK = {"name": "새 술", "kind": "맑은 술(약주)", "pairing": ["빙떡"]}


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
    assert client.get("/admin/breweries").status_code == 401        # 로그인 안 함
    login(ALICE)
    assert client.get("/admin/breweries").status_code == 403        # 관리자 아님 — 메뉴만 숨기면 안 되고 서버가 막아야 함
    assert client.get("/admin/drinks").status_code == 403
    assert client.post("/admin/drinks", json=DRINK).status_code == 403
    assert client.patch("/admin/breweries/x", json={"hidden": True}).status_code == 403


def test_there_is_no_delete(client, login):
    """지우는 주소는 없습니다. 숨깁니다."""
    login(ADMIN)
    first = client.get("/admin/breweries").json()["items"][0]["id"]
    assert client.delete(f"/admin/breweries/{first}").status_code == 405
    assert client.delete("/admin/drinks/omegi").status_code == 405


# ---------------------------------------------------------------- 나눠 받기 · 검색

def test_cursor_paging_has_no_overlap_or_gap(client, login, repo):
    login(ADMIN)
    total = len(repo.local["breweries"])
    pages = walk(client, "/admin/breweries", size=7)
    ids = [b["id"] for p in pages for b in p["items"]]
    assert [len(p["items"]) for p in pages] == [7, 7, total - 14]
    assert len(ids) == len(set(ids)) == total                       # 겹침 · 빠짐 없음
    assert pages[-1]["next_cursor"] is None and all(p["next_cursor"] is not None for p in pages[:-1])
    assert pages[0]["total"] == pages[1]["total"] == total          # total 은 묶음마다 같은 전체 수


def test_size_limits(client, login):
    login(ADMIN)
    assert client.get("/admin/breweries", params={"size": 0}).status_code == 422
    assert client.get("/admin/breweries", params={"size": 51}).status_code == 422
    assert client.get("/admin/drinks", params={"size": 50}).status_code == 200


def test_search_paging_and_filters_work_together(client, login, repo):
    login(ADMIN)
    assert client.get("/admin/breweries", params={"q": "없는이름zzz"}).json() == {"items": [], "next_cursor": None, "total": 0}
    # 같은 검색어로 나눠 받아도 검색 결과 전체와 같다
    everything = client.get("/admin/breweries", params={"q": "제주", "size": 50}).json()
    pages = walk(client, "/admin/breweries", q="제주", size=2)
    assert [b["id"] for p in pages for b in p["items"]] == [b["id"] for b in everything["items"]]
    assert pages[0]["total"] == everything["total"] > 2

    repo.update_local("breweries", pages[0]["items"][0]["id"], {"hidden": True})
    hidden_only = client.get("/admin/breweries", params={"hidden": True, "size": 50}).json()
    visible_only = client.get("/admin/breweries", params={"hidden": False, "size": 50}).json()
    assert [b["id"] for b in hidden_only["items"]] == [pages[0]["items"][0]["id"]]
    assert visible_only["total"] == len(repo.local["breweries"]) - 1


# ---------------------------------------------------------------- 추가 · 수정 · 숨김

def test_brewery_create_update_hide_and_unhide(client, login, repo):
    main.app.dependency_overrides[get_optional_repo] = lambda: repo     # 사용자 화면도 같은 가짜 DB 를 읽게
    login(ADMIN)
    before = client.get("/admin/breweries", params={"size": 50}).json()["total"]

    created = client.post("/admin/breweries", json=BREWERY)
    assert created.status_code == 201
    new = created.json()
    assert new["id"].startswith("brewery-") and new["hidden"] is False
    assert client.get("/admin/breweries", params={"size": 50}).json()["total"] == before + 1
    assert new["id"] in [b["id"] for b in client.get("/admin/breweries", params={"q": "한림읍"}).json()["items"]]

    changed = client.patch(f"/admin/breweries/{new['id']}", json={"note": "고쳤어요", "phone": "064-000-0000"}).json()
    assert changed["note"] == "고쳤어요" and changed["name"] == "새 양조장"          # 보낸 칸만 바뀜

    public = lambda: [b["name"] for b in client.get("/topics/local").json()["breweries"]]  # noqa: E731
    assert "새 양조장" in public()
    client.patch(f"/admin/breweries/{new['id']}", json={"hidden": True})
    assert "새 양조장" not in public()                                                  # 사용자 화면에서는 빠짐
    assert new["id"] in [b["id"] for b in client.get("/admin/breweries", params={"hidden": True}).json()["items"]]  # 관리자 목록에는 있음
    client.patch(f"/admin/breweries/{new['id']}", json={"hidden": False})
    assert "새 양조장" in public()                                                      # 다시 보이기


def test_brewery_rejects_bad_input(client, login):
    login(ADMIN)
    assert client.post("/admin/breweries", json={**BREWERY, "area": "서울"}).status_code == 422      # 지역은 둘 중 하나
    assert client.post("/admin/breweries", json={**BREWERY, "lat": 10}).status_code == 422           # 제주 밖 좌표
    assert client.post("/admin/breweries", json={**BREWERY, "url": "javascript:x"}).status_code == 422
    assert client.post("/admin/breweries", json={**BREWERY, "name": ""}).status_code == 422          # 빈 이름
    first_id = client.get("/admin/breweries").json()["items"][0]["id"]
    assert client.patch(f"/admin/breweries/{first_id}", json={}).status_code == 400                  # 고칠 칸 없음
    assert client.patch(f"/admin/breweries/{first_id}", json={"note": None}).status_code == 422      # null 로는 못 고침
    assert client.patch("/admin/breweries/nope", json={"note": "x"}).status_code == 404


def test_drink_edit_keeps_profile_and_makers_and_hides(client, login, repo):
    main.app.dependency_overrides[get_optional_repo] = lambda: repo
    login(ADMIN)
    omegi = next(d for d in client.get("/admin/drinks", params={"size": 50}).json()["items"] if d["id"] == "omegi")
    assert omegi["makers"]                                                      # 만드는 곳 카드가 있는 술

    client.patch("/admin/drinks/omegi", json={"taste": "새 맛 설명"})
    after = next(d for d in client.get("/admin/drinks", params={"size": 50}).json()["items"] if d["id"] == "omegi")
    assert after["taste"] == "새 맛 설명" and after["makers"] == omegi["makers"]      # 수정해도 카드는 그대로

    new = client.post("/admin/drinks", json=DRINK).json()
    assert new["id"].startswith("drink-") and new["makers"] == []
    assert [d["id"] for d in client.get("/admin/drinks", params={"q": "빙떡"}).json()["items"]].count(new["id"]) == 1

    client.patch("/admin/drinks/omegi", json={"hidden": True})
    assert "omegi" not in [d["id"] for d in client.get("/topics/local").json()["drinks"]]
    client.patch("/admin/drinks/omegi", json={"hidden": False})
    assert "omegi" in [d["id"] for d in client.get("/topics/local").json()["drinks"]]
