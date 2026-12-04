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
  const dropStretch = 0.75 + squeeze * 0.45;
  const dropOffset = 58 + squeeze * 18;
  return (
    <g transform={`scale(${size})`}>
      <ProductTube colors={colors} size={1} squeeze={squeeze} />
      {/* Đầu vòi mở nhỏ dưới nắp */}
      <rect x={-5} y={53} width={10} height={5} rx={2} fill={accent} stroke={PROP_OUT} strokeWidth={2.2} />
      {/* Giọt kem / gel đang nặn ra theo lực bóp */}
      {squeeze > 0.06 && (
        <g transform={`translate(0,${dropOffset}) scale(${dropStretch})`}>
          <path
            d="M0,-9 C5.5,-1 8,4.5 8,9 A8,8 0 0 1 -8,9 C-8,4.5 -5.5,-1 0,-9 Z"
            fill="#ffffff"
            stroke={accent}
            strokeWidth={2.2}
          />
          <circle cx={-2.5} cy={7} r={2.2} fill="#ffffff" />
        </g>
      )}
    </g>
  );
};

/**
 * Chai xịt khoáng / toner / serum xịt:
 * Tâm (0,0) nằm ở thân trên nơi 3 ngón giữa-áp-út và ngón cái ôm ngang,
 * còn vòi nhấn nằm ở y = -45.. -31 để ngón trỏ đặt lên đỉnh vòi nhấn xuống.
 */
export const SprayBottle: React.FC<{
  colors?: [string, string];
  size?: number;
  press?: number;
  aimDir?: 1 | -1;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, press = 0, aimDir = -1 }) => {
  const [body, accent] = colors;
  const pressY = press * 4.5;
  return (
    <g transform={`scale(${size})`}>
      {/* Thân chai hình trụ bo tròn */}
      <rect x={-19} y={-18} width={38} height={70} rx={11} fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-15.5} y={-2} width={31} height={34} rx={5} fill={accent} opacity={0.9} />
      <circle cx={0} cy={15} r={6} fill="#ffffff" opacity={0.9} />
      <rect x={9} y={-13} width={5.5} height={60} rx={2.8} fill={shade(body, -18)} opacity={0.42} />
      <line x1={-12} y1={-11} x2={-12} y2={42} stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" opacity={0.65} />

      {/* Cổ chai khấc giữ */}
      <rect x={-10.5} y={-31} width={21} height={14} rx={3.5} fill={shade(accent, -16)} stroke={PROP_OUT} strokeWidth={2.9} />

      {/* Đầu vòi xịt lún xuống khi ngón trỏ ấn + hạt sương mịn */}
      <g transform={`translate(0,${pressY}) scale(${aimDir},1)`}>
        <path
          d="M-9,-46 L10,-46 C12,-46 13,-44 13,-41 L14,-31 L-9,-31 Z"
          fill="#ffffff"
          stroke={PROP_OUT}
          strokeWidth={2.9}
          strokeLinejoin="round"
        />
        <rect x={10} y={-42} width={6.5} height={5.5} rx={1.8} fill={accent} stroke={PROP_OUT} strokeWidth={2.2} />
        {press > 0.08 && (
          <g transform="translate(20,-39)">
            {[
              [7, -5, 2.6],
              [17, -11, 3.4],
              [19, 2, 3.1],
              [31, -16, 4.2],
              [33, -3, 3.8],
              [30, 9, 3.3],
              [46, -9, 4.6],
              [44, 6, 4.0],
            ].map(([mx, my, mr], i) => (
              <circle
                key={i}
                cx={mx * (0.65 + press * 0.55)}
                cy={my * (0.7 + press * 0.45)}
                r={mr * (0.7 + press * 0.35)}
                fill="#7dd3fc"
                opacity={0.38 + press * 0.5}
              />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};

/**
 * Hũ kem dưỡng / mặt nạ / TPCN:
 * Tâm (0,0) đặt giữa thân hũ để lòng bàn tay và ngón tay ôm tròn quanh hũ.
 */
export const CosmeticJar: React.FC<{
  colors?: [string, string];
  size?: number;
  open?: boolean;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, open = false }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Thân hũ */}
      <rect x={-25} y={-14} width={50} height={38} rx={10} fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-20} y={-3} width={40} height={18} rx={4.5} fill={accent} opacity={0.88} />
      <rect x={-11} y={4} width={22} height={4} rx={2} fill="#ffffff" opacity={0.9} />
      <path d="M13,-11 L20,-11 L20,20 L13,20 Z" fill={shade(body, -18)} opacity={0.38} />

      {open ? (
        <g>
          {/* Miệng hũ mở lộ lớp kem mịn */}
          <ellipse cx={0} cy={-14} rx={21} ry={6.5} fill="#fff9f2" stroke={PROP_OUT} strokeWidth={2.8} />
          <path d="M-12,-14 Q-2,-21 8,-14 Q14,-11 0,-10 Q-12,-11 -12,-14 Z" fill="#ffffff" stroke={accent} strokeWidth={1.8} />
        </g>
      ) : (
        <g>
          {/* Nắp vặn đóng kín */}
          <rect x={-26} y={-26} width={52} height={14} rx={5} fill={shade(accent, -10)} stroke={PROP_OUT} strokeWidth={3} />
          <line x1={-18} y1={-22} x2={18} y2={-22} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />
        </g>
      )}
    </g>
  );
};

/**
 * Ống nhỏ giọt Serum (Pipette):
 * Tâm (0,0) đặt đúng tại bầu cao su mềm để ngón cái + ngón trỏ nhúm (precision pinch).
 */
export const DropperPipette: React.FC<{
  colors?: [string, string];
  size?: number;
  squeeze?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1, squeeze = 0 }) => {
  const [, accent] = colors;
  const bulbRx = 8.5 * (1 - squeeze * 0.22);
  const dropY = 64 + squeeze * 14;
  return (
    <g transform={`scale(${size})`}>
      {/* Bầu cao su bóp tinh chất tại (0,0) */}
      <ellipse cx={0} cy={-5} rx={bulbRx} ry={13} fill={shade(accent, -12)} stroke={PROP_OUT} strokeWidth={2.8} />
      <ellipse cx={-2.5} cy={-8} rx={2.2} ry={5} fill="#ffffff" opacity={0.45} />
      {/* Cổ khoen kim loại */}
      <rect x={-11} y={7} width={22} height={8} rx={2.5} fill="#f8fafc" stroke={PROP_OUT} strokeWidth={2.6} />
      {/* Ống thuỷ tinh trong suốt chứa serum */}
      <path d="M-4.5,15 L4.5,15 L2.4,54 L-2.4,54 Z" fill="#e0f2fe" stroke={PROP_OUT} strokeWidth={2.3} opacity={0.92} />
      <path d="M-3.2,26 L3.2,26 L2.0,53 L-2.0,53 Z" fill={accent} opacity={0.75} />
      {/* Giọt tinh chất óng ánh */}
      <g transform={`translate(0,${dropY}) scale(${0.78 + squeeze * 0.36})`}>
        <path d="M0,-8 C4.5,-1 6.5,3.5 6.5,7 A6.5,6.5 0 0 1 -6.5,7 C-6.5,3.5 -4.5,-1 0,-8 Z" fill="#7dd3fc" stroke={PROP_OUT} strokeWidth={2} />
        <circle cx={-2} cy={5.5} r={1.8} fill="#ffffff" />
      </g>
    </g>
  );
};

/** Lọ thuỷ tinh Serum mở nắp cầm ở tay kia khi nhỏ ống pipette */
export const SerumBottle: React.FC<{
  colors?: [string, string];
  size?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-9} y={-32} width={18} height={13} rx={3} fill={body} stroke={PROP_OUT} strokeWidth={2.8} />
      <path
        d="M-11,-19 C-18,-15 -20,-8 -20,2 L-20,32 C-20,38 -15,42 -9,42 L9,42 C15,42 20,38 20,32 L20,2 C20,-8 18,-15 11,-19 Z"
        fill={accent}
        stroke={PROP_OUT}
        strokeWidth={3.1}
      />
      <rect x={-14} y={-2} width={28} height={24} rx={4} fill={body} opacity={0.94} />
      <rect x={-9} y={5} width={18} height={4} rx={2} fill={accent} />
      <rect x={-10} y={12} width={20} height={3} rx={1.5} fill="#94a3b8" />
      <line x1={-15} y1={-6} x2={-15} y2={32} stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};

/** Hộp sản phẩm / thực phẩm chức năng / phụ kiện cầm ngang hoặc hai tay */
export const ProductBox: React.FC<{
  colors?: [string, string];
  size?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Mặt hông 2.5D tạo khối hộp */}
      <path d="M24,-44 L34,-38 L34,34 L24,40 Z" fill={shade(body, -22)} stroke={PROP_OUT} strokeWidth={2.8} strokeLinejoin="round" />
      {/* Mặt chính hộp */}
      <rect x={-26} y={-44} width={50} height={84} rx={5} fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-26} y={-44} width={50} height={24} rx={4} fill={accent} stroke={PROP_OUT} strokeWidth={2.8} />
      <circle cx={-1} y={-10} r={10} fill={accent} opacity={0.22} />
      <path d="M-5,-10 L-2,-7 L5,-14" fill="none" stroke={accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-16} y={7} width={30} height={5} rx={2.5} fill={shade(accent, -20)} opacity={0.8} />
      <rect x={-18} y={16} width={34} height={4} rx={2} fill="#94a3b8" opacity={0.7} />
      <rect x={-12} y={24} width={22} height={4} rx={2} fill="#cbd5e1" />
    </g>
  );
};

/** Cốc / Bình nước có ống hút cầm tay */
export const DrinkCup: React.FC<{
  colors?: [string, string];
  size?: number;
}> = ({ colors = ['#ffffff', '#4aa3e0'], size = 1 }) => {
  const [body, accent] = colors;
  return (
    <g transform={`scale(${size})`}>
      {/* Ống hút */}
      <path d="M2,-32 L8,-58 L14,-56 L7,-32 Z" fill={accent} stroke={PROP_OUT} strokeWidth={2.5} strokeLinejoin="round" />
      {/* Thân cốc */}
      <path d="M-21,-28 L21,-28 L16,36 C15,40 11,42 7,42 L-7,42 C-11,42 -15,40 -16,36 Z" fill={body} stroke={PROP_OUT} strokeWidth={3.1} />
      {/* Đai cầm cách nhiệt nơi 5 ngón tay ôm */}
      <path d="M-19.5,-10 L19.5,-10 L17.5,16 L-17.5,16 Z" fill={accent} stroke={PROP_OUT} strokeWidth={2.6} />
      <circle cx={0} cy={3} r={5.5} fill="#ffffff" opacity={0.9} />
      {/* Nắp cốc */}
      <rect x={-23} y={-35} width={46} height={9} rx={4.5} fill={shade(accent, 18)} stroke={PROP_OUT} strokeWidth={2.9} />
    </g>
  );
};

/** Điện thoại thông minh cầm gọn trong lòng bàn tay (tâm 0,0 ở nửa dưới thân máy) */
export const PhoneProp: React.FC<{ size?: number; accent?: string; scroll?: number }> = ({
  size = 1,
  accent = '#4aa3e0',
  scroll = 0,
}) => {
  const shift = (scroll - 0.5) * 8;
  return (
    <g transform={`scale(${size})`}>
      <rect x={-23} y={-50} width={46} height={88} rx={9.5} fill="#1e293b" stroke={PROP_OUT} strokeWidth={3.1} />
      <rect x={-19} y={-43} width={38} height={74} rx={6} fill="#eff6ff" />
      <g transform={`translate(0,${shift})`}>
        <rect x={-15} y={-34} width={30} height={20} rx={4} fill={accent} opacity={0.88} />
        <rect x={-15} y={-9} width={22} height={5} rx={2.5} fill="#94a3b8" />
        <rect x={-15} y={0} width={28} height={5} rx={2.5} fill="#cbd5e1" />
        <rect x={-15} y={10} width={30} height={14} rx={3.5} fill="#fecdd3" />
      </g>
      <rect x={-6} y={-46.5} width={12} height={2.5} rx={1.2} fill="#475569" />
    </g>
  );
};
