"""챗봇 사용 제한. "서버 키로 공짜로 쓰는 횟수"와 "너무 빠른 연타"를 막습니다.

로그인 없이도 쓸 수 있으므로, 쓰는 사람을 이렇게 알아봅니다.
- 로그인한 사람: 사용자 번호(user.id)
- 로그인하지 않은 사람: 접속 주소(IP)에 소금을 섞어 해시한 값. IP 자체는 저장하지 않습니다.
  한 와이파이를 같이 쓰는 사람들은 무료 횟수를 함께 쓰게 됩니다(한계). 그래서 3번 뒤에는 내 키를 넣게 합니다.

- 무료 횟수: 사람마다 서버 키로 FREE_CHATS 번. 센 값은 DB(ai_usage)에 있어 서버가 꺼졌다 켜져도 그대로입니다.
- 하루 전체 한도: 로그인하지 않은 사람들이 서버 키로 쓰는 횟수의 하루 합계에 한도를 둬서, 누가 주소를 바꿔 가며 돌려도 비용이 끝없이 늘지 않게 합니다.
- 연타 막기: 한 사람이 같은 때에 두 번 물을 수 없고, 1분에 RATE_PER_MINUTE 번까지만 됩니다.
  메모리에 적으므로 서버가 여러 대로 늘면 대마다 따로 셉니다. 돈이 걸린 일은 DB 로 지키고, 이것은 보조 장치입니다.
"""

import hashlib
import threading
import time
from dataclasses import dataclass

from fastapi import HTTPException, Request

from config import settings
from services.plan_common import KOREA, korea_today

FREE_CHATS = 3             # 서버 키로 공짜로 물을 수 있는 횟수(사람마다)
RATE_PER_MINUTE = 10       # 사람마다 1분에 물을 수 있는 횟수(내 키로 쓸 때도 같음)
ANON_DAILY_CAP = 300       # 로그인하지 않은 사람들이 서버 키로 쓰는 하루 전체 횟수
PLAN_DAILY_CAP = 300       # 서버 키로 일정을 짜는 하루 전체 횟수(로그인 여부와 무관). 넘으면 규칙으로 짭니다

_lock = threading.Lock()
_recent: dict[str, list[float]] = {}   # 사람 → 최근 질문 시각들
_busy: set[str] = set()                # 지금 답을 기다리는 사람


@dataclass(frozen=True)
class Who:
    """질문한 사람. 로그인했으면 user_id, 아니면 client_hash."""

    user_id: str | None
    client_hash: str | None

    @property
    def key(self) -> str:
        return self.user_id or f"ip:{self.client_hash}"


def client_hash(request: Request) -> str:
    """접속 주소를 해시한 값. Vercel 은 x-forwarded-for 의 맨 앞에 실제 접속 주소를 넣어 줍니다."""
    forwarded = request.headers.get("x-forwarded-for", "")
    ip = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    return hashlib.sha256(f"{settings.chat_salt}:{ip}".encode()).hexdigest()[:32]


def who_is(user, request: Request) -> Who:
    return Who(user.id, None) if user else Who(None, client_hash(request))


def free_left(repo, who: Who) -> int:
    """남은 무료 횟수."""
    return max(0, FREE_CHATS - repo.count_free_chats(who.user_id, who.client_hash))


def anonymous_cap_reached(repo, now=None) -> bool:
    """오늘(한국 시간) 로그인하지 않은 사람들의 서버 키 사용이 하루 한도를 넘었는지."""
    from datetime import datetime, time as dtime, timezone

    start = datetime.combine(korea_today(now), dtime.min, tzinfo=KOREA).astimezone(timezone.utc).isoformat()
    return repo.count_anonymous_chats_since(start) >= ANON_DAILY_CAP


def plan_cap_reached(repo, now=None) -> bool:
    """오늘(한국 시간) 서버 키로 짠 일정이 하루 전체 한도를 넘었는지. 넘으면 서버 키 AI 는 쉬고 규칙으로 짭니다."""
    from datetime import datetime, time as dtime, timezone

    start = datetime.combine(korea_today(now), dtime.min, tzinfo=KOREA).astimezone(timezone.utc).isoformat()
    return repo.count_server_plans_since(start) >= PLAN_DAILY_CAP


def enter(key: str, now: float | None = None) -> None:
    """질문을 받기 전에 부릅니다. 너무 빠르면 429 를 냅니다. 통과하면 반드시 leave 로 끝맺어야 합니다."""
    now = time.monotonic() if now is None else now
    with _lock:
        if key in _busy:
            raise HTTPException(status_code=429, detail="앞선 질문의 답을 기다리는 중이에요. 잠시만 기다려 주세요.")
        recent = [t for t in _recent.get(key, []) if now - t < 60]
        if len(recent) >= RATE_PER_MINUTE:
            raise HTTPException(status_code=429, detail="질문이 너무 빨라요. 1분 뒤에 다시 물어봐 주세요.")
        recent.append(now)
        _recent[key] = recent
        _busy.add(key)


def leave(key: str) -> None:
    with _lock:
        _busy.discard(key)


def reset() -> None:
    """테스트에서 상태를 비웁니다."""
    with _lock:
        _recent.clear()
        _busy.clear()
