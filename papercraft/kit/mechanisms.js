// papercraft / kit / mechanisms.js
// Mechanical 3D pop-up constructions & "Show, Don't Tell" interactive paper rigs:
// stepped rotating hero pedestals, swinging presentation gates, 3D slotted barbells & pull-up racks,
// layered rough callus hands, scouring pads, 3-row bristle brushes, telescoping suede cushion stacks,
// 4-way stretch & airflow rigs, and brass-riveted theater banners.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, prismFold, layeredCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

const starOutline = (R, r, spikes = 16, cy = 0) => {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const rad = i % 2 ? r : R;
    pts.push([Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return pts;
};

/**
 * 1. Stepped 2-tier 3D octagonal hero pedestal + counter-rotating paper mandala rings + vertical rotating sunburst halo.
 * Top surface sits at y = 1.65 (place hero product at dy: 1.68).
 */
export function buildHeroPedestal(H, {
  baseColor = '#283044',
  midColor = '#c94136',
  gold = '#efc264',
  cream = '#fbf1dc',
  halo = true,
  seed = 31,
} = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 52, effects: 1 };

  // Tier 1 octagonal prism (h = 0.95, r = 3.5)
  const tier1 = prismFold(P2.shape.ngon(8, 3.5), {
    h: 0.95, roof: 'flat', paper: H.paper, center: true, seed,
    print: H.cardOpts(0, 0),
    paints: {
      wall: (P) => {
        P.gradient(P2.shade(baseColor, 0.08), P2.shade(baseColor, -0.15), 0);
        P.felt(0.45);
        P.layer((g) => D.rect(g, P.box.x0 - 0.1, 0.72, P.box.w + 0.2, 0.2), gold, { lip: 0.9 });
        P.marks('rivet', { color: gold, alpha: 0.65, size: 0.2 });
      },
      roof: (P) => { P.fill(baseColor); P.felt(0.4); },
    },
  });
  root.add(tier1);

  // Tier 2 octagonal prism (h = 0.7, r = 2.45) sitting on y = 0.95
  const tier2 = prismFold(P2.shape.ngon(8, 2.45), {
    h: 0.7, roof: 'flat', paper: H.paper, center: true, seed: seed + 9,
    print: H.cardOpts(0, 0),
    paints: {
      wall: (P) => {
        P.gradient(P2.shade(midColor, 0.08), P2.shade(midColor, -0.14), 0);
        P.felt(0.45);
        P.layer((g) => D.rect(g, P.box.x0 - 0.1, 0.52, P.box.w + 0.2, 0.16), gold, { lip: 0.9 });
      },
      roof: (P) => {
        P.fill(cream);
        P.felt(0.35);
        P.layer((g) => D.ell(g, 0, 2.2, 1.85, 1.85), gold, { lip: 0.7 });
        P.layer((g) => D.ell(g, 0, 2.2, 1.55, 1.55), cream, { lip: 0.5 });
      },
    },
  });
  tier2.position.y = 0.95;
  root.add(tier2);

  // Flat counter-rotating scalloped ring around base on y = 0.06
  const ringPts = starOutline(4.35, 3.95, 24, 0);
  const ringCard = makeCard(ringPts, {
    ...baseOpts, seed: seed + 19, folds: [],
    paint: (P) => {
      P.fill(gold);
      P.felt(0.4);
      P.layer((g) => D.ell(g, 0, 0, 3.65, 3.65), midColor, { lip: 0.7 });
    },
  });
  ringCard.rotation.x = -Math.PI / 2;
  ringCard.position.y = 0.07;
  root.add(ringCard);

  // Optional vertical rotating sunburst halo behind the product
  let haloPivot = null;
  if (halo) {
    haloPivot = new THREE.Group();
    haloPivot.position.set(0, 4.15, -0.95);
    const hPts = starOutline(2.95, 2.15, 16, 0);
    const haloCard = makeCard(hPts, {
      ...baseOpts, seed: seed + 27, folds: [],
      paint: (P) => {
        P.gradient('#f8d57e', '#e39e3e', 0.4);
        P.felt(0.4);
        P.layer((g) => D.ell(g, 0, 0, 2.15, 2.15), cream, { lip: 0.85, shadow: 0.7 });
        P.layer((g) => D.ell(g, 0, 0, 1.72, 1.72), '#ffe9b3', { lip: 0.5 });
        P.glow((gc) => D.ell(gc, 0, 0, 1.8, 1.8));
      },
    });
    haloPivot.add(haloCard);
    root.add(haloPivot);
  }

  root.userData.tick = (t) => {
    ringCard.rotation.z = t * 0.32;
    if (haloPivot) haloPivot.rotation.z = -t * 0.24;
  };
  return { node: root, height: 7.8, glow: true };
}

/**
 * 2. Swinging Double Presentation Gate Doors (inspired by the Trojan Horse hatch / palace doors).
 * Doors start closed and swing wide open (+/- 118 deg) over `openDur` starting at `openAt`.
 */
export function buildGateBox(H, {
  w = 6.2, h = 6.4, openAt = 0.4, openDur = 0.9,
  color = '#2b3142', accent = '#df4b3f', gold = '#efc264', seed = 41,
} = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 52, effects: 1, back: 'mirror' };
  const hw = w / 2;

  // Back frame arch
  const archPts = P2.fromDrawing((g) => {
    D.rect(g, -hw - 0.45, 0, 0.55, h + 0.4);
    D.rect(g, hw - 0.1, 0, 0.55, h + 0.4);
    D.rect(g, -hw - 0.55, h - 0.1, w + 1.1, 0.85, 0.2);
  }, { w: w + 1.3, h: h + 0.9, name: 'gate_arch' });
  const archCard = makeCard(archPts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.fill(color);
      P.felt(0.45);
      P.layer((g) => D.rect(g, -hw - 0.4, h + 0.05, w + 0.8, 0.48, 0.14), accent, { lip: 0.85 });
      P.marks('rivet', { color: gold, alpha: 0.7, size: 0.16 });
    },
  });
  archCard.position.z = -0.35;
  root.add(archCard);

  const makeDoor = (side) => {
    const dw = hw - 0.04;
    const pts = P2.shape.roundedRect(dw, h - 0.15, 0.14);
    const card = makeCard(pts, {
      ...baseOpts, seed: seed + (side < 0 ? 5 : 9),
      paint: (P) => {
        P.gradient(P2.shade(color, 0.08), P2.shade(color, -0.14), 0.2);
        P.felt(0.5);
        P.layer((g) => D.rect(g, -dw * 0.36, 0.55, dw * 0.72, h * 0.36, 0.1), P2.shade(color, -0.2), { lip: 0.8, shadow: 0.7 });
        P.layer((g) => D.rect(g, -dw * 0.36, h * 0.5, dw * 0.72, h * 0.36, 0.1), accent, { lip: 0.85, shadow: 0.7 });
        // Brass handle ring near center seam
        const hx = -side * (dw * 0.32);
        P.layer((g) => D.ell(g, hx, h * 0.46, 0.22, 0.22), gold, { lip: 0.9 });
      },
    });
    // Offset door so outer hinge edge is at x = 0 in pivot space
    card.position.x = -side * (dw / 2);
    const pivot = new THREE.Group();
    pivot.position.set(side * hw, 0, 0.25);
    pivot.add(card);
    root.add(pivot);
    return pivot;
  };

  const leftPivot = makeDoor(-1);
  const rightPivot = makeDoor(1);

  root.userData.tick = (t) => {
    const u = Math.min(1, Math.max(0, (t - openAt) / Math.max(0.15, openDur)));
    const e = u < 1 ? 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.08 : 1;
    const ang = e * 2.05; // ~117 deg outward
    leftPivot.rotation.y = -ang;
    rightPivot.rotation.y = ang;
  };
  return { node: root, height: h + 0.8 };
}

/**
 * 3. Volumetric 3D Barbell with slotted crossCard weight plates & steel knurled bar.
 */
export function buildBarbell(H, { w = 6.6, barY = 1.35, stands = true, cold = false, seed = 53 } = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 54, effects: 1 };
  const barCol = cold ? '#9ecae6' : '#8d99ae';

  // Horizontal steel bar + optional bench stands
  const barPts = P2.fromDrawing((g) => {
    D.rect(g, -w / 2, barY - 0.13, w, 0.26, 0.08);
    if (stands) {
      D.rect(g, -1.65, 0, 0.24, barY + 0.05);
      D.rect(g, 1.41, 0, 0.24, barY + 0.05);
      D.rect(g, -1.95, 0, 0.84, 0.22, 0.08);
      D.rect(g, 1.11, 0, 0.84, 0.22, 0.08);
    } else {
      D.rect(g, -0.1, 0, 0.2, barY);
    }
  }, { w: w + 0.4, h: barY + 0.5, name: 'barbell_shaft' });

  const barCard = makeCard(barPts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.fill(stands ? '#343948' : barCol);
      P.felt(0.35);
      P.layer((g) => D.rect(g, -w / 2, barY - 0.13, w, 0.26, 0.06), barCol, { lip: 0.9 });
      // Knurling grip zones
      P.marks('hatch', { color: '#465066', alpha: 0.5, size: 0.1, units: true, angle: 0.65, region: { x0: -1.3, x1: -0.35, y0: barY - 0.12, y1: barY + 0.12 } });
      P.marks('hatch', { color: '#465066', alpha: 0.5, size: 0.1, units: true, angle: 0.65, region: { x0: 0.35, x1: 1.3, y0: barY - 0.12, y1: barY + 0.12 } });
      if (cold) {
        // Frost glint marks on "thanh tạ lạnh ngắt"
        P.layer((g) => { D.rect(g, -1.1, barY + 0.04, 2.2, 0.07); }, '#e6f7ff', { lip: 0.5 });
      }
    },
  });
  root.add(barCard);

  // Slotted 3D weight plates on left & right ends
  const plateSpecs = [
    [2.15, 1.18, '#232733', '#df4b3f'],
    [2.52, 0.96, '#2d3242', '#efc264'],
    [2.82, 0.74, '#232733', '#df4b3f'],
  ];
  for (const side of [-1, 1]) {
    plateSpecs.forEach(([ox, rad, col, ringCol], idx) => {
      const pPts = P2.fromDrawing((g) => D.ell(g, 0, rad, rad * 0.42, rad), { w: rad + 0.2, h: rad * 2 + 0.1, name: 'plate' });
      const node = crossCard(pPts, {
        ...baseOpts, seed: seed + 10 + idx * 3 + (side > 0 ? 1 : 0), angle: 78,
        paint: (P) => {
          P.fill(col);
          P.felt(0.45);
          P.layer((g) => D.ell(g, 0, rad, rad * 0.28, rad * 0.72), ringCol, { lip: 0.85 });
          P.layer((g) => D.ell(g, 0, rad, rad * 0.14, rad * 0.36), '#7b859c', { lip: 0.7 });
        },
      });
      node.position.set(side * ox, barY - rad, 0);
      root.add(node);
    });
  }

  return { node: root, height: barY + 1.3 };
}

/**
 * 4. 3D Pull-up Power Frame Rig (`đẩy tạ kéo xà`).
 */
export function buildPullupRig(H, { w = 5.2, h = 6.8, seed = 67 } = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 50, effects: 1 };
  const hw = w / 2;

  const framePts = P2.fromDrawing((g) => {
    D.rect(g, -hw - 0.5, 0, 1.1, 0.3, 0.08);
    D.rect(g, hw - 0.6, 0, 1.1, 0.3, 0.08);
    D.rect(g, -hw, 0.15, 0.36, h - 0.15);
    D.rect(g, hw - 0.36, 0.15, 0.36, h - 0.15);
    D.rect(g, -hw - 0.3, h - 0.42, w + 0.6, 0.34, 0.1);
    D.poly(g, [[-hw + 0.3, h - 1.15], [-hw + 1.1, h - 0.35], [-hw + 0.3, h - 0.35]]);
    D.poly(g, [[hw - 0.3, h - 1.15], [hw - 1.1, h - 0.35], [hw - 0.3, h - 0.35]]);
  }, { w: w + 1.4, h: h + 0.3, name: 'pullup_rig' });

  const mainFrame = makeCard(framePts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.fill('#272b38');
      P.felt(0.45);
      // Red corner brackets & grip tape
      P.layer((g) => {
        D.poly(g, [[-hw + 0.3, h - 1.15], [-hw + 1.1, h - 0.35], [-hw + 0.3, h - 0.35]]);
        D.poly(g, [[hw - 0.3, h - 1.15], [hw - 1.1, h - 0.35], [hw - 0.3, h - 0.35]]);
        D.rect(g, -1.45, h - 0.44, 0.75, 0.38, 0.06);
        D.rect(g, 0.7, h - 0.44, 0.75, 0.38, 0.06);
      }, '#df4b3f', { lip: 0.85 });
      // Metallic pull-up bar center
      P.layer((g) => D.rect(g, -hw + 0.35, h - 0.36, w - 0.7, 0.22), '#9aa6ba', { lip: 0.9 });
      P.marks('rivet', { color: '#efc264', alpha: 0.7, size: 0.12 });
    },
  });
  root.add(mainFrame);
  return { node: root, height: h };
}

/**
 * 5. Macro 3D Layered Callused / Blistered Palm (`hai lòng bàn tay chai sần cứng ngắc` / `rát đỏ phồng rộp`).
 */
export function buildCallusHand(H, { mode = 'callus', seed = 73 } = {}) {
  const baseOpts = { paper: H.paper, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 58, effects: 1 };
  const handDraw = (g) => {
    D.rect(g, -0.75, 0, 1.5, 0.95, 0.2);                        // wrist
    D.ell(g, 0, 2.05, 1.48, 1.38);                              // palm
    D.ell(g, -1.52, 1.88, 0.42, 0.88, 0.52);                    // thumb
    D.rect(g, -1.26, 2.95, 0.5, 1.65, 0.24);                    // index
    D.rect(g, -0.64, 3.1, 0.52, 1.88, 0.25);                    // middle
    D.rect(g, 0.02, 3.02, 0.5, 1.74, 0.24);                     // ring
    D.rect(g, 0.64, 2.78, 0.46, 1.4, 0.22);                     // pinky
  };
  const handPts = P2.fromDrawing(handDraw, { w: 4.2, h: 5.2, name: 'callus_hand' });

  const blister = mode === 'blister';
  const root = new THREE.Group();
  const handCard = makeCard(handPts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.gradient('#f4c7a5', '#dfb08c', 0.2);
      P.felt(0.5);
      // Palm life lines
      P.draw((g) => {
        g.strokeStyle = '#b98362'; g.lineWidth = 0.07; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-1.05, 2.35); g.quadraticCurveTo(0, 2.1, 1.05, 2.45);
        g.moveTo(-0.85, 1.9); g.quadraticCurveTo(0.1, 1.7, 0.6, 1.15);
        g.stroke();
      });
      P.innerShade('#5c341d', { alpha: 0.3, blurPx: 8 });
    },
  });
  root.add(handCard);

  // Second 3D raised card: rough jagged calluses or glowing red blisters mounted cleanly at the upper palm knuckles (no stem stick)
  const patchPts = P2.fromDrawing((g) => {
    D.rect(g, -1.22, 0.14, 2.36, 0.72, 0.25);
    D.ell(g, -0.95, 0.5, 0.42, 0.35);
    D.ell(g, -0.32, 0.58, 0.45, 0.38);
    D.ell(g, 0.32, 0.56, 0.44, 0.36);
    D.ell(g, 0.9, 0.44, 0.38, 0.32);
  }, { w: 3.1, h: 1.15, name: 'callus_patch' });

  const patchCard = makeCard(patchPts, {
    ...baseOpts, seed: seed + 5,
    paint: (P) => {
      if (blister) {
        P.fill('#e2463b');
        P.felt(0.5);
        for (const [cx, cy, r] of [[-0.92, 0.5, 0.28], [-0.3, 0.58, 0.3], [0.32, 0.56, 0.28], [0.88, 0.44, 0.25]]) {
          P.layer((g) => D.ell(g, cx, cy, r, r * 0.85), '#ff8e7a', { lip: 0.9, shadow: 0.7 });
        }
        P.glow((gc) => {
          for (const [cx, cy, r] of [[-0.92, 0.5, 0.24], [-0.3, 0.58, 0.26], [0.32, 0.56, 0.24], [0.88, 0.44, 0.22]]) {
            D.ell(gc, cx, cy, r, r * 0.8);
          }
        });
      } else {
        // Rough crusty yellow-brown calluses ("chai sần cứng ngắc, lởm chởm")
        P.fill('#c79655');
        P.felt(0.85);
        for (const [cx, cy, r] of [[-0.92, 0.5, 0.32], [-0.3, 0.58, 0.34], [0.32, 0.56, 0.32], [0.88, 0.44, 0.28]]) {
          P.layer((g) => D.ell(g, cx, cy, r, r * 0.85), '#e3b874', { lip: 1.0, shadow: 0.85 });
        }
        P.marks('hatch', { color: '#6e491e', alpha: 0.65, size: 0.16, units: true, angle: 0.45 });
        P.marks('dot', { color: '#5c3b14', alpha: 0.7, size: 0.12, units: true, density: 1.2 });
      }
    },
  });
  patchCard.position.set(0, 2.28, 0.14);
  root.add(patchCard);

  return { node: root, height: 5.1, glow: blister };
}

/**
 * 6. 3D Layered Green/Yellow Dish Scouring Pad (`miếng cước rửa bát`).
 */
export function buildScourPad(H, { seed = 83 } = {}) {
  const baseOpts = { paper: H.paper, thickness: 0.1, edgeWidth: 0.055, pxPerUnit: 56, effects: 1 };
  const rnd = P2.rng(seed);

  // Yellow sponge base on stand tab
  const spongePts = P2.fromDrawing((g) => {
    D.rect(g, -0.12, 0, 0.24, 1.0);
    D.poly(g, [[-1.95, 0.85], [1.75, 0.65], [2.05, 2.55], [-1.65, 2.85]]);
  }, { w: 4.5, h: 3.2, name: 'sponge_base' });

  // Spiky rough dark-green scouring mesh layer on front
  const meshPts = P2.roughen(P2.fromDrawing((g) => {
    D.rect(g, -0.1, 0, 0.2, 1.15);
    D.poly(g, [[-1.88, 1.12], [1.82, 0.92], [2.08, 2.72], [-1.62, 2.98]]);
  }, { w: 4.5, h: 3.3, name: 'scour_top' }), rnd, { amp: 0.06, tear: 0.04 });

  const node = layeredCard([
    {
      pts: spongePts, z: 0,
      paint: (P) => {
        P.gradient('#f7d04e', '#d9a92a', 0.3);
        P.felt(0.75);
        P.marks('dot', { color: '#9c7112', alpha: 0.55, size: 0.14, units: true, density: 1.3 });
      },
    },
    {
      pts: meshPts, z: 0.18,
      paint: (P) => {
        P.gradient('#2f6e3b', '#1e4a27', 0.3);
        P.felt(0.95);
        P.marks('hatch', { color: '#102b15', alpha: 0.7, size: 0.15, units: true, angle: 0.5 });
        P.marks('hatch', { color: '#64a86e', alpha: 0.5, size: 0.15, units: true, angle: -0.55 });
        P.marks('tick', { color: '#a2d99e', alpha: 0.65, size: 0.18, units: true, density: 1.4 });
      },
    },
  ], { ...baseOpts, seed });

  return { node, height: 3.2 };
}

/**
 * 7. 3D Multi-Row Stiff Scrub Brush (`cái bàn chải`) with 3 depth-fanned spiky bristle rows that quiver!
 */
export function buildScrubBrush(H, { seed = 97 } = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 56, effects: 1 };

  // Wooden brush handle body
  const woodPts = P2.fromDrawing((g) => {
    D.rect(g, -0.12, 0, 0.24, 0.9);
    D.rect(g, -2.15, 0.8, 4.3, 0.88, 0.36);
    D.ell(g, 0, 1.55, 1.35, 0.42);
  }, { w: 4.7, h: 2.2, name: 'brush_wood' });

  const woodCard = makeCard(woodPts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.gradient('#c4884d', '#8f5b2c', 0.1);
      P.felt(0.5);
      P.marks('stripe', { color: '#6b401b', alpha: 0.35, size: 0.22, units: true });
      P.marks('rivet', { color: '#efc264', alpha: 0.7, size: 0.18 });
    },
  });
  root.add(woodCard);

  // 3 parallel rows of stiff spiky bristles in Z-depth
  const makeBristles = (zOff, col, sOff) => {
    const bPts = [[-1.95, 1.45]];
    const spikes = 18;
    for (let i = 0; i < spikes; i++) {
      const x0 = -1.9 + (i / spikes) * 3.8;
      const xm = x0 + (3.8 / spikes) * 0.5;
      const x1 = x0 + (3.8 / spikes);
      bPts.push([x0 + 0.02, 1.62], [xm, 2.88 + (i % 2) * 0.16], [x1 - 0.02, 1.62]);
    }
    bPts.push([1.95, 1.45], [0.12, 1.45], [0.12, 0], [-0.12, 0], [-0.12, 1.45]);
    const card = makeCard(bPts, {
      ...baseOpts, seed: seed + sOff,
      paint: (P) => {
        P.fill(col);
        P.felt(0.45);
        P.marks('tick', { color: '#ffffff', alpha: 0.45, size: 0.22, units: true });
      },
    });
    card.position.z = zOff;
    root.add(card);
    return card;
  };

  const bBack = makeBristles(-0.18, '#2b6cb0', 3);
  const bMid = makeBristles(0.09, '#4299e1', 5);
  const bFront = makeBristles(0.2, '#e04f44', 7);

  root.userData.tick = (t) => {
    const q = Math.sin(t * 22) * 0.025;
    bFront.rotation.z = q;
    bBack.rotation.z = -q;
    bMid.position.y = Math.abs(Math.sin(t * 11)) * 0.05;
  };
  return { node: root, height: 3.1 };
}

/**
 * 8. Telescoping 3-Layer Suede Honeycomb Cushion Cross-Section (`lớp đệm da lộn dày êm, chống trơn trượt`).
 * The 3 thick paper slabs expand apart along Z so viewers clearly see the 3D multi-layer protection!
 */
export function buildCushionStack(H, { seed = 109 } = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.11, edgeWidth: 0.055, pxPerUnit: 58, effects: 1 };

  const slabPts = P2.fromDrawing((g) => {
    D.rect(g, -0.14, 0, 0.28, 0.85);
    D.rect(g, -2.2, 0.75, 4.4, 2.85, 0.55);
  }, { w: 4.8, h: 3.9, name: 'cushion_slab' });

  // Layer 1 (Back): Breathable inner liner
  const l1 = makeCard(slabPts, {
    ...baseOpts, seed,
    paint: (P) => {
      P.gradient('#3c485e', '#283142', 0);
      P.felt(0.55);
      P.marks('dot', { color: '#8ab4d6', alpha: 0.55, size: 0.18, units: true, density: 1.1 });
    },
  });

  // Layer 2 (Middle): Thick plush suede shock-absorbing pad ("Đệm da lộn dày êm")
  const l2 = makeCard(slabPts, {
    ...baseOpts, thickness: 0.15, seed: seed + 5,
    paint: (P) => {
      P.gradient('#d8a267', '#b37b42', 0.2);
      P.felt(0.85);
      P.layer((g) => D.rect(g, -1.85, 1.08, 3.7, 2.2, 0.38), '#e8ba82', { lip: 0.95, shadow: 0.85 });
      P.marks('dab', { color: '#8f5d2c', alpha: 0.35, size: 0.2, units: true });
    },
  });

  // Layer 3 (Front): Charcoal honeycomb silicone anti-slip palm with red stitching ("Chống trơn trượt")
  const l3 = makeCard(slabPts, {
    ...baseOpts, seed: seed + 11,
    paint: (P) => {
      P.gradient('#282b36', '#1b1d26', 0);
      P.felt(0.5);
      P.layer((g) => D.rect(g, -1.9, 1.05, 3.8, 2.25, 0.42), '#343846', { lip: 0.9, shadow: 0.8 });
      P.marks('scale', { color: '#14161d', alpha: 0.75, size: 0.28, units: true, light: 'rgba(255,255,255,0.28)', region: { x0: -1.8, x1: 1.8, y0: 1.12, y1: 3.22 } });
      // Red double-stitched border
      P.draw((g) => {
        g.save();
        g.setLineDash([0.16, 0.11]);
        g.strokeStyle = '#e8483d';
        g.lineWidth = 0.075;
        g.beginPath();
        g.roundRect(-1.82, 1.12, 3.64, 2.1, 0.36);
        g.stroke();
        g.restore();
      });
    },
  });

  l1.position.set(-0.35, 0.22, -0.55);
  l2.position.set(0, 0.11, 0);
  l3.position.set(0.35, 0, 0.55);
  root.add(l1, l2, l3);

  root.userData.tick = (t) => {
    const spread = 0.52 + 0.22 * Math.sin(t * 2.6);
    l1.position.z = -spread;
    l3.position.z = spread;
    l2.position.y = 0.12 + 0.06 * Math.sin(t * 2.6 + 0.8);
  };
  return { node: root, height: 4.1 };
}

/**
 * 9. 4-Way Stretch & Breathable Airflow Rig (`co giãn bốn chiều thoáng khí`).
 * 4 directional paper arrows pulsing radially + 2 curling aqua breeze ribbons.
 */
export function buildStretchRig(H, { radius = 2.9, seed = 127 } = {}) {
  const root = new THREE.Group();
  const baseOpts = { paper: H.paper, thickness: 0.08, edgeWidth: 0.045, pxPerUnit: 58, effects: 1 };

  // Right-pointing arrow centered on origin
  const arrowPts = [
    [-0.65, -0.2], [0.1, -0.2], [0.1, -0.46], [0.78, 0], [0.1, 0.46], [0.1, 0.2], [-0.65, 0.2],
  ];
  const arrowMat = H.printed(arrowPts, (P) => {
    P.gradient('#ef5b4c', '#c9382c', 0);
    P.felt(0.4);
    P.layer((g) => D.poly(g, [[-0.5, -0.08], [0.12, -0.08], [0.12, -0.22], [0.52, 0], [0.12, 0.22], [0.12, 0.08], [-0.5, 0.08]]), '#ffd97d', { lip: 0.8 });
  });

  const arrows = [0, 1, 2, 3].map((i) => {
    const ang = (i * Math.PI) / 2;
    const card = makeCard(arrowPts, { ...baseOpts, materials: arrowMat });
    card.rotation.z = ang;
    root.add(card);
    return { card, ang };
  });

  // Two airy sky-blue curved paper breeze ribbons (clean positive y box for fromDrawing)
  const wavePts = P2.fromDrawing((g) => {
    g.lineWidth = 0.26; g.lineCap = 'round'; g.strokeStyle = '#000';
    g.beginPath();
    g.moveTo(-2.1, 0.65);
    g.bezierCurveTo(-1.05, 1.15, 1.05, 0.15, 2.1, 0.65);
    g.stroke();
  }, { w: 4.8, h: 1.35, name: 'breeze_ribbon' });

  const ribbons = [-0.55, 0.55].map((yOff, idx) => {
    const rb = makeCard(wavePts, {
      ...baseOpts, seed: seed + 15 + idx,
      paint: (P) => {
        P.gradient('#a9e6f8', '#60b8da', 0);
        P.felt(0.35);
      },
    });
    rb.position.set(0, yOff - 0.65, 0.25);
    root.add(rb);
    return { rb, yOff: yOff - 0.65, phase: idx * 1.9 };
  });

  root.userData.tick = (t) => {
    const r = radius + Math.sin(t * 4.2) * 0.36;
    for (const { card, ang } of arrows) {
      card.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0.12);
    }
    for (const item of ribbons) {
      item.rb.position.x = Math.sin(t * 2.4 + item.phase) * 0.45;
      item.rb.position.y = item.yOff + Math.cos(t * 2.4 + item.phase) * 0.12;
    }
  };
  return { node: root, height: radius * 2 };
}

/**
 * 10. Bold 3D Red Cross-Out Stamp (`✕` slamming over calluses/pain/bad habits).
 */
export function buildCrossOut(H, { size = 1.6, seed = 139 } = {}) {
  const s = size;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.1, 0, 0.2, s * 1.1);
    g.save();
    g.translate(0, s * 1.35);
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      g.save(); g.rotate(a); D.rect(g, -s * 0.85, -0.24, s * 1.7, 0.48, 0.16); g.restore();
    }
    g.restore();
  }, { w: s * 2.1, h: s * 2.6, name: 'cross_out' });

  const paint = (P) => {
    P.fill('#b98a5c');
    P.layer((g) => {
      g.save(); g.translate(0, s * 1.35);
      for (const a of [Math.PI / 4, -Math.PI / 4]) {
        g.save(); g.rotate(a); D.rect(g, -s * 0.85, -0.24, s * 1.7, 0.48, 0.16); g.restore();
      }
      g.restore();
    }, '#e53935', { lip: 1.0, shadow: 0.9 });
  };
  return [pts, paint];
}

/**
 * 11. Brass-Riveted Theater Frieze Plaque Banner (inspired by the "ODYSSEY" plaque at 00:58 in mẫu.mp4).
 */
export function buildBanner(text, {
  bg = '#283044', inner = '#fbf1dc', fg = '#283044', accent = '#efc264',
  size = 0.76, high = 4.6, stick = true,
} = {}, textLayerFn) {
  const lines = String(text || '').split('|');
  const maxLen = Math.max(...lines.map((l) => l.length), 4);
  const w = Math.min(8.6, Math.max(3.6, maxLen * size * 0.58 + 1.5));
  const h = size * (lines.length > 1 ? 2.85 : 1.95);
  const y0 = stick ? high : 0.08;

  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w / 2, y0, w, h, 0.34);
    if (stick) {
      D.rect(g, -w * 0.32, 0, 0.22, y0 + 0.25);
      D.rect(g, w * 0.32 - 0.22, 0, 0.22, y0 + 0.25);
    }
  }, { w: w + 0.3, h: y0 + h + 0.15, name: 'frieze_banner' });

  const paint = (P) => {
    P.fill('#7c593b');
    P.layer((g) => D.rect(g, -w / 2, y0, w, h, 0.34), bg, { lip: 0.95, shadow: 0.85 });
    P.layer((g) => D.rect(g, -w / 2 + 0.18, y0 + 0.18, w - 0.36, h - 0.36, 0.24), accent, { lip: 0.7 });
    P.layer((g) => D.rect(g, -w / 2 + 0.3, y0 + 0.28, w - 0.6, h - 0.56, 0.18), inner, { shadow: 0.45 });
    // 4 brass corner rivets
    for (const rx of [-w / 2 + 0.48, w / 2 - 0.48]) {
      for (const ry of [y0 + 0.44, y0 + h - 0.44]) {
        P.layer((g) => D.ell(g, rx, ry, 0.1, 0.1), accent, { lip: 0.9 });
      }
    }
    if (lines.length === 1) {
      textLayerFn(P, lines[0], 0, y0 + h * 0.5, size, fg, { maxW: w - 1.1 });
    } else {
      textLayerFn(P, lines[0], 0, y0 + h * 0.66, size * 0.82, fg, { maxW: w - 1.1 });
      textLayerFn(P, lines[1], 0, y0 + h * 0.33, size * 0.95, '#d63e34', { maxW: w - 1.1 });
    }
  };
  return [pts, paint];
}
