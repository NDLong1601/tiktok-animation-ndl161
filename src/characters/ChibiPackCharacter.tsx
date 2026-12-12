import React from 'react';
import { staticFile } from 'remotion';
import type { Actor, ArtStyle, CharDef, Expr, Pose } from '../types';
import { H, W, shade, springPop } from '../util';
import { resolveCompleteCharDef } from './AppearanceCatalog';
import {
  applyHandOverride,
  CenterHeldObject,
  computeSoleY,
  isArmShoulderTucked,
  mergeRig,
  normalizeDeg,
  PropActionFx,
  resolveArmLayer,
} from './characterRigShared';
import chibiPacksRaw from './chibiPacksData.json';
import { HandRig } from './HandRig';
import { solvePose } from './PoseLibrary';
import type { ArmRig, LegRig } from './rigTypes';
import {
  FEET,
  getHipAnchorsFor,
  getShoulderAnchorsFor,
  resolveCharacterSkeleton,
} from './skeletons';

const LW = 400;

export interface ChibiPackMeta {
  id: string;
  skinColor: string;
  shirtColor: string;
  inkColor: string;
  head: {
    w: number;
    h: number;
    chinX: number;
    chinY: number;
    faces: {
      happy: string;
      talk: string;
      blink: string;
      react: string;
    };
  };
  torso: { src: string; w: number; h: number };
  ua: { src: string; w: number; h: number };
  fa: { src: string; w: number; h: number };
  leg: { src: string; w: number; h: number };
}

export const CHIBI_PACKS = chibiPacksRaw as Record<string, ChibiPackMeta>;

/**
 * Nhân vật Chibi minh họa AI cắt khớp PNG gắn trực tiếp lên khung xương IK 2.5D + bàn tay kẹp mép sản phẩm.
 */
export const ChibiPackCharacter: React.FC<{
  pack: ChibiPackMeta;
  def: CharDef;
  actor: Actor;
  f: number;
  env: number;
  productColors?: [string, string];
  productCutoutUrl?: string;
  productAspect?: number;
  fps?: number;
  skinOpacity?: number;
  shotFrames?: number;
  visualStyle?: ArtStyle;
}> = ({
  pack,
  def,
  actor,
  f,
  env,
  productColors,
  productCutoutUrl,
  productAspect,
  fps = 30,
  skinOpacity = 1,
  visualStyle,
}) => {
  const effectiveCutoutUrl = actor.useRealProduct === false ? undefined : productCutoutUrl;
  const pose: Pose = actor.pose ?? 'idle';
  const expr: Expr = actor.expr ?? (pose === 'shy' ? 'shy' : 'neutral');
  const scale = actor.scale ?? 1;

  const fullDef = resolveCompleteCharDef(def, visualStyle);
  const skel = resolveCharacterSkeleton(fullDef, {
    overrideBuild: actor.build,
    actorHeightMod: actor.heightMod,
  });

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

  const shAnchors = getShoulderAnchorsFor(skel, bt);
  const hipAnchors = getHipAnchorsFor(skel, bt);
  const pelvisPt = { x: 200, y: skel.pelvisY };

  const soleL = computeSoleY(skel, hipAnchors.L.y + (rig.L_leg.hipY ?? 0), rig.L_leg);
  const soleR = computeSoleY(skel, hipAnchors.R.y + (rig.R_leg.hipY ?? 0), rig.R_leg);
  const maxSole = Math.max(soleL, soleR);
  const groundOffset = rig.airborne ? rig.pelvisY : rig.pelvisY + (FEET - maxSole);
  const airHeight = rig.airborne ? Math.max(0, -rig.pelvisY) : 0;

  // Chọn đầu biểu cảm động theo giọng & chớp mắt tự nhiên
  const cyc = (f + actor.id.length * 37) % 100;
  const isBlinking = cyc < 4;
  const isTalkingOpen = Boolean(actor.talking) && env > 0.16;
  const faceKey: keyof ChibiPackMeta['head']['faces'] = isBlinking
    ? 'blink'
    : isTalkingOpen
      ? 'talk'
      : expr === 'surprised' || expr === 'shy' || expr === 'worried' || expr === 'sad'
        ? 'react'
        : 'happy';

  const px = actor.x * W;
  const py = (actor.y ?? 0.88) * H;
  const flip = actor.flip ? -1 : 1;
  const k = scale * 1.1;

  const skin = actor.glow ? shade(pack.skinColor, 8) : pack.skinColor;
  const ink = pack.inkColor || '#352023';
  const talkBounceY = isTalkingOpen ? 1 + env * 0.024 : 1;
  const talkBounceX = isTalkingOpen ? 1 - env * 0.012 : 1;

  // Tỷ lệ đầu Chibi khớp đúng chiều cao khung xương (~270 đơn vị từ cằm lên đỉnh mũ/tóc)
  const headDrawScale = (272 * skel.headScale) / Math.max(180, pack.head.chinY);
  const hw = pack.head.w * headDrawScale;
  const hh = pack.head.h * headDrawScale;
  const chinOx = -pack.head.chinX * headDrawScale;
  const chinOy = -pack.head.chinY * headDrawScale;

  // Khung áo+váy/quần PNG (bao trọn từ cổ áo xuống dưới hông để che đầu chân)
  const torsoTopY = skel.neckBaseY - 4;
  const torsoBotY = skel.pelvisY + 48;
  const torsoH = torsoBotY - torsoTopY;
  const torsoW = torsoH * (pack.torso.w / pack.torso.h) * 1.06;
  const torsoCx = 200 + bt * 10;

  // Cỡ chân PNG: nối từ khớp hông (trên gối nhẹ nằm dưới gấu váy/quần) tới FEET = 800
  const baseLegSpan = FEET - (skel.pelvisY - 14);
  const baseLegW = baseLegSpan * (pack.leg.w / pack.leg.h) * 1.02;

  const renderPackLeg = (
    hip: { x: number; y: number },
    leg: LegRig,
    side: 1 | -1,
    key: string,
  ) => {
    const hx = 200 + side * Math.max(24, skel.hipHalfW * 1.02) + (leg.hipX ?? 0) + bt * 6;
    const hy = hip.y - 12 + (leg.hipY ?? 0);
    const totalLen = (FEET - hy) * ((leg.thighScale ?? 1) * 0.5 + (leg.shinScale ?? 1) * 0.5);
    const ang = leg.thigh * 0.72 + leg.knee * 0.16;
    const legFlipX = side > 0 ? -1 : 1;
    return (
      <g key={key} transform={`translate(${hx},${hy}) rotate(${ang}) scale(${legFlipX}, 1)`}>
        <image
          href={staticFile(pack.leg.src)}
          x={-baseLegW * 0.5}
          y={-6}
          width={baseLegW}
          height={totalLen + 8}
          preserveAspectRatio="none"
        />
      </g>
    );
  };

  const getPackShoulder = (sideKey: 'L' | 'R', arm: ArmRig) => {
    const side: 1 | -1 = sideKey === 'L' ? -1 : 1;
    return {
      side,
      sx: torsoCx + side * (torsoW * 0.405) + (arm.shX ?? 0),
      sy: torsoTopY + 27 + (arm.shY ?? 0),
    };
  };

  const isSleevelessTorso = pack.id === 'chibi-nam-gym';

  const renderSleeveImage = (uaLen: number, side: 1 | -1) => {
    if (isSleevelessTorso) return null;
    const imgH = Math.min(uaLen * 0.68, 62);
    const imgW = Math.min(46 * skel.limbThickness, imgH * (pack.ua.w / pack.ua.h) * 1.02);
    return (
      <g>
        <g transform={side > 0 ? 'scale(-1, 1)' : undefined}>
          <image
            href={staticFile(pack.ua.src)}
            x={-imgW * 0.5}
            y={-9}
            width={imgW}
            height={imgH}
            preserveAspectRatio="none"
          />
        </g>
        <circle cx={0} cy={4} r={imgW * 0.34} fill={pack.shirtColor} />
      </g>
    );
  };

  const renderArmUpper = (sideKey: 'L' | 'R', behindTorso: boolean) => {
    const arm = sideKey === 'L' ? rig.L_arm : rig.R_arm;
    const { side, sx, sy } = getPackShoulder(sideKey, arm);
    const layer = resolveArmLayer(arm);
    // Chỉ giấu tay áo ra sau lưng khi thực sự xoay cánh tay ra sau sâu; tư thế đứng/chống hông luôn hiện tay áo che kín nách!
    const tucked = isArmShoulderTucked(arm, side, layer) && layer === 'back' && Math.abs(normalizeDeg(arm.s)) < 16;
    if (tucked !== behindTorso) return null;
    if (!behindTorso) return null;

    const uaLen = skel.ua * (arm.uaScale ?? 1);
    return (
      <g key={`pua-${sideKey}`} transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
        {renderSleeveImage(uaLen, side)}
      </g>
    );
  };

  const renderArmFore = (sideKey: 'L' | 'R', targetLayer: 'back' | 'overTorso' | 'overHead') => {
    const arm = sideKey === 'L' ? rig.L_arm : rig.R_arm;
    const { side, sx, sy } = getPackShoulder(sideKey, arm);
    const layer = resolveArmLayer(arm);
    if (layer !== targetLayer) return null;

    const uaLen = skel.ua * (arm.uaScale ?? 1);
    const faLen = skel.fa * (arm.faScale ?? 1);
    const rel = normalizeDeg(arm.f - arm.s);
    const wristRot = arm.w ?? 0;
    const faImgH = faLen + 14;
    const faImgW = Math.max(22, Math.min(31 * skel.limbThickness, faImgH * (pack.fa.w / pack.fa.h) * 1.04));
    const armSkinHalfW = faImgW * 0.35;
    const sleeveEnd = isSleevelessTorso ? 8 : Math.min(uaLen * 0.46, 40);
    const handTotalScale = skel.handScale * (arm.handScale ?? 1);
    const clipId = `fa_clip_${pack.id}_${sideKey}_${Math.round(faImgH)}`;

    return (
      <g key={`pfa-${sideKey}`} transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
        <defs>
          {/* Cắt bỏ vạch viền tròn đỉnh trên cùng của fa.png để nối khuỷu tay hoàn toàn liền khối */}
          <clipPath id={clipId}>
            <rect x={-faImgW} y={2} width={faImgW * 2} height={faImgH} />
          </clipPath>
        </defs>

        {/* 1. Bắp tay bằng da nối mượt từ vai / trong tay áo xuống tới khuỷu */}
        {uaLen > sleeveEnd + 2 && (
          <path
            d={`M${-armSkinHalfW},${sleeveEnd - 6} A${armSkinHalfW},${armSkinHalfW * 0.85} 0 0 1 ${armSkinHalfW},${sleeveEnd - 6} L${armSkinHalfW * 0.94},${uaLen} A${armSkinHalfW * 0.94},${armSkinHalfW * 0.94} 0 0 1 ${-armSkinHalfW * 0.94},${uaLen} Z`}
            fill={skin}
            stroke={ink}
            strokeWidth={2.7}
            strokeLinejoin="round"
          />
        )}

        {/* 2. Cẳng tay PNG (đã cắt mũ đỉnh) & Bàn tay Chibi */}
        <g transform={`translate(0,${uaLen}) rotate(${rel})`}>
          <circle cx={0} cy={0} r={armSkinHalfW * 0.86} fill={skin} />
          <g clipPath={`url(#${clipId})`} transform={side > 0 ? 'scale(-1, 1)' : undefined}>
            <image
              href={staticFile(pack.fa.src)}
              x={-faImgW * 0.5}
              y={-8}
              width={faImgW}
              height={faImgH}
              preserveAspectRatio="none"
            />
          </g>
          <g transform={`translate(0,${faLen}) rotate(${wristRot}) scale(${handTotalScale})`}>
            <HandRig
              hand={arm.hand}
              skin={skin}
              side={side}
              forearmWorldDeg={arm.f + wristRot}
              productColors={productColors}
              productCutoutUrl={effectiveCutoutUrl}
              productAspect={productAspect}
              outColor={ink}
              chibiMitten
              showRig={false}
              attached
            />
          </g>
        </g>

        {/* Che phần tiếp nối đầu trên bắp tay sát khớp vai */}
        {isSleevelessTorso && <circle cx={0} cy={2} r={armSkinHalfW * 0.84} fill={skin} />}

        {/* 3. Tay áo ngắn luôn trùm bên ngoài phần gốc bắp tay & hốc nách */}
        {renderSleeveImage(uaLen, side)}
      </g>
    );
  };

  const armKeys: ('L' | 'R')[] = rig.armOrder === 'RL' ? ['R', 'L'] : ['L', 'R'];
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

  return (
    <g transform={`translate(${px + slide},${py}) scale(${(k * enterScale * flip) / squash},${k * enterScale * squash}) translate(${-LW / 2},${-FEET})`}>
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

      <g transform={`translate(${rig.pelvisX},${groundOffset}) rotate(${rig.pelvisRot} ${pelvisPt.x} ${pelvisPt.y})`}>
        <g opacity={skinOpacity}>
          {/* 1. Hai chân AI PNG */}
          {orderedLegs.map((item) => renderPackLeg(item.hip, item.leg, item.side, item.key))}

          {/* 2. Thân trên & cánh tay */}
          <g transform={`translate(${rig.torsoLeanX ?? 0},0) translate(${pelvisPt.x},${pelvisPt.y}) rotate(${rig.torsoRot}) scale(1,${rig.torsoSquash ?? 1}) translate(${-pelvisPt.x},${-pelvisPt.y})`}>
            {armKeys.map((kSide) => renderArmUpper(kSide, true))}
            {armKeys.map((kSide) => renderArmFore(kSide, 'back'))}

            {/* Thân áo & váy/quần AI PNG */}
            <image
              href={staticFile(pack.torso.src)}
              x={torsoCx - torsoW * 0.5}
              y={torsoTopY}
              width={torsoW}
              height={torsoH}
              preserveAspectRatio="none"
            />

            {armKeys.map((kSide) => renderArmUpper(kSide, false))}
            {armKeys.map((kSide) => renderArmFore(kSide, 'overTorso'))}

            {/* 3. Cổ ngắn xinh chuẩn Chibi & Đầu AI Chibi biểu cảm động */}
            <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 ${skel.headPivotY})`}>
              <rect
                x={200 + bt * 6 - 14}
                y={skel.headPivotY - 6}
                width={28}
                height={Math.max(16, skel.neckBaseY - skel.headPivotY + 18)}
                rx={9}
                fill={skin}
                stroke={ink}
                strokeWidth={2.8}
              />
              <ellipse cx={200 + bt * 6} cy={skel.headPivotY + 5} rx={12} ry={5} fill={shade(skin, -26)} opacity={0.42} />

              <g
                transform={`translate(${200 + ft * 4},${skel.headPivotY + 2}) scale(${talkBounceX},${talkBounceY})`}
              >
                <image
                  href={staticFile(pack.head.faces[faceKey])}
                  x={chinOx}
                  y={chinOy}
                  width={hw}
                  height={hh}
                  preserveAspectRatio="none"
                />

                {actor.oily && (
                  <g opacity={0.55}>
                    <ellipse cx={-28} cy={-95} rx={13} ry={8} fill="#fef08a" />
                    <ellipse cx={30} cy={-78} rx={11} ry={6.5} fill="#fef08a" />
                    <path
                      d={`M56,${-110 + (f % 16)} C52,${-102 + (f % 16)} 52,${-95 + (f % 16)} 57,${-95 + (f % 16)} C62,${-95 + (f % 16)} 62,${-102 + (f % 16)} 56,${-110 + (f % 16)} Z`}
                      fill="#7dd3fc"
                      stroke="#0284c7"
                      strokeWidth={1.8}
                    />
                  </g>
                )}
              </g>
            </g>

            {/* 4. Vật phẩm trung tâm & Bàn tay lớp overHead + FX */}
            <CenterHeldObject
              skel={skel}
              rig={rig}
              productColors={productColors}
              productCutoutUrl={effectiveCutoutUrl}
              productAspect={productAspect}
            />
            {armKeys.map((kSide) => renderArmFore(kSide, 'overHead'))}
            <PropActionFx
              skel={skel}
              rig={rig}
              f={f}
              shL={shAnchors.L}
              shR={shAnchors.R}
              productColors={productColors}
              outColor={ink}
            />
          </g>
        </g>
      </g>
    </g>
  );
};
