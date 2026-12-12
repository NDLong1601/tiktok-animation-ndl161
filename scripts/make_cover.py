#!/usr/bin/env python3
"""Tạo ảnh bìa poster TikTok 1080×1920 theo chuẩn thiết kế `bia_doc` của `video-doc-san-pham`.

Hỗ trợ:
  - `mac-dinh`: nền tối charcoal, chữ hook 3D vàng, thẻ nghiêng đỏ, sticker sản phẩm viền trắng + vầng sáng,
                huy hiệu răng cưa đỏ "XEM NGAY" và mũi tên vuốt cong bóng.
  - `auto` / 7 chủ đề mùa & chiến dịch (`assets/bia-mua/<mua>/{back,front}.png`):
                `dong`, `noel`, `xuan`, `tet`, `he`, `thu`, `sale`.

Mọi thành phần chính được khóa an toàn trong khung trung tâm 3:4 lưới trang cá nhân TikTok (y = 240..1680).

Cách dùng:
    python scripts/make_cover.py projects/<ten>
    python scripts/make_cover.py projects/<ten> --theme auto
    python scripts/make_cover.py projects/<ten> --theme mac-dinh
    python scripts/make_cover.py projects/<ten> --theme tet --badge "QUÀ\nTẾT"
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import subprocess
import tempfile
import unicodedata
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
GRID_TOP, GRID_BOTTOM = 240, 1680  # Khung crop 3:4 của trang cá nhân TikTok
YELLOW, RED, INK, WHITE = (255, 214, 10), (235, 52, 64), (22, 18, 34), (255, 255, 255)

# Bộ 7 chủ đề theo mùa / chiến dịch chuẩn video-doc-san-pham
MUA_THEMES: dict[str, dict] = {
    "dong": {
        "title": "Mùa đông - Tuyết rơi",
        "top_bg": (8, 28, 66),
        "bot_bg": (7, 24, 58),
        "scene_tint": (24, 125, 220, 38),
        "l1_top": (255, 255, 255),
        "l1_bot": (147, 229, 255),
        "l1_stroke": (6, 22, 54),
        "l1_glow": (56, 189, 248, 165),
        "slab_top": (14, 165, 233),
        "slab_bot": (3, 105, 161),
        "slab_border": (224, 242, 254),
        "slab_decor": "snowcap",
        "l2_fill": (255, 255, 255),
        "burst_color": (125, 211, 252),
        "badge_fill": (225, 29, 72),
        "badge_ink": (255, 255, 255),
        "default_badge": "XEM\nNGAY",
        "arrow_top": (224, 242, 254),
        "arrow_bot": (56, 189, 248),
        "arrow_outline": (8, 28, 66),
    },
    "noel": {
        "title": "Noel / Giáng sinh",
        "top_bg": (92, 12, 24),
        "bot_bg": (16, 44, 28),
        "scene_tint": (180, 35, 45, 24),
        "l1_top": (255, 250, 195),
        "l1_bot": (250, 185, 20),
        "l1_stroke": (48, 8, 14),
        "l1_glow": (250, 204, 21, 175),
        "slab_top": (220, 38, 38),
        "slab_bot": (153, 27, 27),
        "slab_border": (254, 240, 138),
        "slab_decor": "double_gold",
        "l2_fill": (255, 255, 255),
        "burst_color": (253, 224, 71),
        "badge_fill": (22, 128, 60),
        "badge_ink": (255, 255, 255),
        "default_badge": "DEAL\nNOEL",
        "arrow_top": (255, 251, 204),
        "arrow_bot": (250, 190, 20),
        "arrow_outline": (48, 8, 14),
    },
    "xuan": {
        "title": "Mùa xuân - Hoa đào",
        "top_bg": (108, 22, 62),
        "bot_bg": (78, 18, 48),
        "scene_tint": (244, 114, 182, 30),
        "l1_top": (255, 255, 255),
        "l1_bot": (254, 215, 232),
        "l1_stroke": (76, 10, 42),
        "l1_glow": (244, 114, 182, 175),
        "slab_top": (236, 72, 153),
        "slab_bot": (190, 24, 93),
        "slab_border": (253, 242, 248),
        "slab_decor": "double_gold",
        "l2_fill": (255, 255, 255),
        "burst_color": (251, 207, 232),
        "badge_fill": (5, 150, 105),
        "badge_ink": (255, 255, 255),
        "default_badge": "CHÀO\nXUÂN",
        "arrow_top": (255, 251, 204),
        "arrow_bot": (251, 191, 36),
        "arrow_outline": (76, 10, 42),
    },
    "tet": {
        "title": "Tết Nguyên Đán",
        "top_bg": (136, 8, 20),
        "bot_bg": (106, 8, 18),
        "scene_tint": (220, 38, 38, 28),
        "l1_top": (255, 254, 208),
        "l1_bot": (250, 190, 18),
        "l1_stroke": (78, 4, 10),
        "l1_glow": (250, 204, 21, 185),
        "slab_top": (239, 68, 68),
        "slab_bot": (168, 12, 24),
        "slab_border": (254, 240, 138),
        "slab_decor": "double_gold",
        "l2_fill": (255, 255, 255),
        "burst_color": (253, 224, 71),
        "badge_fill": (250, 204, 21),
        "badge_ink": (153, 27, 27),
        "default_badge": "QUÀ\nTẾT",
        "arrow_top": (255, 252, 210),
        "arrow_bot": (245, 175, 14),
        "arrow_outline": (78, 4, 10),
    },
    "he": {
        "title": "Mùa hè - Bãi biển",
        "top_bg": (4, 88, 134),
        "bot_bg": (6, 72, 102),
        "scene_tint": (14, 185, 233, 30),
        "l1_top": (255, 255, 208),
        "l1_bot": (255, 212, 18),
        "l1_stroke": (4, 42, 68),
        "l1_glow": (254, 240, 138, 185),
        "slab_top": (255, 115, 48),
        "slab_bot": (234, 58, 24),
        "slab_border": (255, 255, 255),
        "slab_decor": "clean",
        "l2_fill": (255, 255, 255),
        "burst_color": (254, 240, 138),
        "badge_fill": (2, 132, 199),
        "badge_ink": (255, 255, 255),
        "default_badge": "HOT\nSUMMER",
        "arrow_top": (255, 253, 212),
        "arrow_bot": (255, 196, 18),
        "arrow_outline": (4, 42, 68),
    },
    "thu": {
        "title": "Mùa thu - Lá vàng",
        "top_bg": (84, 30, 10),
        "bot_bg": (64, 22, 10),
        "scene_tint": (234, 128, 16, 38),
        "l1_top": (255, 250, 204),
        "l1_bot": (251, 174, 30),
        "l1_stroke": (50, 16, 4),
        "l1_glow": (251, 191, 36, 175),
        "slab_top": (234, 88, 12),
        "slab_bot": (176, 48, 14),
        "slab_border": (254, 243, 199),
        "slab_decor": "double_gold",
        "l2_fill": (255, 255, 255),
        "burst_color": (251, 191, 36),
        "badge_fill": (22, 101, 52),
        "badge_ink": (255, 255, 255),
        "default_badge": "SĂN DEAL\nTHU",
        "arrow_top": (255, 250, 204),
        "arrow_bot": (245, 158, 11),
        "arrow_outline": (50, 16, 4),
    },
    "sale": {
        "title": "Ngày Sale / Flash Sale",
        "top_bg": (46, 8, 72),
        "bot_bg": (58, 10, 62),
        "scene_tint": (168, 28, 118, 28),
        "l1_top": (255, 255, 190),
        "l1_bot": (255, 224, 0),
        "l1_stroke": (42, 4, 58),
        "l1_glow": (255, 61, 0, 185),
        "slab_top": (255, 46, 76),
        "slab_bot": (220, 38, 38),
        "slab_border": (255, 230, 0),
        "slab_decor": "double_gold",
        "l2_fill": (255, 255, 255),
        "burst_color": (255, 230, 0),
        "badge_fill": (255, 46, 76),
        "badge_ink": (255, 255, 255),
        "default_badge": "FLASH\nSALE",
        "arrow_top": (255, 255, 196),
        "arrow_bot": (255, 185, 0),
        "arrow_outline": (42, 4, 58),
    },
}

MUA_KEYS = list(MUA_THEMES.keys())
MUA_ALIASES = {
    "": "auto",
    "auto": "auto", "tu-dong": "auto", "theo-mua": "auto", "theo-thang": "auto", "mua": "auto",
    "mac-dinh": "mac-dinh", "macdinh": "mac-dinh", "default": "mac-dinh", "off": "mac-dinh", "none": "mac-dinh", "co-ban": "mac-dinh", "sang": "mac-dinh",
    "dong": "dong", "mua-dong": "dong", "winter": "dong",
    "noel": "noel", "giang-sinh": "noel", "christmas": "noel", "xmas": "noel",
    "xuan": "xuan", "mua-xuan": "xuan", "hoa-dao": "xuan", "spring": "xuan",
    "tet": "tet", "tet-nguyen-dan": "tet", "nam-moi": "tet",
    "he": "he", "mua-he": "he", "bai-bien": "he", "bien": "he", "summer": "he",
    "thu": "thu", "mua-thu": "thu", "la-vang": "thu", "autumn": "thu", "fall": "thu",
    "sale": "sale", "ngay-sale": "sale", "flash-sale": "sale", "sieu-sale": "sale", "deal": "sale",
}


def _norm_key(raw: str | None) -> str:
    if not raw:
        return ""
    s = unicodedata.normalize("NFD", str(raw).strip().lower()).replace("đ", "d")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return "-".join(s.replace("_", "-").split())


def auto_mua(today: dt.date | None = None) -> str:
    """Chọn chủ đề theo ngày hiện tại (ngày đôi Sale, Noel, Tết, hoặc 4 mùa)."""
    d = today or dt.date.today()
    if d.day == d.month:
        return "sale"
    if d.month == 12 and 10 <= d.day <= 26:
        return "noel"
    if (d.month == 1 and d.day >= 12) or (d.month == 2 and d.day <= 18):
        return "tet"
    if d.month in (12, 1):
        return "dong"
    if d.month in (2, 3, 4):
        return "xuan"
    if d.month in (5, 6, 7, 8):
        return "he"
    return "thu"


def resolve_mua(mua: str | None, today: dt.date | None = None) -> str:
    k = _norm_key(mua)
    if k not in MUA_ALIASES:
        raise ValueError(f'Chủ đề bìa lạ "{mua}". Chọn: auto, mac-dinh, {", ".join(MUA_KEYS)}')
    c = MUA_ALIASES[k]
    return auto_mua(today) if c == "auto" else c


# ---------------------------------------------------------------- helpers (chuẩn anhbia.py)
def _font(fonts: Path, size: int, name: str = "Baloo2-ExtraBold.ttf") -> ImageFont.FreeTypeFont:
    for cand in (fonts / name, fonts / "BeVietnam-ExtraBold.ttf", fonts / "be-vietnam-pro-vietnamese-900-normal.woff2"):
        if cand.is_file():
            return ImageFont.truetype(str(cand), size)
    return ImageFont.load_default()


def _fit(fonts: Path, text: str, max_w: int, start: int, low: int = 58, name: str = "Baloo2-ExtraBold.ttf"):
    size = start
    while size > low:
        f = _font(fonts, size, name)
        if f.getbbox(text)[2] - f.getbbox(text)[0] <= max_w:
            return f
        size -= 4
    return _font(fonts, low, name)


def _cover_fill(im: Image.Image, w: int, h: int) -> Image.Image:
    k = max(w / im.width, h / im.height)
    im = im.resize((math.ceil(im.width * k), math.ceil(im.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def _trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(box) if box else im


def _vgrad_rect(w: int, h: int, top_col: tuple[int, int, int], bot_col: tuple[int, int, int]) -> Image.Image:
    w, h = max(1, w), max(1, h)
    im = Image.new("RGBA", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        im.putpixel(
            (0, y),
            (
                int(top_col[0] + (bot_col[0] - top_col[0]) * t),
                int(top_col[1] + (bot_col[1] - top_col[1]) * t),
                int(top_col[2] + (bot_col[2] - top_col[2]) * t),
                255,
            ),
        )
    return im.resize((w, h), Image.BILINEAR)


def _sticker(img: Image.Image, height: int, angle: float, border: int = 14) -> Image.Image:
    """Ảnh tách nền RGBA -> sticker viền trắng sắc nét + bóng đổ mềm nghiêng góc."""
    img = _trim(img.convert("RGBA"))
    k = height / max(1, img.height)
    img = img.resize((max(1, round(img.width * k)), height), Image.LANCZOS)
    pad = border * 3 + 40
    can = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    a = Image.new("L", can.size, 0)
    a.paste(img.getchannel("A"), (pad, pad))
    edge = a.filter(ImageFilter.MaxFilter(border * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    shadow = edge.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.55))
    white = Image.new("RGBA", can.size, WHITE + (0,))
    white.putalpha(edge)
    layer = Image.new("RGBA", can.size, (0, 0, 0, 0))
    sh = Image.new("RGBA", can.size, (0, 0, 0, 0))
    sh.putalpha(ImageChops.offset(shadow, 12, 24))
    layer.alpha_composite(sh)
    layer.alpha_composite(white)
    layer.alpha_composite(img, (pad, pad))
    return layer.rotate(angle, resample=Image.BICUBIC, expand=True)


def _fit_sticker(img: Image.Image, max_w: int, max_h: int, angle: float) -> Image.Image:
    """Cân kích thước sticker để chai cao hay hộp ngang đều nổi bật trong max_w × max_h."""
    img = _trim(img.convert("RGBA"))
    stk = _sticker(img, max(60, min(max_h - 80, round((max_w - 80) * img.height / max(1, img.width)))), angle)
    k = min(1.0, max_w / stk.width, max_h / stk.height)
    return stk.resize((round(stk.width * k), round(stk.height * k)), Image.LANCZOS) if k < 1 else stk


def _burst(size: int, color=YELLOW, rays: int = 18, inner: float = 0.52, alpha: float = 0.85) -> Image.Image:
    """Vầng sáng starburst sau sản phẩm: phát sáng tâm + tia tỏa dịu mờ dần ở viền."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c, r = size / 2, size / 2
    for i in range(rays):
        a0 = 2 * math.pi * i / rays
        a1 = a0 + math.pi / rays * 0.9
        d.polygon(
            [(c, c), (c + r * math.cos(a0), c + r * math.sin(a0)), (c + r * math.cos(a1), c + r * math.sin(a1))],
            fill=color + (70,),
        )
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([c - r * inner, c - r * inner, c + r * inner, c + r * inner], fill=color + (195,))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.08))
    im.alpha_composite(glow)
    im = im.filter(ImageFilter.GaussianBlur(2))
    fade = Image.new("L", (size, size), 0)
    ImageDraw.Draw(fade).ellipse([size * 0.06, size * 0.06, size * 0.94, size * 0.94], fill=255)
    fade = fade.filter(ImageFilter.GaussianBlur(size * 0.14))
    im.putalpha(ImageChops.multiply(im.getchannel("A"), fade.point(lambda v: int(v * alpha))))
    return im


def _badge(fonts: Path, text: str, d: int = 186, fill=RED, ink=WHITE, angle: float = 12) -> Image.Image:
    """Huy hiệu con dấu răng cưa 22 đỉnh chuẩn video-doc-san-pham."""
    im = Image.new("RGBA", (d + 24, d + 24), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    c, n = (d + 24) / 2, 22
    pts = [
        (
            c + (d / 2 if i % 2 == 0 else d / 2 - 14) * math.cos(math.pi * i / n),
            c + (d / 2 if i % 2 == 0 else d / 2 - 14) * math.sin(math.pi * i / n),
        )
        for i in range(2 * n)
    ]
    dr.polygon(pts, fill=fill, outline=WHITE, width=4)
    dr.ellipse([c - d / 2 + 24, c - d / 2 + 24, c + d / 2 - 24, c + d / 2 - 24], outline=WHITE + (225,), width=4)
    lines = [ln.strip() for ln in text.upper().split("\n") if ln.strip()][:2] or ["XEM NGAY"]
    f = _fit(fonts, max(lines, key=len), int(d * 0.62), int(d * 0.30), 26)
    lh = f.size * 0.94
    y0 = c - lh * (len(lines) - 1) / 2
    for i, ln in enumerate(lines):
        dr.text((c, y0 + i * lh), ln, font=f, fill=ink, anchor="mm")
    return im.rotate(angle, resample=Image.BICUBIC, expand=True)


def _swoop_arrow(
    start: tuple[float, float],
    end: tuple[float, float],
    bend: float = 0.28,
    top_col=(255, 248, 190),
    bot_col=YELLOW,
    outline_col=INK,
) -> Image.Image:
    """Mũi tên vuốt cong nguyên khối supersampled 3x, bóng đổ, chuyển sắc 2 tông & vệt sáng bóng."""
    S = 3
    (x0, y0), (x1, y1) = start, end
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -(y1 - y0), (x1 - x0)
    cx, cy = mx + nx * bend, my + ny * bend

    N = 120
    pts = [
        (
            (1 - i / N) ** 2 * x0 + 2 * (1 - i / N) * (i / N) * cx + (i / N) ** 2 * x1,
            (1 - i / N) ** 2 * y0 + 2 * (1 - i / N) * (i / N) * cy + (i / N) ** 2 * y1,
        )
        for i in range(N + 1)
    ]
    dists = [0.0]
    for i in range(1, len(pts)):
        dists.append(dists[-1] + math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    total_len = max(1.0, dists[-1])
    head_len = min(74.0, total_len * 0.28)
    neck_idx = max(4, next((i for i, d in enumerate(dists) if d >= total_len - head_len), N - 8))

    def tangent(idx: int) -> tuple[float, float]:
        i0, i1 = max(0, idx - 2), min(N, idx + 2)
        dx, dy = pts[i1][0] - pts[i0][0], pts[i1][1] - pts[i0][1]
        ln = max(1e-6, math.hypot(dx, dy))
        return dx / ln, dy / ln

    w_tail, w_neck, head_wing, sweep_back = 5.5, 18.5, 42.0, 14.0
    left_side, right_side, hi_pts = [], [], []
    for i in range(neck_idx + 1):
        u = dists[i] / max(1.0, dists[neck_idx])
        w = w_tail + (w_neck - w_tail) * (u ** 0.78)
        tx, ty = tangent(i)
        px_n, py_n = -ty, tx
        bx, by = pts[i]
        left_side.append((bx + px_n * w, by + py_n * w))
        right_side.append((bx - px_n * w, by - py_n * w))
        if 0.12 <= u <= 0.92:
            side = 1 if bend > 0 else -1
            hi_pts.append((bx + side * px_n * (w * 0.48), by + side * py_n * (w * 0.48)))

    tx0, ty0 = tangent(0)
    n0x, n0y = -ty0, tx0
    tail_cap = [
        (
            pts[0][0] + (-n0x * math.cos(math.pi * k / 8) - tx0 * math.sin(math.pi * k / 8)) * w_tail,
            pts[0][1] + (-n0y * math.cos(math.pi * k / 8) - ty0 * math.sin(math.pi * k / 8)) * w_tail,
        )
        for k in range(1, 8)
    ]

    txn, tyn = tangent(neck_idx)
    nnx, nny = -tyn, txn
    nx_pt, ny_pt = pts[neck_idx]
    wing_l = (nx_pt - txn * sweep_back + nnx * head_wing, ny_pt - tyn * sweep_back + nny * head_wing)
    wing_r = (nx_pt - txn * sweep_back - nnx * head_wing, ny_pt - tyn * sweep_back - nny * head_wing)
    poly = left_side + [wing_l, pts[-1], wing_r] + list(reversed(right_side)) + tail_cap

    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    pad = 48
    bx0, by0 = max(0, int(min(xs)) - pad), max(0, int(min(ys)) - pad)
    bx1, by1 = min(W, int(max(xs)) + pad), min(H, int(max(ys)) + pad)
    lw, lh = max(1, bx1 - bx0), max(1, by1 - by0)

    spoly = [((x - bx0) * S, (y - by0) * S) for x, y in poly]
    mask = Image.new("L", (lw * S, lh * S), 0)
    ImageDraw.Draw(mask).polygon(spoly, fill=255)
    dilated = mask.filter(ImageFilter.MaxFilter(8 * S * 2 + 1))

    canvas = Image.new("RGBA", (lw * S, lh * S), (0, 0, 0, 0))
    sh_alpha = dilated.filter(ImageFilter.GaussianBlur(7 * S)).point(lambda a: int(a * 0.52))
    sh_img = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sh_img.putalpha(ImageChops.offset(sh_alpha, 5 * S, 9 * S))
    canvas.alpha_composite(sh_img)

    out_img = Image.new("RGBA", canvas.size, outline_col + (0,))
    out_img.putalpha(dilated)
    canvas.alpha_composite(out_img)

    grad = _vgrad_rect(lw * S, lh * S, top_col, bot_col)
    grad.putalpha(mask)
    canvas.alpha_composite(grad)

    if len(hi_pts) >= 3:
        hi_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        ImageDraw.Draw(hi_layer).line(
            [((x - bx0) * S, (y - by0) * S) for x, y in hi_pts],
            fill=(255, 255, 255, 195),
            width=int(3.6 * S),
            joint="curve",
        )
        hi_layer = hi_layer.filter(ImageFilter.GaussianBlur(0.8 * S))
        hi_layer.putalpha(ImageChops.multiply(hi_layer.getchannel("A"), mask))
        canvas.alpha_composite(hi_layer)

    full = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    full.alpha_composite(canvas.resize((lw, lh), Image.LANCZOS), (bx0, by0))
    return full


def _text_layer(text, font, fill, stroke=0, stroke_fill=INK, glow=None, shadow=True) -> Image.Image:
    bb = font.getbbox(text, stroke_width=stroke)
    pad = 60
    im = Image.new("RGBA", (bb[2] - bb[0] + pad * 2, bb[3] - bb[1] + pad * 2), (0, 0, 0, 0))
    org = (pad - bb[0], pad - bb[1])
    if glow:
        g = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text(org, text, font=font, fill=glow, stroke_width=stroke + 10, stroke_fill=glow)
        im.alpha_composite(g.filter(ImageFilter.GaussianBlur(18)))
    if shadow:
        s = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(s).text((org[0] + 8, org[1] + 12), text, font=font, fill=(0, 0, 0, 170), stroke_width=stroke, stroke_fill=(0, 0, 0, 170))
        im.alpha_composite(s.filter(ImageFilter.GaussianBlur(4)))
    ImageDraw.Draw(im).text(org, text, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return im


def _gradient_text_layer(text: str, font, top_col, bot_col, stroke: int = 10, stroke_fill=INK, glow=None) -> Image.Image:
    """Chữ 3D tiêu đề chính: hào quang dịu + bóng nổi + viền đậm + chuyển sắc dọc."""
    bb = font.getbbox(text, stroke_width=stroke)
    pad = 70
    tw, th = bb[2] - bb[0] + pad * 2, bb[3] - bb[1] + pad * 2
    org = (pad - bb[0], pad - bb[1])
    im = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    if glow:
        g = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        ImageDraw.Draw(g).text(org, text, font=font, fill=glow, stroke_width=stroke + 14, stroke_fill=glow)
        im.alpha_composite(g.filter(ImageFilter.GaussianBlur(22)))
    sh = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    for dy in range(2, 13, 2):
        sd.text((org[0] + dy // 2, org[1] + dy), text, font=font, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(2.5)))
    st = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(st).text(org, text, font=font, fill=stroke_fill, stroke_width=stroke, stroke_fill=stroke_fill)
    im.alpha_composite(st)
    mask = Image.new("L", (tw, th), 0)
    ImageDraw.Draw(mask).text(org, text, font=font, fill=255)
    gbox = mask.getbbox()
    if gbox:
        gy0, gy1 = gbox[1], gbox[3]
        grad = Image.new("RGBA", (tw, th), top_col + (255,))
        grad.paste(_vgrad_rect(tw, max(1, gy1 - gy0), top_col, bot_col), (0, gy0))
    else:
        grad = _vgrad_rect(tw, th, top_col, bot_col)
    grad.putalpha(mask)
    im.alpha_composite(grad)
    return im


def _make_slab(text: str, font, text_fill, top_col, bot_col, border_col=None, decor: str = "none") -> Image.Image:
    """Thẻ chữ nghiêng dòng 2: căn giữa quang học chữ Việt + viền tuyết phủ / khung vàng kép."""
    raw = _text_layer(text, font, text_fill, stroke=0, shadow=False)
    glyph = _trim(raw)
    sh_glyph = Image.new("RGBA", (glyph.width + 12, glyph.height + 12), (0, 0, 0, 0))
    sh_alpha = glyph.getchannel("A").point(lambda a: int(a * 0.42)).filter(ImageFilter.GaussianBlur(2.5))
    sh_dark = Image.new("RGBA", glyph.size, (0, 0, 0, 0))
    sh_dark.putalpha(sh_alpha)
    sh_glyph.alpha_composite(sh_dark, (6, 7))
    sh_glyph.alpha_composite(glyph, (4, 3))

    inset = 10 if decor == "double_gold" else (5 if border_col else 0)
    pad_in_x, pad_in_top, pad_in_bot = 34, 18, 22
    sw = max(300, glyph.width + (inset + pad_in_x) * 2)
    sh = glyph.height + inset * 2 + pad_in_top + pad_in_bot

    pad_t = 34 if decor == "snowcap" else 16
    pad_b, pad_x = 28, 22
    can = Image.new("RGBA", (sw + pad_x * 2, sh + pad_t + pad_b), (0, 0, 0, 0))

    sh_layer = Image.new("RGBA", can.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh_layer).rounded_rectangle([pad_x + 6, pad_t + 10, pad_x + sw + 6, pad_t + sh + 10], radius=22, fill=(0, 0, 0, 175))
    can.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(5)))

    grad = _vgrad_rect(sw, sh, top_col, bot_col)
    rmask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(rmask).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=22, fill=255)
    grad.putalpha(rmask)
    can.alpha_composite(grad, (pad_x, pad_t))

    if border_col:
        d = ImageDraw.Draw(can)
        d.rounded_rectangle([pad_x, pad_t, pad_x + sw - 1, pad_t + sh - 1], radius=22, outline=border_col, width=5)
        if decor == "double_gold":
            d.rounded_rectangle([pad_x + 9, pad_t + 9, pad_x + sw - 10, pad_t + sh - 10], radius=15, outline=border_col + (195,), width=2)

    can.alpha_composite(sh_glyph, (pad_x + (sw - glyph.width) // 2 - 4, pad_t + inset + pad_in_top - 3))

    if decor == "snowcap":
        snow = Image.new("RGBA", can.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(snow)
        bumps = 9
        step = (sw - 40) / bumps
        for i in range(bumps + 1):
            bx = pad_x + 20 + i * step
            rx = step * 0.72
            ry = 16 + (i % 3) * 5
            sd.ellipse([bx - rx, pad_t - ry + 6, bx + rx, pad_t + ry], fill=(255, 255, 255, 248))
        for frac, drop in [(0.16, 18), (0.34, 12), (0.72, 20), (0.86, 14)]:
            ix = pad_x + int(sw * frac)
            iy = pad_t + sh - 2
            sd.polygon([(ix - 6, iy), (ix + 6, iy), (ix, iy + drop)], fill=(224, 242, 254, 230))
        can.alpha_composite(snow)

    return can.rotate(-2.4, resample=Image.BICUBIC, expand=True)


def _paste_c(base: Image.Image, im: Image.Image, cx: float, cy: float) -> None:
    base.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))


def _vgrad(h: int, top_a: int, bottom_a: int, color=INK) -> Image.Image:
    g = Image.new("L", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        g.putpixel((0, y), int(top_a + (bottom_a - top_a) * (t * t * (3 - 2 * t))))
    layer = Image.new("RGBA", (W, h), color + (0,))
    layer.putalpha(g.resize((W, h)))
    return layer


def _load_theme_overlay(root: Path, theme_key: str, layer: str) -> Image.Image | None:
    p = root / "assets" / "bia-mua" / theme_key / f"{layer}.png"
    if not p.is_file():
        return None
    with Image.open(p) as source:
        im = source.convert("RGBA")
    return im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im


def _choose_hero_still_time(spec: dict) -> tuple[float, float]:
    shots = spec.get("shots", [])
    cov_t = (spec.get("cover") or {}).get("stillTime")
    if cov_t is not None:
        t = float(cov_t)
        hit = next((s for s in shots if s["start"] <= t < s["end"]), shots[0] if shots else {})
        xs = [a.get("x", 0.5) for a in hit.get("actors", [])]
        return t, (xs[0] if xs else 0.5)

    best = None
    best_score = -999.0
    for s in shots:
        if s.get("scene") == "bench":
            continue
        actors = s.get("actors") or []
        if not actors or "cart" in (s.get("fx") or []):
            continue
        mid_t = s["start"] + min(0.65, (s["end"] - s["start"]) * 0.55)
        score = 0.0
        if s.get("scene") in ("closeup", "street", "cafe", "bathroom", "bedroom", "livingRoom"):
            score += 2.0
        if any(a.get("expr") in ("happy", "love", "surprised", "smug") for a in actors):
            score += 3.0
        if any(a.get("glow") for a in actors):
            score += 1.5
        if len(actors) == 1:
            score += 1.5
        if 1.0 <= mid_t <= 14.0 or 18.0 <= mid_t <= 29.0:
            score += 1.5
        if score > best_score:
            best_score = score
            best = (mid_t, actors[0].get("x", 0.5))
    return best or (0.6, 0.5)


def _derive_lines(spec: dict, timeline: dict) -> list[str]:
    cov = spec.get("cover") or {}
    l1 = str(cov.get("line1") or "").strip().upper()
    l2 = str(cov.get("line2") or "").strip().upper()
    if l1 and l2:
        return [l1, l2]
    if l1:
        return [l1]
    words = [w["w"] for w in timeline.get("words", [])[:10]]
    title = str(spec.get("title") or "").strip()
    if len(words) >= 6:
        mid = min(4, max(2, len(words) // 2))
        return [" ".join(words[:mid]).upper(), " ".join(words[mid : mid + 4]).upper()]
    if "-" in title:
        return [p.strip().upper() for p in title.split("-", 1)][:2]
    return [title.upper() or "REVIEW SẢN PHẨM", "XEM NGAY ĐỪNG BỎ LỠ!"]


def _zoom_still_framing(st: Image.Image, actor_x: float, zoom: float = 1.32) -> tuple[Image.Image, float]:
    """Cận nhẹ khung still về phía nhân vật để gương mặt rõ nét ở cỡ lưới 3:4 và chừa chỗ đặt sản phẩm bên đối diện."""
    sw, sh = st.size
    if zoom <= 1.01:
        return _cover_fill(st, W, H), actor_x
    cw, ch = round(sw / zoom), round(sh / zoom)
    # Đẩy khung crop nhẹ sang phía đối diện để nhân vật lùi sang 1/3 trái/phải, nhường chỗ sạch cho sticker sản phẩm
    push_dir = 1.0 if actor_x <= 0.52 else -1.0
    cx = max(cw / 2, min(sw - cw / 2, actor_x * sw + push_dir * 0.08 * sw))
    cy = max(ch / 2, min(sh - ch / 2, 0.56 * sh))
    x0, y0 = round(cx - cw / 2), round(cy - ch / 2)
    cropped = st.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS)
    new_actor_x = max(0.15, min(0.85, (actor_x * sw - x0) / cw))
    return cropped, new_actor_x


def build_cover(
    proj_dir: Path,
    root: Path,
    out_path: Path,
    still_arg: Path | None = None,
    theme_arg: str | None = None,
    badge_arg: str | None = None,
) -> Path:
    spec = json.loads((proj_dir / "shots.json").read_text(encoding="utf-8"))
    timeline = json.loads((proj_dir / "timeline.json").read_text(encoding="utf-8"))
    cov = spec.get("cover") or {}

    still_t, actor_x = _choose_hero_still_time(spec)
    lines = _derive_lines(spec, timeline)
    theme_key = resolve_mua(theme_arg or cov.get("theme") or "auto")
    t = MUA_THEMES.get(theme_key)
    badge_txt = badge_arg or cov.get("badge")

    tmp_dir = None
    if still_arg and still_arg.is_file():
        still_path = still_arg
    else:
        tmp_dir = tempfile.TemporaryDirectory()
        still_path = Path(tmp_dir.name) / "cover-still.png"
        frame_idx = max(0, round(still_t * float(timeline.get("fps", 30))))
        subprocess.run(
            [
                "node", str(root / "scripts" / "render.mjs"), str(proj_dir),
                "--frame", str(frame_idx), "--hide-captions", "--no-cutout", "--out", str(still_path),
            ],
            cwd=root,
            check=True,
        )

    # Ưu tiên PNG tách nền sạch (product-cutout.png) rồi gốc/sticker để vẽ viền trắng 14px chuẩn bia_doc
    product_path: Path | None = None
    for cand in ("product-cutout.png", "product.png", "product-sticker.png"):
        p = proj_dir / cand
        if p.is_file():
            product_path = p
            break

    fonts_dir = root / "public" / "fonts"
    shift = 330

    with Image.open(still_path) as raw_st:
        st_rgba = raw_st.convert("RGBA")
        hit_shot = next((s for s in spec.get("shots", []) if s["start"] <= still_t < s["end"]), {})
        is_wide = hit_shot.get("scene") != "closeup"
        zoom_k = float(cov.get("zoom") or (1.32 if is_wide else 1.0))
        st, actor_x = _zoom_still_framing(st_rgba, actor_x, zoom=zoom_k)

    if t is None:
        # Chế độ `mac-dinh` chuẩn video-doc-san-pham
        base = Image.new("RGBA", (W, H), INK + (255,))
        base.alpha_composite(st, (0, shift))
        base.alpha_composite(_vgrad(380, 255, 0), (0, shift - 20))
        base.alpha_composite(_vgrad(360, 0, 235), (0, H - 360))
        ImageDraw.Draw(base).rectangle([0, 0, W, shift - 20], fill=INK + (255,))

        l1 = lines[0]
        f1 = _fit(fonts_dir, l1, 940, 144, 66)
        t1 = _gradient_text_layer(l1, f1, (255, 245, 160), YELLOW, stroke=10, stroke_fill=INK)
        _paste_c(base, t1, W / 2, GRID_TOP + 76 + f1.size * 0.34)
        y = GRID_TOP + 76 + f1.size * 0.34 + f1.size * 0.58
        if len(lines) > 1:
            l2 = lines[1]
            f2 = _fit(fonts_dir, l2, 860, 102, 56)
            slab = _make_slab(l2, f2, WHITE, (244, 63, 78), (200, 30, 45), border_col=None, decor="none")
            y += slab.height / 2 + 4
            _paste_c(base, slab, W / 2, y)
            y += slab.height / 2 - 12

        if product_path is not None:
            left = abs(0.25 - actor_x) >= abs(0.75 - actor_x)
            px = 270 if left else W - 270
            py = GRID_BOTTOM - 285
            _paste_c(base, _burst(460, alpha=0.68), px, py)
            with Image.open(product_path) as pim:
                stk = _fit_sticker(pim, 480, 560, 6 if left else -6)
            _paste_c(base, stk, px, py)
            arr = _swoop_arrow(
                (140 if left else W - 140, y + 85),
                (px + (46 if left else -46), py - stk.height / 2 - 22),
                bend=0.28 if left else -0.28,
            )
            base.alpha_composite(arr)
            bx_ = min(W - 135, max(135, px + (-(stk.width / 2 - 26) if left else stk.width / 2 - 26)))
            _paste_c(base, _badge(fonts_dir, badge_txt or "XEM\nNGAY", 186, angle=12 if left else -12), bx_, py - stk.height / 2 - 18)
    else:
        # Chế độ theo mùa / chiến dịch (`dong`, `noel`, `xuan`, `tet`, `he`, `thu`, `sale`)
        top_bg, bot_bg = t["top_bg"], t["bot_bg"]
        base = Image.new("RGBA", (W, H), top_bg + (255,))
        if t.get("scene_tint"):
            st = Image.alpha_composite(st, Image.new("RGBA", st.size, t["scene_tint"]))
        base.alpha_composite(st, (0, shift))
        base.alpha_composite(_vgrad(420, 255, 0, color=top_bg), (0, shift - 20))
        base.alpha_composite(_vgrad(380, 0, 235, color=bot_bg), (0, H - 380))
        ImageDraw.Draw(base).rectangle([0, 0, W, shift - 20], fill=top_bg + (255,))

        back_ov = _load_theme_overlay(root, theme_key, "back")
        if back_ov is not None:
            base.alpha_composite(back_ov)

        l1 = lines[0]
        f1 = _fit(fonts_dir, l1, 760, 126, 58)
        t1 = _gradient_text_layer(l1, f1, t["l1_top"], t["l1_bot"], stroke=10, stroke_fill=t["l1_stroke"], glow=t.get("l1_glow"))
        _paste_c(base, t1, W / 2, GRID_TOP + 86 + f1.size * 0.34)
        y = GRID_TOP + 86 + f1.size * 0.34 + f1.size * 0.58

        if len(lines) > 1:
            l2 = lines[1]
            f2 = _fit(fonts_dir, l2, 720, 90, 52)
            slab = _make_slab(l2, f2, t["l2_fill"], t["slab_top"], t["slab_bot"], t["slab_border"], t.get("slab_decor", "clean"))
            y += slab.height / 2 + 2
            _paste_c(base, slab, W / 2, y)
            y += slab.height / 2 - 12

        if product_path is not None:
            left = abs(0.25 - actor_x) >= abs(0.75 - actor_x)
            px = 270 if left else W - 270
            py = GRID_BOTTOM - 315
            _paste_c(base, _burst(460, color=t["burst_color"], alpha=0.82), px, py)
            with Image.open(product_path) as pim:
                stk = _fit_sticker(pim, 465, 540, 6 if left else -6)
            _paste_c(base, stk, px, py)
            arr = _swoop_arrow(
                (138 if left else W - 138, y + 95),
                (px + (46 if left else -46), py - stk.height / 2 - 22),
                bend=0.28 if left else -0.28,
                top_col=t["arrow_top"],
                bot_col=t["arrow_bot"],
                outline_col=t["arrow_outline"],
            )
            base.alpha_composite(arr)
            bx_ = min(W - 148, max(148, px + (-(stk.width / 2 - 22) if left else stk.width / 2 - 22)))
            _paste_c(
                base,
                _badge(fonts_dir, badge_txt or t["default_badge"], 182, fill=t["badge_fill"], ink=t["badge_ink"], angle=12 if left else -12),
                bx_,
                py - stk.height / 2 - 16,
            )

        front_ov = _load_theme_overlay(root, theme_key, "front")
        if front_ov is not None:
            base.alpha_composite(front_ov)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    base.convert("RGB").save(out_path, quality=94)
    if tmp_dir is not None:
        tmp_dir.cleanup()
    print(f"Ảnh bìa ({theme_key}): {out_path}")
    return out_path


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("project", help="Thư mục dự án (ví dụ: projects/awsooyor-sua-rua-mat-v2)")
    ap.add_argument("--out", help="Đường dẫn file ảnh bìa xuất ra (mặc định out/<ten>-anh-bia.jpg)")
    ap.add_argument("--still", help="Dùng sẵn ảnh still sạch thay vì gọi render")
    ap.add_argument("--theme", choices=["auto", "mac-dinh", *MUA_KEYS], help="Chủ đề màu / mùa ảnh bìa")
    ap.add_argument("--badge", help="Chữ trên huy hiệu góc sản phẩm")
    args = ap.parse_args()

    root = Path(__file__).resolve().parent.parent
    proj_dir = (root / args.project).resolve() if not Path(args.project).is_absolute() else Path(args.project).resolve()
    name = proj_dir.name
    out_path = Path(args.out).resolve() if args.out else (root / "out" / f"{name}-anh-bia.jpg")
    build_cover(
        proj_dir,
        root,
        out_path,
        still_arg=Path(args.still).resolve() if args.still else None,
        theme_arg=args.theme,
        badge_arg=args.badge,
    )


if __name__ == "__main__":
    main()
