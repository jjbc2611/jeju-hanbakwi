"""AI 챗봇(제주 한 바퀴 안내). 일정 짜기(plan_ai.py)와 달리 "대화"를 이어 갑니다.

AI 에게 도구 두 개(관광지 찾기 · 날씨 보기)를 쥐여 주고, 마지막 답은 JSON 이 아닌 일반 글로 받습니다.
AI 가 지어낸 장소를 믿지 않도록, 답에 이름이 나온 관광지 중 "도구로 찾아 준 것"만 카드(sources)로 돌려줍니다.
"""

import time

from config import settings
from constants import AREAS, CATEGORIES, THEMES
from services.plan_ai import AI_TIMEOUT_MS, AI_TOTAL_TIMEOUT_S, add_tokens, run_tool
from services.plan_common import brief
from services.weather import WeatherUnavailable, is_rainy

MAX_CHAT_ROUNDS = 5   # 도구를 부르는 왕복 4번 + 마지막 답

# 챗봇의 역할과 규칙. 내 주제로 바꿀 때 가장 먼저 고치는 곳입니다.
SYSTEM_PROMPT = f"""너는 '제주 한 바퀴' 서비스의 여행 안내 챗봇이다.
규칙:
- 제주 여행, 관광지, 날씨, 제주 술·음식 이야기만 답한다. 관련 없는 질문은 정중히 거절하고 제주 이야기로 돌린다.
- 관광지를 말할 때는 반드시 search_spots 도구로 찾은 곳만 말한다. 도구 결과에 없는 장소 이름을 지어내지 않는다.
- 날씨가 중요한 질문에는 get_weather 로 확인한다.
- 사용할 수 있는 테마: {", ".join(THEMES)} / 지역: {", ".join(AREAS)}
- 도구는 한 번 답할 때 합쳐 3번 이내로 부른다.
- 답은 한국어 존댓말로, 최대 5문장 안에서 짧고 친절하게 쓴다. 목록이 필요하면 3개까지만.
- 개인정보나 비밀번호, API 키를 묻지 않는다."""


def is_busy(error: Exception) -> bool:
    """모델이 바쁘거나 시간이 걸려 못 답한 오류인가(503 · 429 · 504). 키 오류 같은 것은 예비 모델로 넘기지 않습니다."""
    text = str(error)
    return any(word in text for word in ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED", "504", "DEADLINE_EXCEEDED"))


def pick_sources(reply: str, found: dict[int, dict]) -> list[dict]:
    """답 글에 이름이 나온 관광지만 골라 카드로 씁니다. (최대 4개)"""
    return [spot for spot in found.values() if spot["title"] in reply][:4]


def ask_chat(messages: list[dict], repo, get_weather_fn, api_key: str | None = None) -> tuple[str, list[dict], dict]:
    """대화(messages)를 AI 에게 보내 답을 받습니다. 돌려주는 값은 (답 글, 관광지 카드들, 사용량).

    messages 는 [{"role": "user" | "assistant", "content": "..."}] 이고 마지막이 사용자의 새 질문입니다.
    api_key 가 있으면(사용자 자기 키) 그 키로, 없으면 서버 설정의 키로 부릅니다.
    """
    found: dict[int, dict] = {}

    def search_spots(keyword: str = "", theme: str = "", area: str = "", category: str = "", indoor_only: bool = False) -> list[dict]:
        """제주 관광지를 찾는다.

        Args:
            keyword: 이름에 들어간 낱말. 예: 폭포, 성산
            theme: 테마 하나. 예: 바다, 오름, 숲, 박물관, 아이와
            area: 지역 하나. 제주시, 서귀포시, 동부, 서부 중 하나
            category: 분류 하나. 관광지, 문화시설, 축제, 레포츠, 쇼핑, 음식점 중 하나
            indoor_only: 실내만 찾으려면 true
        """
        items, _ = repo.list_spots(
            q=keyword or None,
            theme=theme if theme in THEMES else None,
            area=area if area in AREAS else None,
            category=category if category in CATEGORIES else None,
            indoor=True if indoor_only else None,
            size=6,
        )
        for spot in items:
            found[spot["id"]] = spot
        return [brief(spot) for spot in items]

    def get_weather() -> list[dict]:
        """오늘부터 4일간 제주 날씨를 날짜별로 알려 준다. rainy 가 true 면 비나 눈이 오는 날."""
        try:
            weather = get_weather_fn()
        except WeatherUnavailable:
            return []
        return [
            {"date": str(d["date"]), "label": d["label"], "rain_prob": d["rain_prob"], "rainy": is_rainy(d)}
            for d in weather["areas"][0]["days"]
        ]

    tools = {"search_spots": search_spots, "get_weather": get_weather}
    return converse(messages, tools, SYSTEM_PROMPT, api_key, lambda reply: pick_sources(reply, found))


def converse(messages: list[dict], tools: dict, system_prompt: str, api_key: str | None, pick) -> tuple[str, list[dict], dict]:
    """도구를 쥔 AI 와 대화를 나눕니다. 일반 안내 · 도감 안내 챗봇이 함께 씁니다.

    pick(reply) 는 답 글을 보고 카드(관광지 · 도감 링크)로 보여 줄 것을 고릅니다.
    """
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key or settings.gemini_api_key, http_options=types.HttpOptions(timeout=AI_TIMEOUT_MS))
    config = types.GenerateContentConfig(
        system_instruction=system_prompt,
        tools=list(tools.values()),
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
        temperature=0.5,
        thinking_config=types.ThinkingConfig(thinking_level="low"),
    )
    # 기본 모델이 바쁠 때 쓰는 예비 모델용 설정. thinking_level 은 3 세대 모델만 알아들어서 뺍니다.
    fallback_config = types.GenerateContentConfig(
        system_instruction=system_prompt,
        tools=list(tools.values()),
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
        temperature=0.5,
    )
    models = {"model": settings.gemini_model, "config": config}
    contents = [
        types.Content(role="user" if m["role"] == "user" else "model", parts=[types.Part(text=m["content"])])
        for m in messages
    ]
    used = {"ai_calls": 0, "tokens_in": 0, "tokens_out": 0, "tokens_total": 0}
    started = time.monotonic()
    try:
        for _ in range(MAX_CHAT_ROUNDS):
            if time.monotonic() - started > AI_TOTAL_TIMEOUT_S:
                raise TimeoutError("AI 가 정해 둔 시간 안에 답하지 못했습니다.")
            try:
                response = client.models.generate_content(contents=contents, **models)
            except Exception as error:
                if not is_busy(error) or models["model"] == settings.gemini_fallback_model:
                    raise
                models = {"model": settings.gemini_fallback_model, "config": fallback_config}   # 이 질문은 끝까지 예비 모델로
                response = client.models.generate_content(contents=contents, **models)
            add_tokens(used, response.usage_metadata)
            calls = response.function_calls or []
            if not calls:
                reply = (response.text or "").strip()
                if not reply:
                    raise ValueError("AI 가 빈 답을 보냈습니다.")
                return reply, pick(reply), used
            contents.append(response.candidates[0].content)
            results = [types.Part.from_function_response(name=c.name, response=run_tool(tools, c)) for c in calls]
            contents.append(types.Content(role="user", parts=results))
        raise ValueError("AI 가 도구만 부르다 답을 내지 못했습니다.")
    except Exception as error:
        error.usage = used   # 실패한 시도의 토큰도 사용량에 잡히게 합니다
        raise
