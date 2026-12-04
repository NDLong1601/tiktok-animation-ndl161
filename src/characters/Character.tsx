import React from 'react';
import type { Actor, ArtStyle, CharDef, Expr, Pose } from '../types';
import { H, W, shade, springPop } from '../util';
import {
  ART_STYLE_MAP,
  type ArtStyleConfig,
  resolveCompleteCharDef,
} from './AppearanceCatalog';
import {
  getSleeveDescriptor,
  ModernLegView,
  PelvisBottomView,
  type SleeveDescriptor,
  TorsoClothingView,
} from './ClothingView';
import {
  EarAndHeadAccessoryView,
  FaceFeaturesView,
  getFaceContourPath,
  HairBackView,
  HairFrontView,
  HairTopAccessoryView,
  ModernBrowsView,
  ModernEyeView,
  ModernMouthView,
} from './HairAndFaceView';
import { computeHandSkeleton, HandRig, resolveHandPreset } from './HandRig';
import { solvePose } from './PoseLibrary';
import { OpenBookProp, ProductBox, ProductTube } from './Props';
import type { ArmRig, BodyRig, LegRig, PartialRigOverride } from './rigTypes';
import {
  FEET,
  getHipAnchorsFor,
  getShoulderAnchorsFor,
  resolveCharacterSkeleton,
  type SkeletonProfile,
} from './skeletons';

const LW = 400;
const RAD = Math.PI / 180;

export { FEET };

export const dirVec = (deg: number) => ({ x: -Math.sin(deg * RAD), y: Math.cos(deg * RAD) });

const normalizeDeg = (d: number) => {
  let a = (((d + 180) % 360) + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
};

const getArmEndpoint = (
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

const Star: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({
  x,
  y,
  r,
  o,
  color = '#fffbe0',
}) => (
  <path
    transform={`translate(${x},${y}) scale(${r / 10})`}
    d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10 Z"
    fill={color}
    opacity={o}
  />
);

// ---------------- Cánh Tay Co Giãn Linh Hoạt + Hỗ Trợ 6 Kiểu Tay Áo + Khối Cơ Bắp ----------------
const ArmUpperSleeve: React.FC<{
  skel: SkeletonProfile;
  sh: { x: number; y: number };
  arm: ArmRig;
  sleeve: SleeveDescriptor;
  skin: string;
  side: 1 | -1;
  inFrontOfTorso?: boolean;
  art: ArtStyleConfig;
}> = ({ skel, sh, arm, sleeve, skin, side, inFrontOfTorso, art }) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const lt = skel.limbThickness;
  const bulk = skel.upperArmBulk;
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = skel.ua * (arm.uaScale ?? 1);
  const skinD = shade(skin, -22);

  const rShoulder = 14.5 * lt * (0.65 + bulk * 0.35);
  const rElbow = 12.2 * lt * (0.75 + bulk * 0.25);
  // Đường cong chuột bắp tay cho dáng cơ bắp / lực sĩ
  const bicepPeak = skel.muscleTone > 0.45 ? skel.muscleTone * 6.5 * lt : 0;

  const upperSkinShape =
    bicepPeak > 1
      ? `M${-rShoulder},0 A${rShoulder},${rShoulder} 0 0 1 ${rShoulder},0 Q${rShoulder + bicepPeak},${uaLen * 0.48} ${rElbow},${uaLen} A${rElbow},${rElbow} 0 0 1 ${-rElbow},${uaLen} Q${-rShoulder - bicepPeak * 0.6},${uaLen * 0.48} ${-rShoulder},0 Z`
      : `M${-rShoulder},0 A${rShoulder},${rShoulder} 0 0 1 ${rShoulder},0 L${rElbow},${uaLen} A${rElbow},${rElbow} 0 0 1 ${-rElbow},${uaLen} Z`;

  const slW = 19.5 * lt * (0.7 + bulk * 0.3);
  const slCol = sleeve.upperColor;
  const slDark = shade(slCol, -26);

  if (sleeve.kind === 'sleeveless') {
    return (
      <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
        <path d={upperSkinShape} fill={out} stroke={out} strokeWidth={sw * 2} strokeLinejoin="round" />
        <path d={upperSkinShape} fill={skin} />
        <line x1={side * (rShoulder - 4)} y1={8} x2={side * (rElbow - 4)} y2={uaLen - 8} stroke={skinD} strokeWidth={4 * lt} strokeLinecap="round" opacity={0.42} />
        {skel.muscleTone > 0.5 && (
          <path
            d={`M${-side * 3},${uaLen * 0.24} Q${-side * (rShoulder * 0.65)},${uaLen * 0.48} ${-side * 2},${uaLen * 0.72}`}
            fill="none"
            stroke={skinD}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.68}
          />
        )}
      </g>
    );
  }

  if (sleeve.kind === 'long' || sleeve.kind === 'threeQuarter') {
    const longShape = `M${-slW * 0.92},0 A${slW * 0.92},${slW * 0.92} 0 0 1 ${slW * 0.92},0 L${rElbow + 2.5},${uaLen} A${rElbow + 2.5},${rElbow + 2.5} 0 0 1 ${-rElbow - 2.5},${uaLen} Z`;
    return (
      <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
        <path d={longShape} fill={out} stroke={out} strokeWidth={sw * 2} strokeLinejoin="round" />
        <path d={longShape} fill={slCol} />
        {inFrontOfTorso && <circle cx={-side * 8 * lt} cy={-2} r={13 * lt} fill={slCol} />}
        <line x1={side * (slW * 0.55)} y1={4} x2={side * (rElbow - 2)} y2={uaLen - 6} stroke={slDark} strokeWidth={4.5 * lt} strokeLinecap="round" opacity={0.44} />
      </g>
    );
  }

  const sleeveLen = Math.min(44 * lt, uaLen * 0.56);
  const startY = sleeve.kind === 'offShoulder' ? Math.min(18, uaLen * 0.22) : -7;

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <path d={upperSkinShape} fill={out} stroke={out} strokeWidth={sw * 2} strokeLinejoin="round" />
      <path d={upperSkinShape} fill={skin} />
      <line x1={side * 6 * lt} y1={sleeveLen - 2} x2={side * 5 * lt} y2={uaLen - 8} stroke={skinD} strokeWidth={4.2 * lt} strokeLinecap="round" opacity={0.42} />
      {sleeve.kind === 'puff' ? (
        <g>
          <ellipse cx={0} cy={sleeveLen * 0.42} rx={slW * 1.18} ry={sleeveLen * 0.62} fill={slCol} stroke={out} strokeWidth={sw} />
          {sleeve.cuffColor && (
            <rect x={-slW * 0.86} y={sleeveLen - 5} width={slW * 1.72} height={6.5} rx={3} fill={sleeve.cuffColor} stroke={out} strokeWidth={2.2} />
          )}
        </g>
      ) : (
        <g>
          <path
            d={
              sleeve.kind === 'offShoulder'
                ? `M${-slW * 0.94},${startY} L${slW * 0.94},${startY} L${slW * 0.88},${sleeveLen + 6} Q0,${sleeveLen + 11} ${-slW * 0.88},${sleeveLen + 6} Z`
                : `M${-slW},-7 C${-slW},-20 ${slW},-20 ${slW},-7 L${slW * 0.9},${sleeveLen} C8,${sleeveLen + 5} -8,${sleeveLen + 5} ${-slW * 0.9},${sleeveLen} Z`
            }
            fill={slCol}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {inFrontOfTorso && sleeve.kind !== 'offShoulder' && <circle cx={-side * 8 * lt} cy={-2} r={13 * lt} fill={slCol} />}
          {sleeve.striped && (
            <line x1={-slW * 0.88} y1={sleeveLen * 0.55} x2={slW * 0.88} y2={sleeveLen * 0.55} stroke={sleeve.cuffColor ?? '#ffffff'} strokeWidth={5} />
          )}
          {sleeve.cuffColor && !sleeve.striped && (
            <path
              d={`M${-slW * 0.9},${sleeveLen - 4} Q0,${sleeveLen + 2} ${slW * 0.9},${sleeveLen - 4}`}
              fill="none"
              stroke={sleeve.cuffColor}
              strokeWidth={5.2}
              strokeLinecap="round"
            />
          )}
          <path d={`M${side * 9 * lt},${startY + 4} L${side * 8.5 * lt},${sleeveLen - 6}`} stroke={slDark} strokeWidth={5 * lt} opacity={0.42} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const ArmForeHand: React.FC<{
  skel: SkeletonProfile;
  sh: { x: number; y: number };
  arm: ArmRig;
  sleeve: SleeveDescriptor;
  skin: string;
  side: 1 | -1;
  productColors?: [string, string];
  bridgeUpperSkin: boolean;
  art: ArtStyleConfig;
}> = ({ skel, sh, arm, sleeve, skin, side, productColors, bridgeUpperSkin, art }) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const lt = skel.limbThickness;
  const bulk = skel.upperArmBulk;
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = skel.ua * (arm.uaScale ?? 1);
  const faLen = skel.fa * (arm.faScale ?? 1);
  const rel = normalizeDeg(arm.f - arm.s);
  const wristRot = arm.w ?? 0;
  const skinD = shade(skin, -22);

  const rElbow = 12.2 * lt * (0.75 + bulk * 0.25);
  const rWrist = 9.2 * lt;
  const foreSkinShape = `M${-rElbow},0 A${rElbow},${rElbow} 0 0 1 ${rElbow},0 L${rWrist},${faLen} A${rWrist},${rWrist} 0 0 1 ${-rWrist},${faLen} Z`;
  const foldSide = rel >= 0 ? -1 : 1;
  const handTotalScale = skel.handScale * (arm.handScale ?? 1);

  const isLong = sleeve.kind === 'long';
  const isThreeQ = sleeve.kind === 'threeQuarter';
  const sleeveEnd =
    sleeve.kind === 'sleeveless'
      ? 6
      : isLong || isThreeQ
        ? uaLen
        : Math.min(44 * lt, uaLen * 0.58);

  const foreCol = sleeve.foreColor;
  const foreDark = shade(foreCol, -24);

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <g transform={`translate(0,${uaLen}) rotate(${rel})`}>
        {isLong ? (
          <g>
            {/* Tay áo dài phủ trọn cẳng tay tới cổ tay */}
            <path
              d={`M${-rElbow - 2.4},0 A${rElbow + 2.4},${rElbow + 2.4} 0 0 1 ${rElbow + 2.4},0 L${rWrist + 2.5},${faLen - 3} L${-rWrist - 2.5},${faLen - 3} Z`}
              fill={out}
              stroke={out}
              strokeWidth={sw * 2}
              strokeLinejoin="round"
            />
            {bridgeUpperSkin && (
              <g transform={`rotate(${-rel})`}>
                <rect x={-rElbow - 2} y={-uaLen * 0.42} width={(rElbow + 2) * 2} height={uaLen * 0.42 + 2} fill={sleeve.upperColor} />
              </g>
            )}
            <circle cx={0} cy={0} r={rElbow + 2.4} fill={foreCol} />
            <path
              d={`M${-rElbow - 2.2},0 L${rElbow + 2.2},0 L${rWrist + 2.2},${faLen - 3} L${-rWrist - 2.2},${faLen - 3} Z`}
              fill={foreCol}
            />
            <line x1={side * (rElbow - 2)} y1={8} x2={side * (rWrist - 1)} y2={faLen - 10} stroke={foreDark} strokeWidth={4 * lt} strokeLinecap="round" opacity={0.44} />
            {sleeve.cuffColor && (
              <rect
                x={-rWrist - 3}
                y={faLen - 10}
                width={(rWrist + 3) * 2}
                height={7.5}
                rx={3}
                fill={sleeve.cuffColor}
                stroke={out}
                strokeWidth={2.2}
              />
            )}
          </g>
        ) : (
          <g>
            <path d={foreSkinShape} fill={out} stroke={out} strokeWidth={sw * 2} strokeLinejoin="round" />
            {bridgeUpperSkin && uaLen > sleeveEnd + 3 && (
              <g transform={`rotate(${-rel})`}>
                <path d={`M${-rElbow - 0.5},${sleeveEnd - uaLen} L${rElbow + 0.5},${sleeveEnd - uaLen} L${rElbow},0 L${-rElbow},0 Z`} fill={skin} />
              </g>
            )}
            <circle cx={0} cy={0} r={rElbow + 0.4} fill={isThreeQ ? foreCol : skin} />
            <path d={foreSkinShape} fill={skin} />
            {/* Đánh hồng nhẹ đầu khuỷu tay tạo sức sống */}
            {!isThreeQ && <ellipse cx={0} cy={2} rx={rElbow * 0.5} ry={3.5} fill={art.blushColor} opacity={0.22} />}
            <line x1={side * 4.5 * lt} y1={9} x2={side * 3.5 * lt} y2={faLen - 7} stroke={skinD} strokeWidth={4 * lt} strokeLinecap="round" opacity={0.42} />

            {/* Tay lửng 3/4 (Cardigan / Áo truyền thống) */}
            {isThreeQ && (
              <g>
                <path
                  d={`M${-rElbow - 2.2},-2 L${rElbow + 2.2},-2 L${rElbow * 0.92},${faLen * 0.55} L${-rElbow * 0.92},${faLen * 0.55} Z`}
                  fill={foreCol}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {sleeve.cuffColor && (
                  <line x1={-rElbow * 0.9} y1={faLen * 0.53} x2={rElbow * 0.9} y2={faLen * 0.53} stroke={sleeve.cuffColor} strokeWidth={4.5} strokeLinecap="round" />
                )}
              </g>
            )}
          </g>
        )}

        {Math.abs(rel) > 34 && (
          <path
            d={`M${foldSide * (rElbow - 0.5)},-3 Q${foldSide * (rElbow - 5)},1 ${foldSide * (rElbow - 1.5)},5`}
            fill="none"
            stroke={out}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.7}
          />
        )}

        <g transform={`translate(0,${faLen}) rotate(${wristRot}) scale(${handTotalScale})`}>
          <HandRig
            hand={arm.hand}
            skin={skin}
            side={side}
            forearmWorldDeg={arm.f + wristRot}
            productColors={productColors}
            showRig={false}
            attached
          />
        </g>
      </g>
    </g>
  );
};

// ---------------- Đạo cụ Trung tâm & Hiệu ứng Tương tác ----------------
const CenterHeldObject: React.FC<{
  skel: SkeletonProfile;
  rig: BodyRig;
  productColors?: [string, string];
}> = ({ skel, rig, productColors }) => {
  const ks = skel.bodyType === 'child' ? 0.78 : 1;
  if (rig.propFx === 'centerBox') {
    const floatY = rig.actionProgress ?? 0;
    return (
      <g transform={`translate(200,${skel.landmarks.chestY + 14 * ks + floatY}) scale(${1.18 * ks})`}>
        <ProductBox colors={productColors} size={1} />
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

const PropActionFx: React.FC<{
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
    const shift = (f % 18) * 1.4;
    return (
      <g transform={`translate(${endL.px - 16 - shift * 0.6},${endL.py + 18 + shift}) rotate(38)`} fill="none" stroke="#ff3b5c" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="-12,-8 0,6 12,-8" />
        <polyline points="-12,6 0,20 12,6" opacity={0.65} />
      </g>
    );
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

  return null;
};

// ---------------- Lớp Phủ Khung Xương Toàn Thân ----------------
const BodyRigOverlay: React.FC<{ skel: SkeletonProfile; rig: BodyRig }> = ({ skel, rig }) => {
  const bt = rig.bodyTurn ?? 0;
  const sh = getShoulderAnchorsFor(skel, bt);
  const hips = getHipAnchorsFor(skel, bt);
  const pelvisPt = { x: 200, y: skel.pelvisY };

  const renderArmSkeleton = (shPt: { x: number; y: number }, arm: ArmRig, side: 1 | -1) => {
    const sx = shPt.x + (arm.shX ?? 0);
    const sy = shPt.y + (arm.shY ?? 0);
    const uaLen = skel.ua * (arm.uaScale ?? 1);
    const faLen = skel.fa * (arm.faScale ?? 1);
    const d1 = dirVec(arm.s);
    const elbow = { x: sx + d1.x * uaLen, y: sy + d1.y * uaLen };
    const d2 = dirVec(arm.f);
    const wrist = { x: elbow.x + d2.x * faLen, y: elbow.y + d2.y * faLen };
    const forearmWorldDeg = arm.f + (arm.w ?? 0);
    const sk = computeHandSkeleton(arm.hand, side, forearmWorldDeg);
    const archPts = sk.knuckleArch.map((p) => `${p.x},${p.y}`).join(' ');
    const hs = skel.handScale * (arm.handScale ?? 1);

    return (
      <g>
        <polyline points={`${sx},${sy} ${elbow.x},${elbow.y} ${wrist.x},${wrist.y}`} fill="none" stroke="#00e5ff" strokeWidth={3} strokeLinecap="round" />
        <circle cx={sx} cy={sy} r={5} fill="#fff" stroke="#00e5ff" strokeWidth={2.2} />
        <circle cx={elbow.x} cy={elbow.y} r={5} fill="#fff" stroke="#00e5ff" strokeWidth={2.2} />
        <g transform={`translate(${wrist.x},${wrist.y}) rotate(${forearmWorldDeg + sk.alignDeg}) scale(${hs})`}>
          <polyline points={archPts} fill="none" stroke="#38bdf8" strokeWidth={1} strokeDasharray="2 2" opacity={0.85} />
          {(['thumb', 'index', 'middle', 'ring', 'pinky'] as const).map((k) => {
            const ch = sk.chains[k];
            const [mc0, mc1] = sk.metacarpals[k];
            const [p0, p1, p2, p3] = ch.pts;
            const col = k === 'thumb' ? '#ffb703' : '#00e5ff';
            return (
              <g key={k}>
                <line x1={mc0.x} y1={mc0.y} x2={mc1.x} y2={mc1.y} stroke="#7dd3fc" strokeWidth={1.2} strokeDasharray="2 2" />
                <polyline points={`${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`} fill="none" stroke={col} strokeWidth={1.8} strokeLinecap="round" />
                {[p0, p1, p2].map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={1.9} fill="#fff" stroke={col} strokeWidth={1.1} />
                ))}
                <circle cx={p3.x} cy={p3.y} r={1.6} fill={col} />
              </g>
            );
          })}
          <circle cx={0} cy={0} r={4} fill="#ff3b5c" stroke="#fff" strokeWidth={1.4} />
        </g>
      </g>
    );
  };

  const renderLegBones = (hip: { x: number; y: number }, leg: LegRig, side: 1 | -1) => {
    const hx = hip.x + (leg.hipX ?? 0);
    const hy = hip.y + (leg.hipY ?? 0);
    const tLen = skel.thigh * (leg.thighScale ?? 1);
    const sLen = skel.shin * (leg.shinScale ?? 1);
    const d1 = dirVec(leg.thigh);
    const knee = { x: hx + d1.x * tLen, y: hy + d1.y * tLen };
    const d2 = dirVec(leg.thigh + leg.knee);
    const ankle = { x: knee.x + d2.x * sLen, y: knee.y + d2.y * sLen };
    const ft = leg.footTurn ?? side * 0.25;
    const dirSign = ft >= 0 ? 1 : -1;
    const toe = { x: ankle.x + dirSign * 22, y: ankle.y + 18 };
    return (
      <g>
        <polyline points={`${hx},${hy} ${knee.x},${knee.y} ${ankle.x},${ankle.y} ${toe.x},${toe.y}`} fill="none" stroke="#38bdf8" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={5} fill="#fff" stroke="#38bdf8" strokeWidth={2.2} />
        <circle cx={knee.x} cy={knee.y} r={5} fill="#fff" stroke="#38bdf8" strokeWidth={2.2} />
        <circle cx={ankle.x} cy={ankle.y} r={4.5} fill="#fff" stroke="#38bdf8" strokeWidth={2} />
        <circle cx={toe.x} cy={toe.y} r={3.6} fill="#38bdf8" stroke="#fff" strokeWidth={1.4} />
      </g>
    );
  };

  const lumbar = { x: 200 + bt * 8, y: (skel.pelvisY + skel.neckBaseY) * 0.52 };

  return (
    <g pointerEvents="none" opacity={0.95}>
      {renderLegBones(hips.L, rig.L_leg, -1)}
      {renderLegBones(hips.R, rig.R_leg, 1)}
      <g transform={`translate(${rig.torsoLeanX ?? 0},0) translate(${pelvisPt.x},${pelvisPt.y}) rotate(${rig.torsoRot}) scale(1,${rig.torsoSquash ?? 1}) translate(${-pelvisPt.x},${-pelvisPt.y})`}>
        <line x1={hips.L.x} y1={hips.L.y} x2={hips.R.x} y2={hips.R.y} stroke="#fb7185" strokeWidth={3.4} strokeLinecap="round" />
        <polyline points={`${pelvisPt.x},${pelvisPt.y} ${lumbar.x},${lumbar.y} ${sh.sternum.x},${sh.sternum.y}`} fill="none" stroke="#fb7185" strokeWidth={3.5} strokeLinecap="round" />
        <polyline
          points={`${sh.L.x + (rig.L_arm.shX ?? 0)},${sh.L.y + (rig.L_arm.shY ?? 0)} ${sh.sternum.x},${sh.sternum.y} ${sh.R.x + (rig.R_arm.shX ?? 0)},${sh.R.y + (rig.R_arm.shY ?? 0)}`}
          fill="none"
          stroke="#fb7185"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={pelvisPt.x} cy={pelvisPt.y} r={5.8} fill="#fff" stroke="#fb7185" strokeWidth={2.4} />
        <circle cx={lumbar.x} cy={lumbar.y} r={4.5} fill="#fff" stroke="#fb7185" strokeWidth={2} />
        <circle cx={sh.sternum.x} cy={sh.sternum.y} r={5} fill="#fff" stroke="#fb7185" strokeWidth={2.2} />

        <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 ${skel.headPivotY})`}>
          <line x1={sh.sternum.x} y1={sh.sternum.y} x2={200 + (rig.faceTurn ?? bt) * 14} y2={skel.landmarks.eyeY} stroke="#f472b6" strokeWidth={2.5} strokeDasharray="4 4" />
          <circle cx={200 + (rig.faceTurn ?? bt) * 14} cy={skel.landmarks.eyeY} r={5} fill="#f472b6" stroke="#fff" strokeWidth={1.5} />
        </g>

        {renderArmSkeleton(sh.L, rig.L_arm, -1)}
        {renderArmSkeleton(sh.R, rig.R_arm, 1)}
      </g>
    </g>
  );
};

const applyHandOverride = (arm: ArmRig, preset?: Actor['handL']): ArmRig =>
  preset ? { ...arm, hand: resolveHandPreset(preset) } : arm;

const mergeRig = (base: BodyRig, ov?: PartialRigOverride): BodyRig => {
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

const computeSoleY = (skel: SkeletonProfile, hipY: number, leg: LegRig): number => {
  const d1 = dirVec(leg.thigh);
  const d2 = dirVec(leg.thigh + leg.knee);
  const tLen = skel.thigh * (leg.thighScale ?? 1);
  const sLen = skel.shin * (leg.shinScale ?? 1);
  const ankleY = hipY + d1.y * tLen + d2.y * sLen;
  return ankleY + skel.shoeH;
};

const resolveArmLayer = (arm: ArmRig): 'back' | 'overTorso' | 'overHead' => {
  if (arm.lowerLayer && arm.lowerLayer !== 'back') return arm.lowerLayer;
  if (arm.upperLayer === 'front') return 'overTorso';
  return 'back';
};

let uidCounter = 0;

export const Character: React.FC<{
  def: CharDef;
  actor: Actor;
  f: number;
  env: number;
  productColors?: [string, string];
  fps?: number;
  skinOpacity?: number;
  shotFrames?: number;
  visualStyle?: ArtStyle;
}> = ({
  def,
  actor,
  f,
  env,
  productColors,
  fps = 30,
  skinOpacity = 1,
  shotFrames,
  visualStyle,
}) => {
  const [uid] = React.useState(() => `c${uidCounter++}`);
  const pose: Pose = actor.pose ?? 'idle';
  const expr: Expr = actor.expr ?? (pose === 'shy' ? 'shy' : 'neutral');
  const scale = actor.scale ?? 1;

  const fullDef = resolveCompleteCharDef(def, visualStyle);
  const art = ART_STYLE_MAP[fullDef.artStyle] ?? ART_STYLE_MAP.webtoon;
  const out = art.lineColor;
  const sw = art.lineWeight;

  // Hỗ trợ biến đổi hình thể trực tiếp trong cảnh (vd: morphFrom: 'maleShort' -> build: 'maleTall')
  let morphProgress: number | undefined;
  if (actor.morphFrom) {
    const raw = shotFrames
      ? Math.min(1, Math.max(0, (f - 4) / Math.max(12, shotFrames - 14)))
      : 0.5 + 0.5 * Math.sin((f / 36) * Math.PI - Math.PI / 2);
    morphProgress = raw * raw * (3 - 2 * raw);
  }

  const skel = resolveCharacterSkeleton(fullDef, {
    overrideBuild: actor.build,
    morphFrom: actor.morphFrom,
    morphProgress,
    actorHeightMod: actor.heightMod,
  });

  const female = fullDef.gender === 'female';
  const isMale = skel.bodyType === 'male';
  const isChild = skel.bodyType === 'child';

  const skin = actor.glow ? shade(fullDef.skin, 12) : fullDef.skin;
  const skinShade = shade(skin, -24);
  const accent = fullDef.shirtAccent ?? shade(fullDef.shirt, 48);
  const accColor = fullDef.accessoryColor ?? (accent === fullDef.shirt ? '#ff6b8b' : accent);
  const pantsColor = fullDef.pants ?? (female ? '#4a5a8c' : '#2c3a57');
  const shoesColor = fullDef.shoes ?? '#e85d5d';
  const sleeve = getSleeveDescriptor(fullDef.topStyle, fullDef.shirt, accent);

  const enter = actor.enter ?? 'pop';
  const sp = springPop(f, fps, 12, 160);
  const enterScale = enter === 'pop' ? 0.86 + 0.14 * sp : 1;
  const squash = enter === 'pop' ? 1 + (1 - sp) * 0.06 : 1;
  const slide = enter === 'left' ? (1 - sp) * -700 : enter === 'right' ? (1 - sp) * 700 : 0;

  const excited =
    pose === 'cheer' ||
    pose === 'wave' ||
    pose === 'jump' ||
    pose === 'run' ||
    pose === 'celebrate' ||
    Boolean(actor.talking);

  let rig = solvePose(pose, f, excited, skel);
  rig = mergeRig(rig, actor.rig);
  rig = {
    ...rig,
    L_arm: applyHandOverride(rig.L_arm, actor.handL),
    R_arm: applyHandOverride(rig.R_arm, actor.handR),
  };

  const bt = rig.bodyTurn ?? 0;
  const ft = rig.faceTurn ?? bt * 0.85;
  const look = actor.look ?? rig.eyeLook ?? ft * 0.6;

  const shAnchors = getShoulderAnchorsFor(skel, bt);
  const hipAnchors = getHipAnchorsFor(skel, bt);
  const pelvisPt = { x: 200, y: skel.pelvisY };

  const soleL = computeSoleY(skel, hipAnchors.L.y + (rig.L_leg.hipY ?? 0), rig.L_leg);
  const soleR = computeSoleY(skel, hipAnchors.R.y + (rig.R_leg.hipY ?? 0), rig.R_leg);
  const maxSole = Math.max(soleL, soleR);
  const groundOffset = rig.airborne ? rig.pelvisY : rig.pelvisY + (FEET - maxSole);
  const airHeight = rig.airborne ? Math.max(0, -rig.pelvisY) : 0;

  const cyc = (f + actor.id.length * 37) % 100;
  const blink = cyc < 2 ? 0.1 : cyc < 4 ? 0.45 : 1;
  const mouthOpen = actor.talking ? env : 0;

  const px = actor.x * W;
  const py = (actor.y ?? 0.88) * H;
  const flip = actor.flip ? -1 : 1;
  const k = scale * 1.1;

  const facePath = getFaceContourPath(fullDef.faceStyle, skel.cheekFullness);
  const faceClip = `face_${uid}`;
  const blushGradId = `blush_${uid}`;

  const legSpread = Math.max(0, Math.abs(rig.L_leg.thigh - rig.R_leg.thigh));
  const skirtFlare = legSpread * 0.55;

  const isShoulderTucked = (arm: ArmRig, side: 1 | -1, layer: 'back' | 'overTorso' | 'overHead') => {
    if (layer === 'back') return true;
    const outwardAngle = -side * normalizeDeg(arm.s);
    return outwardAngle >= 18;
  };

  const armKeys: ('L' | 'R')[] = rig.armOrder === 'RL' ? ['R', 'L'] : ['L', 'R'];

  const renderArmUpperPart = (sideKey: 'L' | 'R', behindTorso: boolean) => {
    const arm = sideKey === 'L' ? rig.L_arm : rig.R_arm;
    const side = sideKey === 'L' ? -1 : 1;
    const layer = resolveArmLayer(arm);
    const tucked = isShoulderTucked(arm, side, layer);
    if (tucked !== behindTorso) return null;
    return (
      <ArmUpperSleeve
        key={`ua-${sideKey}`}
        skel={skel}
        sh={sideKey === 'L' ? shAnchors.L : shAnchors.R}
        arm={arm}
        sleeve={sleeve}
        skin={skin}
        side={side}
        inFrontOfTorso={!tucked}
        art={art}
      />
    );
  };

  const renderArmForePart = (sideKey: 'L' | 'R', targetLayer: 'back' | 'overTorso' | 'overHead') => {
    const arm = sideKey === 'L' ? rig.L_arm : rig.R_arm;
    const side = sideKey === 'L' ? -1 : 1;
    const layer = resolveArmLayer(arm);
    if (layer !== targetLayer) return null;
    const tucked = isShoulderTucked(arm, side, layer);
    return (
      <ArmForeHand
        key={`fa-${sideKey}`}
        skel={skel}
        sh={sideKey === 'L' ? shAnchors.L : shAnchors.R}
        arm={arm}
        sleeve={sleeve}
        skin={skin}
        side={side}
        productColors={productColors}
        bridgeUpperSkin={tucked}
        art={art}
      />
    );
  };

  const legsArr: { key: 'L' | 'R'; hip: { x: number; y: number }; leg: LegRig; side: 1 | -1 }[] = [
    { key: 'L', hip: hipAnchors.L, leg: rig.L_leg, side: -1 },
    { key: 'R', hip: hipAnchors.R, leg: rig.R_leg, side: 1 },
  ];
  const orderedLegs = [
    ...legsArr.filter((l) => l.leg.z === 'back'),
    ...legsArr.filter((l) => l.leg.z !== 'back'),
  ];

  const shadowWidth = Math.round(skel.hipTorsoHalfW * 1.55);
  const shadowScale = Math.max(0.5, 1 - airHeight / 220);

  const torsoCx = 200 + bt * 10;
  const shHalf = skel.chestHalfW * (1 - Math.abs(bt) * 0.18);
  const waistHalf = skel.waistHalfW * (1 - Math.abs(bt) * 0.16);
  const hipHalf = skel.hipTorsoHalfW * (1 - Math.abs(bt) * 0.16);
  const collarCx = 200 + bt * 16;

  const neckHalf = (isMale ? 20.5 : isChild ? 14.5 : 16.5) + skel.trapSlope * 5;
  const fShift = ft * 18;
  const eyeScaleL = ft > 0 ? 1 - ft * 0.1 : 1;
  const eyeScaleR = ft < 0 ? 1 + ft * 0.1 : 1;
  const cheekPush = skel.cheekFullness * 11;

  const blushOpacity =
    (expr === 'shy'
      ? 0.92
      : expr === 'love'
        ? 0.85
        : fullDef.faceStyle === 'dollRosy'
          ? 0.72
          : isChild
            ? 0.62
            : female || actor.glow
              ? 0.48
              : 0.24) * art.blushBoost;

  return (
    <g transform={`translate(${px + slide},${py}) scale(${(k * enterScale * flip) / squash},${k * enterScale * squash}) translate(${-LW / 2},${-FEET})`}>
      <defs>
        <clipPath id={faceClip}>
          <path d={facePath} />
        </clipPath>
        <radialGradient id={blushGradId} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={art.blushColor} stopOpacity={0.85} />
          <stop offset="65%" stopColor={art.blushColor} stopOpacity={0.35} />
          <stop offset="100%" stopColor={art.blushColor} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Bóng đổ mặt sàn tự co giãn theo độ rộng hông từng dáng người */}
      <ellipse
        cx={200 + rig.pelvisX}
        cy={796}
        rx={shadowWidth * shadowScale}
        ry={14.5 * shadowScale}
        fill="#1a1020"
        opacity={0.2 * shadowScale}
      />
      {actor.glow && (
        <circle
          cx={200}
          cy={skel.landmarks.eyeY + 20}
          r={240}
          fill="url(#glowGrad)"
          opacity={0.75 + Math.sin(f / 6) * 0.2}
        />
      )}

      {/* Hiệu ứng tia sáng biến đổi hình thể khi đang cao dần / giảm cân dần */}
      {actor.morphFrom && morphProgress !== undefined && morphProgress > 0.08 && morphProgress < 0.92 && (
        <g opacity={0.65}>
          <Star x={200 - shHalf - 34} y={skel.shoulderY + 20} r={14} o={0.9} color="#fde047" />
          <Star x={200 + shHalf + 34} y={skel.pelvisY - 30} r={16} o={0.9} color="#38bdf8" />
          <Star x={200 + shHalf + 26} y={skel.landmarks.crownY + 10} r={13} o={0.85} color="#f472b6" />
        </g>
      )}

      <g transform={`translate(${rig.pelvisX},${groundOffset}) rotate(${rig.pelvisRot} ${pelvisPt.x} ${pelvisPt.y})`}>
        <g opacity={skinOpacity}>
          {/* 1. Đôi chân & Giày dép 30 kiểu */}
          {orderedLegs.map((item) => (
            <ModernLegView
              key={item.key}
              skel={skel}
              hip={item.hip}
              leg={item.leg}
              bottomStyle={fullDef.bottomStyle}
              legacyBottom={fullDef.bottom}
              female={female}
              pantsColor={pantsColor}
              skin={skin}
              shoesColor={shoesColor}
              shoeStyle={fullDef.shoeStyle}
              side={item.side}
              art={art}
            />
          ))}

          {/* 2. Thân trên */}
          <g transform={`translate(${rig.torsoLeanX ?? 0},0) translate(${pelvisPt.x},${pelvisPt.y}) rotate(${rig.torsoRot}) scale(1,${rig.torsoSquash ?? 1}) translate(${-pelvisPt.x},${-pelvisPt.y})`}>
            {armKeys.map((kSide) => renderArmUpperPart(kSide, true))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'back'))}

            {/* Quần/Váy cạp dưới (nếu mặc áo dài che qua hông như Blouse bác sĩ / Blazer thì vẽ Quần trước Áo; nếu mặc Váy xòe / Yếm thì vẽ Váy đè gọn trên gấu áo!) */}
            {(fullDef.topStyle === 'doctorCoat' || fullDef.topStyle === 'blazerOffice' || fullDef.topStyle === 'hoodie' || fullDef.topStyle === 'cardigan') ? (
              <>
                <PelvisBottomView
                  skel={skel}
                  bottomStyle={fullDef.bottomStyle}
                  legacyBottom={fullDef.bottom}
                  female={female}
                  pantsColor={pantsColor}
                  torsoCx={torsoCx}
                  hipHalf={hipHalf}
                  skirtFlare={skirtFlare}
                  bt={bt}
                  art={art}
                />
                <TorsoClothingView
                  skel={skel}
                  topStyle={fullDef.topStyle}
                  shirt={fullDef.shirt}
                  accent={accent}
                  pantsColor={pantsColor}
                  skin={skin}
                  accessory={fullDef.accessory}
                  torsoCx={torsoCx}
                  collarCx={collarCx}
                  shHalf={shHalf}
                  waistHalf={waistHalf}
                  hipHalf={hipHalf}
                  bt={bt}
                  art={art}
                />
              </>
            ) : (
              <>
                <TorsoClothingView
                  skel={skel}
                  topStyle={fullDef.topStyle}
                  shirt={fullDef.shirt}
                  accent={accent}
                  pantsColor={pantsColor}
                  skin={skin}
                  accessory={fullDef.accessory}
                  torsoCx={torsoCx}
                  collarCx={collarCx}
                  shHalf={shHalf}
                  waistHalf={waistHalf}
                  hipHalf={hipHalf}
                  bt={bt}
                  art={art}
                />
                <PelvisBottomView
                  skel={skel}
                  bottomStyle={fullDef.bottomStyle}
                  legacyBottom={fullDef.bottom}
                  female={female}
                  pantsColor={pantsColor}
                  torsoCx={torsoCx}
                  hipHalf={hipHalf}
                  skirtFlare={skirtFlare}
                  bt={bt}
                  art={art}
                />
              </>
            )}

            {/* 3. Tay lớp trước ngực */}
            {armKeys.map((kSide) => renderArmUpperPart(kSide, false))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overTorso'))}

            {/* 4. Cổ & Đầu */}
            <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 ${skel.headPivotY})`}>
              {/* Cổ & Cơ cầu vai */}
              <path
                d={`M${200 - neckHalf + bt * 8},${skel.headPivotY - 34} L${200 - neckHalf - skel.trapSlope * 10 + bt * 10},${skel.neckBaseY + 10} C${192 + bt * 10},${skel.neckBaseY + 16} ${208 + bt * 10},${skel.neckBaseY + 16} ${200 + neckHalf + skel.trapSlope * 10 + bt * 10},${skel.neckBaseY + 10} L${200 + neckHalf + bt * 8},${skel.headPivotY - 34} Z`}
                fill={skin}
                stroke={out}
                strokeWidth={sw}
              />
              {/* Bóng cằm mềm ấm đổ lên cổ */}
              <path
                d={`M${200 - neckHalf + bt * 8},${skel.headPivotY - 26} C${192 + bt * 8},${skel.headPivotY - 6} ${208 + bt * 8},${skel.headPivotY - 6} ${200 + neckHalf + bt * 8},${skel.headPivotY - 26} L${200 + neckHalf + bt * 9},${skel.headPivotY - 12} C${208 + bt * 9},${skel.headPivotY + 3} ${192 + bt * 9},${skel.headPivotY + 3} ${200 - neckHalf + bt * 9},${skel.headPivotY - 12} Z`}
                fill={art.skinShadowTint}
                opacity={0.55}
              />

              {/* Nhóm Đầu quy chiếu chuẩn xác tới từng pixel */}
              <g transform={`translate(200,${skel.headPivotY}) scale(${skel.headScale}) translate(-200,-358)`}>
                <HairBackView def={fullDef} faceTurn={ft} hairFlow={rig.hairFlow} isChild={isChild} art={art} />

                {/* Đôi tai chi tiết có hốc tai hồng ấm */}
                {ft < 0.55 && (
                  <g transform={`translate(${-cheekPush},0)`}>
                    <path d="M84,216 C62,206 56,244 74,258 C80,263 87,258 89,250 Z" fill={skin} stroke={out} strokeWidth={sw} />
                    <ellipse cx={74} cy={236} rx={5.5} ry={9} fill={art.blushColor} opacity={0.32} />
                    <path d="M72,226 Q79,235 74,245" fill="none" stroke={skinShade} strokeWidth={2.2} strokeLinecap="round" />
                  </g>
                )}
                {ft > -0.55 && (
                  <g transform={`translate(${cheekPush},0)`}>
                    <path d="M316,216 C338,206 344,244 326,258 C320,263 313,258 311,250 Z" fill={skin} stroke={out} strokeWidth={sw} />
                    <ellipse cx={326} cy={236} rx={5.5} ry={9} fill={art.blushColor} opacity={0.32} />
                    <path d="M328,226 Q321,235 326,245" fill="none" stroke={skinShade} strokeWidth={2.2} strokeLinecap="round" />
                  </g>
                )}

                {/* Nền da mặt + Đánh khối ánh sáng ấm áp + Rim-light */}
                <path d={facePath} fill={skin} />
                <g clipPath={`url(#${faceClip})`}>
                  {/* Đánh bóng hồng hào ấm áp bên cạnh má thay vì bóng xám xỉn */}
                  <path
                    d="M286,104 C326,162 332,272 268,336 L352,336 L352,104 Z"
                    fill={art.skinShadowTint}
                    opacity={art.skinShadowOpacity}
                  />
                  {/* Ánh sáng viền Rim-light bắt sáng bên má trái */}
                  <path
                    d="M114,104 C74,162 68,272 132,336 L52,336 L52,104 Z"
                    fill={art.rimLightColor}
                    opacity={art.rimLightOpacity * 0.55}
                  />
                  {/* Đốm sáng gò má căng bóng sứ */}
                  <ellipse cx={126 + fShift * 0.7} cy={258} rx={11} ry={5} fill="#ffffff" opacity={0.32} />
                </g>
                <path d={facePath} fill="none" stroke={out} strokeWidth={sw} strokeLinejoin="round" />

                {/* Má hồng Airbrush lan mềm tự nhiên */}
                <g opacity={Math.min(1, blushOpacity)}>
                  <ellipse
                    cx={118 - cheekPush * 0.4 + fShift * 0.85}
                    cy={272}
                    rx={expr === 'shy' ? 36 : 29}
                    ry={expr === 'shy' ? 20 : 16}
                    fill={`url(#${blushGradId})`}
                  />
                  <ellipse
                    cx={282 + cheekPush * 0.4 + fShift * 0.85}
                    cy={272}
                    rx={expr === 'shy' ? 36 : 29}
                    ry={expr === 'shy' ? 20 : 16}
                    fill={`url(#${blushGradId})`}
                  />
                  {(expr === 'shy' || expr === 'love') && (
                    <path
                      transform={`translate(${fShift * 0.85},0)`}
                      d="M104,272 l8,-9 M116,274 l8,-9 M128,276 l8,-9 M140,277 l7,-8 M264,272 l8,-9 M276,274 l8,-9 M288,276 l8,-9 M300,277 l7,-8"
                      stroke="#e11d48"
                      strokeWidth={2.7}
                      strokeLinecap="round"
                    />
                  )}
                </g>

                {/* Đôi mắt đa tầng 30 kiểu */}
                <ModernEyeView
                  cx={154 + fShift}
                  expr={expr}
                  blink={blink}
                  eyeClose={rig.eyeClose}
                  look={look}
                  skin={skin}
                  eyeColor={fullDef.eyeColor}
                  eyeStyle={fullDef.eyeStyle}
                  female={female}
                  isChild={isChild}
                  side={-1}
                  scaleX={eyeScaleL}
                  uid={uid}
                  art={art}
                />
                <ModernEyeView
                  cx={246 + fShift}
                  expr={expr}
                  blink={blink}
                  eyeClose={rig.eyeClose}
                  look={look}
                  skin={skin}
                  eyeColor={fullDef.eyeColor}
                  eyeStyle={fullDef.eyeStyle}
                  female={female}
                  isChild={isChild}
                  side={1}
                  scaleX={eyeScaleR}
                  uid={uid}
                  art={art}
                />

                {/* Mũi, nốt ruồi, lúm đồng tiền, tàn nhang, râu */}
                <FaceFeaturesView
                  faceStyle={fullDef.faceStyle}
                  skin={skin}
                  hairColor={fullDef.hairColor}
                  fShift={fShift}
                  expr={expr}
                  art={art}
                  cheekFullness={skel.cheekFullness}
                />

                {/* Miệng & Môi */}
                <ModernMouthView
                  expr={expr}
                  open={mouthOpen}
                  cx={200 + fShift}
                  pose={pose}
                  female={female}
                  isChild={isChild}
                  faceStyle={fullDef.faceStyle}
                  lipColor={fullDef.lipColor}
                  outColor={out}
                />

                {/* Phụ kiện Kính, Hoa tai, Băng cá nhân */}
                <EarAndHeadAccessoryView
                  accessory={fullDef.glasses && fullDef.accessory === 'none' ? 'roundGlasses' : fullDef.accessory}
                  accentColor={accColor}
                  fShift={fShift}
                  faceTurn={ft}
                  outColor={out}
                  sw={sw}
                />

                {/* Da bóng dầu / Mụn (trước skincare) */}
                {actor.oily && (
                  <g transform={`translate(${fShift * 0.6},0)`}>
                    <ellipse cx={200} cy={136} rx={34} ry={9} fill="#ffffff" opacity={0.5} />
                    <ellipse cx={204} cy={258} rx={5.5} ry={10} fill="#ffffff" opacity={0.55} />
                    {[
                      [118, 286], [136, 300], [274, 284], [286, 298], [250, 144], [154, 144],
                    ].map(([x, y], i) => (
                      <g key={i}>
                        <circle cx={x} cy={y} r={4 + (i % 2) * 1.4} fill={i % 2 ? '#e05757' : '#a1735c'} opacity={0.88} />
                        <circle cx={x - 1} cy={y - 1} r={1.1} fill="#ffffff" opacity={0.65} />
                      </g>
                    ))}
                  </g>
                )}

                {/* Hạt sáng da căng mướt (sau skincare) */}
                {actor.glow &&
                  [
                    [104, 178, 0], [296, 174, 2], [126, 312, 4], [276, 314, 1], [200, 106, 3],
                  ].map(([x, y, ph], i) => (
                    <Star key={i} x={x} y={y} r={13 + 5 * Math.sin(f / 4 + ph)} o={0.6 + 0.4 * Math.sin(f / 4 + ph)} />
                  ))}

                {/* Mái tóc trước & Chân mày */}
                <HairFrontView def={fullDef} faceTurn={ft} isChild={isChild} art={art} uid={uid} />
                <ModernBrowsView
                  expr={expr}
                  color={shade(fullDef.hairColor, -14)}
                  eyeStyle={fullDef.eyeStyle}
                  isMale={isMale}
                  isChild={isChild}
                  shiftX={fShift}
                />

                {/* Phụ kiện cài tóc, băng đô tai thỏ, mũ */}
                <HairTopAccessoryView accessory={fullDef.accessory} accentColor={accColor} outColor={out} sw={sw} />
              </g>
            </g>

            {/* 5. Vật phẩm cầm 2 tay ở trung tâm ngực */}
            <CenterHeldObject skel={skel} rig={rig} productColors={productColors} />

            {/* 6. Bàn tay & Đạo cụ tiền cảnh */}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overHead'))}

            {/* 7. Hiệu ứng tương tác */}
            <PropActionFx
              skel={skel}
              rig={rig}
              f={f}
              shL={shAnchors.L}
              shR={shAnchors.R}
              productColors={productColors}
              outColor={out}
            />
          </g>
        </g>

        {actor.showRig && <BodyRigOverlay skel={skel} rig={rig} />}
      </g>
    </g>
  );
};

export const CharacterDefs: React.FC = () => (
  <defs>
    <radialGradient id="glowGrad">
      <stop offset="0%" stopColor="#fffbe0" stopOpacity={1} />
      <stop offset="55%" stopColor="#fff3a8" stopOpacity={0.45} />
      <stop offset="100%" stopColor="#fff3a8" stopOpacity={0} />
    </radialGradient>
  </defs>
);
