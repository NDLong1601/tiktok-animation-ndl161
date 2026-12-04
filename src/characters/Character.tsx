import React from 'react';
import type { Actor, CharDef, Expr, Pose } from '../types';
import { H, W, shade, springPop } from '../util';
import { computeHandSkeleton, HandRig, resolveHandPreset } from './HandRig';
import { solvePose } from './PoseLibrary';
import { ProductTube } from './Props';
import type { ArmRig, BodyRig, LegRig, PartialRigOverride } from './rigTypes';

/*
 * Nhân vật 2.5D chuẩn tỉ lệ giải phẫu hoạt hình hiện đại (~4.2 đầu):
 * - Cột sống 2 đoạn (Xương chậu -> Thắt lưng -> Lồng ngực -> Xương đòn / Vai -> Cổ -> Đầu) + Xoay 2.5D (bodyTurn / faceTurn).
 * - Tay liền khối chuẩn giải phẫu: Vai -> Cánh tay trên (UA=104) -> Khuỷu -> Cẳng tay (FA=100) -> Cổ tay cầu -> Bàn tay 21 khớp (5 xương bàn + 14 đốt ngón).
 * - Chân 2.5D: Hông -> Đùi (100) -> Gối -> Cẳng chân (98) -> Cổ chân -> Bàn chân & Khớp mũi chân (toe-off).
 * Hệ toạ độ cục bộ 400 x 820, mặt đất tại y = 800.
 */
const LW = 400;
export const FEET = 800;
const OUT = '#3a2a2e';
const SW = 4.2;
const RAD = Math.PI / 180;

export const PELVIS = { x: 200, y: 572 };
export const THIGH = 100;
export const SHIN = 98;
export const SHOE_H = 30; // 572 + 100 + 98 + 30 = 800 = FEET

export const UA = 104;
export const FA = 100;

export const getShoulderAnchors = (bodyTurn = 0) => {
  const cx = 200 + bodyTurn * 10;
  const halfW = 72 * (1 - Math.abs(bodyTurn) * 0.2);
  return {
    L: { x: cx - halfW, y: 386 },
    R: { x: cx + halfW, y: 386 },
    sternum: { x: 200 + bodyTurn * 18, y: 374 },
  };
};

export const getHipAnchors = (bodyTurn = 0) => {
  const cx = 200 + bodyTurn * 6;
  const halfW = 31 * (1 - Math.abs(bodyTurn) * 0.55);
  return {
    L: { x: cx - halfW, y: 572 },
    R: { x: cx + halfW, y: 572 },
  };
};

export const dirVec = (deg: number) => ({ x: -Math.sin(deg * RAD), y: Math.cos(deg * RAD) });

const getArmEndpoint = (sh: { x: number; y: number }, arm: ArmRig, handOffset = 22) => {
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = UA * (arm.uaScale ?? 1);
  const faLen = FA * (arm.faScale ?? 1);
  const d1 = dirVec(arm.s);
  const ex = sx + d1.x * uaLen;
  const ey = sy + d1.y * uaLen;
  const d2 = dirVec(arm.f);
  const wx = ex + d2.x * faLen;
  const wy = ey + d2.y * faLen;
  const d3 = dirVec(arm.f + (arm.w ?? 0));
  return {
    sx,
    sy,
    ex,
    ey,
    wx,
    wy,
    px: wx + d3.x * handOffset,
    py: wy + d3.y * handOffset,
  };
};

// ---------------- Tóc (cân đối theo đầu tỉ lệ mới 84..316, y=86..328) ----------------
const HairBack: React.FC<{ def: CharDef; faceTurn: number }> = ({ def, faceTurn }) => {
  const d = shade(def.hairColor, -28);
  const shift = -faceTurn * 8;
  if (def.hair === 'long')
    return (
      <path
        transform={`translate(${shift},0)`}
        d="M78,220 C68,126 122,72 202,72 C282,72 334,126 324,220 C330,308 346,406 332,496 C310,514 284,506 270,486 C266,434 258,396 252,376 L150,376 C142,400 134,438 128,486 C114,508 88,514 68,496 C54,406 72,308 78,220 Z"
        fill={d}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  if (def.hair === 'bob')
    return (
      <path
        transform={`translate(${shift},0)`}
        d="M74,220 C64,126 120,70 202,70 C284,70 336,126 326,220 C332,276 338,320 330,354 C304,368 278,362 260,348 L140,348 C122,362 96,368 70,354 C62,320 70,276 74,220 Z"
        fill={d}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  if (def.hair === 'bun')
    return <circle cx={200 - faceTurn * 14} cy={68} r={42} fill={d} stroke={OUT} strokeWidth={SW} />;
  return null;
};

const HairFront: React.FC<{ def: CharDef; faceTurn: number }> = ({ def, faceTurn }) => {
  const c = def.hairColor;
  const hl = shade(c, 55);
  const tx = faceTurn * 10;
  const strands = (
    <g stroke={shade(c, -35)} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.7}>
      <path d={`M${156 + tx},98 C${144 + tx},122 ${138 + tx},146 ${140 + tx},164`} />
      <path d={`M${238 + tx},96 C${252 + tx},120 ${260 + tx},140 ${262 + tx},156`} />
    </g>
  );
  const shine = (
    <path
      d={`M${124 + tx * 0.5},128 C${158 + tx * 0.5},96 ${244 + tx * 0.5},94 ${278 + tx * 0.5},124`}
      stroke={hl}
      strokeWidth={12}
      fill="none"
      strokeLinecap="round"
      opacity={0.45}
    />
  );

  switch (def.hair) {
    case 'long':
    case 'bob': {
      const lockLen = def.hair === 'long' ? 428 : 352;
      return (
        <g>
          <path
            d={`M72,232 C62,120 122,64 204,64 C286,64 340,122 328,234 C332,292 326,362 314,${lockLen} C298,${lockLen - 34} 290,300 284,250 C278,212 264,184 244 + ${tx},162 C232,184 208,196 180,192 C194,178 198,166 196,154 C172,184 138,198 114,204 C114,240 112,292 106,336 C102,378 96,${lockLen - 26} 84,${lockLen} C70,362 66,292 72,232 Z`.replace(
              `244 + ${tx}`,
              String(244 + tx * 0.6),
            )}
            fill={c}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {shine}
          {strands}
        </g>
      );
    }
    case 'bun':
      return (
        <g>
          <path
            d="M74,228 C64,120 122,68 204,68 C284,68 338,120 326,228 C314,180 284,154 242,148 C224,164 196,168 170,162 C148,172 114,190 88,218 Z"
            fill={c}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {shine}
          {strands}
        </g>
      );
    case 'spiky':
      return (
        <g>
          <path
            d="M72,222 L62,164 L88,170 L74,114 L118,130 L118,78 L158,108 L174,52 L206,98 L240,50 L254,102 L296,70 L294,124 L338,118 L320,170 L340,176 L328,224 C318,190 300,170 276,162 L262,186 L240,160 L218,184 L200,154 L180,182 L156,158 L134,180 L120,162 C98,172 82,194 72,222 Z"
            fill={c}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M128,138 C164,104 236,100 278,130" stroke={hl} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.4} />
        </g>
      );
    case 'short':
    default:
      return (
        <g>
          <path
            d="M70,230 C60,120 122,62 204,62 C288,62 342,120 328,230 C324,202 314,184 298,174 C284,172 270,164 258,146 C242,166 210,172 184,164 C168,160 156,148 150,136 C136,160 114,174 92,180 C82,194 76,210 70,230 Z"
            fill={c}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M72,220 C74,238 78,250 82,262 L90,262 C86,244 84,232 86,216 Z" fill={c} stroke={OUT} strokeWidth={2.8} />
          <path d="M328,220 C326,238 322,250 318,262 L310,262 C314,244 316,232 314,216 Z" fill={c} stroke={OUT} strokeWidth={2.8} />
          {shine}
          {strands}
        </g>
      );
  }
};

// ---------------- Khuôn mặt 2.5D cân đối ----------------
const FACE = 'M200,94 C284,94 322,148 322,216 C322,278 286,330 200,332 C114,330 78,278 78,216 C78,148 116,94 200,94 Z';

const Eye: React.FC<{
  cx: number;
  expr: Expr;
  blink: number;
  look: number;
  skin: string;
  color: string;
  female: boolean;
  side: 1 | -1;
  scaleX?: number;
  uid: string;
}> = ({ cx, expr, blink, look, skin, color, female, side, scaleX = 1, uid }) => {
  const cy = 228;
  const k = expr === 'surprised' ? 1.12 : 1;
  const rx = 29 * k * scaleX;
  const ry = 34 * k;
  const sclera = `M${cx - rx},${cy} C${cx - rx},${cy - ry * 1.25} ${cx + rx},${cy - ry * 1.25} ${cx + rx},${cy} C${cx + rx},${cy + ry * 1.05} ${cx - rx},${cy + ry * 1.05} ${cx - rx},${cy} Z`;
  const py = expr === 'sad' || expr === 'shy' ? 8 : 3;
  const ix = cx + look * 8 + side * -1.5;
  const iy = cy + py;
  const irisR = (expr === 'surprised' ? 16.5 : 22) * scaleX;
  const id = `eye${uid}${side}`;
  const lid = expr === 'smug' ? 0.48 : expr === 'sad' ? 0.18 : 0;
  return (
    <g transform={`translate(${cx},${cy}) scale(1,${Math.max(blink, 0.06)}) translate(${-cx},${-cy})`}>
      <defs>
        <clipPath id={id}>
          <path d={sclera} />
        </clipPath>
        <radialGradient id={id + 'g'} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor={shade(color, 70)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -40)} />
        </radialGradient>
      </defs>
      <path d={sclera} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <rect x={cx - rx} y={cy - ry * 1.3} width={rx * 2} height={13} fill="#d9d2e6" />
        {expr === 'love' ? (
          <path transform={`translate(${ix},${iy}) scale(1.25)`} d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" />
        ) : (
          <g>
            <ellipse cx={ix} cy={iy} rx={irisR} ry={expr === 'surprised' ? 16.5 : 22} fill={`url(#${id}g)`} />
            <ellipse cx={ix} cy={iy} rx={irisR * 0.45} ry={(expr === 'surprised' ? 16.5 : 22) * 0.45} fill="#1b1418" />
            <circle cx={ix + 6.5} cy={iy - 8} r={6.5} fill="#fff" />
            <circle cx={ix - 7} cy={iy + 7} r={3} fill="#fff" opacity={0.9} />
          </g>
        )}
        {lid > 0 && <rect x={cx - rx - 2} y={cy - ry * 1.3} width={rx * 2 + 4} height={ry * 2.3 * lid + 5} fill={skin} />}
      </g>
      <path d={sclera} fill="none" stroke={OUT} strokeWidth={2.8} />
      <path
        d={`M${cx - rx - 3},${cy - (lid ? ry * (1.05 - lid * 2.1) : ry * 0.3)} C${cx - rx * 0.6},${cy - ry * (lid ? 1.0 - lid * 2.1 : 1.2)} ${cx + rx * 0.6},${cy - ry * (lid ? 1.0 - lid * 2.1 : 1.2)} ${cx + rx + 3},${cy - (lid ? ry * (1.05 - lid * 2.1) : ry * 0.3)}`}
        stroke="#241a1d"
        strokeWidth={6.5}
        fill="none"
        strokeLinecap="round"
      />
      {female && (
        <path
          d={`M${cx + side * (rx + 1.5)},${cy - ry * 0.34} l${side * 10},-3.5 M${cx + side * (rx - 3)},${cy - ry * 0.62} l${side * 9.5},-7.5`}
          stroke="#241a1d"
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

const Brows: React.FC<{ expr: Expr; color: string; female: boolean; shiftX: number }> = ({ expr, color, female, shiftX }) => {
  const m: Record<Expr, [number, number, number]> = {
    neutral: [0, 0, 0],
    happy: [-8, -2, -8],
    sad: [-12, 7, 0],
    worried: [-10, 5, 0],
    shy: [-7, 3, 0],
    surprised: [-15, -12, -13],
    smug: [3, -5, 3],
    love: [-5, -3, -6],
  };
  const [inner, outer, base] = m[expr];
  const y = 178 + base;
  const w = female ? 6 : 8.5;
  const paths = (
    <g transform={`translate(${shiftX},0)`}>
      <path d={`M120,${y + outer + 5} C135,${y - 7} 164,${y - 7} 180,${y + inner}`} />
      <path d={`M220,${y + inner} C236,${y - 7} 265,${y - 7} 280,${y + outer + 5}`} />
    </g>
  );
  return (
    <g fill="none" strokeLinecap="round">
      <g stroke="#ffffff" strokeWidth={w + 4.5} opacity={0.35}>
        {paths}
      </g>
      <g stroke={color} strokeWidth={w}>
        {paths}
      </g>
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number; cx: number }> = ({ expr, open, cx }) => {
  const cy = 294;
  const red = '#8c2a3a';
  if (open > 0.12 || expr === 'surprised' || expr === 'happy' || expr === 'love') {
    const o = open > 0.12 ? open : expr === 'surprised' ? 0.52 : 0.48;
    const h = 8 + o * 28;
    const w = expr === 'surprised' ? 15 : expr === 'happy' || expr === 'love' ? 32 : 24;
    const top = expr === 'happy' || expr === 'love' ? cy - 5 : cy - 2;
    const d =
      expr === 'surprised'
        ? `M${cx},${cy - h / 2} C${cx + w},${cy - h / 2} ${cx + w},${cy + h / 2 + 5} ${cx},${cy + h / 2 + 5} C${cx - w},${cy + h / 2 + 5} ${cx - w},${cy - h / 2} ${cx},${cy - h / 2} Z`
        : `M${cx - w},${top} C${cx - w * 0.4},${top + 3.5} ${cx + w * 0.4},${top + 3.5} ${cx + w},${top} C${cx + w * 0.8},${top + h * 1.18} ${cx - w * 0.8},${top + h * 1.18} ${cx - w},${top} Z`;
    return (
      <g>
        <defs>
          <clipPath id={`m${Math.round(cx)}${expr}`}>
            <path d={d} />
          </clipPath>
        </defs>
        <path d={d} fill={red} />
        <g clipPath={`url(#m${Math.round(cx)}${expr})`}>
          {expr !== 'surprised' && <rect x={cx - w} y={top - 4} width={w * 2} height={8.5} fill="#fff" />}
          <ellipse cx={cx} cy={top + h * 1.02} rx={w * 0.6} ry={h * 0.34} fill="#ff8095" />
        </g>
        <path d={d} fill="none" stroke={OUT} strokeWidth={3.2} strokeLinejoin="round" />
      </g>
    );
  }
  switch (expr) {
    case 'sad':
      return <path d={`M${cx - 19},${cy + 8} C${cx - 8},${cy - 3} ${cx + 8},${cy - 3} ${cx + 19},${cy + 8}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    case 'shy':
    case 'worried':
      return <path d={`M${cx - 20},${cy + 3} q6.5,-6.5 13,0 q6.5,6.5 13,0 q6.5,-6.5 13,0`} stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case 'smug':
      return <path d={`M${cx - 16},${cy + 3} C${cx},${cy + 10} ${cx + 15},${cy + 7} ${cx + 26},${cy - 6}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 15},${cy + 2} C${cx - 7},${cy + 10} ${cx + 7},${cy + 10} ${cx + 15},${cy + 2}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  }
};

const Star: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = '#fffbe0' }) => (
  <path transform={`translate(${x},${y}) scale(${r / 10})`} d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10 Z" fill={color} opacity={o} />
);

// ---------------- Chân 2.5D có Khớp Hông, Gối, Cổ chân & Mũi bàn chân (Toe-off) ----------------
const LegView: React.FC<{
  hip: { x: number; y: number };
  leg: LegRig;
  bottom: 'skirt' | 'pants';
  fill: string;
  shoes: string;
  side: 1 | -1;
}> = ({ hip, leg, bottom, fill, shoes, side }) => {
  const rTop = bottom === 'skirt' ? 15.5 : 20.5;
  const rKnee = bottom === 'skirt' ? 13.5 : 18.0;
  const rAnkle = bottom === 'skirt' ? 11.0 : 15.5;
  const fillD = shade(fill, -26);
  const hx = hip.x + (leg.hipX ?? 0);
  const hy = hip.y + (leg.hipY ?? 0);
  const thighLen = THIGH * (leg.thighScale ?? 1);
  const shinLen = SHIN * (leg.shinScale ?? 1);
  const toeRot = leg.toe ?? 0;

  // Hướng mũi giày 2.5D: khi đi/chạy nghiêng phải (footTurn > 0), cả 2 mũi giày đều hướng sang phải (+1)
  const ft = leg.footTurn ?? side * 0.25;
  const dirSign = ft >= 0 ? 1 : -1;
  const profileAmt = Math.min(1, Math.abs(ft));

  return (
    <g transform={`translate(${hx},${hy}) rotate(${leg.thigh})`}>
      <line x1={0} y1={0} x2={0} y2={thighLen} stroke={OUT} strokeWidth={rTop * 2 + SW * 2} strokeLinecap="round" />
      <g transform={`translate(0,${thighLen}) rotate(${leg.knee})`}>
        <line x1={0} y1={0} x2={0} y2={shinLen} stroke={OUT} strokeWidth={rKnee * 2 + SW * 2} strokeLinecap="round" />
        <path
          d={`M${-rKnee},0 L${rKnee},0 L${rAnkle},${shinLen} C${rAnkle},${shinLen + 9} ${-rAnkle},${shinLen + 9} ${-rAnkle},${shinLen} Z`}
          fill={fill}
        />
        <circle cx={0} cy={0} r={rKnee} fill={fill} />
        <line x1={side * (rKnee - 5.5)} y1={8} x2={side * (rAnkle - 5)} y2={shinLen - 8} stroke={fillD} strokeWidth={5.5} strokeLinecap="round" opacity={0.48} />

        {/* Tất cổ ngắn khi mặc váy */}
        {bottom === 'skirt' && (
          <path
            d={`M${-rAnkle - 1},${shinLen - 16} L${rAnkle + 1},${shinLen - 16} L${rAnkle},${shinLen + 2} L${-rAnkle},${shinLen + 2} Z`}
            fill="#ffffff"
            stroke={OUT}
            strokeWidth={2.8}
          />
        )}

        {/* Cổ chân & Bàn chân có khớp bàn-ngón (toe-off) */}
        <g transform={`translate(0,${shinLen}) rotate(${leg.ankle})`}>
          <g transform={`scale(${dirSign},1)`}>
            {profileAmt > 0.45 ? (
              // Dáng giày nhìn nghiêng 3/4 chuẩn giải phẫu bước đi / chạy
              <g transform={`rotate(${toeRot * dirSign} 12 22)`}>
                <path
                  d="M-20,18 C-21,2 -15,-8 -4,-9 L8,-8 C20,-4 34,4 37,16 L37,21 L-20,21 Z"
                  fill={shoes}
                  stroke={OUT}
                  strokeWidth={SW}
                  strokeLinejoin="round"
                />
                <rect x={-22} y={18} width={62} height={10} rx={5} fill="#ffffff" stroke={OUT} strokeWidth={SW - 0.4} />
                <path d="M2,-4 L12,-1 M7,2 L17,5" stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.92} />
              </g>
            ) : (
              // Dáng giày đứng chính diện hơi mở mũi tự nhiên
              <g transform={`rotate(${toeRot} 6 20)`}>
                <path
                  d="M-24,14 C-24,-4 -12,-12 2,-12 C19,-12 29,-1 29,15 L29,20 L-24,20 Z"
                  fill={shoes}
                  stroke={OUT}
                  strokeWidth={SW}
                  strokeLinejoin="round"
                />
                <rect x={-26} y={17} width={57} height={10.5} rx={5.2} fill="#ffffff" stroke={OUT} strokeWidth={SW - 0.4} />
                <path d="M-3,-4 L9,-4 M-1,3 L11,3" stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.9} />
              </g>
            )}
          </g>
        </g>
      </g>

      {/* Đùi vẽ phủ lên khớp gối để xoá vạch đen ngang gối */}
      <path
        d={`M${-rTop},0 C${-rTop},-13 ${rTop},-13 ${rTop},0 L${rKnee},${thighLen} C${rKnee},${thighLen + 9} ${-rKnee},${thighLen + 9} ${-rKnee},${thighLen} Z`}
        fill={fill}
      />
      <line x1={side * (rTop - 5.5)} y1={6} x2={side * (rKnee - 5.5)} y2={thighLen - 6} stroke={fillD} strokeWidth={5.5} strokeLinecap="round" opacity={0.48} />
    </g>
  );
};

// ---------------- Cánh Tay Giải Phẫu Liền Mạch (Vai -> Khuỷu -> Cẳng tay -> Cổ tay -> Bàn tay 21 khớp) ----------------
const normalizeDeg = (d: number) => {
  let a = (((d + 180) % 360) + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
};

const ArmUpperSleeve: React.FC<{
  sh: { x: number; y: number };
  arm: ArmRig;
  shirt: string;
  skin: string;
  side: 1 | -1;
  inFrontOfTorso?: boolean;
}> = ({ sh, arm, shirt, skin, side, inFrontOfTorso }) => {
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = UA * (arm.uaScale ?? 1);
  const sleeveLen = Math.min(44, uaLen * 0.56);
  const skinD = shade(skin, -22);
  const rShoulder = 14.8;
  const rElbow = 12.8;
  const upperShape = `M${-rShoulder},0 A${rShoulder},${rShoulder} 0 0 1 ${rShoulder},0 L${rElbow},${uaLen} A${rElbow},${rElbow} 0 0 1 ${-rElbow},${uaLen} Z`;

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <path d={upperShape} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
      <path d={upperShape} fill={skin} />
      <line x1={side * 6.5} y1={sleeveLen - 6} x2={side * 5.5} y2={uaLen - 10} stroke={skinD} strokeWidth={4.6} strokeLinecap="round" opacity={0.44} />
      {/* Tay áo ôm tự nhiên theo cơ delta vai */}
      <path
        d={`M-21,-7 C-21,-22 21,-22 21,-7 L19,${sleeveLen} C8.5,${sleeveLen + 6} -8.5,${sleeveLen + 6} -19,${sleeveLen} Z`}
        fill={shirt}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {inFrontOfTorso && <circle cx={-side * 8} cy={-2} r={14} fill={shirt} />}
      <path d={`M${side * 10},-5 L${side * 9.5},${sleeveLen - 6}`} stroke={shade(shirt, -30)} strokeWidth={6} opacity={0.46} strokeLinecap="round" />
    </g>
  );
};

const ArmForeHand: React.FC<{
  sh: { x: number; y: number };
  arm: ArmRig;
  skin: string;
  side: 1 | -1;
  productColors?: [string, string];
  bridgeUpperSkin: boolean;
}> = ({ sh, arm, skin, side, productColors, bridgeUpperSkin }) => {
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = UA * (arm.uaScale ?? 1);
  const faLen = FA * (arm.faScale ?? 1);
  const sleeveEnd = Math.min(46, uaLen * 0.58);
  const rel = normalizeDeg(arm.f - arm.s);
  const wristRot = arm.w ?? 0;
  const skinD = shade(skin, -22);
  const rElbow = 12.8;
  const rWrist = 9.6;
  const foreShape = `M${-rElbow},0 A${rElbow},${rElbow} 0 0 1 ${rElbow},0 L${rWrist},${faLen} A${rWrist},${rWrist} 0 0 1 ${-rWrist},${faLen} Z`;
  const foldSide = rel >= 0 ? -1 : 1;

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <g transform={`translate(0,${uaLen}) rotate(${rel})`}>
        <path d={foreShape} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
        {bridgeUpperSkin && uaLen > sleeveEnd + 4 && (
          <g transform={`rotate(${-rel})`}>
            <path d={`M-13.4,${sleeveEnd - uaLen} L13.4,${sleeveEnd - uaLen} L${rElbow},0 L${-rElbow},0 Z`} fill={skin} />
            <line x1={side * 6} y1={sleeveEnd + 2 - uaLen} x2={side * 5.5} y2={-8} stroke={skinD} strokeWidth={4.5} strokeLinecap="round" opacity={0.44} />
          </g>
        )}
        <circle cx={0} cy={0} r={rElbow + 0.4} fill={skin} />
        <path d={foreShape} fill={skin} />
        <line x1={side * 5} y1={10} x2={side * 4} y2={faLen - 8} stroke={skinD} strokeWidth={4.4} strokeLinecap="round" opacity={0.46} />
        {Math.abs(rel) > 34 && (
          <path
            d={`M${foldSide * (rElbow - 0.5)},-3 Q${foldSide * (rElbow - 5)},1 ${foldSide * (rElbow - 1.5)},5`}
            fill="none"
            stroke={OUT}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.72}
          />
        )}

        {/* Khớp cổ tay + Bàn tay 5 ngón 21 khớp */}
        <g transform={`translate(0,${faLen}) rotate(${wristRot})`}>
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

// ---------------- Đạo cụ bối cảnh & hiệu ứng tương tác theo đúng toạ độ bàn tay ----------------
const PropActionFx: React.FC<{
  rig: BodyRig;
  f: number;
  shL: { x: number; y: number };
  shR: { x: number; y: number };
  productColors?: [string, string];
}> = ({ rig, f, shL, shR, productColors }) => {
  const fx = rig.propFx;
  if (!fx) return null;

  if (fx === 'heartPop') {
    const endR = getArmEndpoint(shR, rig.R_arm, 36);
    const lift = (f % 30) * 1.3;
    const op = Math.sin(((f % 30) / 30) * Math.PI);
    return (
      <g transform={`translate(${endR.px},${endR.py - 18 - lift}) scale(${0.75 + op * 0.42})`} opacity={op}>
        <path d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" stroke="#ffffff" strokeWidth={2.5} />
      </g>
    );
  }

  if (fx === 'clapSpark') {
    const endL = getArmEndpoint(shL, rig.L_arm, 24);
    const endR = getArmEndpoint(shR, rig.R_arm, 24);
    const cx = (endL.px + endR.px) / 2;
    const cy = (endL.py + endR.py) / 2;
    return (
      <g transform={`translate(${cx},${cy})`} stroke="#ffb703" strokeWidth={3.8} strokeLinecap="round">
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          return <line key={i} x1={Math.cos(a) * 22} y1={Math.sin(a) * 22} x2={Math.cos(a) * 38} y2={Math.sin(a) * 38} />;
        })}
      </g>
    );
  }

  if (fx === 'creamDrop') {
    // Kem trắng đọng chuẩn trong lòng bàn tay trái đang hứng
    const endL = getArmEndpoint(shL, rig.L_arm, 19);
    return (
      <g transform={`translate(${endL.px + 2},${endL.py - 5})`}>
        <ellipse cx={0} cy={0} rx={10.5} ry={5.8} fill="#ffffff" stroke="#7dd3fc" strokeWidth={2} />
        <path d="M-4,-1 Q0,-8 4,-1 Z" fill="#ffffff" />
      </g>
    );
  }

  if (fx === 'jarScoop') {
    // Chấm kem nhỏ dính trên đầu ngón trỏ tay phải vừa lấy từ hũ mở
    const endR = getArmEndpoint(shR, rig.R_arm, 34);
    return (
      <circle cx={endR.px - 4} cy={endR.py + 2} r={5} fill="#ffffff" stroke="#7dd3fc" strokeWidth={1.8} />
    );
  }

  if (fx === 'pickupPedestal') {
    // Bục trưng bày sản phẩm cho động tác Vươn tay -> Nắm -> Nhấc sản phẩm lên
    const p = rig.actionProgress ?? 0;
    const hasPickedUp = Boolean(rig.R_arm.hand.prop);
    return (
      <g>
        {/* Bục bàn nhỏ phía trước bên phải */}
        <g transform="translate(278, 566)">
          <ellipse cx={0} cy={4} rx={44} ry={10} fill="#cbd5e1" stroke={OUT} strokeWidth={3} />
          <rect x={-36} y={4} width={72} height={18} rx={4} fill="#f8fafc" stroke={OUT} strokeWidth={3} />
          <ellipse cx={0} cy={2} rx={32} ry={6} fill="#e0f2fe" />
        </g>
        {/* Khi chưa nắm vào tay, sản phẩm đứng trên mặt bục chờ bàn tay chạm tới */}
        {!hasPickedUp && (
          <g transform="translate(278, 514)">
            <ProductTube colors={productColors} size={0.94} />
          </g>
        )}
        {/* Vòng sáng báo hiệu khoảnh khắc các đốt ngón tay khép chặt cầm lấy vật phẩm */}
        {p > 0.3 && p < 0.52 && (
          <circle
            cx={278}
            cy={508}
            r={28 + (p - 0.3) * 110}
            fill="none"
            stroke="#38bdf8"
            strokeWidth={3}
            opacity={1 - (p - 0.3) / 0.22}
          />
        )}
      </g>
    );
  }

  return null;
};

// ---------------- Lớp Phủ Khung Xương Toàn Thân + Bàn Tay 21 Khớp ----------------
const BodyRigOverlay: React.FC<{ rig: BodyRig }> = ({ rig }) => {
  const bt = rig.bodyTurn ?? 0;
  const sh = getShoulderAnchors(bt);
  const hips = getHipAnchors(bt);

  const renderArmSkeleton = (shPt: { x: number; y: number }, arm: ArmRig, side: 1 | -1) => {
    const sx = shPt.x + (arm.shX ?? 0);
    const sy = shPt.y + (arm.shY ?? 0);
    const uaLen = UA * (arm.uaScale ?? 1);
    const faLen = FA * (arm.faScale ?? 1);
    const d1 = dirVec(arm.s);
    const elbow = { x: sx + d1.x * uaLen, y: sy + d1.y * uaLen };
    const d2 = dirVec(arm.f);
    const wrist = { x: elbow.x + d2.x * faLen, y: elbow.y + d2.y * faLen };
    const forearmWorldDeg = arm.f + (arm.w ?? 0);
    const sk = computeHandSkeleton(arm.hand, side, forearmWorldDeg);
    const archPts = sk.knuckleArch.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <g>
        <polyline points={`${sx},${sy} ${elbow.x},${elbow.y} ${wrist.x},${wrist.y}`} fill="none" stroke="#00e5ff" strokeWidth={3} strokeLinecap="round" />
        <circle cx={sx} cy={sy} r={5} fill="#fff" stroke="#00e5ff" strokeWidth={2.2} />
        <circle cx={elbow.x} cy={elbow.y} r={5} fill="#fff" stroke="#00e5ff" strokeWidth={2.2} />
        <g transform={`translate(${wrist.x},${wrist.y}) rotate(${forearmWorldDeg + sk.alignDeg})`}>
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
    const tLen = THIGH * (leg.thighScale ?? 1);
    const sLen = SHIN * (leg.shinScale ?? 1);
    const d1 = dirVec(leg.thigh);
    const knee = { x: hx + d1.x * tLen, y: hy + d1.y * tLen };
    const d2 = dirVec(leg.thigh + leg.knee);
    const ankle = { x: knee.x + d2.x * sLen, y: knee.y + d2.y * sLen };
    const ft = leg.footTurn ?? side * 0.25;
    const dirSign = ft >= 0 ? 1 : -1;
    const toe = { x: ankle.x + dirSign * 24, y: ankle.y + 20 };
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

  const lumbar = { x: 200 + bt * 8, y: 492 };

  return (
    <g pointerEvents="none" opacity={0.95}>
      {renderLegBones(hips.L, rig.L_leg, -1)}
      {renderLegBones(hips.R, rig.R_leg, 1)}
      <g transform={`translate(${rig.torsoLeanX ?? 0},0) rotate(${rig.torsoRot} ${PELVIS.x} ${PELVIS.y}) scale(1,${rig.torsoSquash ?? 1})`}>
        {/* Khung chậu -> Đốt sống thắt lưng -> Đốt sống ngực -> Xương đòn (Clavicles) */}
        <line x1={hips.L.x} y1={hips.L.y} x2={hips.R.x} y2={hips.R.y} stroke="#fb7185" strokeWidth={3.4} strokeLinecap="round" />
        <polyline points={`${PELVIS.x},${PELVIS.y} ${lumbar.x},${lumbar.y} ${sh.sternum.x},${sh.sternum.y}`} fill="none" stroke="#fb7185" strokeWidth={3.5} strokeLinecap="round" />
        <polyline
          points={`${sh.L.x + (rig.L_arm.shX ?? 0)},${sh.L.y + (rig.L_arm.shY ?? 0)} ${sh.sternum.x},${sh.sternum.y} ${sh.R.x + (rig.R_arm.shX ?? 0)},${sh.R.y + (rig.R_arm.shY ?? 0)}`}
          fill="none"
          stroke="#fb7185"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={PELVIS.x} cy={PELVIS.y} r={5.8} fill="#fff" stroke="#fb7185" strokeWidth={2.4} />
        <circle cx={lumbar.x} cy={lumbar.y} r={4.5} fill="#fff" stroke="#fb7185" strokeWidth={2} />
        <circle cx={sh.sternum.x} cy={sh.sternum.y} r={5} fill="#fff" stroke="#fb7185" strokeWidth={2.2} />

        <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 356)`}>
          <line x1={sh.sternum.x} y1={sh.sternum.y} x2={200 + (rig.faceTurn ?? bt) * 14} y2={216} stroke="#f472b6" strokeWidth={2.5} strokeDasharray="4 4" />
          <circle cx={200 + (rig.faceTurn ?? bt) * 14} cy={216} r={5} fill="#f472b6" stroke="#fff" strokeWidth={1.5} />
        </g>

        {renderArmSkeleton(sh.L, rig.L_arm, -1)}
        {renderArmSkeleton(sh.R, rig.R_arm, 1)}
      </g>
    </g>
  );
};

// ---------------- Hợp nhất ghi đè bàn tay & khung xương ----------------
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

const computeSoleY = (hipY: number, leg: LegRig): number => {
  const d1 = dirVec(leg.thigh);
  const d2 = dirVec(leg.thigh + leg.knee);
  const tLen = THIGH * (leg.thighScale ?? 1);
  const sLen = SHIN * (leg.shinScale ?? 1);
  const ankleY = hipY + d1.y * tLen + d2.y * sLen;
  return ankleY + SHOE_H;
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
}> = ({ def, actor, f, env, productColors, fps = 30, skinOpacity = 1 }) => {
  const [uid] = React.useState(() => `c${uidCounter++}`);
  const pose: Pose = actor.pose ?? 'idle';
  const expr = actor.expr ?? 'neutral';
  const scale = actor.scale ?? 1;
  const female = def.gender === 'female';
  const skin = actor.glow ? shade(def.skin, 12) : def.skin;
  const skinShade = shade(skin, -26);
  const eyeColor = def.eyeColor ?? '#6b4128';

  const enter = actor.enter ?? 'pop';
  const sp = springPop(f, fps, 12, 160);
  const enterScale = enter === 'pop' ? 0.86 + 0.14 * sp : 1;
  const squash = enter === 'pop' ? 1 + (1 - sp) * 0.06 : 1;
  const slide = enter === 'left' ? (1 - sp) * -700 : enter === 'right' ? (1 - sp) * 700 : 0;

  const excited = pose === 'cheer' || pose === 'wave' || pose === 'jump' || pose === 'run' || Boolean(actor.talking);
  let rig = solvePose(pose, f, excited);
  rig = mergeRig(rig, actor.rig);
  rig = {
    ...rig,
    L_arm: applyHandOverride(rig.L_arm, actor.handL),
    R_arm: applyHandOverride(rig.R_arm, actor.handR),
  };

  const bt = rig.bodyTurn ?? 0;
  const ft = rig.faceTurn ?? bt * 0.85;
  const look = actor.look ?? ft * 0.6;

  const shAnchors = getShoulderAnchors(bt);
  const hipAnchors = getHipAnchors(bt);

  const soleL = computeSoleY(hipAnchors.L.y + (rig.L_leg.hipY ?? 0), rig.L_leg);
  const soleR = computeSoleY(hipAnchors.R.y + (rig.R_leg.hipY ?? 0), rig.R_leg);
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

  const bottom = def.bottom ?? (female ? 'skirt' : 'pants');
  const pants = def.pants ?? (female ? '#5b6fb0' : '#34405e');
  const legFill = bottom === 'skirt' ? skin : pants;
  const shoes = def.shoes ?? '#e85d5d';
  const shirtD = shade(def.shirt, -28);
  const faceClip = `face${uid}`;

  const legSpread = Math.max(0, Math.abs(rig.L_leg.thigh - rig.R_leg.thigh));
  const skirtFlare = legSpread * 0.55;

  // Khi khuỷu tay đưa ra phía ngoài thân (-side * s >= 18°), tay áo gài tự nhiên sau bờ vai;
  // khi khuỷu tay khép vào trước ngực (crossed, think, squeeze...), cả tay áo lẫn bắp tay đều nằm trước áo để không bao giờ hở mảng da rời!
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
        sh={sideKey === 'L' ? shAnchors.L : shAnchors.R}
        arm={arm}
        shirt={def.shirt}
        skin={skin}
        side={side}
        inFrontOfTorso={!tucked}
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
        sh={sideKey === 'L' ? shAnchors.L : shAnchors.R}
        arm={arm}
        skin={skin}
        side={side}
        productColors={productColors}
        bridgeUpperSkin={tucked}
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

  const shadowScale = Math.max(0.5, 1 - airHeight / 220);

  // Thân áo giải phẫu có eo thon nhẹ (nữ) / vai thể thao (nam) và dịch tâm theo góc xoay 2.5D bodyTurn
  const torsoCx = 200 + bt * 10;
  const shHalf = (female ? 70 : 76) * (1 - Math.abs(bt) * 0.18);
  const waistHalf = (female ? 58 : 66) * (1 - Math.abs(bt) * 0.16);
  const hipHalf = (female ? 66 : 68) * (1 - Math.abs(bt) * 0.16);
  const collarCx = 200 + bt * 16;

  const shirtPath = `M${torsoCx - shHalf + 8},372 C${torsoCx - shHalf * 0.65},363 ${collarCx - 22},360 ${collarCx},362 C${collarCx + 22},360 ${torsoCx + shHalf * 0.65},363 ${torsoCx + shHalf - 8},372 C${torsoCx + shHalf + 4},379 ${torsoCx + shHalf + 5},398 ${torsoCx + shHalf},430 L${torsoCx + waistHalf},502 L${torsoCx + hipHalf},578 C${torsoCx + 26},588 ${torsoCx - 26},588 ${torsoCx - hipHalf},578 L${torsoCx - waistHalf},502 L${torsoCx - shHalf},430 C${torsoCx - shHalf - 5},398 ${torsoCx - shHalf - 4},379 ${torsoCx - shHalf + 8},372 Z`;

  // Dịch chuyển các nét mặt theo góc xoay đầu 2.5D (faceTurn)
  const fShift = ft * 18;
  const eyeScaleL = ft > 0 ? 1 - ft * 0.1 : 1;
  const eyeScaleR = ft < 0 ? 1 + ft * 0.1 : 1;

  return (
    <g transform={`translate(${px + slide},${py}) scale(${(k * enterScale * flip) / squash},${k * enterScale * squash}) translate(${-LW / 2},${-FEET})`}>
      <defs>
        <clipPath id={faceClip}>
          <path d={FACE} />
        </clipPath>
      </defs>
      <ellipse
        cx={200 + rig.pelvisX}
        cy={796}
        rx={108 * shadowScale}
        ry={16 * shadowScale}
        fill="#1a1020"
        opacity={0.2 * shadowScale}
      />
      {actor.glow && <circle cx={200} cy={225} r={245} fill="url(#glowGrad)" opacity={0.75 + Math.sin(f / 6) * 0.2} />}

      <g transform={`translate(${rig.pelvisX},${groundOffset}) rotate(${rig.pelvisRot} ${PELVIS.x} ${PELVIS.y})`}>
        <g opacity={skinOpacity}>
          {/* 1. Chân 2.5D */}
          {orderedLegs.map((item) => (
            <LegView
              key={item.key}
              hip={item.hip}
              leg={item.leg}
              bottom={bottom}
              fill={legFill}
              shoes={shoes}
              side={item.side}
            />
          ))}

          {/* 2. Thân trên xoay quanh khớp thắt lưng / xương chậu */}
          <g transform={`translate(${rig.torsoLeanX ?? 0},0) rotate(${rig.torsoRot} ${PELVIS.x} ${PELVIS.y}) scale(1,${rig.torsoSquash ?? 1})`}>
            {/* Các phần cánh tay ở lớp sau lưng */}
            {armKeys.map((kSide) => renderArmUpperPart(kSide, true))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'back'))}

            {/* Thân áo chuẩn giải phẫu */}
            <path d={shirtPath} fill={def.shirt} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path
              d={`M${torsoCx + shHalf - 16},376 C${torsoCx + shHalf},392 ${torsoCx + waistHalf - 2},446 ${torsoCx + hipHalf - 6},574 L${torsoCx + hipHalf},577 L${torsoCx + waistHalf},502 L${torsoCx + shHalf},430 Z`}
              fill={shirtD}
              opacity={0.5}
            />
            {/* Nếp gấp vải & đường dọc thân áo 2.5D */}
            <path
              d={`M${torsoCx - waistHalf * 0.55},466 C${torsoCx - 16},478 ${torsoCx - 6},494 ${torsoCx - 2},512 M${torsoCx + waistHalf * 0.52},486 C${torsoCx + 22},504 ${torsoCx + 18},524 ${torsoCx + 20},544`}
              stroke={shirtD}
              strokeWidth={3.6}
              fill="none"
              strokeLinecap="round"
              opacity={0.65}
            />
            {/* Cổ áo chữ U / tròn */}
            <path
              d={`M${collarCx - 24},364 C${collarCx - 14},384 ${collarCx + 14},384 ${collarCx + 24},364`}
              fill={skinShade}
              stroke={OUT}
              strokeWidth={SW}
            />

            {/* Váy xếp ly xoè động hoặc Cạp quần */}
            {bottom === 'skirt' ? (
              <g>
                <path
                  d={`M${torsoCx - hipHalf + 2},556 L${torsoCx + hipHalf - 2},556 L${torsoCx + hipHalf + 28 + skirtFlare},652 C${torsoCx + 38},668 ${torsoCx - 38},668 ${torsoCx - hipHalf - 28 - skirtFlare},652 Z`}
                  fill={pants}
                  stroke={OUT}
                  strokeWidth={SW}
                  strokeLinejoin="round"
                />
                <path
                  d={`M${torsoCx - 28},568 L${torsoCx - 42 - skirtFlare * 0.35},656 M${torsoCx},570 L${torsoCx + bt * 6},662 M${torsoCx + 28},568 L${torsoCx + 42 + skirtFlare * 0.35},656`}
                  stroke={shade(pants, -25)}
                  strokeWidth={3.6}
                  opacity={0.7}
                />
              </g>
            ) : (
              <rect
                x={torsoCx - hipHalf - 1}
                y={556}
                width={hipHalf * 2 + 2}
                height={26}
                rx={7}
                fill={shade(pants, -12)}
                stroke={OUT}
                strokeWidth={SW}
              />
            )}

            {/* 3. Cẳng tay + Bàn tay lớp trước ngực (tuân thủ armOrder để khoanh tay / mở hũ đúng lớp!) */}
            {armKeys.map((kSide) => renderArmUpperPart(kSide, false))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overTorso'))}

            {/* 4. Cổ + Đầu xoay quanh đốt sống cổ C7 */}
            <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 356)`}>
              {/* Cổ thanh thoát */}
              <path
                d={`M${181 + bt * 8},314 L${181 + bt * 10},368 C${192 + bt * 10},375 ${208 + bt * 10},375 ${219 + bt * 10},368 L${219 + bt * 8},314 Z`}
                fill={skin}
                stroke={OUT}
                strokeWidth={SW}
              />
              <path
                d={`M${181 + bt * 8},324 C${192 + bt * 8},342 ${208 + bt * 8},342 ${219 + bt * 8},324 L${219 + bt * 9},340 C${208 + bt * 9},354 ${192 + bt * 9},354 ${181 + bt * 9},340 Z`}
                fill={skinShade}
              />
              <HairBack def={def} faceTurn={ft} />

              {/* Tai hai bên (ẩn bớt tai xa khi quay nghiêng 3/4) */}
              <g fill={skin} stroke={OUT} strokeWidth={SW}>
                {ft < 0.55 && <path d="M84,218 C64,208 58,244 74,256 C80,262 86,258 88,250 Z" />}
                {ft > -0.55 && <path d="M316,218 C336,208 342,244 326,256 C320,262 314,258 312,250 Z" />}
              </g>

              <path d={FACE} fill={skin} />
              <g clipPath={`url(#${faceClip})`}>
                <path d="M278,104 C324,158 330,270 264,334 L340,334 L340,104 Z" fill={skinShade} opacity={0.52} />
                <path d="M64,140 C124,184 276,184 336,140 L336,86 L64,86 Z" fill={skinShade} opacity={0.46} />
                <ellipse cx={138} cy={166} rx={34} ry={17} fill="#fff" opacity={0.18} />
              </g>
              <path d={FACE} fill="none" stroke={OUT} strokeWidth={SW} />

              {/* Má hồng */}
              <g opacity={expr === 'shy' || expr === 'love' ? 0.85 : female || actor.glow ? 0.5 : 0.25}>
                <ellipse cx={122 + fShift * 0.85} cy={274} rx={22} ry={11} fill="#ff7f97" />
                <ellipse cx={278 + fShift * 0.85} cy={274} rx={22} ry={11} fill="#ff7f97" />
                {(expr === 'shy' || expr === 'love') && (
                  <path
                    transform={`translate(${fShift * 0.85},0)`}
                    d="M110,270 l6,-6 M122,272 l6,-6 M134,274 l6,-6 M268,270 l6,-6 M280,272 l6,-6 M292,274 l6,-6"
                    stroke="#e0526e"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  />
                )}
              </g>

              <Eye cx={154 + fShift} expr={expr} blink={blink} look={look} skin={skin} color={eyeColor} female={female} side={-1} scaleX={eyeScaleL} uid={uid} />
              <Eye cx={246 + fShift} expr={expr} blink={blink} look={look} skin={skin} color={eyeColor} female={female} side={1} scaleX={eyeScaleR} uid={uid} />

              {/* Sống mũi 2.5D */}
              <path
                d={`M${200 + fShift * 1.1},256 C${196 + fShift * 1.15},265 ${198 + fShift * 1.15},271 ${205 + fShift * 1.15},271`}
                stroke={shade(skin, -70)}
                strokeWidth={3.2}
                fill="none"
                strokeLinecap="round"
              />
              <Mouth expr={expr} open={mouthOpen} cx={200 + fShift} />

              {def.glasses && (
                <g fill="none" stroke="#2b2b2b" strokeWidth={5.2} transform={`translate(${fShift},0)`}>
                  <rect x={112} y={190} width={82} height={74} rx={24} />
                  <rect x={206} y={190} width={82} height={74} rx={24} />
                  <path d="M194,222 L206,222" />
                </g>
              )}

              {actor.oily && (
                <g transform={`translate(${fShift * 0.6},0)`}>
                  <ellipse cx={200} cy={134} rx={36} ry={10} fill="#fff" opacity={0.55} />
                  <ellipse cx={204} cy={260} rx={6.5} ry={11} fill="#fff" opacity={0.6} />
                  <ellipse cx={128} cy={258} rx={12} ry={6.5} fill="#fff" opacity={0.45} />
                  {[
                    [118, 288],
                    [136, 302],
                    [274, 284],
                    [288, 300],
                    [252, 142],
                    [154, 142],
                    [260, 298],
                  ].map(([x, y], i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r={4.2 + (i % 3) * 1.6} fill={i % 2 ? '#d0605a' : '#8a6a52'} opacity={0.9} />
                      <circle cx={x - 1.2} cy={y - 1.2} r={1.2} fill="#fff" opacity={0.6} />
                    </g>
                  ))}
                </g>
              )}

              {actor.glow &&
                [
                  [104, 178, 0],
                  [296, 174, 2],
                  [126, 312, 4],
                  [276, 314, 1],
                  [200, 106, 3],
                ].map(([x, y, ph], i) => (
                  <Star key={i} x={x} y={y} r={13 + 5 * Math.sin(f / 4 + ph)} o={0.6 + 0.4 * Math.sin(f / 4 + ph)} />
                ))}

              <HairFront def={def} faceTurn={ft} />
              <Brows expr={expr} color={shade(def.hairColor, -15)} female={female} shiftX={fShift} />
            </g>

            {/* 5. Tay & Sản phẩm ở lớp tiền cảnh (trước mặt / tóc để không bao giờ bị tóc cắt ngang sản phẩm!) */}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overHead'))}

            {/* 6. Đạo cụ & hiệu ứng tương tác chuẩn toạ độ */}
            <PropActionFx rig={rig} f={f} shL={shAnchors.L} shR={shAnchors.R} productColors={productColors} />
          </g>
        </g>

        {/* Lớp phủ khung xương toàn thân khi bật showRig */}
        {actor.showRig && <BodyRigOverlay rig={rig} />}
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
