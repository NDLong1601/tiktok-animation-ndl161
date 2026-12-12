import React from 'react';
import { ART_STYLE_LIBRARY, resolveCompleteCharDef } from '../characters/AppearanceCatalog';
import { getSleeveDescriptor } from '../characters/ClothingView';
import type { ArtStyle, BenchSpec, CharDef, Spec } from '../types';
import { H, W, clamp, ease, lerp, shade, springPop } from '../util';

const FONT = 'BVP-Vi, BVP-Latin, sans-serif';

const phase = (p: number, a: number, b: number) => ease(clamp((p - a) / Math.max(0.001, b - a)));

const getStyle = (style?: ArtStyle) =>
  ART_STYLE_LIBRARY.find((s) => s.id === style) ?? ART_STYLE_LIBRARY[0];

const StarSpark: React.FC<{ x: number; y: number; r: number; c?: string; o?: number }> = ({
  x,
  y,
  r,
  c = '#fde047',
  o = 1,
}) => (
  <path
    transform={`translate(${x},${y})`}
    d={`M0,${-r} Q0,0 ${r},0 Q0,0 0,${r} Q0,0 ${-r},0 Q0,0 0,${-r} Z`}
    fill={c}
    opacity={o}
  />
);

// ---------------- Mặt bàn / Bồn rửa cận cảnh (Bench Surfaces) ----------------
const BenchBackdrop: React.FC<{ surface: BenchSpec['surface']; tint?: string; f: number; uid: string }> = ({
  surface = 'wood',
  tint,
  f,
  uid,
}) => {
  const topY = 980;
  if (surface === 'sink') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={tint ?? '#e0f2fe'} />
            <stop offset="1" stopColor="#bae6fd" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${uid}-wall)`} />
        {/* Gạch men mờ phía xa */}
        <g stroke="#ffffff" strokeWidth={3} opacity={0.42}>
          {Array.from({ length: 6 }, (_, i) => (
            <line key={'h' + i} x1={0} y1={180 + i * 140} x2={W} y2={180 + i * 140} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={'v' + i} x1={120 + i * 210} y1={0} x2={120 + i * 210} y2={topY} />
          ))}
        </g>
        {/* Bồn sứ trắng cận cảnh */}
        <rect x={0} y={topY} width={W} height={H - topY} fill="#f8fafc" />
        <rect x={0} y={topY} width={W} height={34} fill="#ffffff" stroke="#cbd5e1" strokeWidth={3} />
        <ellipse cx={540} cy={1150} rx={420} ry={125} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth={6} />
        <ellipse cx={540} cy={1162} rx={385} ry={102} fill="#f1f5f9" />
        {/* Vòi nước inox mờ góc trên trái */}
        <path
          d="M 150 980 L 150 845 Q 150 790 210 790 L 285 790 L 285 832"
          fill="none"
          stroke="#94a3b8"
          strokeWidth={28}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 144 980 L 144 845 Q 144 790 206 790 L 280 790"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <circle cx={880 + Math.sin(f / 20) * 8} cy={360} r={85} fill="#ffffff" opacity={0.28} />
      </g>
    );
  }

  if (surface === 'vanity' || surface === 'cool') {
    const bgTop = tint ?? (surface === 'cool' ? '#dbeafe' : '#fce7f3');
    const bgBot = surface === 'cool' ? '#eff6ff' : '#fff1f2';
    const counter = surface === 'cool' ? '#f1f5f9' : '#fffaf5';
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-vbg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={bgTop} />
            <stop offset="1" stopColor={bgBot} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${uid}-vbg)`} />
        <circle cx={210} cy={380} r={140} fill="#ffffff" opacity={0.38} />
        <circle cx={870} cy={460} r={180} fill="#ffffff" opacity={0.3} />
        <rect x={0} y={topY + 30} width={W} height={H - topY} fill={counter} />
        <rect x={0} y={topY + 30} width={W} height={28} fill="#ffffff" />
        <line x1={0} y1={topY + 58} x2={W} y2={topY + 58} stroke="#e2e8f0" strokeWidth={4} />
      </g>
    );
  }

  // Mặc định: Mặt bàn gỗ ấm (wood)
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-wbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint ?? '#fef3c7'} />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${uid}-wbg)`} />
      {/* Cửa sổ ánh nắng mờ hậu cảnh */}
      <g opacity={0.38}>
        <rect x={140} y={210} width={360} height={440} rx={22} fill="#ffffff" />
        <line x1={320} y1={210} x2={320} y2={650} stroke="#fde68a" strokeWidth={14} />
        <line x1={140} y1={430} x2={500} y2={430} stroke="#fde68a" strokeWidth={14} />
      </g>
      {/* Chậu lá mờ góc trái xa */}
      <g opacity={0.55} transform={`translate(910, 990) rotate(${Math.sin(f / 24) * 2})`}>
        <ellipse cx={-28} cy={-120} rx={26} ry={68} fill="#4ade80" transform="rotate(-22 -28 -120)" />
        <ellipse cx={18} cy={-130} rx={26} ry={72} fill="#22c55e" transform="rotate(16 18 -130)" />
        <polygon points="-48,-66 48,-66 36,0 -36,0" fill="#d97757" />
      </g>
      {/* Mặt bàn gỗ ấm */}
      <rect x={0} y={topY + 20} width={W} height={H - topY} fill="#e6b98a" />
      <rect x={0} y={topY + 20} width={W} height={32} fill="#f3cfa4" />
      <line x1={0} y1={topY + 20} x2={W} y2={topY + 20} stroke="#b07d52" strokeWidth={5} />
      <line x1={0} y1={topY + 52} x2={W} y2={topY + 52} stroke="#c89666" strokeWidth={4} />
    </g>
  );
};

// ---------------- Cánh tay áo cong tự nhiên & Hệ bàn tay Edge-Wrap Grip chuẩn giải phẫu ----------------
const SleeveArmIn: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  shirt: string;
  cuff?: string;
  skin: string;
  out: string;
  sw: number;
  width?: number;
  bareArm?: boolean;
}> = ({ fromX, fromY, toX, toY, shirt, cuff, skin, out, sw, width = 102, bareArm = false }) => {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const hw = width / 2;
  const wristR = hw * 0.56;
  const skinD = shade(skin, -20);

  if (bareArm) {
    return (
      <g transform={`translate(${fromX},${fromY}) rotate(${ang})`}>
        <path
          d={`M -24,${-hw * 0.88} C ${len * 0.36},${-hw * 0.92} ${len * 0.72},${-wristR * 1.12} ${len},${-wristR} A ${wristR},${wristR} 0 0 1 ${len},${wristR} C ${len * 0.72},${wristR * 1.16} ${len * 0.36},${hw * 0.96} -24,${hw * 0.88} Z`}
          fill={skin}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path
          d={`M 0,${hw * 0.54} Q ${len * 0.52},${wristR * 0.85} ${len - 8},${wristR * 0.62}`}
          fill="none"
          stroke={skinD}
          strokeWidth={10}
          strokeLinecap="round"
          opacity={0.35}
        />
      </g>
    );
  }

  const wristLen = Math.min(68, Math.max(38, len * 0.22));
  const sleeveEnd = Math.max(24, len - wristLen);
  const cw = hw * 0.76;

  return (
    <g transform={`translate(${fromX},${fromY}) rotate(${ang})`}>
      {/* Cổ tay thon tự nhiên nối liền vào mu/lòng bàn tay */}
      <path
        d={`M ${sleeveEnd - 14},${-cw * 0.76} C ${sleeveEnd + wristLen * 0.45},${-wristR * 1.05} ${len - 6},${-wristR} ${len},${-wristR} A ${wristR},${wristR} 0 0 1 ${len},${wristR} C ${len - 6},${wristR} ${sleeveEnd + wristLen * 0.45},${wristR * 1.08} ${sleeveEnd - 14},${cw * 0.76} Z`}
        fill={skin}
        stroke={out}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d={`M ${sleeveEnd - 6},${wristR * 0.55} L ${len - 4},${wristR * 0.52}`}
        stroke={skinD}
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.34}
      />

      {/* Ống tay áo có độ rủ vải mềm + nếp gấp khuỷu nhẹ (không thẳng đơ như ống nước) */}
      <path
        d={`M -34,${-hw} C ${sleeveEnd * 0.38},${-hw * 0.98} ${sleeveEnd * 0.76},${-cw * 1.08} ${sleeveEnd},${-cw} Q ${sleeveEnd + 9},0 ${sleeveEnd},${cw} C ${sleeveEnd * 0.72},${cw * 1.14} ${sleeveEnd * 0.36},${hw * 1.04} -34,${hw} Z`}
        fill={shirt}
        stroke={out}
        strokeWidth={sw * 1.1}
        strokeLinejoin="round"
      />
      {/* Bóng đổ mặt dưới ống tay áo */}
      <path
        d={`M -12,${hw * 0.62} Q ${sleeveEnd * 0.52},${cw * 0.82} ${sleeveEnd - 10},${cw * 0.66}`}
        fill="none"
        stroke={shade(shirt, -24)}
        strokeWidth={13}
        strokeLinecap="round"
        opacity={0.4}
      />
      {/* Nếp vải mềm gần cổ tay áo */}
      <path
        d={`M ${sleeveEnd - 32},${-cw * 0.35} Q ${sleeveEnd - 22},${cw * 0.1} ${sleeveEnd - 28},${cw * 0.55}`}
        fill="none"
        stroke={shade(shirt, -32)}
        strokeWidth={3.2}
        strokeLinecap="round"
        opacity={0.45}
      />
      {/* Bo cổ tay áo gọn sang */}
      {cuff && (
        <path
          d={`M ${sleeveEnd - 15},${-cw - 1.5} L ${sleeveEnd + 2},${-cw + 1} Q ${sleeveEnd + 9},0 ${sleeveEnd + 2},${cw - 1} L ${sleeveEnd - 15},${cw + 1.5} Q ${sleeveEnd - 9},0 ${sleeveEnd - 15},${-cw - 1.5} Z`}
          fill={cuff}
          stroke={out}
          strokeWidth={sw * 0.92}
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};

export const getMacroProductWidth = (h: number, aspect?: number, hasCutout = true): number => {
  if (!hasCutout) return h * 0.44;
  const a = clamp(aspect ?? 0.43, 0.3, 1.35);
  return h * a;
};

/** Lớp SAU của bàn tay kẹp sản phẩm: mu/lòng bàn tay nằm khuất sau thân chai/tuýp, nối êm vào cổ tay bên phải */
const EdgeWrapMacroBack: React.FC<{
  prodW: number;
  curl?: number;
  skin: string;
  out: string;
  sw: number;
}> = ({ prodW, curl = 1, skin, out, sw }) => {
  const halfW = prodW / 2;
  const openShift = lerp(18, 0, curl);
  const rightWristX = halfW + 26 + openShift * 0.5;
  const leftHiddenX = -Math.min(halfW * 0.52, 54);
  return (
    <g>
      <path
        d={`M ${rightWristX},-24 C ${halfW + 10},-46 ${halfW * 0.3},-52 ${leftHiddenX},-42 L ${leftHiddenX},46 C ${halfW * 0.35},56 ${halfW + 14},48 ${rightWristX},26 C ${rightWristX + 14},10 ${rightWristX + 14},-8 ${rightWristX},-24 Z`}
        fill={skin}
        stroke={out}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d={`M ${leftHiddenX + 8},34 C ${halfW * 0.35},46 ${halfW + 8},40 ${rightWristX - 4},18`}
        fill="none"
        stroke={shade(skin, -22)}
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.38}
      />
    </g>
  );
};

/** Lớp TRƯỚC của bàn tay kẹp sản phẩm:
 *  - Mép trái (-halfW): CHỈ lộ 4 đầu ngón tay thon tròn vòng từ sau ra ôm nhẹ rìa (15%–18% bề ngang)
 *  - Mép phải (+halfW): Ngón cái kẹp đối xứng ở rìa gần
 *  -> Toàn bộ nhãn mặt trước ở giữa LỘ SẠCH 100%!
 */
const EdgeWrapMacroFront: React.FC<{
  prodW: number;
  curl?: number;
  squeeze?: number;
  skin: string;
  out: string;
  sw: number;
}> = ({ prodW, curl = 1, squeeze = 0, skin, out, sw }) => {
  const halfW = prodW / 2;
  const openGap = lerp(22, 0, curl);
  const pressIn = squeeze * 4.5;
  const baseInset = clamp(prodW * 0.16, 17, 26) + pressIn;
  const thumbInset = clamp(prodW * 0.17, 18, 28) + pressIn;
  const nailCol = shade(skin, 28);
  const skinShadow = shade(skin, -24);

  const fingers: { y: number; reach: number; h: number; tilt: number }[] = [
    { y: -44, reach: 0.94, h: 21, tilt: 4 },
    { y: -15, reach: 1.06, h: 22, tilt: 2 },
    { y: 14, reach: 0.98, h: 21, tilt: -1 },
    { y: 41, reach: 0.82, h: 18.5, tilt: -4 },
  ];

  const xLeft = -halfW - openGap;
  const xRight = halfW + openGap * 0.65;
  const thumbTipX = xRight - thumbInset * (0.45 + 0.55 * curl);

  return (
    <g>
      {/* 4 đầu ngón tay ôm gọn mép trái sản phẩm */}
      {fingers.map((fg, idx) => {
        const tipX = xLeft + baseInset * fg.reach * (0.35 + 0.65 * curl);
        const outerX = xLeft - 11;
        const r = fg.h / 2;
        return (
          <g key={idx} transform={`rotate(${fg.tilt} ${xLeft} ${fg.y})`}>
            {/* Bóng tiếp xúc mềm dưới đầu ngón tay trên rìa vật */}
            {curl > 0.5 && (
              <ellipse
                cx={tipX - r * 0.35}
                cy={fg.y + 3}
                rx={r * 1.15}
                ry={r * 0.78}
                fill="#0f172a"
                opacity={0.16 * curl}
              />
            )}
            <path
              d={`M ${outerX},${fg.y - r * 0.92} C ${outerX - 5},${fg.y - r * 0.3} ${outerX - 5},${fg.y + r * 0.4} ${outerX},${fg.y + r * 0.95} L ${tipX - r},${fg.y + r} A ${r},${r} 0 0 0 ${tipX - r},${fg.y - r} Z`}
              fill={skin}
              stroke={out}
              strokeWidth={sw * 0.92}
              strokeLinejoin="round"
            />
            <path
              d={`M ${outerX + 3},${fg.y + r * 0.58} L ${tipX - r * 1.1},${fg.y + r * 0.62}`}
              stroke={skinShadow}
              strokeWidth={3.6}
              strokeLinecap="round"
              opacity={0.38}
            />
            {/* Ánh móng tay tinh tế */}
            <ellipse
              cx={tipX - r * 0.72}
              cy={fg.y - r * 0.08}
              rx={r * 0.52}
              ry={r * 0.58}
              fill={nailCol}
              stroke={shade(skin, -30)}
              strokeWidth={1.1}
              opacity={0.68}
            />
          </g>
        );
      })}

      {/* Ngón cái kẹp đối xứng ở mép phải sản phẩm (nối liền với bầu cái cổ tay) */}
      <g>
        {curl > 0.5 && (
          <ellipse
            cx={thumbTipX + 9}
            cy={-6}
            rx={14}
            ry={10}
            fill="#0f172a"
            opacity={0.16 * curl}
          />
        )}
        <path
          d={`M ${xRight + 22},14 C ${xRight + 16},-8 ${xRight + 6},-24 ${thumbTipX + 12},-24 C ${thumbTipX - 4},-24 ${thumbTipX - 5},-2 ${thumbTipX + 10},3 C ${xRight + 2},6 ${xRight + 8},20 ${xRight + 18},26`}
          fill={skin}
          stroke={out}
          strokeWidth={sw * 0.94}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse
          cx={thumbTipX + 7}
          cy={-11}
          rx={6.5}
          ry={5.2}
          transform={`rotate(-14 ${thumbTipX + 7} -11)`}
          fill={nailCol}
          stroke={shade(skin, -30)}
          strokeWidth={1.1}
          opacity={0.65}
        />
      </g>
    </g>
  );
};

/** Bàn tay kẹp góc mỏng tự nhiên (dùng cho bông tẩy trang, giấy thấm dầu, thẻ mác giá) */
const MacroCornerPinchHand: React.FC<{
  x: number;
  y: number;
  rot?: number;
  skin: string;
  out: string;
  sw: number;
  s?: number;
}> = ({ x, y, rot = 0, skin, out, sw, s = 1 }) => {
  const nailCol = shade(skin, 28);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {/* Phần mu bàn tay + các ngón sau khép mềm */}
      <path
        d="M 10,-28 C 36,-32 58,-18 62,8 C 64,28 46,42 20,38 L -6,26 C -14,16 -12,-18 10,-28 Z"
        fill={skin}
        stroke={out}
        strokeWidth={sw * 0.95}
        strokeLinejoin="round"
      />
      {/* Ngón trỏ + ngón cái kẹp nhẹ mép ngoài đạo cụ */}
      <path
        d="M 18,-18 C -4,-22 -26,-16 -30,-4 C -33,7 -18,13 4,10 L 24,8"
        fill={skin}
        stroke={out}
        strokeWidth={sw * 0.92}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx={-19} cy={-3} rx={6.5} ry={4.8} fill={nailCol} opacity={0.7} />
    </g>
  );
};

/** Bàn tay cầm bút tích lịch chuẩn tư thế viết (Tripod Pen Grip) */
const MacroPenHand: React.FC<{
  x: number;
  y: number;
  skin: string;
  out: string;
  sw: number;
}> = ({ x, y, skin, out, sw }) => {
  const nailCol = shade(skin, 28);
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Các ngón đỡ phía dưới thân bút */}
      <path
        d="M 38,-6 C 64,-10 86,4 86,26 C 84,44 60,52 36,44 C 18,38 14,18 24,6 Z"
        fill={shade(skin, -10)}
        stroke={out}
        strokeWidth={sw * 0.9}
        strokeLinejoin="round"
      />
      {/* Cây bút dạ đỏ nằm giữa ngón cái & ngón trỏ */}
      <g transform="rotate(-24)">
        <rect x={-56} y={-10} width={132} height={20} rx={9} fill="#ef4444" stroke={out} strokeWidth={4} />
        <rect x={48} y={-10} width={28} height={20} rx={6} fill="#fca5a5" stroke={out} strokeWidth={3.5} />
        <polygon points="-72,0 -52,-9 -52,9" fill="#1e293b" stroke={out} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      {/* Ngón trỏ và ngón cái kẹp thân bút từ phía trên */}
      <path
        d="M 68,-18 C 44,-28 14,-24 -8,-10 C -16,-4 -12,8 0,8 C 18,8 36,2 54,4"
        fill={skin}
        stroke={out}
        strokeWidth={sw * 0.92}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 56,8 C 34,12 12,14 -2,8 C -10,4 -6,-6 6,-4 C 22,-2 40,-2 58,2"
        fill={skin}
        stroke={out}
        strokeWidth={sw * 0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx={-3} cy={-2} rx={5.5} ry={4} fill={nailCol} opacity={0.7} />
    </g>
  );
};

const ProductObject: React.FC<{
  cutoutUrl?: string;
  aspect?: number;
  colors: [string, string];
  name: string;
  h?: number;
  out: string;
}> = ({ cutoutUrl, aspect, colors, name, h = 390, out }) => {
  if (cutoutUrl) {
    const w = getMacroProductWidth(h, aspect, true);
    return (
      <image
        href={cutoutUrl}
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }
  const w = h * 0.44;
  return (
    <g>
      <path
        d={`M ${-w * 0.54},${-h * 0.46} L ${w * 0.54},${-h * 0.46} L ${w * 0.42},${h * 0.34} L ${-w * 0.42},${h * 0.34} Z`}
        fill={colors[0]}
        stroke={out}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <rect x={-w * 0.32} y={h * 0.34} width={w * 0.64} height={h * 0.12} rx={10} fill={colors[1]} stroke={out} strokeWidth={5} />
      <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#ffffff">
        {name.slice(0, 10)}
      </text>
    </g>
  );
};

// ---------------- Component chính: BenchScene (8 thao tác Show, Don't Tell) ----------------
export const BenchScene: React.FC<{
  spec: Spec;
  bench: BenchSpec;
  productCutoutUrl?: string;
  f: number;
  n: number;
  tint?: string;
  uid: string;
}> = ({ spec, bench, productCutoutUrl, f, n, tint, uid }) => {
  const p = clamp(f / Math.max(1, n - 1));
  const charIds = Object.keys(spec.characters);
  const rawDef: CharDef | undefined =
    (bench.actorId ? spec.characters[bench.actorId] : undefined) ??
    (charIds.length ? spec.characters[charIds[0]] : undefined);
  const fullDef = rawDef ? resolveCompleteCharDef(rawDef, spec.visualStyle) : undefined;

  const art = getStyle(spec.visualStyle ?? fullDef?.artStyle);
  const skin = fullDef?.skin ?? '#f6cbae';
  const baseShirt = fullDef?.shirt ?? '#38bdf8';
  const baseAccent = fullDef?.shirtAccent ?? '#ffffff';
  const sleeveDesc = fullDef ? getSleeveDescriptor(fullDef.topStyle, baseShirt, baseAccent) : undefined;
  const shirt = sleeveDesc?.foreColor ?? baseShirt;
  const cuff = sleeveDesc?.cuffColor ?? baseAccent;
  const bareArm = sleeveDesc ? sleeveDesc.kind === 'sleeveless' || sleeveDesc.kind === 'short' || sleeveDesc.kind === 'offShoulder' : false;

  const out = art.lineColor;
  const sw = Math.max(3.6, art.lineWeight * 1.18);
  const pCols: [string, string] = spec.productColors ?? ['#38bdf8', '#e0f2fe'];
  const pName = spec.productName ?? 'PRODUCT';
  const prodAspect = spec.productAspect;

  const autoSurface: BenchSpec['surface'] =
    bench.surface ??
    (bench.action === 'squeezeFoam'
      ? 'sink'
      : bench.action === 'wipeClean' || bench.action === 'moistureTouch' || bench.action === 'oilBlot'
        ? 'vanity'
        : bench.action === 'pourFilter'
          ? 'cool'
          : 'wood');

  return (
    <g>
      <BenchBackdrop surface={autoSurface} tint={tint} f={f} uid={uid} />

      {/* 1. PICKUP: Bàn tay vươn tới kẹp đúng hai mép sản phẩm thật trên bàn và nhấc lên đón sáng (nhãn trước lộ sạch 100%!) */}
      {bench.action === 'pickup' && (() => {
        const reach = phase(p, 0.04, 0.36);
        const lift = phase(p, 0.4, 0.86);
        const curl = phase(p, 0.24, 0.42);
        const held = p >= 0.36;
        const baseX = 485;
        const baseY = 825;
        const prodH = 420;
        const prodW = getMacroProductWidth(prodH, prodAspect, Boolean(productCutoutUrl));
        const prodX = held ? lerp(baseX, 500, lift) : baseX;
        const prodY = held ? lerp(baseY, 690, lift) : baseY;
        const prodRot = held ? lerp(0, -7, lift) : 0;

        const gripX = held ? prodX : lerp(820, baseX, reach);
        const gripY = held ? prodY + 12 : lerp(1180, baseY + 12, reach);
        const wristAnchorX = gripX + prodW * 0.5 + 28;
        const wristAnchorY = gripY + 8;

        return (
          <g>
            {/* Bóng đổ tiếp xúc mặt bàn (mờ dần khi nhấc lên) */}
            <ellipse
              cx={baseX}
              cy={1032}
              rx={lerp(112, 74, lift)}
              ry={lerp(21, 12, lift)}
              fill="#1e293b"
              opacity={lerp(0.24, 0.09, lift)}
            />
            <SleeveArmIn
              fromX={1040}
              fromY={1310}
              toX={wristAnchorX}
              toY={wristAnchorY}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              bareArm={bareArm}
            />
            {/* Lớp 1 (Sau): Mu/lòng bàn tay đỡ phía sau sản phẩm */}
            <g transform={`translate(${gripX},${gripY}) rotate(${prodRot})`}>
              <EdgeWrapMacroBack prodW={prodW} curl={curl} skin={skin} out={out} sw={sw} />
            </g>
            {/* Lớp 2 (Giữa): Ảnh sản phẩm thật lộ sạch 100% mặt nhãn */}
            <g transform={`translate(${prodX},${prodY}) rotate(${prodRot})`}>
              <ProductObject cutoutUrl={productCutoutUrl} aspect={prodAspect} colors={pCols} name={pName} h={prodH} out={out} />
            </g>
            {/* Lớp 3 (Trước): Chỉ các đầu ngón tay ôm mép trái + ngón cái kẹp mép phải */}
            <g transform={`translate(${gripX},${gripY}) rotate(${prodRot})`}>
              <EdgeWrapMacroFront prodW={prodW} curl={curl} skin={skin} out={out} sw={sw} />
            </g>
            {lift > 0.25 && (
              <g opacity={clamp((lift - 0.25) * 2)}>
                <StarSpark x={prodX - prodW * 0.5 - 65} y={prodY - 150} r={28} c="#fde047" />
                <StarSpark x={prodX + prodW * 0.5 + 70} y={prodY - 95} r={22} c="#ffffff" />
                <StarSpark x={prodX - prodW * 0.5 - 48} y={prodY + 80} r={18} c="#38bdf8" />
              </g>
            )}
          </g>
        );
      })()}

      {/* 2. SQUEEZE FOAM: Bóp hai bên mép tuýp thật tạo khối bọt trắng bông xốp nở đầy lòng bàn tay */}
      {bench.action === 'squeezeFoam' && (() => {
        const sq = phase(p, 0.05, 0.36);
        const whip = phase(p, 0.24, 0.9);
        const tubeX = 620 + Math.sin(p * Math.PI * 2) * 7;
        const tubeY = lerp(520, 560, sq) - whip * 24;
        const tubeRot = -20;
        const prodH = 340;
        const prodW = getMacroProductWidth(prodH, prodAspect, Boolean(productCutoutUrl));
        const squeezedW = prodW * (1 - sq * 0.05);
        const palmX = 462;
        const palmY = 988;

        // Toạ độ cổ tay sau khi xoay -20 độ quanh tâm tuýp
        const rad = (tubeRot * Math.PI) / 180;
        const localWristX = squeezedW * 0.5 + 26;
        const localWristY = -4;
        const worldWristX = tubeX + localWristX * Math.cos(rad) - localWristY * Math.sin(rad);
        const worldWristY = tubeY + localWristX * Math.sin(rad) + localWristY * Math.cos(rad);

        return (
          <g>
            {/* Tay trái ngửa khum lòng bàn tay hứng bọt tự nhiên */}
            <SleeveArmIn
              fromX={35}
              fromY={1355}
              toX={palmX - 78}
              toY={palmY + 26}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              width={98}
              bareArm={bareArm}
            />
            <g transform={`translate(${palmX},${palmY})`}>
              {/* Ngón cái khum nhẹ phía trên cổ tay */}
              <path
                d="M -92,14 C -84,-16 -52,-30 -20,-24 C -4,-20 -2,-6 -18,2 L -68,18 Z"
                fill={shade(skin, -8)}
                stroke={out}
                strokeWidth={sw * 0.92}
                strokeLinejoin="round"
              />
              {/* Lòng bàn tay + các ngón duỗi mềm hứng bọt */}
              <path
                d="M -98,18 C -72,-12 -8,-18 78,-10 C 118,-6 142,8 136,24 C 128,42 86,52 24,54 C -36,56 -82,44 -98,18 Z"
                fill={skin}
                stroke={out}
                strokeWidth={sw}
                strokeLinejoin="round"
              />
              <path
                d="M -68,36 Q 16,46 108,28"
                fill="none"
                stroke={shade(skin, -22)}
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.35}
              />
            </g>

            {/* Dải kem chảy từ đầu nắp tuýp xuống lòng bàn tay */}
            {sq > 0.08 && whip < 0.58 && (
              <path
                d={`M ${tubeX + 54},${tubeY + 152} Q ${palmX + 38},${lerp(tubeY + 175, palmY - 42, sq)} ${palmX + 14},${lerp(tubeY + 185, palmY - 18, sq)}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={22 * (1 - whip * 0.68)}
                strokeLinecap="round"
              />
            )}

            {/* Khối bọt bông mịn nở phồng 0 -> 1 ngay trong lòng bàn tay */}
            {whip > 0.02 && (
              <g transform={`translate(${palmX + 14},${palmY - 28}) scale(${lerp(0.18, 1.08, whip)})`}>
                {[
                  [-86, 16, 44],
                  [-46, -12, 54],
                  [6, -26, 62],
                  [58, -10, 52],
                  [92, 18, 42],
                  [-62, 26, 42],
                  [-14, 18, 56],
                  [42, 22, 48],
                  [-24, -52, 46],
                  [28, -50, 44],
                  [0, -72, 36],
                ].map(([cx, cy, r], i) => (
                  <circle
                    key={i}
                    cx={cx + Math.sin(f / 5 + i) * 3}
                    cy={cy + Math.cos(f / 6 + i) * 3}
                    r={r}
                    fill="#ffffff"
                    stroke="#bae6fd"
                    strokeWidth={4}
                  />
                ))}
                <ellipse cx={4} cy={4} rx={86} ry={42} fill="#ffffff" />
                <ellipse cx={-22} cy={-42} rx={22} ry={11} fill="#e0f2fe" opacity={0.65} />
                <StarSpark x={-95} y={-68} r={20} c="#fde047" o={whip} />
                <StarSpark x={102} y={-54} r={24} c="#38bdf8" o={whip} />
              </g>
            )}

            {/* Tay phải cầm tuýp bằng Edge-Wrap Grip: mu bàn tay ở mặt sau, chỉ đầu ngón bóp 2 rìa, mặt chữ trước sạch 100%! */}
            <SleeveArmIn
              fromX={1065}
              fromY={790}
              toX={worldWristX}
              toY={worldWristY}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              width={96}
              bareArm={bareArm}
            />
            <g transform={`translate(${tubeX},${tubeY}) rotate(${tubeRot})`}>
              <EdgeWrapMacroBack prodW={squeezedW} curl={1} skin={skin} out={out} sw={sw} />
              <g transform={`scale(${1 - sq * 0.05}, ${1 + sq * 0.03})`}>
                <ProductObject cutoutUrl={productCutoutUrl} aspect={prodAspect} colors={pCols} name={pName} h={prodH} out={out} />
              </g>
              <EdgeWrapMacroFront prodW={squeezedW} curl={1} squeeze={sq} skin={skin} out={out} sw={sw} />
            </g>
          </g>
        );
      })()}

      {/* 3. WIPE CLEAN: Bông lau tới đâu lớp trang điểm & dầu bẩn biến mất tới đó */}
      {bench.action === 'wipeClean' && (() => {
        const wipe = phase(p, 0.1, 0.86);
        const wipeX = lerp(215, 865, wipe);
        const armPath =
          'M -60 760 Q 320 735 560 742 Q 810 748 965 765 Q 1015 785 1015 845 Q 1015 912 955 928 Q 740 950 520 946 L -60 968 Z';

        return (
          <g>
            <defs>
              <clipPath id={`${uid}-dirty`}>
                <rect x={wipeX} y={690} width={Math.max(0, 1020 - wipeX)} height={310} />
              </clipPath>
              <clipPath id={`${uid}-clean`}>
                <rect x={140} y={690} width={Math.max(0, wipeX - 140)} height={310} />
              </clipPath>
            </defs>

            <ellipse cx={520} cy={988} rx={440} ry={28} fill="#1e293b" opacity={0.18} />

            <path d={armPath} fill={skin} stroke={out} strokeWidth={sw * 1.25} strokeLinejoin="round" />
            <path d="M 80 922 Q 490 932 925 908" fill="none" stroke={shade(skin, -20)} strokeWidth={14} strokeLinecap="round" opacity={0.38} />

            <g clipPath={`url(#${uid}-dirty)`}>
              <ellipse cx={410} cy={842} rx={92} ry={46} fill="#fb7185" opacity={0.48} transform="rotate(-8 410 842)" />
              <path d="M 545 805 Q 605 782 665 828 Q 615 860 552 842 Z" fill="#e11d48" opacity={0.68} />
              <path d="M 695 802 Q 748 845 795 812 M 705 852 Q 758 882 808 854" fill="none" stroke="#573b26" strokeWidth={9} strokeLinecap="round" opacity={0.72} />
              {Array.from({ length: 14 }, (_, i) => (
                <circle
                  key={i}
                  cx={310 + i * 38 + (i % 3) * 7}
                  cy={785 + ((i * 37) % 115)}
                  r={4.5 + (i % 3) * 1.8}
                  fill={i % 2 ? '#785a46' : '#d97706'}
                  opacity={0.62}
                />
              ))}
            </g>

            <g clipPath={`url(#${uid}-clean)`}>
              <path d="M 235 792 Q 520 775 820 796" fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={0.68} />
              <StarSpark x={350} y={825} r={20} c="#ffffff" />
              <StarSpark x={560} y={845} r={24} c="#fde047" />
              <StarSpark x={735} y={815} r={20} c="#38bdf8" />
            </g>

            <g transform={`translate(${wipeX},${836 + Math.sin(wipe * Math.PI * 3) * 6})`}>
              <circle cx={-56} cy={-38} r={24} fill="#ffffff" stroke="#bae6fd" strokeWidth={3.5} />
              <circle cx={-64} cy={8} r={28} fill="#ffffff" stroke="#bae6fd" strokeWidth={3.5} />
              <circle cx={-52} cy={52} r={22} fill="#ffffff" stroke="#bae6fd" strokeWidth={3.5} />
              <rect x={-58} y={-84} width={132} height={168} rx={36} fill="#ffffff" stroke="#94a3b8" strokeWidth={5} transform="rotate(-6)" />
              <rect x={-44} y={-68} width={104} height={136} rx={26} fill="none" stroke="#cbd5e1" strokeWidth={3} strokeDasharray="8 8" transform="rotate(-6)" />
            </g>
            <SleeveArmIn
              fromX={1060}
              fromY={440}
              toX={wipeX + 86}
              toY={786}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              width={94}
              bareArm={bareArm}
            />
            <MacroCornerPinchHand x={wipeX + 58} y={796} rot={-22} skin={skin} out={out} sw={sw} s={1.04} />
          </g>
        );
      })()}

      {/* 4. MOISTURE TOUCH: Ngón trỏ chạm kiểm tra độ đàn hồi căng mọng của da ẩm vs ô khô căng */}
      {bench.action === 'moistureTouch' && (() => {
        const press = phase(p, 0.14, 0.46);
        const release = phase(p, 0.48, 0.84);
        const dent = press * (1 - release);
        const bounce = release > 0 ? Math.sin(release * Math.PI * 2.5) * Math.exp(-release * 2.4) * 14 : 0;

        return (
          <g>
            <g transform="translate(235, 815)">
              <rect x={-115} y={-125} width={230} height={250} rx={32} fill="#e7d3c4" stroke={out} strokeWidth={5} />
              <path
                d="M -75,-55 L -20,-15 L -65,35 M 15,-65 L -15,-10 L 45,25 L 10,75 M 65,-35 L 35,15"
                fill="none"
                stroke="#9c7a63"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <circle cx={82} cy={-92} r={34} fill="#ef4444" stroke="#ffffff" strokeWidth={5} />
              <path d="M 67,-107 L 97,-77 M 97,-107 L 67,-77" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
              <text x={0} y={172} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#64748b">
                {bench.propSub ?? 'KHÔ CĂNG'}
              </text>
            </g>

            <g transform="translate(690, 815)">
              <ellipse cx={0} cy={145} rx={215} ry={24} fill="#0284c7" opacity={0.16} />
              <path
                d={`M -205,-65 Q 0,${-125 + dent * 48 - bounce} 205,-65 L 205,95 Q 205,135 165,135 L -165,135 Q -205,135 -205,95 Z`}
                fill={skin}
                stroke={out}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              <path
                d={`M -155,-42 Q 0,${-88 + dent * 44 - bounce} 155,-42`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={14}
                strokeLinecap="round"
                opacity={0.72}
              />
              {release > 0.05 && (
                <g opacity={1 - release * 0.65}>
                  <ellipse cx={0} cy={-68} rx={45 + release * 95} ry={14 + release * 24} fill="none" stroke="#38bdf8" strokeWidth={5} />
                  <path
                    transform={`translate(${-72 - release * 24},${-105 - release * 55}) scale(0.9)`}
                    d="M0,-22 C9,-8 14,0 14,7 A14,14 0 0 1 -14,7 C-14,0 -9,-8 0,-22 Z"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth={3}
                  />
                  <path
                    transform={`translate(${78 + release * 24},${-115 - release * 65}) scale(1.05)`}
                    d="M0,-22 C9,-8 14,0 14,7 A14,14 0 0 1 -14,7 C-14,0 -9,-8 0,-22 Z"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth={3}
                  />
                  <StarSpark x={-125} y={-135} r={24} c="#fde047" />
                  <StarSpark x={135} y={-125} r={22} c="#38bdf8" />
                </g>
              )}
              <text x={0} y={192} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#0284c7">
                {bench.propLabel ?? 'MỀM ẨM ĐÀN HỒI'}
              </text>
            </g>

            {/* Bàn tay duỗi ngón trỏ thon mượt chạm kiểm tra độ đàn hồi */}
            {(() => {
              const fingerY = lerp(520, 725, press) - release * 155;
              const fingerX = 690;
              return (
                <g>
                  <SleeveArmIn
                    fromX={985}
                    fromY={325}
                    toX={fingerX + 62}
                    toY={fingerY - 84}
                    shirt={shirt}
                    cuff={cuff}
                    skin={skin}
                    out={out}
                    sw={sw}
                    width={92}
                    bareArm={bareArm}
                  />
                  <g transform={`translate(${fingerX},${fingerY})`}>
                    {/* Bàn tay + các ngón giữa/áp út/út khép mềm */}
                    <path
                      d="M -14,-74 C 12,-96 58,-92 72,-62 C 82,-40 66,-18 42,-22 C 30,-24 18,-28 12,-34 L 11,4 A 12,12 0 0 1 -13,4 L -14,-74 Z"
                      fill={skin}
                      stroke={out}
                      strokeWidth={sw * 0.95}
                      strokeLinejoin="round"
                    />
                    <path d="M 22,-42 Q 42,-36 52,-50" fill="none" stroke={shade(skin, -28)} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
                    <ellipse cx={-1} cy={4} rx={7} ry={6} fill={shade(skin, 28)} opacity={0.72} />
                  </g>
                </g>
              );
            })()}
          </g>
        );
      })()}

      {/* 5. OIL BLOT: Giấy thấm dầu chạm lên vùng da bóng nhờn -> loang vết dầu thấy rõ */}
      {bench.action === 'oilBlot' && (() => {
        const touch = phase(p, 0.08, 0.36);
        const soak = phase(p, 0.32, 0.68);
        const pull = phase(p, 0.68, 0.95);
        const sheetX = lerp(770, 415, touch) + pull * 255;
        const sheetY = lerp(920, 795, touch) - pull * 35;

        return (
          <g>
            <g transform="translate(365, 795)">
              <circle cx={0} cy={12} r={212} fill="#1e293b" opacity={0.15} />
              <circle cx={0} cy={0} r={206} fill="#ffffff" stroke="#94a3b8" strokeWidth={14} />
              <circle cx={0} cy={0} r={190} fill={skin} />
              <ellipse cx={-25} cy={-45} rx={95} ry={38} fill="#fef08a" opacity={lerp(0.62, 0.25, soak)} />
              {Array.from({ length: 12 }, (_, i) => (
                <circle
                  key={i}
                  cx={-95 + (i % 4) * 62 + (i % 2) * 14}
                  cy={-55 + Math.floor(i / 4) * 58}
                  r={7.5}
                  fill="#d97706"
                  opacity={lerp(0.72, 0.32, soak)}
                />
              ))}
            </g>

            <g transform={`translate(${sheetX},${sheetY}) rotate(${lerp(-14, -4, touch) + pull * 10})`}>
              <rect x={-105} y={-78} width={210} height={156} rx={16} fill="#bae6fd" stroke={out} strokeWidth={4.5} />
              {soak > 0.02 && (
                <g opacity={clamp(soak * 1.15)}>
                  <ellipse cx={-12} cy={4} rx={68 * soak} ry={48 * soak} fill="#eab308" opacity={0.68} />
                  <ellipse cx={26} cy={-14} rx={44 * soak} ry={34 * soak} fill="#ca8a04" opacity={0.55} />
                  <circle cx={-42} cy={22} r={24 * soak} fill="#ca8a04" opacity={0.5} />
                </g>
              )}
            </g>

            <SleeveArmIn
              fromX={1060}
              fromY={1180}
              toX={sheetX + 128}
              toY={sheetY + 26}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              width={94}
              bareArm={bareArm}
            />
            <MacroCornerPinchHand x={sheetX + 98} y={sheetY + 18} rot={8} skin={skin} out={out} sw={sw} s={0.98} />
          </g>
        );
      })()}

      {/* 6. CALENDAR CHECK: Sản phẩm đặt cạnh lịch bàn Sáng / Tối -> tay cầm bút tích đủ 2 lần mỗi ngày */}
      {bench.action === 'calendarCheck' && (() => {
        const c1 = phase(p, 0.16, 0.42);
        const move = phase(p, 0.42, 0.56);
        const c2 = phase(p, 0.54, 0.8);
        const penX = lerp(805, 795, move) + (p > 0.82 ? (p - 0.82) * 320 : 0);
        const penY = lerp(746, 880, move);

        return (
          <g>
            <ellipse cx={265} cy={1028} rx={92} ry={18} fill="#1e293b" opacity={0.22} />
            <g transform="translate(265, 825)">
              <ProductObject cutoutUrl={productCutoutUrl} aspect={prodAspect} colors={pCols} name={pName} h={395} out={out} />
            </g>

            <g transform="translate(680, 795)">
              <ellipse cx={0} cy={235} rx={210} ry={22} fill="#1e293b" opacity={0.2} />
              <rect x={-195} y={-215} width={390} height={430} rx={28} fill="#ffffff" stroke={out} strokeWidth={6} />
              <path d="M -195,-124 L 195,-124 L 195,-187 Q 195,-215 167,-215 L -167,-215 Q -195,-215 -195,-187 Z" fill="#0ea5e9" stroke={out} strokeWidth={6} />
              {[-115, 0, 115].map((rx, i) => (
                <rect key={i} x={rx - 11} y={-242} width={22} height={38} rx={9} fill="#cbd5e1" stroke={out} strokeWidth={4} />
              ))}
              <text x={0} y={-152} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={33} fill="#ffffff">
                {bench.propLabel ?? 'MỖI NGÀY 2 LẦN'}
              </text>

              <g transform="translate(0, -52)">
                <rect x={-155} y={-46} width={310} height={92} rx={20} fill="#f0f9ff" stroke="#bae6fd" strokeWidth={4} />
                <circle cx={-95} cy={0} r={26} fill="#facc15" stroke="#eab308" strokeWidth={3} />
                <text x={-10} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#0f172a">
                  SÁNG
                </text>
                <rect x={82} y={-28} width={56} height={56} rx={14} fill="#ffffff" stroke="#64748b" strokeWidth={4} />
                {c1 > 0.05 && (
                  <path
                    d="M 92,0 L 106,15 L 130,-16"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={80}
                    strokeDashoffset={80 * (1 - c1)}
                  />
                )}
              </g>

              <g transform="translate(0, 82)">
                <rect x={-155} y={-46} width={310} height={92} rx={20} fill="#eef2ff" stroke="#c7d2fe" strokeWidth={4} />
                <path d="M -82,-22 A 24,24 0 1,0 -68,18 A 19,19 0 1,1 -82,-22 Z" fill="#6366f1" />
                <text x={-10} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#0f172a">
                  TỐI
                </text>
                <rect x={82} y={-28} width={56} height={56} rx={14} fill="#ffffff" stroke="#64748b" strokeWidth={4} />
                {c2 > 0.05 && (
                  <path
                    d="M 92,0 L 106,15 L 130,-16"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={80}
                    strokeDashoffset={80 * (1 - c2)}
                  />
                )}
              </g>

              {c2 > 0.7 && (
                <g>
                  <StarSpark x={185} y={-110} r={26} c="#fde047" />
                  <StarSpark x={-185} y={145} r={22} c="#38bdf8" />
                </g>
              )}
            </g>

            {/* Bàn tay cầm bút tư thế viết thật (Tripod Grip) */}
            <SleeveArmIn
              fromX={1085}
              fromY={1100}
              toX={penX + 76}
              toY={penY + 10}
              shirt={shirt}
              cuff={cuff}
              skin={skin}
              out={out}
              sw={sw}
              width={92}
              bareArm={bareArm}
            />
            <MacroPenHand x={penX + 18} y={penY + 4} skin={skin} out={out} sw={sw} />
          </g>
        );
      })()}

      {/* 7. PRICE TAG: Sản phẩm đặt trên bàn cạnh mác giá đang hạ xuống mức ưu đãi */}
      {bench.action === 'priceTag' && (() => {
        const drop = springPop(Math.max(0, f - 4), 30, 11, 210);
        const tap = phase(p, 0.25, 0.58);

        return (
          <g>
            <ellipse cx={320} cy={1032} rx={105} ry={20} fill="#1e293b" opacity={0.22} />
            <g transform="translate(320, 815)">
              <ProductObject cutoutUrl={productCutoutUrl} aspect={prodAspect} colors={pCols} name={pName} h={425} out={out} />
            </g>

            <g transform={`translate(715, ${lerp(560, 775, drop)}) rotate(${lerp(8, -4, drop)})`}>
              <line x1={0} y1={-320} x2={0} y2={-170} stroke="#94a3b8" strokeWidth={6} />
              <path
                d="M -165,-135 L 0,-190 L 165,-135 L 165,165 Q 165,195 135,195 L -135,195 Q -165,195 -165,165 Z"
                fill="#ffffff"
                stroke={out}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={-148} r={16} fill="#fef3c7" stroke={out} strokeWidth={5} />
              <rect x={-95} y={-88} width={190} height={26} rx={13} fill="#cbd5e1" />
              <line x1={-110} y1={-66} x2={110} y2={-86} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" />
              <polygon points="-18,-38 18,-38 18,4 38,4 0,46 -38,4 -18,4" fill="#16a34a" />
              <rect x={-132} y={62} width={264} height={92} rx={22} fill="#ef4444" stroke="#fde047" strokeWidth={6} />
              <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#ffffff">
                {bench.propLabel ?? 'ƯU ĐÃI HỜI'}
              </text>
            </g>

            {/* Bàn tay kẹp nhẹ góc dưới phải mác ưu đãi (không che chữ HỜI!) */}
            {tap > 0.05 && (
              <g>
                <SleeveArmIn
                  fromX={1065}
                  fromY={1270}
                  toX={lerp(985, 916, tap)}
                  toY={lerp(1095, 970, tap)}
                  shirt={shirt}
                  cuff={cuff}
                  skin={skin}
                  out={out}
                  sw={sw}
                  width={92}
                  bareArm={bareArm}
                />
                <MacroCornerPinchHand
                  x={lerp(958, 888, tap)}
                  y={lerp(1082, 956, tap)}
                  rot={16}
                  skin={skin}
                  out={out}
                  sw={sw}
                  s={0.96}
                />
                {tap > 0.65 && (
                  <g>
                    <StarSpark x={545} y={685} r={28} c="#fde047" />
                    <StarSpark x={895} y={665} r={24} c="#ef4444" />
                  </g>
                )}
              </g>
            )}
          </g>
        );
      })()}

      {/* 8. POUR FILTER: Mô phỏng cơ chế lọc sạch / thẩm thấu trực quan bằng vật thật */}
      {bench.action === 'pourFilter' && (() => {
        const pour = phase(p, 0.08, 0.85);
        return (
          <g>
            {/* Cốc thuỷ tinh trong suốt bên dưới */}
            <path d="M 350,740 L 385,1030 L 695,1030 L 730,740 Z" fill="#e0f2fe" opacity={0.55} stroke={out} strokeWidth={6} strokeLinejoin="round" />
            <path
              d={`M 380,${lerp(1022, 875, pour)} L 700,${lerp(1022, 875, pour)} L 692,1025 L 388,1025 Z`}
              fill="#38bdf8"
              opacity={0.72}
            />
            {/* Màng lọc ngang giữ cặn bẩn ở trên, chỉ cho tinh chất sạch đi qua */}
            <rect x={325} y={725} width={430} height={24} rx={12} fill="#94a3b8" stroke={out} strokeWidth={5} />
            {Array.from({ length: 8 }, (_, i) => {
              const dropY = 520 + ((pour * 480 + i * 58) % 460);
              const isClean = dropY > 745;
              return (
                <circle
                  key={i}
                  cx={430 + (i % 4) * 72}
                  cy={dropY}
                  r={isClean ? 11 : 13}
                  fill={isClean ? '#38bdf8' : '#f59e0b'}
                  stroke="#ffffff"
                  strokeWidth={2.5}
                />
              );
            })}
          </g>
        );
      })()}
    </g>
  );
};
