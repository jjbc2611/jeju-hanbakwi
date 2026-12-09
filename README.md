# 제주 술 도감 · 탐라아라길 — 제주의 계절을, 한 잔에

꽃이 피는 달을 따라 빚은 제주의 술과 그 곁에 놓일 제철의 맛을 **알고, 찾고, 경험하는** 도감입니다.

## 목차

1. [소개](#1-소개)  2. [화면](#2-화면)  3. [주소(웹 · 서버 · 영상 · 포트폴리오)](#3-주소)
4. [구조 그림](#4-구조-그림)  5. [내가 바꾼 것](#5-내가-바꾼-것)  6. [막혔던 것과 해결](#6-막혔던-것과-해결)  7. [배운 점](#7-배운-점)  8. [출처](#8-출처)

부록: [처음 실행하기](#처음-실행하기-튜토리얼) · [매일 켜는 순서](#다시-열었을-때--매일-켜는-순서) · [VS Code](#vs-code-에서-작업하기) · [실측 점검](#실측-점검--서버와-db-가-정말-연결됐는지) · [데이터 가져오기](#데이터-가져오기) · [내 주제로 바꾸기](#내-주제로-바꾸기--세-가지만) · [일차별 브랜치](#일차별-브랜치) · [검사 · 테스트](#검사--테스트) · [배포](#배포) · [문서](#문서) · [지키는 규칙](#지키는-규칙) · [쓰는 외부 서비스](#쓰는-외부-서비스)

## 1. 소개

기업 과제 「탐라아라길 양조장」을 바탕으로 제주의 계절 · 꽃 · 술 · 특산품을 하나의 도감으로 묶었습니다. 웹(`/dogam`)과 Flutter 앱(첫 화면)이 **같은 서버, 같은 DB** 를 씁니다. 수업 샘플 「제주 한 바퀴」 위에 내 주제로 만든 학습용 결과물이며, 공식 안내가 아닙니다.

| 장 | 이름 | 하는 일 | 웹 주소 |
|---|---|---|---|
| 01 | 나의 제주술 | 색 · 취향 · 음식 · 전통으로 내게 맞는 술 찾기 | `/dogam/mine` |
| 02 | 탐라아라길 | 양조장 이야기 · 꽃술 3종 · 푸드페어링 4종 | `/dogam/aragil` |
| 03 | 제주알기 | 달마다 피는 꽃과 제철 특산품 | `/dogam/season` |
| 04 | 찾기 | 제주 술 도감 (술 목록 · 상세) | `/dogam/drinks` |
| 05 | 경험하기 | 양조장 찾아가기 (그림 지도) | `/dogam/breweries` |
| 06 | 즐기기 | 축제 · 프로모션 · 온라인 구매 | `/dogam/table` |

앱은 같은 여섯 장을 첫 화면에서 보여 줍니다. 수업 샘플의 기능(관광지 탐색 · AI 일정 · 찜 · 구글 로그인)도 그대로 들어 있습니다.

> 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않습니다.

## 2. 화면

| 웹 (1280 폭) | 휴대폰 폭 (390px) |
|---|---|
| <img src="portfolio/screen-web-home.png" alt="도감 홈 첫 화면" width="480"> | <img src="portfolio/screen-phone.png" alt="휴대폰 폭의 홈 · 색으로 찾기 · 양조장 · 즐기기" width="480"> |

장마다의 화면과 설명은 [포트폴리오](portfolio/tamra-aragil.pdf) 9~16쪽에 있습니다.

## 3. 주소

| 무엇 | 어디 |
|---|---|
| 웹 (Vercel) | <https://jeju-sool-dogam.vercel.app/dogam> |
| 서버 (Vercel) | <https://jeju-hanbakwi-api-ten.vercel.app/health> (운영의 `/docs` 는 보안상 닫힘 — 필요하면 `ENABLE_DOCS=1`) |
| 기능 소개 영상 (1분 59초, 합성 음성 해설 · 자막) | [portfolio/제주술도감_탐라아라길.mp4](portfolio/%EC%A0%9C%EC%A3%BC%EC%88%A0%EB%8F%84%EA%B0%90_%ED%83%90%EB%9D%BC%EC%95%84%EB%9D%BC%EA%B8%B8.mp4) — 파일을 누른 뒤 "View raw" 로 내려받아 봅니다 |
| 포트폴리오 (pptx 21장 · 같은 내용 pdf) | [portfolio/제주술도감_탐라아라길.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%88%A0%EB%8F%84%EA%B0%90_%ED%83%90%EB%9D%BC%EC%95%84%EB%9D%BC%EA%B8%B8.pptx) · 발표용 7장 [portfolio/제주술도감_발표7장.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%88%A0%EB%8F%84%EA%B0%90_%EB%B0%9C%ED%91%9C7%EC%9E%A5.pptx) · [portfolio/tamra-aragil.pdf](portfolio/tamra-aragil.pdf) |
| 배포 주소 QR 코드 | [docs/qr-vercel.png](docs/qr-vercel.png) — 휴대폰 카메라로 찍으면 도감 홈이 열립니다 |
| GitHub 코드 | <https://github.com/jjbc2611/jeju-hanbakwi> (`my-jeju` 브랜치에서 작업 → `main` 에 합쳐 배포) |

<img src="docs/qr-vercel.png" alt="배포된 도감 홈으로 가는 QR 코드" width="160">

> `portfolio/` 폴더의 `jeju_*` 파일은 강사 샘플(「제주 한 바퀴」)의 제출물입니다.

## 4. 구조 그림

```
[web  Next.js ] ─┐                     ┌─ Supabase (PostgreSQL local_* 표 · 구글 로그인)
                 ├─→ [api  FastAPI] ───┼─ api/data/topic_local.json (DB 설정이 없을 때)
[app  Flutter ] ─┘   GET /topics/local └─ Gemini · Open-Meteo (샘플의 AI 일정 · 날씨)
```

| 폴더 | 내용 |
|---|---|
| `api/` | 서버 (FastAPI) · 데이터 넣는 도구 · 테스트 |
| `web/` | 웹 화면 (Next.js 16, Tailwind) — 도감은 `web/src/app/dogam/` |
| `app/` | 앱 화면 (Flutter — 안드로이드 · 웹) |
| `supabase/migrations/` | DB 테이블 정의 (SQL, 001 ~ 007) |
| `docs/` | 문서 (아래 "문서" 표) |
| `portfolio/` | 제출물 (포트폴리오 · 소개 영상) |

화면(web, app)은 데이터를 **반드시 서버(api)를 거쳐** 받습니다. 자세한 것은 [구조와 설계](docs/architecture.md).

**쓴 기술**: Next.js 16 · React · Tailwind (웹) / Flutter (앱) / FastAPI · Python (서버) / Supabase PostgreSQL (DB · 구글 로그인) / Vercel (배포) / Google Gemini (AI 일정) / pytest · Jest · flutter test (테스트)

## 5. 내가 바꾼 것

수업 샘플 「제주 한 바퀴」(관광지 · AI 일정) 위에 커밋 59개로 제주 술 도감을 세웠습니다.

- **서버**: 도감 자료를 DB 표(`local_*`, 마이그레이션 005 · 006)로 옮기고, 특산품 산지 · 쓰임 · 다루는 곳, 술 취향 정보, 음식 × 술 20쌍, 제주의 빛 8가지, 즐기기 자료를 `GET /topics/local` 하나로 내줌
- **웹**: `/dogam` 을 따로 서는 홈페이지로(사이트 첫 화면도 도감 홈), 직접 그린 섬 풍경 · 읍면 그림 지도 · 술 그림, 01 나의 제주술 네 갈래, 06 즐기기 오프라인 · 온라인
- **앱**: 첫 화면을 도감 홈으로, 웹의 화면을 앱으로 옮기고 그림 · 글꼴(Noto Serif KR)을 웹과 같게, Flutter 3.50 에 맞춘 안드로이드 빌드
- **개인정보 동의**: 처음 로그인(회원 가입) 전에 [필수] 수집 · 이용 동의 · 만 19세 이상 · 처리방침 확인을 받고, 서버가 사용자별로 동의서 판을 기록(동의 전에는 찜 · 일정 저장을 막음). 처리방침은 웹 [`/privacy`](https://jeju-sool-dogam.vercel.app/privacy)
- 디자인은 바꾸기 전에 예시본을 먼저 만들어 확인받고, 화면 변경은 웹과 앱에 함께 반영

## 6. 막혔던 것과 해결

| 막힌 것 | 해결 |
|---|---|
| `main` 과 작업 브랜치를 한꺼번에 푸시했더니 운영 주소에 새 서버가 올라가지 않음 | `main` 만 따로 푸시 |
| 여행지 사진이 같은 것을 반복(83묶음 · 318곳) | 관리자 화면에서 사진 · 출처를 바꾸게 하고 248곳 교체 |
| 휴대폰 폭에서 "판타지" 단추 글자가 두 줄로 꺾임 | 단추 안쪽 여백 · 아이콘을 줄임 |
| 로그인 뒤 흐름 · 실제 폰은 확인 못 함 | 확인 못 한 것은 ⏳ 로 남기고 ✅ 로 적지 않음 ([체크리스트](docs/CHECKLIST.md)) |

## 7. 배운 점

- **층을 나누면 바꾸기 쉽다** — 자료를 파일에서 DB 표로 옮길 때도 화면 코드는 그대로였습니다.
- **예시본이 시간을 아낀다** — 시안 이미지를 먼저 보고 고르니 다시 만드는 일이 줄었습니다.
- **확인한 것만 확인했다고 적는다** — 테스트 통과와 "배포 주소에서 실제로 보임"은 다릅니다. 배포 뒤 다시 열어 봅니다.
- **사실과 예시를 나눈다** — 실제 행사와 지은 예시를 자료(`dummy`)와 화면(안내문)에서 구분해야 믿을 수 있는 도감이 됩니다.

## 8. 출처

- 수업 샘플: 「제주 한 바퀴」 <https://github.com/lsy3709/jeju-hanbakwi>
- 기업 과제: 탐라아라길 양조장의 과제 소개 영상(2026년 11월) — 회사 소개에 나온 것만 사용
- 사진: 위키미디어 공용 · 국립생태원(공공누리 제1유형) 등 공개 라이선스 — 파일별 출처는 [사진 출처](docs/photo-credits.md)
- 행사: 2026 제주한잔 우리술 페스티벌 — 비짓제주 · 공식 포스터
- 지도: 도감의 그림 지도는 직접 그린 SVG, 샘플의 탐색 지도는 © OpenStreetMap contributors
- 포트폴리오 · 소개 영상 · 코드는 Claude Code 와 함께 만들었습니다. 영상의 목소리는 합성 음성(edge-tts)입니다.

---

## 처음 실행하기 (튜토리얼)

### 0. 준비물

| 도구 | 버전 (확인한 것) | 확인 명령 |
|---|---|---|
| Git | 아무거나 | `git --version` |
| Python | 3.12 이상 (3.15) | `python --version` |
| Node.js | 22 이상 (26) | `node -v` |
| Flutter | 3.35 이상 (3.50) | `flutter --version` |
| Supabase 프로젝트 | 무료 등급 | <https://supabase.com> |

폴더는 `C:\work\jeju\jeju-hanbakwi` 처럼 **영문 경로**에 둡니다.

```powershell
git clone https://github.com/jjbc2611/jeju-hanbakwi.git
cd jeju-hanbakwi
git switch my-jeju
```

### 1. DB 만들기 (처음 한 번)

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 을 **번호 순서대로**(001 → 007) 붙여 넣고 실행합니다.

### 2. 서버 (api)

```powershell
cd api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
copy .env.example .env          # .env 를 열어 SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY 등을 채웁니다
python -m tools.sync_spots --sample   # 샘플 관광지 68건
python -m tools.sync_local            # 술 · 특산품 도감 자료
uvicorn main:app --reload --port 8000
```

`http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. Supabase 값을 아직 안 넣었으면 도감 화면은 파일 자료(`api/data/`)로 나옵니다.

### 3. 웹 (web)

```powershell
cd web
npm install
copy .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000 과 Supabase 공개 값
npm run dev
```

`http://localhost:3000/dogam` 이 도감 홈입니다.

### 4. 앱 (app)

**서버(2번)를 먼저 켜 둡니다.**

```powershell
cd app
flutter pub get
copy env.example.json env.json
flutter run -d chrome --dart-define-from-file=env.json   # 크롬으로 (가장 빠름)
flutter run --dart-define-from-file=env.json             # 켜 둔 에뮬레이터 · 폰으로
```

- `env.json` 의 `API_URL` 이 `http://10.0.2.2:8000` 이면 에뮬레이터는 내 PC 의 서버를, 크롬은 `http://localhost:8000` 을 부릅니다.
- 에뮬레이터 만들기 · 실제 폰 연결 · 막힐 때는 [앱 실행하기](docs/app-run.md).

### 5. 구글 로그인 켜기 (선택)

Google Cloud 에서 OAuth 클라이언트를 만들어 Supabase > Authentication > Google 에 넣고, Redirect URLs 에 웹 주소(`http://localhost:3000/my` 등)와 앱 주소(`com.goldmagnet.jejuhanbakwi://login-callback`)를 넣습니다. 화면별 순서는 [배포 안내](docs/deploy.md) 4단계.

## 다시 열었을 때 — 매일 켜는 순서

처음 실행하기(위)를 한 번 마쳤다면, 저장소 맨 위 폴더의 PowerShell 에서 **명령 하나로 켜고 끕니다.**

```powershell
.\start.ps1            # 서버(8000) + 웹(3000)을 켜고 브라우저로 도감 홈을 엽니다
.\start.ps1 -App       # Flutter 앱(크롬)도 함께
.\stop.ps1             # 켠 것을 모두 끕니다 (포트를 쥔 프로그램까지)
```

> "스크립트를 실행할 수 없습니다" 가 나오면 한 번만 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` 를 실행합니다.

손으로 켤 때는 언제나 **서버 → 웹 · 앱** 순서입니다.

1. 터미널 1: `cd api` → `.venv\Scripts\activate` → `uvicorn main:app --reload --port 8000`
2. 터미널 2: `cd web` → `npm run dev`
3. 브라우저: <http://localhost:3000/dogam> · 서버 문서 <http://localhost:8000/docs>
4. (앱) 터미널 3: `cd app` → `flutter run -d chrome --dart-define-from-file=env.json`

끌 때는 각 터미널에서 `Ctrl+C`. 더 자세한 상황별 순서는 [시작하는 방법](docs/start.md).

## VS Code 에서 작업하기

1. 저장소 폴더를 VS Code 로 열고, 오른쪽 아래 "권장 확장 설치" 를 누릅니다.
2. `Ctrl+Shift+P` → `Tasks: Run Task` 에서 아래 작업을 고릅니다. (설정은 [.vscode/tasks.json](.vscode/tasks.json))

| 작업 | 하는 일 |
|---|---|
| 서버 + 웹 함께 실행 | 서버(8000)와 웹(3000)을 켬 |
| 앱 실행 — 크롬 · 에뮬레이터 | Flutter 앱 켜기 (서버를 먼저 켜 둠) |
| 검사: pytest · 웹 · 앱 | 아래 "검사 · 테스트"의 명령을 한 번에 |
| 검사: 실측 점검 | 켜져 있는 서버 + DB 연결 확인 |
| 데이터: 샘플 관광지 넣기 | `sync_spots --sample` |

## 실측 점검 — 서버와 DB 가 정말 연결됐는지

단위 테스트(`pytest`)는 가짜 DB 로 논리를 보고, 이 도구는 **진짜 서버 · 진짜 DB** 로 연결을 봅니다. 서버를 먼저 켠 뒤 `api/` 에서 실행합니다.

```powershell
python -m tools.check_live                                   # 로그인 없이 볼 수 있는 것만
python -m tools.check_live --api https://jeju-hanbakwi-api-ten.vercel.app   # 배포한 서버 점검
python -m tools.check_live --skip-ai                         # AI 일정은 건너뛰기 (호출 한도 아낌)
```

## 데이터 가져오기

`api/` 에서 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.

```powershell
python -m tools.sync_local --dry-run   # 제주 술 · 특산품 도감 자료 — DB 에 넣지 않고 줄 수만 보기
python -m tools.sync_local             # api/data/topic_local.json 을 DB 의 local_* 표에 넣기
python -m tools.sync_spots --sample    # 샘플 관광지 68건 (수업 샘플의 기능용)
```

> 도감 자료는 `api/data/topic_local.json` 이 원본입니다. 사진 출처는 [사진 출처](docs/photo-credits.md). 분류가 틀린 곳은 규칙을 늘리지 말고 `api/transform.py` 의 `CORRECTIONS` 표에 한 줄 더합니다.

## 내 주제로 바꾸기 — 세 가지만

| 바꿀 것 | 어디를 | 이 프로젝트에서는 |
|---|---|---|
| 데이터 | `api/data/topic_local.json` → `tools.sync_local` | 제주의 술 · 꽃 · 특산품 · 양조장 · 음식 짝 |
| 브랜드 | `web/src/lib/brand.ts` · `app/lib/brand.dart` | 이름 · 문구 (웹 도감 화면은 `web/src/app/dogam/`) |
| 디자인 | `web/src/app/globals.css` · `app/lib/theme.dart` | 토큰은 [화면 · 디자인 기준](docs/design.md) |

## 일차별 브랜치

수업은 강사 저장소 <https://github.com/lsy3709/jeju-hanbakwi> 의 `step-1` ~ `step-7` 브랜치를 따라 진행했고, 내 작업은 `my-jeju` 브랜치에 쌓았습니다. 막히면 해당 일차 브랜치와 비교해 봅니다.

## 검사 · 테스트

고친 뒤 아래가 모두 통과해야 합니다.

```powershell
cd api; pytest
cd web; npm run lint; npx tsc --noEmit; npm test; npm run build
cd app; flutter analyze; flutter test
```

무엇을 확인했는지는 [체크리스트](docs/CHECKLIST.md)에 적습니다.

## 배포

`my-jeju` 브랜치에서 PR 을 만들어 `main` 에 합치면 Vercel 이 웹 · 서버 두 프로젝트를 자동으로 배포합니다.

| 조각 | Vercel 프로젝트 | 주소 |
|---|---|---|
| 웹 (`web/`) | 웹 프로젝트 | <https://jeju-sool-dogam.vercel.app/> |
| 서버 (`api/`) | `jeju-hanbakwi-api` | <https://jeju-hanbakwi-api-ten.vercel.app/> |

처음 올리는 순서는 [배포 안내](docs/deploy.md).

## 문서

| 문서 | 내용 |
|---|---|
| [시작하는 방법](docs/start.md) | 배포된 것 써 보기, 로컬에서 전부 켜기, 매일 다시 켜는 순서 |
| [앱 실행하기](docs/app-run.md) | 크롬 · 에뮬레이터 · 실제 폰으로 앱 켜기 |
| [구조와 설계](docs/architecture.md) | 층 나누기, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹 · 앱이 함께 쓰는 약속) |
| [화면 · 디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [스토어에 앱 올리기](docs/store-release.md) | 구글 플레이 · 앱 스토어 등록 비용 · 조건 · 순서 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | "이걸 바꾸려면 어디를", 사고 대응 |
| [인수인계](docs/HANDOFF.md) | 지금 상태 · 최근 작업 · 남은 일 · 일하는 방식 한 장 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고 무엇이 남았는지 |
| [기업 주제 샘플](docs/topics.md) | 술과 특산품 주제를 데이터로 풀어 본 것 |
| [사진 출처](docs/photo-credits.md) | 사진의 저작자와 라이선스 |

## 지키는 규칙

1. 화면(web, app)은 DB · AI · 외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** 로그인만 예외입니다.
2. **비밀 키는 `api/.env` 에만** 둡니다. `.env` · `.env.local` · `env.json` 은 git 에 올리지 않습니다.
3. 화면 변경은 웹과 앱에 **함께** 반영합니다.
4. AI 코딩 도구용 규칙은 [AGENTS.md](AGENTS.md).

## 쓰는 외부 서비스

Supabase(DB · 구글 로그인) · Vercel(배포) · Google Gemini(AI 일정) · Open-Meteo(날씨) · 한국관광공사 TourAPI · OpenStreetMap — 모두 무료 등급.
