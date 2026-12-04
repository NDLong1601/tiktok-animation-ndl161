---
name: video-hoat-hinh-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách hoạt hình 2.5D đa dạng nhân vật (30 dáng người cao/thấp/gầy/béo/cơ bắp/trẻ em, thư viện 30×8 mặt-mắt-tóc-áo-quần-phụ kiện-giày không trùng 10+ video gần nhất, 48 động tác tay co giãn 2.5D, 30 bàn tay 21 khớp và CTA giỏ hàng chuẩn vùng an toàn TikTok). Dùng khi người dùng đưa thư mục có voice + ảnh sản phẩm và muốn ra video hoạt hình.
---

# Video hoạt hình sản phẩm 2.5D khớp voice (Chuẩn TikTok 9:16)

Đầu vào: một thư mục có **file voice** (`wav`/`mp3`/`m4a`) và **ảnh sản phẩm** (`png`/`jpg`/`webp`).
Đầu ra: `out/<ten>.mp4` `1080×1920`, `30 fps`, có phụ đề chạy chữ, hiệu ứng âm thanh tự động và cụm kêu gọi bấm giỏ hàng chuẩn vùng an toàn TikTok, chép về thư mục của người dùng.

Mã nguồn nằm tại `C:/Users/PC/Videos/tiktok-animation-ndl161` (Remotion + Python). Toàn bộ nhân vật, trang phục, đạo cụ, bối cảnh và hiệu ứng được vẽ bằng SVG mô-đun hoá trong code nên không phụ thuộc API tạo ảnh ngoài.

Chi tiết ý nghĩa từng mã trong 240 thành phần nhân vật & mẫu JSON kịch bản đặc thù xem thêm tại: `references/bo-thu-vien-nhan-vat-30x8.md`.

---

## Quy trình thực hiện (9 bước)

1. **Chuẩn bị môi trường** (một lần): `npm install`, `pip install sherpa-onnx numpy`, cần `ffmpeg`.
2. **Tạo dự án**: tạo thư mục `projects/<ten-khong-dau>/`, chép voice thành `voice.<ext>` và ảnh sản phẩm thành `product.png` (nếu ảnh `.webp` thì đổi sang `.png` bằng `ffmpeg -i input.webp product.png`). Quan sát ảnh sản phẩm để chọn cặp màu `[thân, nhấn]` cho `productColors`.
3. **Bóc lời + mốc thời gian từng từ**:
   ```bash
   python pipeline/transcribe.py projects/<ten>
   ```
   *(Trên macOS/Linux dùng `python3`)*. Kết quả sinh ra `timeline.json` (từng từ có `s`/`e`, câu `lines`, đường biên độ giọng `env` để nhép miệng).
4. **Sửa lỗi chính tả nhận dạng**: đọc lời thoại in ra, chỉ sửa trường `"w"` trong `timeline.json` (giữ nguyên mốc thời gian `s`, `e`). Lưu ý các lỗi hay gặp: *trong/trông, trang/chăng, tiếc/tiết, từ cuối câu bị cụt*.
5. **Sinh dàn nhân vật & phong cách mới (BẮT BUỘC chống trùng 10+ video gần nhất)**:
   - Mỗi video **bắt buộc sử dụng 1 `visualStyle` khác** và **dàn nhân vật hoàn toàn mới**, tuyệt đối **không trùng nhân vật (khuôn mặt, đôi mắt, dáng người, kiểu tóc, áo, quần/váy, phụ kiện) với 12 video gần nhất**.
   - Chạy bộ sinh nhân vật tự động trước khi viết `shots.json`:
     ```bash
     node scripts/character-generator.mjs --project <ten> --roles me:femaleLead,ban_nam:maleLead
     ```
   - Danh sách `--roles` dựng sẵn theo ngách nội dung:
     - **Skincare / Mỹ phẩm**: `skincareGirl`, `femaleLead`, `maleLead`
     - **Bác sĩ / Dược sĩ / Chuyên gia TPCN**: `doctorFemale`, `doctorMale` *(tự mặc áo Blouse trắng + ống nghe y khoa/kính chuyên gia)*
     - **Tăng chiều cao / Sữa / Canxi**: `heightMale` (`maleShort`), `heightFemale` (`femaleShort`), `kidBoy`, `kidGirl`
     - **Giảm cân / Giảm mỡ bụng / Detox**: `weightLossFemale` (`femalePlus`), `weightLossMale` (`maleDadBod`)
     - **Tăng cân / Dinh dưỡng**: `weightGainMale` (`maleSkinny`), `weightGainFemale` (`femaleSkinny`)
     - **Thể hình / Gym / Sinh lực**: `gymMale` (`maleMuscular` / `maleBodybuilder`), `gymFemale` (`femaleFit` / `femaleAthletic`)
   - Khi cần đổi nhanh 1 nhân vật bất kỳ trong `shots.json` sang diện mạo mới không trùng lịch sử:
     ```bash
     node scripts/character-generator.mjs --swap <id_nhan_vat> --project projects/<ten>
     ```
   - Kiểm tra lịch sử nhân vật của 12 dự án gần nhất: `node scripts/character-generator.mjs --history`.
6. **Viết `projects/<ten>/shots.json`** theo quy tắc nhịp cắt, hành động và vùng an toàn TikTok bên dưới.
7. **Kết xuất ảnh tĩnh kiểm tra bố cục**:
   ```bash
   node scripts/render.mjs projects/<ten> --stills "0.6,5,12,20,31"
   ```
   Mở các file PNG trong `out/` để kiểm tra thực tế: mặt nhân vật không bị bàn/bồn che, phụ đề không đè miệng, nhãn chữ không tràn mép, cụm bấm giỏ hàng cuối video thoáng sạch trong vùng an toàn TikTok. *(Lưu ý: `render.mjs` tự động kiểm tra chống trùng nhân vật với 10 video gần nhất và lưu lịch sử vào `projects/.character-history.json`)*.
8. **Render video MP4 hoàn chỉnh**:
   ```bash
   node scripts/render.mjs projects/<ten>
   ```
9. **Bàn giao**: chép file MP4 về thư mục đầu vào của người dùng (tên `video-hoat-hinh.mp4` hoặc `<ten>-hoat-hinh.mp4`, không ghi đè file gốc của khách) và gửi kèm các khung hình xem trước.

---

## Quy tắc dàn dựng `shots.json` & Vùng An Toàn TikTok 9:16

### 1. Nhịp cắt & Minh hoạ sát lời thoại
- **Nhịp cắt**: mỗi cảnh dài `1.0 – 2.5 giây`, bắt đầu khớp mốc `s` của từ mở ý (`start` cảnh sau = `end` cảnh trước, không để hở đen). Video 30 giây có khoảng `18–22 cảnh`.
- **Hành động đúng nghĩa đen lời đọc & phân hoá giới tính**:
  - Hệ thống tự động điều chỉnh ngôn ngữ cơ thể khác nhau giữa **Nam (`male`)**, **Nữ (`female`)** và **Trẻ em (`child`)** (ví dụ `shy`: Nữ ôm hai má ửng hồng chụm mũi chân, Nam gãi sau gáy cười ngượng; `heart`: Nữ thả tim cạnh má, Nam bắn tim ngang vai, Bé vòng 2 tay tim lớn; `jump`, `walk`, `present`, `bow`, `peace`, `thumbs` đều riêng biệt).
  - Xương cánh tay tự co giãn linh hoạt 2.5D (`elasticArmIK`) nên các động tác đưa vật phẩm sát mặt/môi/mũi/đầu (`drink`, `applyLip`, `spray`, `dropper`, `takePill`, `washHair`, `mirrorCheck`, `smellProduct`) luôn chạm chuẩn mốc giải phẫu trên mọi chiều cao mà không gãy khuỷu.
  - Gợi ý ánh xạ nhanh: *"ra đường"* -> `street` + `walk`; *"chạy vội"* -> `run`; *"rửa mặt"* -> `bathroom` + `wash` + `foam`; *"gội đầu"* -> `washHair`; *"xịt khoáng/tóc"* -> `spray`; *"nhỏ serum"* -> `dropper`; *"bóp kem/sữa"* -> `squeeze`; *"thoa kem"* -> `apply`; *"vỗ thẩm thấu"* -> `pat`; *"thoa son/dưỡng môi"* -> `applyLip`; *"soi gương"* -> `mirrorCheck`; *"uống viên/TPCN"* -> `takePill`; *"uống nước/sữa"* -> `drink`; *"mỗi ngày 2 lần"* -> `peace` + `fx: ["sunmoon"]`; *"mệt mỏi/đau vai gáy"* -> `tired`; *"đọc sách/hướng dẫn"* -> `readBook`; *"bật mí nhỏ"* -> `whisper`.

### 2. So sánh & Biến đổi hình thể trực tiếp (Cao/Thấp, Béo/Gầy, Cơ bắp)
- **Cách 1 — Đặt 2 nhân vật đứng cạnh nhau trên cùng mặt sàn**: mọi dáng người từ `childToddler` tới `maleGiant` (1m92) đều bám chuẩn sàn `FEET = 800`, chiều cao chênh lệch qua độ dài xương đùi/cẳng chân/thân thật trong khi đầu giữ tỉ lệ tự nhiên.
- **Cách 2 — Biến đổi trên cùng 1 nhân vật qua thuộc tính `build` và `morphFrom` của `Actor`**:
  - Cảnh trước khi dùng sản phẩm:
    `{ "id": "nam", "x": 0.5, "build": "maleShort", "pose": "shrug", "expr": "sad" }`
  - Cảnh đang cao dần / thon gọn dần trực tiếp trước mắt người xem:
    `{ "id": "nam", "x": 0.5, "morphFrom": "maleShort", "build": "maleTall", "pose": "celebrate", "expr": "happy", "glow": true }`
  - Áp dụng tương tự cho giảm cân nữ (`"morphFrom": "femalePlus", "build": "femaleSlim"`), giảm bụng bia nam (`"morphFrom": "maleDadBod", "build": "maleFit"`), tăng cân/tăng cơ (`"morphFrom": "maleSkinny", "build": "maleMuscular"`), dậy thì lớn nhanh (`"morphFrom": "childBalanced", "build": "teenGrowing"`).

### 3. Chuẩn Vùng An Toàn TikTok (`1080×1920`) — Tránh bị giao diện che khuất
Khi đăng lên TikTok, giao diện ứng dụng sẽ đè lên **3 vùng cấm**:
- **Thanh đỉnh màn hình**: `y < 0.09` (`0..175px`)
- **Cột nút tương tác bên phải** *(Avatar, Tim, Bình luận, Lưu, Chia sẻ, Đĩa nhạc)*: `x > 0.80` (`870..1080px`), `y = 0.44..0.93`
- **Cụm thông tin đáy màn hình** *(Giỏ hàng vàng TikTok Shop thật + `@username` + mô tả/hashtag + thanh nhạc)*: `y > 0.74` (`1410..1920px`)

**Toạ độ chuẩn bắt buộc theo từng loại cảnh:**
- **Phụ đề (`captions`)**: đặt `"captions": { "enabled": true, "maxWords": 4, "y": 0.68 }`. *(Trong code `Video.tsx`, khi tới cảnh có `fx: ["cart"]`, phụ đề tự động nâng lên `y = 0.345` để nhường trọn vùng dưới cho nút giỏ hàng)*.
- **Nhãn chữ (`label`)**: chữ thường `1–4 từ`, không dùng emoji, đặt ở `y: 0.12 – 0.18`.
- **Cảnh rộng (`street`, `bedroom`, `cafe`)**: `x: 0.27 – 0.72`, `y: 0.86 – 0.90`, `scale: 0.92 – 1.12`.
- **Cảnh có bàn/bồn tiền cảnh (`bathroom`, `classroom`)**: `y: 0.92 – 0.96`, `scale: 1.04 – 1.22` để nửa thân trên và sản phẩm cao hơn mặt bàn/bồn rửa.
- **Cảnh cận mặt (`closeup`)**:
  - Nhân vật Nữ (`female`): `x: 0.5, y: 1.22, scale: 2.1, enter: "none"`
  - Nhân vật Nam (`male`): `x: 0.5, y: 1.24, scale: 2.05, enter: "none"`
  *(Giúp khuôn mặt nằm gọn ở khoảng `y = 0.38..0.65`, không chạm nhãn trên và không bị phụ đề `0.68` đè lên miệng)*.
- **Cảnh cuối Kêu Gọi Bấm Giỏ Hàng (CTA chuẩn TikTok Shop)**:
  ```json
  {
    "start": 30.7,
    "end": 33.4,
    "scene": "studio",
    "tint": "#8fd0f5",
    "camera": { "zoom": [1.0, 1.04] },
    "product": { "mode": "card", "x": 0.47, "y": 0.20, "scale": 1.06 },
    "actors": [
      { "id": "me", "x": 0.69, "y": 0.75, "scale": 0.82, "pose": "pointDown", "expr": "happy" }
    ],
    "fx": ["bubbles", "cart"],
    "label": { "text": "bấm giỏ hàng", "x": 0.24, "y": 0.58 }
  }
  ```
  - Cụm nhãn `"bấm giỏ hàng"` + nút vàng cam `🛒 GIỎ HÀNG` + mũi tên đỏ nhấp nhô sẽ nằm gọn tại `x ≈ 80..450px, y ≈ 1070..1370px` (hoàn toàn phía trên vùng chữ TikTok `y > 1400px`) và chỉ thẳng xuống đúng vị trí giỏ hàng vàng thật của TikTok Shop bên dưới.
  - Nhân vật đứng ở `x = 0.69, y = 0.75, scale = 0.82` nằm trọn bên trái cột nút Tim/Bình luận (`x < 855px`) và chỉ tay thẳng vào giỏ hàng.

---

## Từ điển Mã Thành Phần & Hành Động

### 1. Phong cách nét vẽ Video (`visualStyle` / `artStyle` — 12 loại)
`webtoon`, `anime`, `pastel`, `pop`, `storybook`, `sleek`, `idolGlow`, `cozyCream`, `freshMint`, `vividComic`, `sunsetPeach`, `luxuryChic`

### 2. Thư viện 30 loại × 8 thành phần nhân vật (`CharDef`)
- **`bodyBuild` (30 dáng người)**:
  - *Nữ (14)*: `femalePetite`, `femaleShort`, `femaleBalanced`, `femaleTall`, `femaleModelTall`, `femaleSkinny`, `femaleSlim`, `femaleHourglass`, `femaleCurvy`, `femalePear`, `femaleChubby`, `femalePlus`, `femaleFit`, `femaleAthletic`
  - *Nam (13)*: `maleShort`, `maleCompact`, `maleBalanced`, `maleTall`, `maleGiant`, `maleSkinny`, `maleLean`, `maleFit`, `maleAthletic`, `maleMuscular`, `maleBodybuilder`, `maleChubby`, `maleDadBod`
  - *Trẻ em & Dậy thì (3)*: `childToddler`, `childBalanced`, `teenGrowing`
  - *Tinh chỉnh thêm (tuỳ chọn)*: `heightMod` (`-0.25..0.30`), `weightMod` (`-0.35..0.55`), `muscleMod` (`0..1`)
- **`faceStyle` (30 khuôn mặt & dấu ấn riêng)**:
  `vlineSoft`, `ovalClassic`, `babyRound`, `heartSweet`, `chubbyBun`, `slimModel`, `koreanIdol`, `dimpleSweet`, `freckleSun`, `moleUnderEye`, `moleCheek`, `moleLip`, `dollRosy`, `diamondChic`, `pearGentle`, `petiteCute`, `sharpJaw`, `squareHero`, `athleticCut`, `boyishFresh`, `gauntHollow`, `plumpRound`, `gentleExpert`, `stubbleCool`, `goateeNeat`, `mustacheRetro`, `fullBeardWarm`, `angularCool`, `childPudgy`, `sunBlushBand`
- **`eyeStyle` (30 đôi mắt & chân mày)**:
  `sparkleBig`, `almondClarity`, `catWing`, `puppyDroop`, `koreanMonolid`, `idolStarry`, `crescentWarm`, `foxSlant`, `doeInnocent`, `phoenixNoble`, `thickLashGlam`, `wispyDoll`, `cleanBoy`, `sharpCool`, `gentlemanWarm`, `sportyFierce`, `sleepySoft`, `energeticWide`, `heartShine`, `amberJewel`, `oceanCrystal`, `emeraldMist`, `violetDream`, `babyButton`, `wiseExpert`, `smokyChic`, `glassGradient`, `softPastelEye`, `boldPopEye`, `goldenRing`
- **`hair` (30 kiểu tóc đa tầng)**:
  `long`, `longWavy`, `himeCut`, `bob`, `wolfCut`, `pixieChic`, `bun`, `lowBun`, `spaceBuns`, `highPonytail`, `sidePonytail`, `twinTails`, `twinBraids`, `sideBraid`, `halfUpRibbon`, `curlyCloud`, `shoulderFlip`, `longSidePart`, `short`, `commaHair`, `undercutQuiff`, `sideSweptMale`, `spiky`, `curlyPermMale`, `pompadour`, `buzzFade`, `manBun`, `middlePartCurtain`, `mushroomBowl`, `ahogeFluffy`
- **`topStyle` (30 kiểu áo — tự đồng bộ 6 kiểu tay áo)**:
  `tshirtCrew`, `tshirtGraphic`, `tshirtRinger`, `poloShirt`, `buttonShirt`, `officeTie`, `blouseBow`, `sailorCollar`, `hoodie`, `zipHoodie`, `sweaterVest`, `cardigan`, `blazerOffice`, `doctorCoat`, `varsityJacket`, `denimJacket`, `turtleneck`, `vneckKnit`, `offShoulder`, `squareNeckPuff`, `cropTee`, `tankSport`, `jerseySport`, `stripedBreton`, `overallsTop`, `pajamaTop`, `spaWrap`, `traditionalStand`, `peplumWaist`, `apronHome`
- **`bottomStyle` (30 kiểu quần & chân váy)**:
  `pleatedSkirt`, `alineSkirt`, `pencilSkirt`, `tieredRuffleSkirt`, `denimSkirt`, `plaidSkirt`, `tennisSkirt`, `midiSkirt`, `wrapSkirt`, `overallSkirt`, `straightPants`, `slimJeans`, `cuffedJeans`, `wideLegPants`, `cargoPants`, `joggerTrack`, `chinosBelt`, `tailoredSlacks`, `denimShorts`, `sportShorts`, `tailoredShorts`, `leggingsYoga`, `flaredPants`, `pajamaPants`, `capriCropped`, `overallBibPants`, `sweatpantsCozy`, `stripedSlacks`, `kidBloomers`, `culottes`
- **`accessory` (30 phụ kiện điểm nhấn)**:
  `none`, `roundGlasses`, `squareGlasses`, `halfRimGlasses`, `catEyeGlasses`, `tintedSunglasses`, `pearlEarrings`, `hoopEarrings`, `starDropEarrings`, `hairClipDuo`, `silkHeadband`, `spaHeadband`, `hairBowTop`, `baseballCap`, `beretHat`, `beanieHat`, `sunHat`, `neckHeadphones`, `chokerRibbon`, `pendantNecklace`, `pearlNecklace`, `silkScarf`, `stethoscope`, `nameBadge`, `crossbodyStrap`, `backpackStraps`, `bandaidCheek`, `flowerClip`, `sportSweatband`, `earbudsWireless`
- **`shoeStyle` (30 kiểu giày dép)**:
  `sneakerClassic`, `chunkyDadShoe`, `canvasHighTop`, `sportRunner`, `maryJane`, `balletFlat`, `loaferPenny`, `oxfordFormal`, `chelseaBoot`, `combatBoot`, `ankleBootHeel`, `kittenHeel`, `platformShoes`, `strapSandal`, `sportSandal`, `slideSlipper`, `bunnySlipper`, `clogCrocs`, `boatShoe`, `retroStripeSneaker`, `velcroKidShoe`, `rainBoot`, `espadrille`, `moccasin`, `basketballHigh`, `tennisCourt`, `socksAndLoafer`, `ribbonPump`, `slipOnCanvas`, `trailSneaker`

### 3. Động tác, Bàn tay, Biểu cảm, Bối cảnh & Hiệu ứng
- **`pose` (48 động tác)**:
  - *Cầm nắm & Mỹ phẩm (16)*: `pickup`, `hold`, `give`, `inspectItem`, `spray`, `dropper`, `squeeze`, `openJar`, `apply`, `pat`, `applyLip`, `smellProduct`, `mirrorCheck`, `washHair`, `wash`, `checkFace`
  - *Đời sống & TPCN (6)*: `drink`, `holdBox`, `takePill`, `readBook`, `scratchHead`, `tired`
  - *Vận động & Dáng đứng 2.5D (6)*: `walk`, `run`, `jump`, `bow`, `confident`, `crossed`
  - *Cử chỉ ngón & CTA TikTok (10)*: `pointDown`, `clap`, `phone`, `shrug`, `heart`, `peace`, `ok`, `count`, `stop`, `whisper`
  - *Giao tiếp cơ bản (10)*: `idle`, `wave`, `point`, `shy`, `thumbs`, `present`, `cheer`, `celebrate`, `think`, `sad`
- **`handL` / `handR` (30 dáng bàn tay 21 khớp — dùng khi muốn ghi đè bàn tay riêng)**:
  `relaxed`, `open`, `splay`, `fist`, `point`, `thumbsUp`, `peace`, `ok`, `heartFinger`, `pinch`, `holdTube`, `squeezeTube`, `holdSpray`, `holdJar`, `pinchDropper`, `holdBox`, `holdCup`, `phoneHold`, `holdLipstick`, `holdMirror`, `holdBook`, `pinchPill`, `cupPalm`, `presentPalm`, `touchFace`, `chinRest`, `countOne`, `countTwo`, `countThree`, `waveSpread`
- **`expr` (8 biểu cảm)**: `neutral`, `happy`, `sad`, `shy`, `surprised`, `smug`, `love`, `worried`
- **`scene` (7 bối cảnh)**: `street`, `bedroom`, `bathroom`, `classroom`, `studio`, `closeup`, `cafe` *(dùng `tint` đổi màu nền cho `studio`/`closeup`)*
- **`fx` (12 hiệu ứng)**: `dust`, `sparkle`, `sunrays`, `bubbles`, `foam`, `dirtAway`, `droplets`, `hearts`, `sunmoon`, `cart`, `flash`, `oilShine`

---

## Âm thanh & Công cụ Xem Trước

- **SFX tự động**: tự gắn theo chuyển cảnh (`whoosh`), nhãn chữ/`clap` (`pop`), `sparkle` (`twinkle`), `sunrays`/`glow` (`shimmer`), `bubbles` (`bubble`), `foam`/`squeeze` (`squish`), `dirtAway`/`spray` (`swoosh_air`), `droplets` (`drip`), `hearts`/`jump` (`boing`), sản phẩm hero/`sunmoon` (`ding`), `badge` (`cash`), `cart` (`click`), `shy` (`slide_down`), `surprised` (`slide_up`), `sad` (`sad`). Có thể thêm tay qua `"sfx": [{"name": "ding", "at": 0.3, "volume": 0.4}]`, tắt bằng `"noAutoSfx": true` hoặc chỉnh `"sfxVolume": 0.7`, `"music": "nhac.mp3", "musicVolume": 0.1`.
- **Web tĩnh xem trước Xưởng Nhân Vật 30×8 & 48 Động tác**: mở `thu-vien-dong-tac.html` (chạy `npm run build:web` để cập nhật lại file HTML tĩnh nếu vừa sửa code trong `src/`).
- **Tuân thủ chính sách TikTok Shop**: với mỹ phẩm / TPCN, dùng từ ngữ hỗ trợ/cải thiện tự nhiên, không cam kết trị dứt điểm hoặc thay thế thuốc chữa bệnh.
