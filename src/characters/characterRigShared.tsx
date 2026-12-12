import React from 'react';
import type { Actor } from '../types';
import { computeHandSkeleton, resolveHandPreset } from './HandRig';
import { OpenBookProp, ProductBox, ProductTube } from './Props';
import type { ArmRig, BodyRig, LegRig, PartialRigOverride } from './rigTypes';
import type { SkeletonProfile } from './skeletons';

const RAD = Math.PI / 180;

export const dirVec = (deg: number) => ({ x: -Math.sin(deg * RAD), y: Math.cos(deg * RAD) });

export const normalizeDeg = (d: number) => {
  let a = (((d + 180) % 360) + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
};

export const getArmEndpoint = (
  skel: SkeletonProfile,
  sh: { x: number; y: number },
  arm: ArmRig,
  handOffset = 22,
) => {
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = skel.ua * (arm.uaScale ?? 1);
  const faLen = skel.fa * (arm.faScale ?? 1);
  const d1 = dirVec(arm.s);
  const ex = sx + d1.x * uaLen;
  const ey = sy + d1.y * uaLen;
  const d2 = dirVec(arm.f);
  const wx = ex + d2.x * faLen;
  const wy = ey + d2.y * faLen;
  const d3 = dirVec(arm.f + (arm.w ?? 0));
  const hs = skel.handScale * (arm.handScale ?? 1);
  return {
    sx,
    sy,
    ex,
    ey,
    wx,
    wy,
    px: wx + d3.x * handOffset * hs,
    py: wy + d3.y * handOffset * hs,
  };
};

export const Star: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({
  x,
  y,
  r,
  o,
  color = '#ffe76b',
}) => (
  <path
    d={`M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r} Z`}
    fill={color}
    opacity={o}
  />
);

export const applyHandOverride = (arm: ArmRig, preset?: Actor['handL']): ArmRig =>
  preset ? { ...arm, hand: resolveHandPreset(preset) } : arm;

export const mergeRig = (base: BodyRig, ov?: PartialRigOverride): BodyRig => {
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    L_arm: ov.L_arm
      ? { ...base.L_arm, ...ov.L_arm, hand: ov.L_arm.hand ? { ...base.L_arm.hand, ...ov.L_arm.hand } : base.L_arm.hand }
      : base.L_arm,
    R_arm: ov.R_arm
      ? { ...base.R_arm, ...ov.R_arm, hand: ov.R_arm.hand ? { ...base.R_arm.hand, ...ov.R_arm.hand } : base.R_arm.hand }
      : base.R_arm,
    L_leg: ov.L_leg ? { ...base.L_leg, ...ov.L_leg } : base.L_leg,
    R_leg: ov.R_leg ? { ...base.R_leg, ...ov.R_leg } : base.R_leg,
  };
};

export const computeSoleY = (skel: SkeletonProfile, hipY: number, leg: LegRig): number => {
  const d1 = dirVec(leg.thigh);
  const d2 = dirVec(leg.thigh + leg.knee);
  const tLen = skel.thigh * (leg.thighScale ?? 1);
  const sLen = skel.shin * (leg.shinScale ?? 1);
  const ankleY = hipY + d1.y * tLen + d2.y * sLen;
  return ankleY + skel.shoeH;
};

export const resolveArmLayer = (arm: ArmRig): 'back' | 'overTorso' | 'overHead' => {
  if (arm.lowerLayer && arm.lowerLayer !== 'back') return arm.lowerLayer;
  if (arm.upperLayer === 'front') return 'overTorso';
  return 'back';
};

export const CenterHeldObject: React.FC<{
  skel: SkeletonProfile;
  rig: BodyRig;
  productColors?: [string, string];
  productCutoutUrl?: string;
  productAspect?: number;
}> = ({ skel, rig, productColors, productCutoutUrl, productAspect }) => {
  const ks = skel.bodyType === 'child' ? 0.78 : 1;
  if (rig.propFx === 'centerBox') {
    const floatY = rig.actionProgress ?? 0;
    const aspect = Math.max(0.32, Math.min(1.4, productAspect ?? 0.76));
    const bh = 104;
    const bw = Math.round(bh * aspect);
    return (
      <g transform={`translate(200,${skel.landmarks.chestY + 14 * ks + floatY}) scale(${1.18 * ks})`}>
        {productCutoutUrl ? (
          <image href={productCutoutUrl} x={-bw / 2} y={-bh / 2} width={bw} height={bh} preserveAspectRatio="xMidYMid meet" />
        ) : (
          <ProductBox colors={productColors} size={1} />
        )}
      </g>
    );
  }
  if (rig.propFx === 'openBookCenter') {
    return (
      <g transform={`translate(200,${skel.landmarks.chestY + 18 * ks}) scale(${1.08 * ks})`}>
        <OpenBookProp colors={productColors} size={1} />
      </g>
    );
  }
  return null;
};

export const PropActionFx: React.FC<{
  skel: SkeletonProfile;
  rig: BodyRig;
  f: number;
  shL: { x: number; y: number };
  shR: { x: number; y: number };
  productColors?: [string, string];
  outColor: string;
}> = ({ skel, rig, f, shL, shR, productColors, outColor }) => {
  const fx = rig.propFx;
  if (!fx) return null;
  const lm = skel.landmarks;
  const ks = skel.bodyType === 'child' ? 0.78 : 1;

  if (fx === 'heartPop') {
    const endR = getArmEndpoint(skel, shR, rig.R_arm, 38);
    const lift = (f % 30) * 1.4;
    const op = 0.35 + 0.65 * Math.sin(((f % 30) / 30) * Math.PI);
    return (
      <g transform={`translate(${endR.px},${endR.py - 20 - lift}) scale(${0.85 + op * 0.4})`} opacity={op}>
        <path d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" stroke="#ffffff" strokeWidth={2.8} />
      </g>
    );
  }

  if (fx === 'overheadHeart') {
    const pulse = 1 + Math.sin(f / 5) * 0.12;
    const heartY = skel.bodyType === 'child' ? lm.chinY + 26 : lm.crownY - 26;
    return (
      <g transform={`translate(200,${heartY}) scale(${1.35 * pulse})`}>
        <path d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" stroke="#ffffff" strokeWidth={2.5} />
      </g>
    );
  }

  if (fx === 'clapSpark') {
    const endL = getArmEndpoint(skel, shL, rig.L_arm, 22);
    const endR = getArmEndpoint(skel, shR, rig.R_arm, 22);
    const cx = (endL.px + endR.px) / 2;
    const cy = (endL.py + endR.py) / 2;
    return (
      <g transform={`translate(${cx},${cy})`}>
        <path d="M-34,-20 A36,36 0 0 0 -34,20 M34,-20 A36,36 0 0 1 34,20" fill="none" stroke="#f59e0b" strokeWidth={4} strokeLinecap="round" />
        <g stroke="#fbbf24" strokeWidth={4} strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + 0.35;
            return <line key={i} x1={Math.cos(a) * 24} y1={Math.sin(a) * 24} x2={Math.cos(a) * 44} y2={Math.sin(a) * 44} />;
          })}
        </g>
      </g>
    );
  }

  if (fx === 'sprayMist') {
    const p = rig.actionProgress ?? 0.7;
    if (p < 0.15) return null;
    const cx = 200 + lm.cheekOffsetX * 0.65;
    const cy = lm.cheekY;
    return (
      <g opacity={0.55 + p * 0.45}>
        <circle cx={cx + 8} cy={cy - 10} r={4} fill="#e0f2fe" stroke="#0284c7" strokeWidth={1.5} />
        <circle cx={cx - 4} cy={cy + 8} r={3.2} fill="#e0f2fe" stroke="#0284c7" strokeWidth={1.4} />
        <circle cx={cx + 16} cy={cy + 12} r={3.6} fill="#e0f2fe" stroke="#0284c7" strokeWidth={1.4} />
        <Star x={cx + 24} y={cy - 22} r={11 + p * 4} o={0.95} color="#38bdf8" />
        <Star x={cx - 12} y={cy - 16} r={9 + p * 3} o={0.85} color="#0284c7" />
      </g>
    );
  }

  if (fx === 'creamDrop') {
    const endL = getArmEndpoint(skel, shL, rig.L_arm, 19);
    return (
      <g transform={`translate(${endL.px + 2},${endL.py - 5})`}>
        <ellipse cx={0} cy={0} rx={11} ry={6} fill="#ffffff" stroke="#0284c7" strokeWidth={2.2} />
        <path d="M-4,-1 Q0,-9 4,-1 Z" fill="#ffffff" />
      </g>
    );
  }

  if (fx === 'creamCheekDabs') {
    return (
      <g fill="#ffffff" stroke="#38bdf8" strokeWidth={1.6}>
        <circle cx={200 - lm.cheekOffsetX * 0.78} cy={lm.cheekY - 4} r={5} />
        <circle cx={200 - lm.cheekOffsetX * 0.62} cy={lm.cheekY + 8} r={3.8} />
        <circle cx={200 + lm.cheekOffsetX * 0.72} cy={lm.cheekY - 6} r={5.2} />
        <circle cx={200 + lm.cheekOffsetX * 0.56} cy={lm.cheekY + 7} r={4} />
      </g>
    );
  }

  if (fx === 'patGlow') {
    const r = 16 + ((f % 20) / 20) * 18;
    const op = 1 - (f % 20) / 20;
    return (
      <g fill="none" stroke="#f472b6" strokeWidth={2.5} opacity={op * 0.85}>
        <circle cx={200 - lm.cheekOffsetX * 0.75} cy={lm.cheekY} r={r} />
        <circle cx={200 + lm.cheekOffsetX * 0.75} cy={lm.cheekY} r={r} />
      </g>
    );
  }

  if (fx === 'shampooFoam') {
    const wob = Math.sin(f / 4) * 3;
    const topY = lm.crownY + 12;
    return (
      <g transform={`translate(200,${topY + wob})`} fill="#ffffff" stroke="#38bdf8" strokeWidth={2.6}>
        <circle cx={-48} cy={14} r={22} />
        <circle cx={-22} cy={-2} r={28} />
        <circle cx={14} cy={-6} r={30} />
        <circle cx={46} cy={12} r={22} />
        <circle cx={-6} cy={14} r={24} stroke="none" />
        <circle cx={24} cy={12} r={22} stroke="none" />
        <circle cx={-66} cy={-16 - (f % 24)} r={6} fill="#e0f2fe" />
        <circle cx={68} cy={-22 - ((f + 12) % 24)} r={7.5} fill="#e0f2fe" />
      </g>
    );
  }

  if (fx === 'scentWaves') {
    const lift = (f % 28) * 0.8;
    return (
      <g transform={`translate(216,${lm.noseY + 18 - lift})`} fill="none" stroke="#f472b6" strokeWidth={3} strokeLinecap="round" opacity={0.82}>
        <path d="M-12,12 Q-18,2 -10,-6 Q-4,-14 -12,-22" />
        <path d="M4,14 Q-2,4 6,-4 Q12,-12 4,-20" stroke="#38bdf8" />
      </g>
    );
  }

  if (fx === 'questionMark') {
    const bobQ = Math.sin(f / 5) * 4;
    return (
      <g transform={`translate(${200 + lm.earOffsetX + 18},${lm.eyeY - 36 + bobQ})`}>
        <path d="M-8,-14 C-8,-24 10,-24 10,-12 C10,-4 0,-3 0,5" fill="none" stroke="#e11d48" strokeWidth={5.5} strokeLinecap="round" />
        <circle cx={0} cy={15} r={3.5} fill="#e11d48" />
      </g>
    );
  }

  if (fx === 'ctaArrows') {
    const endL = getArmEndpoint(skel, shL, rig.L_arm, 38);
    const pulse = 0.65 + 0.35 * Math.sin(f / 4);
    return <Star x={endL.px - 10} y={endL.py + 8} r={11} o={pulse} color="#fde047" />;
  }

  if (fx === 'secretWhisper') {
    return (
      <g transform={`translate(${200 + 68 * ks},${lm.mouthY - 4})`} stroke="#f59e0b" strokeWidth={3.2} fill="none" strokeLinecap="round">
        <path d="M0,-8 A14,14 0 0 1 0,12" />
        <path d="M10,-14 A22,22 0 0 1 10,18" opacity={0.7} />
      </g>
    );
  }

  if (fx === 'jarScoop') {
    const endR = getArmEndpoint(skel, shR, rig.R_arm, 32);
    return <circle cx={endR.px - 4} cy={endR.py + 2} r={5.2} fill="#ffffff" stroke="#0284c7" strokeWidth={1.8} />;
  }

  if (fx === 'pickupPedestal') {
    const p = rig.actionProgress ?? 0;
    const hasPickedUp = Boolean(rig.R_arm.hand.prop);
    const pedX = 200 + skel.shHalfW + 44 * ks;
    const pedTopY = skel.pelvisY + 4 * ks;
    return (
      <g>
        <g transform={`translate(${pedX},${pedTopY}) scale(${ks})`}>
          <ellipse cx={0} cy={4} rx={44} ry={10} fill="#cbd5e1" stroke={outColor} strokeWidth={3} />
          <rect x={-36} y={4} width={72} height={18} rx={4} fill="#f8fafc" stroke={outColor} strokeWidth={3} />
          <ellipse cx={0} cy={2} rx={32} ry={6} fill="#e0f2fe" />
        </g>
        {!hasPickedUp && (
          <g transform={`translate(${pedX},${pedTopY - 52 * ks})`}>
            <ProductTube colors={productColors} size={1.04 * ks} />
          </g>
        )}
        {p > 0.3 && p < 0.52 && (
          <circle
            cx={pedX}
            cy={pedTopY - 52 * ks}
            r={28 + (p - 0.3) * 110}
            fill="none"
            stroke="#0284c7"
            strokeWidth={3.2}
            opacity={1 - (p - 0.3) / 0.22}
          />
        )}
      </g>
    );
  }

  if (fx === 'serumDrop') {
    const p = rig.actionProgress ?? 0.5;
    const endR = getArmEndpoint(skel, shR, rig.R_arm, 34);
    return <circle cx={endR.px} cy={endR.py + 8 + p * 18} r={4.2} fill="#bae6fd" stroke="#0284c7" strokeWidth={1.6} />;
  }

  return null;
};

export const isArmShoulderTucked = (arm: ArmRig, side: 1 | -1, layer: 'back' | 'overTorso' | 'overHead') => {
  if (layer === 'back') return true;
  const outwardAngle = -side * normalizeDeg(arm.s);
  return outwardAngle >= 18;
};

export const isPointOutOfRange = (arm: ArmRig, side: 1 | -1) =>
  Boolean(computeHandSkeleton(arm.hand, side, arm.f + (arm.w ?? 0)).isGrasp);
