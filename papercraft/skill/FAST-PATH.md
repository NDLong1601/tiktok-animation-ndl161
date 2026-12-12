# Prompt Fast Path — video giấy pop-up + một bìa MƯA

Chép khối bên dưới vào Codex trong workspace `C:/Users/PC/Videos/tiktok-animation-ndl161`. Điền `Case MUA` và `Thư mục đầu vào`. Các dòng tùy chọn có thể để trống.

Chọn một mã bìa trước khi dựng. Các mã mùa là `xuan`, `he`, `thu`, `dong`. Các mã lễ là `tet`, `valentine`, `8-3`, `30-4`, `1-6`, `trung-thu`, `20-10`, `halloween`, `noel`. Các mã sale gồm `sale`, `sale-1.1` đến `sale-12.12`, `black-friday`, `sale-luong-ve`, `flash-sale`. Chọn `auto` để lấy một chủ đề theo ngày đăng hoặc `co-ban` để dùng bìa cơ bản.

```text
$video-giay-san-pham
Case MUA: <một mã chủ đề, ví dụ noel hoặc sale-12.12>
Thư mục đầu vào: <đường dẫn thư mục chứa voice, ảnh sản phẩm và lời thoại nếu có>
Ngày đăng nếu dùng auto: <YYYY-MM-DD, tùy chọn>
Voice cần dùng và thứ tự: <tên từng tệp theo thứ tự đọc, hoặc chỉ định một bản thu, tùy chọn>
Ảnh chính / tên sản phẩm: <tên tệp ảnh và tên sản phẩm đúng trên nhãn, tùy chọn>
Điểm cần nhấn / hook bìa hai dòng / huy hiệu: <thông tin đã có trong lời thoại hoặc tài liệu, tùy chọn>

Dựng và giao đúng 01 video TikTok giấy pop-up 3D và 01 ảnh bìa theo Case MUA đã chọn. Dùng Fast Path trong workspace C:/Users/PC/Videos/tiktok-animation-ndl161. Đọc SKILL.md và papercraft/README.md trước khi chạy. Theo dõi tới khi xuất xong và kiểm tra được hai tệp giao.

1. Chốt bìa trước khi dựng
   - Xác nhận mã bìa bằng cover.py --list. Nếu dòng Case MUA còn trống, hỏi tôi chọn một chủ đề ở bước đầu. Nếu tôi chọn auto, dùng ngày đăng được cung cấp, hoặc ngày hiện tại theo giờ Việt Nam nếu bỏ trống. Báo mã chủ đề cuối cùng và dùng mã đó trong film.json > cover.theme khi dựng.
   - Mỗi lần chỉ dùng một chủ đề. Giữ danh sách cover.themes trống. Truyền mã đã chốt bằng --theme vào deliver.py.

2. Chuẩn bị đúng tài liệu trong thư mục
   - Nhận voice WAV, MP3, M4A và ảnh sản phẩm PNG, JPG/JPEG, WEBP. Đọc tệp lời thoại nếu có. Kiểm kê tên, thứ tự và thời lượng voice. Giữ các tệp nguồn nguyên vẹn.
   - Một voice thì dùng tệp đó. Nhiều voice là các đoạn của cùng một bài thì ghép vào một voice.wav theo thứ tự tôi chỉ định. Nếu tôi chưa chỉ định, dùng thứ tự đánh số tự nhiên trong tên tệp (01, 02, 03…). Nếu các tệp rõ ràng là bản thu thay thế, dùng bản được chỉ định hoặc bản ghi final nếu xác định được. Hỏi lại nếu chưa xác định được bản thu hoặc sản phẩm cần dùng.
   - Dùng FFmpeg để chuẩn hóa các đoạn về cùng định dạng PCM trước khi nối. Nghe chỗ nối để giữ giọng tự nhiên, không mất tiếng đầu/cuối câu. Không dùng batch.py cho yêu cầu này vì mỗi lần chạy chỉ giao một video.
   - Tạo thư mục làm việc projects/<ten>/ và papercraft/films/<ten>/ với tên ASCII riêng cho lượt này. Nếu có nhiều ảnh cùng sản phẩm, ưu tiên ảnh chính diện rõ nhãn cho cảnh giới thiệu và bìa. Khử nền, cắt sát và kiểm tra viền trong suốt trước khi lưu product-cut.png. Giữ nguyên hình dạng, màu và chữ trên bao bì.

3. Bóc lời và viết cảnh bám voice
   - Trên Windows, đặt $env:PYTHONUTF8 = '1' trong phiên PowerShell. Ưu tiên interpreter C:/Users/PC/.codex/venvs/video-giay-san-pham/Scripts/python.exe nếu có. Dùng cùng interpreter cho tất cả lệnh python dưới đây. Kiểm tra Playwright bằng python -I -c "import playwright.sync_api" vì fast.py gọi capture.py ở chế độ cô lập. Nếu import lỗi, dùng môi trường ảo và cài playwright, sherpa-onnx, numpy, pillow trong môi trường đó. Kiểm tra FFmpeg, FFprobe và Chrome/Chromium.
   - Chạy python pipeline/transcribe.py projects/<ten> trên voice.wav đã chuẩn bị. Dùng timeline.json để canh từng từ. Nếu có lời thoại, đối chiếu tên riêng, từ sai dấu và cách viết nhãn theo tệp đó. Khi tệp lời khác bản thu, giữ nội dung thực sự nghe được và đồng bộ phụ đề theo bản thu.
   - Chốt hook từ chi tiết đáng nhớ nhất trong voice. Viết một dòng dẫn ngắn và một cụm nhấn lớn hơn ở dòng dưới, cùng diễn đạt một ý. Ví dụ "Mặt bóng tới mức\nRán trứng?". Ghi đúng dấu xuống dòng \n trong film.json > cover.title, tên sản phẩm trong cover.sub. Bám giá, mức giảm và tuyên bố hiệu quả trong đầu vào.
   - Dùng index.html của papercraft/films/awsooyor làm mẫu và viết film.json riêng. Chia theo ý lời thoại, bố trí 3–5 khu phù hợp sản phẩm và nối cảnh kín từ 0 đến hết voice. Cảnh thường dài khoảng 2–4,5 giây để đạo cụ có thời gian bật và đứng. Cho món giấy bật, chuyển động hoặc hạ ở đúng từ khóa. Mở bằng hình ảnh bắt ý trong giây đầu, có cảnh cận rõ nhãn khi nhắc sản phẩm và kết theo lời thoại. Chỉ đưa CTA hoặc mức ưu đãi cụ thể khi có trong đầu vào.
   - Chừa vùng phụ đề ở khoảng 66,5% chiều cao. Kiểm tra nhân vật, nhãn sản phẩm và chữ trong khung 9:16. Chụp một khung 540x960 ở mỗi cảnh bằng capture.py và xem contact sheet. Chụp lại các cảnh đã sửa nếu phát hiện lỗi.

4. Render nhanh và làm bìa
   - Chạy python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/film.mp4 --fps 30. Fast Path tự chọn 1080x1920 trên GPU (hoặc 720x1280 trên CPU) theo đoạn, giữ tiếng giấy PaperSound rồi ghép thành 1080x1920. Nếu Chrome không khởi động, chẩn đoán môi trường Playwright/Chrome trên Windows và thử lại. Giảm --jobs nếu máy thiếu tài nguyên.
   - Theo thứ tự: tạo phụ đề karaoke một dòng cố định chuẩn safe-zone (y = 0.665, chống chữ lẻ) bằng subtitles.py, burn-in ASS bằng FFmpeg với font papercraft/kit/fonts, thêm SFX đúng cue bằng sfx.py, rồi trộn nhạc energetic có ducking bằng music.py. Giữ voice rõ. Dùng đường dẫn tương đối trong bộ lọc ASS để tránh lỗi ký tự ổ đĩa trên Windows.
   - Chọn ảnh bìa 1080x1920 theo ĐÚNG mẫu bìa truyền thống mặc định (`style: "chibi"`, tuyệt đối không đặt `cover.style: "papercraft"` và không truyền `--cover-style papercraft` / `--allow-papercraft`). Dùng nền cảnh giấy, nhân vật Chibi + bộ khung `bia-mua` theo mã MUA, ảnh sản phẩm đã tách nền và huy hiệu. Bố trí bảng "Bấm giỏ hàng" (cart với "stick": false, "pointer": "downLeft") trước mặt bục trưng bày để thoáng trên dòng phụ đề cố định. Xem bản thu nhỏ theo vùng 3:4 (y=240 đến 1680). Kiểm tra cụm nhấn nổi rõ, hai dòng hook có khoảng cách và tên sản phẩm, huy hiệu, nhân vật, sản phẩm đều nằm trong khung. Chạy deliver.py vào thư mục giao, lấy anh-bia.jpg để giao. Khi chỉ thay ảnh bìa, chạy cover.py từ MP4 có sẵn.

5. Kiểm tra và giao đúng hai tệp
   - Kiểm tra bằng FFprobe: MP4 1080x1920, H.264 + AAC, 30 fps, thời lượng khớp voice và có track tiếng. Kiểm tra hình và nghe đoạn đầu, cảnh sản phẩm, đoạn nối voice nếu có, đoạn cuối. Mở JPEG để kiểm tra đúng chủ đề, rõ nhãn và chữ trong vùng an toàn.
   - Giao <thư mục đầu vào>/video-giay/video-giay.mp4 và <thư mục đầu vào>/video-giay/anh-bia.jpg. Nếu thư mục giao đã có dữ liệu, dùng thư mục có hậu tố để tránh ghi đè. Giữ timeline, ảnh xem trước, log và bản render trung gian trong workspace.
   - Khi xong, trả hai liên kết tệp, thời lượng video, mã chủ đề bìa và thứ tự file voice nếu có ghép.
```
