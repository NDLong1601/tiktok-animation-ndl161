import React from 'react';
import type {
  AccessoryStyle,
  CharDef,
  Expr,
  EyeStyle,
  FaceStyle,
  HairStyle,
  Pose,
} from '../types';
import { shade } from '../util';
import type { ArtStyleConfig } from './AppearanceCatalog';

// ==================== 1. ĐƯỜNG NÉT 30 KHUÔN MẶT ====================
export const getFaceContourPath = (faceStyle: FaceStyle, cheekFullness = 0): string => {
  // Độ mở hai bên má và quai hàm theo dáng béo/gầy thực tế
  const cf = cheekFullness * 16;
  switch (faceStyle) {
    case 'slimModel':
    case 'koreanIdol':
      return `M200,94 C${276 + cf * 0.5},94 ${313 + cf},148 ${312 + cf},214 C${311 + cf},268 ${272 + cf * 0.7},322 200,333 C${128 - cf * 0.7},322 ${89 - cf},268 ${88 - cf},214 C${87 - cf},148 ${124 - cf * 0.5},94 200,94 Z`;
    case 'heartSweet':
    case 'petiteCute':
      return `M200,96 C${282 + cf * 0.5},96 ${321 + cf},150 ${319 + cf},215 C${317 + cf},268 ${272 + cf * 0.6},320 200,332 C${128 - cf * 0.6},320 ${83 - cf},268 ${81 - cf},215 C${79 - cf},150 ${118 - cf * 0.5},96 200,96 Z`;
    case 'diamondChic':
      return `M200,94 C274,94 ${314 + cf},148 ${322 + cf},216 C${318 + cf},266 ${272 + cf * 0.6},320 200,333 C${128 - cf * 0.6},320 ${82 - cf},266 ${78 - cf},216 C${86 - cf},148 126,94 200,94 Z`;
    case 'babyRound':
    case 'dollRosy':
    case 'sunBlushBand':
      return `M200,96 C${284 + cf * 0.6},96 ${324 + cf},152 ${324 + cf},222 C${324 + cf},284 ${284 + cf * 0.8},332 200,333 C${116 - cf * 0.8},332 ${76 - cf},284 ${76 - cf},222 C${76 - cf},152 ${116 - cf * 0.6},96 200,96 Z`;
    case 'chubbyBun':
    case 'plumpRound':
    case 'childPudgy': {
      const b = Math.max(8, cf + 10);
      return `M200,96 C${286 + b * 0.4},96 ${326 + b * 0.8},154 ${328 + b},228 C${330 + b},292 ${292 + b * 0.9},335 200,336 C${108 - b * 0.9},335 ${70 - b},292 ${72 - b},228 C${74 - b * 0.8},154 ${114 - b * 0.4},96 200,96 Z`;
    }
    case 'gauntHollow': {
      return `M200,93 C276,93 314,146 312,212 C310,248 292,276 276,304 C258,325 228,333 200,334 C172,333 142,325 124,304 C108,276 90,248 88,212 C86,146 124,93 200,93 Z`;
    }
    case 'sharpJaw':
    case 'angularCool':
    case 'athleticCut':
      return `M200,92 C282,92 ${320 + cf},146 ${320 + cf},214 C${320 + cf},262 ${302 + cf * 0.8},302 254,324 C228,333 172,333 146,324 C${98 - cf * 0.8},302 ${80 - cf},262 ${80 - cf},214 C${80 - cf},146 118,92 200,92 Z`;
    case 'squareHero':
    case 'stubbleCool':
    case 'goateeNeat':
    case 'mustacheRetro':
    case 'fullBeardWarm':
      return `M200,92 C284,92 ${322 + cf},146 ${322 + cf},216 C${322 + cf},268 ${308 + cf * 0.9},308 264,326 C236,333 164,333 136,326 C${92 - cf * 0.9},308 ${78 - cf},268 ${78 - cf},216 C${78 - cf},146 116,92 200,92 Z`;
    case 'pearGentle':
    case 'gentleExpert':
      return `M200,94 C280,94 ${318 + cf},150 ${321 + cf},220 C${324 + cf},278 ${292 + cf * 0.8},326 200,333 C${108 - cf * 0.8},326 ${76 - cf},278 ${79 - cf},220 C${82 - cf},150 120,94 200,94 Z`;
    case 'vlineSoft':
    case 'dimpleSweet':
    case 'freckleSun':
    case 'moleUnderEye':
    case 'moleCheek':
    case 'moleLip':
    case 'ovalClassic':
    case 'boyishFresh':
    default:
      return `M200,94 C${280 + cf * 0.4},94 ${318 + cf},148 ${318 + cf},216 C${318 + cf},274 ${278 + cf * 0.75},326 200,332 C${122 - cf * 0.75},326 ${82 - cf},274 ${82 - cf},216 C${82 - cf},148 ${120 - cf * 0.4},94 200,94 Z`;
  }
};

// ==================== 2. ĐẶC ĐIỂM NHẬN DIỆN KHUÔN MẶT (MŨI, LÚM, NỐT RUỒI, RÂU, TÀN NHANG) ====================
export const FaceFeaturesView: React.FC<{
  faceStyle: FaceStyle;
  skin: string;
  hairColor: string;
  fShift: number;
  expr: Expr;
  art: ArtStyleConfig;
  cheekFullness: number;
  stickerMode?: boolean;
}> = ({ faceStyle, skin, hairColor, fShift, expr, art, cheekFullness, stickerMode = false }) => {
  const noseShadow = shade(skin, -48);
  const beardCol = shade(hairColor, -12);
  const nx = 200 + fShift * 1.1;

  if (stickerMode) {
    return (
      <g>
        {/* Mũi hạt đậu Chibi Sticker tối giản dễ thương */}
        <path
          d={`M${nx - 2},258 Q${nx + 1},263 ${nx + 3.5},259`}
          fill="none"
          stroke={shade(skin, -46)}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        {faceStyle === 'dimpleSweet' && (expr === 'happy' || expr === 'neutral' || expr === 'love' || expr === 'shy') && (
          <g stroke={shade(skin, -42)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.65}>
            <path d={`M${148 + fShift},291 Q${143 + fShift},297 ${148 + fShift},303`} />
            <path d={`M${252 + fShift},291 Q${257 + fShift},297 ${252 + fShift},303`} />
          </g>
        )}
        {faceStyle === 'moleUnderEye' && <circle cx={268 + fShift} cy={255} r={2.5} fill="#3b2322" />}
        {faceStyle === 'moleCheek' && <circle cx={264 + fShift * 0.9} cy={282} r={2.6} fill="#3b2322" />}
      </g>
    );
  }

  return (
    <g>
      {/* Sống mũi tinh tế: ánh sáng trắng nhẹ dọc sống mũi + bóng chóp mũi nhỏ xinh chuẩn Webtoon */}
      <line
        x1={nx - 1.5}
        y1={234}
        x2={nx - 1}
        y2={256}
        stroke="#ffffff"
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.46}
      />
      {faceStyle === 'sharpJaw' || faceStyle === 'angularCool' || faceStyle === 'athleticCut' || faceStyle === 'gentleExpert' ? (
        <path
          d={`M${nx + 1},238 L${nx - 3},262 L${nx + 5},265`}
          fill="none"
          stroke={noseShadow}
          strokeWidth={2.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : faceStyle === 'petiteCute' || faceStyle === 'childPudgy' || faceStyle === 'babyRound' ? (
        <path
          d={`M${nx - 3},260 Q${nx + 1},266 ${nx + 5},261`}
          fill="none"
          stroke={noseShadow}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      ) : (
        <g>
          <ellipse cx={nx + 2} cy={262} rx={4.5} ry={3.2} fill={noseShadow} opacity={0.42} />
          <path
            d={`M${nx - 2.5},256 Q${nx - 4.5},264 ${nx + 2.5},265`}
            fill="none"
            stroke={noseShadow}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Vệt má hồng băng ngang mũi (sunBlushBand) */}
      {faceStyle === 'sunBlushBand' && (
        <path
          d={`M${112 + fShift * 0.8},266 Q${200 + fShift},254 ${288 + fShift * 0.8},266`}
          stroke={art.blushColor}
          strokeWidth={16}
          strokeLinecap="round"
          fill="none"
          opacity={0.28}
        />
      )}

      {/* Tàn nhang nắng ấm (freckleSun) */}
      {faceStyle === 'freckleSun' && (
        <g fill={shade(skin, -58)} opacity={0.68} transform={`translate(${fShift * 0.85},0)`}>
          {[
            [118, 266], [130, 271], [124, 278], [140, 267],
            [260, 267], [272, 271], [282, 266], [275, 278],
            [194, 260], [206, 261],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.1} />
          ))}
        </g>
      )}

      {/* Má lúm đồng tiền (dimpleSweet) */}
      {faceStyle === 'dimpleSweet' && (expr === 'happy' || expr === 'neutral' || expr === 'love' || expr === 'shy') && (
        <g stroke={shade(skin, -45)} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d={`M${148 + fShift},291 Q${143 + fShift},297 ${148 + fShift},303`} />
          <path d={`M${252 + fShift},291 Q${257 + fShift},297 ${252 + fShift},303`} />
        </g>
      )}

      {/* Các kiểu nốt ruồi duyên */}
      {faceStyle === 'moleUnderEye' && (
        <circle cx={268 + fShift} cy={255} r={2.7} fill="#3b2322" />
      )}
      {faceStyle === 'moleCheek' && (
        <circle cx={264 + fShift * 0.9} cy={282} r={2.9} fill="#3b2322" />
      )}
      {faceStyle === 'moleLip' && (
        <circle cx={227 + fShift} cy={288} r={2.5} fill="#3b2322" />
      )}

      {/* Hốc má gầy & quầng mắt nhẹ cho dáng gầy thiếu sức sống */}
      {(faceStyle === 'gauntHollow' || cheekFullness < -0.2) && (
        <g stroke={shade(skin, -36)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.52}>
          <path d={`M${112 + fShift * 0.7},276 Q${124 + fShift * 0.7},292 ${118 + fShift * 0.7},306`} />
          <path d={`M${288 + fShift * 0.7},276 Q${276 + fShift * 0.7},292 ${282 + fShift * 0.7},306`} />
        </g>
      )}

      {/* Đường nọng cằm nhẹ cho mặt tròn đầy / béo */}
      {(faceStyle === 'plumpRound' || cheekFullness > 0.34) && (
        <path
          d={`M${172 + fShift * 0.6},321 Q${200 + fShift * 0.6},330 ${228 + fShift * 0.6},321`}
          fill="none"
          stroke={shade(skin, -38)}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.58}
        />
      )}

      {/* Rãnh cười điềm đạm cho chuyên gia / bác sĩ */}
      {faceStyle === 'gentleExpert' && (
        <g stroke={shade(skin, -36)} strokeWidth={2.1} fill="none" strokeLinecap="round" opacity={0.48}>
          <path d={`M${164 + fShift},276 Q${156 + fShift},290 ${160 + fShift},302`} />
          <path d={`M${236 + fShift},276 Q${244 + fShift},290 ${240 + fShift},302`} />
        </g>
      )}

      {/* Các kiểu Râu Nam */}
      {faceStyle === 'stubbleCool' && (
        <g fill={beardCol} opacity={0.42} transform={`translate(${fShift * 0.7},0)`}>
          {[
            [176, 318], [188, 322], [200, 324], [212, 322], [224, 318],
            [182, 281], [194, 279], [206, 279], [218, 281],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.8} />
          ))}
        </g>
      )}
      {faceStyle === 'goateeNeat' && (
        <g transform={`translate(${fShift * 0.8},0)`}>
          <path d="M182,280 Q200,275 218,280" stroke={beardCol} strokeWidth={4.2} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d="M180,318 C186,331 214,331 220,318 Q200,324 180,318 Z" fill={beardCol} opacity={0.9} />
        </g>
      )}
      {faceStyle === 'mustacheRetro' && (
        <path
          transform={`translate(${fShift * 0.9},0)`}
          d="M200,280 C188,274 172,277 166,284 C176,287 190,285 200,282 C210,285 224,287 234,284 C228,277 212,274 200,280 Z"
          fill={beardCol}
        />
      )}
      {faceStyle === 'fullBeardWarm' && (
        <g transform={`translate(${fShift * 0.55},0)`}>
          <path
            d="M90,256 C94,296 130,326 200,334 C270,326 306,296 310,256 C302,278 282,298 248,308 C226,314 174,314 152,308 C118,298 98,278 90,256 Z"
            fill={beardCol}
            opacity={0.88}
          />
          <path d="M174,280 Q200,274 226,280" stroke={beardCol} strokeWidth={5.2} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// ==================== 3. ĐÔI MÔI BIỂU CẢM & NHÉP MIỆNG ====================
export const ModernMouthView: React.FC<{
  expr: Expr;
  open: number;
  cx: number;
  pose: Pose;
  female: boolean;
  isChild: boolean;
  faceStyle: FaceStyle;
  lipColor?: string;
  outColor: string;
}> = ({ expr, open, cx, pose, female, isChild, faceStyle, lipColor, outColor }) => {
  const cy = 295;
  const mouthCavity = '#7f2438';
  const tongueCol = '#ff7b93';
  const glossTint =
    lipColor ??
    (faceStyle === 'dollRosy' || faceStyle === 'koreanIdol'
      ? '#ff5d8f'
      : female && !isChild
        ? '#f26a8d'
        : undefined);

  if (pose === 'drink' && open <= 0.12) {
    return (
      <g>
        {glossTint && <ellipse cx={cx} cy={cy + 2} rx={11} ry={9} fill={glossTint} opacity={0.45} />}
        <ellipse cx={cx} cy={cy + 2} rx={7} ry={6} fill={mouthCavity} stroke={outColor} strokeWidth={3} />
      </g>
    );
  }

  if (open > 0.12 || expr === 'surprised' || expr === 'happy' || expr === 'love') {
    const o = open > 0.12 ? open : expr === 'surprised' ? 0.5 : 0.44;
    const h = 8 + o * 25;
    const w = expr === 'surprised' ? 14 : expr === 'happy' || expr === 'love' ? 28 : 22;
    const top = expr === 'happy' || expr === 'love' ? cy - 5 : cy - 2;
    const d =
      expr === 'surprised'
        ? `M${cx},${cy - h / 2} C${cx + w},${cy - h / 2} ${cx + w},${cy + h / 2 + 4} ${cx},${cy + h / 2 + 4} C${cx - w},${cy + h / 2 + 4} ${cx - w},${cy - h / 2} ${cx},${cy - h / 2} Z`
        : `M${cx - w},${top} C${cx - w * 0.35},${top + 3.2} ${cx + w * 0.35},${top + 3.2} ${cx + w},${top} C${cx + w * 0.82},${top + h * 1.15} ${cx - w * 0.82},${top + h * 1.15} ${cx - w},${top} Z`;
    const clipId = `mc_${Math.round(cx * 10)}_${expr}_${Math.round(o * 20)}`;
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <path d={d} />
          </clipPath>
        </defs>
        {glossTint && expr !== 'surprised' && (
          <ellipse cx={cx} cy={top + h * 0.48} rx={w + 4} ry={h * 0.65 + 3} fill={glossTint} opacity={0.28} />
        )}
        <path d={d} fill={mouthCavity} />
        <g clipPath={`url(#${clipId})`}>
          {expr !== 'surprised' && <rect x={cx - w} y={top - 3} width={w * 2} height={8} rx={2} fill="#ffffff" />}
          <ellipse cx={cx} cy={top + h * 1.0} rx={w * 0.62} ry={h * 0.38} fill={tongueCol} />
        </g>
        <path d={d} fill="none" stroke={outColor} strokeWidth={3.1} strokeLinejoin="round" />
      </g>
    );
  }

  switch (expr) {
    case 'sad':
      return (
        <path
          d={`M${cx - 17},${cy + 7} C${cx - 7},${cy - 2} ${cx + 7},${cy - 2} ${cx + 17},${cy + 7}`}
          stroke={outColor}
          strokeWidth={3.8}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'shy':
      return (
        <path
          d={`M${cx - 15},${cy + 1} C${cx - 9},${cy + 9} ${cx - 2},${cy + 7} ${cx},${cy + 1} C${cx + 2},${cy + 7} ${cx + 9},${cy + 9} ${cx + 15},${cy + 1}`}
          stroke={outColor}
          strokeWidth={3.8}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'worried':
      return (
        <path
          d={`M${cx - 17},${cy + 3} q6,-5.5 11.5,0 q6,5.5 11.5,0 q6,-5.5 11.5,0`}
          stroke={outColor}
          strokeWidth={3.6}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'smug':
      return (
        <g>
          {glossTint && (
            <path d={`M${cx - 14},${cy + 2} Q${cx + 2},${cy + 11} ${cx + 20},${cy - 2} Q${cx + 2},${cy + 4} ${cx - 14},${cy + 2} Z`} fill={glossTint} opacity={0.5} />
          )}
          <path
            d={`M${cx - 15},${cy + 2} C${cx},${cy + 9} ${cx + 14},${cy + 6} ${cx + 24},${cy - 5}`}
            stroke={outColor}
            strokeWidth={3.9}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    default:
      return (
        <g>
          {glossTint && (
            <g>
              <path
                d={`M${cx - 16},${cy + 2} C${cx - 9},${cy - 4} ${cx - 3},${cy - 1} ${cx},${cy - 2.5} C${cx + 3},${cy - 1} ${cx + 9},${cy - 4} ${cx + 16},${cy + 2} C${cx + 9},${cy + 11} ${cx - 9},${cy + 11} ${cx - 16},${cy + 2} Z`}
                fill={glossTint}
                opacity={0.62}
              />
              <ellipse cx={cx - 4} cy={cy + 5.5} rx={4.2} ry={1.5} fill="#ffffff" opacity={0.65} />
            </g>
          )}
          <path
            d={`M${cx - 15},${cy + 1.5} C${cx - 7},${cy + 8.5} ${cx + 7},${cy + 8.5} ${cx + 15},${cy + 1.5}`}
            stroke={outColor}
            strokeWidth={3.7}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
  }
};

// ==================== 4. 30 ĐÔI MẮT WEBTOON / ANIME ĐA TẦNG ====================
const EYE_COLOR_DEFAULTS: Partial<Record<EyeStyle, string>> = {
  amberJewel: '#c97a2b',
  oceanCrystal: '#2563eb',
  emeraldMist: '#059669',
  violetDream: '#7c3aed',
  softPastelEye: '#8b5e3c',
  goldenRing: '#9a5b25',
  babyButton: '#2a1b1e',
};

export const ModernEyeView: React.FC<{
  cx: number;
  expr: Expr;
  blink: number;
  eyeClose?: number;
  look: number;
  skin: string;
  eyeColor?: string;
  eyeStyle: EyeStyle;
  female: boolean;
  isChild: boolean;
  side: 1 | -1;
  scaleX?: number;
  uid: string;
  art: ArtStyleConfig;
  stickerMode?: boolean;
}> = ({
  cx,
  expr,
  blink,
  eyeClose = 0,
  look,
  skin,
  eyeColor,
  eyeStyle,
  female,
  isChild,
  side,
  scaleX = 1,
  uid,
  art,
  stickerMode = false,
}) => {
  const cy = isChild ? 233 : 227;
  const color = eyeColor ?? EYE_COLOR_DEFAULTS[eyeStyle] ?? '#5c3828';

  // Tinh chỉnh hình thái theo 30 kiểu mắt
  const isMonolid = eyeStyle === 'koreanMonolid' || eyeStyle === 'sharpCool';
  const isNarrow =
    isMonolid ||
    eyeStyle === 'foxSlant' ||
    eyeStyle === 'phoenixNoble' ||
    eyeStyle === 'cleanBoy' ||
    eyeStyle === 'sportyFierce' ||
    eyeStyle === 'wiseExpert';
  const isBigDoll =
    isChild ||
    eyeStyle === 'sparkleBig' ||
    eyeStyle === 'doeInnocent' ||
    eyeStyle === 'babyButton' ||
    eyeStyle === 'wispyDoll' ||
    eyeStyle === 'energeticWide';

  const slantDeg =
    eyeStyle === 'catWing' || eyeStyle === 'foxSlant' || eyeStyle === 'phoenixNoble' || eyeStyle === 'sportyFierce'
      ? -side * 6.5
      : eyeStyle === 'puppyDroop' || eyeStyle === 'sleepySoft' || eyeStyle === 'crescentWarm'
        ? side * 5.5
        : 0;

  const rxBase = isBigDoll ? 27 : isNarrow ? 26 : 25.5;
  const ryBase = isBigDoll ? 27.5 : isMonolid ? 18.5 : isNarrow ? 21 : 24;
  const surp = expr === 'surprised' ? 1.12 : 1;
  const rx = rxBase * surp * scaleX;
  const ry = ryBase * surp;

  const lashColor = art.lineColor;

  // Mắt nhắm thư giãn / cười tít mắt
  if (eyeClose > 0.65 || (eyeStyle === 'crescentWarm' && (expr === 'happy' || expr === 'love') && blink > 0.8)) {
    const upCurve = expr === 'happy' || expr === 'love';
    return (
      <g transform={`rotate(${slantDeg} ${cx} ${cy})`}>
        <path
          d={
            upCurve
              ? `M${cx - rx * 0.92},${cy + 4} Q${cx},${cy - 14} ${cx + rx * 0.92},${cy + 4}`
              : `M${cx - rx * 0.9},${cy + 3} Q${cx},${cy + 16} ${cx + rx * 0.9},${cy + 3}`
          }
          fill="none"
          stroke={lashColor}
          strokeWidth={5.6}
          strokeLinecap="round"
        />
        {(female || eyeStyle === 'catWing' || eyeStyle === 'thickLashGlam') && (
          <path
            d={`M${cx + side * rx * 0.88},${cy + 3} l${side * 9},${upCurve ? -4 : 3}`}
            stroke={lashColor}
            strokeWidth={3.8}
            strokeLinecap="round"
          />
        )}
      </g>
    );
  }

  // Hình lòng trắng hạnh nhân tinh tế (không bao viền đen thô quanh cả mắt!)
  const scleraPath = `M${cx - rx},${cy + 2} C${cx - rx * 0.82},${cy - ry * 1.15} ${cx + rx * 0.82},${cy - ry * 1.15} ${cx + rx},${cy + 1} C${cx + rx * 0.78},${cy + ry * 0.95} ${cx - rx * 0.78},${cy + ry * 0.95} ${cx - rx},${cy + 2} Z`;

  const lidBase =
    eyeStyle === 'sleepySoft'
      ? 0.24
      : eyeStyle === 'sharpCool'
        ? 0.16
        : 0;
  const lid =
    expr === 'smug'
      ? 0.44
      : expr === 'shy'
        ? 0.24
        : expr === 'sad'
          ? 0.16
          : lidBase;

  const ix = cx + look * 8.5 + side * -1.2;
  const iy = cy + (expr === 'sad' || expr === 'shy' ? 4.5 : 1.5);
  const irisBoost = stickerMode ? 1.08 : 1;
  const irisRy = (expr === 'surprised' ? ry * 0.72 : ry * 0.86) * (eyeStyle === 'minimalDot' as string ? 0.55 : 1) * irisBoost;
  const irisRx = irisRy * 0.9 * scaleX;
  const clipId = `ey_${uid}_${side}`;

  const wingLen =
    eyeStyle === 'catWing' || eyeStyle === 'foxSlant' || eyeStyle === 'phoenixNoble'
      ? 13
      : eyeStyle === 'thickLashGlam' || eyeStyle === 'smokyChic' || female
        ? 8.5
        : 3.5;

  return (
    <g
      transform={`translate(${cx},${cy}) rotate(${slantDeg}) scale(1,${Math.max(blink, 0.07)}) translate(${-cx},${-cy})`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={scleraPath} />
        </clipPath>
        <linearGradient id={`${clipId}_ig`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(color, -48)} />
          <stop offset="48%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, 72)} />
        </linearGradient>
      </defs>

      {/* Phấn bầu mắt nhẹ cho smokyChic / idolStarry / nữ */}
      {(eyeStyle === 'smokyChic' || eyeStyle === 'thickLashGlam' || eyeStyle === 'catWing') && (
        <path
          d={`M${cx - rx - 2},${cy - ry * 0.35} Q${cx},${cy - ry * 1.45} ${cx + rx + 5},${cy - ry * 0.3}`}
          stroke={art.blushColor}
          strokeWidth={8}
          fill="none"
          opacity={0.25}
          strokeLinecap="round"
        />
      )}

      {/* Nếp mí đôi mảnh tự nhiên phía trên hàng mi (trừ mắt một mí) */}
      {!isMonolid && (
        <path
          d={`M${cx - rx * 0.72},${cy - ry * 0.96} Q${cx},${cy - ry * 1.32} ${cx + rx * 0.78},${cy - ry * 0.94}`}
          fill="none"
          stroke={shade(skin, -52)}
          strokeWidth={2.1}
          strokeLinecap="round"
          opacity={0.68}
        />
      )}

      {/* Lòng trắng mềm */}
      <path d={scleraPath} fill="#ffffff" />

      <g clipPath={`url(#${clipId})`}>
        {/* Bóng đổ dịu của hàng mi trên xuống lòng trắng */}
        <ellipse cx={cx} cy={cy - ry * 0.78} rx={rx * 1.1} ry={ry * 0.45} fill="#cbd5e1" opacity={0.55} />

        {expr === 'love' && !stickerMode ? (
          <path
            transform={`translate(${ix},${iy + 2}) scale(1.18)`}
            d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z"
            fill="#ff477e"
          />
        ) : (
          <g>
            {/* Vành ngoài tròng mắt */}
            <ellipse cx={ix} cy={iy} rx={irisRx} ry={irisRy} fill={`url(#${clipId}_ig)`} stroke={shade(color, -55)} strokeWidth={1.8} />

            {/* Phản quang lưỡi liềm trong suốt dưới đáy mắt (crescent glow) */}
            <path
              d={`M${ix - irisRx * 0.7},${iy + irisRy * 0.25} A${irisRx * 0.75},${irisRy * 0.65} 0 0 0 ${ix + irisRx * 0.7},${iy + irisRy * 0.25} A${irisRx * 0.85},${irisRy * 0.8} 0 0 1 ${ix - irisRx * 0.7},${iy + irisRy * 0.25} Z`}
              fill={shade(color, 95)}
              opacity={0.62}
            />

            {/* Vòng ánh kim cho goldenRing */}
            {eyeStyle === 'goldenRing' && (
              <ellipse cx={ix} cy={iy} rx={irisRx * 0.64} ry={irisRy * 0.64} fill="none" stroke="#fde047" strokeWidth={2.4} opacity={0.85} />
            )}

            {/* Con ngươi sâu có chiều sâu */}
            <ellipse cx={ix} cy={iy - 1} rx={irisRx * 0.44} ry={irisRy * 0.46} fill="#1b121c" />

            {/* Đốm sáng phản quang theo từng kiểu mắt */}
            {stickerMode && expr === 'love' ? (
              <g>
                <ellipse cx={ix - 6} cy={iy - 6.5} rx={5.8} ry={4.8} transform={`rotate(-20 ${ix - 6} ${iy - 6.5})`} fill="#ffffff" />
                <path
                  transform={`translate(${ix + 5.5},${iy + 5.5}) scale(0.36)`}
                  d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z"
                  fill="#ff8fab"
                />
              </g>
            ) : eyeStyle === 'idolStarry' ? (
              <g>
                <path
                  transform={`translate(${ix - 6},${iy - 6}) scale(0.82)`}
                  d="M0,-10 Q1.8,-1.8 10,0 Q1.8,1.8 0,10 Q-1.8,1.8 -10,0 Q-1.8,-1.8 0,-10 Z"
                  fill="#ffffff"
                />
                <circle cx={ix + 6.5} cy={iy + 6} r={3.2} fill="#ffffff" opacity={0.92} />
              </g>
            ) : eyeStyle === 'heartShine' ? (
              <g>
                <path
                  transform={`translate(${ix - 5.5},${iy - 5}) scale(0.42)`}
                  d="M0,10 C-22,-6 -12,-24 0,-12 C12,-24 22,-6 0,10 Z"
                  fill="#ffffff"
                />
                <circle cx={ix + 6} cy={iy + 6} r={2.8} fill="#ffe5ec" />
              </g>
            ) : eyeStyle === 'amberJewel' || eyeStyle === 'oceanCrystal' || eyeStyle === 'emeraldMist' ? (
              <g>
                <polygon
                  points={`${ix - 6},${iy - 11} ${ix - 1},${iy - 6} ${ix - 6},${iy - 1} ${ix - 11},${iy - 6}`}
                  fill="#ffffff"
                />
                <circle cx={ix + 6} cy={iy + 6} r={3.1} fill="#ffffff" opacity={0.9} />
              </g>
            ) : (
              <g>
                <ellipse cx={ix - 6} cy={iy - 6.5} rx={5.8} ry={4.8} transform={`rotate(-20 ${ix - 6} ${iy - 6.5})`} fill="#ffffff" />
                <circle cx={ix + 6.2} cy={iy + 6.2} r={2.9} fill="#ffffff" opacity={0.92} />
              </g>
            )}

            {expr === 'shy' && <circle cx={ix + side * 8} cy={iy + 8} r={3.8} fill="#e0f2fe" opacity={0.95} />}
          </g>
        )}

        {/* Mí sụp biểu cảm */}
        {lid > 0 && (
          <rect x={cx - rx - 3} y={cy - ry * 1.3} width={rx * 2 + 6} height={ry * 2.1 * lid + 4} fill={skin} />
        )}
      </g>

      {/* Đường mi dưới cực mảnh ở nửa ngoài (tạo độ thoáng chứ không đóng khung tròn) */}
      <path
        d={`M${cx - side * rx * 0.25},${cy + ry * 0.84} Q${cx + side * rx * 0.45},${cy + ry * 0.92} ${cx + side * rx * 0.88},${cy + ry * 0.45}`}
        fill="none"
        stroke={shade(lashColor, 20)}
        strokeWidth={eyeStyle === 'boldPopEye' ? 2.8 : 2.0}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* Sợi mi dưới búp bê cho wispyDoll / thickLashGlam */}
      {(eyeStyle === 'wispyDoll' || eyeStyle === 'thickLashGlam') && (
        <g stroke={lashColor} strokeWidth={2.2} strokeLinecap="round">
          <line x1={cx + side * 6} y1={cy + ry * 0.86} x2={cx + side * 8} y2={cy + ry * 0.86 + 5} />
          <line x1={cx + side * 14} y1={cy + ry * 0.74} x2={cx + side * 17} y2={cy + ry * 0.74 + 5} />
        </g>
      )}

      {/* Bờ mi trên đậm nét thanh đậm kiểu thư pháp + đuôi eyeliner */}
      <path
        d={`M${cx - rx - 1},${cy + (lid ? -ry * (0.8 - lid * 1.8) : 2)} C${cx - rx * 0.62},${cy - ry * (lid ? 0.95 - lid * 1.9 : 1.18)} ${cx + rx * 0.62},${cy - ry * (lid ? 0.95 - lid * 1.9 : 1.18)} ${cx + rx + 1.5},${cy + (lid ? -ry * (0.8 - lid * 1.8) : 0)}`}
        fill="none"
        stroke={lashColor}
        strokeWidth={eyeStyle === 'boldPopEye' || eyeStyle === 'thickLashGlam' ? 6.8 : female ? 5.8 : 5.0}
        strokeLinecap="round"
      />

      {/* Đuôi mi / Eyeliner */}
      {wingLen > 5 && (
        <path
          d={`M${cx + side * (rx - 1)},${cy - 2} Q${cx + side * (rx + wingLen * 0.6)},${cy - 4} ${cx + side * (rx + wingLen)},${cy - wingLen * 0.65}`}
          fill="none"
          stroke={lashColor}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      )}
      {(eyeStyle === 'thickLashGlam' || eyeStyle === 'sparkleBig' || eyeStyle === 'idolStarry') && (
        <path
          d={`M${cx + side * (rx - 6)},${cy - ry * 0.55} l${side * 7},-6.5`}
          stroke={lashColor}
          strokeWidth={3.3}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

// ==================== 5. CHÂN MÀY THEO PHONG CÁCH MẮT ====================
export const ModernBrowsView: React.FC<{
  expr: Expr;
  color: string;
  eyeStyle: EyeStyle;
  isMale: boolean;
  isChild: boolean;
  shiftX: number;
  stickerMode?: boolean;
}> = ({ expr, color, eyeStyle, isMale, isChild, shiftX, stickerMode = false }) => {
  const m: Record<Expr, [number, number, number]> = {
    neutral: [0, 0, 0],
    happy: [-7, -2, -6],
    sad: [-12, 8, 1],
    worried: [-10, 6, 1],
    shy: [-13, 8, -1],
    surprised: [-14, -11, -11],
    smug: [4, -5, 2],
    love: [-6, -2, -5],
  };
  const [inner, outer, base] = m[expr];
  const y = (isChild ? 184 : 180) + base;

  const isStraight = eyeStyle === 'koreanMonolid' || eyeStyle === 'cleanBoy' || eyeStyle === 'softPastelEye';
  const isSword = eyeStyle === 'sharpCool' || eyeStyle === 'sportyFierce' || eyeStyle === 'phoenixNoble' || eyeStyle === 'foxSlant';
  const isShortCute = isChild || eyeStyle === 'babyButton' || eyeStyle === 'puppyDroop';

  const w = isShortCute ? 7.2 : isSword && isMale ? 8.8 : isMale ? 8.2 : 5.6;
  const arch = isStraight ? -2 : isSword ? -9 : -6.5;
  const outerSpan = isShortCute ? 132 : 122;
  const outerSpanR = isShortCute ? 268 : 278;

  const browPaths = (
    <g transform={`translate(${shiftX},0)`}>
      <path d={`M${outerSpan},${y + outer + (isSword ? 2 : 5)} C140,${y + arch} 164,${y + arch} 180,${y + inner}`} />
      <path d={`M220,${y + inner} C236,${y + arch} 260,${y + arch} ${outerSpanR},${y + outer + (isSword ? 2 : 5)}`} />
    </g>
  );

  return (
    <g fill="none" strokeLinecap="round">
      {!stickerMode && (
        <g stroke="#ffffff" strokeWidth={w + 3.5} opacity={0.3}>
          {browPaths}
        </g>
      )}
      <g stroke={color} strokeWidth={stickerMode ? Math.min(w, isMale ? 7.0 : 4.8) : w} opacity={stickerMode ? 0.86 : 1}>
        {browPaths}
      </g>
      {/* Vạch xẻ chân mày cá tính cho sportyFierce */}
      {eyeStyle === 'sportyFierce' && (
        <line
          x1={266 + shiftX}
          y1={y + outer - 5}
          x2={262 + shiftX}
          y2={y + outer + 9}
          stroke="#ffffff"
          strokeWidth={3.2}
        />
      )}
    </g>
  );
};

// ==================== 6. 30 KIỂU TÓC ĐA TẦNG (LỚP SAU & LỚP TRƯỚC) ====================
export const HairBackView: React.FC<{
  def: CharDef;
  faceTurn: number;
  hairFlow?: number;
  isChild: boolean;
  art: ArtStyleConfig;
}> = ({ def, faceTurn, hairFlow = 0, isChild, art }) => {
  const baseC = def.hairColor;
  const darkC = shade(baseC, -26);
  const midC = shade(baseC, -12);
  const accC = def.accessoryColor ?? def.shirtAccent ?? '#ff6b8b';
  const out = art.lineColor;
  const sw = art.lineWeight;
  const shift = -faceTurn * 8 - hairFlow * 16;
  const rot = hairFlow * 9;
  const longY = isChild ? 432 : 504;

  switch (def.hair) {
    case 'long':
    case 'himeCut':
    case 'halfUpRibbon':
    case 'longSidePart':
      return (
        <g transform={`translate(${shift},0) rotate(${rot} 200 180)`}>
          <path
            d={`M76,214 C64,118 120,66 200,66 C280,66 336,118 324,214 C334,302 350,398 334,${longY} C312,${longY + 18} 290,${longY + 6} 276,${longY - 14} C268,424 260,390 254,368 L146,368 C140,390 132,424 124,${longY - 14} C110,${longY + 6} 88,${longY + 18} 66,${longY} C50,398 66,302 76,214 Z`}
            fill={darkC}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {def.hair === 'halfUpRibbon' && (
            <path
              d="M126,102 C104,76 86,92 106,120 Z M274,102 C296,76 314,92 294,120 Z"
              fill={accC}
              stroke={out}
              strokeWidth={sw * 0.85}
            />
          )}
        </g>
      );

    case 'longWavy':
      return (
        <path
          transform={`translate(${shift},0) rotate(${rot} 200 180)`}
          d={`M74,214 C62,118 120,64 200,64 C280,64 338,118 326,214 C346,262 326,312 344,364 C358,408 332,462 338,${longY} C312,${longY + 20} 284,${longY + 4} 272,${longY - 18} L128,${longY - 18} C116,${longY + 4} 88,${longY + 20} 62,${longY} C68,462 42,408 56,364 C74,312 54,262 74,214 Z`}
          fill={darkC}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );

    case 'bob':
      return (
        <path
          transform={`translate(${shift},0) rotate(${rot * 0.5} 200 180)`}
          d="M72,216 C62,120 120,68 200,68 C280,68 338,120 328,216 C336,274 338,322 322,354 C298,370 272,364 256,348 L144,348 C128,364 102,370 78,354 C62,322 64,274 72,216 Z"
          fill={darkC}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );

    case 'shoulderFlip':
      return (
        <path
          transform={`translate(${shift},0) rotate(${rot * 0.5} 200 180)`}
          d="M74,216 C64,120 120,68 200,68 C280,68 336,120 326,216 C328,284 334,332 356,348 C338,368 302,368 274,350 L126,350 C98,368 62,368 44,348 C66,332 72,284 74,216 Z"
          fill={darkC}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );

    case 'wolfCut':
      return (
        <path
          transform={`translate(${shift},0) rotate(${rot * 0.6} 200 180)`}
          d="M84,224 L68,268 L86,280 L72,332 L98,338 L92,378 L128,358 L152,376 L248,376 L272,358 L308,378 L302,338 L328,332 L314,280 L332,268 L316,224 Z"
          fill={darkC}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );

    case 'curlyCloud':
      return (
        <g transform={`translate(${shift},0)`} fill={darkC} stroke={out} strokeWidth={sw}>
          {[
            [82, 168, 44], [66, 232, 46], [74, 298, 44], [96, 352, 40],
            [318, 168, 44], [334, 232, 46], [326, 298, 44], [304, 352, 40],
            [138, 102, 48], [200, 88, 52], [262, 102, 48],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      );

    case 'bun':
      return (
        <g transform={`translate(${-faceTurn * 12},0)`}>
          <circle cx={200} cy={58} r={44} fill={midC} stroke={out} strokeWidth={sw} />
          <path d="M162,78 Q200,64 238,78" stroke={accC} strokeWidth={8} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'lowBun':
      return (
        <g transform={`translate(${-faceTurn * 10},0)`}>
          <circle cx={136} cy={312} r={34} fill={darkC} stroke={out} strokeWidth={sw} />
          <circle cx={264} cy={312} r={34} fill={darkC} stroke={out} strokeWidth={sw} />
        </g>
      );

    case 'spaceBuns':
      return (
        <g transform={`translate(${-faceTurn * 10},0)`}>
          <circle cx={104} cy={88} r={38} fill={midC} stroke={out} strokeWidth={sw} />
          <circle cx={296} cy={88} r={38} fill={midC} stroke={out} strokeWidth={sw} />
          <circle cx={124} cy={112} r={9} fill={accC} stroke={out} strokeWidth={2.5} />
          <circle cx={276} cy={112} r={9} fill={accC} stroke={out} strokeWidth={2.5} />
        </g>
      );

    case 'highPonytail':
      return (
        <g transform={`translate(${shift},0) rotate(${rot * 1.2} 250 100)`}>
          <path
            d="M238,82 C298,54 358,116 350,218 C346,284 362,338 334,376 C306,356 302,304 298,248 C294,186 274,136 234,116 Z"
            fill={midC}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <ellipse cx={244} cy={96} rx={12} ry={16} transform="rotate(-28 244 96)" fill={accC} stroke={out} strokeWidth={2.8} />
        </g>
      );

    case 'sidePonytail':
      return (
        <g transform={`translate(${shift * 0.6},0)`}>
          <path
            d="M294,218 C348,224 374,286 358,374 C346,422 322,448 296,442 C306,404 306,356 294,306 Z"
            fill={midC}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx={304} cy={234} r={11} fill={accC} stroke={out} strokeWidth={2.8} />
        </g>
      );

    case 'twinTails':
      return (
        <g transform={`translate(${shift},0)`}>
          <path
            d={`M88,154 C32,168 20,268 38,${longY - 36} C56,${longY - 18} 78,${longY - 34} 84,344 C86,268 92,208 104,174 Z`}
            fill={midC}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d={`M312,154 C368,168 380,268 362,${longY - 36} C344,${longY - 18} 322,${longY - 34} 316,344 C314,268 308,208 296,174 Z`}
            fill={midC}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx={92} cy={162} r={10} fill={accC} stroke={out} strokeWidth={2.6} />
          <circle cx={308} cy={162} r={10} fill={accC} stroke={out} strokeWidth={2.6} />
        </g>
      );

    case 'twinBraids':
      return (
        <g transform={`translate(${shift * 0.5},0)`} fill={midC} stroke={out} strokeWidth={sw}>
          {[-1, 1].map((s) => {
            const bx = 200 + s * 116;
            return (
              <g key={s}>
                {[268, 304, 340, 376, 410].map((by, idx) => (
                  <ellipse key={idx} cx={bx + s * idx * 2} cy={by} rx={17 - idx * 1.2} ry={21} />
                ))}
                <circle cx={bx + s * 10} cy={432} r={8} fill={accC} />
                <path d={`M${bx + s * 10},438 L${bx + s * 2},464 L${bx + s * 20},462 Z`} fill={midC} />
              </g>
            );
          })}
        </g>
      );

    case 'sideBraid':
      return (
        <g transform={`translate(${shift * 0.4},0)`} fill={midC} stroke={out} strokeWidth={sw}>
          {[272, 308, 344, 380, 414].map((by, idx) => (
            <ellipse key={idx} cx={298 - idx * 3} cy={by} rx={19 - idx * 1.2} ry={22} />
          ))}
          <circle cx={284} cy={438} r={8.5} fill={accC} />
        </g>
      );

    case 'manBun':
      return (
        <g transform={`translate(${-faceTurn * 10},0)`}>
          <circle cx={200} cy={66} r={28} fill={darkC} stroke={out} strokeWidth={sw} />
        </g>
      );

    default:
      return null;
  }
};

export const HairFrontView: React.FC<{
  def: CharDef;
  faceTurn: number;
  isChild: boolean;
  art: ArtStyleConfig;
  uid: string;
  stickerMode?: boolean;
}> = ({ def, faceTurn, isChild, art, uid, stickerMode = false }) => {
  const c = def.hairColor;
  const cTop = shade(c, 22);
  const cDark = shade(c, -28);
  const hl = def.hairHighlight ?? shade(c, 68);
  const out = art.lineColor;
  const sw = art.lineWeight * (stickerMode ? 1.12 : 1);
  const tx = faceTurn * 10;
  const gradId = `hg_${uid}`;

  // Vòng sáng tóc: bản sticker dùng đốm sáng hạt đậu mềm + chấm tròn giống tranh Chibi Hàn
  const angelRing = (y = 122) =>
    stickerMode ? (
      <g opacity={Math.min(0.88, art.hairShineOpacity + 0.14)}>
        <ellipse cx={154 + tx * 0.5} cy={y - 2} rx={22} ry={6.5} transform={`rotate(-16 ${154 + tx * 0.5} ${y - 2})`} fill={hl} />
        <ellipse cx={246 + tx * 0.5} cy={y - 3} rx={19} ry={6.0} transform={`rotate(14 ${246 + tx * 0.5} ${y - 3})`} fill={hl} />
        <circle cx={182 + tx * 0.5} cy={y - 10} r={4.2} fill="#ffffff" opacity={0.85} />
        <circle cx={268 + tx * 0.5} cy={y + 3} r={3.5} fill="#ffffff" opacity={0.75} />
      </g>
    ) : (
      <g opacity={art.hairShineOpacity}>
        <path
          d={`M${126 + tx * 0.5},${y + 8} C${156 + tx * 0.5},${y - 16} ${244 + tx * 0.5},${y - 16} ${274 + tx * 0.5},${y + 6}`}
          stroke={hl}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M${148 + tx * 0.5},${y + 18} C${176 + tx * 0.5},${y + 4} ${224 + tx * 0.5},${y + 4} ${252 + tx * 0.5},${y + 16}`}
          stroke="#ffffff"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
          opacity={0.55}
        />
      </g>
    );

  // Bóng mềm của mái tóc đổ nhẹ lên trán
  const bangShadow = (d: string) => (
    <path d={d} fill={art.skinShadowTint} opacity={0.34} transform="translate(0, 7)" />
  );

  // Render liền khối 2-pass (Stroke tất cả trước -> Fill tất cả sau) để tuyệt đối không có đường cắt ngang tai!
  const renderSeamlessPaths = (paths: string[], shineY = 118, shadowIdx = paths.length - 1) => {
    if (!stickerMode) {
      return (
        <g>
          {paths[shadowIdx] && bangShadow(paths[shadowIdx])}
          {paths.map((d, i) => (
            <path key={i} d={d} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
          ))}
          {angelRing(shineY)}
        </g>
      );
    }
    return (
      <g>
        {paths[shadowIdx] && bangShadow(paths[shadowIdx])}
        <g stroke={out} strokeWidth={sw * 2} strokeLinejoin="round" strokeLinecap="round" fill={out}>
          {paths.map((d, i) => (
            <path key={`s-${i}`} d={d} />
          ))}
        </g>
        <g fill={`url(#${gradId})`} stroke="none">
          {paths.map((d, i) => (
            <path key={`f-${i}`} d={d} />
          ))}
        </g>
        {angelRing(shineY)}
      </g>
    );
  };

  const sideLocksLongPaths = (lockY: number) => [
    `M72,202 C66,274 70,352 86,${lockY} C100,${lockY - 20} 106,348 110,280 C112,236 116,202 122,176 L76,184 Z`,
    `M328,202 C334,274 330,352 314,${lockY} C300,${lockY - 20} 294,348 290,280 C288,236 284,202 278,176 L324,184 Z`,
  ];

  const sideLocksLong = (lockY: number) => (
    <g>
      {sideLocksLongPaths(lockY).map((d, i) => (
        <path
          key={i}
          d={d}
          fill={`url(#${gradId})`}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );

  // Vòm mái thưa Hàn Quốc ôm kín thái dương mềm mại và tách lọn giữa trán tự nhiên
  const airBangsCap = stickerMode
    ? `M72,222 C62,112 122,58 200,58 C278,58 338,112 328,222 C312,202 296,192 ${278 + tx * 0.4},188 C266,194 252,196 ${238 + tx * 0.6},194 C236,180 232,168 226,162 C216,184 206,194 ${196 + tx * 0.6},196 C194,180 190,168 184,162 C172,184 156,196 ${142 + tx * 0.6},194 C142,182 140,170 134,164 C118,186 96,200 72,222 Z`
    : `M72,222 C62,112 122,58 200,58 C278,58 338,112 328,222 C314,204 298,194 ${282 + tx * 0.4},188 C272,196 258,200 ${244 + tx * 0.6},200 C246,180 242,164 234,154 C224,180 210,196 ${198 + tx * 0.6},200 C200,178 196,162 190,152 C176,180 158,196 ${142 + tx * 0.6},200 C146,182 144,166 138,156 C122,182 98,198 72,222 Z`;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cTop} />
          <stop offset="55%" stopColor={c} />
          <stop offset="100%" stopColor={cDark} />
        </linearGradient>
      </defs>

      {(() => {
        switch (def.hair) {
          case 'long':
          case 'longWavy':
          case 'halfUpRibbon':
            return stickerMode ? (
              renderSeamlessPaths([...sideLocksLongPaths(isChild ? 388 : 432), airBangsCap], 118)
            ) : (
              <g>
                {sideLocksLong(isChild ? 388 : 432)}
                {bangShadow(airBangsCap)}
                <path d={airBangsCap} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(118)}
              </g>
            );

          case 'himeCut':
            return (
              <g>
                {/* Hai mai Hime cắt ngang má cực sang */}
                <path d="M72,210 L70,312 L114,312 L116,192 Z" fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                <path d="M328,210 L330,312 L286,312 L284,192 Z" fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                <path
                  d="M72,216 C62,114 122,60 200,60 C278,60 338,114 328,216 L286,188 L282,194 L118,194 L114,188 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                <line x1={164} y1={162} x2={162} y2={194} stroke={out} strokeWidth={2.5} />
                <line x1={236} y1={162} x2={238} y2={194} stroke={out} strokeWidth={2.5} />
                {angelRing(118)}
              </g>
            );

          case 'bob':
          case 'shoulderFlip':
            return stickerMode ? (
              renderSeamlessPaths([...sideLocksLongPaths(348), airBangsCap], 118)
            ) : (
              <g>
                {sideLocksLong(348)}
                {bangShadow(airBangsCap)}
                <path d={airBangsCap} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(118)}
              </g>
            );

          case 'wolfCut': {
            const wolfSides = 'M72,216 C64,248 62,272 68,278 C78,274 84,268 88,266 C80,296 76,318 80,328 C92,318 102,306 108,298 L118,204 Z M328,216 C336,248 338,272 332,278 C322,274 316,268 312,266 C320,296 324,318 320,328 C308,318 298,306 292,298 L282,204 Z';
            const wolfTop = 'M70,222 C58,112 120,56 200,56 C280,56 342,112 330,222 C314,188 294,172 268,162 C258,184 250,196 244,196 C236,180 230,166 224,158 C214,182 206,196 200,200 C194,196 186,182 176,158 C170,166 164,180 156,196 C150,196 142,184 132,162 C106,172 86,188 70,222 Z';
            return stickerMode ? (
              renderSeamlessPaths([wolfSides, wolfTop], 114)
            ) : (
              <g>
                <path
                  d="M72,216 L60,278 L88,266 L76,328 L108,298 L116,204 Z M328,216 L340,278 L312,266 L324,328 L292,298 L284,204 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                <path
                  d={`M70,222 C58,112 120,56 200,56 C280,56 342,112 330,222 C314,186 292,168 264,156 L246,196 L224,158 L200,202 L176,158 L154,196 L136,156 C108,168 86,186 70,222 Z`}
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(114)}
              </g>
            );
          }

          case 'pixieChic':
            return (
              <g>
                <path
                  d={`M74,226 C62,116 122,60 202,60 C282,60 338,116 326,226 C318,194 298,172 268,158 C240,182 184,196 122,186 C102,194 86,208 74,226 Z`}
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                <path d="M76,214 L82,258 L96,232 Z M324,214 L318,258 L304,232 Z" fill={c} stroke={out} strokeWidth={2.8} strokeLinejoin="round" />
                {angelRing(116)}
              </g>
            );

          case 'bun':
          case 'lowBun':
          case 'spaceBuns':
          case 'highPonytail':
          case 'sidePonytail':
          case 'twinTails':
          case 'twinBraids':
          case 'sideBraid': {
            const gentleSideLocks = 'M78,202 C74,244 79,282 93,308 C98,282 102,244 109,198 Z M322,202 C326,244 321,282 307,308 C302,282 298,244 291,198 Z';
            return stickerMode ? (
              renderSeamlessPaths([gentleSideLocks, airBangsCap], 118)
            ) : (
              <g>
                {/* Hai lọn tóc mai mềm buông nhẹ ôm gò má */}
                <path
                  d="M82,206 C76,246 80,286 94,312 C98,284 100,248 106,206 Z M318,206 C324,246 320,286 306,312 C302,284 300,248 294,206 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw * 0.9}
                  strokeLinejoin="round"
                />
                {bangShadow(airBangsCap)}
                <path d={airBangsCap} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(118)}
              </g>
            );
          }

          case 'longSidePart': {
            const sideSweep = `M72,226 C62,112 122,58 204,58 C284,58 340,114 328,226 C324,288 320,362 308,422 C292,392 288,318 282,248 C276,198 258,164 236,138 C206,178 156,198 112,208 C110,276 106,356 92,422 C76,364 68,290 72,226 Z`;
            return (
              <g>
                {bangShadow(sideSweep)}
                <path d={sideSweep} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(116)}
              </g>
            );
          }

          case 'curlyCloud':
            return (
              <g>
                <path
                  d="M74,218 C58,158 94,94 148,76 C182,52 224,52 256,76 C310,94 342,158 326,218 C306,184 278,176 254,182 C234,162 198,160 176,178 C148,166 106,176 74,218 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(116)}
              </g>
            );

          case 'commaHair': {
            const commaD = `M72,222 C62,114 122,60 202,60 C282,60 338,114 328,222 C320,192 304,174 282,162 C270,188 250,206 226,204 C242,188 244,164 230,144 C198,154 166,182 162,210 C142,194 136,168 148,146 C118,162 90,188 72,222 Z`;
            return (
              <g>
                {bangShadow(commaD)}
                <path d={commaD} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(114)}
              </g>
            );
          }

          case 'middlePartCurtain': {
            const curtainD = `M72,226 C62,114 122,60 200,60 C278,60 338,114 328,226 C314,202 294,188 268,186 C238,178 214,154 200,126 C186,154 162,178 132,186 C106,188 86,202 72,226 Z`;
            return (
              <g>
                {bangShadow(curtainD)}
                <path d={curtainD} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(114)}
              </g>
            );
          }

          case 'undercutQuiff':
            return (
              <g>
                {/* Hai mai Fade mờ gọn */}
                <path d="M78,222 C74,184 82,152 98,136 L108,184 L88,236 Z M322,222 C326,184 318,152 302,136 L292,184 L312,236 Z" fill={cDark} opacity={0.65} />
                <path
                  d="M94,162 C88,104 136,46 212,44 C278,42 322,82 308,158 C286,138 252,132 214,136 C174,140 128,148 94,162 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(96)}
              </g>
            );

          case 'pompadour':
            return (
              <g>
                <path
                  d="M76,220 C68,142 94,48 198,38 C294,30 336,104 324,220 C314,178 292,150 258,140 C212,130 152,136 106,158 C92,174 82,196 76,220 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(92)}
              </g>
            );

          case 'buzzFade':
            return (
              <g>
                <path
                  d="M80,214 C74,126 124,74 200,74 C276,74 326,126 320,214 C312,176 286,144 248,134 C216,126 184,126 152,134 C114,144 88,176 80,214 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
              </g>
            );

          case 'sideSweptMale': {
            const swept = `M72,224 C62,116 120,60 204,60 C286,60 340,116 328,224 C320,192 302,168 276,154 C258,142 246,128 242,116 C214,158 164,182 110,186 C94,196 82,208 72,224 Z`;
            return (
              <g>
                {bangShadow(swept)}
                <path d={swept} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(112)}
              </g>
            );
          }

          case 'spiky': {
            // Tóc layer vuốt nhọn hiện đại (cong lượn tự nhiên thay vì răng cưa tam giác cứng!)
            const spikyModern = `M74,222 C66,184 68,154 82,132 C76,114 88,92 114,96 C112,72 134,54 162,72 C172,44 198,38 214,66 C234,42 262,46 266,76 C290,64 312,80 304,108 C326,108 336,130 322,154 C334,174 332,200 326,222 C314,190 296,170 274,162 C264,178 250,186 238,170 C224,188 208,190 198,168 C184,188 166,188 156,168 C138,184 122,182 114,166 C94,176 82,196 74,222 Z`;
            return (
              <g>
                {bangShadow(spikyModern)}
                <path d={spikyModern} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(112)}
              </g>
            );
          }

          case 'curlyPermMale':
            return (
              <g>
                <path
                  d="M70,220 C56,174 68,122 104,92 C128,58 172,48 206,56 C244,48 286,64 306,98 C336,128 342,178 328,220 C312,194 294,184 276,190 C262,172 242,172 228,192 C210,172 188,172 172,192 C154,172 134,174 120,190 C100,184 84,196 70,220 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(112)}
              </g>
            );

          case 'manBun':
            return (
              <g>
                <path
                  d="M76,220 C68,120 124,66 200,66 C276,66 332,120 324,220 C314,178 284,148 242,140 C216,136 184,136 158,140 C116,148 86,178 76,220 Z"
                  fill={`url(#${gradId})`}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {angelRing(110)}
              </g>
            );

          case 'mushroomBowl': {
            const bowl = `M68,216 C58,112 120,58 200,58 C280,58 342,112 332,216 C294,196 248,188 200,188 C152,188 106,196 68,216 Z`;
            return (
              <g>
                {bangShadow(bowl)}
                <path d={bowl} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(118)}
              </g>
            );
          }

          case 'ahogeFluffy': {
            const fluffy = stickerMode
              ? `M72,224 C62,116 122,62 200,62 C278,62 338,116 328,224 C314,194 292,178 268,172 C258,190 250,196 244,192 C236,184 230,174 224,168 C214,186 206,194 200,194 C192,190 186,176 178,166 C168,184 158,192 150,190 C142,182 138,172 134,166 C108,176 86,194 72,224 Z`
              : `M72,224 C62,116 122,62 200,62 C278,62 338,116 328,224 C314,192 292,172 266,164 L250,190 L228,164 L204,194 L182,162 L156,192 L138,164 C110,172 86,192 72,224 Z`;
            return (
              <g>
                {/* Chỏm tóc Ahoge cong nhún sinh động trên đỉnh đầu */}
                <path
                  d="M198,64 C192,28 226,18 242,38 C222,38 212,48 208,64 Z"
                  fill={cTop}
                  stroke={out}
                  strokeWidth={sw}
                  strokeLinejoin="round"
                />
                {bangShadow(fluffy)}
                <path d={fluffy} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                {angelRing(116)}
              </g>
            );
          }

          case 'short':
          default: {
            const twoBlock = stickerMode
              ? `M72,226 C62,116 122,60 202,60 C284,60 338,116 328,226 C318,198 302,180 282,172 C272,188 264,190 256,176 C242,190 222,196 202,188 C184,194 162,196 142,186 C136,178 134,172 130,168 C108,178 86,198 72,226 Z`
              : `M72,226 C62,116 122,60 202,60 C284,60 338,116 328,226 C320,196 304,176 284,166 L268,186 L248,162 C232,182 212,190 192,184 L198,162 C178,182 152,190 128,184 L134,166 C108,176 86,196 72,226 Z`;
            const shortSides = 'M74,212 C72,232 76,248 84,254 C88,242 90,230 94,220 Z M326,212 C328,232 324,248 316,254 C312,242 310,230 306,220 Z';
            return stickerMode ? (
              renderSeamlessPaths([shortSides, twoBlock], 114)
            ) : (
              <g>
                {bangShadow(twoBlock)}
                <path d={twoBlock} fill={`url(#${gradId})`} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
                <path d="M76,214 L82,254 L92,226 Z M324,214 L318,254 L308,226 Z" fill={c} stroke={out} strokeWidth={2.6} strokeLinejoin="round" />
                {angelRing(114)}
              </g>
            );
          }
        }
      })()}
    </g>
  );
};

// ==================== 7. PHỤ KIỆN ĐẦU, KÍNH, HOA TAI, MŨ ====================
export const EarAndHeadAccessoryView: React.FC<{
  accessory: AccessoryStyle;
  accentColor: string;
  fShift: number;
  faceTurn: number;
  outColor: string;
  sw: number;
}> = ({ accessory, accentColor, fShift, faceTurn, outColor, sw }) => {
  return (
    <g>
      {/* Hoa tai */}
      {accessory === 'pearlEarrings' && (
        <g fill="#fffdf7" stroke={outColor} strokeWidth={2.2}>
          {faceTurn < 0.55 && <circle cx={78} cy={258} r={6.5} />}
          {faceTurn > -0.55 && <circle cx={322} cy={258} r={6.5} />}
        </g>
      )}
      {accessory === 'hoopEarrings' && (
        <g fill="none" stroke="#f59e0b" strokeWidth={3.6}>
          {faceTurn < 0.55 && <circle cx={76} cy={265} r={10} />}
          {faceTurn > -0.55 && <circle cx={324} cy={265} r={10} />}
        </g>
      )}
      {accessory === 'starDropEarrings' && (
        <g fill="#fbbf24" stroke={outColor} strokeWidth={2}>
          {faceTurn < 0.55 && (
            <g transform="translate(76,272)">
              <line x1={0} y1={-14} x2={0} y2={-4} stroke="#fbbf24" strokeWidth={2.5} />
              <polygon points="0,-8 3,-2 9,-2 4,2 6,8 0,4 -6,8 -4,2 -9,-2 -3,-2" />
            </g>
          )}
          {faceTurn > -0.55 && (
            <g transform="translate(324,272)">
              <line x1={0} y1={-14} x2={0} y2={-4} stroke="#fbbf24" strokeWidth={2.5} />
              <polygon points="0,-8 3,-2 9,-2 4,2 6,8 0,4 -6,8 -4,2 -9,-2 -3,-2" />
            </g>
          )}
        </g>
      )}
      {accessory === 'earbudsWireless' && (
        <g fill="#ffffff" stroke={outColor} strokeWidth={2.4}>
          {faceTurn < 0.55 && <rect x={73} y={240} width={9} height={22} rx={4.5} transform="rotate(14 77 251)" />}
          {faceTurn > -0.55 && <rect x={318} y={240} width={9} height={22} rx={4.5} transform="rotate(-14 322 251)" />}
        </g>
      )}

      {/* Băng cá nhân dán má */}
      {accessory === 'bandaidCheek' && (
        <g transform={`translate(${268 + fShift * 0.85}, 276) rotate(-18)`}>
          <rect x={-18} y={-8} width={36} height={16} rx={5} fill="#fed7aa" stroke={outColor} strokeWidth={2.2} />
          <rect x={-6} y={-7} width={12} height={14} rx={2} fill="#ffedd5" />
        </g>
      )}

      {/* 5 kiểu Kính Mắt */}
      {accessory === 'roundGlasses' && (
        <g transform={`translate(${fShift},0)`}>
          <circle cx={152} cy={228} r={37} fill="#ffffff" fillOpacity={0.14} stroke="#33272a" strokeWidth={4.2} />
          <circle cx={248} cy={228} r={37} fill="#ffffff" fillOpacity={0.14} stroke="#33272a" strokeWidth={4.2} />
          <path d="M189,226 Q200,218 211,226" fill="none" stroke="#33272a" strokeWidth={4} />
          <line x1={132} y1={206} x2={144} y2={198} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          <line x1={228} y1={206} x2={240} y2={198} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        </g>
      )}
      {accessory === 'squareGlasses' && (
        <g transform={`translate(${fShift},0)`}>
          <rect x={112} y={196} width={78} height={62} rx={14} fill="#ffffff" fillOpacity={0.14} stroke="#1e293b" strokeWidth={4.6} />
          <rect x={210} y={196} width={78} height={62} rx={14} fill="#ffffff" fillOpacity={0.14} stroke="#1e293b" strokeWidth={4.6} />
          <line x1={190} y1={222} x2={210} y2={222} stroke="#1e293b" strokeWidth={4.4} />
        </g>
      )}
      {accessory === 'halfRimGlasses' && (
        <g transform={`translate(${fShift},0)`} fill="none">
          <path d="M114,234 C114,258 188,258 188,234" stroke="#94a3b8" strokeWidth={2.2} />
          <path d="M212,234 C212,258 286,258 286,234" stroke="#94a3b8" strokeWidth={2.2} />
          <path d="M112,206 Q150,196 190,206 M210,206 Q250,196 288,206" stroke="#1e293b" strokeWidth={5.2} strokeLinecap="round" />
          <line x1={190} y1={212} x2={210} y2={212} stroke="#64748b" strokeWidth={3.2} />
        </g>
      )}
      {accessory === 'catEyeGlasses' && (
        <g transform={`translate(${fShift},0)`}>
          <path d="M108,198 L188,208 C188,248 164,260 138,258 C114,256 106,232 108,198 Z" fill="#ffffff" fillOpacity={0.15} stroke="#881337" strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M292,198 L212,208 C212,248 236,260 262,258 C286,256 294,232 292,198 Z" fill="#ffffff" fillOpacity={0.15} stroke="#881337" strokeWidth={4.5} strokeLinejoin="round" />
          <line x1={188} y1={216} x2={212} y2={216} stroke="#881337" strokeWidth={4} />
        </g>
      )}
      {accessory === 'tintedSunglasses' && (
        <g transform={`translate(${fShift},0)`}>
          <rect x={110} y={196} width={80} height={60} rx={18} fill="#1e1b4b" fillOpacity={0.78} stroke={outColor} strokeWidth={4.5} />
          <rect x={210} y={196} width={80} height={60} rx={18} fill="#1e1b4b" fillOpacity={0.78} stroke={outColor} strokeWidth={4.5} />
          <line x1={190} y1={218} x2={210} y2={218} stroke={outColor} strokeWidth={4.5} />
          <line x1={124} y1={242} x2={152} y2={206} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
          <line x1={224} y1={242} x2={252} y2={206} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
        </g>
      )}
    </g>
  );
};

export const HairTopAccessoryView: React.FC<{
  accessory: AccessoryStyle;
  accentColor: string;
  outColor: string;
  sw: number;
}> = ({ accessory, accentColor, outColor, sw }) => {
  switch (accessory) {
    case 'hairClipDuo':
      return (
        <g stroke={outColor} strokeWidth={2.2}>
          <rect x={252} y={142} width={34} height={9} rx={4.5} transform="rotate(16 269 146)" fill={accentColor} />
          <rect x={256} y={156} width={30} height={8} rx={4} transform="rotate(12 271 160)" fill="#fde047" />
        </g>
      );
    case 'flowerClip':
      return (
        <g transform="translate(288,154)" stroke={outColor} strokeWidth={2.4}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx={0} cy={-12} rx={9} ry={13} transform={`rotate(${deg})`} fill="#ffffff" />
          ))}
          <circle cx={0} cy={0} r={7} fill="#fbbf24" />
        </g>
      );
    case 'silkHeadband':
      return (
        <path
          d="M84,168 C108,82 292,82 316,168 C296,120 104,120 84,168 Z"
          fill={accentColor}
          stroke={outColor}
          strokeWidth={sw * 0.9}
          strokeLinejoin="round"
        />
      );
    case 'spaHeadband':
      return (
        <g stroke={outColor} strokeWidth={sw} strokeLinejoin="round">
          <ellipse cx={154} cy={52} rx={18} ry={38} transform="rotate(-14 154 52)" fill="#fff0f3" />
          <ellipse cx={154} cy={54} rx={9} ry={24} transform="rotate(-14 154 54)" fill="#ffb3c6" stroke="none" />
          <ellipse cx={246} cy={52} rx={18} ry={38} transform="rotate(14 246 52)" fill="#fff0f3" />
          <ellipse cx={246} cy={54} rx={9} ry={24} transform="rotate(14 246 54)" fill="#ffb3c6" stroke="none" />
          <path d="M78,166 C98,84 302,84 322,166 C296,122 104,122 78,166 Z" fill="#fff0f3" />
          <ellipse cx={200} cy={98} rx={22} ry={14} fill="#ffb3c6" />
        </g>
      );
    case 'hairBowTop':
      return (
        <g transform="translate(200,66)" stroke={outColor} strokeWidth={sw}>
          <path d="M0,0 C-36,-34 -68,-12 -48,22 C-28,32 -8,14 0,4 Z" fill={accentColor} />
          <path d="M0,0 C36,-34 68,-12 48,22 C28,32 8,14 0,4 Z" fill={accentColor} />
          <circle cx={0} cy={2} r={11} fill={shade(accentColor, -18)} />
        </g>
      );
    case 'sportSweatband':
      return (
        <path
          d="M80,152 Q200,132 320,152 L322,174 Q200,154 78,174 Z"
          fill={accentColor}
          stroke={outColor}
          strokeWidth={sw * 0.9}
        />
      );
    case 'baseballCap':
      return (
        <g stroke={outColor} strokeWidth={sw} strokeLinejoin="round">
          <path d="M76,144 C82,66 138,44 202,44 C268,44 320,68 324,144 Z" fill={accentColor} />
          <path d="M72,142 Q208,116 356,154 Q264,168 184,154 Q118,150 72,142 Z" fill={shade(accentColor, -22)} />
        </g>
      );
    case 'beretHat':
      return (
        <g stroke={outColor} strokeWidth={sw} strokeLinejoin="round">
          <path d="M72,138 C62,74 148,40 238,52 C318,62 346,104 318,142 C256,120 142,120 72,138 Z" fill={accentColor} />
          <line x1={206} y1={48} x2={212} y2={34} stroke={outColor} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case 'beanieHat':
      return (
        <g stroke={outColor} strokeWidth={sw} strokeLinejoin="round">
          <path d="M80,148 C84,62 138,40 200,40 C262,40 316,62 320,148 Z" fill={accentColor} />
          <rect x={74} y={126} width={252} height={32} rx={12} fill={shade(accentColor, -18)} />
        </g>
      );
    case 'sunHat':
      return (
        <g stroke={outColor} strokeWidth={sw} strokeLinejoin="round">
          <ellipse cx={200} cy={128} rx={172} ry={34} fill="#f6d592" />
          <path d="M108,124 C114,60 286,60 292,124 Z" fill="#f9dfa7" />
          <path d="M108,116 Q200,130 292,116" fill="none" stroke={accentColor} strokeWidth={12} />
        </g>
      );
    default:
      return null;
  }
};
