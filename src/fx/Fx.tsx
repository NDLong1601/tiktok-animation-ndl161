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
            <g key={k} opacity={0.35} style={{ mixBlendMode: 'screen' }}>
              {Array.from({ length: 9 }, (_, i) => {
                const a = (i / 9) * Math.PI * 0.6 + 0.15 + Math.sin(f / 40) * 0.03;
                return <polygon key={i} points={`980,-60 ${980 - Math.cos(a) * 2600},${-60 + Math.sin(a) * 2600} ${980 - Math.cos(a + 0.05) * 2600},${-60 + Math.sin(a + 0.05) * 2600}`} fill="#fff7cf" />;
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
          const g = Math.min(1, f / 20);
          return (
            <g key={k}>
              {Array.from({ length: 34 }, (_, i) => {
                const a = rand(i + 11) * Math.PI * 2;
                const d = (120 + rand(i + 21) * 120) * g;
                return <circle key={i} cx={540 + Math.cos(a) * d * 1.5} cy={1000 + Math.sin(a) * d * 0.9 + Math.sin(f / 6 + i) * 4} r={(22 + rand(i) * 34) * g} fill="#ffffff" stroke="#d6eefc" strokeWidth={4} opacity={0.95} />;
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
                return <Heart key={i} x={200 + rand(i * 3) * 680 + Math.sin(f / 9 + i) * 20} y={1300 - t * 900} s={1.4 + rand(i) * 1.4} o={Math.sin(t * Math.PI)} />;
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
          const b = Math.abs(Math.sin(f / 6)) * 26;
          return (
            <g key={k} transform={`translate(140,${1700 + b})`}>
              <polygon points="-24,-90 24,-90 24,-20 52,-20 0,40 -52,-20 -24,-20" fill="#ff3b5c" stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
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
