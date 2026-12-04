---
name: video-hoat-hinh-san-pham
description: Tự dựng video TikTok 9:16 (30 giây–2 phút) giới thiệu sản phẩm theo phong cách hoạt hình 2.5D, cảnh và hành động nhân vật khớp với file voice. Dùng khi người dùng đưa thư mục có voice + ảnh sản phẩm và muốn ra video hoạt hình.
---

# Video hoạt hình sản phẩm khớp voice

Đầu vào: một thư mục có **file voice** (wav/mp3/m4a) và **ảnh sản phẩm** (png/jpg/webp).
Đầu ra: `out/<ten>.mp4` 1080x1920, 30 fps, có phụ đề chạy chữ, chép về thư mục của người dùng.

Code nằm ở repo `ndlong1601/tiktok-animation-ndl161` (Remotion + Python) tại `C:/Users/PC/Videos/tiktok-animation-ndl161`. Nhân vật, bối cảnh, hiệu ứng đều vẽ bằng SVG mô-đun hoá trong code (8 bộ thư viện × 30 loại mỗi thành phần + 12 phong cách nét vẽ).

## Quy trình

1. **Chuẩn bị môi trường** (một lần): clone repo, `npm install`, `pip install sherpa-onnx numpy`, cần `ffmpeg`.
   Mô hình nhận dạng giọng nói tiếng Việt tự tải từ GitHub release của sherpa-onnx (~250 MB) ở lần chạy đầu.
2. **Tạo dự án**: `projects/<ten-khong-dau>/`, chép voice thành `voice.<ext>` và ảnh thành `product.png` (đổi webp sang png bằng ffmpeg).
   Xem ảnh sản phẩm để lấy màu thân và màu nhấn cho `productColors`.
3. **Bóc lời + mốc thời gian**: `python pipeline/transcribe.py projects/<ten>` (trên macOS/Linux dùng `python3`).
   Ra `timeline.json` (từng từ có `s`/`e`, câu, đường biên độ giọng).
4. **Sửa lỗi nhận dạng**: đọc lời thoại in ra, sửa chính tả trong `timeline.json` (chỉ sửa trường `w`, giữ nguyên thời gian).
   Lỗi hay gặp: trong/trông, trang/chăng, tiếc/tiết, từ cuối bị cụt.
5. **Tạo bộ nhân vật & phong cách mới (BẮT BUỘC chống trùng 10+ video gần nhất)**:
   - Mỗi video **bắt buộc dùng 1 `visualStyle` riêng** và **bộ nhân vật hoàn toàn mới**, tuyệt đối **không trùng nhân vật (mặt, mắt, dáng người, tóc, quần áo, phụ kiện) với ít nhất 10 video gần nhất**.
   - Chạy lệnh sinh nhân vật tự động trước khi viết `shots.json`:
     ```bash
     node scripts/character-generator.mjs --project <ten> --roles me:femaleLead,ban_nam:maleLead
     ```
   - Chọn `role` khớp chủ đề sản phẩm:
     - Mỹ phẩm / Skincare: `skincareGirl`, `femaleLead`, `doctorFemale`
     - Bác sĩ / Dược sĩ / TPCN: `doctorMale`, `doctorFemale` (tự mặc áo Blouse trắng + ống nghe/kính chuyên gia)
     - **Tăng chiều cao**: `heightMale` (`maleShort` -> chuyển sang `maleTall` / `maleGiant`), `heightFemale` (`femaleShort` -> `femaleTall` / `femaleModelTall`), `kidBoy` / `kidGirl` (`childBalanced` -> `teenGrowing` -> `maleTall`)
     - **Giảm cân / Giảm mỡ bụng**: `weightLossFemale` (`femalePlus` -> `femaleChubby` -> `femaleSlim`), `weightLossMale` (`maleDadBod` -> `maleFit`)
     - **Tăng cân / Dinh dưỡng**: `weightGainMale` (`maleSkinny` -> `maleFit`), `weightGainFemale` (`femaleSkinny` -> `femaleBalanced`)
     - **Gym / Whey / Sinh lực**: `gymMale` (`maleMuscular` / `maleBodybuilder`), `gymFemale` (`femaleFit` / `femaleAthletic`)
     - **Mẹ & Bé**: `femaleLead` + `kidGirl` / `kidBoy`
   - Cần đổi nhanh 1 nhân vật bất kỳ trong dự án sang diện mạo mới không trùng lịch sử:
     ```bash
     node scripts/character-generator.mjs --swap <id_nhan_vat> --project projects/<ten>
     ```
6. **Viết `shots.json`** (xem quy tắc bên dưới).
7. **Xem thử**: `node scripts/render.mjs projects/<ten> --stills 1,5,9,...` rồi xem ảnh PNG trong `out/`.
   (`scripts/render.mjs` tự động kiểm tra chống trùng nhân vật với 10 video gần nhất và lưu lịch sử vào `projects/.character-history.json`).
8. **Render**: `node scripts/render.mjs projects/<ten>` (khoảng 1 phút cho 30 giây video).
9. **Giao hàng**: chép mp4 về thư mục đầu vào của người dùng (tên `video-hoat-hinh.mp4`, không ghi đè file có sẵn), gửi kèm vài khung hình xem trước.

## Quy tắc viết shots.json

- **Nhịp cắt**: mỗi cảnh 1–2,5 giây, bắt đầu đúng mốc `s` của từ mở đầu ý. 30 giây khoảng 18–22 cảnh. Cảnh nối tiếp không hở (`start` cảnh sau = `end` cảnh trước).
- **Hình minh hoạ đúng nghĩa đen câu đang đọc**: nói "ra đường" thì cảnh `street` + `walk`, "chạy vội" thì `run`, "rửa mặt" thì `bathroom` + `wash` + `foam`, "xấu hổ" thì `closeup` + `shy`, "xịt dưỡng" thì `spray`, "nhỏ serum" thì `dropper`, "thoa son" thì `applyLip`, "uống viên" thì `takePill`, "uống nước/sữa" thì `drink`.
- **So sánh & Biến đổi hình thể trực tiếp theo kịch bản (Cao/Thấp, Béo/Gầy, Cơ bắp)**:
  - Có thể đặt 2 nhân vật đứng cạnh nhau trên cùng mặt sàn để đối chiếu (vd: `"maleShort"` đứng cạnh `"maleGiant"`), **HOẶC** dùng ngay trên cùng 1 nhân vật bằng thuộc tính `build` và `morphFrom` trong `Actor`:
    - Cảnh trước khi dùng: `{ "id": "nam", "x": 0.5, "build": "maleShort", "pose": "sad", "expr": "sad" }`
    - Cảnh biến đổi cao dần trực tiếp trước mắt người xem: `{ "id": "nam", "x": 0.5, "morphFrom": "maleShort", "build": "maleTall", "pose": "celebrate", "expr": "happy", "glow": true }`
    - Tương tự cho giảm cân (`"morphFrom": "femalePlus", "build": "femaleSlim"`), giảm bụng bia (`"morphFrom": "maleDadBod", "build": "maleFit"`), tăng cơ (`"morphFrom": "maleSkinny", "build": "maleMuscular"`).
- **Cảnh đầu là hook**: `closeup` mặt nhân vật, có `glow`/`sparkle`/`sunrays` và nhãn chữ ngắn.
- **Sản phẩm & CTA (Chuẩn vùng an toàn TikTok 1080×1920 — không bị giao diện TikTok che)**:
  - Khi nhắc "sản phẩm này / em này" dùng `studio` + `product: {mode: "hero", y: 0.42}` + `bubbles` + `flash`.
  - **Cảnh cuối CTA giỏ hàng**: tuyệt đối tránh vùng đáy `y > 0.74` (nơi TikTok đặt giỏ hàng vàng thật, `@ten_kenh`, caption mô tả, thanh nhạc) và cột phải `x > 0.80` (tim/bình luận/chia sẻ). Cấu hình chuẩn:
    - `product: { "mode": "card", "x": 0.46, "y": 0.22, "scale": 1.12 }`
    - `actors: [{ "id": "...", "x": 0.67, "y": 0.74, "scale": 0.85, "pose": "pointDown", "expr": "happy" }]`
    - `fx: ["bubbles", "cart"]` (nút `GIỎ HÀNG` + mũi tên đỏ động tại `y ≈ 0.63..0.71` chỉ thẳng xuống giỏ hàng thật của TikTok)
    - `label: { "text": "bấm giỏ hàng", "x": 0.25, "y": 0.58 }`
- **Nhãn chữ (`label`) & Phụ đề (`captions`)**: nhãn chữ thường, 1–4 từ, đặt `y` 0.12–0.2. Phụ đề mặc định nằm ở `y: 0.63` (và tự nâng lên `0.37` khi cảnh có `fx: ["cart"]`), không dùng emoji trong `label`/`badge`.

## Thư viện 30 loại cho mỗi thành phần (Ghép tự do trong `characters`)

- **`visualStyle` / `artStyle` (12 phong cách nét vẽ & tô bóng cho từng video)**:
  `webtoon`, `anime`, `pastel`, `pop`, `storybook`, `sleek`, `idolGlow`, `cozyCream`, `freshMint`, `vividComic`, `sunsetPeach`, `luxuryChic`
- **`bodyBuild` (30 dáng người giải phẫu)**:
  - *Nữ (14)*: `femalePetite` (nấm lùn), `femaleShort` (thấp), `femaleBalanced` (cân đối), `femaleTall` (cao), `femaleModelTall` (siêu mẫu chân dài), `femaleSkinny` (rất gầy), `femaleSlim` (mình hạc), `femaleHourglass` (đồng hồ cát), `femaleCurvy` (đầy đặn), `femalePear` (quả lê), `femaleChubby` (mũm mĩm), `femalePlus` (béo tròn), `femaleFit` (săn chắc), `femaleAthletic` (thể thao)
  - *Nam (13)*: `maleShort` (thấp), `maleCompact` (nhỏ con), `maleBalanced` (cân đối), `maleTall` (cao ráo), `maleGiant` (cao 1m92), `maleSkinny` (gầy khẳng khiu), `maleLean` (thư sinh), `maleFit` (săn chắc), `maleAthletic` (vai chữ V), `maleMuscular` (cơ bắp), `maleBodybuilder` (thể hình cuồn cuộn), `maleChubby` (mũm mĩm), `maleDadBod` (bụng bia công sở)
  - *Trẻ em & Dậy thì (3)*: `childToddler` (bé mầm non), `childBalanced` (bé tiểu học), `teenGrowing` (thiếu niên đang lớn)
- **`faceStyle` (30 khuôn mặt & đặc điểm nhận diện)**:
  `vlineSoft`, `ovalClassic`, `babyRound`, `heartSweet`, `chubbyBun`, `slimModel`, `koreanIdol`, `dimpleSweet`, `freckleSun`, `moleUnderEye`, `moleCheek`, `moleLip`, `dollRosy`, `diamondChic`, `pearGentle`, `petiteCute`, `sharpJaw`, `squareHero`, `athleticCut`, `boyishFresh`, `gauntHollow`, `plumpRound`, `gentleExpert`, `stubbleCool`, `goateeNeat`, `mustacheRetro`, `fullBeardWarm`, `angularCool`, `childPudgy`, `sunBlushBand`
- **`eyeStyle` (30 đôi mắt & chân mày)**:
  `sparkleBig`, `almondClarity`, `catWing`, `puppyDroop`, `koreanMonolid`, `idolStarry`, `crescentWarm`, `foxSlant`, `doeInnocent`, `phoenixNoble`, `thickLashGlam`, `wispyDoll`, `cleanBoy`, `sharpCool`, `gentlemanWarm`, `sportyFierce`, `sleepySoft`, `energeticWide`, `heartShine`, `amberJewel`, `oceanCrystal`, `emeraldMist`, `violetDream`, `babyButton`, `wiseExpert`, `smokyChic`, `glassGradient`, `softPastelEye`, `boldPopEye`, `goldenRing`
- **`hair` (30 kiểu tóc đa tầng)**:
  `long`, `longWavy`, `himeCut`, `bob`, `wolfCut`, `pixieChic`, `bun`, `lowBun`, `spaceBuns`, `highPonytail`, `sidePonytail`, `twinTails`, `twinBraids`, `sideBraid`, `halfUpRibbon`, `curlyCloud`, `shoulderFlip`, `longSidePart`, `short`, `commaHair`, `undercutQuiff`, `sideSweptMale`, `spiky`, `curlyPermMale`, `pompadour`, `buzzFade`, `manBun`, `middlePartCurtain`, `mushroomBowl`, `ahogeFluffy`
- **`topStyle` (30 kiểu áo)**:
  `tshirtCrew`, `tshirtGraphic`, `tshirtRinger`, `poloShirt`, `buttonShirt`, `officeTie`, `blouseBow`, `sailorCollar`, `hoodie`, `zipHoodie`, `sweaterVest`, `cardigan`, `blazerOffice`, `doctorCoat`, `varsityJacket`, `denimJacket`, `turtleneck`, `vneckKnit`, `offShoulder`, `squareNeckPuff`, `cropTee`, `tankSport`, `jerseySport`, `stripedBreton`, `overallsTop`, `pajamaTop`, `spaWrap`, `traditionalStand`, `peplumWaist`, `apronHome`
- **`bottomStyle` (30 kiểu quần & chân váy)**:
  `pleatedSkirt`, `alineSkirt`, `pencilSkirt`, `tieredRuffleSkirt`, `denimSkirt`, `plaidSkirt`, `tennisSkirt`, `midiSkirt`, `wrapSkirt`, `overallSkirt`, `straightPants`, `slimJeans`, `cuffedJeans`, `wideLegPants`, `cargoPants`, `joggerTrack`, `chinosBelt`, `tailoredSlacks`, `denimShorts`, `sportShorts`, `tailoredShorts`, `leggingsYoga`, `flaredPants`, `pajamaPants`, `capriCropped`, `overallBibPants`, `sweatpantsCozy`, `stripedSlacks`, `kidBloomers`, `culottes`
- **`accessory` (30 phụ kiện điểm nhấn)**:
  `none`, `roundGlasses`, `squareGlasses`, `halfRimGlasses`, `catEyeGlasses`, `tintedSunglasses`, `pearlEarrings`, `hoopEarrings`, `starDropEarrings`, `hairClipDuo`, `silkHeadband`, `spaHeadband`, `hairBowTop`, `baseballCap`, `beretHat`, `beanieHat`, `sunHat`, `neckHeadphones`, `chokerRibbon`, `pendantNecklace`, `pearlNecklace`, `silkScarf`, `stethoscope`, `nameBadge`, `crossbodyStrap`, `backpackStraps`, `bandaidCheek`, `flowerClip`, `sportSweatband`, `earbudsWireless`
- **`shoeStyle` (30 kiểu giày dép)**:
  `sneakerClassic`, `chunkyDadShoe`, `canvasHighTop`, `sportRunner`, `maryJane`, `balletFlat`, `loaferPenny`, `oxfordFormal`, `chelseaBoot`, `combatBoot`, `ankleBootHeel`, `kittenHeel`, `platformShoes`, `strapSandal`, `sportSandal`, `slideSlipper`, `bunnySlipper`, `clogCrocs`, `boatShoe`, `retroStripeSneaker`, `velcroKidShoe`, `rainBoot`, `espadrille`, `moccasin`, `basketballHigh`, `tennisCourt`, `socksAndLoafer`, `ribbonPump`, `slipOnCanvas`, `trailSneaker`

## Từ vựng hành động, bối cảnh & hiệu ứng

- `scene`: `street`, `bedroom`, `bathroom`, `classroom`, `studio`, `closeup`, `cafe`
- `pose` (48 tư thế): `idle`, `wave`, `point`, `hold`, `give`, `shy`, `wash`, `thumbs`, `cheer`, `think`, `sad`, `present`, `walk`, `run`, `jump`, `bow`, `confident`, `crossed`, `pickup`, `inspectItem`, `squeeze`, `openJar`, `dropper`, `spray`, `holdBox`, `drink`, `apply`, `pat`, `checkFace`, `applyLip`, `washHair`, `scratchHead`, `smellProduct`, `takePill`, `mirrorCheck`, `readBook`, `tired`, `celebrate`, `whisper`, `ok`, `peace`, `heart`, `count`, `stop`, `shrug`, `clap`, `pointDown`, `phone`
- `handL` / `handR` (30 dáng bàn tay 21 khớp): `relaxed`, `open`, `splay`, `fist`, `point`, `thumbsUp`, `peace`, `ok`, `heartFinger`, `pinch`, `holdTube`, `squeezeTube`, `holdSpray`, `holdJar`, `pinchDropper`, `holdBox`, `holdCup`, `phoneHold`, `holdLipstick`, `holdMirror`, `holdBook`, `pinchPill`, `cupPalm`, `presentPalm`, `touchFace`, `chinRest`, `countOne`, `countTwo`, `countThree`, `waveSpread`
- `expr`: `neutral`, `happy`, `sad`, `shy`, `surprised`, `smug`, `love`, `worried`
- `fx`: `dust`, `sparkle`, `sunrays`, `bubbles`, `foam`, `dirtAway`, `droplets`, `hearts`, `sunmoon`, `cart`, `flash`, `oilShine`
