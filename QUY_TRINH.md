# Quy trình tự động dựng video TikTok hoạt hình sản phẩm 2.5D

Đầu vào: thư mục có file voice (`wav`/`mp3`/`m4a`) + ảnh sản phẩm. Đầu ra: video `9:16` (`1080×1920`, `30 fps`), phụ đề chạy chữ, hiệu ứng âm thanh và nút kêu gọi bấm giỏ hàng chuẩn vùng an toàn TikTok.

## Cài đặt một lần (Windows/Mac/Linux)
1. Cài Node.js 20+, Python 3.10+, `ffmpeg`.
2. Trong thư mục code: `npm install` và `pip install sherpa-onnx numpy`.

## Quy trình mỗi video
1. Tạo `projects/<ten-san-pham>/`, chép voice thành `voice.wav` (hoặc `.mp3`/`.m4a`), ảnh thành `product.png` (`ffmpeg -i anh.webp product.png`).
2. `python pipeline/transcribe.py projects/<ten>` (macOS/Linux dùng `python3`): bóc lời + mốc thời gian từng từ -> `timeline.json`. Sửa lỗi chính tả trong trường `w` nếu có.
3. Sinh dàn nhân vật & phong cách mới không trùng 12 video gần nhất:
   `node scripts/character-generator.mjs --project <ten> --roles me:femaleLead,ban_nam:maleLead`
   *(Hỗ trợ 12 phong cách nét vẽ, 30 dáng người cao/thấp/gầy/béo/cơ bắp/trẻ em, biến đổi hình thể mượt `morphFrom` -> `build`, và 8 bộ thư viện × 30 loại mặt/mắt/tóc/áo/quần/phụ kiện/giày)*.
4. Viết `projects/<ten>/shots.json`: danh sách cảnh khớp từng câu (48 tư thế tay co giãn 2.5D + 30 dáng bàn tay 21 khớp + chuẩn vùng an toàn TikTok trong `.agents/skills/video-hoat-hinh-san-pham/SKILL.md`, mẫu ở `projects/awsooyor-sua-rua-mat/shots.json`).
5. Xem thử ảnh tĩnh: `node scripts/render.mjs projects/<ten> --stills "0.6,5,12,31"` -> ảnh PNG trong `out/`.
6. Render video: `node scripts/render.mjs projects/<ten>` -> `out/<ten>.mp4`.
7. Mở Xưởng Nhân Vật 30×8 & Thư Viện Động Tác trực tiếp trên trình duyệt qua `thu-vien-dong-tac.html` (`npm run build:web` để build lại khi cập nhật code), hoặc chạy Remotion Studio (`npm run studio`).

## Tuỳ chỉnh
- Đổi nhanh 1 nhân vật sang diện mạo mới không trùng lịch sử: `node scripts/character-generator.mjs --swap <id> --project projects/<ten>`.
- Nhạc nền: thêm file nhạc vào thư mục dự án, ghi `"music": "nhac.mp3", "musicVolume": 0.1` trong `shots.json`.
- SFX: tự gắn theo cảnh; thay bằng âm thật bằng cách đặt file `.wav` cùng tên vào `public/sfx/`.
