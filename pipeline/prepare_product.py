#!/usr/bin/env python3
"""Tách nền ảnh sản phẩm (product.png) thành ảnh PNG trong suốt sạch & sticker viền trắng.

Cách dùng:
    python pipeline/prepare_product.py projects/<ten> [--force]
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageFilter


def has_meaningful_alpha(im: Image.Image) -> bool:
    if im.mode != "RGBA":
        return False
    a = np.asarray(im.getchannel("A"))
    transparent_ratio = float((a < 16).sum()) / max(1, a.size)
    return 0.08 <= transparent_ratio <= 0.96


def clean_cutout(rgba: Image.Image) -> Image.Image:
    """Làm gọn viền răng cưa/viền trắng đục quanh ảnh tách nền rồi crop sát vật thể."""
    arr = np.asarray(rgba).astype(np.float32)
    alpha = arr[..., 3]

    # Bỏ các điểm nhiễu alpha cực yếu ở nền
    alpha[alpha < 24] = 0.0
    rgba_clean = rgba.copy()
    rgba_clean.putalpha(Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)))

    # Làm mượt nhẹ rìa để bỏ viền xám/trắng gắt sau rembg
    a_img = rgba_clean.getchannel("A")
    eroded = a_img.filter(ImageFilter.MinFilter(3))
    soft_edge = eroded.filter(ImageFilter.GaussianBlur(0.8))
    new_a = ImageChops.darker(a_img, soft_edge)
    rgba_clean.putalpha(new_a)

    bbox = rgba_clean.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(rgba_clean.width, bbox[2] + pad)
        y1 = min(rgba_clean.height, bbox[3] + pad)
        rgba_clean = rgba_clean.crop((x0, y0, x1, y1))

    # Chuẩn hóa kích thước tối đa 900px để Remotion load nhanh & nét
    rgba_clean.thumbnail((900, 900), Image.LANCZOS)
    return rgba_clean


def make_sticker(cutout: Image.Image, border_px: int = 14) -> Image.Image:
    """Tạo sticker viền trắng + bóng đổ mềm cho ảnh bìa hoặc card."""
    pad = border_px + 28
    canvas = Image.new("RGBA", (cutout.width + pad * 2, cutout.height + pad * 2), (0, 0, 0, 0))
    canvas.alpha_composite(cutout, (pad, pad))

    a = canvas.getchannel("A")
    outline_mask = a.filter(ImageFilter.MaxFilter(border_px * 2 + 1))

    # Bóng đổ mềm
    sh_alpha = outline_mask.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.42))
    sh = Image.new("RGBA", canvas.size, (15, 23, 42, 0))
    sh.putalpha(ImageChops.offset(sh_alpha, 6, 12))

    # Viền trắng đặc kiểu sticker
    white = Image.new("RGBA", canvas.size, (255, 255, 255, 0))
    white.putalpha(outline_mask)

    out = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    out.alpha_composite(sh)
    out.alpha_composite(white)
    out.alpha_composite(canvas)
    bbox = out.getbbox()
    return out.crop(bbox) if bbox else out


def process_project(proj_dir: Path, force: bool = False) -> tuple[Path, Path]:
    src = proj_dir / "product.png"
    if not src.is_file():
        raise FileNotFoundError(f"Không thấy {src}")
    cut_path = proj_dir / "product-cutout.png"
    stk_path = proj_dir / "product-sticker.png"

    if not force and cut_path.is_file() and stk_path.is_file():
        if cut_path.stat().st_mtime >= src.stat().st_mtime:
            return cut_path, stk_path

    with Image.open(src) as im:
        rgba = im.convert("RGBA")

    if not has_meaningful_alpha(rgba):
        from rembg import remove

        removed = remove(rgba)
        if not isinstance(removed, Image.Image):
            import io

            removed = Image.open(io.BytesIO(removed)).convert("RGBA")
        rgba = removed.convert("RGBA")

    cutout = clean_cutout(rgba)
    cutout.save(cut_path)

    sticker = make_sticker(cutout)
    sticker.save(stk_path)
    print(f"Cutout : {cut_path} ({cutout.width}x{cutout.height})")
    print(f"Sticker: {stk_path} ({sticker.width}x{sticker.height})")
    return cut_path, stk_path


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("project", help="Thư mục dự án (ví dụ: projects/awsooyor-sua-rua-mat-v2)")
    ap.add_argument("--force", action="store_true", help="Tách nền lại dù đã có product-cutout.png")
    args = ap.parse_args()
    process_project(Path(args.project).resolve(), force=args.force)


if __name__ == "__main__":
    main()
