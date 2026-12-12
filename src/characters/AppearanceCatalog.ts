import type {
  AccessoryStyle,
  ArtStyle,
  BodyBuild,
  BottomStyle,
  CharDef,
  EyeStyle,
  FaceStyle,
  HairStyle,
  ShoeStyle,
  TopStyle,
} from '../types';
import {
  PROFESSION_CATEGORIES,
  PROFESSION_LIBRARY,
  PROFESSION_MAP,
  resolveProfessionPreset,
} from './ProfessionLibrary';
import { BODY_BUILD_LIBRARY, BODY_BUILD_MAP } from './skeletons';

export {
  BODY_BUILD_LIBRARY,
  BODY_BUILD_MAP,
  PROFESSION_CATEGORIES,
  PROFESSION_LIBRARY,
  PROFESSION_MAP,
  resolveProfessionPreset,
};

export interface ArtStyleConfig {
  id: ArtStyle;
  labelVi: string;
  descVi: string;
  lineColor: string;
  lineWeight: number;
  skinShadowTint: string;
  skinShadowOpacity: number;
  blushColor: string;
  blushBoost: number;
  hairShineOpacity: number;
  rimLightColor: string;
  rimLightOpacity: number;
  saturationHint: string;
}

export const ART_STYLE_LIBRARY: ArtStyleConfig[] = [
  {
    id: 'webtoon',
    labelVi: 'Webtoon Hàn Quốc',
    descVi: 'Viền nâu espresso ấm, má đào trong trẻo, mắt thuỷ tinh chiều sâu',
    lineColor: '#311d26',
    lineWeight: 3.6,
    skinShadowTint: '#e5988b',
    skinShadowOpacity: 0.34,
    blushColor: '#ff758f',
    blushBoost: 1.0,
    hairShineOpacity: 0.56,
    rimLightColor: '#fff5eb',
    rimLightOpacity: 0.42,
    saturationHint: 'Trong trẻo hiện đại',
  },
  {
    id: 'anime',
    labelVi: 'Anime Rạng Rỡ',
    descVi: 'Viền tím than sắc sảo, bóng tóc thiên thần 2 lớp, mắt lấp lánh',
    lineColor: '#221830',
    lineWeight: 3.8,
    skinShadowTint: '#df8c88',
    skinShadowOpacity: 0.38,
    blushColor: '#ff5d8f',
    blushBoost: 1.12,
    hairShineOpacity: 0.68,
    rimLightColor: '#e0f2fe',
    rimLightOpacity: 0.48,
    saturationHint: 'Tươi sáng lấp lánh',
  },
  {
    id: 'pastel',
    labelVi: 'Pastel Dịu Ngọt',
    descVi: 'Viền ca cao mảnh mềm mại, ánh phấn kem dịu mắt hợp mỹ phẩm/mẹ bé',
    lineColor: '#4a2f38',
    lineWeight: 3.3,
    skinShadowTint: '#eba99e',
    skinShadowOpacity: 0.28,
    blushColor: '#ff8fab',
    blushBoost: 1.18,
    hairShineOpacity: 0.48,
    rimLightColor: '#fff0f6',
    rimLightOpacity: 0.5,
    saturationHint: 'Phấn hồng mềm mịn',
  },
  {
    id: 'pop',
    labelVi: 'Pop-Art Bắt Mắt',
    descVi: 'Viền đậm khoẻ khoắn, tách khối cel-shading nổi bật trên màn hình điện thoại',
    lineColor: '#191321',
    lineWeight: 4.3,
    skinShadowTint: '#d97f76',
    skinShadowOpacity: 0.44,
    blushColor: '#ff477e',
    blushBoost: 1.05,
    hairShineOpacity: 0.64,
    rimLightColor: '#fef08a',
    rimLightOpacity: 0.52,
    saturationHint: 'Tương phản cao',
  },
  {
    id: 'storybook',
    labelVi: 'Minh Họa Kể Chuyện',
    descVi: 'Viền nâu sienna ấm áp, tông nắng vàng gần gũi giàu cảm xúc',
    lineColor: '#3f241c',
    lineWeight: 3.7,
    skinShadowTint: '#dd8e75',
    skinShadowOpacity: 0.35,
    blushColor: '#f26a6a',
    blushBoost: 1.08,
    hairShineOpacity: 0.45,
    rimLightColor: '#fde68a',
    rimLightOpacity: 0.44,
    saturationHint: 'Ấm áp đời thường',
  },
  {
    id: 'sleek',
    labelVi: 'Chuyên Gia Thanh Lịch',
    descVi: 'Viền xanh than gọn sắc, ánh sáng sạch chuẩn chuyên gia / công sở',
    lineColor: '#1e2436',
    lineWeight: 3.5,
    skinShadowTint: '#d8918a',
    skinShadowOpacity: 0.3,
    blushColor: '#f472b6',
    blushBoost: 0.85,
    hairShineOpacity: 0.52,
    rimLightColor: '#f1f5f9',
    rimLightOpacity: 0.45,
    saturationHint: 'Tinh gọn chuyên nghiệp',
  },
  {
    id: 'idolGlow',
    labelVi: 'Idol Lung Linh',
    descVi: 'Da căng bóng sứ, mắt long lanh đa tầng chuẩn beauty blogger',
    lineColor: '#2d1928',
    lineWeight: 3.4,
    skinShadowTint: '#e8999d',
    skinShadowOpacity: 0.3,
    blushColor: '#fb6f92',
    blushBoost: 1.25,
    hairShineOpacity: 0.72,
    rimLightColor: '#ffe5ec',
    rimLightOpacity: 0.55,
    saturationHint: 'Căng bóng rạng ngời',
  },
  {
    id: 'cozyCream',
    labelVi: 'Kem Ấm Hàn Quốc',
    descVi: 'Tông nâu trà sữa dịu dàng, hài hòa mọi bối cảnh phòng ngủ / quán cafe',
    lineColor: '#422c29',
    lineWeight: 3.5,
    skinShadowTint: '#e09b84',
    skinShadowOpacity: 0.31,
    blushColor: '#ff8577',
    blushBoost: 1.05,
    hairShineOpacity: 0.46,
    rimLightColor: '#ffedd5',
    rimLightOpacity: 0.42,
    saturationHint: 'Trà sữa nhẹ nhàng',
  },
  {
    id: 'freshMint',
    labelVi: 'Thanh Mát Sức Khỏe',
    descVi: 'Ánh sáng trong lành tinh khiết — cực hợp TPCN, y khoa, sữa rửa mặt',
    lineColor: '#1f2d38',
    lineWeight: 3.6,
    skinShadowTint: '#dc948e',
    skinShadowOpacity: 0.31,
    blushColor: '#fb7185',
    blushBoost: 0.95,
    hairShineOpacity: 0.58,
    rimLightColor: '#e0f2fe',
    rimLightOpacity: 0.54,
    saturationHint: 'Sạch thoáng mát lành',
  },
  {
    id: 'vividComic',
    labelVi: 'Hoạt Hình Năng Động',
    descVi: 'Nét viền khoẻ khoắn, tạo khối rõ — cực hợp thể thao, trẻ em, tăng chiều cao',
    lineColor: '#1c1926',
    lineWeight: 4.1,
    skinShadowTint: '#da8678',
    skinShadowOpacity: 0.4,
    blushColor: '#ff5c77',
    blushBoost: 1.02,
    hairShineOpacity: 0.6,
    rimLightColor: '#fef9c3',
    rimLightOpacity: 0.48,
    saturationHint: 'Khoẻ khoắn sinh động',
  },
  {
    id: 'sunsetPeach',
    labelVi: 'Hoàng Hôn Đào Ấm',
    descVi: 'Viền rượu vang trầm kết hợp rim-light cam đào cuốn hút',
    lineColor: '#391d27',
    lineWeight: 3.6,
    skinShadowTint: '#e2887b',
    skinShadowOpacity: 0.36,
    blushColor: '#ff6b6b',
    blushBoost: 1.14,
    hairShineOpacity: 0.56,
    rimLightColor: '#fed7aa',
    rimLightOpacity: 0.5,
    saturationHint: 'Ngọt ngào chiều sâu',
  },
  {
    id: 'luxuryChic',
    labelVi: 'Thời Thượng Sang Trọng',
    descVi: 'Đường nét thanh mảnh sắc sảo, bóng đổ thời trang cao cấp',
    lineColor: '#231924',
    lineWeight: 3.4,
    skinShadowTint: '#d48482',
    skinShadowOpacity: 0.36,
    blushColor: '#e11d48',
    blushBoost: 0.88,
    hairShineOpacity: 0.64,
    rimLightColor: '#fae8ff',
    rimLightOpacity: 0.46,
    saturationHint: 'Quý phái sắc nét',
  },
];

export const ART_STYLE_MAP: Record<ArtStyle, ArtStyleConfig> = Object.fromEntries(
  ART_STYLE_LIBRARY.map((a) => [a.id, a]),
) as Record<ArtStyle, ArtStyleConfig>;

export interface PartMeta<T extends string> {
  id: T;
  labelVi: string;
  descVi: string;
  genderHint: 'female' | 'male' | 'any';
}

// ==================== 1. 30 KHUÔN MẶT (FACE_STYLE_CATALOG) ====================
export const FACE_STYLE_CATALOG: PartMeta<FaceStyle>[] = [
  { id: 'vlineSoft', labelVi: 'Mặt V-Line Thanh Tú', descVi: 'Cằm thon mềm chuẩn Á Đông', genderHint: 'female' },
  { id: 'ovalClassic', labelVi: 'Mặt Trái Xoan Hài Hòa', descVi: 'Đường nét cân đối phúc hậu', genderHint: 'any' },
  { id: 'babyRound', labelVi: 'Mặt Tròn Baby', descVi: 'Trẻ trung đáng yêu gần gũi', genderHint: 'any' },
  { id: 'heartSweet', labelVi: 'Mặt Trái Tim Ngọt Ngào', descVi: 'Gò má đầy nhẹ, cằm thon xinh', genderHint: 'female' },
  { id: 'chubbyBun', labelVi: 'Mặt Bánh Bao Phúng Phính', descVi: 'Hai má phồng tròn dễ mến', genderHint: 'any' },
  { id: 'slimModel', labelVi: 'Mặt Mẫu Thanh Mảnh', descVi: 'Thon gọn sang chảnh thời trang', genderHint: 'female' },
  { id: 'koreanIdol', labelVi: 'Mặt Idol Hàn Quốc', descVi: 'Sống mũi sáng, môi chúm anh đào', genderHint: 'any' },
  { id: 'dimpleSweet', labelVi: 'Mặt Má Lúm Đồng Tiền', descVi: 'Hai lúm đồng tiền duyên dáng khi cười', genderHint: 'any' },
  { id: 'freckleSun', labelVi: 'Mặt Tàn Nhang Nắng Ấm', descVi: 'Chấm tàn nhang nhẹ ngang má Tây hiện đại', genderHint: 'any' },
  { id: 'moleUnderEye', labelVi: 'Nốt Ruồi Lệ Dưới Mắt', descVi: 'Điểm nhấn nốt ruồi cuốn hút dưới đuôi mắt', genderHint: 'female' },
  { id: 'moleCheek', labelVi: 'Nốt Ruồi Duyên Gò Má', descVi: 'Nốt ruồi duyên nổi bật bên má phải', genderHint: 'female' },
  { id: 'moleLip', labelVi: 'Nốt Ruồi Khóe Môi', descVi: 'Nét quyến rũ tinh tế cạnh khóe môi', genderHint: 'female' },
  { id: 'dollRosy', labelVi: 'Mặt Búp Bê Hồng Đào', descVi: 'Má ửng hồng sứ căng mọng', genderHint: 'female' },
  { id: 'diamondChic', labelVi: 'Mặt Kim Cương Cá Tính', descVi: 'Gò má cao sắc sảo ấn tượng', genderHint: 'any' },
  { id: 'pearGentle', labelVi: 'Mặt Phúc Hậu Ấm Áp', descVi: 'Hàm dưới đầy đặn tạo thiện cảm tin cậy', genderHint: 'any' },
  { id: 'petiteCute', labelVi: 'Mặt Nhỏ Mũi Hếch Xinh', descVi: 'Nhỏ nhắn lém lỉnh trẻ hơn tuổi', genderHint: 'female' },
  { id: 'sharpJaw', labelVi: 'Mặt Nam Hàm Góc Cạnh', descVi: 'Xương hàm chữ V sắc nét nam tính', genderHint: 'male' },
  { id: 'squareHero', labelVi: 'Mặt Chữ Điền Điềm Đạm', descVi: 'Quai hàm vuông vức vững chãi đáng tin', genderHint: 'male' },
  { id: 'athleticCut', labelVi: 'Mặt Thể Thao Khỏe Khoắn', descVi: 'Gọn săn chắc, sống mũi cao mạnh mẽ', genderHint: 'male' },
  { id: 'boyishFresh', labelVi: 'Mặt Nam Thư Sinh', descVi: 'Hiền lành sáng sủa chuẩn nam thần học đường', genderHint: 'male' },
  { id: 'gauntHollow', labelVi: 'Mặt Gầy Hốc Hác', descVi: 'Má hóp nhẹ — hợp cảnh thiếu chất / mất ngủ', genderHint: 'any' },
  { id: 'plumpRound', labelVi: 'Mặt Tròn Đầy Phúc Hậu', descVi: 'Má tròn đầy đặn — hợp dáng mũm mĩm / béo', genderHint: 'any' },
  { id: 'gentleExpert', labelVi: 'Mặt Chuyên Gia / Bác Sĩ', descVi: 'Điềm đạm uy tín với nếp cười nhân hậu', genderHint: 'any' },
  { id: 'stubbleCool', labelVi: 'Mặt Nam Râu Lún Phún', descVi: 'Râu xanh điểm nhẹ quanh cằm phong trần', genderHint: 'male' },
  { id: 'goateeNeat', labelVi: 'Mặt Nam Râu Cằm Lịch Thiệp', descVi: 'Chòm râu cằm cắt tỉa gọn gàng', genderHint: 'male' },
  { id: 'mustacheRetro', labelVi: 'Mặt Quý Ông Ria Mép', descVi: 'Ria mép lịch lãm đầy cá tính', genderHint: 'male' },
  { id: 'fullBeardWarm', labelVi: 'Mặt Râu Quai Nón Ấm Áp', descVi: 'Bộ râu quai nón gọn gàng chững chạc', genderHint: 'male' },
  { id: 'angularCool', labelVi: 'Mặt Lạnh Lùng Sống Mũi Cao', descVi: 'Đường cằm thẳng sắc kiểu tổng tài', genderHint: 'male' },
  { id: 'childPudgy', labelVi: 'Mặt Trẻ Thơ Phúng Phính', descVi: 'Má sữa tròn xoe cho nhân vật bé', genderHint: 'any' },
  { id: 'sunBlushBand', labelVi: 'Mặt GenZ Hồng Ngang Mũi', descVi: 'Vệt má hồng băng qua sống mũi cực trend', genderHint: 'female' },
];

// ==================== 2. 30 ĐÔI MẮT & CHÂN MÀY (EYE_STYLE_CATALOG) ====================
export const EYE_STYLE_CATALOG: PartMeta<EyeStyle>[] = [
  { id: 'sparkleBig', labelVi: 'Mắt To Long Lanh Đôi', descVi: 'Hai đốm sáng trong veo đầy sức sống', genderHint: 'female' },
  { id: 'almondClarity', labelVi: 'Mắt Hạnh Nhân Thanh Lịch', descVi: 'Đuôi mắt thon hài hòa tự nhiên', genderHint: 'any' },
  { id: 'catWing', labelVi: 'Mắt Mèo Eyeliner Sắc', descVi: 'Đuôi eyeliner vểnh quyến rũ cá tính', genderHint: 'female' },
  { id: 'puppyDroop', labelVi: 'Mắt Cún Ngây Thơ', descVi: 'Đuôi mắt cụp nhẹ dịu dàng dễ thương', genderHint: 'any' },
  { id: 'koreanMonolid', labelVi: 'Mắt Một Mí Hàn Quốc', descVi: 'Mí đơn gọn gàng cuốn hút hiện đại', genderHint: 'any' },
  { id: 'idolStarry', labelVi: 'Mắt Ánh Sao 4 Cánh', descVi: 'Ngôi sao lấp lánh giữa tròng mắt Idol', genderHint: 'female' },
  { id: 'crescentWarm', labelVi: 'Mắt Dịu Dàng Hay Cười', descVi: 'Mí cong mềm ấm áp thân thiện', genderHint: 'any' },
  { id: 'foxSlant', labelVi: 'Mắt Cáo Thời Thượng', descVi: 'Dáng mắt xếch nhẹ sắc sảo sang chảnh', genderHint: 'female' },
  { id: 'doeInnocent', labelVi: 'Mắt Nai Tròn Trong Veo', descVi: 'Tròng mắt lớn ngây thơ thu hút', genderHint: 'female' },
  { id: 'phoenixNoble', labelVi: 'Mắt Phượng Đài Các', descVi: 'Dáng mắt dài thanh tao quý phái', genderHint: 'female' },
  { id: 'thickLashGlam', labelVi: 'Mắt Mi Cong Dày Quyến Rũ', descVi: 'Hàng mi cong vút sắc nét', genderHint: 'female' },
  { id: 'wispyDoll', labelVi: 'Mắt Búp Bê Mi Dưới', descVi: 'Điểm sợi mi dưới tinh xảo như búp bê', genderHint: 'female' },
  { id: 'cleanBoy', labelVi: 'Mắt Nam Sáng Gọn Hai Mí', descVi: 'Ánh nhìn thẳng thắn bảnh bao', genderHint: 'male' },
  { id: 'sharpCool', labelVi: 'Mắt Nam Sắc Lạnh Nửa Mí', descVi: 'Mày kiếm + mí sắc kiểu nam thần lạnh lùng', genderHint: 'male' },
  { id: 'gentlemanWarm', labelVi: 'Mắt Nam Ấm Áp Tin Cậy', descVi: 'Ánh mắt điềm đạm chân thành', genderHint: 'male' },
  { id: 'sportyFierce', labelVi: 'Mắt Thể Thao Mày Xẻ Vạch', descVi: 'Năng động quyết đoán kèm vạch xẻ chân mày', genderHint: 'male' },
  { id: 'sleepySoft', labelVi: 'Mắt Mơ Màng Thư Thái', descVi: 'Mí rủ nhẹ nhẹ nhàng chill', genderHint: 'any' },
  { id: 'energeticWide', labelVi: 'Mắt Rạng Rỡ Năng Lượng', descVi: 'Mở sáng hào hứng truyền cảm hứng', genderHint: 'any' },
  { id: 'heartShine', labelVi: 'Mắt Phản Quang Trái Tim', descVi: 'Đốm sáng hình tim nhỏ ngọt ngào', genderHint: 'female' },
  { id: 'amberJewel', labelVi: 'Mắt Đá Hổ Phách', descVi: 'Tròng nâu vàng ánh kim cương ấm', genderHint: 'any' },
  { id: 'oceanCrystal', labelVi: 'Mắt Pha Lê Đại Dương', descVi: 'Tròng xanh biếc trong vắt', genderHint: 'any' },
  { id: 'emeraldMist', labelVi: 'Mắt Ngọc Lục Bảo', descVi: 'Tròng xanh lục bảo cuốn hút', genderHint: 'any' },
  { id: 'violetDream', labelVi: 'Mắt Tím Ánh Sương', descVi: 'Tròng tím pastel ấn tượng', genderHint: 'female' },
  { id: 'babyButton', labelVi: 'Mắt Trẻ Thơ Đen Nhánh', descVi: 'Mắt tròn to đen láy cho em bé', genderHint: 'any' },
  { id: 'wiseExpert', labelVi: 'Mắt Chuyên Gia Điềm Tĩnh', descVi: 'Mí đôi rõ, ánh nhìn chững chạc bác sĩ', genderHint: 'any' },
  { id: 'smokyChic', labelVi: 'Mắt Nhấn Phấn Thời Trang', descVi: 'Bầu mắt phủ bóng hồng nâu sang trọng', genderHint: 'female' },
  { id: 'glassGradient', labelVi: 'Mắt Thuỷ Tinh Đa Tầng', descVi: 'Phản quang lưỡi liềm dưới đáy mắt cực đẹp', genderHint: 'any' },
  { id: 'softPastelEye', labelVi: 'Mắt Nâu Trà Sữa Dịu', descVi: 'Tông nâu hạt dẻ tự nhiên mềm mại', genderHint: 'any' },
  { id: 'boldPopEye', labelVi: 'Mắt Viền Đậm Nổi Bật', descVi: 'Rõ nét ngay cả ở góc máy toàn cảnh xa', genderHint: 'any' },
  { id: 'goldenRing', labelVi: 'Mắt Vòng Sáng Ánh Kim', descVi: 'Viền sáng vàng nhạt bao quanh con ngươi', genderHint: 'any' },
];

// ==================== 3. 30 KIỂU TÓC ĐA TẦNG (HAIR_STYLE_CATALOG) ====================
export const HAIR_STYLE_CATALOG: PartMeta<HairStyle>[] = [
  { id: 'long', labelVi: 'Tóc Dài Suôn Mái Thưa', descVi: 'Dài mượt ngang lưng kèm mái thưa Hàn Quốc', genderHint: 'female' },
  { id: 'longWavy', labelVi: 'Tóc Dài Xoăn Sóng Nước', descVi: 'Sóng lơi bồng bềnh nữ tính quyến rũ', genderHint: 'female' },
  { id: 'himeCut', labelVi: 'Tóc Hime Nhật Bản', descVi: 'Hai mai cắt bằng ôm má sang chảnh', genderHint: 'female' },
  { id: 'bob', labelVi: 'Tóc Bob Ngắn Cụp Cằm', descVi: 'Ôm gọn gương mặt trẻ trung thanh lịch', genderHint: 'female' },
  { id: 'wolfCut', labelVi: 'Tóc Tỉa Layer Wolf-Cut', descVi: 'Tỉa tầng phóng khoáng cá tính GenZ', genderHint: 'any' },
  { id: 'pixieChic', labelVi: 'Tóc Tém Pixie Năng Động', descVi: 'Ngắn gọn hiện đại tôn đường nét cổ', genderHint: 'female' },
  { id: 'bun', labelVi: 'Tóc Búi Củ Tỏi Cao', descVi: 'Búi tròn đỉnh đầu kèm lọn mai mềm', genderHint: 'female' },
  { id: 'lowBun', labelVi: 'Tóc Búi Thấp Công Sở', descVi: 'Búi gọn sau gáy chuẩn chuyên gia / bác sĩ nữ', genderHint: 'female' },
  { id: 'spaceBuns', labelVi: 'Tóc Búi Đôi Na Tra', descVi: 'Hai búi tròn đối xứng tinh nghịch đáng yêu', genderHint: 'female' },
  { id: 'highPonytail', labelVi: 'Tóc Đuôi Ngựa Buộc Cao', descVi: 'Đuôi tóc vổng cao tràn đầy năng lượng', genderHint: 'female' },
  { id: 'sidePonytail', labelVi: 'Tóc Buộc Lệch Vai', descVi: 'Đuôi tóc vắt nhẹ qua một bên vai', genderHint: 'female' },
  { id: 'twinTails', labelVi: 'Tóc Buộc Hai Chùm Dài', descVi: 'Hai chùm tóc bay bổng trẻ trung', genderHint: 'female' },
  { id: 'twinBraids', labelVi: 'Tóc Tết Bím Đôi', descVi: 'Hai bím tóc tết gọn gàng dễ thương', genderHint: 'female' },
  { id: 'sideBraid', labelVi: 'Tóc Tết Sam Vắt Vai', descVi: 'Bím tết mềm mại buông trước ngực', genderHint: 'female' },
  { id: 'halfUpRibbon', labelVi: 'Tóc Buộc Nửa Đầu Tiểu Thư', descVi: ' Xõa dài kết hợp búi nửa đầu đính nơ', genderHint: 'female' },
  { id: 'curlyCloud', labelVi: 'Tóc Xoăn Xù Mì Bông', descVi: 'Bồng bềnh nghệ thuật đầy ấn tượng', genderHint: 'any' },
  { id: 'shoulderFlip', labelVi: 'Tóc Ngang Vai Đuôi Vểnh', descVi: 'Chấm vai uốn vểnh ngoài phong cách Retro', genderHint: 'female' },
  { id: 'longSidePart', labelVi: 'Tóc Dài Rẽ Ngôi Lệch 7/3', descVi: 'Mái phồng sang trọng quyến rũ', genderHint: 'female' },
  { id: 'short', labelVi: 'Nam Two-Block Hàn Quốc', descVi: 'Gọn hai mai, mái tỉa layer lịch sự', genderHint: 'male' },
  { id: 'commaHair', labelVi: 'Nam Tóc Dấu Phẩy Idol', descVi: 'Mái uốn cong chữ C chuẩn nam thần Hàn', genderHint: 'male' },
  { id: 'undercutQuiff', labelVi: 'Nam Undercut Vuốt Dựng', descVi: 'Cạo gọn hai bên, đỉnh tóc vuốt phồng nam tính', genderHint: 'male' },
  { id: 'sideSweptMale', labelVi: 'Nam Rẽ Ngôi 7/3 Tổng Tài', descVi: 'Lịch lãm trưởng thành chuẩn doanh nhân / bác sĩ', genderHint: 'male' },
  { id: 'spiky', labelVi: 'Nam Layer Vuốt Nhọn Thể Thao', descVi: 'Lọn tóc tỉa nhọn mềm mại khoẻ khoắn', genderHint: 'male' },
  { id: 'curlyPermMale', labelVi: 'Nam Xoăn Perm Bồng Bềnh', descVi: 'Tóc xoăn rối tự nhiên trẻ trung ấm áp', genderHint: 'male' },
  { id: 'pompadour', labelVi: 'Nam Pompadour Cổ Điển', descVi: 'Mái chải ngược phồng cao quý phái', genderHint: 'male' },
  { id: 'buzzFade', labelVi: 'Nam Đầu Đinh Fade Gọn Khỏe', descVi: 'Cắt sát nam tính gọn gàng mạnh mẽ', genderHint: 'male' },
  { id: 'manBun', labelVi: 'Nam Búi Cao Nghệ Sĩ', descVi: 'Tóc buộc chỏm sau đỉnh đầu phong trần', genderHint: 'male' },
  { id: 'middlePartCurtain', labelVi: 'Nam Rẽ Ngôi Giữa Lãng Tử', descVi: 'Mái rèm hai bên bay bổng thư sinh', genderHint: 'male' },
  { id: 'mushroomBowl', labelVi: 'Tóc Đầu Nấm Đáng Yêu', descVi: 'Mái vòm tròn ngộ nghĩnh cho bé và học sinh', genderHint: 'any' },
  { id: 'ahogeFluffy', labelVi: 'Tóc Bông Mềm Chỏm Bay', descVi: 'Tóc tơi mềm kèm sợi tóc vểnh sinh động', genderHint: 'any' },
];

// ==================== 4. 30 KIỂU ÁO & TRANG PHỤC THÂN TRÊN (TOP_STYLE_CATALOG) ====================
export const TOP_STYLE_CATALOG: PartMeta<TopStyle>[] = [
  { id: 'tshirtCrew', labelVi: 'Áo Thun Cổ Tròn Viền Gân', descVi: 'Phom basic hiện đại kèm đường may tinh tế', genderHint: 'any' },
  { id: 'tshirtGraphic', labelVi: 'Áo Thun In Hình Ngôi Sao', descVi: 'Họa tiết nổi bật giữa ngực trẻ trung', genderHint: 'any' },
  { id: 'tshirtRinger', labelVi: 'Áo Thun Phối Viền Retro', descVi: 'Viền cổ và bo tay khác màu bắt mắt', genderHint: 'any' },
  { id: 'poloShirt', labelVi: 'Áo Polo Cổ Bẻ Thanh Lịch', descVi: 'Cổ bẻ gài 2 cúc gọn gàng lịch sự', genderHint: 'any' },
  { id: 'buttonShirt', labelVi: 'Áo Sơ Mi Dài Tay Cổ Đức', descVi: 'Sơ mi thanh lịch có nẹp cúc và túi ngực', genderHint: 'any' },
  { id: 'officeTie', labelVi: 'Sơ Mi Thắt Cà Vạt Công Sở', descVi: 'Chuẩn dân văn phòng / chuyên viên tư vấn', genderHint: 'male' },
  { id: 'blouseBow', labelVi: 'Áo Kiểu Thắt Nơ Cổ', descVi: 'Áo lụa tay lửng thắt nơ ruy-băng nữ tính', genderHint: 'female' },
  { id: 'sailorCollar', labelVi: 'Áo Cổ Thủy Thủ Học Đường', descVi: 'Cổ hải quân viền sọc kèm khăn nơ', genderHint: 'female' },
  { id: 'hoodie', labelVi: 'Áo Hoodie Mũ Trùm Năng Động', descVi: 'Dài tay có mũ sau gáy, dây rút và túi bụng', genderHint: 'any' },
  { id: 'zipHoodie', labelVi: 'Áo Khoác Khóa Kéo Layer', descVi: 'Áo khoác mở khóa lộ áo thun sáng màu bên trong', genderHint: 'any' },
  { id: 'sweaterVest', labelVi: 'Áo Gile Len Phối Sơ Mi', descVi: 'Phong cách Hàn Quốc tri thức trẻ trung', genderHint: 'any' },
  { id: 'cardigan', labelVi: 'Áo Khoác Cardigan Cài Nút', descVi: 'Áo len khoác ngoài mềm mại ấm áp', genderHint: 'any' },
  { id: 'blazerOffice', labelVi: 'Áo Vest / Blazer Chuyên Gia', descVi: 'Ve áo sắc sảo sang trọng uy tín', genderHint: 'any' },
  { id: 'doctorCoat', labelVi: 'Áo Blouse Trắng Bác Sĩ / Dược Sĩ', descVi: 'Blouse y khoa chuyên môn có chữ thập/túi bút', genderHint: 'any' },
  { id: 'varsityJacket', labelVi: 'Áo Khoác Bóng Chày Varsity', descVi: 'Tay phối màu tương phản cực chất', genderHint: 'any' },
  { id: 'denimJacket', labelVi: 'Áo Khoác Bò Jean Cá Tính', descVi: 'Đường chỉ nổi và nắp túi ngực bụi bặm', genderHint: 'any' },
  { id: 'turtleneck', labelVi: 'Áo Len Cổ Lọ Sang Trọng', descVi: 'Ôm cổ cao thanh lịch mùa thu đông', genderHint: 'any' },
  { id: 'vneckKnit', labelVi: 'Áo Dệt Kim Cổ Tim (V-Neck)', descVi: 'Cổ chữ V viền sọc kéo dài phần cổ', genderHint: 'any' },
  { id: 'offShoulder', labelVi: 'Áo Trễ Vai Quyến Rũ', descVi: 'Khoe bờ vai và xương quai xanh thanh mảnh', genderHint: 'female' },
  { id: 'squareNeckPuff', labelVi: 'Áo Cổ Vuông Tay Phồng', descVi: 'Phong cách tiểu thư đài các dịu dàng', genderHint: 'female' },
  { id: 'cropTee', labelVi: 'Áo Croptop Khoe Eo Thon', descVi: 'Dáng ngắn năng động tôn vòng eo săn gọn', genderHint: 'female' },
  { id: 'tankSport', labelVi: 'Áo Ba Lỗ Tập Gym / Thể Hình', descVi: 'Khoe trọn cơ vai và bắp tay săn chắc', genderHint: 'any' },
  { id: 'jerseySport', labelVi: 'Áo Đấu Thể Thao Viền Sọc', descVi: 'Áo thể thao in số khỏe khoắn (hợp tăng chiều cao)', genderHint: 'any' },
  { id: 'stripedBreton', labelVi: 'Áo Thun Kẻ Sọc Ngang', descVi: 'Họa tiết sọc ngang trẻ trung bắt mắt', genderHint: 'any' },
  { id: 'overallsTop', labelVi: 'Áo Phối Yếm Cài Cúc', descVi: 'Hai dây yếm khuy tròn đáng yêu năng động', genderHint: 'any' },
  { id: 'pajamaTop', labelVi: 'Áo Ngủ Pijama Ở Nhà', descVi: 'Cổ pijama viền nổi hợp cảnh phòng ngủ / tối', genderHint: 'any' },
  { id: 'spaWrap', labelVi: 'Áo Quây Spa Chăm Sóc Da', descVi: 'Hở vai thanh thoát hợp cảnh rửa mặt / thoa kem', genderHint: 'female' },
  { id: 'traditionalStand', labelVi: 'Áo Cổ Đứng Nút Tàu Á Đông', descVi: 'Đường khuy chéo truyền thống nhã nhặn', genderHint: 'any' },
  { id: 'peplumWaist', labelVi: 'Áo Chiết Eo Xòe Tà', descVi: 'Thắt nơ nhẹ ngang eo tôn dáng đồng hồ cát', genderHint: 'female' },
  { id: 'apronHome', labelVi: 'Áo Kèm Tạp Dề Dinh Dưỡng', descVi: 'Hợp nội dung nấu ăn, mẹ bỉm, dinh dưỡng gia đình', genderHint: 'any' },
];

// ==================== 5. 30 KIỂU QUẦN & CHÂN VÁY (BOTTOM_STYLE_CATALOG) ====================
export const BOTTOM_STYLE_CATALOG: PartMeta<BottomStyle>[] = [
  { id: 'pleatedSkirt', labelVi: 'Chân Váy Xếp Ly Trẻ Trung', descVi: 'Nếp xếp ly xòe nhẹ năng động', genderHint: 'female' },
  { id: 'alineSkirt', labelVi: 'Chân Váy Chữ A Thanh Lịch', descVi: 'Cạp cao chữ A tôn chân thon dài', genderHint: 'female' },
  { id: 'pencilSkirt', labelVi: 'Chân Váy Bút Chì Công Sở', descVi: 'Ôm gọn sang trọng chuyên nghiệp', genderHint: 'female' },
  { id: 'tieredRuffleSkirt', labelVi: 'Chân Váy Tầng Bèo Nhún', descVi: 'Hai tầng bèo mềm mại tiểu thư', genderHint: 'female' },
  { id: 'denimSkirt', labelVi: 'Chân Váy Jean Hàng Cúc', descVi: 'Chỉ vàng nổi và cúc đồng cá tính', genderHint: 'female' },
  { id: 'plaidSkirt', labelVi: 'Chân Váy Kẻ Caro', descVi: 'Họa tiết sọc caro trẻ trung bắt mắt', genderHint: 'female' },
  { id: 'tennisSkirt', labelVi: 'Váy Thể Thao Viền Sọc Trắng', descVi: 'Váy xếp ly viền trắng khỏe khoắn', genderHint: 'female' },
  { id: 'midiSkirt', labelVi: 'Chân Váy Midi Dài Dịu Dàng', descVi: 'Dài qua gối thướt tha nữ tính', genderHint: 'female' },
  { id: 'wrapSkirt', labelVi: 'Chân Váy Vạt Chéo Đính Khuy', descVi: 'Thiết kế bất đối xứng thời thượng', genderHint: 'female' },
  { id: 'overallSkirt', labelVi: 'Chân Váy Yếm Năng Động', descVi: 'Cạp cao trẻ trung đáng yêu', genderHint: 'female' },
  { id: 'straightPants', labelVi: 'Quần Âu Ống Đứng Lịch Lãm', descVi: 'Đường ly thẳng tắp chuẩn công sở', genderHint: 'any' },
  { id: 'slimJeans', labelVi: 'Quần Jean Ôm Chỉ Vàng', descVi: 'Quần bò xanh đường may chỉ nổi hiện đại', genderHint: 'any' },
  { id: 'cuffedJeans', labelVi: 'Quần Jean Xắn Gấu Trẻ Trung', descVi: 'Gấu quần lật màu sáng tạo điểm nhấn', genderHint: 'any' },
  { id: 'wideLegPants', labelVi: 'Quần Ống Rộng Hack Dáng', descVi: 'Ống suông rộng che khuyết điểm chân', genderHint: 'any' },
  { id: 'cargoPants', labelVi: 'Quần Túi Hộp Cargo Cá Tính', descVi: 'Túi hộp đắp nổi hai bên đùi cực ngầu', genderHint: 'any' },
  { id: 'joggerTrack', labelVi: 'Quần Jogger Sọc Thể Thao', descVi: 'Sọc trắng chạy dọc ống + bo cổ chân gọn', genderHint: 'any' },
  { id: 'chinosBelt', labelVi: 'Quần Kaki Phối Thắt Lưng', descVi: 'Kèm dây lưng da và mặt khóa kim loại', genderHint: 'male' },
  { id: 'tailoredSlacks', labelVi: 'Quần Tây Xếp Ly Quý Ông', descVi: 'Phom chuẩn lịch thiệp sang trọng', genderHint: 'male' },
  { id: 'denimShorts', labelVi: 'Quần Short Jean Mùa Hè', descVi: 'Năng động thoáng mát dạo phố', genderHint: 'any' },
  { id: 'sportShorts', labelVi: 'Quần Đùi Tập Gym / Bóng Rổ', descVi: 'Viền thể thao khoe chân khỏe khoắn', genderHint: 'any' },
  { id: 'tailoredShorts', labelVi: 'Quần Short Cạp Cao Thanh Lịch', descVi: 'Gọn gàng trẻ trung cho cả nam & nữ', genderHint: 'any' },
  { id: 'leggingsYoga', labelVi: 'Quần Legging Tập Yoga / Gym', descVi: 'Ôm sát tôn đường nét đôi chân săn chắc', genderHint: 'female' },
  { id: 'flaredPants', labelVi: 'Quần Ống Loe Tôn Chiều Cao', descVi: 'Ống loe nhẹ giúp chân trông dài miên man', genderHint: 'female' },
  { id: 'pajamaPants', labelVi: 'Quần Ngủ Pijama Sọc Dọc', descVi: 'Đồng bộ đồ ngủ thoải mái ở nhà', genderHint: 'any' },
  { id: 'capriCropped', labelVi: 'Quần Lửng Ngang Bắp Chân', descVi: 'Thoáng gọn nhẹ nhàng đời thường', genderHint: 'any' },
  { id: 'overallBibPants', labelVi: 'Quần Yếm Dài Đáng Yêu', descVi: 'Phối hợp ăn ý cho trẻ em và GenZ', genderHint: 'any' },
  { id: 'sweatpantsCozy', labelVi: 'Quần Nỉ Dây Rút Ấm Áp', descVi: 'Phom thể thao mềm mại năng động', genderHint: 'any' },
  { id: 'stripedSlacks', labelVi: 'Quần Kẻ Sọc Dọc Kéo Dài Chân', descVi: 'Hiệu ứng thị giác tăng chiều cao rõ rệt', genderHint: 'any' },
  { id: 'kidBloomers', labelVi: 'Quần Phồng Trẻ Thơ Dễ Thương', descVi: 'Quần bí ngô đáng yêu cho nhân vật bé', genderHint: 'any' },
  { id: 'culottes', labelVi: 'Quần Lửng Ống Rộng Culottes', descVi: 'Thanh lịch hiện đại cho nữ công sở', genderHint: 'female' },
];

// ==================== 6. 30 PHỤ KIỆN ĐIỂM NHẤN (ACCESSORY_STYLE_CATALOG) ====================
export const ACCESSORY_STYLE_CATALOG: PartMeta<AccessoryStyle>[] = [
  { id: 'none', labelVi: 'Tự Nhiên (Không Phụ Kiện)', descVi: 'Tối giản tập trung vào biểu cảm gương mặt', genderHint: 'any' },
  { id: 'roundGlasses', labelVi: 'Kính Gọng Tròn Tri Thức', descVi: 'Gọng mảnh tròn dễ thương Hàn Quốc', genderHint: 'any' },
  { id: 'squareGlasses', labelVi: 'Kính Gọng Vuông Hiện Đại', descVi: 'Gọng vuông cá tính thanh lịch', genderHint: 'any' },
  { id: 'halfRimGlasses', labelVi: 'Kính Nửa Gọng Chuyên Gia', descVi: 'Tạo vẻ uy tín bác sĩ / dược sĩ / cố vấn', genderHint: 'any' },
  { id: 'catEyeGlasses', labelVi: 'Kính Mắt Mèo Thời Thượng', descVi: 'Gọng xếch nhẹ sành điệu cho nữ', genderHint: 'female' },
  { id: 'tintedSunglasses', labelVi: 'Kính Râm Thời Trang', descVi: 'Tròng màu trà sành điệu cảnh dạo phố', genderHint: 'any' },
  { id: 'pearlEarrings', labelVi: 'Hoa Tai Ngọc Trai Trắng', descVi: 'Điểm sáng tinh tế hai bên dái tai', genderHint: 'female' },
  { id: 'hoopEarrings', labelVi: 'Khuyên Tai Vòng Ánh Kim', descVi: 'Vòng tròn vàng nổi bật cá tính', genderHint: 'female' },
  { id: 'starDropEarrings', labelVi: 'Hoa Tai Ngôi Sao Lấp Lánh', descVi: 'Khuyên thả hình sao bắt sáng khi nghiêng đầu', genderHint: 'female' },
  { id: 'hairClipDuo', labelVi: 'Kẹp Tóc Đôi Pastel', descVi: 'Hai chiếc kẹp màu xinh cài ngang mái', genderHint: 'female' },
  { id: 'silkHeadband', labelVi: 'Băng Đô Lụa Cài Tóc', descVi: 'Băng đô bản vừa dịu dàng nữ tính', genderHint: 'female' },
  { id: 'spaHeadband', labelVi: 'Băng Đô Tai Thỏ Skincare', descVi: 'Siêu hợp video sữa rửa mặt / đắp mặt nạ / dưỡng da', genderHint: 'female' },
  { id: 'hairBowTop', labelVi: 'Nơ Ruy-Băng Lớn Đỉnh Đầu', descVi: 'Chiếc nơ xinh nổi bật cho bé gái & thiếu nữ', genderHint: 'female' },
  { id: 'baseballCap', labelVi: 'Mũ Lưỡi Trai Thể Thao', descVi: 'Trẻ trung khoẻ khoắn cho cảnh ngoài trời', genderHint: 'any' },
  { id: 'beretHat', labelVi: 'Mũ Nồi Họa Sĩ Hàn Quốc', descVi: 'Điểm nhấn thời trang thanh lịch mùa thu', genderHint: 'female' },
  { id: 'beanieHat', labelVi: 'Mũ Len Beanie Cá Tính', descVi: 'Phong cách đường phố GenZ năng động', genderHint: 'any' },
  { id: 'sunHat', labelVi: 'Mũ Cói Rộng Vành Đi Nắng', descVi: 'Cực hợp video kem chống nắng / du lịch', genderHint: 'female' },
  { id: 'neckHeadphones', labelVi: 'Tai Nghe Chụp Đeo Cổ', descVi: 'Phụ kiện công nghệ trẻ trung hiện đại', genderHint: 'any' },
  { id: 'chokerRibbon', labelVi: 'Vòng Cổ Choker Đính Tim', descVi: 'Tôn chiếc cổ thon cá tính quyến rũ', genderHint: 'female' },
  { id: 'pendantNecklace', labelVi: 'Dây Chuyền Mặt Đá Nhỏ', descVi: 'Sợi dây mảnh lấp lánh ở hõm cổ', genderHint: 'female' },
  { id: 'pearlNecklace', labelVi: 'Chuỗi Ngọc Trai Quý Phái', descVi: 'Sang trọng lịch thiệp cho quý cô', genderHint: 'female' },
  { id: 'silkScarf', labelVi: 'Khăn Lụa Nhỏ Thắt Cổ', descVi: 'Điểm nhấn thanh lịch kiểu tiếp viên / chuyên viên', genderHint: 'female' },
  { id: 'stethoscope', labelVi: 'Ống Nghe Y Khoa Bác Sĩ', descVi: 'Tăng 100% độ nhận diện Bác sĩ / Chuyên gia sức khỏe', genderHint: 'any' },
  { id: 'nameBadge', labelVi: 'Bảng Tên Chuyên Viên Ngực Áo', descVi: 'Hợp nhân vật dược sĩ, tư vấn viên, nhân viên', genderHint: 'any' },
  { id: 'crossbodyStrap', labelVi: 'Dây Túi Đeo Chéo Thời Trang', descVi: 'Tạo nét năng động khi dạo phố / mua sắm', genderHint: 'any' },
  { id: 'backpackStraps', labelVi: 'Quai Balo Học Sinh / Sinh Viên', descVi: 'Hợp bối cảnh trường học, tuổi dậy thì', genderHint: 'any' },
  { id: 'bandaidCheek', labelVi: 'Băng Cá Nhân Dán Má Tinh Nghịch', descVi: 'Đáng yêu năng động cho trẻ em & thể thao', genderHint: 'any' },
  { id: 'flowerClip', labelVi: 'Hoa Sứ Cài Tóc Nhiệt Đới', descVi: 'Tươi mát rạng rỡ hợp mỹ phẩm thiên nhiên', genderHint: 'female' },
  { id: 'sportSweatband', labelVi: 'Băng Đô Thể Thao Ngang Trán', descVi: 'Chuẩn nhân vật tập Gym / Chạy bộ / Bóng rổ', genderHint: 'any' },
  { id: 'earbudsWireless', labelVi: 'Tai Nghe Không Dây Hiện Đại', descVi: 'Điểm nhấn nhỏ gọn tinh tế hai bên tai', genderHint: 'any' },
];

// ==================== 7. 30 KIỂU GIÀY DÉP (SHOE_STYLE_CATALOG) ====================
export const SHOE_STYLE_CATALOG: PartMeta<ShoeStyle>[] = [
  { id: 'sneakerClassic', labelVi: 'Sneaker Đế Trắng Cổ Điển', descVi: 'Giày thể thao dây trắng năng động', genderHint: 'any' },
  { id: 'chunkyDadShoe', labelVi: 'Sneaker Đế Độn Chunky', descVi: 'Đế dày lượn sóng thời thượng tôn chiều cao', genderHint: 'any' },
  { id: 'canvasHighTop', labelVi: 'Giày Vải Cổ Cao Mũi Sò', descVi: 'Trẻ trung học đường cá tính', genderHint: 'any' },
  { id: 'sportRunner', labelVi: 'Giày Chạy Bộ Đế Khí', descVi: 'Thiết kế khí động học cho thể thao', genderHint: 'any' },
  { id: 'maryJane', labelVi: 'Giày Búp Bê Quai Ngang Mary Jane', descVi: 'Ngọt ngào cổ điển phối vớ trắng', genderHint: 'female' },
  { id: 'balletFlat', labelVi: 'Giày Bệt Đính Nơ Nhỏ', descVi: 'Nhẹ nhàng thanh lịch cho nữ', genderHint: 'female' },
  { id: 'loaferPenny', labelVi: 'Giày Lười Loafer Công Sở', descVi: 'Lịch sự chỉn chu cho cả nam và nữ', genderHint: 'any' },
  { id: 'oxfordFormal', labelVi: 'Giày Tây Oxford Lịch Lãm', descVi: 'Sang trọng chuẩn quý ông công sở', genderHint: 'male' },
  { id: 'chelseaBoot', labelVi: 'Bốt Cổ Ngắn Chelsea', descVi: 'Cá tính hiện đại tôn đôi chân dài', genderHint: 'any' },
  { id: 'combatBoot', labelVi: 'Bốt Dây Đế Răng Cưa', descVi: 'Mạnh mẽ phá cách chuẩn GenZ', genderHint: 'any' },
  { id: 'ankleBootHeel', labelVi: 'Bốt Nữ Cổ Thấp Thanh Lịch', descVi: 'Thời thượng sang chảnh mùa thu đông', genderHint: 'female' },
  { id: 'kittenHeel', labelVi: 'Giày Cao Gót Thanh Thoát', descVi: 'Mũi thon nữ tính duyên dáng', genderHint: 'female' },
  { id: 'platformShoes', labelVi: 'Giày Đế Xuồng Hack Chiều Cao', descVi: 'Đế cao phẳng trẻ trung nổi bật', genderHint: 'female' },
  { id: 'strapSandal', labelVi: 'Sandal Quai Mảnh Mùa Hè', descVi: 'Thoáng mát nhẹ nhàng dạo phố', genderHint: 'female' },
  { id: 'sportSandal', labelVi: 'Sandal Quai Dán Học Sinh', descVi: 'Gần gũi chuẩn học sinh Việt Nam', genderHint: 'any' },
  { id: 'slideSlipper', labelVi: 'Dép Quai Ngang Ở Nhà', descVi: 'Thoải mái tự nhiên trong phòng ngủ / phòng tắm', genderHint: 'any' },
  { id: 'bunnySlipper', labelVi: 'Dép Bông Tai Thỏ Đáng Yêu', descVi: 'Siêu cưng khi mặc đồ ngủ ở nhà', genderHint: 'female' },
  { id: 'clogCrocs', labelVi: 'Dép Sục Y Khoa / Đi Nhà', descVi: 'Hợp cả bác sĩ nội trú lẫn sinh hoạt gia đình', genderHint: 'any' },
  { id: 'boatShoe', labelVi: 'Giày Mọi Dạo Phố Viền Trắng', descVi: 'Trẻ trung lịch sự thoải mái', genderHint: 'male' },
  { id: 'retroStripeSneaker', labelVi: 'Giày Thể Thao 3 Sọc Retro', descVi: 'Sọc chéo bên hông cực bắt mắt', genderHint: 'any' },
  { id: 'velcroKidShoe', labelVi: 'Giày Quai Dán Trẻ Em', descVi: 'Hai quai dán màu sắc cho nhân vật bé', genderHint: 'any' },
  { id: 'rainBoot', labelVi: 'Ủng Ngắn Tươi Xinh', descVi: 'Màu sắc nổi bật ngộ nghĩnh', genderHint: 'any' },
  { id: 'espadrille', labelVi: 'Giày Đế Cói Dạo Biển', descVi: 'Viền đế màu kem tự nhiên mùa hè', genderHint: 'any' },
  { id: 'moccasin', labelVi: 'Giày Moccasin Da Mềm', descVi: 'Nhã nhặn trưởng thành ấm áp', genderHint: 'male' },
  { id: 'basketballHigh', labelVi: 'Giày Bóng Rổ Cổ Cao', descVi: 'Cực hợp nhân vật thể thao / tăng chiều cao', genderHint: 'male' },
  { id: 'tennisCourt', labelVi: 'Giày Quần Vợt Trắng Phối Màu', descVi: 'Tinh tươm sáng sủa khỏe khoắn', genderHint: 'any' },
  { id: 'socksAndLoafer', labelVi: 'Giày Loafer Phối Tất Cao Hàn Quốc', descVi: 'Phong cách nữ sinh / preppy thịnh hành', genderHint: 'female' },
  { id: 'ribbonPump', labelVi: 'Giày Tiểu Thư Đính Nơ Kem', descVi: 'Ngọt ngào đài các dự tiệc', genderHint: 'female' },
  { id: 'slipOnCanvas', labelVi: 'Giày Lười Vải Slip-On', descVi: 'Tối giản năng động dễ phối đồ', genderHint: 'any' },
  { id: 'trailSneaker', labelVi: 'Giày Thể Thao Dã Ngoại Phối Mảng', descVi: 'Đế bám khỏe khoắn nhiều điểm nhấn màu', genderHint: 'any' },
];

// ==================== BẢNG MÀU HÀI HÒA CHỌN LỌC ====================
export const SKIN_PALETTE = [
  { hex: '#ffe3d3', name: 'Trắng hồng sứ' },
  { hex: '#fbd5bd', name: 'Trắng sáng tự nhiên' },
  { hex: '#f6cbae', name: 'Hồng đào Á Đông' },
  { hex: '#f1be9b', name: 'Vàng ấm khỏe khoắn' },
  { hex: '#e7ae86', name: 'Rám nắng mật ong' },
  { hex: '#d8986e', name: 'Bánh mật năng động' },
];

export const HAIR_PALETTE = [
  { hex: '#231b24', hl: '#524157', name: 'Đen tuyền ánh tím' },
  { hex: '#34221b', hl: '#6e493a', name: 'Nâu đen tự nhiên' },
  { hex: '#523426', hl: '#8c5b43', name: 'Nâu socola ấm' },
  { hex: '#73482f', hl: '#b07451', name: 'Nâu hạt dẻ Hàn Quốc' },
  { hex: '#8c4a38', hl: '#c97159', name: 'Nâu đồng ánh cam' },
  { hex: '#6d2e46', hl: '#a84c6f', name: 'Đỏ rượu vang trầm' },
  { hex: '#a47148', hl: '#d9a273', name: 'Nâu trà sữa sáng' },
  { hex: '#2c364f', hl: '#596b96', name: 'Xanh đen khói lạnh' },
  { hex: '#4a3b59', hl: '#7e6696', name: 'Tím khói thời trang' },
  { hex: '#c88a4b', hl: '#f0b87a', name: 'Vàng mật ong Idol' },
];

export const OUTFIT_COLOR_SETS: { shirt: string; accent: string; pants: string; shoes: string; name: string }[] = [
  { shirt: '#ff758f', accent: '#fff0f3', pants: '#3d4f7c', shoes: '#ff4d6d', name: 'Hồng Đào & Xanh Denim' },
  { shirt: '#4ea8de', accent: '#ffffff', pants: '#2b3a55', shoes: '#3a86ff', name: 'Xanh Bầu Trời & Navy' },
  { shirt: '#7209b7', accent: '#f72585', pants: '#242038', shoes: '#7209b7', name: 'Tím Thời Thượng' },
  { shirt: '#2ec4b6', accent: '#cbf3f0', pants: '#264653', shoes: '#2a9d8f', name: 'Ngọc Bích Tươi Mát' },
  { shirt: '#ff9f1c', accent: '#fff3b0', pants: '#33415c', shoes: '#e76f51', name: 'Cam Năng Lượng' },
  { shirt: '#ffffff', accent: '#38bdf8', pants: '#334155', shoes: '#0284c7', name: 'Trắng Y Khoa / Tinh Khôi' },
  { shirt: '#f48c06', accent: '#ffba08', pants: '#2b2d42', shoes: '#d90429', name: 'Vàng Nghệ Thể Thao' },
  { shirt: '#b5838d', accent: '#ffcdb2', pants: '#4a4e69', shoes: '#6d6875', name: 'Hồng Đất Hàn Quốc' },
  { shirt: '#52b788', accent: '#d8f3dc', pants: '#1b4332', shoes: '#40916c', name: 'Xanh Lá Thảo Mộc' },
  { shirt: '#e63946', accent: '#f1faee', pants: '#1d3557', shoes: '#e63946', name: 'Đỏ Đô Nổi Bật' },
  { shirt: '#8338ec', accent: '#ffbe0b', pants: '#22223b', shoes: '#8338ec', name: 'Tím Lavender Cá Tính' },
  { shirt: '#fb8500', accent: '#ffffff', pants: '#023047', shoes: '#ffb703', name: 'Cam San Hô & Xanh Đậm' },
];

export const isSkirtBottom = (style?: BottomStyle, legacyBottom?: 'skirt' | 'pants', female = true): boolean => {
  if (style) {
    return (
      style === 'pleatedSkirt' ||
      style === 'alineSkirt' ||
      style === 'pencilSkirt' ||
      style === 'tieredRuffleSkirt' ||
      style === 'denimSkirt' ||
      style === 'plaidSkirt' ||
      style === 'tennisSkirt' ||
      style === 'midiSkirt' ||
      style === 'wrapSkirt' ||
      style === 'overallSkirt'
    );
  }
  return (legacyBottom ?? (female ? 'skirt' : 'pants')) === 'skirt';
};

/**
 * Tự động bổ sung các thuộc tính mặc định giàu điểm nhấn cho những nhân vật cũ chỉ khai báo tối giản
 * (như { gender, skin, hair, hairColor, shirt, pants }) mà vẫn giữ nguyên màu sắc và kiểu tóc gốc!
 */
export const resolveCompleteCharDef = (rawDef: Partial<CharDef>, fallbackArtStyle?: ArtStyle): Required<Pick<
  CharDef,
  | 'gender'
  | 'skin'
  | 'hair'
  | 'hairColor'
  | 'shirt'
  | 'artStyle'
  | 'bodyBuild'
  | 'faceStyle'
  | 'eyeStyle'
  | 'topStyle'
  | 'bottomStyle'
  | 'accessory'
  | 'shoeStyle'
>> &
  CharDef => {
  const prof = resolveProfessionPreset(rawDef.profession);
  const cleanOverrides = Object.fromEntries(
    Object.entries(rawDef).filter(([, v]) => v !== undefined),
  ) as Partial<CharDef>;
  const def: Partial<CharDef> = prof ? { ...prof.def, ...cleanOverrides } : { ...cleanOverrides };

  const gender: 'female' | 'male' =
    def.gender ??
    (def.bodyBuild?.startsWith('male') || def.bodyType === 'male' ? 'male' : 'female');
  const isFemale = gender === 'female';
  const skin = def.skin ?? (isFemale ? '#ffe3d3' : '#f6cbae');
  const hair: HairStyle = def.hair ?? (isFemale ? 'longWavy' : 'commaHair');
  const hairColor = def.hairColor ?? '#34221b';
  const shirt = def.shirt ?? (isFemale ? '#ff758f' : '#4ea8de');

  // Băm nhẹ dựa trên màu áo + tóc để các nhân vật phụ trong dự án cũ cũng tự có nét mặt/áo riêng không đụng hàng!
  const seedStr = `${def.profession ?? ''}-${gender}-${hair}-${shirt}-${hairColor}-${skin}`;
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;

  const isChild = def.bodyType === 'child' || def.bodyBuild?.startsWith('child') || def.bodyBuild === 'teenGrowing';

  const defaultBuild: BodyBuild =
    def.bodyBuild ??
    (def.bodyType === 'child'
      ? 'childBalanced'
      : isFemale
        ? 'femaleBalanced'
        : 'maleBalanced');

  const femaleFaces: FaceStyle[] = ['vlineSoft', 'ovalClassic', 'heartSweet', 'koreanIdol', 'dimpleSweet', 'dollRosy'];
  const maleFaces: FaceStyle[] = ['sharpJaw', 'boyishFresh', 'squareHero', 'athleticCut', 'ovalClassic'];
  const defaultFace: FaceStyle =
    def.faceStyle ??
    (isChild ? 'childPudgy' : isFemale ? femaleFaces[h % femaleFaces.length] : maleFaces[h % maleFaces.length]);

  const femaleEyes: EyeStyle[] = ['sparkleBig', 'almondClarity', 'catWing', 'doeInnocent', 'idolStarry', 'wispyDoll'];
  const maleEyes: EyeStyle[] = ['cleanBoy', 'gentlemanWarm', 'sharpCool', 'almondClarity', 'glassGradient'];
  const defaultEye: EyeStyle =
    def.eyeStyle ??
    (isChild ? 'babyButton' : isFemale ? femaleEyes[(h >> 3) % femaleEyes.length] : maleEyes[(h >> 3) % maleEyes.length]);

  const femaleTops: TopStyle[] = ['blouseBow', 'cardigan', 'tshirtRinger', 'sailorCollar', 'vneckKnit', 'squareNeckPuff'];
  const maleTops: TopStyle[] = ['poloShirt', 'zipHoodie', 'tshirtRinger', 'varsityJacket', 'buttonShirt', 'hoodie'];
  const kidTops: TopStyle[] = ['overallsTop', 'tshirtGraphic', 'stripedBreton', 'hoodie'];
  const defaultTop: TopStyle =
    def.topStyle ??
    (isChild ? kidTops[h % kidTops.length] : isFemale ? femaleTops[(h >> 5) % femaleTops.length] : maleTops[(h >> 5) % maleTops.length]);

  const wantsSkirt = def.bottom ? def.bottom === 'skirt' : isFemale;
  const skirtChoices: BottomStyle[] = ['pleatedSkirt', 'alineSkirt', 'tennisSkirt', 'tieredRuffleSkirt', 'wrapSkirt'];
  const pantsChoices: BottomStyle[] = ['slimJeans', 'cuffedJeans', 'straightPants', 'joggerTrack', 'chinosBelt'];
  const kidPantsChoices: BottomStyle[] = ['denimShorts', 'overallBibPants', 'kidBloomers', 'joggerTrack'];
  const defaultBottom: BottomStyle =
    def.bottomStyle ??
    (wantsSkirt
      ? skirtChoices[(h >> 2) % skirtChoices.length]
      : isChild
        ? kidPantsChoices[h % kidPantsChoices.length]
        : pantsChoices[(h >> 2) % pantsChoices.length]);

  const defaultAcc: AccessoryStyle =
    def.accessory ??
    (def.glasses ? 'roundGlasses' : isFemale && h % 3 === 0 ? 'pearlEarrings' : 'none');

  const femaleShoes: ShoeStyle[] = ['maryJane', 'sneakerClassic', 'chunkyDadShoe', 'socksAndLoafer', 'balletFlat'];
  const maleShoes: ShoeStyle[] = ['sneakerClassic', 'retroStripeSneaker', 'loaferPenny', 'sportRunner', 'canvasHighTop'];
  const defaultShoe: ShoeStyle =
    def.shoeStyle ??
    (isChild ? 'velcroKidShoe' : isFemale ? femaleShoes[h % femaleShoes.length] : maleShoes[h % maleShoes.length]);

  // Nếu người dùng gán visualStyle toàn video thì ưu tiên đồng bộ nét vẽ chung, còn không giữ artStyle riêng của nghề nghiệp
  return {
    ...def,
    gender,
    skin,
    hair,
    hairColor,
    shirt,
    artStyle: fallbackArtStyle ?? rawDef.artStyle ?? def.artStyle ?? 'webtoon',
    bodyBuild: defaultBuild,
    faceStyle: defaultFace,
    eyeStyle: defaultEye,
    topStyle: defaultTop,
    bottomStyle: defaultBottom,
    accessory: defaultAcc,
    shoeStyle: defaultShoe,
  };
};
