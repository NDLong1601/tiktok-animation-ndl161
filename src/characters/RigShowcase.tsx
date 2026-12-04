import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { CharDef, Expr, HandPreset, Pose } from '../types';
import { FONT, useFonts } from '../Video';
import { Character, CharacterDefs } from './Character';
import { HandRig, resolveHandPreset } from './HandRig';
import { noEmoji } from '../util';

const FEMALE: CharDef = {
  gender: 'female',
  skin: '#f6cfae',
  hair: 'long',
  hairColor: '#3a2418',
  shirt: '#ff8fab',
  pants: '#4a5a86',
};

const MALE: CharDef = {
  gender: 'male',
  skin: '#efc29c',
  hair: 'spiky',
  hairColor: '#1f1a17',
  shirt: '#5aa9e6',
  pants: '#2f3b52',
};

const PRODUCT_COLORS: [string, string] = ['#ffffff', '#4aa3e0'];

const CellLabel: React.FC<{ x: number; y: number; text: string; sub?: string }> = ({ x, y, text, sub }) => (
  <g>
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily={FONT}
      fontWeight={800}
      fontSize={25}
      fill="#1e293b"
      stroke="#ffffff"
      strokeWidth={7}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {noEmoji(text)}
    </text>
    {sub && (
      <text x={x} y={y + 24} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={15} fill="#64748b">
        {noEmoji(sub)}
      </text>
    )}
  </g>
);

const Callout: React.FC<{
  tx: number;
  ty: number;
  lx: number;
  ly: number;
  title: string;
  align?: 'start' | 'end';
  color?: string;
}> = ({ tx, ty, lx, ly, title, align = 'start', color = '#0284c7' }) => (
  <g>
    <line x1={tx} y1={ty} x2={lx} y2={ly} stroke={color} strokeWidth={2.5} strokeDasharray="4 4" />
    <circle cx={tx} cy={ty} r={5} fill={color} stroke="#fff" strokeWidth={2} />
    <text
      x={lx + (align === 'start' ? 8 : -8)}
      y={ly + 6}
      textAnchor={align}
      fontFamily={FONT}
      fontWeight={800}
      fontSize={18}
      fill="#0f172a"
      stroke="#ffffff"
      strokeWidth={5}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {title}
    </text>
  </g>
);

// ---------------- 1. CharacterRigBlueprint (1920 x 1080) ----------------
export const CharacterRigBlueprint: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f8fafc' }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <pattern id="grid" width={40} height={40} patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth={1.2} />
          </pattern>
        </defs>
        <CharacterDefs />
        <rect width={1920} height={1080} fill="url(#grid)" />

        <text x={960} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#0f172a">
          BỘ KHUNG XƯƠNG NHÂN VẬT 2.5D &amp; GIẢI PHẪU 21 KHỚP BÀN TAY
        </text>
        <text x={960} y={95} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={20} fill="#475569">
          Cột sống 2 đoạn · Xoay 3/4 · IK Cánh tay · Cổ tay cầu · 5 Xương bàn + Cung MCP · 14 Đốt ngón &amp; Cầm nắm 3 lớp
        </text>

        {/* Bảng trái: Nhân vật + Overlay khung xương toàn thân */}
        <rect x={44} y={130} width={650} height={906} rx={28} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.5} />
        <text x={369} y={176} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#0369a1">
          1. CẤU TRÚC KHỚP TOÀN THÂN (showRig: true)
        </text>
        <g transform="translate(369,970) scale(0.84) translate(-540,-1689.6)">
          <Character
            def={FEMALE}
            actor={{ id: 'rig_f', x: 0.5, y: 0.88, scale: 0.94, pose: 'present', expr: 'happy', showRig: true, enter: 'none' }}
            f={f}
            env={0}
            productColors={PRODUCT_COLORS}
          />
        </g>
        <Callout tx={369} ty={455} lx={62} ly={320} title="Đầu & Cổ C7 (2.5D Turn)" align="start" color="#db2777" />
        <Callout tx={310} ty={590} lx={62} ly={505} title="Xương đòn & Vai" align="start" color="#e11d48" />
        <Callout tx={250} ty={650} lx={62} ly={615} title="Khuỷu tay IK" align="start" color="#0284c7" />
        <Callout tx={168} ty={635} lx={62} ly={730} title="Cổ tay + 21 Khớp Ngón" align="start" color="#0284c7" />
        <Callout tx={369} ty={765} lx={674} ly={715} title="Cột sống & Khung chậu" align="end" color="#e11d48" />
        <Callout tx={398} ty={860} lx={674} ly={825} title="Khớp Gối (Knee)" align="end" color="#0284c7" />
        <Callout tx={402} ty={950} lx={674} ly={930} title="Cổ chân & Mũi giày" align="end" color="#0284c7" />

        {/* Bảng giữa: Bước đi 3/4 & Cầm nắm sản phẩm */}
        <rect x={720} y={130} width={530} height={906} rx={28} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.5} />
        <text x={985} y={176} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#0369a1">
          2. VẬN ĐỘNG 3/4 &amp; CẦM NẮM ĐẠO CỤ
        </text>
        <g transform="translate(985,565) scale(0.42) translate(-540,-1689.6)">
          <Character
            def={MALE}
            actor={{ id: 'rig_walk', x: 0.5, y: 0.88, scale: 1, pose: 'walk', expr: 'happy', showRig: true, enter: 'none' }}
            f={f}
            env={0}
            productColors={PRODUCT_COLORS}
          />
        </g>
        <text x={985} y={608} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill="#334155">
          Bước đi 3/4 (walk) — Giày xoay chiều tiến + Đánh tay 1:1
        </text>
        <line x1={756} y1={628} x2={1214} y2={628} stroke="#e2e8f0" strokeWidth={2} />
        <g transform="translate(985,972) scale(0.42) translate(-540,-1689.6)">
          <Character
            def={FEMALE}
            actor={{ id: 'rig_squeeze', x: 0.5, y: 0.88, scale: 1, pose: 'squeeze', expr: 'happy', showRig: false, enter: 'none' }}
            f={f}
            env={0}
            productColors={PRODUCT_COLORS}
          />
        </g>
        <text x={985} y={1010} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill="#334155">
          Phối hợp 2 tay: Bóp tuýp kem chảy vào lòng bàn tay khụm
        </text>

        {/* Bảng phải: Phóng to giải phẫu bàn tay 21 khớp DỰNG ĐỨNG */}
        <rect x={1276} y={130} width={600} height={906} rx={28} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.5} />
        <text x={1576} y={176} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#0369a1">
          3. BÀN TAY 21 KHỚP &amp; ÔM VẬT PHẨM 3 LỚP
        </text>

        {/* Bàn tay mở DỰNG ĐỨNG (rotate 180) có khung xương 5 xương bàn + cung MCP + 14 đốt */}
        <g transform="translate(1560,545) rotate(180) scale(5.0)">
          <HandRig
            hand={resolveHandPreset('open')}
            skin={FEMALE.skin}
            side={1}
            forearmWorldDeg={180}
            showRig
          />
        </g>
        <Callout tx={1560} ty={545} lx={1302} ly={565} title="Cổ tay (Wrist)" align="start" color="#ff3b5c" />
        <Callout tx={1465} ty={485} lx={1302} ly={450} title="Ngón cái (CMC-MCP-IP)" align="start" color="#d97706" />
        <Callout tx={1578} ty={418} lx={1852} ly={430} title="Cung khớp MCP" align="end" color="#0284c7" />
        <Callout tx={1612} ty={325} lx={1852} ly={275} title="3 Đốt MCP / PIP / DIP" align="end" color="#0284c7" />

        {/* Hai dáng bàn tay cận cảnh minh hoạ: Cầm trụ 3 lớp & Vòng OK */}
        <g transform="translate(1455,835) scale(2.85)">
          <HandRig
            hand={resolveHandPreset('holdTube')}
            skin={FEMALE.skin}
            side={1}
            forearmWorldDeg={0}
            productColors={PRODUCT_COLORS}
            showRig
          />
        </g>
        <text x={1425} y={1000} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill="#1e293b">
          holdTube (Quấn ngang 3 lớp)
        </text>

        <g transform="translate(1735,925) rotate(180) scale(3.9)">
          <HandRig hand={resolveHandPreset('ok')} skin={MALE.skin} side={1} forearmWorldDeg={180} showRig />
        </g>
        <text x={1735} y={1000} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill="#1e293b">
          ok (Đầu ngón chạm khít)
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 2. HandFingerShowcase (1920 x 1080) ----------------
const HAND_SHOWCASE_ITEMS: {
  preset: HandPreset;
  label: string;
  sub: string;
  rot: number;
  ox?: number;
  oy?: number;
  scale?: number;
}[] = [
  { preset: 'holdTube', label: 'holdTube', sub: 'Quấn ngang tuýp sản phẩm', rot: 0, ox: 28, oy: 48, scale: 1.95 },
  { preset: 'squeezeTube', label: 'squeezeTube', sub: 'Siết bóp tuýp kem dốc ngược', rot: 0, ox: 28, oy: 34, scale: 1.85 },
  { preset: 'holdSpray', label: 'holdSpray', sub: 'Ngón trỏ ấn đỉnh vòi xịt', rot: 0, ox: 26, oy: 44, scale: 2.0 },
  { preset: 'pinchDropper', label: 'pinchDropper', sub: 'Nhúm 3 ngón bầu ống Serum', rot: 0, ox: 42, oy: 12, scale: 2.15 },
  { preset: 'holdJar', label: 'holdJar', sub: 'Ôm tròn hũ kem / TPCN', rot: 0, ox: 34, oy: 42, scale: 2.35 },
  { preset: 'phoneHold', label: 'phoneHold', sub: 'Đỡ máy + Ngón út kê đáy', rot: 0, ox: 30, oy: 44, scale: 1.95 },
  { preset: 'cupPalm', label: 'cupPalm', sub: 'Bàn tay khụm hướng lên', rot: -90, ox: -48, oy: 38, scale: 3.1 },
  { preset: 'thumbsUp', label: 'thumbsUp', sub: 'Giơ ngón cái thẳng đứng', rot: -98, ox: -48, oy: 46, scale: 3.1 },
  { preset: 'ok', label: 'ok', sub: 'Vòng tròn OK khép khít', rot: 180, ox: 8, oy: 96, scale: 3.05 },
  { preset: 'heartFinger', label: 'heartFinger', sub: 'Bắn tim Hàn Quốc', rot: 180, ox: 4, oy: 96, scale: 3.2 },
  { preset: 'peace', label: 'peace', sub: 'Chữ V dựng thẳng', rot: 180, ox: 0, oy: 98, scale: 3.0 },
  { preset: 'fist', label: 'fist', sub: 'Nắm đấm giải phẫu thực', rot: 180, ox: 0, oy: 84, scale: 3.3 },
];

export const HandFingerShowcase: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f1f5f9' }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <text x={960} y={54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#0f172a">
          THƯ VIỆN CẦM NẮM VẬT PHẨM &amp; KHỚP NGÓN TAY CHUẨN GIẢI PHẪU
        </text>
        {HAND_SHOWCASE_ITEMS.map((item, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const cx = 270 + col * 460;
          const cy = 225 + row * 315;
          const hp = resolveHandPreset(item.preset);
          const isGrasp = Boolean(hp.grasp);
          const sc = item.scale ?? 3.1;
          const ox = item.ox ?? 0;
          const oy = item.oy ?? 0;
          const clipId = `handCard${idx}`;
          return (
            <g key={item.preset}>
              <defs>
                <clipPath id={clipId}>
                  <rect x={cx - 205} y={cy - 70} width={410} height={223} rx={24} />
                </clipPath>
              </defs>
              <rect x={cx - 205} y={cy - 135} width={410} height={288} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2} />
              <g clipPath={`url(#${clipId})`}>
                <circle cx={cx} cy={cy + 48} r={78} fill="#e0f2fe" opacity={0.75} />
                <g transform={`translate(${cx + ox * 0.85},${cy + 22 + oy * 0.85}) rotate(${item.rot}) scale(${sc * 0.85})`}>
                  <HandRig
                    hand={hp}
                    skin={idx % 2 === 0 ? FEMALE.skin : MALE.skin}
                    side={1}
                    forearmWorldDeg={isGrasp ? 0 : item.rot}
                    productColors={PRODUCT_COLORS}
                  />
                </g>
              </g>
              <line x1={cx - 185} y1={cy - 70} x2={cx + 185} y2={cy - 70} stroke="#e2e8f0" strokeWidth={2} />
              <CellLabel x={cx} y={cy - 102} text={item.label} sub={item.sub} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 3. ActionLibraryShowcase (1920 x 1500) - 20 Động Tác Vận Động & Cầm Nắm ----------------
const NEW_ACTIONS: { pose: Pose; expr: Expr; label: string; male?: boolean; frameOverride?: number }[] = [
  { pose: 'pickup', expr: 'happy', label: 'pickup (Nhặt SP)', male: false, frameOverride: 24 },
  { pose: 'inspectItem', expr: 'happy', label: 'inspectItem (Soi nhãn)', male: true },
  { pose: 'squeeze', expr: 'happy', label: 'squeeze (Bóp kem)', male: false },
  { pose: 'openJar', expr: 'happy', label: 'openJar (Lấy kem hũ)', male: false },
  { pose: 'dropper', expr: 'love', label: 'dropper (Nhỏ Serum)', male: false },
  { pose: 'spray', expr: 'happy', label: 'spray (Ấn vòi xịt)', male: false },
  { pose: 'holdBox', expr: 'happy', label: 'holdBox (Cầm hộp 2 tay)', male: true },
  { pose: 'drink', expr: 'happy', label: 'drink (Uống bình)', male: false },
  { pose: 'apply', expr: 'happy', label: 'apply (Thoa má)', male: false },
  { pose: 'phone', expr: 'neutral', label: 'phone (Lướt máy)', male: true },
  { pose: 'walk', expr: 'happy', label: 'walk (Bước đi 3/4)', male: true, frameOverride: 11 },
  { pose: 'run', expr: 'surprised', label: 'run (Chạy 3/4)', male: false },
  { pose: 'jump', expr: 'happy', label: 'jump (Nhảy cao)', male: true, frameOverride: 18 },
  { pose: 'bow', expr: 'happy', label: 'bow (Cúi chào 3/4)', male: false, frameOverride: 20 },
  { pose: 'confident', expr: 'smug', label: 'confident (Chống nạnh)', male: true },
  { pose: 'crossed', expr: 'smug', label: 'crossed (Khoanh tay)', male: false },
  { pose: 'ok', expr: 'happy', label: 'ok (Dấu OK)', male: true },
  { pose: 'peace', expr: 'happy', label: 'peace (Chữ V)', male: false },
  { pose: 'heart', expr: 'love', label: 'heart (Bắn tim)', male: false },
  { pose: 'clap', expr: 'happy', label: 'clap (Vỗ tay)', male: false },
];

export const ActionLibraryShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f8fafc' }}>
      <svg viewBox="0 0 1920 1700" width={1920} height={1700}>
        <CharacterDefs />
        <text x={960} y={54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#0f172a">
          DEMO THAO TÁC CẦM NẮM VẬT PHẨM &amp; VẬN ĐỘNG CƠ THỂ 2.5D
        </text>
        {NEW_ACTIONS.map((item, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const cx = 212 + col * 374;
          const top = 88 + row * 400;
          const cy = top + 375;
          const sc = item.pose === 'jump' ? 0.32 : 0.36;
          return (
            <g key={item.pose}>
              <rect x={cx - 170} y={top} width={340} height={385} rx={22} fill="#ffffff" stroke="#e2e8f0" strokeWidth={2} />
              <line x1={cx - 150} y1={top + 52} x2={cx + 150} y2={top + 52} stroke="#e2e8f0" strokeWidth={2} />
              <ellipse cx={cx} cy={cy - 22} rx={95} ry={18} fill="#bae6fd" opacity={0.45} />
              <g transform={`translate(${cx},${cy - 22}) scale(${sc}) translate(-540,-1689.6)`}>
                <Character
                  def={item.male ? MALE : FEMALE}
                  actor={{
                    id: `act_${item.pose}`,
                    x: 0.5,
                    y: 0.88,
                    scale: 1,
                    pose: item.pose,
                    expr: item.expr,
                    enter: 'none',
                  }}
                  f={item.frameOverride ?? f}
                  env={0}
                  productColors={PRODUCT_COLORS}
                />
              </g>
              <CellLabel x={cx} y={top + 34} text={item.label} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 4. ClassicPosesShowcase (1920 x 1000) - 12 Tư Thế Cơ Bản ----------------
const CLASSIC_POSES: { pose: Pose; expr: Expr; male?: boolean }[] = [
  { pose: 'idle', expr: 'happy', male: false },
  { pose: 'wave', expr: 'happy', male: true },
  { pose: 'point', expr: 'happy', male: true },
  { pose: 'hold', expr: 'smug', male: true },
  { pose: 'give', expr: 'happy', male: true },
  { pose: 'shy', expr: 'shy', male: false },
  { pose: 'wash', expr: 'happy', male: false },
  { pose: 'thumbs', expr: 'happy', male: true },
  { pose: 'cheer', expr: 'happy', male: false },
  { pose: 'think', expr: 'neutral', male: true },
  { pose: 'sad', expr: 'sad', male: false },
  { pose: 'present', expr: 'happy', male: false },
];

export const ClassicPosesShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f1f5f9' }}>
      <svg viewBox="0 0 1920 1000" width={1920} height={1000}>
        <CharacterDefs />
        {CLASSIC_POSES.map((item, idx) => {
          const col = idx % 6;
          const row = Math.floor(idx / 6);
          const cx = 175 + col * 314;
          const cy = 465 + row * 485;
          return (
            <g key={item.pose}>
              <rect x={cx - 144} y={cy - 430} width={288} height={455} rx={22} fill="#ffffff" stroke="#e2e8f0" strokeWidth={2} />
              <line x1={cx - 124} y1={cy - 380} x2={cx + 124} y2={cy - 380} stroke="#e2e8f0" strokeWidth={2} />
              <ellipse cx={cx} cy={cy - 30} rx={98} ry={20} fill="#bae6fd" opacity={0.55} />
              <g transform={`translate(${cx},${cy - 34}) scale(0.42) translate(-540,-1689.6)`}>
                <Character
                  def={item.male ? MALE : FEMALE}
                  actor={{
                    id: `cls_${item.pose}`,
                    x: 0.5,
                    y: 0.88,
                    scale: 1,
                    pose: item.pose,
                    expr: item.expr,
                    enter: 'none',
                  }}
                  f={f}
                  env={0}
                  productColors={PRODUCT_COLORS}
                />
              </g>
              <CellLabel x={cx} y={cy - 396} text={item.pose} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
