# tiktok-animation-ndl161

Tự động dựng video TikTok 9:16 giới thiệu sản phẩm theo phong cách hoạt hình 2.5D (nhân vật đầu to kiểu giấy cắt, bối cảnh low-poly, ánh sáng ấm, hạt bụi, nhãn chữ trỏ vào đối tượng), với cảnh và hành động nhân vật khớp từng câu trong file voice.

```
voice + ảnh sản phẩm
   │  pipeline/transcribe.py   (nhận dạng giọng nói tiếng Việt, mốc từng từ, biên độ giọng)
   ▼
timeline.json ──► shots.json (danh sách cảnh: bối cảnh, nhân vật, tư thế, biểu cảm, hiệu ứng, nhãn)
   │  scripts/render.mjs       (Remotion, vẽ SVG, phụ đề tô sáng từng từ)
   ▼
out/<ten>.mp4  1080x1920 30fps
```

## Cài đặt

```bash
npm install
pip install sherpa-onnx numpy     # cần ffmpeg trong PATH
```

## Dùng

```bash
mkdir projects/ten-san-pham
cp voice.wav projects/ten-san-pham/voice.wav
ffmpeg -i anh.webp projects/ten-san-pham/product.png

python3 pipeline/transcribe.py projects/ten-san-pham      # -> timeline.json
# viết projects/ten-san-pham/shots.json (xem ví dụ projects/awsooyor-sua-rua-mat/shots.json)
node scripts/render.mjs projects/ten-san-pham --stills 1,5,9   # xem nhanh vài khung
node scripts/render.mjs projects/ten-san-pham                  # -> out/ten-san-pham.mp4
```

Xem và chỉnh trực tiếp: `node scripts/render.mjs projects/<ten> --prepare && npm run studio`.

Quy tắc viết `shots.json` và danh sách bối cảnh / tư thế / biểu cảm / hiệu ứng có sẵn: [skill/SKILL.md](skill/SKILL.md). Kiểu dữ liệu: [src/types.ts](src/types.ts).

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `pipeline/transcribe.py` | Bóc lời thoại + mốc thời gian (sherpa-onnx zipformer tiếng Việt, tự tải mô hình) |
| `scripts/render.mjs` | Kiểm tra shot list, chép tài nguyên, render mp4 hoặc ảnh xem thử |
| `src/Video.tsx` | Ghép cảnh, camera zoom/pan có parallax, nhãn chữ, badge, ảnh sản phẩm, phụ đề |
| `src/characters/` | Nhân vật SVG có rig: tư thế tay, biểu cảm, chớp mắt, nhép miệng, da phát sáng / bóng dầu |
| `src/scenes/` | Bối cảnh: street, bedroom, bathroom, classroom, studio, closeup |
| `pipeline/make_sfx.py` | Tổng hợp 15 hiệu ứng âm thanh vào `public/sfx/` (tự gắn theo cảnh khi render) |
| `src/fx/` | Hiệu ứng: bụi, lấp lánh, tia nắng, bong bóng, bọt, bụi bẩn bay ra, giọt nước, tim, x2, giỏ hàng, flash |
| `projects/awsooyor-sua-rua-mat/` | Ví dụ hoàn chỉnh (33 giây, 20 cảnh) |

Font: Be Vietnam Pro (SIL Open Font License). Remotion miễn phí cho cá nhân và công ty tối đa 3 người; lớn hơn cần mua giấy phép.
