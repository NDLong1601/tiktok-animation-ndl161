# Video giấy pop-up 3D (papercraft Diorama V2, Three.js)

Skill dựng video TikTok 9:16 giới thiệu sản phẩm theo phong cách **sân khấu mô hình giấy pop-up 3D (Diorama V2)**: tường bao kiến trúc 3 mặt, sàn in hoa văn chi tiết, nhân vật giấy nhiều tấm có khớp tay/đầu gắn đinh tán đồng nhép miệng theo voice, cơ chế cơ khí pop-up 3D, ánh sáng kịch tính (`MOODS` + `H.lamp` + `P.glow`), hạt sống `paper-life.js`, bóng mềm PCSS và ống kính macro tilt-shift bokeh.

Nền tảng: [xikhar/papercraft](https://github.com/xikhar/papercraft) 0.7.0 (MIT, xem `LICENSE-papercraft`). Three.js r187 nằm sẵn ở `kit/three/` (không cần mạng).

## Cấu trúc

```
papercraft/
  kit/film.js            engine chính V2: đọc film.json (+ timeline.json), điều phối sân khấu, nhân vật, cơ chế, ánh sáng, camera
  kit/stages.js          sân khấu 3D có tường bao & sàn chi tiết (gym, date/street, hero/stage, workbench, room, clinic, pool, meadow)
  kit/puppet.js          nhân vật giấy 3D khớp động (thân, đầu, 2 cánh tay đinh tán đồng, nhép miệng theo env, đổi pose qua acts)
  kit/mechanisms.js      cơ chế pop-up 3D (pedestal xoay, gateBox mở cửa, barbell, pullupBar, callusHand, scourPad, scrubBrush, cushionStack, stretchRig, banner)
  kit/fonts/BVPSub.ttf   font phụ đề tiếng Việt (Be Vietnam Pro 900)
  scripts/capture.py     chụp ảnh xem thử (time=) và xuất MP4 (timeline=) qua WebCodecs GPU, trộn tiếng giấy + voice
  scripts/fast.py        render song song đa đoạn: tự chọn 1080x1920 trên GPU (720p trên CPU) và giữ tiếng lật giấy PaperSound
  scripts/validate_film.py kiểm tra tự động film.json (liên tục cảnh, tham chiếu đạo cụ, vùng an toàn 9:16) trước khi render
  scripts/subtitles.py   timeline.json -> phụ đề ASS karaoke 1 dòng cố định chuẩn safe-zone (y=0.665, chống chữ lẻ)
  scripts/sfx.py         film.json -> hiệu ứng âm thanh (public/sfx) khớp chuyển cảnh, rèm quét, pháo giấy và hành động
  scripts/music.py       nhạc nền kit/music/*.mp3: lặp crossfade, sidechain ducking khi voice nói
  scripts/cover.py       ảnh bìa TikTok 1080x1920 chuẩn vùng lưới 3:4 (giữ mẫu Chibi + bia-mua mặc định) theo chủ đề mùa/lễ/sale
  scripts/batch.py       chạy theo lô: 1 ảnh sản phẩm + nhiều voice -> mỗi voice 1 video
  scripts/deliver.py     đóng gói thư mục giao hàng chuẩn: video-giay.mp4, anh-bia.jpg, xem-truoc/, kich-ban/
```

## Chạy nhanh một dự án

```powershell
$env:PYTHONUTF8 = '1'
python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json --timeline projects/<ten>/timeline.json
python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/review --size 540x960 s01:time=1.5 s02:time=4.8
python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/film.mp4 --fps 30
python papercraft/scripts/subtitles.py projects/<ten>/timeline.json papercraft/films/<ten>/frames/sub.ass --style pill
ffmpeg -y -i papercraft/films/<ten>/frames/film.mp4 -vf "ass=papercraft/films/<ten>/frames/sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy papercraft/films/<ten>/frames/co-phu-de.mp4
python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/co-phu-de.mp4 papercraft/films/<ten>/frames/sfx.mp4
python papercraft/scripts/music.py papercraft/films/<ten>/frames/sfx.mp4 papercraft/films/<ten>/frames/nhac.mp4
python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/nhac.mp4 projects/<ten>/timeline.json <thu-muc-giao>/video-giay
```
