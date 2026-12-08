# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`
- 목록을 주는 주소는 모두 **커서 방식**으로 나눠 줍니다 → 아래 "목록을 나눠 받기"

## 편의 시설 분류 (2026-11-26 추가)

- `GET /meta` 응답에 `place_categories`(숙소 · 게스트하우스 · 병원 · 약국 · 편의점 · 교통)가 더해졌습니다. `categories`(여행지 분류)는 그대로입니다.
- `GET /spots` 는 `category` 를 주지 않으면 편의 시설을 **빼고** 돌려줍니다. `category=약국` 처럼 편의 시설 분류를 주면 그 분류만 돌려줍니다. 응답 모양은 여행지와 같습니다.
- `/status` 의 `spots` 는 여행지 수입니다(편의 시설은 세지 않음). 자세한 것은 [places.md](places.md).

## 추천 식당 분류와 근처 추천 식당 (2026-11-26 추가)

- `GET /meta` 응답에 `food_categories`(한식 · 해산물 · 고기구이 · 국수 · 카페)가 더해졌습니다. 편의 시설처럼 `GET /spots?category=국수` 로 골랐을 때만 목록에 나옵니다.
- `GET /spots/{id}/restaurants?size=4` — 그 장소에서 직선 거리가 가까운 추천 식당을 가까운 순으로 돌려줍니다. `size` 는 1 ~ 10(기본 5). 응답은 Spot 모양에 `distance_km`(km, 소수 한 자리)가 붙은 목록입니다. 장소가 없으면 404, 식당 데이터가 없거나 장소에 위치가 없으면 빈 목록입니다. 자세한 것은 [restaurants.md](restaurants.md).

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 목록을 나눠 받기 — 커서 페이징

목록 주소(`/spots`, `/me/favorites`, `/me/trips`, `/admin/users`, `/admin/spots`)는 같은 약속을 씁니다.

| 쿼리 | 뜻 |
|---|---|
| `size` | 한 번에 받을 개수(1~50, 기본 20) |
| `cursor` | 앞 응답의 `next_cursor`. 처음에는 보내지 않습니다 |

응답에는 `items` 와 `next_cursor` 가 있습니다. `next_cursor` 가 `null` 이면 끝입니다. 숫자면 그 값을 `cursor` 에 넣어 다시 부르면 이어지는 묶음이 옵니다.

```
GET /spots?size=20              → { "items": [1번 ~ 20번], "next_cursor": 20, "total": 68, ... }
GET /spots?size=20&cursor=20    → { "items": [21번 ~ 40번], "next_cursor": 40, "total": null, ... }
...
GET /spots?size=20&cursor=60    → { "items": [61번 ~ 68번], "next_cursor": null, "total": null, ... }
```

- 커서는 "마지막으로 받은 줄의 번호"입니다. 화면은 뜻을 풀지 말고 받은 값을 그대로 돌려보냅니다.
- 필터(`q`, `theme` 등)는 이어지는 요청에도 똑같이 붙입니다. 필터가 바뀌면 커서를 버리고 처음부터 받습니다.
- `total`(전체 개수)은 첫 묶음에서만 옵니다. 이어지는 묶음에서는 `null` 이므로, 화면은 첫 응답의 값을 기억해 둡니다.
- 쪽 번호(`page=3`) 방식을 쓰지 않는 이유: 쪽 번호는 "앞의 40개를 건너뛰고"로 찾기 때문에 뒤로 갈수록 느려지고, 보는 사이에 줄이 더해지거나 빠지면 같은 줄이 두 번 나오거나 한 줄을 건너뜁니다. 커서는 "20번 다음부터"로 찾으므로 그런 일이 없습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | 선택 | AI 일정 짜기 (`X-Gemini-Key` 헤더로 내 AI 키를 쓸 수 있음). 로그인한 채로 부르면 "내 여행"에 자동 저장 |
| POST | `/agent/key-check` | - | 내 AI 키가 쓸 수 있는 키인지 확인 |
| POST | `/agent/chat` | 선택 | AI 챗봇에게 묻기. 로그인 없이도 됨. 서버 키로는 사람(로그인 번호 또는 접속 주소 해시)마다 무료 3번, 이후엔 `X-Gemini-Key`(내 키) 필요 |
| GET | `/agent/chat/quota` | 선택 | 남은 무료 챗봇 횟수 |
| GET | `/me` | 필요 | 로그인한 사용자 (개인정보 동의 여부 포함) |
| POST | `/me/consent` | 필요 | 개인정보 수집 · 이용 동의 (2026-12-04 추가) |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| GET | `/me/favorites/{spot_id}` | 필요 | 이 한 곳을 찜했는지 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/ai-usage` | 필요 | 내 AI 사용량(횟수 · 토큰 수) |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |
| GET | `/admin/users` | 관리자 | 사용자 목록(찜 수 · 일정 수) |
| PATCH | `/admin/users/{id}` | 관리자 | 이용 정지 / 해제 |
| GET | `/admin/spots` | 관리자 | 여행지 목록(숨긴 곳 포함) |
| POST | `/admin/spots` | 관리자 | 여행지 추가 |
| PATCH | `/admin/spots/{id}` | 관리자 | 여행지 수정 · 숨김 |
| GET | `/admin/ai-usage` | 관리자 | 전체 AI 사용량(날짜별 · 사용자별) |
| GET | `/admin/dogam/{kind}` | 관리자 | 도감 내용 목록 + 검색(`q`) · 숨김 필터 · 나눠 받기. kind = `breweries` · `drinks` · `flowers` · `products` · `shops` · `restaurants` |
| POST | `/admin/dogam/{kind}` | 관리자 | 도감 내용 추가 |
| PATCH | `/admin/dogam/{kind}/{id}` | 관리자 | 도감 내용 수정 · 숨김 |
| GET | `/topics` | - | 기업 주제 세 가지와 샘플 기능 이름 |
| GET | `/topics/coast` | - | 해안 명소 · 포구를 섬을 한 바퀴 도는 순서로 (트윈쉽스 · 관광) |
| GET | `/topics/global` | - | 외국인용 제주 · 서귀포 소개 — `lang` = `en` · `zh-TW` · `zh` · `ja` (함께공 · 외국인) |
| GET | `/topics/local` | - | 전통주 · 제철 특산품 · 양조장 — `month` = 1~12 (탐라아라길 · 로컬상품) |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `cursor` | `20` | 앞 응답의 `next_cursor`(처음에는 보내지 않음) |
| `size` | `20` | 한 번에 받을 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "next_cursor": 20, "total": 42, "size": 20 }
```

- 번호(`id`)가 작은 순으로 옵니다. 관리자가 숨긴 곳은 목록에도 상세(`/spots/{id}` → 404)에도 나오지 않습니다.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

남용 방지(2026-12-08): 사람마다(로그인 번호 · 접속 주소 해시) 1분 10번 · 동시에 한 번만 → 넘으면 `429`. 서버 키로 짜는 일정이 하루 전체 300번을 넘으면 오류 없이 AI 대신 규칙으로 짭니다(`mode: "rule"`). 내 키(`X-Gemini-Key`)로 짤 때는 하루 한도에 걸리지 않습니다.

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.
- 헤더 `X-Gemini-Key`(선택): 사용자가 설정 화면에 넣은 자기 Gemini 키. 있으면 이 요청은 그 키로 AI 를 부릅니다. 영문 · 숫자 · `_` · `-` · `.` 20~200자가 아니면 `422`.
  - 서버는 이 키를 **그 요청에만 쓰고 저장하지도, 로그에 남기지도 않습니다.** 키는 사용자의 기기(웹: 브라우저 저장소, 앱: 기기 보안 저장소)에만 있습니다.
  - 헤더가 없으면 지금까지처럼 서버의 키(없으면 규칙)로 짭니다.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ],
  "notice": null,
  "saved_trip": { "id": 12, "title": "부모님과 2박 3일, 많이 걷지 않는 코스" }
}
```

- `saved_trip`: 로그인 토큰(`Authorization: Bearer …`)을 함께 보냈으면 서버가 만든 일정을 그 사람의 "내 여행"에 바로 저장하고, 저장한 일정의 번호와 제목을 돌려줍니다. 로그인하지 않았으면 `null`.
  - 제목은 `message` 의 앞 30자입니다. 지우려면 `DELETE /me/trips/{id}`.
  - 토큰이 틀렸거나 만료됐으면 `401` 을 내지 않고 로그인하지 않은 것으로 봅니다(일정은 그대로 짜 줍니다). 이용 정지된 계정과 저장에 실패한 경우에도 `null` 이고 일정은 그대로 옵니다.
  - 화면은 `saved_trip` 이 있으면 "자동으로 저장했어요"를 보여 주고, `null` 이면 지금까지처럼 "내 여행에 저장" 단추를 보여 줍니다.

- `notice`: 보통 `null`. 보낸 내 키로 일정을 받지 못해 다른 방식(서버 키 또는 규칙)으로 대신했을 때만 안내 글이 옵니다. 화면은 이 글을 결과 위에 보여 줍니다.
- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### AI 사용량 — GET /me/ai-usage · GET /admin/ai-usage

`POST /agent/plan` 이 한 번 불릴 때마다 서버가 사용량 한 줄을 적습니다(로그인하지 않은 요청도 적고, 그때는 사용자 없음).
적는 것: 방식(`ai` · `rule`), 쓴 키(`user` 내 키 · `server` 서버 키 · `none` AI 를 쓰지 않음), 며칠 일정인지, 걸린 시간, AI 를 부른 횟수, 토큰 수. **요청 글 · 일정 내용 · 키는 적지 않습니다.**
토큰 수는 AI 가 도구를 부르며 오간 모든 왕복의 합입니다. 적는 데 실패해도 일정은 그대로 돌려줍니다.

두 주소 모두 `days`(1 ~ 90, 기본 30)를 받습니다. 날짜는 한국 시간 기준입니다.

```json
{
  "days": 30,
  "total": { "requests": 12, "ai_requests": 10, "rule_requests": 2, "user_key_requests": 3, "server_key_requests": 7,
             "tokens_in": 41200, "tokens_out": 5300, "tokens_total": 46500, "server_tokens_total": 31000 },
  "today": { ... 같은 모양 ... },
  "by_day": [ { "date": "2026-12-01", ... 같은 모양 ... } ],
  "by_user": [ { "user_id": "…", "email": "a@example.com", ... 같은 모양 ... } ],
  "truncated": false
}
```

- `server_tokens_total`: 서버 키로 쓴 토큰만 더한 값(서비스가 내는 몫). 내 키로 쓴 것은 그 사람의 몫입니다.
- `by_day`: 사용이 있던 날만, 최근 날짜가 먼저.
- `by_user`: `/admin/ai-usage` 에만 있습니다. 토큰을 많이 쓴 순으로 50명까지. 로그인하지 않은 요청은 `user_id` · `email` 이 `null` 인 한 줄로 묶입니다.
- `/me/ai-usage` 는 로그인한 본인의 것만 셉니다(이용 정지된 계정도 자기 사용량은 볼 수 있음).
- `truncated`: 기간 안의 기록이 1000줄 이상이라 최근 1000줄만 센 경우 `true`.
- 사용량 표가 아직 없으면(SQL `004_ai_usage.sql` 을 실행하지 않음) `503`.

### POST /agent/key-check

설정 화면의 "확인" 단추가 부릅니다. 본문은 없고 헤더 `X-Gemini-Key`(필수, 형식은 위와 같음)만 보냅니다.

```json
{ "ok": true, "message": "쓸 수 있는 키예요." }
```

- `ok` 가 `false` 면 `message` 에 까닭이 옵니다(키가 틀렸거나, AI 서비스에 닿지 못함).
- 헤더가 없거나 형식이 틀리면 `422`. 키는 저장하지 않습니다.

### POST /agent/chat

로그인은 선택입니다(이용 정지된 계정만 막음). 로그인하지 않으면 접속 주소(IP)에 소금을 섞은 해시로 사람을 알아보고, IP 자체는 저장하지 않습니다. 본문의 `site`(`main` 제주 한 바퀴 관광지 안내, 기본 · `dogam` 제주 술 도감 안내)는 어느 홈페이지 챗봇인지 정합니다. `messages` 는 앞선 대화 + 새 질문으로, 1~10개, 한 말은 1~500자, **마지막은 `user`**.

```json
{ "messages": [ { "role": "user", "content": "비 오는 날 갈 만한 곳?" } ] }
```

```json
{ "reply": "실내 관광지를 추천해요 …", "sources": [ /* Spot — 답에 이름이 나온, 서버가 DB 에서 찾은 곳만 */ ],
  "links": [ /* site=dogam 일 때만: { "title": "제주샘주", "href": "/dogam/breweries" } — 답에 이름이 나온 도감 항목 */ ], "free_left": 2 }
```

- `X-Gemini-Key` 가 없으면 서버 키로 답하고 무료 횟수를 씁니다(`free_left` = 남은 횟수). 있으면 그 키로 답하고 횟수를 쓰지 않습니다(`free_left` = `null`).
- `402` 무료 3번을 다 씀(내 키 필요) · `429` 너무 빠름(답 기다리는 중 · 1분 10번 초과) · `403` 이용 정지 · `422` 입력 한도 초과 · `502` AI 가 답하지 못함(무료 횟수는 줄지 않음) · `503` 서버 키가 없음, 또는 로그인 없는 사람들의 하루 전체 한도(300번) 도달 · `400` 내 키로 답을 받지 못함.
- 한 번 물을 때마다 사용량 한 줄(`ai_usage`, `mode = 'chat'`)을 적습니다. 질문 · 답 · 키는 적지 않습니다. SQL `011_chat_usage.sql` · `012_chat_client.sql` 을 먼저 실행해야 합니다.

### GET /agent/chat/quota

```json
{ "free_total": 3, "free_left": 1 }
```

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com", "is_admin": false, "suspended": false,
  "consented": true, "consent_version": "2026-12-04" }
```

- `is_admin`: 관리자면 `true`. 화면은 이 값으로 관리자 메뉴를 보일지 정합니다(막는 일은 서버가 합니다).
- `suspended`: 이용 정지된 계정이면 `true`. 정지된 계정은 찜 · 일정 주소가 모두 `403` 입니다. `/me` 와 누구나 보는 주소는 그대로 됩니다.
- `consented`: 지금 판(`consent_version`)의 개인정보 수집 · 이용 동의를 했으면 `true`. `false` 면 찜 · 일정 주소가 모두 `403` 이고, `/agent/plan` 은 일정을 돌려주되 자동 저장하지 않습니다. 화면은 `false` 일 때 동의창을 띄웁니다.
- `consent_version`: 지금 동의서의 판(날짜). 처리방침을 고치면 서버의 `services/consent.py` 의 `VERSION` 을 올리고, 그러면 모두의 `consented` 가 `false` 가 되어 다시 묻습니다.

### POST /me/consent

```json
{ "version": "2026-12-04", "agreed": ["collect", "age", "policy"] }
```

- `agreed` 는 화면에서 고른 [필수] 항목: `collect`(개인정보 수집 · 이용) · `age`(만 19세 이상) · `policy`(처리방침 확인). 셋 중 하나라도 빠지거나 `version` 이 지금 판과 다르면 `400`.
- 성공하면 `GET /me` 와 같은 모양(`consented: true`)을 돌려줍니다. 동의는 토큰의 주인에게만 적힙니다(DB `profiles.consent_version` · `consented_at`, [007](../supabase/migrations/007_consent.sql)).
- 처리방침 글은 웹 `/privacy` 에 있습니다.

### 찜

- `GET /me/favorites?size=20&cursor=` → `{ "items": [ Spot, ... ], "next_cursor": 31 }` (최근에 찜한 순. 숨긴 곳은 빠짐)
- `GET /me/favorites/12` → `{ "spot_id": 12, "favorite": true }` (이 한 곳을 찜했는지. 상세 화면의 하트가 씁니다 — 목록이 나뉘어 오므로 목록에서 찾지 않습니다)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips?size=20&cursor=` → `{ "items": [ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ], "next_cursor": null }` (최근에 저장한 순)
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)

## 관리자 주소

서버 환경변수 `ADMIN_EMAILS` 에 적힌 이메일로 로그인한 사람만 쓸 수 있습니다. 토큰이 없으면 `401`, 로그인은 했지만 관리자가 아니면 `403` 입니다. 사용자는 지우지 않고 정지하고, 여행지도 지우지 않고 숨깁니다(둘 다 되돌릴 수 있음). 양조장 · 술도 지우지 않고 숨깁니다(`hidden`).

### 사용자

- `GET /admin/users?q=&size=20&cursor=` → 최근에 가입한 순. `q` 는 이메일 일부.

```json
{
  "items": [
    { "id": "사용자 UUID", "email": "user@example.com", "suspended": false, "created_at": "2026-12-01T03:00:00+00:00", "favorite_count": 4, "trip_count": 1 }
  ],
  "next_cursor": null
}
```

- `PATCH /admin/users/{id}` 요청 `{ "suspended": true }` → 고친 뒤의 사용자. 없는 사용자면 `404`, 자기 자신을 정지하려 하면 `400`.

### 여행지

- `GET /admin/spots?q=&hidden=&size=20&cursor=` → `{ "items": [ AdminSpot, ... ], "next_cursor": 20, "total": 68 }`. 숨긴 곳도 함께 옵니다. `hidden=true` 면 숨긴 곳만, `hidden=false` 면 보이는 곳만.
- AdminSpot 은 Spot 에 `hidden`(숨김 여부)과 `source`(`sample` · `tourapi` · `admin`)가 더해진 모양입니다.
- `POST /admin/spots` → `201` AdminSpot. 필수는 `title`(1~60자), `category`, `area`. 선택은 `address`, `one_liner`, `overview`, `theme_tags`(5개까지), `indoor`, `lat`, `lng`, `image_url`(`https://` 로 시작하거나 서버 사진 폴더의 `/photos/파일.jpg`), `image_credit`(200자까지, 저작자 · 라이선스), `image_source_url`(`https://`).
- `PATCH /admin/spots/{id}` → 고친 뒤의 AdminSpot. 보낸 칸만 고칩니다. 숨기려면 `{ "hidden": true }`, 다시 보이려면 `{ "hidden": false }`. 사진도 `image_url` · `image_credit` · `image_source_url` 로 바꿉니다(받는 모양은 추가와 같음, 엉뚱한 주소는 `422`). 출처 두 칸(`image_credit` · `image_source_url`)은 빈 글자 `""` 로 보내면 지워집니다 — 사진을 바꿀 때 옛 사진의 출처가 남지 않게 하려는 것입니다. 없는 번호면 `404`, 보낸 칸이 없으면 `400`.
- `category` · `area` · `theme_tags` 는 `/meta` 의 선택지 안에서만 받습니다. 밖의 값이면 `422`.

### 도감 내용 — 양조장 · 제주 술 · 꽃 · 특산품 · 시장 · 음식점 (제주 술 도감 · 탐라아라길)

`local_breweries` · `local_drinks` · `local_flowers` · `local_products` · `local_shops` · `local_restaurants` 표를 고칩니다. 사용자 화면(`GET /topics/local`)이 같은 표를 읽으므로 바로 반영됩니다. 여섯 종류가 같은 주소 모양을 씁니다(`{kind}` 만 다름).

- `GET /admin/dogam/{kind}?q=&hidden=&size=20&cursor=` → `{ "items": [...], "next_cursor": 20, "total": 20 }`. 차례(`sort`) 순이고 커서는 마지막 줄의 `sort` 입니다(끝이면 `null`). `size` 는 1~50. `hidden=true` 면 숨긴 것만, `false` 면 보이는 것만. `total` 은 검색 · 필터에 맞는 전체 수. `q` 는 이름 · 마을 · 소개 · 목록 칸(술 이름 · 안주 등) 일부. 모르는 `kind` 는 `404`.
- 줄은 표의 칸 전부(`id` · `sort` · `hidden` 포함)입니다. 화면에서 고치지 않는 칸(술의 `profile` · `makers`, 특산품의 `uses` · `places`)도 그대로 옵니다.
- `POST /admin/dogam/{kind}` → `201` 줄. id 는 서버가 `brewery-…` 처럼 만들고 차례는 맨 뒤. 빠진 칸은 빈 글 · 빈 목록, 필수 칸이 없거나 틀리면 `422`(한국어 안내 한 줄).
- 칸과 검사(필수 `*`):
  - breweries: `name`* · `area`*(`제주시` · `서귀포시`) · `lat`* · `lng`*(제주 근처 32.5~34.5 · 125.5~127.5) · `town` · `drinks` · `products` · `note` · `address` · `phone` · `url`(`http(s)://`) · `visit` · `icon`
  - drinks: `name`* · `kind`* · `sool_group` · `strength` · `taste` · `story` · `pairing` · `icon`
  - flowers: `name`* · `months`*(1~12 달 목록) · `aragil`(빈 글이면 `null`) · `story`
  - products: `name`* · `kind`* · `months`* · `area` · `regions` · `note`
  - shops: `name`* · `area`* · `lat`* · `lng`* · `town` · `days` · `kinds` · `note`
  - restaurants: `name`* · `area`* · `lat`* · `lng`* · `kind` · `region` · `town` · `dishes` · `drinks` · `note`
- `PATCH /admin/dogam/{kind}/{id}` → 고친 뒤의 줄. 보낸 칸만 고칩니다. 숨기려면 `{ "hidden": true }`, 다시 보이려면 `{ "hidden": false }`. 숨긴 줄은 `GET /topics/local` 에서 빠집니다. 없는 id `404`, 보낸 칸 없음 `400`, `null` 값 · 표에 없는 칸(`sort` 포함) · 틀린 값 `422`.
- 지우는 주소는 없습니다(술의 만드는 곳 카드 · 양조장의 빚는 술 등이 이름으로 서로를 가리키기 때문). `DELETE` 는 `405`.
- DB 에 `supabase/migrations/012_local_hidden.sql`(양조장 · 술)과 `013_local_hidden_more.sql`(꽃 · 특산품 · 시장 · 음식점)의 `hidden` 칸이 먼저 있어야 숨김이 됩니다.
- 주의: `python -m tools.sync_local` 은 파일 자료로 이 표를 덮어씁니다. 화면에서 고친 것을 남기려면 다시 돌리지 마세요.

## 기업 주제 (2026-11-28 추가, 11-29 기업의 과제 조건 반영)

기업이 낸 질문 세 가지를 지금 있는 데이터로 푼 샘플 기능입니다. 로그인 없이 볼 수 있습니다. 계산은 `api/services/topics.py`, 글과 샘플 자료는 `api/data/topic_coast.json` · `topic_global.json` · `topic_local.json` 에 있습니다.

### GET /topics

```json
[ { "id": "coast", "company": "트윈쉽스", "field": "관광",
    "question": "여행자가 제주 해안의 관광지 · 명소 · 포구를 미리 보고 즐길 수 있게 하려면?",
    "title": "미리 보는 제주 해안", "summary": "...",
    "brief": { "scope": "제주 해안의 관광지 · 명소 · 포구", "target": "여행자", "format": "자유 — ...",
               "story": "해녀와 제주어 — 해안에서 만나는 바다 낱말",
               "rules": ["운항 시간 · 요금 · 개방 여부는 지어내지 않고 공식 링크로 안내합니다.", "..."],
               "present": ["누구를 위한 것인지 한 문장으로 말하기", "..."],
               "notice": "학습용 결과물입니다. 공식 안내가 아닙니다." } } ]
```

- `id` 는 `coast` · `global` · `local` 세 가지이고, 이 순서로 옵니다.
- `brief` 는 기업이 과제 소개 영상에서 내건 조건입니다 — 범위(`scope`) · 대상(`target`) · 형식(`format`), 만들 때 지킬 것(`rules`), 발표에서 보여 줄 것(`present`). `story` 는 이 샘플이 고른 제주 이야기입니다.
- 화면은 `brief.notice`(학습용 표시)를 주제 화면 맨 위에 늘 보여 줍니다.

### GET /topics/coast

바다 테마의 실외 여행지(위치가 있는 곳)를, 섬 가운데에서 본 방향으로 줄 세워 돌려줍니다. 북쪽(제주공항 쪽)에서 시작해 시계 방향으로 한 바퀴입니다.

```json
{
  "sections": [ { "id": "north", "label": "북쪽 해안", "count": 3 } ],
  "kinds": ["포구 · 항", "해변", "해안 명소"],
  "items": [ { "...Spot 의 모든 값": "", "kind": "해변", "section": "north" } ],
  "story": { "title": "해녀의 바다 낱말", "intro": "...", "words": [ { "word": "바당", "meaning": "바다" } ] },
  "manners": ["해녀 작업장(불턱 · 탈의장)과 마을어장은 일터입니다. ... 보기만 합니다."],
  "official": { "note": "운항 시간 · 요금 · 개방 여부는 이 화면에 적지 않았습니다. ...",
                "links": [ { "label": "비짓제주 (제주관광공사)", "what": "관광지 개방 · 요금 · 섬 여객선 안내", "url": "https://www.visitjeju.net" } ] }
}
```

- `sections` 는 늘 `north` · `east` · `south` · `west` 네 개입니다. `count` 는 그 구간의 곳 수.
- `items[].kind` 는 이름으로 가립니다 — "포구 · 등대 · ○○항"이면 `포구 · 항`, "해수욕장 · 해변"이면 `해변`, 나머지는 `해안 명소`.
- 한 번에 모두 옵니다(나눠 받지 않음). 구간 · 종류로 거르는 일은 화면이 합니다.
- `story`(제주 이야기) · `manners`(보기만 할 곳) · `official`(공식 링크)는 기업의 조건이라 늘 함께 옵니다. 운항 시간 · 요금 · 개방 여부는 응답 어디에도 넣지 않습니다.

### GET /topics/global

| 쿼리 | 뜻 |
|---|---|
| `lang` | `en`(기본) · `zh-TW`(번체) · `zh`(간체) · `ja`. 모르는 값이면 영어로 돌려줍니다 |

```json
{
  "lang": "en",
  "langs": [ { "code": "en", "label": "English" } ],
  "labels": { "why": "Why Jeju", "quiz": "Find your Jeju", "quiz_hint": "...", "result": "Your Jeju is",
              "retry": "Start over", "picks": "Places to start with", "tips": "Good to know",
              "detail": "See details", "more": "See more places like this", "korean_note": "...",
              "menu": "Read the menu", "menu_hint": "...", "wrong": "Apps say", "map": "Open in Google Maps",
              "korean": "Korean name", "seogwipo": "Seogwipo", "links": "Official sites", "learning": "Student project. ..." },
  "hero": { "title": "...", "body": "..." },
  "reasons": [ { "title": "...", "body": "..." } ],
  "tips": [ { "title": "...", "body": "..." } ],
  "themes": { "바다": "Sea" },
  "picks": [ { "theme": "바다", "name": "Udo Island", "blurb": "...", "korean": "우도", "seogwipo": false,
               "maps_url": "https://www.google.com/maps/search/?api=1&query=33.5,126.95", "spot": { "...Spot": "" } } ],
  "menu": [ { "korean": "몸국", "roman": "Momguk", "wrong": "Body Soup", "name": "Gulfweed and pork soup", "what": "..." } ],
  "links": [ { "label": "Visit Jeju (official tourism site)", "url": "https://www.visitjeju.net/en" } ],
  "quiz": [ { "id": "q1", "text": "...", "options": [ { "theme": "바다", "label": "..." } ] } ]
}
```

- `picks[].spot` 은 DB 에서 같은 이름으로 찾은 여행지입니다. 못 찾았거나 숨긴 곳이면 `null` 이고, 화면은 글만 보여 줍니다.
- `picks[].korean` 은 우리말 이름(택시 · 식당에서 보여 주는 용도), `seogwipo` 는 서귀포시에 있는 곳인지, `maps_url` 은 좌표로 여는 구글 지도 주소입니다. 위치를 모르면 `maps_url` 은 `null` 이고 화면은 링크를 그리지 않습니다.
- `menu` 는 번역 앱이 틀리는 제주 음식입니다. `wrong` 은 앱이 내놓는 틀린 이름(없으면 `null`), `name` · `what` 은 고른 말로 된 알맞은 이름과 설명입니다.
- `links` 는 공식 사이트입니다(말에 따라 주소가 다릅니다). 입국 규정 · 버스 노선처럼 바뀌는 정보는 본문에 적지 않고 여기로 보냅니다.
- `picks[].theme` 과 `quiz[].options[].theme` 은 우리말 테마 이름입니다. 화면은 가장 많이 고른 테마(같으면 먼저 고른 것)를 결과로 삼고, 그 테마의 `picks` 를 보여 줍니다. 보여 줄 이름은 `themes` 에서 찾습니다.

### GET /topics/local

| 쿼리 | 뜻 |
|---|---|
| `month` | 1~12. 없으면 한국 시각의 이번 달. 범위를 벗어나면 422 |

```json
{
  "month": 11,
  "notice": "학습용 결과물입니다(공식 안내가 아닙니다). ...",
  "company": { "name": "탐라아라길 양조장", "where": "제주시 구좌읍", "name_story": "...", "history": ["..."],
               "lineup": [ { "group": "꽃술 3종", "items": ["동백꽃", "유채꽃", "메밀꽃"] } ],
               "shop_url": "",
               "source": "탐라아라길 양조장의 과제 소개 영상 (2026년 11월)", "confirm": "도수 · 원료 · ... 회사에 확인한 정보만 쓰세요." },
  "flowers": [ { "id": "camellia", "name": "동백", "months": [12, 1, 2, 3], "story": "...", "aragil": "동백꽃", "in_bloom": false } ],
  "drinks": [ { "id": "omegi", "name": "오메기술", "kind": "맑은 술(약주)", "icon": "amphora", "sool_group": "yakju",
                "strength": "13~16도 안팎 (만드는 곳마다 다름)", "story": "...", "taste": "...", "pairing": ["옥돔구이", "빙떡"],
                "profile": { "strength": 2, "flavors": ["달콤", "새콤"], "foods": ["해산물", "가벼운 안주"] },
                "makers": [ { "name": "오메기술", "brewery": "제주샘주", "strength": "13 · 15도", "note": "...", "image": "",
                              "url": "https://thesool.com/front/find/M000000082/view.do?productId=PR00000292",
                              "type": "yakju" } ] } ],
  "sool_groups": [ { "id": "yakju", "name": "제주 약주 · 청주", "icon": "glass", "note": "..." } ],
  "products": [ { "id": "bangeo", "name": "방어", "kind": "수산물", "area": "모슬포", "months": [11, 12, 1, 2],
                  "note": "...", "in_season": true, "shops": ["dongmun", "olle", "daejeong"],
                  "regions": ["대정"], "uses": [ { "name": "방어회", "note": "..." } ],
                  "places": [ { "name": "모슬포항", "kind": "음식점 거리", "town": "서귀포시 대정읍 하모리", "note": "..." } ] } ],
  "shops": [ { "id": "dongmun", "name": "동문재래시장", "area": "제주시", "town": "이도1동", "lat": 33.512, "lng": 126.528,
               "days": "매일", "kinds": ["과일", "수산물", "..."], "note": "..." } ],
  "breweries": [ { "id": "jeju-saemju", "name": "제주샘주", "area": "제주시", "town": "애월읍",
                   "lat": 33.433, "lng": 126.357, "drinks": ["오메기술", "고소리술"], "icon": "amphora", "note": "...",
                   "address": "제주시 애월읍 애원로 283", "phone": "064-799-4225", "url": "https://jejusaemju.co.kr",
                   "products": ["오메기술", "고소리술", "니모메"], "visit": "시음 · 술 빚기 체험(예약)" } ],
  "restaurants": [ { "id": "moseulpo", "name": "모슬포항 방어 식당가", "kind": "음식점 거리", "area": "서귀포시", "region": "대정",
                     "town": "대정읍 하모리", "lat": 33.216, "lng": 126.251, "dishes": ["방어회"], "drinks": ["고소리술", "감귤 술"], "note": "..." } ],
  "pairing_notice": "짝 맞추기의 조합은 화면을 보여 주려고 지은 예시입니다(공식 추천이 아닙니다). ...",
  "pairings": [ { "id": "okdom-omegi", "food": "옥돔구이", "food_group": "해산물", "drink": "오메기술", "motif": "fish",
                  "months": [10, 11, 12, 1, 2], "season": "가을 · 겨울", "tags": ["짭짤", "달콤", "새콤"], "reason": "...", "dummy": true } ],
  "mine_notice": "나의 제주술의 색 · 술 짝은 화면을 보여 주려고 지은 예시입니다(공식 추천이 아닙니다). ...",
  "colors": [ { "id": "camellia", "no": "01", "name": "동백 붉은빛", "en": "Camellia Red", "hex": "#A3202C", "place": "위미 동백군락",
                "line": "...", "notes": ["묵직함", "구수"], "drinks": ["고소리술", "오메기술"], "food": ["흑돼지 수육"],
                "months": [11, 12, 1, 2, 3], "credit": { "author": "국립생태원", "license": "공공누리 제1유형" } } ],
  "heritage": [ { "drink": "오메기술", "history": "쌀이 귀한 섬에서 차조로 빚어 온 술." } ],
  "enjoy": {
    "notice": "축제 한 곳(...)만 ... 실제 행사이고, 나머지 ... 예시입니다. ...",
    "festivals": [ { "id": "jesulpe-2026", "name": "2026 제주한잔 우리술 페스티벌(제5회 제술페)", "when": "...", "place": "...",
                     "region": "제주 시내", "lat": 33.516, "lng": 126.566, "summary": "...", "programs": ["도슨트 투어"],
                     "source": "비짓제주", "source_url": "https://www.visitjeju.net/...", "status": "지난 행사",
                     "image": "/enjoy/festival.jpg", "credit": { "author": "jinho kim", "license": "CC0" }, "dummy": false } ],
    "promotions": [ { "id": "promo-oldtown", "name": "원도심 전통주 바 (예시)", "kind": "술집", "region": "제주 시내", "area": "제주시",
                      "town": "제주시 원도심", "lat": 33.513, "lng": 126.522, "offer": "...", "period": "...",
                      "drinks": ["오메기술", "고소리술"], "image": "/enjoy/bottles.jpg", "credit": { ... }, "dummy": true } ],
    "online": [ { "id": "thesool", "name": "더술닷컴", "kind": "전통주 안내 포털", "url": "https://thesool.com", "note": "...", "drinks": [], "dummy": false } ]
  }
}
```

- `company` 는 주제를 낸 양조장의 소개입니다. 과제 소개 영상에 나온 것만 담았고, 도수 · 원료 · 판매처는 넣지 않았습니다(`confirm` 이 그 안내).
- `company.shop_url` 은 회사가 알려 준 공식 구매처 주소입니다. 아직 확인 전이면 빈 글자("")이고, 화면은 그때 "구매처" 단추(쇼핑 검색)로 잇습니다.
- `flowers` 는 제주의 달마다 피는 꽃입니다. `aragil` 은 그 꽃으로 빚은 탐라아라길 꽃술의 이름(없으면 null). `in_bloom` 은 `month` 에 피는지. 순서는 바뀌지 않습니다.
- `drinks[].icon` · `breweries[].icon` 은 화면이 고를 그림의 이름입니다(`amphora` · `still` · `citrus` · `wheat` · `beer` · `bottle` · `mountain` · `bird` 등). 화면이 모르는 이름이면 기본 그림을 씁니다 — 술을 더할 때 `topic_local.json` 에 한 줄만 더하면 됩니다.
- `shops` 는 특산품을 살 수 있는 제주의 시장입니다. `days` 는 여는 날(오일장은 날짜 끝자리), `kinds` 는 주로 파는 특산품 종류입니다.
- `products[].shops` 는 그 특산품의 `kind` 를 파는 시장(`shops` 의 id)입니다. 서버가 `kinds` 로 짝지어 줍니다.
- 여섯 목록(`flowers` · `drinks` · `products` · `shops` · `breweries` · `restaurants`)은 DB 표(`local_*`, [005](../supabase/migrations/005_local_guide.sql) · [006](../supabase/migrations/006_local_more.sql) 마이그레이션)에서 `sort` 차례로 읽습니다. 서버에 DB 설정(`SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY`)이 없으면 `api/data/topic_local.json` 으로 대신하므로, 응답 모양은 어느 쪽이든 같습니다. `notice` · `company` 는 늘 파일에서 읽습니다.
- `products` 는 `month` 에 제철인 것(`in_season` = true)이 앞에 옵니다.
- `products[].regions` 는 그 특산품이 나는 지역입니다. 화면 그림 지도의 지역 이름(한경 · 한림 · 애월 · 제주 시내 · 조천 · 구좌 · 우도 · 성산 · 표선 · 남원 · 서귀포 시내 · 안덕 · 대정)을 씁니다. 빈 목록이면 제주 전역입니다.
- `products[].uses` 는 그 특산품으로 만드는 음식 · 제품, `products[].places` 는 그 특산품을 다루는 곳(시장 · 음식점 거리 · 가게 · 축제 · 체험 · 구경)입니다. 가게 하나하나가 아니라 거리 · 시장 단위로 적습니다.
- `drinks[].profile` 은 취향 찾기에 쓰는 술의 성격입니다. `strength` 1~3(가볍게 · 적당히 · 진하게), `flavors` 는 달콤 · 새콤 · 깔끔 · 구수 가운데, `foods` 는 고기 · 해산물 · 가벼운 안주 가운데에서 고릅니다. 사용자의 답과 견주는 계산은 화면이 합니다.
- `restaurants` 는 제주 술을 곁들이기 좋은 음식점 거리 · 시장 · 마을 식당입니다. `drinks` 는 어울리는 술(`drinks` 의 `name`), `region` 은 지도의 지역 이름입니다. 위치는 대략 값입니다.
- `breweries` 의 위치는 마을 수준의 대략 값입니다. 화면은 `notice` 를 반드시 함께 보여 줍니다.
- `drinks[].makers` 는 그 분류로 제주에서 빚는 술입니다 — 찾기 화면이 분류 단추 아래에 술 카드로 늘어놓습니다. `brewery` 는 `breweries` 의 `name`, `strength` 는 확인한 도수만, `note` 는 짧은 소개, `image` 는 사진 주소(더술닷컴 상품 사진 — 공공누리 제1유형이라 화면이 출처를 함께 적음. 없으면 빈 글 — 화면이 분류 그림과 "이미지 준비 중"을 씀), `url` 은 상세 페이지(더술닷컴 상품 페이지 등. `/` 로 시작하면 우리 사이트 안 주소 — 탐라아라길 술은 `/dogam/aragil`. 없으면 빈 글 — 화면이 양조장 `url`, 그것도 없으면 검색으로 잇습니다). 없으면 빈 목록입니다.
- `drinks` 는 제주 술의 갈래 9가지(오메기술 · 고소리술 · 제주 맑은 술 · 감귤 술 · 꽃술 · 제주 막걸리 · 제주 수제 맥주 · 제주 소주 · 그 밖의 제주 술)입니다. 화면은 `kind` 로 분류를 고르므로 갈래마다 `kind` 가 달라야 합니다. 갈래 정리는 [009](../supabase/migrations/009_drink_groups.sql) 마이그레이션. 맛이 하나로 정해지지 않는 꽃술 · 기타는 `profile.flavors` 가 빈 목록이고, 화면은 이런 분류를 취향 찾기에서 뺍니다.
- `drinks[].sool_group` 은 그 술 갈래가 드는 찾기 메뉴(`sool_groups` 의 `id`)입니다 — 분류 표. 오메기술은 `yakju`, 고소리술은 `soju` 처럼 아홉 갈래마다 하나입니다. 홈 · 경험하기 · 나의 제주술 · 곁들일 곳 · 즐기기가 술 이름에서 이 값을 찾아 찾기의 그 갈래(`/dogam/drinks?group=<id>`)로 잇고 같은 그림을 씁니다. 없으면 빈 글입니다.
- `sool_groups` 는 찾기 화면의 메뉴입니다. 누구나 아는 술 갈래와 꽃술 일곱 — 제주 막걸리(`makgeolli`) · 제주 약주 · 청주(`yakju`) · 제주 맥주(`beer`) · 제주 소주(`soju`) · 제주 과실주 / 와인(`fruit`) · 제주 꽃술(`flower`, 탐라아라길) · 제주 이색주(`etc`, 이름을 "제주 기타"에서 바꿨고 메뉴 맨 앞, 그다음이 제주 꽃술) — 이고, `drinks[].makers[].type` 이 분류의 `id` 를 가리킵니다(술 한 병은 한 분류에만 듭니다). 종류를 확인하지 못한 술(회사에 확인 전인 탐라아라길 술 포함)은 `etc` 입니다. `icon` 은 화면이 고를 그림 이름(모르면 기본 그림)입니다. 파일(`topic_local.json`)에서만 읽습니다(DB 표 없음). 화면은 이제 `drinks[].kind` 가 아니라 이 분류로 찾기 메뉴를 만듭니다.
- `breweries[].address` · `phone` · `url` · `products` · `visit` 는 공공데이터 "제주특별자치도_전통주제조업체현황"(2026-08-31) · 더술닷컴 · 양조장의 공개 안내를 모은 방문 정보입니다. 모르는 칸은 빈 글(또는 빈 목록)이고, 화면은 빈 칸을 숨긴 채 "가기 전에 전화나 지도로 확인" 안내를 함께 보여 줍니다. 전화는 업체가 공개한 대표 번호만 적습니다. DB 칸은 [008](../supabase/migrations/008_local_brewery_details.sql) 마이그레이션.
- `colors` 는 나의 제주술 · 색으로 찾기의 제주의 빛 여덟 가지입니다. `id` 는 사진 파일 이름(`web/public/mine/<id>.jpg`)과 같고, `drinks` 는 도감 술의 `name`(앞이 으뜸), `months` 는 그 빛이 제철인 달, `credit` 은 사진 출처입니다. `heritage` 는 전통주로 찾기의 술(`drinks` 의 `name`)마다 역사 한 줄입니다. 짝은 예시라 화면은 `mine_notice` 를 함께 보여 줍니다. 파일(`topic_local.json`)에서만 읽습니다(DB 표 없음).
- `enjoy` 는 06 즐기기 화면의 자료입니다. `festivals` 는 제주 전통주를 맛볼 수 있는 축제 · 행사(`dummy: false` 는 `source_url` 에서 확인한 실제 행사), `promotions` 는 전통주 구매처(`kind` 가 "구매처")와 프로모션을 하는 음식점(`kind` 가 술집 · 식당)(`area` 는 제주시 · 서귀포시, `region` 은 지도의 지역 이름, `hours` 영업 시간 · `closed` 쉬는 날 · `detail` 설명은 자세히 칸에서만 쓰며 비어도 됨), `online` 은 제주 술을 사거나 찾아보는 사이트(`url` 이 빈 글자면 아직 잇지 않은 예시)입니다. `image` 는 웹의 사진 주소(`web/public/enjoy/`, 비면 화면이 "이미지 준비중"), `drinks` 는 `drinks` 의 `name` 입니다. 실제 행사 하나 말고는 예시라 화면은 `enjoy.notice` 를 함께 보여 줍니다. 파일(`topic_local.json`)에서만 읽습니다(DB 표 없음).
- `pairings` 는 음식으로 찾기(나의 제주술) 화면의 제주 향토 음식 × 제주 술 한 쌍입니다. `drink` 는 `drinks` 의 `name`, `food_group` 은 해산물 · 고기 · 가벼운 안주(취향 찾기 `profile.foods` 와 같은 말), `motif` 는 화면이 그릴 음식 그림 이름(fish · soup · noodle · board · sashimi · squid · roll · rice-cake · cold-bowl · porridge · pot · pancake · grill · chicken · cheese · salad — 모르는 이름이면 기본 그림), `tags` 는 맛 꼬리표, `popular` 는 닭강정 · 초밥 같은 대중 음식 표시(없으면 `false` = 향토 음식 — 화면은 무리마다 향토 음식 아래에 따로 보여 줍니다), `source` 는 짝의 출처(대중 음식은 더술닷컴 제주 술 상세의 "어울리는 음식", 비면 지은 예시)입니다. 향토 음식 짝은 조합을 담은 공공데이터가 없어 지은 예시(`dummy: true`)이고, 화면은 `pairing_notice` 를 함께 보여 줍니다. 파일(`topic_local.json`)에서만 읽습니다(DB 표 없음). 조사 내용은 [pairing/README.md](pairing/README.md).
