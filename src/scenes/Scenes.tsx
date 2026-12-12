import React from 'react';
import type { SceneName } from '../types';
import { H, W, rand, shade } from '../util';

// Mỗi bối cảnh có 3 lớp: far (xa, trôi chậm), mid, fg (tiền cảnh, vẽ đè lên nhân vật).
// Phong cách: khối low-poly tô màu phẳng, ánh sáng ấm, giống diorama 2.5D.

type P = { f: number; tint?: string };

const LowPolyMountains: React.FC<{ y: number; colors: [string, string]; seed: number; h: number }> = ({ y, colors, seed, h }) => {
  const peaks = Array.from({ length: 7 }, (_, i) => ({ x: -200 + i * 240 + rand(seed + i) * 80, hh: h * (0.6 + rand(seed + i * 3) * 0.5) }));
  return (
    <g>
      {peaks.map((p, i) => (
        <g key={i}>
          <polygon points={`${p.x - 220},${y} ${p.x},${y - p.hh} ${p.x},${y}`} fill={colors[0]} />
          <polygon points={`${p.x},${y - p.hh} ${p.x + 220},${y} ${p.x},${y}`} fill={colors[1]} />
          <polygon points={`${p.x - 60},${y - p.hh * 0.72} ${p.x},${y - p.hh} ${p.x + 55},${y - p.hh * 0.74} ${p.x},${y - p.hh * 0.8}`} fill="#ffffff" opacity={0.9} />
        </g>
      ))}
    </g>
  );
};

const Tree: React.FC<{ x: number; y: number; s: number; c?: [string, string]; sway?: number }> = ({ x, y, s, c = ['#3f8f5a', '#2f7448'], sway = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
    <rect x={-10} y={-40} width={20} height={60} fill="#7a5134" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <polygon points={`${-90 + i * 18},${-30 - i * 70} 0,${-150 - i * 70} 0,${-30 - i * 70}`} fill={c[0]} />
        <polygon points={`0,${-150 - i * 70} ${90 - i * 18},${-30 - i * 70} 0,${-30 - i * 70}`} fill={c[1]} />
      </g>
    ))}
  </g>
);

const PottedPlant: React.FC<{ x: number; y: number; s?: number; f: number; pot?: string }> = ({ x, y, s = 1, f, pot = '#d97757' }) => {
  const sw = Math.sin(f / 26 + x * 0.01) * 2.2;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={58} ry={12} fill="#1e293b" opacity={0.14} />
      <g transform={`rotate(${sw})`}>
        {[-32, -12, 10, 30].map((ang, i) => (
          <ellipse
            key={i}
            cx={Math.sin((ang * Math.PI) / 180) * 44}
            cy={-78 - (i % 2) * 22}
            rx={18}
            ry={48}
            fill={i % 2 ? '#4ade80' : '#22c55e'}
            stroke="#15803d"
            strokeWidth={3}
            transform={`rotate(${ang} ${Math.sin((ang * Math.PI) / 180) * 44} ${-78 - (i % 2) * 22})`}
          />
        ))}
      </g>
      <polygon points="-42,-50 42,-50 32,0 -32,0" fill={pot} stroke="#7c2d12" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-48} y={-62} width={96} height={16} rx={6} fill={shade(pot, 18)} stroke="#7c2d12" strokeWidth={4} />
    </g>
  );
};

const GodRay: React.FC<{ pts: string; f: number; color?: string }> = ({ pts, f, color = '#fff6d8' }) => (
  <polygon points={pts} fill={color} opacity={0.22 + 0.05 * Math.sin(f / 20)} style={{ mixBlendMode: 'screen' }} />
);

// ---------- STREET ----------
const Street = {
  far: ({ f }: P) => (
    <g>
      <defs>
        <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc6f2" />
          <stop offset="1" stopColor="#fde3bd" />
        </linearGradient>
      </defs>
      <rect x={-300} y={0} width={W + 600} height={1300} fill="url(#skyDay)" />
      <circle cx={820} cy={300} r={170} fill="#fff3c2" opacity={0.35} />
      <circle cx={820} cy={300} r={95} fill="#ffe27a" />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={((150 + i * 380 + f * (0.4 + i * 0.1)) % (W + 400)) - 200} cy={180 + i * 90} rx={110} ry={34} fill="#fff" opacity={0.85} />
      ))}
      <LowPolyMountains y={1000} colors={['#a9c2d8', '#8fa9c2']} seed={3} h={420} />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      {[['#f2a65a', 240], ['#e76f51', 380], ['#8ab17d', 300], ['#2a9d8f', 440], ['#e9c46a', 330], ['#f4a3a8', 260]].map(([c, h], i) => {
        const x = -120 + i * 230;
        const hh = h as number;
        return (
          <g key={i}>
            <rect x={x} y={1250 - hh - 300} width={210} height={hh + 300} fill={c as string} />
            <rect x={x + 160} y={1250 - hh - 300} width={50} height={hh + 300} fill={shade(c as string, -30)} />
            {Array.from({ length: 6 }, (_, k) => (
              <rect key={k} x={x + 25 + (k % 2) * 70} y={1250 - hh - 260 + Math.floor(k / 2) * 110} width={45} height={60} fill="#fff7e0" opacity={0.85} />
            ))}
          </g>
        );
      })}
      <rect x={-300} y={1250} width={W + 600} height={700} fill="#d8c3a0" />
      <rect x={-300} y={1250} width={W + 600} height={26} fill="#b89f78" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={-300 + i * 160} y1={1276} x2={-500 + i * 220} y2={1920} stroke="#c7b08a" strokeWidth={5} />
      ))}
      <line x1={-300} y1={1520} x2={W + 300} y2={1520} stroke="#c7b08a" strokeWidth={5} />
      <Tree x={60} y={1260} s={1.4} sway={Math.sin(f / 28) * 1.4} />
      <Tree x={1000} y={1260} s={1.6} sway={Math.sin(f / 28 + 1.2) * 1.4} />
      <GodRay pts={`760,300 1300,1920 300,1920`} f={f} />
    </g>
  ),
  fg: ({}: P) => (
    <g>
      <rect x={-40} y={1050} width={26} height={870} fill="#4b5563" />
      <rect x={-70} y={1030} width={90} height={40} rx={10} fill="#374151" />
      <ellipse cx={1060} cy={1900} rx={200} ry={110} fill="#4c9a5f" />
      <ellipse cx={980} cy={1930} rx={150} ry={90} fill="#3f8a52" />
    </g>
  ),
};

// ---------- BEDROOM ----------
const Bedroom = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#f6d6c2" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={-300 + i * 110} y={0} width={40} height={1420} fill="#f1cbb4" />
      ))}
      <rect x={90} y={280} width={440} height={560} fill="#9fd3f5" stroke="#8a5a3c" strokeWidth={22} />
      <LowPolyMountains y={840} colors={['#b8d4e8', '#a1c0d8']} seed={9} h={200} />
      <line x1={310} y1={280} x2={310} y2={840} stroke="#8a5a3c" strokeWidth={14} />
      <path d="M60,250 Q150,560 120,900 L60,900 Z" fill="#e86f8a" />
      <path d="M560,250 Q470,560 500,900 L560,900 Z" fill="#e86f8a" />
      <rect x={40} y={232} width={540} height={26} rx={12} fill="#8a5a3c" />
      <rect x={700} y={300} width={220} height={280} fill="#fff" stroke="#c48a5a" strokeWidth={12} />
      <circle cx={810} cy={420} r={70} fill="#ffb4c6" />
      <polygon points="740,540 810,440 880,540" fill="#7cc6a4" />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#c98b5b" />
      {Array.from({ length: 10 }, (_, i) => (
        <line key={i} x1={-300} y1={1420 + i * 60} x2={W + 300} y2={1420 + i * 60} stroke="#b67a4c" strokeWidth={4} />
      ))}
      <rect x={-300} y={1400} width={W + 600} height={26} fill="#a86e44" />
      <rect x={690} y={1050} width={520} height={330} rx={30} fill="#fbe7ef" />
      <rect x={680} y={1180} width={540} height={260} rx={24} fill="#f48fb1" />
      <rect x={680} y={1180} width={540} height={40} rx={18} fill="#f06292" />
      <rect x={720} y={1080} width={170} height={90} rx={30} fill="#fff" />
      <rect x={640} y={900} width={40} height={540} rx={12} fill="#8a5a3c" />
      <GodRay pts={`90,280 530,280 820,1900 -100,1900`} f={f} />
    </g>
  ),
  fg: ({}: P) => (
    <g>
      <polygon points="-30,1700 130,1700 110,1920 -10,1920" fill="#d0764e" />
      {[[-60, 1500], [40, 1460], [130, 1520]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y + 80} rx={70} ry={130} fill={i % 2 ? '#3f8a52' : '#4c9a5f'} transform={`rotate(${-20 + i * 20} ${x} ${y + 180})`} />
      ))}
    </g>
  ),
};

// ---------- BATHROOM ----------
const Bathroom = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1400} fill="#d3edf5" />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={'v' + i} x1={-300 + i * 90} y1={0} x2={-300 + i * 90} y2={1400} stroke="#bfe0ea" strokeWidth={5} />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <line key={'h' + i} x1={-300} y1={i * 90} x2={W + 300} y2={i * 90} stroke="#bfe0ea" strokeWidth={5} />
      ))}
      <rect x={250} y={180} width={580} height={760} rx={60} fill="#eaf7fb" stroke="#9cc7d4" strokeWidth={24} />
      <polygon points={`380,240 470,240 300,860 250,860`} fill="#fff" opacity={0.6} />
      <polygon points={`520,240 560,240 400,860 370,860`} fill="#fff" opacity={0.5} />
      <rect x={930} y={500} width={150} height={20} rx={10} fill="#9cc7d4" />
      <path d="M940,520 L1070,520 L1060,860 Q1005,880 950,860 Z" fill="#f7a072" />
      <rect x={940} y={700} width={120} height={20} fill="#f4845f" />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1400} width={W + 600} height={600} fill="#e9f1f4" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={-300 + i * 200} y={1400 + (i % 2) * 100} width={100} height={100} fill="#d6e4ea" />
      ))}
      <GodRay pts={`-200,0 200,0 700,1900 -200,1900`} f={f} color="#ffffff" />
    </g>
  ),
  fg: ({}: P) => (
    <g transform="translate(0,190)">
      <rect x={140} y={1230} width={800} height={60} rx={16} fill="#f8fafc" stroke="#9cc7d4" strokeWidth={8} />
      <path d="M200,1290 L880,1290 L840,1920 L240,1920 Z" fill="#7aa7b8" />
      <path d="M240,1290 L840,1290 L812,1920 L268,1920 Z" fill="#8bb8c8" />
      <rect x={510} y={1150} width={30} height={90} rx={10} fill="#b0bec5" />
      <rect x={510} y={1150} width={110} height={26} rx={12} fill="#b0bec5" />
      <ellipse cx={540} cy={1262} rx={200} ry={20} fill="#cfe7ef" />
    </g>
  ),
};

// ---------- CLASSROOM ----------
const Classroom = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#f2e3c4" />
      <rect x={-300} y={1000} width={W + 600} height={420} fill="#e4cfa4" />
      <rect x={100} y={220} width={880} height={560} rx={14} fill="#2f5d50" stroke="#8a5a3c" strokeWidth={24} />
      <path d="M180,340 q60,-40 120,0 t120,0" stroke="#fff" strokeWidth={8} fill="none" opacity={0.75} />
      <text x={200} y={520} fill="#fff" opacity={0.8} fontSize={70} fontFamily="BVP-Vi, BVP-Latin, sans-serif" fontWeight={500}>H₂O + HA</text>
      <circle cx={820} cy={460} r={80} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />
      <rect x={180} y={780} width={720} height={20} fill="#a8774f" />
      <circle cx={960} cy={110} r={60} fill="#fff" stroke="#444" strokeWidth={10} />
      <line x1={960} y1={110} x2={960} y2={70} stroke="#444" strokeWidth={8} transform={`rotate(${f * 2} 960 110)`} />
      <line x1={960} y1={110} x2={990} y2={110} stroke="#444" strokeWidth={8} />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#b9895d" />
      <rect x={-300} y={1400} width={W + 600} height={24} fill="#946a44" />
      <GodRay pts={`-300,200 -100,200 700,1920 200,1920`} f={f} />
    </g>
  ),
  fg: ({}: P) => (
    <g>
      <rect x={60} y={1460} width={960} height={44} rx={10} fill="#c48a5a" />
      <rect x={90} y={1500} width={900} height={420} fill="#a86e44" />
      <rect x={140} y={1410} width={160} height={50} rx={6} fill="#e76f51" />
      <rect x={160} y={1380} width={140} height={34} rx={6} fill="#2a9d8f" />
      <rect x={760} y={1420} width={180} height={40} rx={6} fill="#f4f1de" />
    </g>
  ),
};

// ---------- STUDIO (sản phẩm) ----------
const Studio = {
  far: ({ f, tint = '#8fd0f5' }: P) => (
    <g>
      <defs>
        <radialGradient id="studioGrad" cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor={shade(tint, 30)} />
          <stop offset="1" stopColor={shade(tint, -40)} />
        </radialGradient>
      </defs>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#studioGrad)" />
      {Array.from({ length: 10 }, (_, i) => (
        <polygon key={i} points={`540,700 ${540 + Math.cos((i / 10) * 6.283 + f / 90) * 1600},${700 + Math.sin((i / 10) * 6.283 + f / 90) * 1600} ${540 + Math.cos(((i + 0.4) / 10) * 6.283 + f / 90) * 1600},${700 + Math.sin(((i + 0.4) / 10) * 6.283 + f / 90) * 1600}`} fill="#fff" opacity={0.12} />
      ))}
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <ellipse cx={540} cy={1560} rx={620} ry={130} fill="#bfe6fb" opacity={0.9} />
      {[0, 1, 2].map((i) => {
        const k = ((f / 40 + i / 3) % 1);
        return <ellipse key={i} cx={540} cy={1560} rx={150 + k * 500} ry={30 + k * 100} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - k} />;
      })}
    </g>
  ),
  fg: () => null,
};

// ---------- CLOSEUP (nền mờ, bokeh) ----------
const Closeup = {
  far: ({ f, tint = '#ffd6c9' }: P) => (
    <g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={tint} />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#vignetteGrad)" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={rand(i) * W} cy={rand(i + 50) * H + Math.sin(f / 30 + i) * 20} r={40 + rand(i + 9) * 90} fill="#fff" opacity={0.12 + rand(i + 3) * 0.12} />
      ))}
    </g>
  ),
  mid: () => null,
  fg: () => null,
};

// ---------- CAFE (Quán cà phê / trà sữa sáng ấm, tách biệt hoàn toàn với Street) ----------
const Cafe = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#fef3e2" />
      <rect x={-300} y={980} width={W + 600} height={440} fill="#f3dfc1" />
      {/* Cửa kính lớn nhìn ra phố sáng */}
      <rect x={70} y={210} width={940} height={620} rx={22} fill="#bae6fd" stroke="#78350f" strokeWidth={20} />
      <LowPolyMountains y={820} colors={['#93c5fd', '#7dd3fc']} seed={12} h={160} />
      <ellipse cx={((260 + f * 0.5) % 900) + 100} cy={320} rx={95} ry={30} fill="#fff" opacity={0.8} />
      <line x1={380} y1={210} x2={380} y2={830} stroke="#78350f" strokeWidth={12} />
      <line x1={700} y1={210} x2={700} y2={830} stroke="#78350f" strokeWidth={12} />
      {/* Biển menu & Kệ gỗ */}
      <rect x={740} y={290} width={220} height={170} rx={14} fill="#334155" stroke="#92400e" strokeWidth={10} />
      <line x1={775} y1={345} x2={920} y2={345} stroke="#fde68a" strokeWidth={8} strokeLinecap="round" />
      <line x1={775} y1={390} x2={885} y2={390} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      {/* Dây đèn vàng ấm lắc nhẹ */}
      <path d="M50,140 Q540,240 1030,140" fill="none" stroke="#78350f" strokeWidth={5} />
      {[180, 360, 540, 720, 900].map((lx, i) => (
        <g key={i} transform={`translate(${lx},${170 + (i === 2 ? 32 : i === 1 || i === 3 ? 20 : 0)})`}>
          <circle r={24} fill="#fde047" opacity={0.35 + 0.12 * Math.sin(f / 8 + i)} />
          <circle r={12} fill="#fef08a" stroke="#ca8a04" strokeWidth={3} />
        </g>
      ))}
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#d4a373" />
      <rect x={-300} y={1400} width={W + 600} height={24} fill="#b07d4f" />
      <PottedPlant x={150} y={1415} s={1.1} f={f} pot="#2a9d8f" />
      <PottedPlant x={930} y={1415} s={1.0} f={f} pot="#e76f51" />
      <GodRay pts="120,210 620,210 920,1900 180,1900" f={f} />
    </g>
  ),
  fg: ({ f }: P) => (
    <g>
      {/* Bàn gỗ tiền cảnh kèm ly cà phê có hơi ấm */}
      <rect x={80} y={1500} width={920} height={40} rx={14} fill="#a4693d" stroke="#5c3419" strokeWidth={6} />
      <rect x={140} y={1540} width={800} height={420} fill="#8a542d" />
      <g transform="translate(830,1498)">
        <path d="M-28,-54 H28 L22,0 H-22 Z" fill="#fff" stroke="#475569" strokeWidth={5} />
        <rect x={-32} y={-62} width={64} height={12} rx={6} fill="#78350f" />
        <path d={`M-6,-74 Q${-6 + Math.sin(f / 10) * 8},-94 -4,-114`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        <path d={`M10,-72 Q${10 - Math.sin(f / 10) * 8},-92 8,-112`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      </g>
    </g>
  ),
};

// ---------- OFFICE (Văn phòng hiện đại) ----------
const Office = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#e2e8f0" />
      <rect x={80} y={190} width={920} height={580} rx={16} fill="#bae6fd" stroke="#475569" strokeWidth={18} />
      <LowPolyMountains y={770} colors={['#94a3b8', '#64748b']} seed={19} h={180} />
      {[120, 260, 420, 620, 790].map((bx, i) => (
        <rect key={i} x={bx} y={480 + (i % 3) * 45} width={110} height={290 - (i % 3) * 45} fill="#cbd5e1" opacity={0.85} />
      ))}
      <line x1={540} y1={190} x2={540} y2={770} stroke="#475569" strokeWidth={14} />
      <circle cx={180} cy={120} r={52} fill="#fff" stroke="#475569" strokeWidth={8} />
      <line x1={180} y1={120} x2={180} y2={84} stroke="#334155" strokeWidth={6} transform={`rotate(${f * 1.5} 180 120)`} />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#cbd5e1" />
      <rect x={-300} y={1400} width={W + 600} height={22} fill="#94a3b8" />
      {/* Bàn máy tính + màn hình sống nhẹ */}
      <rect x={240} y={1060} width={600} height={36} rx={8} fill="#d6b38b" stroke="#6b4b32" strokeWidth={6} />
      <rect x={290} y={1096} width={36} height={310} fill="#64748b" />
      <rect x={754} y={1096} width={36} height={310} fill="#64748b" />
      <rect x={420} y={840} width={240} height={160} rx={14} fill="#1e293b" stroke="#475569" strokeWidth={8} />
      <rect x={515} y={1000} width={50} height={60} fill="#475569" />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={450} y={872 + k * 34} width={90 + ((f + k * 20) % 70)} height={14} rx={5} fill="#38bdf8" opacity={0.85} />
      ))}
      <PottedPlant x={130} y={1410} s={1.15} f={f} pot="#0284c7" />
    </g>
  ),
  fg: () => null,
};

// ---------- GYM (Phòng tập năng động) ----------
const Gym = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#dbeafe" />
      <rect x={110} y={240} width={860} height={820} rx={20} fill="#eff6ff" stroke="#60a5fa" strokeWidth={18} />
      <polygon points="220,260 360,260 180,1040 130,1040" fill="#fff" opacity={0.55} />
      <polygon points="430,260 490,260 300,1040 260,1040" fill="#fff" opacity={0.45} />
      {/* Đèn thanh trần sáng */}
      <rect x={220} y={110} width={640} height={22} rx={11} fill="#fff" stroke="#38bdf8" strokeWidth={6} opacity={0.85 + 0.1 * Math.sin(f / 10)} />
    </g>
  ),
  mid: () => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#64748b" />
      <rect x={-300} y={1400} width={W + 600} height={26} fill="#475569" />
      {/* Kệ tạ nhỏ bên trái */}
      <rect x={80} y={1160} width={220} height={240} rx={12} fill="#334155" stroke="#1e293b" strokeWidth={8} />
      {[1215, 1305].map((y, idx) => (
        <g key={idx}>
          <rect x={110} y={y - 16} width={160} height={32} rx={12} fill="#0ea5e9" stroke="#1e293b" strokeWidth={5} />
        </g>
      ))}
    </g>
  ),
  fg: () => null,
};

// ---------- LIVING ROOM (Phòng khách gia đình + mèo ngủ yên) ----------
const LivingRoom = {
  far: ({ f }: P) => (
    <g>
      <rect x={-300} y={0} width={W + 600} height={1420} fill="#fdebd3" />
      <rect x={680} y={250} width={310} height={380} rx={16} fill="#bae6fd" stroke="#8a5a3c" strokeWidth={16} />
      <ellipse cx={((760 + f * 0.4) % 240) + 710} cy={350} rx={65} ry={22} fill="#fff" opacity={0.85} />
      {/* Khung tranh treo tường */}
      <rect x={160} y={290} width={340} height={240} rx={14} fill="#fff" stroke="#b45309" strokeWidth={12} />
      <circle cx={260} cy={390} r={46} fill="#fca5a5" />
      <polygon points="310,490 400,360 470,490" fill="#6ee7b7" />
    </g>
  ),
  mid: ({ f }: P) => (
    <g>
      <rect x={-300} y={1420} width={W + 600} height={600} fill="#e6c39c" />
      <rect x={-300} y={1400} width={W + 600} height={24} fill="#c89e72" />
      {/* Ghế sofa êm */}
      <rect x={170} y={1080} width={740} height={250} rx={42} fill="#fda4af" stroke="#9f1239" strokeWidth={8} />
      <rect x={140} y={1180} width={110} height={220} rx={36} fill="#fb7185" stroke="#9f1239" strokeWidth={8} />
      <rect x={830} y={1180} width={110} height={220} rx={36} fill="#fb7185" stroke="#9f1239" strokeWidth={8} />
      <rect x={220} y={1240} width={640} height={130} rx={24} fill="#fecdd3" stroke="#9f1239" strokeWidth={7} />
      {/* Chú mèo cam ngủ cuộn tròn thở nhịp nhẹ trên thảm */}
      <g transform={`translate(870,1490) scale(${1 + Math.sin(f / 18) * 0.025})`}>
        <ellipse cx={0} cy={10} rx={68} ry={28} fill="#fdba74" stroke="#7c2d12" strokeWidth={5} />
        <circle cx={-34} cy={-2} r={26} fill="#fdba74" stroke="#7c2d12" strokeWidth={5} />
        <polygon points="-50,-22 -42,-42 -26,-24" fill="#fdba74" stroke="#7c2d12" strokeWidth={4} />
        <polygon points="-24,-22 -14,-42 -8,-20" fill="#fdba74" stroke="#7c2d12" strokeWidth={4} />
        <path d="M-44,-2 Q-38,4 -32,-2" fill="none" stroke="#7c2d12" strokeWidth={3} strokeLinecap="round" />
      </g>
      <PottedPlant x={110} y={1410} s={1.05} f={f} pot="#0d9488" />
    </g>
  ),
  fg: () => null,
};

export const SCENES: Record<SceneName, { far: React.FC<P>; mid: React.FC<P>; fg: React.FC<P> }> = {
  street: Street,
  cafe: Cafe,
  bedroom: Bedroom,
  bathroom: Bathroom,
  classroom: Classroom,
  office: Office,
  gym: Gym,
  livingRoom: LivingRoom,
  studio: Studio,
  closeup: Closeup,
  bench: Studio,
};

export const SceneDefs: React.FC = () => (
  <defs>
    <filter id="dof" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <linearGradient id="warmTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff1c9" stopOpacity={0.35} />
      <stop offset="0.5" stopColor="#fff1c9" stopOpacity={0} />
    </linearGradient>
    <radialGradient id="vignetteGrad" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.28} />
    </radialGradient>
  </defs>
);
