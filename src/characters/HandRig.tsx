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
const FSW = 2.05;
const PSW = 2.85;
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

// ---------------- Giải phẫu cầm nắm vật phẩm 3 lớp chuẩn Edge-Wrap Grip ----------------
const PRODUCT_HELD_PROPS = new Set<HandProp>([
  'tube',
  'tubeInvert',
  'spray',
  'jar',
  'jarOpen',
  'serumBottle',
  'box',
  'pillBottle',
]);

export const getHeldProductBox = (
  prop: HandProp | undefined,
  productCutoutUrl?: string,
  productAspect?: number,
  propScale = 1,
): { w: number; h: number; isBoxLike: boolean } => {
  if (productCutoutUrl && prop && PRODUCT_HELD_PROPS.has(prop)) {
    const fallbackAspect = prop === 'box' || prop === 'jar' || prop === 'jarOpen' ? 0.86 : 0.43;
    const aspect = Math.max(0.28, Math.min(1.4, productAspect ?? fallbackAspect));
    const isBoxLike = aspect >= 0.74 || prop === 'box';
    if (isBoxLike) {
      const w = 80 * propScale;
      return { w, h: w / aspect, isBoxLike: true };
    }
    const h = 120 * propScale;
    return { w: h * aspect, h, isBoxLike: false };
  }
  switch (prop) {
    case 'box':
      return { w: 62 * propScale, h: 74 * propScale, isBoxLike: true };
    case 'jar':
    case 'jarOpen':
      return { w: 50 * propScale, h: 46 * propScale, isBoxLike: true };
    case 'book':
      return { w: 84 * propScale, h: 62 * propScale, isBoxLike: true };
    case 'phone':
      return { w: 46 * propScale, h: 82 * propScale, isBoxLike: false };
    case 'mirror':
      return { w: 15 * propScale, h: 76 * propScale, isBoxLike: false };
    case 'cup':
      return { w: 40 * propScale, h: 68 * propScale, isBoxLike: false };
    default:
      return { w: 38 * propScale, h: 88 * propScale, isBoxLike: false };
  }
};

const solveGraspSkeleton = (
  hand: HandPose,
  side: 1 | -1,
  forearmWorldDeg: number,
  productCutoutUrl?: string,
  productAspect?: number,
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
      creaseAt: [false, false],
    };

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
      creaseAt: [false, false],
    };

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
      creaseAt: [false, false],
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
      creaseAt: [false, false],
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
      creaseAt: [false, false],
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

  // Edge-Wrap Grip chuẩn giải phẫu thật:
  // Mu/lòng bàn tay nằm gọn PHÍA SAU sản phẩm, mặt nhãn trước lộ sạch 100%,
  // phía trước CHỈ có 4 đầu ngón tay ôm rìa xa + ngón cái kẹp rìa gần!
  const box = getHeldProductBox(hand.prop, productCutoutUrl, productAspect, hand.propScale ?? 1);
  const rawHalfW = box.w * 0.5;
  const squeezeCompress = grasp === 'squeeze' ? 1 - sq * 0.05 : 1;
  const halfW = Math.max(7.5, rawHalfW * squeezeCompress);

  const px =
    grasp === 'bookHold'
      ? -s * Math.min(26, halfW * 0.58)
      : box.isBoxLike
        ? -s * Math.min(22, halfW * 0.56)
        : -s * Math.min(15, halfW * 0.52);
  const py = box.isBoxLike ? -18 : -16;

  const farEdgeX = px - s * halfW;
  const nearEdgeX = px + s * halfW;

  // Độ ôm đầu ngón tay vào rìa vật: chỉ 14%–17% bề ngang vật (4.2..7.6px) -> mặt nhãn trước lộ sạch 100%!
  const tipInsetBase =
    grasp === 'mirrorHold'
      ? Math.min(halfW * 0.85, 6.2)
      : Math.max(4.2, Math.min(7.8, halfW * (grasp === 'squeeze' ? 0.3 + sq * 0.06 : 0.24)));

  const yTop = box.isBoxLike ? -4 : grasp === 'triggerSpray' ? -4 : -13;
  const yStep = box.isBoxLike ? 8.0 : 8.4;

  const buildEdgeWrappedFinger = (
    idx: number,
    rad: [number, number, number],
    reachScale = 1,
  ): ComputedChain => {
    const fy = py + yTop + idx * yStep;
    const inset = tipInsetBase * reachScale;
    const outerPad = 3.0;
    const p0: Pt = { x: farEdgeX - s * outerPad, y: fy - 0.7 };
    const p1: Pt = { x: farEdgeX - s * (outerPad * 0.25), y: fy - 0.1 };
    const p2: Pt = { x: farEdgeX + s * (inset * 0.52), y: fy + 0.2 };
    const p3: Pt = { x: farEdgeX + s * inset, y: fy + 0.1 };
    return {
      pts: [p0, p1, p2, p3],
      rad: [rad[0] * 0.74, rad[1] * 0.72, rad[2] * 0.74],
      layer: 'front',
      curled: true,
      showNail: true,
      creaseAt: [false, false],
    };
  };

  let indexChain = buildEdgeWrappedFinger(0, FINGER_SPECS.index.rad, 0.96);
  let middleChain = buildEdgeWrappedFinger(1, FINGER_SPECS.middle.rad, 1.06);
  const ringChain = buildEdgeWrappedFinger(2, FINGER_SPECS.ring.rad, 0.98);
  let pinkyChain = buildEdgeWrappedFinger(3, FINGER_SPECS.pinky.rad, 0.84);

  if (grasp === 'triggerSpray' && !productCutoutUrl) {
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
      creaseAt: [false, false],
    };
    middleChain = buildEdgeWrappedFinger(0.4, FINGER_SPECS.middle.rad, 1.02);
  }

  if (grasp === 'phoneCradle') {
    pinkyChain = {
      pts: [
        { x: farEdgeX + s * 2, y: py + 34 },
        { x: farEdgeX + s * 8, y: py + 42 },
        { x: px - s * 3, y: py + 43 },
        { x: px + s * 3, y: py + 41 },
      ],
      rad: FINGER_SPECS.pinky.rad,
      layer: 'front',
      curled: true,
      showNail: true,
      creaseAt: [false, false],
    };
  }

  // Ngón cái kẹp đối xứng ở rìa gần (nearEdgeX), chỉ nhô nhẹ vào mép 4.5..8px
  const thumbInset =
    grasp === 'mirrorHold'
      ? Math.min(halfW * 0.85, 6.0)
      : Math.max(4.5, Math.min(8.2, halfW * (grasp === 'squeeze' ? 0.32 + sq * 0.06 : 0.25)));
  const thumbY = box.isBoxLike ? py + 8 : grasp === 'phoneCradle' ? py + 4 : py - 4;
  const thumbChain: ComputedChain = {
    pts: [
      { x: s * 4.5, y: -1 },
      { x: nearEdgeX + s * 2.5, y: thumbY + 5 },
      { x: nearEdgeX - s * (thumbInset * 0.42), y: thumbY + 0.6 },
      { x: nearEdgeX - s * thumbInset, y: thumbY - 0.6 },
    ],
    rad: [THUMB_SPEC.rad[0] * 0.78, THUMB_SPEC.rad[1] * 0.76, THUMB_SPEC.rad[2] * 0.78],
    layer: 'front',
    curled: true,
    showNail: true,
    creaseAt: [false, false],
  };

  // Lòng / mu bàn tay nằm KHUẤT PHÍA SAU sản phẩm, nối mượt từ cổ tay vào rìa gần (không tràn xuống đáy hoặc qua rìa xa!)
  const palmInnerX = px - s * Math.min(halfW * 0.48, 14);
  const palmOuterX = nearEdgeX + s * 2.4;
  const palmPath = `M${s * 6.5},2 C${s * 8.5},-4 ${palmOuterX},${py - 10} ${px},${py - 12} C${palmInnerX},${py - 11} ${palmInnerX},${py + 10} ${px},${py + 12} C${s * 2},${py + 12} ${-s * 4},5 ${-s * 5.5},1 Z`;
  const palmShadePath = `M${-s * 4.5},1 C${-s * 2},${py + 9} ${px},${py + 11} ${palmInnerX + s * 3},${py + 8} L${palmInnerX + s * 3},${py - 6} C${px},${py} ${-s * 2},0 ${-s * 4.5},1 Z`;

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
  productCutoutUrl?: string,
  productAspect?: number,
): HandSkeletonPts => {
  if (hand.grasp) {
    return solveGraspSkeleton(hand, side, forearmWorldDeg, productCutoutUrl, productAspect);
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
  outColor?: string;
  isThumb?: boolean;
  contactShadow?: boolean;
  mode?: 'full' | 'outline' | 'fill';
}> = ({ chain, skin, outColor = OUT, isThumb, contactShadow, mode = 'full' }) => {
  const { pts, rad, curled, showNail } = chain;
  const skinD = shade(skin, -20);
  const nailC = shade(skin, 28);
  const segs: [Pt, Pt, number][] = [
    [pts[0], pts[1], rad[0]],
    [pts[1], pts[2], rad[1]],
    [pts[2], pts[3], rad[2]],
  ];

  const dx = pts[3].x - pts[2].x;
  const dy = pts[3].y - pts[2].y;
  const tipDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  if (mode === 'outline') {
    return (
      <g stroke={outColor} strokeLinecap="round" fill={outColor}>
        {segs.map(([a, b, r], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={r * 2 + FSW * 2} />
        ))}
      </g>
    );
  }

  return (
    <g>
      {contactShadow && (
        <ellipse
          cx={pts[3].x}
          cy={pts[3].y + 1.5}
          rx={rad[2] * 1.18}
          ry={rad[2] * 0.78}
          fill="#0f172a"
          opacity={0.18}
        />
      )}
      {mode === 'full' && (
        <g stroke={outColor} strokeLinecap="round" fill={outColor}>
          {segs.map(([a, b, r], i) => (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={r * 2 + FSW * 2} />
          ))}
        </g>
      )}
      <g stroke={skin} strokeLinecap="round" fill={skin}>
        {segs.map(([a, b, r], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={r * 2} />
        ))}
      </g>
      <g stroke={skinD} strokeLinecap="round" opacity={curled ? 0.36 : 0.18}>
        <line x1={pts[1].x} y1={pts[1].y} x2={pts[2].x} y2={pts[2].y} strokeWidth={rad[1] * 0.85} />
        <line x1={pts[2].x} y1={pts[2].y} x2={pts[3].x} y2={pts[3].y} strokeWidth={rad[2] * 0.9} />
      </g>
      {showNail && (
        <ellipse
          cx={pts[3].x}
          cy={pts[3].y}
          rx={rad[2] * (isThumb ? 0.58 : 0.5)}
          ry={rad[2] * (isThumb ? 0.44 : 0.36)}
          transform={`rotate(${tipDeg} ${pts[3].x} ${pts[3].y})`}
          fill={nailC}
          stroke={shade(skin, -30)}
          strokeWidth={0.55}
          opacity={0.58}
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
  productCutoutUrl?: string;
  productAspect?: number;
}> = ({ prop, anchor, squeeze = 0, propScale = 1, side, productColors, productCutoutUrl, productAspect }) => {
  if (productCutoutUrl && PRODUCT_HELD_PROPS.has(prop)) {
    const box = getHeldProductBox(prop, productCutoutUrl, productAspect, 1);
    const imgW = box.w;
    const imgH = box.h;
    const rot = prop === 'tubeInvert' ? -22 * side : 0;
    const dropOffset = imgH * 0.52 + squeeze * 14;
    return (
      <g transform={`translate(${anchor.x},${anchor.y}) scale(${propScale})`}>
        <g transform={`rotate(${rot}) scale(${1 - squeeze * 0.05},${1 + squeeze * 0.03})`}>
          <image
            href={productCutoutUrl}
            x={-imgW / 2}
            y={-imgH / 2 - 2}
            width={imgW}
            height={imgH}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
        {prop === 'tubeInvert' && squeeze > 0.05 && (
          <g transform={`translate(${-side * 12},${dropOffset}) scale(${0.8 + squeeze * 0.42})`}>
            <path
              d="M0,-10 C6,-1 8.5,4.5 8.5,9.5 A8.5,8.5 0 0 1 -8.5,9.5 C-8.5,4.5 -6,-1 0,-10 Z"
              fill="#ffffff"
              stroke="#0284c7"
              strokeWidth={2.4}
            />
          </g>
        )}
        {prop === 'spray' && squeeze > 0.05 && (
          <g transform={`translate(${side === 1 ? -imgW * 0.55 : imgW * 0.55},${-imgH * 0.36}) scale(${side === 1 ? -1 : 1},1)`} opacity={0.7}>
            <line x1={2} y1={-4} x2={34} y2={-16} stroke="#38bdf8" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={4} y1={0} x2={42} y2={0} stroke="#0284c7" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={2} y1={4} x2={34} y2={16} stroke="#38bdf8" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  }
  return (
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
};

// ---------------- Bàn tay Chibi Mũm Mĩm Kiểu Sticker Hàn Quốc / Line Friends ----------------
const ChibiMittenHand: React.FC<{
  hand: HandPose;
  sk: HandSkeletonPts;
  skin: string;
  side: 1 | -1;
  ts: number;
  productColors?: [string, string];
  productCutoutUrl?: string;
  productAspect?: number;
  outColor: string;
  attached: boolean;
}> = ({
  hand,
  sk,
  skin,
  side,
  ts,
  productColors,
  productCutoutUrl,
  productAspect,
  outColor,
  attached,
}) => {
  const skinD = shade(skin, -18);
  const strokeW = 2.85;

  if (sk.isGrasp && hand.prop && sk.propAnchor) {
    const box = getHeldProductBox(hand.prop, productCutoutUrl, productAspect, hand.propScale ?? 1);
    const halfW = Math.max(7.5, box.w * 0.5);
    const px = sk.propAnchor.x;
    const py = sk.propAnchor.y;
    const farEdgeX = px - side * halfW;
    const nearEdgeX = px + side * halfW;
    const gripMode = hand.grasp ?? 'cylindrical';
    const isPinch = gripMode === 'dropperPinch' || gripMode === 'lipstickHold' || gripMode === 'pillPinch';

    return (
      <g>
        {attached && <circle cx={0} cy={-1} r={8.6} fill={skin} />}
        <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
          {/* Lớp 1 (Sau): bàn tay Chibi tròn mũm khuất sau sản phẩm */}
          <path d={sk.palmPath} fill={skin} stroke={outColor} strokeWidth={strokeW} strokeLinejoin="round" />
          {attached && <ellipse cx={0} cy={-1.2} rx={8.4} ry={5.0} fill={skin} />}
          <path d={sk.palmShadePath} fill={skinD} opacity={0.34} />

          {/* Lớp 2 (Giữa): vật phẩm lộ sạch 100% nhãn mặt trước */}
          <HeldPropView
            prop={hand.prop}
            anchor={sk.propAnchor}
            squeeze={hand.squeeze}
            propScale={hand.propScale}
            side={side}
            productColors={productColors}
            productCutoutUrl={productCutoutUrl}
            productAspect={productAspect}
          />

          {/* Lớp 3 (Trước): CHỈ 3 nụ đầu ngón búp măng ôm rìa xa + 1 ngón cái mũm kẹp rìa gần */}
          {isPinch ? (
            <g>
              <ellipse cx={px - side * 5.2} cy={py - 1.5} rx={4.2} ry={3.3} fill={skin} stroke={outColor} strokeWidth={2.2} />
              <ellipse cx={px + side * 5.2} cy={py + 0.5} rx={4.5} ry={3.5} fill={skin} stroke={outColor} strokeWidth={2.2} />
            </g>
          ) : (
            <g>
              {[-8.5, 0, 8.5].map((dy, i) => (
                <ellipse
                  key={i}
                  cx={farEdgeX + side * 2.2}
                  cy={py + dy}
                  rx={4.8}
                  ry={3.7}
                  fill={skin}
                  stroke={outColor}
                  strokeWidth={2.2}
                />
              ))}
              <ellipse
                cx={nearEdgeX - side * 2.4}
                cy={py + 1.5}
                rx={5.2}
                ry={4.1}
                fill={skin}
                stroke={outColor}
                strokeWidth={2.2}
              />
            </g>
          )}
          {attached && <circle cx={0} cy={-2} r={6.5} fill={skin} />}
        </g>
      </g>
    );
  }

  // Nhận diện dáng tay đơn giản chuẩn Chibi (bỏ 5 ngón gầy dài nhiều đốt)
  const idxExtended = hand.index.mcp < 26;
  const midExtended = hand.middle.mcp < 26;
  const ringCurled = hand.ring.mcp > 52;
  const pinkyCurled = hand.pinky.mcp > 52;
  const thumbExtended = hand.thumb.mcp < 26;

  const isHeartFinger = hand.thumb.ip < -15 && hand.index.spread >= 28 && ringCurled && pinkyCurled;
  const isFist = !thumbExtended && !idxExtended && !midExtended && ringCurled && pinkyCurled;
  const isThumbsUp = thumbExtended && !idxExtended && !midExtended && ringCurled && pinkyCurled && Math.abs(hand.thumb.spread) >= 35;
  const isPoint = idxExtended && !midExtended && ringCurled && pinkyCurled;
  const isPeace = idxExtended && midExtended && ringCurled && pinkyCurled;
  const isOk = !idxExtended && midExtended && !ringCurled && hand.index.mcp >= 35;

  const blushCol = '#fb7185';
  const dir = ts;

  if (isThumbsUp) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <g transform={`translate(${dir * 2}, 4)`}>
          <ellipse cx={dir * 5.5} cy={-9} rx={4.6} ry={9.2} transform={`rotate(${dir * 16} ${dir * 5.5} -9)`} fill={skin} stroke={outColor} strokeWidth={strokeW} />
          <ellipse cx={0} cy={5} rx={11.2} ry={9.8} fill={skin} stroke={outColor} strokeWidth={strokeW} />
          <path d={`M${dir * -5},4 Q0,6 ${dir * 5},4`} fill="none" stroke={skinD} strokeWidth={1.6} strokeLinecap="round" />
        </g>
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  if (isPoint) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <ellipse cx={dir * 3.5} cy={22} rx={4.4} ry={10.5} transform={`rotate(${-dir * 5} ${dir * 3.5} 22)`} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={0} cy={7} rx={11.0} ry={9.2} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={dir * 8.5} cy={8} rx={4.2} ry={5.6} transform={`rotate(${dir * 22} ${dir * 8.5} 8)`} fill={skin} stroke={outColor} strokeWidth={2.3} />
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  if (isPeace) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <ellipse cx={dir * -5} cy={22} rx={4.2} ry={10.2} transform={`rotate(${dir * 14} ${dir * -5} 22)`} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={dir * 5} cy={22} rx={4.2} ry={10.2} transform={`rotate(${-dir * 14} ${dir * 5} 22)`} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={0} cy={8} rx={11.0} ry={9.4} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  if (isHeartFinger) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <ellipse cx={0} cy={8} rx={10.5} ry={9.2} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={dir * 2} cy={21} rx={4.2} ry={7.8} fill={skin} stroke={outColor} strokeWidth={2.4} />
        <path transform={`translate(${dir * 2}, 31) scale(0.56)`} d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff477e" stroke="#be123c" strokeWidth={2.2} />
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  if (isFist) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <ellipse cx={0} cy={7.5} rx={11.2} ry={10.2} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <ellipse cx={0} cy={12} rx={6.5} ry={2.4} fill={skinD} opacity={0.35} />
        <path d={`M${dir * -5},7.5 Q0,10 ${dir * 5},7.5`} fill="none" stroke={outColor} strokeWidth={1.7} strokeLinecap="round" opacity={0.55} />
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  if (isOk) {
    return (
      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        <ellipse cx={dir * -5.5} cy={20} rx={4.0} ry={9.0} transform={`rotate(${dir * 18} ${dir * -5.5} 20)`} fill={skin} stroke={outColor} strokeWidth={2.4} />
        <ellipse cx={dir * -1} cy={22} rx={4.0} ry={9.2} transform={`rotate(${dir * 6} ${dir * -1} 22)`} fill={skin} stroke={outColor} strokeWidth={2.4} />
        <ellipse cx={0} cy={8} rx={10.8} ry={9.0} fill={skin} stroke={outColor} strokeWidth={strokeW} />
        <circle cx={dir * 7.2} cy={16.5} r={5.4} fill="none" stroke={outColor} strokeWidth={2.6} />
        {attached && <circle cx={0} cy={-1} r={7.2} fill={skin} />}
      </g>
    );
  }

  // Mặc định: Bàn tay búp măng Chibi liền khối tròn xinh + ngón cái nhỏ (không 5 đốt dài)
  const mittenPath = `M${-dir * 8.2},0 C${-dir * 12.2},7.5 ${-dir * 12.0},21.5 ${-dir * 5.8},25.8 C${-dir * 1.2},28.8 ${dir * 4.5},28.2 ${dir * 8.4},24.2 C${dir * 11.4},20.8 ${dir * 11.8},14.2 ${dir * 11.4},10.5 C${dir * 14.5},9.2 ${dir * 16.5},13.2 ${dir * 13.8},16.5 C${dir * 11.5},18.2 ${dir * 10.0},16.2 ${dir * 9.5},13.5 C${dir * 9.4},8.2 ${dir * 9.0},3.2 ${dir * 8.0},0 Z`;
  const mittenOutlineOnly = `M${-dir * 8.2},0 C${-dir * 12.2},7.5 ${-dir * 12.0},21.5 ${-dir * 5.8},25.8 C${-dir * 1.2},28.8 ${dir * 4.5},28.2 ${dir * 8.4},24.2 C${dir * 11.2},21.2 ${dir * 11.5},17.4 ${dir * 11.2},15.6 C${dir * 15.2},16.8 ${dir * 17.6},11.8 ${dir * 14.2},8.0 C${dir * 12.2},5.8 ${dir * 10.2},6.8 ${dir * 9.2},8.2 C${dir * 9.2},4.8 ${dir * 8.8},1.8 ${dir * 8.0},0 Z`;
  void mittenPath;

  return (
    <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
      <path d={mittenOutlineOnly} fill={skin} stroke={outColor} strokeWidth={strokeW} strokeLinejoin="round" />
      <ellipse cx={0} cy={14} rx={5.6} ry={4.2} fill={blushCol} opacity={0.22} />
      <ellipse cx={dir * -1} cy={22} rx={5.4} ry={2.4} fill={skinD} opacity={0.26} />
      {attached && <ellipse cx={0} cy={-1.4} rx={7.8} ry={4.8} fill={skin} />}
    </g>
  );
};

export const HandRig: React.FC<{
  hand: HandPose;
  skin: string;
  side: 1 | -1;
  forearmWorldDeg: number;
  productColors?: [string, string];
  productCutoutUrl?: string;
  productAspect?: number;
  outColor?: string;
  chibiMitten?: boolean;
  showRig?: boolean;
  attached?: boolean;
}> = ({
  hand,
  skin,
  side,
  forearmWorldDeg,
  productColors,
  productCutoutUrl,
  productAspect,
  outColor = OUT,
  chibiMitten = false,
  showRig,
  attached = false,
}) => {
  const sk = computeHandSkeleton(hand, side, forearmWorldDeg, productCutoutUrl, productAspect);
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

  if (chibiMitten) {
    return (
      <g>
        <ChibiMittenHand
          hand={hand}
          sk={sk}
          skin={skin}
          side={side}
          ts={ts}
          productColors={productColors}
          productCutoutUrl={productCutoutUrl}
          productAspect={productAspect}
          outColor={outColor}
          attached={attached}
        />
        {showRig && <HandRigOverlay sk={sk} />}
      </g>
    );
  }

  const skinD = shade(skin, -22);
  const { thumb, index, middle, ring, pinky } = sk.chains;
  const fingerEntries: { key: FingerName; chain: ComputedChain }[] = [
    { key: 'pinky', chain: pinky },
    { key: 'ring', chain: ring },
    { key: 'middle', chain: middle },
    { key: 'index', chain: index },
  ];

  // Khi KHÔNG cầm vật: gộp viền ngoài của lòng bàn tay + các ngón duỗi thành MỘT khối bàn tay Webtoon liền mạch!
  if (!sk.isGrasp) {
    const mergedFingers = fingerEntries.filter((e) => !e.chain.curled);
    const curledFingers = fingerEntries.filter((e) => e.chain.curled);
    const mergeThumb = !thumb.curled && hand.palmSide !== 'palm';

    return (
      <g>
        <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
          {/* Lớp 1: Viền tổng thể liền khối (không tạo ngấn đen cắt ngang gốc ngón tay) */}
          <path d={sk.palmPath} fill={outColor} stroke={outColor} strokeWidth={PSW * 1.05} strokeLinejoin="round" />
          {mergedFingers.map((e) => (
            <FingerRender key={`o-${e.key}`} chain={e.chain} skin={skin} outColor={outColor} mode="outline" />
          ))}
          {mergeThumb && <FingerRender chain={thumb} skin={skin} outColor={outColor} isThumb mode="outline" />}

          {/* Lớp 2: Mảng da bàn tay + ngón duỗi nối mượt */}
          <path d={sk.palmPath} fill={skin} />
          {attached && <ellipse cx={0} cy={-1.5} rx={8.8} ry={5.4} fill={skin} />}
          <path d={sk.palmShadePath} fill={skinD} opacity={0.34} />
          {mergedFingers.map((e) => (
            <FingerRender key={`f-${e.key}`} chain={e.chain} skin={skin} outColor={outColor} mode="fill" />
          ))}
          {mergeThumb && <FingerRender chain={thumb} skin={skin} outColor={outColor} isThumb mode="fill" />}

          {/* Đường khe ngón mảnh tinh tế chuẩn minh họa Webtoon */}
          {hand.palmSide !== 'side' && mergedFingers.length >= 2 && (
            <g stroke={outColor} strokeWidth={1.35} strokeLinecap="round" opacity={0.68}>
              {[
                [index.pts[0], middle.pts[0]],
                [middle.pts[0], ring.pts[0]],
                [ring.pts[0], pinky.pts[0]],
              ].map(([a, b], idx) => {
                const mx = (a.x + b.x) * 0.5;
                const my = (a.y + b.y) * 0.5;
                return <line key={idx} x1={mx} y1={my - 1.5} x2={mx} y2={my + 2.8} />;
              })}
            </g>
          )}

          {hand.palmSide === 'palm' && (
            <path
              d={`M${ts * -7.5},16 Q0,13.5 ${ts * 7.5},18.2`}
              stroke={shade(skin, -42)}
              strokeWidth={1.15}
              fill="none"
              strokeLinecap="round"
              opacity={0.45}
            />
          )}

          {/* Lớp 3: Các ngón gập phía trước lòng bàn tay (nắm đấm, chỉ tay, chữ V, tim...) */}
          {curledFingers.map((e) => (
            <FingerRender key={`c-${e.key}`} chain={e.chain} skin={skin} outColor={outColor} mode="full" />
          ))}
          {!mergeThumb && (
            <FingerRender chain={thumb} skin={skin} outColor={outColor} isThumb mode="full" />
          )}

          {attached && <circle cx={0} cy={-2} r={7.2} fill={skin} />}
        </g>

        {showRig && <HandRigOverlay sk={sk} />}
      </g>
    );
  }

  const backFingers = fingerEntries.filter((e) => e.chain.layer === 'back');
  const frontFingers = fingerEntries.filter((e) => e.chain.layer === 'front');

  return (
    <g>
      {attached && <circle cx={0} cy={-1} r={9.0} fill={skin} />}

      <g transform={sk.alignDeg ? `rotate(${sk.alignDeg})` : undefined}>
        {/* LỚP 1 (SAU): Mu / lòng bàn tay & các ngón gập khuất phía sau vật */}
        {backFingers.map((e) => (
          <FingerRender key={e.key} chain={e.chain} skin={skin} outColor={outColor} />
        ))}
        {thumb.layer === 'back' && <FingerRender chain={thumb} skin={skin} outColor={outColor} isThumb />}

        <g>
          <path d={sk.palmPath} fill={skin} stroke={outColor} strokeWidth={PSW} strokeLinejoin="round" />
          {attached && <ellipse cx={0} cy={-1.2} rx={8.5} ry={5.2} fill={skin} />}
          <path d={sk.palmShadePath} fill={skinD} opacity={0.36} />
        </g>

        {/* LỚP 2 (GIỮA): Vật phẩm thật lộ sạch 100% nhãn mặt trước */}
        {hand.prop && sk.propAnchor && (
          <HeldPropView
            prop={hand.prop}
            anchor={sk.propAnchor}
            squeeze={hand.squeeze}
            propScale={hand.propScale}
            side={side}
            productColors={productColors}
            productCutoutUrl={productCutoutUrl}
            productAspect={productAspect}
          />
        )}

        {/* LỚP 3 (TRƯỚC): CHỈ 4 đầu ngón ôm rìa xa + ngón cái kẹp rìa gần (Edge-Wrap Grip) */}
        {frontFingers.map((e) => (
          <FingerRender key={e.key} chain={e.chain} skin={skin} outColor={outColor} contactShadow />
        ))}
        {thumb.layer === 'front' && (
          <FingerRender chain={thumb} skin={skin} outColor={outColor} isThumb contactShadow />
        )}

        {attached && <circle cx={0} cy={-2} r={6.8} fill={skin} />}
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
