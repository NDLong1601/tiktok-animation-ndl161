---
name: video-hoat-hinh-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách hoạt hình 2.5D, cảnh và hành động nhân vật khớp với file voice. Dùng khi người dùng đưa thư mục có voice + ảnh sản phẩm và muốn ra video hoạt hình.
---

# Video hoạt hình sản phẩm khớp voice

Đầu vào: một thư mục có **file voice** (wav/mp3/m4a) và **ảnh sản phẩm** (png/jpg/webp).
Đầu ra: `out/<ten>.mp4` 1080x1920, 30 fps, có phụ đề chạy chữ, chép về thư mục của người dùng.

Code nằm ở repo `ndlong1601/tiktok-animation-ndl161` (Remotion + Python). Nhân vật, bối cảnh, hiệu ứng đều vẽ bằng SVG trong code nên không cần API tạo ảnh và lần nào cũng giữ đúng một phong cách.

## Quy trình

1. **Chuẩn bị môi trường** (một lần): clone repo, `npm install`, `pip install sherpa-onnx numpy`, cần `ffmpeg`.
   Mô hình nhận dạng giọng nói tiếng Việt tự tải từ GitHub release của sherpa-onnx (~250 MB) ở lần chạy đầu.
2. **Tạo dự án**: `projects/<ten-khong-dau>/`, chép voice thành `voice.<ext>` và ảnh thành `product.png` (đổi webp sang png bằng ffmpeg).
   Xem ảnh sản phẩm để lấy màu thân và màu nhấn cho `productColors`.
3. **Bóc lời + mốc thời gian**: `python3 pipeline/transcribe.py projects/<ten>`.
   Ra `timeline.json` (từng từ có `s`/`e`, câu, đường biên độ giọng).
4. **Sửa lỗi nhận dạng**: đọc lời thoại in ra, sửa chính tả trong `timeline.json` (chỉ sửa trường `w`, giữ nguyên thời gian).
   Lỗi hay gặp: trong/trông, trang/chăng, tiếc/tiết, từ cuối bị cụt.
5. **Viết `shots.json`** (phần quan trọng nhất, xem quy tắc bên dưới).
6. **Xem thử**: `node scripts/render.mjs projects/<ten> --stills 1,5,9,...` rồi xem ảnh PNG trong `out/`.
   Kiểm tra: phụ đề không che mặt, nhãn chữ không tràn mép, nhân vật không bị bàn/bồn che mất mặt, hành động đúng nghĩa câu đang đọc.
7. **Render**: `node scripts/render.mjs projects/<ten>` (khoảng 1 phút cho 30 giây video).
8. **Giao hàng**: chép mp4 về thư mục đầu vào của người dùng (tên `video-hoat-hinh.mp4`, không ghi đè file có sẵn), gửi kèm vài khung hình xem trước.

## Quy tắc viết shots.json

- **Nhịp cắt**: mỗi cảnh 1–2,5 giây, bắt đầu đúng mốc `s` của từ mở đầu ý. 30 giây khoảng 18–22 cảnh. Cảnh nối tiếp không hở (`start` cảnh sau = `end` cảnh trước).
- **Hình minh hoạ đúng nghĩa đen câu đang đọc** (kiểu video Tất Tần Tật): nói "ra đường" thì cảnh `street`, "rửa mặt" thì `bathroom` + `wash` + `foam`, "xấu hổ" thì `closeup` + `shy`.
- **Cảnh đầu là hook**: `closeup` mặt nhân vật, có `glow`/`sparkle`/`sunrays` và nhãn chữ ngắn.
- **Trước / sau**: vấn đề dùng `oily: true` + `sad`/`worried`; sau khi dùng sản phẩm bỏ `oily`, thêm `glow`, `happy`, `sparkle`.
- **Sản phẩm**: khi lời nhắc "sản phẩm này / em này" thì cảnh `studio` + `product: {mode: "hero"}` + `bubbles` + `flash`. Nhân vật cầm sản phẩm bằng `pose: "hold"` hoặc `"give"`.
- **Giá / ưu đãi**: `badge: "ƯU ĐÃI"`. **Cảnh cuối là CTA**: `product: {mode: "card"}` + `fx: ["cart"]` + nhãn "bấm giỏ hàng" góc dưới trái (giỏ hàng TikTok nằm góc trái).
- **Nhãn chữ** (`label`): chữ thường, 1–4 từ, đặt `y` 0.12–0.2 (phía trên). Phụ đề nằm ở `y` 0.69 nên mặt nhân vật phải ở trên 0.6 hoặc dưới 0.8.
- **Camera**: luôn có `zoom` nhẹ (ví dụ `[1.0, 1.08]`), đổi chiều giữa các cảnh liền nhau; `panX` ±20–40 cho cảnh rộng.
- **Nhân vật**: khai báo một lần trong `characters` và dùng lại; tối đa 2–3 nhân vật một cảnh. Vị trí `x` 0.25–0.75, `y` 0.86–0.9 cho cảnh rộng; closeup dùng `y: 1.2, scale: 2.3, enter: "none"`.
- Chỉ dùng `talking: true` khi nhân vật đang nói trong truyện (nhép miệng theo voice); lời dẫn ngoài khung thì để mặc định.

## Từ vựng có sẵn

- `scene`: street, bedroom, bathroom, classroom, studio, closeup (dùng `tint` đổi màu nền cho studio/closeup)
- `pose`: idle, wave, point, hold, give, shy, wash, thumbs, cheer, think, sad, present
- `expr`: neutral, happy, sad, shy, surprised, smug, love, worried
- `fx`: dust, sparkle, sunrays, bubbles, foam, dirtAway, droplets, hearts, sunmoon, cart, flash, oilShine
- Nhân vật: `gender` female/male, `hair` long/bob/bun/short/spiky, `skin`, `hairColor`, `shirt`, `pants`, `glasses`

Cần bối cảnh, tư thế hay hiệu ứng mới thì thêm vào `src/scenes/Scenes.tsx`, `src/characters/Character.tsx`, `src/fx/Fx.tsx` theo đúng phong cách: khối phẳng low-poly hai tông màu, viền tối mảnh, ánh sáng ấm, hạt bụi.

## Hiệu ứng âm thanh

SFX tự gắn theo cảnh, không cần khai báo (tạo bằng `python3 pipeline/make_sfx.py` -> `public/sfx/`):
whoosh khi chuyển cảnh, pop khi hiện nhãn, twinkle (sparkle), shimmer (sunrays, da phát sáng), bubble, squish (foam),
swoosh_air (dirtAway), drip (droplets), boing (hearts), ding (sản phẩm hero, sunmoon), cash (badge), click (cart),
slide_down (shy), slide_up (surprised), sad (sad, kèn "wah wah").
Thêm tay: `"sfx": [{"name": "ding", "at": 0.3, "volume": 0.4}]` trong một shot. Tắt: `"noAutoSfx": true` cho shot, `"autoSfx": false` cho cả video, `"sfxVolume": 0.7` để giảm chung.
Muốn âm thật hơn: đặt file .wav cùng tên vào `public/sfx/` để thay.

## Lưu ý

- Voice dài 2 phút vẫn chạy được (nhận dạng chia đoạn 25 giây). Khoảng 60–80 cảnh.
- Muốn thêm nhạc nền: đặt file nhạc vào thư mục dự án, thêm `"music": "nhac.mp3", "musicVolume": 0.1` trong `shots.json`.
- Nội dung quảng cáo mỹ phẩm/TPCN trên TikTok: không hứa trị dứt điểm, không nói như thuốc.
