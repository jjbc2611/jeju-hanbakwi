"""챗봇 사용 제한. "서버 키로 공짜로 쓰는 횟수"와 "너무 빠른 연타"를 막습니다.

- 무료 횟수: 로그인한 사람마다 서버 키로 FREE_CHATS 번. 센 값은 DB(ai_usage)에 있어 서버가 꺼졌다 켜져도 그대로입니다.
- 연타 막기: 한 사람이 같은 때에 두 번 물을 수 없고, 1분에 RATE_PER_MINUTE 번까지만 됩니다.
  메모리에 적으므로 서버가 여러 대로 늘면 대마다 따로 셉니다. 돈이 걸린 무료 횟수는 DB 로 지키고, 이것은 보조 장치입니다.
"""

import threading
import time

from fastapi import HTTPException

FREE_CHATS = 3          # 서버 키로 공짜로 물을 수 있는 횟수(사람마다)
RATE_PER_MINUTE = 10    # 사람마다 1분에 물을 수 있는 횟수(내 키로 쓸 때도 같음)

_lock = threading.Lock()
_recent: dict[str, list[float]] = {}   # 사용자 → 최근 질문 시각들
_busy: set[str] = set()                # 지금 답을 기다리는 사용자


def free_left(repo, user_id: str) -> int:
    """남은 무료 횟수."""
    return max(0, FREE_CHATS - repo.count_free_chats(user_id))


def enter(user_id: str, now: float | None = None) -> None:
    """질문을 받기 전에 부릅니다. 너무 빠르면 429 를 냅니다. 통과하면 반드시 leave 로 끝맺어야 합니다."""
    now = time.monotonic() if now is None else now
    with _lock:
        if user_id in _busy:
            raise HTTPException(status_code=429, detail="앞선 질문의 답을 기다리는 중이에요. 잠시만 기다려 주세요.")
        recent = [t for t in _recent.get(user_id, []) if now - t < 60]
        if len(recent) >= RATE_PER_MINUTE:
            raise HTTPException(status_code=429, detail="질문이 너무 빨라요. 1분 뒤에 다시 물어봐 주세요.")
        recent.append(now)
        _recent[user_id] = recent
        _busy.add(user_id)


def leave(user_id: str) -> None:
    with _lock:
        _busy.discard(user_id)


def reset() -> None:
    """테스트에서 상태를 비웁니다."""
    with _lock:
        _recent.clear()
        _busy.clear()
