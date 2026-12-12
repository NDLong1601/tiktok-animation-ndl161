---
name: video-giay-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách sách giấy pop-up 3D (Three.js + papercraft), món giấy bật lên và di chuyển khớp file voice, có phụ đề 1 dòng và hiệu ứng âm thanh, từ thư mục có voice + ảnh sản phẩm.
---

# Video giấy pop-up sản phẩm khớp voice

Đầu vào: một thư mục có **file voice** (wav/mp3/m4a) và **ảnh sản phẩm** (png/jpg/webp).
Đầu ra: `video-giay.mp4` 1080x1920, 30 fps, có phụ đề chạy chữ 1 dòng, hiệu ứng âm thanh và nhạc nền energetic, chép về thư mục đầu vào
(không ghi đè file có sẵn), kèm 2–3 ảnh xem trước.

Code ở repo `ndlong1601/tiktok-animation-ndl161`, thư mục `papercraft/` (đọc `papercraft/README.md`).
Nền tảng là [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT): bìa cứng in hoa văn dựng lên trên bản lề,
bóng mềm, ống kính tilt-shift. Mọi món giấy vẽ bằng code nên không cần API tạo ảnh. Bước bóc lời dùng chung với skill
`video-hoat-hinh-san-pham` (`pipeline/transcribe.py`).

## Quy trình

1. **Môi trường** (một lần): clone repo, `pip install sherpa-onnx numpy playwright`, cần `ffmpeg` và Chrome/Chromium.
   Three.js đã nằm sẵn ở `papercraft/kit/three/`, không cần CDN. Trong cloud không có GPU: đặt
   `PAPERCRAFT_SWIFTSHADER=1` và `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
2. **Dự án**: `projects/<ten-khong-dau>/` với `voice.wav` (đổi định dạng bằng ffmpeg nếu cần) và `product.png`.
3. **Bóc lời**: `python3 pipeline/transcribe.py projects/<ten>` -> `timeline.json`; sửa chính tả trường `w`.
   In ra từng từ kèm mốc giây để đặt cue: mọi mốc trong film.json lấy từ đây.
4. **Tách nền ảnh sản phẩm** thành PNG nền trong, cắt sát: ảnh nền trắng dùng ffmpeg `colorkey`; ảnh có nền rối (bong bóng, nước) thì vẽ polygon theo viền sản phẩm
   (xem thử bằng cách dán lên nền màu cam). Lưu `papercraft/films/<ten>/product-cut.png`.
5. **Tạo film**: chép `papercraft/films/awsooyor/index.html` sang `papercraft/films/<ten>/`, viết `film.json`
   (quy tắc bên dưới, mẫu đầy đủ ở `papercraft/films/awsooyor/film.json`).
6. **Xem thử** một ảnh mỗi cảnh, khổ nhỏ cho nhanh (khoảng 20 giây cho 12 ảnh):
   `python3 -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames --size 540x960 s01:time=2 s02:time=5.8 ...`
   Ghép thành contact sheet rồi xem: nhãn chữ không tràn mép, nhân vật và sản phẩm trong khung, món chưa tới lượt
   không lộ ra, không có thứ gì che mặt nhân vật. Sửa film.json và chụp lại (thường 2 vòng).
7. **Render** 1080x1920 có voice:
   `python3 -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames --size reel film:timeline=<độ dài>,30 --audio --music-wav projects/<ten>/voice.wav`
   Trên máy có GPU vài phút; trong cloud CPU khoảng 25–45 phút cho 33 giây (chạy nền bằng nohup, đợi file
   `frames/film.mp4`).
   **Chế độ nhanh** (mặc định khi Thuann nói "nhanh", "fast", hoặc cần nhiều video): thay lệnh trên bằng
   `python3 papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/film.mp4`
   (render 720x1280 chia 4 đoạn chạy song song, cắt ở ranh giới cảnh, phóng lại 1080x1920 có voice). Ảnh hơi mềm hơn
   chút, nhanh hơn khoảng 5 lần. Thêm `--fps 15` để nhanh gấp đôi nữa, chuyển động kiểu stop-motion.
   Ở chế độ nhanh bỏ vòng xem thử thứ hai ở bước 6 nếu vòng đầu không có lỗi rõ.
8. **Phụ đề 1 dòng**: `python3 papercraft/scripts/subtitles.py projects/<ten>/timeline.json sub.ass` rồi
   `ffmpeg -i .../frames/film.mp4 -vf "ass=sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy co-phu-de.mp4`.
9. **Hiệu ứng âm thanh**: `python3 papercraft/scripts/sfx.py papercraft/films/<ten>/film.json co-phu-de.mp4 video-giay.mp4`
   (whoosh khi chuyển cảnh, pop/ding/bubble/squish/drip/boing/cash/click... theo loại món bật lên, nhỏ hơn voice).
10. **Nhạc nền** (Thuann đã chọn bản energetic, âm lượng -11 dB): `python3 papercraft/scripts/music.py video-giay.mp4 video-giay-nhac.mp4` (mặc định
   `papercraft/kit/music/energetic.mp3`: lặp có crossfade cho đủ độ dài, nhỏ hơn khoảng 11 dB, tự hạ khi voice nói).
   Bản êm hơn: `--music papercraft/kit/music/melodic.mp3`. Chạy bước này sau cùng.
11. **Giao hàng** (ảnh bìa + thư mục chuẩn): `python3 papercraft/scripts/deliver.py papercraft/films/<ten>/film.json video-giay-nhac.mp4 projects/<ten>/timeline.json <thư mục đầu vào>/video-giay`
   tạo đúng cấu trúc sau, rồi gửi `anh-bia.jpg` và 1–2 ảnh xem trước cho Thuann:

```
<thư mục đầu vào>/video-giay/
  video-giay.mp4        1080x1920, 30 fps, H.264 + AAC (voice, phụ đề 1 dòng, SFX, nhạc nền)
  anh-bia.jpg           ảnh bìa 1080x1920: khung hình đẹp nhất + tiêu đề giấy cắt + chủ đề mùa/lễ/sale (cover TikTok)
  anh-bia/anh-bia-<chủ đề>.jpg  bìa thêm theo các chủ đề khác (khi có cover.themes hoặc --themes)
  xem-truoc/01..03.jpg  khung mở đầu, khung sản phẩm, khung kêu gọi mua
  kich-ban/film.json    kịch bản cảnh để dựng lại hoặc sửa
  kich-ban/loi-thoai.txt lời thoại kèm mốc giây
```

### Bìa theo mùa, ngày lễ, đợt sale

`deliver.py` vẽ bìa bằng `papercraft/scripts/cover.py`: khung hình + thẻ tiêu đề giấy cắt + dải ruy băng ghi dịp
+ dây treo món giấy theo chủ đề ở mép trên + cụm món giấy ở 2 góc dưới + huy hiệu ngôi sao (sale). Phần chữ nằm trong
vùng 3:4 giữa ảnh nên không bị cắt ở lưới trang cá nhân TikTok. `python3 papercraft/scripts/cover.py --list` xem danh sách.

| Nhóm | Chủ đề (`theme`) | Tự chọn khi đăng vào (theme `auto`) |
|---|---|---|
| Mùa | `xuan`, `he`, `thu`, `dong` | tháng 2–4, 5–7, 8–10, 11–1 khi không có dịp nào |
| Lễ | `tet` (lồng đèn, hoa mai, đồng xu), `valentine`, `8-3`, `30-4`, `1-6`, `trung-thu`, `20-10`, `halloween`, `noel` | 21 ngày trước Tết đến mùng 6; 14 ngày trước Trung thu; 5–12 ngày trước các lễ khác |
| Sale | `sale-1.1` … `sale-12.12` (ngày đôi), `black-friday`, `sale-luong-ve`, `flash-sale` | 3 ngày trước ngày đôi đến hết ngày; tuần Black Friday; ngày 15 và 23–25 hàng tháng |
| Trơn | `co-ban` | không bao giờ tự chọn |

Thứ tự ưu tiên của `auto`: ngày sale đôi, Black Friday, Tết, Trung thu, các lễ, lương về, rồi mùa. Ngày lấy theo giờ
Việt Nam hôm nay, hoặc `--date YYYY-MM-DD` nếu Thuann hẹn ngày đăng. Bảng ngày Tết và Trung thu âm lịch có sẵn đến 2030.

Trong film.json: `"cover": { "t": 16.6, "title": "Da sạch mịn", "sub": "Sữa rửa mặt AWSOOYOR", "theme": "auto",
"themes": ["tet", "sale-12.12"], "badge": "-30%" }`. `theme` là bìa chính, `themes` là bìa thêm để chọn,
`badge` là chữ trong ngôi sao (mặc định: ngày sale, hoặc SALE). Ghi đè khi chạy: `deliver.py ... --theme tet --themes he,thu`.
Làm lại bìa cho video có sẵn, không cần render lại:
`python3 papercraft/scripts/cover.py video-giay.mp4 anh-bia/ --t 16.6 --title "Da sạch mịn" --sub "..." --theme tet,valentine`.
Tiêu đề bìa vẫn là lợi ích chính của sản phẩm; chủ đề chỉ nằm ở ruy băng, màu và món trang trí.

## Chạy theo lô (1 sản phẩm, nhiều voice)

Thư mục đầu vào có 1 ảnh sản phẩm và nhiều file voice (tên bất kỳ). Mỗi voice ra 1 video, giao vào
`<thư mục đầu vào>/video-giay/<tên file voice>/` với cấu trúc như bước 11.

1. `python3 papercraft/scripts/batch.py prep <thư mục đầu vào> --name <ten>`: đổi từng voice sang
   `projects/<ten>-01..NN/voice.wav`, bóc lời ra `timeline.json`, tạo `papercraft/films/<ten>-NN/index.html`.
2. Tách nền sản phẩm **một lần** vào `papercraft/films/<ten>-01/product-cut.png` (bước render tự chép sang các video khác).
3. Viết `film.json` cho **từng** video theo timeline của nó (sửa chính tả trước). Mỗi video một kịch bản cảnh riêng:
   đổi thứ tự khu, nhân vật, món giấy, góc camera và tiêu đề bìa để các video không giống nhau; giữ cùng ảnh sản phẩm.
   Xem thử mỗi video một contact sheet nhỏ (bước 6) trước khi render cả lô.
4. `python3 papercraft/scripts/batch.py render <thư mục đầu vào> --name <ten> --fast [--theme auto] [--themes ...] [--date ...]`:
   render lần lượt từng video (chế độ nhanh, phụ đề, SFX, nhạc, bìa), ghi tiến độ vào `video-giay/batch-log.txt`.
   Bỏ qua video đã có, nên chạy lại là tiếp tục chỗ dừng. Trong cloud mỗi video 33 giây khoảng 7 phút ở `--fast`
   (`--fps 15` khoảng 4 phút); 5 video khoảng 35 phút, chạy nền bằng nohup và báo Thuann khi xong.
5. Chép cả thư mục `video-giay/` về máy Thuann và gửi bảng tóm tắt: tên voice, độ dài, chủ đề bìa, ảnh bìa từng video.

## Viết film.json

- **stations**: 3–5 "khu" cách nhau 20–40 đơn vị, mỗi khu một `kind`: `meadow` (cỏ hoa, cảnh đẹp/kết quả),
  `street` (đường phố, đi ra ngoài), `pool` (hồ nước, nơi sản phẩm xuất hiện), `room` (thảm tròn, góc trang điểm/sinh hoạt).
  Engine tự rải cây, bụi, hoa quanh mỗi khu và cho chúng bật lên ngay trước cảnh đầu tiên ở khu đó.
- **props**: món giấy đặt theo `at` + `dx`, `dz` (dz âm là xa camera, cao hơn trong khung). Loại có sẵn:
  `girl`/`boy` (mood: happy, glow, sad, oily, shy; `color` áo), `product` (`height` 8–8.5 cho cảnh chính, 3 cho bản nhỏ),
  `sun`, `moon`, `sparkle`, `bubble`, `foam`, `dirt`, `drop`, `heart`, `mirror`, `lipstick`, `compact`, `house`,
  `label` (chữ cắt giấy, chữ thường 1–4 từ), `badge` (ngôi sao, ví dụ "ƯU ĐÃI"), `cart` ("Bấm giỏ hàng"),
  cây cỏ: `bush`, `flowers`, `tree`, `tuft`, `rock`, `reeds`, `pot`. Cần món mới thì thêm hàm vẽ vào
  `papercraft/kit/film.js` (mục 4) theo cùng kiểu: outline + lớp giấy `P.layer`, chân có que gỗ.
- **events**: `{ "t": giây, "up": [id], "down": [id], "stagger": 0.1 }`. Món chỉ hiện khi `up`, biến mất sau khi
  `down` nằm xuống. Đặt `t` đúng mốc từ khóa: nói "sản phẩm này" thì product bật lên, "tạo bọt" thì foam,
  "lấy đi bụi bẩn" thì dirt chạy rồi `down`, "mềm ẩm" thì drop, "xấu hổ" thì đổi girl sad -> shy, "ưu đãi" thì badge,
  câu cuối thì cart.
- **moves**: `{ "id", "t", "dur", "from" hoặc "to": [dx, dz], "style": "walk" | "glide" | "hop", "height", "steps" }`.
  Nhân vật đi vào cảnh khi vừa bật lên (`from` lệch 2.5–5 đơn vị, dur 1.2–1.6), nhảy khi vui (`hop`, height 0.7–0.8).
  `from` quá xa thì nhân vật ra khỏi khung 9:16.
- **idle**: `{ "id": { "bob": 0.2–0.35, "hz": 0.5–0.9, "phase": số, "sway": 0.1–0.15 } }` cho bong bóng, giọt nước,
  ngôi sao, trái tim lơ lửng; sản phẩm và badge lắc nhẹ.
- **shots**: nối liền nhau (`start` cảnh sau = `end` cảnh trước), mỗi cảnh 2–4,5 giây theo câu (giấy cần khoảng 1 giây
  để bật lên và đứng yên nên không cắt nhanh như skill 2.5D). Mỗi cảnh một chuyển động camera: `dist` [đầu, cuối]
  (22–38), `azim` trong ±0.2 (các tấm giấy quay mặt về camera), `pitch` 32–42, `target` [dx, y, dz] hoặc [[đầu], [cuối]].
- **cover**: `{ "t": giây, "title": "2–4 từ", "sub": "tên sản phẩm", "theme": "auto" }` cho ảnh bìa (chủ đề: mục Bìa theo mùa): chọn mốc sản phẩm đứng giữa khung,
  nhân vật vui; title là lợi ích chính (in hoa tự động). Thiếu cover thì deliver.py lấy cảnh đầu có product.
- **light** + **lightTo**: `[[t, k], ...]` chuyển dần sang "night" hoặc "dusk" (ví dụ câu "mỗi ngày hai lần").

## Quy tắc khung hình 9:16

- Khung rộng chỉ khoảng 0,34 x khoảng cách camera (dist 25 thì rộng khoảng 8,5 đơn vị): đặt món quan trọng trong
  ±3 đơn vị quanh `target`.
- Nhãn chữ đặt **sau** nhân vật (`dz` -4 đến -6.5, `high` 3.4–5.2, `size` 0.8) và ngay giữa theo `target` của cảnh,
  nếu không sẽ tràn mép. Ở khu có sản phẩm cao giữa khung thì bỏ nhãn, để phụ đề nói thay.
- Phụ đề nằm ở y 0,665 (khoảng 1277 px): để vùng đó là nền giấy hoặc món thấp.
- Hai nhãn cùng cảnh thì `down` nhãn cũ trước khi `up` nhãn mới. Nhãn của khu sẽ quay lại sau thì `down` khi camera
  đang ở khu khác.
- Cảnh đầu là hook: nhân vật + nắng/lấp lánh + nhãn ngắn trong 1 giây đầu. Cảnh cuối là CTA: sản phẩm + badge + cart
  ở góc dưới trái (giỏ hàng TikTok nằm góc trái).
- Nội dung mỹ phẩm/TPCN trên TikTok: không hứa trị dứt điểm, không nói như thuốc.

## Lỗi đã gặp

- `capture.py` báo "page never became ready" trong cloud: thiếu `PAPERCRAFT_SWIFTSHADER=1` (WebGL phần mềm).
- Món chưa tới lượt hiện thành hình in phẳng trên nền: film.js đã ẩn props tới khi `up`; món dùng `fill` của khu thì không ẩn.
- Hàm vẽ truyền vào `P.layer(fn)` nhận `(g, P)`: đừng để tham số thứ hai của hàm vẽ là số (bọc `(g) => star(g)`).
- Phụ đề cần font có đủ dấu: dùng `papercraft/kit/fonts/BVPSub.ttf` qua `fontsdir`.
