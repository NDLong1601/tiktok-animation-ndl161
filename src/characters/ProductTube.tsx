import React from 'react';
import { shade } from '../util';

/**
 * Tuýp mỹ phẩm / sữa rửa mặt / dầu gội chuẩn tỉ lệ bàn tay người:
 * Tâm (0,0) đặt đúng tại eo thân tuýp nơi lòng bàn tay và 5 ngón tay quấn ngang.
 */
export const ProductTube: React.FC<{
  colors?: [string, string];
  size?: number;
  squeeze?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, squeeze = 0 }) => {
  const [body, accent] = colors;
  const bodyShade = shade(body, -16);
  const accentDark = shade(accent, -24);
  const pinch = squeeze * 4.2;

  return (
    <g transform={`scale(${size})`}>
      {/* Viền ép đáy tuýp (phía trên) */}
      <rect x={-26} y={-68} width={52} height={10} rx={2.5} fill={body} stroke="#2a2a2a" strokeWidth={3} />
      <line x1={-20} y1={-63} x2={20} y2={-63} stroke={bodyShade} strokeWidth={2} strokeLinecap="round" />

      {/* Thân tuýp có độ thắt eo khi bóp (squeeze > 0) */}
      <path
        d={`M-25,-58 L25,-58 C24,-28 ${21 - pinch},-8 ${21 - pinch},6 C${21 - pinch},18 20,28 18,36 L-18,36 C-20,28 ${-21 + pinch},18 ${-21 + pinch},6 C${-21 + pinch},-8 -24,-28 -25,-58 Z`}
        fill={body}
        stroke="#2a2a2a"
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Dải màu thương hiệu phía trên vùng ngón tay ôm */}
      <path
        d="M-23.5,-50 Q0,-38 23.5,-46 L22,-16 Q0,-8 -22,-18 Z"
        fill={accent}
      />
      {/* Biểu tượng giọt tinh chất nhỏ trên nhãn */}
      <path d="M0,-41 C4,-34 5.5,-30 5.5,-27 A5.5,5.5 0 0 1 -5.5,-27 C-5.5,-30 -4,-34 0,-41 Z" fill="#ffffff" opacity={0.95} />

      {/* Dòng chữ mô phỏng trên thân */}
      <rect x={-13} y={-5} width={26} height={4.5} rx={2.2} fill={accentDark} opacity={0.75} />
      <rect x={-15} y={3} width={30} height={3.2} rx={1.6} fill="#94a3b8" opacity={0.65} />

      {/* Đổ bóng khối trụ cel-shading bên phải & vệt sáng bên trái */}
      <path
        d={`M13,-56 L22,-56 C21,-26 ${18.5 - pinch},-6 ${18.5 - pinch},8 L15,34 L9,34 C11,14 ${11.5 - pinch * 0.5},-12 13,-56 Z`}
        fill={bodyShade}
        opacity={0.45}
      />
      <line x1={-17} y1={-50} x2={-14} y2={26} stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" opacity={0.65} />

      {/* Nắp bật (flip-cap) phía dưới */}
      <rect x={-15.5} y={35} width={31} height={19} rx={4.5} fill={body} stroke="#2a2a2a" strokeWidth={3} />
      <line x1={-14} y1={43} x2={14} y2={43} stroke={accent} strokeWidth={2.4} />
    </g>
  );
};
