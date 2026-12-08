"""일정 짜기(/agent/plan) 남용 막기: 연타 제한 · 서버 키 AI 의 하루 전체 한도."""

from datetime import datetime, timezone

from config import settings
from deps import get_ai_asker
from services import chat_limit
import main

BODY = {"message": "제주 여행", "days": 1}


class CountingAi:
    def __init__(self):
        self.calls = 0

    def __call__(self, *args, **kwargs):
        self.calls += 1
        raise RuntimeError("AI 는 이 테스트에서 항상 실패(규칙으로 넘어가는지만 봅니다)")


def test_plan_is_rate_limited_per_person(client):
    codes = [client.post("/agent/plan", json=BODY).status_code for _ in range(chat_limit.RATE_PER_MINUTE + 1)]
    assert codes[:-1] == [200] * chat_limit.RATE_PER_MINUTE
    assert codes[-1] == 429


def test_server_ai_rests_after_daily_cap(client, repo, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "server-secret")
    monkeypatch.setattr(chat_limit, "PLAN_DAILY_CAP", 2)
    ai = CountingAi()
    main.app.dependency_overrides[get_ai_asker] = lambda: ai
    now = datetime.now(timezone.utc).isoformat()
    repo.ai_usage += [{"mode": "rule", "key_source": "server", "user_id": None, "created_at": now}] * 2
    plan = client.post("/agent/plan", json=BODY)
    assert plan.status_code == 200 and plan.json()["mode"] == "rule"
    assert ai.calls == 0   # 한도를 넘어 서버 키 AI 를 부르지 않음


def test_server_ai_still_used_under_cap(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "server-secret")
    ai = CountingAi()
    main.app.dependency_overrides[get_ai_asker] = lambda: ai
    assert client.post("/agent/plan", json=BODY).status_code == 200
    assert ai.calls == 1
