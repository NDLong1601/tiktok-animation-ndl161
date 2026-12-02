# Quy trình tự động dựng video TikTok hoạt hình sản phẩm

Đầu vào: thư mục có file voice (wav/mp3) + ảnh sản phẩm. Đầu ra: video 9:16 1080x1920, có phụ đề, hiệu ứng âm thanh.

## Cài đặt một lần (Windows/Mac/Linux)
1. Cài Node.js 20+, Python 3.10+, ffmpeg.
2. Giải nén `tiktok-animation-ndl161-source.zip` (hoặc clone repo `ndlong1601/tiktok-animation-ndl161`, nhánh `main`).
3. Trong thư mục code: `npm install` và `pip install sherpa-onnx numpy`.

## Mỗi video
1. Tạo `projects/<ten-san-pham>/`, chép voice thành `voice.wav`, ảnh thành `product.png` (`ffmpeg -i anh.webp product.png`).
2. `python3 pipeline/transcribe.py projects/<ten>`: bóc lời + mốc thời gian từng từ -> `timeline.json`. Sửa lỗi chính tả trong trường `w` nếu có.
3. Viết `projects/<ten>/shots.json`: danh sách cảnh khớp từng câu (quy tắc trong SKILL.md, mẫu ở `projects/awsooyor-sua-rua-mat/shots.json`). Với Claude: chỉ cần gọi skill "video-hoat-hinh-san-pham" và đưa đường dẫn thư mục.
4. Xem thử: `node scripts/render.mjs projects/<ten> --stills 1,5,9` -> ảnh trong `out/`.
5. Render: `node scripts/render.mjs projects/<ten>` -> `out/<ten>.mp4`.
6. Chỉnh tay trực quan: `node scripts/render.mjs projects/<ten> --prepare` rồi `npm run studio`.

## Tuỳ chỉnh
- Nhạc nền: thêm file nhạc vào thư mục dự án, ghi `"music": "nhac.mp3", "musicVolume": 0.1` trong shots.json.
- SFX: tự gắn theo cảnh; thay bằng âm thật bằng cách đặt file .wav cùng tên vào `public/sfx/`.
- Nhân vật / bối cảnh / hiệu ứng mới: `src/characters/`, `src/scenes/`, `src/fx/`.
