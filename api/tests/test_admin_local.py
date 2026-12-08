"""관리자의 양조장 · 제주 술 관리: 권한, 목록 · 검색, 추가, 수정, 삭제."""

from tests.conftest import ADMIN, ALICE

BREWERY = {"name": "새 양조장", "area": "제주시", "town": "한림읍", "lat": 33.4, "lng": 126.3, "drinks": ["오메기술"]}
DRINK = {"name": "새 술", "kind": "맑은 술(약주)", "pairing": ["빙떡"]}


def test_only_admin_can_use(client, login):
    assert client.get("/admin/breweries").status_code == 401        # 로그인 안 함
    login(ALICE)
    assert client.get("/admin/breweries").status_code == 403        # 관리자 아님
    assert client.post("/admin/drinks", json=DRINK).status_code == 403
    assert client.delete("/admin/breweries/x").status_code == 403


def test_brewery_crud_and_search(client, login):
    login(ADMIN)
    first = client.get("/admin/breweries").json()
    assert first["total"] == len(first["items"]) > 0

    created = client.post("/admin/breweries", json=BREWERY)
    assert created.status_code == 201
    new = created.json()
    assert new["id"].startswith("brewery-") and new["sort"] == max(b["sort"] for b in first["items"]) + 1

    found = client.get("/admin/breweries", params={"q": "한림읍"}).json()          # 마을로 찾기
    assert [b["id"] for b in found["items"]] == [new["id"]] or new["id"] in [b["id"] for b in found["items"]]
    assert client.get("/admin/breweries", params={"q": "없는이름zzz"}).json() == {"items": [], "total": 0}

    changed = client.patch(f"/admin/breweries/{new['id']}", json={"note": "고쳤어요", "phone": "064-000-0000"}).json()
    assert changed["note"] == "고쳤어요" and changed["name"] == "새 양조장"          # 보낸 칸만 바뀜

    assert client.delete(f"/admin/breweries/{new['id']}").status_code == 204
    assert client.delete(f"/admin/breweries/{new['id']}").status_code == 404
    assert client.get("/admin/breweries").json()["total"] == first["total"]


def test_brewery_rejects_bad_input(client, login):
    login(ADMIN)
    assert client.post("/admin/breweries", json={**BREWERY, "area": "서울"}).status_code == 422      # 지역은 둘 중 하나
    assert client.post("/admin/breweries", json={**BREWERY, "lat": 10}).status_code == 422           # 제주 밖 좌표
    assert client.post("/admin/breweries", json={**BREWERY, "url": "javascript:x"}).status_code == 422
    assert client.post("/admin/breweries", json={**BREWERY, "name": ""}).status_code == 422
    first_id = client.get("/admin/breweries").json()["items"][0]["id"]
    assert client.patch(f"/admin/breweries/{first_id}", json={}).status_code == 400                  # 고칠 칸 없음
    assert client.patch(f"/admin/breweries/{first_id}", json={"note": None}).status_code == 422      # null 로는 못 고침
    assert client.patch("/admin/breweries/nope", json={"note": "x"}).status_code == 404


def test_drink_crud_keeps_profile_and_makers(client, login, repo):
    login(ADMIN)
    drinks = client.get("/admin/drinks").json()
    omegi = next(d for d in drinks["items"] if d["id"] == "omegi")
    assert omegi["makers"]                                                      # 만드는 곳 카드가 있는 술

    client.patch("/admin/drinks/omegi", json={"taste": "새 맛 설명"})
    after = next(d for d in client.get("/admin/drinks").json()["items"] if d["id"] == "omegi")
    assert after["taste"] == "새 맛 설명" and after["makers"] == omegi["makers"]      # 수정해도 카드는 그대로

    new = client.post("/admin/drinks", json=DRINK).json()
    assert new["id"].startswith("drink-") and new["makers"] == []
    assert [d["id"] for d in client.get("/admin/drinks", params={"q": "빙떡"}).json()["items"]].count(new["id"]) == 1
    assert client.delete(f"/admin/drinks/{new['id']}").status_code == 204


def test_public_guide_reflects_admin_changes(client, login, repo):
    """관리자가 고친 양조장이 사용자 화면(/topics/local)에도 나옵니다."""
    import main
    from repo import get_optional_repo

    main.app.dependency_overrides[get_optional_repo] = lambda: repo     # 사용자 화면도 같은 가짜 DB 를 읽게
    login(ADMIN)
    new = client.post("/admin/breweries", json=BREWERY).json()
    names = [b["name"] for b in client.get("/topics/local").json()["breweries"]]
    assert "새 양조장" in names
    client.delete(f"/admin/breweries/{new['id']}")
    assert "새 양조장" not in [b["name"] for b in client.get("/topics/local").json()["breweries"]]
