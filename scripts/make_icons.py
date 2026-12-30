"""핏룸 앱 아이콘 생성기.
python3 scripts/make_icons.py 를 work/fitroom-app 에서 실행하면
icons/icon-192.png, icon-512.png, apple-touch-icon.png 를 다시 만든다.
"""
from PIL import Image, ImageDraw, ImageFilter
import math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)
S = 1024 * 4  # 4x supersampling

def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))

def make_base():
    top, bot = (26, 29, 35), (10, 11, 14)
    grad = Image.new("RGB", (1, S))
    px = grad.load()
    for y in range(S):
        px[0, y] = lerp(top, bot, y / (S - 1))
    bg = grad.resize((S, S))
    glow = Image.new("L", (S, S), 0)
    gd = ImageDraw.Draw(glow)
    cx, cy, r = S * 0.5, S * 0.42, S * 0.52
    gd.ellipse((cx - r, cy - r * 0.9, cx + r, cy + r * 0.9), fill=70)
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.14))
    light = Image.new("RGB", (S, S), (66, 74, 88))
    return Image.composite(Image.blend(bg, light, 0.55), bg, glow)

def stroke(draw, pts, w, fill):
    w = int(w)
    for i in range(len(pts) - 1):
        draw.line([pts[i], pts[i + 1]], fill=fill, width=w)
    r = w / 2
    for p in pts:
        draw.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=fill)

def arc_points(cx, cy, r, a0, a1, n=220):
    pts = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def main():
    bg = make_base()
    draw = ImageDraw.Draw(bg)
    sc = lambda v: v / 1024 * S
    WHITE = (244, 245, 247)
    GREEN = (74, 222, 128)  # 앱 다크 모드의 --green

    # 옷걸이 고리 (왼쪽 아래가 열린 아크)
    hook = arc_points(sc(512), sc(286), sc(66), -200, 90)
    stroke(draw, hook, sc(42), GREEN)
    # 목
    stroke(draw, [(sc(512), sc(340)), (sc(512), sc(470))], sc(40), GREEN)
    # 옷걸이 삼각 몸체
    apex, left, right = (sc(512), sc(470)), (sc(196), sc(742)), (sc(828), sc(742))
    stroke(draw, [apex, left, right, apex], sc(46), WHITE)

    out = bg.resize((1024, 1024), Image.LANCZOS)
    for size, name in ((512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png")):
        out.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
    out.save(os.path.join(OUT, "icon-source-1024.png"), optimize=True)
    print("icons written to", OUT)

if __name__ == "__main__":
    main()
