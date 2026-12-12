// papercraft / kit / film.js: a paper pop-up product film driven by a film.json next to the page.
// The page folder holds film.json (stations, props, events, shots: written per product, synced to the voice) and the
// product cutout PNG. This file is the fixed engine: the world, the library of pieces, the cues, the camera, the light.
// Built on xikhar/papercraft (MIT): harness.js and lib/ are its plumbing, unchanged.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { imageCard } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';

// ---- 0. inputs: film.json, the Vietnamese font, the product image ------------------------------------------------
const FILM = await (await fetch('./film.json')).json();
const KIT = new URL('./', import.meta.url).href;
for (const [file, range] of [['be-vietnam-pro-vietnamese-900-normal.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'],
  ['be-vietnam-pro-latin-900-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]) {
  const f = new FontFace('BVP', `url(${KIT}${file})`, { weight: '900', unicodeRange: range }); await f.load(); document.fonts.add(f);
}
await document.fonts.load('900 40px BVP', 'Đẹp ưu đãi giỏ hàng');
const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const productImg = await loadImg(FILM.product.image);

// ---- 1. palette (pastel skincare: aqua lead from the product, coral and butter accents, cream paper) --------------
const C = {
  ground: '#e4e0cf', washA: '#d9dfcc', washB: '#e8dcc8', washC: '#d3dcd6', plaza: '#f1e8d2', path: '#f3e9d4',
  water: '#7fc3d6', waterDeep: '#4e9fb8', foam: '#f7f3e8', rug: '#e9b8a8', rugB: '#d68f86',
  leafA: '#8fae7c', leafB: '#6f9a7a', leafC: '#b5c27e', pink: '#ec9aa6', coral: '#e8705f', butter: '#f2c95c', lilac: '#a99bd0',
  aqua: '#6fb8d2', aquaDeep: '#3f8db0', cream: '#fbf4e4', ink: '#3b2a2a', skin: '#f6cfb0', skinOily: '#ecc28a', hair: '#4a2c24', hairBoy: '#2f2220',
  wall: '#f3e2c8', roof: '#d9786a', roofB: '#7fa8c8', roofC: '#e2a85a', window: '#ffd27a', door: '#6f9aa8', dirt: '#8f7f6a', trunk: '#8a5a3e',
  ...(FILM.palette || {}),
};

// ---- 2. the harness: no hero, cues instead of the automatic rise, a scripted camera --------------------------------
const ST = FILM.stations;
const H = createHarness({ ground: C.ground, autoOpen: false, roam: true, bounds: { x0: -56, x1: 56, z0: -60, z1: 34 },
  view: { pitch: 44, dist: 34, target: [ST[FILM.shots[0].at].x, 2, ST[FILM.shots[0].at].z] },
  light: { key: '#fff0dc', keyIntensity: 2.9, fill: '#f4e6dc', fillIntensity: 0.9, leak: '#9a6a7a', sky: '#fff6ea', ground: '#c9b8a0' },
  lens: { haze: '#e9dcc4', saturation: 1.0, exposure: 0.86, contrast: 1.12 } });
const rnd0 = P2.rng(7);
let rnd = rnd0;
const between = (a, b) => a + rnd() * (b - a);
const D = P2.draw2;

// ---- 3. the printed ground: soft washes, a pale plaza at each station, its own floor (pool, rug, lane) -------------
const ell = (cx, cz, rx, rz, n = 48, wob = 0.06, ph = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + wob * Math.sin(a * 3 + ph) + wob * 0.6 * Math.sin(a * 5 + ph * 2); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, drifts, line }) => {
  washes([C.washA, C.washB, C.washC, C.washA]);
  const names = Object.keys(ST);
  // lanes joining the stations: torn pale strips (the leading lines a cut lands on)
  for (let i = 0; i + 1 < names.length; i++) {
    const a = ST[names[i]], b = ST[names[i + 1]], mid = [(a.x + b.x) / 2 + (r() - 0.5) * 8, (a.z + b.z) / 2 + (r() - 0.5) * 6];
    const pts = P2.pathLine([[a.x, a.z], mid, [b.x, b.z]]).pts;
    line(pts, 2.4, C.path);
  }
  for (const k of names) {
    const s = ST[k];
    torn(ell(s.x, s.z, 9.5, 7, 48, 0.07, r() * 6), C.plaza);
    if (s.kind === 'pool') {
      torn(ell(s.x, s.z + 1.5, 7.2, 4.4, 56, 0.05, 1), '#f2ead6');
      torn(ell(s.x, s.z + 1.5, 6.6, 3.9, 56, 0.05, 1), C.water, 'rgba(250,246,236,0.5)');
      torn(ell(s.x, s.z + 1.5, 4.0, 2.2, 40, 0.08, 2), P2.rgba(C.waterDeep, 0.45), 'rgba(0,0,0,0)');
      for (let q = 0; q < 70; q++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 0.9, x = s.x + Math.cos(a) * 6.2 * rr, z = s.z + 1.5 + Math.sin(a) * 3.6 * rr, l = (0.4 + r() * 0.8) * ppu;
        g.strokeStyle = P2.rgba(C.foam, 0.85); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z)); g.stroke(); }
    } else if (s.kind === 'room') {
      torn(ell(s.x, s.z + 0.5, 6.4, 4.2, 40, 0.04, 3), C.rug, 'rgba(255,246,236,0.6)');
      torn(ell(s.x, s.z + 0.5, 4.6, 2.9, 40, 0.04, 3), C.rugB, 'rgba(255,246,236,0.5)');
      for (let q = 0; q < 26; q++) { const a = q / 26 * 6.283; g.fillStyle = P2.rgba(C.cream, 0.8); g.beginPath(); g.arc(X(s.x + Math.cos(a) * 5.5), Z(s.z + 0.5 + Math.sin(a) * 3.55), 0.18 * ppu, 0, 7); g.fill(); }
    } else if (s.kind === 'street') {
      const pts = [[s.x - 16, s.z + 2.5], [s.x, s.z + 1.6], [s.x + 16, s.z + 2.8]];
      line(P2.pathLine(pts).pts, 3.6, '#e6d6c0');
      for (let q = -14; q <= 14; q += 1.6) { g.fillStyle = P2.rgba('#c9b49a', 0.5); g.fillRect(X(s.x + q) - 0.3 * ppu, Z(s.z + 2) - 0.08 * ppu, 0.6 * ppu, 0.16 * ppu); }
    }
  }
  drifts((x, y) => {
    if (r() < 0.7) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#8aa27a' : '#a9b884', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 5); g.stroke(); }
    else { g.fillStyle = [C.pink, C.butter, C.cream, C.lilac][Math.floor(r() * 4)]; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
  });
});

// ---- 4. the library of pieces: each returns [outline, print] (outline in units, base at y = 0) -------------------
const circle = (cx, cy, r, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const rrect = (x0, y0, w, h, rad, n = 6) => { const p = [], c = [[x0 + w - rad, y0 + rad, -Math.PI / 2], [x0 + w - rad, y0 + h - rad, 0], [x0 + rad, y0 + h - rad, Math.PI / 2], [x0 + rad, y0 + rad, Math.PI]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } return p; };
const onStick = (draw, w, h, stickH, name) => P2.fromDrawing((g) => { draw(g); D.rect(g, -0.09, 0, 0.18, stickH + 0.2); }, { w, h, name });
const ppuOf = (P) => P.g.canvas.width / P.box.w;
// letters cut from paper: a text layer (each glyph gets the lip and the short shadow of a cut-out)
const textLayer = (P, str, cx, cy, size, color, { maxW = null } = {}) => P.layer((g) => {
  const k = ppuOf(P); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `900 ${size * k}px BVP`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
  if (maxW) { const m = g.measureText(str).width; if (m > maxW * k) g.font = `900 ${size * k * maxW * k / m}px BVP`; }
  g.fillText(str, (cx - P.box.x0) * k, (P.box.y1 - cy) * k); g.restore();
}, color, { lip: 0.8, shadow: 0.9, depth: 0.7 });
const stickPaint = (P, col = '#b98a5c') => P.layer((g) => g.fillRect(-0.12, P.box.y0 - 1, 0.24, 99), col, { lip: 0.3 });

function person({ kind = 'girl', mood = 'happy', shirt = C.coral, skirt = null }) {
  const boy = kind === 'boy', hairC = boy ? C.hairBoy : C.hair, skin = mood === 'oily' ? C.skinOily : C.skin;
  const armsUp = mood === 'shy';
  const body = (g) => {
    D.rect(g, -0.45, 0, 0.32, 1.3); D.rect(g, 0.13, 0, 0.32, 1.3);                          // legs
    if (boy) D.poly(g, [[-0.8, 1.15], [0.8, 1.15], [0.72, 2.7], [-0.72, 2.7]]); else D.poly(g, [[-1.0, 1.05], [1.0, 1.05], [0.6, 2.7], [-0.6, 2.7]]);
    if (armsUp) { D.poly(g, [[-0.62, 2.62], [-0.9, 2.45], [-0.95, 3.2], [-0.68, 3.3]]); D.poly(g, [[0.62, 2.62], [0.9, 2.45], [0.95, 3.2], [0.68, 3.3]]); }
    else { D.poly(g, [[-0.6, 2.62], [-0.88, 2.55], [-1.15, 1.55], [-0.88, 1.48]]); D.poly(g, [[0.6, 2.62], [0.88, 2.55], [1.15, 1.55], [0.88, 1.48]]); }
    D.rect(g, -0.16, 2.55, 0.32, 0.35);
    if (!boy) { D.ell(g, 0, 3.55, 1.0, 1.0); D.rect(g, -1.0, 2.45, 2.0, 1.1, 0.25); } else D.ell(g, 0, 3.62, 0.9, 0.95);
    D.ell(g, 0, 3.45, 0.78, 0.82);
  };
  const pts = P2.fromDrawing(body, { w: 2.6, h: 4.7, name: kind + mood });
  const paint = (P) => {
    P.fill(P2.shade(shirt, -0.1));
    const L = (fn, col, o) => P.layer(fn, col, o);
    if (!boy) L((g) => { D.ell(g, 0, 3.55, 1.0, 1.0); D.rect(g, -1.0, 2.45, 2.0, 1.1, 0.25); }, hairC);           // hair behind
    L((g) => { D.rect(g, -0.45, 0, 0.32, 1.3); D.rect(g, 0.13, 0, 0.32, 1.3); }, boy ? '#3d4a6a' : skin);        // legs
    L((g) => { D.rect(g, -0.52, 0, 0.44, 0.22, 0.08); D.rect(g, 0.08, 0, 0.44, 0.22, 0.08); }, '#5a3a3a');       // shoes
    if (boy) { L((g) => D.poly(g, [[-0.8, 1.15], [0.8, 1.15], [0.72, 2.7], [-0.72, 2.7]]), shirt); L((g) => D.rect(g, -0.8, 1.15, 1.6, 0.4), '#3d4a6a'); }
    else { L((g) => D.poly(g, [[-1.0, 1.05], [1.0, 1.05], [0.6, 2.7], [-0.6, 2.7]]), shirt); L((g) => D.poly(g, [[-1.0, 1.05], [1.0, 1.05], [0.9, 1.35], [-0.9, 1.35]]), skirt || C.cream); }
    P.marks('dot', { color: C.cream, alpha: 0.55, size: 0.05, density: 0.5, region: { ...P.box, y1: P.box.y0 + 2.5 } });
    if (armsUp) L((g) => { D.poly(g, [[-0.62, 2.62], [-0.9, 2.45], [-0.95, 3.2], [-0.68, 3.3]]); D.poly(g, [[0.62, 2.62], [0.9, 2.45], [0.95, 3.2], [0.68, 3.3]]); }, skin);
    else L((g) => { D.poly(g, [[-0.6, 2.62], [-0.88, 2.55], [-1.15, 1.55], [-0.88, 1.48]]); D.poly(g, [[0.6, 2.62], [0.88, 2.55], [1.15, 1.55], [0.88, 1.48]]); }, skin);
    L((g) => { D.rect(g, -0.16, 2.55, 0.32, 0.35); D.ell(g, 0, 3.45, 0.78, 0.82); }, skin);                      // neck + face
    if (boy) L((g) => { D.ell(g, 0, 4.0, 0.86, 0.45); D.rect(g, -0.86, 3.6, 0.22, 0.45); D.rect(g, 0.64, 3.6, 0.22, 0.45); }, hairC);
    else L((g) => { D.ell(g, 0.1, 4.02, 0.86, 0.42, -0.15); }, hairC);                                             // bangs
    P.draw((g) => {                                                                                                // the printed face
      g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = 0.07; g.lineCap = 'round';
      const eye = (x) => { if (mood === 'shy') { g.beginPath(); g.arc(x, 3.4, 0.11, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); } else { g.beginPath(); g.ellipse(x, 3.42, 0.09, 0.13, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.03, 3.47, 0.035, 0, 7); g.fill(); g.fillStyle = C.ink; } };
      eye(-0.3); eye(0.3);
      g.beginPath();
      if (mood === 'sad' || mood === 'oily') { g.arc(0, 2.98, 0.2, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
      else if (mood === 'shy') { g.arc(0, 3.08, 0.07, 0, 7); g.fill(); }
      else { g.arc(0, 3.24, 0.24, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      g.fillStyle = P2.rgba('#f08a8a', mood === 'shy' ? 0.85 : 0.45); for (const x of [-0.52, 0.52]) { g.beginPath(); g.ellipse(x, 3.18, 0.17, 0.1, 0, 0, 7); g.fill(); }
      if (mood === 'oily') { g.fillStyle = P2.rgba('#fffbe8', 0.9); for (const [x, y, r] of [[-0.2, 3.85, 0.09], [0.15, 3.9, 0.06], [-0.5, 3.35, 0.07], [0.5, 3.3, 0.08], [0.05, 3.25, 0.05]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
      if (mood === 'sad' || mood === 'oily') { g.fillStyle = P2.rgba('#8fc8e8', 0.9); g.beginPath(); g.moveTo(0.78, 3.9); g.quadraticCurveTo(0.95, 3.65, 0.78, 3.6); g.quadraticCurveTo(0.62, 3.65, 0.78, 3.9); g.fill(); }
      if (mood === 'glow') { g.fillStyle = P2.rgba('#fff6d8', 0.75); for (const [x, y] of [[-0.45, 3.55], [0.42, 3.6], [0, 3.9]]) { g.beginPath(); g.arc(x, y, 0.08, 0, 7); g.fill(); } }
    });
    P.innerShade(P2.shade(shirt, -0.6), { alpha: 0.25, blurPx: 6 });
  };
  return [pts, paint];
}
function sun() {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: 6.2, rx: 2.4, ry: 2.4, lobes: 14, depth: 0.22, spiky: true, stalk: { w: 0.22, base: 0 } });
  return [pts, (P) => { P.fill('#b98a5c'); P.layer(circle(0, 6.2, 2.7, 60), C.butter, { lip: 0.6 }); P.layer(circle(0, 6.2, 1.75), '#f7a945'); P.layer(circle(0, 6.2, 1.15), '#fbd06a');
    P.marks('dot', { color: '#fff4cc', alpha: 0.7, size: 0.05, density: 0.4, region: { x0: -2, x1: 2, y0: 4.5, y1: 8, w: 4, h: 3.5 } }); }];
}
function moon() {
  const pts = onStick((g) => { D.ell(g, 0, 6, 2, 2); }, 4.2, 8.2, 4);
  return [pts, (P) => { P.fill('#b98a5c'); P.layer((g) => { g.beginPath(); g.arc(0, 6, 2, 0, 7); g.fill(); }, '#28356a', { lip: 0.5 });
    P.layer((g) => { g.beginPath(); g.arc(0, 6, 1.6, 0, 7); g.arc(0.7, 6.4, 1.4, 0, 7, true); g.fill('evenodd'); }, '#f6e7a6');
    P.marks('star', { color: '#f6e7a6', alpha: 0.8, size: 0.06, density: 0.3, region: { x0: -2, x1: 2, y0: 4.2, y1: 7.8, w: 4, h: 3.6 } }); }];
}
function bubble(r = 1) {
  const h = 2.2 + rnd() * 2, pts = onStick((g) => D.ell(g, 0, h, r, r), 2 * r + 0.2, h + r + 0.1, h - r * 0.6);
  return [pts, (P) => { P.fill('#c9b089'); P.layer(circle(0, h, r), '#bfe4ef', { lip: 1 }); P.layer(circle(-r * 0.12, h + r * 0.1, r * 0.72), '#d9f1f6'); P.layer(circle(-r * 0.38, h + r * 0.38, r * 0.22), '#ffffff', { shadow: 0.3 }); }];
}
function foam(w = 4) {
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 9, depth: 0.28 }), rnd);
  return [pts, (P) => { P.gradient('#ffffff', '#e4eef2', 0); P.felt(0.4); P.layer(P2.shape.mound(rnd, { w: w * 0.7, h: w * 0.38, lobes: 6, depth: 0.25 }), '#fbfdfd', { rim: 0.6 });
    P.marks('dot', { color: '#bfe0ea', alpha: 0.7, size: 0.07, density: 0.6 }); P.marks('dot', { color: '#ffffff', alpha: 0.9, size: 0.04, density: 0.5 }); P.innerShade('#8fb8c8', { alpha: 0.3, blurPx: 8 }); }];
}
function dirt(w = 2.2) {
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.7, lobes: 6, depth: 0.3 }), rnd);
  return [pts, (P) => { P.gradient('#a08c74', '#7a6a58', 0.4); P.felt(0.8); P.marks('dot', { color: '#5a4a3a', alpha: 0.6, size: 0.06, density: 0.8 }); P.marks('dot', { color: '#e8cf6a', alpha: 0.6, size: 0.05, density: 0.4 });
    P.draw((g) => { g.strokeStyle = '#3b2a2a'; g.lineWidth = 0.08; g.lineCap = 'round'; const y = w * 0.38; g.beginPath(); g.arc(-0.3, y, 0.1, 0, 7); g.arc(0.3, y, 0.1, 0, 7); g.fillStyle = '#3b2a2a'; g.fill(); g.beginPath(); g.arc(0, y - 0.38, 0.2, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }); }];
}
function drop(s = 1) {
  const h = 2.2 + rnd() * 1.6, pts = onStick((g) => { g.beginPath(); g.moveTo(0, h + 1.6 * s); g.bezierCurveTo(0.9 * s, h + 0.4 * s, 0.9 * s, h - 0.8 * s, 0, h - 0.8 * s); g.bezierCurveTo(-0.9 * s, h - 0.8 * s, -0.9 * s, h + 0.4 * s, 0, h + 1.6 * s); g.fill(); }, 2 * s, h + 1.7 * s, h - 0.8 * s);
  return [pts, (P) => { P.fill('#c9b089'); P.layer((g) => { g.beginPath(); g.moveTo(0, h + 1.6 * s); g.bezierCurveTo(0.9 * s, h + 0.4 * s, 0.9 * s, h - 0.8 * s, 0, h - 0.8 * s); g.bezierCurveTo(-0.9 * s, h - 0.8 * s, -0.9 * s, h + 0.4 * s, 0, h + 1.6 * s); g.fill(); }, C.aqua, { lip: 1 });
    P.layer(circle(-0.25 * s, h, 0.22 * s), '#e6f6fa'); P.layer(circle(0.05 * s, h - 0.25 * s, 0.4 * s), P2.mix(C.aqua, '#ffffff', 0.35)); }];
}
function heart(s = 1) {
  const h = 4.2, hp = (g) => { g.beginPath(); g.moveTo(0, h - s); g.bezierCurveTo(-1.6 * s, h + 0.1 * s, -0.9 * s, h + 1.3 * s, 0, h + 0.6 * s); g.bezierCurveTo(0.9 * s, h + 1.3 * s, 1.6 * s, h + 0.1 * s, 0, h - s); g.fill(); };
  return [onStick(hp, 3.4 * s, h + 1.3 * s, h - s), (P) => { P.fill('#c9b089'); P.layer(hp, '#e8566a', { lip: 1 }); P.layer((g) => { g.save(); g.translate(0, h * 0.25); g.scale(0.62, 0.62); g.translate(0, h * 0.25); hp(g); g.restore(); }, '#f59aa6'); }];
}
function sparkle(s = 1) {
  const h = 3 + rnd() * 2, star = (g, k = 1) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 2, rr = (i % 2 ? 0.28 : 1) * s * k; g.lineTo(Math.cos(a) * rr, h + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  return [onStick(star, 2.1 * s, h + 1.05 * s, h - 0.3 * s), (P) => { P.fill('#c9b089'); P.layer((g) => star(g), C.butter, { lip: 1 }); P.layer((g) => star(g, 0.5), '#fff3c4'); }];
}
function label(text, { bg = C.cream, fg = C.coral, size = 0.62, high = 3.6 } = {}) {
  const w = Math.max(2.4, text.length * size * 0.6 + 0.9), h = size * 1.7, y0 = high;
  const pts = [...rrect(-w / 2, y0, w, h, h * 0.35), [0.12, y0], [0.15, 0], [-0.15, 0], [-0.12, y0]];
  const ptsClean = P2.fromDrawing((g) => { g.beginPath(); g.roundRect(-w / 2, y0, w, h, h * 0.35); g.fill(); D.rect(g, -0.12, 0, 0.24, y0 + 0.2); }, { w: w + 0.1, h: y0 + h + 0.05, name: 'label' });
  return [ptsClean || pts, (P) => { P.fill('#b98a5c'); P.layer((g) => { g.beginPath(); g.roundRect(-w / 2, y0, w, h, h * 0.35); g.fill(); }, bg, { lip: 0.8 });
    P.layer((g) => { g.beginPath(); g.roundRect(-w / 2 + 0.18, y0 + 0.18, w - 0.36, h - 0.36, h * 0.28); g.fill(); }, P2.mix(bg, '#ffffff', 0.4), { shadow: 0.4 });
    textLayer(P, text, 0, y0 + h * 0.5, size, fg, { maxW: w - 0.7 }); }];
}
function mirror() {
  const draw = (g) => { D.ell(g, 0, 4.4, 1.7, 2.2); D.rect(g, -0.2, 0.3, 0.4, 2.4); D.rect(g, -1.1, 0, 2.2, 0.4, 0.15); };
  return [P2.fromDrawing(draw, { w: 3.6, h: 6.8, name: 'mirror' }), (P) => { P.fill('#d9a35a'); P.layer(draw, '#e8b96a', { lip: 1 }); P.layer((g) => D.ell(g, 0, 4.4, 1.35, 1.85), '#cfe6ee'); P.layer((g) => { g.beginPath(); g.moveTo(-0.8, 5.4); g.lineTo(-0.3, 5.9); g.lineTo(0.6, 3.6); g.lineTo(0.1, 3.1); g.closePath(); g.fill(); }, '#f2fafc', { shadow: 0.2 });
    P.marks('scallop', { color: '#b47a3a', alpha: 0.5, size: 0.08, region: { x0: -1.7, x1: 1.7, y0: 2.2, y1: 2.6, w: 3.4, h: 0.4 } }); }];
}
function lipstick() {
  const draw = (g) => { D.rect(g, -0.4, 0, 0.8, 1.4, 0.1); D.rect(g, -0.3, 1.35, 0.6, 0.6); D.poly(g, [[-0.25, 1.9], [0.25, 1.9], [0.25, 2.3], [-0.25, 2.6]]); };
  return [P2.fromDrawing(draw, { w: 1, h: 2.7 }), (P) => { P.fill('#3b2a3a'); P.layer((g) => D.rect(g, -0.3, 1.35, 0.6, 0.6), '#e8c46a'); P.layer((g) => D.poly(g, [[-0.25, 1.9], [0.25, 1.9], [0.25, 2.3], [-0.25, 2.6]]), C.coral); P.marks('stripe', { color: '#f2d8e0', alpha: 0.4, size: 0.08 }); }];
}
function compact() {
  const draw = (g) => { D.ell(g, 0, 1.0, 1.0, 1.0); };
  return [P2.fromDrawing(draw, { w: 2.1, h: 2.1 }), (P) => { P.fill(C.pink); P.layer((g) => D.ell(g, 0, 1, 0.75, 0.75), '#f6d7c8'); P.layer((g) => D.ell(g, 0, 1, 0.45, 0.45), '#f2b9a6'); P.marks('dot', { color: '#fff', alpha: 0.6, size: 0.05, density: 0.3 }); }];
}
function badge(text) {
  const R = 2.4, h = 5.2, burst = (g) => { g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, rr = i % 2 ? R * 0.86 : R; g.lineTo(Math.cos(a) * rr, h + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  return [onStick(burst, 2 * R + 0.1, h + R + 0.05, h - R * 0.8), (P) => { P.fill('#b98a5c'); P.layer(burst, '#e8463c', { lip: 1 }); P.layer((g) => D.ell(g, 0, h, R * 0.72, R * 0.72), '#f2c95c');
    textLayer(P, text, 0, h, 0.85, '#c8322a', { maxW: R * 1.3 }); }];
}
function cart(text) {
  const w = 7.4, hh = 2.2, y0 = 3.4;
  const draw = (g) => { g.beginPath(); g.roundRect(-w / 2, y0, w, hh, 0.7); g.fill(); D.rect(g, -0.12, 0, 0.24, y0 + 0.2); };
  return [P2.fromDrawing(draw, { w: w + 0.1, h: y0 + hh + 0.05, name: 'cart' }), (P) => { P.fill('#b98a5c'); P.layer((g) => { g.beginPath(); g.roundRect(-w / 2, y0, w, hh, 0.7); g.fill(); }, '#e8463c', { lip: 1 });
    P.layer((g) => { const x = -w / 2 + 1.1, y = y0 + 0.45; g.fillRect(x - 0.55, y + 0.55, 1.1, 0.7); g.beginPath(); g.arc(x - 0.35, y + 0.3, 0.17, 0, 7); g.arc(x + 0.35, y + 0.3, 0.17, 0, 7); g.fill(); g.fillRect(x - 0.85, y + 1.15, 0.4, 0.14); }, '#ffffff');
    textLayer(P, text, 0.7, y0 + hh * 0.5, 0.82, '#ffffff', { maxW: w - 2.6 }); }];
}
// dressing: low and mid pieces round each station, in this world's palette
const DRESS = {
  bush: () => { const w = between(3.6, 5); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 7, depth: 0.16 }), rnd), EX.paintBush({ leaf: [C.leafA, C.leafB][Math.floor(rnd() * 2)] }, { bands: 2, flowers: rnd() < 0.5 })]; },
  flowers: () => [P2.roughen(P2.shape.mound(rnd, { w: 4.5, h: 1.7, lobes: 10, depth: 0.25 }), rnd), EX.paintBush({ leaf: '#86a774', accents: [C.pink, C.butter] }, { bands: 0, flowers: true, motifs: false })],
  tuft: () => [P2.shape.mound(rnd, { w: 2.8, h: 2.0, lobes: 7, depth: 0.42 }), EX.paintBush({ leaf: '#9fb27a' }, { bands: 1, flowers: false, motifs: false })],
  tree: () => { const h = between(6.5, 8.5); return [P2.roughen(EX.shape.tree(rnd, { w: h * 0.78, h, lobes: 8, canopy: 0.74, trunk: 0.22 }), rnd), EX.paintTree({ leaf: [C.leafA, C.pink, C.leafC, C.leafB][Math.floor(rnd() * 4)], trunk: C.trunk, ink: C.ink }, { trunkTop: 0.26 })]; },
  rock: () => { const w = between(2.6, 3.6); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), rnd), EX.paintRock({ stone: '#c9bba8', ink: C.ink })]; },
  reeds: () => [P2.shape.mound(rnd, { w: 2.6, h: 3.2, lobes: 9, depth: 0.42 }), EX.paintBush({ leaf: '#7fa48a' }, { bands: 1, flowers: false, motifs: false })],
  bubble: () => bubble(0.6 + rnd() * 0.5),
  pot: () => { const draw = (g) => { D.poly(g, [[-0.7, 0], [0.7, 0], [0.9, 1.3], [-0.9, 1.3]]); D.ell(g, 0, 2.3, 1.2, 1.1); }; return [P2.fromDrawing(draw, { w: 2.5, h: 3.5 }), (P) => { P.fill(C.leafB); P.layer((g) => D.ell(g, 0, 2.3, 1.2, 1.1), C.leafA, { lip: 1 }); P.marks('dot', { color: C.pink, alpha: 0.8, size: 0.08, density: 0.5 }); P.layer((g) => D.poly(g, [[-0.7, 0], [0.7, 0], [0.9, 1.3], [-0.9, 1.3]]), C.coral); }]; },
};
const KINDS = { meadow: ['bush', 'flowers', 'tree', 'tuft', 'flowers', 'rock'], street: ['bush', 'tree', 'tuft', 'flowers', 'rock'], pool: ['reeds', 'bubble', 'bush', 'flowers', 'bubble', 'rock'], room: ['pot', 'flowers', 'bush', 'tuft', 'pot'] };

// ---- 5. building: stations' fixed pieces, the film's props, the fill ------------------------------------------------
const handles = {}, everyStation = {};
const put = (pts, paint, o) => H.popup(pts, paint, { yaw: (rnd() - 0.5) * 0.12, ...o });
const PIECE = {
  ...Object.fromEntries(Object.entries(DRESS).map(([k, f]) => [k, () => f()])),
  girl: (p) => person({ kind: 'girl', mood: p.mood, shirt: p.color || C.coral }), boy: (p) => person({ kind: 'boy', mood: p.mood, shirt: p.color || C.aqua }),
  sun, moon, foam: (p) => foam(p.w || 4), dirt: (p) => dirt(p.w || 2.2), drop: (p) => drop(p.s || 1), heart: (p) => heart(p.s || 1), sparkle: (p) => sparkle(p.s || 1),
  bubble: (p) => bubble(p.r || 1), label: (p) => label(p.text, p), mirror, lipstick, compact, badge: (p) => badge(p.text), cart: (p) => cart(p.text),
};
const placed = [];
for (const p of FILM.props) {
  rnd = P2.rng(p.id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
  const s = ST[p.at], x = s.x + (p.dx || 0), z = s.z + (p.dz || 0);
  let h;
  if (p.type === 'product') {
    const node = imageCard(productImg, { height: p.height || FILM.product.height || 8, paper: H.paper, rim: 0.06 });
    h = H.popup(null, null, { node, height: p.height || 8, x, z, yaw: p.yaw || 0, order: 0 });
  } else if (p.type === 'house') {
    const node = boxHouse({ w: p.w || 4.6, d: 3.6, wallH: 3.2, roofH: 2.4, colors: { wall: C.wall, roof: p.color || C.roof, window: C.window, door: C.door, ink: C.ink }, paper: H.paper, seed: placed.length + 3, print: H.cardOpts(x, z) });
    h = H.popup(null, null, { node, height: 5.6, x, z, yaw: p.yaw || 0 });
  } else {
    const make = PIECE[p.type]; if (!make) throw new Error('film.json: no piece type ' + p.type);
    const [pts, paint] = make(p);
    h = put(pts, paint, { x, z, scale: p.scale || 1, sway: p.sway ?? 0.25, ...(p.yaw != null ? { yaw: p.yaw } : {}) });
  }
  handles[p.id] = h; placed.push([x, z, p.keep ?? 1.6]);
  (everyStation[p.at] ||= []).push(h);
}
// the fill round each station: groups of different pieces on a ring, the middle and the camera's side kept clear
const fill = {};
for (const [k, s] of Object.entries(ST)) {
  fill[k] = [];
  rnd = P2.rng(1000 + k.charCodeAt(0) * 7);
  const kinds = KINDS[s.kind] || KINDS.meadow;
  for (let gz = s.z - 20; gz <= s.z + 12; gz += 2.6) for (let gx = s.x - 20; gx <= s.x + 20; gx += 2.6) {
    const x = gx + (rnd() - 0.5) * 2, z = gz + (rnd() - 0.5) * 2, dx = (x - s.x) / 9.5, dz = (z - s.z) / 7;
    if (dx * dx + dz * dz < 1.15) continue;                                           // the plaza stays open
    if (z > s.z + 4 && Math.abs(x - s.x) < 7 + (z - s.z - 4) * 0.6) { if (rnd() < 0.75) continue; }  // the camera's corridor: sparse, low
    if (rnd() < 0.42) continue;
    if (placed.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 1.4)) continue;
    let kind = kinds[Math.floor(rnd() * kinds.length)];
    if (z > s.z + 4 && kind === 'tree') kind = 'tuft';
    const [pts, paint] = DRESS[kind]();
    const h = put(pts, paint, { x, z, scale: 0.8 + rnd() * 0.35, sway: kind === 'tree' || kind === 'flowers' || kind === 'reeds' ? 0.6 : 0.2, cross: kind === 'tree' ? true : false });
    placed.push([x, z, 1.2]); fill[k].push(h);
  }
}

// ---- 6. cues: the fill rises a beat before its station's first shot; props on the film's events --------------------
const firstShot = {};
for (const sh of FILM.shots) if (firstShot[sh.at] == null) firstShot[sh.at] = sh.start;
for (const [k, t0] of Object.entries(firstShot)) H.cue(Math.max(0.02, t0 - 0.35), () => fill[k].forEach((h, i) => H.fold(h, true, 0.05 + (i % 9) * 0.06 + Math.floor(i / 9) * 0.02)));
// a prop is not on the page until its cue (a film shows no flat print of what comes later) and leaves it after it folds
const props = Object.values(handles), hideAll = () => props.forEach((h) => { h.group.visible = false; });
hideAll(); H.onRestart(hideAll);
for (const ev of FILM.events) {
  for (const id of [...(ev.up || []), ...(ev.down || [])]) if (!handles[id]) throw new Error('film.json: no prop ' + id);
  H.cue(ev.t, () => {
    (ev.up || []).forEach((id, i) => { handles[id].group.visible = true; H.fold(handles[id], true, i * (ev.stagger ?? 0.08)); });
    (ev.down || []).forEach((id, i) => H.fold(handles[id], false, i * (ev.stagger ?? 0.05)));
  });
  if (ev.down) H.cue(ev.t + 1.4, () => ev.down.forEach((id) => { if (handles[id].open === 0) handles[id].group.visible = false; }));
}
// movement: a prop travels across the page (walk, glide, hop) and idles (bob, sway), all a function of the film time
// (stateless, so every capture replays the same). film.json "moves": [{ id, t, dur, from: [dx, dz] | to: [dx, dz],
// style: walk | glide | hop, steps, height }] (from/to are offsets from the prop's home, the other end is its current
// place) and "idle": { id: { bob, hz, sway, phase } }
const MOVES = (FILM.moves || []).slice().sort((a, b) => a.t - b.t), IDLE = FILM.idle || {};
for (const m of MOVES) if (!handles[m.id]) throw new Error('film.json moves: no prop ' + m.id);
const home = Object.fromEntries(Object.entries(handles).map(([id, h]) => [id, h.group.position.clone()]));
const baseYaw = Object.fromEntries(Object.entries(handles).map(([id, h]) => [id, h.group.rotation.y]));
const startOf = {};      // where each prop stands before its first move: a "from" move starts it away from home
for (const m of MOVES) if (startOf[m.id] == null) startOf[m.id] = m.from ? [m.from[0], m.from[1]] : [0, 0];
const placeAt = (id, t) => {
  let at = startOf[id] || [0, 0], y = 0, roll = 0;
  for (const m of MOVES) {
    if (m.id !== id || t < m.t) continue;
    const a = m.from && m === MOVES.find((q) => q.id === id) ? m.from : at, b = m.to || (m.from ? [0, 0] : at);
    const u = Math.min(1, (t - m.t) / (m.dur || 1)), e = m.style === 'hop' ? u : u * u * (3 - 2 * u);
    const pos = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    if (u < 1) {
      if (m.style === 'walk') { const st = m.steps || Math.max(2, Math.round((m.dur || 1) * 3.2)), ph = u * st * Math.PI; y = Math.abs(Math.sin(ph)) * (m.height ?? 0.22); roll = Math.sin(ph) * 0.07; }
      else if (m.style === 'hop') { const n = m.steps || 1, ph = u * n; y = Math.sin((ph % 1) * Math.PI) * (m.height ?? 1.0); }
    }
    at = u < 1 ? pos : b;
    if (u < 1) return { at: pos, y, roll };
  }
  return { at, y, roll };
};
const moving = new Set([...MOVES.map((m) => m.id), ...Object.keys(IDLE)]);
const applyMoves = (t) => {
  for (const id of moving) {
    const h = handles[id]; if (!h) continue;
    const p = placeAt(id, t), I = IDLE[id], hz = I?.hz ?? 0.6, ph = I?.phase ?? id.length;
    const bob = I?.bob ? (0.5 + 0.5 * Math.sin(t * hz * 6.283 + ph)) * I.bob : 0;
    h.group.position.set(home[id].x + p.at[0], home[id].y + p.y + bob, home[id].z + p.at[1]);
    h.group.rotation.z = p.roll;
    h.group.rotation.y = baseYaw[id] + (I?.sway ? Math.sin(t * hz * 6.283 * 0.7 + ph) * I.sway : 0);
  }
};
applyMoves(0); H.onStep((t) => applyMoves(t)); H.onRestart(() => applyMoves(0));

// light over time: keys [t, k] toward FILM.lightTo (night, dusk), linear between keys
const LK = FILM.light || [];
if (LK.length) H.onStep((t) => {
  let k = LK[0][1]; for (let i = 0; i < LK.length; i++) { if (t >= LK[i][0]) k = LK[i][1]; if (i + 1 < LK.length && t >= LK[i][0] && t < LK[i + 1][0]) { const u = (t - LK[i][0]) / (LK[i + 1][0] - LK[i][0]); k = LK[i][1] + (LK[i + 1][1] - LK[i][1]) * u * u * (3 - 2 * u); } }
  H.mixMood('day', FILM.lightTo || 'dusk', k);
});

// ---- 7. the camera: one committed move per shot (dolly, truck, orbit), cut between shots --------------------------
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u;
const pair = (v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' ? v : [v, v];
const shotAt = (t) => { let s = FILM.shots[0]; for (const sh of FILM.shots) if (t >= sh.start) s = sh; return s; };
const cam = (t) => {
  const s = shotAt(t), st = ST[s.at], u = ease(Math.min(1, Math.max(0, (t - s.start) / Math.max(0.1, s.end - s.start))));
  const T = s.target || [0, 2, 0], o = Array.isArray(T[0]) ? lerp(T[0], T[1], u) : T;
  const tgt = [st.x + o[0], o[1], st.z + o[2]];
  const [d0, d1] = pair(s.dist ?? 30), [a0, a1] = pair(s.azim ?? 0), [p0, p1] = pair(s.pitch ?? 42);
  const dist = lerp(d0, d1, u), azim = lerp(a0, a1, u), pitchDeg = lerp(p0, p1, u);
  return { tgt, dist, yaw: azim, pitchDeg, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.1 }) };
};
const cuts = FILM.shots.slice(1).map((s) => s.start);
const check = checkContinuity(cam, { duration: FILM.duration, fps: 30, cuts, maxPosStep: 1.2, maxDistStep: 1.2 });
if (!check.ok) console.warn('camera path jumps inside a shot', JSON.stringify(check.issues.slice(0, 5)));
H.setCameraController((t, dt, ctx) => {
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
  const s = shotAt(t);
  ctx.post.o.focusBand = s.band ?? 0.34; ctx.post.o.maxBlur = s.blur ?? 14; ctx.post.apply?.();
});
H.start();
