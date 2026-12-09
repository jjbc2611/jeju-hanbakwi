# 웹 · 앱 시연 영상(자막, 소리 없음) 만들기
#   python make_video.py <작업폴더>
# 웹: playwright(크롬)로 운영 주소를 화면 녹화 / 앱: 에뮬레이터에 깔린 앱을 adb 로 화면 녹화 / 합치기: ffmpeg
# 앱(에뮬레이터)은 미리 켜 두고 apk 를 설치해 둡니다. 비밀 키는 쓰지 않습니다.
import os, re, subprocess, sys, time
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

W, H = 1280, 720
BASE = "https://jeju-hanbakwi-sand.vercel.app"
PKG = "com.goldmagnet.jeju_hanbakwi"
ADB = os.path.join(os.environ["LOCALAPPDATA"], "Android", "Sdk", "platform-tools", "adb.exe")
FF = imageio_ffmpeg.get_ffmpeg_exe()
FONTS = os.path.join(os.environ["LOCALAPPDATA"], "Microsoft", "Windows", "Fonts")
MEOK, GOLD, HANJI, SAND = (28, 26, 23), (168, 131, 74), (244, 238, 226), (250, 247, 242)
work = sys.argv[1]
os.makedirs(work, exist_ok=True)


def font(kind, size, wght=400):
    f = ImageFont.truetype(os.path.join(FONTS, "NotoSerifKR-VF.ttf" if kind == "serif" else "NotoSansKR-VF.ttf"), size)
    try:
        f.set_variation_by_axes([wght])
    except Exception:
        pass
    return f


def wrap(draw, text, f, maxw):
    lines, cur = [], ""
    for ch in text:
        if draw.textlength(cur + ch, font=f) > maxw and cur:
            lines.append(cur.strip())
            cur = ch
        else:
            cur += ch
    if cur.strip():
        lines.append(cur.strip())
    return lines


# (이름, 종류, 길이(초), 라벨, 자막)
SCENES = [
    ("intro", "card", 6, "", ""),
    ("w_home", "web", 8, "WEB · 홈", "웹 첫 화면입니다. 꽃이 피는 달을 따라 빚은 제주의 술을 알고, 찾고, 경험하는 도감입니다."),
    ("w_mine", "web", 12, "WEB · 나의 제주술", "색 · 취향 · 음식 · 전통주, 네 가지 길로 내게 맞는 술을 찾습니다."),
    ("w_aragil", "web", 12, "WEB · 탐라아라길", "2017년 제주본초에서 2026년 법인으로 이어진 이야기와 꽃술 3종 · 푸드페어링 4종을 소개합니다."),
    ("w_season", "web", 8, "WEB · 제주알기", "달마다 피는 꽃과 제철 특산품을 볼 수 있습니다."),
    ("w_drinks", "web", 9, "WEB · 제주술도감", "일곱 갈래 58종의 술을 종류별로 골라 봅니다."),
    ("w_map", "web", 9, "WEB · 경험하기", "지도에서 양조장 20곳을 찾아갑니다. 제주시 14곳, 서귀포시 6곳입니다."),
    ("w_enjoy", "web", 9, "WEB · 즐기기", "제술페 같은 축제와 구매처를 안내합니다. 일부 행사와 온라인 상점은 예시 자료입니다."),
    ("w_chat", "web", 8, "WEB · 챗봇", "도감 내용만 안내하는 챗봇입니다. 무료 3번이 지나면 내 AI 키를 넣어 이어서 씁니다."),
    ("a_home", "app", 12, "APP · 홈", "앱입니다. 웹과 같은 서버 · DB를 쓰는 Flutter 앱이고, 첫 화면도 같은 도감 홈입니다."),
    ("a_mine", "app", 19, "APP · 나의 제주술", "여섯 개의 장을 웹과 같은 모양으로 옮겼습니다. 색으로, 취향으로 찾아봅니다."),
    ("a_aragil", "app", 17, "APP · 탐라아라길", "탐라아라길 페이지도 앱에서 그대로 볼 수 있습니다."),
    ("a_map", "app", 18, "APP · 경험하기", "양조장 지도를 술 종류별로 걸러 봅니다."),
    ("outro", "card", 7, "", ""),
]

# ---------------------------------------------------------------- 웹 녹화
WEB = {
    "w_home": ("/dogam", [("wait", 2.5), ("scroll", 560), ("wait", 2.5), ("scroll", 560)]),
    "w_mine": ("/dogam/mine", [("wait", 2), ("text", "취향으로 찾기"), ("wait", 2.8), ("text", "음식으로 찾기"), ("wait", 2.8), ("text", "전통주로 찾기"), ("wait", 2.5), ("scroll", 420)]),
    "w_aragil": ("/dogam/aragil", [("wait", 2.2), ("scroll", 700), ("wait", 2.6), ("scroll", 700), ("wait", 2.6), ("scroll", 700)]),
    "w_season": ("/dogam/season", [("wait", 2), ("re", r"^\s*3\s*월\s*$"), ("wait", 2.2), ("re", r"^\s*7\s*월\s*$"), ("wait", 2)]),
    "w_drinks": ("/dogam/drinks", [("wait", 2), ("text", "제주 소주"), ("wait", 2.6), ("text", "제주 막걸리"), ("wait", 2.4), ("scroll", 380)]),
    "w_map": ("/dogam/breweries", [("wait", 2.2), ("scroll", 320), ("wait", 2.4), ("text", "제주 소주"), ("wait", 2.4)]),
    "w_enjoy": ("/dogam/table", [("wait", 2.2), ("scroll", 460), ("wait", 2.6), ("scroll", 900), ("wait", 2.4)]),
    "w_chat": ("/dogam", [("wait", 2.2), ("text", "챗봇문의"), ("wait", 4)]),
}


JS_CLICK = r"""(t) => { const els = [...document.querySelectorAll('button,a,[role=tab],div,span')].filter(e => e.offsetParent && e.innerText && e.innerText.replace(/\s+/g, ' ').trim().includes(t)); els.sort((a, b) => a.innerText.length - b.innerText.length); if (els[0]) { els[0].click(); return true; } return false; }"""


def record_web():
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for name, kind, dur, _, _ in SCENES:
            if kind != "web":
                continue
            url, steps = WEB[name]
            vdir = os.path.join(work, "wv_" + name)
            ctx = b.new_context(viewport={"width": W, "height": H}, record_video_dir=vdir, record_video_size={"width": W, "height": H})
            pg = ctx.new_page()
            t0 = time.time()
            pg.goto(BASE + url, wait_until="networkidle")
            pg.wait_for_timeout(600)
            ts = time.time()
            for kind2, v in steps:
                try:
                    if kind2 == "wait":
                        time.sleep(v)
                    elif kind2 == "scroll":
                        pg.evaluate("window.scrollBy({top:%d,behavior:'smooth'})" % v)
                        time.sleep(1.2)
                    elif kind2 == "text":
                        try:
                            pg.get_by_text(v).first.click(timeout=1500)
                        except Exception:
                            ok = pg.evaluate(JS_CLICK, v)  # 가려진 단추는 직접 눌러 줌
                            if not ok:
                                print("  (못 찾음)", name, v)
                    elif kind2 == "re":
                        pg.get_by_text(re.compile(v)).first.click(timeout=3000)
                except Exception as e:
                    print("  (건너뜀)", name, kind2, v, str(e)[:60])
            left = dur + 0.4 - (time.time() - ts)
            if left > 0:
                time.sleep(left)
            path = pg.video.path()
            ctx.close()
            out[name] = (path, ts - t0)
            print("웹 녹화", name, round(ts - t0, 1))
        b.close()
    return out


# ---------------------------------------------------------------- 앱 녹화
def adb(*a, **k):
    return subprocess.run([ADB, *a], capture_output=True, **k)


def swipe(y1, y2, ms=500, wait=1.2):
    adb("shell", "input", "swipe", "540", str(y1), "540", str(y2), str(ms))
    time.sleep(wait)


def tap(x, y, wait=2.5):
    adb("shell", "input", "tap", str(x), str(y))
    time.sleep(wait)


def back(wait=1.5):
    adb("shell", "input", "keyevent", "4")
    time.sleep(wait)


def fresh():
    adb("shell", "am", "force-stop", PKG)
    adb("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")
    time.sleep(9)


def app_steps(name):
    if name == "a_home":
        time.sleep(3.2)
        swipe(1800, 700, 900, 2)
    elif name == "a_mine":
        swipe(1800, 700, 600, 1.2)
        tap(540, 630, 2.8)        # 색으로 찾기
        tap(285, 810, 2.4)        # 계절(봄) 고르기
        swipe(1800, 900, 900, 1.8)
        back(1.2)
        tap(540, 820, 3)          # 취향으로 찾기
        swipe(1800, 1000, 900, 1.5)
    elif name == "a_aragil":
        for _ in range(8):
            swipe(1800, 600, 500, 0.5)
        tap(537, 1665, 2.5)       # 양조장 이야기
        swipe(1800, 1000, 1200, 1.6)
        swipe(1800, 1000, 1200, 1.6)
    elif name == "a_map":
        for _ in range(5):
            swipe(1800, 600, 500, 1.0)
        tap(540, 1905, 3.2)       # 양조장 20곳 찾아가기
        tap(480, 1536, 2.6)       # 소주 걸러 보기
        swipe(1800, 900, 1000, 1.5)


def record_app():
    out = {}
    for name, kind, dur, _, _ in SCENES:
        if kind != "app":
            continue
        fresh()
        dev = "/sdcard/%s.mp4" % name
        rec = subprocess.Popen([ADB, "shell", "screenrecord", "--size", "540x1200", "--bit-rate", "8000000", "--time-limit", str(dur + 5), dev])
        time.sleep(1.0)
        ts = time.time()
        app_steps(name)
        left = dur + 0.5 - (time.time() - ts)
        if left > 0:
            time.sleep(left)
        rec.wait(timeout=30)
        local = os.path.join(work, name + "_app.mp4")
        adb("pull", dev, local)
        out[name] = (local, 1.0)
        print("앱 녹화", name, round(time.time() - ts, 1))
    return out


# ---------------------------------------------------------------- 자막 · 틀
def web_overlay(label, sub, path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f1, f2 = font("sans", 22, 700), font("sans", 30, 500)
    lines = wrap(d, sub, f2, W - 140)
    h = 36 + 44 * len(lines)
    tw = d.textlength(label, font=f1)
    cy = H - h - 30 - 54  # 이름표는 자막 바로 위(화면 위쪽 메뉴를 가리지 않게)
    d.rounded_rectangle((28, cy, 28 + tw + 36, cy + 44), 22, fill=(*MEOK, 220))
    d.text((46, cy + 6), label, font=f1, fill=(232, 205, 150))
    d.rectangle((0, H - h - 30, W, H), fill=(*MEOK, 215))
    for i, ln in enumerate(lines):
        d.text((70, H - h - 12 + i * 44), ln, font=f2, fill=(255, 255, 255))
    im.save(path)


def app_bg(label, sub, path):
    im = Image.new("RGB", (W, H), MEOK)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((120 - 14, 26, 120 + 306 + 14, 694), 34, outline=GOLD, width=3)
    f0, f1, f2 = font("sans", 24, 700), font("serif", 46, 500), font("sans", 28, 400)
    page = label.split("·")[-1].strip()
    d.text((560, 190), "APP", font=f0, fill=GOLD)
    d.text((560, 236), page, font=f1, fill=(255, 255, 255))
    for i, ln in enumerate(wrap(d, sub, f2, 640)):
        d.text((560, 330 + i * 46), ln, font=f2, fill=(217, 207, 185))
    im.save(path)


def card_img(name, path):
    im = Image.new("RGB", (W, H), MEOK)
    d = ImageDraw.Draw(im)
    if name == "intro":
        d.text((W // 2, 210), "WEB · APP 시연", font=font("sans", 26, 700), fill=GOLD, anchor="mm")
        d.text((W // 2, 330), "제주 술 도감 · 탐라아라길", font=font("serif", 64, 500), fill=(255, 255, 255), anchor="mm")
        d.text((W // 2, 430), "제주의 계절을 한 잔에 담아낸 웹사이트", font=font("sans", 30, 400), fill=(217, 207, 185), anchor="mm")
        d.text((W // 2, 560), "신소영", font=font("sans", 24, 500), fill=GOLD, anchor="mm")
    else:
        d.text((W // 2, 280), "계절과 특산품, 술과 탐라아라길을", font=font("serif", 44, 500), fill=(255, 255, 255), anchor="mm")
        d.text((W // 2, 350), "하나의 이야기로 엮었습니다", font=font("serif", 44, 500), fill=(255, 255, 255), anchor="mm")
        d.text((W // 2, 470), "감사합니다", font=font("serif", 54, 500), fill=GOLD, anchor="mm")
        d.text((W // 2, 570), "jeju-hanbakwi-sand.vercel.app/dogam", font=font("sans", 26, 400), fill=(217, 207, 185), anchor="mm")
    im.save(path)


def run(args):
    r = subprocess.run([FF, "-y", "-loglevel", "error", *args], capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-600:])
        raise SystemExit("ffmpeg 오류")


def build(webrec, apprec):
    clips = []
    enc = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-preset", "medium", "-crf", "20", "-an"]
    for name, kind, dur, label, sub in SCENES:
        out = os.path.join(work, "c_" + name + ".mp4")
        if kind == "card":
            png = os.path.join(work, name + ".png")
            card_img(name, png)
            run(["-loop", "1", "-i", png, "-t", str(dur), "-vf", "fade=in:0:15,fade=out:st=%s:d=0.6" % (dur - 0.6), *enc, out])
        elif kind == "web":
            vpath, trim = webrec[name]
            png = os.path.join(work, name + "_ov.png")
            web_overlay(label, sub, png)
            run(["-ss", "%.2f" % trim, "-i", vpath, "-i", png, "-filter_complex",
                 "[0:v]scale=%d:%d,fps=30,tpad=stop_mode=clone:stop_duration=3[v];[v][1:v]overlay=0:0,fade=in:0:8" % (W, H), "-t", str(dur), *enc, out])
        else:
            vpath, trim = apprec[name][0], 1.8
            png = os.path.join(work, name + "_bg.png")
            app_bg(label, sub, png)
            run(["-loop", "1", "-i", png, "-ss", "%.2f" % trim, "-i", vpath, "-filter_complex",
                 "[1:v]scale=306:680,fps=30,tpad=stop_mode=clone:stop_duration=3[p];[0:v][p]overlay=120:30,fade=in:0:8", "-t", str(dur), *enc, out])
        clips.append(out)
        print("합성", name)
    lst = os.path.join(work, "list.txt")
    open(lst, "w", encoding="utf8").write("".join("file '%s'\n" % c.replace("\\", "/") for c in clips))
    final = os.path.join(work, "demo.mp4")
    run(["-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", final])
    print("완성", final, sum(s[2] for s in SCENES), "초")


if __name__ == "__main__":
    step = sys.argv[2] if len(sys.argv) > 2 else "all"
    import pickle
    pk = os.path.join(work, "rec.pkl")
    if step in ("all", "web"):
        wr = record_web()
        pickle.dump(("web", wr), open(pk + ".web", "wb"))
    if step in ("all", "app"):
        ar = record_app()
        pickle.dump(("app", ar), open(pk + ".app", "wb"))
    if step in ("all", "build"):
        wr = pickle.load(open(pk + ".web", "rb"))[1]
        ar = pickle.load(open(pk + ".app", "rb"))[1]
        build(wr, ar)
