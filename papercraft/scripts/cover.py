#!/usr/bin/env python3
"""High-impact cut-paper TikTok cover posters (1080x1920) featuring character + product sticker + rich seasonal/sale effects.

All hero elements (title, tilted subtitle slab, character, product sticker, swoop arrow, serrated badge,
and seasonal/sale overlays) are locked safely inside TikTok's center 3:4 profile grid (y = 240..1680).

  # one cover (auto-detects product-cut.png nearby, or pass --product)
  python papercraft/scripts/cover.py video.mp4 out.jpg --t 16.6 --title "Da sạch mịn" --sub "Sữa rửa mặt AWSOOYOR" --theme tet
  # theme picked from the date (Asia/Saigon today, or --date 2026-11-08)
  python papercraft/scripts/cover.py video.mp4 out.jpg --t 16.6 --title "Da sạch mịn" --theme auto
  # a whole set into a folder (anh-bia-<theme>.jpg)
  python papercraft/scripts/cover.py video.mp4 anh-bia/ --t 16.6 --title "Da sạch mịn" --theme tet,valentine,sale-11.11,he
  python papercraft/scripts/cover.py --list
"""
from __future__ import annotations

import argparse
import datetime
import json
import math
import os
import random
import subprocess
import sys
import tempfile

import unicodedata

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
GRID_TOP, GRID_BOTTOM = 240, 1680
_FONTS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kit', 'fonts')
CHARS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kit', 'chars')
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BIA_MUA_DIR = os.path.join(REPO_ROOT, 'assets', 'bia-mua')
PACKS_DIR = os.path.join(REPO_ROOT, 'public')
PACKS_JSON = os.path.join(REPO_ROOT, 'src', 'characters', 'chibiPacksData.json')
FONT = next(
    (
        p for p in (
            os.path.join(_FONTS_DIR, 'Baloo2-ExtraBold.ttf'),
            os.path.join(REPO_ROOT, 'public', 'fonts', 'Baloo2-ExtraBold.ttf'),
            os.path.join(_FONTS_DIR, 'BVPSub.ttf'),
        )
        if os.path.isfile(p)
    ),
    os.path.join(_FONTS_DIR, 'BVPSub.ttf'),
)

WHITE = (255, 255, 255)
INK = (22, 18, 34)
KRAFT_INK = (72, 40, 26)
YELLOW = (255, 214, 10)
RED = (235, 52, 64)

MUA_CORE_KEYS = ['dong', 'noel', 'xuan', 'tet', 'he', 'thu', 'sale']

THEMES: dict[str, dict] = {
    'co-ban': dict(
        name='Cơ bản (mặc định)',
        mac_dinh=True,
        top_bg=INK, bot_bg=INK, scene_tint=None,
        frame_col=YELLOW,
        l1_top=(255, 245, 160), l1_bot=YELLOW, l1_stroke=INK, l1_glow=None,
        slab_top=(244, 63, 78), slab_bot=(200, 30, 45), slab_border=None, slab_decor='none', l2_fill=WHITE,
        ribbon=None,
        burst_color=YELLOW, badge_fill=RED, badge_ink=WHITE, default_badge='XEM\nNGAY',
        arrow_top=(255, 248, 190), arrow_bot=YELLOW, arrow_outline=INK,
        bia_mua=None, fx_mode='studio_spotlight', char_shirt=(245, 158, 38),
    ),
    'xuan': dict(
        name='Mùa xuân',
        top_bg=(108, 22, 62), bot_bg=(78, 18, 48), scene_tint=(244, 114, 182, 30),
        frame_col=(255, 210, 230),
        l1_top=WHITE, l1_bot=(254, 215, 232), l1_stroke=(76, 10, 42), l1_glow=(244, 114, 182, 175),
        slab_top=(236, 72, 153), slab_bot=(190, 24, 93), slab_border=(253, 242, 248), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(251, 207, 232), badge_fill=(5, 150, 105), badge_ink=WHITE, default_badge='CHÀO\nXUÂN',
        arrow_top=(255, 251, 204), arrow_bot=(251, 191, 36), arrow_outline=(76, 10, 42),
        bia_mua='xuan', fx_mode='petals', char_shirt=(236, 82, 146),
    ),
    'he': dict(
        name='Mùa hè',
        top_bg=(4, 88, 134), bot_bg=(6, 72, 102), scene_tint=(14, 185, 233, 30),
        frame_col=(255, 240, 180),
        l1_top=(255, 255, 208), l1_bot=(255, 212, 18), l1_stroke=(4, 42, 68), l1_glow=(254, 240, 138, 185),
        slab_top=(255, 115, 48), slab_bot=(234, 58, 24), slab_border=WHITE, slab_decor='clean', l2_fill=WHITE,
        ribbon=None,
        burst_color=(254, 240, 138), badge_fill=(2, 132, 199), badge_ink=WHITE, default_badge='HOT\nSUMMER',
        arrow_top=(255, 253, 212), arrow_bot=(255, 196, 18), arrow_outline=(4, 42, 68),
        bia_mua='he', fx_mode='sunshine', char_shirt=(255, 132, 56),
    ),
    'thu': dict(
        name='Mùa thu',
        top_bg=(84, 30, 10), bot_bg=(64, 22, 10), scene_tint=(234, 128, 16, 38),
        frame_col=(254, 226, 168),
        l1_top=(255, 250, 204), l1_bot=(251, 174, 30), l1_stroke=(50, 16, 4), l1_glow=(251, 191, 36, 175),
        slab_top=(234, 88, 12), slab_bot=(176, 48, 14), slab_border=(254, 243, 199), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(251, 191, 36), badge_fill=(22, 101, 52), badge_ink=WHITE, default_badge='SĂN DEAL\nTHU',
        arrow_top=(255, 250, 204), arrow_bot=(245, 158, 11), arrow_outline=(50, 16, 4),
        bia_mua='thu', fx_mode='leaves', char_shirt=(234, 118, 42),
    ),
    'dong': dict(
        name='Mùa đông',
        top_bg=(8, 28, 66), bot_bg=(7, 24, 58), scene_tint=(24, 125, 220, 38),
        frame_col=(208, 236, 255),
        l1_top=WHITE, l1_bot=(147, 229, 255), l1_stroke=(6, 22, 54), l1_glow=(56, 189, 248, 165),
        slab_top=(14, 165, 233), slab_bot=(3, 105, 161), slab_border=(224, 242, 254), slab_decor='snowcap', l2_fill=WHITE,
        ribbon=None,
        burst_color=(125, 211, 252), badge_fill=(225, 29, 72), badge_ink=WHITE, default_badge='XEM\nNGAY',
        arrow_top=(224, 242, 254), arrow_bot=(56, 189, 248), arrow_outline=(8, 28, 66),
        bia_mua='dong', fx_mode='snow', char_shirt=(56, 164, 228),
    ),
    'tet': dict(
        name='Tết Nguyên Đán',
        top_bg=(136, 8, 20), bot_bg=(106, 8, 18), scene_tint=(220, 38, 38, 28),
        frame_col=(254, 218, 108),
        l1_top=(255, 254, 208), l1_bot=(250, 190, 18), l1_stroke=(78, 4, 10), l1_glow=(250, 204, 21, 185),
        slab_top=(239, 68, 68), slab_bot=(168, 12, 24), slab_border=(254, 240, 138), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(253, 224, 71), badge_fill=(250, 204, 21), badge_ink=(153, 27, 27), default_badge='QUÀ\nTẾT',
        arrow_top=(255, 252, 210), arrow_bot=(245, 175, 14), arrow_outline=(78, 4, 10),
        bia_mua='tet', fx_mode='fireworks', char_shirt=(226, 56, 56),
    ),
    'valentine': dict(
        name='Valentine 14/2',
        top_bg=(124, 18, 56), bot_bg=(92, 14, 42), scene_tint=(244, 63, 94, 30),
        frame_col=(255, 204, 222),
        l1_top=WHITE, l1_bot=(255, 196, 220), l1_stroke=(80, 10, 38), l1_glow=(244, 63, 94, 185),
        slab_top=(236, 62, 108), slab_bot=(186, 24, 72), slab_border=(255, 236, 242), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(253, 180, 208), badge_fill=(244, 63, 94), badge_ink=WHITE, default_badge='QUÀ\nYÊU',
        arrow_top=(255, 246, 224), arrow_bot=(255, 168, 198), arrow_outline=(80, 10, 38),
        bia_mua='valentine', fx_mode='hearts', char_shirt=(240, 82, 128),
    ),
    '8-3': dict(
        name='Quốc tế Phụ nữ 8/3',
        top_bg=(114, 24, 74), bot_bg=(86, 18, 56), scene_tint=(236, 72, 153, 28),
        frame_col=(255, 210, 236),
        l1_top=(255, 254, 235), l1_bot=(255, 206, 228), l1_stroke=(72, 12, 48), l1_glow=(236, 72, 153, 180),
        slab_top=(219, 64, 134), slab_bot=(170, 26, 94), slab_border=(255, 242, 248), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(253, 200, 228), badge_fill=(236, 72, 153), badge_ink=WHITE, default_badge='QUÀ\n8/3',
        arrow_top=(255, 250, 214), arrow_bot=(251, 191, 36), arrow_outline=(72, 12, 48),
        bia_mua='8-3', fx_mode='floral', char_shirt=(226, 86, 154),
    ),
    '30-4': dict(
        name='Lễ 30/4 - 1/5',
        top_bg=(132, 18, 24), bot_bg=(98, 14, 20), scene_tint=(220, 38, 38, 24),
        frame_col=(255, 224, 120),
        l1_top=(255, 254, 212), l1_bot=(255, 212, 40), l1_stroke=(76, 8, 12), l1_glow=(250, 204, 21, 185),
        slab_top=(225, 48, 48), slab_bot=(168, 20, 24), slab_border=(254, 240, 138), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(253, 224, 71), badge_fill=(250, 204, 21), badge_ink=(140, 16, 20), default_badge='MỪNG\nLỄ',
        arrow_top=(255, 252, 210), arrow_bot=(250, 190, 20), arrow_outline=(76, 8, 12),
        bia_mua='30-4', fx_mode='stars_rays', char_shirt=(226, 56, 56),
    ),
    '1-6': dict(
        name='Quốc tế Thiếu nhi 1/6',
        top_bg=(20, 96, 178), bot_bg=(16, 76, 144), scene_tint=(56, 189, 248, 26),
        frame_col=(255, 236, 148),
        l1_top=(255, 255, 222), l1_bot=(255, 216, 62), l1_stroke=(14, 52, 104), l1_glow=(125, 211, 252, 180),
        slab_top=(255, 124, 52), slab_bot=(228, 72, 28), slab_border=WHITE, slab_decor='clean', l2_fill=WHITE,
        ribbon=None,
        burst_color=(255, 232, 128), badge_fill=(255, 72, 82), badge_ink=WHITE, default_badge='QUÀ\n1/6',
        arrow_top=(255, 252, 212), arrow_bot=(255, 206, 42), arrow_outline=(14, 52, 104),
        bia_mua='1-6', fx_mode='balloons', char_shirt=(68, 168, 238),
    ),
    'trung-thu': dict(
        name='Trung thu',
        top_bg=(26, 28, 78), bot_bg=(20, 22, 62), scene_tint=(88, 80, 168, 32),
        frame_col=(254, 220, 118),
        l1_top=(255, 252, 204), l1_bot=(255, 206, 56), l1_stroke=(18, 16, 52), l1_glow=(253, 224, 71, 185),
        slab_top=(228, 92, 34), slab_bot=(176, 52, 18), slab_border=(254, 240, 138), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(254, 220, 108), badge_fill=(234, 88, 12), badge_ink=WHITE, default_badge='TRĂNG\nRẰM',
        arrow_top=(255, 250, 204), arrow_bot=(250, 190, 24), arrow_outline=(18, 16, 52),
        bia_mua='trung-thu', fx_mode='moon_lantern', char_shirt=(238, 116, 48),
    ),
    '20-10': dict(
        name='Phụ nữ Việt Nam 20/10',
        top_bg=(118, 22, 62), bot_bg=(88, 16, 48), scene_tint=(244, 114, 182, 28),
        frame_col=(255, 216, 228),
        l1_top=(255, 252, 220), l1_bot=(255, 208, 178), l1_stroke=(74, 12, 40), l1_glow=(244, 114, 182, 180),
        slab_top=(222, 68, 112), slab_bot=(174, 28, 74), slab_border=(255, 242, 245), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(255, 208, 222), badge_fill=(225, 29, 72), badge_ink=WHITE, default_badge='QUÀ\n20/10',
        arrow_top=(255, 250, 214), arrow_bot=(251, 191, 36), arrow_outline=(74, 12, 40),
        bia_mua='20-10', fx_mode='floral', char_shirt=(232, 92, 134),
    ),
    'halloween': dict(
        name='Halloween',
        top_bg=(44, 20, 68), bot_bg=(32, 14, 52), scene_tint=(108, 60, 152, 34),
        frame_col=(255, 174, 72),
        l1_top=(255, 240, 188), l1_bot=(255, 146, 36), l1_stroke=(28, 12, 44), l1_glow=(249, 115, 22, 185),
        slab_top=(234, 96, 24), slab_bot=(180, 56, 14), slab_border=(254, 215, 170), slab_decor='clean', l2_fill=WHITE,
        ribbon=None,
        burst_color=(255, 168, 64), badge_fill=(249, 115, 22), badge_ink=WHITE, default_badge='SPOOKY\nDEAL',
        arrow_top=(255, 240, 188), arrow_bot=(249, 115, 22), arrow_outline=(28, 12, 44),
        bia_mua='halloween', fx_mode='halloween', char_shirt=(238, 114, 38),
    ),
    'black-friday': dict(
        name='Black Friday',
        top_bg=(16, 16, 22), bot_bg=(12, 12, 18), scene_tint=(24, 22, 32, 36),
        frame_col=(255, 208, 72),
        l1_top=(255, 250, 205), l1_bot=(250, 188, 26), l1_stroke=(8, 8, 12), l1_glow=(250, 204, 21, 185),
        slab_top=(228, 42, 56), slab_bot=(176, 18, 34), slab_border=(255, 218, 96), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(255, 212, 64), badge_fill=(255, 205, 42), badge_ink=(20, 16, 16), badge_ring=(254, 240, 138), default_badge='SALE',
        arrow_top=(255, 250, 204), arrow_bot=(250, 190, 24), arrow_outline=(8, 8, 12),
        bia_mua='black-friday', fx_mode='black_friday', badge='SALE', char_shirt=(46, 44, 58),
    ),
    'noel': dict(
        name='Giáng sinh',
        top_bg=(92, 12, 24), bot_bg=(16, 44, 28), scene_tint=(180, 35, 45, 24),
        frame_col=(254, 226, 132),
        l1_top=(255, 250, 195), l1_bot=(250, 185, 20), l1_stroke=(48, 8, 14), l1_glow=(250, 204, 21, 175),
        slab_top=(220, 38, 38), slab_bot=(153, 27, 27), slab_border=(254, 240, 138), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(253, 224, 71), badge_fill=(22, 128, 60), badge_ink=WHITE, default_badge='DEAL\nNOEL',
        arrow_top=(255, 251, 204), arrow_bot=(250, 190, 20), arrow_outline=(48, 8, 14),
        bia_mua='noel', fx_mode='snow_gold', char_shirt=(218, 48, 52),
    ),
    'sale': dict(
        name='Ngày Sale / TikTok Live Glitch',
        top_bg=(10, 10, 18), bot_bg=(8, 8, 14), scene_tint=(0, 242, 234, 10),
        frame_col=(0, 242, 234),
        l1_top=WHITE, l1_bot=(165, 243, 252), l1_stroke=(10, 10, 18), l1_glow=(255, 0, 80, 215),
        slab_top=(255, 0, 80), slab_bot=(190, 0, 62), slab_border=(0, 242, 234), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(0, 242, 234), badge_fill=(255, 0, 80), badge_ink=WHITE, badge_ring=(0, 242, 234), default_badge='LIVE\nSALE',
        arrow_top=(207, 250, 254), arrow_bot=(0, 242, 234), arrow_outline=(10, 10, 18),
        bia_mua='sale', fx_mode='sale_burst', char_shirt=(255, 0, 80),
    ),
    'sale-luong-ve': dict(
        name='Sale lương về',
        top_bg=(10, 10, 18), bot_bg=(8, 8, 14), scene_tint=(0, 242, 234, 10),
        frame_col=(0, 242, 234),
        l1_top=WHITE, l1_bot=(165, 243, 252), l1_stroke=(10, 10, 18), l1_glow=(255, 0, 80, 215),
        slab_top=(255, 0, 80), slab_bot=(190, 0, 62), slab_border=(0, 242, 234), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(0, 242, 234), badge_fill=(255, 0, 80), badge_ink=WHITE, badge_ring=(0, 242, 234), default_badge='LƯƠNG\nVỀ',
        arrow_top=(207, 250, 254), arrow_bot=(0, 242, 234), arrow_outline=(10, 10, 18),
        bia_mua='sale', fx_mode='sale_burst', char_shirt=(255, 0, 80),
    ),
    'flash-sale': dict(
        name='Flash sale',
        top_bg=(10, 10, 18), bot_bg=(8, 8, 14), scene_tint=(0, 242, 234, 10),
        frame_col=(0, 242, 234),
        l1_top=WHITE, l1_bot=(165, 243, 252), l1_stroke=(10, 10, 18), l1_glow=(255, 0, 80, 215),
        slab_top=(255, 0, 80), slab_bot=(190, 0, 62), slab_border=(0, 242, 234), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(0, 242, 234), badge_fill=(255, 0, 80), badge_ink=WHITE, badge_ring=(0, 242, 234), default_badge='FLASH\nSALE',
        arrow_top=(207, 250, 254), arrow_bot=(0, 242, 234), arrow_outline=(10, 10, 18),
        bia_mua='sale', fx_mode='sale_burst', badge='FLASH\nSALE', char_shirt=(255, 0, 80),
    ),
}

THEME_ALIASES = {
    '': 'co-ban',
    'mac-dinh': 'co-ban', 'macdinh': 'co-ban', 'default': 'co-ban', 'off': 'co-ban', 'none': 'co-ban', 'co-ban': 'co-ban',
    'mua-dong': 'dong', 'winter': 'dong',
    'giang-sinh': 'noel', 'christmas': 'noel', 'xmas': 'noel',
    'mua-xuan': 'xuan', 'hoa-dao': 'xuan', 'spring': 'xuan',
    'tet-nguyen-dan': 'tet', 'nam-moi': 'tet',
    'mua-he': 'he', 'bai-bien': 'he', 'bien': 'he', 'summer': 'he',
    'mua-thu': 'thu', 'la-vang': 'thu', 'autumn': 'thu', 'fall': 'thu',
    'ngay-sale': 'sale', 'sieu-sale': 'sale', 'deal': 'sale',
}


def _norm_key(raw: str | None) -> str:
    if not raw:
        return ''
    s = unicodedata.normalize('NFD', str(raw).strip().lower()).replace('đ', 'd')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return '-'.join(s.replace('_', '-').split())


def sale_day(key: str) -> dict:
    """Theme builder for double-day sales such as sale-11.11 or sale-12.12."""
    d = key.split('-', 1)[1]
    return dict(
        name=f'Sale {d}',
        top_bg=(10, 10, 18), bot_bg=(8, 8, 14), scene_tint=(0, 242, 234, 10),
        frame_col=(0, 242, 234),
        l1_top=WHITE, l1_bot=(165, 243, 252), l1_stroke=(10, 10, 18), l1_glow=(255, 0, 80, 215),
        slab_top=(255, 0, 80), slab_bot=(190, 0, 62), slab_border=(0, 242, 234), slab_decor='double_gold', l2_fill=WHITE,
        ribbon=None,
        burst_color=(0, 242, 234), badge_fill=(255, 0, 80), badge_ink=WHITE, badge_ring=(0, 242, 234), default_badge=d,
        arrow_top=(207, 250, 254), arrow_bot=(0, 242, 234), arrow_outline=(10, 10, 18),
        bia_mua='sale', fx_mode='sale_burst', badge=d, char_shirt=(255, 0, 80),
    )


def normalize_theme(raw: str | None) -> str:
    k = _norm_key(raw)
    return THEME_ALIASES.get(k, k)


def theme(key: str) -> dict:
    k = normalize_theme(key)
    if k in THEMES:
        return THEMES[k]
    if k.startswith('sale-') and '.' in k:
        return sale_day(k)
    sys.exit(f'cover.py: unknown theme {key!r}; see --list')


TET = {2026: (2, 17), 2027: (2, 6), 2028: (1, 26), 2029: (2, 13), 2030: (2, 3)}
TRUNG_THU = {2026: (9, 25), 2027: (9, 15), 2028: (10, 3), 2029: (9, 22), 2030: (9, 12)}


def auto_theme(day: datetime.date) -> str:
    y, D = day.year, datetime.date

    def near(m, d, before, after=0, yy=y):
        try:
            x = D(yy, m, d)
        except ValueError:
            return False
        return x - datetime.timedelta(days=before) <= day <= x + datetime.timedelta(days=after)

    for m in range(1, 13):
        if near(m, m, 3):
            return f'sale-{m}.{m}'
    nov = D(y, 11, 1)
    bf = nov + datetime.timedelta(days=(4 - nov.weekday()) % 7 + 21)
    if bf - datetime.timedelta(days=6) <= day <= bf + datetime.timedelta(days=3):
        return 'black-friday'
    for yy in (y, y + 1):
        if yy in TET and near(*TET[yy], 21, 6, yy):
            return 'tet'
    if y in TRUNG_THU and near(*TRUNG_THU[y], 14):
        return 'trung-thu'
    for key, (m, d, b, a) in {
        'valentine': (2, 14, 7, 0),
        '8-3': (3, 8, 7, 0),
        '30-4': (5, 1, 6, 0),
        '1-6': (6, 1, 5, 0),
        '20-10': (10, 20, 7, 0),
        'halloween': (10, 31, 5, 0),
        'noel': (12, 25, 12, 1),
    }.items():
        if near(m, d, b, a):
            return key
    if day.day in (15, 25) or near(day.month, 25, 2):
        return 'sale-luong-ve'
    return {2: 'xuan', 3: 'xuan', 4: 'xuan', 5: 'he', 6: 'he', 7: 'he', 8: 'thu', 9: 'thu', 10: 'thu'}.get(day.month, 'dong')


# ---------- Color, font, gradient & sticker helpers ----------
def shade(c: tuple[int, int, int], k: float) -> tuple[int, int, int]:
    return tuple(max(0, min(255, int(v * k))) for v in c)


def mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def _hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip('#')
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def _font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, size)


def _fit(text: str, maxw: int, start: int, low: int = 32) -> ImageFont.FreeTypeFont:
    size = start
    while size > low:
        f = _font(size)
        bb = f.getbbox(text)
        if (bb[2] - bb[0]) <= maxw:
            return f
        size -= 4
    return _font(low)


def _cover_fill(im: Image.Image, w: int, h: int, y_bias: float = 0.5) -> Image.Image:
    k = max(w / im.width, h / im.height)
    im = im.resize((math.ceil(im.width * k), math.ceil(im.height * k)), Image.LANCZOS)
    x = max(0, (im.width - w) // 2)
    y = max(0, min(im.height - h, round((im.height - h) * y_bias)))
    return im.crop((x, y, x + w, y + h))


def _trim(im: Image.Image) -> Image.Image:
    box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(box) if box else im


def _paste_c(base: Image.Image, im: Image.Image, cx: float, cy: float) -> None:
    base.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))


def _vgrad_rect(w: int, h: int, top_col: tuple[int, int, int], bot_col: tuple[int, int, int]) -> Image.Image:
    w, h = max(1, w), max(1, h)
    strip = Image.new('RGBA', (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        strip.putpixel((0, y), mix(top_col, bot_col, t) + (255,))
    return strip.resize((w, h), Image.BILINEAR)


def _vgrad(h: int, top_a: int, bottom_a: int, color=INK) -> Image.Image:
    g = Image.new('L', (1, max(1, h)))
    for y in range(h):
        t = y / max(1, h - 1)
        g.putpixel((0, y), int(top_a + (bottom_a - top_a) * (t * t * (3 - 2 * t))))
    layer = Image.new('RGBA', (W, h), color + (0,))
    layer.putalpha(g.resize((W, h)))
    return layer


def _paper_grain(w: int, h: int, strength: int = 8, seed: int = 7) -> Image.Image:
    tile = 192
    rng = random.Random(seed)
    g = Image.new('L', (tile, tile), 128)
    px = g.load()
    for y in range(tile):
        for x in range(tile):
            n = rng.randint(-strength, strength)
            if (x + y * 3) % 17 == 0:
                n += strength // 2
            px[x, y] = max(0, min(255, 128 + n))
    g = g.filter(ImageFilter.GaussianBlur(0.6))
    out = Image.new('L', (w, h), 128)
    for yy in range(0, h, tile):
        for xx in range(0, w, tile):
            out.paste(g, (xx, yy))
    rgba = Image.new('RGBA', (w, h), (255, 248, 232, 0))
    rgba.putalpha(out.point(lambda v: abs(v - 128) * 2))
    return rgba


def _sticker(img: Image.Image, height: int, angle: float, border: int = 14) -> Image.Image:
    img = _trim(img.convert('RGBA'))
    k = height / max(1, img.height)
    img = img.resize((max(1, round(img.width * k)), height), Image.LANCZOS)
    pad = border * 3 + 42
    can = Image.new('RGBA', (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    a = Image.new('L', can.size, 0)
    a.paste(img.getchannel('A'), (pad, pad))
    edge = a.filter(ImageFilter.MaxFilter(border * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    shadow = edge.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.56))
    white = Image.new('RGBA', can.size, WHITE + (0,))
    white.putalpha(edge)
    layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
    sh = Image.new('RGBA', can.size, (0, 0, 0, 0))
    sh.putalpha(ImageChops.offset(shadow, 12, 24))
    layer.alpha_composite(sh)
    layer.alpha_composite(white)
    layer.alpha_composite(img, (pad, pad))
    return layer.rotate(angle, resample=Image.BICUBIC, expand=True)


def _fit_sticker(img: Image.Image, max_w: int, max_h: int, angle: float, border: int = 14) -> Image.Image:
    img = _trim(img.convert('RGBA'))
    stk = _sticker(img, max(80, min(max_h - 80, round((max_w - 80) * img.height / max(1, img.width)))), angle, border=border)
    k = min(1.0, max_w / stk.width, max_h / stk.height)
    return stk.resize((round(stk.width * k), round(stk.height * k)), Image.LANCZOS) if k < 1 else stk


def _burst(size: int, color=YELLOW, rays: int = 20, inner: float = 0.54, alpha: float = 0.88) -> Image.Image:
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c, r = size / 2, size / 2
    for i in range(rays):
        a0 = 2 * math.pi * i / rays
        a1 = a0 + math.pi / rays * 0.92
        d.polygon(
            [(c, c), (c + r * math.cos(a0), c + r * math.sin(a0)), (c + r * math.cos(a1), c + r * math.sin(a1))],
            fill=color + (85,),
        )
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([c - r * inner, c - r * inner, c + r * inner, c + r * inner], fill=color + (215,))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.08))
    im.alpha_composite(glow)
    im = im.filter(ImageFilter.GaussianBlur(2))
    fade = Image.new('L', (size, size), 0)
    ImageDraw.Draw(fade).ellipse([size * 0.04, size * 0.04, size * 0.96, size * 0.96], fill=255)
    fade = fade.filter(ImageFilter.GaussianBlur(size * 0.14))
    im.putalpha(ImageChops.multiply(im.getchannel('A'), fade.point(lambda v: int(v * alpha))))
    return im


def _badge(
    text: str,
    d: int = 192,
    fill=RED,
    ink=WHITE,
    angle: float = 12,
    ring_col: tuple[int, int, int] | None = None,
) -> Image.Image:
    S = 2
    pad = 16
    sz = (d + pad * 2) * S
    im = Image.new('RGBA', (sz, sz), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    c, n = sz / 2, 22
    r_out, r_in = (d / 2) * S, (d / 2 - 14) * S
    pts = [
        (c + (r_out if i % 2 == 0 else r_in) * math.cos(math.pi * i / n), c + (r_out if i % 2 == 0 else r_in) * math.sin(math.pi * i / n))
        for i in range(2 * n)
    ]
    sh = Image.new('L', (sz, sz), 0)
    ImageDraw.Draw(sh).polygon([(x + 5 * S, y + 8 * S) for x, y in pts], fill=150)
    im.paste((12, 8, 12), (0, 0), sh.filter(ImageFilter.GaussianBlur(6 * S)))

    dr.polygon(pts, fill=fill, outline=WHITE, width=4 * S)
    ring = (ring_col or WHITE) + (235,)
    dr.ellipse([c - (d / 2 - 24) * S, c - (d / 2 - 24) * S, c + (d / 2 - 24) * S, c + (d / 2 - 24) * S], outline=ring, width=4 * S)
    lines = [ln.strip() for ln in text.upper().split('\n') if ln.strip()][:2] or ['XEM NGAY']
    f = _fit(max(lines, key=len), int(d * 0.60), int(d * 0.28), 24)
    f2 = _font(f.size * S)
    lh = f2.size * 0.96
    y0 = c - lh * (len(lines) - 1) / 2
    for i, ln in enumerate(lines):
        dr.text((c, y0 + i * lh), ln, font=f2, fill=ink, anchor='mm')
    out = im.resize((d + pad * 2, d + pad * 2), Image.LANCZOS)
    return out.rotate(angle, resample=Image.BICUBIC, expand=True)


def _swoop_arrow(
    start: tuple[float, float],
    end: tuple[float, float],
    bend: float = 0.28,
    top_col=(255, 248, 190),
    bot_col=YELLOW,
    outline_col=INK,
) -> Image.Image:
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
    mask = Image.new('L', (lw * S, lh * S), 0)
    ImageDraw.Draw(mask).polygon(spoly, fill=255)
    dilated = mask.filter(ImageFilter.MaxFilter(8 * S * 2 + 1))

    canvas = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    sh_alpha = dilated.filter(ImageFilter.GaussianBlur(7 * S)).point(lambda a: int(a * 0.52))
    sh_img = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    sh_img.putalpha(ImageChops.offset(sh_alpha, 5 * S, 9 * S))
    canvas.alpha_composite(sh_img)

    out_img = Image.new('RGBA', canvas.size, outline_col + (0,))
    out_img.putalpha(dilated)
    canvas.alpha_composite(out_img)

    grad = _vgrad_rect(lw * S, lh * S, top_col, bot_col)
    grad.putalpha(mask)
    canvas.alpha_composite(grad)

    if len(hi_pts) >= 3:
        hi_layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
        ImageDraw.Draw(hi_layer).line(
            [((x - bx0) * S, (y - by0) * S) for x, y in hi_pts],
            fill=(255, 255, 255, 195),
            width=int(3.6 * S),
            joint='curve',
        )
        hi_layer = hi_layer.filter(ImageFilter.GaussianBlur(0.8 * S))
        hi_layer.putalpha(ImageChops.multiply(hi_layer.getchannel('A'), mask))
        canvas.alpha_composite(hi_layer)

    full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    full.alpha_composite(canvas.resize((lw, lh), Image.LANCZOS), (bx0, by0))
    return full


# ---------- Typography & banners ----------
def _gradient_text_layer(text: str, font, top_col, bot_col, stroke: int = 10, stroke_fill=INK, glow=None) -> Image.Image:
    bb = font.getbbox(text, stroke_width=stroke)
    pad = 72
    tw, th = bb[2] - bb[0] + pad * 2, bb[3] - bb[1] + pad * 2
    org = (pad - bb[0], pad - bb[1])
    im = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    if glow:
        g = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
        ImageDraw.Draw(g).text(org, text, font=font, fill=glow, stroke_width=stroke + 14, stroke_fill=glow)
        im.alpha_composite(g.filter(ImageFilter.GaussianBlur(22)))
    sh = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    for dy in range(2, 13, 2):
        sd.text((org[0] + dy // 2, org[1] + dy), text, font=font, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(2.5)))
    st = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(st).text(org, text, font=font, fill=stroke_fill, stroke_width=stroke, stroke_fill=stroke_fill)
    im.alpha_composite(st)
    mask = Image.new('L', (tw, th), 0)
    ImageDraw.Draw(mask).text(org, text, font=font, fill=255)
    gbox = mask.getbbox()
    if gbox:
        gy0, gy1 = gbox[1], gbox[3]
        grad = Image.new('RGBA', (tw, th), top_col + (255,))
        grad.paste(_vgrad_rect(tw, max(1, gy1 - gy0), top_col, bot_col), (0, gy0))
    else:
        grad = _vgrad_rect(tw, th, top_col, bot_col)
    grad.putalpha(mask)
    im.alpha_composite(grad)
    return im


def _draw_two_line_hook(base, lines, theme, top_y, max_width):
    lead, punchline = lines
    lead_font = _fit(lead, min(max_width, 620), 60, 32)
    punchline_font = _fit(punchline, max_width, 120, 44)
    lines_to_draw = (
        (lead, lead_font, (255, 253, 231), (255, 223, 182), 6, None, 24),
        (punchline, punchline_font, theme['l1_top'], theme['l1_bot'], 10, theme.get('l1_glow'), 10),
    )
    for text, font, top, bottom, stroke, glow, gap_after in lines_to_draw:
        _, y0, _, y1 = font.getbbox(text, stroke_width=stroke)
        height = y1 - y0
        layer = _gradient_text_layer(text, font, top, bottom, stroke=stroke,
                                     stroke_fill=theme['l1_stroke'], glow=glow)
        _paste_c(base, layer, W / 2, top_y + height / 2)
        top_y += height + gap_after
    return top_y


def _make_slab(text: str, font, text_fill, top_col, bot_col, border_col=None, decor: str = 'none') -> Image.Image:
    raw = Image.new('RGBA', (1400, 300), (0, 0, 0, 0))
    ImageDraw.Draw(raw).text((70, 70), text, font=font, fill=text_fill)
    glyph = _trim(raw)
    sh_glyph = Image.new('RGBA', (glyph.width + 12, glyph.height + 12), (0, 0, 0, 0))
    sh_alpha = glyph.getchannel('A').point(lambda a: int(a * 0.42)).filter(ImageFilter.GaussianBlur(2.5))
    sh_dark = Image.new('RGBA', glyph.size, (0, 0, 0, 0))
    sh_dark.putalpha(sh_alpha)
    sh_glyph.alpha_composite(sh_dark, (6, 7))
    sh_glyph.alpha_composite(glyph, (4, 3))

    inset = 10 if decor == 'double_gold' else (5 if border_col else 0)
    pad_in_x, pad_in_top, pad_in_bot = 34, 18, 22
    sw = max(300, glyph.width + (inset + pad_in_x) * 2)
    sh = glyph.height + inset * 2 + pad_in_top + pad_in_bot

    pad_t = 34 if decor == 'snowcap' else 16
    pad_b, pad_x = 28, 22
    can = Image.new('RGBA', (sw + pad_x * 2, sh + pad_t + pad_b), (0, 0, 0, 0))

    sh_layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh_layer).rounded_rectangle([pad_x + 6, pad_t + 10, pad_x + sw + 6, pad_t + sh + 10], radius=22, fill=(0, 0, 0, 175))
    can.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(5)))

    grad = _vgrad_rect(sw, sh, top_col, bot_col)
    rmask = Image.new('L', (sw, sh), 0)
    ImageDraw.Draw(rmask).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=22, fill=255)
    grad.putalpha(rmask)
    can.alpha_composite(grad, (pad_x, pad_t))

    if border_col:
        d = ImageDraw.Draw(can)
        d.rounded_rectangle([pad_x, pad_t, pad_x + sw - 1, pad_t + sh - 1], radius=22, outline=border_col, width=5)
        if decor == 'double_gold':
            d.rounded_rectangle([pad_x + 9, pad_t + 9, pad_x + sw - 10, pad_t + sh - 10], radius=15, outline=border_col + (195,), width=2)

    can.alpha_composite(sh_glyph, (pad_x + (sw - glyph.width) // 2 - 4, pad_t + inset + pad_in_top - 3))

    if decor == 'snowcap':
        snow = Image.new('RGBA', can.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(snow)
        bumps = 9
        step = (sw - 40) / bumps
        for i in range(bumps + 1):
            bx = pad_x + 20 + i * step
            rx = step * 0.72
            ry = 16 + (i % 3) * 5
            sd.ellipse([bx - rx, pad_t - ry + 6, bx + rx, pad_t + ry], fill=(255, 255, 255, 248))
        for frac, drop in ((0.16, 18), (0.34, 12), (0.72, 20), (0.86, 14)):
            ix = pad_x + int(sw * frac)
            iy = pad_t + sh - 2
            sd.polygon([(ix - 6, iy), (ix + 6, iy), (ix, iy + drop)], fill=(224, 242, 254, 230))
        can.alpha_composite(snow)

    return can.rotate(-2.4, resample=Image.BICUBIC, expand=True)


def _make_ribbon(text: str, fill, fg, border_col, theme_bg) -> Image.Image:
    S = 2
    fr = _fit(text, 500, 34, 22)
    bb = fr.getbbox(text)
    tw = bb[2] - bb[0]
    rw = max(220, tw + 72)
    rh = 46
    tail_w = 38
    pad = 20
    cw, ch = rw + tail_w * 2 + pad * 2, rh + 32
    can = Image.new('RGBA', (cw * S, ch * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(can)

    rx0, ry0 = (tail_w + pad) * S, 10 * S
    rx1, ry1 = rx0 + rw * S, ry0 + rh * S
    cy_mid = (ry0 + ry1) // 2
    tail_col = mix(fill, theme_bg, 0.34)
    fold_col = mix(fill, theme_bg, 0.62)
    drop_y = 8 * S
    t_left = [(rx0 - tail_w * S, ry0 + drop_y), (rx0 + 16 * S, ry0 + drop_y), (rx0 + 16 * S, ry1 + drop_y), (rx0 - tail_w * S, ry1 + drop_y), (rx0 - (tail_w - 18) * S, cy_mid + drop_y)]
    t_right = [(cw * S - x, y) for x, y in t_left]
    for tp in (t_left, t_right):
        d.polygon(tp, fill=tail_col + (255,), outline=fold_col + (255,), width=3 * S)

    sh = Image.new('L', can.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([rx0 + 4 * S, ry0 + 6 * S, rx1 + 4 * S, ry1 + 6 * S], 12 * S, fill=140)
    can.paste((15, 8, 8), (0, 0), sh.filter(ImageFilter.GaussianBlur(5 * S)))

    bar = _vgrad_rect(rw * S, rh * S, mix(fill, WHITE, 0.14), mix(fill, theme_bg, 0.14))
    bmask = Image.new('L', (rw * S, rh * S), 0)
    ImageDraw.Draw(bmask).rounded_rectangle([0, 0, rw * S - 1, rh * S - 1], 12 * S, fill=255)
    bar.putalpha(bmask)
    can.alpha_composite(bar, (rx0, ry0))

    d = ImageDraw.Draw(can)
    rim = border_col if sum(fill) < 580 else mix(fill, theme_bg, 0.45)
    d.rounded_rectangle([rx0, ry0, rx1, ry1], 12 * S, outline=rim + (235,), width=3 * S)
    f2 = _font(fr.size * S)
    d.text((cw * S // 2, cy_mid - 1 * S), text, font=f2, fill=fg, anchor='mm')
    return can.resize((cw, ch), Image.LANCZOS)


# ---------- Studio Chibi Pack Character Assembler (from public/packs/chibi-*) ----------
def _rotate_around_pivot(im: Image.Image, pivot: tuple[float, float], deg: float, dst_canvas: Image.Image, dst_pos: tuple[float, float]) -> None:
    """Paste `im` onto `dst_canvas` rotated around `pivot` (in `im` coords) placed at `dst_pos`."""
    pad = max(im.width, im.height)
    tmp = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    tmp.alpha_composite(im, (pad, pad))
    pcx, pcy = pad + pivot[0], pad + pivot[1]
    rot = tmp.rotate(-deg, resample=Image.BICUBIC, center=(pcx, pcy))
    dst_canvas.alpha_composite(rot, (round(dst_pos[0] - pcx), round(dst_pos[1] - pcy)))


def _load_studio_char(pack_id: str) -> Image.Image | None:
    """Load pre-baked seamless one-piece Chibi presenter sprite from papercraft/kit/chars/."""
    p = os.path.join(CHARS_DIR, f'{pack_id}.png')
    if not os.path.isfile(p):
        return None
    with Image.open(p) as im:
        return _trim(im.convert('RGBA'))


def _assemble_chibi_pack(pack_id: str) -> Image.Image | None:
    """Assemble fallback Chibi pack with petite sleeves, bent elbow, forearm, and cute chibi mitten hand."""
    if not os.path.isfile(PACKS_JSON):
        return None
    packs = json.loads(open(PACKS_JSON, encoding='utf-8').read())
    pack = packs.get(pack_id)
    if not pack:
        return None
    faces = pack['head']['faces']
    head_rel = faces.get('talk') or faces.get('happy')
    if not os.path.isfile(os.path.join(PACKS_DIR, head_rel)):
        return None

    def load(rel):
        return Image.open(os.path.join(PACKS_DIR, rel)).convert('RGBA')

    S = 2  # build on 2x supersampled canvas (1120x1840)
    can = Image.new('RGBA', (560 * S, 920 * S), (0, 0, 0, 0))
    ox = 80 * S
    cx = 200 * S + ox

    skin = _hex_rgb(pack['skinColor'])
    ink = _hex_rgb(pack['inkColor'])

    head_im = load(head_rel)
    torso_im = load(pack['torso']['src'])
    ua_im = load(pack['ua']['src'])
    fa_im = load(pack['fa']['src'])
    leg_im = load(pack['leg']['src'])

    neck_base_y = 358 * S
    pelvis_y = 528 * S
    feet_y = 800 * S
    torso_top_y = neck_base_y - 4 * S
    torso_bot_y = pelvis_y + 48 * S
    torso_h = torso_bot_y - torso_top_y
    torso_w = round(torso_h * (pack['torso']['w'] / pack['torso']['h']) * 1.06)

    # 1. Two legs continuing smoothly past waist/skirt
    leg_span = feet_y - (pelvis_y - 14 * S)
    leg_w = round(leg_span * (pack['leg']['w'] / pack['leg']['h']) * 1.02)
    leg_rs = leg_im.resize((leg_w, round(leg_span + 8 * S)), Image.LANCZOS)
    for side, ang in ((-1, -2.5), (1, 2.5)):
        hx = cx + side * 33 * S
        hy = pelvis_y - 12 * S
        lim = leg_rs.transpose(Image.FLIP_LEFT_RIGHT) if side > 0 else leg_rs
        _rotate_around_pivot(lim, (leg_w * 0.5, 6 * S), ang, can, (hx, hy))

    # 2. Petite Chibi short sleeve + articulated upper arm + forearm + cute mitten hand
    ua_aspect = pack['ua']['w'] / max(1, pack['ua']['h'])
    sl_h = round(52 * S)
    sl_w = round(min(42 * S, sl_h * ua_aspect * 1.02))
    sl_base = ua_im.resize((sl_w, sl_h), Image.LANCZOS)

    fa_len = 62 * S
    fa_h = round(fa_len + 12 * S)
    fa_w = max(22 * S, round(min(30 * S, fa_h * (pack['fa']['w'] / max(1, pack['fa']['h'])) * 1.02)))
    fa_rs_raw = fa_im.resize((fa_w, fa_h), Image.LANCZOS)
    fa_crop_y = round(fa_h * 0.14)
    fa_cut_base = fa_rs_raw.crop((0, fa_crop_y, fa_w, fa_h))

    def draw_mitten_hand(wx: float, wy: float, deg: float, thumb_side: int):
        hc = Image.new('RGBA', (56 * S, 56 * S), (0, 0, 0, 0))
        hd = ImageDraw.Draw(hc)
        pc = 28 * S
        # Cute thumb angled outward + rounded palm mitten
        tx = pc + thumb_side * 10 * S
        ty = pc - 4 * S
        hd.ellipse([tx - 6 * S, ty - 8 * S, tx + 6 * S, ty + 8 * S], fill=skin + (255,), outline=ink + (255,), width=round(2.8 * S))
        hd.ellipse([pc - 11 * S, pc - 11 * S, pc + 11 * S, pc + 14 * S], fill=skin + (255,), outline=ink + (255,), width=round(2.8 * S))
        hd.ellipse([tx - 4.5 * S, ty - 5 * S, tx + 4.5 * S, ty + 6 * S], fill=skin + (255,))
        hd.ellipse([pc - 8 * S, pc - 10 * S, pc + 8 * S, pc - 2 * S], fill=skin + (255,))
        _rotate_around_pivot(hc, (pc, pc - 6 * S), deg, can, (wx, wy))

    def draw_arm(side: int, s_deg: float, f_deg: float):
        sx = cx + side * (torso_w * 0.395)
        sy = torso_top_y + 24 * S
        ua_len = 64 * S
        rad_s = math.radians(s_deg)
        rad_f = math.radians(f_deg)
        ex = sx - math.sin(rad_s) * ua_len
        ey = sy + math.cos(rad_s) * ua_len
        wx = ex - math.sin(rad_f) * (fa_len * 0.88)
        wy = ey + math.cos(rad_f) * (fa_len * 0.88)

        # Tapered upper arm skin polygon + elbow blend
        nx, ny = math.cos(rad_s), math.sin(rad_s)
        rw0, rw1 = 10.5 * S, 9.5 * S
        ua_poly = [
            (sx - nx * rw0, sy - ny * rw0),
            (sx + nx * rw0, sy + ny * rw0),
            (ex + nx * rw1, ey + ny * rw1),
            (ex - nx * rw1, ey - ny * rw1),
        ]
        d = ImageDraw.Draw(can)
        d.polygon(ua_poly, fill=skin + (255,), outline=ink + (255,), width=round(2.8 * S))

        fa_rs = fa_cut_base.transpose(Image.FLIP_LEFT_RIGHT) if side > 0 else fa_cut_base
        _rotate_around_pivot(fa_rs, (fa_w * 0.5, 8 * S - fa_crop_y), f_deg, can, (ex, ey))

        d = ImageDraw.Draw(can)
        d.ellipse([ex - 9.5 * S, ey - 9.5 * S, ex + 9.5 * S, ey + 9.5 * S], fill=skin + (255,))

        draw_mitten_hand(wx, wy, f_deg, thumb_side=-side)

        sl_rs = sl_base.transpose(Image.FLIP_LEFT_RIGHT) if side > 0 else sl_base
        _rotate_around_pivot(sl_rs, (sl_w * 0.5, 9 * S), s_deg, can, (sx, sy))

    # 3. Torso
    torso_rs = torso_im.resize((torso_w, round(torso_h)), Image.LANCZOS)
    can.alpha_composite(torso_rs, (round(cx - torso_w * 0.5), round(torso_top_y)))

    # 4. Left arm akimbo on hip, right arm bent welcoming toward product
    draw_arm(-1, s_deg=34.0, f_deg=-34.0)
    draw_arm(1, s_deg=-26.0, f_deg=-68.0)

    # 5. Chibi neck + chin shadow
    nd = ImageDraw.Draw(can)
    nw, nh = 26 * S, 40 * S
    nx0 = cx - nw / 2
    ny0 = neck_base_y - 32 * S
    nd.rounded_rectangle([nx0, ny0, nx0 + nw, ny0 + nh], radius=9 * S, fill=skin + (255,), outline=ink + (255,), width=round(3.2 * S))
    sh_col = shade(skin, 0.78) + (115,)
    nd.ellipse([cx - 11 * S, neck_base_y - 14 * S, cx + 11 * S, neck_base_y - 2 * S], fill=sh_col)

    # 6. Head (joyful open smile, subtle warm tilt toward product)
    head_scale = (276 * S) / max(180, pack['head']['chinY'])
    hw = round(pack['head']['w'] * head_scale)
    hh = round(pack['head']['h'] * head_scale)
    head_rs = head_im.resize((hw, hh), Image.LANCZOS)
    chin_px = pack['head']['chinX'] * head_scale
    chin_py = pack['head']['chinY'] * head_scale
    _rotate_around_pivot(head_rs, (chin_px, chin_py), 1.8, can, (cx, neck_base_y + 8 * S))

    return _trim(can)


def _draw_papercraft_puppet(
    kind: str = 'girl',
    shirt_col=(224, 82, 99),
    band_col=(223, 75, 63),
    gloves: bool = False,
    sporty: bool = True,
) -> Image.Image:
    """Waist-up articulated 3D-style cut-paper puppet portrait matching papercraft/kit/puppet.js."""
    S = 2
    cw, ch = 560, 740
    can = Image.new('RGBA', (cw * S, ch * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(can)
    cx = cw * S * 0.44
    ink = (46, 30, 24, 255)
    ink_soft = (72, 46, 36, 255)
    cream = (250, 241, 224, 255)
    brass = (236, 190, 92, 255)
    skin = (246, 207, 176, 255)
    skin_hi = (253, 224, 198, 255)
    skin_sh = (218, 168, 134, 255)
    boy = (kind == 'boy')
    hair_col = (44, 32, 29, 255) if boy else (74, 44, 36, 255)
    pants_col = (32, 36, 48, 255)
    lw = 5 * S

    # Back hair card for girl
    if not boy:
        d.rounded_rectangle(
            [cx - 142 * S, 108 * S, cx + 142 * S, 415 * S],
            radius=68 * S, fill=hair_col, outline=ink, width=lw,
        )

    # Waist-up torso & athletic pants extending cleanly down to y=ch*S so bottom band masks the waist seam
    torso_top = 382 * S
    waist_y = 635 * S
    d.polygon(
        [(cx - 108 * S, waist_y - 10 * S), (cx + 108 * S, waist_y - 10 * S), (cx + 114 * S, ch * S), (cx - 114 * S, ch * S)],
        fill=pants_col, outline=ink, width=lw,
    )
    if boy:
        d.polygon(
            [(cx - 122 * S, torso_top), (cx + 122 * S, torso_top), (cx + 112 * S, waist_y), (cx - 112 * S, waist_y)],
            fill=shirt_col + (255,), outline=ink, width=lw,
        )
    else:
        d.polygon(
            [(cx - 104 * S, torso_top), (cx + 104 * S, torso_top), (cx + 128 * S, waist_y), (cx - 128 * S, waist_y)],
            fill=shirt_col + (255,), outline=ink, width=lw,
        )

    if sporty:
        d.rectangle([cx - 110 * S, torso_top + 96 * S, cx + 110 * S, torso_top + 132 * S], fill=band_col + (255,), outline=ink, width=3 * S)
    else:
        d.polygon([(cx - 48 * S, torso_top), (cx - 6 * S, torso_top + 54 * S), (cx - 6 * S, torso_top)], fill=cream, outline=ink, width=3 * S)
        d.polygon([(cx + 48 * S, torso_top), (cx + 6 * S, torso_top + 54 * S), (cx + 6 * S, torso_top)], fill=cream, outline=ink, width=3 * S)

    # Articulated paper arms with shoulder sleeves, brass paper rivets & crisp fingerless gloves
    def draw_hand(hx: float, hy: float, side: int = 1):
        if gloves:
            # Stepped natural 4-finger silhouette + angled thumb poking out of a dark X-Sport fingerless gym glove
            finger_spec = [(-17, 29, 9), (-6, 35, 9), (6, 33, 9), (17, 26, 8)] if side > 0 else [(-17, 26, 8), (-6, 33, 9), (6, 35, 9), (17, 29, 9)]
            for fx, fh, fw in finger_spec:
                r = fw * 0.5
                d.rounded_rectangle([hx + (fx - r) * S, hy - fh * S, hx + (fx + r) * S, hy - 6 * S], radius=int(r * S), fill=skin, outline=ink, width=3 * S)
            # Thumb tilted inward/upward
            tx, ty = hx - side * 26 * S, hy - 14 * S
            d.ellipse([tx - 10 * S, ty - 14 * S, tx + 10 * S, ty + 10 * S], fill=skin, outline=ink, width=3 * S)
            # Glove palm body
            d.rounded_rectangle([hx - 28 * S, hy - 22 * S, hx + 28 * S, hy + 18 * S], radius=12 * S, fill=(28, 31, 40, 255), outline=ink, width=4 * S)
            # Crimson stitch line & cream X-Sport wrist wrap
            d.rectangle([hx - 24 * S, hy - 2 * S, hx + 24 * S, hy + 4 * S], fill=band_col + (255,))
            d.rounded_rectangle([hx - 26 * S, hy + 4 * S, hx + 26 * S, hy + 20 * S], radius=5 * S, fill=cream, outline=ink, width=3 * S)
            for dx in (-11, 0, 11):
                d.ellipse([hx + dx * S - 3 * S, hy - 13 * S, hx + dx * S + 3 * S, hy - 7 * S], fill=(216, 162, 103, 230))
        else:
            d.ellipse([hx - 26 * S, hy - 26 * S, hx + 26 * S, hy + 26 * S], fill=skin, outline=ink, width=4 * S)

    # Left arm akimbo / resting on hip
    shL = (cx - 106 * S, torso_top + 32 * S)
    elL = (cx - 170 * S, torso_top + 126 * S)
    haL = (cx - 118 * S, torso_top + 196 * S)
    d.line([shL, elL, haL], fill=ink, width=52 * S, joint='curve')
    d.line([shL, elL, haL], fill=skin, width=42 * S, joint='curve')
    d.line([shL, elL], fill=shirt_col + (255,), width=48 * S, joint='curve')
    d.ellipse([shL[0] - 15 * S, shL[1] - 15 * S, shL[0] + 15 * S, shL[1] + 15 * S], fill=brass, outline=ink, width=3 * S)
    draw_hand(haL[0], haL[1], side=-1)

    # Right arm welcoming toward product
    shR = (cx + 106 * S, torso_top + 34 * S)
    elR = (cx + 186 * S, torso_top + 88 * S)
    haR = (cx + 258 * S, torso_top + 12 * S)
    d.line([shR, elR, haR], fill=ink, width=52 * S, joint='curve')
    d.line([shR, elR, haR], fill=skin, width=42 * S, joint='curve')
    d.line([shR, (shR[0] + 44 * S, shR[1] + 30 * S)], fill=shirt_col + (255,), width=48 * S, joint='curve')
    d.ellipse([shR[0] - 15 * S, shR[1] - 15 * S, shR[0] + 15 * S, shR[1] + 15 * S], fill=brass, outline=ink, width=3 * S)
    draw_hand(haR[0], haR[1], side=1)

    # Neck card + chin shadow
    d.rounded_rectangle([cx - 32 * S, 330 * S, cx + 32 * S, 405 * S], radius=12 * S, fill=skin, outline=ink, width=lw)
    d.ellipse([cx - 26 * S, 344 * S, cx + 26 * S, 372 * S], fill=skin_sh)

    # Oversized iconic cut-paper head card
    hy = 224 * S
    rx, ry = 136 * S, 128 * S
    d.ellipse([cx - rx, hy - ry, cx + rx, hy + ry], fill=skin, outline=ink, width=lw)
    d.ellipse([cx - rx + 14 * S, hy - ry + 12 * S, cx + rx - 14 * S, hy + ry - 18 * S], fill=skin_hi)
    # Hair & sporty headband
    d.chord([cx - rx - 6 * S, hy - ry - 16 * S, cx + rx + 6 * S, hy + 46 * S], 184, 356, fill=hair_col, outline=ink, width=lw)
    if boy:
        d.rectangle([cx - rx, hy - 54 * S, cx - rx + 32 * S, hy + 16 * S], fill=hair_col)
        d.rectangle([cx + rx - 32 * S, hy - 54 * S, cx + rx, hy + 16 * S], fill=hair_col)
        if sporty:
            d.polygon(
                [(cx - 82 * S, hy - 118 * S), (cx - 28 * S, hy - 174 * S), (cx + 12 * S, hy - 122 * S), (cx + 56 * S, hy - 168 * S), (cx + 90 * S, hy - 110 * S)],
                fill=hair_col, outline=ink, width=4 * S,
            )
    if sporty:
        d.rounded_rectangle([cx - rx, hy - 84 * S, cx + rx, hy - 50 * S], radius=10 * S, fill=band_col + (255,), outline=ink, width=3 * S)

    # Expressive eyes, rosy cheeks & joyful smile
    for ex in (cx - 48 * S, cx + 48 * S):
        ey = hy + 6 * S
        d.ellipse([ex - 15 * S, ey - 20 * S, ex + 15 * S, ey + 20 * S], fill=ink)
        d.ellipse([ex - 5 * S, ey - 13 * S, ex + 8 * S, ey + 0 * S], fill=(255, 249, 238, 255))
        d.arc([ex - 20 * S, ey - 48 * S, ex + 20 * S, ey - 20 * S], 200, 340, fill=ink_soft, width=5 * S)
        cx_c = ex + (-26 * S if ex < cx else 26 * S)
        d.ellipse([cx_c - 22 * S, hy + 28 * S, cx_c + 22 * S, hy + 52 * S], fill=(234, 125, 125, 150))

    d.chord([cx - 32 * S, hy + 38 * S, cx + 32 * S, hy + 82 * S], 0, 180, fill=(143, 53, 53, 255), outline=ink, width=4 * S)

    # Kraft fiber overlay clipped strictly inside character
    grain = _paper_grain(can.width, can.height, strength=11, seed=31)
    a_mask = can.getchannel('A')
    grain.putalpha(ImageChops.multiply(grain.getchannel('A'), a_mask.point(lambda v: int(v * 0.45))))
    can.alpha_composite(grain)

    scaled = can.resize((cw, ch), Image.LANCZOS)
    # Trim top/sides while keeping the waist bottom edge flush, then add a light paper die-cut bevel on sides/top only
    im_t = _trim(scaled)
    k = 720 / max(1, im_t.height)
    im_rs = im_t.resize((max(1, round(im_t.width * k)), 720), Image.LANCZOS)
    pad = 18
    out_can = Image.new('RGBA', (im_rs.width + pad * 2, im_rs.height + pad), (0, 0, 0, 0))
    a = Image.new('L', out_can.size, 0)
    a.paste(im_rs.getchannel('A'), (pad, pad))
    edge = a.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(0.8))
    # Crop bottom edge flat so waist meets frame rim cleanly without a white bottom bar
    ImageDraw.Draw(edge).rectangle([0, im_rs.height + pad - 1, out_can.width, out_can.height], fill=0)
    rim = Image.new('RGBA', out_can.size, (251, 243, 226, 0))
    rim.putalpha(edge)
    out_can.alpha_composite(rim)
    out_can.alpha_composite(im_rs, (pad, pad))
    return out_can


def _make_craft_slab(text: str, font, ink_col, rim_col, accent_col, fill_col=(251, 241, 220)) -> Image.Image:
    """Textured cream cardstock plaque with 4 brass corner rivets matching mechanisms.js buildBanner()."""
    raw = Image.new('RGBA', (1400, 300), (0, 0, 0, 0))
    ImageDraw.Draw(raw).text((70, 70), text, font=font, fill=ink_col)
    glyph = _trim(raw)
    sw = max(340, glyph.width + 92)
    sh = glyph.height + 54
    pad = 28
    can = Image.new('RGBA', (sw + pad * 2, sh + pad * 2), (0, 0, 0, 0))

    sh_layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh_layer).rounded_rectangle([pad + 8, pad + 12, pad + sw + 8, pad + sh + 12], radius=24, fill=(0, 0, 0, 175))
    can.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(6)))

    d = ImageDraw.Draw(can)
    d.rounded_rectangle([pad, pad, pad + sw, pad + sh], radius=24, fill=rim_col + (255,))
    d.rounded_rectangle([pad + 8, pad + 8, pad + sw - 8, pad + sh - 8], radius=18, fill=accent_col + (255,))
    d.rounded_rectangle([pad + 14, pad + 14, pad + sw - 14, pad + sh - 14], radius=14, fill=fill_col + (255,))
    # 4 brass corner rivets
    for rx in (pad + 26, pad + sw - 26):
        for ry in (pad + 26, pad + sh - 26):
            d.ellipse([rx - 6, ry - 6, rx + 6, ry + 6], fill=accent_col + (255,), outline=rim_col + (255,), width=2)

    can.alpha_composite(glyph, (pad + (sw - glyph.width) // 2, pad + (sh - glyph.height) // 2))
    return can.rotate(-1.8, resample=Image.BICUBIC, expand=True)


def _pick_chibi_pack(char_kind: str, seed: int) -> str:
    if char_kind == 'boy':
        boys = ['chibi-crush', 'chibi-ban-nam', 'chibi-nam-gym']
        return boys[seed % len(boys)]
    return 'chibi-me'


def _draw_fallback_character(kind: str = 'girl', shirt_col=(245, 158, 38), skin_col=(248, 212, 184)) -> Image.Image:
    """Procedural fallback character if public/packs/ is unavailable (clean cutout, no white sticker border)."""
    S = 2
    cw, ch = 560, 760
    can = Image.new('RGBA', (cw * S, ch * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(can)
    cx = cw * S * 0.45
    hy = 235 * S
    ink = KRAFT_INK + (255,)
    lw = 6 * S
    boy = (kind == 'boy')
    hair_col = (44, 34, 38) if boy else (68, 42, 34)
    pants_col = (38, 54, 88)

    if not boy:
        d.rounded_rectangle([cx - 134 * S, hy - 10 * S, cx + 134 * S, hy + 215 * S], 66 * S, fill=hair_col + (255,), outline=ink, width=lw)

    if boy:
        d.polygon([(cx - 88 * S, 515 * S), (cx - 10 * S, 515 * S), (cx - 14 * S, 685 * S), (cx - 82 * S, 685 * S)], fill=pants_col + (255,), outline=ink, width=lw)
        d.polygon([(cx + 10 * S, 515 * S), (cx + 88 * S, 515 * S), (cx + 82 * S, 685 * S), (cx + 14 * S, 685 * S)], fill=pants_col + (255,), outline=ink, width=lw)
        d.rectangle([cx - 88 * S, 508 * S, cx + 88 * S, 545 * S], fill=pants_col + (255,), outline=ink, width=lw)
    else:
        d.polygon([(cx - 95 * S, 510 * S), (cx + 95 * S, 510 * S), (cx + 124 * S, 685 * S), (cx - 124 * S, 685 * S)], fill=pants_col + (255,), outline=ink, width=lw)

    d.polygon([(cx - 76 * S, 355 * S), (cx + 76 * S, 355 * S), (cx + 96 * S, 536 * S), (cx - 96 * S, 536 * S)], fill=shirt_col + (255,), outline=ink, width=lw)
    d.polygon([(cx - 30 * S, 356 * S), (cx + 30 * S, 356 * S), (cx + 34 * S, 536 * S), (cx - 34 * S, 536 * S)], fill=(255, 246, 212, 255), outline=ink, width=4 * S)

    # Arms
    d.line([(cx - 72 * S, 382 * S), (cx - 128 * S, 466 * S), (cx - 86 * S, 536 * S)], fill=shirt_col + (255,), width=34 * S, joint='curve')
    d.ellipse([cx - 108 * S, 518 * S, cx - 64 * S, 558 * S], fill=skin_col + (255,), outline=ink, width=4 * S)
    d.line([(cx + 74 * S, 388 * S), (cx + 158 * S, 396 * S), (cx + 225 * S, 354 * S)], fill=mix(shirt_col, WHITE, 0.2) + (255,), width=34 * S, joint='curve')
    d.ellipse([cx + 210 * S, 322 * S, cx + 258 * S, 366 * S], fill=skin_col + (255,), outline=ink, width=4 * S)

    d.ellipse([cx - 126 * S, hy - 118 * S, cx + 126 * S, hy + 118 * S], fill=skin_col + (255,), outline=ink, width=lw)
    for ex in (cx - 50 * S, cx + 50 * S):
        ey = hy + 6 * S
        d.ellipse([ex - 26 * S, ey - 30 * S, ex + 26 * S, ey + 28 * S], fill=WHITE + (255,), outline=ink, width=4 * S)
        d.ellipse([ex - 18 * S, ey - 20 * S, ex + 18 * S, ey + 22 * S], fill=(64, 38, 28, 255))
        d.ellipse([ex - 12 * S, ey - 16 * S, ex + 2 * S, ey - 2 * S], fill=WHITE + (255,))
    d.chord([cx - 32 * S, hy + 42 * S, cx + 32 * S, hy + 88 * S], 0, 180, fill=(176, 52, 68, 255), outline=ink, width=4 * S)
    d.chord([cx - 134 * S, hy - 136 * S, cx + 134 * S, hy + 64 * S], 175, 365, fill=hair_col + (255,), outline=ink, width=lw)
    return _trim(can.resize((cw, ch), Image.LANCZOS))


# ---------- Rich theme visual effects (bia-mua overlays + procedural particles & sparkles) ----------
def _load_bia_mua(key: str | None, layer: str) -> Image.Image | None:
    if not key:
        return None
    p = os.path.join(BIA_MUA_DIR, key, f'{layer}.png')
    if not os.path.isfile(p):
        return None
    with Image.open(p) as im:
        im = im.convert('RGBA')
        return im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im


def _draw_sparkle_4pt(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, col=(255, 252, 220), alpha: int = 230) -> None:
    r_in = r * 0.24
    pts = [
        (cx, cy - r), (cx + r_in, cy - r_in), (cx + r, cy), (cx + r_in, cy + r_in),
        (cx, cy + r), (cx - r_in, cy + r_in), (cx - r, cy), (cx - r_in, cy - r_in),
    ]
    d.polygon(pts, fill=col + (alpha,))


def _draw_back_fx(base: Image.Image, T: dict, seed: int) -> None:
    bia_key = T.get('bia_mua')
    ov = _load_bia_mua(bia_key, 'back')
    if ov is not None:
        base.alpha_composite(ov)
        return

    eff = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(eff)
    fc = T['frame_col']
    mode = T.get('fx_mode', 'studio_spotlight')

    # Dramatic radial sunburst / spotlight rays behind header
    cx, cy = W // 2, 395
    ray_alpha = 42 if mode in ('black_friday', 'stars_rays', 'sale_burst') else 24
    for i in range(24):
        a0 = 2 * math.pi * i / 24
        a1 = a0 + math.pi / 24 * 0.82
        d.polygon([(cx, cy), (cx + 900 * math.cos(a0), cy + 900 * math.sin(a0)), (cx + 900 * math.cos(a1), cy + 900 * math.sin(a1))], fill=fc + (ray_alpha,))
    eff = eff.filter(ImageFilter.GaussianBlur(3))

    # Rich radial header halo
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([W // 2 - 470, 175, W // 2 + 470, 565], fill=fc + (68,))
    eff.alpha_composite(g.filter(ImageFilter.GaussianBlur(85)))

    # Fireworks bursts for 30-4 / Trung thu
    if mode in ('stars_rays', 'moon_lantern'):
        for fx, fy, fr in ((200, 300, 115), (W - 200, 300, 115)):
            for k in range(14):
                a = k * 2 * math.pi / 14
                for st in (0.38, 0.65, 0.92):
                    px, py = fx + math.cos(a) * fr * st, fy + math.sin(a) * fr * st
                    ImageDraw.Draw(eff).ellipse([px - 4, py - 4, px + 4, py + 4], fill=(255, 224, 108, 175))

    # Crisp glowing double frame inside 3:4
    fd = ImageDraw.Draw(eff)
    fd.rounded_rectangle([24, 232, W - 25, 1682], radius=34, outline=fc + (215,), width=4)
    fd.rounded_rectangle([36, 244, W - 37, 1670], radius=26, outline=fc + (95,), width=2)
    base.alpha_composite(eff)


def _draw_theme_corners(base: Image.Image, T: dict) -> None:
    """Rich layered corner art for themes without assets/bia-mua/ PNGs."""
    if T.get('bia_mua'):
        return
    mode = T.get('fx_mode', 'studio_spotlight')
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    def heart(cx, cy, r, col, rot=0.0):
        pts = [(r * 16 * math.sin(t) ** 3 / 16, -r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [k * math.pi / 24 for k in range(48)]]
        ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        rpts = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]
        d.polygon(rpts, fill=col + (245,), outline=WHITE + (225,), width=3)

    def star(cx, cy, r, col, rot=0.0):
        pts = [(cx + (r if k % 2 == 0 else r * 0.44) * math.cos(-math.pi / 2 + k * math.pi / 5 + math.radians(rot)), cy + (r if k % 2 == 0 else r * 0.44) * math.sin(-math.pi / 2 + k * math.pi / 5 + math.radians(rot))) for k in range(10)]
        d.polygon(pts, fill=col + (248,), outline=WHITE + (220,), width=3)

    def blossom(cx, cy, r, pcol, ccol=(255, 218, 72)):
        for k in range(5):
            a = k * 2 * math.pi / 5 - math.pi / 2
            px, py = cx + math.cos(a) * r * 0.56, cy + math.sin(a) * r * 0.56
            d.ellipse([px - r * 0.46, py - r * 0.46, px + r * 0.46, py + r * 0.46], fill=pcol + (245,), outline=WHITE + (220,), width=2)
        d.ellipse([cx - r * 0.25, cy - r * 0.25, cx + r * 0.25, cy + r * 0.25], fill=ccol + (255,))

    if mode == 'hearts':
        for cx, cy, r, col, rot in [(86, 286, 30, (244, 63, 94), -16), (146, 266, 20, (255, 168, 198), 18), (W - 86, 286, 30, (244, 63, 94), 16), (W - 146, 266, 20, (255, 168, 198), -18),
                                     (88, 1612, 32, (244, 63, 94), -12), (148, 1632, 20, (255, 168, 198), 15), (W - 88, 1612, 32, (244, 63, 94), 12), (W - 148, 1632, 20, (255, 168, 198), -15)]:
            heart(cx, cy, r, col, rot)
    elif mode == 'floral':
        for cx, cy, r, col in [(88, 284, 28, (255, 148, 192)), (148, 268, 20, (255, 196, 222)), (W - 88, 284, 28, (255, 148, 192)), (W - 148, 268, 20, (255, 196, 222)),
                               (88, 1614, 30, (255, 148, 192)), (W - 88, 1614, 30, (255, 148, 192))]:
            blossom(cx, cy, r, col)
        heart(148, 1632, 20, (244, 72, 128), 14)
        heart(W - 148, 1632, 20, (244, 72, 128), -14)
    elif mode == 'stars_rays':
        for cx, cy, r, rot in [(92, 286, 32, -12), (154, 268, 20, 18), (W - 92, 286, 32, 12), (W - 154, 268, 20, -18),
                               (92, 1612, 34, -8), (154, 1632, 20, 14), (W - 92, 1612, 34, 8), (W - 154, 1632, 20, -14)]:
            star(cx, cy, r, (255, 214, 52), rot)
    elif mode == 'balloons':
        for bx, by, bc in ((80, 294, (244, 76, 86)), (134, 274, (255, 206, 52)), (182, 296, (92, 204, 136)),
                           (W - 80, 294, (56, 178, 244)), (W - 134, 274, (255, 206, 52)), (W - 182, 296, (244, 114, 182))):
            d.line([(bx, by + 26), (bx + 6, by + 62)], fill=WHITE + (220,), width=3)
            d.ellipse([bx - 22, by - 28, bx + 22, by + 28], fill=bc + (245,), outline=WHITE + (225,), width=3)
            d.ellipse([bx - 12, by - 18, bx - 3, by - 6], fill=WHITE + (170,))
        star(92, 1612, 28, (255, 216, 62), -12)
        star(W - 92, 1612, 28, (255, 216, 62), 12)
    elif mode == 'moon_lantern':
        # Glowing moon + lantern
        d.ellipse([54, 252, 132, 330], fill=(255, 226, 118, 248), outline=WHITE + (220,), width=3)
        for lx, ly in ((W - 92, 292), (W - 92, 1606)):
            d.ellipse([lx - 26, ly - 32, lx + 26, ly + 32], fill=(238, 92, 36, 245), outline=(255, 220, 108, 240), width=3)
            d.rectangle([lx - 12, ly - 38, lx + 12, ly - 28], fill=(255, 214, 62, 255))
            d.line([(lx, ly + 32), (lx, ly + 56)], fill=(255, 214, 62, 255), width=4)
        star(94, 1610, 32, (238, 52, 48), -10)
    elif mode == 'halloween':
        # Silhouetted bats top corners + jack-o-lanterns bottom
        for bx, by, rot in ((94, 286, -12), (W - 94, 286, 12)):
            pts = [(0, -8), (8, -18), (15, -8), (38, -22), (32, 2), (22, 0), (14, 12), (0, 15), (-14, 12), (-22, 0), (-32, 2), (-38, -22), (-15, -8), (-8, -18)]
            d.polygon([(bx + x, by + y) for x, y in pts], fill=(32, 14, 52, 245), outline=(255, 192, 72, 240), width=3)
        for px, py in ((96, 1608), (W - 96, 1608)):
            d.rectangle([px - 5, py - 38, px + 5, py - 20], fill=(72, 136, 54, 255))
            d.ellipse([px - 34, py - 28, px + 34, py + 28], fill=(244, 122, 32, 248), outline=WHITE + (215,), width=3)
            d.polygon([(px - 16, py - 8), (px - 6, py - 8), (px - 11, py - 18)], fill=(255, 232, 112, 255))
            d.polygon([(px + 6, py - 8), (px + 16, py - 8), (px + 11, py - 18)], fill=(255, 232, 112, 255))
            d.chord([px - 18, py - 2, px + 18, py + 18], 10, 170, fill=(255, 232, 112, 255))
    elif mode == 'black_friday':
        for cx, cy, col in ((96, 286, (255, 208, 60)), (W - 96, 286, (255, 208, 60)), (96, 1612, (228, 42, 56)), (W - 96, 1612, (255, 208, 60))):
            star(cx, cy, 26, col, 15)
    else:  # studio_spotlight ('co-ban')
        for cx, cy in ((88, 286), (W - 88, 286), (88, 1616), (W - 88, 1616)):
            star(cx, cy, 22, (255, 218, 96), 0)

    base.alpha_composite(ov)


def _draw_front_sparkles(base: Image.Image, T: dict, seed: int) -> None:
    """High-energy front particles: 4-pt lens-flare sparkles, glowing bokeh, and festive confetti dashes."""
    rng = random.Random(seed + 101)
    glow_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    crisp_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(crisp_layer)

    mode = T.get('fx_mode', 'studio_spotlight')
    fc = T['frame_col']

    bokeh_cols = {
        'snow': [(220, 244, 255), WHITE],
        'snow_gold': [(255, 236, 150), WHITE],
        'fireworks': [(255, 224, 110), (255, 120, 100)],
        'petals': [(255, 198, 224), (255, 240, 200)],
        'hearts': [(255, 160, 195), (255, 220, 235)],
        'floral': [(255, 188, 220), (255, 238, 178)],
        'sunshine': [(255, 242, 160), (140, 225, 255)],
        'leaves': [(255, 206, 110), (240, 130, 60)],
        'halloween': [(255, 170, 60), (190, 120, 255)],
        'moon_lantern': [(255, 226, 120), (255, 145, 70)],
    }.get(mode, [fc, (255, 248, 210)])

    spots = [
        (78, 660), (1002, 645), (68, 920), (1012, 860),
        (72, 1525), (985, 1555), (568, 920), (585, 1515),
        (165, 315), (915, 315), (140, 1625), (940, 1625),
    ]
    for i, (bx, by) in enumerate(spots):
        col = bokeh_cols[i % len(bokeh_cols)]
        br = rng.uniform(11, 25)
        gd.ellipse([bx - br, by - br, bx + br, by + br], fill=col + (rng.randint(80, 145),))

    # Bright 4-point lens-flare sparkles framing hair, shoulders, title, and product (clear of character face)
    flare_pts = [
        (132, 368, 22), (948, 368, 22), (558, 780, 22), (108, 915, 22),
        (992, 1090, 24), (585, 1445, 20), (112, 1585, 20), (925, 1585, 20),
    ]
    for fx, fy, fr in flare_pts:
        _draw_sparkle_4pt(gd, fx, fy, fr * 1.45, col=fc, alpha=165)
        _draw_sparkle_4pt(cd, fx, fy, fr, col=WHITE, alpha=242)

    # Festive confetti dashes around edges
    conf_cols = [fc, (255, 214, 48), (255, 92, 112), WHITE, (96, 215, 255)]
    n_conf = 20 if mode in ('sale_burst', 'black_friday', 'stars_rays', 'fireworks', 'balloons') else 10
    for k in range(n_conf):
        cx = rng.choice([rng.uniform(48, 160), rng.uniform(W - 160, W - 48)])
        cy = rng.uniform(560, 1580)
        ang = rng.uniform(0, math.pi)
        ln = rng.uniform(9, 16)
        col = conf_cols[k % len(conf_cols)]
        cd.line([(cx - math.cos(ang) * ln, cy - math.sin(ang) * ln), (cx + math.cos(ang) * ln, cy + math.sin(ang) * ln)], fill=col + (210,), width=5)

    base.alpha_composite(glow_layer.filter(ImageFilter.GaussianBlur(10)))
    base.alpha_composite(crisp_layer)


# ---------- Auto-discovery for product image ----------
def find_product(video_path: str | None, out_path: str | None, explicit: str | None = None) -> str | None:
    if explicit and os.path.isfile(explicit):
        return explicit
    cands = []
    if video_path:
        vd = os.path.dirname(os.path.abspath(video_path))
        for d in (vd, os.path.join(vd, 'kich-ban'), os.path.dirname(vd)):
            for name in ('product-cut.png', 'product-cutout.png', 'product.png', 'product-sticker.png'):
                cands.append(os.path.join(d, name))
    if out_path:
        od = os.path.dirname(os.path.abspath(out_path))
        for d in (od, os.path.join(od, 'kich-ban'), os.path.join(os.path.dirname(od), 'kich-ban')):
            for name in ('product-cut.png', 'product-cutout.png', 'product.png', 'product-sticker.png'):
                cands.append(os.path.join(d, name))
    for p in cands:
        if os.path.isfile(p):
            return p
    return None


def _composite_hero_char(
    base: Image.Image,
    char_im: Image.Image,
    cx: float,
    top_y: int,
    target_h: int,
    glow_col: tuple[int, int, int],
    is_custom: bool = False,
    max_w: int = 525,
) -> None:
    """Composite a waist-up hero character seamlessly anchored to the cover bottom (no white sticker rim)."""
    char_im = _trim(char_im.convert('RGBA'))
    if is_custom:
        k = max((H - top_y - 40) / max(1, char_im.height), 1.0)
        if char_im.width * k > 540:
            k = 540 / max(1, char_im.width)
        nw, nh = max(1, round(char_im.width * k)), max(1, round(char_im.height * k))
    else:
        k = min(target_h / max(1, char_im.height), max_w / max(1, char_im.width))
        nw, nh = max(1, round(char_im.width * k)), max(1, round(char_im.height * k))
    ch_rs = char_im.resize((nw, nh), Image.LANCZOS)

    # 1. Soft studio ambient back-halo (no harsh spiky rays behind portrait)
    halo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    hx, hy = round(cx), round(top_y + 340)
    ImageDraw.Draw(halo).ellipse([hx - 250, hy - 290, hx + 250, hy + 290], fill=glow_col + (92,))
    base.alpha_composite(halo.filter(ImageFilter.GaussianBlur(68)))

    # 2. Soft dark ambient drop shadow behind character silhouette
    px = round(cx - nw / 2)
    py = round(top_y)
    sh_src = ch_rs.getchannel('A').filter(ImageFilter.GaussianBlur(24)).point(lambda v: int(v * 0.46))
    sh_layer = Image.new('RGBA', ch_rs.size, (10, 6, 14, 0))
    sh_layer.putalpha(sh_src)
    base.alpha_composite(sh_layer, (px + 12, py + 18))

    # 3. Foreground waist-up character anchored into bottom margin
    base.alpha_composite(ch_rs, (px, py))


def _composite_lower_frame_band(base: Image.Image, T: dict, y0: int = 1500, fade_px: int = 80) -> None:
    """Re-composite ONLY the lower band (y0..H) of the 3:4 frame so the character's waist tucks neatly behind it."""
    bia_back = _load_bia_mua(T.get('bia_mua'), 'back')
    if bia_back is not None:
        band = bia_back.crop((0, y0, W, H)).copy()
    else:
        full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        fd = ImageDraw.Draw(full)
        fc = T['frame_col']
        fd.rounded_rectangle([24, 232, W - 25, 1682], radius=34, outline=fc + (215,), width=4)
        fd.rounded_rectangle([36, 244, W - 37, 1670], radius=26, outline=fc + (95,), width=2)
        band = full.crop((0, y0, W, H))

    bh = band.height
    fade = Image.new('L', (1, bh), 255)
    for y in range(min(fade_px, bh)):
        t = y / max(1, fade_px - 1)
        fade.putpixel((0, y), int(255 * (t * t * (3 - 2 * t))))
    band.putalpha(ImageChops.multiply(band.getchannel('A'), fade.resize((W, bh))))
    base.alpha_composite(band, (0, y0))


# ---------- Main composer (aligned with video-doc-san-pham bia_doc + bia-mua stack) ----------
def make(
    frame,
    title,
    sub,
    key,
    out,
    badge=None,
    ribbon=None,
    seed=7,
    product=None,
    char=None,
    char_kind='girl',
    char_pack=None,
    char_color=None,
    no_char=False,
    style='chibi',
    char_gloves=False,
):
    T = theme(key)
    is_paper = (style == 'papercraft')
    mac_dinh = bool(T.get('mac_dinh')) and not is_paper
    top_bg, bot_bg = T['top_bg'], T['bot_bg']

    # 1. Diorama background ("nền chìm"): crisp shallow depth in 'papercraft' mode, dreamier blur in 'chibi' mode
    base = Image.new('RGBA', (W, H), top_bg + (255,))
    raw = _cover_fill(Image.open(frame).convert('RGBA'), W, H, y_bias=0.38 if not is_paper else 0.44)
    raw = raw.filter(ImageFilter.GaussianBlur(2.2 if is_paper else 11.5))
    if T.get('scene_tint'):
        raw = Image.alpha_composite(raw, Image.new('RGBA', raw.size, T['scene_tint']))

    shift = 330
    base.alpha_composite(raw, (0, shift))
    base.alpha_composite(_vgrad(220, 0, 56 if is_paper else 40, color=bot_bg), (0, 740))
    base.alpha_composite(Image.new('RGBA', (W, 560), bot_bg + ((56 if is_paper else 40),)), (0, 960))
    base.alpha_composite(_vgrad(220, 48, 0, color=bot_bg), (0, 1520))
    ImageDraw.Draw(base).rectangle([0, 0, W, shift - 20], fill=top_bg + (255,))
    base.alpha_composite(_vgrad(420, 255, 0, color=top_bg), (0, shift - 20))
    base.alpha_composite(_paper_grain(W, H, strength=9 if is_paper else 5, seed=seed))

    # 2. Hero Character: cohesive cut-paper puppet in 'papercraft' mode, studio Chibi in 'chibi' mode
    prod_path = find_product(frame if isinstance(frame, str) else None, out, product)

    if not no_char:
        is_custom_char = bool(char and os.path.isfile(char))
        pid = None
        if is_custom_char:
            with Image.open(char) as cim:
                char_im = cim.convert('RGBA')
            char_x = 320 if prod_path else W // 2
            char_top_y = 945
            _composite_hero_char(base, char_im, char_x, char_top_y, 1200, T['burst_color'], is_custom=True, max_w=520)
        elif is_paper:
            p_shirt = char_color or ((44, 51, 69) if char_kind == 'boy' else (224, 82, 99))
            char_im = _draw_papercraft_puppet(kind=char_kind, shirt_col=p_shirt, gloves=bool(char_gloves), sporty=True)
            char_x = 300 if prod_path else W // 2
            char_top_y = 1672 - char_im.height
            _composite_hero_char(base, char_im, char_x, char_top_y, char_im.height, (255, 224, 138), is_custom=False, max_w=545)
        else:
            pid = char_pack or _pick_chibi_pack(char_kind, seed)
            char_im = _load_studio_char(pid) or _assemble_chibi_pack(pid) or _draw_fallback_character(kind=char_kind, shirt_col=char_color or T.get('char_shirt', (245, 158, 38)))
            char_x = 320 if prod_path else W // 2
            char_top_y = 930 if pid == 'chibi-crush' else 945
            _composite_hero_char(base, char_im, char_x, char_top_y, 1200, T['burst_color'], is_custom=False, max_w=520)

    # 3. Bottom grounding scrim + 3:4 frame layer
    if is_paper:
        base.alpha_composite(_vgrad(160, 0, 255, color=bot_bg), (0, 1515))
        ImageDraw.Draw(base).rectangle([0, 1674, W, H], fill=bot_bg + (255,))
    else:
        base.alpha_composite(_vgrad(240, 0, 252, color=bot_bg), (0, 1570))
        ImageDraw.Draw(base).rectangle([0, 1805, W, H], fill=bot_bg + (255,))
    bia_back = _load_bia_mua(T.get('bia_mua'), 'back')
    bia_front = _load_bia_mua(T.get('bia_mua'), 'front')
    if is_paper:
        # Tactile kraft-gold theater mat border inside 3:4 grid (above character waist seam at bottom)
        fd = ImageDraw.Draw(base)
        fc = (239, 194, 100) if T.get('bia_mua') == 'sale' else T['frame_col']
        fd.rounded_rectangle([24, 232, W - 25, 1682], radius=34, outline=fc + (235,), width=6)
        fd.rounded_rectangle([38, 246, W - 39, 1668], radius=24, outline=(251, 241, 220, 145), width=2)
    elif not mac_dinh:
        if bia_back is not None:
            base.alpha_composite(bia_back)
        else:
            _draw_back_fx(base, T, seed + sum(map(ord, key)))
            _draw_theme_corners(base, T)

    # 4. Header Typography (Baloo2-ExtraBold)
    title_lines = [line.strip() for line in (title or 'Review').upper().splitlines() if line.strip()]
    if ribbon:
        rfill, rfg = ((238, 72, 42), WHITE)
        rb_img = _make_ribbon(ribbon, rfill, rfg, T['frame_col'], top_bg)
        _paste_c(base, rb_img, W / 2, 266)

    if len(title_lines) == 2:
        y_after_header = _draw_two_line_hook(base, title_lines, T, 350 if ribbon else 278,
                                             890 if (mac_dinh or is_paper) else 760)
    else:
        t_str = ' '.join(title_lines) or 'REVIEW'
        if ribbon:
            f1 = _fit(t_str, 760, 120, 56)
            l1_y = 368
        elif mac_dinh or is_paper:
            f1 = _fit(t_str, 920, 140, 62)
            l1_y = GRID_TOP + 76 + f1.size * 0.34
        else:
            f1 = _fit(t_str, 760, 126, 58)
            l1_y = GRID_TOP + 86 + f1.size * 0.34

        t1 = _gradient_text_layer(t_str, f1, T['l1_top'], T['l1_bot'], stroke=10,
                                  stroke_fill=T['l1_stroke'], glow=T.get('l1_glow'))
        _paste_c(base, t1, W / 2, l1_y)
        y_after_header = l1_y + f1.size * 0.58

    if sub and sub.strip():
        f2 = _fit(sub.strip().upper(), 820 if is_paper else (860 if mac_dinh else 720), 96 if is_paper else (102 if mac_dinh else 90), 48)
        if is_paper:
            slab = _make_craft_slab(
                sub.strip().upper(),
                f2,
                ink_col=(40, 48, 68),
                rim_col=(44, 34, 28),
                accent_col=(239, 194, 100),
                fill_col=(251, 241, 220),
            )
        else:
            slab = _make_slab(
                sub.strip().upper(),
                f2,
                T['l2_fill'],
                T['slab_top'],
                T['slab_bot'],
                T['slab_border'],
                T.get('slab_decor', 'none' if mac_dinh else 'clean'),
            )
        slab_y = y_after_header + slab.height / 2 + 2
        _paste_c(base, slab, W / 2, slab_y)
        y_after_header = slab_y + slab.height / 2 - 12

    # 5. Right-Side Product Sticker + Starburst + 3D Swoop Arrow + Serrated Badge
    if prod_path:
        px = 800 if not no_char else W // 2
        py = 1275
        burst_col = (255, 224, 120) if is_paper else T['burst_color']
        _paste_c(base, _burst(580, color=burst_col, rays=20, inner=0.56, alpha=0.84), px, py)
        with Image.open(prod_path) as pim:
            stk = _fit_sticker(pim, 475 if is_paper else 465, 555 if is_paper else 545, -6.0, border=16 if is_paper else 14)
        _paste_c(base, stk, px, py)

        arrow_start = (W - 138, max(545, int(y_after_header + 78)))
        arrow_end = (px - 42, int(py - stk.height / 2 - 22))
        arr = _swoop_arrow(
            arrow_start,
            arrow_end,
            bend=-0.28,
            top_col=(255, 248, 198) if is_paper else T['arrow_top'],
            bot_col=(239, 194, 100) if is_paper else T['arrow_bot'],
            outline_col=(44, 34, 28) if is_paper else T['arrow_outline'],
        )
        base.alpha_composite(arr)

        b_txt = badge or T.get('default_badge') or T.get('badge') or 'XEM\nNGAY'
        bx = min(W - 148, max(148, int(px + stk.width / 2 - 20)))
        by = int(py - stk.height / 2 - 16)
        _paste_c(base, _badge(b_txt, 184, fill=T['badge_fill'], ink=T['badge_ink'], angle=12, ring_col=T.get('badge_ring')), bx, by)
    elif badge or T.get('badge'):
        b_txt = badge or T.get('badge')
        _paste_c(base, _badge(b_txt, 184, fill=T['badge_fill'], ink=T['badge_ink'], angle=12, ring_col=T.get('badge_ring')), 860, 880)

    # 6. Topmost front.png foreground layer (perched LIVE DEAL / Santa hat, sparkles & bokeh)
    if not mac_dinh:
        if bia_front is not None:
            if len(title_lines) == 2 and T.get('bia_mua') == 'sale':
                live_deal_box = (38, 191, 277, 328)
                live_deal = bia_front.crop(live_deal_box).resize((201, 115), Image.Resampling.LANCZOS)
                bia_front.paste((0, 0, 0, 0), live_deal_box)
                bia_front.alpha_composite(live_deal, (46, GRID_TOP - 2))
            base.alpha_composite(bia_front)
        else:
            _draw_front_sparkles(base, T, seed + sum(map(ord, key)))

    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    base.convert('RGB').save(out, quality=94)
    return out


def grab(video: str, t: float) -> tuple[str, bool]:
    if video.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        return video, False
    f = tempfile.NamedTemporaryFile(suffix='.jpg', delete=False).name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1', '-q:v', '2', f], check=True)
    return f, True


def today() -> datetime.date:
    return (datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) + datetime.timedelta(hours=7)).date()


def _normalize_argv(argv: list[str]) -> list[str]:
    value_flags = {'--t', '--title', '--sub', '--theme', '--date', '--badge', '--ribbon', '--product', '--char', '--char-kind', '--char-pack', '--style'}
    out, i = [], 0
    while i < len(argv):
        tok = argv[i]
        if tok in value_flags and i + 1 < len(argv):
            out.append(f'{tok}={argv[i + 1]}')
            i += 2
        else:
            out.append(tok)
            i += 1
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('out', nargs='?')
    ap.add_argument('--t', type=float, default=5.0)
    ap.add_argument('--title', default='Review', help='cover title; use a newline between the hook’s two lines')
    ap.add_argument('--sub', default='')
    ap.add_argument('--theme', default='auto')
    ap.add_argument('--date')
    ap.add_argument('--badge')
    ap.add_argument('--ribbon')
    ap.add_argument('--product')
    ap.add_argument('--char')
    ap.add_argument('--char-kind', choices=['girl', 'boy'], default='girl')
    ap.add_argument('--char-pack', choices=['chibi-me', 'chibi-ban-nam', 'chibi-crush', 'chibi-nam-gym'])
    ap.add_argument('--style', choices=['chibi', 'papercraft'], default='chibi')
    ap.add_argument('--allow-papercraft', action='store_true', help='explicit opt-in required to use papercraft cover style')
    ap.add_argument('--char-gloves', action='store_true')
    ap.add_argument('--no-char', action='store_true')
    ap.add_argument('--list', action='store_true')
    a = ap.parse_args(_normalize_argv(sys.argv[1:]))
    day = datetime.date.fromisoformat(a.date) if a.date else today()
    if a.list:
        for k, v in THEMES.items():
            print(f'{k:14s} {v["name"]}')
        print('sale-M.M       Sale ngày đôi (1.1 ... 12.12)')
        print('all            Xuất đủ 7 mẫu mùa & chiến dịch chuẩn MUA')
        print(f'auto           theo ngày đăng: {day} -> {auto_theme(day)}')
        sys.exit()
    if not (a.video and a.out):
        ap.error('video and out are required')
    keys = []
    for raw_k in a.theme.split(','):
        nk = normalize_theme(raw_k)
        if nk == 'all':
            keys.extend(MUA_CORE_KEYS)
        elif nk == 'auto':
            keys.append(auto_theme(day))
        else:
            keys.append(nk)
    fr, is_tmp = grab(a.video, a.t)
    prod = find_product(a.video, a.out, a.product)
    many = len(keys) > 1 or a.out.endswith('/')
    resolved_style = 'papercraft' if (a.style == 'papercraft' and a.allow_papercraft) else 'chibi'
    for k in keys:
        out = os.path.join(a.out, f'anh-bia-{k}.jpg') if many else a.out
        make(
            fr, a.title, a.sub, k, out, a.badge, a.ribbon,
            product=prod, char=a.char, char_kind=a.char_kind,
            char_pack=a.char_pack, no_char=a.no_char, style=resolved_style, char_gloves=a.char_gloves,
        )
        print(f'{k}: {out}')
    if is_tmp and os.path.exists(fr):
        os.remove(fr)
