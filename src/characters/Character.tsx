import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import type { Actor, CharDef, Expr, Pose } from '../types';
import { H, W, shade } from '../util';
import { ProductTube } from './ProductTube';

// Nhân vật vẽ trong hệ toạ độ cục bộ 400 x 820, chân ở y = 800.
const LW = 400;
const FEET = 800;
const SH_L = { x: 140, y: 395 };
const SH_R = { x: 260, y: 395 };

type ArmSet = { l: number; r: number; lLen?: number; rLen?: number; holdR?: boolean; holdL?: boolean; thumb?: boolean; front?: boolean };

const poseArms = (pose: Pose, f: number): ArmSet => {
  const s = Math.sin(f / 4);
  switch (pose) {
    case 'wave': return { l: 12, r: -150 + s * 18 };
    case 'point': return { l: 12, r: -95 };
    case 'hold': return { l: 12, r: -138 + Math.sin(f / 10) * 4, holdR: true };
    case 'give': return { l: 12, r: -78, holdR: true };
    case 'shy': return { l: -163 + s * 2, r: 163 - s * 2, front: true };
    case 'wash': return { l: -168 + s * 9, r: 168 - s * 9, lLen: 0.95, rLen: 0.95, front: true };
    case 'thumbs': return { l: 12, r: -125, thumb: true };
    case 'cheer': return { l: 150 + s * 10, r: -150 - s * 10, front: true };
    case 'think': return { l: 12, r: 158, rLen: 0.62, front: true };
    case 'sad': return { l: -4, r: 4 };
    case 'present': return { l: 118 + s * 3, r: -118 - s * 3, front: true };
    case 'idle':
    default: return { l: 12 + Math.sin(f / 14) * 3, r: -12 - Math.sin(f / 14) * 3 };
  }
};

const Hair: React.FC<{ def: CharDef; layer: 'back' | 'front' }> = ({ def, layer }) => {
  const c = def.hairColor;
  const d = shade(c, -25);
  if (layer === 'back') {
    if (def.hair === 'long')
      return <path d="M58,210 Q50,90 200,72 Q350,90 342,210 L352,470 Q300,500 260,470 L250,360 L150,360 L140,470 Q100,500 48,470 Z" fill={d} />;
    if (def.hair === 'bob')
      return <path d="M52,210 Q50,80 200,70 Q350,80 348,210 L356,370 Q300,392 250,370 L150,370 Q100,392 44,370 Z" fill={d} />;
    return null;
  }
  switch (def.hair) {
    case 'long':
    case 'bob':
      return (
        <g>
          <path d="M52,222 Q40,70 200,62 Q360,70 348,222 Q330,160 290,150 Q270,185 235,160 Q215,190 185,160 Q160,190 130,158 Q95,170 52,222 Z" fill={c} />
          <path d="M120,95 Q170,75 230,86" stroke={shade(c, 40)} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx={200} cy={58} r={52} fill={d} />
          <path d="M52,215 Q44,72 200,66 Q356,72 348,215 Q320,140 200,138 Q80,140 52,215 Z" fill={c} />
        </g>
      );
    case 'spiky':
      return (
        <path d="M54,200 L44,120 L86,132 L80,70 L130,100 L150,40 L185,92 L220,36 L240,95 L285,50 L292,110 L340,96 L330,150 L352,200 Q330,150 200,142 Q75,150 54,200 Z" fill={c} />
      );
    case 'short':
    default:
      return (
        <g>
          <path d="M50,205 Q44,70 200,64 Q356,70 350,205 Q338,150 300,140 Q250,160 200,140 Q150,165 100,142 Q66,150 50,205 Z" fill={c} />
          <rect x={52} y={190} width={16} height={60} rx={8} fill={c} />
          <rect x={332} y={190} width={16} height={60} rx={8} fill={c} />
        </g>
      );
  }
};

const Eyes: React.FC<{ expr: Expr; blink: number; look: number; skin: string }> = ({ expr, blink, look, skin }) => {
  const big = expr === 'surprised' ? 1.15 : 1;
  const ry = 44 * big * blink;
  const pupilR = expr === 'surprised' ? 10 : 15;
  const py = expr === 'sad' || expr === 'shy' ? 14 : expr === 'worried' ? 6 : 4;
  const eye = (cx: number) => (
    <g key={cx}>
      <ellipse cx={cx} cy={228} rx={40 * big} ry={Math.max(ry, 3)} fill="#fff" stroke="#2a2a2a" strokeWidth={5} />
      {blink > 0.4 &&
        (expr === 'love' ? (
          <path transform={`translate(${cx + look * 8},${232}) scale(1.1)`} d="M0,8 C-18,-6 -10,-20 0,-10 C10,-20 18,-6 0,8 Z" fill="#ff4d7d" />
        ) : (
          <g>
            <circle cx={cx + look * 10} cy={228 + py} r={pupilR} fill="#1d1d1d" />
            <circle cx={cx + look * 10 + 5} cy={228 + py - 6} r={5} fill="#fff" />
          </g>
        ))}
      {expr === 'smug' && <rect x={cx - 46} y={180} width={92} height={46} fill={skin} />}
      {expr === 'smug' && <line x1={cx - 42} y1={226} x2={cx + 42} y2={226} stroke="#2a2a2a" strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
  return <g>{eye(148)}{eye(252)}</g>;
};

const Brows: React.FC<{ expr: Expr; color: string }> = ({ expr, color }) => {
  // dy của đầu trong (gần mũi) và đầu ngoài
  const m: Record<Expr, [number, number, number]> = {
    neutral: [0, 0, 0], happy: [-8, -6, -6], sad: [-14, 6, 0], worried: [-12, 4, 0], shy: [-8, 2, 0],
    surprised: [-20, -16, -14], smug: [6, -6, 8], love: [-8, -6, -6],
  };
  const [inner, outer, base] = m[expr];
  const y = 168 + base;
  return (
    <g stroke={color} strokeWidth={13} strokeLinecap="round" fill="none">
      <path d={`M108,${y + outer} Q145,${y - 10} 182,${y + inner}`} />
      <path d={`M218,${y + inner} Q255,${y - 10} 292,${y + outer}`} />
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number }> = ({ expr, open }) => {
  const cx = 200, cy = 318;
  if (open > 0.12) {
    const h = 8 + open * 34;
    const w = expr === 'happy' || expr === 'love' ? 46 : 32;
    return (
      <g>
        <path d={`M${cx - w},${cy - 4} Q${cx},${cy - 10} ${cx + w},${cy - 4} Q${cx + w * 0.8},${cy + h} ${cx},${cy + h} Q${cx - w * 0.8},${cy + h} ${cx - w},${cy - 4} Z`} fill="#7a1f2b" stroke="#2a2a2a" strokeWidth={4} />
        <ellipse cx={cx} cy={cy + h * 0.72} rx={w * 0.45} ry={h * 0.22} fill="#ff7f8f" />
      </g>
    );
  }
  switch (expr) {
    case 'happy':
    case 'love':
      return <path d={`M${cx - 44},${cy - 6} Q${cx},${cy + 40} ${cx + 44},${cy - 6} Q${cx},${cy + 12} ${cx - 44},${cy - 6} Z`} fill="#7a1f2b" stroke="#2a2a2a" strokeWidth={4} strokeLinejoin="round" />;
    case 'sad':
      return <path d={`M${cx - 26},${cy + 12} Q${cx},${cy - 10} ${cx + 26},${cy + 12}`} stroke="#2a2a2a" strokeWidth={6} fill="none" strokeLinecap="round" />;
    case 'surprised':
      return <ellipse cx={cx} cy={cy + 6} rx={16} ry={20} fill="#7a1f2b" stroke="#2a2a2a" strokeWidth={4} />;
    case 'shy':
    case 'worried':
      return <path d={`M${cx - 26},${cy + 4} q9,-8 17,0 q9,8 17,0 q9,-8 17,0`} stroke="#2a2a2a" strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'smug':
      return <path d={`M${cx - 22},${cy + 4} Q${cx + 10},${cy + 14} ${cx + 34},${cy - 8}`} stroke="#2a2a2a" strokeWidth={6} fill="none" strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 20},${cy + 2} Q${cx},${cy + 12} ${cx + 20},${cy + 2}`} stroke="#2a2a2a" strokeWidth={6} fill="none" strokeLinecap="round" />;
  }
};

const Star: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = '#fff8c4' }) => (
  <path transform={`translate(${x},${y}) scale(${r / 10})`} d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10 Z" fill={color} opacity={o} />
);

const Arm: React.FC<{ sx: number; sy: number; angle: number; len?: number; shirt: string; skin: string; children?: React.ReactNode; thumb?: boolean }> = ({ sx, sy, angle, len = 1, shirt, skin, children, thumb }) => {
  const L = 175 * len;
  return (
    <g transform={`translate(${sx},${sy}) rotate(${angle})`}>
      <rect x={-18} y={-10} width={36} height={L + 10} rx={18} fill={skin} stroke={shade(skin, -40)} strokeWidth={3} />
      <rect x={-21} y={-14} width={42} height={Math.min(80, L * 0.5)} rx={20} fill={shirt} stroke={shade(shirt, -40)} strokeWidth={3} />
      <circle cx={0} cy={L + 4} r={23} fill={skin} stroke={shade(skin, -40)} strokeWidth={3} />
      {thumb && <rect x={-8} y={L + 4} width={16} height={34} rx={8} fill={skin} stroke={shade(skin, -40)} strokeWidth={3} transform={`rotate(180 0 ${L + 4})`} />}
      {children && <g transform={`translate(0,${L + 4}) rotate(${-angle})`}>{children}</g>}
    </g>
  );
};

export const Character: React.FC<{
  def: CharDef;
  actor: Actor;
  f: number; // khung hình tính từ đầu shot
  env: number; // biên độ giọng 0..1
  productColors?: [string, string];
}> = ({ def, actor, f, env, productColors }) => {
  const { fps } = useVideoConfig();
  const pose = actor.pose ?? 'idle';
  const expr = actor.expr ?? 'neutral';
  const scale = actor.scale ?? 1;
  const look = actor.look ?? 0;
  const skin = actor.glow ? shade(def.skin, 14) : def.skin;
  const arms = poseArms(pose, f);

  // xuất hiện
  const enter = actor.enter ?? 'pop';
  const sp = spring({ frame: f, fps, config: { damping: 12, stiffness: 160 } });
  const enterScale = enter === 'pop' ? 0.85 + 0.15 * sp : 1;
  const slide = enter === 'left' ? (1 - sp) * -700 : enter === 'right' ? (1 - sp) * 700 : 0;

  // chuyển động nhẹ
  const excited = pose === 'cheer' || pose === 'wave' || actor.talking;
  const bob = Math.sin(f / (excited ? 5 : 11)) * (excited ? 6 : 3);
  const tilt = (pose === 'sad' ? 7 : 0) + Math.sin(f / 23) * 2.2;
  const cyc = (f + actor.id.length * 37) % 96;
  const blink = cyc < 3 ? 0.08 : cyc < 5 ? 0.5 : 1;
  const mouthOpen = actor.talking ? env : 0;

  const px = actor.x * W;
  const py = (actor.y ?? 0.88) * H;
  const flip = actor.flip ? -1 : 1;
  const k = scale * 1.1;

  const tube = <ProductTube colors={productColors} size={1} />;
  const armsEl = (
    <>
      <Arm sx={SH_L.x} sy={SH_L.y} angle={arms.l} len={arms.lLen} shirt={def.shirt} skin={skin}>
        {arms.holdL ? tube : null}
      </Arm>
      <Arm sx={SH_R.x} sy={SH_R.y} angle={arms.r} len={arms.rLen} shirt={def.shirt} skin={skin} thumb={arms.thumb}>
        {arms.holdR ? tube : null}
      </Arm>
    </>
  );
  const pants = def.pants ?? '#3b4a6b';

  return (
    <g transform={`translate(${px + slide},${py}) scale(${k * enterScale * flip},${k * enterScale}) translate(${-LW / 2},${-FEET})`}>
      {/* bóng dưới chân */}
      <ellipse cx={200} cy={800} rx={120} ry={20} fill="#000" opacity={0.18} />
      {actor.glow && (
        <circle cx={200} cy={230} r={250} fill="url(#glowGrad)" opacity={0.75 + Math.sin(f / 6) * 0.2} />
      )}
      <g transform={`translate(0,${bob})`}>
        {/* chân */}
        <rect x={150} y={585} width={42} height={200} rx={18} fill={pants} />
        <rect x={208} y={585} width={42} height={200} rx={18} fill={pants} />
        <ellipse cx={168} cy={790} rx={34} ry={15} fill="#2b2b2b" />
        <ellipse cx={232} cy={790} rx={34} ry={15} fill="#2b2b2b" />
        {/* thân */}
        {def.gender === 'female' && pose !== 'wash' ? (
          <path d="M140,362 Q200,346 260,362 L300,640 Q200,664 100,640 Z" fill={def.shirt} stroke={shade(def.shirt, -40)} strokeWidth={4} />
        ) : (
          <path d="M138,362 Q200,346 262,362 L282,606 Q200,622 118,606 Z" fill={def.shirt} stroke={shade(def.shirt, -40)} strokeWidth={4} />
        )}
        <path d="M172,358 L200,400 L228,358" fill={shade(def.shirt, -30)} />
        {!arms.front && armsEl}
        {/* cổ + đầu */}
        <g transform={`rotate(${tilt} 200 360)`}>
          <rect x={178} y={320} width={44} height={50} fill={shade(skin, -18)} />
          <Hair def={def} layer="back" />
          <ellipse cx={200} cy={215} rx={150} ry={140} fill={skin} stroke={shade(skin, -45)} strokeWidth={4} />
          <ellipse cx={52} cy={232} rx={18} ry={26} fill={skin} stroke={shade(skin, -45)} strokeWidth={4} />
          <ellipse cx={348} cy={232} rx={18} ry={26} fill={skin} stroke={shade(skin, -45)} strokeWidth={4} />
          {(expr === 'shy' || expr === 'love' || def.gender === 'female' || actor.glow) && (
            <g opacity={expr === 'shy' || expr === 'love' ? 0.75 : 0.35}>
              <ellipse cx={112} cy={292} rx={28} ry={15} fill="#ff7b93" />
              <ellipse cx={288} cy={292} rx={28} ry={15} fill="#ff7b93" />
            </g>
          )}
          <Eyes expr={expr} blink={blink} look={look} skin={skin} />
          <Brows expr={expr} color={shade(def.hairColor, -20)} />
          <path d="M194,262 Q186,284 200,288" stroke={shade(skin, -60)} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Mouth expr={expr} open={mouthOpen} />
          {def.glasses && (
            <g fill="none" stroke="#222" strokeWidth={7}>
              <circle cx={148} cy={228} r={52} />
              <circle cx={252} cy={228} r={52} />
              <line x1={200} y1={224} x2={200} y2={224} />
            </g>
          )}
          {actor.oily && (
            <g>
              <ellipse cx={200} cy={130} rx={46} ry={14} fill="#fff" opacity={0.55} />
              <ellipse cx={205} cy={272} rx={9} ry={16} fill="#fff" opacity={0.6} />
              <ellipse cx={120} cy={275} rx={16} ry={9} fill="#fff" opacity={0.45} />
              {[[110, 310], [130, 330], [285, 305], [300, 330], [260, 145], [150, 140], [270, 320]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 2} fill={i % 2 ? '#c0574f' : '#8a6a52'} opacity={0.85} />
              ))}
            </g>
          )}
          {actor.glow &&
            [[95, 175, 0], [305, 170, 2], [120, 330, 4], [290, 335, 1], [200, 110, 3]].map(([x, y, ph], i) => (
              <Star key={i} x={x} y={y} r={14 + 6 * Math.sin(f / 4 + ph)} o={0.6 + 0.4 * Math.sin(f / 4 + ph)} />
            ))}
          <Hair def={def} layer="front" />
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
