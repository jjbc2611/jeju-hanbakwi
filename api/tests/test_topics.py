"""기업 주제 샘플 기능 — 해안 한 바퀴(coast), 외국인용 소개(global), 술 · 특산품(local)."""

import re

from services import topics
from services.topics import (bearing, coast_kind, coast_section, coast_tour, global_guide, load_data, local_guide,
                             shops_for)


# ---------- 주제 목록 ----------
def test_topics_lists_three_company_topics(client):
    body = client.get("/topics").json()
    assert [t["id"] for t in body] == ["coast", "global", "local"]
    assert [t["company"] for t in body] == ["트윈쉽스", "함께공", "탐라아라길"]
    assert all(t["question"].endswith("?") and t["title"] and t["summary"] for t in body)


def test_topics_carry_the_company_brief(client):
    """기업이 과제 소개에서 내건 조건(범위 · 대상 · 형식 · 지킬 것 · 발표에서 볼 것)이 주제마다 있습니다."""
    for topic in client.get("/topics").json():
        brief = topic["brief"]
        assert brief["scope"] and brief["target"] and brief["format"] and brief["story"]
        assert len(brief["rules"]) >= 3 and len(brief["present"]) >= 3
        assert "학습용" in brief["notice"]
    by_id = {topic["id"]: topic["brief"] for topic in client.get("/topics").json()}
    assert any("공식 링크" in rule for rule in by_id["coast"]["rules"])
    assert any("한 장" in rule for rule in by_id["global"]["rules"])
    assert any("음주운전" in rule for rule in by_id["local"]["rules"])


# ---------- coast: 순수한 계산 ----------
def test_bearing_points_north_east_south_west():
    lat, lng = topics.ISLAND_CENTER
    assert round(bearing(lat + 0.1, lng)) == 0
    assert round(bearing(lat, lng + 0.1)) == 90
    assert round(bearing(lat - 0.1, lng)) == 180
    assert round(bearing(lat, lng - 0.1)) == 270


def test_coast_section_of_well_known_places():
    assert coast_section(33.498, 126.453) == "north"    # 이호테우해수욕장
    assert coast_section(33.4581, 126.9426) == "east"   # 성산일출봉
    assert coast_section(33.2448, 126.5718) == "south"  # 정방폭포
    assert coast_section(33.394, 126.2397) == "west"    # 협재해수욕장


def test_coast_kind_from_name():
    assert coast_kind("모슬포항 방어거리") == "포구 · 항"
    assert coast_kind("성산포항") == "포구 · 항"
    assert coast_kind("대평포구") == "포구 · 항"
    assert coast_kind("함덕해수욕장") == "해변"
    assert coast_kind("월정리해변") == "해변"
    assert coast_kind("용머리해안") == "해안 명소"
    assert coast_kind("항몽유적지") == "해안 명소"       # 이름에 '항'이 있어도 항구가 아님


def test_coast_tour_goes_clockwise_from_the_north_and_skips_unlocated():
    spots = [
        {"id": 1, "title": "서쪽", "lat": 33.394, "lng": 126.2397},
        {"id": 2, "title": "남쪽", "lat": 33.2448, "lng": 126.5718},
        {"id": 3, "title": "위치 없음", "lat": None, "lng": None},
        {"id": 4, "title": "동쪽", "lat": 33.4581, "lng": 126.9426},
        {"id": 5, "title": "북쪽", "lat": 33.498, "lng": 126.453},
    ]
    tour = coast_tour(spots)
    assert [s["title"] for s in tour["items"]] == ["북쪽", "동쪽", "남쪽", "서쪽"]
    assert [(s["id"], s["count"]) for s in tour["sections"]] == [("north", 1), ("east", 1), ("south", 1), ("west", 1)]
    assert "kind" not in spots[0]            # 받은 목록은 건드리지 않음


def test_coast_tour_carries_story_manners_and_official_links():
    tour = coast_tour([])
    assert {"바당", "숨비소리", "불턱"} <= {word["word"] for word in tour["story"]["words"]}
    assert any("보기만" in line for line in tour["manners"])          # 해녀 작업장 · 마을어장은 보기만
    assert all(link["url"].startswith("https://") and link["what"] for link in tour["official"]["links"])
    assert "운항" in tour["official"]["note"]                           # 운항 시간 · 요금은 적지 않고 링크로


def test_coast_data_does_not_state_times_or_fares():
    """기업의 조건: 운항 시간 · 요금은 지어내지 않습니다. 자료에 '○시 ○분' · '○원' 같은 값이 없어야 합니다."""
    import re
    text = (topics.DATA_DIR / "topic_coast.json").read_text(encoding="utf-8")
    assert not re.search(r"\d+\s*(원|시\s*\d|분 간격)", text)


# ---------- coast: 주소 ----------
def test_coast_address_returns_sea_spots_in_round_order(client, repo):
    body = client.get("/topics/coast").json()
    titles = [s["title"] for s in body["items"]]
    sea_outdoor = [s for s in repo.spots if "바다" in s["theme_tags"] and not s["indoor"]]
    assert len(titles) == len(sea_outdoor) > 10
    assert sum(s["count"] for s in body["sections"]) == len(titles)
    assert "아쿠아플라넷 제주" not in titles                       # 실내는 빠짐
    # 구간이 북 → 동 → 남 → 서 순서로만 바뀝니다(되돌아가지 않음).
    order = ["north", "east", "south", "west"]
    indexes = [order.index(s["section"]) for s in body["items"]]
    assert indexes == sorted(indexes)
    port = next(s for s in body["items"] if s["title"] == "모슬포항 방어거리")
    assert port["kind"] == "포구 · 항"
    assert body["items"][0]["image_url"].startswith("http")        # 사진 주소가 완성되어 나감
    assert body["kinds"] == ["포구 · 항", "해변", "해안 명소"]
    assert body["story"]["words"] and body["manners"] and len(body["official"]["links"]) == 4


def test_coast_address_hides_hidden_spots(client, repo):
    repo.update_spot(1, {"hidden": True})                          # 성산일출봉
    titles = [s["title"] for s in client.get("/topics/coast").json()["items"]]
    assert "성산일출봉" not in titles


# ---------- global ----------
def test_global_data_has_every_language_everywhere():
    data = load_data("topic_global.json")
    codes = [lang["code"] for lang in data["langs"]]
    assert codes == ["en", "zh-TW", "zh", "ja"] and set(data["text"]) == set(codes)
    label_keys = set(data["text"]["en"]["labels"])
    for code in codes:
        text = data["text"][code]
        assert set(text["labels"]) == label_keys
        assert len(text["reasons"]) == 4 and len(text["tips"]) == 7
        assert all(card["name"][code] and card["what"][code] for card in data["menu"])
        assert all(link["label"][code] and link["url"][code].startswith("https://") for link in data["links"])
        assert all(pick["name"][code] and pick["blurb"][code] for pick in data["picks"])
        assert all(names[code] for names in data["themes"].values())
        assert all(q["text"][code] and all(o["label"][code] for o in q["options"]) for q in data["quiz"])
    # 퀴즈가 고르는 테마마다 보여 줄 곳이 한 곳은 있어야 합니다.
    pick_themes = {pick["theme"] for pick in data["picks"]}
    quiz_themes = {o["theme"] for q in data["quiz"] for o in q["options"]}
    assert quiz_themes <= pick_themes <= set(data["themes"])


def test_global_guide_pairs_picks_with_db_spots():
    guide = global_guide("ja", [{"id": 7, "title": "우도", "lat": 33.5, "lng": 126.95}])
    assert guide["lang"] == "ja" and guide["hero"]["title"]
    udo = next(pick for pick in guide["picks"] if pick["name"] == "牛島")
    assert udo["spot"]["id"] == 7 and udo["korean"] == "우도" and udo["seogwipo"] is False
    assert udo["maps_url"] == "https://www.google.com/maps/search/?api=1&query=33.5,126.95"
    assert all(pick["maps_url"] is None for pick in guide["picks"] if pick is not udo)   # 위치를 모르면 링크 없음
    assert all(pick["spot"] is None for pick in guide["picks"] if pick is not udo)
    assert guide["themes"]["바다"] == "海"


def test_global_menu_explains_what_apps_mistranslate():
    """함께공의 예: 몸국은 Body Soup 이 아니라 모자반 국입니다."""
    for lang in ("en", "zh-TW", "zh", "ja"):
        menu = global_guide(lang, [])["menu"]
        momguk = next(card for card in menu if card["korean"] == "몸국")
        assert momguk["wrong"] == "Body Soup" and momguk["name"] and "Body" not in momguk["name"]
        assert len(menu) == 8 and all(card["roman"] and card["what"] for card in menu)
    assert "gulfweed" in global_guide("en", [])["menu"][0]["what"]


def test_global_picks_include_seogwipo():
    """질문이 '제주도를 · 서귀포를'이므로 서귀포의 곳이 빠지지 않아야 합니다."""
    picks = load_data("topic_global.json")["picks"]
    assert sum(1 for pick in picks if pick["seogwipo"]) >= 4
    assert "Seogwipo" in global_guide("en", [])["hero"]["body"]


def test_global_guide_falls_back_to_english():
    assert global_guide("xx", [])["lang"] == "en"


def test_global_address(client):
    body = client.get("/topics/global", params={"lang": "zh"}).json()
    assert body["lang"] == "zh" and [lang["code"] for lang in body["langs"]] == ["en", "zh-TW", "zh", "ja"]
    assert client.get("/topics/global", params={"lang": "zh-TW"}).json()["labels"]["seogwipo"] == "西歸浦"
    assert all(pick["maps_url"].startswith("https://www.google.com/maps/") for pick in body["picks"])
    assert len(body["menu"]) == 8 and len(body["links"]) == 3
    assert len(body["picks"]) == 10 and all(pick["spot"] for pick in body["picks"])   # 샘플 DB 에 모두 있는 곳
    assert body["picks"][0]["spot"]["image_url"].startswith("http")
    assert len(body["quiz"]) == 3 and all(len(q["options"]) == 3 for q in body["quiz"])
    assert client.get("/topics/global").json()["lang"] == "en"
    assert client.get("/topics/global", params={"lang": "ko"}).json()["lang"] == "en"


def test_global_address_drops_hidden_spot_but_keeps_the_text(client, repo):
    repo.update_spot(5, {"hidden": True})                          # 우도
    picks = client.get("/topics/global").json()["picks"]
    udo = next(pick for pick in picks if pick["name"] == "Udo Island")
    assert udo["spot"] is None and udo["blurb"]


# ---------- local ----------
def test_local_data_is_consistent():
    data = load_data("topic_local.json")
    drink_names = {drink["name"] for drink in data["drinks"]}
    for group in ("drinks", "products", "breweries"):
        ids = [row["id"] for row in data[group]]
        assert len(ids) == len(set(ids))
    assert all(product["months"] and set(product["months"]) <= set(range(1, 13)) for product in data["products"])
    assert all(set(brewery["drinks"]) <= drink_names for brewery in data["breweries"])     # 도감에 없는 술을 가리키지 않음
    assert all(33.1 < b["lat"] < 33.6 and 126.1 < b["lng"] < 127.0 for b in data["breweries"])   # 제주 안
    assert "19세" in data["notice"] and "학습용" in data["notice"] and "운전" in data["notice"]
    assert all(set(flower["months"]) <= set(range(1, 13)) for flower in data["flowers"])
    assert all(33.1 < s["lat"] < 33.6 and 126.1 < s["lng"] < 127.0 for s in data["shops"])        # 시장도 제주 안
    assert all(drink["icon"] for drink in data["drinks"]) and all(b["icon"] for b in data["breweries"])


def test_local_drink_groups_hold_only_their_own():
    """오메기술 · 고소리술 칸에는 그 술만 둡니다. 다른 약주 · 증류식 소주는 '제주 맑은 술' · '제주 소주'에 둡니다."""
    groups = {d["id"]: d for d in load_data("topic_local.json")["drinks"]}
    assert all("오메기" in m["name"] for m in groups["omegi"]["makers"])
    assert all(m["name"] == "고소리술" for m in groups["gosori"]["makers"])
    assert {"니모메", "맑은바당"} <= {m["name"] for m in groups["yakju"]["makers"]}
    assert {"성산포소주", "한라산 21"} <= {m["name"] for m in groups["soju"]["makers"]}
    assert len({d["kind"] for d in groups.values()}) == len(groups)   # 화면은 kind 로 분류를 고르므로 겹치면 안 됩니다


def test_local_sool_groups_one_menu():
    """제주술도감 메뉴: 제주 이색주를 맨 앞에, 누구나 아는 술 갈래 여섯과 제주 꽃술(제주 이색주 · 제주 막걸리 … 제주 꽃술). 술마다 분류 하나가 있고, 없는 분류를 가리키지 않습니다."""
    data = load_data("topic_local.json")
    groups = data["sool_groups"]
    makers = [m for d in data["drinks"] for m in d["makers"]]
    ids = [g["id"] for g in groups]
    assert ids == ["etc", "flower", "makgeolli", "yakju", "beer", "soju", "fruit"]
    assert all(g["name"].startswith("제주 ") and g["icon"] for g in groups)
    assert all(m["type"] in ids for m in makers)
    assert all(any(m["type"] == i for m in makers) for i in ids)       # 빈 분류는 두지 않습니다
    assert next(m for m in makers if m["name"] == "고소리술")["type"] == "soju"
    assert next(m for m in makers if m["name"] == "오메기술")["type"] == "yakju"
    # 회사에 확인하지 않은 탐라아라길 술의 종류는 적지 않습니다
    # 꽃술 3종만 제주 꽃술, 나머지는 이색주(etc)
    ours = {m["name"]: m["type"] for m in makers if m["brewery"] == data["company"]["name"]}
    assert all(t == ("flower" if name.endswith("꽃") else "etc") for name, t in ours.items())


def test_local_drinks_point_to_one_sool_group():
    """분류 표: 술 아홉 갈래마다 찾기 갈래 하나(sool_group). 다른 메뉴는 이 표로 찾기와 이어집니다."""
    data = load_data("topic_local.json")
    ids = {g["id"] for g in data["sool_groups"]}
    table = {d["name"]: d["sool_group"] for d in data["drinks"]}
    assert all(g in ids for g in table.values())
    assert table["오메기술"] == "yakju" and table["고소리술"] == "soju"
    assert table["감귤 술"] == "fruit" and table["꽃술"] == "flower" and table["그 밖의 제주 술"] == "etc"
    # 다른 메뉴가 쓰는 술 이름은 모두 분류 표에 있습니다(없으면 찾기와 잇지 못함)
    used = {n for b in data["breweries"] for n in b["drinks"]} | {n for r in data["restaurants"] for n in r["drinks"]}
    used |= {p["drink"] for p in data["pairings"]} | {n for c in data["colors"] for n in c["drinks"]} | {h["drink"] for h in data["heritage"]}
    assert used <= set(table)


def test_local_makers_and_brewery_details():
    """찾기의 "제주에서 빚는 술"은 경험하기에 있는 양조장(또는 탐라아라길)을 가리키고, 양조장의 방문 정보는 모양이 맞아야 합니다."""
    data = load_data("topic_local.json")
    brewery_names = {b["name"] for b in data["breweries"]} | {data["company"]["name"]}
    makers = [m for drink in data["drinks"] for m in drink["makers"]]
    assert len(makers) >= 35                                            # 공공데이터 · 더술닷컴에서 모은 술
    assert all(m["name"] and m["brewery"] in brewery_names for m in makers)
    assert all(m["strength"] == "" or m["strength"].endswith("도") for m in makers)
    assert all(m["note"] for m in makers) and all(m["url"] in ("", "/dogam/aragil") or m["url"].startswith("https://") for m in makers)
    assert sum(1 for m in makers if m["url"].startswith("https://thesool.com/")) >= 15   # 더술닷컴 상세 페이지가 있는 술
    assert len(data["breweries"]) >= 20
    for b in data["breweries"]:
        assert b["phone"] == "" or re.fullmatch(r"0\d{2,3}-\d{3,4}-\d{4}", b["phone"]), b["name"]
        assert not b["phone"].startswith("010"), b["name"]               # 개인 휴대전화는 적지 않음
        assert b["url"] == "" or b["url"].startswith("https://"), b["name"]
        assert b["address"] == "" or b["address"].startswith(b["area"]), b["name"]   # 주소의 시와 목록의 시가 같음
    # 탐라아라길의 술 7가지(꽃술 3 · 푸드페어링 4)가 모두 있고, 회사가 확인하지 않은 도수는 적지 않음
    ours = [m for m in makers if m["brewery"] == data["company"]["name"]]
    assert sorted(m["name"] for m in ours) == sorted(i for g in data["company"]["lineup"] for i in g["items"])
    assert all(m["strength"] == "" for m in ours)
    saemju = next(b for b in data["breweries"] if b["id"] == "jeju-saemju")
    assert saemju["address"] and saemju["phone"] and "오메기술" in saemju["products"]


# 화면의 그림 지도가 나누는 지역(읍 · 면과 두 시내). 우도는 본섬 밖의 작은 섬으로 따로 그립니다.
MAP_REGIONS = {"한경", "한림", "애월", "제주 시내", "조천", "구좌", "우도",
               "성산", "표선", "남원", "서귀포 시내", "안덕", "대정"}


def test_local_products_tell_where_and_how():
    """알기 화면: 특산품을 누르면 나는 지역(지도) · 쓰임 · 다루는 곳이 나옵니다. 빈 칸이 없어야 합니다."""
    data = load_data("topic_local.json")
    for product in data["products"]:
        assert set(product["regions"]) <= MAP_REGIONS, product["name"]   # 지도에 없는 지역 이름을 쓰지 않음
        assert product["uses"] and all(use["name"] and use["note"] for use in product["uses"]), product["name"]
        assert product["places"] and all(place["kind"] and place["town"] for place in product["places"]), product["name"]
    bangeo = next(p for p in data["products"] if p["id"] == "bangeo")
    assert bangeo["regions"] == ["대정"] and "모슬포" in bangeo["places"][0]["name"]


def test_local_restaurants_pair_with_known_drinks():
    """음식점 화면: 어울리는 술은 도감에 있는 술만, 자리는 제주 안, 지역은 지도의 지역."""
    data = load_data("topic_local.json")
    drink_names = {drink["name"] for drink in data["drinks"]}
    for place in data["restaurants"]:
        assert place["drinks"] and set(place["drinks"]) <= drink_names, place["name"]
        assert place["dishes"] and place["region"] in MAP_REGIONS and place["area"] in ("제주시", "서귀포시")
        assert 33.1 < place["lat"] < 33.6 and 126.1 < place["lng"] < 127.0
    assert {place["area"] for place in data["restaurants"]} == {"제주시", "서귀포시"}


def test_local_pairings_use_known_drinks_and_say_they_are_examples():
    """짝 맞추기: 술은 도감에 있는 술만, 음식 무리는 취향 찾기와 같은 말, 예시라는 표시와 안내가 있어야 합니다."""
    data = load_data("topic_local.json")
    drink_names = {drink["name"] for drink in data["drinks"]}
    pairings = data["pairings"]
    assert len(pairings) == 31 and len({p["id"] for p in pairings}) == 31
    for p in pairings:
        assert p["drink"] in drink_names, p["id"]
        assert p["food_group"] in ("해산물", "고기", "가벼운 안주"), p["id"]
        assert p["months"] and set(p["months"]) <= set(range(1, 13)), p["id"]
        assert p["reason"] and p["tags"] and p["motif"], p["id"]
        # 출처가 없는 짝은 지은 예시라는 표시가 있어야 합니다
        assert p["dummy"] is True or p.get("source"), p["id"]
    assert "예시" in data["pairing_notice"]


def test_local_pairings_have_popular_foods_in_every_group():
    """대중 음식은 popular 로 표시하고 무리마다 있어야 합니다. 출처(더술닷컴 상세의 어울리는 음식)를 꼭 적습니다."""
    data = load_data("topic_local.json")
    popular = [p for p in data["pairings"] if p.get("popular")]
    assert {p["food"] for p in popular} >= {"닭강정", "삼겹살", "초밥"}
    for group in ("해산물", "고기", "가벼운 안주"):
        assert len([p for p in popular if p["food_group"] == group]) >= 3, group
    for p in popular:
        assert p["source"].startswith("더술닷컴"), p["id"]
    # 향토 음식은 표시가 없어 그대로 향토 음식입니다
    assert not data["pairings"][0].get("popular")


def test_local_address_sends_pairings(client, monkeypatch):
    body = client.get("/topics/local").json()
    assert len(body["pairings"]) == 31 and body["pairing_notice"]
    assert body["pairings"][0]["popular"] is False and body["pairings"][-1]["popular"] is True
    assert body["pairings"][0]["food"] == "옥돔구이" and body["pairings"][0]["drink"] == "오메기술"


def test_local_drink_profiles_cover_every_choice():
    """취향 찾기: 술마다 성격이 있고, 화면의 어느 답을 골라도 맞는 술이 하나는 있어야 합니다.
    맛이 정해지지 않은 분류(꽃술 · 기타)는 화면이 취향 찾기에서 뺍니다."""
    profiles = [drink["profile"] for drink in load_data("topic_local.json")["drinks"] if drink["profile"]["flavors"]]
    assert all(p["strength"] in (1, 2, 3) and p["flavors"] and p["foods"] for p in profiles)
    assert {p["strength"] for p in profiles} == {1, 2, 3}
    assert {f for p in profiles for f in p["flavors"]} == {"달콤", "새콤", "깔끔", "구수"}
    assert {f for p in profiles for f in p["foods"]} == {"고기", "해산물", "가벼운 안주"}


def test_local_flowers_cover_every_month_and_tie_to_flower_sul():
    """알기 화면은 "이 달의 꽃"을 보여 줍니다. 어느 달을 골라도 피는 꽃이 하나는 있어야 합니다."""
    data = load_data("topic_local.json")
    for month in range(1, 13):
        assert any(month in flower["months"] for flower in data["flowers"]), month
    flower_sul = next(group["items"] for group in data["company"]["lineup"] if group["group"].startswith("꽃술"))
    assert sorted(f["aragil"] for f in data["flowers"] if f["aragil"]) == sorted(flower_sul)   # 꽃술 세 가지와 빠짐없이 짝


def test_local_every_product_has_a_shop():
    """특산품을 누르면 판매처가 나옵니다. 어느 시장도 팔지 않는 종류가 생기면 여기서 걸립니다."""
    guide = local_guide(1)
    shop_ids = {shop["id"] for shop in guide["shops"]}
    for product in guide["products"]:
        assert product["shops"], product["name"]
        assert set(product["shops"]) <= shop_ids
    bangeo = next(p for p in guide["products"] if p["name"] == "방어")
    assert "daejeong" in bangeo["shops"]          # 수산물 → 모슬포의 오일장
    carrot = next(p for p in guide["products"] if p["name"] == "구좌 당근")
    assert "sehwa" in carrot["shops"] and "olle" not in carrot["shops"]   # 채소는 상설 올레시장 목록에 없음


def test_shops_for_matches_by_kind():
    shops = [{"id": "a", "kinds": ["과일", "떡"]}, {"id": "b", "kinds": ["떡"]}]
    assert shops_for("떡", shops) == ["a", "b"]
    assert shops_for("과일", shops) == ["a"]
    assert shops_for("술", shops) == []


def test_local_company_states_only_what_the_company_said():
    """기업의 조건: 도수 · 원료 같은 제품 정보는 회사에 확인합니다. 소개에는 숫자로 된 도수를 적지 않습니다."""
    company = load_data("topic_local.json")["company"]
    assert company["name"] == "탐라아라길 양조장" and "회사에 확인" in company["confirm"]
    assert [group["group"] for group in company["lineup"]] == ["꽃술 3종", "푸드페어링 4종"]
    names = [name for group in company["lineup"] for name in group["items"]]
    assert len(names) == 7 and not any(ch.isdigit() for name in names for ch in name)   # 이름만 — 도수 같은 숫자 없음


def test_local_guide_marks_flowers_in_bloom():
    april = {flower["name"]: flower["in_bloom"] for flower in local_guide(4)["flowers"]}
    assert april["유채"] is True and april["벚꽃"] is True
    assert april["동백"] is False and april["메밀꽃"] is False
    assert [flower["name"] for flower in local_guide(1)["flowers"] if flower["in_bloom"]] == ["동백", "수선화"]


def test_local_guide_puts_in_season_products_first():
    guide = local_guide(5)
    in_season = [product["name"] for product in guide["products"] if product["in_season"]]
    assert {"고사리", "녹차 (햇차)", "자리돔", "흑돼지"} <= set(in_season)
    assert "방어" not in in_season
    flags = [product["in_season"] for product in guide["products"]]
    assert flags == sorted(flags, reverse=True)                    # 제철이 앞에
    assert guide["month"] == 5


def test_local_address(client, monkeypatch):
    monkeypatch.setattr(topics, "this_month", lambda: 12)
    body = client.get("/topics/local").json()
    assert body["month"] == 12
    assert next(p for p in body["products"] if p["name"] == "방어")["in_season"] is True
    assert len(body["drinks"]) == 9 and len(body["breweries"]) == 20
    assert len(body["sool_groups"]) == 7
    assert body["company"]["where"] == "제주시 구좌읍" and body["company"]["shop_url"] == ""   # 공식 구매처는 확인 전
    assert len(body["flowers"]) == 9 and len(body["shops"]) == 6
    assert len(body["restaurants"]) == 8 and body["drinks"][0]["profile"]["strength"] in (1, 2, 3)
    assert body["drinks"][0]["icon"] and body["breweries"][0]["icon"]
    assert client.get("/topics/local", params={"month": 7}).json()["month"] == 7
    assert client.get("/topics/local", params={"month": 13}).status_code == 422


# ---------- local: DB 표에서 읽기 ----------
def test_local_guide_reads_lists_from_db(repo):
    """DB 가 있으면 도감 목록을 DB 표에서 읽습니다. 표에 술 한 줄을 넣으면 화면에 바로 나옵니다."""
    repo.upsert_local("drinks", [{"id": "test-drink", "sort": 99, "name": "시험 막걸리", "kind": "탁주", "icon": "bowl",
                                  "strength": "6도", "story": "", "taste": "", "pairing": []}])
    repo.upsert_local("products", [{"id": "test-fruit", "sort": 99, "name": "시험 감귤", "kind": "과일",
                                    "area": "서귀포", "months": [1], "note": ""}])
    guide = local_guide(1, repo)
    assert guide["drinks"][-1]["name"] == "시험 막걸리"                       # sort 차례대로 — 99 는 맨 뒤
    fruit = next(p for p in guide["products"] if p["id"] == "test-fruit")
    assert fruit["in_season"] is True and "dongmun" in fruit["shops"]          # DB 의 시장과 종류로 짝지어짐


def test_local_guide_falls_back_to_file_without_db():
    """DB 설정이 없는 서버(배포 서버에 키가 없을 때)는 파일 자료로 같은 도감을 돌려줍니다."""
    data = load_data("topic_local.json")
    guide = local_guide(1, None)
    assert [d["id"] for d in guide["drinks"]] == [d["id"] for d in data["drinks"]]
    assert len(guide["shops"]) == len(data["shops"]) and len(guide["flowers"]) == len(data["flowers"])


def test_local_address_uses_db_when_configured(client, repo):
    import main
    from repo import get_optional_repo

    repo.upsert_local("breweries", [{"id": "test-brewery", "sort": 99, "name": "시험 양조장", "area": "제주시", "town": "구좌읍",
                                     "lat": 33.5, "lng": 126.8, "drinks": [], "icon": "amphora", "note": ""}])
    main.app.dependency_overrides[get_optional_repo] = lambda: repo
    body = client.get("/topics/local").json()
    assert body["breweries"][-1]["name"] == "시험 양조장"
    assert "sort" not in body["breweries"][-1]                                  # 표의 차례 칸은 응답에 나가지 않음


def test_sync_local_rows_keep_file_order():
    from tools.sync_local import to_rows

    rows = to_rows(load_data("topic_local.json"))
    assert set(rows) == {"flowers", "drinks", "products", "shops", "breweries", "restaurants"}
    assert [r["sort"] for r in rows["drinks"]] == list(range(1, len(rows["drinks"]) + 1))
    assert rows["drinks"][0]["id"] == "omegi"


def test_local_colors_and_heritage_use_known_drinks():
    data = load_data("topic_local.json")
    names = {d["name"] for d in data["drinks"]}
    assert len(data["colors"]) == 8 and len({c["id"] for c in data["colors"]}) == 8
    for c in data["colors"]:
        assert c["drinks"] and set(c["drinks"]) <= names          # 짝 술은 도감에 있는 술만
        assert c["credit"]["author"] and c["credit"]["license"]   # 사진마다 출처
    assert {h["drink"] for h in data["heritage"]} <= names
    assert "예시" in data["mine_notice"]


def test_local_address_sends_colors_and_heritage(client, monkeypatch):
    body = client.get("/topics/local").json()
    assert len(body["colors"]) == 8 and body["colors"][0]["name"] == "동백 붉은빛"
    assert [h["drink"] for h in body["heritage"]] == ["오메기술", "고소리술"]


def test_local_enjoy_marks_examples_and_uses_known_drinks():
    """즐기기: 실제 행사는 출처 주소가 있고, 나머지는 예시(dummy)로 표시. 술 이름은 도감에 있는 것만."""
    data = load_data("topic_local.json")
    names = {d["name"] for d in data["drinks"]}
    enjoy = data["enjoy"]
    assert "예시" in enjoy["notice"]
    for f in enjoy["festivals"]:
        assert f["dummy"] or f["source_url"].startswith("https://")
        # 실제 행사는 사진 출처가 있고, 예시는 사진 없이 "이미지 준비중"
        assert f["credit"]["license"] if f["image"] else f["dummy"]
    for p in enjoy["promotions"]:
        assert p["dummy"] and set(p["drinks"]) <= names and "(예시)" in p["name"]
        assert p["area"] in ("제주시", "서귀포시")
        assert not p["image"] and p["detail"] and p["hours"]
    for o in enjoy["online"]:
        assert set(o["drinks"]) <= names
        assert o["dummy"] or o["url"].startswith("https://")


def test_local_address_sends_enjoy(client):
    body = client.get("/topics/local").json()
    assert body["enjoy"]["festivals"][0]["name"].startswith("2026 제주한잔")
    assert len(body["enjoy"]["promotions"]) == 10 and len(body["enjoy"]["online"]) == 4
