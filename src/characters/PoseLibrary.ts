import type { BodyBuild, BodyType, HandPreset, Pose } from '../types';
import { resolveHandPreset } from './HandRig';
import type { ArmRig, BodyRig, HandPose, LegRig } from './rigTypes';
import { getShoulderAnchorsFor, getSkeleton, type SkeletonProfile } from './skeletons';

const RAD = Math.PI / 180;

const h = (preset: HandPreset, extra?: Partial<HandPose>): HandPose => ({
  ...resolveHandPreset(preset),
  ...(extra ?? {}),
});

const defaultLeg = (z: 'back' | 'front' = 'front'): LegRig => ({
  thigh: 0,
  knee: 0,
  ankle: 0,
  toe: 0,
  z,
});

const baseArm = (
  s: number,
  f: number,
  hand: HandPose,
  layer: 'back' | 'overTorso' | 'overHead' = 'back',
  extra?: Partial<ArmRig>,
): ArmRig => ({
  s,
  f,
  w: 0,
  upperLayer: layer === 'back' ? 'back' : 'front',
  lowerLayer: layer,
  hand,
  ...(extra ?? {}),
});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth01 = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

/**
 * Bộ giải Động Học Ngược Co Giãn Linh Hoạt 2.5D (Elastic 2-Bone IK):
 * Khi đưa tay lên mặt, lên môi, trước ngực hoặc giơ cao, độ dài chiếu 2D của cánh tay trên (uaScale)
 * và cẳng tay (faScale) tự động thu gọn mượt mà giống tay người thật vươn trong không gian 3D,
 * loại bỏ triệt để lỗi khuỷu tay vểnh ngang hoặc tụt gập sát hông!
 */
export const elasticArmIK = (
  skel: SkeletonProfile,
  side: -1 | 1,
  wx: number,
  wy: number,
  hand: HandPose,
  layer: 'back' | 'overTorso' | 'overHead' = 'overTorso',
  opts?: {
    bodyTurn?: number;
    shX?: number;
    shY?: number;
    uaScale?: number;
    faScale?: number;
    handScale?: number;
    /** Độ chùng khuỷu tay (1.12 = khuỷu khép gọn tự nhiên, 1.35 = khuỷu mở rộng hơn) */
    slack?: number;
    w?: number;
    worldHandDeg?: number;
    elbowBiasX?: number;
    elbowBiasY?: number;
  },
): ArmRig => {
  const shAnchors = getShoulderAnchorsFor(skel, opts?.bodyTurn ?? 0);
  const shBase = side === -1 ? shAnchors.L : shAnchors.R;
  const sx = shBase.x + (opts?.shX ?? 0);
  const sy = shBase.y + (opts?.shY ?? 0);

  const dx = wx - sx;
  const dy = wy - sy;
  const rawDist = Math.hypot(dx, dy) || 1;
  const fullRest = skel.ua + skel.fa;

  // Tự động co ngắn linh hoạt khi tay ở gần mặt/môi/ngực hoặc khi giơ cao trên vai
  let uaS = opts?.uaScale;
  let faS = opts?.faScale;
  if (uaS === undefined && faS === undefined) {
    const overheadShorten = dy < -20 ? 0.88 : 1.0;
    const slack = opts?.slack ?? 1.24;
    const desiredTotal = clamp(
      rawDist * slack,
      fullRest * 0.52,
      fullRest * 0.96 * overheadShorten,
    );
    const ratio = desiredTotal / fullRest;
    uaS = ratio * 0.98;
    faS = ratio * 1.02;
  } else {
    uaS = uaS ?? 1;
    faS = faS ?? 1;
  }

  const uaLen = skel.ua * uaS;
  const faLen = skel.fa * faS;
  const dist = clamp(rawDist, Math.abs(uaLen - faLen) + 1.5, uaLen + faLen - 1.2);

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const clampedWx = sx + ux * dist;
  const clampedWy = sy + uy * dist;

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp((uaLen * uaLen + dist * dist - faLen * faLen) / (2 * uaLen * dist), -1, 1);
  const A = Math.acos(cosA);

  const cand1 = baseAngle + A;
  const cand2 = baseAngle - A;

  const e1 = { x: sx + Math.cos(cand1) * uaLen, y: sy + Math.sin(cand1) * uaLen };
  const e2 = { x: sx + Math.cos(cand2) * uaLen, y: sy + Math.sin(cand2) * uaLen };

  const bx = opts?.elbowBiasX ?? side * 1.1;
  const by = opts?.elbowBiasY ?? 1.65;
  const score1 = (e1.x - sx) * bx + (e1.y - sy) * by;
  const score2 = (e2.x - sx) * bx + (e2.y - sy) * by;
  const el = score1 >= score2 ? e1 : e2;

  const u1x = (el.x - sx) / uaLen;
  const u1y = (el.y - sy) / uaLen;
  const fdx = clampedWx - el.x;
  const fdy = clampedWy - el.y;
  const fLen = Math.hypot(fdx, fdy) || 1;
  const u2x = fdx / fLen;
  const u2y = fdy / fLen;

  const sDeg = Math.atan2(-u1x, u1y) / RAD;
  const fDeg = Math.atan2(-u2x, u2y) / RAD;

  let wDeg = opts?.w ?? 0;
  if (opts?.worldHandDeg !== undefined) {
    let diff = (((opts.worldHandDeg - fDeg + 180) % 360) + 360) % 360 - 180;
    diff = clamp(diff, -72, 72);
    wDeg = diff;
  }

  return {
    shX: opts?.shX,
    shY: opts?.shY,
    uaScale: uaS,
    faScale: faS,
    handScale: opts?.handScale,
    s: sDeg,
    f: fDeg,
    w: wDeg,
    upperLayer: layer === 'back' ? 'back' : 'front',
    lowerLayer: layer,
    hand,
  };
};

// Nội suy bảng keyframe chu kỳ tuần hoàn (0..1) mượt mà cho bước đi & chạy
const sampleCycle = (keys: number[], t01: number): number => {
  const n = keys.length;
  const pos = (((t01 % 1) + 1) % 1) * n;
  const i0 = Math.floor(pos) % n;
  const i1 = (i0 + 1) % n;
  const frac = smooth01(pos - Math.floor(pos));
  return lerp(keys[i0], keys[i1], frac);
};

/**
 * Bộ giải 48 tư thế & thao tác con người thực tế — Tự động thích ứng theo 3 bộ khung xương
 * ('female' Nữ, 'male' Nam, 'child' Trẻ em) và thể hiện ngôn ngữ cơ thể đặc trưng của từng giới tính/độ tuổi!
 */
export const solvePose = (
  pose: Pose,
  f: number,
  excited: boolean,
  bodyTypeOrSkel: BodyType | BodyBuild | SkeletonProfile = 'female',
): BodyRig => {
  const skel = typeof bodyTypeOrSkel === 'string' ? getSkeleton(bodyTypeOrSkel) : bodyTypeOrSkel;
  const bodyType = skel.bodyType;
  const isMale = bodyType === 'male';
  const isFemale = bodyType === 'female';
  const isChild = bodyType === 'child';
  const lm = skel.landmarks;
  const ks = isChild ? 0.78 : 1.0; // Hệ số biên độ không gian cho trẻ em

  const breathe = Math.sin(f / (excited ? 5 : isChild ? 10 : 14));
  const sway = Math.sin(f / (isChild ? 11 : 15)) * (isChild ? 2.5 : 1.6);
  const w = Math.sin(f / 3.5);
  const bob = breathe * (excited ? 4.2 : isChild ? 2.6 : 1.6);

  const idleHand = h('relaxed', { palmSide: 'back' });
  const hipHand = h('fist', { palmSide: 'back' });
  const bulkFlare = Math.max(0, skel.bellyBulge) * 10 + skel.muscleTone * 7;
  const baseArmAngle = (isMale ? 11 : isChild ? 15 : 8.5) + bulkFlare;

  // Tư thế đứng nghỉ phân biệt rõ Nam / Nữ / Trẻ em & tự mở rộng sải tay cho dáng béo / cơ bắp
  const base: BodyRig = {
    pelvisX: isFemale ? 2 : 0,
    pelvisY: bob,
    pelvisRot: isFemale ? -2.2 : isChild ? Math.sin(f / 12) * 1.8 : 0,
    torsoRot: isFemale ? 1.2 : 0,
    torsoLeanX: 0,
    torsoSquash: 1,
    bodyTurn: 0,
    neckRot: 0,
    headRot: Math.sin(f / 22) * (isChild ? 2.8 : 1.5) + (isFemale ? 1.5 : 0),
    airborne: false,
    armOrder: 'LR',
    L_arm: baseArm(baseArmAngle + sway, (isMale ? 5 : 4) + bulkFlare * 0.35 + sway, idleHand, 'back'),
    R_arm: baseArm(-baseArmAngle - sway, -(isMale ? 5 : 4) - bulkFlare * 0.35 - sway, idleHand, 'back'),
    L_leg: isFemale
      ? { thigh: 1.5, knee: 0, ankle: -1.5, z: 'front' }
      : isMale
        ? { thigh: 3.5, knee: 0, ankle: -3.5, footTurn: -0.3, z: 'front' }
        : { thigh: 2.5, knee: 2, ankle: -4.5, z: 'front' },
    R_leg: isFemale
      ? { thigh: -3.5, knee: 5, ankle: -1.5, z: 'front' }
      : isMale
        ? { thigh: -3.5, knee: 0, ankle: 3.5, footTurn: 0.3, z: 'front' }
        : { thigh: -2.5, knee: 2, ankle: 0.5, z: 'front' },
  };

  // Toạ độ chống hông chuẩn theo từng bộ xương
  const hipRestL = (bt = 0) =>
    elasticArmIK(skel, -1, 200 - skel.waistHalfW - 4, lm.waistY + 12, hipHand, 'overTorso', {
      bodyTurn: bt,
      slack: 1.32,
      elbowBiasX: -2.0,
      elbowBiasY: 1.2,
    });
  const hipRestR = (bt = 0) =>
    elasticArmIK(skel, 1, 200 + skel.waistHalfW + 4, lm.waistY + 12, hipHand, 'overTorso', {
      bodyTurn: bt,
      slack: 1.32,
      elbowBiasX: 2.0,
      elbowBiasY: 1.2,
    });

  switch (pose) {
    case 'idle':
      return base;

    // ============ NHÓM CỬ CHỈ & GIAO TIẾP (ĐÃ PHÂN BIỆT NAM / NỮ / TRẺ EM) ============
    case 'wave': {
      const waveArc = w * 16 * ks;
      if (isChild) {
        // Trẻ em vẫy hào hứng cả 2 tay hoặc nhún chân vẫy cao
        return {
          ...base,
          pelvisY: Math.abs(w) * -5,
          headRot: w * 4,
          L_arm: hipRestL(),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 52 + waveArc,
            lm.eyeY + 12,
            h('waveSpread', { wristDev: w * 14 }),
            'overHead',
            { handScale: 1.18, worldHandDeg: 175 - w * 16, slack: 1.18 },
          ),
        };
      }
      return {
        ...base,
        pelvisRot: isFemale ? -3 : -1,
        torsoRot: isFemale ? 2 : -1.5,
        headRot: (isFemale ? 5 : 2.5) + w * 2,
        L_arm: isFemale ? hipRestL() : baseArm(11 + sway, 5 + sway, idleHand, 'back'),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 64 + waveArc,
          lm.eyeY + (isMale ? 18 : 26),
          h('waveSpread', { wristDev: w * 12 }),
          'overHead',
          { handScale: 1.15, worldHandDeg: 172 - w * 14, slack: 1.2 },
        ),
      };
    }

    case 'point': {
      const bt = -0.18;
      const pulse = Math.sin(f / 6) * 6 * ks;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: -2,
        torsoRot: -2.5,
        headRot: 2,
        eyeLook: 0.45,
        L_arm: hipRestL(bt),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 86 + pulse,
          skel.shoulderY - 22,
          h('point'),
          'overHead',
          { bodyTurn: bt, handScale: 1.18, worldHandDeg: -96, slack: 1.16 },
        ),
      };
    }

    case 'pointDown': {
      // CTA Chỉ xuống giỏ hàng góc dưới trái: chồm người, mắt nhìn theo tay chỉ, thêm mũi tên động!
      const bounce = Math.sin(f / 4.5) * 9 * ks;
      const bt = -0.24;
      return {
        ...base,
        bodyTurn: bt,
        faceTurn: -0.28,
        pelvisX: -6 * ks,
        torsoRot: -5.5,
        headRot: -8,
        headY: 7 * ks,
        eyeLook: -0.75,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 62 - bounce * 0.6,
          skel.pelvisY - 26 + bounce,
          h('point'),
          'overHead',
          { bodyTurn: bt, handScale: 1.24, worldHandDeg: 38, slack: 1.12 },
        ),
        R_arm: isFemale || isChild
          ? elasticArmIK(
              skel,
              1,
              200 + lm.cheekOffsetX + 12,
              lm.mouthY + 18,
              h('open', { palmSide: 'side', thumbUp: true }),
              'overHead',
              { bodyTurn: bt, slack: 1.16, worldHandDeg: 155 },
            )
          : hipRestR(bt),
        L_leg: { thigh: 6, knee: 5, ankle: -11, footTurn: -0.35, z: 'front' },
        R_leg: { thigh: -5, knee: 4, ankle: 1, z: 'back' },
        propFx: 'ctaArrows',
      };
    }

    case 'thumbs': {
      // Giơ ngón cái: thu gọn cánh tay trên để khuỷu tay ôm gọn cạnh sườn, bàn tay nâng cao ngang vai nổi bật!
      const lift = Math.sin(f / 7) * 3;
      if (isChild) {
        // Trẻ em giơ hào hứng CẢ HAI ngón cái 👍👍!
        return {
          ...base,
          pelvisY: Math.abs(Math.sin(f / 5)) * -5,
          L_arm: elasticArmIK(
            skel,
            -1,
            200 - skel.shHalfW - 46,
            skel.shoulderY - 4 + lift,
            h('thumbsUp'),
            'overHead',
            { handScale: 1.24, worldHandDeg: 98, slack: 1.15 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 46,
            skel.shoulderY - 4 + lift,
            h('thumbsUp'),
            'overHead',
            { handScale: 1.24, worldHandDeg: -98, slack: 1.15 },
          ),
        };
      }
      const bt = -0.14;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: isFemale ? -3.5 : -1.5,
        torsoRot: isFemale ? 2 : -2,
        headRot: isFemale ? 5 : -3,
        L_arm: hipRestL(bt),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 58,
          skel.shoulderY - 6 + lift,
          h('thumbsUp'),
          'overHead',
          { bodyTurn: bt, handScale: 1.25, worldHandDeg: -98, slack: 1.16 },
        ),
      };
    }

    case 'present': {
      // Nam: tư thế MC lịch lãm 1 tay đặt nhẹ ngang thắt lưng, 1 tay mở rộng giới thiệu.
      // Nữ & Trẻ em: hai tay mở đón chào duyên dáng ngang tầm ngực-vai, khuỷu cong mềm tự nhiên!
      if (isMale) {
        const bt = -0.16;
        return {
          ...base,
          bodyTurn: bt,
          torsoRot: -1.5,
          headRot: 2.5,
          L_arm: elasticArmIK(
            skel,
            -1,
            184,
            lm.waistY - 12,
            h('relaxed', { palmSide: 'back' }),
            'overTorso',
            { bodyTurn: bt, slack: 1.18 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 76,
            skel.shoulderY + 8 + sway * 1.5,
            h('presentPalm'),
            'overHead',
            { bodyTurn: bt, handScale: 1.16, worldHandDeg: -132, slack: 1.16 },
          ),
        };
      }
      return {
        ...base,
        pelvisRot: isFemale ? -2.5 : 0,
        headRot: 3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 68 * ks,
          skel.shoulderY + 14 + sway,
          h('presentPalm'),
          'overHead',
          { handScale: 1.14, worldHandDeg: 135, slack: 1.16 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 68 * ks,
          skel.shoulderY + 14 - sway,
          h('presentPalm'),
          'overHead',
          { handScale: 1.14, worldHandDeg: -135, slack: 1.16 },
        ),
      };
    }

    case 'shy': {
      // Biểu cảm ngại ngùng rõ nét + Khác biệt giới tính:
      // - Nữ: rút vai, nghiêng đầu, liếc mắt e thẹn, hai tay ôm hai má hồng, mũi chân khép chữ bát.
      // - Nam: gãi sau gáy ngượng ngùng (classic sheepish male rub back of head), mắt liếc sang bên!
      // - Trẻ em: hai bàn tay che nửa mặt lấp ló, lắc lư người đáng yêu!
      if (isMale) {
        const rub = Math.sin(f / 4) * 5;
        return {
          ...base,
          bodyTurn: -0.15,
          pelvisRot: 2,
          torsoRot: 2.5,
          headRot: 7,
          headY: 4,
          eyeLook: -0.7,
          L_arm: hipRestL(-0.15),
          R_arm: elasticArmIK(
            skel,
            1,
            246,
            lm.crownY + 62 + rub,
            h('open', { palmSide: 'back' }),
            'back',
            { bodyTurn: -0.15, slack: 1.25, elbowBiasX: 2.2, elbowBiasY: -0.6, worldHandDeg: 140 },
          ),
          L_leg: { thigh: 2, knee: 0, ankle: -2 },
          R_leg: { thigh: -5, knee: 8, ankle: -3 },
        };
      }
      return {
        ...base,
        pelvisX: Math.sin(f / 9) * 3,
        torsoRot: 2.5,
        headRot: 7.5,
        headY: 6 * ks,
        eyeLook: -0.72,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - lm.cheekOffsetX + 12,
          lm.cheekY + 24 + w * 2,
          h('touchFace'),
          'overHead',
          { shY: -6, slack: 1.15, elbowBiasX: -2.0, elbowBiasY: 2.2, worldHandDeg: -162 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 12,
          lm.cheekY + 24 - w * 2,
          h('touchFace'),
          'overHead',
          { shY: -6, slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 162 },
        ),
        // Chân chữ bát e thẹn
        L_leg: { thigh: -4.5, knee: 9, ankle: -4.5 },
        R_leg: { thigh: 4.5, knee: -9, ankle: 4.5 },
      };
    }

    case 'ok': {
      const bt = -0.14;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: isFemale ? -3.5 : -1.5,
        headRot: isFemale ? 5.5 : 3,
        L_arm: hipRestL(bt),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 62 * ks,
          lm.chinY + 8,
          h('ok'),
          'overHead',
          { bodyTurn: bt, handScale: 1.26, worldHandDeg: 180, slack: 1.16 },
        ),
      };
    }

    case 'peace': {
      if (isChild) {
        // Trẻ em giơ chữ V cả 2 tay hai bên má ✌️✌️!
        return {
          ...base,
          pelvisY: Math.abs(Math.sin(f / 5)) * -4,
          headRot: Math.sin(f / 9) * 5,
          L_arm: elasticArmIK(
            skel,
            -1,
            200 - skel.shHalfW - 48,
            lm.cheekY + 12,
            h('peace'),
            'overHead',
            { handScale: 1.24, worldHandDeg: -168, slack: 1.15 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 48,
            lm.cheekY + 12,
            h('peace'),
            'overHead',
            { handScale: 1.24, worldHandDeg: 168, slack: 1.15 },
          ),
        };
      }
      if (isMale) {
        return {
          ...base,
          bodyTurn: -0.15,
          headRot: -3,
          L_arm: hipRestL(-0.15),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 64,
            lm.chinY + 4,
            h('peace'),
            'overHead',
            { bodyTurn: -0.15, handScale: 1.22, worldHandDeg: 175, slack: 1.16 },
          ),
        };
      }
      // Nữ: nghiêng đầu đáng yêu, chữ V cạnh má (thoáng ngoài tóc!), co nhẹ 1 gót chân sau
      return {
        ...base,
        pelvisX: 4,
        pelvisRot: -4,
        torsoRot: 2.5,
        headRot: -6.5,
        L_arm: elasticArmIK(skel, -1, 134, lm.waistY + 24, h('open', { palmSide: 'back' }), 'back', { slack: 1.15 }),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 58,
          lm.cheekY + 16,
          h('peace'),
          'overHead',
          { handScale: 1.24, worldHandDeg: 166, slack: 1.15 },
        ),
        L_leg: { thigh: 2, knee: 0, ankle: -2, z: 'front' },
        R_leg: { thigh: -8, knee: 24, ankle: -8, toe: 12, z: 'back' },
      };
    }

    case 'heart': {
      if (isChild) {
        // Trẻ em ghép 2 bàn tay tạo trái tim đôi 🫶 ngay dưới cằm cực đáng yêu (không che khuôn mặt bầu bĩnh!)
        return {
          ...base,
          pelvisY: Math.abs(Math.sin(f / 5)) * -4,
          headRot: Math.sin(f / 8) * 4,
          L_arm: elasticArmIK(
            skel,
            -1,
            176,
            lm.chinY + 32,
            h('cupPalm', { thumbUp: false }),
            'overHead',
            { slack: 1.18, elbowBiasX: -2.0, elbowBiasY: 2.2, worldHandDeg: -110 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            224,
            lm.chinY + 32,
            h('cupPalm', { thumbUp: false }),
            'overHead',
            { slack: 1.18, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 110 },
          ),
          propFx: 'overheadHeart',
        };
      }
      if (isMale) {
        // Nam: đứng nghiêng tự tin, một tay đút hông, tay phải đưa bắn tim Hàn Quốc 🫰 ngang vai lịch lãm
        return {
          ...base,
          bodyTurn: -0.16,
          headRot: -3,
          L_arm: hipRestL(-0.16),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 60,
            skel.shoulderY - 10,
            h('heartFinger'),
            'overHead',
            { bodyTurn: -0.16, handScale: 1.26, worldHandDeg: 180, slack: 1.16 },
          ),
          propFx: 'heartPop',
        };
      }
      // Nữ: nghiêng đầu ngọt ngào, bắn tim hai tay hoặc tim sát gò má + tay trái đặt lên ngực
      return {
        ...base,
        pelvisRot: -3.5,
        torsoRot: 2,
        headRot: 6.5,
        L_arm: elasticArmIK(
          skel,
          -1,
          184,
          lm.chestY + 8,
          h('touchFace'),
          'overTorso',
          { slack: 1.15, worldHandDeg: -125 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 56,
          lm.chinY + 2,
          h('heartFinger'),
          'overHead',
          { handScale: 1.26, worldHandDeg: 176, slack: 1.15 },
        ),
        propFx: 'heartPop',
      };
    }

    case 'count': {
      const stage = Math.floor(f / 14) % 3;
      const preset: HandPreset = stage === 0 ? 'countOne' : stage === 1 ? 'countTwo' : 'countThree';
      return {
        ...base,
        headRot: -2 + stage * 2.5,
        L_arm: hipRestL(),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 60 * ks,
          lm.chinY + 8 + Math.sin(f / 5) * 3,
          h(preset),
          'overHead',
          { handScale: 1.24, worldHandDeg: 180, slack: 1.16 },
        ),
      };
    }

    case 'stop': {
      const shake = Math.sin(f / 3.5) * 6 * ks;
      return {
        ...base,
        bodyTurn: -0.15,
        torsoRot: -2.5,
        headRot: 3,
        L_arm: hipRestL(-0.15),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 58 * ks + shake,
          lm.chinY + 12,
          h('splay'),
          'overHead',
          { bodyTurn: -0.15, handScale: 1.22, worldHandDeg: 180 - shake * 0.8, slack: 1.16 },
        ),
      };
    }

    case 'shrug': {
      // Nhún vai chuẩn thực tế 🤷: vai nhấc cao, khuỷu tay KHÉP SÁT EO, hai cẳng tay mở chếch lên 45° ngửa lòng bàn tay!
      const shrugLift = -9 - Math.sin(f / 7) * 3;
      return {
        ...base,
        headRot: 7.5,
        headY: 3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 68 * ks,
          skel.shoulderY - 2,
          h('splay'),
          'overHead',
          { shY: shrugLift, handScale: 1.16, slack: 1.28, elbowBiasX: -0.2, elbowBiasY: 3.0, worldHandDeg: 142 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 68 * ks,
          skel.shoulderY - 2,
          h('splay'),
          'overHead',
          { shY: shrugLift, handScale: 1.16, slack: 1.28, elbowBiasX: 0.2, elbowBiasY: 3.0, worldHandDeg: -142 },
        ),
        propFx: 'questionMark',
      };
    }

    case 'clap': {
      // Vỗ tay rõ 2 bàn tay 5 ngón lệch nhẹ sang ngực trên bên phải, mở ra - vỗ vào có sóng âm & tia sáng!
      const c = Math.abs(Math.sin(f / 3.0));
      const gap = (2 + c * 22) * ks;
      const clapCx = isMale ? 210 : 224;
      const clapCy = skel.shoulderY + (isChild ? 8 : 16);
      return {
        ...base,
        bodyTurn: 0.14,
        pelvisY: bob - (1 - c) * (isChild ? 6 : 3.5),
        headRot: (isFemale ? 6 : 2) + Math.sin(f / 6) * 2.5,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          clapCx - gap,
          clapCy + 4,
          h('waveSpread'),
          'overTorso',
          { bodyTurn: 0.14, handScale: 1.14, slack: 1.16, worldHandDeg: -142 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          clapCx + gap,
          clapCy - 4,
          h('waveSpread', { palmSide: 'back' }),
          'overHead',
          { bodyTurn: 0.14, handScale: 1.14, slack: 1.16, worldHandDeg: 148 },
        ),
        propFx: c < 0.34 ? 'clapSpark' : undefined,
      };
    }

    case 'cheer': {
      if (isMale) {
        // Nam reo vui khoẻ khoắn với hai nắm đấm hoặc bàn tay vươn cao chiến thắng
        return {
          ...base,
          pelvisY: Math.abs(Math.sin(f / 4)) * -9,
          L_arm: elasticArmIK(
            skel,
            -1,
            200 - skel.shHalfW - 64,
            lm.crownY + 62 + Math.abs(w) * 8,
            h('fist'),
            'overHead',
            { handScale: 1.15, worldHandDeg: 162, slack: 1.15 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            200 + skel.shHalfW + 64,
            lm.crownY + 46 - Math.abs(w) * 8,
            h('splay'),
            'overHead',
            { handScale: 1.16, worldHandDeg: -162, slack: 1.15 },
          ),
          L_leg: { thigh: 7, knee: -4, ankle: -3 },
          R_leg: { thigh: -7, knee: 4, ankle: 3 },
        };
      }
      return {
        ...base,
        pelvisY: Math.abs(Math.sin(f / 4)) * -9,
        headRot: w * 3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 62 * ks,
          lm.crownY + 68 * ks + Math.abs(w) * 6,
          h('splay'),
          'overHead',
          { handScale: 1.16, worldHandDeg: 156, slack: 1.15 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 62 * ks,
          lm.crownY + 68 * ks + Math.abs(w) * 6,
          h('splay'),
          'overHead',
          { handScale: 1.16, worldHandDeg: -156, slack: 1.15 },
        ),
        L_leg: { thigh: 5, knee: -5, ankle: 0 },
        R_leg: { thigh: -8, knee: isFemale ? 20 : 8, ankle: -6, toe: 10 },
      };
    }

    case 'think': {
      const bt = -0.12;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: -2,
        torsoRot: 1.5,
        headRot: -5 + Math.sin(f / 18) * 1.4,
        eyeLook: 0.4,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          236,
          lm.chestY + 26,
          h('relaxed', { palmSide: 'back' }),
          'overTorso',
          { bodyTurn: bt, slack: 1.16 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          214,
          lm.chinY + 14,
          h('chinRest'),
          'overHead',
          { bodyTurn: bt, slack: 1.16, elbowBiasX: 0.4, elbowBiasY: 2.6, worldHandDeg: 162 },
        ),
      };
    }

    case 'sad':
      return {
        ...base,
        pelvisY: 5 + Math.sin(f / 18) * 1.5,
        torsoRot: 3,
        headRot: 8,
        headY: 8 * ks,
        eyeLook: -0.3,
        L_arm: baseArm(5, 2, idleHand, 'back', { shY: 7 }),
        R_arm: baseArm(-5, -2, idleHand, 'back', { shY: 7 }),
        L_leg: { thigh: -2.5, knee: 5, ankle: -2.5 },
        R_leg: { thigh: 2.5, knee: -5, ankle: 2.5 },
      };

    // ============ NHÓM VẬN ĐỘNG CƠ THỂ 2.5D (8 PHA KEYFRAME CHUẨN GIẢI PHẪU) ============
    case 'walk': {
      // Chu kỳ 8 pha thực tế: Contact -> Down -> Passing -> Up (không bao giờ đơ chữ A!)
      const speedDiv = isChild ? 26 : isFemale ? 32 : 34;
      const cyc = (f % speedDiv) / speedDiv;
      const cycOpp = (cyc + 0.5) % 1;
      const bt = isFemale ? 0.46 : 0.54;
      const stride = isMale ? 1.08 : isFemale ? 0.88 : 0.95;

      // Bảng góc khớp 1 chu kỳ đi về bên phải (+X): thigh < 0 là bước ra trước (+X), knee >= 0 luôn gập về sau!
      const THIGH_KEYS = [-24, -15, -2, 12, 20, 10, -8, -20].map((v) => v * stride);
      const KNEE_KEYS = [4, 16, 6, 4, 16, 42, 46, 18];
      const ANKLE_KEYS = [-10, -2, 0, 8, 16, 12, -4, -12];
      const TOE_KEYS = [0, 0, 0, 10, 20, 8, 0, 0];
      const PELVIS_Y_KEYS = [1, 5, -2, -5, 1, 5, -2, -5];

      const thighL = sampleCycle(THIGH_KEYS, cyc);
      const kneeL = sampleCycle(KNEE_KEYS, cyc);
      const ankleL = sampleCycle(ANKLE_KEYS, cyc);
      const toeL = sampleCycle(TOE_KEYS, cyc);

      const thighR = sampleCycle(THIGH_KEYS, cycOpp);
      const kneeR = sampleCycle(KNEE_KEYS, cycOpp);
      const ankleR = sampleCycle(ANKLE_KEYS, cycOpp);
      const toeR = sampleCycle(TOE_KEYS, cycOpp);

      // Tay gần camera (L_arm) vung ngược pha với chân trái
      const swing = Math.cos(cyc * Math.PI * 2) * (isMale ? 42 : isFemale ? 32 : 36) * ks;

      return {
        ...base,
        bodyTurn: bt,
        faceTurn: bt * 0.85,
        pelvisY: sampleCycle(PELVIS_Y_KEYS, cyc) * ks,
        pelvisRot: Math.cos(cyc * Math.PI * 2) * (isFemale ? 4.2 : 2.2),
        torsoRot: isMale ? 3.5 : 2.0,
        headRot: Math.sin(cyc * Math.PI * 4) * 1.5,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW * 0.65 - swing,
          skel.pelvisY - 34 * ks - Math.abs(swing) * 0.22,
          isFemale ? h('open', { palmSide: 'side', thumbUp: true }) : idleHand,
          'overTorso',
          { bodyTurn: bt, slack: 1.15, elbowBiasX: -1.8, elbowBiasY: 1.4 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW * 0.78 + swing,
          skel.pelvisY - 38 * ks - Math.abs(swing) * 0.25,
          idleHand,
          'back',
          { bodyTurn: bt, slack: 1.15, elbowBiasX: -1.4, elbowBiasY: 1.4 },
        ),
        L_leg: { thigh: thighL, knee: kneeL, ankle: ankleL, toe: toeL, footTurn: 0.9, z: 'front' },
        R_leg: { thigh: thighR, knee: kneeR, ankle: ankleR, toe: toeR, footTurn: 0.9, z: 'back' },
      };
    }

    case 'run': {
      // Chu kỳ chạy thể thao 2.5D: nghiêng người về trước, pha bay trên không, gót vắt cao ra sau, tay đánh dọc sườn (không bắt chéo trước bụng!)
      const speedDiv = isChild ? 16 : 20;
      const cyc = (f % speedDiv) / speedDiv;
      const cycOpp = (cyc + 0.5) % 1;
      const bt = 0.62;

      const THIGH_KEYS = [-38, -22, 4, 28, 34, 14, -18, -42];
      const KNEE_KEYS = [16, 24, 12, 18, 56, 74, 62, 26];
      const PELVIS_Y_KEYS = [-12, 4, 2, -14, -12, 4, 2, -14];

      const thighL = sampleCycle(THIGH_KEYS, cyc);
      const kneeL = sampleCycle(KNEE_KEYS, cyc);
      const thighR = sampleCycle(THIGH_KEYS, cycOpp);
      const kneeR = sampleCycle(KNEE_KEYS, cycOpp);
      const py = sampleCycle(PELVIS_Y_KEYS, cyc) * ks;
      const airborne = py < -6 * ks;

      const pump = Math.cos(cyc * Math.PI * 2) * 44 * ks;
      const nearArmX = 200 - skel.shHalfW * 0.45 - pump;
      const farArmX = 200 + skel.shHalfW * 0.85 + pump;

      return {
        ...base,
        bodyTurn: bt,
        faceTurn: 0.52,
        hairFlow: 1,
        airborne,
        pelvisY: py,
        pelvisRot: Math.cos(cyc * Math.PI * 2) * 4,
        torsoRot: isMale ? 12 : 9.5,
        torsoLeanX: 9 * ks,
        headRot: -5,
        L_arm: elasticArmIK(
          skel,
          -1,
          nearArmX,
          lm.chestY + 12 - Math.max(0, -pump) * 0.38,
          h('fist'),
          'overTorso',
          { bodyTurn: bt, slack: 1.22, elbowBiasX: -2.2, elbowBiasY: 1.3 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          farArmX,
          lm.chestY + 6 - Math.max(0, pump) * 0.38,
          h('fist'),
          'back',
          { bodyTurn: bt, slack: 1.22, elbowBiasX: -1.8, elbowBiasY: 1.3 },
        ),
        L_leg: { thigh: thighL, knee: kneeL, ankle: -8, toe: thighL > 8 ? 18 : -6, footTurn: 1, z: 'front' },
        R_leg: { thigh: thighR, knee: kneeR, ankle: -8, toe: thighR > 8 ? 18 : -6, footTurn: 1, z: 'back' },
      };
    }

    case 'jump': {
      // Nhún lấy đà -> Bật nhảy co gối năng động giữa không trung (không còn đứng thẳng đơ trên không!)
      const cyc = (f % 36) / 36;
      const crouch = cyc < 0.22 ? Math.sin((cyc / 0.22) * Math.PI) : 0;
      const lift = cyc >= 0.22 ? Math.max(0, Math.sin(((cyc - 0.22) / 0.78) * Math.PI)) : 0;
      const airborne = lift > 0.14;

      if (isChild) {
        // Trẻ em bật nhảy ngôi sao (Star Jump) dang rộng cả 2 tay thoáng ngoài khuôn mặt cực vui nhộn!
        return {
          ...base,
          airborne,
          hairFlow: lift * 0.8,
          pelvisY: (crouch * 16 - lift * 76) * ks,
          torsoSquash: 1 - crouch * 0.08 + lift * 0.04,
          L_arm: elasticArmIK(
            skel,
            -1,
            lerp(136, 74, lift),
            lerp(skel.pelvisY - 12, skel.shoulderY - 72, lift),
            lift > 0.2 ? h('splay') : h('fist'),
            'overHead',
            { handScale: 1.18, worldHandDeg: lerp(20, 138, lift), slack: 1.12 },
          ),
          R_arm: elasticArmIK(
            skel,
            1,
            lerp(264, 326, lift),
            lerp(skel.pelvisY - 12, skel.shoulderY - 72, lift),
            lift > 0.2 ? h('splay') : h('fist'),
            'overHead',
            { handScale: 1.18, worldHandDeg: lerp(-20, -138, lift), slack: 1.12 },
          ),
          L_leg: { thigh: crouch * 14 + lift * 26, knee: -crouch * 28 + lift * 12, ankle: lift * 14 },
          R_leg: { thigh: -crouch * 14 - lift * 26, knee: crouch * 28 - lift * 12, ankle: -lift * 14 },
        };
      }

      const bt = 0.22;
      return {
        ...base,
        bodyTurn: bt,
        hairFlow: lift * 0.75,
        airborne,
        pelvisY: crouch * 20 - lift * 84,
        torsoRot: crouch * 6 - lift * 3,
        torsoSquash: 1 - crouch * 0.08 + lift * 0.04,
        headRot: -lift * 4 + crouch * 4,
        L_arm: elasticArmIK(
          skel,
          -1,
          lerp(200 - skel.shHalfW - 24, 200 - skel.shHalfW - 64, lift),
          lerp(skel.pelvisY - 30, lm.crownY + 56, lift),
          lift > 0.2 ? h('splay') : h('fist'),
          'overHead',
          { bodyTurn: bt, handScale: 1.14, worldHandDeg: lerp(20, 154, lift), slack: 1.15 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          lerp(200 + skel.shHalfW + 24, 200 + skel.shHalfW + 64, lift),
          lerp(skel.pelvisY - 30, lm.crownY + 42, lift),
          lift > 0.2 ? (isMale ? h('fist') : h('splay')) : h('fist'),
          'overHead',
          { bodyTurn: bt, handScale: 1.14, worldHandDeg: lerp(-20, -158, lift), slack: 1.15 },
        ),
        // Gập gối bật cao rõ rệt khi ở trên không
        L_leg: {
          thigh: -crouch * 22 - lift * (isMale ? 34 : 18),
          knee: crouch * 44 + lift * (isMale ? 54 : 58),
          ankle: -crouch * 20 + lift * 16,
          toe: lift * 18,
          footTurn: 0.65,
          z: 'front',
        },
        R_leg: {
          thigh: -crouch * 18 + lift * (isMale ? 12 : -8),
          knee: crouch * 40 + lift * (isMale ? 48 : 54),
          ankle: -crouch * 20 + lift * 16,
          toe: lift * 18,
          footTurn: 0.65,
          z: 'back',
        },
      };
    }

    case 'bow': {
      const p = smooth01(Math.min(1, f / 12)) * (0.92 + Math.sin(f / 16) * 0.08);
      return {
        ...base,
        pelvisY: p * 12 * ks,
        torsoSquash: 1 - p * 0.14,
        headY: p * 32 * ks,
        armOrder: 'RL',
        L_arm: isMale
          ? baseArm(6, 2, idleHand, 'back', { shY: p * 10 })
          : elasticArmIK(skel, -1, 188, lm.waistY + 8, h('open', { palmSide: 'back' }), 'overTorso', {
              shY: p * 10,
              slack: 1.18,
              worldHandDeg: -55,
            }),
        R_arm: isMale
          ? elasticArmIK(skel, 1, 202, lm.chestY + 24, h('open', { palmSide: 'back' }), 'overTorso', {
              shY: p * 10,
              slack: 1.16,
              worldHandDeg: 78,
            })
          : elasticArmIK(skel, 1, 212, lm.waistY + 8, h('open', { palmSide: 'back' }), 'overTorso', {
              shY: p * 10,
              slack: 1.18,
              worldHandDeg: 55,
            }),
      };
    }

    case 'confident':
      return {
        ...base,
        bodyTurn: isFemale ? -0.18 : -0.12,
        pelvisX: isFemale ? 6 : 0,
        pelvisRot: isFemale ? -4.5 : -2,
        torsoRot: isFemale ? 3 : -1.5,
        headRot: -3,
        L_arm: hipRestL(isFemale ? -0.18 : -0.12),
        R_arm: hipRestR(isFemale ? -0.18 : -0.12),
        L_leg: { thigh: 4, knee: 0, ankle: -4 },
        R_leg: { thigh: isFemale ? -11 : -8, knee: isFemale ? 14 : 6, ankle: -2 },
      };

    case 'crossed':
      return {
        ...base,
        bodyTurn: -0.12,
        pelvisRot: 2,
        torsoRot: -1.5,
        headRot: 2 + Math.sin(f / 18) * 1.4,
        armOrder: 'RL',
        R_arm: elasticArmIK(
          skel,
          1,
          200 - skel.chestHalfW * 0.72,
          lm.chestY + 18 * ks,
          h('open', { palmSide: 'back' }),
          'overTorso',
          { bodyTurn: -0.12, slack: 1.18, elbowBiasY: 2.0 },
        ),
        L_arm: elasticArmIK(
          skel,
          -1,
          200 + skel.chestHalfW * 0.72,
          lm.chestY + 24 * ks,
          h('open', { palmSide: 'back' }),
          'overTorso',
          { bodyTurn: -0.12, slack: 1.18, elbowBiasY: 2.0 },
        ),
      };

    // ============ NHÓM CẦM NẮM VẬT PHẨM & ĐƯA LÊN MẶT / MÔI / MŨI / TÓC ============
    case 'hold': {
      const floatY = Math.sin(f / 10) * 3;
      const bt = isFemale ? 0.16 : -0.12;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: isFemale ? -3 : -1.5,
        headRot: isFemale ? 4.5 : 2,
        L_arm: isFemale ? hipRestL(bt) : baseArm(11 + sway, 5 + sway, idleHand, 'back'),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 52 * ks,
          (isFemale ? lm.chinY + 34 : skel.shoulderY + 18) + floatY,
          h('holdTube', { propTilt: -5, propScale: 1.08 * ks, squeeze: 0.25 }),
          'overHead',
          { bodyTurn: bt, slack: 1.18 },
        ),
      };
    }

    case 'give': {
      // Đưa mời sản phẩm về phía người xem: sản phẩm phóng nhẹ (perspective zoom 1.18x), tay trái mở mời gọn phía dưới không chắn ngực!
      const bt = 0.28;
      const offer = Math.sin(f / 8) * 5 * ks;
      return {
        ...base,
        bodyTurn: bt,
        torsoRot: 3.5,
        torsoLeanX: 5 * ks,
        headRot: 3.5,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 22 * ks,
          lm.chestY + 26 * ks,
          h('presentPalm'),
          'overTorso',
          { bodyTurn: bt, slack: 1.18, worldHandDeg: 128 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 64 * ks + offer,
          skel.shoulderY + 18 * ks - offer * 0.4,
          h('holdTube', { propTilt: 6, propScale: 1.18 * ks, squeeze: 0.28 }),
          'overHead',
          { bodyTurn: bt, slack: 1.16 },
        ),
        L_leg: { thigh: -5, knee: 4, ankle: 1, footTurn: 0.45, z: 'back' },
        R_leg: { thigh: 7, knee: 5, ankle: -12, footTurn: 0.55, z: 'front' },
      };
    }

    case 'pickup': {
      // Bục đặt thoáng phía trước-phải (x = 200 + shHalfW + 46): cúi nhẹ -> mở tay chạm đúng thân tuýp -> nắm & nhấc lên cao!
      const cyc = (f % 72) / 72;
      const reachT = cyc < 0.34 ? smooth01(cyc / 0.34) : cyc < 0.44 ? 1 : cyc < 0.80 ? 1 - smooth01((cyc - 0.44) / 0.36) : 0;
      const lifted = cyc >= 0.34 && cyc < 0.92;
      const holdT = cyc >= 0.44 && cyc < 0.88 ? smooth01(Math.min(1, (cyc - 0.44) / 0.28)) : 0;

      const bt = 0.26;
      const pedX = 200 + skel.shHalfW + 44 * ks;
      const pedWristX = pedX + 14;
      const pedWristY = skel.pelvisY - 46 * ks;

      const wx = lifted ? lerp(pedWristX, 200 + skel.shHalfW + 56 * ks, holdT) : lerp(200 + skel.shHalfW + 32 * ks, pedWristX, reachT);
      const wy = lifted ? lerp(pedWristY, skel.shoulderY + 8, holdT) : lerp(lm.chestY + 26 * ks, pedWristY, reachT);
      const bend = lifted ? (1 - holdT) * 9 : reachT * 9;

      const rightHand: HandPose = lifted
        ? h('holdTube', { propTilt: lerp(0, -5, holdT), propScale: 1.06 * ks, squeeze: 0.42 })
        : h('open', {
            palmSide: 'palm',
            archCup: reachT * 0.4,
            index: { spread: -10, mcp: reachT * 28, pip: reachT * 32, dip: reachT * 18 },
            middle: { spread: -2, mcp: reachT * 30, pip: reachT * 34, dip: reachT * 20 },
            ring: { spread: 6, mcp: reachT * 32, pip: reachT * 36, dip: reachT * 22 },
            pinky: { spread: 14, mcp: reachT * 34, pip: reachT * 38, dip: reachT * 22 },
          });

      return {
        ...base,
        bodyTurn: bt,
        pelvisY: bob + bend * 1.1 * ks,
        torsoSquash: 1 - bend * 0.008,
        torsoRot: bend * 0.8,
        headRot: bend * 0.7 + 2,
        eyeLook: lifted && holdT > 0.5 ? 0.2 : 0.65,
        L_arm: holdT > 0.35 ? hipRestL(bt) : baseArm(12, 6, idleHand, 'back'),
        R_arm: elasticArmIK(skel, 1, wx, wy, rightHand, 'overHead', { bodyTurn: bt, slack: 1.18 }),
        L_leg: { thigh: -4, knee: bend * 0.9, ankle: 4 - bend * 0.9, footTurn: 0.4, z: 'back' },
        R_leg: { thigh: 5, knee: bend * 1.1, ankle: -5 - bend * 1.1, footTurn: 0.45, z: 'front' },
        propFx: 'pickupPedestal',
        actionProgress: cyc,
      };
    }

    case 'inspectItem': {
      // Tay trái cầm sản phẩm đưa thoáng ra ngoài bên trái, đầu quay nhìn vào nhãn, tay phải từ dưới chỉ ngón trỏ nhẹ vào thân chai!
      const tap = Math.sin(f / 4.5) * 4 * ks;
      const bt = -0.24;
      const bottleWristX = 200 - skel.shHalfW - 44 * ks;
      const bottleWristY = skel.shoulderY + 22 * ks;
      return {
        ...base,
        bodyTurn: bt,
        faceTurn: -0.36,
        headRot: -7,
        headY: 4 * ks,
        eyeLook: -0.75,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          bottleWristX,
          bottleWristY,
          h('holdTube', { propTilt: 12, propScale: 1.1 * ks }),
          'overHead',
          { bodyTurn: bt, slack: 1.18 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          bottleWristX + 68 * ks + tap,
          bottleWristY + 22 * ks,
          h('point'),
          'overHead',
          { bodyTurn: bt, handScale: 1.14, slack: 1.18, elbowBiasY: 2.4, worldHandDeg: 112 },
        ),
      };
    }

    case 'squeeze': {
      const sq = 0.5 + 0.5 * Math.sin(f / 4.5);
      return {
        ...base,
        bodyTurn: -0.08,
        torsoRot: 2,
        headRot: 6,
        headY: 6 * ks,
        eyeLook: -0.1,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          180,
          lm.chestY + 48 * ks,
          h('cupPalm', { thumbUp: false }),
          'overTorso',
          { bodyTurn: -0.08, slack: 1.18, worldHandDeg: -90 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          216,
          lm.chestY - 38 * ks,
          h('squeezeTube', { propTilt: 6, propScale: ks, squeeze: sq }),
          'overHead',
          { bodyTurn: -0.08, slack: 1.18 },
        ),
        propFx: 'creamDrop',
      };
    }

    case 'openJar': {
      const dip = Math.sin(f / 5) * 6 * ks;
      return {
        ...base,
        bodyTurn: -0.1,
        torsoRot: 2,
        headRot: 5,
        headY: 4 * ks,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - 38 * ks,
          lm.chestY + 26 * ks,
          h('holdJar', { prop: 'jarOpen', propTilt: 3, propScale: 1.06 * ks }),
          'overTorso',
          { bodyTurn: -0.1, slack: 1.16 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + 8 * ks,
          lm.chestY - 12 * ks + dip,
          h('pinch', { thumbUp: false }),
          'overHead',
          { bodyTurn: -0.1, slack: 1.16, worldHandDeg: 118 },
        ),
        propFx: dip < 0 ? 'jarScoop' : undefined,
      };
    }

    case 'dropper': {
      // Cầm chuẩn thực tế: Tay trái giữ lọ Serum thoáng hẳn bên trái ngực, tay phải kẹp gọn 2 ngón bầu cao su đưa ống pipette lên cạnh gò má nhỏ tinh chất!
      const sq = 0.5 + 0.5 * Math.sin(f / 4.6);
      const lift = Math.sin(f / 9) * 4 * ks;
      return {
        ...base,
        bodyTurn: 0.1,
        headRot: -4.5,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 34 * ks,
          lm.chestY + 14 * ks,
          h('holdTube', { prop: 'serumBottle', propTilt: 4, propScale: 1.08 * ks }),
          'overHead',
          { bodyTurn: 0.1, slack: 1.18 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX + 44 * ks,
          lm.cheekY - 22 * ks + lift,
          h('pinchDropper', { propTilt: 12, propScale: 1.08 * ks, squeeze: sq }),
          'overHead',
          { bodyTurn: 0.1, slack: 1.16 },
        ),
      };
    }

    case 'spray': {
      // Cầm chai xịt cách mặt tự nhiên, mắt nhắm thư giãn đón sương, luồng sương phun rộng + hạt ẩm lấp lánh trên má!
      const press = 0.45 + 0.55 * Math.max(0, Math.sin(f / 3.8));
      return {
        ...base,
        bodyTurn: 0.12,
        headRot: -3.5,
        eyeClose: press > 0.55 ? 0.85 : 0,
        L_arm: hipRestL(0.12),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 66 * ks,
          lm.cheekY + 42 * ks,
          h('holdSpray', { propTilt: -10, propScale: 1.06 * ks, squeeze: press }),
          'overHead',
          { bodyTurn: 0.12, slack: 1.18 },
        ),
        propFx: 'sprayMist',
        actionProgress: press,
      };
    }

    case 'holdBox': {
      // Cầm hộp sản phẩm lớn bằng cả 2 tay đối xứng hai bên hông hộp ngay ngắn trước ngực (không bị khuỷu tay càng cua!)
      const floatY = Math.sin(f / 11) * 3 * ks;
      const boxHalf = 38 * ks;
      const boxY = lm.chestY + 16 * ks + floatY;
      return {
        ...base,
        headRot: 2.5,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - boxHalf,
          boxY + 8,
          h('open', { palmSide: 'side', thumbUp: true }),
          'overHead',
          { slack: 1.14, elbowBiasY: 2.5, worldHandDeg: -165 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + boxHalf,
          boxY + 8,
          h('open', { palmSide: 'side', thumbUp: true }),
          'overHead',
          { slack: 1.14, elbowBiasY: 2.5, worldHandDeg: 165 },
        ),
        propFx: 'centerBox',
        actionProgress: floatY,
      };
    }

    case 'drink': {
      // Tay co giãn linh hoạt đưa ly nước lên sát dưới cằm để ĐẦU ỐNG HÚT CHẠM ĐÚNG VÀO MÔI nhân vật!
      const sip = Math.sin(f / 9) * 2.5 * ks;
      const cupScale = ks;
      // Trong DrinkCup (side=1 -> strawDir=-1): đầu ống hút ở (-18, -65) so với propAnchor (-14, -6) => tổng lệch (-32, -71) từ cổ tay!
      const wristX = 200 + 32 * cupScale;
      const wristY = lm.mouthY + 70 * cupScale + sip;
      return {
        ...base,
        bodyTurn: 0.14,
        headRot: -3,
        headY: 2,
        L_arm: hipRestL(0.14),
        R_arm: elasticArmIK(
          skel,
          1,
          wristX,
          wristY,
          h('holdCup', { propTilt: -4, propScale: cupScale }),
          'overHead',
          { bodyTurn: 0.14, slack: 1.14, elbowBiasX: 1.8, elbowBiasY: 2.4 },
        ),
      };
    }

    case 'apply': {
      // Tay trái cầm tuýp thoáng bên ngoài vai trái, trên má có 3 chấm kem trắng, tay phải co ngắn linh hoạt xoa tròn lên má!
      const cx = Math.sin(f / 3.2) * 5 * ks;
      const cy = Math.cos(f / 3.2) * 5 * ks;
      return {
        ...base,
        headRot: 4,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 50 * ks,
          skel.shoulderY + 20 * ks,
          h('holdTube', { propTilt: 6, propScale: 1.05 * ks }),
          'overHead',
          { slack: 1.18 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 6 + cx,
          lm.cheekY + 22 + cy,
          h('touchFace'),
          'overHead',
          { slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 158 + cx },
        ),
        propFx: 'creamCheekDabs',
      };
    }

    case 'pat': {
      // Hai bàn tay mở vỗ nhẹ luân phiên lên hai bên má kèm vòng sáng thẩm thấu trên da
      const alt = Math.sin(f / 2.8) * 7 * ks;
      return {
        ...base,
        headRot: Math.sin(f / 5.6) * 3.5,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - lm.cheekOffsetX + 6 - Math.max(0, alt),
          lm.cheekY + 22 + alt * 0.4,
          h('touchFace'),
          'overHead',
          { slack: 1.15, elbowBiasX: -2.0, elbowBiasY: 2.2, worldHandDeg: -158 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 6 + Math.max(0, -alt),
          lm.cheekY + 22 - alt * 0.4,
          h('touchFace'),
          'overHead',
          { slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 158 },
        ),
        propFx: 'patGlow',
      };
    }

    case 'wash': {
      const cx = Math.sin(f / 3.0) * 6 * ks;
      const cy = Math.cos(f / 3.0) * 5 * ks;
      return {
        ...base,
        pelvisY: bob + Math.abs(Math.sin(f / 4)) * 2,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - lm.cheekOffsetX + 8 + cx,
          lm.cheekY + 20 + cy,
          h('touchFace'),
          'overHead',
          { slack: 1.15, elbowBiasX: -2.0, elbowBiasY: 2.2, worldHandDeg: -156 + cx },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 8 + cx,
          lm.cheekY + 20 - cy,
          h('touchFace'),
          'overHead',
          { slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 156 + cx },
        ),
      };
    }

    case 'checkFace':
      return {
        ...base,
        bodyTurn: -0.14,
        torsoRot: 2,
        headRot: -4 + Math.sin(f / 14) * 1.8,
        L_arm: hipRestL(-0.14),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 6,
          lm.cheekY + 24,
          h('touchFace'),
          'overHead',
          { bodyTurn: -0.14, slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 158 },
        ),
      };

    case 'phone': {
      // Khuỷu tay ôm gọn sát sườn (không xoè càng cua!), điện thoại lớn rõ, đầu cúi nhìn màn hình và ngón trỏ lướt mượt!
      const swipe = 0.5 + 0.5 * Math.sin(f / 5);
      const phoneWristX = 178;
      const phoneWristY = lm.chestY + 12 * ks;
      return {
        ...base,
        bodyTurn: -0.1,
        torsoRot: 2.5,
        headRot: 5,
        headY: 8 * ks,
        eyeLook: -0.15,
        armOrder: 'LR',
        L_arm: elasticArmIK(
          skel,
          -1,
          phoneWristX,
          phoneWristY,
          h('phoneHold', { propTilt: -8, propScale: 1.08 * ks, squeeze: swipe }),
          'overTorso',
          { bodyTurn: -0.1, slack: 1.14, elbowBiasX: -1.6, elbowBiasY: 2.6 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          phoneWristX + 34 * ks,
          phoneWristY + (swipe - 0.5) * 20 * ks,
          h('point'),
          'overHead',
          { bodyTurn: -0.1, handScale: 1.08, slack: 1.14, elbowBiasX: 1.6, elbowBiasY: 2.6, worldHandDeg: 132 },
        ),
      };
    }

    // ============ 10 ĐỘNG TÁC MỚI BỔ SUNG (ĐƯA LÊN MÔI, MŨI, TÓC, SÁCH, GƯƠNG, VIÊN UỐNG...) ============
    case 'applyLip': {
      // Đưa thỏi son dưỡng / son môi chạm chuẩn xác vào môi mà cánh tay co giãn mềm mại không bị gãy khuỷu!
      const glide = Math.sin(f / 4.2) * 5 * ks;
      // Đầu son tại (-22, -50) so với cổ tay => đặt cổ tay tại (200 + 22, mouthY + 50)
      return {
        ...base,
        bodyTurn: 0.12,
        headRot: -3.5,
        L_arm: isFemale ? elasticArmIK(skel, -1, 200 - skel.shHalfW - 44 * ks, lm.chinY + 42 * ks, h('holdMirror', { propTilt: 10, propScale: 0.95 * ks }), 'overHead', { slack: 1.18 }) : hipRestL(0.12),
        R_arm: elasticArmIK(
          skel,
          1,
          202 + 22 * ks + glide,
          lm.mouthY + 50 * ks,
          h('holdLipstick', { propTilt: -10, propScale: ks }),
          'overHead',
          { bodyTurn: 0.12, slack: 1.14, elbowBiasX: 1.8, elbowBiasY: 2.5 },
        ),
      };
    }

    case 'washHair': {
      // Hai tay mở vòng ra hai bên thái dương lên massage bọt dầu gội trên tóc (thoáng mắt không che mặt!)
      const scrub = Math.sin(f / 2.8) * 7 * ks;
      return {
        ...base,
        eyeClose: 0.85,
        headRot: Math.sin(f / 6) * 3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - lm.earOffsetX + 16 + scrub,
          lm.eyeY - 38 * ks,
          h('splay', { palmSide: 'back' }),
          'overHead',
          { uaScale: 0.92, faScale: 0.96, elbowBiasX: -2.5, elbowBiasY: 0.4, worldHandDeg: -145 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.earOffsetX - 16 + scrub,
          lm.eyeY - 38 * ks,
          h('splay', { palmSide: 'back' }),
          'overHead',
          { uaScale: 0.92, faScale: 0.96, elbowBiasX: 2.5, elbowBiasY: 0.4, worldHandDeg: 145 },
        ),
        propFx: 'shampooFoam',
      };
    }

    case 'scratchHead': {
      // Gãi đầu bối rối / ngứa da đầu
      const scr = Math.sin(f / 2.6) * 6 * ks;
      return {
        ...base,
        bodyTurn: -0.12,
        headRot: 6,
        L_arm: hipRestL(-0.12),
        R_arm: elasticArmIK(
          skel,
          1,
          248,
          lm.crownY + 34 * ks + scr,
          h('relaxed', { palmSide: 'back' }),
          'overHead',
          { bodyTurn: -0.12, slack: 1.16, elbowBiasX: 2.2, elbowBiasY: -0.2, worldHandDeg: 132 },
        ),
        propFx: 'questionMark',
      };
    }

    case 'smellProduct': {
      // Đưa hũ mỹ phẩm mở nắp lại gần mũi hít hà hương thơm dễ chịu
      const waft = Math.sin(f / 8) * 3 * ks;
      return {
        ...base,
        bodyTurn: 0.14,
        headRot: -4,
        eyeClose: 0.9,
        L_arm: hipRestL(0.14),
        R_arm: elasticArmIK(
          skel,
          1,
          224,
          lm.noseY + 54 * ks + waft,
          h('holdJar', { prop: 'jarOpen', propTilt: -6, propScale: ks }),
          'overHead',
          { bodyTurn: 0.14, slack: 1.14, elbowBiasX: 1.8, elbowBiasY: 2.4 },
        ),
        propFx: 'scentWaves',
      };
    }

    case 'takePill': {
      // Kịch bản TPCN / Viên nhai: Tay trái cầm lọ vitamin, tay phải nhúm viên nang đưa lên gần miệng!
      const bobPill = Math.sin(f / 7) * 3 * ks;
      return {
        ...base,
        bodyTurn: 0.1,
        headRot: -3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 36 * ks,
          lm.chestY + 14 * ks,
          h('holdTube', { prop: 'pillBottle', propTilt: 4, propScale: 1.05 * ks }),
          'overHead',
          { bodyTurn: 0.1, slack: 1.18 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          230,
          lm.mouthY + 14 * ks + bobPill,
          h('pinchPill', { propScale: 1.08 * ks }),
          'overHead',
          { bodyTurn: 0.1, slack: 1.14, elbowBiasX: 1.8, elbowBiasY: 2.4 },
        ),
      };
    }

    case 'mirrorCheck': {
      // Tay trái cầm gương soi, tay phải kiểm tra làn da
      return {
        ...base,
        bodyTurn: -0.18,
        faceTurn: -0.25,
        headRot: -5 + Math.sin(f / 10) * 2,
        eyeLook: -0.55,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 44 * ks,
          lm.chinY + 42 * ks,
          h('holdMirror', { propTilt: 12, propScale: 1.06 * ks }),
          'overHead',
          { bodyTurn: -0.18, slack: 1.18 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + lm.cheekOffsetX - 8,
          lm.cheekY + 24,
          h('touchFace'),
          'overHead',
          { bodyTurn: -0.18, slack: 1.15, elbowBiasX: 2.0, elbowBiasY: 2.2, worldHandDeg: 158 },
        ),
      };
    }

    case 'readBook': {
      // Hai tay mở cuốn sách đọc trước ngực, mắt đảo đọc từng dòng (dành cho kịch bản sách Khởi Nghiệp / Overthinking!)
      const scan = Math.sin(f / 9) * 0.55;
      const bookY = lm.chestY + 18 * ks;
      return {
        ...base,
        headRot: 4 + scan * 2,
        headY: 6 * ks,
        eyeLook: scan,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - 46 * ks,
          bookY + 8,
          h('open', { palmSide: 'side', thumbUp: true }),
          'overHead',
          { slack: 1.14, elbowBiasY: 2.5, worldHandDeg: -162 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + 46 * ks,
          bookY + 8,
          h('open', { palmSide: 'side', thumbUp: true }),
          'overHead',
          { slack: 1.14, elbowBiasY: 2.5, worldHandDeg: 162 },
        ),
        propFx: 'openBookCenter',
      };
    }

    case 'tired': {
      // Mỏi cổ vai gáy / Dân văn phòng ngồi lâu uể oải
      const rub = Math.sin(f / 5) * 4 * ks;
      return {
        ...base,
        pelvisY: 6 * ks,
        torsoRot: 4,
        torsoSquash: 0.96,
        headRot: 10,
        headY: 8 * ks,
        L_arm: baseArm(8, 3, idleHand, 'back', { shY: 8 }),
        R_arm: elasticArmIK(
          skel,
          1,
          216,
          skel.neckBaseY + 6 + rub,
          h('touchFace'),
          'overHead',
          { shY: 4, slack: 1.16, elbowBiasX: 2.0, elbowBiasY: 1.8, worldHandDeg: 138 },
        ),
      };
    }

    case 'celebrate': {
      // Ăn mừng giơ nắm đấm đôi "Yes!" đầy năng lượng
      const pump = Math.abs(Math.sin(f / 3.8)) * 12 * ks;
      return {
        ...base,
        pelvisY: -pump * 0.6,
        headRot: -3,
        L_arm: elasticArmIK(
          skel,
          -1,
          200 - skel.shHalfW - 34 * ks,
          skel.shoulderY - 12 - pump,
          h('fist'),
          'overHead',
          { handScale: 1.18, slack: 1.18, worldHandDeg: 168 },
        ),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + skel.shHalfW + 34 * ks,
          skel.shoulderY - 22 + pump * 0.5,
          h('fist'),
          'overHead',
          { handScale: 1.18, slack: 1.18, worldHandDeg: -168 },
        ),
        L_leg: { thigh: 5, knee: -4, ankle: -1 },
        R_leg: { thigh: -8, knee: 16, ankle: -6, toe: 10 },
      };
    }

    case 'whisper': {
      // "Bật mí nhỏ nè / Suỵt!" — chồm nhẹ về trước, một tay khum bên khóe miệng chia sẻ bí kíp!
      return {
        ...base,
        bodyTurn: -0.16,
        torsoRot: 3,
        torsoSquash: 0.97,
        headRot: -5,
        headY: 4 * ks,
        eyeLook: 0.35,
        L_arm: hipRestL(-0.16),
        R_arm: elasticArmIK(
          skel,
          1,
          200 + 36 * ks,
          lm.mouthY + 12 * ks,
          h('open', { palmSide: 'side', thumbUp: true }),
          'overHead',
          { bodyTurn: -0.16, handScale: 1.12, slack: 1.14, elbowBiasX: 1.8, elbowBiasY: 2.4, worldHandDeg: 165 },
        ),
        propFx: 'secretWhisper',
      };
    }

    default:
      return base;
  }
};
