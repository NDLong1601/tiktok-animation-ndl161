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

export const CHAR_PRESETS: { id: string; label: string; def: CharDef }[] = [
  {
    id: 'nu-toc-dai',
    label: '👩 Nữ trưởng thành (Tóc dài)',
    def: { gender: 'female', bodyType: 'female', skin: '#f6cfae', hair: 'long', hairColor: '#3a2418', shirt: '#ff8fab', pants: '#4a5a86', bottom: 'skirt', shoes: '#e85d5d' },
  },
  {
    id: 'nam-toc-nhon',
    label: '👨 Nam trưởng thành (Vai chữ V)',
    def: { gender: 'male', bodyType: 'male', skin: '#efc29c', hair: 'spiky', hairColor: '#1f1a17', shirt: '#5aa9e6', pants: '#2f3b52', bottom: 'pants', shoes: '#e85d5d' },
  },
  {
    id: 'be-gai',
    label: '👧 Trẻ em — Bé gái (Tóc búi đôi)',
    def: { gender: 'female', bodyType: 'child', skin: '#f8d8be', hair: 'bun', hairColor: '#3a2418', shirt: '#fbbf24', pants: '#f472b6', bottom: 'skirt', shoes: '#fb7185' },
  },
  {
    id: 'be-trai',
    label: '👦 Trẻ em — Bé trai (Năng động)',
    def: { gender: 'male', bodyType: 'child', skin: '#f4cba8', hair: 'short', hairColor: '#2d1e16', shirt: '#34d399', pants: '#3b82f6', bottom: 'pants', shoes: '#f59e0b' },
  },
  {
    id: 'nu-bui-kinh',
    label: '👩‍⚕️ Nữ tóc búi + Kính',
    def: { gender: 'female', bodyType: 'female', skin: '#f7d5b8', hair: 'bun', hairColor: '#2d1c16', shirt: '#7c6cf0', pants: '#3b4b75', bottom: 'skirt', glasses: true, shoes: '#f472b6' },
  },
  {
    id: 'nam-toc-ngan',
    label: '🧑 Nam tóc ngắn lịch sự',
    def: { gender: 'male', bodyType: 'male', skin: '#f3c9a5', hair: 'short', hairColor: '#4a3122', shirt: '#2a9d8f', pants: '#264653', bottom: 'pants', shoes: '#f59e0b' },
  },
];
