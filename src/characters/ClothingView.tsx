import React from 'react';
import type {
  AccessoryStyle,
  BottomStyle,
  ShoeStyle,
  TopStyle,
} from '../types';
import { shade } from '../util';
import type { ArtStyleConfig } from './AppearanceCatalog';
import { isSkirtBottom } from './AppearanceCatalog';
import type { LegRig } from './rigTypes';
import type { SkeletonProfile } from './skeletons';

export interface SleeveDescriptor {
  kind: 'sleeveless' | 'offShoulder' | 'short' | 'puff' | 'threeQuarter' | 'long';
  upperColor: string;
  foreColor: string;
  cuffColor?: string;
  striped?: boolean;
}

export const getSleeveDescriptor = (
  topStyle: TopStyle,
  shirt: string,
  accent: string,
): SleeveDescriptor => {
  switch (topStyle) {
    case 'tankSport':
    case 'spaWrap':
      return { kind: 'sleeveless', upperColor: shirt, foreColor: shirt };
    case 'offShoulder':
      return { kind: 'offShoulder', upperColor: shirt, foreColor: shirt };
    case 'squareNeckPuff':
    case 'blouseBow':
      return { kind: 'puff', upperColor: shirt, foreColor: shirt, cuffColor: accent };
    case 'cardigan':
    case 'traditionalStand':
      return { kind: 'threeQuarter', upperColor: shirt, foreColor: shirt, cuffColor: accent };
    case 'doctorCoat':
      return { kind: 'long', upperColor: '#f8fafc', foreColor: '#f8fafc', cuffColor: '#e2e8f0' };
    case 'sweaterVest':
      return { kind: 'long', upperColor: '#ffffff', foreColor: '#ffffff', cuffColor: '#e2e8f0' };
    case 'varsityJacket':
      return { kind: 'long', upperColor: accent, foreColor: accent, cuffColor: shirt };
    case 'buttonShirt':
    case 'officeTie':
    case 'hoodie':
    case 'zipHoodie':
    case 'blazerOffice':
    case 'denimJacket':
    case 'turtleneck':
    case 'vneckKnit':
    case 'pajamaTop':
      return { kind: 'long', upperColor: shirt, foreColor: shirt, cuffColor: accent };
    case 'stripedBreton':
      return { kind: 'short', upperColor: shirt, foreColor: shirt, cuffColor: accent, striped: true };
    case 'tshirtRinger':
    case 'poloShirt':
    case 'sailorCollar':
    case 'jerseySport':
      return { kind: 'short', upperColor: shirt, foreColor: shirt, cuffColor: accent };
    default:
      return { kind: 'short', upperColor: shirt, foreColor: shirt };
  }
};

// ==================== 1. BÀN CHÂN & 30 KIỂU GIÀY DÉP ====================
export const FootwearView: React.FC<{
  shoeStyle: ShoeStyle;
  shoesColor: string;
  skin: string;
  profileAmt: number;
  dirSign: 1 | -1;
  toeRot: number;
  shoeScale: number;
  ankleDeg: number;
  shinLen: number;
  art: ArtStyleConfig;
}> = ({
  shoeStyle,
  shoesColor,
  skin,
  profileAmt,
  dirSign,
  toeRot,
  shoeScale,
  ankleDeg,
  shinLen,
  art,
}) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const darkC = shade(shoesColor, -26);
  const isBoot =
    shoeStyle === 'chelseaBoot' ||
    shoeStyle === 'combatBoot' ||
    shoeStyle === 'ankleBootHeel' ||
    shoeStyle === 'rainBoot' ||
    shoeStyle === 'canvasHighTop' ||
    shoeStyle === 'basketballHigh';
  const isOpenTop =
    shoeStyle === 'maryJane' ||
    shoeStyle === 'balletFlat' ||
    shoeStyle === 'kittenHeel' ||
    shoeStyle === 'ribbonPump';
  const isSandalOrSlipper =
    shoeStyle === 'strapSandal' ||
    shoeStyle === 'sportSandal' ||
    shoeStyle === 'slideSlipper';
  const hasHighSock = shoeStyle === 'socksAndLoafer' || shoeStyle === 'maryJane';
  const hasChunkySole = shoeStyle === 'chunkyDadShoe' || shoeStyle === 'platformShoes' || shoeStyle === 'trailSneaker';
  const soleFill =
    shoeStyle === 'oxfordFormal' || shoeStyle === 'loaferPenny' || shoeStyle === 'chelseaBoot' || shoeStyle === 'combatBoot' || shoeStyle === 'ankleBootHeel'
      ? '#272024'
      : shoeStyle === 'espadrille'
        ? '#e9c496'
        : '#ffffff';

  return (
    <g transform={`translate(0,${shinLen}) rotate(${ankleDeg}) scale(${dirSign * shoeScale},${shoeScale})`}>
      {/* Tất cao cổ Hàn Quốc (nếu có) */}
      {hasHighSock && (
        <rect x={-13} y={-24} width={26} height={26} rx={4} fill="#ffffff" stroke={out} strokeWidth={sw * 0.75} />
      )}

      {/* Cổ bốt cao trên mắt cá */}
      {isBoot && (
        <path
          d="M-15,-18 L15,-18 L17,6 L-17,6 Z"
          fill={shoesColor}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      )}

      {profileAmt > 0.45 ? (
        <g transform={`rotate(${toeRot * dirSign} 12 22)`}>
          {isSandalOrSlipper ? (
            <g>
              {/* Bàn chân trần trong sandal / dép */}
              <path
                d="M-18,18 C-19,4 -12,-4 0,-4 L16,-2 C28,2 34,9 35,18 Z"
                fill={skin}
                stroke={out}
                strokeWidth={sw * 0.9}
              />
              {/* Quai dép */}
              <path
                d="M-6,18 C-4,2 14,0 22,18 Z"
                fill={shoesColor}
                stroke={out}
                strokeWidth={sw * 0.9}
              />
              {shoeStyle === 'sportSandal' && (
                <rect x={-18} y={4} width={16} height={8} rx={3} fill={shoesColor} stroke={out} strokeWidth={sw * 0.8} />
              )}
              <rect x={-21} y={18} width={60} height={9.5} rx={4.5} fill={soleFill} stroke={out} strokeWidth={sw * 0.9} />
            </g>
          ) : (
            <g>
              <path
                d="M-20,18 C-21,2 -15,-8 -4,-9 L8,-8 C20,-4 34,4 37,16 L37,21 L-20,21 Z"
                fill={shoesColor}
                stroke={out}
                strokeWidth={sw}
                strokeLinejoin="round"
              />
              {isOpenTop && (
                <ellipse cx={6} cy={2} rx={11} ry={6} fill={hasHighSock ? '#ffffff' : skin} stroke={out} strokeWidth={2.4} />
              )}
              {shoeStyle === 'maryJane' && (
                <line x1={4} y1={-4} x2={4} y2={9} stroke={shoesColor} strokeWidth={5} strokeLinecap="round" />
              )}
              {shoeStyle === 'bunnySlipper' && (
                <g fill="#fff0f3" stroke={out} strokeWidth={2.4}>
                  <ellipse cx={12} cy={-12} rx={5} ry={11} transform="rotate(-18 12 -12)" />
                  <ellipse cx={20} cy={-11} rx={5} ry={11} transform="rotate(8 20 -11)" />
                </g>
              )}
              {shoeStyle === 'retroStripeSneaker' && (
                <g stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round">
                  <line x1={-4} y1={4} x2={4} y2={15} />
                  <line x1={3} y1={4} x2={11} y2={15} />
                </g>
              )}
              {shoeStyle === 'canvasHighTop' && (
                <path d="M24,6 C32,6 37,11 37,18 L24,18 Z" fill="#ffffff" stroke={out} strokeWidth={2.2} />
              )}
              <rect
                x={-22}
                y={hasChunkySole ? 15 : 18}
                width={62}
                height={hasChunkySole ? 13.5 : 9.8}
                rx={5}
                fill={soleFill}
                stroke={out}
                strokeWidth={sw * 0.9}
              />
              {!isOpenTop && shoeStyle !== 'loaferPenny' && shoeStyle !== 'chelseaBoot' && shoeStyle !== 'rainBoot' && (
                <path d="M2,-4 L12,-1 M7,2 L17,5" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" opacity={0.9} />
              )}
            </g>
          )}
        </g>
      ) : (
        <g transform={`rotate(${toeRot} 6 20)`}>
          {isSandalOrSlipper ? (
            <g>
              <path d="M-22,15 C-22,0 -10,-7 2,-7 C17,-7 26,1 26,15 L26,19 L-22,19 Z" fill={skin} stroke={out} strokeWidth={sw * 0.9} />
              <path d="M-22,6 Q2,-2 26,6 L26,14 Q2,6 -22,14 Z" fill={shoesColor} stroke={out} strokeWidth={sw * 0.85} />
              <rect x={-25} y={17} width={54} height={9.5} rx={4.5} fill={soleFill} stroke={out} strokeWidth={sw * 0.9} />
            </g>
          ) : (
            <g>
              <path
                d="M-24,14 C-24,-4 -12,-12 2,-12 C19,-12 29,-1 29,15 L29,20 L-24,20 Z"
                fill={shoesColor}
                stroke={out}
                strokeWidth={sw}
                strokeLinejoin="round"
              />
              {isOpenTop && (
                <ellipse cx={2} cy={-2} rx={12} ry={6.5} fill={hasHighSock ? '#ffffff' : skin} stroke={out} strokeWidth={2.4} />
              )}
              {(shoeStyle === 'balletFlat' || shoeStyle === 'ribbonPump') && (
                <path d="M-5,4 L2,8 L-5,11 Z M9,4 L2,8 L9,11 Z" fill="#fff0f3" stroke={out} strokeWidth={1.8} />
              )}
              {shoeStyle === 'velcroKidShoe' && (
                <g fill="#fde047" stroke={out} strokeWidth={2}>
                  <rect x={-10} y={-6} width={24} height={5.5} rx={2.5} />
                  <rect x={-8} y={2} width={22} height={5.5} rx={2.5} />
                </g>
              )}
              <rect
                x={-26}
                y={hasChunkySole ? 14.5 : 17}
                width={57}
                height={hasChunkySole ? 13.5 : 10}
                rx={5}
                fill={soleFill}
                stroke={out}
                strokeWidth={sw * 0.9}
              />
              {!isOpenTop && shoeStyle !== 'velcroKidShoe' && shoeStyle !== 'loaferPenny' && shoeStyle !== 'chelseaBoot' && (
                <path d="M-3,-4 L9,-4 M-1,3 L11,3" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" opacity={0.88} />
              )}
              <path d="M12,-6 C20,-2 24,6 24,14" stroke={darkC} strokeWidth={3} fill="none" opacity={0.35} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ==================== 2. CHÂN & ỐNG QUẦN / SHORT / LEGGING / VÁY ====================
export const ModernLegView: React.FC<{
  skel: SkeletonProfile;
  hip: { x: number; y: number };
  leg: LegRig;
  bottomStyle: BottomStyle;
  legacyBottom?: 'skirt' | 'pants';
  female: boolean;
  pantsColor: string;
  skin: string;
  shoesColor: string;
  shoeStyle: ShoeStyle;
  side: 1 | -1;
  art: ArtStyleConfig;
}> = ({
  skel,
  hip,
  leg,
  bottomStyle,
  legacyBottom,
  female,
  pantsColor,
  skin,
  shoesColor,
  shoeStyle,
  side,
  art,
}) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const lt = skel.limbThickness;
  const skirtMode = isSkirtBottom(bottomStyle, legacyBottom, female);
  const isShorts =
    bottomStyle === 'denimShorts' ||
    bottomStyle === 'sportShorts' ||
    bottomStyle === 'tailoredShorts' ||
    bottomStyle === 'kidBloomers';
  const isCropped = bottomStyle === 'capriCropped' || bottomStyle === 'culottes';
  const isWide = bottomStyle === 'wideLegPants' || bottomStyle === 'culottes';
  const isFlared = bottomStyle === 'flaredPants';
  const isLegging = bottomStyle === 'leggingsYoga';

  const rTopSkin = 15.8 * lt * skel.thighBulk;
  const rKneeSkin = 13.4 * lt * (0.5 + skel.thighBulk * 0.5);
  const rAnkleSkin = 10.6 * lt * skel.calfBulk;

  const rTopPants = (isWide ? 24 : isLegging ? 16.5 : 20.5) * lt * (0.65 + skel.thighBulk * 0.35);
  const rKneePants = (isWide ? 23 : isLegging ? 14 : 18) * lt * (0.7 + skel.calfBulk * 0.3);
  const rAnklePants = (isWide ? 23.5 : isFlared ? 23 : isLegging ? 11.2 : 15.6) * lt * (0.75 + skel.calfBulk * 0.25);

  const hx = hip.x + (leg.hipX ?? 0);
  const hy = hip.y + (leg.hipY ?? 0);
  const thighLen = skel.thigh * (leg.thighScale ?? 1);
  const shinLen = skel.shin * (leg.shinScale ?? 1);
  const toeRot = leg.toe ?? 0;
  const shoeScale = skel.bodyType === 'child' ? 0.84 : skel.bodyType === 'male' ? 1.06 : 0.96;

  const ft = leg.footTurn ?? side * 0.25;
  const dirSign: 1 | -1 = ft >= 0 ? 1 : -1;
  const profileAmt = Math.min(1, Math.abs(ft));

  const pantsDark = shade(pantsColor, -24);
  const skinDark = shade(skin, -22);

  // Vẽ chân trần (cho Váy hoặc phần dưới Quần Short / Quần Lửng)
  const useBareShin = skirtMode || isShorts;
  const rTop = skirtMode ? rTopSkin : rTopPants;
  const rKnee = skirtMode || isShorts ? rKneeSkin : rKneePants;
  const rAnkle = useBareShin || isCropped ? rAnkleSkin : rAnklePants;

  return (
    <g transform={`translate(${hx},${hy}) rotate(${leg.thigh})`}>
      {/* Viền ngoài đùi */}
      <line x1={0} y1={0} x2={0} y2={thighLen} stroke={out} strokeWidth={rTop * 2 + sw * 2} strokeLinecap="round" />

      {/* CẲNG CHÂN & GIÀY */}
      <g transform={`translate(0,${thighLen}) rotate(${leg.knee})`}>
        <line x1={0} y1={0} x2={0} y2={shinLen} stroke={out} strokeWidth={Math.max(rKnee, rAnkle) * 2 + sw * 2} strokeLinecap="round" />
        <path
          d={`M${-rKnee},0 L${rKnee},0 L${rAnkle},${shinLen} C${rAnkle},${shinLen + 7} ${-rAnkle},${shinLen + 7} ${-rAnkle},${shinLen} Z`}
          fill={useBareShin || isCropped ? skin : pantsColor}
        />
        <circle cx={0} cy={0} r={rKnee} fill={useBareShin ? skin : pantsColor} />

        {/* Đánh khối ửng hồng đầu gối cho chân váy / quần short cực xinh */}
        {useBareShin && (
          <ellipse cx={0} cy={4} rx={rKnee * 0.58} ry={4.5} fill={art.blushColor} opacity={0.28} />
        )}

        {/* Quần lửng Capri / Culottes che 58% cẳng chân */}
        {isCropped && (
          <path
            d={`M${-rKneePants - 1},-2 L${rKneePants + 1},-2 L${rKneePants},${shinLen * 0.58} L${-rKneePants},${shinLen * 0.58} Z`}
            fill={pantsColor}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        )}

        {/* Chi tiết đặc trưng trên ống quần dài */}
        {!useBareShin && !isCropped && (
          <g>
            <line
              x1={side * (rKnee - 4.5)}
              y1={8}
              x2={side * (rAnkle - 4)}
              y2={shinLen - 8}
              stroke={pantsDark}
              strokeWidth={4.5 * lt}
              strokeLinecap="round"
              opacity={0.46}
            />
            {bottomStyle === 'slimJeans' && (
              <line x1={side * (rKnee - 2)} y1={4} x2={side * (rAnkle - 2)} y2={shinLen - 4} stroke="#f59e0b" strokeWidth={1.8} strokeDasharray="4 3" opacity={0.85} />
            )}
            {bottomStyle === 'cuffedJeans' && (
              <rect
                x={-rAnkle - 2}
                y={shinLen - 15}
                width={(rAnkle + 2) * 2}
                height={13}
                rx={3}
                fill={shade(pantsColor, 48)}
                stroke={out}
                strokeWidth={sw * 0.8}
              />
            )}
            {bottomStyle === 'joggerTrack' && (
              <g>
                <line x1={side * (rKnee - 3)} y1={2} x2={side * (rAnkle - 3)} y2={shinLen - 12} stroke="#ffffff" strokeWidth={3.4} opacity={0.9} />
                <rect x={-rAnkle} y={shinLen - 12} width={rAnkle * 2} height={11} rx={4} fill={pantsDark} stroke={out} strokeWidth={2.4} />
              </g>
            )}
            {(bottomStyle === 'pajamaPants' || bottomStyle === 'stripedSlacks') && (
              <line x1={0} y1={4} x2={0} y2={shinLen - 4} stroke="#ffffff" strokeWidth={2.4} opacity={0.55} />
            )}
          </g>
        )}

        {useBareShin && (
          <line
            x1={side * (rKnee - 4)}
            y1={8}
            x2={side * (rAnkle - 4)}
            y2={shinLen - 8}
            stroke={skinDark}
            strokeWidth={4 * lt}
            strokeLinecap="round"
            opacity={0.38}
          />
        )}

        <FootwearView
          shoeStyle={shoeStyle}
          shoesColor={shoesColor}
          skin={skin}
          profileAmt={profileAmt}
          dirSign={dirSign}
          toeRot={toeRot}
          shoeScale={shoeScale}
          ankleDeg={leg.ankle}
          shinLen={shinLen}
          art={art}
        />
      </g>

      {/* ĐÙI */}
      {isShorts ? (
        <g>
          {/* Phần đùi dưới lộ da */}
          <path
            d={`M${-rTopSkin},0 L${rTopSkin},0 L${rKneeSkin},${thighLen} C${rKneeSkin},${thighLen + 7} ${-rKneeSkin},${thighLen + 7} ${-rKneeSkin},${thighLen} Z`}
            fill={skin}
          />
          {/* Ống quần short che 62% trên đùi */}
          {bottomStyle === 'kidBloomers' ? (
            <ellipse cx={0} cy={thighLen * 0.34} rx={rTopPants + 6} ry={thighLen * 0.38} fill={pantsColor} stroke={out} strokeWidth={sw} />
          ) : (
            <path
              d={`M${-rTopPants - 1},-4 L${rTopPants + 1},-4 L${rTopPants + 2},${thighLen * 0.62} L${-rTopPants - 2},${thighLen * 0.62} Z`}
              fill={pantsColor}
              stroke={out}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          )}
          {bottomStyle === 'sportShorts' && (
            <line x1={-rTopPants - 1} y1={thighLen * 0.56} x2={rTopPants + 1} y2={thighLen * 0.56} stroke="#ffffff" strokeWidth={3.5} />
          )}
          {bottomStyle === 'denimShorts' && (
            <line x1={-rTopPants} y1={thighLen * 0.62} x2={rTopPants} y2={thighLen * 0.62} stroke="#e2e8f0" strokeWidth={3.2} strokeDasharray="3 3" />
          )}
        </g>
      ) : (
        <g>
          <path
            d={`M${-rTop},0 C${-rTop},-12 ${rTop},-12 ${rTop},0 L${rKnee},${thighLen} C${rKnee},${thighLen + 7} ${-rKnee},${thighLen + 7} ${-rKnee},${thighLen} Z`}
            fill={skirtMode ? skin : pantsColor}
          />
          <line
            x1={side * (rTop - 4.5)}
            y1={6}
            x2={side * (rKnee - 4.5)}
            y2={thighLen - 6}
            stroke={skirtMode ? skinDark : pantsDark}
            strokeWidth={4.5 * lt}
            strokeLinecap="round"
            opacity={0.44}
          />
          {bottomStyle === 'cargoPants' && (
            <rect
              x={side > 0 ? rTop * 0.15 : -rTop * 0.95}
              y={thighLen * 0.34}
              width={rTop * 0.82}
              height={thighLen * 0.38}
              rx={4}
              fill={shade(pantsColor, -12)}
              stroke={out}
              strokeWidth={2.5}
            />
          )}
          {(bottomStyle === 'pajamaPants' || bottomStyle === 'stripedSlacks') && !skirtMode && (
            <line x1={0} y1={4} x2={0} y2={thighLen - 4} stroke="#ffffff" strokeWidth={2.4} opacity={0.55} />
          )}
        </g>
      )}
    </g>
  );
};

// ==================== 3. VÙNG HÔNG: 10 CHÂN VÁY & CẠP QUẦN LIỀN MẠCH ====================
export const PelvisBottomView: React.FC<{
  skel: SkeletonProfile;
  bottomStyle: BottomStyle;
  legacyBottom?: 'skirt' | 'pants';
  female: boolean;
  pantsColor: string;
  torsoCx: number;
  hipHalf: number;
  skirtFlare: number;
  bt: number;
  art: ArtStyleConfig;
}> = ({
  skel,
  bottomStyle,
  legacyBottom,
  female,
  pantsColor,
  torsoCx,
  hipHalf,
  skirtFlare,
  bt,
  art,
}) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const isChild = skel.bodyType === 'child';
  const skirtMode = isSkirtBottom(bottomStyle, legacyBottom, female);
  const topY = skel.pelvisY - 14;
  const darkP = shade(pantsColor, -24);
  const lightP = shade(pantsColor, 32);

  if (skirtMode) {
    const baseLen =
      bottomStyle === 'midiSkirt'
        ? isChild ? 86 : 118
        : bottomStyle === 'pencilSkirt'
          ? isChild ? 68 : 96
          : isChild ? 56 : 78;
    const botY = skel.pelvisY + baseLen;
    const flare =
      bottomStyle === 'pencilSkirt'
        ? 4 + skirtFlare * 0.3
        : bottomStyle === 'alineSkirt' || bottomStyle === 'denimSkirt'
          ? (isChild ? 16 : 22) + skirtFlare * 0.7
          : (isChild ? 22 : 30) + skirtFlare;

    if (bottomStyle === 'tieredRuffleSkirt') {
      const midY = (topY + botY) * 0.52;
      return (
        <g stroke={out} strokeWidth={sw} strokeLinejoin="round">
          <path
            d={`M${torsoCx - hipHalf},${midY - 6} L${torsoCx + hipHalf},${midY - 6} L${torsoCx + hipHalf + flare},${botY} C${torsoCx + 30},${botY + 14} ${torsoCx - 30},${botY + 14} ${torsoCx - hipHalf - flare},${botY} Z`}
            fill={pantsColor}
          />
          <path
            d={`M${torsoCx - hipHalf + 2},${topY} L${torsoCx + hipHalf - 2},${topY} L${torsoCx + hipHalf + flare * 0.55},${midY + 4} C${torsoCx + 24},${midY + 12} ${torsoCx - 24},${midY + 12} ${torsoCx - hipHalf - flare * 0.55},${midY + 4} Z`}
            fill={shade(pantsColor, 10)}
          />
        </g>
      );
    }

    return (
      <g>
        <path
          d={`M${torsoCx - hipHalf + 2},${topY} L${torsoCx + hipHalf - 2},${topY} L${torsoCx + hipHalf + flare},${botY} C${torsoCx + 34},${botY + 12} ${torsoCx - 34},${botY + 12} ${torsoCx - hipHalf - flare},${botY} Z`}
          fill={pantsColor}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {/* Các nếp gấp / đường sọc đặc trưng từng loại váy */}
        {(bottomStyle === 'pleatedSkirt' || bottomStyle === 'tennisSkirt') && (
          <path
            d={`M${torsoCx - 26},${topY + 10} L${torsoCx - 38 - skirtFlare * 0.35},${botY + 4} M${torsoCx},${topY + 12} L${torsoCx + bt * 5},${botY + 7} M${torsoCx + 26},${topY + 10} L${torsoCx + 38 + skirtFlare * 0.35},${botY + 4}`}
            stroke={darkP}
            strokeWidth={3.1}
            opacity={0.72}
          />
        )}
        {bottomStyle === 'tennisSkirt' && (
          <path
            d={`M${torsoCx - hipHalf - flare + 5},${botY - 8} Q${torsoCx},${botY + 4} ${torsoCx + hipHalf + flare - 5},${botY - 8}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={5}
          />
        )}
        {bottomStyle === 'plaidSkirt' && (
          <g stroke={lightP} strokeWidth={2.6} opacity={0.6}>
            <line x1={torsoCx - hipHalf - flare * 0.5} y1={(topY + botY) * 0.5} x2={torsoCx + hipHalf + flare * 0.5} y2={(topY + botY) * 0.5} />
            <line x1={torsoCx - hipHalf - flare * 0.8} y1={botY - 14} x2={torsoCx + hipHalf + flare * 0.8} y2={botY - 14} />
            <line x1={torsoCx - 18} y1={topY + 4} x2={torsoCx - 26} y2={botY + 4} />
            <line x1={torsoCx + 18} y1={topY + 4} x2={torsoCx + 26} y2={botY + 4} />
          </g>
        )}
        {bottomStyle === 'denimSkirt' && (
          <g>
            <line x1={torsoCx} y1={topY + 4} x2={torsoCx} y2={botY + 6} stroke="#f59e0b" strokeWidth={2.2} strokeDasharray="4 3" />
            {[0.25, 0.52, 0.78].map((r, i) => (
              <circle key={i} cx={torsoCx + 7} cy={topY + (botY - topY) * r} r={3.2} fill="#fbbf24" stroke={out} strokeWidth={1.6} />
            ))}
          </g>
        )}
        {bottomStyle === 'wrapSkirt' && (
          <g>
            <line x1={torsoCx + 16} y1={topY + 2} x2={torsoCx - 10} y2={botY + 6} stroke={out} strokeWidth={3} />
            <circle cx={torsoCx + 16} cy={topY + 12} r={4.5} fill="#fbbf24" stroke={out} strokeWidth={2} />
          </g>
        )}
      </g>
    );
  }

  // Đáy quần giải phẫu tự nhiên nối 2 ống đùi mượt mà
  const crotchY = skel.pelvisY + (isChild ? 20 : 25);
  const wHalf = hipHalf + 1;
  return (
    <g>
      <path
        d={`M${torsoCx - wHalf},${topY} L${torsoCx + wHalf},${topY} C${torsoCx + wHalf + 3},${topY + 18} ${torsoCx + wHalf},${crotchY} ${torsoCx + 20},${crotchY + 3} Q${torsoCx},${crotchY - 3} ${torsoCx - 20},${crotchY + 3} C${torsoCx - wHalf},${crotchY} ${torsoCx - wHalf - 3},${topY + 18} ${torsoCx - wHalf},${topY} Z`}
        fill={pantsColor}
        stroke={out}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Đường khóa quần & túi chéo tinh tế */}
      <line x1={torsoCx} y1={topY + 4} x2={torsoCx} y2={crotchY - 6} stroke={darkP} strokeWidth={2.4} strokeLinecap="round" />
      <path
        d={`M${torsoCx - wHalf + 6},${topY + 6} Q${torsoCx - wHalf + 18},${topY + 18} ${torsoCx - wHalf + 4},${topY + 22} M${torsoCx + wHalf - 6},${topY + 6} Q${torsoCx + wHalf - 18},${topY + 18} ${torsoCx + wHalf - 4},${topY + 22}`}
        fill="none"
        stroke={darkP}
        strokeWidth={2.2}
        opacity={0.75}
      />
      {/* Thắt lưng da mặt khóa kim loại cho quần tây / kaki / jean */}
      {(bottomStyle === 'chinosBelt' || bottomStyle === 'tailoredSlacks' || bottomStyle === 'slimJeans' || bottomStyle === 'straightPants') && (
        <g>
          <rect x={torsoCx - wHalf} y={topY} width={wHalf * 2} height={9} rx={3} fill="#3b261d" stroke={out} strokeWidth={2.4} />
          <rect x={torsoCx - 8} y={topY - 1} width={16} height={11} rx={2.5} fill="#fbbf24" stroke={out} strokeWidth={2} />
        </g>
      )}
      {bottomStyle === 'sweatpantsCozy' && (
        <g stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round">
          <path d={`M${torsoCx - 6},${topY + 3} Q${torsoCx - 11},${topY + 11} ${torsoCx - 8},${topY + 16}`} fill="none" />
          <path d={`M${torsoCx + 6},${topY + 3} Q${torsoCx + 11},${topY + 11} ${torsoCx + 8},${topY + 16}`} fill="none" />
        </g>
      )}
    </g>
  );
};

// ==================== 4. 30 KIỂU ÁO THÂN TRÊN & PHỤ KIỆN CỔ/NGỰC ====================
export const TorsoClothingView: React.FC<{
  skel: SkeletonProfile;
  topStyle: TopStyle;
  shirt: string;
  accent: string;
  pantsColor: string;
  skin: string;
  accessory: AccessoryStyle;
  torsoCx: number;
  collarCx: number;
  shHalf: number;
  waistHalf: number;
  hipHalf: number;
  bt: number;
  art: ArtStyleConfig;
}> = ({
  skel,
  topStyle,
  shirt,
  accent,
  pantsColor,
  skin,
  accessory,
  torsoCx,
  collarCx,
  shHalf,
  waistHalf,
  hipHalf,
  bt,
  art,
}) => {
  const out = art.lineColor;
  const sw = art.lineWeight;
  const shirtD = shade(shirt, -26);
  const skinShade = shade(skin, -24);

  const topY = skel.neckBaseY - 2;
  const shTopY = skel.shoulderY - 11 - skel.trapSlope * 5;
  const armpitY = skel.shoulderY + 34 * skel.limbThickness;
  const waistY = skel.landmarks.waistY - 10;
  const isCrop = topStyle === 'cropTee';
  const hemY = isCrop ? waistY + 4 : skel.pelvisY + 8;

  // Độ phồng bụng tròn thực tế cho dáng béo / mũm mĩm / bụng bia
  const bellyExtra = Math.max(0, skel.bellyBulge) * 18;
  const wHalfActual = waistHalf + bellyExtra * 0.7;

  const neckHalf = skel.bodyType === 'male' ? 21 : skel.bodyType === 'child' ? 15 : 17;

  const baseTorsoPath = `M${torsoCx - shHalf + 8},${shTopY} C${torsoCx - shHalf * 0.62},${topY - 6} ${collarCx - 22},${topY - 8} ${collarCx},${topY - 6} C${collarCx + 22},${topY - 8} ${torsoCx + shHalf * 0.62},${topY - 6} ${torsoCx + shHalf - 8},${shTopY} C${torsoCx + shHalf + 4},${shTopY + 7} ${torsoCx + shHalf + 5},${shTopY + 24} ${torsoCx + shHalf},${armpitY} Q${torsoCx + wHalfActual + bellyExtra * 0.45},${(armpitY + hemY) * 0.54} ${torsoCx + hipHalf},${hemY} C${torsoCx + 24},${hemY + (isCrop ? 3 : 10)} ${torsoCx - 24},${hemY + (isCrop ? 3 : 10)} ${torsoCx - hipHalf},${hemY} Q${torsoCx - wHalfActual - bellyExtra * 0.45},${(armpitY + hemY) * 0.54} ${torsoCx - shHalf},${armpitY} C${torsoCx - shHalf - 5},${shTopY + 24} ${torsoCx - shHalf - 4},${shTopY + 7} ${torsoCx - shHalf + 8},${shTopY} Z`;

  const isBareShoulder = topStyle === 'offShoulder' || topStyle === 'spaWrap' || topStyle === 'tankSport';
  const coatFill = topStyle === 'doctorCoat' ? '#f8fafc' : shirt;
  const innerFill =
    topStyle === 'doctorCoat'
      ? shirt
      : topStyle === 'sweaterVest' || topStyle === 'blazerOffice'
        ? '#ffffff'
        : accent;

  return (
    <g>
      {/* Mũ trùm sau gáy của áo Hoodie */}
      {(topStyle === 'hoodie' || topStyle === 'zipHoodie') && (
        <ellipse
          cx={collarCx}
          cy={topY - 2}
          rx={neckHalf + 26}
          ry={18}
          fill={shade(shirt, -18)}
          stroke={out}
          strokeWidth={sw}
        />
      )}

      {/* Nếu áo Croptop -> vẽ phần eo da thon gọn có rốn nhỏ dưới gấu áo */}
      {isCrop && (
        <g>
          <path
            d={`M${torsoCx - waistHalf + 2},${hemY - 6} L${torsoCx + waistHalf - 2},${hemY - 6} L${torsoCx + hipHalf - 2},${skel.pelvisY + 4} L${torsoCx - hipHalf + 2},${skel.pelvisY + 4} Z`}
            fill={skin}
            stroke={out}
            strokeWidth={sw}
          />
          <ellipse cx={torsoCx} cy={(hemY + skel.pelvisY) * 0.52} rx={2.2} ry={3.2} fill={skinShade} />
        </g>
      )}

      {/* Nếu áo trễ vai / áo quây / áo ba lỗ -> vẽ nền bờ vai trần + xương quai xanh */}
      {isBareShoulder && (
        <g>
          <path d={baseTorsoPath} fill={skin} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
          <path
            d={`M${collarCx - 34},${topY + 14} Q${collarCx - 16},${topY + 20} ${collarCx - 6},${topY + 15} M${collarCx + 34},${topY + 14} Q${collarCx + 16},${topY + 20} ${collarCx + 6},${topY + 15}`}
            fill="none"
            stroke={skinShade}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Thân áo chính */}
      {topStyle === 'offShoulder' || topStyle === 'spaWrap' ? (
        <g>
          <path
            d={`M${torsoCx - shHalf},${armpitY - 14} Q${torsoCx},${armpitY - 22} ${torsoCx + shHalf},${armpitY - 14} Q${torsoCx + wHalfActual},${waistY} ${torsoCx + hipHalf},${hemY} Q${torsoCx},${hemY + 10} ${torsoCx - hipHalf},${hemY} Q${torsoCx - wHalfActual},${waistY} ${torsoCx - shHalf},${armpitY - 14} Z`}
            fill={shirt}
            stroke={out}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Bèo gập ngang ngực đặc trưng của áo trễ vai */}
          <path
            d={`M${torsoCx - shHalf - 4},${armpitY - 16} Q${torsoCx},${armpitY - 24} ${torsoCx + shHalf + 4},${armpitY - 16} L${torsoCx + shHalf + 2},${armpitY - 2} Q${torsoCx},${armpitY - 10} ${torsoCx - shHalf - 2},${armpitY - 2} Z`}
            fill={shade(shirt, 18)}
            stroke={out}
            strokeWidth={sw * 0.85}
            strokeLinejoin="round"
          />
        </g>
      ) : topStyle === 'tankSport' ? (
        <path
          d={`M${collarCx - 34},${shTopY + 2} L${collarCx - 22},${shTopY + 2} C${collarCx - 14},${topY + 28} ${collarCx + 14},${topY + 28} ${collarCx + 22},${shTopY + 2} L${collarCx + 34},${shTopY + 2} C${collarCx + 36},${armpitY - 8} ${torsoCx + shHalf - 6},${armpitY} ${torsoCx + shHalf - 4},${armpitY + 6} L${torsoCx + wHalfActual},${waistY} L${torsoCx + hipHalf},${hemY} Q${torsoCx},${hemY + 8} ${torsoCx - hipHalf},${hemY} L${torsoCx - wHalfActual},${waistY} L${torsoCx - shHalf + 4},${armpitY + 6} C${torsoCx - shHalf + 6},${armpitY} ${collarCx - 36},${armpitY - 8} ${collarCx - 34},${shTopY + 2} Z`}
          fill={shirt}
          stroke={out}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      ) : (
        <path d={baseTorsoPath} fill={coatFill} stroke={out} strokeWidth={sw} strokeLinejoin="round" />
      )}

      {/* Đánh bóng cel-shading cạnh sườn phải tạo khối 2.5D */}
      <path
        d={`M${torsoCx + shHalf - 16},${armpitY - 14} Q${torsoCx + wHalfActual - 4},${waistY} ${torsoCx + hipHalf - 6},${hemY - 3} L${torsoCx + hipHalf},${hemY} Q${torsoCx + wHalfActual + bellyExtra * 0.4},${waistY} ${torsoCx + shHalf},${armpitY} Z`}
        fill={topStyle === 'doctorCoat' ? '#cbd5e1' : shirtD}
        opacity={0.46}
      />

      {/* Khối cơ ngực săn chắc cho dáng Cơ bắp / Lực sĩ hoặc đường bụng tròn cho dáng Béo */}
      {skel.muscleTone > 0.55 && topStyle !== 'doctorCoat' && topStyle !== 'blazerOffice' && topStyle !== 'hoodie' && (
        <g stroke={shirtD} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.55}>
          <path d={`M${torsoCx - shHalf * 0.58},${armpitY + 4} Q${torsoCx - 16},${armpitY + 16} ${torsoCx - 4},${armpitY + 4}`} />
          <path d={`M${torsoCx + shHalf * 0.58},${armpitY + 4} Q${torsoCx + 16},${armpitY + 16} ${torsoCx + 4},${armpitY + 4}`} />
          {skel.muscleTone > 0.8 && (
            <line x1={torsoCx} y1={armpitY + 6} x2={torsoCx} y2={waistY - 8} strokeWidth={2.2} opacity={0.65} />
          )}
        </g>
      )}
      {skel.bellyBulge > 0.42 && (
        <path
          d={`M${torsoCx - wHalfActual * 0.58},${hemY - 14} Q${torsoCx},${hemY + 4} ${torsoCx + wHalfActual * 0.58},${hemY - 14}`}
          fill="none"
          stroke={shirtD}
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.48}
        />
      )}
      {skel.bustCurve > 0.6 && skel.bodyType === 'female' && (
        <path
          d={`M${torsoCx - 28},${armpitY + 14} Q${torsoCx - 14},${armpitY + 23} ${torsoCx - 3},${armpitY + 16} M${torsoCx + 28},${armpitY + 14} Q${torsoCx + 14},${armpitY + 23} ${torsoCx + 3},${armpitY + 16}`}
          fill="none"
          stroke={shirtD}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.44}
        />
      )}

      {/* Hõm cổ da tự nhiên (trừ cổ lọ turtleneck) */}
      {topStyle !== 'turtleneck' && !isBareShoulder && (
        <g>
          <path
            d={
              topStyle === 'vneckKnit' || topStyle === 'sweaterVest' || topStyle === 'blazerOffice' || topStyle === 'doctorCoat' || topStyle === 'cardigan'
                ? `M${collarCx - neckHalf - 4},${topY - 4} L${collarCx},${topY + 28} L${collarCx + neckHalf + 4},${topY - 4} Z`
                : topStyle === 'squareNeckPuff'
                  ? `M${collarCx - 26},${topY - 3} L${collarCx - 24},${topY + 22} L${collarCx + 24},${topY + 22} L${collarCx + 26},${topY - 3} Z`
                  : `M${collarCx - neckHalf - 5},${topY - 4} C${collarCx - 14},${topY + 17} ${collarCx + 14},${topY + 17} ${collarCx + neckHalf + 5},${topY - 4} Z`
            }
            fill={skin}
            stroke={out}
            strokeWidth={sw * 0.92}
            strokeLinejoin="round"
          />
          {skel.bellyBulge < -0.1 && (
            <path
              d={`M${collarCx - 16},${topY + 9} L${collarCx - 5},${topY + 12} M${collarCx + 16},${topY + 9} L${collarCx + 5},${topY + 12}`}
              stroke={skinShade}
              strokeWidth={2}
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* CHI TIẾT RIÊNG CỦA 30 KIỂU ÁO */}
      {topStyle === 'turtleneck' && (
        <rect
          x={collarCx - neckHalf - 4}
          y={topY - 18}
          width={(neckHalf + 4) * 2}
          height={24}
          rx={6}
          fill={shade(shirt, -10)}
          stroke={out}
          strokeWidth={sw}
        />
      )}

      {topStyle === 'tshirtRinger' && (
        <path
          d={`M${collarCx - neckHalf - 6},${topY - 3} C${collarCx - 14},${topY + 19} ${collarCx + 14},${topY + 19} ${collarCx + neckHalf + 6},${topY - 3}`}
          fill="none"
          stroke={accent}
          strokeWidth={6}
          strokeLinecap="round"
        />
      )}

      {topStyle === 'tshirtGraphic' && (
        <g transform={`translate(${torsoCx}, ${armpitY + 24})`}>
          <polygon
            points="0,-20 6,-6 21,-6 9,3 14,18 0,9 -14,18 -9,3 -21,-6 -6,-6"
            fill={accent}
            stroke={out}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
        </g>
      )}

      {topStyle === 'stripedBreton' && (
        <g stroke={accent} strokeWidth={8} strokeLinecap="round" opacity={0.9}>
          {[0.28, 0.48, 0.68, 0.86].map((r, i) => {
            const sy = topY + (hemY - topY) * r;
            const hw = waistHalf + 4;
            return <line key={i} x1={torsoCx - hw} y1={sy} x2={torsoCx + hw} y2={sy} />;
          })}
        </g>
      )}

      {(topStyle === 'poloShirt' || topStyle === 'buttonShirt' || topStyle === 'officeTie') && (
        <g stroke={out} strokeWidth={sw * 0.85} strokeLinejoin="round">
          <polygon
            points={`${collarCx - neckHalf - 6},${topY - 4} ${collarCx - 28},${topY + 18} ${collarCx - 4},${topY + 12}`}
            fill={topStyle === 'officeTie' ? '#ffffff' : shade(shirt, 18)}
          />
          <polygon
            points={`${collarCx + neckHalf + 6},${topY - 4} ${collarCx + 28},${topY + 18} ${collarCx + 4},${topY + 12}`}
            fill={topStyle === 'officeTie' ? '#ffffff' : shade(shirt, 18)}
          />
          {topStyle === 'poloShirt' && (
            <rect x={collarCx - 5} y={topY + 12} width={10} height={32} rx={3} fill={shade(shirt, -14)} />
          )}
          {topStyle === 'buttonShirt' && (
            <g>
              <line x1={torsoCx} y1={topY + 12} x2={torsoCx} y2={hemY + 4} stroke={out} strokeWidth={2.6} />
              <rect x={torsoCx + 16} y={armpitY + 4} width={22} height={24} rx={3} fill={shade(shirt, -10)} stroke={out} strokeWidth={2.2} />
            </g>
          )}
          {topStyle === 'officeTie' && (
            <polygon
              points={`${collarCx - 6},${topY + 13} ${collarCx + 6},${topY + 13} ${collarCx + 10},${waistY - 6} ${collarCx},${waistY + 10} ${collarCx - 10},${waistY - 6}`}
              fill={accent === '#ffffff' ? '#e11d48' : accent}
            />
          )}
        </g>
      )}

      {topStyle === 'blouseBow' && (
        <g transform={`translate(${collarCx},${topY + 18})`} stroke={out} strokeWidth={2.6} fill={accent}>
          <path d="M0,0 C-22,-14 -28,10 -6,10 Z M0,0 C22,-14 28,10 6,10 Z" />
          <path d="M-3,6 L-12,34 L-2,30 Z M3,6 L12,34 L2,30 Z" />
          <circle cx={0} cy={3} r={5.5} />
        </g>
      )}

      {topStyle === 'sailorCollar' && (
        <g stroke={out} strokeWidth={sw * 0.85} strokeLinejoin="round">
          <polygon
            points={`${collarCx - 38},${shTopY + 2} ${collarCx + 38},${shTopY + 2} ${collarCx},${armpitY + 16}`}
            fill={accent === shirt ? '#1d3557' : accent}
          />
          <polygon points={`${collarCx - 12},${armpitY + 12} ${collarCx + 12},${armpitY + 12} ${collarCx},${armpitY + 38}`} fill="#e11d48" />
        </g>
      )}

      {topStyle === 'hoodie' && (
        <g>
          <path d={`M${collarCx - 9},${topY + 12} l-3,32 M${collarCx + 9},${topY + 12} l3,32`} stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" />
          <path
            d={`M${torsoCx - 36},${hemY - 4} L${torsoCx - 26},${waistY - 4} L${torsoCx + 26},${waistY - 4} L${torsoCx + 36},${hemY - 4} Z`}
            fill={shirtD}
            stroke={out}
            strokeWidth={2.4}
            opacity={0.75}
          />
        </g>
      )}

      {(topStyle === 'zipHoodie' || topStyle === 'cardigan' || topStyle === 'varsityJacket' || topStyle === 'denimJacket') && (
        <g>
          {/* Phần áo thun trắng sáng bên trong khóa áo mở */}
          <path
            d={`M${collarCx - 16},${topY + 10} L${collarCx + 16},${topY + 10} L${torsoCx + 18},${hemY + 5} L${torsoCx - 18},${hemY + 5} Z`}
            fill={innerFill}
            stroke={out}
            strokeWidth={2.8}
          />
          {topStyle === 'varsityJacket' && (
            <text x={torsoCx - 30} y={armpitY + 24} fontSize={22} fontWeight={900} fill={accent} stroke={out} strokeWidth={1.5}>
              A
            </text>
          )}
        </g>
      )}

      {(topStyle === 'blazerOffice' || topStyle === 'doctorCoat') && (
        <g stroke={out} strokeWidth={sw * 0.85} strokeLinejoin="round">
          {/* Áo trong lịch sự */}
          <polygon
            points={`${collarCx - 16},${topY + 8} ${collarCx + 16},${topY + 8} ${torsoCx + 14},${hemY + 6} ${torsoCx - 14},${hemY + 6}`}
            fill={innerFill}
          />
          {/* Hai ve áo Vest / Blouse */}
          <polygon
            points={`${collarCx - neckHalf - 4},${topY - 4} ${collarCx - 34},${armpitY - 2} ${torsoCx - 14},${waistY - 2} ${collarCx - 15},${topY + 14}`}
            fill={topStyle === 'doctorCoat' ? '#f1f5f9' : shade(shirt, 14)}
          />
          <polygon
            points={`${collarCx + neckHalf + 4},${topY - 4} ${collarCx + 34},${armpitY - 2} ${torsoCx + 14},${waistY - 2} ${collarCx + 15},${topY + 14}`}
            fill={topStyle === 'doctorCoat' ? '#f1f5f9' : shade(shirt, 14)}
          />
          {topStyle === 'doctorCoat' && (
            <g transform={`translate(${torsoCx + 28}, ${armpitY + 12})`}>
              <rect x={-12} y={-8} width={24} height={24} rx={4} fill="#ffffff" stroke={out} strokeWidth={2.2} />
              <path d="M-5,4 L5,4 M0,-1 L0,9" stroke="#ef4444" strokeWidth={3.2} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {topStyle === 'jerseySport' && (
        <g>
          <path d={`M${collarCx - neckHalf - 5},${topY - 3} C${collarCx - 12},${topY + 17} ${collarCx + 12},${topY + 17} ${collarCx + neckHalf + 5},${topY - 3}`} fill="none" stroke={accent} strokeWidth={5.5} />
          <text x={torsoCx} y={armpitY + 34} textAnchor="middle" fontSize={34} fontWeight={900} fill={accent} stroke={out} strokeWidth={2}>
            10
          </text>
        </g>
      )}

      {topStyle === 'overallsTop' && (
        <g fill={pantsColor} stroke={out} strokeWidth={sw * 0.85}>
          <rect x={torsoCx - 34} y={shTopY + 2} width={14} height={waistY - shTopY} rx={4} />
          <rect x={torsoCx + 20} y={shTopY + 2} width={14} height={waistY - shTopY} rx={4} />
          <path
            d={`M${torsoCx - 38},${armpitY + 10} L${torsoCx + 38},${armpitY + 10} L${torsoCx + hipHalf - 4},${hemY + 4} L${torsoCx - hipHalf + 4},${hemY + 4} Z`}
          />
          <circle cx={torsoCx - 27} cy={armpitY + 16} r={4} fill="#fbbf24" />
          <circle cx={torsoCx + 27} cy={armpitY + 16} r={4} fill="#fbbf24" />
        </g>
      )}

      {topStyle === 'apronHome' && (
        <g fill="#fffbeb" stroke={out} strokeWidth={sw * 0.85}>
          <path d={`M${torsoCx - 28},${armpitY + 4} L${torsoCx + 28},${armpitY + 4} L${torsoCx + 42},${hemY + 8} L${torsoCx - 42},${hemY + 8} Z`} />
          <path d={`M${torsoCx - 24},${shTopY + 4} L${torsoCx - 24},${armpitY + 6} M${torsoCx + 24},${shTopY + 4} L${torsoCx + 24},${armpitY + 6}`} strokeWidth={5} />
        </g>
      )}

      {topStyle === 'peplumWaist' && (
        <g>
          <rect x={torsoCx - wHalfActual} y={waistY - 8} width={wHalfActual * 2} height={9} rx={4} fill={accent} stroke={out} strokeWidth={2.2} />
        </g>
      )}

      {topStyle === 'traditionalStand' && (
        <g stroke={out} strokeWidth={2.8} fill="none">
          <rect x={collarCx - neckHalf - 2} y={topY - 10} width={(neckHalf + 2) * 2} height={14} rx={4} fill={accent} />
          <path d={`M${collarCx},${topY + 4} Q${torsoCx + 26},${topY + 22} ${torsoCx + 34},${armpitY + 12}`} stroke={accent} strokeWidth={3.5} />
        </g>
      )}

      {/* ==================== PHỤ KIỆN ĐEO CỔ / NGỰC / VAI ==================== */}
      {accessory === 'chokerRibbon' && (
        <g>
          <rect x={collarCx - neckHalf - 1} y={topY - 12} width={(neckHalf + 1) * 2} height={7} rx={3} fill="#1e1b24" />
          <circle cx={collarCx} cy={topY - 8} r={4.5} fill="#ff4d6d" stroke={out} strokeWidth={1.6} />
        </g>
      )}
      {accessory === 'pendantNecklace' && (
        <g>
          <path d={`M${collarCx - 16},${topY - 2} Q${collarCx},${topY + 22} ${collarCx + 16},${topY - 2}`} fill="none" stroke="#fbbf24" strokeWidth={2.4} />
          <polygon points={`${collarCx},${topY + 10} ${collarCx + 5},${topY + 17} ${collarCx},${topY + 24} ${collarCx - 5},${topY + 17}`} fill="#38bdf8" stroke={out} strokeWidth={1.5} />
        </g>
      )}
      {accessory === 'pearlNecklace' && (
        <g fill="#fffdf7" stroke={out} strokeWidth={1.6}>
          {[-18, -11, -4, 4, 11, 18].map((dx, i) => (
            <circle key={i} cx={collarCx + dx} cy={topY + 4 + (18 - Math.abs(dx)) * 0.45} r={4.2} />
          ))}
        </g>
      )}
      {accessory === 'silkScarf' && (
        <g stroke={out} strokeWidth={2.5} fill={accent === shirt ? '#fb7185' : accent}>
          <path d={`M${collarCx - 24},${topY - 4} Q${collarCx},${topY + 14} ${collarCx + 24},${topY - 4} L${collarCx + 18},${topY + 12} Q${collarCx},${topY + 22} ${collarCx - 18},${topY + 12} Z`} />
          <polygon points={`${collarCx + 8},${topY + 12} ${collarCx + 24},${topY + 38} ${collarCx + 6},${topY + 34}`} />
        </g>
      )}
      {accessory === 'neckHeadphones' && (
        <g stroke={out} strokeWidth={3}>
          <path d={`M${collarCx - 30},${topY} C${collarCx - 34},${topY + 22} ${collarCx + 34},${topY + 22} ${collarCx + 30},${topY}`} fill="none" stroke="#334155" strokeWidth={6} />
          <ellipse cx={collarCx - 26} cy={topY + 12} rx={12} ry={15} transform={`rotate(-18 ${collarCx - 26} ${topY + 12})`} fill={accent} />
          <ellipse cx={collarCx + 26} cy={topY + 12} rx={12} ry={15} transform={`rotate(18 ${collarCx + 26} ${topY + 12})`} fill={accent} />
        </g>
      )}
      {accessory === 'stethoscope' && (
        <g fill="none">
          <path
            d={`M${collarCx - 24},${topY - 2} C${collarCx - 34},${armpitY + 18} ${collarCx - 12},${armpitY + 36} ${collarCx - 18},${armpitY + 52}`}
            stroke="#334155"
            strokeWidth={5.2}
            strokeLinecap="round"
          />
          <path
            d={`M${collarCx + 24},${topY - 2} C${collarCx + 34},${armpitY + 14} ${collarCx + 24},${armpitY + 34} ${collarCx + 24},${armpitY + 46}`}
            stroke="#334155"
            strokeWidth={5.2}
            strokeLinecap="round"
          />
          <circle cx={collarCx + 24} cy={armpitY + 50} r={10} fill="#cbd5e1" stroke={out} strokeWidth={3} />
          <circle cx={collarCx + 24} cy={armpitY + 50} r={4.5} fill="#64748b" />
        </g>
      )}
      {accessory === 'nameBadge' && (
        <g transform={`translate(${torsoCx + 26}, ${armpitY + 14})`}>
          <rect x={-16} y={-10} width={32} height={20} rx={4} fill="#ffffff" stroke={out} strokeWidth={2.4} />
          <rect x={-12} y={-6} width={24} height={5} rx={2} fill="#0284c7" />
          <line x1={-10} y1={4} x2={10} y2={4} stroke="#64748b" strokeWidth={2.4} />
        </g>
      )}
      {accessory === 'crossbodyStrap' && (
        <line
          x1={torsoCx - shHalf + 18}
          y1={shTopY + 4}
          x2={torsoCx + hipHalf - 10}
          y2={hemY}
          stroke="#292524"
          strokeWidth={9}
          strokeLinecap="round"
        />
      )}
      {accessory === 'backpackStraps' && (
        <g fill="#334155" stroke={out} strokeWidth={2.4}>
          <path d={`M${torsoCx - shHalf + 14},${shTopY + 2} Q${torsoCx - shHalf + 24},${armpitY + 8} ${torsoCx - shHalf + 6},${armpitY + 18} L${torsoCx - shHalf + 2},${armpitY + 6} Z`} />
          <path d={`M${torsoCx + shHalf - 14},${shTopY + 2} Q${torsoCx + shHalf - 24},${armpitY + 8} ${torsoCx + shHalf - 6},${armpitY + 18} L${torsoCx + shHalf - 2},${armpitY + 6} Z`} />
        </g>
      )}
    </g>
  );
};
