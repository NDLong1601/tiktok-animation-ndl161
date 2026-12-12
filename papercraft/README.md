# Video giấy pop-up (papercraft, Three.js)

Skill thứ hai của repo: video TikTok 9:16 giới thiệu sản phẩm theo phong cách **sách giấy pop-up** (bìa cứng in hoa văn,
dựng lên trên bản lề, bóng mềm, ống kính tilt-shift), khớp với file voice. Dùng chung bước bóc lời
`pipeline/transcribe.py` với skill hoạt hình 2.5D.

Nền tảng: [xikhar/papercraft](https://github.com/xikhar/papercraft) 0.7.0 (MIT, xem `LICENSE-papercraft`).
`kit/harness.js`, `kit/lib/`, `kit/examples/`, `scripts/capture.py`, `scripts/measure.py` là bản chép của repo đó;
`capture.py` có 2 sửa nhỏ để chạy trong cloud không có GPU (biến môi trường `PAPERCRAFT_SWIFTSHADER=1`, chờ trang
bằng evaluate thay vì rAF). Three.js r187 nằm sẵn ở `kit/three/` (không cần mạng).

## Cấu trúc

```
papercraft/
  kit/film.js            engine: đọc film.json, dựng thế giới, thư viện món giấy, cue theo giây, camera, ánh sáng
  kit/fonts/BVPSub.ttf   font phụ đề (Be Vietnam Pro 900, đủ dấu tiếng Việt)
  scripts/capture.py     chụp ảnh xem thử (time=) và xuất MP4 (timeline=), trộn voice
  scripts/subtitles.py   timeline.json -> phụ đề ASS chạy chữ, 1 dòng
  scripts/music.py       nhạc nền kit/music/*.mp3: lặp crossfade, hạ khi voice nói
  scripts/sfx.py         film.json -> hiệu ứng âm thanh (public/sfx) trộn dưới voice
  scripts/fast.py        chế độ nhanh: render 720p 4 đoạn song song, phóng lại 1080x1920
  scripts/cover.py       ảnh bìa theo chủ đề: 4 mùa, lễ Việt Nam, ngày sale (cover.py --list)
  scripts/batch.py       chạy theo lô: 1 ảnh sản phẩm + nhiều voice -> mỗi voice 1 video
  scripts/deliver.py     thư mục giao hàng: video-giay.mp4, anh-bia.jpg, xem-truoc/, kich-ban/
  films/<ten>/           index.html (chép từ films/awsooyor), film.json, ảnh sản phẩm đã tách nền
```

## film.json

- `stations`: các "khu" trên trang giấy, mỗi khu một kiểu nền: `meadow` (cỏ hoa), `street` (đường phố),
  `pool` (hồ nước, hợp mỹ phẩm), `room` (thảm tròn, góc trang điểm). Engine tự rải cây, bụi, hoa quanh khu.
- `props`: món giấy đặt tương đối với khu (`at`, `dx`, `dz`; dz âm là xa camera). Loại có sẵn:
  `girl`/`boy` (mood: happy, glow, sad, oily, shy), `product` (ảnh PNG nền trong), `sun`, `moon`, `sparkle`,
  `bubble`, `foam`, `dirt`, `drop`, `heart`, `mirror`, `lipstick`, `compact`, `house`, `label` (chữ cắt giấy),
  `badge` (ngôi sao ƯU ĐÃI), `cart` (bấm giỏ hàng), và cây/bụi: `bush`, `flowers`, `tree`, `tuft`, `rock`, `reeds`, `pot`.
- `events`: `{ "t": giây, "up": [id...], "down": [id...] }` đặt đúng mốc từ khóa trong `timeline.json`.
  Món chỉ xuất hiện khi được `up`, và biến mất sau khi `down` nằm xuống.
- `shots`: mỗi cảnh một khu và một chuyển động camera (`dist`, `azim`, `pitch`, `target` có thể là [đầu, cuối]).
  Giữ `azim` trong khoảng ±0.2 (các tấm bìa quay mặt về +z).
- `moves`: `{ "id", "t", "dur", "from": [dx, dz] hoặc "to": [dx, dz], "style": "walk" | "glide" | "hop" }`:
  nhân vật đi bộ (nhún theo bước), trượt, nhảy; `from` là đi vào từ chỗ khác về vị trí gốc.
- `idle`: `{ "id": { "bob": độ cao, "hz": nhịp, "sway": góc lắc } }`: bong bóng, giọt nước lơ lửng, sản phẩm lắc nhẹ.
- `cover`: `{ "t": giây, "title": "2–4 từ", "sub": "tên sản phẩm" }` cho ảnh bìa (deliver.py).
- `light` + `lightTo`: chuyển sáng ngày sang tối theo mốc giây (ví dụ "mỗi ngày hai lần").

## Chạy

```bash
# ảnh xem thử từng cảnh (nhanh, khổ nhỏ)
python papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames --size 540x960 s01:time=2 s02:time=5.8
# video 1080x1920 có voice
python papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames --size reel film:timeline=<giây>,30 --audio --music-wav projects/<ten>/voice.wav
# hoặc chế độ nhanh (khoảng 5 lần nhanh hơn, ảnh hơi mềm hơn)
python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/film.mp4
# phụ đề
python papercraft/scripts/subtitles.py projects/<ten>/timeline.json sub.ass
ffmpeg -i papercraft/films/<ten>/frames/film.mp4 -vf "ass=sub.ass:fontsdir=papercraft/kit/fonts" -c:a copy co-phu-de.mp4
# hiệu ứng âm thanh theo film.json (whoosh khi chuyển cảnh, pop/ding/bubble... khi món giấy bật lên)
python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json co-phu-de.mp4 video-giay.mp4
# nhạc nền (mặc định energetic, hoặc --music papercraft/kit/music/melodic.mp3)
python papercraft/scripts/music.py video-giay.mp4 video-giay-nhac.mp4
# thư mục giao hàng + ảnh bìa
python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json video-giay-nhac.mp4 projects/<ten>/timeline.json <thư mục đầu vào>/video-giay
```

Trong cloud (không GPU) đặt `PAPERCRAFT_SWIFTSHADER=1` và `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`;
render khoảng 2,5 giây mỗi khung 1080x1920. Trên máy có card đồ họa thì nhanh hơn nhiều.
