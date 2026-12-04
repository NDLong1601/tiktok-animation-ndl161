import type { CharDef, Expr, Fx, HandPreset, Pose, SceneName } from '../types';

export type PoseCategory = 'all' | 'skincare' | 'daily' | 'locomotion' | 'gesture' | 'classic';

export interface PoseMeta {
  id: Pose;
  titleVi: string;
  descVi: string;
  category: Exclude<PoseCategory, 'all'>;
  defaultExpr: Expr;
  badge?: string;
}

export const POSE_CATEGORIES: { id: PoseCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả (48)' },
  { id: 'skincare', label: 'Cầm nắm & Mỹ phẩm (14)' },
  { id: 'daily', label: 'Đời sống & Sách/TPCN (6)' },
  { id: 'locomotion', label: 'Vận động 2.5D (6)' },
  { id: 'gesture', label: 'Cử chỉ & CTA TikTok (10)' },
  { id: 'classic', label: 'Giao tiếp cơ bản (12)' },
];

export const POSE_CATALOG: PoseMeta[] = [
  // 14 thao tác cầm nắm & đưa lên mặt / môi / mũi / tóc
  { id: 'pickup', titleVi: 'Nhặt & Nâng sản phẩm', descVi: 'Khuỵu nhẹ -> mở tay chạm bục -> khép 5 ngón nhấc lên', category: 'skincare', defaultExpr: 'happy', badge: 'CẦM NẮM' },
  { id: 'hold', titleVi: 'Cầm trụ sản phẩm', descVi: 'Nữ nâng cạnh má kiểu beauty blogger, Nam cầm ngang ngực tự tin', category: 'classic', defaultExpr: 'smug', badge: 'NAM≠NỮ' },
  { id: 'give', titleVi: 'Đưa mời sản phẩm (3/4)', descVi: 'Xoay 3/4 đưa sản phẩm phóng nhẹ về phía người xem + tay mời', category: 'classic', defaultExpr: 'happy', badge: 'CẦM NẮM' },
  { id: 'inspectItem', titleVi: 'Cầm soi bảng thành phần', descVi: 'Tay trái đưa SP ra ngoài, đầu xoay nhìn nhãn, ngón trỏ phải chỉ dòng chữ', category: 'skincare', defaultExpr: 'happy', badge: 'CẦM NẮM' },
  { id: 'spray', titleVi: 'Xịt khoáng (Sương rõ nét)', descVi: 'Ngón trỏ ấn vòi phun chóp sương rộng + hạt ẩm lấp lánh trên má, mắt nhắm thư giãn', category: 'skincare', defaultExpr: 'happy', badge: 'XỊT SƯƠNG' },
  { id: 'dropper', titleVi: 'Nhỏ tinh chất Serum', descVi: 'Tay trái giữ lọ Serum bên ngoài, tay phải kẹp 2 ngón bầu cao su đưa ống pipette cạnh má', category: 'skincare', defaultExpr: 'love', badge: 'CẦM NẮM' },
  { id: 'squeeze', titleVi: 'Bóp tuýp kem ra lòng tay', descVi: 'Tay phải siết bóp tuýp dốc ngược, giọt kem rơi đúng lòng bàn tay trái khụm hứng', category: 'skincare', defaultExpr: 'happy', badge: 'CẦM NẮM' },
  { id: 'openJar', titleVi: 'Ôm hũ & Nhúm lấy kem', descVi: 'Tay trái ôm hũ mở nắp, tay phải nhúm 2 ngón lấy kem mịn', category: 'skincare', defaultExpr: 'happy', badge: 'CẦM NẮM' },
  { id: 'apply', titleVi: 'Thoa kem lên má', descVi: 'Tay co giãn mềm xoa tròn lên 3 chấm kem trắng trên má, tay kia cầm tuýp', category: 'skincare', defaultExpr: 'happy', badge: 'TAY LINH HOẠT' },
  { id: 'pat', titleVi: 'Vỗ nhẹ thẩm thấu', descVi: 'Hai bàn tay vỗ luân phiên lên hai má kèm gợn sáng thẩm thấu', category: 'skincare', defaultExpr: 'love', badge: 'TAY LINH HOẠT' },
  { id: 'applyLip', titleVi: 'Thoa son / Dưỡng môi', descVi: 'Tay co giãn đưa đầu son vát chạm chuẩn môi (Nữ cầm thêm gương tay!)', category: 'skincare', defaultExpr: 'happy', badge: 'MỚI · LÊN MÔI' },
  { id: 'smellProduct', titleVi: 'Ngửi hương sản phẩm', descVi: 'Đưa hũ kem mở nắp dưới mũi, mắt nhắm tận hưởng làn hương thơm', category: 'skincare', defaultExpr: 'happy', badge: 'MỚI · LÊN MŨI' },
  { id: 'mirrorCheck', titleVi: 'Cầm gương soi da', descVi: 'Tay trái cầm gương bầu dục lấp lánh, tay phải chạm kiểm tra da má', category: 'skincare', defaultExpr: 'happy', badge: 'MỚI' },
  { id: 'washHair', titleVi: 'Gội đầu tạo bọt', descVi: 'Hai tay co giãn đưa lên đỉnh đầu massage đám bọt dầu gội bồng bềnh', category: 'skincare', defaultExpr: 'happy', badge: 'MỚI · LÊN ĐẦU' },
  { id: 'wash', titleVi: 'Rửa mặt hai tay', descVi: 'Hai bàn tay xoa tròn đều hai bên gò má', category: 'classic', defaultExpr: 'happy' },
  { id: 'checkFace', titleVi: 'Soi kiểm tra da', descVi: 'Một tay chống hông, tay kia chạm nhẹ má kiểm tra tình trạng da', category: 'skincare', defaultExpr: 'worried' },

  // 6 thao tác đời sống, sách, TPCN, văn phòng
  { id: 'drink', titleVi: 'Uống bình ống hút', descVi: 'Tay co giãn đưa cốc lên dưới cằm để ĐẦU ỐNG HÚT CHẠM ĐÚNG MÔI chúm xinh', category: 'daily', defaultExpr: 'happy', badge: 'CHUẨN MÔI' },
  { id: 'holdBox', titleVi: 'Bê hộp sản phẩm 2 tay', descVi: 'Hộp 3D cỡ lớn chính giữa ngực, hai tay ôm đối xứng hai cạnh hộp gọn gàng', category: 'daily', defaultExpr: 'happy', badge: '2 TAY ÔM' },
  { id: 'takePill', titleVi: 'Uống viên nhai / TPCN', descVi: 'Tay trái cầm lọ vitamin, tay phải nhúm viên nang đưa lên gần miệng', category: 'daily', defaultExpr: 'happy', badge: 'MỚI · TPCN' },
  { id: 'readBook', titleVi: 'Cầm đọc sách mở', descVi: 'Hai tay đỡ cuốn sách mở hai trang, mắt đảo đọc theo dòng chữ', category: 'daily', defaultExpr: 'neutral', badge: 'MỚI · SÁCH' },
  { id: 'scratchHead', titleVi: 'Gãi đầu bối rối', descVi: 'Đưa tay lên gãi đầu kèm dấu chấm hỏi thắc mắc / ngứa da đầu', category: 'daily', defaultExpr: 'worried', badge: 'MỚI' },
  { id: 'tired', titleVi: 'Mỏi cổ vai gáy', descVi: 'Vai sụ nhẹ, tay xoa bóp sau gáy cho cảnh dân văn phòng mệt mỏi', category: 'daily', defaultExpr: 'worried', badge: 'MỚI' },

  // 6 vận động & dáng đứng 2.5D
  { id: 'walk', titleVi: 'Bước đi 3/4 (8 pha)', descVi: 'Chu kỳ 8 pha thực tế (Contact-Down-Passing-Up), Nữ đánh hông mềm, Nam sải rộng', category: 'locomotion', defaultExpr: 'happy', badge: 'NAM≠NỮ' },
  { id: 'run', titleVi: 'Chạy thể thao 3/4', descVi: 'Đổ thân về trước, tóc bay ngược gió, vắt gót cao, tay đánh dọc sườn', category: 'locomotion', defaultExpr: 'surprised', badge: '2.5D' },
  { id: 'jump', titleVi: 'Bật nhảy co gối', descVi: 'Nữ co hai gót đáng yêu, Nam bật gối thể thao, Trẻ em nhảy ngôi sao bung rộng!', category: 'locomotion', defaultExpr: 'happy', badge: 'NAM≠NỮ≠BÉ' },
  { id: 'bow', titleVi: 'Cúi chào lịch sự', descVi: 'Nữ khép 2 tay trước bụng cúi dịu dàng, Nam đặt 1 tay ngang ngực lịch thiệp', category: 'locomotion', defaultExpr: 'happy', badge: 'NAM≠NỮ' },
  { id: 'confident', titleVi: 'Chống nạnh tự tin', descVi: 'Nữ đẩy hông chữ S duyên dáng, Nam đứng tấn rộng vai chữ V khoẻ khoắn', category: 'locomotion', defaultExpr: 'smug', badge: 'NAM≠NỮ' },
  { id: 'crossed', titleVi: 'Khoanh tay trước ngực', descVi: 'Cẳng tay chồng lớp thực, khuỷu hạ tự nhiên, hai bàn tay ôm bắp tay', category: 'locomotion', defaultExpr: 'smug' },

  // 10 cử chỉ ngón tay & CTA TikTok
  { id: 'pointDown', titleVi: 'Chỉ xuống giỏ hàng', descVi: 'Chồm người nhìn xuống góc trái, chỉ thẳng kèm mũi tên kép động (CTA TikTok)', category: 'gesture', defaultExpr: 'happy', badge: 'CTA RÕ NÉT' },
  { id: 'clap', titleVi: 'Vỗ tay hoan hô', descVi: 'Hai bàn tay xoè vỗ nhịp rõ 5 ngón kèm vòng sóng âm & tia sáng', category: 'gesture', defaultExpr: 'happy', badge: 'SÓNG ÂM' },
  { id: 'phone', titleVi: 'Cầm & Lướt điện thoại', descVi: 'Khuỷu khép sát sườn tự nhiên, máy lớn rõ, đầu cúi nhìn màn hình & ngón trỏ lướt', category: 'gesture', defaultExpr: 'neutral', badge: 'CẦM NẮM' },
  { id: 'shrug', titleVi: 'Nhún vai thắc mắc 🤷', descVi: 'Vai nhấc cao, khuỷu khép sát eo, hai bàn tay ngửa chếch 45° + dấu ?', category: 'gesture', defaultExpr: 'worried' },
  { id: 'heart', titleVi: 'Thả tim (Nam/Nữ/Bé)', descVi: 'Nữ bắn tim cạnh má, Nam bắn tim ngang vai ngầu, Bé vòng 2 tay tim lớn trên đầu!', category: 'gesture', defaultExpr: 'love', badge: 'NAM≠NỮ≠BÉ' },
  { id: 'peace', titleVi: 'Chữ V / Peace ✌️', descVi: 'Nữ nghiêng đầu co gót chân, Nam giơ chữ V điềm tĩnh, Bé giơ chữ V cả 2 tay!', category: 'gesture', defaultExpr: 'happy', badge: 'NAM≠NỮ≠BÉ' },
  { id: 'ok', titleVi: 'Dấu hiệu OK 👌', descVi: 'Bàn tay phóng nhẹ rõ vòng tròn O khép khít, khuỷu tay thu gọn tự nhiên', category: 'gesture', defaultExpr: 'happy' },
  { id: 'count', titleVi: 'Đếm số 1-2-3', descVi: 'Bàn tay dựng thẳng ngang vai bật lần lượt 1, 2, 3 ngón rõ nét', category: 'gesture', defaultExpr: 'happy' },
  { id: 'stop', titleVi: 'Giơ tay ra hiệu dừng', descVi: 'Lòng bàn tay dựng thẳng xoè 5 ngón lắc nhẹ ngăn lại', category: 'gesture', defaultExpr: 'surprised' },
  { id: 'whisper', titleVi: 'Bật mí bí mật (Suỵt!)', descVi: 'Chồm nhẹ người, khum bàn tay bên khoé miệng chia sẻ bí kíp nhỏ', category: 'gesture', defaultExpr: 'smug', badge: 'MỚI' },

  // Các tư thế giao tiếp cơ bản còn lại
  { id: 'idle', titleVi: 'Đứng tự nhiên', descVi: 'Nữ dáng chữ S mềm, Nam vai rộng vững chãi, Trẻ em nhún nhảy hiếu kỳ', category: 'classic', defaultExpr: 'neutral', badge: 'NAM≠NỮ≠BÉ' },
  { id: 'wave', titleVi: 'Vẫy tay chào', descVi: 'Vẫy bàn tay thoáng ngoài đầu không che mắt, lắc cổ tay thân thiện', category: 'classic', defaultExpr: 'happy' },
  { id: 'point', titleVi: 'Chỉ ngón trỏ ngang', descVi: 'Một tay chống hông, tay phải duỗi chỉ điểm rõ nét', category: 'classic', defaultExpr: 'happy' },
  { id: 'shy', titleVi: 'Ngại ngùng đỏ mặt', descVi: 'Má ửng hồng đậm + mắt liếc e thẹn + miệng ω; Nữ ôm má, Nam gãi sau gáy ngượng!', category: 'classic', defaultExpr: 'shy', badge: 'NAM≠NỮ' },
  { id: 'thumbs', titleVi: 'Giơ ngón cái 👍', descVi: 'Khuỷu khép gọn, ngón cái dựng 90° ngang vai (Trẻ em giơ cả 2 tay 👍👍!)', category: 'classic', defaultExpr: 'happy', badge: 'NAM≠NỮ≠BÉ' },
  { id: 'present', titleVi: 'Mở tay giới thiệu', descVi: 'Nữ mở đón 2 tay duyên dáng, Nam cử chỉ MC 1 tay mở lịch lãm', category: 'classic', defaultExpr: 'happy', badge: 'NAM≠NỮ' },
  { id: 'cheer', titleVi: 'Reo vui chiến thắng', descVi: 'Hai tay vươn cao thoáng trên đầu, nhún nhảy vui sướng', category: 'classic', defaultExpr: 'happy' },
  { id: 'celebrate', titleVi: 'Ăn mừng Fist-Pump', descVi: 'Giật hai nắm đấm "Yes!" trước ngực đầy năng lượng', category: 'classic', defaultExpr: 'happy', badge: 'MỚI' },
  { id: 'think', titleVi: 'Chống cằm suy nghĩ', descVi: 'Tay trái đỡ khuỷu tay phải, ngón trỏ chạm cằm, mắt ngước suy tư', category: 'classic', defaultExpr: 'neutral' },
  { id: 'sad', titleVi: 'Buồn rầu ủ rũ', descVi: 'Vai sụ xuống, đầu cúi, ánh mắt trùng xuống', category: 'classic', defaultExpr: 'sad' },
];

export interface HandMeta {
  id: HandPreset;
  titleVi: string;
  descVi: string;
  group: 'basic' | 'gesture' | 'action';
  previewRot: number;
}

export const HAND_CATALOG: HandMeta[] = [
  { id: 'holdTube', titleVi: 'Cầm trụ tuýp SP', descVi: '4 ngón quấn ngang mặt trước, cái đối chiếu cạnh bên', group: 'action', previewRot: 0 },
  { id: 'squeezeTube', titleVi: 'Siết bóp tuýp kem', descVi: '5 ngón siết thắt eo tuýp dốc ngược nặn kem chảy ra', group: 'action', previewRot: 0 },
  { id: 'holdSpray', titleVi: 'Cầm & Ấn vòi xịt', descVi: '3 ngón ôm thân, ngón trỏ ấn vòi phun chóp sương rõ nét', group: 'action', previewRot: 0 },
  { id: 'pinchDropper', titleVi: 'Kẹp 2 ngón Ống Serum', descVi: 'Chỉ ngón cái & trỏ kẹp bầu cao su, lộ trọn ống thuỷ tinh & giọt tinh chất', group: 'action', previewRot: 0 },
  { id: 'holdJar', titleVi: 'Ôm hũ kem / TPCN', descVi: 'Lòng bàn tay và 5 ngón ôm tròn quanh thân hũ', group: 'action', previewRot: 0 },
  { id: 'holdCup', titleVi: 'Cầm cốc ống hút', descVi: '5 ngón ôm thân cốc, ống hút nghiêng sẵn về phía môi', group: 'action', previewRot: 0 },
  { id: 'holdLipstick', titleVi: 'Kẹp thỏi son môi', descVi: 'Ngón cái & trỏ kẹp thân son đưa đầu son vát chạm môi', group: 'action', previewRot: 0 },
  { id: 'holdMirror', titleVi: 'Cầm gương soi tay', descVi: '5 ngón nắm gọn cán gương bầu dục', group: 'action', previewRot: 0 },
  { id: 'pinchPill', titleVi: 'Nhúm viên nang TPCN', descVi: '2 đầu ngón kẹp gọn viên vitamin hai màu', group: 'action', previewRot: 0 },
  { id: 'holdBox', titleVi: 'Đỡ hộp sản phẩm', descVi: 'Ngón cái giữ viền trước, 4 ngón đỡ hông hộp 3D', group: 'action', previewRot: 0 },
  { id: 'holdBook', titleVi: 'Đỡ sách mở 2 trang', descVi: 'Bàn tay đỡ bìa sách mở rộng', group: 'action', previewRot: 0 },
  { id: 'phoneHold', titleVi: 'Đỡ điện thoại (Pinky Shelf)', descVi: '3 ngón ôm cạnh, ngón út kê đáy máy, ngón cái tì viền', group: 'action', previewRot: 0 },
  { id: 'cupPalm', titleVi: 'Bàn tay khụm hứng', descVi: 'Cung bàn tay & 5 ngón uốn lõm hướng lên để hứng kem', group: 'action', previewRot: -90 },
  { id: 'presentPalm', titleVi: 'Lòng bàn tay mời', descVi: 'Bàn tay mở ngửa mềm mại hướng lên giới thiệu', group: 'action', previewRot: 180 },
  { id: 'touchFace', titleVi: 'Áp nhẹ lên má', descVi: 'Mu bàn tay nhìn ngoài, các ngón khép mềm chạm da mặt', group: 'action', previewRot: 180 },
  { id: 'chinRest', titleVi: 'Chống cằm suy tư', descVi: 'Ngón trỏ duỗi chạm cằm, 3 ngón sau cuộn gọn', group: 'action', previewRot: 180 },

  { id: 'thumbsUp', titleVi: 'Giơ ngón cái 👍', descVi: '4 ngón cuộn ngang thành nắm, ngón cái dựng thẳng đứng', group: 'gesture', previewRot: -98 },
  { id: 'ok', titleVi: 'Vòng tròn OK 👌', descVi: 'Đầu cái & trỏ chạm khít tạo vòng O tròn, 3 ngón xoè', group: 'gesture', previewRot: 180 },
  { id: 'heartFinger', titleVi: 'Bắn tim ngón tay 🫰', descVi: 'Ngón cái bắt chéo trước đốt xa ngón trỏ tạo tim V', group: 'gesture', previewRot: 180 },
  { id: 'peace', titleVi: 'Chữ V (Peace) ✌️', descVi: 'Ngón trỏ & giữa tách chữ V hướng lên, cái khoá áp-út', group: 'gesture', previewRot: 180 },
  { id: 'point', titleVi: 'Chỉ ngón trỏ ☝️', descVi: 'Ngón trỏ duỗi thẳng hướng lên, 3 ngón gập gọn vào lòng', group: 'gesture', previewRot: 180 },
  { id: 'pinch', titleVi: 'Nhúm 2 ngón 🤏', descVi: 'Đối chiếu đầu ngón cái và trỏ nhúm vật nhỏ', group: 'gesture', previewRot: -115 },
  { id: 'countOne', titleVi: 'Đếm số 1', descVi: 'Bật thẳng 1 ngón trỏ rõ nét', group: 'gesture', previewRot: 180 },
  { id: 'countTwo', titleVi: 'Đếm số 2', descVi: 'Bật 2 ngón trỏ và giữa', group: 'gesture', previewRot: 180 },
  { id: 'countThree', titleVi: 'Đếm số 3', descVi: 'Bật 3 ngón trỏ, giữa và áp út', group: 'gesture', previewRot: 180 },

  { id: 'relaxed', titleVi: 'Thả lỏng tự nhiên', descVi: 'Chuỗi gập nghỉ giải phẫu: trỏ hơi cong -> út cong dần', group: 'basic', previewRot: 180 },
  { id: 'open', titleVi: 'Mở bàn tay 5 ngón', descVi: '5 ngón mở thẳng tự nhiên lộ rõ cung khớp bàn-ngón', group: 'basic', previewRot: 180 },
  { id: 'splay', titleVi: 'Xoè căng 5 ngón', descVi: 'Các ngón dạng rộng tối đa quanh trục ngón giữa', group: 'basic', previewRot: 180 },
  { id: 'waveSpread', titleVi: 'Xoè vẫy chào', descVi: 'Các ngón mở mềm mại dùng khi lắc cổ tay chào', group: 'basic', previewRot: 180 },
  { id: 'fist', titleVi: 'Nắm đấm giải phẫu', descVi: '4 đốt giữa gập khít vào lòng, ngón cái khoá ngang phía ngoài', group: 'basic', previewRot: 180 },
];

export const COMPARE_SHOWCASE_POSES: { pose: Pose; expr: Expr; label: string; note: string }[] = [
  { pose: 'shy', expr: 'shy', label: 'Ngại ngùng (shy)', note: 'Nữ ôm hai má ửng hồng · Nam gãi sau gáy ngượng · Bé che má lắc lư' },
  { pose: 'heart', expr: 'love', label: 'Thả tim (heart)', note: 'Nữ bắn tim cạnh má · Nam bắn tim ngang vai ngầu · Bé vòng 2 tay tim lớn trên đầu' },
  { pose: 'drink', expr: 'happy', label: 'Đưa cốc lên môi (drink)', note: 'Tay co giãn tự động chạm ống hút đúng vào môi trên cả 3 chiều cao Nam / Nữ / Bé!' },
  { pose: 'applyLip', expr: 'happy', label: 'Thoa dưỡng môi (applyLip)', note: 'Đầu son chạm chuẩn môi không gãy khuỷu; Nữ tự động cầm thêm gương soi' },
  { pose: 'spray', expr: 'happy', label: 'Xịt khoáng (spray)', note: 'Ngón trỏ ấn vòi phun chóp sương rộng + hạt ẩm trên má, mắt nhắm thư giãn' },
  { pose: 'dropper', expr: 'love', label: 'Nhỏ Serum (dropper)', note: 'Tay trái giữ lọ thoáng ngoài ngực, tay phải kẹp gọn 2 ngón bầu cao su lộ trọn ống nhỏ' },
  { pose: 'walk', expr: 'happy', label: 'Bước đi 3/4 (walk)', note: 'Chu kỳ 8 pha thực tế: Nữ đánh hông mềm · Nam sải rộng · Bé bước nhanh' },
  { pose: 'jump', expr: 'happy', label: 'Bật nhảy (jump)', note: 'Nữ co gót đáng yêu · Nam bật gối thể thao · Bé nhảy ngôi sao bung rộng' },
];

export const EXPR_CATALOG: { id: Expr; label: string }[] = [
  { id: 'neutral', label: 'Bình thường' },
  { id: 'happy', label: 'Vui vẻ' },
  { id: 'smug', label: 'Tự tin / Nháy' },
  { id: 'love', label: 'Yêu thích ❤️' },
  { id: 'surprised', label: 'Ngạc nhiên' },
  { id: 'shy', label: 'Ngại ngùng 😳' },
  { id: 'worried', label: 'Lo lắng' },
  { id: 'sad', label: 'Buồn' },
];

export const SCENE_CATALOG: { id: SceneName | 'blueprint'; label: string }[] = [
  { id: 'blueprint', label: '📐 Lưới kỹ thuật' },
  { id: 'studio', label: 'Studio' },
  { id: 'street', label: 'Đường phố' },
  { id: 'bedroom', label: 'Phòng ngủ' },
  { id: 'bathroom', label: 'Phòng tắm' },
  { id: 'classroom', label: 'Lớp học' },
  { id: 'closeup', label: 'Cận cảnh' },
  { id: 'cafe', label: 'Quán cà phê' },
];

export const FX_CATALOG: { id: Fx; label: string }[] = [
  { id: 'sparkle', label: '✨ Lấp lánh' },
  { id: 'sunrays', label: '☀️ Tia nắng' },
  { id: 'bubbles', label: '🫧 Bong bóng' },
  { id: 'foam', label: '🧼 Bọt rửa mặt' },
  { id: 'droplets', label: '💧 Giọt ẩm' },
  { id: 'hearts', label: '💗 Trái tim' },
  { id: 'dust', label: '🌾 Hạt bụi' },
  { id: 'dirtAway', label: '💨 Bay bụi bẩn' },
  { id: 'oilShine', label: '✨ Bóng dầu' },
  { id: 'sunmoon', label: '☀️🌙 x2 ngày đêm' },
  { id: 'cart', label: '🛒 Giỏ hàng' },
  { id: 'flash', label: '⚡ Lóe sáng' },
];

export interface LineupScenario {
  id: string;
  titleVi: string;
  descVi: string;
  showRuler?: boolean;
  members: {
    label: string;
    subLabel: string;
    def: CharDef;
    pose: Pose;
    expr: Expr;
    morphFrom?: CharDef['bodyBuild'];
  }[];
}

export const BODY_SCENARIO_LINEUPS: LineupScenario[] = [
  {
    id: 'height-male',
    titleVi: '📏 Kịch bản Tăng Chiều Cao Nam (Thấp -> Cao dần -> Đang vươn cao)',
    descVi: 'Đầu giữ tỉ lệ tự nhiên, xương đùi/cẳng chân/thân dài dần trên cùng mặt sàn + cột cuối biểu diễn biến đổi cao dần trực tiếp!',
    showRuler: true,
    members: [
      {
        label: 'Bé 8 tuổi',
        subLabel: 'childBalanced',
        pose: 'drink',
        expr: 'happy',
        def: {
          gender: 'male', bodyType: 'child', bodyBuild: 'childBalanced', artStyle: 'vividComic',
          skin: '#fbd5bd', faceStyle: 'childPudgy', eyeStyle: 'babyButton', hair: 'mushroomBowl', hairColor: '#34221b',
          topStyle: 'overallsTop', shirt: '#ff9f1c', shirtAccent: '#ffffff', bottomStyle: 'denimShorts', pants: '#2563eb',
          accessory: 'bandaidCheek', shoeStyle: 'velcroKidShoe', shoes: '#ef4444',
        },
      },
      {
        label: 'Dậy thì (~1m50)',
        subLabel: 'teenGrowing',
        pose: 'idle',
        expr: 'worried',
        def: {
          gender: 'male', bodyType: 'child', bodyBuild: 'teenGrowing', artStyle: 'vividComic',
          skin: '#fbd5bd', faceStyle: 'boyishFresh', eyeStyle: 'cleanBoy', hair: 'ahogeFluffy', hairColor: '#34221b',
          topStyle: 'tshirtRinger', shirt: '#38bdf8', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e3a8a',
          accessory: 'backpackStraps', shoeStyle: 'sneakerClassic', shoes: '#0284c7',
        },
      },
      {
        label: 'Nam Thấp (~1m58)',
        subLabel: 'maleShort',
        pose: 'shrug',
        expr: 'sad',
        def: {
          gender: 'male', bodyBuild: 'maleShort', artStyle: 'webtoon',
          skin: '#f6cbae', faceStyle: 'boyishFresh', eyeStyle: 'almondClarity', hair: 'commaHair', hairColor: '#231b24',
          topStyle: 'jerseySport', shirt: '#f97316', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e293b',
          accessory: 'sportSweatband', shoeStyle: 'basketballHigh', shoes: '#ea580c',
        },
      },
      {
        label: 'Cao Ráo (~1m82)',
        subLabel: 'maleTall',
        pose: 'thumbs',
        expr: 'happy',
        def: {
          gender: 'male', bodyBuild: 'maleTall', artStyle: 'webtoon',
          skin: '#f6cbae', faceStyle: 'koreanIdol', eyeStyle: 'gentlemanWarm', hair: 'commaHair', hairColor: '#231b24',
          topStyle: 'jerseySport', shirt: '#f97316', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e293b',
          accessory: 'none', shoeStyle: 'basketballHigh', shoes: '#ea580c',
        },
      },
      {
        label: '⚡ Biến đổi Cao 1m92',
        subLabel: 'morph: Short -> Giant',
        pose: 'celebrate',
        expr: 'happy',
        morphFrom: 'maleShort',
        def: {
          gender: 'male', bodyBuild: 'maleGiant', artStyle: 'anime',
          skin: '#f6cbae', faceStyle: 'sharpJaw', eyeStyle: 'sportyFierce', hair: 'undercutQuiff', hairColor: '#231b24',
          topStyle: 'varsityJacket', shirt: '#2563eb', shirtAccent: '#ffffff', bottomStyle: 'joggerTrack', pants: '#0f172a',
          accessory: 'neckHeadphones', shoeStyle: 'basketballHigh', shoes: '#2563eb',
        },
      },
    ],
  },
  {
    id: 'weight-female',
    titleVi: '🔥 Kịch bản Giảm Cân & Độ Dáng Nữ (Béo tròn -> Mũm mĩm -> Đồng hồ cát -> Thon gọn)',
    descVi: 'Thay đổi chân thực độ phồng bụng, má bánh bao, bắp tay, đùi và vòng eo con kiến trên cùng nhân vật!',
    showRuler: false,
    members: [
      {
        label: 'Trước: Béo tròn',
        subLabel: 'femalePlus',
        pose: 'checkFace',
        expr: 'worried',
        def: {
          gender: 'female', bodyBuild: 'femalePlus', artStyle: 'pastel',
          skin: '#ffe3d3', faceStyle: 'plumpRound', eyeStyle: 'puppyDroop', hair: 'bun', hairColor: '#523426',
          topStyle: 'tshirtCrew', shirt: '#fb7185', shirtAccent: '#fff0f3', bottomStyle: 'sweatpantsCozy', pants: '#475569',
          accessory: 'spaHeadband', shoeStyle: 'slideSlipper', shoes: '#f472b6',
        },
      },
      {
        label: 'Mũm mĩm dễ thương',
        subLabel: 'femaleChubby',
        pose: 'drink',
        expr: 'happy',
        def: {
          gender: 'female', bodyBuild: 'femaleChubby', artStyle: 'pastel',
          skin: '#ffe3d3', faceStyle: 'chubbyBun', eyeStyle: 'sparkleBig', hair: 'highPonytail', hairColor: '#523426',
          topStyle: 'hoodie', shirt: '#f472b6', shirtAccent: '#ffffff', bottomStyle: 'leggingsYoga', pants: '#334155',
          accessory: 'sportSweatband', shoeStyle: 'sportRunner', shoes: '#ec4899',
        },
      },
      {
        label: 'Đồng hồ cát',
        subLabel: 'femaleHourglass',
        pose: 'confident',
        expr: 'smug',
        def: {
          gender: 'female', bodyBuild: 'femaleHourglass', artStyle: 'idolGlow',
          skin: '#ffe3d3', faceStyle: 'vlineSoft', eyeStyle: 'catWing', hair: 'longWavy', hairColor: '#523426',
          topStyle: 'cropTee', shirt: '#e11d48', shirtAccent: '#ffe4e6', bottomStyle: 'flaredPants', pants: '#1e293b',
          accessory: 'hoopEarrings', shoeStyle: 'platformShoes', shoes: '#e11d48',
        },
      },
      {
        label: 'Siêu mẫu 1m78',
        subLabel: 'femaleModelTall',
        pose: 'peace',
        expr: 'love',
        def: {
          gender: 'female', bodyBuild: 'femaleModelTall', artStyle: 'luxuryChic',
          skin: '#ffe3d3', faceStyle: 'slimModel', eyeStyle: 'foxSlant', hair: 'himeCut', hairColor: '#231b24',
          topStyle: 'offShoulder', shirt: '#7c3aed', shirtAccent: '#ede9fe', bottomStyle: 'pleatedSkirt', pants: '#1e1b4b',
          accessory: 'chokerRibbon', shoeStyle: 'ankleBootHeel', shoes: '#4c1d95',
        },
      },
      {
        label: '⚡ Đang thon gọn dần',
        subLabel: 'morph: Plus -> Fit',
        pose: 'cheer',
        expr: 'happy',
        morphFrom: 'femalePlus',
        def: {
          gender: 'female', bodyBuild: 'femaleFit', artStyle: 'idolGlow',
          skin: '#ffe3d3', faceStyle: 'koreanIdol', eyeStyle: 'idolStarry', hair: 'highPonytail', hairColor: '#73482f',
          topStyle: 'tankSport', shirt: '#ec4899', shirtAccent: '#fbcfe8', bottomStyle: 'leggingsYoga', pants: '#1e293b',
          accessory: 'earbudsWireless', shoeStyle: 'chunkyDadShoe', shoes: '#f43f5e',
        },
      },
    ],
  },
  {
    id: 'muscle-male',
    titleVi: '💪 Kịch bản Tăng Cân · Giảm Bụng Bia · Tăng Cơ Nam (Gầy -> Bụng bia -> Cơ bắp -> Lực sĩ)',
    descVi: 'Phù hợp sản phẩm Whey Protein, Gym, Ngũ cốc tăng cân, Giải độc gan / Giảm mỡ nội tạng nam giới!',
    showRuler: false,
    members: [
      {
        label: 'Gầy khẳng khiu',
        subLabel: 'maleSkinny',
        pose: 'tired',
        expr: 'sad',
        def: {
          gender: 'male', bodyBuild: 'maleSkinny', artStyle: 'storybook',
          skin: '#f6cbae', faceStyle: 'gauntHollow', eyeStyle: 'sleepySoft', hair: 'middlePartCurtain', hairColor: '#34221b',
          topStyle: 'tankSport', shirt: '#94a3b8', shirtAccent: '#ffffff', bottomStyle: 'denimShorts', pants: '#334155',
          accessory: 'roundGlasses', shoeStyle: 'slipOnCanvas', shoes: '#475569',
        },
      },
      {
        label: 'Bụng bia công sở',
        subLabel: 'maleDadBod',
        pose: 'shrug',
        expr: 'worried',
        def: {
          gender: 'male', bodyBuild: 'maleDadBod', artStyle: 'sleek',
          skin: '#f1be9b', faceStyle: 'mustacheRetro', eyeStyle: 'wiseExpert', hair: 'sideSweptMale', hairColor: '#231b24',
          topStyle: 'officeTie', shirt: '#e0f2fe', shirtAccent: '#dc2626', bottomStyle: 'chinosBelt', pants: '#334155',
          accessory: 'halfRimGlasses', shoeStyle: 'oxfordFormal', shoes: '#1e293b',
        },
      },
      {
        label: 'Thể thao vai chữ V',
        subLabel: 'maleAthletic',
        pose: 'hold',
        expr: 'happy',
        def: {
          gender: 'male', bodyBuild: 'maleAthletic', artStyle: 'webtoon',
          skin: '#f1be9b', faceStyle: 'athleticCut', eyeStyle: 'cleanBoy', hair: 'short', hairColor: '#231b24',
          topStyle: 'poloShirt', shirt: '#0d9488', shirtAccent: '#ccfbf1', bottomStyle: 'tailoredShorts', pants: '#1e293b',
          accessory: 'none', shoeStyle: 'retroStripeSneaker', shoes: '#0f766e',
        },
      },
      {
        label: 'Cơ bắp lực lưỡng',
        subLabel: 'maleMuscular',
        pose: 'confident',
        expr: 'smug',
        def: {
          gender: 'male', bodyBuild: 'maleMuscular', artStyle: 'pop',
          skin: '#e7ae86', faceStyle: 'stubbleCool', eyeStyle: 'sportyFierce', hair: 'buzzFade', hairColor: '#231b24',
          topStyle: 'tankSport', shirt: '#ef4444', shirtAccent: '#fef2f2', bottomStyle: 'sportShorts', pants: '#18181b',
          accessory: 'sportSweatband', shoeStyle: 'sportRunner', shoes: '#dc2626',
        },
      },
      {
        label: 'Lực sĩ Thể hình',
        subLabel: 'maleBodybuilder',
        pose: 'celebrate',
        expr: 'happy',
        def: {
          gender: 'male', bodyBuild: 'maleBodybuilder', artStyle: 'pop',
          skin: '#d8986e', faceStyle: 'squareHero', eyeStyle: 'boldPopEye', hair: 'undercutQuiff', hairColor: '#231b24',
          topStyle: 'tankSport', shirt: '#f59e0b', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e293b',
          accessory: 'earbudsWireless', shoeStyle: 'trailSneaker', shoes: '#d97706',
        },
      },
    ],
  },
  {
    id: 'multi-video-styles',
    titleVi: '🎬 5 Phong Cách Nhân Vật Khác Nhau Giữa Các Video (Không bao giờ trùng lặp)',
    descVi: 'Mỗi video dùng 1 phong cách nét vẽ + mặt + tóc + trang phục + phụ kiện hoàn toàn riêng biệt!',
    showRuler: false,
    members: [
      {
        label: 'Video 1: Bác sĩ Y khoa',
        subLabel: 'freshMint · doctorCoat',
        pose: 'takePill',
        expr: 'happy',
        def: {
          gender: 'female', bodyBuild: 'femaleTall', artStyle: 'freshMint',
          skin: '#fbd5bd', faceStyle: 'gentleExpert', eyeStyle: 'wiseExpert', hair: 'lowBun', hairColor: '#231b24',
          topStyle: 'doctorCoat', shirt: '#0ea5e9', shirtAccent: '#0284c7', bottomStyle: 'pencilSkirt', pants: '#1e293b',
          accessory: 'stethoscope', shoeStyle: 'kittenHeel', shoes: '#334155',
        },
      },
      {
        label: 'Video 2: Beauty Idol',
        subLabel: 'idolGlow · offShoulder',
        pose: 'applyLip',
        expr: 'love',
        def: {
          gender: 'female', bodyBuild: 'femaleSlim', artStyle: 'idolGlow',
          skin: '#ffe3d3', faceStyle: 'moleUnderEye', eyeStyle: 'idolStarry', hair: 'longSidePart', hairColor: '#8c4a38', hairHighlight: '#f0b87a',
          topStyle: 'offShoulder', shirt: '#fb7185', shirtAccent: '#fff1f2', bottomStyle: 'tieredRuffleSkirt', pants: '#fda4af',
          accessory: 'starDropEarrings', shoeStyle: 'maryJane', shoes: '#e11d48',
        },
      },
      {
        label: 'Video 3: Nam Hàn Quốc',
        subLabel: 'cozyCream · sweaterVest',
        pose: 'readBook',
        expr: 'happy',
        def: {
          gender: 'male', bodyBuild: 'maleLean', artStyle: 'cozyCream',
          skin: '#fbd5bd', faceStyle: 'koreanIdol', eyeStyle: 'koreanMonolid', hair: 'commaHair', hairColor: '#523426',
          topStyle: 'sweaterVest', shirt: '#b45309', shirtAccent: '#ffffff', bottomStyle: 'cuffedJeans', pants: '#1e3a8a',
          accessory: 'roundGlasses', shoeStyle: 'loaferPenny', shoes: '#451a03',
        },
      },
      {
        label: 'Video 4: GenZ Street',
        subLabel: 'anime · wolfCut',
        pose: 'phone',
        expr: 'smug',
        def: {
          gender: 'female', bodyBuild: 'femalePetite', artStyle: 'anime',
          skin: '#f6cbae', faceStyle: 'sunBlushBand', eyeStyle: 'catWing', hair: 'wolfCut', hairColor: '#4a3b59', hairHighlight: '#c084fc',
          topStyle: 'zipHoodie', shirt: '#7c3aed', shirtAccent: '#fde047', bottomStyle: 'cargoPants', pants: '#334155',
          accessory: 'neckHeadphones', shoeStyle: 'combatBoot', shoes: '#1e1b4b',
        },
      },
      {
        label: 'Video 5: Bé Mầm Non',
        subLabel: 'vividComic · spaceBuns',
        pose: 'heart',
        expr: 'love',
        def: {
          gender: 'female', bodyType: 'child', bodyBuild: 'childToddler', artStyle: 'vividComic',
          skin: '#ffe3d3', faceStyle: 'childPudgy', eyeStyle: 'babyButton', hair: 'spaceBuns', hairColor: '#34221b',
          topStyle: 'sailorCollar', shirt: '#fef08a', shirtAccent: '#2563eb', bottomStyle: 'pleatedSkirt', pants: '#2563eb',
          accessory: 'flowerClip', shoeStyle: 'velcroKidShoe', shoes: '#f43f5e',
        },
      },
    ],
  },
];

export const CHAR_PRESETS: { id: string; label: string; def: CharDef }[] = [
  {
    id: 'nu-idol-han',
    label: '👩 Nữ Idol Hàn Quốc (Tóc xoăn sóng · Áo nơ)',
    def: {
      gender: 'female', bodyType: 'female', bodyBuild: 'femaleBalanced', artStyle: 'idolGlow',
      skin: '#ffe3d3', faceStyle: 'vlineSoft', eyeStyle: 'sparkleBig', hair: 'longWavy', hairColor: '#523426', hairHighlight: '#b07451',
      topStyle: 'blouseBow', shirt: '#ff758f', shirtAccent: '#fff0f3', bottomStyle: 'pleatedSkirt', pants: '#3d4f7c',
      accessory: 'pearlEarrings', shoeStyle: 'maryJane', shoes: '#e11d48',
    },
  },
  {
    id: 'nam-soai-ca',
    label: '👨 Nam Soái Ca (Vai chữ V · Áo khoác Varsity)',
    def: {
      gender: 'male', bodyType: 'male', bodyBuild: 'maleTall', artStyle: 'webtoon',
      skin: '#f6cbae', faceStyle: 'sharpJaw', eyeStyle: 'cleanBoy', hair: 'commaHair', hairColor: '#231b24', hairHighlight: '#564359',
      topStyle: 'varsityJacket', shirt: '#2563eb', shirtAccent: '#ffffff', bottomStyle: 'cuffedJeans', pants: '#1e293b',
      accessory: 'none', shoeStyle: 'retroStripeSneaker', shoes: '#2563eb',
    },
  },
  {
    id: 'be-gai-na-tra',
    label: '👧 Bé Gái Búi Đôi (Cổ thủy thủ · Nơ xinh)',
    def: {
      gender: 'female', bodyType: 'child', bodyBuild: 'childBalanced', artStyle: 'vividComic',
      skin: '#ffe3d3', faceStyle: 'childPudgy', eyeStyle: 'babyButton', hair: 'spaceBuns', hairColor: '#3a2418',
      topStyle: 'sailorCollar', shirt: '#fde047', shirtAccent: '#ec4899', bottomStyle: 'pleatedSkirt', pants: '#ec4899',
      accessory: 'hairClipDuo', shoeStyle: 'velcroKidShoe', shoes: '#f43f5e',
    },
  },
  {
    id: 'be-trai-nang-dong',
    label: '👦 Bé Trai Năng Động (Đầu nấm · Quần yếm)',
    def: {
      gender: 'male', bodyType: 'child', bodyBuild: 'childBalanced', artStyle: 'vividComic',
      skin: '#fbd5bd', faceStyle: 'freckleSun', eyeStyle: 'energeticWide', hair: 'ahogeFluffy', hairColor: '#2d1e16',
      topStyle: 'overallsTop', shirt: '#34d399', shirtAccent: '#ffffff', bottomStyle: 'denimShorts', pants: '#2563eb',
      accessory: 'bandaidCheek', shoeStyle: 'velcroKidShoe', shoes: '#f59e0b',
    },
  },
  {
    id: 'bac-si-nu',
    label: '👩‍⚕️ Nữ Bác Sĩ / Dược Sĩ (Blouse trắng + Ống nghe)',
    def: {
      gender: 'female', bodyType: 'female', bodyBuild: 'femaleTall', artStyle: 'freshMint',
      skin: '#fbd5bd', faceStyle: 'gentleExpert', eyeStyle: 'wiseExpert', hair: 'lowBun', hairColor: '#231b24',
      topStyle: 'doctorCoat', shirt: '#38bdf8', shirtAccent: '#0284c7', bottomStyle: 'straightPants', pants: '#334155',
      accessory: 'stethoscope', shoeStyle: 'loaferPenny', shoes: '#0284c7',
    },
  },
  {
    id: 'nam-gymer',
    label: '💪 Nam Cơ Bắp PT Gym (Tanktop + Thể thao)',
    def: {
      gender: 'male', bodyType: 'male', bodyBuild: 'maleMuscular', artStyle: 'pop',
      skin: '#e7ae86', faceStyle: 'athleticCut', eyeStyle: 'sportyFierce', hair: 'undercutQuiff', hairColor: '#1f1a17',
      topStyle: 'tankSport', shirt: '#ef4444', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#18181b',
      accessory: 'sportSweatband', shoeStyle: 'sportRunner', shoes: '#dc2626',
    },
  },
  {
    id: 'nu-skincare',
    label: '🧖‍♀️ Nữ Skincare Ở Nhà (Băng đô tai thỏ + Áo Spa)',
    def: {
      gender: 'female', bodyType: 'female', bodyBuild: 'femaleSlim', artStyle: 'pastel',
      skin: '#ffe3d3', faceStyle: 'dollRosy', eyeStyle: 'doeInnocent', hair: 'bun', hairColor: '#73482f',
      topStyle: 'spaWrap', shirt: '#fbcfe8', shirtAccent: '#f472b6', bottomStyle: 'pajamaPants', pants: '#f9a8d4',
      accessory: 'spaHeadband', shoeStyle: 'bunnySlipper', shoes: '#f472b6',
    },
  },
  {
    id: 'nu-mum-mim',
    label: '🍑 Nữ Mũm Mĩm Đáng Yêu (Tóc tết bím · Cardigan)',
    def: {
      gender: 'female', bodyType: 'female', bodyBuild: 'femaleChubby', artStyle: 'cozyCream',
      skin: '#ffe3d3', faceStyle: 'chubbyBun', eyeStyle: 'crescentWarm', hair: 'twinBraids', hairColor: '#6d2e46',
      topStyle: 'cardigan', shirt: '#fb8500', shirtAccent: '#fffbeb', bottomStyle: 'midiSkirt', pants: '#4a4e69',
      accessory: 'roundGlasses', shoeStyle: 'balletFlat', shoes: '#9a3412',
    },
  },
];
