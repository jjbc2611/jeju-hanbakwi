"""AI 챗봇 주소. AI 는 가짜를 씁니다. (무료 3번 · 내 키 · 로그인 · 연타 막기 · 사용량 기록)"""

import pytest

import main
from auth import get_optional_user
from config import settings
from deps import get_chat_asker
from services import chat_ai, chat_limit
from tests.conftest import ALICE, BOB

USER_KEY = "AIzaUserKey_1234567890-abcdefghij"   # 형식만 맞는 가짜 키
BODY = {"messages": [{"role": "user", "content": "비 오는 날 갈 만한 곳?"}]}
USED = {"ai_calls": 2, "tokens_in": 100, "tokens_out": 30, "tokens_total": 130}


class FakeChat:
    def __init__(self, fail=False):
        self.keys, self.fail = [], fail

    def __call__(self, messages, repo, get_weather, api_key=None):
        self.keys.append(api_key)
        if self.fail:
            raise RuntimeError(f"API key not valid: {api_key or 'server-secret'}")
        return "실내 관광지를 추천해요.", [repo.get_spot(1)], dict(USED)


@pytest.fixture(autouse=True)
def fresh_limit():
    chat_limit.reset()


@pytest.fixture
def login(login):
    """챗봇은 로그인이 선택이라 get_optional_user 도 같은 사람으로 바꿔 끼웁니다."""

    def _login(user, **kw):
        login(user, **kw)
        main.app.dependency_overrides[get_optional_user] = lambda: user

    return _login


@pytest.fixture
def ai(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "server-secret")
    fake = FakeChat()
    main.app.dependency_overrides[get_chat_asker] = lambda: fake
    return fake


def test_anonymous_can_chat_and_is_counted_per_device(client, repo, ai):
    res = client.post("/agent/chat", json=BODY, headers={"x-forwarded-for": "1.1.1.1"})
    assert res.status_code == 200
    assert res.json()["free_left"] == 2
    row = repo.ai_usage[0]
    assert row["user_id"] is None and row["client_hash"]
    assert "1.1.1.1" not in str(row)   # IP 는 그대로 적지 않습니다
    # 다른 기기는 따로 셉니다.
    assert client.post("/agent/chat", json=BODY, headers={"x-forwarded-for": "2.2.2.2"}).json()["free_left"] == 2


def test_anonymous_fourth_question_needs_own_key(client, ai):
    ip = {"x-forwarded-for": "3.3.3.3"}
    for _ in range(3):
        assert client.post("/agent/chat", json=BODY, headers=ip).status_code == 200
    assert client.post("/agent/chat", json=BODY, headers=ip).status_code == 402
    assert client.get("/agent/chat/quota", headers=ip).json() == {"free_total": 3, "free_left": 0}
    ok = client.post("/agent/chat", json=BODY, headers={**ip, "X-Gemini-Key": USER_KEY})
    assert ok.status_code == 200 and ok.json()["free_left"] is None


def test_anonymous_daily_cap(client, ai, monkeypatch):
    monkeypatch.setattr(chat_limit, "ANON_DAILY_CAP", 2)
    for i in range(2):
        assert client.post("/agent/chat", json=BODY, headers={"x-forwarded-for": f"9.9.9.{i}"}).status_code == 200
    res = client.post("/agent/chat", json=BODY, headers={"x-forwarded-for": "9.9.9.99"})
    assert res.status_code == 503 and "내일" in res.json()["detail"]
    # 내 키로 쓰는 것은 막지 않습니다.
    assert client.post("/agent/chat", json=BODY, headers={"x-forwarded-for": "9.9.9.99", "X-Gemini-Key": USER_KEY}).status_code == 200


def test_chat_answers_and_counts_free_use(client, login, repo, ai):
    login(ALICE)
    res = client.post("/agent/chat", json=BODY)
    assert res.status_code == 200
    body = res.json()
    assert body["reply"] and body["sources"][0]["id"] == 1
    assert body["free_left"] == 2
    row = repo.ai_usage[0]
    assert (row["mode"], row["key_source"], row["user_id"]) == ("chat", "server", ALICE.id)
    assert row["tokens_total"] == 130
    assert "비 오는" not in str(row)   # 질문 글은 적지 않습니다


def test_fourth_question_needs_own_key(client, login, ai):
    login(ALICE)
    for _ in range(3):
        assert client.post("/agent/chat", json=BODY).status_code == 200
    blocked = client.post("/agent/chat", json=BODY)
    assert blocked.status_code == 402
    assert "내 AI 키" in blocked.json()["detail"]
    assert len(ai.keys) == 3   # 막힌 요청은 AI 를 부르지 않습니다
    assert client.get("/agent/chat/quota").json() == {"free_total": 3, "free_left": 0}


def test_own_key_works_after_free_uses_and_is_not_counted(client, login, repo, ai):
    login(ALICE)
    for _ in range(3):
        client.post("/agent/chat", json=BODY)
    res = client.post("/agent/chat", json=BODY, headers={"X-Gemini-Key": USER_KEY})
    assert res.status_code == 200
    assert res.json()["free_left"] is None
    assert ai.keys[-1] == USER_KEY
    assert repo.ai_usage[-1]["key_source"] == "user"
    assert chat_limit.free_left(repo, chat_limit.Who(ALICE.id, None)) == 0


def test_own_key_works_even_without_server_key(client, login, ai, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    assert client.post("/agent/chat", json=BODY, headers={"X-Gemini-Key": USER_KEY}).status_code == 200
    assert client.post("/agent/chat", json=BODY).status_code == 503   # 서버 키도 내 키도 없음


def test_free_uses_are_per_user(client, login, ai):
    login(ALICE)
    for _ in range(3):
        client.post("/agent/chat", json=BODY)
    login(BOB)
    assert client.post("/agent/chat", json=BODY).json()["free_left"] == 2


def test_ai_failure_is_not_counted_and_hides_keys(client, login, repo, ai, caplog):
    ai.fail = True
    login(ALICE)
    res = client.post("/agent/chat", json=BODY)
    assert res.status_code == 502
    assert chat_limit.free_left(repo, chat_limit.Who(ALICE.id, None)) == 3
    res = client.post("/agent/chat", json=BODY, headers={"X-Gemini-Key": USER_KEY})
    assert res.status_code == 400
    assert USER_KEY not in res.text and USER_KEY not in caplog.text
    assert "server-secret" not in res.text and "server-secret" not in caplog.text


def test_bad_input_is_rejected(client, ai):
    assert client.post("/agent/chat", json={"messages": []}).status_code == 422
    assert client.post("/agent/chat", json={"messages": [{"role": "user", "content": "가" * 501}]}).status_code == 422
    assert client.post("/agent/chat", json={"messages": [{"role": "assistant", "content": "안녕"}]}).status_code == 422
    assert client.post("/agent/chat", json={"messages": [{"role": "user", "content": "가"}] * 11}).status_code == 422
    assert client.post("/agent/chat", json=BODY, headers={"X-Gemini-Key": "short"}).status_code == 422
    assert ai.keys == []


def test_rate_limit_per_minute_and_busy():
    for _ in range(chat_limit.RATE_PER_MINUTE):
        chat_limit.enter("u", now=100.0)
        chat_limit.leave("u")
    with pytest.raises(Exception) as e:
        chat_limit.enter("u", now=130.0)
    assert e.value.status_code == 429
    chat_limit.enter("u", now=161.0)   # 1분이 지나면 다시 가능
    with pytest.raises(Exception) as e:   # 답을 기다리는 중에는 또 물을 수 없음
        chat_limit.enter("u", now=162.0)
    assert e.value.status_code == 429
    chat_limit.leave("u")


def test_suspended_user_is_blocked(client, login, repo, ai):
    login(ALICE)
    repo.add_profile(ALICE.id, ALICE.email)
    repo.set_suspended(ALICE.id, True)
    assert client.post("/agent/chat", json=BODY).status_code == 403


def test_pick_sources_only_from_found_tools():
    found = {1: {"id": 1, "title": "성산일출봉"}, 2: {"id": 2, "title": "한라산"}}
    assert chat_ai.pick_sources("성산일출봉을 추천해요.", found) == [found[1]]
    assert chat_ai.pick_sources("만장굴은 어때요?", found) == []


def test_busy_errors_switch_to_fallback_model_but_key_errors_do_not():
    assert chat_ai.is_busy(RuntimeError("503 UNAVAILABLE. This model is currently experiencing high demand"))
    assert chat_ai.is_busy(RuntimeError("504 DEADLINE_EXCEEDED"))
    assert chat_ai.is_busy(RuntimeError("429 RESOURCE_EXHAUSTED"))
    assert not chat_ai.is_busy(RuntimeError("400 API key not valid"))


# ---------------------------------------------------------------- 제주 술 도감 챗봇 (services/chat_dogam.py)

from deps import get_dogam_chat_asker  # noqa: E402
from services import chat_dogam  # noqa: E402


@pytest.fixture
def dogam_tools(monkeypatch, repo):
    """converse(AI 대화)를 가짜로 바꿔, 도감 챗봇이 AI 에게 쥐여 주는 도구와 링크 고르기를 그대로 꺼냅니다."""
    captured = {}

    def fake_converse(messages, tools, system_prompt, api_key, pick):
        captured.update(tools=tools, prompt=system_prompt, pick=pick)
        return "답", [], {"ai_calls": 1, "tokens_in": 1, "tokens_out": 1, "tokens_total": 2}

    monkeypatch.setattr(chat_dogam, "converse", fake_converse)
    chat_dogam.ask_dogam([{"role": "user", "content": "안녕"}], repo)
    return captured


def test_dogam_request_uses_dogam_asker_and_returns_links(client, ai):
    def fake(messages, repo, get_weather, api_key=None):
        return "경험하기 장에서 보세요.", [{"title": "제주샘주", "href": "/dogam/breweries"}], dict(USED)

    main.app.dependency_overrides[get_dogam_chat_asker] = lambda: fake
    body = {**BODY, "site": "dogam"}
    res = client.post("/agent/chat", json=body, headers={"x-forwarded-for": "5.5.5.5"}).json()
    assert res["links"] == [{"title": "제주샘주", "href": "/dogam/breweries"}]
    assert res["sources"] == []
    assert ai.keys == []   # 일반 안내 AI 는 부르지 않음
    assert client.post("/agent/chat", json={**BODY, "site": "other"}).status_code == 422


def test_dogam_prompt_limits_scope(dogam_tools):
    prompt = dogam_tools["prompt"]
    assert "제주 술 도감" in prompt and "지어내지" in prompt and "예시" in prompt and "만 19세" in prompt
    for name in ("나의 제주술", "탐라아라길", "제주알기", "제주술도감", "경험하기", "즐기기"):
        assert name in prompt


def test_dogam_tools_read_real_site_data(dogam_tools):
    tools = dogam_tools["tools"]
    assert any(d["name"] == "오메기술" for d in tools["search_drinks"]("오메기"))
    assert tools["search_drinks"]("없는술이름") == []
    visit = tools["search_breweries"](visitable_only=True)
    assert visit and all(b["visit"] for b in visit)
    assert all(b["area"] == "제주시" for b in tools["search_breweries"](area="제주시"))
    assert any(p["food"] == "옥돔구이" for p in tools["search_pairings"](food="옥돔"))
    shops = tools["search_places"](kind="구매처")
    assert shops and all(s["type"] == "구매처" for s in shops) and all("dummy" in s for s in shops)   # 예시 여부를 알려 줌
    assert any(f["name"] == "동백" for f in tools["get_season"](12)["flowers"])
    assert "탐라아라길" in tools["get_company"]()["name"]


def test_dogam_links_only_for_named_items(dogam_tools):
    tools, pick = dogam_tools["tools"], dogam_tools["pick"]
    tools["search_breweries"](keyword="제주샘주")
    tools["search_drinks"]("오메기")
    links = pick("제주샘주는 애월에 있어요.")
    assert links == [{"title": "제주샘주", "href": "/dogam/breweries"}]
    assert pick("도감에 없는 곳이에요.") == []
