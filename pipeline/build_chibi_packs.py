"""Xử lý sprite-sheet Chibi AI (2x2 trên nền trắng) thành gói PNG cắt khớp chuẩn cho Remotion.

Đầu ra:
  - public/packs/<packId>/{head_happy,head_talk,head_blink,head_react,torso,ua,fa,leg}.png
  - assets/chibi-packs/<packId>-preview.png (ghép thử toàn thân để kiểm tra mắt thường)
  - src/characters/chibiPacksData.json (tọa độ neo, kích thước chuẩn hóa & bảng màu)
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = Path(r"C:\Users\PC\.gemini\antigravity\brain\4aa468e4-ea0b-4319-a91c-7b48be045e9e")
PUBLIC_PACKS = ROOT / "public" / "packs"
PREVIEW_DIR = ROOT / "assets" / "chibi-packs"
META_OUT = ROOT / "src" / "characters" / "chibiPacksData.json"

INK_DEFAULT = "#352023"


def imread_bgr(path: Path) -> np.ndarray:
    data = np.fromfile(str(path), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(f"Không đọc được ảnh: {path}")
    return img


def imwrite_rgba(path: Path, rgba: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    bgra = cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA)
    ok, buf = cv2.imencode(".png", bgra)
    if not ok:
        raise RuntimeError(f"Không ghi được PNG: {path}")
    path.write_bytes(buf.tobytes())


def split_quadrants(bgr: np.ndarray) -> list[np.ndarray]:
    h, w = bgr.shape[:2]
    my, mx = h // 2, w // 2
    return [
        bgr[:my, :mx].copy(),
        bgr[:my, mx:].copy(),
        bgr[my:, :mx].copy(),
        bgr[my:, mx:].copy(),
    ]


def flood_remove_white_bg(bgr: np.ndarray, bg_thresh: int = 230, sat_thresh: int = 32) -> np.ndarray:
    """Xóa nền trắng bằng flood-fill từ mép ngoài góc phần tư -> bảo toàn 100% chi tiết trắng bên trong viền."""
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.int16)
    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    is_white_like = ((min_c >= bg_thresh) & ((max_c - min_c) <= sat_thresh)).astype(np.uint8)

    # Flood-fill từ toàn bộ khung biên để tìm vùng nền thông ra ngoài
    padded = np.pad(is_white_like, 1, mode="constant", constant_values=1)
    ff_mask = np.zeros((padded.shape[0] + 2, padded.shape[1] + 2), np.uint8)
    cv2.floodFill(padded, ff_mask, (0, 0), 2)
    ext_bg = (padded[1:-1, 1:-1] == 2)

    # Làm sạch thêm các đốm nền trắng nhỏ bị kẹp ngoài biên viền nếu cần? Không flood bên trong kín!
    fg = (~ext_bg).astype(np.uint8)
    # Chỉ giữ thành phần liên thông lớn nhất của góc phần tư (loại bụi rìa JPEG)
    num, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    if num > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        best = 1 + int(np.argmax(areas))
        main_area = stats[best, cv2.CC_STAT_AREA]
        keep = np.zeros_like(fg)
        for idx in range(1, num):
            if idx == best or stats[idx, cv2.CC_STAT_AREA] >= main_area * 0.08:
                keep[labels == idx] = 1
        fg = keep

    # Khử viền trắng JPEG halo (1.2px feathering & de-fringe biên ngoài)
    fg_f = fg.astype(np.float32)
    dist_in = cv2.distanceTransform(fg, cv2.DIST_L2, 3)
    alpha = np.clip(dist_in / 1.4, 0.0, 1.0)
    alpha[dist_in >= 1.5] = 1.0
    alpha[fg == 0] = 0.0

    # Kéo tối pixel mép nửa trong suốt bị pha trắng JPEG
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgb_u8 = np.clip(rgb, 0, 255).astype(np.float32)
    edge = (alpha > 0.05) & (alpha < 0.99)
    if np.any(edge):
        # Giảm nhẹ ánh trắng bị bleed từ nền ngoài
        k = np.clip((alpha[edge] - 0.15) / 0.85, 0.25, 1.0)[:, None]
        rgb_u8[edge] = np.clip(rgb_u8[edge] * k + (1.0 - k) * np.array([53, 32, 35], np.float32), 0, 255)
    rgba[..., :3] = np.clip(rgb_u8, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba


def trim_rgba(rgba: np.ndarray, pad: int = 8) -> tuple[np.ndarray, tuple[int, int]]:
    ys, xs = np.nonzero(rgba[..., 3] > 20)
    if len(xs) == 0:
        return rgba, (0, 0)
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(rgba.shape[1], int(xs.max()) + pad + 1)
    y1 = min(rgba.shape[0], int(ys.max()) + pad + 1)
    return rgba[y0:y1, x0:x1].copy(), (x0, y0)


def clean_limb_top_cap(rgba: np.ndarray, frac: float = 0.085) -> np.ndarray:
    """Làm dịu viền tối ở mép đỉnh trên cùng của chi (ua/fa/leg) để nối khớp tròn mượt."""
    out = rgba.copy()
    h, w = out.shape[:2]
    a = out[..., 3] > 140
    if not np.any(a):
        return out
    ys, xs = np.nonzero(a)
    y_min, y_max = int(ys.min()), int(ys.max())
    band_y = y_min + int((y_max - y_min) * frac)
    # Lấy màu chủ đạo ngay dưới vùng đỉnh cap
    sample_y0 = y_min + int((y_max - y_min) * 0.14)
    sample_y1 = y_min + int((y_max - y_min) * 0.28)
    sub = out[sample_y0:sample_y1, :, :3]
    sub_a = a[sample_y0:sample_y1, :]
    pts = sub[sub_a]
    if len(pts) == 0:
        return out
    # Loại pixel viền tối để lấy đúng màu fill chính
    bright = pts[pts.sum(axis=1) > 220]
    fill = np.median(bright if len(bright) > 20 else pts, axis=0).astype(np.uint8)

    dist = cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 3)
    yy = np.arange(h)[:, None]
    mask = (yy <= band_y) & (dist > 3.5) & (out[..., :3].astype(np.int32).sum(axis=2) < 260)
    out[mask, :3] = fill
    return out


def sample_skin_color(head_rgba: np.ndarray, cranium_cx: float) -> str:
    """Lấy màu da thật từ vùng má giữa khuôn mặt."""
    h, w = head_rgba.shape[:2]
    cx = int(round(cranium_cx))
    y0, y1 = int(h * 0.56), int(h * 0.72)
    x0, x1 = max(0, cx - int(w * 0.14)), min(w, cx + int(w * 0.14))
    patch = head_rgba[y0:y1, x0:x1]
    a = patch[..., 3] > 200
    rgb = patch[a][..., :3]
    # Lọc pixel màu da sáng ấm (R > G >= B, độ sáng cao)
    skin_mask = (rgb[:, 0] > 180) & (rgb[:, 1] > 130) & (rgb[:, 0] > rgb[:, 2] + 12)
    cands = rgb[skin_mask]
    if len(cands) < 20:
        cands = rgb[rgb.sum(axis=1) > 420]
    if len(cands) == 0:
        return "#FCE0CE"
    med = np.median(cands, axis=0).astype(int)
    return f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}"


def sample_shirt_color(torso_rgba: np.ndarray) -> str:
    h, w = torso_rgba.shape[:2]
    patch = torso_rgba[int(h * 0.24):int(h * 0.45), int(w * 0.35):int(w * 0.65)]
    a = patch[..., 3] > 200
    rgb = patch[a][..., :3]
    cands = rgb[rgb.sum(axis=1) > 180]
    if len(cands) == 0:
        return "#F05475"
    med = np.median(cands, axis=0).astype(int)
    return f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}"


def sample_ink_color(rgba: np.ndarray) -> str:
    a = rgba[..., 3] > 200
    rgb = rgba[a][..., :3]
    dark = rgb[rgb.sum(axis=1) < 220]
    if len(dark) < 20:
        return INK_DEFAULT
    med = np.median(dark, axis=0).astype(int)
    return f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}"


def align_four_heads(raw_quads: list[np.ndarray], cranium_bias_right: float = 0.0) -> tuple[list[np.ndarray], float, float]:
    """Đưa 4 đầu biểu cảm về chung canvas 560x560, khóa vị trí tóc/sọ và trả về (aligned_list, chinX, chinY)."""
    canvas_size = 560
    trimmed = [trim_rgba(q, pad=12)[0] for q in raw_quads]
    ref = trimmed[0]
    rh, rw = ref.shape[:2]
    scale = min(430.0 / rw, 430.0 / rh)
    scaled_ref = cv2.resize(ref, (int(round(rw * scale)), int(round(rh * scale))), interpolation=cv2.INTER_AREA)

    sh, sw = scaled_ref.shape[:2]
    ref_canvas = np.zeros((canvas_size, canvas_size, 4), dtype=np.uint8)
    ox0 = (canvas_size - sw) // 2
    oy0 = (canvas_size - sh) // 2
    ref_canvas[oy0:oy0 + sh, ox0:ox0 + sw] = scaled_ref

    # Template = 65% vùng trên của đầu ref (tóc + đỉnh sọ bất biến khi nhép miệng/chớp mắt)
    tmpl_y0 = oy0 + int(sh * 0.04)
    tmpl_y1 = oy0 + int(sh * 0.62)
    tmpl_x0 = ox0 + int(sw * 0.08)
    tmpl_x1 = ox0 + int(sw * 0.92)
    tmpl_bgr = ref_canvas[tmpl_y0:tmpl_y1, tmpl_x0:tmpl_x1, :3].copy()
    tmpl_mask = (ref_canvas[tmpl_y0:tmpl_y1, tmpl_x0:tmpl_x1, 3] > 128).astype(np.uint8) * 255

    aligned = [ref_canvas]
    for q in trimmed[1:]:
        qh, qw = q.shape[:2]
        # Scale khớp theo kích thước tổng thể quanh ref
        q_scaled = cv2.resize(q, (int(round(qw * scale)), int(round(qh * scale))), interpolation=cv2.INTER_AREA)
        qsh, qsw = q_scaled.shape[:2]
        pad_c = np.zeros((canvas_size + 120, canvas_size + 120, 4), dtype=np.uint8)
        px0 = (pad_c.shape[1] - qsw) // 2
        py0 = (pad_c.shape[0] - qsh) // 2
        pad_c[py0:py0 + qsh, px0:px0 + qsw] = q_scaled
        res = cv2.matchTemplate(pad_c[..., :3], tmpl_bgr, cv2.TM_CCOEFF_NORMED, mask=tmpl_mask)
        _, _, _, max_loc = cv2.minMaxLoc(res)
        # Vị trí mong muốn của góc (tmpl_x0, tmpl_y0) trên ref_canvas là (tmpl_x0, tmpl_y0)
        dx = tmpl_x0 - max_loc[0]
        dy = tmpl_y0 - max_loc[1]
        M = np.float32([[1, 0, dx], [0, 1, dy]])
        warped = cv2.warpAffine(pad_c, M, (canvas_size, canvas_size), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        aligned.append(warped)

    # Tìm tâm ngang phần mặt/sọ dựa vào các pixel màu da trong đầu (bỏ qua đuôi tóc lệch bên phải)
    a_ref = ref_canvas[..., 3] > 180
    rgb_ref = ref_canvas[..., :3].astype(np.int16)
    # Da mặt: sáng, R > B + 12
    skin_px = a_ref & (rgb_ref[..., 0] > 185) & (rgb_ref[..., 1] > 135) & ((rgb_ref[..., 0] - rgb_ref[..., 2]) > 14)
    ys_s, xs_s = np.nonzero(skin_px)
    if len(xs_s) > 200:
        # Dùng median của phân bố vùng da trung tâm (giữa 15%-85% để bỏ ảnh hưởng tai ngoài nếu cần)
        chin_x = float(np.median(xs_s)) + cranium_bias_right
    else:
        ys_a, xs_a = np.nonzero(a_ref)
        chin_x = float(np.median(xs_a)) + cranium_bias_right

    # Lấy điểm cằm = điểm thấp nhất trong dải mặt [chin_x - 26, chin_x + 26]
    cx_i = int(round(chin_x))
    strip = a_ref[:, max(0, cx_i - 26):min(canvas_size, cx_i + 27)]
    ys_strip = np.nonzero(strip)[0]
    chin_y = float(ys_strip.max()) if len(ys_strip) else float(oy0 + sh - 10)
    return aligned, chin_x, chin_y


def hex_to_hsv_hue(hex_col: str) -> float:
    h = hex_col.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    bgr = np.uint8([[[b, g, r]]])
    return float(cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[0, 0, 0])


def recolor_warm_orange_to_coral_pink(rgba: np.ndarray) -> np.ndarray:
    """Chuyển vùng áo/giày cam của crush thành hồng san hô #F05475 giữ nguyên bóng cọ AI, cổ trắng và viền mực."""
    out = rgba.copy()
    a = out[..., 3] > 30
    rgb = out[..., :3]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.int16)
    # Vùng cam: Hue [5..28], Saturation >= 70, Value >= 80
    mask = a & (hsv[..., 0] >= 4) & (hsv[..., 0] <= 30) & (hsv[..., 1] >= 65) & (hsv[..., 2] >= 75)
    # Dịch hue sang hồng san hô (~172 theo thang OpenCV 0..179), giữ S & V bóng cọ AI!
    hsv_new = hsv.copy()
    hsv_new[mask, 0] = (172 - (hsv[mask, 0] - 16) // 2) % 180
    hsv_new[mask, 1] = np.clip(hsv[mask, 1] * 0.85, 50, 235).astype(np.int16)
    hsv_new[mask, 2] = np.clip(hsv[mask, 2] * 1.0, 40, 255).astype(np.int16)
    rgb_new = cv2.cvtColor(hsv_new.astype(np.uint8), cv2.COLOR_HSV2RGB)
    out[mask, :3] = rgb_new[mask]
    return out


def adjust_skin_tone(rgba: np.ndarray, scale_v: float = 1.0, scale_s: float = 1.0, shift_r: int = 0, shift_b: int = 0) -> np.ndarray:
    out = rgba.copy()
    a = out[..., 3] > 40
    rgb = out[..., :3].astype(np.int16)
    hsv = cv2.cvtColor(out[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32)
    # Chỉ tác động vùng da (không đụng tất trắng / giày / viền mực)
    is_skin = a & (rgb[..., 0] > 175) & (rgb[..., 1] > 125) & ((rgb[..., 0] - rgb[..., 2]) >= 12) & (hsv[..., 1] < 165)
    hsv[is_skin, 1] = np.clip(hsv[is_skin, 1] * scale_s, 12, 165)
    hsv[is_skin, 2] = np.clip(hsv[is_skin, 2] * scale_v, 110, 255)
    rgb2 = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.int16)
    rgb2[is_skin, 0] = np.clip(rgb2[is_skin, 0] + shift_r, 0, 255)
    rgb2[is_skin, 2] = np.clip(rgb2[is_skin, 2] + shift_b, 0, 255)
    out[is_skin, :3] = np.clip(rgb2[is_skin], 0, 255).astype(np.uint8)
    return out


def build_girl_torso_and_parts(crush_quads_rgba: list[np.ndarray], boy_fa_rgba: np.ndarray) -> dict[str, np.ndarray]:
    """Tạo bộ thân áo hồng + nơ vàng + váy xếp ly navy, tay áo hồng bo vàng, cẳng tay trơn và giày búp bê hồng cho chibi-me."""
    # 1. Torso: lấy phần áo polo cam từ crush, đổi thành hồng san hô, cắt phần quần từ eo trở xuống ghép váy xếp ly 4x supersample
    t0, _ = trim_rgba(crush_quads_rgba[0], pad=6)
    th, tw = t0.shape[:2]
    # Tìm ranh giới áo và quần (hàng ngang quanh 56% chiều cao torso là cạp quần jean tối)
    rgb0 = t0[..., :3].astype(np.int16)
    a0 = t0[..., 3] > 160
    # Hàng có pixel cam nhiều nhất kết thúc ở khoảng waist_y
    orange_row = ((rgb0[..., 0] > 180) & (rgb0[..., 2] < 110) & a0).sum(axis=1)
    orange_rows = np.nonzero(orange_row > tw * 0.25)[0]
    waist_y = int(orange_rows.max()) + 2 if len(orange_rows) else int(th * 0.56)

    blouse = recolor_warm_orange_to_coral_pink(t0[:waist_y, :].copy())
    # Vẽ chiếc nơ vàng kem (#FFE082) ngay dưới cổ áo trắng trên ảnh blouse bằng Pillow 4x supersample
    S = 4
    bl_h, bl_w = blouse.shape[:2]
    pil_bl = Image.fromarray(blouse, "RGBA")
    bow_layer = Image.new("RGBA", (bl_w * S, bl_h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(bow_layer)
    # Tìm tâm ngang và đáy cổ áo trắng
    white_collar = (blouse[..., 0] > 230) & (blouse[..., 1] > 230) & (blouse[..., 2] > 230) & (blouse[..., 3] > 200)
    ys_wc, xs_wc = np.nonzero(white_collar[:int(bl_h * 0.65), :])
    bcx = int(np.median(xs_wc) * S) if len(xs_wc) else (bl_w * S) // 2
    bcy = int((ys_wc.max() + 2) * S) if len(ys_wc) else int(bl_h * 0.34 * S)
    bow_span = int(tw * 0.145 * S)
    bow_h = int(tw * 0.085 * S)
    ink = (53, 32, 35, 255)
    bow_fill = (255, 224, 130, 255)
    bow_shade = (242, 189, 76, 255)
    lw = max(4, int(round(tw * 0.018 * S)))
    # Hai dải ruy-băng rủ xuống
    d.polygon([(bcx - 10, bcy + 6), (bcx - int(bow_span * 0.58), bcy + int(bow_h * 1.95)), (bcx - int(bow_span * 0.14), bcy + int(bow_h * 2.1)), (bcx - 2, bcy + 14)], fill=bow_shade, outline=ink, width=lw)
    d.polygon([(bcx + 10, bcy + 6), (bcx + int(bow_span * 0.58), bcy + int(bow_h * 1.95)), (bcx + int(bow_span * 0.14), bcy + int(bow_h * 2.1)), (bcx + 2, bcy + 14)], fill=bow_shade, outline=ink, width=lw)
    # Hai cánh nơ
    d.polygon([(bcx, bcy), (bcx - bow_span, bcy - bow_h), (bcx - int(bow_span * 1.06), bcy + bow_h), (bcx, bcy + int(bow_h * 0.3))], fill=bow_fill, outline=ink, width=lw)
    d.polygon([(bcx, bcy), (bcx + bow_span, bcy - bow_h), (bcx + int(bow_span * 1.06), bcy + bow_h), (bcx, bcy + int(bow_h * 0.3))], fill=bow_fill, outline=ink, width=lw)
    # Nút thắt giữa
    kr = int(bow_h * 0.42)
    d.ellipse([bcx - kr, bcy - kr, bcx + kr, bcy + kr], fill=bow_fill, outline=ink, width=lw)
    bow_small = bow_layer.resize((bl_w, bl_h), Image.Resampling.LANCZOS)
    pil_bl = Image.alpha_composite(pil_bl, bow_small)
    blouse_np = np.array(pil_bl)

    # Tìm chiều ngang chân áo hồng ở vùng eo để vẽ váy xếp ly navy khít eo
    waist_row = blouse_np[max(0, bl_h - 10):bl_h, :, 3] > 180
    xs_w = np.nonzero(waist_row)[1]
    wx0 = int(xs_w.min()) if len(xs_w) else int(tw * 0.16)
    wx1 = int(xs_w.max()) if len(xs_w) else int(tw * 0.84)
    w_mid = (wx0 + wx1) // 2
    w_half = (wx1 - wx0) // 2

    skirt_h = max(int(th * 0.38), th - waist_y + 12)
    full_h = bl_h + skirt_h - 6
    canvas_w = max(tw, int(w_half * 2.75) + 20)
    dx_bl = (canvas_w - bl_w) // 2
    cx_sk = (canvas_w // 2) * S

    skirt_hi = Image.new("RGBA", (canvas_w * S, full_h * S), (0, 0, 0, 0))
    ds = ImageDraw.Draw(skirt_hi)
    y_top = (bl_h - 8) * S
    y_bot = (full_h - 8) * S
    top_hw = int(w_half * 0.99 * S)
    bot_hw = int(w_half * 1.24 * S)
    sk_base = (41, 88, 130, 255)
    sk_dark = (27, 61, 92, 255)
    sk_hi = (59, 118, 168, 255)
    slw = max(6, int(round(tw * 0.024 * S)))

    # Thân váy chính
    poly = [
        (cx_sk - top_hw, y_top),
        (cx_sk + top_hw, y_top),
        (cx_sk + bot_hw, y_bot - 12),
        (cx_sk + int(bot_hw * 0.5), y_bot),
        (cx_sk, y_bot + 6),
        (cx_sk - int(bot_hw * 0.5), y_bot),
        (cx_sk - bot_hw, y_bot - 12),
    ]
    ds.polygon(poly, fill=sk_base, outline=ink, width=slw)
    # 4 mảng bóng nếp xếp ly xen kẽ & đường gấp ly mảnh
    pleat_fracs = [-0.62, -0.24, 0.24, 0.62]
    for pf in pleat_fracs:
        tx = cx_sk + int(pf * top_hw)
        bx = cx_sk + int(pf * bot_hw)
        pw_top = int(top_hw * 0.14)
        pw_bot = int(bot_hw * 0.16)
        ds.polygon([(tx, y_top + slw), (tx + pw_top, y_top + slw), (bx + pw_bot, y_bot - slw), (bx, y_bot - slw)], fill=sk_dark)
        ds.line([(tx, y_top + slw), (bx, y_bot - 6)], fill=ink, width=max(4, slw // 2))
    # Điểm nhấn sáng nhẹ mặt trước váy
    ds.polygon(
        [(cx_sk - int(top_hw * 0.14), y_top + 12), (cx_sk + int(top_hw * 0.14), y_top + 12), (cx_sk + int(bot_hw * 0.16), y_bot - 14), (cx_sk - int(bot_hw * 0.16), y_bot - 14)],
        fill=sk_hi,
    )
    # Cạp váy ngang
    ds.rounded_rectangle(
        [cx_sk - top_hw, y_top - 4, cx_sk + top_hw, y_top + int(skirt_h * 0.14 * S)],
        radius=8,
        fill=sk_dark,
        outline=ink,
        width=slw,
    )
    # Vẽ lại viền ngoài chân váy cho sắc nét
    ds.line(poly + [poly[0]], fill=ink, width=slw, joint="curve")

    skirt_lo = skirt_hi.resize((canvas_w, full_h), Image.Resampling.LANCZOS)
    # Đặt blouse lên trên cạp váy
    torso_canvas = Image.new("RGBA", (canvas_w, full_h), (0, 0, 0, 0))
    torso_canvas.alpha_composite(skirt_lo)
    torso_canvas.alpha_composite(Image.fromarray(blouse_np, "RGBA"), dest=(dx_bl, 0))
    torso_final, _ = trim_rgba(np.array(torso_canvas), pad=4)

    # 2. Tay áo hồng + viền bo vàng kem
    ua0, _ = trim_rgba(crush_quads_rgba[1], pad=4)
    ua_pink = recolor_warm_orange_to_coral_pink(ua0)
    # Nhuộm dải viền cuff trắng đáy tay áo sang vàng pastel nhẹ (#FFE082)
    uh = ua_pink.shape[0]
    a_u = ua_pink[..., 3] > 160
    white_cuff = a_u & (ua_pink[..., 0] > 215) & (ua_pink[..., 1] > 215) & (ua_pink[..., 2] > 215)
    yy_u = np.arange(uh)[:, None]
    cuff_mask = white_cuff & (yy_u > int(uh * 0.72))
    ua_pink[cuff_mask, 0] = 255
    ua_pink[cuff_mask, 1] = 224
    ua_pink[cuff_mask, 2] = 130
    ua_final = clean_limb_top_cap(ua_pink)

    # 3. Cẳng tay da sáng mượt
    fa0, _ = trim_rgba(boy_fa_rgba, pad=4)
    fa_final = clean_limb_top_cap(adjust_skin_tone(fa0, scale_v=1.02, scale_s=0.78, shift_r=6, shift_b=8))

    # 4. Chân + tất trắng + giày búp bê hồng san hô
    leg0, _ = trim_rgba(crush_quads_rgba[3], pad=4)
    leg_pink_shoe = recolor_warm_orange_to_coral_pink(leg0)
    leg_pink_shoe = adjust_skin_tone(leg_pink_shoe, scale_v=1.01, scale_s=0.9, shift_r=3, shift_b=2)
    leg_final = clean_limb_top_cap(leg_pink_shoe)

    return {
        "torso": torso_final,
        "ua": ua_final,
        "fa": fa_final,
        "leg": leg_final,
    }


def make_preview_image(pack_id: str, parts_dir: Path, meta: dict) -> Path:
    """Ghép thử toàn thân AI Chibi Pack ra ảnh preview 520x780 để kiểm tra trực quan khớp cổ/vai/váy/giày."""
    canvas = Image.new("RGBA", (540, 820), (248, 250, 252, 255))
    cx = 270

    def place_part(name: str, x: float, y: float, w: float, h: float, flip: bool = False):
        im = Image.open(parts_dir / f"{name}.png").convert("RGBA")
        if flip:
            im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        im_r = im.resize((max(4, int(round(w))), max(4, int(round(h)))), Image.Resampling.LANCZOS)
        canvas.alpha_composite(im_r, dest=(int(round(x)), int(round(y))))

    # Khớp theo chuẩn Chibi: đầu ~250px, thân áo ~150px, chân ~125px
    hip_y = 590
    torso_h = 165
    torso_w = torso_h * meta["torso"]["w"] / meta["torso"]["h"]
    leg_h = 128
    leg_w = leg_h * meta["leg"]["w"] / meta["leg"]["h"]
    # Legs
    place_part("leg", cx - 32 - leg_w * 0.5, hip_y - 14, leg_w, leg_h, False)
    place_part("leg", cx + 32 - leg_w * 0.5, hip_y - 14, leg_w, leg_h, True)
    # Torso
    place_part("torso", cx - torso_w * 0.5, hip_y - torso_h + 26, torso_w, torso_h, False)
    # Arms
    ua_h, fa_h = 62, 60
    ua_w = ua_h * meta["ua"]["w"] / meta["ua"]["h"]
    fa_w = fa_h * meta["fa"]["w"] / meta["fa"]["h"]
    sh_y = hip_y - torso_h + 36
    sh_x = torso_w * 0.44
    for sd in (-1, 1):
        place_part("fa", cx + sd * (sh_x + 6) - fa_w * 0.5, sh_y + ua_h - 10, fa_w, fa_h, sd < 0)
        place_part("ua", cx + sd * (sh_x + 4) - ua_w * 0.5, sh_y, ua_w, ua_h, sd < 0)
    # Head
    head_im = Image.open(parts_dir / "head_happy.png").convert("RGBA")
    hd_scale = 0.50
    hw = int(round(meta["head"]["w"] * hd_scale))
    hh = int(round(meta["head"]["h"] * hd_scale))
    head_r = head_im.resize((hw, hh), Image.Resampling.LANCZOS)
    chin_x = meta["head"]["chinX"] * hd_scale
    chin_y = meta["head"]["chinY"] * hd_scale
    head_anchor_y = sh_y + 12
    canvas.alpha_composite(head_r, dest=(int(round(cx - chin_x)), int(round(head_anchor_y - chin_y))))

    out_path = PREVIEW_DIR / f"{pack_id}-preview.png"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    return out_path


def process_pack(pack_id: str, heads_path: Path, parts_quads: dict[str, np.ndarray], cranium_bias: float = 0.0) -> dict:
    pdir = PUBLIC_PACKS / pack_id
    pdir.mkdir(parents=True, exist_ok=True)

    # 1. Heads (4 biểu cảm đồng bộ trên 560x560)
    head_raw_quads = [flood_remove_white_bg(q) for q in split_quadrants(imread_bgr(heads_path))]
    aligned_heads, chin_x, chin_y = align_four_heads(head_raw_quads, cranium_bias_right=cranium_bias)

    # Trim chung 4 đầu theo union bounding box để tiết kiệm pixel nhưng giữ chung hoàn toàn tọa độ chinX, chinY!
    union_alpha = np.zeros_like(aligned_heads[0][..., 3], dtype=bool)
    for h_img in aligned_heads:
        union_alpha |= (h_img[..., 3] > 20)
    ys, xs = np.nonzero(union_alpha)
    x0, y0 = max(0, int(xs.min()) - 8), max(0, int(ys.min()) - 8)
    x1, y1 = min(560, int(xs.max()) + 9), min(560, int(ys.max()) + 9)
    chin_x_t = float(chin_x - x0)
    chin_y_t = float(chin_y - y0)

    head_names = ["head_happy", "head_talk", "head_blink", "head_react"]
    cropped_heads = []
    for nm, h_img in zip(head_names, aligned_heads):
        cr = h_img[y0:y1, x0:x1].copy()
        cropped_heads.append(cr)
        imwrite_rgba(pdir / f"{nm}.png", cr)

    # 2. Parts
    part_meta = {}
    for pname in ("torso", "ua", "fa", "leg"):
        p_rgba, _ = trim_rgba(parts_quads[pname], pad=4)
        if pname in ("ua", "fa", "leg"):
            p_rgba = clean_limb_top_cap(p_rgba)
        imwrite_rgba(pdir / f"{pname}.png", p_rgba)
        part_meta[pname] = {"src": f"packs/{pack_id}/{pname}.png", "w": int(p_rgba.shape[1]), "h": int(p_rgba.shape[0])}

    hh, hw = cropped_heads[0].shape[:2]
    skin_col = sample_skin_color(cropped_heads[0], chin_x_t)
    shirt_col = sample_shirt_color(parts_quads["torso"])
    ink_col = sample_ink_color(cropped_heads[0])

    meta = {
        "id": pack_id,
        "skinColor": skin_col,
        "shirtColor": shirt_col,
        "inkColor": ink_col,
        "head": {
            "w": int(hw),
            "h": int(hh),
            "chinX": round(chin_x_t, 2),
            "chinY": round(chin_y_t, 2),
            "faces": {nm.replace("head_", ""): f"packs/{pack_id}/{nm}.png" for nm in head_names},
        },
        **part_meta,
    }
    prev = make_preview_image(pack_id, pdir, meta)
    print(f"[OK] {pack_id}: skin={skin_col}, shirt={shirt_col}, head={hw}x{hh} chin=({chin_x_t:.1f},{chin_y_t:.1f}) -> {prev.name}")
    return meta


def main() -> None:
    # Load & tách nền 4 sheet parts
    boy_raw = [flood_remove_white_bg(q) for q in split_quadrants(imread_bgr(ARTIFACTS / "chibi_ban_nam_parts_v3_1796553602297.jpg"))]
    gym_raw = [flood_remove_white_bg(q) for q in split_quadrants(imread_bgr(ARTIFACTS / "chibi_nam_gym_parts_1796553571797.jpg"))]
    crush_raw = [flood_remove_white_bg(q) for q in split_quadrants(imread_bgr(ARTIFACTS / "chibi_crush_parts_v3_1796553607411.jpg"))]

    # Xây parts cho chibi-me
    me_parts = build_girl_torso_and_parts(crush_raw, boy_raw[2])

    # Xây parts cho chibi-nam-gym (dùng forearm mượt từ boy_raw[2] chỉnh tông da ấm cho chuẩn & sạch gờ cổ tay)
    gym_fa_smooth = adjust_skin_tone(boy_raw[2], scale_v=0.95, scale_s=1.22, shift_r=4, shift_b=-8)
    # Làm sạch đáy tay áo gym (cắt nhẹ lỗ tối mặt trong dưới gấu tay)
    gym_ua_trim, _ = trim_rgba(gym_raw[1], pad=4)
    guh = gym_ua_trim.shape[0]
    gym_ua_trim = gym_ua_trim[:int(guh * 0.94), :].copy()
    gym_parts = {
        "torso": gym_raw[0],
        "ua": gym_ua_trim,
        "fa": gym_fa_smooth,
        "leg": gym_raw[3],
    }

    packs = {
        "chibi-me": process_pack(
            "chibi-me",
            ARTIFACTS / "chibi_heads_sheet_v2_1796553578962.jpg",
            me_parts,
            cranium_bias=0.0,
        ),
        "chibi-ban-nam": process_pack(
            "chibi-ban-nam",
            ARTIFACTS / "chibi_ban_nam_heads_1796553558081.jpg",
            {"torso": boy_raw[0], "ua": boy_raw[1], "fa": boy_raw[2], "leg": boy_raw[3]},
        ),
        "chibi-nam-gym": process_pack(
            "chibi-nam-gym",
            ARTIFACTS / "chibi_nam_gym_heads_1796553551154.jpg",
            gym_parts,
        ),
        "chibi-crush": process_pack(
            "chibi-crush",
            ARTIFACTS / "chibi_crush_heads_1796553555254.jpg",
            {"torso": crush_raw[0], "ua": crush_raw[1], "fa": crush_raw[2], "leg": crush_raw[3]},
        ),
    }

    META_OUT.write_text(json.dumps(packs, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Da ghi metadata:", META_OUT)


if __name__ == "__main__":
    main()
