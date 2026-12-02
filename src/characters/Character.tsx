import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import type { Actor, CharDef, Expr, Pose } from '../types';
import { H, W, shade } from '../util';
import { ProductTube } from './ProductTube';

/*
 * Nhân vật vector kiểu chibi, đổ bóng cel-shading.
 * Hệ toạ độ cục bộ 400 x 820, chân ở y = 800, tâm đầu (200, 230).
 * Góc tay: 0 = chỉ thẳng xuống; hướng của góc a là (-sin a, cos a).
 *   tay phải màn hình: -90 = duỗi ra ngoài, ±180 = giơ lên, 150 = lên và vào trong
 *   tay trái màn hình:  90 = duỗi ra ngoài, -150 = lên và vào trong
 */
const LW = 400;
const FEET = 800;
const OUT = '#3a2a2e'; // màu viền
const SW = 4.5; // độ dày viền
const SH_L = { x: 140, y: 402 };
const SH_R = { x: 260, y: 402 };
const UA = 100; // cánh tay trên
const FA = 88; // cẳng tay

type ArmPose = { s: number; f: number; hold?: boolean; thumb?: boolean };
type Arms = { L: ArmPose; R: ArmPose; front?: boolean };

const poseArms = (pose: Pose, f: number): Arms => {
  const w = Math.sin(f / 3.5);
  const sway = Math.sin(f / 14) * 3;
  switch (pose) {
    case 'wave': return { L: { s: 8 + sway, f: 2 }, R: { s: -112, f: -162 + w * 22 } };
    case 'point': return { L: { s: 8 + sway, f: 2 }, R: { s: -86, f: -92 } };
    case 'hold': return { L: { s: 8 + sway, f: 2 }, R: { s: -32, f: 152 + Math.sin(f / 10) * 3, hold: true } };
    case 'give': return { L: { s: 8 + sway, f: 2 }, R: { s: -72, f: -84, hold: true } };
    case 'shy': return { L: { s: 163, f: -146 + w * 3 }, R: { s: -163, f: 146 - w * 3 }, front: true };
    case 'wash': return { L: { s: 150, f: -118 + w * 12 }, R: { s: -150, f: 118 - w * 12 }, front: true };
    case 'thumbs': return { L: { s: 8 + sway, f: 2 }, R: { s: -42, f: 172, thumb: true } };
    case 'cheer': return { L: { s: 150 + w * 8, f: 168 + w * 8 }, R: { s: -150 - w * 8, f: -168 - w * 8 }, front: true };
    case 'think': return { L: { s: 8, f: -40 }, R: { s: 16, f: 168 }, front: true };
    case 'sad': return { L: { s: -4, f: -6 }, R: { s: 4, f: 6 } };
    case 'present': return { L: { s: 58 + sway, f: 100 }, R: { s: -58 - sway, f: -100 } };
    case 'idle':
    default: return { L: { s: 9 + sway, f: 3 + sway }, R: { s: -9 - sway, f: -3 - sway } };
  }
};

// ---------------- tóc ----------------
const HairBack: React.FC<{ def: CharDef }> = ({ def }) => {
  const d = shade(def.hairColor, -28);
  if (def.hair === 'long')
    return <path d="M60,235 C46,130 110,66 205,66 C300,66 360,130 344,235 C350,330 372,440 356,540 C330,560 300,552 284,530 C280,470 270,430 262,410 L140,410 C130,440 122,480 116,530 C98,556 66,560 44,540 C30,440 54,330 60,235 Z" fill={d} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />;
  if (def.hair === 'bob')
    return <path d="M56,235 C44,130 110,64 205,64 C300,64 362,130 346,235 C352,300 360,350 352,388 C320,402 290,396 270,380 L130,380 C110,396 80,402 48,388 C40,350 50,300 56,235 Z" fill={d} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />;
  if (def.hair === 'bun')
    return <circle cx={200} cy={62} r={50} fill={d} stroke={OUT} strokeWidth={SW} />;
  return null;
};

const HairFront: React.FC<{ def: CharDef }> = ({ def }) => {
  const c = def.hairColor;
  const hl = shade(c, 55);
  const strands = (
    <g stroke={shade(c, -35)} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.7}>
      <path d="M150,92 C135,120 128,150 130,170" />
      <path d="M245,90 C262,118 270,140 272,160" />
    </g>
  );
  const shine = <path d="M112,128 C150,92 250,88 292,124" stroke={hl} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.45} />;
  switch (def.hair) {
    case 'long':
    case 'bob': {
      const lockLen = def.hair === 'long' ? 470 : 380;
      return (
        <g>
          <path
            d={`M52,250 C40,120 112,56 206,56 C302,56 366,122 352,252 C356,320 350,400 336,${lockLen} C318,${lockLen - 40} 306,330 298,272 C290,228 274,196 252,170 C240,196 212,210 178,206 C194,190 198,176 196,162 C168,196 128,212 100,220 C100,260 98,320 92,370 C86,420 80,${lockLen - 30} 66,${lockLen} C50,400 46,320 52,250 Z`}
            fill={c} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {shine}
          {strands}
          {def.hair === 'long' && <path d="M340,300 C346,360 344,410 336,450" stroke={shade(c, -35)} strokeWidth={3.5} fill="none" opacity={0.6} />}
        </g>
      );
    }
    case 'bun':
      return (
        <g>
          <path d="M54,245 C42,120 112,62 206,62 C300,62 364,120 350,245 C336,190 300,160 250,152 C230,170 196,176 166,168 C140,180 100,200 70,232 Z" fill={c} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {shine}
          {strands}
        </g>
      );
    case 'spiky':
      return (
        <g>
          <path d="M52,236 L40,170 L70,176 L54,112 L104,130 L104,70 L152,104 L170,40 L206,94 L246,38 L262,98 L312,62 L310,124 L360,118 L340,176 L362,184 L350,240 C338,200 318,176 290,168 L272,196 L248,166 L222,194 L200,160 L176,192 L150,164 L124,190 L108,168 C82,180 64,206 52,236 Z" fill={c} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M118,140 C160,100 240,96 290,130" stroke={hl} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.4} />
        </g>
      );
    case 'short':
    default:
      return (
        <g>
          <path d="M50,246 C38,120 112,54 206,54 C304,54 368,120 352,246 C348,214 336,192 318,182 C300,180 284,170 270,150 C252,172 214,180 184,170 C166,166 152,152 144,138 C128,166 102,182 76,188 C64,204 56,224 50,246 Z" fill={c} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M52,236 C54,256 58,270 64,282 L72,282 C68,262 66,248 68,230 Z" fill={c} stroke={OUT} strokeWidth={3} />
          <path d="M348,236 C346,256 342,270 336,282 L328,282 C332,262 334,248 332,230 Z" fill={c} stroke={OUT} strokeWidth={3} />
          {shine}
          {strands}
        </g>
      );
  }
};

// ---------------- mặt ----------------
const FACE = 'M200,96 C300,96 346,160 346,236 C346,306 304,368 200,370 C96,368 54,306 54,236 C54,160 100,96 200,96 Z';

const Eye: React.FC<{ cx: number; expr: Expr; blink: number; look: number; skin: string; color: string; female: boolean; side: 1 | -1; uid: string }> = ({ cx, expr, blink, look, skin, color, female, side, uid }) => {
  const cy = 250;
  const k = expr === 'surprised' ? 1.12 : 1;
  const rx = 36 * k, ry = 42 * k;
  const sclera = `M${cx - rx},${cy} C${cx - rx},${cy - ry * 1.25} ${cx + rx},${cy - ry * 1.25} ${cx + rx},${cy} C${cx + rx},${cy + ry * 1.05} ${cx - rx},${cy + ry * 1.05} ${cx - rx},${cy} Z`;
  const py = expr === 'sad' || expr === 'shy' ? 10 : 4;
  const ix = cx + look * 9 + side * -2, iy = cy + py;
  const irisR = expr === 'surprised' ? 20 : 27;
  const id = `eye${uid}${side}`;
  const lid = expr === 'smug' ? 0.48 : expr === 'sad' ? 0.18 : 0;
  return (
    <g transform={`translate(${cx},${cy}) scale(1,${Math.max(blink, 0.06)}) translate(${-cx},${-cy})`}>
      <defs>
        <clipPath id={id}><path d={sclera} /></clipPath>
        <radialGradient id={id + 'g'} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor={shade(color, 70)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -40)} />
        </radialGradient>
      </defs>
      <path d={sclera} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <rect x={cx - rx} y={cy - ry * 1.3} width={rx * 2} height={16} fill="#d9d2e6" />
        {expr === 'love' ? (
          <path transform={`translate(${ix},${iy}) scale(1.5)`} d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z" fill="#ff4d7d" />
        ) : (
          <g>
            <circle cx={ix} cy={iy} r={irisR} fill={`url(#${id}g)`} />
            <circle cx={ix} cy={iy} r={irisR * 0.45} fill="#1b1418" />
            <circle cx={ix + 8} cy={iy - 10} r={8} fill="#fff" />
            <circle cx={ix - 9} cy={iy + 9} r={3.5} fill="#fff" opacity={0.9} />
          </g>
        )}
        {lid > 0 && <rect x={cx - rx - 2} y={cy - ry * 1.3} width={rx * 2 + 4} height={ry * 2.3 * lid + 6} fill={skin} />}
      </g>
      <path d={sclera} fill="none" stroke={OUT} strokeWidth={3} />
      {/* mí trên đậm */}
      <path d={`M${cx - rx - 4},${cy - (lid ? ry * (1.05 - lid * 2.1) : ry * 0.3)} C${cx - rx * 0.6},${cy - ry * (lid ? 1.0 - lid * 2.1 : 1.2)} ${cx + rx * 0.6},${cy - ry * (lid ? 1.0 - lid * 2.1 : 1.2)} ${cx + rx + 4},${cy - (lid ? ry * (1.05 - lid * 2.1) : ry * 0.3)}`} stroke="#241a1d" strokeWidth={7.5} fill="none" strokeLinecap="round" />
      {female && (
        <path d={`M${cx + side * (rx + 2)},${cy - ry * 0.34} l${side * 13},-4 M${cx + side * (rx - 4)},${cy - ry * 0.62} l${side * 12},-9`} stroke="#241a1d" strokeWidth={5} strokeLinecap="round" />
      )}
    </g>
  );
};

const Brows: React.FC<{ expr: Expr; color: string; female: boolean }> = ({ expr, color, female }) => {
  const m: Record<Expr, [number, number, number]> = {
    neutral: [0, 0, 0], happy: [-10, -2, -10], sad: [-14, 8, 0], worried: [-12, 6, 0], shy: [-8, 4, 0],
    surprised: [-18, -14, -16], smug: [4, -6, 4], love: [-6, -4, -8],
  };
  const [inner, outer, base] = m[expr];
  const y = 192 + base;
  const w = female ? 7 : 10;
  const paths = (
    <>
      <path d={`M108,${y + outer + 6} C125,${y - 8} 160,${y - 8} 178,${y + inner}`} />
      <path d={`M222,${y + inner} C240,${y - 8} 275,${y - 8} 292,${y + outer + 6}`} />
    </>
  );
  return (
    <g fill="none" strokeLinecap="round">
      <g stroke="#ffffff" strokeWidth={w + 5} opacity={0.35}>{paths}</g>
      <g stroke={color} strokeWidth={w}>{paths}</g>
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number }> = ({ expr, open }) => {
  const cx = 200, cy = 326;
  const red = '#8c2a3a';
  if (open > 0.12 || expr === 'surprised' || expr === 'happy' || expr === 'love') {
    const o = open > 0.12 ? open : expr === 'surprised' ? 0.55 : 0.5;
    const h = 10 + o * 34;
    const w = expr === 'surprised' ? 18 : expr === 'happy' || expr === 'love' ? 40 : 28;
    const top = expr === 'happy' || expr === 'love' ? cy - 6 : cy - 2;
    const d = expr === 'surprised'
      ? `M${cx},${cy - h / 2} C${cx + w},${cy - h / 2} ${cx + w},${cy + h / 2 + 6} ${cx},${cy + h / 2 + 6} C${cx - w},${cy + h / 2 + 6} ${cx - w},${cy - h / 2} ${cx},${cy - h / 2} Z`
      : `M${cx - w},${top} C${cx - w * 0.4},${top + 4} ${cx + w * 0.4},${top + 4} ${cx + w},${top} C${cx + w * 0.8},${top + h * 1.2} ${cx - w * 0.8},${top + h * 1.2} ${cx - w},${top} Z`;
    return (
      <g>
        <defs><clipPath id={`m${cx}${expr}`}><path d={d} /></clipPath></defs>
        <path d={d} fill={red} />
        <g clipPath={`url(#m${cx}${expr})`}>
          {expr !== 'surprised' && <rect x={cx - w} y={top - 4} width={w * 2} height={10} fill="#fff" />}
          <ellipse cx={cx} cy={top + h * 1.05} rx={w * 0.6} ry={h * 0.35} fill="#ff8095" />
        </g>
        <path d={d} fill="none" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    );
  }
  switch (expr) {
    case 'sad':
      return <path d={`M${cx - 22},${cy + 10} C${cx - 10},${cy - 4} ${cx + 10},${cy - 4} ${cx + 22},${cy + 10}`} stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'shy':
    case 'worried':
      return <path d={`M${cx - 24},${cy + 4} q8,-8 16,0 q8,8 16,0 q8,-8 16,0`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    case 'smug':
      return <path d={`M${cx - 20},${cy + 4} C${cx},${cy + 12} ${cx + 18},${cy + 8} ${cx + 32},${cy - 8}`} stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 18},${cy + 2} C${cx - 8},${cy + 12} ${cx + 8},${cy + 12} ${cx + 18},${cy + 2}`} stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
};

const Star: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = '#fffbe0' }) => (
  <path transform={`translate(${x},${y}) scale(${r / 10})`} d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10 Z" fill={color} opacity={o} />
);

// ---------------- tay ----------------
const Hand: React.FC<{ skin: string; thumb?: boolean; side: 1 | -1 }> = ({ skin, thumb, side }) => (
  <g>
    <ellipse cx={0} cy={14} rx={21} ry={24} fill={skin} stroke={OUT} strokeWidth={SW} />
    {thumb ? (
      <rect x={-8} y={-30} width={17} height={34} rx={8.5} fill={skin} stroke={OUT} strokeWidth={SW} />
    ) : (
      <ellipse cx={side * -17} cy={4} rx={9} ry={14} fill={skin} stroke={OUT} strokeWidth={SW} transform={`rotate(${side * 30} ${side * -17} 4)`} />
    )}
    <path d="M-10,30 L-10,22 M0,33 L0,24 M10,30 L10,22" stroke={shade(skin, -55)} strokeWidth={2.5} strokeLinecap="round" />
  </g>
);

const Arm: React.FC<{ sh: { x: number; y: number }; p: ArmPose; shirt: string; skin: string; side: 1 | -1; children?: React.ReactNode }> = ({ sh, p, shirt, skin, side, children }) => {
  const rel = p.f - p.s;
  const skinD = shade(skin, -22);
  return (
    <g transform={`translate(${sh.x},${sh.y}) rotate(${p.s})`}>
      {/* cánh tay trên */}
      <path d={`M-20,-6 C-20,-20 20,-20 20,-6 L16,${UA} C16,${UA + 12} -16,${UA + 12} -16,${UA} Z`} fill={skin} stroke={OUT} strokeWidth={SW} />
      <g transform={`translate(0,${UA}) rotate(${rel})`}>
        <path d={`M-16,0 C-16,-12 16,-12 16,0 L13,${FA} C13,${FA + 10} -13,${FA + 10} -13,${FA} Z`} fill={skin} stroke={OUT} strokeWidth={SW} />
        <path d={`M${side * 7},8 L${side * 6},${FA - 6}`} stroke={skinD} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        <g transform={`translate(0,${FA}) rotate(${-p.f})`}>
          {children}
          <g transform={`rotate(${p.f})`}><Hand skin={skin} thumb={p.thumb} side={side} /></g>
        </g>
      </g>
      {/* tay áo ngắn */}
      <path d={`M-25,-12 C-25,-28 25,-28 25,-12 L23,46 C10,54 -10,54 -23,46 Z`} fill={shirt} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M${side * 12},-8 L${side * 12},40`} stroke={shade(shirt, -30)} strokeWidth={7} opacity={0.5} strokeLinecap="round" />
    </g>
  );
};

let uidCounter = 0;

export const Character: React.FC<{
  def: CharDef;
  actor: Actor;
  f: number;
  env: number;
  productColors?: [string, string];
}> = ({ def, actor, f, env, productColors }) => {
  const { fps } = useVideoConfig();
  const [uid] = React.useState(() => `c${uidCounter++}`);
  const pose = actor.pose ?? 'idle';
  const expr = actor.expr ?? 'neutral';
  const scale = actor.scale ?? 1;
  const look = actor.look ?? 0;
  const female = def.gender === 'female';
  const skin = actor.glow ? shade(def.skin, 12) : def.skin;
  const skinShade = shade(skin, -26);
  const arms = poseArms(pose, f);
  const eyeColor = def.eyeColor ?? '#6b4128';

  const enter = actor.enter ?? 'pop';
  const sp = spring({ frame: f, fps, config: { damping: 12, stiffness: 160 } });
  const enterScale = enter === 'pop' ? 0.86 + 0.14 * sp : 1;
  const squash = enter === 'pop' ? 1 + (1 - sp) * 0.06 : 1;
  const slide = enter === 'left' ? (1 - sp) * -700 : enter === 'right' ? (1 - sp) * 700 : 0;

  const excited = pose === 'cheer' || pose === 'wave' || actor.talking;
  const breathe = Math.sin(f / (excited ? 5 : 13));
  const bob = breathe * (excited ? 6 : 2.5);
  const tilt = (pose === 'sad' ? 6 : pose === 'think' ? -5 : 0) + Math.sin(f / 23) * 2;
  const cyc = (f + actor.id.length * 37) % 100;
  const blink = cyc < 2 ? 0.1 : cyc < 4 ? 0.45 : 1;
  const mouthOpen = actor.talking ? env : 0;

  const px = actor.x * W;
  const py = (actor.y ?? 0.88) * H;
  const flip = actor.flip ? -1 : 1;
  const k = scale * 1.1;

  const tube = <ProductTube colors={productColors} size={0.95} />;
  const armsEl = (
    <>
      <Arm sh={SH_L} p={arms.L} shirt={def.shirt} skin={skin} side={-1}>{arms.L.hold ? tube : null}</Arm>
      <Arm sh={SH_R} p={arms.R} shirt={def.shirt} skin={skin} side={1}>{arms.R.hold ? tube : null}</Arm>
    </>
  );
  const bottom = def.bottom ?? (female ? 'skirt' : 'pants');
  const pants = def.pants ?? (female ? '#5b6fb0' : '#34405e');
  const shirtD = shade(def.shirt, -28);
  const faceClip = `face${uid}`;

  const shoe = (x: number) => (
    <g transform={`translate(${x},770)`}>
      <path d="M-30,6 C-30,-14 -14,-22 2,-22 C22,-22 34,-8 34,8 L34,14 L-30,14 Z" fill={def.shoes ?? '#e85d5d'} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-32} y={10} width={68} height={12} rx={6} fill="#fff" stroke={OUT} strokeWidth={SW} />
    </g>
  );

  return (
    <g transform={`translate(${px + slide},${py}) scale(${k * enterScale * flip / squash},${k * enterScale * squash}) translate(${-LW / 2},${-FEET})`}>
      <defs>
        <clipPath id={faceClip}><path d={FACE} /></clipPath>
      </defs>
      <ellipse cx={200} cy={796} rx={115} ry={18} fill="#1a1020" opacity={0.2} />
      {actor.glow && <circle cx={200} cy={240} r={260} fill="url(#glowGrad)" opacity={0.75 + Math.sin(f / 6) * 0.2} />}
      <g transform={`translate(0,${bob})`}>
        {/* chân */}
        {bottom === 'skirt' ? (
          <g>
            <path d="M162,660 L160,770 L188,770 L190,660 Z" fill={skin} stroke={OUT} strokeWidth={SW} />
            <path d="M210,660 L212,770 L240,770 L238,660 Z" fill={skin} stroke={OUT} strokeWidth={SW} />
          </g>
        ) : (
          <g>
            <path d="M146,580 L150,772 L194,772 L198,600 Z" fill={pants} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M202,600 L206,772 L250,772 L254,580 Z" fill={pants} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M232,610 L236,768" stroke={shade(pants, -25)} strokeWidth={8} opacity={0.6} />
          </g>
        )}
        {shoe(172)}
        {shoe(228)}
        {/* thân */}
        {!arms.front && armsEl}
        <path d="M134,400 C152,388 176,384 200,386 C224,384 248,388 266,400 C284,410 290,432 288,470 L284,606 C232,618 168,618 116,606 L112,470 C110,432 116,410 134,400 Z" fill={def.shirt} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M248,404 C270,420 276,450 274,600 L284,604 L288,470 C290,432 284,410 266,400 Z" fill={shirtD} opacity={0.55} />
        <path d="M150,470 C170,480 182,500 186,520 M240,500 C232,520 230,540 232,560" stroke={shirtD} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d="M172,390 C182,412 218,412 228,390" fill={skinShade} stroke={OUT} strokeWidth={SW} />
        {bottom === 'skirt' ? (
          <g>
            <path d="M118,580 L282,580 L316,678 C246,696 154,696 84,678 Z" fill={pants} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M160,592 L140,684 M200,594 L200,690 M240,592 L260,684" stroke={shade(pants, -25)} strokeWidth={4} opacity={0.7} />
          </g>
        ) : (
          <rect x={114} y={580} width={172} height={30} rx={8} fill={shade(pants, -10)} stroke={OUT} strokeWidth={SW} />
        )}
        {/* cổ + đầu */}
        <g transform={`rotate(${tilt} 200 380)`}>
          <path d="M176,340 L176,396 C190,404 210,404 224,396 L224,340 Z" fill={skin} stroke={OUT} strokeWidth={SW} />
          <path d="M176,352 C190,372 210,372 224,352 L224,368 C210,384 190,384 176,368 Z" fill={skinShade} />
          <HairBack def={def} />
          {/* tai */}
          <g fill={skin} stroke={OUT} strokeWidth={SW}>
            <path d="M60,236 C36,226 28,268 48,282 C56,288 64,284 66,276 Z" />
            <path d="M340,236 C364,226 372,268 352,282 C344,288 336,284 334,276 Z" />
          </g>
          <path d={FACE} fill={skin} />
          <g clipPath={`url(#${faceClip})`}>
            {/* đổ bóng cel-shading: bên phải + dưới tóc */}
            <path d="M300,110 C350,170 356,300 280,372 L360,372 L360,110 Z" fill={skinShade} opacity={0.55} />
            <path d="M40,150 C110,200 290,200 360,150 L360,90 L40,90 Z" fill={skinShade} opacity={0.5} />
            <ellipse cx={128} cy={180} rx={40} ry={20} fill="#fff" opacity={0.18} />
          </g>
          <path d={FACE} fill="none" stroke={OUT} strokeWidth={SW} />
          <g opacity={expr === 'shy' || expr === 'love' ? 0.85 : female || actor.glow ? 0.5 : 0.25}>
            <ellipse cx={110} cy={302} rx={28} ry={14} fill="#ff7f97" />
            <ellipse cx={290} cy={302} rx={28} ry={14} fill="#ff7f97" />
            {(expr === 'shy' || expr === 'love') && (
              <path d="M94,296 l8,-8 M108,298 l8,-8 M122,300 l8,-8 M278,296 l8,-8 M292,298 l8,-8 M306,300 l8,-8" stroke="#e0526e" strokeWidth={3} strokeLinecap="round" />
            )}
          </g>
          <Eye cx={146} expr={expr} blink={blink} look={look} skin={skin} color={eyeColor} female={female} side={-1} uid={uid} />
          <Eye cx={254} expr={expr} blink={blink} look={look} skin={skin} color={eyeColor} female={female} side={1} uid={uid} />
          <path d="M198,282 C194,292 196,298 204,298" stroke={shade(skin, -70)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Mouth expr={expr} open={mouthOpen} />
          {def.glasses && (
            <g fill="none" stroke="#2b2b2b" strokeWidth={6}>
              <rect x={96} y={206} width={100} height={88} rx={30} />
              <rect x={204} y={206} width={100} height={88} rx={30} />
              <path d="M196,240 L204,240" />
            </g>
          )}
          {actor.oily && (
            <g>
              <ellipse cx={200} cy={140} rx={44} ry={12} fill="#fff" opacity={0.55} />
              <ellipse cx={206} cy={286} rx={8} ry={13} fill="#fff" opacity={0.6} />
              <ellipse cx={116} cy={282} rx={15} ry={8} fill="#fff" opacity={0.45} />
              {[[104, 318], [126, 336], [290, 314], [306, 334], [262, 150], [148, 150], [272, 330]].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r={5 + (i % 3) * 2} fill={i % 2 ? '#d0605a' : '#8a6a52'} opacity={0.9} />
                  <circle cx={x - 1.5} cy={y - 1.5} r={1.5} fill="#fff" opacity={0.6} />
                </g>
              ))}
            </g>
          )}
          {actor.glow &&
            [[92, 190, 0], [312, 186, 2], [118, 344, 4], [288, 348, 1], [200, 112, 3]].map(([x, y, ph], i) => (
              <Star key={i} x={x} y={y} r={14 + 6 * Math.sin(f / 4 + ph)} o={0.6 + 0.4 * Math.sin(f / 4 + ph)} />
            ))}
          <HairFront def={def} />
          <Brows expr={expr} color={shade(def.hairColor, -15)} female={female} />
        </g>
        {arms.front && armsEl}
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
