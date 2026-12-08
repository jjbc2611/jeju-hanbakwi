"""AI 챗봇 주소. 로그인 없이도 쓸 수 있습니다. (로그인하면 사용자 번호로, 안 하면 접속 주소 해시로 사람을 알아봅니다)

여기서는 확인하고 넘기고 돌려주기만 합니다. 대화를 AI 에게 묻는 일은 services/chat_ai.py 가 합니다.

돈이 걸린 일이라 문을 겹겹이 지킵니다.
  1) 이용 정지(로그인한 경우)  2) 연타 막기(services/chat_limit.py)
  3) 서버 키 무료 3번 — 넘으면 내 키(X-Gemini-Key)가 있어야 함  4) 로그인 없는 사람들의 하루 전체 한도
내 키는 이 요청에만 쓰고 저장하지도, 로그에 남기지도 않습니다. 질문 글도 적지 않고 사용량(토큰)만 적습니다.
"""

import logging
import time

from fastapi import APIRouter, Depends, HTTPException, Request

from auth import get_optional_user
from config import settings
from deps import get_chat_asker, get_dogam_chat_asker, get_weather_service
from repo import get_repo
from routers.agent import UserKey
from schemas import ChatQuota, ChatRequest, ChatResponse, User
from services import chat_limit
from services.chat_limit import Who
from services.photos import with_photo_addresses
from services.planner import hide_key

router = APIRouter(tags=["AI 챗봇"])
log = logging.getLogger("chat")

NEED_KEY = "무료 이용 3번을 모두 썼어요. 설정에서 내 AI 키를 넣으면 계속 쓸 수 있어요."
CAP_REACHED = "오늘 무료 이용이 모두 끝났어요. 내일 다시 이용하거나, 설정에서 내 AI 키를 넣어 주세요."


def check_not_suspended(user: User | None, repo) -> None:
    if user and repo.is_suspended(user.id):
        raise HTTPException(status_code=403, detail="이용이 정지된 계정입니다. 관리자에게 문의해 주세요.")


@router.get("/agent/chat/quota", response_model=ChatQuota)
def quota(request: Request, user: User | None = Depends(get_optional_user), repo=Depends(get_repo)):
    """남은 무료 횟수. 챗봇 화면을 열 때 보여 줍니다."""
    check_not_suspended(user, repo)
    return {"free_total": chat_limit.FREE_CHATS, "free_left": chat_limit.free_left(repo, chat_limit.who_is(user, request))}


@router.post("/agent/chat", response_model=ChatResponse)
def chat(
    body: ChatRequest,
    request: Request,
    user_key: UserKey = None,
    user: User | None = Depends(get_optional_user),
    repo=Depends(get_repo),
    get_weather_fn=Depends(get_weather_service),
    ask_chat=Depends(get_chat_asker),
    ask_dogam=Depends(get_dogam_chat_asker),
):
    if body.messages[-1].role != "user":
        raise HTTPException(status_code=422, detail="마지막 메시지는 사용자의 질문이어야 합니다.")
    check_not_suspended(user, repo)
    who = chat_limit.who_is(user, request)

    chat_limit.enter(who.key)
    try:
        # 내 키가 없으면 서버 키로 답하는데, 이때만 무료 횟수를 씁니다.
        if user_key is None:
            if chat_limit.free_left(repo, who) <= 0:
                raise HTTPException(status_code=402, detail=NEED_KEY)
            if not settings.gemini_api_key:
                raise HTTPException(status_code=503, detail="챗봇을 준비 중이에요. 잠시 뒤에 다시 이용해 주세요.")
            if user is None and chat_limit.anonymous_cap_reached(repo):
                raise HTTPException(status_code=503, detail=CAP_REACHED)
        source = "user" if user_key else "server"

        started = time.monotonic()
        try:
            ask = ask_dogam if body.site == "dogam" else ask_chat
            reply, cards, used = ask([m.model_dump() for m in body.messages], repo, get_weather_fn, api_key=user_key)
        except Exception as error:
            # 실패한 시도는 무료 횟수에 넣지 않습니다. 키가 오류 글에 섞여 와도 로그에 남기지 않습니다.
            log.warning("챗봇 답변 실패: %s", hide_key(str(error), user_key or settings.gemini_api_key))
            if user_key:
                raise HTTPException(status_code=400, detail="내 AI 키로 답을 받지 못했어요. 설정에서 키를 확인해 주세요.") from error
            raise HTTPException(status_code=502, detail="AI 가 지금 답하지 못했어요. 잠시 뒤에 다시 물어봐 주세요.") from error

        record_usage(repo, who, source, used, int((time.monotonic() - started) * 1000))
        return {
            "reply": reply,
            # 일반 안내는 관광지 카드(sources), 도감 안내는 도감 링크(links)를 돌려줍니다.
            "sources": with_photo_addresses([c for c in cards if "href" not in c], request),
            "links": [c for c in cards if "href" in c],
            "free_left": None if user_key else chat_limit.free_left(repo, who),
        }
    finally:
        chat_limit.leave(who.key)


def record_usage(repo, who: Who, source: str, used: dict, duration_ms: int) -> None:
    """질문 한 번을 사용량 한 줄로 적습니다. 적지 못하면 무료 횟수가 줄지 않으므로 경고를 남깁니다."""
    row = {
        "user_id": who.user_id, "client_hash": who.client_hash, "mode": "chat", "key_source": source,
        "days": 0, "duration_ms": duration_ms, **used,
    }
    try:
        repo.add_ai_usage(row)
    except Exception as error:
        log.warning("챗봇 사용량 기록 실패: %s", error)
