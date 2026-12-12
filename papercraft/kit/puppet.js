// papercraft / kit / puppet.js
// Articulated multi-card 3D papercraft character puppet (legs/torso, head on neck pivot,
// independent left & right arms on shoulder pivots with brass paper rivets, voice-reactive nod & blink).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

const POSES = {
  idle:        { armL: -0.22, armR: 0.22,  headZ: 0.0,   headX: 0.0,   lean: 0.0 },
  talk:        { armL: -0.45, armR: 0.55,  headZ: 0.03,  headX: 0.0,   lean: 0.02 },
  lift:        { armL: -2.52, armR: 2.52,  headZ: 0.0,   headX: -0.06, lean: -0.04 },
  inspectHand: { armL: 1.85,  armR: -1.95, headZ: -0.06, headX: 0.16,  lean: 0.05 },
  reachR:      { armL: -0.2,  armR: 1.52,  headZ: -0.06, headX: 0.0,   lean: 0.04 },
  reachL:      { armL: -1.52, armR: 0.2,   headZ: 0.06,  headX: 0.0,   lean: 0.04 },
  recoil:      { armL: -2.15, armR: 2.05,  headZ: 0.14,  headX: -0.1,  lean: -0.14 },
  shy:         { armL: 2.62,  armR: -2.62, headZ: 0.08,  headX: 0.14,  lean: 0.06 },
  presentR:    { armL: -0.25, armR: 1.75,  headZ: -0.05, headX: 0.0,   lean: 0.02 },
  presentL:    { armL: -1.75, armR: 0.25,  headZ: 0.05,  headX: 0.0,   lean: 0.02 },
  cheer:       { armL: -2.48, armR: 2.48,  headZ: 0.0,   headX: -0.08, lean: 0.0 },
  flex:        { armL: -2.15, armR: 2.15,  headZ: 0.0,   headX: -0.05, lean: -0.03 },
  pointDown:   { armL: -0.78, armR: 0.28,  headZ: 0.05,  headX: 0.08,  lean: 0.04 },
};

export function poseSpec(name, mood) {
  if (name && POSES[name]) return POSES[name];
  if (mood === 'shy') return POSES.shy;
  if (mood === 'glow') return POSES.cheer;
  return POSES.idle;
}

function drawFaceExpression(g, { mood = 'happy', ink = '#32221c', openMouth = false }) {
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.lineWidth = 0.075;
  g.lineCap = 'round';

  // Eyebrows
  for (const s of [-1, 1]) {
    g.beginPath();
    if (mood === 'sad' || mood === 'oily' || mood === 'pain') {
      g.moveTo(s * 0.2, 0.36);
      g.lineTo(s * 0.48, 0.26);
    } else if (mood === 'shock') {
      g.arc(s * 0.33, 0.42, 0.14, Math.PI * 0.15, Math.PI * 0.85);
    } else {
      g.arc(s * 0.33, 0.33, 0.14, Math.PI * 0.2, Math.PI * 0.8);
    }
    g.stroke();
  }

  // Eyes
  for (const x of [-0.32, 0.32]) {
    if (mood === 'shy') {
      g.beginPath();
      g.arc(x, 0.12, 0.12, Math.PI * 0.12, Math.PI * 0.88);
      g.stroke();
    } else if (mood === 'pain') {
      g.beginPath();
      const s = x < 0 ? 1 : -1;
      g.moveTo(x - 0.1 * s, 0.2); g.lineTo(x + 0.08 * s, 0.12); g.lineTo(x - 0.1 * s, 0.04);
      g.stroke();
    } else {
      const rx = mood === 'shock' ? 0.12 : 0.095;
      const ry = mood === 'shock' ? 0.15 : 0.135;
      g.beginPath();
      g.ellipse(x, 0.13, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff9ee';
      g.beginPath();
      g.arc(x + 0.032, 0.175, 0.038, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink;
    }
  }

  // Rosy paper cheeks
  g.fillStyle = P2.rgba('#ea7d7d', mood === 'shy' ? 0.82 : 0.48);
  for (const x of [-0.52, 0.52]) {
    g.beginPath();
    g.ellipse(x, -0.06, 0.16, 0.095, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Mouth
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.beginPath();
  if (mood === 'shock') {
    g.ellipse(0, -0.22, 0.12, 0.16, 0, 0, Math.PI * 2);
    g.fill();
  } else if (mood === 'sad' || mood === 'oily' || mood === 'pain') {
    g.arc(0, -0.34, 0.19, Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
  } else if (mood === 'shy') {
    g.arc(0, -0.2, 0.075, 0, Math.PI * 2);
    g.fill();
  } else if (openMouth) {
    g.fillStyle = '#8f3535';
    g.arc(0, -0.14, 0.18, Math.PI, Math.PI * 2, false);
    g.closePath();
    g.fill();
  } else {
    g.arc(0, -0.09, 0.22, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }

  // Sweat drop for pain / oily / shock / sad
  if (mood === 'sad' || mood === 'oily' || mood === 'pain' || mood === 'shock') {
    g.fillStyle = P2.rgba('#7cc4e8', 0.92);
    g.beginPath();
    g.moveTo(0.68, 0.48);
    g.quadraticCurveTo(0.84, 0.24, 0.68, 0.18);
    g.quadraticCurveTo(0.52, 0.24, 0.68, 0.48);
    g.fill();
  }
}

/**
 * Create a multi-card 3D articulated papercraft character with separate torso/legs, head on a neck hinge,
 * and independent left/right arms with brass paper rivets.
 * Supports roles: 'gymer' | 'casual' | 'doctor' | 'date'
 */
export function buildPuppet(H, {
  kind = 'girl',
  role = 'casual',
  mood = 'happy',
  shirt = null,
  pants = null,
  hairColor = null,
  pose = null,
  bandColor = '#df4b3f',
  gloves = false,
  holdL = null,
  holdR = null,
  seed = 11,
  C = {},
} = {}) {
  const boy = kind === 'boy';
  const skin = mood === 'oily' ? (C.skinOily || '#ecc28a') : (C.skin || '#f6cfb0');
  const hair = hairColor || (boy ? (C.hairBoy || '#2c201d') : (C.hair || '#4a2c24'));
  const topCol = shirt || (role === 'gymer' ? (boy ? '#2c3345' : '#e05263') : role === 'doctor' ? '#f7f4ec' : (boy ? (C.aqua || '#548ca8') : (C.coral || '#e46d5d')));
  const botCol = pants || (role === 'gymer' ? '#232734' : boy ? '#36435e' : '#f4ead8');
  const ink = C.ink || '#32221c';
  const cardBase = { paper: H.paper, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 56, effects: 1 };

  const root = new THREE.Group();
  root.name = `puppet_${kind}_${role}`;

  // 0. Back hair cape for long-haired female characters (tucked cleanly behind neck & shoulders)
  if (!boy) {
    const hairBackPts = P2.shape.roundedRect(2.02, 1.82, 0.52);
    const hairBackCard = makeCard(hairBackPts, {
      ...cardBase, seed: seed + 1, folds: [],
      paint: (P) => {
        P.gradient(P2.shade(hair, 0.04), P2.shade(hair, -0.2), 0);
        P.felt(0.5);
        P.marks('stripe', { color: P2.shade(hair, 0.14), alpha: 0.24, size: 0.26, units: true });
      },
    });
    hairBackCard.position.set(0, 1.92, -0.15);
    root.add(hairBackCard);
  }

  // 1. Legs + Torso card (base standing on y = 0)
  const bodyPts = P2.fromDrawing((g) => {
    D.rect(g, -0.56, 0, 0.44, 0.28, 0.1);
    D.rect(g, 0.12, 0, 0.44, 0.28, 0.1);
    D.rect(g, -0.48, 0.2, 0.36, 1.25);
    D.rect(g, 0.12, 0.2, 0.36, 1.25);
    if (boy) D.poly(g, [[-0.86, 1.22], [0.86, 1.22], [0.92, 2.86], [-0.92, 2.86]]);
    else D.poly(g, [[-0.98, 1.15], [0.98, 1.15], [0.74, 2.82], [-0.74, 2.82]]);
    D.rect(g, -0.22, 2.75, 0.44, 0.42);
  }, { w: 2.4, h: 3.3, name: 'puppet_body' });

  const bodyCard = makeCard(bodyPts, {
    ...cardBase, seed: seed + 3,
    paint: (P) => {
      P.fill(skin);
      P.felt(0.4);
      // Legs / trousers
      if (boy || role === 'gymer') {
        const legH = role === 'gymer' ? 0.65 : 1.05;
        P.layer((g) => { D.rect(g, -0.5, 0.22 + (1.05 - legH), 0.4, legH); D.rect(g, 0.1, 0.22 + (1.05 - legH), 0.4, legH); }, botCol, { lip: 0.7 });
      }
      // Sneakers / shoes
      const shoeCol = role === 'gymer' ? '#e04f44' : '#4f352e';
      P.layer((g) => { D.rect(g, -0.58, 0, 0.48, 0.28, 0.1); D.rect(g, 0.1, 0, 0.48, 0.28, 0.1); }, shoeCol, { lip: 0.8 });
      P.layer((g) => { D.rect(g, -0.58, 0, 0.48, 0.09); D.rect(g, 0.1, 0, 0.48, 0.09); }, '#f7efe2', { lip: 0.5 });

      // Torso garment
      if (boy) {
        P.layer((g) => D.poly(g, [[-0.86, 1.22], [0.86, 1.22], [0.92, 2.86], [-0.92, 2.86]]), topCol, { lip: 0.85, shadow: 0.8 });
        P.layer((g) => D.rect(g, -0.86, 1.2, 1.72, 0.36), botCol, { lip: 0.6 });
      } else {
        P.layer((g) => D.poly(g, [[-0.98, 1.15], [0.98, 1.15], [0.74, 2.82], [-0.74, 2.82]]), topCol, { lip: 0.85, shadow: 0.8 });
        P.layer((g) => D.poly(g, [[-0.98, 1.15], [0.98, 1.15], [0.88, 1.56], [-0.88, 1.56]]), botCol, { lip: 0.75 });
      }

      // Outfit details
      if (role === 'gymer') {
        // Athletic chest stripe & emblem
        P.layer((g) => D.poly(g, [[-0.72, 2.18], [0.72, 2.18], [0.76, 2.38], [-0.76, 2.38]]), bandColor, { lip: 0.7 });
      } else if (role === 'date' || role === 'casual') {
        // Crisp paper collar / lapel
        P.layer((g) => {
          D.poly(g, [[-0.38, 2.82], [-0.04, 2.48], [-0.04, 2.82]]);
          D.poly(g, [[0.38, 2.82], [0.04, 2.48], [0.04, 2.82]]);
        }, '#fbf3e4', { lip: 0.8 });
      }
      P.marks('dot', { color: '#ffffff', alpha: 0.25, size: 0.05, density: 0.4, region: { x0: -0.9, x1: 0.9, y0: 1.3, y1: 2.8 } });
      P.innerShade('#2a1810', { alpha: 0.28, blurPx: 7 });
    },
  });
  root.add(bodyCard);

  // 2. Articulated Head on Neck Pivot (z = +0.13)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.95, 0.13);

  const buildHeadCard = (exprMood, openMouth = false, sOff = 0) => {
    const hPts = P2.fromDrawing((g) => {
      D.ell(g, 0, 0.94, 0.88, 0.86);
      if (boy) {
        D.ell(g, 0, 1.5, 0.92, 0.44);
        if (role === 'gymer') D.poly(g, [[-0.6, 1.67], [-0.2, 2.04], [0.1, 1.72], [0.42, 2.0], [0.68, 1.62]]);
      } else {
        D.ell(g, 0, 1.07, 0.98, 0.92);
        if (role === 'gymer') D.ell(g, 0.86, 1.37, 0.34, 0.46, -0.35); // sporty ponytail
      }
    }, { w: 2.7, h: 2.35, name: 'puppet_head' });

    const card = makeCard(hPts, {
      ...cardBase, seed: seed + 11 + sOff, folds: [],
      paint: (P) => {
        const curSkin = exprMood === 'oily' ? (C.skinOily || '#ecc28a') : skin;
        P.fill(hair);
        P.felt(0.4);
        // Face oval
        P.layer((g) => D.ell(g, 0, 0.9, 0.82, 0.78), curSkin, { lip: 0.85, shadow: 0.7 });
        // Hair bangs
        if (boy) {
          P.layer((g) => {
            D.ell(g, 0, 1.54, 0.9, 0.38);
            D.rect(g, -0.88, 1.08, 0.2, 0.48);
            D.rect(g, 0.68, 1.08, 0.2, 0.48);
          }, hair, { lip: 0.85 });
        } else {
          P.layer((g) => D.ell(g, 0.08, 1.54, 0.9, 0.38, -0.12), hair, { lip: 0.85 });
        }
        // Sporty headband for gymer role
        if (role === 'gymer') {
          P.layer((g) => D.rect(g, -0.88, 1.3, 1.76, 0.2, 0.06), bandColor, { lip: 0.85 });
        }
        P.draw((g) => {
          g.save();
          g.translate(0, 0.9);
          drawFaceExpression(g, { mood: exprMood, ink, openMouth });
          g.restore();
        });
        P.innerShade('#2a160c', { alpha: 0.24, blurPx: 6 });
      },
    });
    card.position.y = -0.34;
    return card;
  };

  const headClosed = buildHeadCard(mood, false, 0);
  const headTalk = buildHeadCard(mood, true, 1);
  headTalk.visible = false;
  headPivot.add(headClosed, headTalk);
  root.add(headPivot);

  // Lazy cache of alternate mood heads if FILM.acts swaps mood mid-shot
  const moodHeads = new Map([[mood, { closed: headClosed, talk: headTalk }]]);
  let activeMood = mood;

  const buildHandAccessory = (accKind, side, sOff) => {
    if (!accKind || accKind === 'none') return null;
    if (accKind === 'glove') {
      // Sporty fingerless black/red X-Sport glove worn over puppet fist (pivot local y around -1.26)
      const gPts = P2.fromDrawing((g) => {
        D.rect(g, -0.24, 0.08, 0.48, 0.34, 0.14);
        D.rect(g, side < 0 ? 0.18 : -0.32, 0.18, 0.14, 0.22, 0.06);
      }, { w: 0.72, h: 0.56, name: 'hand_glove' });
      const card = makeCard(gPts, {
        ...cardBase, thickness: 0.07, edgeWidth: 0.04, seed: seed + sOff, folds: [],
        paint: (P) => {
          P.fill('#20232d');
          P.felt(0.45);
          P.layer((g) => D.rect(g, -0.22, 0.1, 0.44, 0.11, 0.03), '#f6efe0', { lip: 0.7 });
          P.layer((g) => D.rect(g, -0.21, 0.23, 0.42, 0.06), '#e2463b', { lip: 0.6 });
          P.marks('dot', { color: '#d8a267', alpha: 0.65, size: 0.055, density: 0.9, region: { x0: -0.18, x1: 0.18, y0: 0.26, y1: 0.4 } });
        },
      });
      card.position.set(0, -1.42, 0.09);
      return { node: card, keepLevel: false };
    }
    if (accKind === 'dumbbell') {
      // Mini 3D paper hand dumbbell gripped horizontally across fist
      const dPts = P2.fromDrawing((g) => {
        D.rect(g, -0.62, 0.24, 1.24, 0.14, 0.05);
        D.rect(g, -0.62, 0.02, 0.22, 0.58, 0.08);
        D.rect(g, 0.4, 0.02, 0.22, 0.58, 0.08);
      }, { w: 1.4, h: 0.7, name: 'mini_dumbbell' });
      const card = makeCard(dPts, {
        ...cardBase, thickness: 0.09, edgeWidth: 0.045, seed: seed + sOff, folds: [],
        paint: (P) => {
          P.fill('#8e9aad');
          P.felt(0.35);
          for (const px of [-0.62, 0.4]) {
            P.layer((g) => D.rect(g, px, 0.02, 0.22, 0.58, 0.08), '#222632', { lip: 0.9 });
            P.layer((g) => D.rect(g, px + 0.04, 0.1, 0.14, 0.42, 0.04), '#df4b3f', { lip: 0.7 });
          }
        },
      });
      card.position.set(0, -1.5, 0.1);
      return { node: card, keepLevel: true };
    }
    return null;
  };

  // 3. Articulated Left & Right Arms on Shoulder Pivots (z = +0.24)
  // Arm drawn downward from shoulder origin (0, 0): y from -1.32 .. +0.18
  const makeArmPivot = (side) => {
    const sx = side * (boy ? 0.78 : 0.68);
    const pivot = new THREE.Group();
    pivot.position.set(sx, 2.58, 0.24);

    const armPts = P2.shape.roundedRect(0.38, 1.46, 0.17);
    const armCard = makeCard(armPts, {
      ...cardBase, seed: seed + (side < 0 ? 21 : 23), folds: [],
      paint: (P) => {
        P.fill(skin);
        P.felt(0.35);
        // Short sleeve at top of arm (y near 1.46)
        const sleeveH = role === 'gymer' ? 0.32 : 0.56;
        P.layer((g) => D.rect(g, -0.22, 1.46 - sleeveH, 0.44, sleeveH + 0.05), topCol, { lip: 0.75 });
        // Gymer wrist band / X-Sport glove cuff hint when wearing gloves
        if (role === 'gymer') {
          P.layer((g) => D.rect(g, -0.22, 0.22, 0.44, 0.22), '#232734', { lip: 0.7 });
          P.layer((g) => D.rect(g, -0.22, 0.38, 0.44, 0.07), bandColor, { lip: 0.6 });
        }
        // Brass paper brad/rivet at shoulder joint
        P.layer((g) => D.ell(g, 0, 1.26, 0.085, 0.085), '#e4b85c', { lip: 0.9 });
      },
    });
    // Shift arm geometry so shoulder rivet sits right at pivot (0, 0)
    armCard.position.set(0, -1.26, 0);
    pivot.add(armCard);

    const gearCache = new Map();
    const accPivot = new THREE.Group();
    accPivot.position.set(0, -1.22, 0);
    pivot.add(accPivot);

    const setHandGear = (kindName, armAng) => {
      const k = kindName && kindName !== 'none' ? kindName : null;
      for (const [gk, gItem] of gearCache) gItem.node.visible = gk === k;
      if (!k) return;
      if (!gearCache.has(k)) {
        const built = buildHandAccessory(k, side, (side < 0 ? 31 : 37) + gearCache.size * 7);
        if (built) {
          built.node.position.y -= -1.22; // adjust relative to accPivot at y = -1.22
          accPivot.add(built.node);
          gearCache.set(k, built);
        }
      }
      const item = gearCache.get(k);
      if (item) {
        item.node.visible = true;
        accPivot.rotation.z = item.keepLevel ? -armAng * 0.72 : 0;
      }
    };

    root.add(pivot);
    return { pivot, setHandGear };
  };

  const armCtrlL = makeArmPivot(-1);
  const armCtrlR = makeArmPivot(1);
  const armL = armCtrlL.pivot;
  const armR = armCtrlR.pivot;

  const initial = poseSpec(pose, mood);
  const applyPose = ({
    armLAng = initial.armL,
    armRAng = initial.armR,
    headZ = initial.headZ,
    headX = initial.headX,
    lean = initial.lean,
    talkOpen = false,
    nextMood = activeMood,
    nextGloves = gloves,
    nextHoldL = holdL,
    nextHoldR = holdR,
  } = {}) => {
    if (nextMood !== activeMood) {
      const cur = moodHeads.get(activeMood);
      if (cur) { cur.closed.visible = false; cur.talk.visible = false; }
      if (!moodHeads.has(nextMood)) {
        const cl = buildHeadCard(nextMood, false, moodHeads.size * 5);
        const tk = buildHeadCard(nextMood, true, moodHeads.size * 5 + 1);
        headPivot.add(cl, tk);
        moodHeads.set(nextMood, { closed: cl, talk: tk });
      }
      activeMood = nextMood;
    }
    const mh = moodHeads.get(activeMood);
    if (mh) {
      const canTalk = !['shy', 'shock', 'pain', 'sad', 'oily'].includes(activeMood);
      mh.talk.visible = !!(talkOpen && canTalk);
      mh.closed.visible = !mh.talk.visible;
    }
    armL.rotation.z = armLAng;
    armR.rotation.z = armRAng;
    armCtrlL.setHandGear(nextHoldL || (nextGloves ? 'glove' : null), armLAng);
    armCtrlR.setHandGear(nextHoldR || (nextGloves ? 'glove' : null), armRAng);
    headPivot.rotation.z = headZ;
    headPivot.rotation.x = headX;
    root.rotation.x = lean;
  };

  applyPose();
  root.userData.puppet = { armL, armR, headPivot, basePose: pose, baseMood: mood, applyPose };
  return root;
}
