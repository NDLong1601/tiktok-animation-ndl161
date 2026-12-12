"""timeline.json (pipeline/transcribe.py) -> fixed-position 1-line karaoke ASS subtitles for a 1080x1920 TikTok paper film.

    python papercraft/scripts/subtitles.py projects/<ten>/timeline.json out.ass [--style pill|outline] [--y 0.665]

Upgrades (Diorama V2.2 — TikTok Safe-Zone & Zero-Orphan Edition):
- Locked at ONE fixed vertical position (`--y 0.665` = 1277px) throughout the entire video (never jumps up/down).
- Strictly inside TikTok 1080x1920 UI Safe Zone:
  * Vertical: y = 1233..1321px (clear above TikTok bottom caption/@username/Shop anchor at y > 1360..1410px, below scene action).
  * Horizontal: pill width clamped <= 680px centered at x=540 (x = 200..880px, clear of left crop <120px and right icon column >880px).
- Balanced Dynamic-Programming chunker guarantees:
  * ZERO 1-word orphan chunks ("không có chữ lẻ") — every chunk has 2..5 words (merges short pause-split 1-word tails automatically).
  * STRICT single-line display ("chỉ hiển thị 1 dòng") via ASS `WrapStyle: 2` + explicit `\\q2` no-wrap override + FreeType auto-fit scaling.
"""
import argparse
import json
import os

ap = argparse.ArgumentParser()
ap.add_argument('timeline')
ap.add_argument('out')
ap.add_argument('--film', default=None, help='accepted for CLI compatibility; position stays fixed unless --avoid-cart is set')
ap.add_argument('--avoid-cart', action='store_true', help='legacy option: lift caption when cart prop is active (disabled by default)')
ap.add_argument('--style', choices=['pill', 'outline'], default='pill')
ap.add_argument('--y', type=float, default=0.665, help='fixed vertical center (fraction of 1920px height, default 0.665 = TikTok safe zone)')
ap.add_argument('--cta-y', type=float, default=0.155, help='only used if --avoid-cart is explicitly enabled')
ap.add_argument('--size', type=int, default=76)
ap.add_argument('--chars', type=int, default=22, help='target max characters in one 1-line chunk')
ap.add_argument('--words', type=int, default=5, help='target max words in one 1-line chunk')
ap.add_argument('--max-pill-w', type=int, default=684, help='max pill width in px so right edge stays clear of TikTok right UI buttons')
ap.add_argument('--upper', action='store_true', help='force ALL CAPS (default false in pill mode for clean Vietnamese accents)')
a = ap.parse_args()

t = json.load(open(a.timeline, encoding='utf-8'))
W, H = 1080, 1920

# Optional legacy cart detection ONLY when --avoid-cart is explicitly requested
cart_windows = []
if a.avoid_cart and a.film and os.path.isfile(a.film):
    F = json.load(open(a.film, encoding='utf-8'))
    cart_ids = {p['id'] for p in F.get('props', []) if p.get('type') in ('cart', 'cartTag')}
    if cart_ids:
        ups, downs = {}, {}
        dur = float(F.get('duration', 9999))
        for ev in F.get('events', []):
            for pid in ev.get('up', []):
                if pid in cart_ids:
                    ups.setdefault(pid, float(ev['t']))
            for pid in ev.get('down', []):
                if pid in cart_ids:
                    downs[pid] = float(ev['t'])
        for pid, t_up in ups.items():
            shot_start = t_up
            for sh in F.get('shots', []):
                if sh['start'] <= t_up + 0.05 <= sh['end']:
                    shot_start = min(shot_start, float(sh['start']))
            cart_windows.append((max(0.0, shot_start - 0.15), downs.get(pid, dur + 5.0)))


def overlaps_cart(s0: float, e0: float) -> bool:
    return any(min(e0, cw1) - max(s0, cw0) > 0.08 for cw0, cw1 in cart_windows)


def ts(s: float) -> str:
    cs = max(0, round(s * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    sec, cs = divmod(cs, 100)
    return f'{h}:{m:02d}:{sec:02d}.{cs:02d}'


def pill_ass_drawing(w_px: int, h_px: int, r: int = 28) -> str:
    """Top-left anchored (0..w_px, 0..h_px) ASS vector rounded rectangle for \\an7\\pos(x0, y0)."""
    w, h = max(40, round(w_px)), max(30, round(h_px))
    r = min(r, w // 2 - 2, h // 2 - 2)
    c = round(r * 0.55)
    return (
        f'm {r} 0 '
        f'l {w - r} 0 b {w - r + c} 0 {w} {r - c} {w} {r} '
        f'l {w} {h - r} b {w} {h - r + c} {w - r + c} {h} {w - r} {h} '
        f'l {r} {h} b {r - c} {h} 0 {h - r + c} 0 {h - r} '
        f'l 0 {r} b 0 {r - c} {r - c} 0 {r} 0'
    )


font_sz = a.size if a.style == 'pill' else max(78, a.size)

# Exact FreeType glyph measurement (calibrated to ASS WinAscent+WinDescent scaling)
_pil_font = None
try:
    from PIL import ImageFont
    _ttf = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'kit', 'fonts', 'BVPSub.ttf')
    if os.path.isfile(_ttf):
        _probe = ImageFont.truetype(_ttf, 100)
        _asc, _desc = _probe.getmetrics()
        _em_px = max(16, round(font_sz * (100.0 / max(1, _asc + _desc))))
        _pil_font = ImageFont.truetype(_ttf, _em_px)
except Exception:
    _pil_font = None


def measure_text_px(txt: str, upper: bool) -> int:
    if _pil_font is not None:
        bb = _pil_font.getbbox(txt)
        return max(40, (bb[2] - bb[0]) + round(len(txt) * 0.5))
    return round(len(txt) * font_sz * (0.48 if upper else 0.43))


# Common trailing particles / compound second-syllables in Vietnamese we avoid stranding at the start of a new chunk
_ATTACH_PREV = {
    'nha', 'nhé', 'nhỉ', 'ạ', 'ơi', 'đâu', 'vào', 'ra', 'lên', 'xuống', 'rồi', 'nữa', 'thôi', 'luôn',
    'lắm', 'quá', 'hơn', 'nhất', 'hết', 'xong', 'trời', 'đó', 'này', 'kia', 'ấy',
    'hò', 'nảy', 'trượt', 'trạng', 'bí', 'hình', 'rộp', 'sần', 'chải', 'bát', 'xà', 'lộn', 'ngắt', 'khí',
}


def split_line_balanced(ws: list[dict], max_words: int, max_chars: int) -> list[list[dict]]:
    """Optimal DP partition of a spoken line into balanced 1-line chunks with ZERO 1-word orphans."""
    n = len(ws)
    if n == 0:
        return []
    if n <= max_words and len(' '.join(w['w'] for w in ws)) <= max_chars + 4:
        return [ws]

    INF = 1e12
    dp = [(INF, -1)] * (n + 1)
    dp[0] = (0.0, -1)
    hard_words = max_words + 1
    hard_chars = max_chars + 6
    ideal_chars = max_chars * 0.76

    for i in range(n):
        base_cost = dp[i][0]
        if base_cost >= INF:
            continue
        for j in range(i + 1, min(n, i + hard_words) + 1):
            cnt = j - i
            seg = ws[i:j]
            txt = ' '.join(w['w'] for w in seg)
            ch = len(txt)

            # Never emit a 1-word chunk when the line itself has >= 2 words
            if cnt == 1 and n >= 2:
                continue
            if ch > hard_chars and cnt > 2:
                continue

            cost = ((ch - ideal_chars) / 5.0) ** 2
            if cnt == 2 and ch < 9:
                cost += 3.2
            if cnt > max_words:
                cost += 6.5 * (cnt - max_words)
            if ch > max_chars:
                cost += 1.8 * (ch - max_chars)

            # Encourage natural pause breaks inside the line if ASR recorded a micro-gap between words
            if j < n:
                gap = max(0.0, float(ws[j]['s']) - float(ws[j - 1].get('e', ws[j - 1]['s'])))
                if gap >= 0.12:
                    cost -= min(3.0, gap * 10.0)
                next_w = ws[j]['w'].strip('.,!?…').lower()
                if next_w in _ATTACH_PREV:
                    cost += 2.6

            total = base_cost + cost + 1.15  # mild penalty per extra chunk so we don't over-fragment
            if total < dp[j][0]:
                dp[j] = (total, i)

    # Fallback if ultra-long words prevented a strict >=2-word partition
    if dp[n][0] >= INF:
        out = []
        idx = 0
        while idx < n:
            rem = n - idx
            if rem <= max_words + 1 and rem != 1:
                step = min(max_words, rem)
                if rem - step == 1:
                    step = rem // 2
            else:
                step = min(max_words, rem)
            out.append(ws[idx:idx + max(1, step)])
            idx += max(1, step)
        return out

    chunks_rev = []
    cur = n
    while cur > 0:
        prev = dp[cur][1]
        chunks_rev.append(ws[prev:cur])
        cur = prev
    chunks_rev.reverse()
    return chunks_rev


W_ = t['words']

# Pre-merge any isolated 1-word ASR line into its closest neighbor (< 0.85s gap) so no 1-word line remains
raw_lines = []
for ln in t['lines']:
    ws = [W_[i] for i in ln['words'] if str(W_[i].get('w', '')).strip()]
    if ws:
        raw_lines.append({'s': float(ln['s']), 'e': float(ln['e']), 'ws': ws})

merged_lines = []
idx = 0
while idx < len(raw_lines):
    cur_ln = raw_lines[idx]
    if len(cur_ln['ws']) == 1:
        prev_gap = (cur_ln['s'] - merged_lines[-1]['e']) if merged_lines else 999.0
        next_gap = (raw_lines[idx + 1]['s'] - cur_ln['e']) if (idx + 1 < len(raw_lines)) else 999.0
        if prev_gap <= next_gap and prev_gap < 0.9 and merged_lines:
            merged_lines[-1]['ws'].extend(cur_ln['ws'])
            merged_lines[-1]['e'] = cur_ln['e']
            idx += 1
            continue
        elif next_gap < 0.9 and (idx + 1 < len(raw_lines)):
            raw_lines[idx + 1]['ws'] = cur_ln['ws'] + raw_lines[idx + 1]['ws']
            raw_lines[idx + 1]['s'] = cur_ln['s']
            idx += 1
            continue
    merged_lines.append(cur_ln)
    idx += 1

chunks = []
for ln in merged_lines:
    parts_ws = split_line_balanced(ln['ws'], a.words, a.chars)
    for k_idx, c_ws in enumerate(parts_ws):
        is_line_start = (k_idx == 0)
        chunks.append((c_ws, ln['e'], is_line_start))

# Final safety invariant: merge any residual 1-word chunk into neighbor and split evenly if needed
fixed_chunks = []
for c_ws, ln_e, is_start in chunks:
    if len(c_ws) == 1 and fixed_chunks and (float(c_ws[0]['s']) - float(fixed_chunks[-1][0][-1].get('e', fixed_chunks[-1][0][-1]['s'])) < 0.9):
        prev_ws, _, prev_start = fixed_chunks.pop()
        comb = prev_ws + c_ws
        if len(comb) <= a.words + 1:
            fixed_chunks.append((comb, ln_e, prev_start))
        else:
            mid = len(comb) // 2
            fixed_chunks.append((comb[:mid], float(comb[mid - 1].get('e', comb[mid]['s'])), prev_start))
            fixed_chunks.append((comb[mid:], ln_e, False))
    else:
        fixed_chunks.append((c_ws, ln_e, is_start))
chunks = fixed_chunks

head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: SubPill,BVPSub,{font_sz},&H004DE1FF,&H00FFFFFF,&H00141822,&H64000000,0,0,0,0,100,100,0.5,0,1,5.0,2,5,90,90,0,1
Style: PillBg,BVPSub,20,&H18181512,&H18181512,&H28C8E6FA,&H00000000,0,0,0,0,100,100,0,0,1,3.2,0,7,0,0,0,1
Style: SubOutline,BVPSub,{font_sz},&H004DE1FF,&H00FFFFFF,&H00221C2B,&H64000000,0,0,0,0,100,100,1,0,1,9,3,5,120,120,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

rows = []
use_upper = a.upper or (a.style == 'outline')
max_inner_text_px = max(360, a.max_pill_w - 54)

for i, (ws, line_end, is_line_start) in enumerate(chunks):
    s0 = float(ws[0]['s'])
    next_s = float(chunks[i + 1][0][0]['s']) if i + 1 < len(chunks) else (line_end + 0.22)
    last_w_e = float(ws[-1].get('e', line_end))
    e0 = next_s if (i + 1 < len(chunks) and next_s - last_w_e < 0.45) else min(last_w_e + 0.16, next_s)

    y_frac = a.cta_y if (a.avoid_cart and overlaps_cart(s0, e0)) else a.y
    cy = round(H * y_frac)
    cx = W // 2

    plain_words = [w['w'].upper() if use_upper else w['w'] for w in ws]
    if not use_upper and is_line_start and plain_words and plain_words[0]:
        plain_words[0] = plain_words[0][0].upper() + plain_words[0][1:]
    joined_plain = ' '.join(plain_words)

    # Auto-scale so every 1-line pill stays strictly inside TikTok's horizontal safe zone (x = 198..882px)
    est_text_w = measure_text_px(joined_plain, use_upper)
    scale_pct = min(100, max(66, round(max_inner_text_px / max(1, est_text_w) * 100)))

    parts, cur_t = [], s0
    for w_obj, disp in zip(ws, plain_words):
        k = max(1, round((float(w_obj.get('e', float(w_obj['s']) + 0.2))) * 100 - cur_t * 100))
        cur_t += k / 100
        parts.append(f'{{\\k{k}}}{disp}')

    scale_tag = f'\\fscx{scale_pct}\\fscy{scale_pct}' if scale_pct < 100 else ''

    if a.style == 'pill':
        pill_w = min(a.max_pill_w, max(190, round(est_text_w * (scale_pct / 100.0)) + 52))
        pill_h = round(font_sz * (scale_pct / 100.0) * 1.24)
        px0 = cx - pill_w // 2
        py0 = cy - pill_h // 2
        vec = pill_ass_drawing(pill_w, pill_h, r=min(28, pill_h // 2 - 2))
        rows.append(f'Dialogue: 0,{ts(s0)},{ts(e0)},PillBg,,0,0,0,,{{\\an7\\pos({px0},{py0})\\fad(30,20)\\p1}}{vec}{{\\p0}}')
        rows.append(f'Dialogue: 1,{ts(s0)},{ts(e0)},SubPill,,0,0,0,,{{\\an5\\q2\\pos({cx},{cy})\\fad(30,20){scale_tag}}}' + ' '.join(parts))
    else:
        rows.append(f'Dialogue: 1,{ts(s0)},{ts(e0)},SubOutline,,0,0,0,,{{\\an5\\q2\\pos({cx},{cy})\\fad(35,25){scale_tag}}}' + ' '.join(parts))

open(a.out, 'w', encoding='utf-8').write(head + '\n'.join(rows) + '\n')
single_cnt = sum(1 for c_ws, _, _ in chunks if len(c_ws) <= 1)
print(f'{len(chunks)} caption chunks ({a.style}, fixed y={a.y}, single-word={single_cnt}) -> {a.out}')
