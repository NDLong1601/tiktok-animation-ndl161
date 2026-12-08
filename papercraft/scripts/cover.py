#!/usr/bin/env python3
"""Cut-paper cover images (1080x1920) with a theme: the 4 seasons, Vietnamese holidays, and shopping-sale days.

  # one cover
  python3 papercraft/scripts/cover.py video.mp4 out.jpg --t 16.6 --title "Da sạch mịn" --sub "Sữa rửa mặt AWSOOYOR" --theme tet
  # theme picked from the date (Asia/Saigon today, or --date 2026-11-08)
  python3 papercraft/scripts/cover.py video.mp4 out.jpg --t 16.6 --title "Da sạch mịn" --theme auto
  # a whole set into a folder (anh-bia-<theme>.jpg)
  python3 papercraft/scripts/cover.py video.mp4 anh-bia/ --t 16.6 --title "Da sạch mịn" --theme tet,valentine,sale-11.11,he
  python3 papercraft/scripts/cover.py --list

Themes: co-ban (plain), xuan, he, thu, dong, tet, valentine, 8-3, 30-4, 1-6, trung-thu, 20-10, halloween,
black-friday, noel, sale-<d>.<d> (1.1 ... 12.12, any double day), sale-luong-ve (payday), flash-sale.
--badge "-30%" adds a starburst with that text (sale themes default to their date). --ribbon overrides the ribbon text.
The title area stays inside the centre 3:4 crop TikTok shows in the profile grid.
"""
import argparse, datetime, math, os, random, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kit', 'fonts', 'BVPSub.ttf')
INK = (90, 52, 30)

# card: card fill, title colour, title stroke | ribbon: fill, text | deco: shapes scattered at the edges
# grade: colour washed over the frame and its strength | badge: default starburst text
THEMES = {
    'co-ban':      dict(name='Cơ bản', card=((251, 244, 228), (232, 112, 95), (150, 60, 45)), ribbon=None, deco=[], grade=None),
    'xuan':        dict(name='Mùa xuân', card=((255, 240, 244), (226, 86, 120), (140, 40, 70)), ribbon=('MÙA XUÂN', (246, 160, 180), (255, 255, 255)),
                        deco=[('blossom', (250, 190, 205)), ('blossom', (255, 225, 232)), ('leaf', (150, 200, 120))], grade=((255, 214, 226), 0.10)),
    'he':          dict(name='Mùa hè', card=((255, 248, 214), (240, 120, 40), (150, 70, 20)), ribbon=('HÈ RỰC RỠ', (90, 190, 220), (255, 255, 255)),
                        deco=[('sun', (255, 205, 70)), ('wave', (120, 205, 230)), ('star', (255, 235, 140))], grade=((255, 236, 170), 0.10)),
    'thu':         dict(name='Mùa thu', card=((252, 238, 215), (196, 90, 40), (110, 50, 20)), ribbon=('MÙA THU', (205, 120, 60), (255, 245, 225)),
                        deco=[('maple', (226, 110, 50)), ('maple', (240, 170, 60)), ('leaf', (190, 120, 60))], grade=((240, 190, 120), 0.12)),
    'dong':        dict(name='Mùa đông', card=((240, 248, 255), (70, 120, 190), (30, 60, 110)), ribbon=('MÙA ĐÔNG', (120, 160, 215), (255, 255, 255)),
                        deco=[('snow', (255, 255, 255)), ('snow', (215, 232, 250)), ('dot', (255, 255, 255))], grade=((190, 215, 245), 0.14)),
    'tet':         dict(name='Tết Nguyên Đán', card=((255, 236, 200), (200, 30, 40), (120, 10, 15)), ribbon=('TẾT SUM VẦY', (200, 30, 40), (255, 222, 120)),
                        deco=[('lantern', (220, 40, 45)), ('blossom', (255, 205, 60)), ('blossom', (250, 170, 190)), ('coin', (240, 190, 60))], grade=((255, 200, 150), 0.10)),
    'valentine':   dict(name='Valentine 14/2', card=((255, 236, 240), (215, 50, 90), (120, 20, 50)), ribbon=('VALENTINE 14/2', (230, 80, 120), (255, 255, 255)),
                        deco=[('heart', (235, 80, 110)), ('heart', (250, 170, 190)), ('dot', (255, 220, 230))], grade=((255, 200, 215), 0.12)),
    '8-3':         dict(name='Quốc tế Phụ nữ 8/3', card=((255, 240, 246), (205, 60, 120), (110, 25, 65)), ribbon=('QUÀ TẶNG 8/3', (220, 100, 150), (255, 255, 255)),
                        deco=[('tulip', (235, 90, 130)), ('blossom', (250, 190, 210)), ('heart', (240, 120, 150))], grade=((255, 210, 228), 0.10)),
    '30-4':        dict(name='Lễ 30/4 - 1/5', card=((255, 246, 222), (210, 40, 40), (120, 15, 15)), ribbon=('NGHỈ LỄ 30/4', (215, 45, 45), (255, 230, 90)),
                        deco=[('star', (255, 210, 50)), ('confetti', (230, 60, 60)), ('confetti', (255, 200, 60))], grade=((255, 225, 180), 0.08)),
    '1-6':         dict(name='Quốc tế Thiếu nhi 1/6', card=((235, 248, 255), (60, 140, 220), (25, 70, 130)), ribbon=('VUI 1/6', (255, 170, 60), (255, 255, 255)),
                        deco=[('balloon', (240, 90, 90)), ('balloon', (90, 170, 235)), ('balloon', (255, 205, 70)), ('star', (255, 220, 90))], grade=None),
    'trung-thu':   dict(name='Trung thu', card=((255, 244, 214), (214, 100, 30), (110, 45, 10)), ribbon=('TRUNG THU', (60, 60, 120), (255, 220, 110)),
                        deco=[('lantern', (240, 110, 50)), ('star_lantern', (230, 50, 50)), ('moon', (255, 222, 120)), ('star', (255, 235, 150))], grade=((150, 140, 210), 0.10)),
    '20-10':       dict(name='Phụ nữ Việt Nam 20/10', card=((255, 240, 244), (200, 60, 110), (110, 25, 60)), ribbon=('NGÀY 20/10', (210, 90, 140), (255, 255, 255)),
                        deco=[('tulip', (230, 80, 120)), ('blossom', (255, 200, 215)), ('heart', (235, 110, 140))], grade=((255, 215, 225), 0.10)),
    'halloween':   dict(name='Halloween', card=((255, 236, 205), (225, 100, 20), (60, 30, 60)), ribbon=('HALLOWEEN', (70, 45, 90), (255, 170, 60)),
                        deco=[('pumpkin', (240, 130, 40)), ('bat', (60, 45, 80)), ('star', (255, 215, 90))], grade=((140, 100, 160), 0.12)),
    'black-friday': dict(name='Black Friday', card=((35, 32, 38), (255, 205, 70), (0, 0, 0)), ribbon=('BLACK FRIDAY', (20, 20, 24), (255, 205, 70)),
                        deco=[('tag', (255, 205, 70)), ('confetti', (255, 205, 70)), ('confetti', (240, 240, 240))], grade=((40, 35, 45), 0.18), badge='SALE'),
    'noel':        dict(name='Giáng sinh', card=((250, 248, 240), (195, 40, 45), (25, 90, 50)), ribbon=('MERRY CHRISTMAS', (40, 130, 70), (255, 255, 255)),
                        deco=[('tree', (60, 150, 80)), ('gift', (210, 50, 55)), ('snow', (255, 255, 255)), ('star', (255, 210, 70))], grade=((200, 225, 245), 0.10)),
    'sale-luong-ve': dict(name='Sale lương về', card=((255, 246, 222), (235, 85, 40), (120, 35, 10)), ribbon=('LƯƠNG VỀ SALE TO', (240, 90, 40), (255, 255, 255)),
                        deco=[('coin', (245, 195, 60)), ('tag', (240, 90, 40)), ('confetti', (255, 200, 60))], grade=None, badge='SALE'),
    'flash-sale':  dict(name='Flash sale', card=((255, 246, 222), (235, 60, 50), (120, 20, 15)), ribbon=('FLASH SALE', (235, 60, 50), (255, 235, 90)),
                        deco=[('bolt', (255, 210, 50)), ('confetti', (235, 60, 50)), ('star', (255, 220, 90))], grade=None, badge='SALE'),
}
def sale_day(key):   # sale-11.11, sale-9.9 ...
    d = key.split('-', 1)[1]
    return dict(name=f'Sale {d}', card=((255, 246, 222), (238, 77, 45), (120, 30, 15)), ribbon=(f'SIÊU SALE {d}', (238, 77, 45), (255, 255, 255)),
                deco=[('confetti', (238, 77, 45)), ('confetti', (255, 200, 60)), ('tag', (238, 77, 45)), ('star', (255, 215, 80))], grade=None, badge=d)

def theme(key):
    if key in THEMES: return THEMES[key]
    if key.startswith('sale-') and '.' in key: return sale_day(key)
    sys.exit(f'cover.py: unknown theme {key!r}; see --list')

# Lunar holidays (Tết = 1/1 lunar, Trung thu = 15/8 lunar), solar dates
TET = {2026: (2, 17), 2027: (2, 6), 2028: (1, 26), 2029: (2, 13), 2030: (2, 3)}
TRUNG_THU = {2026: (9, 25), 2027: (9, 15), 2028: (10, 3), 2029: (9, 22), 2030: (9, 12)}

def auto_theme(day):
    """The theme for a posting date: sale days first, then holidays (window before the day), then the season."""
    y, D = day.year, datetime.date
    def near(m, d, before, after=0, yy=y):
        try: x = D(yy, m, d)
        except ValueError: return False
        return x - datetime.timedelta(days=before) <= day <= x + datetime.timedelta(days=after)
    for m in range(1, 13):                                   # double days: 3 days before to the day itself
        if near(m, m, 3): return f'sale-{m}.{m}'
    nov = D(y, 11, 1); bf = nov + datetime.timedelta(days=(4 - nov.weekday()) % 7 + 21)
    if bf - datetime.timedelta(days=6) <= day <= bf + datetime.timedelta(days=3): return 'black-friday'
    for yy in (y, y + 1):
        if yy in TET and near(*TET[yy], 21, 6, yy): return 'tet'
    if y in TRUNG_THU and near(*TRUNG_THU[y], 14): return 'trung-thu'
    for key, (m, d, b, a) in {'valentine': (2, 14, 7, 0), '8-3': (3, 8, 7, 0), '30-4': (5, 1, 6, 0), '1-6': (6, 1, 5, 0),
                              '20-10': (10, 20, 7, 0), 'halloween': (10, 31, 5, 0), 'noel': (12, 25, 12, 1)}.items():
        if near(m, d, b, a): return key
    if day.day in (15, 25) or near(day.month, 25, 2): return 'sale-luong-ve'
    return {2: 'xuan', 3: 'xuan', 4: 'xuan', 5: 'he', 6: 'he', 7: 'he', 8: 'thu', 9: 'thu', 10: 'thu'}.get(day.month, 'dong')

# ---------- cut-paper shapes (drawn at 2x, outlined, with a soft drop shadow) ----------
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

def polys(kind, r):
    """List of (polygon or ('ell', box) or ('line', pts, width), colour multiplier) around 0,0 at size r."""
    P = lambda pts: [(x * r, y * r) for x, y in pts]
    circ = lambda cx, cy, rr, n=28: [(cx * r + rr * r * math.cos(2 * math.pi * i / n), cy * r + rr * r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    if kind == 'heart':
        pts = [(16 * math.sin(t) ** 3 / 16, -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [i * math.pi / 30 for i in range(60)]]
        return [(P(pts), 1)]
    if kind == 'blossom':
        out = []
        for k in range(5):
            a = k * 2 * math.pi / 5 - math.pi / 2
            out.append((circ(0.55 * math.cos(a), 0.55 * math.sin(a), 0.48), 1))
        out.append((circ(0, 0, 0.3), 'center'))
        return out
    if kind == 'tulip':
        return [([(0, 0.1 * r), (0, 1.1 * r)], ('line', 0.12)), (P([(-0.6, -0.6), (-0.3, -0.2), (0, -0.7), (0.3, -0.2), (0.6, -0.6), (0.55, 0.1), (0, 0.45), (-0.55, 0.1)]), 1)]
    if kind in ('leaf',):
        return [(P([(0, -1), (0.45, -0.4), (0.4, 0.3), (0, 1), (-0.4, 0.3), (-0.45, -0.4)]), 1), ([(0, -0.8 * r), (0, 0.9 * r)], ('line', 0.06))]
    if kind == 'maple':
        pts = []
        for k in range(10):
            a = -math.pi / 2 + k * math.pi / 5; rr = 1 if k % 2 == 0 else 0.45
            pts.append((rr * math.cos(a), rr * math.sin(a)))
        return [(P(pts), 1), ([(0, 0.2 * r), (0, 1.2 * r)], ('line', 0.08))]
    if kind in ('star', 'snow'):
        if kind == 'snow':
            out = [(circ(0, 0, 0.2), 1)]
            for k in range(6):
                a = k * math.pi / 3
                out.append(([(0, 0), (math.cos(a) * r, math.sin(a) * r)], ('line', 0.16)))
                for s in (0.55,):
                    bx, by = math.cos(a) * s * r, math.sin(a) * s * r
                    for da in (0.6, -0.6):
                        out.append(([(bx, by), (bx + math.cos(a + da) * 0.3 * r, by + math.sin(a + da) * 0.3 * r)], ('line', 0.12)))
            return out
        pts = [((1 if k % 2 == 0 else 0.45) * math.cos(-math.pi / 2 + k * math.pi / 5), (1 if k % 2 == 0 else 0.45) * math.sin(-math.pi / 2 + k * math.pi / 5)) for k in range(10)]
        return [(P(pts), 1)]
    if kind == 'dot': return [(circ(0, 0, 0.35), 1)]
    if kind == 'sun':
        out = []
        for k in range(12):
            a = k * math.pi / 6
            out.append((P([(math.cos(a - 0.14) * 0.75, math.sin(a - 0.14) * 0.75), (math.cos(a) * 1.15, math.sin(a) * 1.15), (math.cos(a + 0.14) * 0.75, math.sin(a + 0.14) * 0.75)]), 1))
        out.append((circ(0, 0, 0.7), 1)); out.append((circ(0, 0, 0.5), 1.08))
        return out
    if kind == 'wave':
        top = [(x / 10 * 2 - 1, -0.15 + 0.18 * math.sin(x / 10 * 2 * math.pi * 1.5)) for x in range(11)]
        return [(P(top + [(1, 0.4), (-1, 0.4)]), 1)]
    if kind == 'moon': return [(circ(0, 0, 0.9), 1), (circ(0.3, -0.2, 0.18), 0.92), (circ(-0.25, 0.3, 0.12), 0.92)]
    if kind == 'coin': return [(circ(0, 0, 0.75), 1), (P([(-0.18, -0.18), (0.18, -0.18), (0.18, 0.18), (-0.18, 0.18)]), 0.75)]
    if kind == 'lantern':
        return [([(0, -1.25 * r), (0, -0.85 * r)], ('line', 0.06)), (P([(-0.3, -0.95), (0.3, -0.95), (0.3, -0.75), (-0.3, -0.75)]), 'gold'),
                ([(-0.75 * r, -0.8 * r), (0.75 * r, 0.8 * r)], ('ell',)), (P([(-0.3, 0.75), (0.3, 0.75), (0.3, 0.95), (-0.3, 0.95)]), 'gold'),
                ([(0, 0.95 * r), (0, 1.4 * r)], ('line', 0.1)), ([(-0.12 * r, -0.8 * r), (0.12 * r, 0.8 * r)], ('ellstroke',))]
    if kind == 'star_lantern':
        pts = [((1 if k % 2 == 0 else 0.45) * math.cos(-math.pi / 2 + k * math.pi / 5), (1 if k % 2 == 0 else 0.45) * math.sin(-math.pi / 2 + k * math.pi / 5)) for k in range(10)]
        return [([(0, 0.4 * r), (0.9 * r, 1.6 * r)], ('line', 0.08)), (P(pts), 1), (circ(0, 0, 0.2), 'gold')]
    if kind == 'balloon':
        return [([(0, 0.95 * r), (0.15 * r, 1.8 * r)], ('line', 0.05)), ([(-0.7 * r, -0.9 * r), (0.7 * r, 0.9 * r)], ('ell',)), (P([(-0.12, 0.85), (0.12, 0.85), (0, 1.0)]), 1),
                (circ(-0.28, -0.35, 0.14), 1.25)]
    if kind == 'confetti': return [(P([(-0.5, -0.25), (0.5, -0.4), (0.55, 0.25), (-0.45, 0.4)]), 1)]
    if kind == 'tag':
        return [(P([(-0.9, -0.5), (0.5, -0.5), (1.0, 0), (0.5, 0.5), (-0.9, 0.5)]), 1), (circ(0.45, 0, 0.12), 'paper')]
    if kind == 'gift':
        return [(P([(-0.8, -0.3), (0.8, -0.3), (0.8, 0.85), (-0.8, 0.85)]), 1), (P([(-0.9, -0.6), (0.9, -0.6), (0.9, -0.25), (-0.9, -0.25)]), 0.9),
                (P([(-0.13, -0.6), (0.13, -0.6), (0.13, 0.85), (-0.13, 0.85)]), 'gold'), (circ(-0.3, -0.8, 0.25), 'gold'), (circ(0.3, -0.8, 0.25), 'gold')]
    if kind == 'tree':
        return [(P([(-0.15, 0.8), (0.15, 0.8), (0.15, 1.15), (-0.15, 1.15)]), 'wood'), (P([(0, -1.1), (0.55, -0.3), (0.3, -0.3), (0.8, 0.4), (0.4, 0.4), (0.95, 0.9), (-0.95, 0.9), (-0.4, 0.4), (-0.8, 0.4), (-0.3, -0.3), (-0.55, -0.3)]), 1)]
    if kind == 'pumpkin':
        return [(P([(-0.08, -0.95), (0.12, -0.95), (0.1, -0.6), (-0.06, -0.6)]), 'stem'), (circ(-0.38, 0, 0.6), 0.92), (circ(0.38, 0, 0.6), 0.92), (circ(0, 0, 0.66), 1)]
    if kind == 'bat':
        return [(P([(0, -0.2), (0.25, -0.45), (0.5, -0.3), (1.0, -0.6), (0.9, 0.0), (0.65, -0.05), (0.45, 0.3), (0.25, 0.1), (0, 0.35), (-0.25, 0.1), (-0.45, 0.3), (-0.65, -0.05), (-0.9, 0.0), (-1.0, -0.6), (-0.5, -0.3), (-0.25, -0.45)]), 1)]
    if kind == 'bolt': return [(P([(0.1, -1), (-0.5, 0.15), (-0.05, 0.15), (-0.2, 1), (0.5, -0.2), (0.05, -0.2), (0.3, -1)]), 1)]
    return [(circ(0, 0, 0.5), 1)]

def draw_piece(layer, shadow, kind, color, cx, cy, r, rot):
    S = 2
    pad = int(r * 2.2 * S) + 20
    tile = Image.new('RGBA', (pad * 2, pad * 2), (0, 0, 0, 0)); g = ImageDraw.Draw(tile)
    sh = Image.new('L', (pad * 2, pad * 2), 0); gs = ImageDraw.Draw(sh)
    lw = max(3, int(r * 0.07 * S))
    def col(m):
        if m == 'gold': return (240, 190, 60)
        if m == 'center': return (250, 210, 90)
        if m == 'paper': return (251, 244, 228)
        if m == 'wood': return (150, 100, 60)
        if m == 'stem': return (90, 130, 60)
        return shade(color, m)
    for shape, m in polys(kind, r * S):
        if isinstance(m, tuple) and m[0] in ('line',):
            pts = [(x + pad, y + pad) for x, y in shape]; w = max(2, int(m[1] * r * S))
            g.line(pts, fill=INK, width=w + 2 * lw // 2); gs.line(pts, fill=255, width=w + lw)
            continue
        if isinstance(m, tuple) and m[0] in ('ell', 'ellstroke'):
            (x0, y0), (x1, y1) = shape; box = [x0 + pad, y0 + pad, x1 + pad, y1 + pad]
            if m[0] == 'ell': g.ellipse(box, fill=color + (255,), outline=INK, width=lw); gs.ellipse(box, fill=255)
            else: g.ellipse(box, outline=shade(color, 0.7), width=max(2, lw // 2))
            continue
        pts = [(x + pad, y + pad) for x, y in shape]
        g.polygon(pts, fill=col(m) + (255,), outline=INK, width=lw); gs.polygon(pts, fill=255)
    tile = tile.rotate(rot, resample=Image.BICUBIC); sh = sh.rotate(rot, resample=Image.BICUBIC)
    tile = tile.resize((pad, pad), Image.LANCZOS); sh = sh.resize((pad, pad), Image.LANCZOS)
    x, y = int(cx - pad / 2), int(cy - pad / 2)
    shadow.paste(255, (x + int(r * 0.12), y + int(r * 0.18)), sh)
    layer.alpha_composite(tile, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))

def scatter(rng, n):
    """Spots for decorations: the top corners, the sides beside the title, the bottom corners (never on the centre)."""
    zones = [(30, 230, 60, 260), (850, 1050, 60, 260), (20, 150, 560, 900), (930, 1060, 560, 900),
             (40, 260, 1500, 1720), (820, 1040, 1500, 1720)]
    pts = []
    for i in range(n):
        x0, x1, y0, y1 = zones[i % len(zones)]
        pts.append((rng.uniform(x0, x1), rng.uniform(y0, y1)))
    return pts

def starburst(im, cx, cy, R, text, fill, fg):
    d = ImageDraw.Draw(im); n = 18
    pts = [(cx + (R if k % 2 == 0 else R * 0.8) * math.cos(k * math.pi / n), cy + (R if k % 2 == 0 else R * 0.8) * math.sin(k * math.pi / n)) for k in range(2 * n)]
    sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).polygon([(x + 8, y + 12) for x, y in pts], fill=140)
    im.paste((60, 30, 20), (0, 0), sh.filter(ImageFilter.GaussianBlur(10)))
    d.polygon(pts, fill=fill, outline=INK, width=5)
    d.ellipse([cx - R * 0.68, cy - R * 0.68, cx + R * 0.68, cy + R * 0.68], outline=shade(fg, 0.95), width=3)
    size = 70
    while size > 28:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(text, font=f) <= R * 1.3: break
        size -= 4
    d.text((cx, cy), text, font=f, fill=fg, anchor='mm', stroke_width=3, stroke_fill=INK)

def make(frame, title, sub, key, out, badge=None, ribbon=None, seed=7):
    T = theme(key)
    im = Image.open(frame).convert('RGB').resize((1080, 1920))
    if T.get('grade'):
        c, k = T['grade']; im = Image.blend(im, Image.new('RGB', im.size, c), k)
    im = im.convert('RGBA')
    rng = random.Random(seed + sum(map(ord, key)))
    deco = T['deco']
    if deco:
        layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); shadow = Image.new('L', im.size, 0)
        # a garland across the top: a string that sags, with pieces hanging from it
        gd = ImageDraw.Draw(layer)
        xs = list(range(-20, 1101, 20)); sag = lambda x: 70 + 70 * math.sin(math.pi * (x / 1080))
        gd.line([(x, sag(x)) for x in xs], fill=INK + (255,), width=5)
        for i, x in enumerate(range(90, 1080, 150)):
            kind, color = deco[i % len(deco)]
            r = rng.uniform(44, 56) if kind not in ('confetti', 'dot') else 38
            y = sag(x) + r * (1.25 if kind in ('lantern', 'balloon') else 0.95)
            gd.line([(x, sag(x)), (x, y - r * 0.6)], fill=INK + (255,), width=3)
            draw_piece(layer, shadow, kind, color, x, y, r, rng.uniform(-10, 10))
        # clusters in the bottom corners and small pieces beside the product
        for (cx, cy) in [(110, 1660), (970, 1640)]:
            for j in range(4):
                kind, color = deco[(j + int(cx)) % len(deco)]
                big = kind in ('lantern', 'star_lantern', 'tree', 'balloon', 'sun', 'moon', 'pumpkin', 'gift', 'wave')
                r = rng.uniform(70, 95) if big else rng.uniform(40, 62)
                draw_piece(layer, shadow, kind, color, cx + rng.uniform(-90, 90), cy + rng.uniform(-110, 110), r, rng.uniform(-25, 25))
        for (cx, cy) in [(70, 820), (1010, 1060), (60, 1180)]:
            kind, color = deco[int(cy) % len(deco)]
            draw_piece(layer, shadow, kind, color, cx, cy, rng.uniform(34, 46), rng.uniform(-30, 30))
        im.paste((70, 40, 25, 255), (0, 0), shadow.filter(ImageFilter.GaussianBlur(9)).point(lambda v: v * 0.55))
        im.alpha_composite(layer)
    im = im.convert('RGB'); d = ImageDraw.Draw(im)
    def fit(text, maxw, size):
        while size > 40:
            f = ImageFont.truetype(FONT, size)
            if d.textlength(text, font=f) <= maxw: return f
            size -= 4
        return ImageFont.truetype(FONT, size)
    bg, fg, st = T['card']
    t = title.upper(); ft = fit(t, 840, 128); w = d.textlength(t, font=ft)
    bw, bh = int(w + 110), 218; x0, y0 = (1080 - bw) // 2, 400
    rb = ribbon if ribbon is not None else (T['ribbon'][0] if T.get('ribbon') else None)
    sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).rounded_rectangle([x0 + 10, y0 + 16, x0 + bw + 10, y0 + bh + 16], 46, fill=150)
    im.paste((80, 40, 30), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], 46, fill=bg, outline=INK, width=5)
    d.rounded_rectangle([x0 + 14, y0 + 14, x0 + bw - 14, y0 + bh - 14], 36, outline=shade(bg, 0.9) if sum(bg) > 300 else (90, 80, 60), width=3)
    d.text((540, y0 + bh // 2 + 4), t, font=ft, fill=fg, anchor='mm', stroke_width=2, stroke_fill=st)
    if rb:
        rfill, rfg = (T['ribbon'][1], T['ribbon'][2]) if T.get('ribbon') else ((238, 77, 45), (255, 255, 255))
        fr = fit(rb, 700, 56); rw = d.textlength(rb, font=fr) + 90; rx0, ry = (1080 - rw) / 2, y0 - 46
        tail = [(rx0 - 40, ry + 10), (rx0 + 10, ry + 10), (rx0 + 10, ry + 74), (rx0 - 40, ry + 74), (rx0 - 18, ry + 42)]
        tail2 = [(1080 - x, y) for x, y in tail]
        for tp in (tail, tail2): d.polygon(tp, fill=shade(rfill, 0.78), outline=INK, width=4)
        d.rounded_rectangle([rx0, ry, rx0 + rw, ry + 64], 10, fill=rfill, outline=INK, width=4)
        d.text((540, ry + 33), rb, font=fr, fill=rfg, anchor='mm', stroke_width=2, stroke_fill=shade(rfill, 0.5))
    if sub:
        fs = fit(sub, 900, 64)
        d.text((540, y0 + bh + 70), sub, font=fs, fill=(255, 255, 255), anchor='mm', stroke_width=7, stroke_fill=(42, 42, 59))
    b = badge or T.get('badge')
    if b:
        starburst(im, 880, 930, 125, b, T['ribbon'][1] if T.get('ribbon') else (238, 77, 45), (255, 255, 255) if key != 'black-friday' else (20, 20, 24))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    im.save(out, quality=92)
    return out

def grab(video, t):
    f = tempfile.NamedTemporaryFile(suffix='.jpg', delete=False).name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1', '-q:v', '2', f], check=True)
    return f

def today():
    return (datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) + datetime.timedelta(hours=7)).date()

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?'); ap.add_argument('out', nargs='?')
    ap.add_argument('--t', type=float, default=5.0); ap.add_argument('--title', default='Review'); ap.add_argument('--sub', default='')
    ap.add_argument('--theme', default='auto'); ap.add_argument('--date'); ap.add_argument('--badge'); ap.add_argument('--ribbon')
    ap.add_argument('--list', action='store_true')
    a = ap.parse_args()
    day = datetime.date.fromisoformat(a.date) if a.date else today()
    if a.list:
        for k, v in THEMES.items(): print(f'{k:14s} {v["name"]}')
        print('sale-M.M       Sale ngày đôi (1.1 ... 12.12)'); print(f'auto           theo ngày đăng: {day} -> {auto_theme(day)}'); sys.exit()
    if not (a.video and a.out): ap.error('video and out are required')
    keys = [auto_theme(day) if k == 'auto' else k for k in a.theme.split(',')]
    fr = grab(a.video, a.t)
    many = len(keys) > 1 or a.out.endswith('/')
    for k in keys:
        out = os.path.join(a.out, f'anh-bia-{k}.jpg') if many else a.out
        make(fr, a.title, a.sub, k, out, a.badge, a.ribbon); print(f'{k}: {out}')
    os.remove(fr)
