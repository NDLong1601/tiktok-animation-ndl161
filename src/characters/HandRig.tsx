import React from 'react';
import type { HandPreset } from '../types';
import { shade } from '../util';
import {
  CapsulePillProp,
  CosmeticJar,
  DrinkCup,
  DropperPipette,
  HandMirrorProp,
  InvertedProductTube,
  LipstickProp,
  OpenBookProp,
  PhoneProp,
  PillBottleProp,
  ProductBox,
  ProductTube,
  SerumBottle,
  SprayBottle,
} from './Props';
import type { FingerJoints, GraspMode, HandPose, HandProp, ThumbJoints } from './rigTypes';

const OUT = '#3a2a2e';
const FSW = 2.55;
const PSW = 3.3;
const RAD = Math.PI / 180;

type FingerName = 'index' | 'middle' | 'ring' | 'pinky';

const FINGER_SPECS: Record<
  FingerName,
  {
    cx: number;
    cy: number;
    bx: number;
    by: number;
    len: [number, number, number];
    rad: [number, number, number];
  }
> = {
  index: { cx: 4.0, cy: 4.2, bx: 10.6, by: 23.6, len: [13.0, 8.8, 6.4], rad: [4.2, 3.8, 3.3] },
  middle: { cx: 1.2, cy: 4.0, bx: 3.6, by: 25.4, len: [14.4, 9.8, 7.0], rad: [4.4, 3.9, 3.4] },
  ring: { cx: -1.8, cy: 4.2, bx: -3.6, by: 24.0, len: [13.2, 9.0, 6.5], rad: [4.1, 3.7, 3.2] },
  pinky: { cx: -4.6, cy: 4.5, bx: -10.4, by: 21.0, len: [10.4, 7.2, 5.4], rad: [3.6, 3.2, 2.8] },
};

const THUMB_SPEC = {
  cmcX: 8.6,
  cmcY: 5.2,
  len: [11.2, 9.6, 7.6] as [number, number, number],
  rad: [5.0, 4.3, 3.7] as [number, number, number],
};

const fj = (spread: number, mcp: number, pip: number, dip: number, planar?: boolean): FingerJoints => ({
  spread,
  mcp,
  pip,
  dip,
  ...(planar ? { planar } : {}),
});

const tj = (
  spread: number,
  cmc: number,
  mcp: number,
  ip: number,
  layerOverride?: 'back' | 'front',
): ThumbJoints => ({
  spread,
  cmc,
  mcp,
  ip,
  ...(layerOverride ? { layerOverride } : {}),
});

const FIST_INDEX = fj(0, 82, 98, 64);
const FIST_MIDDLE = fj(0, 84, 100, 66);
const FIST_RING = fj(0, 85, 100, 66);
const FIST_PINKY = fj(0, 84, 98, 64);

// ---------------- 30 Dáng Bàn Tay 5 Ngón & Cầm Nắm Vật Phẩm ----------------
export const HAND_PRESETS: Record<HandPreset, HandPose> = {
  relaxed: {
    palmSide: 'palm',
    archCup: 0.2,
    thumb: tj(34, 10, 14, 10),
    index: fj(-7, 14, 18, 12),
    middle: fj(-1, 18, 24, 15),
    ring: fj(6, 24, 30, 20),
    pinky: fj(13, 30, 38, 25),
  },
  open: {
    palmSide: 'palm',
    thumb: tj(44, 4, 6, 4),
    index: fj(-10, 2, 4, 2),
    middle: fj(-2, 0, 3, 2),
    ring: fj(6, 3, 5, 3),
    pinky: fj(14, 6, 8, 5),
  },
  splay: {
    palmSide: 'palm',
    thumb: tj(56, 0, 0, 0),
    index: fj(-20, 0, 0, 0),
    middle: fj(-4, 0, 0, 0),
    ring: fj(11, 0, 0, 0),
    pinky: fj(25, 0, 0, 0),
  },
  waveSpread: {
    palmSide: 'palm',
    thumb: tj(48, 4, 6, 4),
    index: fj(-15, 3, 5, 3),
    middle: fj(-3, 2, 4, 2),
    ring: fj(9, 4, 6, 4),
    pinky: fj(20, 8, 10, 6),
  },
  fist: {
    palmSide: 'palm',
    archCup: 0.45,
    thumb: tj(24, 38, 54, 34, 'front'),
    index: FIST_INDEX,
    middle: FIST_MIDDLE,
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },

  point: {
    palmSide: 'palm',
    thumb: tj(22, 40, 52, 30, 'front'),
    index: fj(-3, 0, 2, 0),
    middle: FIST_MIDDLE,
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  thumbsUp: {
    palmSide: 'side',
    thumbUp: true,
    thumb: tj(78, -8, -4, 0, 'front'),
    index: FIST_INDEX,
    middle: FIST_MIDDLE,
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  peace: {
    palmSide: 'palm',
    thumb: tj(18, 46, 56, 32, 'front'),
    index: fj(-14, 0, 2, 0),
    middle: fj(12, 0, 2, 0),
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  ok: {
    palmSide: 'palm',
    thumb: tj(42, 6, 10, 14, 'front'),
    index: fj(-12, -14, -56, -78, true),
    middle: fj(6, 2, 6, 4),
    ring: fj(18, 4, 8, 5),
    pinky: fj(30, 6, 10, 6),
  },
  heartFinger: {
    palmSide: 'palm',
    thumb: tj(4, 18, -28, -32, 'front'),
    index: fj(34, 52, -14, 0),
    middle: FIST_MIDDLE,
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  pinch: {
    palmSide: 'side',
    thumbUp: true,
    thumb: tj(38, 28, 22, 12, 'front'),
    index: fj(-10, 34, 38, 24, true),
    middle: fj(6, 18, 22, 14, true),
    ring: fj(14, 28, 32, 20, true),
    pinky: fj(22, 38, 42, 26, true),
  },
  countOne: {
    palmSide: 'palm',
    thumb: tj(22, 40, 52, 30, 'front'),
    index: fj(-3, 0, 2, 0),
    middle: FIST_MIDDLE,
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  countTwo: {
    palmSide: 'palm',
    thumb: tj(18, 46, 56, 32, 'front'),
    index: fj(-14, 0, 2, 0),
    middle: fj(12, 0, 2, 0),
    ring: FIST_RING,
    pinky: FIST_PINKY,
  },
  countThree: {
    palmSide: 'palm',
    thumb: tj(16, 52, 58, 34, 'front'),
    index: fj(-15, 0, 2, 0),
    middle: fj(0, 0, 2, 0),
    ring: fj(15, 0, 2, 0),
    pinky: FIST_PINKY,
  },

  // Nhóm cầm nắm vật phẩm & thao tác thực tế (16)
  holdTube: {
    palmSide: 'palm',
    grasp: 'cylindrical',
    prop: 'tube',
    squeeze: 0.25,
    thumb: tj(32, 26, 28, 18, 'front'),
    index: fj(-6, 58, 68, 46),
    middle: fj(0, 62, 72, 48),
    ring: fj(4, 64, 74, 50),
    pinky: fj(8, 66, 74, 50),
  },
  squeezeTube: {
    palmSide: 'palm',
    grasp: 'squeeze',
    prop: 'tubeInvert',
    squeeze: 0.82,
    thumb: tj(28, 34, 38, 26, 'front'),
    index: fj(-4, 72, 82, 58),
    middle: fj(0, 76, 86, 62),
    ring: fj(4, 76, 86, 62),
    pinky: fj(8, 74, 82, 58),
  },
  holdSpray: {
    palmSide: 'palm',
    grasp: 'triggerSpray',
    prop: 'spray',
    squeeze: 0.78,
    thumb: tj(30, 28, 30, 20, 'front'),
    index: fj(-18, 26, 42, 28),
    middle: fj(0, 64, 74, 52),
    ring: fj(5, 66, 76, 54),
    pinky: fj(10, 68, 76, 54),
  },
  holdJar: {
    palmSide: 'palm',
    grasp: 'jarHold',
    prop: 'jar',
    squeeze: 0.3,
    thumb: tj(36, 24, 26, 18, 'front'),
    index: fj(-8, 52, 62, 42),
    middle: fj(0, 56, 66, 44),
    ring: fj(6, 58, 68, 46),
    pinky: fj(12, 60, 68, 46),
  },
  pinchDropper: {
    palmSide: 'side',
    thumbUp: true,
    grasp: 'dropperPinch',
    prop: 'dropper',
    squeeze: 0.65,
    thumb: tj(36, 28, 24, 14, 'front'),
    index: fj(-12, 36, 42, 26, true),
    middle: fj(4, 46, 54, 34, true),
    ring: fj(12, 66, 74, 50, true),
    pinky: fj(18, 74, 80, 54, true),
  },
  holdBox: {
    palmSide: 'palm',
    grasp: 'boxHold',
    prop: 'box',
    squeeze: 0.25,
    thumb: tj(38, 22, 24, 14, 'front'),
    index: fj(-8, 48, 56, 38),
    middle: fj(0, 52, 60, 40),
    ring: fj(6, 54, 62, 42),
    pinky: fj(12, 56, 64, 42),
  },
  holdCup: {
    palmSide: 'palm',
    grasp: 'cupHold',
    prop: 'cup',
    squeeze: 0.3,
    thumb: tj(32, 26, 28, 18, 'front'),
    index: fj(-6, 58, 68, 46),
    middle: fj(0, 62, 72, 48),
    ring: fj(5, 64, 74, 50),
    pinky: fj(10, 66, 74, 50),
  },
  phoneHold: {
    palmSide: 'palm',
    grasp: 'phoneCradle',
    prop: 'phone',
    squeeze: 0.35,
    thumb: tj(34, 22, 26, 18, 'front'),
    index: fj(-8, 54, 64, 44),
    middle: fj(-2, 56, 66, 46),
    ring: fj(4, 58, 68, 48),
    pinky: fj(12, 68, 76, 54),
  },
  holdLipstick: {
    palmSide: 'side',
    thumbUp: true,
    grasp: 'lipstickHold',
    prop: 'lipstick',
    squeeze: 0.3,
    thumb: tj(34, 28, 22, 12, 'front'),
    index: fj(-10, 34, 40, 24, true),
    middle: fj(4, 48, 56, 36, true),
    ring: fj(12, 68, 76, 52, true),
    pinky: fj(18, 74, 80, 54, true),
  },
  holdMirror: {
    palmSide: 'palm',
    grasp: 'mirrorHold',
    prop: 'mirror',
    squeeze: 0.3,
    thumb: tj(32, 26, 28, 18, 'front'),
    index: fj(-6, 62, 72, 48),
    middle: fj(0, 64, 74, 50),
    ring: fj(5, 66, 76, 52),
    pinky: fj(10, 68, 76, 52),
  },
  holdBook: {
    palmSide: 'palm',
    grasp: 'bookHold',
    prop: 'book',
    squeeze: 0.25,
    thumb: tj(38, 22, 24, 14, 'front'),
    index: fj(-8, 52, 62, 42),
    middle: fj(0, 54, 64, 44),
    ring: fj(6, 56, 66, 44),
    pinky: fj(12, 58, 66, 44),
  },
  pinchPill: {
    palmSide: 'side',
    thumbUp: true,
    grasp: 'pillPinch',
    prop: 'pill',
    squeeze: 0.35,
    thumb: tj(36, 28, 24, 12, 'front'),
    index: fj(-10, 34, 40, 24, true),
    middle: fj(6, 20, 24, 16, true),
    ring: fj(14, 30, 34, 22, true),
    pinky: fj(22, 40, 44, 28, true),
  },
  cupPalm: {
    palmSide: 'side',
    thumbUp: true,
    archCup: 0.65,
    thumb: tj(28, 18, 20, 12, 'front'),
    index: fj(-4, 20, 26, 18, true),
    middle: fj(0, 22, 28, 20, true),
    ring: fj(4, 24, 30, 20, true),
    pinky: fj(8, 26, 32, 22, true),
  },
  presentPalm: {
    palmSide: 'palm',
    archCup: 0.15,
    thumb: tj(42, 6, 8, 6),
    index: fj(-11, 8, 12, 8),
    middle: fj(-2, 6, 10, 6),
    ring: fj(6, 10, 14, 10),
    pinky: fj(15, 16, 20, 14),
  },
  touchFace: {
    palmSide: 'back',
    archCup: 0.25,
    thumb: tj(26, 14, 18, 12),
    index: fj(-6, 14, 18, 12),
    middle: fj(0, 12, 16, 10),
    ring: fj(6, 16, 20, 14),
    pinky: fj(12, 22, 26, 18),
  },
  chinRest: {
    palmSide: 'back',
    thumb: tj(32, 18, 22, 14),
    index: fj(-6, 8, 16, 10),
    middle: fj(2, 78, 92, 62),
    ring: fj(6, 82, 95, 64),
    pinky: fj(10, 82, 95, 64),
  },
};

export const resolveHandPreset = (preset: HandPreset): HandPose => {
  const p = HAND_PRESETS[preset] ?? HAND_PRESETS.relaxed;
  return {
    ...p,
    thumb: { ...p.thumb },
    index: { ...p.index },
    middle: { ...p.middle },
    ring: { ...p.ring },
    pinky: { ...p.pinky },
  };
};

export type Pt = { x: number; y: number };

export type ComputedChain = {
  pts: [Pt, Pt, Pt, Pt];
  rad: [number, number, number];
  layer: 'back' | 'front';
  curled: boolean;
  showNail: boolean;
  creaseAt: [boolean, boolean];
};

export type HandSkeletonPts = {
  wrist: Pt;
  alignDeg: number;
  isGrasp: boolean;
  palmPath: string;
  palmShadePath: string;
  propAnchor?: { x: number; y: number };
  metacarpals: Record<'thumb' | FingerName, [Pt, Pt]>;
  knuckleArch: Pt[];
  chains: Record<'thumb' | FingerName, ComputedChain>;
};

const dir = (deg: number): Pt => ({
  x: -Math.sin(deg * RAD),
  y: Math.cos(deg * RAD),
});

const solveThumbGesture = (t: ThumbJoints, ts: number, palmSide: HandPose['palmSide']): ComputedChain => {
  const p0: Pt = { x: ts * THUMB_SPEC.cmcX, y: THUMB_SPEC.cmcY };
  const [l0, l1, l2] = THUMB_SPEC.len;

  if (palmSide === 'side') {
    const a0 = -ts * t.spread;
    const a1 = a0 + ts * t.cmc;
    const a2 = a1 + ts * (t.mcp + t.ip * 0.75);
    const d0 = dir(a0);
    const d1 = dir(a1);
    const d2 = dir(a2);
    const p1 = { x: p0.x + d0.x * l0, y: p0.y + d0.y * l0 };
    const p2 = { x: p1.x + d1.x * l1, y: p1.y + d1.y * l1 };
    const p3 = { x: p2.x + d2.x * l2, y: p2.y + d2.y * l2 };
    return {
      pts: [p0, p1, p2, p3],
      rad: THUMB_SPEC.rad,
      layer: t.layerOverride ?? 'front',
      curled: t.mcp + t.ip > 50,
      showNail: true,
      creaseAt: [Math.abs(t.cmc) > 16, Math.abs(t.mcp + t.ip) > 20],
    };
  }

  const a0 = -ts * t.spread + ts * t.cmc * 0.55;
  const a1 = a0 + ts * (t.cmc * 0.65 + t.mcp * 0.85);
  const a2 = a1 + ts * (t.mcp * 0.35 + t.ip * 0.9);
  const d0 = dir(a0);
  const d1 = dir(a1);
  const d2 = dir(a2);

  const s1 = Math.max(0.68, Math.cos(t.cmc * 0.35 * RAD));
  const s2 = Math.max(0.65, Math.cos(t.ip * 0.35 * RAD));

  const p1 = { x: p0.x + d0.x * l0, y: p0.y + d0.y * l0 };
  const p2 = { x: p1.x + d1.x * l1 * s1, y: p1.y + d1.y * l1 * s1 };
  const p3 = { x: p2.x + d2.x * l2 * s2, y: p2.y + d2.y * l2 * s2 };

  const curled = t.cmc + t.mcp > 55;
  const defaultLayer = palmSide === 'back' && curled ? 'back' : 'front';
  return {
    pts: [p0, p1, p2, p3],
    rad: THUMB_SPEC.rad,
    layer: t.layerOverride ?? defaultLayer,
    curled,
    showNail: palmSide === 'back' || !curled,
    creaseAt: [Math.abs(t.cmc) > 18, Math.abs(t.mcp + t.ip) > 24],
  };
};

const solveFingerGesture = (
  name: FingerName,
  f: FingerJoints,
  ts: number,
  palmSide: HandPose['palmSide'],
  archCup = 0,
): ComputedChain => {
  const spec = FINGER_SPECS[name];
  const cupShiftX = name === 'pinky' ? ts * archCup * 2.2 : name === 'ring' ? ts * archCup * 1.1 : 0;
  const p0: Pt = {
    x: palmSide === 'side' ? ts * (2.5 - (name === 'index' ? 0 : name === 'middle' ? 1.5 : name === 'ring' ? 3 : 4.5)) : ts * spec.bx + cupShiftX,
    y: palmSide === 'side' ? 19 + (name === 'index' ? -3 : name === 'middle' ? 0 : name === 'ring' ? 3 : 6) : spec.by - archCup * 1.4,
  };
  const [l0, l1, l2] = spec.len;

  if (f.planar) {
    const bendSign = palmSide === 'side' ? -ts : ts;
    const baseAng = palmSide === 'side' ? f.spread * ts : ts * f.spread;
    const a0 = baseAng + bendSign * f.mcp;
    const a1 = a0 + bendSign * f.pip;
    const a2 = a1 + bendSign * f.dip;
    const d0 = dir(a0);
    const d1 = dir(a1);
    const d2 = dir(a2);
    const p1 = { x: p0.x + d0.x * l0 * 0.92, y: p0.y + d0.y * l0 * 0.92 };
    const p2 = { x: p1.x + d1.x * l1 * 0.92, y: p1.y + d1.y * l1 * 0.92 };
    const p3 = { x: p2.x + d2.x * l2 * 0.92, y: p2.y + d2.y * l2 * 0.92 };
    return {
      pts: [p0, p1, p2, p3],
      rad: spec.rad,
      layer: 'front',
      curled: f.mcp + f.pip > 85,
      showNail: f.mcp + f.pip < 70,
      creaseAt: [Math.abs(f.mcp) > 20, Math.abs(f.pip) > 22],
    };
  }

  if (palmSide === 'side') {
    const rowY = name === 'index' ? 11.5 : name === 'middle' ? 17.5 : name === 'ring' ? 23.2 : 28.4;
    const base: Pt = { x: -ts * 9.5, y: rowY };
    const p1: Pt = { x: ts * 2.5, y: rowY - 0.6 };
    const p2: Pt = { x: ts * 10.2, y: rowY + 0.5 };
    const p3: Pt = { x: ts * 5.2, y: rowY + 2.2 };
    return {
      pts: [base, p1, p2, p3],
      rad: spec.rad,
      layer: 'front',
      curled: true,
      showNail: false,
      creaseAt: [true, true],
    };
  }

  const flexRatio = Math.min(1, Math.max(0, (f.mcp - 25) / 60));
  const effectiveSpread = f.spread * (1 - flexRatio * 0.85);
  const d = dir(ts * effectiveSpread);

  const th0 = f.mcp * RAD;
  const th1 = (f.mcp + f.pip) * RAD;
  const th2 = (f.mcp + f.pip + f.dip) * RAD;

  const s0 = Math.cos(th0);
  const s1 = Math.cos(th1) * 0.82;
  const s2 = Math.cos(th2) * 0.72;

  const p1: Pt = { x: p0.x + d.x * l0 * s0, y: p0.y + d.y * l0 * s0 };
  const p2: Pt = { x: p1.x + d.x * l1 * s1, y: p1.y + d.y * l1 * s1 };
  const p3: Pt = { x: p2.x + d.x * l2 * s2, y: p2.y + d.y * l2 * s2 };

  const curled = f.mcp + f.pip > 105;
  const layer = palmSide === 'back' ? (curled ? 'back' : 'front') : curled ? 'front' : 'back';
  return {
    pts: [p0, p1, p2, p3],
    rad: spec.rad,
    layer,
    curled,
    showNail: (palmSide === 'back' && !curled) || (palmSide === 'palm' && curled && f.mcp + f.pip + f.dip > 215),
    creaseAt: [f.mcp > 26, f.pip > 30],
  };
};

// ---------------- Giải phẫu cầm nắm vật phẩm 3 lớp chuẩn thực tế ----------------
const solveGraspSkeleton = (
  hand: HandPose,
  side: 1 | -1,
  forearmWorldDeg: number,
): HandSkeletonPts => {
  const s = side;
  const sq = hand.squeeze ?? 0.3;
  const grasp: GraspMode = hand.grasp ?? 'cylindrical';
  const alignDeg = -forearmWorldDeg + (hand.propTilt ?? 0);

  // Nhóm Nhúm Chính Xác Từ Bên Hông (Dropper Pipette, Lipstick, Viên Uống):
  // Bàn tay nằm gọn sang một bên, chỉ đầu ngón cái & ngón trỏ kẹp đúng thân/bầu cao su -> vật phẩm lộ 100% rõ ràng!
  if (grasp === 'dropperPinch' || grasp === 'lipstickHold' || grasp === 'pillPinch') {
    const px = -s * (grasp === 'dropperPinch' ? 28 : 22);
    const py = grasp === 'dropperPinch' ? -6 : -4;
    const pinchR = grasp === 'pillPinch' ? 4.5 : grasp === 'lipstickHold' ? 7.5 : 8.2 * (1 - sq * 0.22);

    // Ngón cái vươn ngang từ cổ tay sang kẹp bờ gần của bầu cao su / thân son / viên thuốc
    const thumbChain: ComputedChain = {
      pts: [
        { x: -s * 3, y: 4 },
        { x: -s * 10, y: 2 },
        { x: px + s * (pinchR + 6), y: py + 1 },
        { x: px + s * (pinchR + 0.5), y: py - 1 },
      ],
      rad: [4.7, 4.0, 3.4],
      layer: 'front',
      curled: false,
      showNail: true,
      creaseAt: [true, true],
    };

    // Ngón trỏ vươn vòng qua phía trên kẹp đối diện bên kia bầu cao su (KHÔNG che ống thuỷ tinh phía dưới!)
    const indexChain: ComputedChain = {
      pts: [
        { x: -s * 6, y: -12 },
        { x: px + s * 4, y: py - 19 },
        { x: px - s * (pinchR + 4.5), y: py - 11 },
        { x: px - s * (pinchR + 0.5), y: py - 2 },
      ],
      rad: [4.1, 3.6, 3.1],
      layer: 'front',
      curled: false,
      showNail: true,
      creaseAt: [true, true],
    };

    // 3 ngón giữa, áp út, út gập gọn gàng vào lòng bàn tay ở phía cổ tay (tách hoàn toàn khỏi ống thuỷ tinh!)
    const middleChain: ComputedChain = {
      pts: [
        { x: -s * 6, y: -6 },
        { x: -s * 14, y: -4 },
        { x: -s * 14, y: 4 },
        { x: -s * 8, y: 6 },
      ],
      rad: [4.1, 3.6, 3.1],
      layer: 'back',
      curled: true,
      showNail: false,
      creaseAt: [true, true],
    };

    const ringChain: ComputedChain = {
      pts: [
        { x: -s * 5, y: 0 },
        { x: -s * 12, y: 3 },
        { x: -s * 12, y: 10 },
        { x: -s * 7, y: 12 },
      ],
      rad: [3.9, 3.4, 2.9],
      layer: 'back',
      curled: true,
      showNail: false,
      creaseAt: [true, true],
    };

    const pinkyChain: ComputedChain = {
      pts: [
        { x: -s * 4, y: 6 },
        { x: -s * 10, y: 9 },
        { x: -s * 10, y: 15 },
        { x: -s * 6, y: 17 },
      ],
      rad: [3.4, 3.0, 2.6],
      layer: 'back',
      curled: true,
      showNail: false,
      creaseAt: [true, true],
    };

    const palmPath = `M${s * 6},-5 C${s * 2},-14 ${-s * 5},-16 ${-s * 10},-13 L${-s * 8},12 C${-s * 3},14 ${s * 4},9 ${s * 6},-5 Z`;
    const palmShadePath = `M${-s * 9},-7 L${-s * 4},-7 L${-s * 4},11 L${-s * 8},11 Z`;

    return {
      wrist: { x: 0, y: 0 },
      alignDeg,
      isGrasp: true,
      palmPath,
      palmShadePath,
      propAnchor: { x: px, y: py },
      metacarpals: {
        thumb: [{ x: 0, y: 0 }, thumbChain.pts[0]],
        index: [{ x: 0, y: 0 }, indexChain.pts[0]],
        middle: [{ x: 0, y: 0 }, middleChain.pts[0]],
        ring: [{ x: 0, y: 0 }, ringChain.pts[0]],
        pinky: [{ x: 0, y: 0 }, pinkyChain.pts[0]],
      },
      knuckleArch: [indexChain.pts[0], middleChain.pts[0], ringChain.pts[0], pinkyChain.pts[0]],
      chains: { thumb: thumbChain, index: indexChain, middle: middleChain, ring: ringChain, pinky: pinkyChain },
    };
  }

  // Các kiểu cầm trụ / hộp / cốc / điện thoại / gương / sách
  const cfg = (() => {
    switch (grasp) {
      case 'squeeze':
        return { px: -s * 14, py: -8, R: 20.5 - sq * 3.8, wrapDepth: 0.78 + sq * 0.16, yTop: -16, yStep: 9.2 };
      case 'triggerSpray':
        return { px: -s * 14, py: -4, R: 19.5, wrapDepth: 0.66, yTop: -5, yStep: 9.5 };
      case 'jarHold':
        return { px: -s * 16, py: -6, R: 25.5, wrapDepth: 0.48, yTop: -10, yStep: 7.8 };
      case 'boxHold':
        return { px: -s * 22, py: -10, R: 33.0, wrapDepth: 0.34, yTop: -16, yStep: 9.5 };
      case 'cupHold':
        return { px: -s * 14, py: -6, R: 20.0, wrapDepth: 0.62, yTop: -13, yStep: 9.0 };
      case 'phoneCradle':
        return { px: -s * 16, py: -8, R: 25.5, wrapDepth: 0.40, yTop: -18, yStep: 10.2 };
      case 'mirrorHold':
        return { px: -s * 10, py: -2, R: 7.5, wrapDepth: 0.95, yTop: -8, yStep: 7.4 };
      case 'bookHold':
        return { px: -s * 28, py: -8, R: 46.0, wrapDepth: 0.24, yTop: -8, yStep: 8.2 };
      case 'cylindrical':
      default:
        return { px: -s * 14, py: -8, R: 21.0, wrapDepth: 0.54, yTop: -16, yStep: 9.2 };
    }
  })();

  const { px, py, R, wrapDepth, yTop, yStep } = cfg;
  const farEdgeX = px - s * (R + 1.5);
  const nearEdgeX = px + s * (R + 1.5);

  const buildWrappedFinger = (
    idx: number,
    rad: [number, number, number],
    reachScale = 1,
  ): ComputedChain => {
    const fy = py + yTop + idx * yStep;
    const span = R * 2 * wrapDepth * reachScale;
    const p0: Pt = { x: farEdgeX, y: fy - 1.2 };
    const p1: Pt = { x: farEdgeX + s * span * 0.42, y: fy + 0.4 };
    const p2: Pt = { x: farEdgeX + s * span * 0.76, y: fy + 0.9 };
    const p3: Pt = { x: farEdgeX + s * span, y: fy + 0.5 };
    return {
      pts: [p0, p1, p2, p3],
      rad,
      layer: 'front',
      curled: true,
      showNail: true,
      creaseAt: [true, true],
    };
  };

  let indexChain = buildWrappedFinger(0, FINGER_SPECS.index.rad, 0.96);
  let middleChain = buildWrappedFinger(1, FINGER_SPECS.middle.rad, 1.04);
  const ringChain = buildWrappedFinger(2, FINGER_SPECS.ring.rad, 0.98);
  let pinkyChain = buildWrappedFinger(3, FINGER_SPECS.pinky.rad, 0.86);

  if (grasp === 'triggerSpray') {
    const pressY = sq * 5;
    indexChain = {
      pts: [
        { x: nearEdgeX - s * 4, y: py - 20 },
        { x: px + s * 10, y: py - 39 + pressY * 0.5 },
        { x: px + s * 3, y: py - 49 + pressY },
        { x: px - s * 4, y: py - 48 + pressY },
      ],
      rad: FINGER_SPECS.index.rad,
      layer: 'front',
      curled: false,
      showNail: true,
      creaseAt: [true, true],
    };
    middleChain = buildWrappedFinger(0.4, FINGER_SPECS.middle.rad, 1.02);
  }

  if (grasp === 'phoneCradle') {
    pinkyChain = {
      pts: [
        { x: farEdgeX + s * 2, y: py + 36 },
        { x: farEdgeX + s * 10, y: py + 45 },
        { x: px - s * 4, y: py + 46 },
        { x: px + s * 4, y: py + 44 },
      ],
      rad: FINGER_SPECS.pinky.rad,
      layer: 'front',
      curled: true,
      showNail: true,
      creaseAt: [true, true],
    };
  }

  const thumbSpan = grasp === 'squeeze' ? R * (0.95 + sq * 0.25) : grasp === 'phoneCradle' ? R * 0.52 : grasp === 'bookHold' ? R * 0.35 : R * 0.72;
  const thumbY = grasp === 'phoneCradle' ? py + 4 : grasp === 'bookHold' ? py + 12 : py - 9;
  const thumbChain: ComputedChain = {
    pts: [
      { x: s * 5, y: 1 },
      { x: nearEdgeX + s * 1.5, y: thumbY + 5 },
      { x: nearEdgeX - s * thumbSpan * 0.52, y: thumbY },
      { x: nearEdgeX - s * thumbSpan, y: thumbY - 1.5 },
    ],
    rad: THUMB_SPEC.rad,
    layer: 'front',
    curled: true,
    showNail: true,
    creaseAt: [true, true],
  };

  const palmClampX = Math.max(-28, Math.min(28, farEdgeX));
  const palmPath = `M${s * 8},4 C${s * 11},-8 ${nearEdgeX},${py - 18} ${px},${py - 20} C${palmClampX},${py - 18} ${palmClampX},${py + 18} ${px},${py + 22} C${-s * 4},${py + 22} ${-s * 6},10 ${-s * 7},4 Z`;
  const palmShadePath = `M${-s * 6},4 C${-s * 3},${py + 16} ${px},${py + 19} ${palmClampX + s * 4},${py + 14} L${palmClampX + s * 4},${py - 8} C${px},${py + 2} ${-s * 3},2 ${-s * 6},4 Z`;

  return {
    wrist: { x: 0, y: 0 },
    alignDeg,
    isGrasp: true,
    palmPath,
    palmShadePath,
    propAnchor: { x: px, y: py },
    metacarpals: {
      thumb: [{ x: 0, y: 0 }, thumbChain.pts[0]],
      index: [{ x: 0, y: 0 }, indexChain.pts[0]],
      middle: [{ x: 0, y: 0 }, middleChain.pts[0]],
      ring: [{ x: 0, y: 0 }, ringChain.pts[0]],
      pinky: [{ x: 0, y: 0 }, pinkyChain.pts[0]],
    },
    knuckleArch: [indexChain.pts[0], middleChain.pts[0], ringChain.pts[0], pinkyChain.pts[0]],
    chains: { thumb: thumbChain, index: indexChain, middle: middleChain, ring: ringChain, pinky: pinkyChain },
  };
};

export const computeHandSkeleton = (
  hand: HandPose,
  side: 1 | -1,
  forearmWorldDeg = 0,
): HandSkeletonPts => {
  if (hand.grasp) {
    return solveGraspSkeleton(hand, side, forearmWorldDeg);
  }

  const ts =
    hand.palmSide === 'palm'
      ? side
      : hand.palmSide === 'back'
        ? -side
        : hand.thumbUp
          ? side
          : -side;

  const cup = hand.archCup ?? 0;
  const wristDev = hand.wristDev ?? 0;

  const thumb = solveThumbGesture(hand.thumb, ts, hand.palmSide);
  const index = solveFingerGesture('index', hand.index, ts, hand.palmSide, cup);
  const middle = solveFingerGesture('middle', hand.middle, ts, hand.palmSide, cup);
  const ring = solveFingerGesture('ring', hand.ring, ts, hand.palmSide, cup);
  const pinky = solveFingerGesture('pinky', hand.pinky, ts, hand.palmSide, cup);

  const isSide = hand.palmSide === 'side';
  const palmPath = isSide
    ? `M${ts * -8.5},-2 C${ts * -13.5},4 ${ts * -13.5},23 ${ts * -8.5},28 L${ts * 9.5},25 C${ts * 14.5},18 ${ts * 13.5},4 ${ts * 8.5},-2 Z`
    : `M${ts * -9.5},-2 C${ts * -14.2},4 ${ts * -15.5},14 ${ts * (-13.5 + cup * 1.8)},21.8 C${ts * -6},26.8 ${ts * 5},27.6 ${ts * 13.4},24.2 C${ts * 16.5},17.5 ${ts * 16.2},7.5 ${ts * 9.8},-2 Z`;

  const palmShadePath = isSide
    ? `M${ts * -9.5},2 L${ts * -9.5},24 L${ts * -4},25 L${ts * -4},2 Z`
    : `M${ts * -12.8},3 C${ts * -14.2},11 ${ts * -13.5},18 ${ts * -10.5},22.5 L${ts * -5.5},23 C${ts * -7.8},17 ${ts * -7.8},9 ${ts * -7.2},2 Z`;

  return {
    wrist: { x: 0, y: 0 },
    alignDeg: wristDev,
    isGrasp: false,
    palmPath,
    palmShadePath,
    metacarpals: {
      thumb: [{ x: ts * 2.5, y: 2.2 }, thumb.pts[0]],
      index: [{ x: ts * FINGER_SPECS.index.cx, y: FINGER_SPECS.index.cy }, index.pts[0]],
      middle: [{ x: ts * FINGER_SPECS.middle.cx, y: FINGER_SPECS.middle.cy }, middle.pts[0]],
      ring: [{ x: ts * FINGER_SPECS.ring.cx, y: FINGER_SPECS.ring.cy }, ring.pts[0]],
      pinky: [{ x: ts * FINGER_SPECS.pinky.cx, y: FINGER_SPECS.pinky.cy }, pinky.pts[0]],
    },
    knuckleArch: [index.pts[0], middle.pts[0], ring.pts[0], pinky.pts[0]],
    chains: { thumb, index, middle, ring, pinky },
  };
};

const FingerRender: React.FC<{
  chain: ComputedChain;
  skin: string;
  isThumb?: boolean;
  contactShadow?: boolean;
}> = ({ chain, skin, isThumb, contactShadow }) => {
  const { pts, rad, curled, showNail, creaseAt } = chain;
  const skinD = shade(skin, -24);
  const nailC = shade(skin, 30);
  const segs: [Pt, Pt, number][] = [
    [pts[0], pts[1], rad[0]],
    [pts[1], pts[2], rad[1]],
    [pts[2], pts[3], rad[2]],
  ];

  const dx = pts[3].x - pts[2].x;
  const dy = pts[3].y - pts[2].y;
  const tipDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <g>
      {contactShadow && (
        <ellipse
          cx={pts[3].x}
          cy={pts[3].y + 1.8}
          rx={rad[2] * 1.15}
          ry={rad[2] * 0.75}
          fill="#1e293b"
          opacity={0.18}
        />
      )}
      <g stroke={OUT} strokeLinecap="round" fill={OUT}>
        {segs.map(([a, b, r], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={r * 2 + FSW * 2} />
        ))}
      </g>
      <g stroke={skin} strokeLinecap="round" fill={skin}>
        {segs.map(([a, b, r], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={r * 2} />
        ))}
      </g>
      <g stroke={skinD} strokeLinecap="round" opacity={curled ? 0.48 : 0.26}>
        <line x1={pts[1].x} y1={pts[1].y} x2={pts[2].x} y2={pts[2].y} strokeWidth={rad[1] * 1.05} />
        <line x1={pts[2].x} y1={pts[2].y} x2={pts[3].x} y2={pts[3].y} strokeWidth={rad[2] * 1.1} />
      </g>
      {creaseAt[0] && (
        <circle
          cx={pts[1].x}
          cy={pts[1].y}
          r={rad[1] * 0.44}
          fill="none"
          stroke={shade(skin, -52)}
          strokeWidth={1.15}
          strokeDasharray="2.6 3.6"
          opacity={0.6}
        />
      )}
      {creaseAt[1] && (
        <circle
          cx={pts[2].x}
          cy={pts[2].y}
          r={rad[2] * 0.4}
          fill="none"
          stroke={shade(skin, -52)}
          strokeWidth={1.05}
          strokeDasharray="2.2 3.4"
          opacity={0.55}
        />
      )}
      {showNail && (
        <ellipse
          cx={pts[3].x}
          cy={pts[3].y}
          rx={rad[2] * (isThumb ? 0.62 : 0.54)}
          ry={rad[2] * (isThumb ? 0.48 : 0.4)}
          transform={`rotate(${tipDeg} ${pts[3].x} ${pts[3].y})`}
          fill={nailC}
          stroke={shade(skin, -35)}
          strokeWidth={0.7}
          opacity={0.62}
        />
      )}
    </g>
  );
};

const HeldPropView: React.FC<{
  prop: HandProp;
  anchor: Pt;
  squeeze?: number;
  propScale?: number;
  side: 1 | -1;
  productColors?: [string, string];
}> = ({ prop, anchor, squeeze = 0, propScale = 1, side, productColors }) => (
  <g transform={`translate(${anchor.x},${anchor.y}) scale(${propScale})`}>
    {prop === 'tube' && <ProductTube colors={productColors} size={1.02} squeeze={squeeze * 0.35} />}
    {prop === 'tubeInvert' && <InvertedProductTube colors={productColors} size={0.98} squeeze={squeeze} />}
    {prop === 'spray' && <SprayBottle colors={productColors} size={1.02} press={squeeze} aimDir={side === 1 ? -1 : 1} />}
    {prop === 'jar' && <CosmeticJar colors={productColors} size={1.02} open={false} />}
    {prop === 'jarOpen' && <CosmeticJar colors={productColors} size={1.02} open />}
    {prop === 'dropper' && <DropperPipette colors={productColors} size={1.05} squeeze={squeeze} />}
    {prop === 'serumBottle' && <SerumBottle colors={productColors} size={1.04} />}
    {prop === 'box' && <ProductBox colors={productColors} size={1.05} />}
    {prop === 'cup' && <DrinkCup colors={productColors} size={1.02} strawDir={side === 1 ? -1 : 1} />}
    {prop === 'phone' && <PhoneProp size={1.08} accent={productColors?.[1]} scroll={squeeze} />}
    {prop === 'lipstick' && <LipstickProp colors={productColors} size={1.06} />}
    {prop === 'mirror' && <HandMirrorProp colors={productColors} size={1.02} />}
    {prop === 'book' && <OpenBookProp colors={productColors} size={1.02} />}
    {prop === 'pill' && <CapsulePillProp colors={productColors} size={1.05} />}
    {prop === 'pillBottle' && <PillBottleProp colors={productColors} size={1.02} />}
  </g>
);

export const HandRig: React.FC<{
  hand: HandPose;
  skin: string;
  side: 1 | -1;
  forearmWorldDeg: number;
  productColors?: [string, string];
  showRig?: boolean;
  attached?: boolean;
}> = ({ hand, skin, side, forearmWorldDeg, productColors, showRig, attached = false }) => {
  const sk = computeHandSkeleton(hand, side, forearmWorldDeg);
  if (skin === 'transparent') {
    return showRig ? <HandRigOverlay sk={sk} /> : null;
  }

  const ts =
    hand.palmSide === 'palm'
      ? side
      : hand.palmSide === 'back'
        ? -side
        : hand.thumbUp
          ? side
          : -side;

  const skinD = shade(skin, -24);
  const { thumb, index, middle, ring, pinky } = sk.chains;
  const fingerEntries: { key: FingerName; chain: ComputedChain }[] = [
    { key: 'pinky', chain: pinky },
    { key: 'ring', chain: ring },
    { key: 'middle', chain: middle },
    { key: 'index', chain: index },
  ];

  const backFingers = fingerEntries.filter((e) => e.chain.layer === 'back');
  const frontFingers = fingerEntries.filter((e) => e.chain.layer === 'front');

  return (
    <g>
      {attached && <circle cx={0} cy={-1} r={9.2} fill={skin} />}

      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        {backFingers.map((e) => (
          <FingerRender key={e.key} chain={e.chain} skin={skin} />
        ))}
        {thumb.layer === 'back' && <FingerRender chain={thumb} skin={skin} isThumb />}

        <g>
          <path d={sk.palmPath} fill={skin} stroke={OUT} strokeWidth={PSW} strokeLinejoin="round" />
          {attached && <ellipse cx={0} cy={-1.2} rx={8.5} ry={5.2} fill={skin} />}
          <path d={sk.palmShadePath} fill={skinD} opacity={0.4} />

          {!sk.isGrasp && hand.palmSide === 'palm' && (
            <path
              d={`M${ts * -8.5},16.5 Q0,13.5 ${ts * 8.5},18.8 M${ts * 3.5},6.5 Q${ts * 7.5},11.5 ${ts * 6.5},18.5`}
              stroke={shade(skin, -46)}
              strokeWidth={1.25}
              fill="none"
              strokeLinecap="round"
              opacity={0.55}
            />
          )}
          {!sk.isGrasp && hand.palmSide === 'back' && (
            <path
              d={`M${ts * -6},20.5 L${ts * -3.5},12 M0,22 L0,12 M${ts * 6},20.5 L${ts * 3.5},12`}
              stroke={shade(skin, -36)}
              strokeWidth={1.15}
              fill="none"
              strokeLinecap="round"
              opacity={0.42}
            />
          )}
        </g>

        {hand.prop && sk.propAnchor && (
          <HeldPropView
            prop={hand.prop}
            anchor={sk.propAnchor}
            squeeze={hand.squeeze}
            propScale={hand.propScale}
            side={side}
            productColors={productColors}
          />
        )}

        {frontFingers.map((e) => (
          <FingerRender key={e.key} chain={e.chain} skin={skin} contactShadow={sk.isGrasp} />
        ))}
        {thumb.layer === 'front' && (
          <FingerRender chain={thumb} skin={skin} isThumb contactShadow={sk.isGrasp} />
        )}

        {attached && <circle cx={0} cy={-2} r={7} fill={skin} />}
      </g>

      {showRig && <HandRigOverlay sk={sk} />}
    </g>
  );
};

export const HandRigOverlay: React.FC<{ sk: HandSkeletonPts }> = ({ sk }) => {
  const allKeys: ('thumb' | FingerName)[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  const archPts = sk.knuckleArch.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <g pointerEvents="none" transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
      <polyline points={archPts} fill="none" stroke="#38bdf8" strokeWidth={1.1} strokeDasharray="2 1.8" opacity={0.85} />
      {allKeys.map((k) => {
        const ch = sk.chains[k];
        const [mc0, mc1] = sk.metacarpals[k];
        const [p0, p1, p2, p3] = ch.pts;
        const isThumb = k === 'thumb';
        const col = isThumb ? '#f59e0b' : '#00e5ff';

        return (
          <g key={k}>
            <line
              x1={mc0.x}
              y1={mc0.y}
              x2={mc1.x}
              y2={mc1.y}
              stroke={isThumb ? '#fbbf24' : '#7dd3fc'}
              strokeWidth={1.35}
              strokeDasharray="2.2 1.8"
              opacity={0.9}
            />
            <polyline
              points={`${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
              fill="none"
              stroke={col}
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[p0, p1, p2].map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 2.1 : 1.75} fill="#ffffff" stroke={col} strokeWidth={1.15} />
            ))}
            <circle cx={p3.x} cy={p3.y} r={1.55} fill={col} stroke="#ffffff" strokeWidth={0.6} />
          </g>
        );
      })}
      <circle cx={sk.wrist.x} cy={sk.wrist.y} r={3.5} fill="#ff3b5c" stroke="#ffffff" strokeWidth={1.3} />
    </g>
  );
};
