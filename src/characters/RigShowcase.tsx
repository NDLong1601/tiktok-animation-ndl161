import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { CharDef, Expr, HandPreset, Pose } from '../types';
import { FONT, useFonts } from '../Video';
import { Character, CharacterDefs } from './Character';
import { HandRig, resolveHandPreset } from './HandRig';

const FEMALE: CharDef = {
  gender: 'female',
  bodyType: 'female',
  bodyBuild: 'femaleBalanced',
  artStyle: 'idolGlow',
  skin: '#ffe3d3',
  faceStyle: 'vlineSoft',
  eyeStyle: 'sparkleBig',
  hair: 'longWavy',
  hairColor: '#523426',
  hairHighlight: '#b07451',
  topStyle: 'blouseBow',
  shirt: '#ff758f',
  shirtAccent: '#fff0f3',
  bottomStyle: 'pleatedSkirt',
  pants: '#3d4f7c',
  accessory: 'pearlEarrings',
  shoeStyle: 'maryJane',
  shoes: '#e11d48',
};

const MALE: CharDef = {
  gender: 'male',
  bodyType: 'male',
  bodyBuild: 'maleTall',
  artStyle: 'webtoon',
  skin: '#f6cbae',
  faceStyle: 'sharpJaw',
  eyeStyle: 'cleanBoy',
  hair: 'commaHair',
  hairColor: '#231b24',
  hairHighlight: '#564359',
  topStyle: 'varsityJacket',
  shirt: '#2563eb',
  shirtAccent: '#ffffff',
  bottomStyle: 'cuffedJeans',
  pants: '#1e293b',
  shoeStyle: 'retroStripeSneaker',
  shoes: '#2563eb',
};

const CHILD_GIRL: CharDef = {
  gender: 'female',
  bodyType: 'child',
  bodyBuild: 'childBalanced',
  artStyle: 'vividComic',
  skin: '#ffe3d3',
  faceStyle: 'childPudgy',
  eyeStyle: 'babyButton',
  hair: 'spaceBuns',
  hairColor: '#3a2418',
  topStyle: 'sailorCollar',
  shirt: '#fde047',
  shirtAccent: '#ec4899',
  bottomStyle: 'pleatedSkirt',
  pants: '#ec4899',
  accessory: 'hairClipDuo',
  shoeStyle: 'velcroKidShoe',
  shoes: '#f43f5e',
};

const CHILD_BOY: CharDef = {
  gender: 'male',
  bodyType: 'child',
  bodyBuild: 'childBalanced',
  artStyle: 'vividComic',
  skin: '#fbd5bd',
  faceStyle: 'freckleSun',
  eyeStyle: 'energeticWide',
  hair: 'ahogeFluffy',
  hairColor: '#2d1e16',
  topStyle: 'overallsTop',
  shirt: '#34d399',
  shirtAccent: '#ffffff',
  bottomStyle: 'denimShorts',
  pants: '#2563eb',
  accessory: 'bandaidCheek',
  shoeStyle: 'velcroKidShoe',
  shoes: '#f59e0b',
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
      fontSize={22}
      fill="#1e293b"
      stroke="#ffffff"
      strokeWidth={6}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {text}
    </text>
    {sub && (
      <text x={x} y={y + 22} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={14} fill="#64748b">
        {sub}
      </text>
    )}
  </g>
);

// ---------------- 1. CharacterRigBlueprint (1920 x 1080) — 3 Bộ Khung Xương Nam / Nữ / Trẻ Em ----------------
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

        <text x={960} y={54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#0f172a">
          3 BỘ KHUNG XƯƠNG GIẢI PHẪU (NAM · NỮ · TRẺ EM) &amp; TAY CO GIÃN LINH HOẠT 2.5D
        </text>
        <text x={960} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={19} fill="#475569">
          Nam vai chữ V (~4.7 đầu) · Nữ eo đồng hồ cát (~4.3 đầu) · Trẻ em bầu bĩnh (~3.1 đầu) · Tay tự co giãn đưa vật phẩm chuẩn lên môi/mặt
        </text>

        {/* Bảng trái: 3 Bộ xương Nam - Nữ - Trẻ em đứng cùng mặt sàn bật showRig */}
        <rect x={36} y={122} width={1180} height={918} rx={26} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.5} />
        <text x={626} y={168} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={23} fill="#0369a1">
          1. SO SÁNH 3 BỘ XƯƠNG TRÊN CÙNG MẶT SÀN (showRig: true)
        </text>
        <line x1={76} y1={960} x2={1176} y2={960} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />

        {[
          { cx: 235, label: 'NAM (Vai rộng · Chân dài)', def: MALE, pose: 'present' as Pose, expr: 'happy' as Expr },
          { cx: 560, label: 'NỮ (Eo thon · Dáng chữ S)', def: FEMALE, pose: 'drink' as Pose, expr: 'happy' as Expr },
          { cx: 865, label: 'BÉ GÁI (~3.1 đầu · Tay tim lớn)', def: CHILD_GIRL, pose: 'heart' as Pose, expr: 'love' as Expr },
          { cx: 1085, label: 'BÉ TRAI (Nhảy 2 cái 👍)', def: CHILD_BOY, pose: 'thumbs' as Pose, expr: 'happy' as Expr },
        ].map((c, idx) => (
          <g key={idx}>
            <g transform={`translate(${c.cx},960) scale(0.84) translate(-540,-1689.6)`}>
              <Character
                def={c.def}
                actor={{ id: `bp_${idx}`, x: 0.5, y: 0.88, scale: 1, pose: c.pose, expr: c.expr, showRig: true, enter: 'none' }}
                f={f}
                env={0}
                productColors={PRODUCT_COLORS}
              />
            </g>
            <text x={c.cx} y={1004} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill="#1e293b">
              {c.label}
            </text>
          </g>
        ))}

        {/* Bảng phải: Cận cảnh bàn tay 21 khớp & Đạo cụ mới */}
        <rect x={1242} y={122} width={642} height={918} rx={26} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.5} />
        <defs>
          <clipPath id="bpRightClip">
            <rect x={1246} y={182} width={634} height={854} rx={22} />
          </clipPath>
        </defs>
        <text x={1563} y={168} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={23} fill="#0369a1">
          2. CẬN CẢNH KHỚP CẦM NẮM &amp; XỊT SƯƠNG
        </text>

        <g clipPath="url(#bpRightClip)">
          <g transform="translate(1485,435) scale(2.25)">
            <HandRig
              hand={resolveHandPreset('holdSpray')}
              skin={FEMALE.skin}
              side={1}
              forearmWorldDeg={0}
              productColors={PRODUCT_COLORS}
              showRig
            />
          </g>
          <text x={1415} y={592} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill="#1e293b">
            holdSpray (Xịt sương rõ nét)
          </text>

          <g transform="translate(1775,395) scale(2.35)">
            <HandRig
              hand={resolveHandPreset('pinchDropper')}
              skin={FEMALE.skin}
              side={1}
              forearmWorldDeg={0}
              productColors={PRODUCT_COLORS}
              showRig
            />
          </g>
          <text x={1730} y={592} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill="#1e293b">
            pinchDropper (Kẹp 2 ngón)
          </text>

          <line x1={1280} y1={622} x2={1846} y2={622} stroke="#e2e8f0" strokeWidth={2} />

          <g transform="translate(1435,840) scale(2.7)">
            <HandRig
              hand={resolveHandPreset('holdLipstick')}
              skin={FEMALE.skin}
              side={1}
              forearmWorldDeg={0}
              productColors={PRODUCT_COLORS}
              showRig
            />
          </g>
          <text x={1415} y={998} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill="#1e293b">
            holdLipstick (Son môi vát)
          </text>

          <g transform="translate(1735,845) scale(2.35)">
            <HandRig
              hand={resolveHandPreset('holdCup')}
              skin={MALE.skin}
              side={1}
              forearmWorldDeg={0}
              productColors={PRODUCT_COLORS}
              showRig
            />
          </g>
          <text x={1730} y={998} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill="#1e293b">
            holdCup (Ống hút hướng môi)
          </text>
        </g>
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
  { preset: 'holdSpray', label: 'holdSpray', sub: 'Chóp sương + Ấn vòi rõ nét', rot: 0, ox: 48, oy: 42, scale: 1.95 },
  { preset: 'pinchDropper', label: 'pinchDropper', sub: 'Kẹp 2 ngón bầu ống Serum', rot: 0, ox: 52, oy: -4, scale: 1.95 },
  { preset: 'holdLipstick', label: 'holdLipstick', sub: 'Kẹp thỏi son đưa lên môi', rot: 0, ox: 42, oy: 36, scale: 2.35 },
  { preset: 'holdCup', label: 'holdCup', sub: 'Cầm cốc có ống hút nghiêng', rot: 0, ox: 28, oy: 48, scale: 1.9 },
  { preset: 'holdMirror', label: 'holdMirror', sub: 'Cầm cán gương bầu dục', rot: 0, ox: 22, oy: 56, scale: 1.85 },
  { preset: 'pinchPill', label: 'pinchPill', sub: 'Nhúm viên nang vitamin', rot: 0, ox: 42, oy: 24, scale: 2.45 },
  { preset: 'holdTube', label: 'holdTube', sub: 'Quấn ngang tuýp sản phẩm', rot: 0, ox: 28, oy: 48, scale: 1.85 },
  { preset: 'squeezeTube', label: 'squeezeTube', sub: 'Siết bóp tuýp kem dốc ngược', rot: 0, ox: 28, oy: 32, scale: 1.78 },
  { preset: 'phoneHold', label: 'phoneHold', sub: 'Đỡ máy + Ngón út kê đáy', rot: 0, ox: 30, oy: 44, scale: 1.82 },
  { preset: 'thumbsUp', label: 'thumbsUp', sub: 'Giơ ngón cái thẳng đứng', rot: -98, ox: -48, oy: 46, scale: 3.05 },
  { preset: 'ok', label: 'ok', sub: 'Vòng tròn OK khép khít', rot: 180, ox: 8, oy: 96, scale: 3.0 },
  { preset: 'heartFinger', label: 'heartFinger', sub: 'Bắn tim Hàn Quốc 🫰', rot: 180, ox: 4, oy: 96, scale: 3.15 },
];

export const HandFingerShowcase: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f1f5f9' }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <text x={960} y={54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#0f172a">
          30 DÁNG BÀN TAY 21 KHỚP &amp; CẦM NẮM ĐẠO CỤ THỰC TẾ
        </text>
        {HAND_SHOWCASE_ITEMS.map((item, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const cx = 270 + col * 460;
          const cy = 225 + row * 315;
          const hp = resolveHandPreset(item.preset);
          const isGrasp = Boolean(hp.grasp);
          const sc = item.scale ?? 3.0;
          const ox = item.ox ?? 0;
          const oy = item.oy ?? 0;
          const clipId = `handCard${idx}`;
          return (
            <g key={item.preset}>
              <defs>
                <clipPath id={clipId}>
                  <rect x={cx - 205} y={cy - 135} width={410} height={288} rx={24} />
                </clipPath>
              </defs>
              <rect x={cx - 205} y={cy - 135} width={410} height={288} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2} />
              <g clipPath={`url(#${clipId})`}>
                <circle cx={cx} cy={cy + 40} r={82} fill="#e0f2fe" opacity={0.75} />
                <g transform={`translate(${cx + ox},${cy + oy}) rotate(${item.rot}) scale(${sc})`}>
                  <HandRig
                    hand={hp}
                    skin={idx % 2 === 0 ? FEMALE.skin : MALE.skin}
                    side={1}
                    forearmWorldDeg={isGrasp ? 0 : item.rot}
                    productColors={PRODUCT_COLORS}
                  />
                </g>
              </g>
              <CellLabel x={cx} y={cy - 96} text={item.label} sub={item.sub} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 3. ActionLibraryShowcase (1920 x 1760) — Kiểm chứng 25 Động tác Cầm nắm, Lên môi/mặt & Vận động ----------------
const CHECK_ACTIONS: { pose: Pose; expr: Expr; label: string; def: CharDef; frameOverride?: number }[] = [
  { pose: 'pickup', expr: 'happy', label: 'pickup (Nhặt SP)', def: FEMALE, frameOverride: 24 },
  { pose: 'hold', expr: 'smug', label: 'hold (Cầm trụ SP)', def: FEMALE },
  { pose: 'give', expr: 'happy', label: 'give (Đưa mời 3/4)', def: MALE },
  { pose: 'inspectItem', expr: 'happy', label: 'inspectItem (Soi nhãn)', def: MALE },
  { pose: 'spray', expr: 'happy', label: 'spray (Xịt sương rõ)', def: FEMALE, frameOverride: 6 },
  { pose: 'dropper', expr: 'love', label: 'dropper (Nhỏ Serum)', def: FEMALE },
  { pose: 'drink', expr: 'happy', label: 'drink (Chạm đúng môi)', def: FEMALE },
  { pose: 'applyLip', expr: 'happy', label: 'applyLip (Thoa son môi)', def: FEMALE },
  { pose: 'smellProduct', expr: 'happy', label: 'smellProduct (Ngửi SP)', def: FEMALE },
  { pose: 'washHair', expr: 'happy', label: 'washHair (Gội đầu bọt)', def: FEMALE },
  { pose: 'apply', expr: 'happy', label: 'apply (Thoa kem má)', def: FEMALE },
  { pose: 'pat', expr: 'love', label: 'pat (Vỗ thẩm thấu)', def: FEMALE, frameOverride: 8 },
  { pose: 'mirrorCheck', expr: 'happy', label: 'mirrorCheck (Soi gương)', def: FEMALE },
  { pose: 'takePill', expr: 'happy', label: 'takePill (Uống TPCN)', def: MALE },
  { pose: 'holdBox', expr: 'happy', label: 'holdBox (Bê hộp 2 tay)', def: MALE },
  { pose: 'readBook', expr: 'neutral', label: 'readBook (Đọc sách mở)', def: FEMALE },
  { pose: 'phone', expr: 'neutral', label: 'phone (Lướt điện thoại)', def: MALE },
  { pose: 'walk', expr: 'happy', label: 'walk (Bước đi 8 pha)', def: MALE, frameOverride: 22 },
  { pose: 'run', expr: 'surprised', label: 'run (Chạy thể thao)', def: FEMALE, frameOverride: 12 },
  { pose: 'jump', expr: 'happy', label: 'jump (Nhảy co gối)', def: FEMALE, frameOverride: 20 },
  { pose: 'pointDown', expr: 'happy', label: 'pointDown (Chỉ giỏ CTA)', def: FEMALE, frameOverride: 6 },
  { pose: 'clap', expr: 'happy', label: 'clap (Vỗ tay sóng âm)', def: FEMALE, frameOverride: 0 },
  { pose: 'shrug', expr: 'worried', label: 'shrug (Nhún vai 🤷)', def: MALE },
  { pose: 'scratchHead', expr: 'worried', label: 'scratchHead (Gãi đầu)', def: MALE },
  { pose: 'celebrate', expr: 'happy', label: 'celebrate (Fist Pump)', def: CHILD_BOY, frameOverride: 6 },
];

export const ActionLibraryShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f8fafc' }}>
      <svg viewBox="0 0 1920 1760" width={1920} height={1760}>
        <CharacterDefs />
        <text x={960} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={35} fill="#0f172a">
          KIỂM CHỨNG 25 ĐỘNG TÁC CẦM NẮM, ĐƯA LÊN MẶT/MÔI &amp; VẬN ĐỘNG 2.5D
        </text>
        {CHECK_ACTIONS.map((item, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const cx = 212 + col * 374;
          const cy = 395 + row * 332;
          const sc = item.pose === 'jump' ? 0.29 : 0.315;
          return (
            <g key={`${item.pose}_${idx}`}>
              <rect x={cx - 172} y={cy - 302} width={344} height={315} rx={20} fill="#ffffff" stroke="#e2e8f0" strokeWidth={2} />
              <ellipse cx={cx} cy={cy - 18} rx={92} ry={16} fill="#bae6fd" opacity={0.45} />
              <g transform={`translate(${cx},${cy - 18}) scale(${sc}) translate(-540,-1689.6)`}>
                <Character
                  def={item.def}
                  actor={{
                    id: `act_${item.pose}_${idx}`,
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
              <CellLabel x={cx} y={cy - 270} text={item.label} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 4. ClassicPosesShowcase (1920 x 1200) — So sánh Hành động theo Giới tính & Trẻ em ----------------
const GENDER_COMPARE_CELLS: { pose: Pose; expr: Expr; label: string; def: CharDef; frameOverride?: number }[] = [
  { pose: 'shy', expr: 'shy', label: 'shy · Nữ (Ôm má đỏ mặt)', def: FEMALE },
  { pose: 'shy', expr: 'shy', label: 'shy · Nam (Gãi sau gáy)', def: MALE },
  { pose: 'heart', expr: 'love', label: 'heart · Nữ (Tim cạnh má)', def: FEMALE },
  { pose: 'heart', expr: 'love', label: 'heart · Nam (Tim ngang vai)', def: MALE },
  { pose: 'heart', expr: 'love', label: 'heart · Bé (Tim lớn 2 tay)', def: CHILD_GIRL },
  { pose: 'peace', expr: 'happy', label: 'peace · Nữ (Chữ V co gót)', def: FEMALE },
  { pose: 'peace', expr: 'happy', label: 'peace · Bé (Chữ V 2 tay)', def: CHILD_GIRL },
  { pose: 'thumbs', expr: 'happy', label: 'thumbs · Nam (1 tay ngang vai)', def: MALE },
  { pose: 'thumbs', expr: 'happy', label: 'thumbs · Bé (2 tay 👍👍)', def: CHILD_BOY },
  { pose: 'ok', expr: 'happy', label: 'ok · Rõ vòng tròn O 👌', def: FEMALE },
  { pose: 'present', expr: 'happy', label: 'present · Nữ (Mở 2 tay)', def: FEMALE },
  { pose: 'present', expr: 'happy', label: 'present · Nam (MC 1 tay)', def: MALE },
  { pose: 'confident', expr: 'smug', label: 'confident · Nữ (Đẩy hông S)', def: FEMALE },
  { pose: 'confident', expr: 'smug', label: 'confident · Nam (Vai V)', def: MALE },
  { pose: 'bow', expr: 'happy', label: 'bow · Nữ (Khép 2 tay)', def: FEMALE, frameOverride: 18 },
  { pose: 'bow', expr: 'happy', label: 'bow · Nam (Tay ngang ngực)', def: MALE, frameOverride: 18 },
  { pose: 'whisper', expr: 'smug', label: 'whisper (Bật mí bí mật)', def: FEMALE },
  { pose: 'jump', expr: 'happy', label: 'jump · Bé (Nhảy ngôi sao)', def: CHILD_BOY, frameOverride: 20 },
];

export const ClassicPosesShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f1f5f9' }}>
      <svg viewBox="0 0 1920 1200" width={1920} height={1200}>
        <CharacterDefs />
        <text x={960} y={48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#0f172a">
          PHÂN BIỆT HÀNH ĐỘNG THEO GIỚI TÍNH &amp; LỨA TUỔI (NAM · NỮ · TRẺ EM)
        </text>
        {GENDER_COMPARE_CELLS.map((item, idx) => {
          const col = idx % 6;
          const row = Math.floor(idx / 6);
          const cx = 172 + col * 315;
          const cy = 415 + row * 375;
          return (
            <g key={`${item.label}_${idx}`}>
              <rect x={cx - 146} y={cy - 335} width={292} height={352} rx={20} fill="#ffffff" stroke="#e2e8f0" strokeWidth={2} />
              <ellipse cx={cx} cy={cy - 18} rx={90} ry={16} fill="#bae6fd" opacity={0.5} />
              <g transform={`translate(${cx},${cy - 20}) scale(0.325) translate(-540,-1689.6)`}>
                <Character
                  def={item.def}
                  actor={{
                    id: `cls_${idx}`,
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
              <CellLabel x={cx} y={cy - 302} text={item.label} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- 5. CharacterVarietyShowcase (1920 x 1360) — 30 Dáng Người & Đa Phong Cách Nhân Vật ----------------
const BUILD_ROW: { label: string; sub: string; pose: Pose; expr: Expr; def: CharDef }[] = [
  {
    label: 'Bé Mầm Non',
    sub: 'childToddler (~2.8 đầu)',
    pose: 'heart',
    expr: 'love',
    def: {
      gender: 'female', bodyType: 'child', bodyBuild: 'childToddler', artStyle: 'vividComic',
      skin: '#ffe3d3', faceStyle: 'childPudgy', eyeStyle: 'babyButton', hair: 'spaceBuns', hairColor: '#34221b',
      topStyle: 'sailorCollar', shirt: '#fef08a', shirtAccent: '#2563eb', bottomStyle: 'pleatedSkirt', pants: '#2563eb',
      accessory: 'flowerClip', shoeStyle: 'velcroKidShoe', shoes: '#f43f5e',
    },
  },
  {
    label: 'Nam Thấp',
    sub: 'maleShort (~1m58)',
    pose: 'shrug',
    expr: 'worried',
    def: {
      gender: 'male', bodyBuild: 'maleShort', artStyle: 'webtoon',
      skin: '#f6cbae', faceStyle: 'boyishFresh', eyeStyle: 'almondClarity', hair: 'short', hairColor: '#231b24',
      topStyle: 'jerseySport', shirt: '#f97316', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e293b',
      accessory: 'sportSweatband', shoeStyle: 'basketballHigh', shoes: '#ea580c',
    },
  },
  {
    label: 'Cao Vượt Trội',
    sub: 'maleGiant (~1m92)',
    pose: 'thumbs',
    expr: 'happy',
    def: {
      gender: 'male', bodyBuild: 'maleGiant', artStyle: 'anime',
      skin: '#f6cbae', faceStyle: 'koreanIdol', eyeStyle: 'gentlemanWarm', hair: 'commaHair', hairColor: '#231b24',
      topStyle: 'jerseySport', shirt: '#f97316', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#1e293b',
      accessory: 'none', shoeStyle: 'basketballHigh', shoes: '#ea580c',
    },
  },
  {
    label: 'Gầy Khẳng Khiu',
    sub: 'maleSkinny (Trước tăng cân)',
    pose: 'tired',
    expr: 'sad',
    def: {
      gender: 'male', bodyBuild: 'maleSkinny', artStyle: 'storybook',
      skin: '#fbd5bd', faceStyle: 'gauntHollow', eyeStyle: 'sleepySoft', hair: 'middlePartCurtain', hairColor: '#34221b',
      topStyle: 'tankSport', shirt: '#94a3b8', shirtAccent: '#ffffff', bottomStyle: 'denimShorts', pants: '#334155',
      accessory: 'roundGlasses', shoeStyle: 'slipOnCanvas', shoes: '#475569',
    },
  },
  {
    label: 'Nữ Béo Tròn',
    sub: 'femalePlus (Trước giảm cân)',
    pose: 'checkFace',
    expr: 'worried',
    def: {
      gender: 'female', bodyBuild: 'femalePlus', artStyle: 'pastel',
      skin: '#ffe3d3', faceStyle: 'plumpRound', eyeStyle: 'puppyDroop', hair: 'bun', hairColor: '#523426',
      topStyle: 'tshirtCrew', shirt: '#fb7185', shirtAccent: '#fff0f3', bottomStyle: 'sweatpantsCozy', pants: '#475569',
      accessory: 'spaHeadband', shoeStyle: 'slideSlipper', shoes: '#f472b6',
    },
  },
  {
    label: 'Nữ Siêu Mẫu',
    sub: 'femaleModelTall (1m78)',
    pose: 'confident',
    expr: 'smug',
    def: {
      gender: 'female', bodyBuild: 'femaleModelTall', artStyle: 'luxuryChic',
      skin: '#ffe3d3', faceStyle: 'slimModel', eyeStyle: 'foxSlant', hair: 'himeCut', hairColor: '#231b24',
      topStyle: 'offShoulder', shirt: '#7c3aed', shirtAccent: '#ede9fe', bottomStyle: 'pleatedSkirt', pants: '#1e1b4b',
      accessory: 'chokerRibbon', shoeStyle: 'ankleBootHeel', shoes: '#4c1d95',
    },
  },
  {
    label: 'Nam Lực Sĩ',
    sub: 'maleBodybuilder (Cơ bắp)',
    pose: 'celebrate',
    expr: 'happy',
    def: {
      gender: 'male', bodyBuild: 'maleBodybuilder', artStyle: 'pop',
      skin: '#e7ae86', faceStyle: 'stubbleCool', eyeStyle: 'sportyFierce', hair: 'undercutQuiff', hairColor: '#231b24',
      topStyle: 'tankSport', shirt: '#ef4444', shirtAccent: '#ffffff', bottomStyle: 'sportShorts', pants: '#18181b',
      accessory: 'sportSweatband', shoeStyle: 'sportRunner', shoes: '#dc2626',
    },
  },
];

const VIDEO_STYLE_ROW: { label: string; sub: string; pose: Pose; expr: Expr; def: CharDef }[] = [
  {
    label: 'Bác Sĩ Y Khoa',
    sub: 'freshMint · Blouse + Ống nghe',
    pose: 'takePill',
    expr: 'happy',
    def: {
      gender: 'female', bodyBuild: 'femaleTall', artStyle: 'freshMint',
      skin: '#fbd5bd', faceStyle: 'gentleExpert', eyeStyle: 'wiseExpert', hair: 'lowBun', hairColor: '#231b24',
      topStyle: 'doctorCoat', shirt: '#0ea5e9', shirtAccent: '#0284c7', bottomStyle: 'straightPants', pants: '#1e293b',
      accessory: 'stethoscope', shoeStyle: 'kittenHeel', shoes: '#334155',
    },
  },
  {
    label: 'Beauty Blogger',
    sub: 'idolGlow · Tóc rẽ ngôi + Khuyên sao',
    pose: 'applyLip',
    expr: 'love',
    def: {
      gender: 'female', bodyBuild: 'femaleHourglass', artStyle: 'idolGlow',
      skin: '#ffe3d3', faceStyle: 'moleUnderEye', eyeStyle: 'idolStarry', hair: 'longSidePart', hairColor: '#8c4a38', hairHighlight: '#f0b87a',
      topStyle: 'cropTee', shirt: '#f43f5e', shirtAccent: '#ffe4e6', bottomStyle: 'tieredRuffleSkirt', pants: '#fda4af',
      accessory: 'starDropEarrings', shoeStyle: 'platformShoes', shoes: '#e11d48',
    },
  },
  {
    label: 'Thư Sinh Hàn Quốc',
    sub: 'cozyCream · Gile len + Kính tròn',
    pose: 'readBook',
    expr: 'happy',
    def: {
      gender: 'male', bodyBuild: 'maleLean', artStyle: 'cozyCream',
      skin: '#fbd5bd', faceStyle: 'koreanIdol', eyeStyle: 'koreanMonolid', hair: 'commaHair', hairColor: '#523426',
      topStyle: 'sweaterVest', shirt: '#b45309', shirtAccent: '#ffffff', bottomStyle: 'cuffedJeans', pants: '#1e3a8a',
      accessory: 'roundGlasses', shoeStyle: 'loaferPenny', shoes: '#451a03',
    },
  },
  {
    label: 'GenZ Cá Tính',
    sub: 'anime · Wolf-cut + Tai nghe cổ',
    pose: 'phone',
    expr: 'smug',
    def: {
      gender: 'female', bodyBuild: 'femalePetite', artStyle: 'anime',
      skin: '#f6cbae', faceStyle: 'sunBlushBand', eyeStyle: 'catWing', hair: 'wolfCut', hairColor: '#4a3b59', hairHighlight: '#c084fc',
      topStyle: 'zipHoodie', shirt: '#7c3aed', shirtAccent: '#fde047', bottomStyle: 'cargoPants', pants: '#334155',
      accessory: 'neckHeadphones', shoeStyle: 'combatBoot', shoes: '#1e1b4b',
    },
  },
  {
    label: 'Dân Công Sở',
    sub: 'sleek · Bụng bia + Cà vạt',
    pose: 'tired',
    expr: 'worried',
    def: {
      gender: 'male', bodyBuild: 'maleDadBod', artStyle: 'sleek',
      skin: '#f1be9b', faceStyle: 'mustacheRetro', eyeStyle: 'wiseExpert', hair: 'sideSweptMale', hairColor: '#231b24',
      topStyle: 'officeTie', shirt: '#e0f2fe', shirtAccent: '#dc2626', bottomStyle: 'chinosBelt', pants: '#334155',
      accessory: 'halfRimGlasses', shoeStyle: 'oxfordFormal', shoes: '#1e293b',
    },
  },
  {
    label: 'Nữ Skincare Nhà',
    sub: 'pastel · Băng đô thỏ + Pijama',
    pose: 'spray',
    expr: 'happy',
    def: {
      gender: 'female', bodyBuild: 'femaleSlim', artStyle: 'pastel',
      skin: '#ffe3d3', faceStyle: 'dollRosy', eyeStyle: 'doeInnocent', hair: 'twinBraids', hairColor: '#73482f',
      topStyle: 'pajamaTop', shirt: '#fbcfe8', shirtAccent: '#ffffff', bottomStyle: 'pajamaPants', pants: '#f9a8d4',
      accessory: 'spaHeadband', shoeStyle: 'bunnySlipper', shoes: '#f472b6',
    },
  },
];

export const CharacterVarietyShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#f8fafc' }}>
      <svg viewBox="0 0 1920 1360" width={1920} height={1360}>
        <CharacterDefs />
        <text x={960} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#0f172a">
          30 DÁNG NGƯỜI (CAO · THẤP · GẦY · BÉO · CƠ BẮP) &amp; BỘ NHÂN VẬT 30×8 ĐA PHONG CÁCH
        </text>
        <text x={960} y={84} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={18} fill="#475569">
          Ghép tự do 30 Mặt × 30 Mắt × 30 Tóc × 30 Áo × 30 Quần/Váy × 30 Phụ kiện × 30 Giày · Không trùng nhân vật giữa 10+ video gần nhất
        </text>

        {/* Hàng 1: So sánh Dáng người trên cùng mặt sàn */}
        <rect x={36} y={108} width={1848} height={602} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.2} />
        <text x={960} y={146} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#0369a1">
          1. SO SÁNH CÁC DÁNG NGƯỜI ĐẶC TRƯNG TRÊN CÙNG MẶT SÀN (THẤP → CAO 1M92 · GẦY → BÉO TRÒN → SIÊU MẪU → LỰC SĨ)
        </text>
        {[230, 310, 390, 470].map((ry, i) => (
          <line key={i} x1={70} y1={ry} x2={1850} y2={ry} stroke="#e2e8f0" strokeWidth={1.5} strokeDasharray="8 6" />
        ))}
        <line x1={70} y1={642} x2={1850} y2={642} stroke="#64748b" strokeWidth={4} strokeLinecap="round" />

        {BUILD_ROW.map((m, idx) => {
          const cx = 175 + idx * 262;
          return (
            <g key={m.label}>
              <g transform={`translate(${cx},642) scale(0.55) translate(-540,-1689.6)`}>
                <Character
                  def={m.def}
                  actor={{ id: `var_b_${idx}`, x: 0.5, y: 0.88, scale: 1, pose: m.pose, expr: m.expr, enter: 'none' }}
                  f={f}
                  env={0}
                  productColors={PRODUCT_COLORS}
                />
              </g>
              <CellLabel x={cx} y={672} text={m.label} sub={m.sub} />
            </g>
          );
        })}

        {/* Hàng 2: 6 Phong cách nhân vật khác nhau cho từng video */}
        <rect x={36} y={732} width={1848} height={598} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2.2} />
        <text x={960} y={770} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#be185d">
          2. MỖI VIDEO 1 PHONG CÁCH &amp; NHÂN VẬT KHÁC BIỆT (BÁC SĨ · IDOL · HÀN QUỐC · GENZ · CÔNG SỞ · SKINCARE)
        </text>
        <line x1={80} y1={1256} x2={1840} y2={1256} stroke="#94a3b8" strokeWidth={3.5} strokeLinecap="round" />

        {VIDEO_STYLE_ROW.map((m, idx) => {
          const cx = 205 + idx * 302;
          return (
            <g key={m.label}>
              <g transform={`translate(${cx},1256) scale(0.6) translate(-540,-1689.6)`}>
                <Character
                  def={m.def}
                  actor={{ id: `var_s_${idx}`, x: 0.5, y: 0.88, scale: 1, pose: m.pose, expr: m.expr, enter: 'none' }}
                  f={f}
                  env={0}
                  productColors={PRODUCT_COLORS}
                />
              </g>
              <CellLabel x={cx} y={1288} text={m.label} sub={m.sub} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
