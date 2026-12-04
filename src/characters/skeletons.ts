import type { BodyType, CharDef } from '../types';

export const FEET = 800;

export interface SkeletonProfile {
  bodyType: BodyType;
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
  /** Hệ số độ dày chân tay, tỉ lệ bàn tay và tỉ lệ đầu */
  limbThickness: number;
  handScale: number;
  headScale: number;
  /** Tâm xoay đầu (khớp chẩm - đốt đội) */
  headPivotY: number;
  /** Các mốc giải phẫu thực tế trên đầu và thân để tay đưa vật phẩm chuẩn xác tới từng milimet */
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

export const SKELETON_PROFILES: Record<BodyType, SkeletonProfile> = {
  female: {
    bodyType: 'female',
    pelvisY: 572,
    hipHalfW: 27,
    thigh: 100,
    shin: 98,
    shoeH: 30, // 572 + 100 + 98 + 30 = 800
    shoulderY: 392,
    neckBaseY: 376,
    shHalfW: 64,
    chestHalfW: 66,
    waistHalfW: 52, // eo thon nữ tính
    hipTorsoHalfW: 66,
    ua: 96,
    fa: 90,
    limbThickness: 0.9,
    handScale: 0.96,
    headScale: 0.95,
    headPivotY: 358,
    landmarks: {
      crownY: 102,
      eyeY: 236,
      noseY: 264,
      mouthY: 298,
      chinY: 332,
      cheekOffsetX: 62,
      cheekY: 282,
      earOffsetX: 112,
      chestY: 438,
      waistY: 520,
    },
  },
  male: {
    bodyType: 'male',
    pelvisY: 560,
    hipHalfW: 33,
    thigh: 106,
    shin: 104,
    shoeH: 30, // 560 + 106 + 104 + 30 = 800
    shoulderY: 368,
    neckBaseY: 352,
    shHalfW: 80, // vai rộng chữ V nam tính
    chestHalfW: 80,
    waistHalfW: 64,
    hipTorsoHalfW: 65,
    ua: 104,
    fa: 98,
    limbThickness: 1.08,
    handScale: 1.06,
    headScale: 0.98,
    headPivotY: 334,
    landmarks: {
      crownY: 74,
      eyeY: 210,
      noseY: 239,
      mouthY: 274,
      chinY: 309,
      cheekOffsetX: 66,
      cheekY: 258,
      earOffsetX: 116,
      chestY: 422,
      waistY: 510,
    },
  },
  child: {
    bodyType: 'child',
    pelvisY: 638,
    hipHalfW: 22,
    thigh: 68,
    shin: 66,
    shoeH: 28, // 638 + 68 + 66 + 28 = 800
    shoulderY: 506,
    neckBaseY: 494,
    shHalfW: 50,
    chestHalfW: 52,
    waistHalfW: 50, // thân tròn trịa đáng yêu của trẻ nhỏ
    hipTorsoHalfW: 53,
    ua: 68,
    fa: 64,
    limbThickness: 0.82,
    handScale: 0.84,
    headScale: 0.86, // tỉ lệ đầu ~ 1/3.1 chiều cao cơ thể chuẩn trẻ em!
    headPivotY: 480,
    landmarks: {
      crownY: 254,
      eyeY: 374,
      noseY: 398,
      mouthY: 426,
      chinY: 456,
      cheekOffsetX: 56,
      cheekY: 412,
      earOffsetX: 100,
      chestY: 546,
      waistY: 602,
    },
  },
};

export const resolveBodyType = (def?: Partial<CharDef>): BodyType => {
  if (def?.bodyType) return def.bodyType;
  return def?.gender === 'male' ? 'male' : 'female';
};

export const getSkeleton = (bodyType: BodyType = 'female'): SkeletonProfile =>
  SKELETON_PROFILES[bodyType] ?? SKELETON_PROFILES.female;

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
