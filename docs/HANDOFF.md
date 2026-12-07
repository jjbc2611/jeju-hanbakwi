# 인수인계 — 제주 한 바퀴 · 제주 술 도감(탐라아라길)

마지막 갱신: 2026-12-07 · 작성: Claude(사용자와 함께 작업한 내용 정리)

이 문서는 **다음에 이어서 작업할 사람(또는 다음 AI 세션)**이 처음 읽을 한 장입니다.
무엇을 확인했는지 하나하나는 [체크리스트](CHECKLIST.md), 서버 약속은 [API 명세](api.md), 구조는 [구조와 설계](architecture.md)에 있습니다.

---

## 1. 지금 상태 한눈에

| 항목 | 상태 |
|---|---|
| 배포 웹 | https://jeju-hanbakwi-sand.vercel.app/dogam — `main` 에 합치면 Vercel 이 자동 배포 |
| 배포 서버 | https://jeju-hanbakwi-api-ten.vercel.app (`/topics/local` 이 도감 자료) |
| DB | Supabase 프로젝트 myjeju2. 마이그레이션 `supabase/migrations/` 의 009 · 010 은 배포 DB 에 실행 확인(그 앞 번호는 체크리스트의 각 칸 참고) |
| 작업 브랜치 | `my-jeju` (여기서 작업 → PR → `main` 에 합침) |
| 마지막 배포 | PR #14 합침(`2afdc2a`, 2026-12-07) — 웹 · 서버 모두 배포 성공, 배포 화면 확인함 |
| `main` 에 아직 없는 것 | 문서 커밋만(배포 확인 기록 · 이 인수인계). 다음 PR 때 함께 들어감 |
| 웹 | 최신. 검사(lint · tsc · `npm test` 250건 · build) 통과 |
| 앱(Flutter) | **웹보다 두 단계 뒤** — 아래 "3. 남은 일" ① ② |
| 서버 | 최신. `pytest` 232건 통과 |

## 2. 최근 작업 내역 (2026-12-07)

차례대로 합친 PR 입니다. 각 PR 의 확인 내용은 체크리스트의 같은 이름 칸에 있습니다.

| PR | 내용 | 웹 | 앱 |
|---|---|---|---|
| #9 | 찾기 · 경험하기 — 제주 술 카드 58종 · 양조장 방문 정보 | ✅ | ✅(#12) |
| #10 · #11 | 찾기 메뉴 7갈래(막걸리 · 약주 · 청주 · 맥주 · 소주 · 과실주 / 와인 · 꽃술 · 기타) · 탐라아라길 맨 앞 · 쪽 나누기, 마이그레이션 009 | ✅ | ✅(#12) |
| #12 | 앱: 찾기 7갈래 · 경험하기 양조장 방문 정보를 웹과 맞춤 | — | ✅ |
| #13 | **홈페이지 전체를 04 찾기 술 갈래와 잇기** — 술 9갈래마다 `sool_group`(분류 표), 홈 04 칸 · 경험하기 · 나의 제주술 · 곁들일 곳 · 즐기기 꼬리표가 찾기의 갈래로 이어짐. 취향으로 찾기 "선택 안 함". 마이그레이션 010 | ✅ | ⏳ |
| #14 | **나의 제주술 네 갈래를 찾기 카드로** — 색 · 취향 · 음식 · 전통주 결과 끝에 공통 "찾기 바로가기 카드"(술 2가지, 카드 전체 링크). 구매처 · 양조장 · 시장 단추 없앰. 음식으로 찾기: 01 해산물 · 02 고기 · 03 떡 · 가벼운 안주 섹션, 섹션 안에서 향토 음식 아래 대중 음식 11개(더술닷컴 "어울리는 음식"을 따름, 출처 표시). 음식 사러 가기 · 술 사러 가기 카드 모양 맞춤 | ✅ | ⏳ |

### 이번에 생긴 핵심 개념

- **분류 표 `sool_group`** — 옛 술 9갈래(오메기술 · 고소리술 · 제주 맑은 술 …)를 찾기 메뉴 7갈래 id 로 잇는 표. 다른 메뉴는 술 이름 → `groupOfDrink` → `/dogam/drinks?group=<id>` 로 찾기와 이어집니다. 새 술 이름을 쓰면 이 표에 먼저 넣어야 합니다(pytest 가 검사).
- **찾기 바로가기 카드 `SoolFindCard`**(`web/src/components/local/LocalParts.tsx`) — 갈래 그림 · 이름 · N종 · 술 2가지 · "찾기에서 보기". 계산은 `lib/aragil.ts` 의 `groupPreview` · `onePerGroup`.
- **음식 짝 `pairings`** — 파일(`api/data/topic_local.json`)에서만 읽음(DB 표 없음). `popular`(대중 음식) · `source`(출처) 칸. 향토 음식 20개는 지은 예시(`dummy: true`), 대중 음식 11개는 더술닷컴 출처. 섹션 계산은 `lib/pairing.ts` 의 `foodSections` · `sectionOf` · `splitPopular`.

## 3. 남은 일 (체크리스트)

| # | 할 일 | 어디를 | 상태 |
|---|---|---|---|
| ① | **앱에 #13 맞추기** — 홈 04 칸 7갈래 카드, 경험하기 술 단추를 찾기 갈래로, 나의 제주술 결과 → 찾기 갈래 링크, 취향 "선택 안 함" | `app/lib/models/local_guide.dart`(sool_group), `dogam.dart` · `dogam_match.dart`, `screens/dogam/dogam_home_screen.dart` · `breweries_screen.dart` · `mine_taste_way.dart` · `table_places.dart` | ⏳ 사용자가 "웹 먼저"로 정함 |
| ② | **앱에 #14 맞추기** — 찾기 바로가기 카드, 구매 · 양조장 · 시장 단추 없애기, 음식 01–03 섹션 · 대중 음식 · 출처 한 줄, 두 사러 가기 카드 | `models/local_guide.dart`(popular · source), `dogam_pairing.dart`, `screens/dogam/mine_color_way.dart` · `mine_taste_way.dart` · `mine_food_way.dart` · `mine_heritage_way.dart` · `dogam_parts.dart`, `dogam_icons.dart`(chicken · cheese · salad) | ⏳ 사용자가 "나머지 과정은 그 이후"로 정함 |
| ③ | 앱 확인 — `flutter analyze` · `flutter test`, 안드로이드 에뮬레이터 화면 | `app/` | ⏳ ①② 뒤 |
| ④ | 문서 커밋을 `main` 에 합치기 | 다음 PR 에 함께 | ⏳ |
| ⑤ | 배포 웹 로그인 — Vercel 웹 프로젝트에 `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY` 넣기(공개 키만) | Vercel 대시보드 | ⏳ 사람이 직접(체크리스트 "개인정보 처리방침" 칸) |
| ⑥ | 향토 음식 짝 20개는 아직 지은 예시 — 출처 있는 자료로 바꿀지 | `api/data/topic_local.json` 의 `pairings` | ⏳ 정하지 않음 |
| ⑦ | 프로모션 · 온라인 상점 · 행사 일부는 예시(실제 업체 확인 전) | `topic_local.json` 의 `enjoy` | ⏳ |

앱을 맞출 때는 웹의 같은 이름 함수(`groupPreview`, `onePerGroup`, `foodSections`, `sectionOf`, `splitPopular`, `hasCriteria` …)와 테스트를 그대로 옮기면 됩니다. 웹 테스트 파일: `web/src/lib/aragil.test.ts` · `pairing.test.ts` · `match.test.ts` · `breweryDrinks.test.ts`.

## 4. 일하는 방식 (사용자와 정한 것)

- **모든 답 · 요약 · 커밋 메시지 · 화면 문구는 한국어.**
- **디자인은 예시본 먼저** — 바꾸기 전에 예시본(HTML 목업 또는 로컬 화면 캡처)을 보여 주고 확인받은 뒤 적용. 간격 · 정렬은 확대 캡처로 직접 봄. 감각적 · 깔끔 · 접근하기 쉽게.
- **화면 변경은 원래 웹 · 앱 함께** — 다만 2026-12-07 작업(#13 · #14)은 사용자가 "웹 먼저"로 정해 앱이 남아 있음.
- 확인받은 뒤에는 커밋 · PR · 합치기 · 배포 확인까지 한 번에(배포는 사용자가 "배포해줘"라고 한 때).
- 서버 커밋과 화면 커밋은 따로. 커밋 메시지에 확인한 것을 적고, `docs/CHECKLIST.md` 갱신, 못 본 것은 ⏳ + 이유.
- 회사(탐라아라길) 술의 확인 안 된 도수 · 원료 · 종류는 쓰지 않음. 꽃술의 맛 짝은 지어내지 않음.

### 커밋하지 않는 파일 (작업 폴더에 있어도 그대로 둠)

`.gitignore` 변경, 지운 `portfolio/` 파일, `start.ps1` · `stop.ps1`, 루트의 `app-preview-*.png` · `breweries-preview-*.png`, `docs/pairing/drink-icons-before-after.png`, `docs/pairing/color-chapter/`, `docs/pairing/table-redesign/`, `app/android/build/`, 예시본을 보려고 잠깐 둔 `web/public/_*.html`(본 뒤 지움).

## 5. 로컬에서 확인하는 법

| 할 일 | 방법 |
|---|---|
| 서버(파일 자료) | `.claude/launch.json` 의 `api-file`(포트 8000). 자료(`topic_local.json`)를 바꾸면 **서버를 껐다 켜야** 새 자료가 나옴 |
| 웹 | `web`(포트 3000). `npm run build` 전에는 웹 개발 서버를 끔 |
| 검사 | 서버 `api/.venv/Scripts/python.exe -m pytest api` · 웹 `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build` · 앱 `flutter analyze` · `flutter test` |
| 예시본 보기 | `docs/pairing/<주제>/mockup.html` 을 `web/public/_이름.html` 로 복사 → `http://localhost:3000/_이름.html` → 캡처를 `docs/pairing/<주제>/` 에 저장 → 복사본 지움 |
| 배포 DB 에 SQL 실행 | Supabase 대시보드 SQL Editor 에 파일 내용을 그대로 넣고 실행(실행 전 파일 SHA-256 과 견줌). 비밀 키는 `api/.env` 에만 — 문서 · 커밋에 적지 않음 |
| 미리보기 주소 | 브랜치를 푸시하면 Vercel 미리보기(`jeju-hanbakwi-git-my-jeju-…vercel.app`)가 생기지만 Vercel 로그인이 필요하고, 웹은 배포 서버(main)의 자료를 부름 — 서버 자료가 바뀐 작업은 `main` 에 합쳐야 보임 |

## 6. 자료 출처 메모

- 대중 음식 짝: 더술닷컴(thesool.com, 전통주 정보 사이트) 제주 술 상세의 "어울리는 음식" — 니모메 · 귤로만 · 신례명주 · 제주낭만 · 마셔블랑 스프링 · 1950 씨유앳더탑 · 고소리술(제주샘주) · 제주 감귤주 · 오메기 맑은술 · 제주메밀 맑은술. 문장은 옮기지 않고 새로 씀.
- 예시본 · 캡처: `docs/pairing/sool-link/`(#13), `docs/pairing/mine-find/`(#14).
