import type { BodyBuild, BodyType, CharDef } from '../types';

export const FEET = 800;

export interface SkeletonProfile {
  bodyType: BodyType;
  bodyBuild: BodyBuild;
  /** Tâm xương chậu tại tư thế đứng chuẩn */
  pelvisY: number;
  /** Nửa khoảng cách ngang giữa 2 khớp hông */
  hipHalfW: number;
  /** Độ dài xương đùi, cẳng chân và chiều cao giày (tổng + pelvisY === 800) */
  thigh: number;
  shin: number;
  shoeH: number;
  /** Cao độ khớp vai & đốt sống cổ C7 */
  shoulderY: number;
  neckBaseY: number;
  /** Nửa độ rộng xương đòn / khớp vai */
  shHalfW: number;
  /** Nửa độ rộng ngực / eo / hông của thân áo */
  chestHalfW: number;
  waistHalfW: number;
  hipTorsoHalfW: number;
  /** Độ dài chuẩn của cánh tay trên (UA) và cẳng tay (FA) */
  ua: number;
  fa: number;
  /** Hệ số độ dày chân tay, bắp tay, bắp đùi, bắp chân */
  limbThickness: number;
  upperArmBulk: number;
  thighBulk: number;
  calfBulk: number;
  /** Đặc trưng hình thể: độ tròn bụng (-0.2 gầy lõm .. +1.0 bụng bự), độ nét cơ bắp (0..1), độ đầy má (-0.35..+0.5), đường cong ngực (0..1), cơ cầu vai (0..1) */
  bellyBulge: number;
  muscleTone: number;
  cheekFullness: number;
  bustCurve: number;
  trapSlope: number;
  handScale: number;
  headScale: number;
  /** Tâm xoay đầu (khớp chẩm - đốt đội) */
  headPivotY: number;
  /** Các mốc giải phẫu tự động tính chuẩn từng milimet theo chiều cao & tỉ lệ đầu */
  landmarks: {
    crownY: number;
    eyeY: number;
    noseY: number;
    mouthY: number;
    chinY: number;
    cheekOffsetX: number;
    cheekY: number;
    earOffsetX: number;
    chestY: number;
    waistY: number;
  };
}

export interface BodyBuildSpec {
  id: BodyBuild;
  labelVi: string;
  descVi: string;
  tagVi: string;
  baseType: BodyType;
  genderHint: 'female' | 'male' | 'any';
  thigh: number;
  shin: number;
  shoeH: number;
  torsoLen: number;
  neckRise: number;
  neckHeight: number;
  hipHalfW: number;
  shHalfW: number;
  chestHalfW: number;
  waistHalfW: number;
  hipTorsoHalfW: number;
  ua: number;
  fa: number;
  limbThickness: number;
  upperArmBulk: number;
  thighBulk: number;
  calfBulk: number;
  bellyBulge: number;
  muscleTone: number;
  cheekFullness: number;
  bustCurve: number;
  trapSlope: number;
  handScale: number;
  headScale: number;
}

/**
 * Thư viện 30 Dáng Người (BodyBuild) phục vụ mọi kịch bản TikTok:
 * Tăng chiều cao (thấp -> vừa -> cao -> siêu mẫu), Giảm cân (béo tròn -> mũm mĩm -> thon gọn),
 * Tăng cân (gầy gò -> cân đối), Thể hình / Gym (thư sinh -> săn chắc -> cơ bắp -> lực sĩ),
 * Mẹ & Bé / Độ tuổi (mầm non -> tiểu học -> dậy thì -> trưởng thành).
 */
export const BODY_BUILD_LIBRARY: BodyBuildSpec[] = [
  // ================= 1–14: DÁNG NỮ (14 LOẠI) =================
  {
    id: 'femalePetite',
    labelVi: 'Nữ Nấm Lùn Nhỏ Nhắn',
    descVi: 'Chiều cao khiêm tốn (~1m48), chân ngắn nhỏ nhắn đáng yêu',
    tagVi: 'Rất thấp',
    baseType: 'female',
    genderHint: 'female',
    thigh: 76, shin: 74, shoeH: 28, torsoLen: 152, neckRise: 14, neckHeight: 16,
    hipHalfW: 24, shHalfW: 56, chestHalfW: 58, waistHalfW: 47, hipTorsoHalfW: 59,
    ua: 78, fa: 74, limbThickness: 0.84, upperArmBulk: 0.9, thighBulk: 0.94, calfBulk: 0.9,
    bellyBulge: 0, muscleTone: 0.05, cheekFullness: 0.12, bustCurve: 0.35, trapSlope: 0,
    handScale: 0.88, headScale: 0.93,
  },
  {
    id: 'femaleShort',
    labelVi: 'Nữ Dáng Thấp',
    descVi: 'Thấp hơn trung bình (~1m53) — chuẩn mở đầu so sánh tăng chiều cao',
    tagVi: 'Thấp',
    baseType: 'female',
    genderHint: 'female',
    thigh: 86, shin: 84, shoeH: 28, torsoLen: 164, neckRise: 15, neckHeight: 17,
    hipHalfW: 26, shHalfW: 60, chestHalfW: 62, waistHalfW: 50, hipTorsoHalfW: 63,
    ua: 86, fa: 81, limbThickness: 0.88, upperArmBulk: 0.94, thighBulk: 0.98, calfBulk: 0.95,
    bellyBulge: 0.02, muscleTone: 0.05, cheekFullness: 0.08, bustCurve: 0.4, trapSlope: 0,
    handScale: 0.92, headScale: 0.94,
  },
  {
    id: 'femaleBalanced',
    labelVi: 'Nữ Cân Đối Chuẩn',
    descVi: 'Tỉ lệ hài hòa (~1m62), eo thon vừa vặn tự nhiên',
    tagVi: 'Cân đối',
    baseType: 'female',
    genderHint: 'female',
    thigh: 100, shin: 98, shoeH: 30, torsoLen: 180, neckRise: 16, neckHeight: 18,
    hipHalfW: 27, shHalfW: 64, chestHalfW: 66, waistHalfW: 52, hipTorsoHalfW: 66,
    ua: 96, fa: 90, limbThickness: 0.9, upperArmBulk: 0.95, thighBulk: 1.0, calfBulk: 0.96,
    bellyBulge: 0, muscleTone: 0.1, cheekFullness: 0, bustCurve: 0.45, trapSlope: 0,
    handScale: 0.96, headScale: 0.95,
  },
  {
    id: 'femaleTall',
    labelVi: 'Nữ Cao Ráo Thanh Thoát',
    descVi: 'Chiều cao nổi bật (~1m70), đôi chân dài thon thả',
    tagVi: 'Cao',
    baseType: 'female',
    genderHint: 'female',
    thigh: 116, shin: 114, shoeH: 31, torsoLen: 192, neckRise: 17, neckHeight: 19,
    hipHalfW: 28, shHalfW: 66, chestHalfW: 67, waistHalfW: 51, hipTorsoHalfW: 67,
    ua: 106, fa: 100, limbThickness: 0.89, upperArmBulk: 0.92, thighBulk: 0.96, calfBulk: 0.93,
    bellyBulge: -0.04, muscleTone: 0.15, cheekFullness: -0.05, bustCurve: 0.48, trapSlope: 0,
    handScale: 0.98, headScale: 0.94,
  },
  {
    id: 'femaleModelTall',
    labelVi: 'Nữ Siêu Mẫu Chân Dài',
    descVi: 'Cao vượt trội (~1m78), tỉ lệ 5.3 đầu chuẩn mẫu thời trang',
    tagVi: 'Rất cao',
    baseType: 'female',
    genderHint: 'female',
    thigh: 130, shin: 128, shoeH: 32, torsoLen: 202, neckRise: 18, neckHeight: 20,
    hipHalfW: 28, shHalfW: 68, chestHalfW: 68, waistHalfW: 49, hipTorsoHalfW: 68,
    ua: 114, fa: 108, limbThickness: 0.87, upperArmBulk: 0.88, thighBulk: 0.93, calfBulk: 0.9,
    bellyBulge: -0.08, muscleTone: 0.2, cheekFullness: -0.1, bustCurve: 0.5, trapSlope: 0,
    handScale: 1.0, headScale: 0.92,
  },
  {
    id: 'femaleSkinny',
    labelVi: 'Nữ Gầy Mảnh Khảnh',
    descVi: 'Vai hẹp, tay chân khẳng khiu — hợp nội dung tăng cân / dinh dưỡng',
    tagVi: 'Rất gầy',
    baseType: 'female',
    genderHint: 'female',
    thigh: 102, shin: 100, shoeH: 29, torsoLen: 180, neckRise: 16, neckHeight: 19,
    hipHalfW: 23, shHalfW: 55, chestHalfW: 54, waistHalfW: 41, hipTorsoHalfW: 54,
    ua: 96, fa: 90, limbThickness: 0.72, upperArmBulk: 0.74, thighBulk: 0.75, calfBulk: 0.74,
    bellyBulge: -0.18, muscleTone: 0, cheekFullness: -0.26, bustCurve: 0.2, trapSlope: 0,
    handScale: 0.9, headScale: 0.95,
  },
  {
    id: 'femaleSlim',
    labelVi: 'Nữ Mình Hạc Thon Gọn',
    descVi: 'Dáng mảnh mai thanh lịch chuẩn Hàn Quốc',
    tagVi: 'Thon gầy',
    baseType: 'female',
    genderHint: 'female',
    thigh: 104, shin: 102, shoeH: 30, torsoLen: 182, neckRise: 16, neckHeight: 18,
    hipHalfW: 25, shHalfW: 60, chestHalfW: 60, waistHalfW: 45, hipTorsoHalfW: 61,
    ua: 97, fa: 91, limbThickness: 0.81, upperArmBulk: 0.84, thighBulk: 0.86, calfBulk: 0.85,
    bellyBulge: -0.08, muscleTone: 0.08, cheekFullness: -0.08, bustCurve: 0.36, trapSlope: 0,
    handScale: 0.93, headScale: 0.94,
  },
  {
    id: 'femaleHourglass',
    labelVi: 'Nữ Đồng Hồ Cát',
    descVi: 'Ngực đầy, vòng eo con kiến sắc nét, hông nở quyến rũ',
    tagVi: 'Quyến rũ',
    baseType: 'female',
    genderHint: 'female',
    thigh: 103, shin: 100, shoeH: 31, torsoLen: 182, neckRise: 16, neckHeight: 18,
    hipHalfW: 30, shHalfW: 66, chestHalfW: 72, waistHalfW: 44, hipTorsoHalfW: 74,
    ua: 96, fa: 90, limbThickness: 0.92, upperArmBulk: 0.94, thighBulk: 1.12, calfBulk: 0.98,
    bellyBulge: -0.05, muscleTone: 0.18, cheekFullness: 0, bustCurve: 0.85, trapSlope: 0,
    handScale: 0.95, headScale: 0.94,
  },
  {
    id: 'femaleCurvy',
    labelVi: 'Nữ Đầy Đặn Nở Nang',
    descVi: 'Đường cong mềm mại, đùi và hông tròn đầy sức sống',
    tagVi: 'Đầy đặn',
    baseType: 'female',
    genderHint: 'female',
    thigh: 99, shin: 97, shoeH: 30, torsoLen: 180, neckRise: 16, neckHeight: 17,
    hipHalfW: 31, shHalfW: 67, chestHalfW: 74, waistHalfW: 56, hipTorsoHalfW: 76,
    ua: 95, fa: 89, limbThickness: 1.0, upperArmBulk: 1.06, thighBulk: 1.18, calfBulk: 1.06,
    bellyBulge: 0.14, muscleTone: 0.08, cheekFullness: 0.14, bustCurve: 0.8, trapSlope: 0,
    handScale: 0.97, headScale: 0.95,
  },
  {
    id: 'femalePear',
    labelVi: 'Nữ Dáng Quả Lê',
    descVi: 'Vai nhỏ thanh, hông và đùi dưới đầy đặn',
    tagVi: 'Hông rộng',
    baseType: 'female',
    genderHint: 'female',
    thigh: 98, shin: 96, shoeH: 30, torsoLen: 179, neckRise: 16, neckHeight: 18,
    hipHalfW: 32, shHalfW: 59, chestHalfW: 61, waistHalfW: 51, hipTorsoHalfW: 77,
    ua: 94, fa: 88, limbThickness: 0.94, upperArmBulk: 0.9, thighBulk: 1.24, calfBulk: 1.08,
    bellyBulge: 0.1, muscleTone: 0.06, cheekFullness: 0.06, bustCurve: 0.38, trapSlope: 0,
    handScale: 0.95, headScale: 0.95,
  },
  {
    id: 'femaleChubby',
    labelVi: 'Nữ Mũm Mĩm Đáng Yêu',
    descVi: 'Má bánh bao, eo và bắp tay tròn trịa phúc hậu',
    tagVi: 'Mũm mĩm',
    baseType: 'female',
    genderHint: 'female',
    thigh: 96, shin: 94, shoeH: 29, torsoLen: 178, neckRise: 15, neckHeight: 16,
    hipHalfW: 33, shHalfW: 70, chestHalfW: 77, waistHalfW: 69, hipTorsoHalfW: 80,
    ua: 93, fa: 87, limbThickness: 1.12, upperArmBulk: 1.22, thighBulk: 1.28, calfBulk: 1.16,
    bellyBulge: 0.48, muscleTone: 0, cheekFullness: 0.32, bustCurve: 0.65, trapSlope: 0.1,
    handScale: 1.0, headScale: 0.96,
  },
  {
    id: 'femalePlus',
    labelVi: 'Nữ Béo Tròn (Trước Giảm Cân)',
    descVi: 'Vòng bụng tròn rõ, bắp tay & đùi mập — lý tưởng đối chiếu giảm cân',
    tagVi: 'Béo tròn',
    baseType: 'female',
    genderHint: 'female',
    thigh: 94, shin: 92, shoeH: 29, torsoLen: 178, neckRise: 14, neckHeight: 15,
    hipHalfW: 37, shHalfW: 76, chestHalfW: 86, waistHalfW: 84, hipTorsoHalfW: 90,
    ua: 92, fa: 86, limbThickness: 1.26, upperArmBulk: 1.38, thighBulk: 1.42, calfBulk: 1.28,
    bellyBulge: 0.92, muscleTone: 0, cheekFullness: 0.46, bustCurve: 0.78, trapSlope: 0.22,
    handScale: 1.04, headScale: 0.97,
  },
  {
    id: 'femaleFit',
    labelVi: 'Nữ Tập Gym Săn Chắc',
    descVi: 'Cơ bụng phẳng, đùi săn gọn khỏe khoắn năng động',
    tagVi: 'Fit / Gym',
    baseType: 'female',
    genderHint: 'female',
    thigh: 104, shin: 102, shoeH: 30, torsoLen: 182, neckRise: 16, neckHeight: 18,
    hipHalfW: 28, shHalfW: 68, chestHalfW: 68, waistHalfW: 48, hipTorsoHalfW: 68,
    ua: 98, fa: 92, limbThickness: 0.95, upperArmBulk: 1.05, thighBulk: 1.08, calfBulk: 1.02,
    bellyBulge: -0.06, muscleTone: 0.48, cheekFullness: -0.04, bustCurve: 0.46, trapSlope: 0.15,
    handScale: 0.96, headScale: 0.94,
  },
  {
    id: 'femaleAthletic',
    labelVi: 'Nữ Vận Động Viên',
    descVi: 'Vai mở khỏe, tay chân săn chắc dẻo dai tràn năng lượng',
    tagVi: 'Thể thao',
    baseType: 'female',
    genderHint: 'female',
    thigh: 108, shin: 106, shoeH: 31, torsoLen: 186, neckRise: 16, neckHeight: 18,
    hipHalfW: 28, shHalfW: 72, chestHalfW: 71, waistHalfW: 51, hipTorsoHalfW: 67,
    ua: 101, fa: 95, limbThickness: 1.0, upperArmBulk: 1.14, thighBulk: 1.14, calfBulk: 1.08,
    bellyBulge: -0.05, muscleTone: 0.65, cheekFullness: -0.06, bustCurve: 0.4, trapSlope: 0.28,
    handScale: 0.98, headScale: 0.94,
  },

  // ================= 15–27: DÁNG NAM (13 LOẠI) =================
  {
    id: 'maleShort',
    labelVi: 'Nam Dáng Thấp',
    descVi: 'Chiều cao khiêm tốn (~1m58) — mở đầu kịch bản tăng chiều cao nam',
    tagVi: 'Thấp',
    baseType: 'male',
    genderHint: 'male',
    thigh: 84, shin: 82, shoeH: 29, torsoLen: 168, neckRise: 15, neckHeight: 17,
    hipHalfW: 29, shHalfW: 70, chestHalfW: 70, waistHalfW: 58, hipTorsoHalfW: 59,
    ua: 86, fa: 82, limbThickness: 1.0, upperArmBulk: 1.0, thighBulk: 1.0, calfBulk: 0.98,
    bellyBulge: 0.04, muscleTone: 0.12, cheekFullness: 0.06, bustCurve: 0, trapSlope: 0.1,
    handScale: 0.98, headScale: 0.96,
  },
  {
    id: 'maleCompact',
    labelVi: 'Nam Nhỏ Con Nhanh Nhẹn',
    descVi: 'Tầm vóc vừa thấp (~1m64), gọn gàng hoạt bát',
    tagVi: 'Nhỏ gọn',
    baseType: 'male',
    genderHint: 'male',
    thigh: 94, shin: 92, shoeH: 29, torsoLen: 178, neckRise: 15, neckHeight: 17,
    hipHalfW: 30, shHalfW: 74, chestHalfW: 74, waistHalfW: 60, hipTorsoHalfW: 61,
    ua: 94, fa: 89, limbThickness: 1.02, upperArmBulk: 1.02, thighBulk: 1.02, calfBulk: 1.0,
    bellyBulge: 0, muscleTone: 0.2, cheekFullness: 0, bustCurve: 0, trapSlope: 0.14,
    handScale: 1.02, headScale: 0.97,
  },
  {
    id: 'maleBalanced',
    labelVi: 'Nam Cân Đối Chuẩn',
    descVi: 'Tỉ lệ chuẩn (~1m73), vai rộng vừa phải lịch lãm',
    tagVi: 'Cân đối',
    baseType: 'male',
    genderHint: 'male',
    thigh: 106, shin: 104, shoeH: 30, torsoLen: 192, neckRise: 16, neckHeight: 18,
    hipHalfW: 33, shHalfW: 80, chestHalfW: 80, waistHalfW: 64, hipTorsoHalfW: 65,
    ua: 104, fa: 98, limbThickness: 1.08, upperArmBulk: 1.04, thighBulk: 1.04, calfBulk: 1.02,
    bellyBulge: 0, muscleTone: 0.24, cheekFullness: 0, bustCurve: 0, trapSlope: 0.18,
    handScale: 1.06, headScale: 0.98,
  },
  {
    id: 'maleTall',
    labelVi: 'Nam Cao Ráo Soái Ca',
    descVi: 'Cao nổi bật (~1m82), lưng thẳng chân dài chuẩn tổng tài / Idol',
    tagVi: 'Cao',
    baseType: 'male',
    genderHint: 'male',
    thigh: 122, shin: 120, shoeH: 31, torsoLen: 204, neckRise: 17, neckHeight: 19,
    hipHalfW: 34, shHalfW: 84, chestHalfW: 83, waistHalfW: 64, hipTorsoHalfW: 66,
    ua: 114, fa: 107, limbThickness: 1.06, upperArmBulk: 1.04, thighBulk: 1.02, calfBulk: 1.0,
    bellyBulge: -0.04, muscleTone: 0.3, cheekFullness: -0.04, bustCurve: 0, trapSlope: 0.2,
    handScale: 1.08, headScale: 0.96,
  },
  {
    id: 'maleGiant',
    labelVi: 'Nam Cao Vượt Trội (1m92)',
    descVi: 'Tầm vóc bóng rổ cao lớn áp đảo khung hình — đỉnh cao so sánh chiều cao',
    tagVi: 'Rất cao',
    baseType: 'male',
    genderHint: 'male',
    thigh: 138, shin: 134, shoeH: 32, torsoLen: 214, neckRise: 18, neckHeight: 20,
    hipHalfW: 35, shHalfW: 88, chestHalfW: 86, waistHalfW: 66, hipTorsoHalfW: 68,
    ua: 123, fa: 115, limbThickness: 1.08, upperArmBulk: 1.06, thighBulk: 1.05, calfBulk: 1.02,
    bellyBulge: -0.04, muscleTone: 0.38, cheekFullness: -0.06, bustCurve: 0, trapSlope: 0.25,
    handScale: 1.12, headScale: 0.94,
  },
  {
    id: 'maleSkinny',
    labelVi: 'Nam Gầy Khẳng Khiu',
    descVi: 'Vai hẹp, bắp tay nhỏ, người mỏng — hợp kịch bản trước tăng cân / tập Gym',
    tagVi: 'Rất gầy',
    baseType: 'male',
    genderHint: 'male',
    thigh: 108, shin: 106, shoeH: 30, torsoLen: 192, neckRise: 16, neckHeight: 19,
    hipHalfW: 27, shHalfW: 64, chestHalfW: 62, waistHalfW: 50, hipTorsoHalfW: 54,
    ua: 104, fa: 98, limbThickness: 0.8, upperArmBulk: 0.74, thighBulk: 0.76, calfBulk: 0.76,
    bellyBulge: -0.2, muscleTone: 0, cheekFullness: -0.28, bustCurve: 0, trapSlope: 0,
    handScale: 0.98, headScale: 0.97,
  },
  {
    id: 'maleLean',
    labelVi: 'Nam Thư Sinh Mảnh Mai',
    descVi: 'Dáng thanh mảnh trí thức, nhẹ nhàng lịch sự',
    tagVi: 'Thư sinh',
    baseType: 'male',
    genderHint: 'male',
    thigh: 108, shin: 106, shoeH: 30, torsoLen: 192, neckRise: 16, neckHeight: 18,
    hipHalfW: 30, shHalfW: 72, chestHalfW: 71, waistHalfW: 57, hipTorsoHalfW: 59,
    ua: 104, fa: 98, limbThickness: 0.92, upperArmBulk: 0.88, thighBulk: 0.9, calfBulk: 0.88,
    bellyBulge: -0.08, muscleTone: 0.12, cheekFullness: -0.08, bustCurve: 0, trapSlope: 0.08,
    handScale: 1.02, headScale: 0.97,
  },
  {
    id: 'maleFit',
    labelVi: 'Nam Săn Chắc Gọn Gàng',
    descVi: 'Ngực phẳng nở nhẹ, bụng gọn, phong thái năng động',
    tagVi: 'Săn chắc',
    baseType: 'male',
    genderHint: 'male',
    thigh: 108, shin: 106, shoeH: 30, torsoLen: 194, neckRise: 16, neckHeight: 18,
    hipHalfW: 33, shHalfW: 84, chestHalfW: 84, waistHalfW: 61, hipTorsoHalfW: 64,
    ua: 105, fa: 99, limbThickness: 1.1, upperArmBulk: 1.14, thighBulk: 1.1, calfBulk: 1.06,
    bellyBulge: -0.06, muscleTone: 0.5, cheekFullness: -0.02, bustCurve: 0, trapSlope: 0.3,
    handScale: 1.06, headScale: 0.97,
  },
  {
    id: 'maleAthletic',
    labelVi: 'Nam Thể Thao Vai Chữ V',
    descVi: 'Xương đòn rộng, cơ vai & ngực rõ nét, eo thắt chữ V khỏe khoắn',
    tagVi: 'Thể thao',
    baseType: 'male',
    genderHint: 'male',
    thigh: 112, shin: 108, shoeH: 31, torsoLen: 198, neckRise: 16, neckHeight: 18,
    hipHalfW: 33, shHalfW: 90, chestHalfW: 89, waistHalfW: 60, hipTorsoHalfW: 64,
    ua: 108, fa: 101, limbThickness: 1.16, upperArmBulk: 1.24, thighBulk: 1.18, calfBulk: 1.12,
    bellyBulge: -0.08, muscleTone: 0.72, cheekFullness: -0.04, bustCurve: 0, trapSlope: 0.48,
    handScale: 1.08, headScale: 0.97,
  },
  {
    id: 'maleMuscular',
    labelVi: 'Nam Cơ Bắp Lực Lưỡng',
    descVi: 'Cơ ngực, cầu vai và chuột bắp tay nổi cuồn cuộn — chuẩn PT / Whey / Sinh lực',
    tagVi: 'Cơ bắp',
    baseType: 'male',
    genderHint: 'male',
    thigh: 110, shin: 106, shoeH: 31, torsoLen: 200, neckRise: 17, neckHeight: 17,
    hipHalfW: 35, shHalfW: 96, chestHalfW: 96, waistHalfW: 63, hipTorsoHalfW: 67,
    ua: 108, fa: 101, limbThickness: 1.26, upperArmBulk: 1.42, thighBulk: 1.3, calfBulk: 1.2,
    bellyBulge: -0.06, muscleTone: 0.9, cheekFullness: 0.04, bustCurve: 0, trapSlope: 0.74,
    handScale: 1.12, headScale: 0.96,
  },
  {
    id: 'maleBodybuilder',
    labelVi: 'Nam Thể Hình Cuồn Cuộn',
    descVi: 'Khung đại lực sĩ siêu cơ bắp, thân chữ V cực đại, bắp tay đùi khổng lồ',
    tagVi: 'Lực sĩ',
    baseType: 'male',
    genderHint: 'male',
    thigh: 112, shin: 108, shoeH: 32, torsoLen: 204, neckRise: 18, neckHeight: 16,
    hipHalfW: 37, shHalfW: 104, chestHalfW: 104, waistHalfW: 64, hipTorsoHalfW: 70,
    ua: 110, fa: 103, limbThickness: 1.36, upperArmBulk: 1.58, thighBulk: 1.44, calfBulk: 1.3,
    bellyBulge: -0.04, muscleTone: 1.0, cheekFullness: 0.08, bustCurve: 0, trapSlope: 0.95,
    handScale: 1.16, headScale: 0.95,
  },
  {
    id: 'maleChubby',
    labelVi: 'Nam Mũm Mĩm Phúc Hậu',
    descVi: 'Thân hình tròn trịa ấm áp, má đầy đặn thân thiện',
    tagVi: 'Mũm mĩm',
    baseType: 'male',
    genderHint: 'male',
    thigh: 100, shin: 98, shoeH: 30, torsoLen: 190, neckRise: 15, neckHeight: 16,
    hipHalfW: 38, shHalfW: 84, chestHalfW: 88, waistHalfW: 84, hipTorsoHalfW: 84,
    ua: 100, fa: 94, limbThickness: 1.22, upperArmBulk: 1.28, thighBulk: 1.28, calfBulk: 1.18,
    bellyBulge: 0.56, muscleTone: 0.05, cheekFullness: 0.34, bustCurve: 0, trapSlope: 0.25,
    handScale: 1.08, headScale: 0.98,
  },
  {
    id: 'maleDadBod',
    labelVi: 'Nam Bụng Bia Công Sở',
    descVi: 'Vòng bụng phệ rõ rệt — chuyên trị kịch bản giải độc gan / giảm mỡ bụng / dân văn phòng',
    tagVi: 'Bụng bự',
    baseType: 'male',
    genderHint: 'male',
    thigh: 100, shin: 98, shoeH: 30, torsoLen: 192, neckRise: 14, neckHeight: 15,
    hipHalfW: 40, shHalfW: 86, chestHalfW: 92, waistHalfW: 96, hipTorsoHalfW: 92,
    ua: 100, fa: 94, limbThickness: 1.28, upperArmBulk: 1.32, thighBulk: 1.32, calfBulk: 1.2,
    bellyBulge: 1.0, muscleTone: 0, cheekFullness: 0.44, bustCurve: 0, trapSlope: 0.3,
    handScale: 1.1, headScale: 0.99,
  },

  // ================= 28–30: TRẺ EM & THIẾU NIÊN ĐANG LỚN (3 LOẠI) =================
  {
    id: 'childToddler',
    labelVi: 'Bé Mầm Non Bụng Sữa',
    descVi: 'Bé nhỏ xíu (~2.8 đầu), má phúng phính, chân tay ngắn mũm mĩm siêu cưng',
    tagVi: 'Bé nhỏ',
    baseType: 'child',
    genderHint: 'any',
    thigh: 54, shin: 52, shoeH: 26, torsoLen: 114, neckRise: 11, neckHeight: 13,
    hipHalfW: 21, shHalfW: 46, chestHalfW: 49, waistHalfW: 51, hipTorsoHalfW: 52,
    ua: 56, fa: 52, limbThickness: 0.84, upperArmBulk: 1.08, thighBulk: 1.12, calfBulk: 1.06,
    bellyBulge: 0.28, muscleTone: 0, cheekFullness: 0.38, bustCurve: 0, trapSlope: 0,
    handScale: 0.78, headScale: 0.84,
  },
  {
    id: 'childBalanced',
    labelVi: 'Bé Tiểu Học Năng Động',
    descVi: 'Trẻ em ~6–10 tuổi (~3.1 đầu), nhanh nhẹn đáng yêu',
    tagVi: 'Trẻ em',
    baseType: 'child',
    genderHint: 'any',
    thigh: 68, shin: 66, shoeH: 28, torsoLen: 132, neckRise: 12, neckHeight: 14,
    hipHalfW: 22, shHalfW: 50, chestHalfW: 52, waistHalfW: 50, hipTorsoHalfW: 53,
    ua: 68, fa: 64, limbThickness: 0.82, upperArmBulk: 0.98, thighBulk: 1.0, calfBulk: 0.96,
    bellyBulge: 0.1, muscleTone: 0.05, cheekFullness: 0.22, bustCurve: 0, trapSlope: 0,
    handScale: 0.84, headScale: 0.86,
  },
  {
    id: 'teenGrowing',
    labelVi: 'Thiếu Niên Tuổi Dậy Thì',
    descVi: 'Học sinh cấp 2 (~3.8 đầu) đang vươn chiều cao — cầu nối hoàn hảo từ Bé lên Cao lớn!',
    tagVi: 'Dậy thì',
    baseType: 'child',
    genderHint: 'any',
    thigh: 84, shin: 82, shoeH: 29, torsoLen: 154, neckRise: 14, neckHeight: 16,
    hipHalfW: 24, shHalfW: 57, chestHalfW: 58, waistHalfW: 48, hipTorsoHalfW: 57,
    ua: 82, fa: 78, limbThickness: 0.84, upperArmBulk: 0.9, thighBulk: 0.92, calfBulk: 0.9,
    bellyBulge: -0.02, muscleTone: 0.12, cheekFullness: 0.08, bustCurve: 0.12, trapSlope: 0.05,
    handScale: 0.9, headScale: 0.9,
  },
];

export const BODY_BUILD_MAP: Record<BodyBuild, BodyBuildSpec> = Object.fromEntries(
  BODY_BUILD_LIBRARY.map((b) => [b.id, b]),
) as Record<BodyBuild, BodyBuildSpec>;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const computeLandmarks = (
  headPivotY: number,
  headScale: number,
  shoulderY: number,
  pelvisY: number,
  cheekFullness: number,
): SkeletonProfile['landmarks'] => {
  const cheekSpread = 1 + cheekFullness * 0.14;
  return {
    crownY: Math.round(headPivotY - 270 * headScale),
    eyeY: Math.round(headPivotY - 130 * headScale),
    noseY: Math.round(headPivotY - 98 * headScale),
    mouthY: Math.round(headPivotY - 63 * headScale),
    chinY: Math.round(headPivotY - 26 * headScale),
    cheekOffsetX: Math.round(66 * headScale * cheekSpread),
    cheekY: Math.round(headPivotY - 80 * headScale),
    earOffsetX: Math.round(118 * headScale * (1 + Math.max(0, cheekFullness) * 0.05)),
    chestY: Math.round(shoulderY + (pelvisY - shoulderY) * 0.27),
    waistY: Math.round(shoulderY + (pelvisY - shoulderY) * 0.72),
  };
};

export const buildSkeletonFromSpec = (
  spec: BodyBuildSpec,
  mods?: { heightMod?: number; weightMod?: number; muscleMod?: number },
): SkeletonProfile => {
  const hMod = clamp(mods?.heightMod ?? 0, -0.3, 0.35);
  const wMod = clamp(mods?.weightMod ?? 0, -0.35, 0.65);
  const mMod = clamp(mods?.muscleMod ?? 0, 0, 1);

  const legFactor = 1 + hMod * 1.24;
  const torsoFactor = 1 + hMod * 0.72;
  const armFactor = 1 + hMod * 0.88;

  const thigh = Math.round(spec.thigh * legFactor);
  const shin = Math.round(spec.shin * legFactor);
  const shoeH = spec.shoeH;
  const pelvisY = FEET - (thigh + shin + shoeH);

  const torsoLen = Math.round(spec.torsoLen * torsoFactor);
  const shoulderY = pelvisY - torsoLen;
  const neckBaseY = shoulderY - spec.neckRise;
  const headPivotY = neckBaseY - spec.neckHeight;
  const headScale = spec.headScale * (1 + hMod * 0.03);

  const muscleTone = clamp(spec.muscleTone + mMod * 0.75, 0, 1);
  const bellyBulge = clamp(spec.bellyBulge + wMod * 1.1 - mMod * 0.25, -0.25, 1.15);
  const cheekFullness = clamp(spec.cheekFullness + wMod * 0.55, -0.35, 0.55);

  const shHalfW = spec.shHalfW * (1 + wMod * 0.14 + mMod * 0.18);
  const chestHalfW = spec.chestHalfW * (1 + wMod * 0.22 + mMod * 0.2);
  const waistHalfW = spec.waistHalfW * (1 + wMod * 0.42 - mMod * 0.06);
  const hipTorsoHalfW = spec.hipTorsoHalfW * (1 + wMod * 0.3 + mMod * 0.05);
  const hipHalfW = spec.hipHalfW * (1 + wMod * 0.22 + mMod * 0.06);

  const limbThickness = spec.limbThickness * (1 + wMod * 0.26 + mMod * 0.16);
  const upperArmBulk = spec.upperArmBulk * (1 + wMod * 0.24 + mMod * 0.34);
  const thighBulk = spec.thighBulk * (1 + wMod * 0.28 + mMod * 0.24);
  const calfBulk = spec.calfBulk * (1 + wMod * 0.2 + mMod * 0.2);

  return {
    bodyType: spec.baseType,
    bodyBuild: spec.id,
    pelvisY,
    hipHalfW,
    thigh,
    shin,
    shoeH,
    shoulderY,
    neckBaseY,
    shHalfW,
    chestHalfW,
    waistHalfW,
    hipTorsoHalfW,
    ua: Math.round(spec.ua * armFactor),
    fa: Math.round(spec.fa * armFactor),
    limbThickness,
    upperArmBulk,
    thighBulk,
    calfBulk,
    bellyBulge,
    muscleTone,
    cheekFullness,
    bustCurve: spec.bustCurve,
    trapSlope: clamp(spec.trapSlope + mMod * 0.65, 0, 1),
    handScale: spec.handScale * (1 + hMod * 0.06),
    headScale,
    headPivotY,
    landmarks: computeLandmarks(headPivotY, headScale, shoulderY, pelvisY, cheekFullness),
  };
};

export const lerpSkeleton = (a: SkeletonProfile, b: SkeletonProfile, t01: number): SkeletonProfile => {
  const t = clamp(t01, 0, 1);
  const thigh = lerp(a.thigh, b.thigh, t);
  const shin = lerp(a.shin, b.shin, t);
  const shoeH = lerp(a.shoeH, b.shoeH, t);
  const pelvisY = FEET - (thigh + shin + shoeH);
  const shoulderY = lerp(a.shoulderY, b.shoulderY, t);
  const neckBaseY = lerp(a.neckBaseY, b.neckBaseY, t);
  const headPivotY = lerp(a.headPivotY, b.headPivotY, t);
  const headScale = lerp(a.headScale, b.headScale, t);
  const cheekFullness = lerp(a.cheekFullness, b.cheekFullness, t);

  return {
    bodyType: t < 0.5 ? a.bodyType : b.bodyType,
    bodyBuild: t < 0.5 ? a.bodyBuild : b.bodyBuild,
    pelvisY,
    hipHalfW: lerp(a.hipHalfW, b.hipHalfW, t),
    thigh,
    shin,
    shoeH,
    shoulderY,
    neckBaseY,
    shHalfW: lerp(a.shHalfW, b.shHalfW, t),
    chestHalfW: lerp(a.chestHalfW, b.chestHalfW, t),
    waistHalfW: lerp(a.waistHalfW, b.waistHalfW, t),
    hipTorsoHalfW: lerp(a.hipTorsoHalfW, b.hipTorsoHalfW, t),
    ua: lerp(a.ua, b.ua, t),
    fa: lerp(a.fa, b.fa, t),
    limbThickness: lerp(a.limbThickness, b.limbThickness, t),
    upperArmBulk: lerp(a.upperArmBulk, b.upperArmBulk, t),
    thighBulk: lerp(a.thighBulk, b.thighBulk, t),
    calfBulk: lerp(a.calfBulk, b.calfBulk, t),
    bellyBulge: lerp(a.bellyBulge, b.bellyBulge, t),
    muscleTone: lerp(a.muscleTone, b.muscleTone, t),
    cheekFullness,
    bustCurve: lerp(a.bustCurve, b.bustCurve, t),
    trapSlope: lerp(a.trapSlope, b.trapSlope, t),
    handScale: lerp(a.handScale, b.handScale, t),
    headScale,
    headPivotY,
    landmarks: computeLandmarks(headPivotY, headScale, shoulderY, pelvisY, cheekFullness),
  };
};

export const SKELETON_PROFILES: Record<BodyType, SkeletonProfile> = {
  female: buildSkeletonFromSpec(BODY_BUILD_MAP.femaleBalanced),
  male: buildSkeletonFromSpec(BODY_BUILD_MAP.maleBalanced),
  child: buildSkeletonFromSpec(BODY_BUILD_MAP.childBalanced),
};

export const resolveBodyBuild = (def?: Partial<CharDef>, overrideBuild?: BodyBuild): BodyBuild => {
  if (overrideBuild && BODY_BUILD_MAP[overrideBuild]) return overrideBuild;
  if (def?.bodyBuild && BODY_BUILD_MAP[def.bodyBuild]) return def.bodyBuild;
  if (def?.bodyType === 'child') return 'childBalanced';
  if (def?.bodyType === 'male' || def?.gender === 'male') return 'maleBalanced';
  return 'femaleBalanced';
};

export const resolveBodyType = (def?: Partial<CharDef>, overrideBuild?: BodyBuild): BodyType => {
  if (overrideBuild && BODY_BUILD_MAP[overrideBuild]) return BODY_BUILD_MAP[overrideBuild].baseType;
  if (def?.bodyBuild && BODY_BUILD_MAP[def.bodyBuild]) return BODY_BUILD_MAP[def.bodyBuild].baseType;
  if (def?.bodyType) return def.bodyType;
  return def?.gender === 'male' ? 'male' : 'female';
};

export const getSkeleton = (bodyTypeOrBuild: BodyType | BodyBuild = 'female'): SkeletonProfile => {
  if (bodyTypeOrBuild in SKELETON_PROFILES) {
    return SKELETON_PROFILES[bodyTypeOrBuild as BodyType];
  }
  const spec = BODY_BUILD_MAP[bodyTypeOrBuild as BodyBuild];
  if (spec) return buildSkeletonFromSpec(spec);
  return SKELETON_PROFILES.female;
};

export const resolveCharacterSkeleton = (
  def: Partial<CharDef>,
  opts?: {
    overrideBuild?: BodyBuild;
    morphFrom?: BodyBuild;
    morphProgress?: number;
    actorHeightMod?: number;
  },
): SkeletonProfile => {
  const targetBuild = resolveBodyBuild(def, opts?.overrideBuild);
  const targetSpec = BODY_BUILD_MAP[targetBuild] ?? BODY_BUILD_MAP.femaleBalanced;
  const hMod = (def.heightMod ?? 0) + (opts?.actorHeightMod ?? 0);
  const targetSkel = buildSkeletonFromSpec(targetSpec, {
    heightMod: hMod,
    weightMod: def.weightMod,
    muscleMod: def.muscleMod,
  });

  if (opts?.morphFrom && BODY_BUILD_MAP[opts.morphFrom] && opts.morphProgress !== undefined) {
    const fromSkel = buildSkeletonFromSpec(BODY_BUILD_MAP[opts.morphFrom], {
      heightMod: def.heightMod,
      weightMod: def.weightMod,
      muscleMod: def.muscleMod,
    });
    return lerpSkeleton(fromSkel, targetSkel, opts.morphProgress);
  }

  return targetSkel;
};

export const getShoulderAnchorsFor = (skel: SkeletonProfile, bodyTurn = 0) => {
  const cx = 200 + bodyTurn * 10;
  const halfW = skel.shHalfW * (1 - Math.abs(bodyTurn) * 0.2);
  return {
    L: { x: cx - halfW, y: skel.shoulderY },
    R: { x: cx + halfW, y: skel.shoulderY },
    sternum: { x: 200 + bodyTurn * 16, y: skel.neckBaseY },
  };
};

export const getHipAnchorsFor = (skel: SkeletonProfile, bodyTurn = 0) => {
  const cx = 200 + bodyTurn * 6;
  const halfW = skel.hipHalfW * (1 - Math.abs(bodyTurn) * 0.55);
  return {
    L: { x: cx - halfW, y: skel.pelvisY },
    R: { x: cx + halfW, y: skel.pelvisY },
  };
};
