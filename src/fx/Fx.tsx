import React from 'react';
import type { Fx } from '../types';
import { H, W, rand } from '../util';

const Star4: React.FC<{ x: number; y: number; r: number; o: number; c?: string }> = ({ x, y, r, o, c = '#fffbe0' }) => (
  <path transform={`translate(${x},${y}) scale(${r / 10})`} d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10 Z" fill={c} opacity={o} />
);

const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,12 C-28,-8 -16,-30 0,-14 C16,-30 28,-8 0,12 Z" fill="#ff5c8a" opacity={o} />
);

/** Hiệu ứng nằm trên toàn khung hình. f = khung hình trong shot, n = tổng số khung của shot. */
export const FxLayer: React.FC<{ fx: Fx[]; f: number; n: number; seed: number }> = ({ fx, f, n, seed }) => (
  <g>
    {fx.map((k) => {
      switch (k) {
        case 'dust':
          return (
            <g key={k}>
              {Array.from({ length: 40 }, (_, i) => {
                const x = (rand(seed + i) * W + f * (0.3 + rand(i) * 0.6)) % W;
                const y = (rand(seed + i + 100) * H - f * (0.5 + rand(i + 7))) % H;
                return <circle key={i} cx={x} cy={(y + H) % H} r={2 + rand(i + 3) * 4} fill="#fff6d0" opacity={0.35 + 0.35 * Math.sin(f / 8 + i)} />;
              })}
            </g>
          );
        case 'sparkle':
          return (
            <g key={k}>
              {Array.from({ length: 14 }, (_, i) => {
                const ph = (f / 10 + rand(i + seed)) % 1;
                const o = Math.sin(ph * Math.PI);
                return <Star4 key={i} x={120 + rand(i * 3 + seed) * 840} y={250 + rand(i * 5 + seed) * 1100} r={14 + 26 * o} o={o} />;
              })}
            </g>
          );
        case 'sunrays':
          return (
            <g key={k} opacity={0.22} style={{ mixBlendMode: 'screen' }}>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 0.56 + 0.14 + Math.sin(f / 40) * 0.03;
                return <polygon key={i} points={`1040,-120 ${1040 - Math.cos(a) * 2600},${-120 + Math.sin(a) * 2600} ${1040 - Math.cos(a + 0.045) * 2600},${-120 + Math.sin(a + 0.045) * 2600}`} fill="#fff7cf" />;
              })}
            </g>
          );
        case 'bubbles':
          return (
            <g key={k}>
              {Array.from({ length: 22 }, (_, i) => {
                const sp = 2 + rand(i + 4) * 4;
                const y = (((rand(i + seed) * H - f * sp) % (H + 200)) + H + 200) % (H + 200) - 100;
                const x = rand(i * 7 + seed) * W + Math.sin(f / 15 + i) * 18;
                const r = 18 + rand(i + 2) * 60;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={r} fill="#dff4ff" opacity={0.35} stroke="#fff" strokeWidth={3} />
                    <ellipse cx={x - r * 0.35} cy={y - r * 0.35} rx={r * 0.25} ry={r * 0.15} fill="#fff" opacity={0.8} />
                  </g>
                );
              })}
            </g>
          );
        case 'foam': {
          const g = Math.min(1, f / 18);
          return (
            <g key={k}>
              {Array.from({ length: 28 }, (_, i) => {
                // Cụm bọt rửa mặt tập trung hai bên má & quanh bàn tay, tránh mắt/mũi/trán
                const side = i % 2 === 0 ? -1 : 1;
                const a = (i / 28) * Math.PI * 2;
                const spreadX = side * (126 + rand(i + 11) * 72) * g + Math.cos(a) * 26 * g;
                const spreadY = 30 * Math.sin(a) + (rand(i + 21) - 0.35) * 115 * g;
                const r = (16 + rand(i) * 24) * g;
                return (
                  <circle
                    key={i}
                    cx={540 + spreadX}
                    cy={1035 + spreadY + Math.sin(f / 6 + i) * 4}
                    r={r}
                    fill="#ffffff"
                    stroke="#bae6fd"
                    strokeWidth={3.5}
                    opacity={0.92}
                  />
                );
              })}
            </g>
          );
        }
        case 'dirtAway':
          return (
            <g key={k}>
              {Array.from({ length: 30 }, (_, i) => {
                const a = rand(i + 5) * Math.PI * 2;
                const t = ((f / n) * 1.6 + rand(i)) % 1;
                const d = 120 + t * 650;
                return <circle key={i} cx={540 + Math.cos(a) * d} cy={820 + Math.sin(a) * d} r={10 + rand(i + 9) * 16} fill={i % 3 ? '#8a6a52' : '#5d4a3a'} opacity={(1 - t) * 0.9} />;
              })}
            </g>
          );
        case 'droplets':
          return (
            <g key={k}>
              {Array.from({ length: 16 }, (_, i) => {
                const y = ((rand(i + seed) * H + f * (6 + rand(i) * 6)) % H);
                const x = 80 + rand(i * 9 + seed) * 920;
                return <path key={i} transform={`translate(${x},${y}) scale(${1 + rand(i + 1)})`} d="M0,-26 C10,-10 16,0 16,8 A16,16 0 0 1 -16,8 C-16,0 -10,-10 0,-26 Z" fill="#7fcbf5" opacity={0.75} stroke="#fff" strokeWidth={2} />;
              })}
            </g>
          );
        case 'hearts':
          return (
            <g key={k}>
              {Array.from({ length: 10 }, (_, i) => {
                const t = ((f / 45) + rand(i + seed)) % 1;
                const hx = i % 2 === 0 ? 70 + rand(i * 3) * 125 : 885 + rand(i * 3) * 125;
                return <Heart key={i} x={hx + Math.sin(f / 9 + i) * 16} y={780 - t * 480} s={1.18 + rand(i) * 0.95} o={Math.sin(t * Math.PI) * 0.88} />;
              })}
            </g>
          );
        case 'sunmoon': {
          const p = Math.min(1, f / 12);
          return (
            <g key={k} transform={`translate(540,520) scale(${p})`}>
              <rect x={-360} y={-150} width={720} height={300} rx={60} fill="#fff" opacity={0.92} />
              <circle cx={-190} cy={0} r={80} fill="#ffd23f" />
              {Array.from({ length: 8 }, (_, i) => (
                <rect key={i} x={-196} y={-125} width={12} height={30} rx={6} fill="#ffd23f" transform={`rotate(${i * 45 + f * 2} -190 0)`} />
              ))}
              <path d="M150,-80 A80,80 0 1 0 230,40 A62,62 0 1 1 150,-80 Z" fill="#5b6ee1" />
              <text x={0} y={30} textAnchor="middle" fontSize={96} fontWeight={900} fill="#1f2a44" fontFamily="BVP-Vi, BVP-Latin, sans-serif">x2</text>
            </g>
          );
        }
        case 'cart': {
          // Đặt trong vùng an toàn TikTok (x ≈ 250, y = 1165..1365, hoàn toàn phía trên vùng chữ/tên kênh/thanh nhạc y > 1400)
          // và chỉ thẳng xuống đúng vị trí nút Giỏ Hàng Vàng TikTok Shop góc dưới trái!
          const b = Math.abs(Math.sin(f / 5.5)) * 22;
          const pulse = 1 + Math.sin(f / 4.5) * 0.05;
          return (
            <g key={k} transform="translate(260, 1215)">
              {/* Vòng sáng lan tỏa thu hút ánh nhìn */}
              <rect
                x={-175 * pulse}
                y={-56 * pulse}
                width={350 * pulse}
                height={112 * pulse}
                rx={56}
                fill="#ffb703"
                opacity={0.26}
              />
              {/* Nút Giỏ Hàng Vàng Cam nổi bật */}
              <g transform={`scale(${pulse})`}>
                <rect
                  x={-160}
                  y={-46}
                  width={320}
                  height={92}
                  rx={46}
                  fill="#ffb703"
                  stroke="#ffffff"
                  strokeWidth={7}
                  style={{ filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.25))' }}
                />
                {/* Biểu tượng xe đẩy giỏ hàng bên trái */}
                <g transform="translate(-96, 0)" fill="none" stroke="#1f2937" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx={-6} cy={22} r={5} fill="#1f2937" />
                  <circle cx={18} cy={22} r={5} fill="#1f2937" />
                  <path d="M-28,-20 L-16,-20 L-8,10 L22,10 L28,-10 L-12,-10" />
                </g>
                <text
                  x={26}
                  y={11}
                  textAnchor="middle"
                  fontSize={34}
                  fontWeight={900}
                  fill="#111827"
                  fontFamily="BVP-Vi, BVP-Latin, sans-serif"
                >
                  GIỎ HÀNG
                </text>
              </g>
              {/* Mũi tên đỏ nhấp nhô chỉ thẳng xuống vị trí giỏ hàng thật của TikTok ở y ≈ 1410 */}
              <g transform={`translate(-35, ${72 + b})`}>
                <polygon
                  points="-22,0 22,0 22,38 46,38 0,84 -46,38 -22,38"
                  fill="#ff2a55"
                  stroke="#ffffff"
                  strokeWidth={6.5}
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.28))' }}
                />
              </g>
            </g>
          );
        }
        case 'flash': {
          const o = Math.max(0, 1 - f / 6);
          return <rect key={k} x={0} y={0} width={W} height={H} fill="#fff" opacity={o} />;
        }
        case 'oilShine':
          return (
            <g key={k}>
              {Array.from({ length: 8 }, (_, i) => (
                <Star4 key={i} x={300 + rand(i + 40) * 480} y={500 + rand(i + 60) * 400} r={12 + 8 * Math.sin(f / 5 + i)} o={0.8} c="#ffffff" />
              ))}
            </g>
          );
        default:
          return null;
      }
    })}
  </g>
);
