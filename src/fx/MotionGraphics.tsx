import React from 'react';
import type { MgItem, MgTone } from '../types';
import { W, clamp, ease, lerp, springPop } from '../util';

const FONT = 'BVP-Vi, BVP-Latin, sans-serif';
const INK = '#111827';

const TONE_COLOR: Record<MgTone, string> = {
  pain: '#ef4444',
  solution: '#0ea5e9',
  neutral: '#f59e0b',
};

const toneHex = (m: MgItem) => m.color ?? TONE_COLOR[m.tone ?? 'neutral'];

const approxWidth = (s: string, size: number) =>
  [...s].reduce((acc, ch) => {
    if (ch === ' ') return acc + 0.3;
    if (/[0-9]/.test(ch)) return acc + 0.65;
    if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) return acc + 0.72;
    return acc + 0.58;
  }, 0) * size;

const BurstStars: React.FC<{ d: number; r: number; c: string }> = ({ d, r, c }) => {
  if (d <= 0 || d >= 14) return null;
  const u = d / 14;
  return (
    <g opacity={1 - u}>
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2;
        const r0 = r * (0.85 + 0.45 * u);
        const r1 = r0 + r * 0.38 * (1 - u);
        return (
          <line
            key={k}
            x1={Math.cos(a) * r0}
            y1={Math.sin(a) * r0}
            x2={Math.cos(a) * r1}
            y2={Math.sin(a) * r1}
            stroke={c}
            strokeWidth={7}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

const ChuBanner: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const size = 68 * (m.scale ?? 1);
  const text = (m.text ?? '').toUpperCase();
  const c = toneHex(m);
  const bw = Math.min(860, Math.max(280, approxWidth(text, size) + 74));
  const bh = size * 1.45;
  const out = clamp((len - d) / 7);
  const pop = springPop(d, 30, 12, 220);
  const cx = clamp((m.x ?? 0.5) * W, bw / 2 + 28, W - bw / 2 - 28);
  const cy = (m.y ?? 0.16) * 1920;

  return (
    <g transform={`translate(${cx},${cy}) rotate(${m.rot ?? -2.5}) scale(${lerp(0.85, 1, pop) * lerp(0.9, 1, out)})`} opacity={out}>
      <rect x={-bw / 2 + 8} y={-bh / 2 + 10} width={bw} height={bh} rx={20} fill={INK} opacity={0.35} />
      <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={20} fill={c} stroke="#ffffff" strokeWidth={6} />
      <text
        x={0}
        y={size * 0.34}
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight={900}
        fontSize={size}
        fill="#ffffff"
        stroke={INK}
        strokeWidth={10}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {text}
      </text>
      {m.sub && (
        <g opacity={clamp((d - 6) / 6)}>
          <text
            x={0}
            y={bh / 2 + 44}
            textAnchor="middle"
            fontFamily={FONT}
            fontWeight={800}
            fontSize={size * 0.52}
            fill="#ffffff"
            stroke={INK}
            strokeWidth={8}
            paintOrder="stroke"
          >
            {m.sub}
          </text>
        </g>
      )}
    </g>
  );
};

const NumberCounter: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const size = 104 * (m.scale ?? 1);
  const c = toneHex(m);
  const run = 16;
  const u = ease(clamp((d - 2) / run));
  const v = lerp(m.from ?? 0, m.to ?? 0, u);
  const dec = m.decimals ?? 0;
  const txt = `${m.prefix ?? ''}${v.toFixed(dec).replace('.', ',')}${m.suffix ?? ''}`;
  const fullTxt = `${m.prefix ?? ''}${(m.to ?? 0).toFixed(dec).replace('.', ',')}${m.suffix ?? ''}`;
  const w = Math.max(240, approxWidth(fullTxt, size) + 72);
  const h = size * 1.32;
  const cx = clamp((m.x ?? 0.5) * W, w / 2 + 30, W - w / 2 - 30);
  const cy = (m.y ?? 0.22) * 1920;
  const land = d - 2 - run;
  const pop = land >= 0 ? 1 + 0.14 * Math.exp(-land / 4) * Math.cos(land * 0.9) : springPop(d, 30, 11, 210);
  const out = clamp((len - d) / 7);

  return (
    <g transform={`translate(${cx},${cy}) rotate(${m.rot ?? -3})`} opacity={out}>
      <BurstStars d={land} r={w * 0.52} c={c} />
      <g transform={`scale(${pop * lerp(0.9, 1, out)})`}>
        <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={28} fill={INK} opacity={0.35} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill={c} stroke="#ffffff" strokeWidth={7} />
        <text
          x={0}
          y={size * 0.34}
          textAnchor="middle"
          fontFamily={FONT}
          fontWeight={900}
          fontSize={size}
          fill="#ffffff"
          stroke={INK}
          strokeWidth={12}
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          {txt}
        </text>
      </g>
      {m.sub && (
        <text
          x={0}
          y={h / 2 + 44}
          textAnchor="middle"
          fontFamily={FONT}
          fontWeight={800}
          fontSize={42 * (m.scale ?? 1)}
          fill="#ffffff"
          stroke={INK}
          strokeWidth={9}
          paintOrder="stroke"
        >
          {m.sub}
        </text>
      )}
    </g>
  );
};

const CalloutTag: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const c = toneHex(m);
  const size = 46 * (m.scale ?? 1);
  const text = m.text ?? '';
  const tw = Math.max(180, approxWidth(text, size) + 56);
  const ax = (m.ax ?? 0.5) * W;
  const ay = (m.ay ?? 0.45) * 1920;
  const cx = clamp((m.x ?? 0.35) * W, tw / 2 + 30, W - tw / 2 - 30);
  const cy = (m.y ?? 0.16) * 1920;
  const elbowY = cy + (ay > cy ? 44 : -44);
  const draw = ease(clamp((d - 2) / 9));
  const open = springPop(Math.max(0, d - 6), 30, 12, 220);
  const out = clamp((len - d) / 7);
  const L = Math.hypot(cx - ax, elbowY - ay) + Math.abs(elbowY - cy);

  return (
    <g opacity={out}>
      <circle cx={ax} cy={ay} r={22 * (0.9 + 0.15 * Math.sin(d / 3)) * clamp(d / 4)} fill="none" stroke={c} strokeWidth={5} opacity={0.85} />
      <circle cx={ax} cy={ay} r={10 * clamp(d / 4)} fill={c} stroke="#ffffff" strokeWidth={4} />
      <path
        d={`M ${ax} ${ay} L ${cx} ${elbowY} L ${cx} ${cy}`}
        fill="none"
        stroke={INK}
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={L}
        strokeDashoffset={L * (1 - draw)}
      />
      <path
        d={`M ${ax} ${ay} L ${cx} ${elbowY} L ${cx} ${cy}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={L}
        strokeDashoffset={L * (1 - draw)}
      />
      <g transform={`translate(${cx},${cy}) scale(${open})`}>
        <rect x={-tw / 2} y={-size * 0.8} width={tw} height={size * 1.6} rx={size * 0.8} fill={c} stroke="#ffffff" strokeWidth={6} />
        <text
          x={0}
          y={size * 0.32}
          textAnchor="middle"
          fontFamily={FONT}
          fontWeight={900}
          fontSize={size}
          fill="#ffffff"
          stroke={INK}
          strokeWidth={8}
          paintOrder="stroke"
        >
          {text}
        </text>
      </g>
    </g>
  );
};

const StampBadge: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const c = toneHex(m);
  const size = 56 * (m.scale ?? 1);
  const text = (m.text ?? '').toUpperCase();
  const w = Math.max(260, approxWidth(text, size) + 68);
  const h = size * 1.55;
  const cx = clamp((m.x ?? 0.5) * W, w / 2 + 28, W - w / 2 - 28);
  const cy = (m.y ?? 0.22) * 1920;
  const pop = springPop(d, 30, 10, 260);
  const out = clamp((len - d) / 7);
  const slam = d < 6 ? 1.55 - 0.55 * pop : 1;

  return (
    <g transform={`translate(${cx},${cy}) rotate(${m.rot ?? -7}) scale(${slam})`} opacity={clamp(d / 3) * out}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="#ffffff" stroke={c} strokeWidth={9} />
      <rect x={-w / 2 + 9} y={-h / 2 + 9} width={w - 18} height={h - 18} rx={10} fill="none" stroke={c} strokeWidth={3} strokeDasharray="8 6" />
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={c}>
        {text}
      </text>
    </g>
  );
};

const CrossOut: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const cx = (m.x ?? 0.5) * W;
  const cy = (m.y ?? 0.38) * 1920;
  const r = 76 * (m.scale ?? 1);
  const p1 = ease(clamp(d / 6));
  const p2 = ease(clamp((d - 4) / 6));
  const out = clamp((len - d) / 6);
  const c = m.color ?? '#ef4444';

  return (
    <g transform={`translate(${cx},${cy})`} opacity={out}>
      <circle cx={0} cy={0} r={r * 1.15} fill="#ffffff" opacity={0.85} />
      <g stroke={c} strokeWidth={18} strokeLinecap="round">
        <line x1={-r} y1={-r} x2={lerp(-r, r, p1)} y2={lerp(-r, r, p1)} />
        {p2 > 0 && <line x1={r} y1={-r} x2={lerp(r, -r, p2)} y2={lerp(-r, r, p2)} />}
      </g>
    </g>
  );
};

const CompareBars: React.FC<{ m: MgItem; d: number; len: number }> = ({ m, d, len }) => {
  const cols = m.cols ?? [];
  if (!cols.length) return null;
  const maxVal = Math.max(1, ...cols.map((c) => c.value));
  const bw = 480;
  const bh = 250;
  const cx = clamp((m.x ?? 0.5) * W, bw / 2 + 30, W - bw / 2 - 30);
  const cy = (m.y ?? 0.22) * 1920;
  const out = clamp((len - d) / 7);
  const pop = springPop(d, 30, 12, 200);

  return (
    <g transform={`translate(${cx},${cy}) scale(${pop})`} opacity={out}>
      <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={24} fill="#ffffff" opacity={0.94} stroke="#cbd5e1" strokeWidth={5} />
      {cols.map((col, i) => {
        const x = -bw / 2 + (bw / (cols.length + 1)) * (i + 1);
        const barH = 120 * (col.value / maxVal) * ease(clamp((d - i * 4) / 14));
        const isLast = i === cols.length - 1;
        const fill = isLast ? toneHex(m) : '#94a3b8';
        return (
          <g key={i}>
            <rect x={x - 36} y={55 - barH} width={72} height={Math.max(8, barH)} rx={10} fill={fill} stroke={INK} strokeWidth={3.5} />
            <text x={x} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>
              {col.label}
            </text>
            <text x={x} y={40 - barH} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={isLast ? fill : '#475569'}>
              {col.value}{col.unit ?? ''}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export const MotionGraphicsLayer: React.FC<{ items: MgItem[]; f: number; fps: number; shotFrames: number }> = ({
  items,
  f,
  fps,
  shotFrames,
}) => {
  if (!items.length) return null;
  return (
    <g>
      {items.map((m, idx) => {
        const startF = Math.round((m.at ?? 0.08) * fps);
        const lenF = m.dur ? Math.round(m.dur * fps) : Math.max(18, shotFrames - startF);
        const d = f - startF;
        if (d < 0 || d >= lenF) return null;
        switch (m.kind) {
          case 'chu':
            return <ChuBanner key={idx} m={m} d={d} len={lenF} />;
          case 'so':
            return <NumberCounter key={idx} m={m} d={d} len={lenF} />;
          case 'nhan':
            return <CalloutTag key={idx} m={m} d={d} len={lenF} />;
          case 'tem':
            return <StampBadge key={idx} m={m} d={d} len={lenF} />;
          case 'gach':
            return <CrossOut key={idx} m={m} d={d} len={lenF} />;
          case 'soSanh':
            return <CompareBars key={idx} m={m} d={d} len={lenF} />;
          default:
            return null;
        }
      })}
    </g>
  );
};
