# 발표용 PPT 만들기: python build.py  (python-pptx 필요) — 색 · 글꼴은 docs/design.md 의 값
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image

MEOK, GOLD, HANJI, SAND, BADA, INK, MUTED, LINE = "1C1A17", "A8834A", "F4EEE2", "FAF7F2", "1F4E6B", "1F2430", "6B7280", "E7E2DA"
SERIF, SANS = "Noto Serif KR", "Noto Sans KR"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
rgb = lambda h: RGBColor.from_string(h)
p = Presentation()
p.slide_width, p.slide_height = Inches(13.333), Inches(7.5)
blank = p.slide_layouts[6]


def bg(s, c):
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = rgb(c)


def box(s, x, y, w, h, fill=None, line=None, shape=MSO_SHAPE.RECTANGLE, rad=None):
    sh = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill:
        sh.fill.solid()
        sh.fill.fore_color.rgb = rgb(fill)
    else:
        sh.fill.background()
    if line:
        sh.line.color.rgb = rgb(line)
        sh.line.width = Pt(1)
    else:
        sh.line.fill.background()
    if rad is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        sh.adjustments[0] = rad
    sh.shadow.inherit = False
    return sh


def text(s, x, y, w, h, t, size=16, color=INK, font=SANS, bold=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, shape=None):
    tb = shape or s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    for i, line in enumerate(t.split("\n")):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align
        para.space_after = Pt(4)
        r = para.add_run()
        r.text = line
        r.font.size = Pt(size)
        r.font.bold = bold and font != SERIF  # 명조는 굵게 하지 않아 부드럽게
        r.font.name = font
        r.font.color.rgb = rgb(color)
        rPr = r._r.get_or_add_rPr()
        for tag in ("ea", "cs"):
            rPr.append(rPr.makeelement(A + tag, {"typeface": font}))
    return tb


def shot(s, f, x, y, w, caption=None, dark=False, h=None):
    im = Image.open("img/" + f)
    ih = w * im.height / im.width
    if h and ih > h:  # 위쪽만 보이게 아래를 자름
        pic = s.shapes.add_picture("img/" + f, Inches(x), Inches(y), Inches(w), Inches(h))
        pic.crop_bottom = 1 - h / ih
        ih = h
    else:
        pic = s.shapes.add_picture("img/" + f, Inches(x), Inches(y), Inches(w))
    pic.line.color.rgb = rgb(GOLD if dark else LINE)
    pic.line.width = Pt(1)
    if caption:
        text(s, x, y + ih + 0.1, w, 0.3, caption, 13, "C9BFA8" if dark else MUTED)
    return ih


def title(s, t, dark=False):
    text(s, 0.6, 0.45, 12, 1.0, t, 32, "FFFFFF" if dark else MEOK, SERIF, True)


def notes(s, t):
    s.notes_slide.notes_text_frame.text = t


# 대본 6장 (표지 · 기획 배경 · 나의 제주술 · 도감과 경험 · 탐라아라길 · 마무리)
def card(s, x, y, w, h, fill="FFFFFF"):
    return box(s, x, y, w, h, fill, LINE, MSO_SHAPE.ROUNDED_RECTANGLE, 0.06)


# 1 표지 · 인사 ---------------------------------------------------------
s = p.slides.add_slide(blank)
bg(s, MEOK)
text(s, 0.7, 1.0, 5.6, 0.4, "제주 술 도감 · 탐라아라길", 16, GOLD, SANS, True)
text(s, 0.7, 1.7, 5.8, 2.4, "제주의 계절을\n한 잔에 담아낸\n웹사이트", 40, "FFFFFF", SERIF, True)
text(s, 0.7, 4.7, 5.4, 0.8, "제주 술 도감 · 탐라아라길", 22, "E8DFCB", SERIF)
text(s, 0.7, 6.55, 6, 0.3, "jeju-hanbakwi-sand.vercel.app/dogam", 14, GOLD)
shot(s, "home.png", 6.7, 1.4, 6.1, dark=True)
notes(s, "안녕하세요. 제주의 계절을 한 잔에 담아낸 웹사이트, 제주 술 도감 · 탐라아라길을 소개하겠습니다.")

# 2 기획 배경 -----------------------------------------------------------
s = p.slides.add_slide(blank)
bg(s, SAND)
title(s, "술은 많은데, 알기 어려웠다")
for i, (n, u, d) in enumerate([("58", "종", "제주 막걸리 · 소주 · 과실주 …"), ("20", "곳", "섬 곳곳의 양조장")]):
    y = 1.8 + i * 2.3
    card(s, 0.6, y, 4.4, 2.0, HANJI)
    text(s, 0.85, y + 0.15, 3.6, 1.2, n + u, 60, GOLD, SERIF, True)
    text(s, 0.85, y + 1.4, 4.0, 0.4, d, 15, MUTED)
text(s, 5.5, 1.8, 7, 0.4, "어떤 술이 있는지 · 내게 맞는 술이 뭔지 알기 어려웠다", 17, MUTED)
for i, (k, v) in enumerate([("알고", "제주 술과 계절을 알고"), ("찾고", "내게 맞는 술을 찾고"), ("경험하기", "양조장 · 축제로 경험한다")]):
    x = 5.5 + i * 2.5
    box(s, x, 2.7, 2.3, 3.3, MEOK, None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.06)
    text(s, x, 3.2, 2.3, 0.8, k, 26, GOLD, SERIF, True, PP_ALIGN.CENTER)
    text(s, x + 0.2, 4.5, 1.9, 1.0, v, 15, "FFFFFF", SANS, False, PP_ALIGN.CENTER)
text(s, 5.5, 6.4, 7, 0.4, "알고 · 찾고 · 경험하는 3단계 도감", 18, MEOK, SERIF, True)
notes(s, "제주에는 막걸리부터 소주, 과실주까지 58종의 술과 20곳의 양조장이 있지만, 어떤 술이 있는지, 내게 맞는 술이 무엇인지 알기 어려웠습니다. 그래서 '알고, 찾고, 경험하는' 3단계로 풀었습니다.")

# 3 핵심 기능 ① 나의 제주술 ----------------------------------------------
s = p.slides.add_slide(blank)
bg(s, SAND)
title(s, "① 나의 제주술 — 네 가지 길로 찾는다")
shot(s, "mine.png", 0.6, 1.5, 7.0, "나의 제주술 · 색으로 찾기 (실제 화면)", h=4.9)
for i, k in enumerate(["색", "취향", "음식", "전통주"]):
    x = 8.1 + (i % 2) * 2.4
    y = 1.5 + (i // 2) * 0.9
    c = box(s, x, y, 2.2, 0.7, MEOK, None, MSO_SHAPE.ROUNDED_RECTANGLE, 0.5)
    text(s, 0, 0, 0, 0, k + "으로 찾기" if k != "전통주" else "전통주로 찾기", 15, "FFFFFF", SANS, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, shape=c)
card(s, 8.1, 3.5, 4.6, 2.9, HANJI)
text(s, 8.4, 3.7, 4.0, 0.4, "예) 12월 · 동백 붉은빛", 16, GOLD, SERIF, True)
text(s, 8.4, 4.3, 4.0, 0.5, "고소리술 · 오메기술", 22, MEOK, SERIF, True)
text(s, 8.4, 5.0, 4.0, 0.3, "함께 먹으면", 14, MUTED)
text(s, 8.4, 5.35, 4.0, 0.5, "흑돼지 수육 · 방어회", 20, INK, SERIF, True)
notes(s, "나의 제주술은 색, 취향, 음식, 전통주 네 가지 길로 내게 맞는 술을 찾아 줍니다. 예를 들어 12월에는 동백 붉은빛이 나오고, 고소리술과 오메기술을 추천하며 흑돼지 수육, 방어회와 함께 즐기도록 안내합니다.")

# 4 핵심 기능 ② 도감과 경험 -----------------------------------------------
s = p.slides.add_slide(blank)
bg(s, SAND)
title(s, "② 도감으로 알고, 가서 경험한다")
cols = [("drinks.png", "도감\n7갈래 58종", 0.6), ("breweries.png", "양조장 지도\n제주시 14곳 · 서귀포시 6곳", 4.7), ("festival.png", "즐기기\n축제 · 구매처 · 온라인 구매", 8.8)]
for f, cap, x in cols:
    shot(s, f, x, 2.3, 3.95, h=3.9)
    text(s, x, 4.95, 3.95, 1.0, cap, 14, MEOK, SERIF, True)
notes(s, "도감은 7갈래, 58종의 술을 보여 줍니다. 양조장 찾아가기 지도에는 제주시 14곳, 서귀포시 6곳이 있고 술 종류별로 걸러 볼 수 있습니다. 즐기기에서는 올해 10월 제술페 같은 축제와 구매처, 온라인 구매를 안내합니다.")

# 5 탐라아라길 전용 페이지 ---------------------------------------------
s = p.slides.add_slide(blank)
bg(s, SAND)
title(s, "탐라아라길 — 전용 페이지")
shot(s, "aragil.png", 0.6, 1.5, 5.4, h=3.3)
shot(s, "aragil_cards.png", 6.3, 1.5, 6.4, h=3.3)
for i, (k, v) in enumerate([("2017", "제주본초"), ("2026.4", "탐라아라길 농업회사법인"), ("꽃술 3종", "동백 · 유채 · 메밀"), ("푸드페어링 4종", "흑돈주 · 어우야\n주작 · 바다유")]):
    x = 0.6 + i * 3.1
    card(s, x, 5.2, 2.9, 1.5, HANJI)
    text(s, x + 0.2, 5.35, 2.5, 0.5, k, 20, GOLD, SERIF, True)
    text(s, x + 0.2, 5.95, 2.5, 0.7, v, 14, INK)
notes(s, "프로젝트 주제인 '제주 술 홍보'를 제시한 기업이 탐라아라길입니다. 전용 페이지는 메인에서 바로 연결되고 메뉴에도 독립 항목으로 있습니다. 2017년 '제주본초'로 시작해 2026년 4월 탐라아라길 농업회사법인으로 다시 출발했습니다. 꽃술 3종(동백 · 유채 · 메밀)과 푸드페어링 4종(흑돈주 · 어우야 · 주작 · 바다유)을 카드로 보여 주고, 구매처로 연결합니다. 술 도감 첫 화면에도 탐라아라길 술을 가장 먼저 배치했습니다.")

# 6 마무리 ---------------------------------------------------------------
s = p.slides.add_slide(blank)
bg(s, MEOK)
text(s, 0.9, 1.0, 11.5, 1.6, "계절 · 특산품 · 술 · 탐라아라길,\n하나의 이야기로", 36, "FFFFFF", SERIF, True)
for i, k in enumerate(["계절", "특산품", "술", "탐라아라길"]):
    x = 0.9 + i * 2.95
    c = box(s, x, 3.1, 2.6, 1.0, None, GOLD, MSO_SHAPE.ROUNDED_RECTANGLE, 0.5)
    text(s, 0, 0, 0, 0, k, 20, GOLD, SERIF, True, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, shape=c)
text(s, 0.9, 4.7, 11, 0.5, "앞으로 — 꽃술 · 푸드페어링 이야기를 채우고, 공식 구매처를 연결", 20, "E8DFCB")
text(s, 0.9, 6.2, 6, 0.8, "감사합니다", 32, GOLD, SERIF, True)
notes(s, "계절과 특산품, 술, 탐라아라길을 하나의 이야기로 엮었습니다. 앞으로 꽃술과 푸드페어링의 이야기를 채우고 공식 구매처를 연결하겠습니다. 감사합니다.")

p.save("제주술도감_발표.pptx")
print("saved")
