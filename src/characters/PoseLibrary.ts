import type { HandPreset, Pose } from '../types';
import { resolveHandPreset } from './HandRig';
import type { ArmRig, BodyRig, HandPose, LegRig } from './rigTypes';

const RAD = Math.PI / 180;
const UA = 104;
const FA = 100;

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

const getShoulderPt = (side: -1 | 1, bodyTurn = 0, shX = 0, shY = 0) => {
  const cx = 200 + bodyTurn * 10;
  const halfW = 72 * (1 - Math.abs(bodyTurn) * 0.2);
  return {
    x: (side === -1 ? cx - halfW : cx + halfW) + shX,
    y: 386 + shY,
  };
};

/**
 * Bộ giải Động Học Ngược 2 Xương (2-Bone Analytical IK) cho cánh tay người:
 * Từ vị trí khớp vai (sx, sy) và toạ độ mục tiêu của cổ tay (wx, wy),
 * tự động tính chính xác góc cánh tay trên (s) và cẳng tay (f) sao cho khuỷu tay
 * luôn hướng tự nhiên xuống dưới / ra ngoài theo trọng lực giải phẫu.
 */
export const armIK = (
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
    w?: number;
    elbowBiasX?: number;
    elbowBiasY?: number;
  },
): ArmRig => {
  const sh = getShoulderPt(side, opts?.bodyTurn ?? 0, opts?.shX ?? 0, opts?.shY ?? 0);
  const uaLen = UA * (opts?.uaScale ?? 1);
  const faLen = FA * (opts?.faScale ?? 1);
  const dx = wx - sh.x;
  const dy = wy - sh.y;
  const rawDist = Math.hypot(dx, dy) || 1;
  const dist = Math.min(uaLen + faLen - 1.5, Math.max(Math.abs(uaLen - faLen) + 2, rawDist));

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const clampedWx = sh.x + ux * dist;
  const clampedWy = sh.y + uy * dist;

  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (uaLen * uaLen + dist * dist - faLen * faLen) / (2 * uaLen * dist)));
  const A = Math.acos(cosA);

  const cand1 = baseAngle + A;
  const cand2 = baseAngle - A;

  const e1 = { x: sh.x + Math.cos(cand1) * uaLen, y: sh.y + Math.sin(cand1) * uaLen };
  const e2 = { x: sh.x + Math.cos(cand2) * uaLen, y: sh.y + Math.sin(cand2) * uaLen };

  const bx = opts?.elbowBiasX ?? side * 1.0;
  const by = opts?.elbowBiasY ?? 1.25;
  const score1 = (e1.x - sh.x) * bx + (e1.y - sh.y) * by;
  const score2 = (e2.x - sh.x) * bx + (e2.y - sh.y) * by;
  const el = score1 >= score2 ? e1 : e2;

  const u1x = (el.x - sh.x) / uaLen;
  const u1y = (el.y - sh.y) / uaLen;
  const fdx = clampedWx - el.x;
  const fdy = clampedWy - el.y;
  const fLen = Math.hypot(fdx, fdy) || 1;
  const u2x = fdx / fLen;
  const u2y = fdy / fLen;

  const sDeg = Math.atan2(-u1x, u1y) / RAD;
  const fDeg = Math.atan2(-u2x, u2y) / RAD;

  return {
    shX: opts?.shX,
    shY: opts?.shY,
    uaScale: opts?.uaScale,
    faScale: opts?.faScale,
    s: sDeg,
    f: fDeg,
    w: opts?.w ?? 0,
    upperLayer: layer === 'back' ? 'back' : 'front',
    lowerLayer: layer,
    hand,
  };
};

/** Định hướng bàn tay theo góc thế giới mong muốn trong giới hạn sinh lý khớp cổ tay (±65°) */
const aimHand = (arm: ArmRig, worldDeg: number): ArmRig => {
  let diff = (((worldDeg - arm.f + 180) % 360) + 360) % 360 - 180;
  diff = Math.max(-65, Math.min(65, diff));
  return { ...arm, w: diff };
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth01 = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/**
 * Thư viện 38 tư thế & thao tác thực tế của con người (Toàn thân 2.5D + Bàn tay 21 khớp + Cầm nắm đạo cụ):
 */
export const solvePose = (pose: Pose, f: number, excited: boolean): BodyRig => {
  const breathe = Math.sin(f / (excited ? 5 : 14));
  const sway = Math.sin(f / 15) * 1.8;
  const w = Math.sin(f / 3.6);
  const bob = breathe * (excited ? 4.0 : 1.8);

  const idleHand = h('relaxed', { palmSide: 'back' });
  const hipHand = h('fist', { palmSide: 'back' });

  const base: BodyRig = {
    pelvisX: 0,
    pelvisY: bob,
    pelvisRot: -0.8,
    torsoRot: 0,
    torsoLeanX: 0,
    torsoSquash: 1,
    bodyTurn: 0,
    neckRot: 0,
    headRot: Math.sin(f / 24) * 1.4,
    airborne: false,
    armOrder: 'LR',
    L_arm: baseArm(9 + sway, 4 + sway, idleHand, 'back'),
    R_arm: baseArm(-9 - sway, -4 - sway, idleHand, 'back'),
    L_leg: { thigh: 1.5, knee: 0, ankle: -1.5, z: 'front' },
    R_leg: { thigh: -2.0, knee: 2, ankle: 0, z: 'front' },
  };

  switch (pose) {
    // ============ 12 TƯ THẾ CƠ BẢN CHUẨN GIẢI PHẪU ============
    case 'idle':
      return base;

    case 'wave': {
      const waveArc = w * 14;
      return {
        ...base,
        pelvisRot: -1.5,
        torsoRot: -2,
        headRot: 3.5 + Math.sin(f / 10) * 1.8,
        L_arm: baseArm(11 + sway, 5 + sway, idleHand, 'back'),
        R_arm: aimHand(
          armIK(
            1,
            372 + waveArc,
            276 + Math.abs(w) * 5,
            h('waveSpread', { wristDev: w * 10 }),
            'overHead',
          ),
          174 - w * 14,
        ),
        L_leg: { thigh: 2.5, knee: 0, ankle: -2.5 },
        R_leg: { thigh: -4, knee: 5, ankle: -1 },
      };
    }

    case 'point': {
      const bt = -0.16;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: -2,
        torsoRot: -2.5,
        headRot: 2,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: bt }),
        R_arm: aimHand(
          armIK(1, 378 + Math.sin(f / 7) * 4, 368, h('point'), 'overHead', { bodyTurn: bt }),
          -96,
        ),
        L_leg: { thigh: 3, knee: 0, ankle: -3 },
        R_leg: { thigh: -6, knee: 6, ankle: 0 },
      };
    }

    case 'hold': {
      const bt = 0.14;
      const floatY = Math.sin(f / 10) * 3;
      return {
        ...base,
        bodyTurn: bt,
        torsoRot: -1.5,
        headRot: 2.5,
        L_arm: baseArm(12 + sway, 5 + sway, idleHand, 'back'),
        R_arm: armIK(
          1,
          312,
          414 + floatY,
          h('holdTube', { propTilt: -4, squeeze: 0.25 }),
          'overHead',
          { bodyTurn: bt },
        ),
        L_leg: { thigh: 2.5, knee: 0, ankle: -2.5 },
        R_leg: { thigh: -4.5, knee: 5, ankle: -0.5 },
      };
    }

    case 'give': {
      const bt = 0.32;
      const offer = Math.sin(f / 9) * 4;
      return {
        ...base,
        bodyTurn: bt,
        torsoRot: 4,
        torsoLeanX: 6,
        headRot: 3,
        L_arm: armIK(-1, 218, 476, h('presentPalm'), 'overTorso', { bodyTurn: bt, w: -18 }),
        R_arm: armIK(
          1,
          336 + offer,
          426,
          h('holdTube', { propTilt: 5, squeeze: 0.28 }),
          'overHead',
          { bodyTurn: bt },
        ),
        L_leg: { thigh: -6, knee: 4, ankle: 2, footTurn: 0.45, z: 'back' },
        R_leg: { thigh: 8, knee: 6, ankle: -14, footTurn: 0.55, z: 'front' },
      };
    }

    case 'shy':
      return {
        ...base,
        torsoRot: 1.5,
        headRot: 4.5,
        // Khuỷu tay hạ mềm hai bên sườn (88, 450) & (312, 450), cẳng tay nâng chéo lên áp hai bàn tay ôm nhẹ gò má!
        L_arm: baseArm(32 - w * 1.5, -152 + w * 2, h('touchFace'), 'overHead', {
          shY: -2,
          uaScale: 0.72,
          faScale: 0.94,
        }),
        R_arm: baseArm(-32 + w * 1.5, 152 - w * 2, h('touchFace'), 'overHead', {
          shY: -2,
          uaScale: 0.72,
          faScale: 0.94,
        }),
        L_leg: { thigh: -3.5, knee: 7, ankle: -3.5 },
        R_leg: { thigh: 3.5, knee: -7, ankle: 3.5 },
      };

    case 'wash': {
      const cx = Math.sin(f / 3.2) * 6;
      const cy = Math.cos(f / 3.2) * 4;
      return {
        ...base,
        pelvisY: bob + Math.abs(Math.sin(f / 4)) * 2,
        L_arm: baseArm(30 + cy * 0.6, -150 + cx, h('touchFace'), 'overHead', {
          uaScale: 0.72,
          faScale: 0.96,
          w: cx * 0.7,
        }),
        R_arm: baseArm(-30 - cy * 0.6, 150 + cx, h('touchFace'), 'overHead', {
          uaScale: 0.72,
          faScale: 0.96,
          w: cx * 0.7,
        }),
        L_leg: { thigh: 3, knee: -4, ankle: 1 },
        R_leg: { thigh: -3, knee: 4, ankle: -1 },
      };
    }

    case 'thumbs': {
      const bt = -0.15;
      return {
        ...base,
        bodyTurn: bt,
        pelvisRot: -2,
        torsoRot: -2,
        headRot: -2.5,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: bt }),
        R_arm: aimHand(
          armIK(1, 336, 424 + Math.sin(f / 8) * 2.5, h('thumbsUp'), 'overHead', {
            bodyTurn: bt,
            elbowBiasY: 1.8,
          }),
          -98,
        ),
        L_leg: { thigh: 3, knee: 0, ankle: -3 },
        R_leg: { thigh: -6, knee: 6, ankle: 0 },
      };
    }

    case 'cheer':
      return {
        ...base,
        pelvisY: Math.abs(Math.sin(f / 4)) * -8,
        L_arm: aimHand(armIK(-1, 44 - w * 6, 206 + Math.abs(w) * 6, h('splay'), 'overHead'), 156 - w * 6),
        R_arm: aimHand(armIK(1, 356 + w * 6, 206 + Math.abs(w) * 6, h('splay'), 'overHead'), -156 - w * 6),
        L_leg: { thigh: 6, knee: -8, ankle: 2 },
        R_leg: { thigh: -6, knee: 8, ankle: -2 },
      };

    case 'think':
      return {
        ...base,
        bodyTurn: -0.1,
        pelvisRot: -2,
        torsoRot: 1.5,
        headRot: -5 + Math.sin(f / 18) * 1.4,
        armOrder: 'LR',
        L_arm: armIK(-1, 246, 468, h('relaxed', { palmSide: 'back' }), 'overTorso', {
          bodyTurn: -0.1,
          elbowBiasY: 1.8,
        }),
        R_arm: aimHand(
          armIK(1, 218, 352, h('chinRest'), 'overHead', {
            bodyTurn: -0.1,
            uaScale: 0.78,
            faScale: 0.94,
            elbowBiasX: 0.3,
            elbowBiasY: 2.5,
          }),
          158,
        ),
        L_leg: { thigh: 2, knee: 0, ankle: -2 },
        R_leg: { thigh: -6, knee: 10, ankle: -4 },
      };

    case 'sad':
      return {
        ...base,
        pelvisY: 4 + Math.sin(f / 18) * 1.5,
        torsoRot: 3,
        headRot: 8,
        headY: 7,
        L_arm: baseArm(6, 2, idleHand, 'back', { shY: 6 }),
        R_arm: baseArm(-6, -2, idleHand, 'back', { shY: 6 }),
        L_leg: { thigh: 2.5, knee: -6, ankle: 3.5 },
        R_leg: { thigh: -2.5, knee: 6, ankle: -3.5 },
      };

    case 'present':
      return {
        ...base,
        L_arm: aimHand(armIK(-1, 26, 442 + sway * 1.5, h('presentPalm'), 'overHead', { elbowBiasY: 2.2 }), 115),
        R_arm: aimHand(armIK(1, 374, 442 - sway * 1.5, h('presentPalm'), 'overHead', { elbowBiasY: 2.2 }), -115),
        L_leg: { thigh: 3.5, knee: 0, ankle: -3.5 },
        R_leg: { thigh: -3.5, knee: 0, ankle: 3.5 },
      };

    // ============ 6 VẬN ĐỘNG & DÁNG ĐỨNG 2.5D CHUẨN CƠ SINH HỌC ============
    case 'walk': {
      // Chu kỳ bước đi 4 pha nghiêng 3/4 sang phải:
      // Tay gần camera (L_arm) luôn ở lớp trước thân (overTorso), tay xa (R_arm) ở lớp sau thân (back) vung thoáng ra trước ngực!
      const bt = 0.52;
      const ph = f / 4.5;
      const s = Math.sin(ph);
      const c = Math.cos(ph);

      const thighL = -s * 22;
      const thighR = s * 22;
      const kneeL = s > 0 ? 5 : 14 + Math.max(0, c) * 26;
      const kneeR = s < 0 ? 5 : 14 + Math.max(0, -c) * 26;

      const armSwing = s * 44;
      return {
        ...base,
        bodyTurn: bt,
        faceTurn: 0.42,
        pelvisY: -Math.abs(s) * 3.5 + Math.abs(c) * 2.5,
        pelvisRot: s * 2.2,
        torsoRot: 2.5,
        headRot: Math.sin(ph * 2) * 1.2,
        L_arm: armIK(-1, 152 - armSwing, 532 - Math.abs(armSwing) * 0.25, idleHand, 'overTorso', {
          bodyTurn: bt,
          elbowBiasX: -1.4,
          elbowBiasY: 1.5,
        }),
        R_arm: armIK(1, 266 + armSwing, 526 - Math.abs(armSwing) * 0.28, idleHand, 'back', {
          bodyTurn: bt,
          elbowBiasX: -1.2,
          elbowBiasY: 1.5,
        }),
        L_leg: {
          thigh: thighL,
          knee: kneeL,
          ankle: -(thighL + kneeL) * 0.6 + (s > 0 ? -6 : 10),
          toe: s < -0.2 ? 15 * Math.abs(s) : 0,
          footTurn: 0.85,
          z: 'front',
        },
        R_leg: {
          thigh: thighR,
          knee: kneeR,
          ankle: -(thighR + kneeR) * 0.6 + (s < 0 ? -6 : 10),
          toe: s > 0.2 ? 15 * s : 0,
          footTurn: 0.85,
          z: 'back',
        },
      };
    }

    case 'run': {
      const bt = 0.62;
      const ph = f / 2.7;
      const s = Math.sin(ph);
      const c = Math.cos(ph);
      const flight = Math.abs(s) > 0.62;

      const thighL = -s * 34;
      const thighR = s * 34;
      const kneeL = s > 0 ? 14 : 48 + Math.max(0, c) * 18;
      const kneeR = s < 0 ? 14 : 48 + Math.max(0, -c) * 18;

      const pump = s * 46;
      return {
        ...base,
        bodyTurn: bt,
        faceTurn: 0.5,
        airborne: flight,
        pelvisY: -Math.abs(s) * 14 + Math.abs(c) * 4,
        pelvisRot: s * 3.5,
        torsoRot: 8,
        torsoLeanX: 7,
        headRot: -4,
        L_arm: armIK(-1, 168 - pump, 458 - Math.max(0, -pump) * 0.35, h('fist'), 'overTorso', {
          bodyTurn: bt,
          elbowBiasX: -1.6,
          elbowBiasY: 1.4,
        }),
        R_arm: armIK(1, 274 + pump, 452 - Math.max(0, pump) * 0.35, h('fist'), 'back', {
          bodyTurn: bt,
          elbowBiasX: -1.4,
          elbowBiasY: 1.4,
        }),
        L_leg: {
          thigh: thighL,
          knee: kneeL,
          ankle: -8,
          toe: s < 0 ? 16 : -6,
          footTurn: 0.95,
          z: 'front',
        },
        R_leg: {
          thigh: thighR,
          knee: kneeR,
          ankle: -8,
          toe: s > 0 ? 16 : -6,
          footTurn: 0.95,
          z: 'back',
        },
      };
    }

    case 'jump': {
      const cyc = (f % 36) / 36;
      const crouch = cyc < 0.22 ? Math.sin((cyc / 0.22) * Math.PI) : 0;
      const lift = cyc >= 0.22 ? Math.max(0, Math.sin(((cyc - 0.22) / 0.78) * Math.PI)) : 0;
      const airborne = lift > 0.14;
      const bt = 0.18;
      return {
        ...base,
        bodyTurn: bt,
        pelvisY: crouch * 20 - lift * 84,
        torsoRot: crouch * 6 - lift * 2,
        torsoSquash: 1 - crouch * 0.07 + lift * 0.04,
        headRot: -lift * 3 + crouch * 4,
        airborne,
        L_arm: aimHand(
          armIK(
            -1,
            lerp(96, 46, lift),
            lerp(510 + crouch * 30, 198, lift),
            lift > 0.2 ? h('splay') : h('fist'),
            'overHead',
            { bodyTurn: bt },
          ),
          lerp(20, 155, lift),
        ),
        R_arm: aimHand(
          armIK(
            1,
            lerp(304, 354, lift),
            lerp(510 + crouch * 30, 198, lift),
            lift > 0.2 ? h('splay') : h('fist'),
            'overHead',
            { bodyTurn: bt },
          ),
          lerp(-20, -155, lift),
        ),
        L_leg: {
          thigh: -crouch * 22 - lift * 12,
          knee: crouch * 44 + lift * 28,
          ankle: -crouch * 22 + lift * 14,
          toe: lift * 16,
          footTurn: 0.45,
          z: 'front',
        },
        R_leg: {
          thigh: -crouch * 18 - lift * 8,
          knee: crouch * 40 + lift * 24,
          ankle: -crouch * 22 + lift * 14,
          toe: lift * 16,
          footTurn: 0.45,
          z: 'back',
        },
      };
    }

    case 'bow': {
      // Cúi chào lễ phép 3/4: thân trên đổ nhẹ về trước (nghiêng theo hướng quay + thu ngắn phối cảnh), đầu gập xuống,
      // hai tay duỗi thẳng khép trước đùi (tay chạm nhau thấp dưới bụng chứ không đặt lên bụng).
      const p = smooth01(Math.min(1, f / 12)) * (0.92 + Math.sin(f / 16) * 0.08);
      const bt = 0.22;
      return {
        ...base,
        bodyTurn: bt,
        faceTurn: 0.18,
        pelvisY: p * 8,
        torsoRot: p * 11,
        torsoSquash: 1 - p * 0.12,
        headRot: p * 12,
        headY: p * 26,
        armOrder: 'RL',
        L_arm: aimHand(
          armIK(-1, 196, 612, h('open', { palmSide: 'back' }), 'overTorso', { bodyTurn: bt, shY: p * 8, elbowBiasX: -0.6, elbowBiasY: 2 }),
          -20,
        ),
        R_arm: aimHand(
          armIK(1, 222, 606, h('open', { palmSide: 'back' }), 'overTorso', { bodyTurn: bt, shY: p * 8, elbowBiasX: 0.6, elbowBiasY: 2 }),
          20,
        ),
        L_leg: defaultLeg('front'),
        R_leg: defaultLeg('front'),
      };
    }

    case 'confident':
      return {
        ...base,
        bodyTurn: -0.14,
        pelvisRot: -2.5,
        torsoRot: -1.5,
        headRot: -3,
        // Hai tay chống đúng lên hai bên mào chậu / eo (138, 540) và (262, 540), khuỷu mở khoẻ khoắn
        L_arm: armIK(-1, 138, 538, hipHand, 'overTorso', { bodyTurn: -0.14, elbowBiasX: -1.5 }),
        R_arm: armIK(1, 262, 538, hipHand, 'overTorso', { bodyTurn: -0.14, elbowBiasX: 1.5 }),
        L_leg: { thigh: 4, knee: 0, ankle: -4 },
        R_leg: { thigh: -10, knee: 12, ankle: -2 },
      };

    case 'crossed':
      return {
        ...base,
        bodyTurn: -0.12,
        pelvisRot: 2,
        torsoRot: -1.5,
        headRot: 2 + Math.sin(f / 18) * 1.4,
        // Khoanh tay thật: Cẳng tay trái đè lên trên cẳng tay phải (armOrder: 'RL'), hai bàn tay ôm bắp tay đối diện!
        armOrder: 'RL',
        R_arm: armIK(1, 152, 456, h('open', { palmSide: 'back' }), 'overTorso', {
          bodyTurn: -0.12,
          elbowBiasY: 1.8,
        }),
        L_arm: armIK(-1, 248, 464, h('open', { palmSide: 'back' }), 'overTorso', {
          bodyTurn: -0.12,
          elbowBiasY: 1.8,
        }),
        L_leg: { thigh: 3.5, knee: 0, ankle: -3.5 },
        R_leg: { thigh: -8, knee: 10, ankle: -2 },
      };

    // ============ 11 THAO TÁC CẦM NẮM VẬT PHẨM & CHĂM SÓC DA THỰC TẾ ============
    case 'squeeze': {
      // Tay trái ngửa lòng bàn tay khụm (cupPalm) hứng ở dưới, tay phải cầm tuýp dốc ngược ngay phía trên bóp kem chảy thẳng vào lòng bàn tay!
      const sq = 0.5 + 0.5 * Math.sin(f / 4.5);
      return {
        ...base,
        bodyTurn: -0.1,
        torsoRot: 2,
        headRot: 7,
        headY: 5,
        armOrder: 'LR',
        L_arm: aimHand(
          armIK(-1, 180, 492, h('cupPalm', { thumbUp: false }), 'overTorso', {
            bodyTurn: -0.1,
            elbowBiasY: 1.7,
          }),
          -90,
        ),
        R_arm: armIK(
          1,
          216,
          404,
          h('squeezeTube', { propTilt: 6, squeeze: sq }),
          'overHead',
          { bodyTurn: -0.1, elbowBiasX: 1.3 },
        ),
        propFx: 'creamDrop',
      };
    }

    case 'apply': {
      // Tay trái cầm sản phẩm gọn bên ngoài vai trái (overHead không bị tóc che), tay phải hạ khuỷu mềm chấm kem lên má!
      const dab = Math.sin(f / 3.5) * 6;
      return {
        ...base,
        headRot: 3.5,
        L_arm: armIK(
          -1,
          72,
          418,
          h('holdTube', { propTilt: 4, squeeze: 0.25 }),
          'overHead',
        ),
        R_arm: baseArm(-32, 151 + dab, h('touchFace'), 'overHead', {
          uaScale: 0.72,
          faScale: 0.96,
          w: dab * 0.6,
        }),
      };
    }

    case 'pat': {
      const alt = Math.sin(f / 3.2) * 6;
      return {
        ...base,
        headRot: Math.sin(f / 6.4) * 3.5,
        L_arm: baseArm(31, -151 + alt, h('touchFace'), 'overHead', { uaScale: 0.72, faScale: 0.95 }),
        R_arm: baseArm(-31, 151 + alt, h('touchFace'), 'overHead', { uaScale: 0.72, faScale: 0.95 }),
      };
    }

    case 'checkFace':
      return {
        ...base,
        bodyTurn: -0.14,
        torsoRot: 2,
        headRot: -4 + Math.sin(f / 14) * 1.8,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: -0.14 }),
        R_arm: baseArm(-30, 150, h('touchFace'), 'overHead', {
          uaScale: 0.72,
          faScale: 0.96,
        }),
        L_leg: { thigh: 3.5, knee: -4, ankle: 0.5 },
        R_leg: { thigh: -3.5, knee: 4, ankle: -0.5 },
      };

    case 'spray': {
      // Tay phải cầm chai xịt ngoài má phải, ngón trỏ nhấn đỉnh vòi xịt phun sương vào mặt!
      const press = 0.5 + 0.5 * Math.sin(f / 3.8);
      return {
        ...base,
        bodyTurn: 0.12,
        headRot: 3,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: 0.12 }),
        R_arm: armIK(
          1,
          320,
          354,
          h('holdSpray', { propTilt: -8, squeeze: press }),
          'overHead',
          { bodyTurn: 0.12 },
        ),
      };
    }

    case 'pickup': {
      // Chuỗi động tác hoàn chỉnh 4 pha: Vươn tay mở -> Chạm & Siết khớp ngón cầm sản phẩm trên bục -> Nhấc lên giới thiệu!
      const cyc = (f % 72) / 72;
      const reachT = cyc < 0.34 ? smooth01(cyc / 0.34) : cyc < 0.44 ? 1 : cyc < 0.78 ? 1 - smooth01((cyc - 0.44) / 0.34) : 0;
      const lifted = cyc >= 0.34 && cyc < 0.92;
      const holdT = cyc >= 0.44 && cyc < 0.88 ? smooth01(Math.min(1, (cyc - 0.44) / 0.28)) : 0;

      const bt = 0.28;
      // Cổ tay phải đi từ tư thế chuẩn bị -> vươn xuống bục (291, 522) khớp khít với sản phẩm tại (278, 514) -> nhấc lên (308, 408)
      const wx = lifted ? lerp(291, 310, holdT) : lerp(304, 291, reachT);
      const wy = lifted ? lerp(522, 406, holdT) : lerp(476, 522, reachT);
      const bend = lifted ? (1 - holdT) * 10 : reachT * 10;

      const rightHand: HandPose = lifted
        ? h('holdTube', { propTilt: lerp(0, -4, holdT), squeeze: 0.42 })
        : h('open', {
            palmSide: 'palm',
            archCup: reachT * 0.4,
            index: { spread: -10, mcp: reachT * 26, pip: reachT * 30, dip: reachT * 18 },
            middle: { spread: -2, mcp: reachT * 28, pip: reachT * 32, dip: reachT * 20 },
            ring: { spread: 6, mcp: reachT * 30, pip: reachT * 34, dip: reachT * 20 },
            pinky: { spread: 14, mcp: reachT * 32, pip: reachT * 36, dip: reachT * 22 },
          });

      return {
        ...base,
        bodyTurn: bt,
        pelvisY: bob + bend * 0.6,
        torsoRot: bend,
        headRot: bend * 0.65 + 2,
        L_arm: holdT > 0.35
          ? armIK(-1, 214, 480, h('presentPalm'), 'overTorso', { bodyTurn: bt, w: -14 })
          : baseArm(12, 6, idleHand, 'back'),
        R_arm: armIK(1, wx, wy, rightHand, 'overHead', { bodyTurn: bt }),
        L_leg: { thigh: -4, knee: bend * 0.5, ankle: 4 - bend * 0.5, footTurn: 0.4, z: 'back' },
        R_leg: { thigh: 5, knee: bend * 0.8, ankle: -5 - bend * 0.8, footTurn: 0.45, z: 'front' },
        propFx: 'pickupPedestal',
        actionProgress: cyc,
      };
    }

    case 'openJar': {
      // Hai tay phối hợp: Tay trái ôm hũ kem đã mở nắp, tay phải dùng ngón trỏ & cái lấy kem mịn từ miệng hũ!
      const dip = Math.sin(f / 5) * 7;
      return {
        ...base,
        bodyTurn: -0.1,
        torsoRot: 2,
        headRot: 5,
        armOrder: 'LR',
        L_arm: armIK(
          -1,
          164,
          472,
          h('holdJar', { prop: 'jarOpen', propTilt: 3 }),
          'overTorso',
          { bodyTurn: -0.1, elbowBiasY: 1.6 },
        ),
        R_arm: aimHand(
          armIK(
            1,
            204,
            432 + dip,
            h('pinch', { thumbUp: false }),
            'overHead',
            { bodyTurn: -0.1 },
          ),
          115,
        ),
        propFx: dip < 0 ? 'jarScoop' : undefined,
      };
    }

    case 'dropper': {
      // Hai tay phối hợp: Tay trái cầm lọ thuỷ tinh Serum, tay phải nhúm bầu cao su ống nhỏ giọt tinh chất chuẩn xác!
      const sq = 0.5 + 0.5 * Math.sin(f / 4.8);
      const lift = Math.sin(f / 9) * 4;
      return {
        ...base,
        bodyTurn: -0.08,
        headRot: 4,
        armOrder: 'LR',
        L_arm: armIK(
          -1,
          162,
          488,
          h('holdTube', { prop: 'serumBottle', propTilt: 2 }),
          'overTorso',
          { bodyTurn: -0.08, elbowBiasY: 1.6 },
        ),
        R_arm: armIK(
          1,
          200,
          392 + lift,
          h('pinchDropper', { propTilt: 0, squeeze: sq }),
          'overHead',
          { bodyTurn: -0.08 },
        ),
      };
    }

    case 'holdBox': {
      // Cầm nâng hộp sản phẩm bằng hai tay ngay ngắn trước ngực, không che nhãn chính
      const floatY = Math.sin(f / 11) * 2.5;
      return {
        ...base,
        headRot: 2.5,
        armOrder: 'RL',
        R_arm: armIK(
          1,
          216,
          462 + floatY,
          h('holdBox', { propTilt: -2 }),
          'overTorso',
          { elbowBiasY: 1.6 },
        ),
        L_arm: armIK(
          -1,
          172,
          468 + floatY,
          h('presentPalm'),
          'overTorso',
          { elbowBiasY: 1.6, w: -18 },
        ),
      };
    }

    case 'drink': {
      // Cầm ly / bình nước có ống hút đưa lên ngang cằm thưởng thức tự nhiên
      const sip = Math.sin(f / 10) * 4;
      return {
        ...base,
        bodyTurn: 0.15,
        headRot: -5,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: 0.15 }),
        // Cổ tay đưa lên ngang cằm, ly nghiêng về phía miệng để ống hút chạm môi
        R_arm: armIK(
          1,
          232,
          332 + sip,
          h('holdCup', { propTilt: -18 }),
          'overHead',
          { bodyTurn: 0.15, elbowBiasY: 1.6 },
        ),
      };
    }

    case 'inspectItem': {
      // Tay trái cầm nghiêng sản phẩm để đọc bảng thành phần, tay phải chỉ ngón trỏ đúng vào nhãn sản phẩm!
      const tap = Math.sin(f / 4.5) * 4;
      return {
        ...base,
        bodyTurn: -0.22,
        faceTurn: -0.28,
        headRot: -5,
        armOrder: 'LR',
        L_arm: armIK(
          -1,
          126,
          432,
          h('holdTube', { propTilt: 10 }),
          'overHead',
          { bodyTurn: -0.22 },
        ),
        R_arm: aimHand(
          armIK(
            1,
            182 + tap,
            438,
            h('point'),
            'overHead',
            { bodyTurn: -0.22 },
          ),
          104,
        ),
      };
    }

    // ============ 9 CỬ CHỈ NGÓN TAY & CTA TIKTOK (ĐỀU DỰNG NGÓN HƯỚNG LÊN CHUẨN) ============
    case 'ok':
      return {
        ...base,
        bodyTurn: -0.12,
        pelvisRot: -2,
        torsoRot: -1.5,
        headRot: 3.5,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso', { bodyTurn: -0.12 }),
        R_arm: aimHand(armIK(1, 326, 356, h('ok'), 'overHead', { bodyTurn: -0.12 }), 180),
        L_leg: { thigh: 3, knee: 0, ankle: -3 },
        R_leg: { thigh: -7, knee: 9, ankle: -2 },
      };

    case 'peace':
      return {
        ...base,
        pelvisRot: -2.5,
        headRot: -5,
        L_arm: baseArm(16, 8, h('open', { palmSide: 'back' }), 'back'),
        R_arm: aimHand(armIK(1, 316, 330, h('peace'), 'overHead'), 175),
        L_leg: { thigh: 2.5, knee: 0, ankle: -2.5, z: 'front' },
        R_leg: { thigh: -8, knee: 18, ankle: -6, toe: 8, z: 'back' },
      };

    case 'heart':
      return {
        ...base,
        headRot: 4.5,
        L_arm: armIK(-1, 140, 540, hipHand, 'overTorso'),
        R_arm: aimHand(armIK(1, 320, 352, h('heartFinger'), 'overHead'), 180),
        propFx: 'heartPop',
      };

    case 'count': {
      const stage = Math.floor(f / 14) % 3;
      const preset: HandPreset = stage === 0 ? 'countOne' : stage === 1 ? 'countTwo' : 'countThree';
      return {
        ...base,
        headRot: -2 + stage * 2,
        L_arm: armIK(-1, 138, 540, hipHand, 'overTorso'),
        R_arm: aimHand(armIK(1, 324, 354 + Math.sin(f / 5) * 3, h(preset), 'overHead'), 180),
      };
    }

    case 'stop': {
      const shake = Math.sin(f / 3.5) * 6;
      return {
        ...base,
        torsoRot: -2.5,
        headRot: 2.5,
        L_arm: baseArm(14, 6, idleHand, 'back'),
        R_arm: aimHand(armIK(1, 320 + shake, 360, h('splay'), 'overHead'), 180 - shake * 0.8),
        L_leg: { thigh: 4, knee: -3, ankle: -1 },
        R_leg: { thigh: -4, knee: 5, ankle: -1 },
      };
    }

    case 'shrug':
      return {
        ...base,
        headRot: 6,
        L_arm: aimHand(
          armIK(-1, 68, 420, h('open'), 'overTorso', { shY: -8, elbowBiasX: -0.4, elbowBiasY: 2.0 }),
          115,
        ),
        R_arm: aimHand(
          armIK(1, 332, 420, h('open'), 'overTorso', { shY: -8, elbowBiasX: 0.4, elbowBiasY: 2.0 }),
          -115,
        ),
        L_leg: { thigh: 3.5, knee: 0, ankle: -3.5 },
        R_leg: { thigh: -3.5, knee: 0, ankle: 3.5 },
      };

    case 'clap': {
      // Hai bàn tay hướng chéo lên ngang ngực trên vỗ vào nhau tự nhiên (không giơ ngang kiểu càng cua!)
      const c = Math.abs(Math.sin(f / 3.2));
      const gap = c * 14;
      return {
        ...base,
        pelvisY: bob - (1 - c) * 3.5,
        L_arm: aimHand(
          armIK(-1, 186 - gap, 416, h('open', { palmSide: 'side', thumbUp: true }), 'overTorso', {
            elbowBiasY: 1.8,
          }),
          -150,
        ),
        R_arm: aimHand(
          armIK(1, 214 + gap, 416, h('open', { palmSide: 'side', thumbUp: true }), 'overTorso', {
            elbowBiasY: 1.8,
          }),
          150,
        ),
        propFx: c < 0.28 ? 'clapSpark' : undefined,
      };
    }

    case 'pointDown': {
      const bounce = Math.sin(f / 5.5) * 6;
      return {
        ...base,
        bodyTurn: -0.15,
        torsoRot: -3,
        headRot: -4,
        L_arm: aimHand(
          armIK(-1, 78 - bounce * 0.5, 548 + bounce, h('point'), 'overTorso', {
            bodyTurn: -0.15,
          }),
          36,
        ),
        R_arm: armIK(1, 262, 540, hipHand, 'overTorso', { bodyTurn: -0.15 }),
        L_leg: { thigh: 4.5, knee: 0, ankle: -4.5 },
        R_leg: { thigh: -4, knee: 6, ankle: -2 },
      };
    }

    case 'phone': {
      // Tay trái đỡ điện thoại (có ngón út kê đáy máy), đầu cúi nhìn màn hình, ngón trỏ tay phải lướt dọc màn hình!
      const swipe = 0.5 + 0.5 * Math.sin(f / 5);
      return {
        ...base,
        bodyTurn: -0.1,
        torsoRot: 2.5,
        headRot: 6,
        headY: 4,
        armOrder: 'LR',
        L_arm: armIK(
          -1,
          168,
          466,
          h('phoneHold', { propTilt: -8, squeeze: swipe }),
          'overTorso',
          { bodyTurn: -0.1, elbowBiasY: 1.7 },
        ),
        R_arm: aimHand(
          armIK(
            1,
            204,
            456 + (swipe - 0.5) * 18,
            h('point'),
            'overHead',
            { bodyTurn: -0.1 },
          ),
          126,
        ),
      };
    }

    default:
      return base;
  }
};
