import type { CharDef, Expr, Fx, HandPreset, Pose, SceneName } from '../types';

export type PoseCategory = 'all' | 'classic' | 'locomotion' | 'skincare' | 'gesture';

export interface PoseMeta {
  id: Pose;
  titleVi: string;
  descVi: string;
  category: Exclude<PoseCategory, 'all'>;
  defaultExpr: Expr;
  isGrasp?: boolean;
}

export const POSE_CATEGORIES: { id: PoseCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả (38)' },
  { id: 'skincare', label: 'Cầm nắm & Thao tác SP (11)' },
  { id: 'locomotion', label: 'Vận động & Dáng 2.5D (6)' },
  { id: 'gesture', label: 'Cử chỉ ngón tay & CTA (9)' },
  { id: 'classic', label: 'Cơ bản (12)' },
];

export const POSE_CATALOG: PoseMeta[] = [
  // 11 thao tác cầm nắm vật phẩm & chăm sóc da thực tế
  {
    id: 'pickup',
    titleVi: 'Nhặt & Nâng sản phẩm',
    descVi: 'Vươn tay mở -> khép 5 ngón ôm thân sản phẩm trên bục -> nhấc lên giới thiệu',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'hold',
    titleVi: 'Cầm trụ sản phẩm',
    descVi: '4 ngón quấn ngang mặt trước, ngón cái đối chiếu mặt bên giữ tuýp thẳng đứng',
    category: 'classic',
    defaultExpr: 'smug',
    isGrasp: true,
  },
  {
    id: 'give',
    titleVi: 'Đưa mời sản phẩm (3/4)',
    descVi: 'Xoay thân 3/4 chồm nhẹ đưa sản phẩm ra trước kèm bàn tay mở giới thiệu',
    category: 'classic',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'inspectItem',
    titleVi: 'Cầm soi bảng thành phần',
    descVi: 'Tay trái cầm nghiêng sản phẩm, tay phải chỉ ngón trỏ vào nhãn, mắt nhìn theo',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'squeeze',
    titleVi: 'Bóp tuýp kem ra tay',
    descVi: 'Tay phải siết ngón bóp tuýp dốc ngược, kem chảy thẳng vào lòng bàn tay trái khụm hứng',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'openJar',
    titleVi: 'Cầm hũ & Lấy kem',
    descVi: 'Tay trái ôm thân hũ mở nắp, tay phải nhúm ngón lấy kem mịn từ miệng hũ',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'dropper',
    titleVi: 'Nhỏ tinh chất Serum',
    descVi: 'Tay trái giữ lọ Serum, tay phải nhúm 3 ngón bóp bầu cao su nhỏ giọt pipette',
    category: 'skincare',
    defaultExpr: 'love',
    isGrasp: true,
  },
  {
    id: 'spray',
    titleVi: 'Xịt khoáng nhấn vòi',
    descVi: '3 ngón dưới ôm thân chai, ngón trỏ đặt lên đỉnh vòi ấn phun sương vào má',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'holdBox',
    titleVi: 'Cầm hộp bằng 2 tay',
    descVi: 'Hai bàn tay đỡ gọn hai cạnh hộp sản phẩm trước ngực không che mặt nhãn',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'drink',
    titleVi: 'Cầm ly / Bình ống hút',
    descVi: '5 ngón ôm đai cách nhiệt bình nước đưa ống hút lên ngang cằm tự nhiên',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'apply',
    titleVi: 'Cầm SP & Thoa lên má',
    descVi: 'Tay trái cầm gọn tuýp ngoài vai (không bị tóc che), tay phải thoa nhẹ lên má',
    category: 'skincare',
    defaultExpr: 'happy',
    isGrasp: true,
  },
  {
    id: 'pat',
    titleVi: 'Vỗ nhẹ dưỡng chất',
    descVi: 'Hai bàn tay vỗ luân phiên lên hai bên má giúp thấm kem',
    category: 'skincare',
    defaultExpr: 'love',
  },
  {
    id: 'checkFace',
    titleVi: 'Soi kiểm tra da',
    descVi: 'Tay chống hông, tay kia chạm nhẹ má kiểm tra tình trạng da',
    category: 'skincare',
    defaultExpr: 'worried',
  },

  // 6 vận động & dáng đứng 2.5D
  {
    id: 'walk',
    titleVi: 'Bước đi 3/4 (Walk)',
    descVi: 'Chu kỳ bước 4 pha nghiêng 3/4, mũi giày xoay theo hướng đi, đánh tay đối xứng 1:1',
    category: 'locomotion',
    defaultExpr: 'happy',
  },
  {
    id: 'run',
    titleVi: 'Chạy nhanh 3/4 (Run)',
    descVi: 'Đổ người về trước, pha bay trên không, nâng gối cao và đánh nắm tay khoẻ khoắn',
    category: 'locomotion',
    defaultExpr: 'surprised',
  },
  {
    id: 'jump',
    titleVi: 'Nhảy bật cao (Jump)',
    descVi: 'Nhún gối lấy đà -> vươn 2 tay bật nhảy trên không -> tiếp đất êm',
    category: 'locomotion',
    defaultExpr: 'happy',
  },
  {
    id: 'bow',
    titleVi: 'Cúi chào lịch sự (Bow)',
    descVi: 'Xoay 3/4 đẩy nhẹ hông sau, gập cột sống lịch sự, hai bàn tay đặt trang trọng',
    category: 'locomotion',
    defaultExpr: 'happy',
  },
  {
    id: 'confident',
    titleVi: 'Chống nạnh tự tin',
    descVi: 'Hai bàn tay đặt chuẩn lên mào chậu hai bên hông, khuỷu mở khoẻ khoắn',
    category: 'locomotion',
    defaultExpr: 'smug',
  },
  {
    id: 'crossed',
    titleVi: 'Khoanh tay trước ngực',
    descVi: 'Cẳng tay trái đè lên cẳng tay phải, hai bàn tay ôm bắp tay đối diện chuẩn thực tế',
    category: 'locomotion',
    defaultExpr: 'smug',
  },

  // 10 tư thế cơ bản còn lại
  { id: 'idle', titleVi: 'Đứng thả lỏng', descVi: 'Tư thế đứng tự nhiên, ngón tay cong theo chuỗi nghỉ giải phẫu', category: 'classic', defaultExpr: 'neutral' },
  { id: 'wave', titleVi: 'Vẫy tay chào', descVi: 'Bàn tay mở hướng thẳng lên, lắc cổ tay vẫy chào thân thiện', category: 'classic', defaultExpr: 'happy' },
  { id: 'point', titleVi: 'Chỉ ngón trỏ ngang', descVi: 'Một tay chống hông, tay phải duỗi chỉ ngón trỏ nhấn mạnh', category: 'classic', defaultExpr: 'happy' },
  { id: 'shy', titleVi: 'Ngại ngùng ôm má', descVi: 'Khuỷu tay hạ tự nhiên, hai bàn tay áp nhẹ lên hai má', category: 'classic', defaultExpr: 'shy' },
  { id: 'wash', titleVi: 'Rửa mặt tạo bọt', descVi: 'Hai bàn tay xoa tròn đều trên hai gò má', category: 'classic', defaultExpr: 'happy' },
  { id: 'thumbs', titleVi: 'Giơ ngón cái (Like)', descVi: 'Nắm 4 ngón ngang, ngón cái dựng thẳng đứng 90° khen ngợi', category: 'classic', defaultExpr: 'happy' },
  { id: 'cheer', titleVi: 'Reo vui hào hứng', descVi: 'Hai tay xoè rộng vươn cao chữ V, nhún người vui sướng', category: 'classic', defaultExpr: 'happy' },
  { id: 'think', titleVi: 'Chống cằm suy nghĩ', descVi: 'Tay trái đỡ dưới khuỷu tay phải, ngón trỏ phải chạm cằm suy tư', category: 'classic', defaultExpr: 'neutral' },
  { id: 'sad', titleVi: 'Buồn rầu ủ rũ', descVi: 'Xương đòn & vai sụ xuống, đầu cúi nhẹ, tay buông xuôi', category: 'classic', defaultExpr: 'sad' },
  { id: 'present', titleVi: 'Mở tay giới thiệu', descVi: 'Hai lòng bàn tay ngửa mở rộng sang hai bên chào đón', category: 'classic', defaultExpr: 'happy' },

  // 9 cử chỉ ngón tay & CTA TikTok
  { id: 'ok', titleVi: 'Dấu hiệu OK 👌', descVi: 'Đầu ngón cái và ngón trỏ chạm khít tạo vòng O, 3 ngón xoè hướng lên', category: 'gesture', defaultExpr: 'happy' },
  { id: 'peace', titleVi: 'Chữ V / Peace ✌️', descVi: 'Bàn tay dựng thẳng giơ 2 ngón chữ V cạnh má đáng yêu', category: 'gesture', defaultExpr: 'happy' },
  { id: 'heart', titleVi: 'Bắn tim Hàn Quốc 🫰', descVi: 'Ngón cái bắt chéo qua đốt xa ngón trỏ tạo tim chữ V hướng lên', category: 'gesture', defaultExpr: 'love' },
  { id: 'count', titleVi: 'Đếm số 1-2-3', descVi: 'Bàn tay hướng thẳng lên luân phiên bật 1, 2, 3 ngón rõ nét', category: 'gesture', defaultExpr: 'happy' },
  { id: 'stop', titleVi: 'Giơ tay ra hiệu dừng', descVi: 'Lòng bàn tay dựng thẳng xoè 5 ngón lắc nhẹ ngăn lại', category: 'gesture', defaultExpr: 'surprised' },
  { id: 'shrug', titleVi: 'Nhún vai thắc mắc', descVi: 'Nâng vai, khuỷu khép nhẹ, hai bàn tay mở ngửa sang hai bên', category: 'gesture', defaultExpr: 'worried' },
  { id: 'clap', titleVi: 'Vỗ tay hoan hô', descVi: 'Hai bàn tay hướng chéo lên trước ngực trên vỗ nhịp phát tia sáng', category: 'gesture', defaultExpr: 'happy' },
  { id: 'pointDown', titleVi: 'Chỉ xuống giỏ hàng', descVi: 'Tay trái chỉ thẳng xuống góc dưới trái nơi đặt giỏ hàng TikTok', category: 'gesture', defaultExpr: 'happy' },
  { id: 'phone', titleVi: 'Cầm & Lướt điện thoại', descVi: 'Tay trái đỡ máy (ngón út kê đáy), ngón trỏ phải lướt dọc màn hình', category: 'gesture', defaultExpr: 'neutral', isGrasp: true },
];

export interface HandMeta {
  id: HandPreset;
  titleVi: string;
  descVi: string;
  group: 'basic' | 'gesture' | 'action';
  /** Góc xoay mặc định để bàn tay luôn đứng xuôi chiều tự nhiên trong thẻ xem trước */
  previewRot: number;
}

export const HAND_CATALOG: HandMeta[] = [
  // Nhóm cầm nắm & thao tác (12) — các dáng có grasp tự cân bằng góc đứng nên previewRot = 0
  { id: 'holdTube', titleVi: 'Cầm trụ tuýp SP', descVi: '4 ngón quấn ngang mặt trước, cái đối chiếu cạnh bên', group: 'action', previewRot: 0 },
  { id: 'squeezeTube', titleVi: 'Siết bóp tuýp kem', descVi: '5 ngón siết thắt eo tuýp dốc ngược nặn kem chảy ra', group: 'action', previewRot: 0 },
  { id: 'holdSpray', titleVi: 'Cầm & Nhấn vòi xịt', descVi: '3 ngón ôm thân, ngón trỏ vươn lên đỉnh vòi ấn phun sương', group: 'action', previewRot: 0 },
  { id: 'holdJar', titleVi: 'Ôm hũ kem / TPCN', descVi: 'Lòng bàn tay và 5 ngón ôm tròn quanh thân hũ', group: 'action', previewRot: 0 },
  { id: 'pinchDropper', titleVi: 'Nhúm ống nhỏ Serum', descVi: 'Ngón cái + trỏ + giữa nhúm chính xác bầu cao su pipette', group: 'action', previewRot: 0 },
  { id: 'holdBox', titleVi: 'Đỡ hộp sản phẩm', descVi: 'Ngón cái giữ viền trước, 4 ngón đỡ hông hộp không che nhãn', group: 'action', previewRot: 0 },
  { id: 'holdCup', titleVi: 'Cầm cốc / Bình nước', descVi: '5 ngón quấn quanh đai cách nhiệt bình ống hút', group: 'action', previewRot: 0 },
  { id: 'phoneHold', titleVi: 'Đỡ điện thoại (Pinky Shelf)', descVi: '3 ngón ôm cạnh, ngón út kê đáy máy, ngón cái tì viền', group: 'action', previewRot: 0 },
  { id: 'cupPalm', titleVi: 'Bàn tay khụm hứng', descVi: 'Cung bàn tay & 5 ngón uốn lõm hướng lên để hứng kem', group: 'action', previewRot: -90 },
  { id: 'presentPalm', titleVi: 'Lòng bàn tay mời', descVi: 'Bàn tay mở ngửa mềm mại hướng lên giới thiệu', group: 'action', previewRot: 180 },
  { id: 'touchFace', titleVi: 'Áp nhẹ lên má', descVi: 'Mu bàn tay nhìn ngoài, các ngón khép mềm chạm da mặt', group: 'action', previewRot: 180 },
  { id: 'chinRest', titleVi: 'Chống cằm suy tư', descVi: 'Ngón trỏ duỗi chạm cằm, 3 ngón sau cuộn gọn', group: 'action', previewRot: 180 },

  // Nhóm cử chỉ ngón tay (9) — dựng thẳng hướng lên (previewRot = 180 hoặc -98 cho thumbsUp)
  { id: 'thumbsUp', titleVi: 'Giơ ngón cái 👍', descVi: '4 ngón cuộn ngang thành nắm, ngón cái dựng thẳng đứng', group: 'gesture', previewRot: -98 },
  { id: 'ok', titleVi: 'Vòng tròn OK 👌', descVi: 'Đầu cái & trỏ chạm khít tạo vòng O tròn, 3 ngón xoè', group: 'gesture', previewRot: 180 },
  { id: 'heartFinger', titleVi: 'Bắn tim ngón tay 🫰', descVi: 'Ngón cái bắt chéo trước đốt xa ngón trỏ tạo tim V', group: 'gesture', previewRot: 180 },
  { id: 'peace', titleVi: 'Chữ V (Peace) ✌️', descVi: 'Ngón trỏ & giữa tách chữ V hướng lên, cái khoá áp-út', group: 'gesture', previewRot: 180 },
  { id: 'point', titleVi: 'Chỉ ngón trỏ ☝️', descVi: 'Ngón trỏ duỗi thẳng hướng lên, 3 ngón gập gọn vào lòng', group: 'gesture', previewRot: 180 },
  { id: 'pinch', titleVi: 'Nhúm 2 ngón 🤏', descVi: 'Đối chiếu đầu ngón cái và trỏ nhúm vật nhỏ', group: 'gesture', previewRot: -115 },
  { id: 'countOne', titleVi: 'Đếm số 1', descVi: 'Bật thẳng 1 ngón trỏ rõ nét', group: 'gesture', previewRot: 180 },
  { id: 'countTwo', titleVi: 'Đếm số 2', descVi: 'Bật 2 ngón trỏ và giữa', group: 'gesture', previewRot: 180 },
  { id: 'countThree', titleVi: 'Đếm số 3', descVi: 'Bật 3 ngón trỏ, giữa và áp út', group: 'gesture', previewRot: 180 },

  // Nhóm cơ bản (5) — dựng thẳng hướng lên (previewRot = 180)
  { id: 'relaxed', titleVi: 'Thả lỏng tự nhiên', descVi: 'Chuỗi gập nghỉ giải phẫu: trỏ hơi cong -> út cong dần', group: 'basic', previewRot: 180 },
  { id: 'open', titleVi: 'Mở bàn tay 5 ngón', descVi: '5 ngón mở thẳng tự nhiên lộ rõ cung khớp bàn-ngón', group: 'basic', previewRot: 180 },
  { id: 'splay', titleVi: 'Xoè căng 5 ngón', descVi: 'Các ngón dạng rộng tối đa quanh trục ngón giữa', group: 'basic', previewRot: 180 },
  { id: 'waveSpread', titleVi: 'Xoè vẫy chào', descVi: 'Các ngón mở mềm mại dùng khi lắc cổ tay chào', group: 'basic', previewRot: 180 },
  { id: 'fist', titleVi: 'Nắm đấm giải phẫu', descVi: '4 đốt giữa gập khít vào lòng, ngón cái khoá ngang phía ngoài', group: 'basic', previewRot: 180 },
];

export const GRASP_DEMO_STEPS: {
  pose: Pose;
  hand: HandPreset;
  title: string;
  subtitle: string;
  graspType: string;
  detail: string;
}[] = [
  {
    pose: 'pickup',
    hand: 'holdTube',
    title: 'Bước 1: Vươn tay & Nhặt vật phẩm',
    subtitle: 'Pre-shaping -> Cylindrical Wrap -> Lift',
    graspType: 'Chu trình Tiếp cận & Nắm trụ',
    detail: 'Cánh tay giải IK vươn xuống bục trưng bày, 5 ngón mở sẵn (pre-shaping) rồi siết ngang quanh thân tuýp và nhấc lên tầm ngực.',
  },
  {
    pose: 'inspectItem',
    hand: 'holdTube',
    title: 'Bước 2: Cầm nghiêng & Chỉ bảng thành phần',
    subtitle: 'Bimanual Hold + Index Pointing',
    graspType: 'Phối hợp 2 tay: Giữ trụ + Chỉ điểm',
    detail: 'Tay trái giữ chắc sản phẩm nghiêng nhẹ ngoài vai không che nhãn, đầu xoay 2.5D nhìn sản phẩm, ngón trỏ phải chỉ đúng dòng thành phần.',
  },
  {
    pose: 'squeeze',
    hand: 'squeezeTube',
    title: 'Bước 3: Dốc ngược & Siết bóp kem ra lòng bàn tay',
    subtitle: 'Active Cylindrical Squeeze + Upturned Cup Palm',
    graspType: 'Siết lực động + Bàn tay khụm hứng',
    detail: 'Các đốt MCP-PIP-DIP tay phải co nhịp nhàng làm thắt eo thân tuýp, ép giọt kem rơi thẳng xuống đúng tâm lòng bàn tay trái đang ngửa khụm.',
  },
  {
    pose: 'openJar',
    hand: 'holdJar',
    title: 'Bước 4: Ôm hũ mỹ phẩm & Nhúm lấy kem',
    subtitle: 'Spherical/Jar Cradle + Precision Pinch',
    graspType: 'Ôm khối tròn + Nhúm đầu ngón',
    detail: 'Tay trái mở rộng cung bàn tay ôm thân hũ đã mở nắp, tay phải dùng thế nhúm chính xác (ngón cái đối chiếu ngón trỏ) lấy kem mịn.',
  },
  {
    pose: 'dropper',
    hand: 'pinchDropper',
    title: 'Bước 5: Giữ lọ & Bóp ống nhỏ giọt Serum',
    subtitle: 'Napier Dynamic Tripod Pinch',
    graspType: 'Nhúm 3 ngón chính xác (Tripod Pinch)',
    detail: 'Ngón cái và ngón trỏ nhúm đúng bầu cao su mềm phía trên, ngón giữa đỡ cổ khoen, ngón áp út & út gập gọn để nhỏ giọt tinh chất.',
  },
  {
    pose: 'spray',
    hand: 'holdSpray',
    title: 'Bước 6: Cầm chai xịt & Ngón trỏ ấn vòi phun sương',
    subtitle: 'Index Actuator Trigger Grasp',
    graspType: 'Cầm cò / Ấn vòi độc lập ngón trỏ',
    detail: 'Ngón giữa, áp út, út và ngón cái khoá chắc thân chai, riêng ngón trỏ tách độc lập vươn lên đỉnh vòi ấn lún xuống phun tia sương.',
  },
];

export const EXPR_CATALOG: { id: Expr; label: string }[] = [
  { id: 'neutral', label: 'Bình thường' },
  { id: 'happy', label: 'Vui vẻ' },
  { id: 'smug', label: 'Tự tin / Nháy' },
  { id: 'love', label: 'Yêu thích ❤️' },
  { id: 'surprised', label: 'Ngạc nhiên' },
  { id: 'shy', label: 'Ngại ngùng' },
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
    label: 'Nữ tóc dài',
    def: { gender: 'female', skin: '#f6cfae', hair: 'long', hairColor: '#3a2418', shirt: '#ff8fab', pants: '#4a5a86', bottom: 'skirt', shoes: '#e85d5d' },
  },
  {
    id: 'nam-toc-nhon',
    label: 'Nam tóc nhọn',
    def: { gender: 'male', skin: '#efc29c', hair: 'spiky', hairColor: '#1f1a17', shirt: '#5aa9e6', pants: '#2f3b52', bottom: 'pants', shoes: '#e85d5d' },
  },
  {
    id: 'nu-bui-kinh',
    label: 'Nữ tóc búi + kính',
    def: { gender: 'female', skin: '#f7d5b8', hair: 'bun', hairColor: '#2d1c16', shirt: '#7c6cf0', pants: '#3b4b75', bottom: 'skirt', glasses: true, shoes: '#f472b6' },
  },
  {
    id: 'nam-toc-ngan',
    label: 'Nam tóc ngắn',
    def: { gender: 'male', skin: '#f3c9a5', hair: 'short', hairColor: '#4a3122', shirt: '#2a9d8f', pants: '#264653', bottom: 'pants', shoes: '#f59e0b' },
  },
];
