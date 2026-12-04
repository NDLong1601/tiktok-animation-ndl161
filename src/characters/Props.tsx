import React from 'react';
import { shade } from '../util';
import { ProductTube } from './ProductTube';

export { ProductTube };

const PROP_OUT = '#262328';

/**
 * Tuýp sản phẩm dốc ngược đang mở nắp, bóp thân giữa (0,0) để kem chảy ra đầu vòi (+y).
 */
export const InvertedProductTube: React.FC<{
  colors?: [string, string];
  size?: number;
  squeeze?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, squeeze = 0 }) => {
  const [, accent] = colors;
  const dropStretch = 0.8 + squeeze * 0.48;
  const dropOffset = 58 + squeeze * 20;
  return (
    <g transform={`scale(${size})`}>
      <ProductTube colors={colors} size={1} squeeze={squeeze} />
      <rect x={-5.5} y={53} width={11} height={5.5} rx={2} fill={accent} stroke={PROP_OUT} strokeWidth={2.2} />
      {squeeze > 0.05 && (
        <g transform={`translate(0,${dropOffset}) scale(${dropStretch})`}>
          <path
            d="M0,-10 C6,-1 8.5,4.5 8.5,9.5 A8.5,8.5 0 0 1 -8.5,9.5 C-8.5,4.5 -6,-1 0,-10 Z"
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth={2.4}
          />
          <circle cx={-2.5} cy={7} r={2.4} fill="#e0f2fe" />
        </g>
      )}
    </g>
  );
};

/**
 * Chai xịt khoáng / toner / serum xịt:
 * Nâng cấp luồng sương phun (spray plume) có chóp nón sương mờ, tia khí và hạt sương viền xanh rõ nét trên mọi nền sáng/tối!
 */
export const SprayBottle: React.FC<{
  colors?: [string, string];
  size?: number;
  press?: number;
  aimDir?: 1 | -1;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, press = 0, aimDir = -1 }) => {
  const [body, accent] = colors;
  const pressY = press * 5;
  const p = Math.max(0, press);

  return (
    <g transform={`scale(${size})`}>
      {/* Thân chai */}
      <rect x={-20} y={-18} width={40} height={74} rx={12} fill={body} stroke={PROP_OUT} strokeWidth={3.2} />
      <rect x={-16} y={-2} width={32} height={36} rx={5.5} fill={accent} opacity={0.92} />
      <circle cx={0} cy={16} r={6.5} fill="#ffffff" opacity={0.92} />
      <rect x={9.5} y={-13} width={5.5} height={64} rx={2.8} fill={shade(body, -18)} opacity={0.42} />
      <line x1={-12.5} y1={-11} x2={-12.5} y2={44} stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.7} />

      {/* Cổ chai */}
      <rect x={-11} y={-32} width={22} height={15} rx={3.5} fill={shade(accent, -16)} stroke={PROP_OUT} strokeWidth={2.9} />

      {/* Đầu vòi nhấn + Luồng sương phun rõ nét */}
      <g transform={`translate(0,${pressY}) scale(${aimDir},1)`}>
        <path
          d="M-9.5,-48 L10.5,-48 C13,-48 14,-46 14,-42.5 L15,-32 L-9.5,-32 Z"
          fill="#ffffff"
          stroke={PROP_OUT}
          strokeWidth={2.9}
          strokeLinejoin="round"
        />
        <rect x={11} y={-43.5} width={7} height={6} rx={2} fill={accent} stroke={PROP_OUT} strokeWidth={2.2} />

        {p > 0.05 && (
          <g transform="translate(20,-40)">
            {/* Luồng nón sương mịn toả rộng */}
            <path
              d={`M0,0 L${78 + p * 38},${-28 - p * 14} C${94 + p * 42},${-10} ${94 + p * 42},${10} ${78 + p * 38},${28 + p * 14} Z`}
              fill="#bae6fd"
              opacity={0.38 + p * 0.28}
            />
            <path
              d={`M2,0 L${58 + p * 28},${-16 - p * 8} C${70 + p * 32},0 ${70 + p * 32},4 ${58 + p * 28},${16 + p * 8} Z`}
              fill="#ffffff"
              opacity={0.55 + p * 0.25}
            />
            {/* Các tia sương phóng ra từ đầu vòi */}
            <g stroke="#0284c7" strokeWidth={2.4} strokeLinecap="round" opacity={0.55 + p * 0.4}>
              <line x1={4} y1={-2} x2={34 + p * 26} y2={-14 - p * 8} />
              <line x1={6} y1={0} x2={44 + p * 32} y2={0} />
              <line x1={4} y1={2} x2={34 + p * 26} y2={14 + p * 8} />
            </g>
            {/* Hạt sương mịn có viền xanh nổi bật trên cả nền trắng */}
            {[
              [16, -6, 3.0],
              [26, 5, 2.8],
              [34, -14, 3.8],
              [42, -2, 3.5],
              [38, 12, 3.4],
              [56, -20, 4.5],
              [60, -6, 4.0],
              [58, 9, 4.2],
              [52, 20, 3.6],
              [78, -24, 5.0],
              [82, -8, 4.6],
              [80, 10, 4.8],
              [74, 24, 4.0],
              [98, -14, 4.4],
              [100, 4, 4.2],
            ].map(([mx, my, mr], i) => (
              <circle
                key={i}
                cx={mx * (0.65 + p * 0.48)}
                cy={my * (0.7 + p * 0.4)}
                r={mr * (0.75 + p * 0.3)}
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth={1.5}
                opacity={0.6 + p * 0.38}
              />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};

/** Hũ kem dưỡng / mặt nạ / TPCN */
export const CosmeticJar: React.FC<{
  colors?: [string, string];
  size?: number;
  open?: boolean;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, open = false }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-26} y={-14} width={52} height={40} rx={11} fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-21} y={-3} width={42} height={19} rx={5} fill={accent} opacity={0.9} />
      <rect x={-12} y={4} width={24} height={4.5} rx={2.2} fill="#ffffff" opacity={0.92} />
      <path d="M14,-11 L21,-11 L21,21 L14,21 Z" fill={shade(body, -18)} opacity={0.38} />

      {open ? (
        <g>
          <ellipse cx={0} cy={-14} rx={22} ry={7} fill="#fff9f2" stroke={PROP_OUT} strokeWidth={2.8} />
          <path d="M-13,-14 Q-2,-23 9,-14 Q15,-11 0,-10 Q-13,-11 -13,-14 Z" fill="#ffffff" stroke={accent} strokeWidth={2} />
        </g>
      ) : (
        <g>
          <rect x={-27} y={-27} width={54} height={15} rx={5.5} fill={shade(accent, -10)} stroke={PROP_OUT} strokeWidth={3} />
          <line x1={-18} y1={-22} x2={18} y2={-22} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />
        </g>
      )}
    </g>
  );
};

/**
 * Ống nhỏ giọt Serum (Pipette) chuẩn thao tác thực tế:
 * Tâm (0,0) đặt đúng giữa bầu cao su phía trên để ngón cái & ngón trỏ kẹp gọn hai bên bầu,
 * toàn bộ khoen cổ và ống thuỷ tinh + giọt serum lộ hoàn toàn phía dưới không bị ngón tay che!
 */
export const DropperPipette: React.FC<{
  colors?: [string, string];
  size?: number;
  squeeze?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, squeeze = 0 }) => {
  const [, accent] = colors;
  const bulbRx = 9.5 * (1 - squeeze * 0.24);
  const dropY = 74 + squeeze * 18;
  return (
    <g transform={`scale(${size})`}>
      {/* Bầu cao su mềm tại (0,0) */}
      <ellipse cx={0} cy={-2} rx={bulbRx} ry={14.5} fill={shade(accent, -10)} stroke={PROP_OUT} strokeWidth={3} />
      <ellipse cx={-3} cy={-6} rx={2.5} ry={5.5} fill="#ffffff" opacity={0.5} />
      {/* Cổ khoen kim loại sang trọng */}
      <rect x={-12.5} y={10} width={25} height={9.5} rx={3} fill="#fef3c7" stroke={PROP_OUT} strokeWidth={2.8} />
      <line x1={-9} y1={14.8} x2={9} y2={14.8} stroke="#d97706" strokeWidth={1.8} />
      {/* Ống thuỷ tinh dài trong suốt chứa tinh chất */}
      <path d="M-5.2,19.5 L5.2,19.5 L2.8,64 L-2.8,64 Z" fill="#e0f2fe" stroke={PROP_OUT} strokeWidth={2.5} opacity={0.95} />
      <path d="M-3.8,32 L3.8,32 L2.2,63 L-2.2,63 Z" fill={accent} opacity={0.82} />
      <line x1={-2.2} y1={23} x2={-1.5} y2={58} stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
      {/* Đầu nhọn ống nhỏ */}
      <circle cx={0} cy={65} r={2.8} fill={accent} stroke={PROP_OUT} strokeWidth={2} />
      {/* Giọt tinh chất serum to rõ */}
      <g transform={`translate(0,${dropY}) scale(${0.85 + squeeze * 0.4})`}>
        <path d="M0,-9.5 C5.5,-1 7.5,4 7.5,8.5 A7.5,7.5 0 0 1 -7.5,8.5 C-7.5,4 -5.5,-1 0,-9.5 Z" fill="#38bdf8" stroke={PROP_OUT} strokeWidth={2.2} />
        <circle cx={-2.2} cy={6.5} r={2.2} fill="#ffffff" />
      </g>
    </g>
  );
};

/** Lọ thuỷ tinh Serum mở nắp cầm ở tay bên kia */
export const SerumBottle: React.FC<{
  colors?: [string, string];
  size?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-9.5} y={-34} width={19} height={14} rx={3} fill="#fef3c7" stroke={PROP_OUT} strokeWidth={2.8} />
      <path
        d="M-12,-20 C-19,-15 -22,-8 -22,3 L-22,35 C-22,41 -16,45 -10,45 L10,45 C16,45 22,41 22,35 L22,3 C22,-8 19,-15 12,-20 Z"
        fill={accent}
        stroke={PROP_OUT}
        strokeWidth={3.1}
      />
      <rect x={-15.5} y={-2} width={31} height={26} rx={4.5} fill={body} opacity={0.95} />
      <rect x={-10} y={5} width={20} height={4.5} rx={2.2} fill={accent} />
      <rect x={-11} y={13} width={22} height={3.2} rx={1.6} fill="#94a3b8" />
      <line x1={-16.5} y1={-6} x2={-16.5} y2={35} stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

/** Hộp sản phẩm cỡ lớn rõ nét khi bê bằng 1 hoặc 2 tay */
export const ProductBox: React.FC<{
  colors?: [string, string];
  size?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <path d="M32,-48 L44,-40 L44,38 L32,45 Z" fill={shade(body, -22)} stroke={PROP_OUT} strokeWidth={2.9} strokeLinejoin="round" />
      <rect x={-34} y={-48} width={66} height={93} rx={6} fill={body} stroke={PROP_OUT} strokeWidth={3.2} />
      <rect x={-34} y={-48} width={66} height={27} rx={5} fill={accent} stroke={PROP_OUT} strokeWidth={2.9} />
      <circle cx={-1} y={-8} r={12} fill={accent} opacity={0.22} />
      <path d="M-6,-8 L-2,-4 L6,-13" fill="none" stroke={accent} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-21} y={11} width={40} height={5.5} rx={2.7} fill={shade(accent, -20)} opacity={0.85} />
      <rect x={-23} y={21} width={44} height={4.2} rx={2.1} fill="#94a3b8" opacity={0.75} />
      <rect x={-15} y={30} width={28} height={4.2} rx={2.1} fill="#cbd5e1" />
    </g>
  );
};

/** Cốc / Bình nước có ống hút dài vươn tới môi tự nhiên mà bàn tay không che mặt */
export const DrinkCup: React.FC<{
  colors?: [string, string];
  size?: number;
  strawDir?: 1 | -1;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, strawDir = -1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Ống hút nghiêng về phía môi (strawDir) */}
      <g transform={`scale(${strawDir},1)`}>
        <path
          d="M-2,-33 L6,-62 L18,-68 L20,-62 L11,-57 L4,-33 Z"
          fill={accent}
          stroke={PROP_OUT}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>
      <path d="M-22,-28 L22,-28 L17,38 C16,42 12,44 7,44 L-7,44 C-12,44 -16,42 -17,38 Z" fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <path d="M-20.5,-10 L20.5,-10 L18.5,17 L-18.5,17 Z" fill={accent} stroke={PROP_OUT} strokeWidth={2.6} />
      <circle cx={0} cy={3.5} r={6} fill="#ffffff" opacity={0.92} />
      <rect x={-24} y={-36} width={48} height={9.5} rx={4.8} fill={shade(accent, 18)} stroke={PROP_OUT} strokeWidth={2.9} />
    </g>
  );
};

/** Điện thoại thông minh kích thước rõ nét */
export const PhoneProp: React.FC<{ size?: number; accent?: string; scroll?: number }> = ({
  size = 1,
  accent = '#4aa3e0',
  scroll = 0,
}) => {
  const shift = (scroll - 0.5) * 10;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-26} y={-54} width={52} height={98} rx={10.5} fill="#1e293b" stroke={PROP_OUT} strokeWidth={3.2} />
      <rect x={-21.5} y={-46} width={43} height={82} rx={6.5} fill="#eff6ff" />
      <g transform={`translate(0,${shift})`}>
        <rect x={-17} y={-36} width={34} height={22} rx={4.5} fill={accent} opacity={0.9} />
        <rect x={-17} y={-9} width={25} height={5.5} rx={2.7} fill="#94a3b8" />
        <rect x={-17} y={1} width={31} height={5.5} rx={2.7} fill="#cbd5e1" />
        <rect x={-17} y={12} width={34} height={16} rx={4} fill="#fecdd3" />
      </g>
      <rect x={-7} y={-50} width={14} height={2.8} rx={1.4} fill="#475569" />
    </g>
  );
};

/** Thỏi son / Son dưỡng đưa lên môi (đầu son vát ở y = -44 để chạm môi mà tay vẫn thoáng dưới cằm) */
export const LipstickProp: React.FC<{ colors?: [string, string]; size?: number }> = ({
  colors = ['#ffffff', '#fb7185'],
  size = 1,
}) => {
  const [, accent] = colors;
  const lipColor = '#f43f5e';
  return (
    <g transform={`scale(${size})`}>
      {/* Đầu son vát */}
      <path d="M-5.5,-24 L-5.5,-40 L5.5,-46 L5.5,-24 Z" fill={lipColor} stroke={PROP_OUT} strokeWidth={2.5} strokeLinejoin="round" />
      <line x1={-2.5} y1={-26} x2={-2.5} y2={-38} stroke="#fda4af" strokeWidth={1.8} strokeLinecap="round" />
      {/* Ống kim loại vàng */}
      <rect x={-7.5} y={-24} width={15} height={14} rx={2} fill="#fde68a" stroke={PROP_OUT} strokeWidth={2.6} />
      {/* Thân vỏ son nơi ngón tay cầm */}
      <rect x={-9.5} y={-10} width={19} height={34} rx={3.5} fill={accent} stroke={PROP_OUT} strokeWidth={2.9} />
      <line x1={-5} y1={-5} x2={-5} y2={19} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};

/** Gương cầm tay soi da mặt */
export const HandMirrorProp: React.FC<{ colors?: [string, string]; size?: number }> = ({
  colors = ['#ffffff', '#f472b6'],
  size = 1,
}) => {
  const [, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Cán gương nơi bàn tay nắm tại (0,0) */}
      <rect x={-6.5} y={-14} width={13} height={38} rx={6} fill={accent} stroke={PROP_OUT} strokeWidth={2.9} />
      {/* Khung gương bầu dục phía trên */}
      <ellipse cx={0} cy={-48} rx={28} ry={34} fill={accent} stroke={PROP_OUT} strokeWidth={3.2} />
      <ellipse cx={0} cy={-48} rx={21.5} ry={27.5} fill="#e0f2fe" stroke={PROP_OUT} strokeWidth={2.2} />
      {/* Vệt phản chiếu lấp lánh */}
      <line x1={-10} y1={-64} x2={8} y2={-32} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <line x1={-14} y1={-52} x2={-2} y2={-30} stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
    </g>
  );
};

/** Cuốn sách mở hai trang cầm đọc */
export const OpenBookProp: React.FC<{ colors?: [string, string]; size?: number }> = ({
  colors = ['#ffffff', '#4aa3e0'],
  size = 1,
}) => {
  const [, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Bìa sách phía sau */}
      <path
        d="M-54,-28 L-2,-22 L50,-28 L54,30 L-2,36 L-58,30 Z"
        fill={shade(accent, -16)}
        stroke={PROP_OUT}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Hai trang giấy mở */}
      <path
        d="M-50,-32 Q-26,-36 -2,-26 Q22,-36 46,-32 L50,24 Q24,20 -2,30 Q-28,20 -54,24 Z"
        fill="#fffdf7"
        stroke={PROP_OUT}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <line x1={-2} y1={-26} x2={-2} y2={30} stroke="#cbd5e1" strokeWidth={2.5} />
      {/* Dòng chữ mô phỏng trên 2 trang */}
      {[-18, -9, 0, 9].map((ry, idx) => (
        <g key={idx} stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round">
          <line x1={-42} y1={ry} x2={-12} y2={ry + 2} />
          <line x1={8} y1={ry + 2} x2={38} y2={ry} />
        </g>
      ))}
    </g>
  );
};

/** Viên nang / Viên nhai TPCN nhúm ở đầu ngón tay */
export const CapsulePillProp: React.FC<{ colors?: [string, string]; size?: number }> = ({
  colors = ['#ffffff', '#f59e0b'],
  size = 1,
}) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size}) rotate(-28)`}>
      <rect x={-6.5} y={-13} width={13} height={26} rx={6.5} fill={body} stroke={PROP_OUT} strokeWidth={2.5} />
      <path d="M-6.5,0 L-6.5,-6.5 A6.5,6.5 0 0 1 6.5,-6.5 L6.5,0 Z" fill={accent} stroke={PROP_OUT} strokeWidth={2.4} />
      <line x1={-3} y1={-9} x2={-3} y2={8} stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

/** Lọ thực phẩm chức năng / Vitamin mở nắp */
export const PillBottleProp: React.FC<{ colors?: [string, string]; size?: number }> = ({
  colors = ['#ffffff', '#f59e0b'],
  size = 1,
}) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-16} y={-32} width={32} height={10} rx={3} fill={shade(accent, -14)} stroke={PROP_OUT} strokeWidth={2.8} />
      <rect x={-22} y={-22} width={44} height={58} rx={9} fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-19} y={-6} width={38} height={26} rx={4} fill={accent} opacity={0.9} />
      <path d="M-4,7 L4,7 M0,3 L0,11" stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
    </g>
  );
};
