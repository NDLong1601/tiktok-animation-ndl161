# Quy trình tự động dựng video TikTok hoạt hình sản phẩm 2.5D (V2)

Đầu vào: thư mục có file voice (`wav`/`mp3`/`m4a`) + ảnh sản phẩm.
Đầu ra: `out/<ten>.mp4` (`1080×1920`, `30 fps`, chuẩn `-15 LUFS`, nhạc nền sidechain-ducking + SFX Mixkit thật), phụ đề `out/<ten>.srt` và ảnh bìa `out/<ten>-anh-bia.jpg`.

## Cài đặt một lần (Windows/Mac/Linux)
1. Cài Node.js 20+, Python 3.10+, `ffmpeg`.
2. Trong thư mục code: `npm install` và `pip install sherpa-onnx numpy pillow rembg`.

## Quy trình mỗi video
1. Tạo `projects/<ten-san-pham>/`, chép voice thành `voice.wav` (hoặc `.mp3`/`.m4a`), ảnh thành `product.png`.
2. `python pipeline/prepare_product.py projects/<ten>`: tách nền sạch tạo `product-cutout.png` + `product-sticker.png` *(hoặc để `render.mjs` tự chạy)*.
3. `python pipeline/transcribe.py projects/<ten>`: bóc lời + mốc thời gian từng từ -> `timeline.json`. Rà sửa lỗi chính tả ở trường `w`.
4. Sinh dàn nhân vật & phong cách mới đồng bộ không trùng 12 video gần nhất:
   `node scripts/character-generator.mjs --project <ten> --roles me:femaleLead,ban_nam:maleLead`
5. Viết `projects/<ten>/shots.json` theo chuẩn **Show, Don't Tell** (xen kẽ trung cảnh nhân vật với đặc tả cận tay `"scene": "bench"` như `pickup`, `squeezeFoam`, `wipeClean`, `moistureTouch`, `oilBlot`, `calendarCheck`, `priceTag`; kiểm tra bằng `node scripts/render.mjs projects/<ten> --check`). Chi tiết xem `.agents/skills/video-hoat-hinh-san-pham/SKILL.md`.
6. Xem thử ảnh tĩnh: `node scripts/render.mjs projects/<ten> --stills "0.6,5,12,31"` -> kiểm tra PNG trong `out/`.
7. Render trọn gói (MP4 + SRT + Ảnh bìa): `node scripts/render.mjs projects/<ten>`.
8. Tạo lại riêng ảnh bìa chuẩn `video-doc-san-pham` nếu đổi mùa/theme/tiêu đề: `python scripts/make_cover.py projects/<ten> --theme auto` (hoặc `mac-dinh`, `dong`, `noel`, `xuan`, `tet`, `he`, `thu`, `sale`).
