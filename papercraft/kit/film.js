// papercraft / kit / film.js (Diorama V2)
// A 3D paper pop-up product film driven by film.json (+ optional timeline.json voice envelope).
// Upgraded with 3D enclosed architectural stages, articulated multi-card paper puppets,
// mechanical 3D pop-up props, dramatic per-shot moods & lamps, paper-life particles/bursts,
// scalloped paper curtain wipes, and low-pitch cinematic 9:16 camera choreography.
// 100% backward-compatible with V1 film.json files.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { imageCard, makeCard } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { STAGE_MOODS, paintStagesGround, buildStageDressing } from './stages.js';
import { buildPuppet, poseSpec } from './puppet.js';
import {
  buildHeroPedestal, buildGateBox, buildBarbell, buildPullupRig,
  buildCallusHand, buildScourPad, buildScrubBrush, buildCushionStack,
  buildStretchRig, buildCrossOut, buildBanner,
} from './mechanisms.js';

// ---- 0. inputs: film.json, optional voice envelope, Vietnamese font, product cutout images --------------------------
const FILM = await (await fetch('./film.json')).json();
let VOICE_ENV = FILM.env || null;
if (!VOICE_ENV && FILM.timeline) {
  try {
    const tlRes = await fetch(FILM.timeline);
    if (tlRes.ok) VOICE_ENV = (await tlRes.json()).env || null;
  } catch {}
}

const KIT = new URL('./', import.meta.url).href;
for (const [file, range] of [
  ['be-vietnam-pro-vietnamese-900-normal.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'],
  ['be-vietnam-pro-latin-900-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
]) {
  const f = new FontFace('BVP', `url(${KIT}${file})`, { weight: '900', unicodeRange: range });
  await f.load();
  document.fonts.add(f);
}
await document.fonts.load('900 40px BVP', 'Đẹp ưu đãi giỏ hàng X-Sport');

const loadImg = (src) => new Promise((ok, no) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = no;
  im.src = src;
});
const productSources = new Set([
  FILM.product.image,
  ...FILM.props.flatMap((prop) => (prop.type === 'product' && prop.image ? [prop.image] : [])),
]);
const productImages = new Map(await Promise.all([...productSources].map(async (src) => [src, await loadImg(src)])));

// ---- 1. palette -----------------------------------------------------------------------------------------------------
const C = {
  ground: '#dfd8c8', washA: '#d6dccb', washB: '#e6d9c5', washC: '#d1dad6', plaza: '#f1e8d2', path: '#efe4ce',
  water: '#7fc3d6', waterDeep: '#4e9fb8', foam: '#f7f3e8', rug: '#e4b2a2', rugB: '#cf8980',
  leafA: '#8fae7c', leafB: '#6f9a7a', leafC: '#b5c27e', pink: '#ec9aa6', coral: '#e46858', butter: '#f2c95c', lilac: '#a99bd0',
  aqua: '#5ea8c4', aquaDeep: '#3b82a0', cream: '#fbf4e4', ink: '#33241f', skin: '#f6cfb0', skinOily: '#ecc28a', hair: '#4a2c24', hairBoy: '#2c201d',
  wall: '#f3e2c8', roof: '#d9786a', roofB: '#7fa8c8', roofC: '#e2a85a', window: '#ffd27a', door: '#6f9aa8', dirt: '#8f7f6a', trunk: '#8a5a3e',
  ...(FILM.palette || {}),
};

// ---- 2. harness with extended dramatic moods & sharper macro lens ---------------------------------------------------
const ST = FILM.stations;
const ALL_MOODS = { ...MOODS, ...STAGE_MOODS, ...(FILM.moods || {}) };
const initialMood = FILM.shots?.[0]?.mood || ST[FILM.shots?.[0]?.at]?.mood || FILM.mood || null;

const H = createHarness({
  ground: C.ground,
  autoOpen: false,
  roam: true,
  moods: ALL_MOODS,
  mood: initialMood,
  bounds: { x0: -64, x1: 64, z0: -68, z1: 42 },
  view: { pitch: 30, dist: 30, target: [ST[FILM.shots[0].at].x, 2.3, ST[FILM.shots[0].at].z] },
  light: {
    key: '#fff3dc', keyIntensity: 3.2, fill: '#e4eeff', fillIntensity: 1.2,
    leak: '#b57842', sky: '#fffaf0', ground: '#d6c2a4', skyIntensity: 0.68,
  },
  lens: {
    haze: '#f2e7d3', saturation: 1.1, exposure: 1.05, contrast: 1.04,
    focusBand: 0.44, ramp: 0.34, maxBlur: 10, highlightBoost: 0.55, vignette: 0.03,
  },
});

const rnd0 = P2.rng(7);
let rnd = rnd0;
const between = (a, b) => a + rnd() * (b - a);
const D = P2.draw2;

// ---- 3. printed architectural ground --------------------------------------------------------------------------------
H.printGround((ctx) => paintStagesGround(ctx, ST, C));

// ---- 4. piece library (classic props + Diorama V2 articulated puppets & 3D mechanisms) ------------------------------
const circle = (cx, cy, r, n = 40) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const onStick = (draw, w, h, stickH, name) =>
  P2.fromDrawing((g) => { draw(g); D.rect(g, -0.09, 0, 0.18, stickH + 0.2); }, { w, h, name });
const ppuOf = (P) => P.g.canvas.width / P.box.w;

const textLayer = (P, str, cx, cy, size, color, { maxW = null } = {}) =>
  P.layer((g) => {
    const k = ppuOf(P);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = `900 ${size * k}px BVP`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    if (maxW) {
      const m = g.measureText(str).width;
      if (m > maxW * k) g.font = `900 ${(size * k * maxW * k) / m}px BVP`;
    }
    g.fillText(str, (cx - P.box.x0) * k, (P.box.y1 - cy) * k);
    g.restore();
  }, color, { lip: 0.8, shadow: 0.9, depth: 0.7 });

function sun() {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: 6.2, rx: 2.4, ry: 2.4, lobes: 14, depth: 0.22, spiky: true, stalk: { w: 0.22, base: 0 } });
  return [pts, (P) => {
    P.fill('#b98a5c');
    P.layer(circle(0, 6.2, 2.7, 60), C.butter, { lip: 0.6 });
    P.layer(circle(0, 6.2, 1.75), '#f7a945');
    P.layer(circle(0, 6.2, 1.15), '#fbd06a');
    P.glow((gc) => D.ell(gc, 0, 6.2, 1.2, 1.2));
  }];
}
function moon() {
  const pts = onStick((g) => D.ell(g, 0, 6, 2, 2), 4.2, 8.2, 4);
  return [pts, (P) => {
    P.fill('#b98a5c');
    P.layer((g) => { g.beginPath(); g.arc(0, 6, 2, 0, 7); g.fill(); }, '#28356a', { lip: 0.5 });
    P.layer((g) => { g.beginPath(); g.arc(0, 6, 1.6, 0, 7); g.arc(0.7, 6.4, 1.4, 0, 7, true); g.fill('evenodd'); }, '#f6e7a6');
    P.glow((gc) => { gc.beginPath(); gc.arc(0, 6, 1.5, 0, 7); gc.fill(); });
  }];
}
function bubble(r = 1) {
  const h = 2.2 + rnd() * 2, pts = onStick((g) => D.ell(g, 0, h, r, r), 2 * r + 0.2, h + r + 0.1, h - r * 0.6);
  return [pts, (P) => {
    P.fill('#c9b089');
    P.layer(circle(0, h, r), '#bfe4ef', { lip: 1 });
    P.layer(circle(-r * 0.12, h + r * 0.1, r * 0.72), '#d9f1f6');
    P.layer(circle(-r * 0.38, h + r * 0.38, r * 0.22), '#ffffff', { shadow: 0.3 });
  }];
}
function foam(w = 4) {
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 9, depth: 0.28 }), rnd);
  return [pts, (P) => {
    P.gradient('#ffffff', '#e4eef2', 0); P.felt(0.4);
    P.layer(P2.shape.mound(rnd, { w: w * 0.7, h: w * 0.38, lobes: 6, depth: 0.25 }), '#fbfdfd', { rim: 0.6 });
    P.marks('dot', { color: '#bfe0ea', alpha: 0.7, size: 0.07, density: 0.6 });
    P.innerShade('#8fb8c8', { alpha: 0.3, blurPx: 8 });
  }];
}
function dirt(w = 2.2) {
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.7, lobes: 6, depth: 0.3 }), rnd);
  return [pts, (P) => {
    P.gradient('#a08c74', '#7a6a58', 0.4); P.felt(0.8);
    P.marks('dot', { color: '#5a4a3a', alpha: 0.6, size: 0.06, density: 0.8 });
    P.draw((g) => {
      g.strokeStyle = '#3b2a2a'; g.lineWidth = 0.08; g.lineCap = 'round';
      const y = w * 0.38;
      g.beginPath(); g.arc(-0.3, y, 0.1, 0, 7); g.arc(0.3, y, 0.1, 0, 7); g.fillStyle = '#3b2a2a'; g.fill();
      g.beginPath(); g.arc(0, y - 0.38, 0.2, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    });
  }];
}
function drop(s = 1) {
  const h = 2.0 + rnd() * 1.4;
  const pts = onStick((g) => {
    g.beginPath(); g.moveTo(0, h + 1.5 * s);
    g.bezierCurveTo(0.85 * s, h + 0.38 * s, 0.85 * s, h - 0.75 * s, 0, h - 0.75 * s);
    g.bezierCurveTo(-0.85 * s, h - 0.75 * s, -0.85 * s, h + 0.38 * s, 0, h + 1.5 * s); g.fill();
  }, 1.9 * s, h + 1.65 * s, h - 0.75 * s);
  return [pts, (P) => {
    P.fill('#c9b089');
    P.layer((g) => {
      g.beginPath(); g.moveTo(0, h + 1.5 * s);
      g.bezierCurveTo(0.85 * s, h + 0.38 * s, 0.85 * s, h - 0.75 * s, 0, h - 0.75 * s);
      g.bezierCurveTo(-0.85 * s, h - 0.75 * s, -0.85 * s, h + 0.38 * s, 0, h + 1.5 * s); g.fill();
    }, C.aqua, { lip: 1 });
    P.layer(circle(-0.24 * s, h, 0.2 * s), '#e6f6fa');
  }];
}
function heart(s = 1) {
  const h = 4.0;
  const hp = (g) => {
    g.beginPath(); g.moveTo(0, h - s);
    g.bezierCurveTo(-1.6 * s, h + 0.1 * s, -0.9 * s, h + 1.3 * s, 0, h + 0.6 * s);
    g.bezierCurveTo(0.9 * s, h + 1.3 * s, 1.6 * s, h + 0.1 * s, 0, h - s); g.fill();
  };
  return [onStick(hp, 3.4 * s, h + 1.3 * s, h - s), (P) => {
    P.fill('#c9b089');
    P.layer(hp, '#e8566a', { lip: 1 });
    P.glow((gc) => hp(gc));
  }];
}
function sparkle(s = 1) {
  const h = 2.8 + rnd() * 1.8;
  const star = (g, k = 1) => {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
      const rr = (i % 2 ? 0.28 : 1) * s * k;
      g.lineTo(Math.cos(a) * rr, h + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  };
  return [onStick(star, 2.1 * s, h + 1.05 * s, h - 0.3 * s), (P) => {
    P.fill('#c9b089');
    P.layer((g) => star(g), C.butter, { lip: 1 });
    P.layer((g) => star(g, 0.5), '#fff3c4');
    P.glow((gc) => star(gc, 0.65));
  }];
}
function label(text, opts = {}) {
  if (opts.banner !== false && (String(text).includes('|') || opts.style === 'banner')) {
    return buildBanner(text, opts, textLayer);
  }
  const { bg = C.cream, fg = '#283044', accent = '#df4b3f', size = 0.68, high = 3.8 } = opts;
  const w = Math.max(2.8, String(text).length * size * 0.58 + 1.15), h = size * 1.8, y0 = high;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w / 2, y0, w, h, h * 0.32);
    D.rect(g, -0.13, 0, 0.26, y0 + 0.22);
  }, { w: w + 0.2, h: y0 + h + 0.1, name: 'label' });
  return [pts, (P) => {
    P.fill('#8f6945');
    P.layer((g) => D.rect(g, -w / 2, y0, w, h, h * 0.32), accent, { lip: 0.9, shadow: 0.8 });
    P.layer((g) => D.rect(g, -w / 2 + 0.16, y0 + 0.15, w - 0.32, h - 0.3, h * 0.26), bg, { shadow: 0.4 });
    for (const rx of [-w / 2 + 0.38, w / 2 - 0.38]) {
      P.layer((g) => D.ell(g, rx, y0 + h * 0.5, 0.08, 0.08), '#efc264', { lip: 0.9 });
    }
    textLayer(P, text, 0, y0 + h * 0.5, size, fg, { maxW: w - 0.95 });
  }];
}
function mirror() {
  const draw = (g) => { D.ell(g, 0, 4.4, 1.7, 2.2); D.rect(g, -0.2, 0.3, 0.4, 2.4); D.rect(g, -1.1, 0, 2.2, 0.4, 0.15); };
  return [P2.fromDrawing(draw, { w: 3.6, h: 6.8, name: 'mirror' }), (P) => {
    P.fill('#d9a35a'); P.layer(draw, '#e8b96a', { lip: 1 });
    P.layer((g) => D.ell(g, 0, 4.4, 1.35, 1.85), '#cfe6ee');
    P.layer((g) => D.poly(g, [[-0.8, 5.4], [-0.3, 5.9], [0.6, 3.6], [0.1, 3.1]]), '#f2fafc', { shadow: 0.2 });
  }];
}
function lipstick() {
  const draw = (g) => { D.rect(g, -0.4, 0, 0.8, 1.4, 0.1); D.rect(g, -0.3, 1.35, 0.6, 0.6); D.poly(g, [[-0.25, 1.9], [0.25, 1.9], [0.25, 2.3], [-0.25, 2.6]]); };
  return [P2.fromDrawing(draw, { w: 1, h: 2.7 }), (P) => {
    P.fill('#3b2a3a'); P.layer((g) => D.rect(g, -0.3, 1.35, 0.6, 0.6), '#e8c46a');
    P.layer((g) => D.poly(g, [[-0.25, 1.9], [0.25, 1.9], [0.25, 2.3], [-0.25, 2.6]]), C.coral);
  }];
}
function compact() {
  const draw = (g) => D.ell(g, 0, 1.0, 1.0, 1.0);
  return [P2.fromDrawing(draw, { w: 2.1, h: 2.1 }), (P) => {
    P.fill(C.pink); P.layer((g) => D.ell(g, 0, 1, 0.75, 0.75), '#f6d7c8');
    P.layer((g) => D.ell(g, 0, 1, 0.45, 0.45), '#f2b9a6');
  }];
}
function badge(text, opts = {}) {
  const hasStick = opts.stick !== false;
  const R = 2.35, h = hasStick ? 5.0 : 2.45;
  const burst = (g) => {
    g.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, rr = i % 2 ? R * 0.84 : R;
      g.lineTo(Math.cos(a) * rr, h + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  };
  const pts = hasStick
    ? onStick(burst, 2 * R + 0.15, h + R + 0.1, h - R * 0.8, 'badge')
    : P2.fromDrawing(burst, { w: 2 * R + 0.15, h: h + R + 0.1, name: 'badge_nostick' });
  return [pts, (P) => {
    P.fill('#9c7048');
    P.layer(burst, '#e63e34', { lip: 1, shadow: 0.9 });
    P.layer((g) => D.ell(g, 0, h, R * 0.72, R * 0.72), '#ffd563', { lip: 0.8 });
    textLayer(P, text, 0, h, 0.82, '#b8251e', { maxW: R * 1.28 });
  }];
}
function cart(text, opts = {}) {
  const hasStick = opts.stick !== false;
  const ptr = !hasStick && opts.pointer === 'downLeft';
  const w = opts.w || 7.2, hh = opts.h || 2.15;
  const y0 = hasStick ? 2.4 : (ptr ? 0.56 : 0.08);
  const drawBody = (g) => {
    D.rect(g, -w / 2, y0, w, hh, 0.65);
    if (ptr) {
      D.poly(g, [
        [-w / 2 + 0.95, y0 + 0.22],
        [-w / 2 + 1.95, y0 + 0.22],
        [-w / 2 + 0.68, 0.06],
      ]);
    }
  };
  const drawInner = (g) => {
    D.rect(g, -w / 2 + 0.14, y0 + 0.14, w - 0.28, hh - 0.28, 0.54);
    if (ptr) {
      D.poly(g, [
        [-w / 2 + 1.08, y0 + 0.26],
        [-w / 2 + 1.78, y0 + 0.26],
        [-w / 2 + 0.86, 0.22],
      ]);
    }
  };
  const draw = hasStick
    ? (g) => { drawBody(g); D.rect(g, -0.14, 0, 0.28, y0 + 0.2); }
    : drawBody;
  const pts = P2.fromDrawing(draw, {
    w: w + 0.24,
    h: y0 + hh + 0.12,
    name: hasStick ? 'cart' : (ptr ? 'cart_ptr' : 'cart_nostick'),
  });
  return [pts, (P) => {
    P.fill('#8f6945');
    P.layer(drawBody, '#efc264', { lip: 1 });
    P.layer(drawInner, '#e23b32', { lip: 0.8, shadow: 0.6 });
    if (!hasStick) {
      P.layer((g) => {
        D.ell(g, w / 2 - 0.46, y0 + hh - 0.44, 0.11, 0.11);
        D.ell(g, w / 2 - 0.46, y0 + 0.44, 0.11, 0.11);
      }, '#ffd97d', { lip: 0.5 });
    }
    P.layer((g) => {
      const x = -w / 2 + 1.16, y = y0 + 0.42;
      g.fillRect(x - 0.55, y + 0.55, 1.08, 0.66);
      g.beginPath(); g.arc(x - 0.34, y + 0.28, 0.17, 0, 7); g.arc(x + 0.34, y + 0.28, 0.17, 0, 7); g.fill();
      g.fillRect(x - 0.84, y + 1.10, 0.40, 0.14);
    }, '#ffffff', { lip: 0.4 });
    textLayer(P, text, 0.66, y0 + hh * 0.5, 0.8, '#ffffff', { maxW: w - 2.55 });
  }];
}

const DRESS = {
  bush: () => { const w = between(3.6, 5); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 7, depth: 0.16 }), rnd), EX.paintBush({ leaf: [C.leafA, C.leafB][Math.floor(rnd() * 2)] }, { bands: 2, flowers: rnd() < 0.5 })]; },
  flowers: () => [P2.roughen(P2.shape.mound(rnd, { w: 4.5, h: 1.7, lobes: 10, depth: 0.25 }), rnd), EX.paintBush({ leaf: '#86a774', accents: [C.pink, C.butter] }, { bands: 0, flowers: true, motifs: false })],
  tuft: () => [P2.shape.mound(rnd, { w: 2.8, h: 2.0, lobes: 7, depth: 0.42 }), EX.paintBush({ leaf: '#9fb27a' }, { bands: 1, flowers: false, motifs: false })],
  tree: () => { const h = between(6.5, 8.5); return [P2.roughen(EX.shape.tree(rnd, { w: h * 0.78, h, lobes: 8, canopy: 0.74, trunk: 0.22 }), rnd), EX.paintTree({ leaf: [C.leafA, C.pink, C.leafC, C.leafB][Math.floor(rnd() * 4)], trunk: C.trunk, ink: C.ink }, { trunkTop: 0.26 })]; },
  rock: () => { const w = between(2.6, 3.6); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), rnd), EX.paintRock({ stone: '#c9bba8', ink: C.ink })]; },
  reeds: () => [P2.shape.mound(rnd, { w: 2.6, h: 3.2, lobes: 9, depth: 0.42 }), EX.paintBush({ leaf: '#7fa48a' }, { bands: 1, flowers: false, motifs: false })],
  pot: () => { const draw = (g) => { D.poly(g, [[-0.7, 0], [0.7, 0], [0.9, 1.3], [-0.9, 1.3]]); D.ell(g, 0, 2.3, 1.2, 1.1); }; return [P2.fromDrawing(draw, { w: 2.5, h: 3.5 }), (P) => { P.fill(C.leafB); P.layer((g) => D.ell(g, 0, 2.3, 1.2, 1.1), C.leafA, { lip: 1 }); P.marks('dot', { color: C.pink, alpha: 0.8, size: 0.08, density: 0.5 }); P.layer((g) => D.poly(g, [[-0.7, 0], [0.7, 0], [0.9, 1.3], [-0.9, 1.3]]), C.coral); }]; },
};

const PIECE = {
  ...Object.fromEntries(Object.entries(DRESS).map(([k, f]) => [k, () => f()])),
  sun, moon, foam: (p) => foam(p.w || 4), dirt: (p) => dirt(p.w || 2.2), drop: (p) => drop(p.s || 1),
  heart: (p) => heart(p.s || 1), sparkle: (p) => sparkle(p.s || 1), bubble: (p) => bubble(p.r || 1),
  label: (p) => label(p.text, p), banner: (p) => buildBanner(p.text, p, textLayer),
  crossOut: (p) => buildCrossOut(H, p),
  mirror, lipstick, compact, badge: (p) => badge(p.text, p), cart: (p) => cart(p.text, p),
};

// 3D Node Builders (multi-card articulated or volumetric structures)
const NODE_BUILDERS = {
  girl: (p, seed) => ({
    node: buildPuppet(H, { kind: 'girl', role: p.role || 'casual', mood: p.mood || 'happy', shirt: p.color, pants: p.pants, hairColor: p.hair, pose: p.pose, gloves: !!p.gloves, holdL: p.holdL || null, holdR: p.holdR || null, seed, C }),
    height: 4.8,
  }),
  boy: (p, seed) => ({
    node: buildPuppet(H, { kind: 'boy', role: p.role || 'casual', mood: p.mood || 'happy', shirt: p.color, pants: p.pants, hairColor: p.hair, pose: p.pose, gloves: !!p.gloves, holdL: p.holdL || null, holdR: p.holdR || null, seed, C }),
    height: 4.9,
  }),
  pedestal: (p, seed) => buildHeroPedestal(H, { ...p, seed }),
  gateBox: (p, seed) => buildGateBox(H, { ...p, seed }),
  barbell: (p, seed) => buildBarbell(H, { ...p, seed }),
  pullupBar: (p, seed) => buildPullupRig(H, { ...p, seed }),
  callusHand: (p, seed) => buildCallusHand(H, { ...p, seed }),
  scourPad: (p, seed) => buildScourPad(H, { ...p, seed }),
  scrubBrush: (p, seed) => buildScrubBrush(H, { ...p, seed }),
  cushionStack: (p, seed) => buildCushionStack(H, { ...p, seed }),
  stretchRig: (p, seed) => buildStretchRig(H, { ...p, seed }),
};

if (FILM.pieces) {
  const { makePieces } = await import(new URL(FILM.pieces, document.baseURI));
  Object.assign(PIECE, makePieces(P2, C));
}

// ---- 5. place props & build 3D enclosed stage architecture ----------------------------------------------------------
const handles = {}, propDefs = {}, dynamicNodes = [], puppets = [];
const put = (pts, paint, o) => H.popup(pts, paint, { yaw: (rnd() - 0.5) * 0.1, ...o });
const placed = [];

for (const p of FILM.props) {
  const seed = p.id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  rnd = P2.rng(seed);
  const s = ST[p.at], x = s.x + (p.dx || 0), z = s.z + (p.dz || 0);
  let h;

  if (p.type === 'product') {
    const image = productImages.get(p.image || FILM.product.image);
    const node = imageCard(image, {
      height: p.height || FILM.product.height || 7.2,
      paper: H.paper,
      rim: p.rim ?? 0.055,
      tooth: p.tooth ?? FILM.product.tooth ?? 0.28,
      contact: p.contact ?? FILM.product.contact ?? 0.14,
      cross: !!p.cross,
    });
    h = H.popup(null, null, { node, height: p.height || FILM.product.height || 7.2, x, z, yaw: p.yaw || 0, scale: p.scale || 1, sway: p.sway ?? 0.08, order: 0 });
  } else if (p.type === 'house') {
    const node = boxHouse({
      w: p.w || 4.6, d: 3.6, wallH: 3.2, roofH: 2.4,
      colors: { wall: C.wall, roof: p.color || C.roof, window: C.window, door: C.door, ink: C.ink },
      paper: H.paper, seed: placed.length + 3, print: H.cardOpts(x, z),
    });
    h = H.popup(null, null, { node, height: 5.6, x, z, yaw: p.yaw || 0, scale: p.scale || 1 });
    H.glowing(h.group);
  } else if (NODE_BUILDERS[p.type]) {
    const built = NODE_BUILDERS[p.type](p, seed);
    h = H.popup(null, null, { node: built.node, height: built.height, x, z, yaw: p.yaw ?? 0, scale: p.scale || 1, sway: p.sway ?? 0.12 });
    if (built.glow) H.glowing(h.group);
    if (built.node.userData.tick) dynamicNodes.push(built.node);
    if (built.node.userData.puppet) puppets.push({ id: p.id, prop: p, node: built.node, handle: h });
  } else {
    const make = PIECE[p.type];
    if (!make) throw new Error('film.json: no piece type ' + p.type);
    const [pts, paint] = make(p);
    h = put(pts, paint, { x, z, scale: p.scale || 1, sway: p.sway ?? 0.2, ...(p.yaw != null ? { yaw: p.yaw } : {}) });
    H.glowing(h.group);
  }

  if (p.dy) h.group.position.y += p.dy;
  else if ((p.type === 'banner' || p.type === 'cart') && p.stick === false && p.high) h.group.position.y += p.high;
  handles[p.id] = h;
  propDefs[p.id] = p;
  placed.push([x, z, p.keep ?? 1.5]);
}

const { fill } = buildStageDressing(H, ST, C, placed);

// ---- 5b. Paper-life living atmosphere & 3D confetti/star celebration bursts -----------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 19, wind: [0.85, 0.35], box: { w: 22, d: 20, h: 6.5 } });
const atm = FILM.atmosphere || {};
if (atm.motes !== false) {
  life.motes({
    count: atm.moteCount ?? 46,
    colors: atm.moteColors || ['#ffe49e', '#ffd07b', '#fff5d6'],
    size: [0.035, 0.065],
    speed: [0.15, 0.38],
    height: [0.3, 2.6],
    rise: 0.08,
    glow: atm.moteGlow ?? 1.15,
  });
}
if (atm.fallers) {
  life.fallers({
    count: atm.fallerCount ?? 26,
    cut: atm.fallerCut || 'petal',
    colors: atm.fallerColors || ['#f4b6c2', '#ffe39e', '#fbf0dc'],
    size: [0.16, 0.26],
    fall: [0.45, 0.85],
  });
}
const puffEmitters = (FILM.puffs || []).map((pf) => {
  const s = ST[pf.at] || { x: 0, z: 0 };
  return [s.x + (pf.dx || 0), pf.dy ?? 1.5, s.z + (pf.dz || 0)];
});
if (puffEmitters.length) {
  life.puffs({ at: puffEmitters, perEmitter: 4, life: 3.2, rise: 0.55, size: [0.18, 0.44], colors: ['#f5eee0', '#d8ebf2'] });
}
const starBursts = life.bursts({
  capacity: 120,
  cut: 'confetti',
  colors: ['#ffd45e', '#e8483d', '#fff4dc', '#5cc9e8'],
  size: [0.11, 0.2],
  gravity: 1.45,
});

for (const b of FILM.bursts || []) {
  H.cue(b.t, () => {
    const s = ST[b.at] || ST[FILM.shots[0].at];
    starBursts.spawn([s.x + (b.dx || 0), b.dy ?? 3.4, s.z + (b.dz || 0)], {
      count: b.count ?? 32,
      colors: b.colors || ['#ffd45e', '#e8483d', '#fff4dc', '#5cc9e8'],
      speed: [1.3, 2.5],
      upBoost: 1.15,
      scale: b.scale ?? 1.15,
    });
  });
}

// ---- 5c. Scalloped Paper Curtain Wipe (like 00:24 in mẫu.mp4) -------------------------------------------------------
const WIPES = FILM.wipes || [];
let wipeMesh = null;
if (WIPES.length) {
  const wPts = P2.shape.waves(P2.rng(43), { w: 18, h: 16, crests: 7 });
  wipeMesh = makeCard(wPts, {
    paper: H.paper, thickness: 0.1, edgeWidth: 0.08, pxPerUnit: 36, effects: 1, seed: 88,
    paint: (P) => {
      P.gradient('#342a45', '#221c30', 0);
      P.felt(0.6);
      P.marks('scallop', { color: '#efc264', alpha: 0.55, size: 0.9, units: true });
    },
  });
  wipeMesh.visible = false;
  H.scene.add(wipeMesh);
}

// ---- 6. cues, events, articulated puppet acts, and prop movements ---------------------------------------------------
const firstShot = {};
for (const sh of FILM.shots) if (firstShot[sh.at] == null) firstShot[sh.at] = sh.start;
for (const [k, t0] of Object.entries(firstShot)) {
  H.cue(Math.max(0.01, t0 - 0.4), () =>
    (fill[k] || []).forEach((h, i) => H.fold(h, true, 0.02 + (i % 7) * 0.045)),
  );
}

const props = Object.values(handles);
const hideAll = () => props.forEach((h) => { h.group.visible = false; });
hideAll();
H.onRestart(() => {
  hideAll();
  life.reset(H.target);
});

for (const ev of FILM.events) {
  for (const id of [...(ev.up || []), ...(ev.down || [])]) {
    if (!handles[id]) throw new Error('film.json: no prop ' + id);
  }
  H.cue(ev.t, () => {
    (ev.up || []).forEach((id, i) => {
      handles[id].group.visible = true;
      H.fold(handles[id], true, i * (ev.stagger ?? 0.08));
    });
    (ev.down || []).forEach((id, i) => H.fold(handles[id], false, i * (ev.stagger ?? 0.05)));
  });
  if (ev.down) {
    H.cue(ev.t + 1.35, () =>
      ev.down.forEach((id) => { if (handles[id].open === 0) handles[id].group.visible = false; }),
    );
  }
}

// Keyframed puppet acts: [{ id, t, pose, mood, dur }]
const ACTS = (FILM.acts || []).slice().sort((a, b) => a.t - b.t);
const lerpNum = (a, b, u) => a + (b - a) * u;

function updatePuppets(t) {
  const envVal = VOICE_ENV ? (VOICE_ENV[Math.min(VOICE_ENV.length - 1, Math.max(0, Math.floor(t * 30)))] || 0) : (0.35 + 0.35 * Math.sin(t * 9.5));
  const talkOpen = envVal > 0.24 && Math.sin(t * 17.5) > -0.15;

  for (const { id, prop, node, handle } of puppets) {
    if (!handle.group.visible) continue;
    const pup = node.userData.puppet;
    let curPose = poseSpec(prop.pose, prop.mood);
    let curMood = prop.mood || 'happy';
    let curGloves = !!prop.gloves;
    let curHoldL = prop.holdL || null;
    let curHoldR = prop.holdR || null;

    for (const act of ACTS) {
      if (act.id !== id || t < act.t) continue;
      const targetSpec = poseSpec(act.pose || prop.pose, act.mood || curMood);
      const u = Math.min(1, (t - act.t) / Math.max(0.08, act.dur ?? 0.28));
      const e = u * u * (3 - 2 * u);
      curPose = {
        armL: lerpNum(curPose.armL, targetSpec.armL, e),
        armR: lerpNum(curPose.armR, targetSpec.armR, e),
        headZ: lerpNum(curPose.headZ, targetSpec.headZ, e),
        headX: lerpNum(curPose.headX, targetSpec.headX, e),
        lean: lerpNum(curPose.lean, targetSpec.lean, e),
      };
      if (act.mood && u > 0.35) curMood = act.mood;
      if (act.gloves !== undefined && u > 0.2) curGloves = !!act.gloves;
      if (act.holdL !== undefined && u > 0.15) curHoldL = act.holdL;
      if (act.holdR !== undefined && u > 0.15) curHoldR = act.holdR;
    }

    // Subtle voice-driven nod & arm gesture micro-life
    const ph = id.length * 1.37;
    const breathe = Math.sin(t * 2.6 + ph) * 0.035;
    const gesture = prop.talk === false ? 0 : envVal * 0.12 * Math.sin(t * 8.2 + ph);
    pup.applyPose({
      armLAng: curPose.armL - breathe - gesture,
      armRAng: curPose.armR + breathe + gesture,
      headZ: curPose.headZ + Math.sin(t * 1.9 + ph) * 0.025,
      headX: curPose.headX + (prop.talk === false ? 0 : envVal * 0.06),
      lean: curPose.lean,
      talkOpen: prop.talk !== false && talkOpen,
      nextMood: curMood,
      nextGloves: curGloves,
      nextHoldL: curHoldL,
      nextHoldR: curHoldR,
    });
  }
}

const MOVES = (FILM.moves || []).slice().sort((a, b) => a.t - b.t);
const IDLE = FILM.idle || {};
for (const m of MOVES) if (!handles[m.id]) throw new Error('film.json moves: no prop ' + m.id);
const home = Object.fromEntries(Object.entries(handles).map(([id, h]) => [id, h.group.position.clone()]));
const baseYaw = Object.fromEntries(Object.entries(handles).map(([id, h]) => [id, h.group.rotation.y]));
const startOf = {};
for (const m of MOVES) if (startOf[m.id] == null) startOf[m.id] = m.from ? [m.from[0], m.from[1]] : [0, 0];

const placeAt = (id, t) => {
  let at = startOf[id] || [0, 0], y = 0, roll = 0;
  for (const m of MOVES) {
    if (m.id !== id || t < m.t) continue;
    const a = m.from && m === MOVES.find((q) => q.id === id) ? m.from : at;
    const b = m.to || (m.from ? [0, 0] : at);
    const u = Math.min(1, (t - m.t) / (m.dur || 1));
    const e = m.style === 'hop' ? u : u * u * (3 - 2 * u);
    const pos = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    if (u < 1) {
      if (m.style === 'walk') {
        const st = m.steps || Math.max(2, Math.round((m.dur || 1) * 3.4)), ph = u * st * Math.PI;
        y = Math.abs(Math.sin(ph)) * (m.height ?? 0.24);
        roll = Math.sin(ph) * 0.075;
      } else if (m.style === 'hop') {
        const n = m.steps || 1, ph = u * n;
        y = Math.sin((ph % 1) * Math.PI) * (m.height ?? 0.95);
      }
    }
    at = u < 1 ? pos : b;
    if (u < 1) return { at: pos, y, roll };
  }
  return { at, y, roll };
};

const moving = new Set([...MOVES.map((m) => m.id), ...Object.keys(IDLE)]);
const applyMoves = (t, dt = 1 / 60) => {
  for (const id of moving) {
    const h = handles[id];
    if (!h) continue;
    const p = placeAt(id, t), I = IDLE[id], hz = I?.hz ?? 0.65, ph = I?.phase ?? id.length;
    const bob = I?.bob ? (0.5 + 0.5 * Math.sin(t * hz * 6.283 + ph)) * I.bob : 0;
    h.group.position.set(home[id].x + p.at[0], home[id].y + p.y + bob, home[id].z + p.at[1]);
    h.group.rotation.z = p.roll;
    h.group.rotation.y = baseYaw[id] + (I?.sway ? Math.sin(t * hz * 6.283 * 0.7 + ph) * I.sway : 0);
  }
  for (const node of dynamicNodes) node.userData.tick(t);
  updatePuppets(t);
  life.update(dt, H.target);
};
applyMoves(0, 0);
H.onStep((t, dt) => applyMoves(t, dt));
H.onRestart(() => applyMoves(0, 0));

// ---- 6b. Per-shot Mood & Light Transitions --------------------------------------------------------------------------
const LK = FILM.light || [];
const hasShotMoods = FILM.shots.some((s) => s.mood || ST[s.at]?.mood);

H.onStep((t) => {
  if (hasShotMoods) {
    let idx = 0;
    for (let i = 0; i < FILM.shots.length; i++) if (t >= FILM.shots[i].start) idx = i;
    const curShot = FILM.shots[idx];
    const curMood = curShot.mood || ST[curShot.at]?.mood || 'crispDay';
    const prevShot = idx > 0 ? FILM.shots[idx - 1] : curShot;
    const prevMood = prevShot.mood || ST[prevShot.at]?.mood || curMood;
    const blend = Math.min(1, Math.max(0, (t - curShot.start) / (curShot.moodFade ?? 0.45)));
    H.mixMood(prevMood, curMood, blend * blend * (3 - 2 * blend));
  } else if (LK.length) {
    let k = LK[0][1];
    for (let i = 0; i < LK.length; i++) {
      if (t >= LK[i][0]) k = LK[i][1];
      if (i + 1 < LK.length && t >= LK[i][0] && t < LK[i + 1][0]) {
        const u = (t - LK[i][0]) / (LK[i + 1][0] - LK[i][0]);
        k = LK[i][1] + (LK[i + 1][1] - LK[i][1]) * u * u * (3 - 2 * u);
      }
    }
    H.mixMood('day', FILM.lightTo || 'dusk', k);
  }
});

// ---- 7. Cinematic 9:16 Camera (low pitch, orbit, punch zoom, impact shake, paper wipe) ------------------------------
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u);
const pair = (v) => (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' ? v : [v, v]);
const shotAt = (t) => {
  let s = FILM.shots[0];
  for (const sh of FILM.shots) if (t >= sh.start) s = sh;
  return s;
};

const cam = (t, withImpulses = true) => {
  const s = shotAt(t), st = ST[s.at];
  const localT = Math.max(0, t - s.start);
  const dur = Math.max(0.1, s.end - s.start);
  const u = ease(Math.min(1, localT / dur));

  const T = s.target || [0, 2.3, 0];
  const o = Array.isArray(T[0]) ? lerp(T[0], T[1], u) : T;
  const tgt = [st.x + o[0], o[1], st.z + o[2]];

  const [d0, d1] = pair(s.dist ?? 25);
  const [a0, a1] = pair(s.azim ?? 0);
  const [p0, p1] = pair(s.pitch ?? 25);

  let dist = lerp(d0, d1, u);
  const azim = lerp(a0, a1, u);
  const pitchDeg = lerp(p0, p1, u);

  if (withImpulses) {
    // Punch zoom impulse at start of shot
    if (s.punch) {
      const amp = typeof s.punch === 'number' ? s.punch : 2.2;
      const pu = Math.min(1, localT / 0.36);
      dist -= amp * Math.sin(pu * Math.PI) * (1 - pu * 0.5);
    }
    // Damped camera shake at s.shakeAt (or shot start)
    if (s.shake) {
      const st0 = s.shakeAt ?? s.start;
      const dtS = t - st0;
      if (dtS >= 0 && dtS < 0.48) {
        const mag = (typeof s.shake === 'number' ? s.shake : 0.42) * Math.exp(-dtS * 6.5);
        tgt[0] += Math.sin(dtS * 58) * mag;
        tgt[1] += Math.cos(dtS * 71) * mag * 0.65;
      }
    }
  }

  return {
    tgt, dist, yaw: azim, pitchDeg,
    pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.08 }),
  };
};

const cuts = FILM.shots.slice(1).map((s) => s.start);
const check = checkContinuity((t) => cam(t, false), { duration: FILM.duration, fps: 30, cuts, maxPosStep: 1.6, maxDistStep: 1.6 });
if (!check.ok) console.warn('camera path jumps inside a shot', JSON.stringify(check.issues.slice(0, 5)));

const _fwd = new THREE.Vector3(), _right = new THREE.Vector3(), _up = new THREE.Vector3();

H.setCameraController((t, dt, ctx) => {
  const c = cam(t, true);
  ctx.target.set(...c.tgt);
  ctx.camera.position.set(...c.pos);
  ctx.camera.lookAt(ctx.target);
  ctx.camera.updateMatrixWorld();
  ctx.fitShadow(ctx.lights, ctx.target);
  const s = shotAt(t);
  ctx.post.o.focusBand = s.band ?? 0.44;
  ctx.post.o.maxBlur = s.blur ?? 10;
  ctx.post.apply?.();

  // Position full-frame scalloped paper curtain wipe across camera lens during wipe windows
  if (wipeMesh) {
    const active = WIPES.find((w) => Math.abs(t - w.t) <= (w.dur ?? 0.55) * 0.5);
    if (!active) {
      wipeMesh.visible = false;
    } else {
      const dur = active.dur ?? 0.55;
      const u = (t - (active.t - dur * 0.5)) / dur; // 0 -> 1 across cut
      wipeMesh.visible = true;
      ctx.camera.getWorldDirection(_fwd);
      _right.set(1, 0, 0).applyQuaternion(ctx.camera.quaternion);
      _up.set(0, 1, 0).applyQuaternion(ctx.camera.quaternion);
      const slideX = (u - 0.5) * 16 * (active.dir ?? 1);
      wipeMesh.position.copy(ctx.camera.position)
        .addScaledVector(_fwd, 9.5)
        .addScaledVector(_right, slideX)
        .addScaledVector(_up, -7.2);
      wipeMesh.quaternion.copy(ctx.camera.quaternion);
    }
  }
});

H.start();
