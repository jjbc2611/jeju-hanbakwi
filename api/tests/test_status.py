"""운영 확인용 주소 /status. 배포한 뒤 "무엇이 연결됐고 무엇이 빠졌는지"를 한눈에 봅니다."""

from config import settings


def test_status_reports_what_is_connected(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    body = client.get("/status").json()
    assert body["database"] == "ok"
    assert body["spots"] == 68
    assert body["ai"] == "ai"
    assert body["login"] == "off"  # 테스트에서는 Supabase 주소가 비어 있음
    assert body["photos"] == 55


def test_status_without_ai_key_says_rule(client):
    assert client.get("/status").json()["ai"] == "rule"


def test_status_never_shows_secret_values(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "super-secret-key")
    monkeypatch.setattr(settings, "supabase_service_role_key", "another-secret")
    text = client.get("/status").text
    assert "super-secret-key" not in text and "another-secret" not in text


def test_status_survives_a_broken_database(client):
    import main
    from repo import get_repo

    class BrokenRepo:
        def list_spots(self, **kwargs):
            raise RuntimeError("connection refused")

    main.app.dependency_overrides[get_repo] = lambda: BrokenRepo()
    response = client.get("/status")
    assert response.status_code == 200  # 고장 났을 때 보려고 만든 주소라, 스스로는 죽지 않아야 합니다
    assert response.json()["database"] == "error"
    assert response.json()["spots"] is None


def test_docs_are_off_on_vercel_unless_enabled(monkeypatch):
    """운영(Vercel)에서는 /docs · /openapi.json 을 닫고, ENABLE_DOCS=1 이면 엽니다."""
    import importlib
    import config

    def docs_enabled(**env):
        for name in ("VERCEL", "ENABLE_DOCS"):
            monkeypatch.delenv(name, raising=False)
        for name, value in env.items():
            monkeypatch.setenv(name, value)
        return importlib.reload(config).Settings.docs_enabled

    try:
        assert docs_enabled() is True
        assert docs_enabled(VERCEL="1") is False
        assert docs_enabled(VERCEL="1", ENABLE_DOCS="1") is True
    finally:
        monkeypatch.undo()
        importlib.reload(config)
