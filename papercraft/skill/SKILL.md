---
name: video-giay-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách sân khấu mô hình giấy pop-up 3D (Three.js + papercraft Diorama V2), có tường kiến trúc 3 mặt, nhân vật giấy khớp động nhép miệng theo voice, cơ chế pop-up cơ khí 3D, ánh sáng kịch tính + hạt bokeh, phụ đề pill 1 dòng cố định chuẩn vùng an toàn TikTok (không chữ lẻ) và tiếng lật giấy thật, từ thư mục có voice + ảnh sản phẩm.
---

# Video giấy pop-up sản phẩm khớp voice (Diorama V2)

Đầu vào: một thư mục có **file voice** (wav/mp3/m4a) và **ảnh sản phẩm** (png/jpg/webp).
Đầu ra: `video-giay.mp4` 1080x1920, 30 fps, có phụ đề pill chạy chữ 1 dòng, tiếng lật giấy `PaperSound`, hiệu ứng âm thanh và nhạc nền energetic ducking, chép về thư mục đầu vào (không ghi đè file có sẵn), kèm ảnh bìa TikTok 3:4 và 2–3 ảnh xem trước.

Code ở repo `ndlong1601/tiktok-animation-ndl161` (`C:/Users/PC/Videos/tiktok-animation-ndl161`), thư mục `papercraft/` (đọc `papercraft/README.md`).
Nền tảng là [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT) nâng cấp lên **Diorama V2** (`kit/stages.js`, `kit/puppet.js`, `kit/mechanisms.js`, `kit/film.js`): sân khấu 3D có tường bao & sàn họa tiết, nhân vật giấy nhiều tấm có khớp vai/cổ đinh tán đồng nhép miệng theo `env`, bục trưng bày xoay đa tầng, ánh sáng kịch tính (`MOODS` + `H.lamp` + `P.glow`) và hạt không khí `paper-life.js`. Xem các mẫu prompt tại `references/PROMPT-MAU.md` và `references/FAST-PATH.md`.

## Quy trình

1. **Môi trường** (một lần): clone repo, `pip install sherpa-onnx numpy playwright pillow`, cần `ffmpeg` và Chrome/Chromium.
   Ưu tiên môi trường ảo `C:/Users/PC/.codex/venvs/video-giay-san-pham/Scripts/python.exe` trên Windows (đặt `$env:PYTHONUTF8 = '1'`). Trong cloud không có GPU: đặt `PAPERCRAFT_SWIFTSHADER=1` và `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
2. **Dự án**: `projects/<ten-khong-dau>/` với `voice.wav` (chuẩn hóa bằng ffmpeg nếu cần) và `product.png`.
3. **Bóc lời**: `python pipeline/transcribe.py projects/<ten>` -> `timeline.json` (có `words`, `lines`, và mảng biên độ giọng `env` 30 fps để nhân vật nhép miệng); sửa chính tả trường `w`.
4. **Tách nền ảnh sản phẩm** thành PNG nền trong sạch, cắt sát (bỏ logo/watermark góc nếu có): có thể dùng `rembg` / `pipeline/prepare_product.py` hoặc tách mặt nạ alpha sạch. Có thể tách thêm ảnh chi tiết (mặt trước / mặt lòng bàn tay / kết cấu) thành các file PNG phụ trong `papercraft/films/<ten>/`. Lưu ảnh chính ở `papercraft/films/<ten>/product-cut.png`.
5. **Tạo film**: chép `papercraft/films/awsooyor/index.html` sang `papercraft/films/<ten>/`, viết `film.json` theo chuẩn **Diorama V2** bên dưới và chạy kiểm tra tự động:
   `python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json --timeline projects/<ten>/timeline.json`
6. **Xem thử** một ảnh mỗi cảnh, khổ nhỏ cho nhanh:
   `python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/review --size 540x960 s01:time=1.5 s02:time=4.8 ...`
   Ghép contact sheet kiểm tra: sân khấu kín nền, ánh sáng có chiều sâu, biển chữ không tràn mép, sản phẩm rõ nét, không có vật che mặt nhân vật.
7. **Render 1080x1920 + tiếng lật giấy + voice**:
   - **Khuyến nghị (Song song đa luồng, tự nhận diện GPU RTX để xuất thẳng `1080x1920` sắc nét kèm tiếng giấy `PaperSound`)**:
     `python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/film.mp4 --fps 30`
   - Hoặc render đơn luồng qua `capture.py`:
     `python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames --size reel film:timeline=<độ dài>,30 --audio --music-wav projects/<ten>/voice.wav`
8. **Phụ đề 1 dòng cố định chuẩn Safe Zone (`pill`, không chữ lẻ)**:
   `python papercraft/scripts/subtitles.py projects/<ten>/timeline.json papercraft/films/<ten>/frames/sub.ass --style pill`
   rồi burn-in bằng đường dẫn tương đối (tránh lỗi dấu `:` ổ đĩa trên Windows):
   `ffmpeg -y -i papercraft/films/<ten>/frames/film.mp4 -vf "ass=papercraft/films/<ten>/frames/sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy papercraft/films/<ten>/frames/co-phu-de.mp4`
9. **Hiệu ứng âm thanh**:
   `python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/co-phu-de.mp4 papercraft/films/<ten>/frames/sfx.mp4`
10. **Nhạc nền** (mặc định `energetic.mp3` ở `-11 dB` có sidechain ducking dưới giọng đọc):
    `python papercraft/scripts/music.py papercraft/films/<ten>/frames/sfx.mp4 papercraft/films/<ten>/frames/video-giay-nhac.mp4`
11. **Giao hàng** (ảnh bìa + thư mục chuẩn):
    `python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/video-giay-nhac.mp4 projects/<ten>/timeline.json <thư mục đầu vào>/video-giay`

```
<thư mục đầu vào>/video-giay/
  video-giay.mp4        1080x1920, 30 fps, H.264 + AAC (voice, tiếng lật giấy, phụ đề pill 1 dòng, SFX, nhạc nền)
  anh-bia.jpg           ảnh bìa 1080x1920 chuẩn vùng lưới 3:4 TikTok
  xem-truoc/01..03.jpg  khung mở đầu, khung sản phẩm, khung kêu gọi mua
  kich-ban/film.json    kịch bản cảnh để dựng lại hoặc sửa
  kich-ban/loi-thoai.txt lời thoại kèm mốc giây
```

### Bìa theo mùa, ngày lễ, đợt sale & Hook hai dòng

- `deliver.py` gọi `papercraft/scripts/cover.py` tạo poster bìa 1080x1920 khóa gọn chữ + nhân vật + sticker sản phẩm trong khung 3:4 (`y = 240..1680`), **luôn giữ nguyên mẫu bìa Chibi + khung `bia-mua` truyền thống (`style: "chibi"`)** — không đặt `cover.style: "papercraft"` và không truyền `--cover-style papercraft` / `--allow-papercraft`. Xem danh sách chủ đề bằng `python papercraft/scripts/cover.py --list`.
- Viết `cover.title` gồm **dòng dẫn ngắn ở trên** + `\n` + **cụm nhấn lớn ở dưới** (ví dụ `"Tay chai như bàn chải\nNgại nắm tay Crush?"`), `cover.sub` là tên sản phẩm.

## Viết `film.json` chuẩn Diorama V2

- **timeline**: đường dẫn tương đối tới `timeline.json` (ví dụ `"../../../projects/<ten>/timeline.json"`) để nhân vật tự nhép miệng và gật đầu theo biên độ giọng `env`.
- **stations**: 3–5 sân khấu cách nhau `>= 26` đơn vị để tường 3D không chồng nhau, hỗ trợ `"time": "day" | "night"` để chọn vật liệu và nguồn đèn điểm theo buổi. Các `kind` dựng sẵn tường bao + sàn họa tiết + đèn `H.lamp`:
  - `gym`: mặc định ban ngày tươi sáng (sàn thảm xanh xám sáng viền gỗ mật + gương phản chiếu trời xanh + cửa sổ nắng tràn để làm bật sản phẩm màu tối; đặt `"time": "night"` nếu cần phòng tập tối đèn ấm).
  - `date` / `street`: quảng trường lát đá đồng tâm, 2 lớp dãy nhà phố/café gần–xa có cửa sổ phát sáng bokeh, vũng sáng ấm hắt từ cửa nhà ra mặt đá, dây đèn bóng tròn treo ngang phố và đèn đường 3D rọi xuống.
  - `workbench` / `closeup`: bàn kỹ thuật gỗ sáng kẻ ô bản vẽ + bảng treo pegboard gỗ mật cho cảnh đặc tả cấu tạo sản phẩm ("Show, Don't Tell").
  - `hero` / `stage`: sân khấu lễ hội kem-vàng-đỏ san hô rạng rỡ, tường phù điêu vòm sáng, rèm đỏ tươi 2 bên và 4 cột trụ vàng cho màn ra mắt sản phẩm & chốt đơn.
  - `room` / `bedroom` / `clinic` / `bathroom` / `pool` / `meadow`: phòng sàn gỗ xương cá + cửa sổ phát sáng, phòng khám, hồ nước, đồng cỏ đồi nhiều lớp.
- **props**: đặt theo `at` + `dx`, `dz`, tùy chọn `dy` (độ cao đặt trên bục, ví dụ `dy: 1.68` khi đứng trên `pedestal`).
  - **Nhân vật khớp động** (`girl`, `boy`): tách rời thân, đầu, 2 cánh tay gắn đinh tán đồng; có `role` (`"gymer" | "casual" | "date" | "doctor"`), `mood` (`"happy" | "sad" | "pain" | "shock" | "shy" | "oily" | "glow"`), `pose` (`"idle" | "talk" | "lift" | "inspectHand" | "reachR" | "reachL" | "recoil" | "shy" | "presentR" | "presentL" | "cheer" | "flex" | "pointDown"`), `gloves: true` (đeo găng tập hở ngón) và `holdL`/`holdR: "dumbbell" | "glove" | "none"` (cầm trực tiếp đạo cụ trên tay, có thể đổi giữa cảnh qua `acts`).
  - **Cơ chế cơ khí 3D có sẵn**:
    - `pedestal`: bục trưng bày bát giác 2 tầng + vòng răng cưa xoay dưới chân + vòng hào quang mặt trời xoay phía sau sản phẩm (`dy: 1.68` cho sản phẩm đứng trên đỉnh).
    - `gateBox`: cổng hộp đôi có bản lề tự mở toang hai cánh tại `openAt` giây để lộ sản phẩm bên trong.
    - `barbell`: đòn tạ 3D có giá đỡ và 6 bánh tạ ghép chéo `crossCard` (`cold: true` cho thanh tạ thép lạnh).
    - `pullupBar`: khung xà đơn 3D chịu lực.
    - `callusHand`: bàn tay giấy phóng đại nhiều lớp (`mode: "callus"` vết chai sần lởm chởm hoặc `mode: "blister"` vết phồng rộp đỏ phát sáng).
    - `scourPad`: miếng cước rửa bát 3D 2 lớp mút vàng + lưới nhám xanh gai góc.
    - `scrubBrush`: bàn chải gỗ 3 hàng lông cứng rung lắc 3D.
    - `cushionStack`: mô hình cắt lớp 3 tầng đệm da lộn + tổ ong chống trượt tự tách mở theo trục Z để khoe độ dày êm.
    - `stretchRig`: hệ 4 mũi tên co giãn 4 chiều phập phồng kèm dải gió thoáng khí lượn qua.
    - `crossOut`: dấu gạch chéo đỏ 3D `✕` đóng lên vết đau/thói quen xấu.
    - `banner` / `label` (dùng `"Dòng 1|Dòng 2"` để tạo bảng phù điêu gắn 4 đinh tán đồng), `badge` (`"stick": false` để bỏ que cắm), `cart` (`"stick": false, "pointer": "downLeft"` để tạo bảng CTA gọn đặt trước mặt bục trưng bày, chỉ hướng giỏ hàng góc dưới trái mà không đụng dòng phụ đề), `product` (hỗ trợ nhiều ảnh chi tiết qua `prop.image`), `sun`, `moon`, `sparkle`, `bubble`, `foam`, `dirt`, `drop`, `heart`, `house`.
- **acts**: `[{ "id": "boyDate", "t": 6.8, "pose": "recoil", "mood": "shock", "dur": 0.25 }]` — đổi tư thế tay và biểu cảm nhân vật mượt ngay giữa cảnh theo đúng từ khóa trong lời thoại!
- **wipes**: `[{ "t": 5.2, "dur": 0.55, "dir": 1 }]` — tấm rèm sóng giấy cắt quét ngang qua ống kính khi chuyển chương lớn.
- **bursts** & **atmosphere**:
  - `"atmosphere": { "moteCount": 48, "moteGlow": 1.2, "fallers": true, "fallerCut": "petal" }`
  - `"bursts": [{ "t": 16.0, "at": "hero", "dy": 3.8, "count": 40 }]` — bắn pháo giấy / ngôi sao 3D từ `paper-life.js` khi mở hộp sản phẩm hoặc bật ưu đãi.
- **shots**: nối kín từ `0` đến `duration`, mỗi cảnh `1.8–3.8` giây. Hạ góc máy `pitch` xuống **`18–27°`** để nhìn ngang tầm sân khấu thấy rõ tường hậu cảnh + bokeh đèn, mở `azim` tới `±0.48` để khoe khối 3D; dùng `"punch": 2.2` ở đầu cảnh hook/ra mắt sản phẩm và `"shake": 0.45, "shakeAt": giây` ở khoảnh khắc giật mình/va chạm; mỗi cảnh chọn ánh sáng theo buổi qua `"mood": "dayBright" | "benchDay" | "heroBright" | "warmGolden" | "cozyNight"` (ban ngày tươi sáng ~`145–170/255`; ban đêm `cozyNight` ánh trăng xanh mát đọc rõ nhân vật kết hợp đèn nhà & đèn phố vàng ấm tạo chiều sâu).

## Quy tắc khung hình 9:16 & Vùng an toàn TikTok

- Khung ngang rộng khoảng `0.34 × dist` (ở `dist = 24` rộng ~`8.2` đơn vị): đặt nhân vật và cơ chế chính trong `±2.8` đơn vị quanh `target`.
- Đặt `banner`/`label` tiết chế (`3–4` mốc đinh cho toàn phim để khung hình thở như phim kể chuyện) ở phía sau cao (`dz: -3.8..-5.8`, `high: 4.6..5.6`) ngay trục `target.x` để không tràn mép trái/phải và không che mặt nhân vật.
- Phụ đề `pill` khóa cố định **1 vị trí duy nhất** suốt video tại `y = 0.665` (`cy = 1277 px`, hộp `1230..1324 px`, ngang `198..882 px`), ép cứng 1 dòng (`\q2`) và chia cụm tối ưu 2–5 từ chống chữ lẻ; tránh hoàn toàn hàng nút tim/comment bên phải (`x > 885 px`) và cụm UI đáy/giỏ hàng TikTok (`y > 1400 px`). Đặt thẻ `cart` ở mặt trước-trái bục (`dy ≈ 1.48, dz ≈ 2.35, scale ≈ 0.56`) để nằm thoáng phía trên dòng phụ đề cố định.
- Nội dung mỹ phẩm/TPCN/dụng cụ tập: mô tả đúng trải nghiệm hỗ trợ thực tế, không cam kết phóng đại sai sự thật.
