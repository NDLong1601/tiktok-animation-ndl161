---
name: video-hoat-hinh-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách hoạt hình Chibi 2.5D dễ thương (Kho 56 nghề nghiệp & phong cách thuộc 6 nhóm ngành xoay vòng không trùng 12 video gần nhất, thư viện 30×8 mặt-mắt-tóc đa lớp, 48 động tác tay co giãn 2.5D, bàn tay Edge-Wrap Grip kẹp mép sản phẩm tách nền lộ sạch 100% nhãn, cảnh đặc tả Show Don't Tell bench, Motion Graphics tiết chế, nhạc nền sidechain-ducking, SFX Mixkit thật, phụ đề 1 dòng karaoke, xuất SRT & poster ảnh bìa TikTok 3:4). Dùng khi người dùng đưa thư mục có voice + ảnh sản phẩm và muốn ra video hoạt hình.
---

# Video hoạt hình sản phẩm 2.5D khớp voice (Chuẩn TikTok 9:16 V2)

Đầu vào: một thư mục có **file voice** (`wav`/`mp3`/`m4a`) và **ảnh sản phẩm** (`png`/`jpg`/`webp`).
Đầu ra đầy đủ:
- `out/<ten>.mp4` (`1080×1920`, `30 fps`, đã chuẩn hóa âm lượng `-15 LUFS`, kèm nhạc nền sidechain-ducking và SFX Mixkit thật)
- `out/<ten>-anh-bia.jpg` (poster bìa TikTok `1080×1920` chuẩn vùng lưới `3:4`)
- `out/<ten>.srt` (phụ đề đồng bộ)

Mã nguồn nằm tại `C:/Users/PC/Videos/tiktok-animation-ndl161` (Remotion + Python + FFmpeg). Toàn bộ nhân vật, trang phục, đạo cụ, bối cảnh, chuyển cảnh và Motion Graphics được dựng bằng SVG trong code nên tốc độ render nhanh (~1 phút/video 30 giây).

Chi tiết 240 thành phần nhân vật & mẫu JSON kịch bản xem tại: `references/bo-thu-vien-nhan-vat-30x8.md`.

---

## Quy trình thực hiện (9 bước)

1. **Chuẩn bị môi trường** (một lần): `npm install`, `pip install sherpa-onnx numpy pillow rembg`, cần `ffmpeg`.
2. **Tạo dự án & Tách nền sản phẩm**:
   - Tạo `projects/<ten-khong-dau>/`, chép voice thành `voice.<ext>` và ảnh sản phẩm thành `product.png`.
   - Chạy tách nền sản phẩm (hoặc để `render.mjs` tự gọi):
     ```bash
     python pipeline/prepare_product.py projects/<ten>
     ```
     Sinh ra `product-cutout.png` (ảnh trong suốt sạch để nhân vật **cầm trực tiếp giữa 5 ngón tay** và trưng bày trên bệ đỡ không viền vuông trắng thô) và `product-sticker.png` (sticker viền trắng dùng cho ảnh bìa). Quan sát ảnh sản phẩm để chọn cặp màu `[thân, nhấn]` cho `productColors`.
3. **Bóc lời + mốc thời gian từng từ**:
   ```bash
   python pipeline/transcribe.py projects/<ten>
   ```
   *(Trên macOS/Linux dùng `python3`)*. Kết quả sinh ra `timeline.json` (từng từ có `s`/`e`, câu `lines`, đường biên độ giọng `env` để nhép miệng).
4. **Sửa lỗi chính tả nhận dạng**: đọc lời thoại in ra, chỉ sửa trường `"w"` trong `timeline.json` (giữ nguyên mốc thời gian `s`, `e`). Lưu ý các lỗi hay gặp: *trong/trông, trang/chăng, tiếc/tiết, từ cuối câu bị cụt*.
5. **Sinh dàn nhân vật & phong cách đồng bộ (BẮT BUỘC chống trùng 12 video gần nhất)**:
   - Mỗi video **sử dụng 1 `visualStyle` thống nhất cho TẤT CẢ nhân vật trong cùng video** (tuyệt đối không pha trộn nhiều `artStyle` lệch nét trong cùng 1 cảnh) và **dàn nhân vật không trùng với 12 video gần nhất**.
   - Chạy bộ sinh nhân vật tự động trước khi viết `shots.json`:
     ```bash
     node scripts/character-generator.mjs --list-professions
     node scripts/character-generator.mjs --project <ten> --roles me:beauty_blogger,bs:doctor_female
     # Hoặc truyền tên nhóm ngành để tự bốc nghề nghiệp chưa dùng trong 12 video gần nhất:
     node scripts/character-generator.mjs --project <ten> --roles me:genz,bs:medical,sep:office
     ```
   - **Kho 56 Nghề Nghiệp & Phong Cách Nhân Vật Chibi Dễ Thương** (`src/characters/professions.json`, có thể khai báo trực tiếp `"profession": "<id>"` trong `shots.json`):
     - **Y tế & Chuyên gia (`medical` — 10)**: `doctor_female`, `doctor_male`, `dermatologist`, `pharmacist_female`, `pharmacist_male`, `spa_specialist`, `senior_doctor`, `dentist`, `nutritionist`, `nurse`
     - **Gen-Z, KOL & Sinh viên (`genz` — 12)**: `genz_hoodie_male`, `genz_hoodie_female`, `beauty_blogger`, `k_idol_female`, `uni_student_male`, `uni_student_female`, `skincare_girl`, `tech_reviewer`, `streetwear_male`, `y2k_girl`, `cafe_muse_female`, `campus_ace_male`
     - **Công sở & Doanh nhân (`office` — 10)**: `ceo_male`, `office_manager_female`, `office_lady`, `sales_executive_male`, `it_engineer`, `hr_specialist`, `finance_advisor`, `mc_host_female`, `startup_founder`, `accountant_female`
     - **Thể thao & Vận động (`sport` — 8)**: `gym_coach_male`, `yoga_instructor`, `runner_male`, `gymer_female`, `basketball_teen`, `tennis_girl`, `outdoor_trekker`, `dance_coach`
     - **Gia đình, Đầu bếp & Trung niên (`family` — 8)**: `new_mom`, `homemaker_apron`, `chef_male`, `chef_female`, `warm_dad`, `elegant_middle_aged_female`, `calm_middle_aged_male`, `kind_grandma`
     - **Đời sống, Dịch vụ & Bán hàng (`service` — 8)**: `shipper_driver`, `technician_male`, `cosmetics_advisor`, `barista`, `boutique_owner`, `hair_stylist`, `supermarket_staff`, `local_artisan`
     - **Vai diễn biến đổi hình thể đặc biệt**: `heightMale`, `heightFemale`, `weightLossFemale`, `weightLossMale`, `weightGainMale`, `weightGainFemale`, `gymMale`, `gymFemale`, `kidBoy`, `kidGirl`
   - Đổi nhanh 1 nhân vật bất kỳ: `node scripts/character-generator.mjs --swap <id_nhan_vat> --project projects/<ten>`
   - Kiểm tra lịch sử 12 video: `node scripts/character-generator.mjs --history`
6. **Viết `projects/<ten>/shots.json`** theo quy tắc **Show, Don't Tell**, nhịp cắt 3 nhịp, Motion Graphics tiết chế, chuyển cảnh, nhạc nền, cấu hình bìa và vùng an toàn TikTok bên dưới. Chạy kiểm tra kịch bản ngay sau khi viết:
   ```bash
   node scripts/render.mjs projects/<ten> --check
   ```
7. **Kết xuất ảnh tĩnh kiểm tra bố cục**:
   ```bash
   node scripts/render.mjs projects/<ten> --stills "0.6,5,12,20,31"
   ```
   Mở các file PNG trong `out/` để kiểm tra thực tế: mặt nhân vật không bị che bởi bàn/bồn hay FX (`foam`/`sunrays`), phụ đề 1 dòng gọn không đè cổ/miệng, nhãn & MG không chạm mép, sản phẩm trên tay/bệ rõ nét, cụm giỏ hàng cuối thoáng sạch.
8. **Render video MP4 + SRT + Ảnh bìa poster tự động**:
   ```bash
   node scripts/render.mjs projects/<ten>
   ```
   Lệnh tự động:
   - Tách nền `product-cutout.png` & đồng bộ `visualStyle` nếu cần.
   - Render video Remotion `1080×1920`, `30 fps`.
   - Hậu kỳ FFmpeg chuẩn hóa âm lượng `-15 LUFS` (hỗ trợ `--speed 1.08` nếu muốn nhịp nhanh hơn).
   - Xuất phụ đề `out/<ten>.srt`.
   - Gọi `scripts/make_cover.py` tạo ảnh bìa `out/<ten>-anh-bia.jpg` từ still sạch không phụ đề (`--hide-captions`).
   *(Tạo lại riêng ảnh bìa nếu muốn đổi chủ đề/tiêu đề: `python scripts/make_cover.py projects/<ten> --theme sale --badge "DEAL\nHOT"`).*
9. **Bàn giao**: gửi/chép `out/<ten>.mp4`, `out/<ten>-anh-bia.jpg`, `out/<ten>.srt` về thư mục người dùng và đính kèm các khung xem trước.

---

## Quy tắc dàn dựng `shots.json` & Vùng An Toàn TikTok 9:16

### 1. Nguyên tắc "Show, Don't Tell" & Hệ góc đặc tả `scene: "bench"`
- **Ba câu hỏi bắt buộc cho mỗi shot**: trong `note` của từng cảnh phải trả lời rõ **Ai làm gì → Chạm vào vật nào → Kết quả thấy được trên hình là gì**. Tắt tiếng xem hình vẫn phải hiểu câu chuyện, tuyệt đối không dựng thành chuỗi nhân vật đứng giữa khung giơ tay đọc thoại cạnh chữ giải thích.
- **Công thức chẻ 3 nhịp cho câu dài / tính năng chính**:
  1. **Trung/Toàn cảnh hành động** (`wide` / `medium`, nhân vật tương tác hoặc đưa sản phẩm),
  2. **Đặc tả mặt bàn / cận bàn tay (`"scene": "bench"`)** cho thấy biến đổi vật lý `0 → 1` ngay trước mắt,
  3. **Cận mặt phản ứng (`"scene": "closeup"`)** thể hiện cảm xúc kết quả.
- **Đa dạng cỡ cảnh**: không lặp 3 shot cùng cỡ cảnh liên tiếp; mỗi `15 giây` bắt buộc có ít nhất `1 shot` đặc tả `"scene": "bench"`.
- **8 thao tác cận tay `bench` dựng sẵn** (tự đồng bộ màu da, tay áo và nét vẽ từ `actorId`, kết hợp `productCutout` thật):
  ```json
  { "start": 23.04, "end": 25.6, "scene": "bench", "transition": "zoomPop", "bench": { "action": "wipeClean", "actorId": "me" } }
  ```
  - `pickup`: bàn tay vươn tới nắm sản phẩm thật đang đặt trên bàn và nhấc lên đón sáng.
  - `squeezeFoam`: tay phải bóp ngược sản phẩm vào lòng bàn tay trái, đánh bọt bông xốp nở to dần `0 → 1`.
  - `wipeClean` *(chuẩn Sh8)*: tay cầm bông tẩy trang kèm bọt quệt ngang qua vùng da, cuốn sạch vệt phấn/son/dầu bẩn ngay theo mép bông.
  - `moistureTouch`: ngón tay ấn kiểm chứng độ đàn hồi căng mọng nảy giọt ẩm của da, đặt cạnh ô da khô căng bị gạch bỏ.
  - `oilBlot`: áp giấy thấm dầu lên vùng da bóng nhờn trong gương, vết dầu vàng loang đậm trên tờ giấy.
  - `calendarCheck`: sản phẩm đặt cạnh lịch bàn `Sáng ☀️ / Tối 🌙`, tay cầm bút tích dấu `✓` đủ 2 lần mỗi ngày.
  - `priceTag`: sản phẩm đặt cạnh thẻ giá treo đang hạ từ mức cũ gạch đỏ xuống mức ưu đãi hời (`propLabel`).
  - `pourFilter`: mô phỏng tinh chất sạch đi qua màng lọc giữ lại tạp chất.

### 2. Nhịp cắt, Chuyển cảnh & Cầm sản phẩm thật
- **Nhịp cắt**: mỗi cảnh dài `1.0 – 2.5 giây` (trung bình `≤ 3.0s`), bắt đầu khớp mốc `s` của từ mở ý (`start` cảnh sau = `end` cảnh trước, không hở đen). Video 30–33 giây có khoảng `18–22 cảnh`.
- **Chuyển cảnh nhẹ & Nhịp máy (`transition`, `punch`, `shake`)**:
  - `transition`: `"none" | "slideLeft" | "slideRight" | "pushUp" | "zoomPop" | "wipeLeft"` — chuyển mượt 5 frame bằng transform thuần (không dùng blur nặng nên không chậm render).
  - `punch`: `true` (hoặc `0.06`) zoom nảy đầu shot ở câu hook / lúc giơ sản phẩm.
  - `shake`: `true` (hoặc `12`) rung nhẹ đầu shot khi giật mình, xấu hổ hoặc gặp vấn đề.
- **Cầm trực tiếp sản phẩm tách nền theo chuẩn giải phẫu `Edge-Wrap Grip`**: `render.mjs` tự đọc kích thước thật của `product-cutout.png` để tính `productAspect = width / height`. Trên cả tay nhân vật toàn thân lẫn cảnh đặc tả `bench`, lòng/mu bàn tay luôn nằm **khuất phía sau sản phẩm**, mặt nhãn trước **lộ sạch 100%** (tuyệt đối không có ngón tay đè ngang giữa thân chai/hộp), phía trước chỉ lộ 4 đầu ngón tay vòng ôm rìa xa (`14%–18%` bề ngang) đối xứng với ngón cái kẹp rìa gần (`useRealProduct: true`, đặt `false` ở actor nào chỉ muốn cầm cốc/vector).
- **Chế độ trưng bày `product`**:
  - `"mode": "hero"` hoặc `"pedestal"`: hiển thị sản phẩm tách nền lơ lửng trên bệ tỏa sáng pastel (thay cho khung vuông trắng).
  - `"mode": "card"`: hiển thị sản phẩm tách nền đổ bóng nổi ở góc thoáng (rất hợp cảnh CTA cuối).

### 3. Motion Graphics tiết chế nhấn ý chính (`shot.mg`)
Chỉ dùng `mg` cho **con số, nhãn trỏ đối tượng, hoặc từ khóa chốt đắt giá** (`1–4 từ`, tối đa 1–2 cụm/cảnh, banner `chu` không vượt quá `50%` tổng số shot; đặt ở `y = 0.14..0.28` tránh mặt và phụ đề):
- `chu`: dải banner chữ nổi nghiêng `-2.5°` theo `tone` (`"pain"` đỏ, `"solution"` xanh, `"neutral"` vàng). Ví dụ: `{ "kind": "chu", "text": "DA BÓNG DẦU", "tone": "pain", "x": 0.5, "y": 0.16 }`.
- `so`: số đếm nảy kèm tia nổ (`from -> to`, `suffix: "%"`/`"X"`, `sub`). Ví dụ: `{ "kind": "so", "from": 0, "to": 2, "suffix": " LẦN", "sub": "SÁNG & TỐI", "tone": "solution", "x": 0.5, "y": 0.22 }`.
- `nhan`: chấm tròn + đường gấp khúc vẽ tới tọa độ `(ax, ay)` chỉ thẳng vào vấn đề/sản phẩm (`x, y` là vị trí thẻ chữ).
- `tem`: tem đóng dấu (`"SẠCH SÂU"`, `"MỀM ẨM"`, `"ƯU ĐÃI"`).
- `gach`: dấu gạch chéo đỏ ✕ gạch bỏ thói quen sai.
- `soSanh`: 2 cột so sánh nhanh (`cols: [{ "label": "CŨ", "value": 30, "unit": "%" }, { "label": "MỚI", "value": 95, "unit": "%" }]`).

### 3. Phụ đề 1 dòng, Nhạc nền Sidechain, Chế độ nhân vật & Ảnh bìa trong `shots.json`
- **3 Chế độ kết xuất nhân vật (`characterMode`)**:
  - `"sticker"` *(Chibi Sticker SVG)*: vector thuần tốc độ cao, tay búp măng mũm mĩm + kẹp mép `Edge-Wrap`, mái tóc 2-pass liền khối không vạch ngang tai.
  - `"aiPack"` *(Chibi AI PNG Pack)*: gắn các gói nhân vật minh họa AI (`"packId": "chibi-me" | "chibi-ban-nam" | "chibi-nam-gym" | "chibi-crush"` từ `public/packs/` & `pipeline/build_chibi_packs.py`) lên khung xương IK 2.5D và nhép miệng/chớp mắt động.
  - `"hybrid"` *(Kết hợp AI + SVG)*: nhân vật chính có `"packId"` dùng AI PNG Pack, các vai phụ còn lại tự dựng bằng Chibi Sticker SVG đồng bộ viền `#352023`.
- **Phụ đề 1 dòng Karaoke (`captions`)**:
  ```json
  "captions": { "enabled": true, "style": "pill", "maxWords": 5, "maxChars": 24, "y": 0.705, "highlight": "#FFE14D" }
  ```
  `style: "pill"` (mặc định mới) đặt chữ trên thanh bo góc gọn một dòng, tự co kích thước chống rớt 2 dòng che mặt/cổ, từ đang đọc nhô lên và sáng màu nhấn. *(Vẫn hỗ trợ `"style": "outline"` nếu muốn chữ viền đen)*. Ở cảnh cuối `fx: ["cart"]`, phụ đề tự nâng lên `y = 0.255` (giữa banner đầu và sản phẩm/nhân vật).
- **Nhạc nền tự động kèm Sidechain Ducking**:
  - Mặc định `musicAuto` bật (`true`) -> tự phát `public/music/relaxed.mp3` (hoặc đặt `"musicPreset": "upbeat"` cho video năng lượng/gym, hoặc `"music": "ten-file.mp3"` riêng trong thư mục dự án).
  - Nhạc nền tự động hạ xuống mức nền êm (~`-14 dB` so với giọng) trước khi chữ đọc `0.14s` và tăng nhẹ mượt ở khoảng nghỉ giữa các câu. Có thể chỉnh `"musicVolume": 0.32` hoặc tắt bằng `"musicAuto": false`.
- **Cấu hình Ảnh bìa (`cover` — chuẩn `bia_doc` của `video-doc-san-pham`)**:
  ```json
  "cover": { "line1": "DA PHÁT SÁNG?", "line2": "BÍ QUYẾT TỪ BẠN NAM", "theme": "auto", "badge": "XEM\nNGAY", "stillTime": 0.75 }
  ```
  Dùng font `Baloo2-ExtraBold.ttf`, khung trang trí mùa trong `assets/bia-mua/`, tem răng cưa 22 đỉnh, mũi tên vuốt cong bóng 3x và sticker viền trắng tách nền từ `product-cutout.png`. Các `theme` hỗ trợ: `auto` (mặc định tự chọn chủ đề theo ngày), `mac-dinh` (nền tối + thẻ đỏ kinh điển), `dong`, `noel`, `xuan`, `tet`, `he`, `thu`, `sale`. Toàn bộ chữ, sticker và mũi tên nằm gọn trong vùng `y = 240..1680` (lưới 3:4 của profile TikTok).

### 4. Chuẩn Vùng An Toàn TikTok (`1080×1920`)
- **Thanh đỉnh**: `y < 0.09` (`0..175px`)
- **Cột nút tương tác bên phải**: `x > 0.80` (`870..1080px`), `y = 0.44..0.93`
- **Cụm thông tin đáy & Giỏ hàng thật**: `y > 0.74` (`1410..1920px`)
- **Tọa độ nhân vật chuẩn**:
  - Cảnh rộng (`street`, `cafe`, `office`, `gym`, `livingRoom`, `bedroom`): `x: 0.27..0.72`, `y: 0.86..0.90`, `scale: 0.92..1.12`.
  - Cảnh có bàn/bồn tiền cảnh (`bathroom`, `classroom`): `y: 0.92..0.96`, `scale: 1.04..1.22`.
  - Cảnh cận mặt (`closeup`): Nữ `x: 0.5, y: 1.13, scale: 1.76, enter: "none"`; Nam `x: 0.5, y: 1.18, scale: 1.72, enter: "none"`.
  - Cảnh CTA cuối (`cart`): `product: { "mode": "card", "x": 0.44, "y": 0.21, "scale": 1.08 }`, actor `{ "x": 0.69, "y": 0.75, "scale": 0.82, "pose": "pointDown" }`, `fx: ["bubbles", "cart"]`, `label: { "text": "bấm giỏ hàng", "x": 0.24, "y": 0.58 }`.

---

## Từ điển Mã Thành Phần & Hành Động

### 1. Phong cách nét vẽ Video (`visualStyle` — 12 loại, khóa đồng bộ cả video)
`webtoon`, `anime`, `pastel`, `pop`, `storybook`, `sleek`, `idolGlow`, `cozyCream`, `freshMint`, `vividComic`, `sunsetPeach`, `luxuryChic`

### 2. Thư viện 30 loại × 8 thành phần nhân vật (`CharDef`)
- **`bodyBuild` (30 dáng)**: `femalePetite`, `femaleShort`, `femaleBalanced`, `femaleTall`, `femaleModelTall`, `femaleSkinny`, `femaleSlim`, `femaleHourglass`, `femaleCurvy`, `femalePear`, `femaleChubby`, `femalePlus`, `femaleFit`, `femaleAthletic` · `maleShort`, `maleCompact`, `maleBalanced`, `maleTall`, `maleGiant`, `maleSkinny`, `maleLean`, `maleFit`, `maleAthletic`, `maleMuscular`, `maleBodybuilder`, `maleChubby`, `maleDadBod` · `childToddler`, `childBalanced`, `teenGrowing` *(hỗ trợ `morphFrom` -> `build` biến đổi trực tiếp)*.
- **Chi tiết 30 `faceStyle`, `eyeStyle`, `hair`, `topStyle`, `bottomStyle`, `accessory`, `shoeStyle`**: xem `references/bo-thu-vien-nhan-vat-30x8.md`.

### 3. Động tác, Bàn tay, Bối cảnh & Hiệu ứng
- **`pose` (48 động tác)**: `pickup`, `hold`, `give`, `inspectItem`, `spray`, `dropper`, `squeeze`, `openJar`, `apply`, `pat`, `applyLip`, `smellProduct`, `mirrorCheck`, `washHair`, `wash`, `checkFace`, `drink`, `holdBox`, `takePill`, `readBook`, `scratchHead`, `tired`, `walk`, `run`, `jump`, `bow`, `confident`, `crossed`, `pointDown`, `clap`, `phone`, `shrug`, `heart`, `peace`, `ok`, `count`, `stop`, `whisper`, `idle`, `wave`, `point`, `shy`, `thumbs`, `present`, `cheer`, `celebrate`, `think`, `sad`.
- **`handL` / `handR` (30 dáng 21 khớp)**: `relaxed`, `open`, `splay`, `fist`, `point`, `thumbsUp`, `peace`, `ok`, `heartFinger`, `pinch`, `holdTube`, `squeezeTube`, `holdSpray`, `holdJar`, `pinchDropper`, `holdBox`, `holdCup`, `phoneHold`, `holdLipstick`, `holdMirror`, `holdBook`, `pinchPill`, `cupPalm`, `presentPalm`, `touchFace`, `chinRest`, `countOne`, `countTwo`, `countThree`, `waveSpread`.
- **`expr` (8 biểu cảm)**: `neutral`, `happy`, `sad`, `shy`, `surprised`, `smug`, `love`, `worried`.
- **`scene` (10 bối cảnh)**: `street`, `cafe` *(quán cà phê riêng)*, `office` *(văn phòng)*, `gym` *(phòng tập)*, `livingRoom` *(phòng khách + mèo ngủ)*, `bedroom`, `bathroom`, `classroom`, `studio`, `closeup`.
- **`fx` (12 hiệu ứng)**: `dust`, `sparkle`, `sunrays`, `bubbles`, `foam`, `dirtAway`, `droplets`, `hearts`, `sunmoon`, `cart`, `flash`, `oilShine`.

---

## Âm thanh & Công cụ Xem Trước

- **Kho SFX Mixkit thật + tự động gắn**: chuyển cảnh (`whoosh`/`swipe`), nhãn chữ/`clap` (`pop`), `mg` (`pop`/`ding`/`wrong`/`impact`), `sparkle` (`twinkle`), `sunrays`/`glow` (`shimmer`), `bubbles` (`bubble`), `foam`/`squeeze` (`squish`), `dirtAway` (`swoosh_air`), `spray` (`spray`), `droplets` (`drip`), `hearts`/`jump` (`boing`), sản phẩm hero/`sunmoon` (`ding`), `badge` (`cash`), `cart` (`click`), `pickup` (`place`), `surprised` (`gasp`), `shy` (`slide_down`), `sad` (`sad`).
- **Web xem trước**: mở `thu-vien-dong-tac.html` (`npm run build:web` khi cập nhật code).
- **Tuân thủ chính sách TikTok Shop**: với mỹ phẩm / TPCN, dùng từ ngữ hỗ trợ/cải thiện tự nhiên, không cam kết trị dứt điểm hoặc thay thế thuốc chữa bệnh.
