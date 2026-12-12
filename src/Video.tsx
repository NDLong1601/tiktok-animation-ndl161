import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character, CharacterDefs } from './characters/Character';
import { FxLayer } from './fx/Fx';
import { MotionGraphicsLayer } from './fx/MotionGraphics';
import { BenchScene } from './scenes/BenchScene';
import { SCENES, SceneDefs } from './scenes/Scenes';
import type { Shot, Spec, Timeline, VideoProps, Word } from './types';
import { H, W, clamp, ease, lerp, noEmoji, shade, springPop } from './util';

// ---------- font tiếng Việt (Be Vietnam Pro, SIL OFL) ----------
const FONT_FILES: [string, string, string][] = [];
for (const w of ['500', '800', '900']) {
  FONT_FILES.push(['BVP-Vi', w, `fonts/be-vietnam-pro-vietnamese-${w}-normal.woff2`]);
  FONT_FILES.push(['BVP-Latin', w, `fonts/be-vietnam-pro-latin-${w}-normal.woff2`]);
}
let fontsLoaded = false;
export const useFonts = () => {
  const [handle] = React.useState(() => (fontsLoaded ? null : delayRender('fonts')));
  React.useEffect(() => {
    if (!handle) return;
    Promise.all(
      FONT_FILES.map(([fam, weight, file]) =>
        new FontFace(fam, `url(${staticFile(file)})`, { weight })
          .load()
          .then((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f)),
      ),
    ).then(() => {
      fontsLoaded = true;
      continueRender(handle);
    });
  }, [handle]);
};
export const FONT = 'BVP-Vi, BVP-Latin, sans-serif';

// ---------- nhãn chữ trỏ vào đối tượng ----------
const LabelView: React.FC<{ shot: Shot; f: number }> = ({ shot, f }) => {
  const l = { ...shot.label!, text: noEmoji(shot.label!.text) };
  const p = interpolate(f, [2, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isCart = Boolean(shot.fx?.includes('cart'));
  const fs = isCart ? 60 : 76;
  const half = Math.min(W / 2 - 44, l.text.length * fs * 0.28);
  const x = Math.min(W - 44 - half, Math.max(44 + half, l.x * W));
  const y = l.y * H;
  const tx = (l.tx ?? l.x) * W;
  const ty = (l.ty ?? l.y + 0.06) * H;
  return (
    <g opacity={p}>
      {l.tx !== undefined && (
        <g>
          <line
            x1={x}
            y1={y + 20}
            x2={x + (tx - x) * p}
            y2={y + 20 + (ty - y - 20) * p}
            stroke="#111827"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <line
            x1={x}
            y1={y + 20}
            x2={x + (tx - x) * p}
            y2={y + 20 + (ty - y - 20) * p}
            stroke="#ffffff"
            strokeWidth={5}
            strokeLinecap="round"
          />
          {p > 0.8 && <circle cx={tx} cy={ty} r={9} fill="#fde047" stroke="#111827" strokeWidth={3.5} />}
        </g>
      )}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight={800}
        fontSize={fs}
        fill="#fff"
        stroke="#1f1f1f"
        strokeWidth={isCart ? 12 : 14}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {l.text}
      </text>
    </g>
  );
};

const Badge: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const p = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 ? 142 : 176;
    const a = (i / 28) * Math.PI * 2;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <g transform={`translate(825,355) scale(${p * (1 + Math.sin(f / 5) * 0.05)}) rotate(${-12 + Math.sin(f / 9) * 4})`}>
      <polygon points={pts} fill="#ff3b5c" stroke="#fff" strokeWidth={8} />
      <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={text.length > 7 ? 48 : 62} fill="#fff">
        {text}
      </text>
    </g>
  );
};

// ---------- Hiển thị Sản phẩm thật (Ưu tiên ảnh tách nền RGBA sạch + bệ đỡ tỏa sáng) ----------
const ProductView: React.FC<{ spec: Spec; project: string; shot: Shot; f: number }> = ({ spec, project, shot, f }) => {
  if (!shot.product) return null;
  const imgRel = spec.productCutout ?? spec.productImage;
  if (!imgRel) return null;

  const pr = shot.product;
  const isHero = pr.mode === 'hero' || pr.mode === 'pedestal';
  const size = (isHero ? 740 : 450) * (pr.scale ?? 1);
  const cx = (pr.x ?? 0.5) * W;
  const cy = (pr.y ?? (isHero ? 0.44 : 0.28)) * H;
  const pop = 0.68 + 0.32 * springPop(f, 30, 11, 200);
  const float = Math.sin(f / 14) * 12;
  const accent = spec.productColors?.[1] ?? '#38bdf8';
  const src = staticFile(`projects/${project}/${imgRel}`);

  if (spec.productCutout) {
    return (
      <g transform={`translate(${cx},${cy})`}>
        {isHero && (
          <g transform={`translate(0,${size * 0.44})`}>
            <ellipse cx={0} cy={18} rx={size * 0.44} ry={size * 0.11} fill={shade(accent, -50)} opacity={0.22} />
            <ellipse
              cx={0}
              cy={0}
              rx={size * 0.42}
              ry={size * 0.095}
              fill="#ffffff"
              stroke={accent}
              strokeWidth={6}
              opacity={0.92}
            />
            <ellipse cx={0} cy={-size * 0.42} rx={size * 0.48} ry={size * 0.48} fill="#ffffff" opacity={0.42} />
          </g>
        )}
        <g transform={`translate(0,${float}) scale(${pop}) rotate(${Math.sin(f / 20) * 1.8})`}>
          {!isHero && (
            <ellipse cx={0} cy={size * 0.46} rx={size * 0.34} ry={size * 0.065} fill="#0f172a" opacity={0.2} />
          )}
          <foreignObject x={-size / 2} y={-size / 2} width={size} height={size}>
            <Img
              src={src}
              style={{
                width: size,
                height: size,
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 28px rgba(15, 23, 42, 0.28))',
              }}
            />
          </foreignObject>
        </g>
      </g>
    );
  }

  return (
    <g transform={`translate(${cx},${cy + float}) scale(${pop}) rotate(${Math.sin(f / 20) * 2})`}>
      <rect
        x={-size / 2 - 14}
        y={-size / 2 - 14}
        width={size + 28}
        height={size + 28}
        rx={64}
        fill="#fff"
        style={{ filter: 'drop-shadow(0 30px 40px rgba(20,60,100,.35))' }}
      />
      <foreignObject x={-size / 2} y={-size / 2} width={size} height={size}>
        <Img src={src} style={{ width: size, height: size, objectFit: 'cover', borderRadius: 52 }} />
      </foreignObject>
    </g>
  );
};

const ShotView: React.FC<{ shot: Shot; from: number; props: VideoProps; index: number }> = ({ shot, from, props, index }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { spec, timeline, project } = props;
  const n = Math.max(1, Math.round((shot.end - shot.start) * fps));
  const t = ease(Math.min(1, f / n));
  const z = shot.camera?.zoom ?? [1, 1.06];
  const px = shot.camera?.panX ?? [0, 0];
  const py = shot.camera?.panY ?? [0, 0];

  // Nhấn nhịp (punch) ở đầu shot khi bật shot.punch
  const punchAmt = typeof shot.punch === 'number' ? shot.punch : shot.punch ? 0.06 : 0;
  const punchZoom = punchAmt && f < 11 ? punchAmt * (f < 3 ? (f + 1) / 3 : Math.exp(-(f - 2) / 3)) : 0;

  // Rung khung nhẹ (shake) ở đầu shot khi bật shot.shake
  const shakeAmt = typeof shot.shake === 'number' ? shot.shake : shot.shake ? 12 : 0;
  const shakeK = shakeAmt && f < 8 ? shakeAmt * (1 - f / 8) : 0;
  const sx = shakeK ? Math.sin(f * 2.9) * shakeK : 0;
  const sy = shakeK ? Math.cos(f * 3.7) * shakeK * 0.65 : 0;

  // Chuyển cảnh mượt nhẹ 5 frame (không dùng CSS blur nặng để giữ tốc độ render ~1 phút/video)
  const tr = index > 0 ? shot.transition ?? 'none' : 'none';
  const trU = f < 5 ? ease(f / 5) : 1;
  let trX = 0;
  let trY = 0;
  let trScale = 1;
  let trClip: string | undefined;
  if (tr === 'slideLeft' && trU < 1) trX = (1 - trU) * 260;
  else if (tr === 'slideRight' && trU < 1) trX = (1 - trU) * -260;
  else if (tr === 'pushUp' && trU < 1) trY = (1 - trU) * 180;
  else if (tr === 'zoomPop' && trU < 1) trScale = 1.12 - 0.12 * trU;
  else if (tr === 'wipeLeft' && trU < 1) trClip = `inset(0 ${Math.round((1 - trU) * 100)}% 0 0)`;

  const zoom = (z[0] + (z[1] - z[0]) * t) * interpolate(f, [0, 5], [1.04, 1], { extrapolateRight: 'clamp' }) * (1 + punchZoom) * trScale * (shakeK ? 1.02 : 1);
  const panX = px[0] + (px[1] - px[0]) * t;
  const panY = py[0] + (py[1] - py[0]) * t;
  const env = timeline.env[Math.min(timeline.env.length - 1, from + f)] ?? 0;
  const S = SCENES[shot.scene] ?? SCENES.studio;
  const cutoutUrl = spec.productCutout ? staticFile(`projects/${project}/${spec.productCutout}`) : undefined;

  const layer = (depth: number, el: React.ReactNode) => (
    <g transform={`translate(${panX * depth},${panY * depth})`}>{el}</g>
  );

  return (
    <AbsoluteFill
      style={{
        transform: trX || trY || sx || sy ? `translate(${trX + sx}px, ${trY + sy}px)` : undefined,
        clipPath: trClip,
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <SceneDefs />
        <CharacterDefs />
        <g transform={`translate(${W / 2},${H / 2}) scale(${zoom}) translate(${-W / 2},${-H / 2})`}>
          {shot.scene === 'bench' ? (
            layer(
              0.85,
              <BenchScene
                spec={spec}
                bench={shot.bench ?? { action: 'pickup' }}
                productCutoutUrl={cutoutUrl}
                f={f}
                n={n}
                tint={shot.tint}
                uid={`bench-${index}`}
              />,
            )
          ) : (
            <>
              {layer(0.35, <g filter={shot.scene === 'closeup' || shot.scene === 'studio' ? undefined : 'url(#dof)'}><S.far f={f} tint={shot.tint} /></g>)}
              {layer(0.7, <S.mid f={f} tint={shot.tint} />)}
              {layer(1, <ProductView spec={spec} project={project} shot={shot} f={f} />)}
              {layer(
                1,
                (shot.actors ?? []).map((a, i) => {
                  const def = spec.characters[a.id];
                  if (!def) return null;
                  return (
                    <Character
                      key={a.id + i}
                      def={def}
                      actor={a}
                      f={f}
                      env={env}
                      productColors={spec.productColors}
                      productCutoutUrl={cutoutUrl}
                      productAspect={spec.productAspect}
                      shotFrames={n}
                      visualStyle={spec.visualStyle}
                      characterMode={spec.characterMode}
                    />
                  );
                }),
              )}
              {layer(1.25, <S.fg f={f} tint={shot.tint} />)}
            </>
          )}
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#warmTop)" />
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#vignetteGrad)" opacity={shot.scene === 'closeup' || shot.scene === 'bench' ? 0 : 0.72} />
          <FxLayer fx={shot.fx ?? []} f={f} n={n} seed={index * 13} />
          {!props.hideCaptions && <MotionGraphicsLayer items={shot.mg ?? []} f={f} fps={fps} shotFrames={n} />}
          {!props.hideCaptions && shot.label && <LabelView shot={shot} f={f} />}
          {!props.hideCaptions && shot.badge && <Badge text={noEmoji(shot.badge)} f={f} />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- hiệu ứng âm thanh tự động ----------
type Cue = { name: string; t: number; vol: number };
const FX_SFX: Partial<Record<string, [string, number, number]>> = {
  sparkle: ['twinkle', 0.05, 0.34],
  sunrays: ['shimmer', 0, 0.28],
  bubbles: ['bubble', 0.08, 0.38],
  foam: ['squish', 0.05, 0.48],
  dirtAway: ['swoosh_air', 0.05, 0.42],
  droplets: ['drip', 0.08, 0.42],
  hearts: ['boing', 0.05, 0.28],
  sunmoon: ['ding', 0.05, 0.34],
  cart: ['click', 0.26, 0.55],
  oilShine: ['twinkle', 0.1, 0.22],
  flash: ['pop_in', 0, 0.32],
};
const EXPR_SFX: Partial<Record<string, [string, number, number]>> = {
  shy: ['slide_down', 0.1, 0.22],
  surprised: ['gasp', 0.04, 0.24],
  sad: ['sad', 0.15, 0.18],
};
const POSE_SFX: Partial<Record<string, [string, number, number]>> = {
  jump: ['boing', 0.15, 0.26],
  clap: ['pop', 0.1, 0.26],
  squeeze: ['squish', 0.15, 0.26],
  spray: ['spray', 0.1, 0.3],
  pickup: ['place', 0.1, 0.26],
  give: ['pop_in', 0.08, 0.24],
};
export const buildCues = (spec: Spec, shots: Shot[]): Cue[] => {
  const cues: Cue[] = [];
  const auto = spec.autoSfx !== false;
  shots.forEach((s, i) => {
    const add = (name: string, at: number, vol: number) => cues.push({ name, t: s.start + at, vol });
    if (auto && !s.noAutoSfx) {
      if (i > 0) {
        const trName = s.transition === 'slideLeft' || s.transition === 'slideRight' || s.transition === 'wipeLeft' ? 'swipe' : 'whoosh';
        add(trName, -0.1, 0.28);
      }
      const used = new Set<string>();
      for (const fx of s.fx ?? []) {
        const m = FX_SFX[fx];
        if (m && !used.has(m[0])) {
          used.add(m[0]);
          add(m[0], m[1], m[2]);
        }
      }
      for (const m of s.mg ?? []) {
        const mgSfx = m.kind === 'gach' ? 'wrong' : m.kind === 'tem' ? 'impact' : m.kind === 'so' ? 'ding' : 'pop';
        if (!used.has(mgSfx)) {
          used.add(mgSfx);
          add(mgSfx, (m.at ?? 0.08), mgSfx === 'impact' ? 0.35 : 0.32);
        }
      }
      if (s.scene === 'bench') {
        const dur = Math.max(0.5, s.end - s.start);
        const act = s.bench?.action ?? 'pickup';
        const benchMap: Record<string, [string, number, string, number]> = {
          pickup: ['place', 0.34, 'shimmer', 0.58],
          squeezeFoam: ['squish', 0.16, 'bubble', 0.45],
          wipeClean: ['swipe', 0.14, 'twinkle', 0.72],
          moistureTouch: ['boing', 0.32, 'drip', 0.56],
          oilBlot: ['place', 0.25, 'sad', 0.58],
          calendarCheck: ['pop', 0.24, 'ding', 0.6],
          priceTag: ['pop_in', 0.12, 'cash', 0.38],
          pourFilter: ['drip', 0.18, 'ding', 0.68],
        };
        const pair = benchMap[act];
        if (pair) {
          add(pair[0], dur * pair[1], 0.34);
          add(pair[2], dur * pair[3], 0.32);
        }
      }
      if ((s.product?.mode === 'hero' || s.product?.mode === 'pedestal') && !used.has('ding')) add('ding', 0.02, 0.38);
      if (s.badge && !used.has('cash')) add('cash', 0.05, 0.42);
      if (s.label && !used.has('pop')) add('pop', 0.07, 0.36);
      const ex = (s.actors ?? []).map((a) => EXPR_SFX[a.expr ?? '']).find(Boolean);
      if (ex && !used.has(ex[0])) {
        used.add(ex[0]);
        add(ex[0], ex[1], ex[2]);
      }
      const ps = (s.actors ?? []).map((a) => POSE_SFX[a.pose ?? '']).find(Boolean);
      if (ps && !used.has(ps[0])) {
        used.add(ps[0]);
        add(ps[0], ps[1], ps[2]);
      }
      if ((s.actors ?? []).some((a) => a.glow) && !used.has('twinkle') && !used.has('shimmer')) add('shimmer', 0.05, 0.24);
    }
    for (const x of s.sfx ?? []) add(x.name, x.at ?? 0, x.volume ?? 0.4);
  });
  const k = spec.sfxVolume ?? 1;
  return cues.map((c) => ({ ...c, t: Math.max(0, c.t), vol: c.vol * k }));
};

// ---------- phụ đề 1 dòng Karaoke chuẩn (học từ Video-What-IF, không rớt dòng/che chữ) ----------
const buildCaptionLines = (tl: Timeline, maxWords: number, maxChars: number) => {
  const words = tl.words;
  const out: number[][] = [];
  for (const line of tl.lines) {
    const ids = line.words;
    let i = 0;
    while (i < ids.length) {
      let j = i;
      let chars = 0;
      while (j < ids.length) {
        const wLen = words[ids[j]].w.length + (j > i ? 1 : 0);
        if (j > i && (j - i >= maxWords || chars + wLen > maxChars)) break;
        chars += wLen;
        j++;
      }
      // Tránh dòng cuối của câu chỉ trơ trọi 1 từ: san đều sang trước nếu có thể
      if (ids.length - j === 1 && j - i >= 3) {
        j--;
      }
      out.push(ids.slice(i, j));
      i = j;
    }
  }
  return out;
};

const Captions: React.FC<{ tl: Timeline; spec: Spec; shots: Shot[] }> = ({ tl, spec, shots }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cfg = spec.captions ?? {};
  const styleMode = cfg.style ?? 'pill';
  const chunks = useMemo(() => buildCaptionLines(tl, cfg.maxWords ?? 5, cfg.maxChars ?? 24), [tl, cfg.maxWords, cfg.maxChars]);
  const words: Word[] = tl.words;

  let ci = -1;
  for (let i = 0; i < chunks.length; i++) {
    const s = words[chunks[i][0]].s;
    const next = i + 1 < chunks.length ? words[chunks[i + 1][0]].s : tl.duration;
    if (t >= s - 0.05 && t < next) {
      ci = i;
      break;
    }
  }
  if (ci < 0) return null;
  const chunk = chunks[ci];
  const cs = words[chunk[0]].s;
  const pop = interpolate(t - cs, [0, 0.12], [0.9, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const activeShot = shots.find((s) => t >= s.start && t < s.end);
  const hasCartCta = Boolean(activeShot?.fx?.includes('cart'));
  const capY = hasCartCta ? 0.255 : (cfg.y ?? 0.705);

  const fullText = chunk.map((wi) => words[wi].w).join(' ');
  const estWidth = fullText.length * 42 + chunk.length * 16 + 64;
  const fitScale = estWidth > 920 ? 920 / estWidth : 1;

  // Chỉ 1 từ đang đọc sáng tại thời điểm t
  let activeWordIdx = -1;
  for (const wi of chunk) {
    if (t >= words[wi].s - 0.02) activeWordIdx = wi;
  }

  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: capY * H,
          left: 40,
          width: W - 80,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            flexWrap: 'nowrap',
            whiteSpace: 'nowrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            transform: `scale(${pop * fitScale})`,
            transformOrigin: 'center top',
            ...(styleMode === 'pill'
              ? {
                  background: 'rgba(15, 23, 42, 0.86)',
                  border: '3px solid rgba(255, 255, 255, 0.88)',
                  borderRadius: 22,
                  padding: '12px 26px',
                  boxShadow: '0 10px 24px rgba(15, 23, 42, 0.35)',
                }
              : {}),
          }}
        >
          {chunk.map((wi) => {
            const w = words[wi];
            const isActive = wi === activeWordIdx && t <= w.e + 0.16;
            const isSpoken = t > w.e;
            const color = isActive ? (cfg.highlight ?? '#FFE14D') : isSpoken ? '#FFFFFF' : '#E2E8F0';
            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: styleMode === 'pill' ? 56 : 72,
                  lineHeight: 1.15,
                  textTransform: styleMode === 'pill' ? 'none' : 'uppercase',
                  color,
                  ...(styleMode === 'outline'
                    ? { WebkitTextStroke: '13px #111827', paintOrder: 'stroke fill' }
                    : { textShadow: '0 2px 6px rgba(0,0,0,0.45)' }),
                  transform: isActive ? 'translateY(-4px) scale(1.06)' : undefined,
                  display: 'inline-block',
                }}
              >
                {w.w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Nhạc nền kèm Sidechain Ducking tự động theo giọng đọc ----------
const voiceActivityAt = (sec: number, words: Word[]) => {
  let v = 0;
  for (const w of words) {
    if (w.s - 0.14 > sec) break;
    if (sec >= w.s && sec <= w.e) return 1;
    if (sec < w.s) v = Math.max(v, 1 - (w.s - sec) / 0.14);
    else v = Math.max(v, 1 - (sec - w.e) / 0.36);
  }
  return clamp(v);
};

const BgMusic: React.FC<{ spec: Spec; timeline: Timeline; project: string }> = ({ spec, timeline, project }) => {
  const { fps } = useVideoConfig();
  if (spec.musicAuto === false && !spec.music) return null;
  const musicSrc = spec.music
    ? staticFile(`projects/${project}/${spec.music}`)
    : staticFile(`music/${spec.musicPreset ?? 'relaxed'}.mp3`);
  const am = spec.musicVolume ?? 0.32;
  const duoi = Math.min(0.14, am * 0.36);
  const totalSec = timeline.duration + 0.4;

  return (
    <Audio
      src={musicSrc}
      loop
      volume={(fr) => {
        const s = fr / fps;
        const fade = Math.min(clamp(s / 0.8), clamp((totalSec - s) / 1.2));
        return lerp(am, duoi, voiceActivityAt(s, timeline.words)) * fade;
      }}
    />
  );
};

export const ProductVideo: React.FC<VideoProps> = (props) => {
  useFonts();
  const { fps } = useVideoConfig();
  const { spec, timeline, project, hideCaptions } = props;
  const shots = [...spec.shots].sort((a, b) => a.start - b.start);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {shots.map((s, i) => {
        const from = Math.round(s.start * fps);
        const endT = i + 1 < shots.length ? shots[i + 1].start : Math.max(s.end, timeline.duration + 0.4);
        const dur = Math.max(1, Math.round(endT * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <ShotView shot={{ ...s, end: endT }} from={from} props={props} index={i} />
          </Sequence>
        );
      })}
      {!hideCaptions && spec.captions?.enabled !== false && <Captions tl={timeline} spec={spec} shots={shots} />}
      <Audio src={staticFile(`projects/${project}/${timeline.voice}`)} />
      {buildCues(spec, shots).map((c, i) => (
        <Sequence key={'sfx' + i} from={Math.round(c.t * fps)} layout="none">
          <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
      <BgMusic spec={spec} timeline={timeline} project={project} />
    </AbsoluteFill>
  );
};
