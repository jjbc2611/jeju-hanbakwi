"""환경변수(.env)를 한 곳에서 읽습니다.

비밀 값은 코드에 적지 않고 api/.env 파일에 둡니다. (.env 는 git 에 올라가지 않습니다)
처음에는 .env.example 을 .env 로 복사해서 값을 채우세요.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 어디서 실행하든 api/.env 를 읽도록 이 파일 위치를 기준으로 찾습니다.
load_dotenv(Path(__file__).parent / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


class Settings:
    # Supabase (DB + 로그인 확인)
    supabase_url = _env("SUPABASE_URL").rstrip("/")
    supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    # AI (없으면 규칙으로 일정을 짭니다)
    gemini_api_key = _env("GEMINI_API_KEY")
    gemini_model = _env("GEMINI_MODEL", "gemini-3.8-flash")
    # 기본 모델이 바쁠 때(503 · 429 · 504) 챗봇이 대신 쓰는 모델.
    gemini_fallback_model = _env("GEMINI_FALLBACK_MODEL", "gemini-3.6-flash")
    # 로그인 없는 챗봇 이용자를 알아보는 해시에 섞는 소금. 비워 두어도 되지만, 바꾸면 무료 횟수가 새로 시작됩니다.
    chat_salt = _env("CHAT_SALT", "jeju-hanbakwi-chat")

    # 한국관광공사 TourAPI (데이터 가져오기 도구에서만 씁니다)
    tour_api_key = _env("TOUR_API_KEY")
    tour_api_base = _env("TOUR_API_BASE", "https://apis.data.go.kr/B551011/KorService2").rstrip("/")

    # 이 서버의 공개 주소. 보통은 비워 둡니다(요청이 들어온 주소를 그대로 씀).
    # 배포 후 사진 주소가 http 로 잘못 나올 때만 "https://내서버.vercel.app" 처럼 넣습니다.
    public_api_url = _env("PUBLIC_API_URL").rstrip("/")

    # 이 서버를 불러도 되는 화면 주소들(쉼표로 구분). 배포한 웹·앱 주소를 여기에 추가합니다.
    allowed_origins = [o.strip() for o in _env("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]

    # 눌러 보는 API 설명서(/docs · /openapi.json). 내 PC 에서는 켜 두고, Vercel(운영)에서는 주소 목록을 숨기려고 끕니다.
    # 운영에서도 보고 싶으면 ENABLE_DOCS=1.
    docs_enabled = (_env("ENABLE_DOCS") or ("" if os.getenv("VERCEL") else "1")) in ("1", "true", "yes")

    # 관리자 이메일(쉼표로 구분). 이 이메일로 구글 로그인한 사람만 /admin 주소를 쓸 수 있습니다.
    # 비밀 값은 아니지만 서버에만 둡니다(화면이 "나는 관리자"라고 우기지 못하게 서버가 판단).
    admin_emails = [e.strip().lower() for e in _env("ADMIN_EMAILS").split(",") if e.strip()]


settings = Settings()
