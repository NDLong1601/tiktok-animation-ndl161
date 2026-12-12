// papercraft / kit / stages.js
// Time-of-day 3D enclosed diorama stages (Bright Daytime vs. Cozy Moonlit Night with house-window light spill & lamp pools),
// multi-plane architectural backdrops, practical multi-color H.lamp rigs, and rich printed floors for 9:16 product films.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, platform, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import * as EX from 'papercraft/examples/countryside.js';

const D = P2.draw2;

const DAY_BRIGHT = {
  key: '#fff1d6', ki: 3.05, dir: [-0.8, 0.84, 0.58],
  fill: '#dce8ff', fi: 1.08, sky: '#fff8ec', skyG: '#cbb596', si: 0.62,
  leak: '#ad703c', wrap: 0.33, glow: 0.22, lamp: 0,
  post: {
    exposure: 0.99, contrast: 1.06, saturation: 1.14, tint: [1.02, 1.0, 0.99],
    haze: '#efe2cc', hazeStart: 36, hazeEnd: 96, hazeAmount: 0.2,
    vignette: 0.03, vignetteColor: '#3a2412', aoTint: '#865630',
    shadowTint: '#54341a', shadowLift: 0.035, highlightBoost: 0.45,
  },
};

const BENCH_DAY = {
  key: '#fff4e0', ki: 3.05, dir: [-0.74, 0.84, 0.62],
  fill: '#e2edff', fi: 1.1, sky: '#fff9ee', skyG: '#cbb392', si: 0.6,
  leak: '#a26836', wrap: 0.34, glow: 0.3, lamp: 0,
  post: {
    exposure: 0.99, contrast: 1.06, saturation: 1.12, tint: [1.02, 1.0, 0.99],
    haze: '#ede0ca', hazeStart: 38, hazeEnd: 98, hazeAmount: 0.15,
    vignette: 0.03, vignetteColor: '#332010', aoTint: '#80522d',
    shadowTint: '#4e3018', shadowLift: 0.035, highlightBoost: 0.45,
  },
};

const HERO_BRIGHT = {
  key: '#ffefd0', ki: 3.18, dir: [-0.76, 0.78, 0.6],
  fill: '#f4dfd0', fi: 1.1, sky: '#fff6e4', skyG: '#c79b70', si: 0.62,
  leak: '#b25d30', wrap: 0.34, glow: 0.92, lamp: 1.8,
  post: {
    exposure: 1.01, contrast: 1.06, saturation: 1.14, tint: [1.03, 1.0, 0.98],
    haze: '#f0dcc0', hazeStart: 34, hazeEnd: 92, hazeAmount: 0.2,
    vignette: 0.04, vignetteColor: '#381c0c', aoTint: '#854a25',
    shadowTint: '#502914', shadowLift: 0.038, highlightBoost: 0.65,
  },
};

const WARM_GOLDEN = {
  key: '#ffc994', ki: 2.95, dir: [-0.84, 0.56, 0.54],
  fill: '#b2bae6', fi: 1.05, sky: '#ffe6ca', skyG: '#9a7e70', si: 0.64,
  leak: '#8a4e34', wrap: 0.36, glow: 0.85, lamp: 3.2,
  post: {
    exposure: 1.0, contrast: 1.06, saturation: 1.12, tint: [1.03, 0.99, 0.98],
    haze: '#e6c29c', hazeStart: 28, hazeEnd: 84, hazeAmount: 0.32,
    vignette: 0.05, vignetteColor: '#281824', aoTint: '#6a3e2e',
    shadowTint: '#3a2436', shadowLift: 0.042, highlightBoost: 0.72,
  },
};

// Balanced moonlit night: cool indigo-blue moonlight keeps every card & face readable (~100-115/255),
// while warm amber light spills vividly from house windows, streetlamps & hanging bulbs into deep navy night haze.
const COZY_NIGHT = {
  key: '#b4ccff', ki: 1.32, dir: [-0.82, 0.62, 0.52],
  fill: '#6884cc', fi: 0.76, sky: '#526eb8', skyG: '#2c3556', si: 0.72,
  leak: '#293b78', wrap: 0.42, glow: 2.15, lamp: 9.4,
  post: {
    exposure: 0.98, contrast: 1.08, saturation: 1.14, tint: [0.98, 0.98, 1.04],
    haze: '#15204a', hazeStart: 18.5, hazeEnd: 52, hazeAmount: 0.68,
    vignette: 0.085, vignetteColor: '#0c122c', aoTint: '#1f2d5c',
    shadowTint: '#19254f', shadowLift: 0.052, highlightBoost: 1.1,
  },
};

export const STAGE_MOODS = {
  dayBright: DAY_BRIGHT,
  crispDay: DAY_BRIGHT,
  gymDay: DAY_BRIGHT,
  gym: DAY_BRIGHT,
  benchDay: BENCH_DAY,
  benchMacro: BENCH_DAY,
  heroBright: HERO_BRIGHT,
  stageGold: HERO_BRIGHT,
  warmGolden: WARM_GOLDEN,
  cozyNight: COZY_NIGHT,
  nightStreet: COZY_NIGHT,
  dateDusk: COZY_NIGHT,
  gymNight: COZY_NIGHT,
};

const ell = (cx, cz, rx, rz, n = 48, wob = 0.04, ph = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + wob * Math.sin(a * 3 + ph) + wob * 0.5 * Math.sin(a * 5 + ph * 2);
    return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w];
  });

const rectPoly = (cx, cz, w, d) => [
  [cx - w / 2, cz - d / 2],
  [cx + w / 2, cz - d / 2],
  [cx + w / 2, cz + d / 2],
  [cx - w / 2, cz + d / 2],
];

function paintWarmLightPool(g, X, Z, ppu, wx, wz, rx, rz, alpha = 0.48) {
  const px = X(wx), pz = Z(wz);
  const radX = rx * ppu, radZ = rz * ppu;
  g.save();
  g.translate(px, pz);
  g.scale(1, radZ / Math.max(1, radX));
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, radX);
  gr.addColorStop(0, `rgba(255, 222, 138, ${alpha})`);
  gr.addColorStop(0.45, `rgba(255, 190, 92, ${alpha * 0.52})`);
  gr.addColorStop(1, 'rgba(255, 170, 72, 0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, radX, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Print rich architectural floor textures per station onto the master ground sheet. */
export function paintStagesGround(ctx, ST, C) {
  const { g, ppu, X, Z, rnd: r, washes, torn, drifts, line } = ctx;
  washes([C.washA, C.washB, C.washC, C.washA]);
  const names = Object.keys(ST);

  // Connecting stone/paper paths between stations
  for (let i = 0; i + 1 < names.length; i++) {
    const a = ST[names[i]], b = ST[names[i + 1]];
    const mid = [(a.x + b.x) / 2 + (r() - 0.5) * 6, (a.z + b.z) / 2 + (r() - 0.5) * 5];
    const pts = P2.pathLine([[a.x, a.z], mid, [b.x, b.z]]).pts;
    line(pts, 2.6, P2.rgba(C.path, 0.75));
  }

  for (const k of names) {
    const s = ST[k];
    const kind = s.kind || 'meadow';
    const isNight = s.time === 'night' || ((kind === 'date') && s.time !== 'day');

    if (kind === 'gym') {
      if (isNight) {
        torn(rectPoly(s.x, s.z, 22, 18), '#7a5c43');
        torn(rectPoly(s.x, s.z, 19.6, 15.8), '#4c5366', 'rgba(235,225,210,0.5)');
      } else {
        // Bright sunlit fitness studio: warm honey-maple outer court + fresh sky-blue athletic mat tiles (richer tone, zero bleach)
        torn(rectPoly(s.x, s.z, 22.4, 18.2), '#cfa068');
        torn(rectPoly(s.x, s.z, 19.8, 15.8), '#c7d8e6', 'rgba(255,250,240,0.8)');
        const tw = 2.2, td = 2.2;
        for (let gx = -8.8; gx < 8.8; gx += tw) {
          for (let gz = -6.8; gz < 6.8; gz += td) {
            const odd = (Math.round(gx / tw) + Math.round(gz / td)) & 1;
            g.fillStyle = odd ? '#cfe0ec' : '#bdd1e0';
            g.fillRect(X(s.x + gx) + 1.5, Z(s.z + gz) + 1.5, tw * ppu - 3, td * ppu - 3);
            g.strokeStyle = 'rgba(255,255,255,0.5)';
            g.lineWidth = 1.3;
            g.strokeRect(X(s.x + gx) + 2, Z(s.z + gz) + 2, tw * ppu - 4, td * ppu - 4);
          }
        }
      }
      // Vibrant coral-red & sun-gold athletic court lines
      g.strokeStyle = P2.rgba('#e84e40', 0.88);
      g.lineWidth = 0.17 * ppu;
      g.strokeRect(X(s.x - 8.1), Z(s.z - 5.9), 16.2 * ppu, 11.8 * ppu);
      g.strokeStyle = P2.rgba('#eba834', 0.78);
      g.lineWidth = 0.1 * ppu;
      g.beginPath();
      g.ellipse(X(s.x), Z(s.z + 0.4), 3.6 * ppu, 2.5 * ppu, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (kind === 'street' || kind === 'date') {
      // Cobblestone plaza in balanced medium-light stone so both moonlight and warm lamp pools read clearly
      const baseOuter = isNight ? '#6d6b84' : '#c8b39b';
      const baseInner = isNight ? '#87859e' : '#dfd0bc';
      const stonePalette = isNight
        ? ['#9a96b2', '#83809a', '#a8a3be', '#908ca8']
        : ['#d4c2ab', '#c4b097', '#e4d4bf', '#cbb89f'];

      torn(ell(s.x, s.z, 12.6, 9.8, 56, 0.04, 1), baseOuter);
      torn(ell(s.x, s.z, 11.0, 8.3, 56, 0.03, 2), baseInner, 'rgba(248,240,226,0.5)');
      for (let ring = 1.4; ring <= 9.8; ring += 1.05) {
        const rz = ring * 0.74;
        const count = Math.max(10, Math.round(ring * 6.2));
        for (let i = 0; i < count; i++) {
          const a0 = (i / count) * Math.PI * 2 + (ring * 0.37);
          const a1 = ((i + 0.86) / count) * Math.PI * 2 + (ring * 0.37);
          const col = stonePalette[Math.floor(r() * stonePalette.length)];
          g.fillStyle = P2.rgba(col, 0.9);
          g.beginPath();
          g.moveTo(X(s.x + Math.cos(a0) * (ring - 0.42)), Z(s.z + Math.sin(a0) * (rz - 0.31)));
          g.lineTo(X(s.x + Math.cos(a1) * (ring - 0.42)), Z(s.z + Math.sin(a1) * (rz - 0.31)));
          g.lineTo(X(s.x + Math.cos(a1) * (ring + 0.42)), Z(s.z + Math.sin(a1) * (rz + 0.31)));
          g.lineTo(X(s.x + Math.cos(a0) * (ring + 0.42)), Z(s.z + Math.sin(a0) * (rz + 0.31)));
          g.closePath();
          g.fill();
        }
      }
      // Center warm sandstone medallion
      torn(ell(s.x, s.z + 0.3, 3.25, 2.35, 40, 0.02, 3), isNight ? '#c9a17c' : '#e5c8a2', 'rgba(255,246,228,0.68)');

      if (isNight) {
        // Warm golden light carpets spilling out from each house doorway/window onto the cobblestones
        for (const [hx, hz] of [[-5.8, -5.5], [0.2, -6.0], [6.0, -5.4]]) {
          paintWarmLightPool(g, X, Z, ppu, s.x + hx, s.z + hz, 3.3, 2.5, 0.62);
        }
        // Golden pools directly beneath the twin 9:16-framed streetlamps & soft central lantern glow
        for (const lx of [-3.65, 3.65]) {
          paintWarmLightPool(g, X, Z, ppu, s.x + lx, s.z - 3.2, 3.4, 2.5, 0.58);
        }
        paintWarmLightPool(g, X, Z, ppu, s.x, s.z + 0.3, 3.8, 2.6, 0.32);
      }
    } else if (kind === 'hero' || kind === 'stage') {
      // Radiant festival theater mandala floor (ivory, sun-gold & coral-crimson so dark products pop!)
      torn(ell(s.x, s.z, 12.6, 9.7, 64, 0.03, 1), '#d64b3d');
      torn(ell(s.x, s.z, 10.9, 8.4, 64, 0.02, 2), '#f5e4c3', 'rgba(255,248,232,0.85)');
      torn(ell(s.x, s.z, 8.5, 6.5, 64, 0.02, 3), '#f6cb64', 'rgba(255,248,230,0.85)');
      torn(ell(s.x, s.z, 5.7, 4.35, 64, 0.015, 4), '#e54d3e', 'rgba(255,242,205,0.9)');
      torn(ell(s.x, s.z, 3.7, 2.85, 48, 0.01, 5), '#fbf3df', 'rgba(255,252,242,0.95)');
      g.strokeStyle = P2.rgba('#e89e2c', 0.55);
      g.lineWidth = 0.09 * ppu;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        g.beginPath();
        g.moveTo(X(s.x + Math.cos(a) * 3.75), Z(s.z + Math.sin(a) * 2.9));
        g.lineTo(X(s.x + Math.cos(a) * 10.6), Z(s.z + Math.sin(a) * 8.15));
        g.stroke();
      }
    } else if (kind === 'workbench' || kind === 'closeup') {
      // Bright sunlit birch & honey-oak craft mat with crisp blueprint grid lines
      torn(rectPoly(s.x, s.z, 20.2, 16.2), '#c49363');
      torn(rectPoly(s.x, s.z, 17.8, 14.0), '#f2e5cc', 'rgba(255,251,242,0.85)');
      g.strokeStyle = P2.rgba('#9c7a50', 0.22);
      g.lineWidth = 1.3;
      for (let gx = -8; gx <= 8; gx += 1.0) {
        g.beginPath(); g.moveTo(X(s.x + gx), Z(s.z - 6.4)); g.lineTo(X(s.x + gx), Z(s.z + 6.4)); g.stroke();
      }
      for (let gz = -6; gz <= 6; gz += 1.0) {
        g.beginPath(); g.moveTo(X(s.x - 8.2), Z(s.z + gz)); g.lineTo(X(s.x + 8.2), Z(s.z + gz)); g.stroke();
      }
      g.save();
      g.setLineDash([0.35 * ppu, 0.22 * ppu]);
      g.strokeStyle = P2.rgba('#9e683c', 0.65);
      g.lineWidth = 0.08 * ppu;
      g.strokeRect(X(s.x - 8.1), Z(s.z - 6.2), 16.2 * ppu, 12.4 * ppu);
      g.restore();
    } else if (kind === 'pool' || kind === 'bathroom') {
      torn(ell(s.x, s.z, 10.5, 8.0, 52, 0.05, 1), '#f3ebd9');
      torn(ell(s.x, s.z + 0.8, 7.6, 4.8, 56, 0.04, 1), C.water, 'rgba(252,248,240,0.75)');
      torn(ell(s.x, s.z + 0.8, 4.8, 2.9, 44, 0.06, 2), P2.rgba(C.waterDeep, 0.45), 'rgba(0,0,0,0)');
      for (let q = 0; q < 75; q++) {
        const a = r() * 6.283, rr = Math.sqrt(r()) * 0.9;
        const x = s.x + Math.cos(a) * 6.6 * rr, z = s.z + 0.8 + Math.sin(a) * 4.0 * rr, l = (0.45 + r() * 0.85) * ppu;
        g.strokeStyle = P2.rgba(C.foam, 0.85); g.lineWidth = 0.1 * ppu;
        g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z)); g.stroke();
      }
    } else if (kind === 'room' || kind === 'bedroom' || kind === 'clinic') {
      torn(rectPoly(s.x, s.z, 19.5, 15.5), '#dfc098', 'rgba(255,248,236,0.75)');
      g.strokeStyle = P2.rgba('#9e764e', 0.24);
      g.lineWidth = 1.4;
      for (let gz = -7; gz <= 7; gz += 0.85) {
        g.beginPath(); g.moveTo(X(s.x - 9.2), Z(s.z + gz)); g.lineTo(X(s.x + 9.2), Z(s.z + gz)); g.stroke();
      }
      torn(ell(s.x, s.z + 0.6, 6.8, 4.5, 44, 0.03, 3), C.rug, 'rgba(255,248,238,0.7)');
      torn(ell(s.x, s.z + 0.6, 4.9, 3.1, 44, 0.03, 3), C.rugB, 'rgba(255,248,238,0.6)');
      for (let q = 0; q < 28; q++) {
        const a = (q / 28) * 6.283;
        g.fillStyle = P2.rgba(C.cream, 0.88);
        g.beginPath(); g.arc(X(s.x + Math.cos(a) * 5.8), Z(s.z + 0.6 + Math.sin(a) * 3.8), 0.18 * ppu, 0, 7); g.fill();
      }
    } else {
      torn(ell(s.x, s.z, 10.2, 7.6, 52, 0.06, r() * 6), C.plaza);
      torn(ell(s.x, s.z + 0.3, 7.2, 5.2, 44, 0.05, r() * 6), P2.mix(C.plaza, '#ffffff', 0.4), 'rgba(255,250,240,0.55)');
    }
  }

  drifts((x, y) => {
    if (r() < 0.72) {
      g.strokeStyle = P2.rgba(r() < 0.5 ? '#8aa27a' : '#a9b884', 0.5);
      g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 4); g.stroke();
    } else {
      g.fillStyle = [C.pink, C.butter, C.cream, C.lilac][Math.floor(r() * 4)];
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * 6.283;
        g.beginPath(); g.arc(x + Math.cos(t) * 1.8, y + Math.sin(t) * 1.8, 1.3, 0, 7); g.fill();
      }
    }
  });
}

// ---- Architectural Wall & Prop Builders ----------------------------------------------------------------------------

function makeBackWall(H, { w = 18.5, h = 9.2, style = 'gym', isNight = false }) {
  const pts = P2.shape.roundedRect(w, h, 0.25);
  const paint = (P) => {
    if (style === 'gym') {
      if (isNight) {
        P.gradient('#42485e', '#2f3446', 0);
        P.felt(0.5);
      } else {
        // Sunlit airy modern fitness studio wall
        P.gradient('#f7f0e2', '#e9dec9', 0);
        P.felt(0.45);
        P.marks('brick', { color: '#cbbba0', alpha: 0.32, size: 0.58, units: true, light: 'rgba(255,255,255,0.45)' });
      }
      // Sporty slate-sky wainscot + vibrant coral-red accent stripe
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 0, w + 0.4, 1.65), isNight ? '#2b3040' : '#c6d6e6', { lip: 0.7 });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 1.58, w + 0.4, 0.28), '#e84e40', { lip: 0.9 });
      // Three tall panoramic gym mirrors reflecting bright sky & diagonal sunlight
      for (const mx of [-5.2, 0, 5.2]) {
        P.layer((g) => D.rect(g, mx - 2.1, 2.22, 4.2, 5.1, 0.16), isNight ? '#58647e' : '#8aa6be', { lip: 0.9, shadow: 0.75 });
        P.layer((g) => D.rect(g, mx - 1.9, 2.42, 3.8, 4.7, 0.1), isNight ? '#7f97b5' : '#cbe3f5', { shadow: 0.25 });
        P.draw((g) => {
          g.fillStyle = isNight ? 'rgba(255,248,235,0.28)' : 'rgba(255,255,255,0.55)';
          D.poly(g, [[mx - 1.5, 2.48], [mx - 0.75, 2.48], [mx + 1.35, 7.08], [mx + 0.6, 7.08]]);
          D.poly(g, [[mx - 0.25, 2.48], [mx + 0.02, 2.48], [mx + 1.78, 6.58], [mx + 1.5, 6.58]]);
        });
        // Clerestory daylight / LED transom bar above each mirror
        P.layer((g) => D.rect(g, mx - 1.8, 7.62, 3.6, 0.42, 0.12), '#fff1bf', { lip: 0.55 });
      }
      P.glow((gc) => {
        for (const mx of [-5.2, 0, 5.2]) D.rect(gc, mx - 1.8, 7.62, 3.6, 0.42, 0.12);
      });
    } else if (style === 'workbench') {
      // Warm sunlit honey-oak & natural cork craft wall
      P.gradient('#e6cfa8', '#d2b488', 0);
      P.felt(0.5);
      P.layer((g) => D.rect(g, -7.4, 1.55, 14.8, 6.45, 0.22), '#b88958', { lip: 0.9, shadow: 0.75 });
      P.layer((g) => D.rect(g, -7.0, 1.9, 14.0, 5.75, 0.15), '#e4c193', { shadow: 0.35 });
      P.marks('dot', { color: '#8f6439', alpha: 0.42, size: 0.28, units: true, density: 0.85, region: { x0: -6.6, x1: 6.6, y0: 2.2, y1: 7.3 } });
      P.layer((g) => D.rect(g, -5.8, 8.12, 11.6, 0.42, 0.15), '#fff3c8', { lip: 0.6 });
      P.glow((gc) => D.rect(gc, -5.8, 8.12, 11.6, 0.42, 0.15));
    } else if (style === 'hero') {
      // Radiant champagne-ivory, gold & coral-red festival palace wall
      P.gradient('#f8ebd2', '#ead4ae', 0);
      P.felt(0.45);
      P.marks('panel', { color: '#c49e68', alpha: 0.28, size: 1.1, units: true, light: 'rgba(255,252,242,0.55)' });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 0, w + 0.4, 1.4), '#d9483b', { lip: 0.7 });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 1.38, w + 0.4, 0.32), '#f2c14e', { lip: 1.0 });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 7.2, w + 0.4, 1.1), '#d9483b', { lip: 0.8 });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 7.0, w + 0.4, 0.24), '#f2c14e', { lip: 0.9 });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 8.28, w + 0.4, 0.26), '#f2c14e', { lip: 0.9 });
      // Sunlit golden arched niches
      for (const nx of [-5.6, 0, 5.6]) {
        P.layer((g) => { D.rect(g, nx - 1.5, 2.1, 3.0, 3.4); D.ell(g, nx, 5.5, 1.5, 1.2); }, '#e55344', { lip: 0.85 });
        P.layer((g) => { D.rect(g, nx - 1.15, 2.3, 2.3, 3.1); D.ell(g, nx, 5.4, 1.15, 0.95); }, '#fff0b8', { shadow: 0.3 });
      }
      P.glow((gc) => {
        for (const nx of [-5.6, 0, 5.6]) { D.rect(gc, nx - 1.05, 2.35, 2.1, 3.0); D.ell(gc, nx, 5.35, 1.05, 0.88); }
      });
    } else {
      const wallCol = style === 'clinic' ? '#e5f2f7' : '#f6e8d5';
      const trimCol = style === 'clinic' ? '#68abc4' : '#cfa074';
      P.gradient(P2.shade(wallCol, 0.05), P2.shade(wallCol, -0.06), 0);
      P.felt(0.45);
      P.marks('stripe', { color: P2.shade(wallCol, -0.1), alpha: 0.2, size: 0.65, units: true });
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 0, w + 0.4, 1.6), trimCol, { lip: 0.8 });
      for (const wx of [-4.6, 4.6]) {
        P.layer((g) => D.rect(g, wx - 1.85, 2.5, 3.7, 4.4, 0.16), '#9c6c46', { lip: 0.9 });
        P.layer((g) => D.rect(g, wx - 1.55, 2.8, 3.1, 3.8, 0.08), '#fff0ba', { shadow: 0.25 });
        P.layer((g) => { D.rect(g, wx - 0.1, 2.75, 0.2, 3.9); D.rect(g, wx - 1.6, 4.6, 3.2, 0.2); }, '#9c6c46', { lip: 0.5 });
      }
      P.glow((gc) => {
        for (const wx of [-4.6, 4.6]) D.rect(gc, wx - 1.45, 2.88, 2.9, 3.64, 0.06);
      });
    }
    P.innerShade('#3a2414', { alpha: 0.16, blurPx: 10 });
  };
  return [pts, paint];
}

function makeSideWall({ w = 11.5, h = 8.6, style = 'gym', isNight = false }) {
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.82], [-w / 2, h]];
  const paint = (P) => {
    const base = style === 'gym'
      ? (isNight ? '#3a4054' : '#efe5d4')
      : style === 'hero' ? '#f3e1c2'
      : style === 'workbench' ? '#dfc59e'
      : '#eddcc5';
    P.gradient(P2.shade(base, 0.05), P2.shade(base, -0.08), 0.3);
    P.felt(0.45);
    if (style === 'gym') {
      P.marks('brick', { color: isNight ? '#222634' : '#c9b89c', alpha: 0.3, size: 0.55, units: true });
      // Large sunlit studio window streaming natural daylight
      P.layer((g) => D.rect(g, -3.2, 2.35, 6.4, 4.1, 0.14), isNight ? '#525c75' : '#8aa8c2', { lip: 0.8 });
      P.layer((g) => D.rect(g, -2.85, 2.65, 5.7, 3.5, 0.08), isNight ? '#ffd998' : '#e6f5ff', { shadow: 0.25 });
      P.glow((gc) => D.rect(gc, -2.75, 2.75, 5.5, 3.3, 0.06));
    } else if (style === 'hero') {
      P.layer((g) => D.rect(g, -w / 2 - 0.2, 1.35, w + 0.4, 0.28), '#f2c14e', { lip: 0.9 });
      for (let i = 0; i < 5; i++) {
        const cx = -4.2 + i * 2.1;
        P.layer((g) => D.rect(g, cx - 0.85, 1.7, 1.7, 5.6, 0.35), i % 2 ? '#d43f33' : '#eb5546', { lip: 0.8, shadow: 0.7 });
      }
    } else {
      P.marks('panel', { color: P2.shade(base, -0.18), alpha: 0.25, size: 0.95, units: true });
    }
    P.innerShade('#3a2212', { alpha: 0.16, blurPx: 9 });
  };
  return [pts, paint];
}

function makeStreetLamp(H) {
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.45, 0, 0.9, 0.45, 0.12);
    D.rect(g, -0.14, 0.35, 0.28, 4.3);
    D.poly(g, [[-0.78, 4.55], [0.78, 4.55], [0.98, 5.78], [-0.98, 5.78]]);
    D.poly(g, [[-1.12, 5.72], [1.12, 5.72], [0, 6.38]]);
  }, { w: 2.6, h: 6.6, name: 'streetlamp' });
  const paint = (P) => {
    P.fill('#363c4d');
    P.felt(0.45);
    P.layer((g) => D.poly(g, [[-0.62, 4.68], [0.62, 4.68], [0.78, 5.64], [-0.78, 5.64]]), '#ffe8a6', { lip: 0.6 });
    P.layer((g) => { D.rect(g, -0.48, 0, 0.96, 0.42, 0.1); D.poly(g, [[-1.12, 5.72], [1.12, 5.72], [0, 6.38]]); }, '#4c546b', { lip: 0.8 });
    P.glow((gc) => D.poly(gc, [[-0.6, 4.7], [0.6, 4.7], [0.75, 5.62], [-0.75, 5.62]]));
  };
  return crossCard(pts, { ...H.cardOpts(0, 0), paint, halves: 'both', angle: 90 });
}

/** Overhead festive café bulb garland strung between the two streetlamps (exact Bezier overlap so 0 dropped parts). */
function makeStringLights(H, { span = 7.4 } = {}) {
  const bulbs = [];
  const count = 7;
  const yEnd = 1.34, yCtrl = 0.62;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = (u - 0.5) * span;
    const wireY = (1 - u) * (1 - u) * yEnd + 2 * (1 - u) * u * yCtrl + u * u * yEnd;
    bulbs.push([x, wireY]);
  }
  const pts = P2.fromDrawing((g) => {
    g.lineWidth = 0.18; g.lineCap = 'round'; g.strokeStyle = '#000';
    g.beginPath();
    g.moveTo(-span / 2, yEnd);
    g.quadraticCurveTo(0, yCtrl, span / 2, yEnd);
    g.stroke();
    for (const [bx, wy] of bulbs) {
      D.rect(g, bx - 0.1, wy - 0.26, 0.2, 0.34);
      D.ell(g, bx, wy - 0.42, 0.22, 0.26);
    }
  }, { w: span + 0.7, h: 1.75, name: 'bulb_garland' });

  const card = makeCard(pts, {
    ...H.cardOpts(0, 0), thickness: 0.06, edgeWidth: 0.04, back: 'mirror', folds: [],
    paint: (P) => {
      P.fill('#362f3d');
      P.felt(0.35);
      for (let i = 0; i < bulbs.length; i++) {
        const [bx, wy] = bulbs[i];
        const col = i % 2 === 0 ? '#ffe999' : '#ffc970';
        P.layer((g) => D.ell(g, bx, wy - 0.42, 0.2, 0.24), col, { lip: 0.75 });
      }
      P.glow((gc) => {
        for (const [bx, wy] of bulbs) D.ell(gc, bx, wy - 0.42, 0.2, 0.24);
      });
    },
  });
  const root = new THREE.Group();
  card.position.y = 4.45;
  root.add(card);
  return root;
}

function makeColumnNode(H, { r = 0.62, h = 7.4, color = '#f3e4c8', capColor = '#f0be4d' } = {}) {
  const fp = P2.shape.ngon(8, r);
  const wallPaint = (P) => {
    P.gradient(P2.shade(color, 0.06), P2.shade(color, -0.1), 0.4);
    P.felt(0.45);
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, 0, P.box.w + 0.2, 0.65), capColor, { lip: 0.8 });
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, h - 0.65, P.box.w + 0.2, 0.65), capColor, { lip: 0.8 });
  };
  return prismFold(fp, {
    h, roof: 'flat', paper: H.paper, center: true,
    print: H.cardOpts(0, 0),
    paints: { wall: wallPaint, roof: (P) => P.fill(capColor) },
  });
}

function makeParkBenchNode(H) {
  return platform({
    w: 4.8, d: 1.7, h: 1.15, paper: H.paper, print: H.cardOpts(0, 0),
    paints: {
      face: (P) => { P.fill('#6b4c38'); P.layer((g) => D.rect(g, -2.2, 0.65, 4.4, 0.42), '#ba7e4c', { lip: 0.8 }); },
      deck: (P) => { P.fill('#c78a56'); P.marks('stripe', { color: '#7d4f2d', alpha: 0.42, size: 0.28, units: true }); },
      support: (P) => P.fill('#6b4c38'),
    },
  });
}

function makeGymRackNode(H) {
  return platform({
    w: 4.4, d: 2.0, h: 2.4, paper: H.paper, print: H.cardOpts(0, 0),
    paints: {
      face: (P) => {
        P.fill('#485266');
        P.layer((g) => { D.rect(g, -2.0, 0.65, 4.0, 0.32); D.rect(g, -2.0, 1.65, 4.0, 0.32); }, '#e84e40', { lip: 0.8 });
        for (const x of [-1.35, -0.45, 0.45, 1.35]) {
          P.layer((g) => { D.ell(g, x, 1.15, 0.32, 0.32); D.ell(g, x, 2.12, 0.36, 0.36); }, '#7d8ba3', { lip: 0.9 });
        }
      },
      deck: (P) => { P.fill('#65718a'); P.marks('rivet', { color: '#eef2f7', alpha: 0.5, size: 0.25 }); },
      support: (P) => P.fill('#485266'),
    },
  });
}

/**
 * Populate architectural 3D backdrops, side walls, columns, practical lights, and low foreground framing
 * for every station in FILM.stations.
 */
export function buildStageDressing(H, ST, C, existingPlaced = []) {
  const fill = {};
  const placed = [...existingPlaced];
  const addHandle = (k, h, x, z, keep = 1.5, glow = false) => {
    if (glow && h?.group) H.glowing(h.group);
    fill[k].push(h);
    placed.push([x, z, keep]);
    return h;
  };

  for (const [k, s] of Object.entries(ST)) {
    fill[k] = [];
    if (s.bare) continue;
    const kind = s.kind || 'meadow';
    const isNight = s.time === 'night' || ((kind === 'date') && s.time !== 'day');
    const rnd = P2.rng(1700 + k.charCodeAt(0) * 13);

    if (kind === 'gym') {
      const [bwPts, bwPaint] = makeBackWall(H, { w: 19.2, h: 9.2, style: 'gym', isNight });
      addHandle(k, H.popup(bwPts, bwPaint, { x: s.x, z: s.z - 8.2, yaw: 0, sway: 0, edge: 0.09 }), s.x, s.z - 8.2, 2.5, true);

      const [lwPts, lwPaint] = makeSideWall({ w: 12.2, h: 8.8, style: 'gym', isNight });
      addHandle(k, H.popup(lwPts, lwPaint, { x: s.x - 9.4, z: s.z - 2.3, yaw: Math.PI * 0.44, sway: 0 }), s.x - 9.4, s.z - 2.3, 2.0, true);
      const [rwPts, rwPaint] = makeSideWall({ w: 12.2, h: 8.8, style: 'gym', isNight });
      addHandle(k, H.popup(rwPts, rwPaint, { x: s.x + 9.4, z: s.z - 2.3, yaw: -Math.PI * 0.44, sway: 0 }), s.x + 9.4, s.z - 2.3, 2.0, true);

      addHandle(k, H.popup(null, null, { node: makeGymRackNode(H), height: 2.4, x: s.x + 6.4, z: s.z - 5.2, yaw: -0.24 }), s.x + 6.4, s.z - 5.2, 2.2);
      for (const sx of [-7.8, 7.8]) {
        addHandle(k, H.popup(null, null, { node: makeColumnNode(H, { r: 0.55, h: 8.2, color: isNight ? '#4c546b' : '#ebe3d4', capColor: '#e84e40' }), height: 8.2, x: s.x + sx, z: s.z - 7.1 }), s.x + sx, s.z - 7.1, 1.5);
      }

      for (const [fx, fz] of [[-5.6, 5.8], [5.8, 5.6]]) {
        const platePts = P2.shape.roundedRect(2.3, 1.05, 0.25);
        const platePaint = (P) => {
          P.fill('#475063');
          P.layer((g) => D.rect(g, -1.05, 0.55, 2.1, 0.36, 0.1), '#e84e40', { lip: 0.8 });
          P.marks('rivet', { color: '#f5ead6', alpha: 0.65, size: 0.22 });
        };
        addHandle(k, H.popup(platePts, platePaint, { x: s.x + fx, z: s.z + fz, yaw: fx < 0 ? 0.22 : -0.22, sway: 0.05 }), s.x + fx, s.z + fz, 1.4);
      }

      if (isNight) {
        H.lamp(s.x - 4.5, 5.5, s.z - 4.2, 1.25, 14, '#ffe2b0');
        H.lamp(s.x + 4.5, 5.5, s.z - 4.2, 1.25, 14, '#ffe2b0');
      }
    } else if (kind === 'street' || kind === 'date') {
      // Mid-ground row of 3 boutique/café houses (muted stone-cream walls at night so glowing golden windows & lamp pools pop!)
      const houseSpecs = [
        { dx: -5.8, dz: -8.0, w: 5.0, wallH: 3.8, roofH: 2.4, roof: isNight ? '#a84e48' : '#d46255', wall: isNight ? '#cfc3b4' : '#f5e4cb', yaw: 0.14 },
        { dx: 0.2,  dz: -8.8, w: 5.6, wallH: 4.2, roofH: 2.6, roof: isNight ? '#4c6a92' : '#6288b4', wall: isNight ? '#d6cabe' : '#f9ecd6', yaw: 0 },
        { dx: 6.0,  dz: -7.9, w: 4.9, wallH: 3.6, roofH: 2.3, roof: isNight ? '#b57b3c' : '#df9c4e', wall: isNight ? '#cbbda8' : '#f2dfc4', yaw: -0.15 },
      ];
      for (const hs of houseSpecs) {
        const node = boxHouse({
          w: hs.w, d: 3.6, wallH: hs.wallH, roofH: hs.roofH,
          colors: { wall: hs.wall, roof: hs.roof, window: '#ffe074', door: '#557288', ink: C.ink },
          paper: H.paper, seed: Math.round(Math.abs(hs.dx) * 13) + 5, print: H.cardOpts(s.x + hs.dx, s.z + hs.dz),
        });
        addHandle(k, H.popup(null, null, { node, height: hs.wallH + hs.roofH, x: s.x + hs.dx, z: s.z + hs.dz, yaw: hs.yaw }), s.x + hs.dx, s.z + hs.dz, 3.2, true);
        if (isNight) {
          // Focused warm window/door light spilling onto the front facade, stoop & cobblestones
          H.lamp(s.x + hs.dx, 1.85, s.z + hs.dz + 2.2, 1.55, 8.6, '#ffa852', 1.25);
        }
      }

      // Far-background hillside town row (receding into blue night haze + DOF golden window bokeh for true 3D depth!)
      const farHouses = [
        { dx: -3.5, dz: -13.8, dy: 0.75, w: 4.6, wallH: 3.5, roofH: 2.2, roof: '#765894', wall: '#bfb4a8', yaw: 0.08, scale: 0.84 },
        { dx: 3.8,  dz: -14.2, dy: 0.85, w: 4.8, wallH: 3.7, roofH: 2.3, roof: '#9e524c', wall: '#c4b8aa', yaw: -0.08, scale: 0.84 },
      ];
      for (const fh of farHouses) {
        const node = boxHouse({
          w: fh.w, d: 3.2, wallH: fh.wallH, roofH: fh.roofH,
          colors: { wall: fh.wall, roof: fh.roof, window: '#ffe47a', door: '#4e6478', ink: C.ink },
          paper: H.paper, seed: Math.round(Math.abs(fh.dx) * 19) + 21, print: H.cardOpts(s.x + fh.dx, s.z + fh.dz),
        });
        const hh = addHandle(k, H.popup(null, null, { node, height: fh.wallH + fh.roofH, x: s.x + fh.dx, z: s.z + fh.dz, scale: fh.scale, yaw: fh.yaw }), s.x + fh.dx, s.z + fh.dz, 2.5, true);
        hh.group.position.y += fh.dy;
      }

      // Layered evening clouds behind far rooftops
      for (const [cx, cz, sc] of [[-5.5, -17.5, 1.18], [4.8, -18.0, 1.25]]) {
        const cPts = P2.shape.cloud(rnd, { w: 8.8, h: 3.4, puffs: 5 });
        const cPaint = (P) => {
          P.gradient(isNight ? '#6e80b5' : '#fff8ec', isNight ? '#465488' : '#e6d8c4', 0);
          P.felt(0.35);
        };
        addHandle(k, H.popup(cPts, cPaint, { x: s.x + cx, z: s.z + cz, scale: sc, yaw: 0, sway: 0.16 }), s.x + cx, s.z + cz, 2.0);
      }

      // Twin 3D glowing streetlamps framed cleanly inside 9:16 + 7-bulb café garland strung between them!
      for (const lx of [-3.65, 3.65]) {
        const lampNode = makeStreetLamp(H);
        addHandle(k, H.popup(null, null, { node: lampNode, height: 6.4, x: s.x + lx, z: s.z - 3.4, yaw: 0.3 }), s.x + lx, s.z - 3.4, 1.6, true);
        if (isNight) {
          H.lamp(s.x + lx, 3.8, s.z - 3.0, 1.75, 10.2, '#ffc062', 1.15);
        }
      }
      if (isNight) {
        const garland = makeStringLights(H, { span: 7.3 });
        addHandle(k, H.popup(null, null, { node: garland, height: 6.2, x: s.x, z: s.z - 3.35, sway: 0.08 }), s.x, s.z - 3.35, 1.2, true);
        // Gentle warm lantern bounce on the center medallion so the couple's faces glow warmly against the blue night
        H.lamp(s.x, 3.6, s.z + 1.4, 1.0, 9.2, '#ffd494', 1.2);
      }

      addHandle(k, H.popup(null, null, { node: makeParkBenchNode(H), height: 1.4, x: s.x, z: s.z - 4.4, yaw: 0 }), s.x, s.z - 4.4, 2.2);
      for (const tx of [-8.8, 8.8]) {
        const tPts = P2.roughen(EX.shape.tree(rnd, { w: 5.6, h: 7.4, lobes: 8, canopy: 0.72, trunk: 0.22 }), rnd);
        const tPaint = EX.paintTree({ leaf: tx < 0 ? C.pink : C.leafA, trunk: C.trunk, ink: C.ink }, { trunkTop: 0.28 });
        addHandle(k, H.popup(tPts, tPaint, { x: s.x + tx, z: s.z - 4.8, cross: true, sway: 0.45 }), s.x + tx, s.z - 4.8, 2.0);
      }
      for (const fx of [-5.6, 5.6]) {
        const fPts = EX.shape.fence({ w: 4.4, h: 1.25, pickets: 6, railH: 0.34 });
        const fPaint = (P) => { P.fill('#efe2cf'); P.felt(0.4); P.innerShade('#5a402c', { alpha: 0.22, blurPx: 6 }); };
        addHandle(k, H.popup(fPts, fPaint, { x: s.x + fx, z: s.z + 5.8, yaw: fx < 0 ? 0.2 : -0.2, sway: 0.08 }), s.x + fx, s.z + 5.8, 1.5);
      }
    } else if (kind === 'hero' || kind === 'stage') {
      const [bwPts, bwPaint] = makeBackWall(H, { w: 19.6, h: 10.6, style: 'hero' });
      addHandle(k, H.popup(bwPts, bwPaint, { x: s.x, z: s.z - 8.4, yaw: 0, sway: 0 }), s.x, s.z - 8.4, 2.5, true);
      const [lwPts, lwPaint] = makeSideWall({ w: 11.8, h: 9.8, style: 'hero' });
      addHandle(k, H.popup(lwPts, lwPaint, { x: s.x - 9.5, z: s.z - 2.4, yaw: Math.PI * 0.43, sway: 0 }), s.x - 9.5, s.z - 2.4, 2.0);
      const [rwPts, rwPaint] = makeSideWall({ w: 11.8, h: 9.8, style: 'hero' });
      addHandle(k, H.popup(rwPts, rwPaint, { x: s.x + 9.5, z: s.z - 2.4, yaw: -Math.PI * 0.43, sway: 0 }), s.x + 9.5, s.z - 2.4, 2.0);

      for (const [cx, cz] of [[-7.2, -6.2], [-4.2, -7.2], [4.2, -7.2], [7.2, -6.2]]) {
        addHandle(k, H.popup(null, null, { node: makeColumnNode(H, { r: 0.58, h: 7.8, color: '#fbf0d9', capColor: '#f2c14e' }), height: 7.8, x: s.x + cx, z: s.z + cz }), s.x + cx, s.z + cz, 1.5);
      }
      H.lamp(s.x, 4.6, s.z + 2.6, 1.15, 14, '#ffe6ad');
    } else if (kind === 'workbench' || kind === 'closeup') {
      const [bwPts, bwPaint] = makeBackWall(H, { w: 18.4, h: 8.8, style: 'workbench' });
      addHandle(k, H.popup(bwPts, bwPaint, { x: s.x, z: s.z - 7.4, yaw: 0, sway: 0 }), s.x, s.z - 7.4, 2.2, true);
      const [lwPts, lwPaint] = makeSideWall({ w: 10.8, h: 8.2, style: 'workbench' });
      addHandle(k, H.popup(lwPts, lwPaint, { x: s.x - 8.9, z: s.z - 2.0, yaw: Math.PI * 0.44, sway: 0 }), s.x - 8.9, s.z - 2.0, 1.8);
      const [rwPts, rwPaint] = makeSideWall({ w: 10.8, h: 8.2, style: 'workbench' });
      addHandle(k, H.popup(rwPts, rwPaint, { x: s.x + 8.9, z: s.z - 2.0, yaw: -Math.PI * 0.44, sway: 0 }), s.x + 8.9, s.z - 2.0, 1.8);
    } else if (kind === 'room' || kind === 'bedroom' || kind === 'clinic' || kind === 'bathroom') {
      const stStyle = kind === 'clinic' ? 'clinic' : 'room';
      const [bwPts, bwPaint] = makeBackWall(H, { w: 18.4, h: 8.8, style: stStyle });
      addHandle(k, H.popup(bwPts, bwPaint, { x: s.x, z: s.z - 7.8, yaw: 0, sway: 0 }), s.x, s.z - 7.8, 2.4, true);
      const [lwPts, lwPaint] = makeSideWall({ w: 11.2, h: 8.4, style: stStyle });
      addHandle(k, H.popup(lwPts, lwPaint, { x: s.x - 9.0, z: s.z - 2.2, yaw: Math.PI * 0.44, sway: 0 }), s.x - 9.0, s.z - 2.2, 1.8);
      const [rwPts, rwPaint] = makeSideWall({ w: 11.2, h: 8.4, style: stStyle });
      addHandle(k, H.popup(rwPts, rwPaint, { x: s.x + 9.0, z: s.z - 2.2, yaw: -Math.PI * 0.44, sway: 0 }), s.x + 9.0, s.z - 2.2, 1.8);
      if (isNight) H.lamp(s.x, 5.2, s.z - 2.6, 1.25, 14, '#ffc978');
    } else {
      for (const [hx, hz, hw, hh, col] of [[-5.5, -11.5, 13, 3.6, '#98b285'], [5.2, -12.8, 14, 4.2, '#7f9e79']]) {
        const hPts = P2.shape.hill(rnd, { w: hw, h: hh, bumps: 3 });
        const hPaint = (P) => { P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0); P.felt(0.5); };
        addHandle(k, H.popup(hPts, hPaint, { x: s.x + hx, z: s.z + hz, yaw: 0, sway: 0.12 }), s.x + hx, s.z + hz, 2.0);
      }
      for (let gz = s.z - 14; gz <= s.z + 8; gz += 3.4) {
        for (let gx = s.x - 14; gx <= s.x + 14; gx += 3.4) {
          const x = gx + (rnd() - 0.5) * 2, z = gz + (rnd() - 0.5) * 2;
          const dx = (x - s.x) / 9.2, dz = (z - s.z) / 6.8;
          if (dx * dx + dz * dz < 1.15) continue;
          if (z > s.z + 3.5 && Math.abs(x - s.x) < 7.5) continue;
          if (rnd() < 0.45) continue;
          if (placed.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 1.4)) continue;
          const isTree = z < s.z - 2 && rnd() < 0.38;
          const pts = isTree
            ? P2.roughen(EX.shape.tree(rnd, { w: 5.2, h: 7.0, lobes: 8, canopy: 0.72, trunk: 0.22 }), rnd)
            : P2.roughen(P2.shape.mound(rnd, { w: 4.0, h: 1.9, lobes: 8, depth: 0.2 }), rnd);
          const paint = isTree
            ? EX.paintTree({ leaf: [C.leafA, C.pink, C.leafC][Math.floor(rnd() * 3)], trunk: C.trunk, ink: C.ink }, { trunkTop: 0.26 })
            : EX.paintBush({ leaf: [C.leafA, C.leafB][Math.floor(rnd() * 2)], accents: [C.pink, C.butter] }, { bands: 2, flowers: true });
          addHandle(k, H.popup(pts, paint, { x, z, scale: 0.85 + rnd() * 0.3, sway: isTree ? 0.5 : 0.2, cross: isTree }), x, z, 1.3);
        }
      }
    }
  }
  return { fill, placed };
}
