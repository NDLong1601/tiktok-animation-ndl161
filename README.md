# tiktok-animation-ndl161

Tự động dựng **video TikTok 9:16 hoạt hình 2.5D** giới thiệu sản phẩm, với cảnh và hành động nhân vật khớp từng câu trong file voice. Bạn chỉ cần đưa vào **1 file voice + 1 ảnh sản phẩm**; kết quả là video 1080x1920 có phụ đề chạy chữ và hiệu ứng âm thanh.

<p align="center">
  <img src="docs/images/demo.gif" width="260" alt="Demo video sữa rửa mặt AWSOOYOR" />
</p>

![Các cảnh trong video mẫu](docs/images/xem-truoc.jpg)

*Video mẫu: sữa rửa mặt AWSOOYOR, voice 33 giây, 20 cảnh ([shots.json](projects/awsooyor-sua-rua-mat/shots.json)).*

---

## Mục lục

1. [Cách hoạt động](#1-cách-hoạt-động)
2. [Cài đặt](#2-cài-đặt)
3. [Làm một video mới (từng bước)](#3-làm-một-video-mới-từng-bước)
4. [Viết shots.json](#4-viết-shotsjson)
5. [Thư viện có sẵn: tư thế, biểu cảm, bối cảnh, hiệu ứng](#5-thư-viện-có-sẵn)
6. [Hiệu ứng âm thanh và nhạc nền](#6-hiệu-ứng-âm-thanh-và-nhạc-nền)
7. [Dùng với Claude (skill)](#7-dùng-với-claude-skill)
8. [Cấu trúc thư mục](#8-cấu-trúc-thư-mục)
9. [Lỗi thường gặp](#9-lỗi-thường-gặp)

---

## 1. Cách hoạt động

```mermaid
flowchart LR
    A[voice.wav] --> B[pipeline/transcribe.py<br/>nhận dạng giọng nói tiếng Việt]
    B --> C[timeline.json<br/>mốc thời gian từng từ<br/>+ biên độ giọng]
    C --> D[shots.json<br/>danh sách cảnh khớp từng câu]
    P[product.png] --> E
    D --> E[scripts/render.mjs<br/>Remotion vẽ SVG]
    S[public/sfx/*.wav] --> E
    E --> F[out/ten.mp4<br/>1080x1920 · 30fps<br/>phụ đề + SFX]
```

- **Nhân vật, bối cảnh, hiệu ứng đều vẽ bằng code (SVG)**, nên mọi video giữ đúng một phong cách, không cần API tạo ảnh, không tốn phí.
- **Mốc thời gian từng từ** lấy bằng mô hình nhận dạng giọng nói tiếng Việt (sherpa-onnx zipformer), chạy offline.
- **Phụ đề** tô vàng từng từ đúng lúc đọc; **nhãn chữ** trỏ vào đối tượng (kiểu video "Tất Tần Tật").
- **SFX** tự gắn theo chuyển cảnh, nhãn chữ, hiệu ứng và biểu cảm.

## 2. Cài đặt

Cần: **Node.js 20+**, **Python 3.10+**, **ffmpeg** (có trong PATH), **git**.

```bash
git clone https://github.com/NDLong1601/tiktok-animation-ndl161.git
cd tiktok-animation-ndl161
npm install
pip install sherpa-onnx numpy
```

Windows: cài ffmpeg bằng `winget install Gyan.FFmpeg` rồi mở lại terminal. Kiểm tra bằng `ffmpeg -version`.

Lần đầu chạy `transcribe.py` sẽ tự tải mô hình nhận dạng giọng nói (~250 MB) vào `~/.cache/tiktok-anim/`. Lần đầu render, Remotion tự tải Chrome Headless Shell.

## 3. Làm một video mới (từng bước)

### Bước 1. Tạo thư mục dự án

```bash
mkdir projects/ten-san-pham
cp "đường/dẫn/Voice.wav" projects/ten-san-pham/voice.wav
ffmpeg -i "đường/dẫn/anh-san-pham.webp" projects/ten-san-pham/product.png
```

Tên thư mục viết không dấu, không khoảng trắng. Voice nhận wav/mp3/m4a, dài 30 giây đến 2 phút.

### Bước 2. Bóc lời thoại và mốc thời gian

```bash
python3 pipeline/transcribe.py projects/ten-san-pham
```

Kết quả in ra từng câu kèm thời gian:

```
32.971s, 151 từ, 16 câu -> projects/ten-san-pham/timeline.json
[  0.00-  2.12] làn da phát sáng dưới ánh nắng hóa ra là
[  2.12-  4.16] có thật ngay cả mấy bạn nam cũng âm thầm
...
```

Mở `timeline.json`, **sửa chính tả** trong trường `"w"` nếu nhận sai (ví dụ `trông mộng` thành `trong mộng`). Không sửa `s`/`e`.

### Bước 3. Viết danh sách cảnh `shots.json`

Mỗi cảnh dài 1–2,5 giây, bắt đầu đúng lúc một ý mới được đọc. Xem [mục 4](#4-viết-shotsjson). Cách nhanh nhất: sao chép [`projects/awsooyor-sua-rua-mat/shots.json`](projects/awsooyor-sua-rua-mat/shots.json) rồi sửa, hoặc nhờ Claude viết ([mục 7](#7-dùng-với-claude-skill)).

### Bước 4. Xem thử vài khung hình

```bash
node scripts/render.mjs projects/ten-san-pham --stills 1,5,9,15
```

Ảnh PNG nằm trong `out/`. Kiểm tra: phụ đề không che mặt, nhãn chữ không tràn mép, hành động đúng nghĩa câu đang đọc.

Muốn chỉnh trực quan, tua từng khung:

```bash
node scripts/render.mjs projects/ten-san-pham --prepare
npm run studio
```

### Bước 5. Render video

```bash
node scripts/render.mjs projects/ten-san-pham
# -> out/ten-san-pham.mp4
```

30 giây video mất khoảng 1 phút.

## 4. Viết shots.json

```jsonc
{
  "productImage": "product.png",
  "productColors": ["#ffffff", "#4aa3e0"],          // màu thân + màu nhấn của tuýp vẽ trong tay nhân vật
  "characters": {
    "me":      { "gender": "female", "skin": "#f6cfae", "hair": "long",  "hairColor": "#3a2418", "shirt": "#ff8fab" },
    "ban_nam": { "gender": "male",   "skin": "#efc29c", "hair": "spiky", "hairColor": "#1f1a17", "shirt": "#5aa9e6" }
  },
  "captions": { "enabled": true, "maxWords": 4, "y": 0.69 },
  "shots": [
    {
      "start": 0.0, "end": 1.3,                      // giây, lấy từ timeline.json
      "scene": "closeup", "tint": "#ffe3a8",
      "camera": { "zoom": [1.0, 1.12] },             // zoom chậm trong suốt cảnh
      "actors": [{ "id": "ban_nam", "x": 0.5, "y": 1.2, "scale": 2.3, "expr": "smug", "glow": true }],
      "fx": ["sunrays", "sparkle"],
      "label": { "text": "da phát sáng", "x": 0.5, "y": 0.14 }
    },
    {
      "start": 14.55, "end": 15.55,
      "scene": "studio", "product": { "mode": "hero" }, "fx": ["bubbles", "flash"]
    }
  ]
}
```

| Trường | Ý nghĩa |
| --- | --- |
| `scene` | bối cảnh (xem [mục 5](#5-thư-viện-có-sẵn)); `tint` đổi màu nền cho `studio`/`closeup` |
| `camera.zoom`, `panX`, `panY` | zoom và lia máy từ giá trị đầu đến cuối cảnh, hậu cảnh trôi chậm hơn (parallax) |
| `actors[]` | `id` nhân vật, `x`/`y` vị trí chân (tỉ lệ 0–1), `scale`, `pose`, `expr`, `handL`/`handR` (dáng bàn tay 5 ngón), `showRig` (hiện khung xương), `glow`, `oily`, `flip`, `look` (-1/1), `talking` (nhép miệng), `enter` (pop/left/right/none) |
| `product` | `hero` / `pedestal` = sản phẩm tách nền lơ lửng trên bệ tỏa sáng; `card` = sticker gọn đặt theo `x`/`y`/`scale` |
| `bench` | đặc tả mặt bàn / cận bàn tay Show, Don't Tell (`pickup`, `squeezeFoam`, `wipeClean`, `moistureTouch`, `oilBlot`, `calendarCheck`, `priceTag`, `pourFilter`) dùng với `scene: "bench"` |
| `mg[]` | Motion Graphics (`chu`, `so`, `nhan`, `tem`, `gach`, `soSanh`) nhấn từ khóa và số liệu |
| `transition`, `punch`, `shake` | Chuyển cảnh 5 frame không blur (`slideLeft`, `slideRight`, `pushUp`, `zoomPop`, `wipeLeft`), nảy `punch` và rung `shake` |
| `label` | nhãn chữ thường; thêm `tx`/`ty` để vẽ đường chỉ vào đối tượng |
| `badge` | nhãn tròn đỏ góc trên phải, ví dụ `"ƯU ĐÃI"` |
| `fx[]` | hiệu ứng hình (xem [mục 5](#5-thư-viện-có-sẵn)) |
| `sfx[]`, `noAutoSfx` | thêm SFX tay / tắt SFX tự động cho cảnh |
| `cover` | cấu hình poster ảnh bìa TikTok (`line1`, `line2`, `theme`, `badge`, `stillTime`) -> xuất `out/<ten>-anh-bia.jpg` |

Vị trí gợi ý: cảnh rộng `y` 0.86–0.9, `scale` 0.9–1.15; cận mặt `y: 1.2, scale: 2.3, enter: "none"`. Phụ đề ở `y` 0.69, nên đặt mặt nhân vật trên 0.6 hoặc dưới 0.8.

**Quy tắc kể chuyện** (đầy đủ trong [skill/SKILL.md](skill/SKILL.md)):

1. Cảnh đầu là **hook**: cận mặt + `glow`/`sparkle` + nhãn ngắn.
2. Minh hoạ **đúng nghĩa đen** câu đang đọc: "ra đường" → `street`, "rửa mặt" → `bathroom` + `wash` + `foam`.
3. **Trước / sau**: vấn đề dùng `oily` + `sad`; sau khi dùng sản phẩm thì `glow` + `happy`.
4. Nhắc tới sản phẩm → `studio` + `product: hero`. Nói về giá → `badge`.
5. Cảnh cuối là **CTA**: `product: card` + `fx: ["cart"]` + nhãn "bấm giỏ hàng".

## 5. Thư viện có sẵn

### Bộ khung xương toàn thân & bàn tay 5 ngón

Nhân vật có đầy đủ khớp hông, đùi, gối, cổ chân, mũi giày, cột sống, đầu, vai, khuỷu tay, cổ tay và **5 ngón tay 3 đốt** (CMC/MCP/IP ngón cái; MCP/PIP/DIP cho 4 ngón trỏ–út). Bật `"showRig": true` trên một `actor` để kiểm tra khớp xương, hoặc tuỳ biến riêng tay trái/phải qua `"handL"` / `"handR"`.

> **Xem trực tiếp trên trình duyệt (web tĩnh offline):** Mở file [thu-vien-dong-tac.html](thu-vien-dong-tac.html) để duyệt động 32 hành động, 21 dáng bàn tay 5 ngón, bật/tắt khung xương và chế độ X-Ray. Khi sửa code nhân vật, chạy `npm run build:web` để cập nhật lại file HTML tĩnh này.

![Khung xương nhân vật mẫu](docs/images/khung-xuong-nhan-vat.jpg)

![Thư viện dáng bàn tay 5 ngón](docs/images/ban-tay-ngon-tay.jpg)

Dáng bàn tay (`handL` / `handR`): `relaxed` · `open` · `splay` · `fist` · `point` · `thumbsUp` · `peace` · `ok` · `heartFinger` · `pinch` · `holdTube` · `squeezeTube` · `cupPalm` · `presentPalm` · `touchFace` · `chinRest` · `phoneHold` · `countOne` · `countTwo` · `countThree` · `waveSpread`

### Tư thế cơ bản (`pose`)

![Tư thế](docs/images/tu-the.jpg)

`idle` · `wave` · `point` · `hold` (cầm sản phẩm) · `give` (đưa sản phẩm) · `shy` · `wash` (rửa mặt) · `thumbs` · `cheer` · `think` · `sad` · `present`

### 20 hành động mới trong thư viện mẫu

![Hành động mới](docs/images/hanh-dong-moi.jpg)

`walk` · `run` · `jump` · `bow` · `confident` · `crossed` · `squeeze` · `apply` · `pat` · `checkFace` · `spray` · `ok` · `peace` · `heart` · `count` · `stop` · `shrug` · `clap` · `pointDown` · `phone`

### Biểu cảm (`expr`)

![Biểu cảm](docs/images/bieu-cam.jpg)

`neutral` · `happy` · `sad` · `shy` · `surprised` · `smug` · `love` · `worried`

### Da phát sáng / bóng dầu và ảnh sản phẩm

![Da và sản phẩm](docs/images/da-va-san-pham.jpg)

`"glow": true` · `"oily": true` · `"product": {"mode": "hero"}` + `"badge": "ƯU ĐÃI"`

### Bối cảnh (`scene`)

![Bối cảnh](docs/images/boi-canh.jpg)

`street` · `cafe` · `office` · `gym` · `livingRoom` · `bedroom` · `bathroom` · `classroom` · `studio` · `closeup`

### Hiệu ứng hình (`fx`)

![Hiệu ứng](docs/images/hieu-ung.jpg)

`sparkle` · `sunrays` · `bubbles` · `foam` · `dirtAway` · `droplets` · `hearts` · `sunmoon` · `cart` · thêm `dust`, `flash`, `oilShine`

### Nhân vật (`characters`)

| Trường | Giá trị |
| --- | --- |
| `gender` | `female` (mặc định mặc váy, có mi cong) / `male` |
| `hair` | `long` · `bob` · `bun` · `short` · `spiky` |
| `skin`, `hairColor`, `shirt`, `pants`, `shoes`, `eyeColor` | mã màu hex |
| `bottom` | `skirt` / `pants` |
| `glasses` | `true` để đeo kính |

## 6. Hiệu ứng âm thanh và nhạc nền

SFX tự gắn khi render, không cần khai báo:

| Khi nào | Âm |
| --- | --- |
| Chuyển cảnh | `whoosh` |
| Hiện nhãn chữ | `pop` |
| `sparkle` / `sunrays` / nhân vật `glow` | `twinkle` / `shimmer` |
| `bubbles` · `foam` · `dirtAway` · `droplets` · `hearts` | `bubble` · `squish` · `swoosh_air` · `drip` · `boing` |
| Sản phẩm hero, `sunmoon` | `ding` |
| `badge` | `cash` (ka-ching) |
| `cart` | `click` |
| Biểu cảm `shy` · `surprised` · `sad` | `slide_down` · `slide_up` · `sad` (kèn wah wah) |

- Thêm tay trong một cảnh: `"sfx": [{ "name": "ding", "at": 0.3, "volume": 0.4 }]`
- Tắt: `"noAutoSfx": true` (một cảnh) hoặc `"autoSfx": false` (cả video). Giảm chung: `"sfxVolume": 0.7`
- Âm thanh được tạo bằng `python3 pipeline/make_sfx.py`. Muốn âm thật hơn, đặt file `.wav` **cùng tên** vào `public/sfx/` để thay.

**Nhạc nền tự động (Sidechain Ducking)**: mặc định `musicAuto` bật (`public/music/relaxed.mp3` hoặc `musicPreset: "upbeat"`), tự hạ xuống dưới giọng đọc (~`-14 dB`) khi có lời thoại và nâng mượt ở khoảng nghỉ. Muốn dùng nhạc riêng, đặt file nhạc vào thư mục dự án và thêm vào `shots.json`:

```json
"music": "nhac-nen.mp3",
"musicVolume": 0.32
```

Sau khi render MP4, `scripts/render.mjs` tự động chuẩn hóa âm lượng về `-15 LUFS`, xuất phụ đề `out/<ten>.srt` và tạo poster bìa TikTok `out/<ten>-anh-bia.jpg` qua `scripts/make_cover.py`.

## 7. Dùng với Antigravity & Claude (skill)

Skill **video-hoat-hinh-san-pham** đã được cài đặt tại `.agents/skills/video-hoat-hinh-san-pham/SKILL.md` (Antigravity tự nhận diện trong workspace) và `C:\Users\PC\.gemini\config\skills\video-hoat-hinh-san-pham\SKILL.md` (toàn cục), đồng bộ với [skill/SKILL.md](skill/SKILL.md). Chỉ cần nhắn:

> Dùng skill video-hoat-hinh-san-pham dựng video cho sản phẩm trong thư mục `C:\Users\PC\Downloads\<ngày>\<tên sản phẩm>`

Agent sẽ tự bóc lời, sửa chính tả, viết `shots.json`, xem thử khung hình, render và chép `video-hoat-hinh.mp4` vào lại thư mục đó.

Xem mẫu khung xương & dáng tay trực quan trong Remotion Studio (`npm run studio`): `CharacterRigBlueprint`, `HandFingerShowcase`, `ActionLibraryShowcase`, `ClassicPosesShowcase`.

## 8. Cấu trúc thư mục

| Đường dẫn | Nội dung |
| --- | --- |
| `pipeline/prepare_product.py` | Tách nền ảnh sản phẩm (`rembg`) -> `product-cutout.png` & `product-sticker.png` |
| `pipeline/transcribe.py` | Bóc lời thoại + mốc thời gian từng từ + biên độ giọng |
| `pipeline/make_sfx.py` | Tổng hợp/fallback hiệu ứng âm thanh vào `public/sfx/` (kèm kho Mixkit thật) |
| `scripts/make_cover.py` | Tạo ảnh bìa poster TikTok 1080×1920 chuẩn vùng lưới 3:4 |
| `scripts/render.mjs` | Kiểm tra shot list, tách nền, render mp4, loudnorm `-15 LUFS`, xuất `.srt` & ảnh bìa |
| `src/Video.tsx` | Ghép cảnh, chuyển cảnh, nhãn, badge, sản phẩm tách nền, phụ đề 1 dòng, SFX & nhạc nền ducking |
| `src/characters/` | Nhân vật SVG: 30×8 bộ phận, 48 tư thế, 30 bàn tay 21 khớp cầm trực tiếp sản phẩm thật |
| `src/scenes/` | 10 bối cảnh sống động, mỗi bối cảnh 3 lớp (xa / giữa / tiền cảnh) |
| `src/fx/` | Hiệu ứng hình (`Fx.tsx`) + Motion Graphics nhấn ý chính (`MotionGraphics.tsx`) |
| `src/types.ts` | Kiểu dữ liệu đầy đủ của `shots.json` |
| `projects/awsooyor-sua-rua-mat/` | Dự án mẫu hoàn chỉnh |
| `skill/SKILL.md` | Quy tắc cho Claude |
| `QUY_TRINH.md` | Tóm tắt quy trình |
| `docs/images/` | Ảnh minh hoạ trong README |

Thêm bối cảnh / tư thế / hiệu ứng mới: sửa `src/scenes/Scenes.tsx`, `src/characters/Character.tsx`, `src/fx/Fx.tsx`, rồi thêm tên vào `src/types.ts`.

## 9. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| `ffmpeg: command not found` | Cài ffmpeg và mở lại terminal |
| `chưa khai báo nhân vật "x"` | Thêm `x` vào `characters` trong `shots.json` |
| Phụ đề sai chữ | Sửa trường `"w"` trong `timeline.json` rồi render lại |
| Hình cảnh lệch so với lời | Đổi `start`/`end` theo mốc `s` của từ trong `timeline.json` |
| Tải mô hình nhận dạng chậm/lỗi | Tải tay `sherpa-onnx-zipformer-vi-2025-04-20.tar.bz2` từ [GitHub release sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models), giải nén vào `~/.cache/tiktok-anim/` |
| Muốn dùng Chrome có sẵn | Đặt biến môi trường `REMOTION_CHROME=đường/dẫn/chrome` |

---

Font: Be Vietnam Pro (SIL Open Font License). Remotion miễn phí cho cá nhân và công ty tối đa 3 người; lớn hơn cần [mua giấy phép](https://www.remotion.dev/license).
