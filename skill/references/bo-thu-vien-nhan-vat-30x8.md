# Bảng Tham Chiếu Chi Tiết Thư Viện Nhân Vật 30×8 & Mẫu Kịch Bản Đặc Thù

Tài liệu này đi kèm với `SKILL.md`, liệt kê giải nghĩa từng mã trong **8 bộ thư viện × 30 loại (`240` thành phần)** và các mẫu cấu hình `shots.json` cho những kịch bản chuyển đổi hình thể phổ biến trên TikTok.

---

## 1. Chi tiết 30 Dáng Người (`bodyBuild`)

### Nhóm Nữ (`baseType: "female"` — 14 dáng)
| STT | Mã `bodyBuild` | Chiều cao / Đặc điểm giải phẫu | Ngách nội dung phù hợp |
|---|---|---|---|
| 1 | `femalePetite` | Rất thấp (~1m48), nhỏ nhắn nấm lùn | Phối đồ nấm lùn, mở đầu tăng chiều cao |
| 2 | `femaleShort` | Thấp (~1m53), chân ngắn vừa | Trước khi dùng sản phẩm tăng chiều cao |
| 3 | `femaleBalanced` | Chuẩn cân đối (~1m62), eo thon tự nhiên | Nhân vật chính đa dụng |
| 4 | `femaleTall` | Cao ráo thanh thoát (~1m70), chân dài | Sau tăng chiều cao, công sở, bác sĩ |
| 5 | `femaleModelTall` | Siêu mẫu (~1m78), tỉ lệ 5.3 đầu chân miên man | Thời trang, đỉnh cao so sánh vóc dáng |
| 6 | `femaleSkinny` | Rất gầy, vai hẹp, tay chân khẳng khiu | Trước khi dùng sữa/ngũ cốc tăng cân |
| 7 | `femaleSlim` | Mình hạc thon gọn chuẩn Hàn | Mỹ phẩm, skincare, thời trang |
| 8 | `femaleHourglass` | Ngực nở, eo con kiến, hông cong chữ S | Độ dáng, trà giữ dáng, thẩm mỹ |
| 9 | `femaleCurvy` | Đầy đặn quyến rũ, hông đùi tròn đầy | Thời trang bigsize/curvy, chăm sóc cơ thể |
| 10 | `femalePear` | Vai nhỏ, hông và đùi dưới đầy | Phối đồ che khuyết điểm hông đùi |
| 11 | `femaleChubby` | Má bánh bao, eo và bắp tay tròn dễ thương | Giai đoạn trung gian giảm cân, đồ ăn |
| 12 | `femalePlus` | Béo tròn rõ vòng bụng, bắp tay & đùi mập | Cảnh đầu kịch bản giảm cân / detox |
| 13 | `femaleFit` | Bụng phẳng, đùi săn gọn khỏe khoắn | Đích đến giảm cân, Yoga, Pilates, Eat Clean |
| 14 | `femaleAthletic` | Vai mở khỏe, cơ tay đùi dẻo dai | Thể thao, chạy bộ, nước điện giải |

### Nhóm Nam (`baseType: "male"` — 13 dáng)
| STT | Mã `bodyBuild` | Chiều cao / Đặc điểm giải phẫu | Ngách nội dung phù hợp |
|---|---|---|---|
| 15 | `maleShort` | Thấp (~1m58), chân ngắn | Trước khi tăng chiều cao / phối đồ hack dáng |
| 16 | `maleCompact` | Nhỏ con nhanh nhẹn (~1m64) | Học sinh, sinh viên, đời sống |
| 17 | `maleBalanced` | Cân đối chuẩn (~1m73), vai rộng vừa | Nam chính đa dụng |
| 18 | `maleTall` | Cao ráo soái ca (~1m82), lưng thẳng chân dài | Crush, tổng tài, bác sĩ, sau tăng chiều cao |
| 19 | `maleGiant` | Cao vượt trội (~1m92), tầm vóc bóng rổ | Đỉnh cao đối chiếu chiều cao |
| 20 | `maleSkinny` | Gầy khẳng khiu, vai hẹp, má hóp | Trước tăng cân / trước tập Gym |
| 21 | `maleLean` | Thư sinh mảnh mai trí thức | Học đường, sách, công nghệ |
| 22 | `maleFit` | Săn chắc gọn gàng, bụng phẳng | Sức khỏe, thời trang nam, sau giảm mỡ |
| 23 | `maleAthletic` | Thể thao vai chữ V, ngực nở gọn | Chạy bộ, cầu lông, bóng đá, sữa tắm nam |
| 24 | `maleMuscular` | Cơ bắp lực lưỡng, cơ ngực & chuột tay nổi rõ | PT Gym, Whey Protein, sinh lực phái mạnh |
| 25 | `maleBodybuilder` | Đại lực sĩ thể hình cuồn cuộn | Thể hình chuyên nghiệp, sức mạnh cực đại |
| 26 | `maleChubby` | Mũm mĩm phúc hậu, thân hình tròn | Gia đình, ẩm thực, trung gian giảm cân |
| 27 | `maleDadBod` | Bụng bia phệ rõ rệt công sở | Giải độc gan, giảm mỡ bụng, dân văn phòng |

### Nhóm Trẻ em & Tuổi dậy thì (`baseType: "child"` — 3 dáng)
| STT | Mã `bodyBuild` | Tỉ lệ cơ thể | Ngách nội dung phù hợp |
|---|---|---|---|
| 28 | `childToddler` | Bé mầm non (~2.8 đầu), bụng sữa, má phúng phính | Sữa bột, siro ăn ngon, đồ chơi bé nhỏ |
| 29 | `childBalanced` | Bé tiểu học (~3.1 đầu), nhanh nhẹn | Canxi cho bé, balo chống gù, học tập |
| 30 | `teenGrowing` | Thiếu niên cấp 2 (~3.8 đầu) đang vươn cao | Giai đoạn vàng tăng chiều cao dậy thì |

---

## 2. Mẫu Kịch Bản Biến Đổi Hình Thể Trong `shots.json`

### Mẫu A: Kịch bản Sản phẩm Tăng Chiều Cao (Thấp -> Vươn cao -> Đứng cạnh đối chiếu)
```json
{
  "visualStyle": "vividComic",
  "characters": {
    "minh": {
      "gender": "male",
      "bodyBuild": "maleShort",
      "skin": "#f6cbae",
      "faceStyle": "boyishFresh",
      "eyeStyle": "cleanBoy",
      "hair": "commaHair",
      "hairColor": "#231b24",
      "topStyle": "jerseySport",
      "shirt": "#f97316",
      "shirtAccent": "#ffffff",
      "bottomStyle": "sportShorts",
      "pants": "#1e293b",
      "accessory": "sportSweatband",
      "shoeStyle": "basketballHigh",
      "shoes": "#ea580c"
    }
  },
  "shots": [
    {
      "start": 0.0, "end": 2.0, "scene": "classroom",
      "note": "Trước đây tự ti vì thấp bé",
      "actors": [{ "id": "minh", "x": 0.5, "y": 0.94, "build": "maleShort", "pose": "shrug", "expr": "sad" }],
      "label": { "text": "từng thấp bé", "x": 0.5, "y": 0.14 }
    },
    {
      "start": 2.0, "end": 4.2, "scene": "bedroom",
      "note": "Bổ sung đều đặn mỗi ngày",
      "actors": [{ "id": "minh", "x": 0.5, "build": "maleShort", "pose": "drink", "expr": "happy" }]
    },
    {
      "start": 4.2, "end": 6.8, "scene": "street",
      "note": "Biến đổi cao vọt ngay trên khung hình!",
      "actors": [
        { "id": "minh", "x": 0.5, "morphFrom": "maleShort", "build": "maleGiant", "pose": "celebrate", "expr": "happy", "glow": true }
      ],
      "fx": ["sunrays", "sparkle"],
      "label": { "text": "cao vượt trội", "x": 0.5, "y": 0.14 }
    }
  ]
}
```

### Mẫu B: Kịch bản Bác Sĩ / Dược Sĩ Review Khoa Học
```json
{
  "visualStyle": "freshMint",
  "characters": {
    "bac_si": {
      "gender": "female",
      "bodyBuild": "femaleTall",
      "skin": "#fbd5bd",
      "faceStyle": "gentleExpert",
      "eyeStyle": "wiseExpert",
      "hair": "lowBun",
      "hairColor": "#231b24",
      "topStyle": "doctorCoat",
      "shirt": "#0ea5e9",
      "shirtAccent": "#0284c7",
      "bottomStyle": "straightPants",
      "pants": "#1e293b",
      "accessory": "stethoscope",
      "shoeStyle": "loaferPenny",
      "shoes": "#0284c7"
    }
  }
}
```

### Mẫu C: Kịch bản Giảm Cân / Độ Dáng (`femalePlus` -> `femaleHourglass`)
- Cảnh mở đầu dùng `"build": "femalePlus", "pose": "tired", "expr": "worried"`.
- Cảnh kiên trì dùng sản phẩm dùng `"build": "femaleChubby", "pose": "drink", "expr": "happy"`.
- Cảnh kết quả biến đổi mượt dùng `"morphFrom": "femaleChubby", "build": "femaleHourglass", "pose": "confident", "expr": "smug", "glow": true`.

---

## 3. Lưu ý phối hợp Tay Áo & Trang Phục
- **`doctorCoat`**: Luôn vẽ áo Blouse trắng khoác ngoài áo trong màu `shirt`, kèm huy hiệu chữ thập y tế ngực áo và tay áo dài trắng. Ghép rất hợp với `accessory: "stethoscope"` hoặc `"halfRimGlasses"` / `"nameBadge"`.
- **`tankSport` / `spaWrap`**: Tay trần hoàn toàn, lộ rõ đường nét cơ vai & chuột bắp tay khi đi cùng `maleMuscular`, `maleBodybuilder`, `femaleAthletic`.
- **`offShoulder`**: Trễ vai có bèo gấp ngang ngực và lộ xương quai xanh, hợp `chokerRibbon` / `pendantNecklace` / `starDropEarrings`.
- **`sweaterVest`**: Áo gile len màu `shirt` mặc ngoài sơ mi trắng dài tay.
- **`varsityJacket`**: Thân áo màu `shirt`, hai cánh tay dài phối màu `shirtAccent` và bo cổ tay sọc thể thao.
