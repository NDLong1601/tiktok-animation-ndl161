# Prompt mẫu: skill video-giay-san-pham

Chép một mẫu, thay phần trong ngoặc `< >`, rồi gửi. Gọi skill bằng `/video-giay-san-pham` ở đầu prompt, hoặc chỉ cần ghi "video giấy".

## 1. Một video

```
/video-giay-san-pham
Thư mục: C:\Users\PC\Downloads\<ngày>\<sản phẩm>\   (có Voice.wav + ảnh sản phẩm)
Sản phẩm: <tên đầy đủ>, <2-3 lợi ích chính>
Hook bìa: <dòng dẫn ngắn + cụm nhấn, ví dụ "Kin kít\nLà sạch?">
Bìa: tự chọn theo ngày đăng <dd/mm/yyyy>   (hoặc: tet / valentine / sale-11.11 / he ...)
Chế độ: nhanh
Giao video + ảnh bìa vào thư mục đó.
```

## 2. Một video, nhiều bìa để chọn

```
/video-giay-san-pham
Thư mục: C:\Users\PC\Downloads\<ngày>\<sản phẩm>\
Sản phẩm: <tên>, nhấn mạnh <lợi ích>
Bìa chính: sale-12.12, huy hiệu "-30%"
Bìa thêm: noel, dong, co-ban
Chế độ: thường (chất lượng cao nhất)
```

## 3. Theo lô: 1 sản phẩm, nhiều voice

```
/video-giay-san-pham
Chạy theo lô.
Thư mục: C:\Users\PC\Downloads\<ngày>\<sản phẩm>\   (1 ảnh sản phẩm + <N> file voice)
Tên lô: <ten-khong-dau>
Sản phẩm: <tên>, <lợi ích chính>
Mỗi video một kịch bản cảnh khác nhau (khu, nhân vật, góc máy), tiêu đề bìa khác nhau theo ý từng voice.
Bìa: tự chọn theo ngày đăng <dd/mm/yyyy>; thêm bìa <tet, sale-1.1>
Chế độ: nhanh, 15 fps   (bỏ "15 fps" nếu muốn chuyển động mượt)
Xem thử 1 ảnh mỗi cảnh của từng video rồi render cả lô, xong gửi tôi bảng: voice, độ dài, chủ đề bìa, ảnh bìa.
```

## 4. Chỉ làm lại bìa cho video có sẵn

```
/video-giay-san-pham
Làm lại bìa cho video ở C:\Users\PC\Downloads\<ngày>\<sản phẩm>\video-giay\
Chủ đề: tet, valentine, 8-3   (không render lại video)
```

## Danh sách chủ đề bìa

- Mùa: `xuan`, `he`, `thu`, `dong`
- Lễ: `tet`, `valentine`, `8-3`, `30-4`, `1-6`, `trung-thu`, `20-10`, `halloween`, `noel`
- Sale: `sale-1.1` … `sale-12.12`, `black-friday`, `sale-luong-ve`, `flash-sale`
- Trơn: `co-ban`
- `auto`: tự chọn theo ngày đăng (ưu tiên ngày sale, rồi lễ, rồi mùa)

## Thời gian (video 33 giây, chạy trên cloud)

| Chế độ | Một video | Lô 5 video |
|---|---|---|
| Thường | khoảng 40 phút | khoảng 3 giờ 20 phút |
| Nhanh | khoảng 7 phút | khoảng 35 phút |
| Nhanh, 15 fps | khoảng 4 phút | khoảng 20 phút |

Phần viết kịch bản cảnh của Claude cộng thêm khoảng 5–10 phút mỗi video.
