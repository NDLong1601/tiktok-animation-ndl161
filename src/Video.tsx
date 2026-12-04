import React, { useMemo } from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import { Character, CharacterDefs } from './characters/Character';
import { FxLayer } from './fx/Fx';
import { SCENES, SceneDefs } from './scenes/Scenes';
import type { Shot, Spec, Timeline, VideoProps, Word } from './types';
import { H, W, ease, noEmoji } from './util';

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
        new FontFace(fam, `url(${staticFile(file)})`, { weight }).load().then((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f)),
      ),
    ).then(() => {
      fontsLoaded = true;
      continueRender(handle);
    });
  }, [handle]);
};
export const FONT = 'BVP-Vi, BVP-Latin, sans-serif';

// ---------- nhãn chữ trỏ vào đối tượng (giống video gốc) ----------
const LabelView: React.FC<{ shot: Shot; f: number }> = ({ shot, f }) => {
  const l = { ...shot.label!, text: noEmoji(shot.label!.text) };
  const p = interpolate(f, [2, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isCart = Boolean(shot.fx?.includes('cart'));
  const fs = isCart ? 64 : 84;
  const half = Math.min(W / 2 - 40, l.text.length * fs * 0.28);
  const x = Math.min(W - 40 - half, Math.max(40 + half, l.x * W)), y = l.y * H;
  const tx = (l.tx ?? l.x) * W, ty = (l.ty ?? l.y + 0.06) * H;
  return (
    <g opacity={p}>
      {l.tx !== undefined && (
        <line x1={x} y1={y + 18} x2={x + (tx - x) * p} y2={y + 18 + (ty - y - 18) * p} stroke="#fff" strokeWidth={6} strokeLinecap="round" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.5))' }} />
      )}
      <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill="#fff" stroke="#1f1f1f" strokeWidth={isCart ? 12 : 14} paintOrder="stroke" strokeLinejoin="round">
        {l.text}
      </text>
    </g>
  );
};

const Badge: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const p = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 ? 150 : 185;
    const a = (i / 28) * Math.PI * 2;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <g transform={`translate(810,360) scale(${p * (1 + Math.sin(f / 5) * 0.05)}) rotate(${-12 + Math.sin(f / 9) * 4})`}>
      <polygon points={pts} fill="#ff3b5c" stroke="#fff" strokeWidth={8} />
      <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={text.length > 7 ? 52 : 66} fill="#fff">{text}</text>
    </g>
  );
};

const ProductView: React.FC<{ spec: Spec; project: string; shot: Shot; f: number }> = ({ spec, project, shot, f }) => {
  if (!spec.productImage || !shot.product) return null;
  const pr = shot.product;
  const hero = pr.mode === 'hero';
  const size = (hero ? 760 : 420) * (pr.scale ?? 1);
  const cx = (pr.x ?? 0.5) * W, cy = (pr.y ?? (hero ? 0.45 : 0.3)) * H;
  const pop = interpolate(f, [0, 9], [0.6, 1], { extrapolateRight: 'clamp', easing: ease });
  const float = Math.sin(f / 14) * 14;
  return (
    <g transform={`translate(${cx},${cy + float}) scale(${pop}) rotate(${Math.sin(f / 20) * 2})`}>
      <rect x={-size / 2 - 14} y={-size / 2 - 14} width={size + 28} height={size + 28} rx={64} fill="#fff" style={{ filter: 'drop-shadow(0 30px 40px rgba(20,60,100,.35))' }} />
      <foreignObject x={-size / 2} y={-size / 2} width={size} height={size}>
        <Img src={staticFile(`projects/${project}/${spec.productImage}`)} style={{ width: size, height: size, objectFit: 'cover', borderRadius: 52 }} />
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
  const zoom = (z[0] + (z[1] - z[0]) * t) * interpolate(f, [0, 6], [1.05, 1], { extrapolateRight: 'clamp' });
  const panX = px[0] + (px[1] - px[0]) * t;
  const panY = py[0] + (py[1] - py[0]) * t;
  const env = timeline.env[Math.min(timeline.env.length - 1, from + f)] ?? 0;
  const S = SCENES[shot.scene] ?? SCENES.studio;
  const layer = (depth: number, el: React.ReactNode) => (
    <g transform={`translate(${panX * depth},${panY * depth})`}>{el}</g>
  );
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <SceneDefs />
        <CharacterDefs />
        <g transform={`translate(${W / 2},${H / 2}) scale(${zoom}) translate(${-W / 2},${-H / 2})`}>
          {layer(0.35, <g filter={shot.scene === 'closeup' || shot.scene === 'studio' ? undefined : 'url(#dof)'}><S.far f={f} tint={shot.tint} /></g>)}
          {layer(0.7, <S.mid f={f} tint={shot.tint} />)}
          {layer(1, <ProductView spec={spec} project={project} shot={shot} f={f} />)}
          {layer(1, (shot.actors ?? []).map((a, i) => {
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
                shotFrames={n}
                visualStyle={spec.visualStyle}
              />
            );
          }))}
          {layer(1.25, <S.fg f={f} tint={shot.tint} />)}
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#warmTop)" />
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#vignetteGrad)" opacity={shot.scene === 'closeup' ? 0 : 0.8} />
          <FxLayer fx={shot.fx ?? []} f={f} n={n} seed={index * 13} />
          {shot.label && <LabelView shot={shot} f={f} />}
          {shot.badge && <Badge text={noEmoji(shot.badge)} f={f} />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- hiệu ứng âm thanh tự động ----------
type Cue = { name: string; t: number; vol: number };
const FX_SFX: Partial<Record<string, [string, number, number]>> = {
  // fx: [file, độ trễ (giây), âm lượng]
  sparkle: ['twinkle', 0.05, 0.35],
  sunrays: ['shimmer', 0, 0.3],
  bubbles: ['bubble', 0.1, 0.4],
  foam: ['squish', 0.05, 0.55],
  dirtAway: ['swoosh_air', 0.05, 0.45],
  droplets: ['drip', 0.1, 0.45],
  hearts: ['boing', 0.05, 0.3],
  sunmoon: ['ding', 0.05, 0.35],
  cart: ['click', 0.3, 0.6],
  oilShine: ['twinkle', 0.1, 0.2],
};
const EXPR_SFX: Partial<Record<string, [string, number, number]>> = {
  shy: ['slide_down', 0.1, 0.25],
  surprised: ['slide_up', 0.05, 0.22],
  sad: ['sad', 0.15, 0.18],
};
const POSE_SFX: Partial<Record<string, [string, number, number]>> = {
  jump: ['boing', 0.15, 0.26],
  clap: ['pop', 0.1, 0.24],
  squeeze: ['squish', 0.15, 0.28],
  spray: ['swoosh_air', 0.12, 0.26],
};
export const buildCues = (spec: Spec, shots: Shot[]): Cue[] => {
  const cues: Cue[] = [];
  const auto = spec.autoSfx !== false;
  shots.forEach((s, i) => {
    const add = (name: string, at: number, vol: number) => cues.push({ name, t: s.start + at, vol });
    if (auto && !s.noAutoSfx) {
      if (i > 0) add('whoosh', -0.12, 0.28);
      const used = new Set<string>();
      for (const fx of s.fx ?? []) {
        const m = FX_SFX[fx];
        if (m && !used.has(m[0])) { used.add(m[0]); add(m[0], m[1], m[2]); }
      }
      if (s.product?.mode === 'hero' && !used.has('ding')) add('ding', 0.02, 0.4);
      if (s.badge) add('cash', 0.05, 0.45);
      if (s.label) add('pop', 0.07, 0.4);
      const ex = (s.actors ?? []).map((a) => EXPR_SFX[a.expr ?? '']).find(Boolean);
      if (ex && !used.has(ex[0])) { used.add(ex[0]); add(ex[0], ex[1], ex[2]); }
      const ps = (s.actors ?? []).map((a) => POSE_SFX[a.pose ?? '']).find(Boolean);
      if (ps && !used.has(ps[0])) { used.add(ps[0]); add(ps[0], ps[1], ps[2]); }
      if ((s.actors ?? []).some((a) => a.glow) && !used.has('twinkle') && !used.has('shimmer')) add('shimmer', 0.05, 0.25);
    }
    for (const x of s.sfx ?? []) add(x.name, x.at ?? 0, x.volume ?? 0.4);
  });
  const k = spec.sfxVolume ?? 1;
  return cues.map((c) => ({ ...c, t: Math.max(0, c.t), vol: c.vol * k }));
};

// ---------- phụ đề kiểu TikTok, tô sáng từ đang đọc ----------
const buildChunks = (tl: Timeline, maxWords: number) => {
  const chunks: number[][] = [];
  for (const line of tl.lines) {
    const ids = line.words;
    const k = Math.ceil(ids.length / maxWords);
    const per = Math.ceil(ids.length / k);
    for (let i = 0; i < ids.length; i += per) chunks.push(ids.slice(i, i + per));
  }
  return chunks;
};

const Captions: React.FC<{ tl: Timeline; spec: Spec; shots: Shot[] }> = ({ tl, spec, shots }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cfg = spec.captions ?? {};
  const chunks = useMemo(() => buildChunks(tl, cfg.maxWords ?? 4), [tl, cfg.maxWords]);
  const words: Word[] = tl.words;
  let ci = -1;
  for (let i = 0; i < chunks.length; i++) {
    const s = words[chunks[i][0]].s;
    const next = i + 1 < chunks.length ? words[chunks[i + 1][0]].s : tl.duration;
    if (t >= s - 0.05 && t < next) { ci = i; break; }
  }
  if (ci < 0) return null;
  const chunk = chunks[ci];
  const cs = words[chunk[0]].s;
  const pop = interpolate(t - cs, [0, 0.12], [0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // Ở cảnh cuối CTA có hiệu ứng giỏ hàng ('cart'), tự nâng phụ đề lên 0.345 (giữa thẻ sản phẩm và đầu nhân vật)
  const activeShot = shots.find((s) => t >= s.start && t < s.end);
  const hasCartCta = Boolean(activeShot?.fx?.includes('cart'));
  const capY = hasCartCta ? 0.345 : (cfg.y ?? 0.68);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: capY * H, width: W - 180, left: 60, textAlign: 'center', transform: `scale(${pop})`, fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 1.12, textTransform: 'uppercase', letterSpacing: 1 }}>
        {chunk.map((wi) => {
          const w = words[wi];
          const on = t >= w.s;
          return (
            <span key={wi} style={{ color: on ? cfg.highlight ?? '#FFE14D' : '#ffffff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', margin: '0 16px', display: 'inline-block' }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const ProductVideo: React.FC<VideoProps> = (props) => {
  useFonts();
  const { fps } = useVideoConfig();
  const { spec, timeline, project } = props;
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
      {spec.captions?.enabled !== false && <Captions tl={timeline} spec={spec} shots={shots} />}
      <Audio src={staticFile(`projects/${project}/${timeline.voice}`)} />
      {buildCues(spec, shots).map((c, i) => (
        <Sequence key={'sfx' + i} from={Math.round(c.t * fps)} layout="none">
          <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
      {spec.music && <Audio src={staticFile(`projects/${project}/${spec.music}`)} volume={spec.musicVolume ?? 0.12} loop />}
    </AbsoluteFill>
  );
};
