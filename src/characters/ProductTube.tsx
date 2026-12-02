import React from 'react';

/** Tuýp sữa rửa mặt đơn giản, vẽ quanh điểm (0,0) = bàn tay đang cầm. */
export const ProductTube: React.FC<{ colors?: [string, string]; size?: number }> = ({ colors = ['#ffffff', '#5aa9e6'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <path d="M-40,-170 L40,-170 L34,10 L-34,10 Z" fill={body} stroke="#2a2a2a" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-44} y={-182} width={88} height={16} rx={3} fill={body} stroke="#2a2a2a" strokeWidth={4} />
      <path d="M-39,-150 Q0,-120 39,-140 L37,-80 Q0,-60 -37,-90 Z" fill={accent} />
      <path d="M-6,-118 Q0,-132 6,-118 Q8,-108 0,-106 Q-8,-108 -6,-118 Z" fill="#fff" />
      <rect x={-22} y={-52} width={44} height={9} rx={4} fill={accent} opacity={0.8} />
      <rect x={-26} y={-34} width={52} height={5} rx={2} fill="#9bb" opacity={0.6} />
      <rect x={-26} y={8} width={52} height={34} rx={6} fill={body} stroke="#2a2a2a" strokeWidth={4} />
    </g>
  );
};
