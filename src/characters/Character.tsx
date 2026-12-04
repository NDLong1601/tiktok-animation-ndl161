import React from 'react';
import type { Actor, CharDef, Expr, Pose } from '../types';
import { H, W, shade, springPop } from '../util';
import { computeHandSkeleton, HandRig, resolveHandPreset } from './HandRig';
import { solvePose } from './PoseLibrary';
import { OpenBookProp, ProductBox, ProductTube } from './Props';
import type { ArmRig, BodyRig, LegRig, PartialRigOverride } from './rigTypes';
import {
  FEET,
  getHipAnchorsFor,
  getShoulderAnchorsFor,
  getSkeleton,
  resolveBodyType,
  type SkeletonProfile,
} from './skeletons';

const LW = 400;
const OUT = '#3a2a2e';
const SW = 4.1;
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

// ---------------- Tóc chuẩn tỉ lệ theo đầu chuẩn (pivot tại 200, 358) ----------------
const HairBack: React.FC<{ def: CharDef; faceTurn: number; hairFlow?: number; isChild: boolean }> = ({
  def,
  faceTurn,
  hairFlow = 0,
  isChild,
}) => {
  const d = shade(def.hairColor, -28);
  const shift = -faceTurn * 8 - hairFlow * 18;
  const rot = hairFlow * 10;
  if (def.hair === 'long') {
    const bottomY = isChild ? 430 : 492;
    return (
      <path
        transform={`translate(${shift},0) rotate(${rot} 200 180)`}
        d={`M78,220 C68,126 122,72 202,72 C282,72 334,126 324,220 C330,300 346,386 332,${bottomY} C310,${bottomY + 18} 284,${bottomY + 10} 270,${bottomY - 8} C266,418 258,390 252,372 L150,372 C142,394 134,420 128,${bottomY - 8} C114,${bottomY + 12} 88,${bottomY + 18} 68,${bottomY} C54,386 72,300 78,220 Z`}
        fill={d}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  }
  if (def.hair === 'bob')
    return (
      <path
        transform={`translate(${shift},0) rotate(${rot * 0.6} 200 180)`}
        d="M74,220 C64,126 120,70 202,70 C284,70 336,126 326,220 C332,276 338,320 330,354 C304,368 278,362 260,348 L140,348 C122,362 96,368 70,354 C62,320 70,276 74,220 Z"
        fill={d}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  if (def.hair === 'bun')
    return (
      <g>
        <circle cx={200 - faceTurn * 14} cy={66} r={isChild ? 36 : 42} fill={d} stroke={OUT} strokeWidth={SW} />
        {isChild && (
          <>
            <circle cx={116 - faceTurn * 8} cy={96} r={30} fill={d} stroke={OUT} strokeWidth={SW} />
            <circle cx={284 - faceTurn * 8} cy={96} r={30} fill={d} stroke={OUT} strokeWidth={SW} />
          </>
        )}
      </g>
    );
  return null;
};

const HairFront: React.FC<{ def: CharDef; faceTurn: number; isChild: boolean }> = ({ def, faceTurn, isChild }) => {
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
      const lockLen = def.hair === 'long' ? (isChild ? 386 : 424) : 350;
      return (
        <g>
          <path
            d={`M72,232 C62,120 122,64 204,64 C286,64 340,122 328,234 C332,292 326,356 314,${lockLen} C298,${lockLen - 34} 290,298 284,250 C278,212 264,184 ${244 + tx * 0.6},162 C232,184 208,196 180,192 C194,178 198,166 196,154 C172,184 138,198 114,204 C114,240 112,290 106,334 C102,374 96,${lockLen - 26} 84,${lockLen} C70,356 66,292 72,232 Z`}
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

// ---------------- Khuôn mặt riêng cho Nữ / Nam / Trẻ em ----------------
const FACE_PATHS = {
  // Nữ: cằm V-line thanh thoát mềm mại
  female: 'M200,94 C282,94 320,148 320,216 C320,276 280,328 200,332 C120,328 80,276 80,216 C80,148 118,94 200,94 Z',
  // Nam: xương hàm góc cạnh nam tính hơn
  male: 'M200,92 C284,92 322,146 322,216 C322,268 298,314 252,326 C228,332 172,332 148,326 C102,314 78,268 78,216 C78,146 116,92 200,92 Z',
  // Trẻ em: má bầu bĩnh phúng phính đáng yêu
  child: 'M200,98 C286,98 326,154 326,224 C326,288 288,334 200,334 C112,334 74,288 74,224 C74,154 114,98 200,98 Z',
};

const Eye: React.FC<{
  cx: number;
  expr: Expr;
  blink: number;
  eyeClose?: number;
  look: number;
  skin: string;
  color: string;
  female: boolean;
  isChild: boolean;
  side: 1 | -1;
  scaleX?: number;
  uid: string;
}> = ({ cx, expr, blink, eyeClose = 0, look, skin, color, female, isChild, side, scaleX = 1, uid }) => {
  const cy = isChild ? 236 : 228;
  const childBoost = isChild ? 1.12 : 1.0;
  const rx = 29 * childBoost * (expr === 'surprised' ? 1.12 : 1) * scaleX;
  const ry = 34 * childBoost * (expr === 'surprised' ? 1.12 : 1);

  // Mắt nhắm thư giãn hạnh phúc khi xịt khoáng / ngửi hương / gội đầu
  if (eyeClose > 0.65) {
    return (
      <g>
        <path
          d={`M${cx - rx * 0.88},${cy + 4} Q${cx},${cy + 18} ${cx + rx * 0.88},${cy + 4}`}
          fill="none"
          stroke="#241a1d"
          strokeWidth={6}
          strokeLinecap="round"
        />
        {female && (
          <path
            d={`M${cx + side * rx * 0.85},${cy + 5} l${side * 9},4`}
            stroke="#241a1d"
            strokeWidth={4}
            strokeLinecap="round"
          />
        )}
      </g>
    );
  }

  const sclera = `M${cx - rx},${cy} C${cx - rx},${cy - ry * 1.25} ${cx + rx},${cy - ry * 1.25} ${cx + rx},${cy} C${cx + rx},${cy + ry * 1.05} ${cx - rx},${cy + ry * 1.05} ${cx - rx},${cy} Z`;
  const py = expr === 'sad' ? 8 : expr === 'shy' ? 7 : 3;
  const ix = cx + look * 9.5 + side * -1.5;
  const iy = cy + py;
  const baseIris = (expr === 'surprised' ? 16.5 : 22) * childBoost;
  const irisR = baseIris * scaleX;
  const id = `eye${uid}${side}`;
  // Với shy: sụp nhẹ mí mắt e thẹn (lid = 0.28) + ánh long lanh góc mắt!
  const lid = expr === 'smug' ? 0.48 : expr === 'shy' ? 0.28 : expr === 'sad' ? 0.18 : 0;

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
          <path transform={`translate(${ix},${iy}) scale(1.28)`} d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" />
        ) : (
          <g>
            <ellipse cx={ix} cy={iy} rx={irisR} ry={baseIris} fill={`url(#${id}g)`} />
            <ellipse cx={ix} cy={iy} rx={irisR * 0.45} ry={baseIris * 0.45} fill="#1b1418" />
            <circle cx={ix + 6.5} cy={iy - 8} r={6.8 * childBoost} fill="#fff" />
            <circle cx={ix - 7} cy={iy + 7} r={3.2 * childBoost} fill="#fff" opacity={0.92} />
            {expr === 'shy' && (
              <circle cx={ix + side * 9} cy={iy + 9} r={4.2} fill="#e0f2fe" opacity={0.95} />
            )}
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

const Brows: React.FC<{ expr: Expr; color: string; isMale: boolean; shiftX: number }> = ({
  expr,
  color,
  isMale,
  shiftX,
}) => {
  const m: Record<Expr, [number, number, number]> = {
    neutral: [0, 0, 0],
    happy: [-8, -2, -8],
    sad: [-13, 8, 0],
    worried: [-11, 6, 0],
    // Lông mày chữ bát rõ nét cho biểu cảm ngại ngùng (shy)
    shy: [-14, 9, -2],
    surprised: [-15, -12, -13],
    smug: [4, -6, 3],
    love: [-6, -3, -6],
  };
  const [inner, outer, base] = m[expr];
  const y = 178 + base;
  const w = isMale ? 9.5 : 6.2;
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

const Mouth: React.FC<{ expr: Expr; open: number; cx: number; pose: Pose }> = ({ expr, open, cx, pose }) => {
  const cy = 295;
  const red = '#8c2a3a';

  // Miệng chúm nhỏ xinh khi hút ống hút (drink) hoặc suỵt bí mật (whisper)
  if (pose === 'drink' && open <= 0.12) {
    return <ellipse cx={cx} cy={cy + 2} rx={7.5} ry={6.5} fill={red} stroke={OUT} strokeWidth={3.2} />;
  }

  if (open > 0.12 || expr === 'surprised' || expr === 'happy' || expr === 'love') {
    const o = open > 0.12 ? open : expr === 'surprised' ? 0.52 : 0.46;
    const h = 8 + o * 27;
    const w = expr === 'surprised' ? 15 : expr === 'happy' || expr === 'love' ? 31 : 24;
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
      // Miệng mèo chúm e thẹn (ω) cực rõ biểu cảm ngại ngùng!
      return (
        <path
          d={`M${cx - 16},${cy + 1} C${cx - 10},${cy + 10} ${cx - 2},${cy + 8} ${cx},${cy + 1} C${cx + 2},${cy + 8} ${cx + 10},${cy + 10} ${cx + 16},${cy + 1}`}
          stroke={OUT}
          strokeWidth={4.2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'worried':
      return <path d={`M${cx - 19},${cy + 3} q6.5,-6.5 13,0 q6.5,6.5 13,0 q6.5,-6.5 13,0`} stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case 'smug':
      return <path d={`M${cx - 16},${cy + 3} C${cx},${cy + 10} ${cx + 15},${cy + 7} ${cx + 26},${cy - 6}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 15},${cy + 2} C${cx - 7},${cy + 10} ${cx + 7},${cy + 10} ${cx + 15},${cy + 2}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  }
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

// ---------------- Chân thích ứng theo 3 Bộ Xương (Nam / Nữ / Trẻ em) ----------------
const LegView: React.FC<{
  skel: SkeletonProfile;
  hip: { x: number; y: number };
  leg: LegRig;
  bottom: 'skirt' | 'pants';
  fill: string;
  shoes: string;
  side: 1 | -1;
}> = ({ skel, hip, leg, bottom, fill, shoes, side }) => {
  const lt = skel.limbThickness;
  const rTop = (bottom === 'skirt' ? 16 : 20.5) * lt;
  const rKnee = (bottom === 'skirt' ? 14 : 18) * lt;
  const rAnkle = (bottom === 'skirt' ? 11.2 : 15.5) * lt;
  const fillD = shade(fill, -26);
  const hx = hip.x + (leg.hipX ?? 0);
  const hy = hip.y + (leg.hipY ?? 0);
  const thighLen = skel.thigh * (leg.thighScale ?? 1);
  const shinLen = skel.shin * (leg.shinScale ?? 1);
  const toeRot = leg.toe ?? 0;
  const shoeScale = skel.bodyType === 'child' ? 0.84 : skel.bodyType === 'male' ? 1.06 : 0.96;

  const ft = leg.footTurn ?? side * 0.25;
  const dirSign = ft >= 0 ? 1 : -1;
  const profileAmt = Math.min(1, Math.abs(ft));

  return (
    <g transform={`translate(${hx},${hy}) rotate(${leg.thigh})`}>
      <line x1={0} y1={0} x2={0} y2={thighLen} stroke={OUT} strokeWidth={rTop * 2 + SW * 2} strokeLinecap="round" />
      <g transform={`translate(0,${thighLen}) rotate(${leg.knee})`}>
        <line x1={0} y1={0} x2={0} y2={shinLen} stroke={OUT} strokeWidth={rKnee * 2 + SW * 2} strokeLinecap="round" />
        <path
          d={`M${-rKnee},0 L${rKnee},0 L${rAnkle},${shinLen} C${rAnkle},${shinLen + 8} ${-rAnkle},${shinLen + 8} ${-rAnkle},${shinLen} Z`}
          fill={fill}
        />
        <circle cx={0} cy={0} r={rKnee} fill={fill} />
        <line x1={side * (rKnee - 5)} y1={8} x2={side * (rAnkle - 4.5)} y2={shinLen - 8} stroke={fillD} strokeWidth={5 * lt} strokeLinecap="round" opacity={0.48} />

        {bottom === 'skirt' && (
          <path
            d={`M${-rAnkle - 1},${shinLen - 15 * lt} L${rAnkle + 1},${shinLen - 15 * lt} L${rAnkle},${shinLen + 2} L${-rAnkle},${shinLen + 2} Z`}
            fill="#ffffff"
            stroke={OUT}
            strokeWidth={2.8}
          />
        )}

        <g transform={`translate(0,${shinLen}) rotate(${leg.ankle}) scale(${dirSign * shoeScale},${shoeScale})`}>
          {profileAmt > 0.45 ? (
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

      <path
        d={`M${-rTop},0 C${-rTop},-12 ${rTop},-12 ${rTop},0 L${rKnee},${thighLen} C${rKnee},${thighLen + 8} ${-rKnee},${thighLen + 8} ${-rKnee},${thighLen} Z`}
        fill={fill}
      />
      <line x1={side * (rTop - 5)} y1={6} x2={side * (rKnee - 5)} y2={thighLen - 6} stroke={fillD} strokeWidth={5 * lt} strokeLinecap="round" opacity={0.48} />
    </g>
  );
};

// ---------------- Cánh Tay Co Giãn Linh Hoạt (Elastic Upper Arm + Forearm + Scalable Hand) ----------------
const ArmUpperSleeve: React.FC<{
  skel: SkeletonProfile;
  sh: { x: number; y: number };
  arm: ArmRig;
  shirt: string;
  skin: string;
  side: 1 | -1;
  inFrontOfTorso?: boolean;
}> = ({ skel, sh, arm, shirt, skin, side, inFrontOfTorso }) => {
  const lt = skel.limbThickness;
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = skel.ua * (arm.uaScale ?? 1);
  const sleeveLen = Math.min(42 * lt, uaLen * 0.56);
  const skinD = shade(skin, -22);
  const rShoulder = 14.8 * lt;
  const rElbow = 12.6 * lt;
  const slW = 20.5 * lt;
  const upperShape = `M${-rShoulder},0 A${rShoulder},${rShoulder} 0 0 1 ${rShoulder},0 L${rElbow},${uaLen} A${rElbow},${rElbow} 0 0 1 ${-rElbow},${uaLen} Z`;

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <path d={upperShape} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
      <path d={upperShape} fill={skin} />
      <line x1={side * 6 * lt} y1={sleeveLen - 4} x2={side * 5 * lt} y2={uaLen - 8} stroke={skinD} strokeWidth={4.4 * lt} strokeLinecap="round" opacity={0.44} />
      <path
        d={`M${-slW},-7 C${-slW},-21 ${slW},-21 ${slW},-7 L${slW * 0.9},${sleeveLen} C8,${sleeveLen + 6} -8,${sleeveLen + 6} ${-slW * 0.9},${sleeveLen} Z`}
        fill={shirt}
        stroke={OUT}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {inFrontOfTorso && <circle cx={-side * 8 * lt} cy={-2} r={13.5 * lt} fill={shirt} />}
      <path d={`M${side * 9.5 * lt},-5 L${side * 9 * lt},${sleeveLen - 6}`} stroke={shade(shirt, -30)} strokeWidth={5.5 * lt} opacity={0.46} strokeLinecap="round" />
    </g>
  );
};

const ArmForeHand: React.FC<{
  skel: SkeletonProfile;
  sh: { x: number; y: number };
  arm: ArmRig;
  skin: string;
  side: 1 | -1;
  productColors?: [string, string];
  bridgeUpperSkin: boolean;
}> = ({ skel, sh, arm, skin, side, productColors, bridgeUpperSkin }) => {
  const lt = skel.limbThickness;
  const sx = sh.x + (arm.shX ?? 0);
  const sy = sh.y + (arm.shY ?? 0);
  const uaLen = skel.ua * (arm.uaScale ?? 1);
  const faLen = skel.fa * (arm.faScale ?? 1);
  const sleeveEnd = Math.min(44 * lt, uaLen * 0.58);
  const rel = normalizeDeg(arm.f - arm.s);
  const wristRot = arm.w ?? 0;
  const skinD = shade(skin, -22);
  const rElbow = 12.6 * lt;
  const rWrist = 9.5 * lt;
  const foreShape = `M${-rElbow},0 A${rElbow},${rElbow} 0 0 1 ${rElbow},0 L${rWrist},${faLen} A${rWrist},${rWrist} 0 0 1 ${-rWrist},${faLen} Z`;
  const foldSide = rel >= 0 ? -1 : 1;
  const handTotalScale = skel.handScale * (arm.handScale ?? 1);

  return (
    <g transform={`translate(${sx},${sy}) rotate(${arm.s})`}>
      <g transform={`translate(0,${uaLen}) rotate(${rel})`}>
        <path d={foreShape} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
        {bridgeUpperSkin && uaLen > sleeveEnd + 3 && (
          <g transform={`rotate(${-rel})`}>
            <path d={`M${-rElbow - 0.5},${sleeveEnd - uaLen} L${rElbow + 0.5},${sleeveEnd - uaLen} L${rElbow},0 L${-rElbow},0 Z`} fill={skin} />
          </g>
        )}
        <circle cx={0} cy={0} r={rElbow + 0.4} fill={skin} />
        <path d={foreShape} fill={skin} />
        <line x1={side * 4.8 * lt} y1={9} x2={side * 3.8 * lt} y2={faLen - 7} stroke={skinD} strokeWidth={4.2 * lt} strokeLinecap="round" opacity={0.46} />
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

// ---------------- Hiệu ứng Đạo cụ Tương tác (Trước & Sau lớp Bàn tay overHead) ----------------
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
}> = ({ skel, rig, f, shL, shR, productColors }) => {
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
        {/* Vòng sóng âm vỗ tay + tia sáng vàng cam nổi bật */}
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
    // Bổ sung hạt sương đọng mát lạnh & ánh sáng lấp lánh ngay trên gò má khi tia xịt chạm vào!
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
    // 3 chấm kem trắng trên hai má khi đang thoa kem (apply)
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
    // Đám bọt dầu gội trắng bồng bềnh trên đỉnh đầu cho động tác washHair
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
        <path
          d="M-8,-14 C-8,-24 10,-24 10,-12 C10,-4 0,-3 0,5"
          fill="none"
          stroke="#e11d48"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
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
          <ellipse cx={0} cy={4} rx={44} ry={10} fill="#cbd5e1" stroke={OUT} strokeWidth={3} />
          <rect x={-36} y={4} width={72} height={18} rx={4} fill="#f8fafc" stroke={OUT} strokeWidth={3} />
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

// ---------------- Lớp Phủ Khung Xương Toàn Thân (Tương thích cả 3 Bộ Xương Nam/Nữ/Trẻ em) ----------------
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
}> = ({ def, actor, f, env, productColors, fps = 30, skinOpacity = 1 }) => {
  const [uid] = React.useState(() => `c${uidCounter++}`);
  const pose: Pose = actor.pose ?? 'idle';
  const expr: Expr = actor.expr ?? (pose === 'shy' ? 'shy' : 'neutral');
  const scale = actor.scale ?? 1;

  const bodyType = resolveBodyType(def);
  const skel = getSkeleton(bodyType);
  const female = def.gender === 'female';
  const isMale = bodyType === 'male';
  const isChild = bodyType === 'child';

  const skin = actor.glow ? shade(def.skin, 12) : def.skin;
  const skinShade = shade(skin, -26);
  const eyeColor = def.eyeColor ?? '#6b4128';

  const enter = actor.enter ?? 'pop';
  const sp = springPop(f, fps, 12, 160);
  const enterScale = enter === 'pop' ? 0.86 + 0.14 * sp : 1;
  const squash = enter === 'pop' ? 1 + (1 - sp) * 0.06 : 1;
  const slide = enter === 'left' ? (1 - sp) * -700 : enter === 'right' ? (1 - sp) * 700 : 0;

  const excited = pose === 'cheer' || pose === 'wave' || pose === 'jump' || pose === 'run' || pose === 'celebrate' || Boolean(actor.talking);
  let rig = solvePose(pose, f, excited, bodyType);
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

  const bottom = def.bottom ?? (female ? 'skirt' : 'pants');
  const pants = def.pants ?? (female ? '#5b6fb0' : '#34405e');
  const legFill = bottom === 'skirt' ? skin : pants;
  const shoes = def.shoes ?? '#e85d5d';
  const shirtD = shade(def.shirt, -28);
  const facePath = FACE_PATHS[bodyType];
  const faceClip = `face${uid}`;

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
        skel={skel}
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

  const shadowWidth = isChild ? 82 : isMale ? 116 : 104;
  const shadowScale = Math.max(0.5, 1 - airHeight / 220);

  // Thân áo riêng theo cấu trúc xương của Nam (chữ V vai rộng), Nữ (eo thon đồng hồ cát), Trẻ em (nhỏ nhắn bầu bĩnh)
  const torsoCx = 200 + bt * 10;
  const shHalf = skel.chestHalfW * (1 - Math.abs(bt) * 0.18);
  const waistHalf = skel.waistHalfW * (1 - Math.abs(bt) * 0.16);
  const hipHalf = skel.hipTorsoHalfW * (1 - Math.abs(bt) * 0.16);
  const collarCx = 200 + bt * 16;

  const topY = skel.neckBaseY - 2;
  const shTopY = skel.shoulderY - 12;
  const armpitY = skel.shoulderY + 34 * skel.limbThickness;
  const waistY = skel.landmarks.waistY - 12;
  const hemY = skel.pelvisY + 8;

  const shirtPath = `M${torsoCx - shHalf + 8},${shTopY} C${torsoCx - shHalf * 0.65},${topY - 6} ${collarCx - 22},${topY - 8} ${collarCx},${topY - 6} C${collarCx + 22},${topY - 8} ${torsoCx + shHalf * 0.65},${topY - 6} ${torsoCx + shHalf - 8},${shTopY} C${torsoCx + shHalf + 4},${shTopY + 7} ${torsoCx + shHalf + 5},${shTopY + 24} ${torsoCx + shHalf},${armpitY} L${torsoCx + waistHalf},${waistY} L${torsoCx + hipHalf},${hemY} C${torsoCx + 24},${hemY + 10} ${torsoCx - 24},${hemY + 10} ${torsoCx - hipHalf},${hemY} L${torsoCx - waistHalf},${waistY} L${torsoCx - shHalf},${armpitY} C${torsoCx - shHalf - 5},${shTopY + 24} ${torsoCx - shHalf - 4},${shTopY + 7} ${torsoCx - shHalf + 8},${shTopY} Z`;

  const neckHalf = isMale ? 21 : isChild ? 15 : 17;
  const fShift = ft * 18;
  const eyeScaleL = ft > 0 ? 1 - ft * 0.1 : 1;
  const eyeScaleR = ft < 0 ? 1 + ft * 0.1 : 1;
  const skirtTopY = skel.pelvisY - 14;
  const skirtBotY = skel.pelvisY + (isChild ? 56 : 78);

  return (
    <g transform={`translate(${px + slide},${py}) scale(${(k * enterScale * flip) / squash},${k * enterScale * squash}) translate(${-LW / 2},${-FEET})`}>
      <defs>
        <clipPath id={faceClip}>
          <path d={facePath} />
        </clipPath>
      </defs>
      <ellipse
        cx={200 + rig.pelvisX}
        cy={796}
        rx={shadowWidth * shadowScale}
        ry={15 * shadowScale}
        fill="#1a1020"
        opacity={0.2 * shadowScale}
      />
      {actor.glow && <circle cx={200} cy={skel.landmarks.eyeY + 20} r={240} fill="url(#glowGrad)" opacity={0.75 + Math.sin(f / 6) * 0.2} />}

      <g transform={`translate(${rig.pelvisX},${groundOffset}) rotate(${rig.pelvisRot} ${pelvisPt.x} ${pelvisPt.y})`}>
        <g opacity={skinOpacity}>
          {/* 1. Chân */}
          {orderedLegs.map((item) => (
            <LegView
              key={item.key}
              skel={skel}
              hip={item.hip}
              leg={item.leg}
              bottom={bottom}
              fill={legFill}
              shoes={shoes}
              side={item.side}
            />
          ))}

          {/* 2. Thân trên (co giãn xoay đúng quanh tâm xương chậu pelvisPt để không bao giờ hở thắt lưng!) */}
          <g transform={`translate(${rig.torsoLeanX ?? 0},0) translate(${pelvisPt.x},${pelvisPt.y}) rotate(${rig.torsoRot}) scale(1,${rig.torsoSquash ?? 1}) translate(${-pelvisPt.x},${-pelvisPt.y})`}>
            {armKeys.map((kSide) => renderArmUpperPart(kSide, true))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'back'))}

            {/* Áo */}
            <path d={shirtPath} fill={def.shirt} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path
              d={`M${torsoCx + shHalf - 15},${shTopY + 4} C${torsoCx + shHalf},${armpitY - 12} ${torsoCx + waistHalf - 2},${waistY} ${torsoCx + hipHalf - 5},${hemY - 3} L${torsoCx + hipHalf},${hemY} L${torsoCx + waistHalf},${waistY} L${torsoCx + shHalf},${armpitY} Z`}
              fill={shirtD}
              opacity={0.5}
            />
            {/* Hoạ tiết sọc ngang năng động trên áo trẻ em để phân biệt trực quan ngay */}
            {isChild && (
              <path
                d={`M${torsoCx - waistHalf + 4},${waistY - 18} L${torsoCx + waistHalf - 4},${waistY - 18}`}
                stroke="#ffffff"
                strokeWidth={9}
                strokeLinecap="round"
                opacity={0.55}
              />
            )}
            <path
              d={`M${collarCx - neckHalf - 5},${topY - 4} C${collarCx - 12},${topY + 16} ${collarCx + 12},${topY + 16} ${collarCx + neckHalf + 5},${topY - 4}`}
              fill={skinShade}
              stroke={OUT}
              strokeWidth={SW}
            />

            {/* Váy hoặc Quần */}
            {bottom === 'skirt' ? (
              <g>
                <path
                  d={`M${torsoCx - hipHalf + 2},${skirtTopY} L${torsoCx + hipHalf - 2},${skirtTopY} L${torsoCx + hipHalf + (isChild ? 20 : 28) + skirtFlare},${skirtBotY} C${torsoCx + 34},${skirtBotY + 14} ${torsoCx - 34},${skirtBotY + 14} ${torsoCx - hipHalf - (isChild ? 20 : 28) - skirtFlare},${skirtBotY} Z`}
                  fill={pants}
                  stroke={OUT}
                  strokeWidth={SW}
                  strokeLinejoin="round"
                />
                <path
                  d={`M${torsoCx - 24},${skirtTopY + 10} L${torsoCx - 36 - skirtFlare * 0.35},${skirtBotY + 4} M${torsoCx},${skirtTopY + 12} L${torsoCx + bt * 5},${skirtBotY + 8} M${torsoCx + 24},${skirtTopY + 10} L${torsoCx + 36 + skirtFlare * 0.35},${skirtBotY + 4}`}
                  stroke={shade(pants, -25)}
                  strokeWidth={3.4}
                  opacity={0.7}
                />
              </g>
            ) : (
              <rect
                x={torsoCx - hipHalf - 1}
                y={skirtTopY}
                width={hipHalf * 2 + 2}
                height={isChild ? 22 : 26}
                rx={7}
                fill={shade(pants, -12)}
                stroke={OUT}
                strokeWidth={SW}
              />
            )}

            {/* 3. Tay lớp trước ngực */}
            {armKeys.map((kSide) => renderArmUpperPart(kSide, false))}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overTorso'))}

            {/* 4. Cổ & Đầu co giãn đúng tỉ lệ từng bộ xương (headPivotY + headScale) */}
            <g transform={`translate(${rig.headX ?? 0},${rig.headY ?? 0}) rotate(${rig.headRot + rig.neckRot} 200 ${skel.headPivotY})`}>
              {/* Cổ */}
              <path
                d={`M${200 - neckHalf + bt * 8},${skel.headPivotY - 36} L${200 - neckHalf + bt * 10},${skel.neckBaseY + 10} C${192 + bt * 10},${skel.neckBaseY + 16} ${208 + bt * 10},${skel.neckBaseY + 16} ${200 + neckHalf + bt * 10},${skel.neckBaseY + 10} L${200 + neckHalf + bt * 8},${skel.headPivotY - 36} Z`}
                fill={skin}
                stroke={OUT}
                strokeWidth={SW}
              />
              <path
                d={`M${200 - neckHalf + bt * 8},${skel.headPivotY - 26} C${192 + bt * 8},${skel.headPivotY - 8} ${208 + bt * 8},${skel.headPivotY - 8} ${200 + neckHalf + bt * 8},${skel.headPivotY - 26} L${200 + neckHalf + bt * 9},${skel.headPivotY - 12} C${208 + bt * 9},${skel.headPivotY + 2} ${192 + bt * 9},${skel.headPivotY + 2} ${200 - neckHalf + bt * 9},${skel.headPivotY - 12} Z`}
                fill={skinShade}
              />

              {/* Nhóm đầu quy chiếu từ (200, 358) của template sang (200, skel.headPivotY) với tỉ lệ skel.headScale */}
              <g transform={`translate(200,${skel.headPivotY}) scale(${skel.headScale}) translate(-200,-358)`}>
                <HairBack def={def} faceTurn={ft} hairFlow={rig.hairFlow} isChild={isChild} />

                <g fill={skin} stroke={OUT} strokeWidth={SW}>
                  {ft < 0.55 && <path d="M84,218 C64,208 58,244 74,256 C80,262 86,258 88,250 Z" />}
                  {ft > -0.55 && <path d="M316,218 C336,208 342,244 326,256 C320,262 314,258 312,250 Z" />}
                </g>

                <path d={facePath} fill={skin} />
                <g clipPath={`url(#${faceClip})`}>
                  <path d="M278,104 C324,158 330,270 264,334 L340,334 L340,104 Z" fill={skinShade} opacity={0.5} />
                  <path d="M64,140 C124,184 276,184 336,140 L336,86 L64,86 Z" fill={skinShade} opacity={0.44} />
                  <ellipse cx={138} cy={166} rx={34} ry={17} fill="#fff" opacity={0.18} />
                </g>
                <path d={facePath} fill="none" stroke={OUT} strokeWidth={SW} />

                {/* Má hồng nổi bật đặc biệt khi shy / love / trẻ em */}
                <g opacity={expr === 'shy' ? 0.94 : expr === 'love' ? 0.85 : isChild ? 0.65 : female || actor.glow ? 0.5 : 0.22}>
                  <ellipse cx={120 + fShift * 0.85} cy={274} rx={expr === 'shy' ? 30 : 23} ry={expr === 'shy' ? 15 : 11.5} fill="#ff6b8b" />
                  <ellipse cx={280 + fShift * 0.85} cy={274} rx={expr === 'shy' ? 30 : 23} ry={expr === 'shy' ? 15 : 11.5} fill="#ff6b8b" />
                  {(expr === 'shy' || expr === 'love') && (
                    <path
                      transform={`translate(${fShift * 0.85},0)`}
                      d="M104,272 l8,-9 M116,274 l8,-9 M128,276 l8,-9 M140,277 l7,-8 M264,272 l8,-9 M276,274 l8,-9 M288,276 l8,-9 M300,277 l7,-8"
                      stroke="#e11d48"
                      strokeWidth={2.9}
                      strokeLinecap="round"
                    />
                  )}
                </g>

                <Eye cx={154 + fShift} expr={expr} blink={blink} eyeClose={rig.eyeClose} look={look} skin={skin} color={eyeColor} female={female} isChild={isChild} side={-1} scaleX={eyeScaleL} uid={uid} />
                <Eye cx={246 + fShift} expr={expr} blink={blink} eyeClose={rig.eyeClose} look={look} skin={skin} color={eyeColor} female={female} isChild={isChild} side={1} scaleX={eyeScaleR} uid={uid} />

                <path
                  d={`M${200 + fShift * 1.1},256 C${196 + fShift * 1.15},265 ${198 + fShift * 1.15},271 ${205 + fShift * 1.15},271`}
                  stroke={shade(skin, -70)}
                  strokeWidth={3.2}
                  fill="none"
                  strokeLinecap="round"
                />
                <Mouth expr={expr} open={mouthOpen} cx={200 + fShift} pose={pose} />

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

                <HairFront def={def} faceTurn={ft} isChild={isChild} />
                <Brows expr={expr} color={shade(def.hairColor, -15)} isMale={isMale} shiftX={fShift} />
              </g>
            </g>

            {/* 5. Vật phẩm cầm 2 tay ở trung tâm ngực (Hộp sản phẩm / Sách mở) nằm dưới lớp bàn tay overHead */}
            <CenterHeldObject skel={skel} rig={rig} productColors={productColors} />

            {/* 6. Bàn tay & Đạo cụ lớp tiền cảnh */}
            {armKeys.map((kSide) => renderArmForePart(kSide, 'overHead'))}

            {/* 7. Hiệu ứng tương tác */}
            <PropActionFx skel={skel} rig={rig} f={f} shL={shAnchors.L} shR={shAnchors.R} productColors={productColors} />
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
