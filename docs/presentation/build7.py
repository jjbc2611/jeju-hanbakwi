# 발표용 PPT 7장(① 한 줄 소개 ~ ⑦ 다음 계획): python build7.py
# 색 · 글꼴 · 도우미 함수는 build.py 앞부분을 그대로 불러 씁니다.
src = open("build.py", encoding="utf8").read()
exec(src[: src.index("# 대본 6장")])

NL = chr(10)
TOTAL = 7
SHADOW = "E2DACB"


def card(s, x, y, w, h, fill="FFFFFF", line=LINE, rad=0.06):
    return box(s, x, y, w, h, fill, line, MSO_SHAPE.ROUNDED_RECTANGLE, rad)


def frame(s, f, x, y, w, h, dark=False):
    """브라우저 창 모양 틀 + 캡처 (위쪽 h 인치만 보임). 틀 전체 높이를 돌려줌"""
    bar = 0.26
    im = Image.open("img/" + f)
    ih = w * im.height / im.width
    box(s, x + 0.07, y + 0.07, w, min(h, ih) + bar, SHADOW if not dark else "3A342B")  # 그림자
    box(s, x, y, w, bar, "EFE7D6" if not dark else "2A2620", GOLD if dark else LINE)  # 제목줄
    for i in range(3):
        box(s, x + 0.12 + i * 0.16, y + 0.08, 0.1, 0.1, GOLD if i == 0 else ("C9BFA8" if not dark else "6B6252"), None, MSO_SHAPE.OVAL)
    pic = s.shapes.add_picture("img/" + f, Inches(x), Inches(y + bar), Inches(w), Inches(min(h, ih)))
    if ih > h:
        pic.crop_bottom = 1 - h / ih
    pic.line.color.rgb = rgb(GOLD if dark else LINE)
    pic.line.width = Pt(1)
    return bar + min(h, ih)


def head(s, n, label, headline, dark=False):
    text(s, 0.6, 0.3, 8, 0.35, label, 16, GOLD, SANS, True)
    text(s, 0.6, 0.66, 12.2, 0.8, headline, 34, "FFFFFF" if dark else MEOK, SERIF, True)
    text(s, 0.6, 7.08, 6, 0.25, "제주 술 도감 · 탐라아라길", 11, "8C8372" if dark else "A39A88")
    text(s, 11.7, 7.08, 1.0, 0.25, f"{n} / {TOTAL}", 11, "8C8372" if dark else "A39A88", align=PP_ALIGN.RIGHT)


def new(dark=False):
    s = p.slides.add_slide(blank)
    bg(s, MEOK if dark else SAND)
    return s


# ① 한 줄 소개 ----------------------------------------------------------
s = new(True)
text(s, 0.7, 0.75, 5.6, 0.3, "① 한 줄 소개", 14, GOLD, SANS, True)
text(s, 0.7, 1.25, 5.6, 2.6, "제주의 계절을" + NL + "한 잔에 담아낸" + NL + "웹사이트", 40, "FFFFFF", SERIF)
text(s, 0.7, 3.95, 5.6, 0.5, "제주 술 도감 · 탐라아라길", 22, GOLD, SERIF)
text(s, 0.7, 4.55, 5.6, 0.9, "꽃이 피는 달을 따라 빚은 술과 제철의 맛을" + NL + "알고 · 찾고 · 경험하는 도감입니다", 14, "D9CFB9")
meta = [("제작자", "신소영", 0.7, 5.45), ("제작 기간", "26.11.30 – 26.12.08", 2.9, 5.45),
        ("구성", "웹 · 앱 · 서버 · DB", 0.7, 6.2), ("홈페이지 주소", "jeju-hanbakwi-sand.vercel.app/dogam", 2.9, 6.2)]
for k, v, x, y in meta:
    text(s, x, y, 3.5, 0.25, k, 11, GOLD, SANS, True)
    text(s, x, y + 0.27, 3.6, 0.3, v, 14 if len(v) < 22 else 12, "FFFFFF")
frame(s, "home.png", 6.6, 1.2, 6.2, 4.3, dark=True)
notes(s, "안녕하세요. 오늘은 제주의 계절을 한 잔에 담아낸 웹사이트, '제주 술 도감 · 탐라아라길'을 소개해 드리겠습니다. (제작자 신소영 · 제작 기간 2026.11.30~12.08 · 구성 웹 · 앱 · 서버 · DB · 홈페이지 주소는 공개된 해당 사이트)")

# ② 풀려는 문제 -----------------------------------------------------------
s = new()
head(s, 2, "② 풀려는 문제", "술은 많은데, 내게 맞는 술을 알기 어려웠습니다")
for i, (n, u, d) in enumerate([("58", "종", "막걸리부터 소주 · 과실주까지"), ("20", "곳", "제주시 14 · 서귀포시 6 양조장")]):
    y = 1.65 + i * 2.65
    card(s, 0.6, y, 3.0, 2.4, HANJI)
    text(s, 0.6, y + 0.3, 3.0, 1.2, n + u, 54, GOLD, SERIF, True, PP_ALIGN.CENTER)
    text(s, 0.75, y + 1.6, 2.7, 0.6, d, 14, MUTED, align=PP_ALIGN.CENTER)
qa = [("어떤 술이 있을까요?", "알고", "제주알기 · 탐라아라길 · 제주술도감"),
      ("내게 맞는 술은 뭘까요?", "찾고", "나의 제주술 — 색 · 취향 · 음식 · 전통주"),
      ("어디서 맛볼 수 있을까요?", "경험하기", "경험하기 지도 · 즐기기 축제 · 구매처")]
for i, (q, k, m) in enumerate(qa):
    y = 1.65 + i * 1.78
    card(s, 4.1, y, 3.6, 1.45, "FFFFFF")
    text(s, 4.35, y, 3.1, 1.45, q, 20, MEOK, SERIF, True, anchor=MSO_ANCHOR.MIDDLE)
    text(s, 7.8, y, 0.6, 1.45, "→", 28, GOLD, SANS, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    box(s, 8.5, y, 4.2, 1.45, MEOK, None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.06)
    text(s, 8.8, y + 0.2, 3.6, 0.5, k, 24, GOLD, SERIF, True)
    text(s, 8.8, y + 0.85, 3.7, 0.5, m, 14, "E8DFCB")
notes(s, "제주에는 막걸리부터 소주, 과실주까지 58종의 술과 20곳의 양조장이 있습니다. 그러나 어떤 술이 있는지, 내게 맞는 술은 무엇인지 알기는 쉽지 않았습니다. 이 사이트는 '알고, 찾고, 경험하는' 세 단계로 그 어려움을 풀어냅니다.")

# ③ 시연 화면 -------------------------------------------------------------
s = new()
head(s, 3, "③ 시연 화면", "여섯 개의 메뉴로 알고 · 찾고 · 경험합니다")
cells = [("mine.png", "나의 제주술", "찾고", "네 가지 길로 내게 맞는 술을 추천합니다"),
         ("aragil.png", "탐라아라길", "알고", "프로젝트를 제안한 기업의 전용 페이지입니다"),
         ("season.png", "제주알기", "알고", "달마다 피는 꽃과 제철 특산품을 소개합니다"),
         ("drinks.png", "제주술도감", "알고", "7갈래 58종 술을 한눈에 볼 수 있습니다"),
         ("breweries.png", "경험하기", "경험", "양조장 20곳을 지도에서 찾아갑니다"),
         ("festival.png", "즐기기", "경험", "제술페 같은 축제와 구매처를 안내합니다")]
for i, (f, nm, st, ds) in enumerate(cells):
    x = 0.6 + (i % 3) * 4.15
    y = 1.5 + (i // 3) * 2.75
    frame(s, f, x, y, 3.95, 1.6)
    b = card(s, x, y + 1.98, 0.62, 0.28, GOLD if st != "경험" else BADA, None, 0.5)
    text(s, 0, 0, 0, 0, st, 11, "FFFFFF", SANS, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, shape=b)
    text(s, x + 0.72, y + 1.95, 3.2, 0.3, nm, 18, MEOK, SERIF)
    text(s, x, y + 2.32, 3.95, 0.3, ds, 13, MUTED)
notes(s, "첫 번째 메뉴는 '나의 제주술'입니다. 색, 취향, 음식, 전통주, 이 네 가지 길로 나만의 술을 찾을 수 있습니다. 예를 들어 12월에 동백의 붉은빛을 고르면 고소리술과 오메기술을 추천하고, 흑돼지 수육이나 방어회와 함께 즐기기를 권합니다." + NL + NL +
         "두 번째 메뉴가 바로 탐라아라길입니다. 이번 프로젝트의 주제인 '제주 술 홍보'를 제시해 주신 기업이어서, 일반 도감과는 별도로 탐라아라길의 술을 소개하는 전용 페이지를 마련해 한층 더 강조했습니다. 메인 화면에서 바로 이어지고, 메뉴에도 독립된 항목으로 두었습니다. 이 페이지에는 2017년 '제주본초'로 시작해 2026년 4월 탐라아라길 농업회사법인으로 새롭게 출발한 양조장의 시간을 담았습니다. 동백꽃, 유채꽃, 메밀꽃을 담은 꽃술 3종과 흑돈주, 어우야, 주작, 바다유로 이루어진 푸드페어링 4종을 카드로 소개합니다." + NL + NL +
         "세 번째는 '제주알기'입니다. 꽃이 먼저 계절을 알려 준다는 콘셉트로, 12월에는 동백과 수선화를, 그리고 노지 감귤, 방어, 흑돼지처럼 제철을 맞은 제주의 특산품을 소개합니다." + NL + NL +
         "네 번째, '제주술도감'은 일곱 갈래, 58종의 술을 한눈에 정리했습니다. 이곳에서도 탐라아라길의 술이 가장 먼저 눈에 띄도록 첫 화면에 배치했습니다." + NL + NL +
         "다섯 번째, '경험하기'에서는 지도에서 제주시 14곳, 서귀포시 6곳, 모두 20곳의 양조장을 살피고 술 종류별로 골라 볼 수 있습니다. 마지막 '즐기기'에서는 올해 10월 제술페 같은 축제와 구매처, 온라인 구매사이트 소개를 통해 알아가는 데서 나아가 직접 맛보는 경험으로 연결됩니다.")

# ④ 구조 -----------------------------------------------------------------
s = new()
head(s, 4, "④ 구조", "화면은 서버만 부르고, 서버가 나머지를 부릅니다")
text(s, 0.6, 1.5, 3, 0.3, "화면", 13, MUTED, SANS, True)
text(s, 4.95, 1.5, 3, 0.3, "서버", 13, MUTED, SANS, True)
text(s, 9.4, 1.5, 3, 0.3, "데이터 · AI", 13, MUTED, SANS, True)


def node(x, y, w, h, t1, t2, t3, fill, fc="FFFFFF", sub="D9CFB9"):
    box(s, x, y, w, h, fill, None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.08)
    text(s, x + 0.25, y + 0.15, w - 0.5, 0.4, t1, 21, fc, SANS, True)
    text(s, x + 0.25, y + 0.52, w - 0.5, 0.3, t2, 13, sub)
    text(s, x + 0.25, y + 0.82, w - 0.5, h - 0.85, t3, 14, fc)


for (x1, y1, x2, y2) in [(3.3, 2.65, 4.95, 3.3), (3.3, 4.25, 4.95, 3.7), (7.6, 3.2, 9.4, 2.7), (7.6, 3.8, 9.4, 4.5)]:
    ln = s.shapes.add_connector(1, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    ln.line.color.rgb = rgb(GOLD)
    ln.line.width = Pt(2.5)
node(0.6, 2.0, 2.7, 1.3, "웹", "Next.js", "브라우저에서 보는 화면", MEOK)
node(0.6, 3.6, 2.7, 1.3, "앱", "Flutter", "휴대폰에서 보는 화면", MEOK)
node(4.95, 2.65, 2.65, 1.7, "서버", "FastAPI", "자료와 규칙, 비밀 키를"+chr(10)+"맡습니다", GOLD, MEOK, MEOK)
node(9.4, 2.0, 3.3, 1.45, "DB", "Supabase (PostgreSQL)", "술 · 양조장 · 꽃 자료", BADA)
node(9.4, 3.75, 3.3, 1.45, "AI", "Gemini", "도감 안내 챗봇의 답변", BADA)
for i, (k, v) in enumerate([("키는 서버에만", "화면 코드에는 비밀 키가 없습니다"), ("한 서버를 함께", "웹과 앱이 한 주소를 함께 씁니다"), ("자료는 DB에서", "술 · 양조장 · 꽃 자료를 DB 표에서 가져옵니다")]):
    x = 0.6 + i * 4.15
    card(s, x, 5.85, 3.95, 1.1, HANJI)
    text(s, x + 0.25, 5.95, 3.5, 0.3, k, 17, GOLD, SERIF)
    text(s, x + 0.25, 6.33, 3.5, 0.6, v, 13, INK)
notes(s, "화면(web, app)은 서버(api)만 부르고, 서버만 DB · AI를 부릅니다. 이 한 방향 흐름 덕분에 비밀 키가 서버에만 있고, 웹과 앱이 같은 주소를 씁니다. 도감 자료는 DB 표에서 가져옵니다. (docs/architecture.md, 포트폴리오 05 아키텍처)")

# ⑤ 내가 한 일 ------------------------------------------------------------
s = new()
head(s, 5, "⑤ 내가 한 일", "제주 술 도감을 이렇게 만들었습니다")
items = [("1", "서버", "도감 자료를 DB 표로 옮겼습니다", "주소 하나(/topics/local)로 웹과 앱에 내려줍니다"),
         ("2", "웹 · 앱", "웹 홈페이지와 앱 첫 화면을 만들었습니다", "그림 지도 · 술 그림까지 같은 여섯 장입니다"),
         ("3", "탐라아라길 전용 페이지", "메인과 이어진 독립 메뉴로 만들었습니다", "꽃술 3종 · 푸드페어링 4종을 카드로 소개합니다"),
         ("4", "챗봇 · 관리자", "도감 내용만 안내하는 챗봇을 만들었습니다", "양조장 · 술 · 꽃을 고치는 관리자 화면도 있습니다")]
for i, (n, k, a, b) in enumerate(items):
    x = 0.6 + (i % 2) * 4.45
    y = 1.6 + (i // 2) * 2.15
    card(s, x, y, 4.25, 1.95)
    c = box(s, x + 0.25, y + 0.25, 0.5, 0.5, GOLD, None, MSO_SHAPE.OVAL)
    text(s, 0, 0, 0, 0, n, 16, "FFFFFF", SERIF, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, shape=c)
    text(s, x + 0.9, y + 0.25, 3.2, 0.5, k, 18, MEOK, SERIF, anchor=MSO_ANCHOR.MIDDLE)
    text(s, x + 0.25, y + 0.95, 3.8, 0.4, a, 15, INK)
    text(s, x + 0.25, y + 1.35, 3.8, 0.4, b, 13, MUTED)
for i, (n, l) in enumerate([("58", "종의 술"), ("20", "곳의 양조장"), ("6", "개의 장")]):
    x = 0.6 + i * 2.95
    box(s, x, 5.95, 2.75, 0.95, MEOK, None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.1)
    text(s, x + 0.2, 5.95, 1.1, 0.95, n, 28, GOLD, SERIF, True, anchor=MSO_ANCHOR.MIDDLE)
    text(s, x + 1.3, 5.95, 1.4, 0.95, l, 12, "E8DFCB", anchor=MSO_ANCHOR.MIDDLE)
frame(s, "phone.png", 9.9, 1.6, 2.5, 4.3)
text(s, 9.9, 6.3, 2.5, 0.3, "휴대폰 폭 화면", 12, MUTED, align=PP_ALIGN.CENTER)
notes(s, "제주 술 도감을 만들면서 한 일입니다. 서버에는 도감 자료를 DB 표로 옮겨 하나의 주소로 내려주고, 웹과 앱에는 같은 여섯 장을 만들었습니다. 탐라아라길 전용 페이지와 도감 안내 챗봇, 관리자 화면도 만들었습니다. 디자인은 바꾸기 전에 예시본을 먼저 보고 확정했고, 화면 변경은 웹과 앱에 함께 반영했습니다.")

# ⑥ 막힌 것과 해결 -----------------------------------------------------------
s = new()
head(s, 6, "⑥ 막힌 것과 해결", "챗봇은 안전하게, 도감은 믿을 수 있게 만들었습니다")
frame(s, "chat.png", 0.6, 1.85, 4.2, 3.0)
text(s, 0.6, 5.3, 4.2, 0.9, "챗봇 무료 3번이 끝나면 '내 AI 키'를 넣도록 안내합니다 (실제 화면)", 13, MUTED)
text(s, 5.0, 1.5, 3.0, 0.3, "막힌 것", 15, "A8242C", SANS, True)
text(s, 8.5, 1.5, 4.0, 0.3, "해결", 15, GOLD, SANS, True)
rows = [("챗봇을 무한정 쓸 수 있었습니다", "기기별 무료 3번 · 하루 300번까지, 그 뒤엔 내 AI 키를 쓰게 했습니다"),
        ("기본 AI 모델이 바쁠 때가 있었습니다 (503 · 429 · 504)", "예비 모델로 자동으로 넘어가게 했습니다"),
        ("실제 행사와 지어낸 예시를 구분해야 했습니다", "자료에 예시(dummy) 표시를 달고, 화면 맨 아래에 안내문을 넣었습니다"),
        ("운영 서버의 /docs 가 열려 있었습니다", "닫고 보안 헤더 · 의존성도 정리했습니다. 운영 배포 뒤 동작은 아직 확인하지 못했습니다")]
for i, (q, a) in enumerate(rows):
    y = 1.9 + i * 1.25
    box(s, 5.0, y, 3.0, 1.15, "F3E3E1", None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.08)
    text(s, 5.2, y, 2.6, 1.15, q, 14, "7A1F26", SANS, True, anchor=MSO_ANCHOR.MIDDLE)
    text(s, 8.05, y, 0.4, 1.15, "→", 22, GOLD, SANS, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    card(s, 8.5, y, 4.2, 1.15, "FFFFFF", GOLD, 0.08)
    text(s, 8.7, y, 3.8, 1.15, a, 13, INK, anchor=MSO_ANCHOR.MIDDLE)
notes(s, "챗봇은 로그인 없이 쓰게 하면서 기기별 무료 3번, 하루 300번으로 막고, 그 뒤에는 내 AI 키를 넣게 했습니다. 기본 AI 모델이 바쁠 때는 예비 모델로 넘어갑니다. 실제 행사와 지어낸 예시를 헷갈리지 않도록 자료에 예시 표시를 달고 화면에 안내문을 넣었습니다. 보안 점검으로 운영 /docs를 닫고 보안 헤더를 더했으며, 운영 배포 뒤 동작은 아직 확인하지 못했습니다.")

# ⑦ 다음 계획 -------------------------------------------------------------
s = new(True)
head(s, 7, "⑦ 다음 계획", "이야기를 채우고, 구매처를 잇고, 확인하겠습니다", True)
plans = [("1", "이야기 채우기", "꽃술 3종과 푸드페어링 4종, 각각의 이야기를 채우겠습니다"),
         ("2", "공식 구매처 연결", "구매 버튼은 있지만 공식 링크는 아직 비어 있습니다. 연결하겠습니다"),
         ("3", "아직 못 확인한 것", "보안 수정의 운영 동작과 앱 실기기 동작을 확인하겠습니다")]
for i, (n, k, d) in enumerate(plans):
    x = 0.6 + i * 4.15
    box(s, x, 1.9, 3.95, 3.3, "26221C", GOLD, MSO_SHAPE.ROUNDED_RECTANGLE, 0.06)
    c = box(s, x + 0.3, 2.2, 0.7, 0.7, GOLD, None, MSO_SHAPE.OVAL)
    text(s, 0, 0, 0, 0, n, 22, MEOK, SERIF, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, shape=c)
    text(s, x + 0.3, 3.15, 3.4, 0.5, k, 24, "FFFFFF", SERIF)
    text(s, x + 0.3, 3.85, 3.4, 1.2, d, 16, "D9CFB9")
text(s, 0.6, 5.85, 8, 0.8, "감사합니다", 36, GOLD, SERIF, True)
text(s, 0.6, 6.65, 8, 0.3, "jeju-hanbakwi-sand.vercel.app/dogam", 14, "D9CFB9")
notes(s, "이 사이트는 제주의 계절과 특산품, 그리고 술과 탐라아라길을 하나의 이야기로 엮어냈다는 데 의미가 있습니다. 앞으로 꽃술과 푸드페어링 각각의 이야기를 채우고 공식 구매처를 연결해, 완성도를 더 높여 가겠습니다. 감사합니다. (3번은 docs/CHECKLIST.md 의 ⏳ 항목)")

p.save("제주술도감_발표_7장.pptx")
print("saved")
