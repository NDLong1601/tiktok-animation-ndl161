#!/usr/bin/env node
/**
 * Bộ Sinh & Đổi Nhân Vật Đa Phong Cách — Chống Trùng Lặp Giữa 12 Video Gần Nhất (>= 10 video)
 *
 * Cách dùng:
 *   node scripts/character-generator.mjs --project ten-du-an --roles me:femaleLead,ban:maleLead
 *   node scripts/character-generator.mjs --project projects/ten-du-an --roles nv:heightMale --write
 *   node scripts/character-generator.mjs --swap me --project projects/ten-du-an
 *   node scripts/character-generator.mjs --history
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECTS_DIR = path.join(ROOT, 'projects');
const HISTORY_FILE = path.join(PROJECTS_DIR, '.character-history.json');
const PROFESSIONS_FILE = path.join(ROOT, 'src', 'characters', 'professions.json');
const RECENT_WINDOW = 12; // Đảm bảo không trùng nhân vật trong ít nhất 12 video gần nhất (> 10 video)

const PROFESSIONS_DATA = JSON.parse(fs.readFileSync(PROFESSIONS_FILE, 'utf8'));
export const PROFESSION_PRESETS = PROFESSIONS_DATA.presets ?? [];
export const PROFESSION_MAP = Object.fromEntries(PROFESSION_PRESETS.map((p) => [p.id, p]));
const PROFESSION_CATEGORY_IDS = new Set((PROFESSIONS_DATA.categories ?? []).map((c) => c.id));

export const ART_STYLES = [
  'webtoon', 'anime', 'pastel', 'pop', 'storybook', 'sleek',
  'idolGlow', 'cozyCream', 'freshMint', 'vividComic', 'sunsetPeach', 'luxuryChic',
];

export const FACE_FEMALE = [
  'vlineSoft', 'ovalClassic', 'babyRound', 'heartSweet', 'chubbyBun', 'slimModel',
  'koreanIdol', 'dimpleSweet', 'freckleSun', 'moleUnderEye', 'moleCheek', 'moleLip',
  'dollRosy', 'diamondChic', 'pearGentle', 'petiteCute', 'sunBlushBand', 'gentleExpert',
];
export const FACE_MALE = [
  'sharpJaw', 'squareHero', 'athleticCut', 'boyishFresh', 'ovalClassic', 'koreanIdol',
  'dimpleSweet', 'freckleSun', 'gentleExpert', 'stubbleCool', 'goateeNeat', 'mustacheRetro',
  'fullBeardWarm', 'angularCool', 'diamondChic',
];

export const EYE_FEMALE = [
  'sparkleBig', 'almondClarity', 'catWing', 'puppyDroop', 'koreanMonolid', 'idolStarry',
  'crescentWarm', 'foxSlant', 'doeInnocent', 'phoenixNoble', 'thickLashGlam', 'wispyDoll',
  'heartShine', 'amberJewel', 'oceanCrystal', 'emeraldMist', 'violetDream', 'smokyChic',
  'glassGradient', 'softPastelEye', 'goldenRing',
];
export const EYE_MALE = [
  'cleanBoy', 'sharpCool', 'gentlemanWarm', 'sportyFierce', 'almondClarity', 'koreanMonolid',
  'crescentWarm', 'sleepySoft', 'energeticWide', 'amberJewel', 'oceanCrystal', 'wiseExpert',
  'glassGradient', 'softPastelEye', 'boldPopEye', 'goldenRing',
];

export const HAIR_FEMALE = [
  'long', 'longWavy', 'himeCut', 'bob', 'wolfCut', 'pixieChic', 'bun', 'lowBun',
  'spaceBuns', 'highPonytail', 'sidePonytail', 'twinTails', 'twinBraids', 'sideBraid',
  'halfUpRibbon', 'curlyCloud', 'shoulderFlip', 'longSidePart', 'ahogeFluffy',
];
export const HAIR_MALE = [
  'short', 'commaHair', 'undercutQuiff', 'sideSweptMale', 'spiky', 'curlyPermMale',
  'pompadour', 'buzzFade', 'manBun', 'middlePartCurtain', 'mushroomBowl', 'ahogeFluffy', 'wolfCut',
];

export const TOP_FEMALE = [
  'tshirtCrew', 'tshirtGraphic', 'tshirtRinger', 'poloShirt', 'buttonShirt', 'blouseBow',
  'sailorCollar', 'hoodie', 'zipHoodie', 'sweaterVest', 'cardigan', 'blazerOffice',
  'varsityJacket', 'denimJacket', 'turtleneck', 'vneckKnit', 'offShoulder', 'squareNeckPuff',
  'cropTee', 'stripedBreton', 'overallsTop', 'peplumWaist', 'traditionalStand',
];
export const TOP_MALE = [
  'tshirtCrew', 'tshirtGraphic', 'tshirtRinger', 'poloShirt', 'buttonShirt', 'officeTie',
  'hoodie', 'zipHoodie', 'sweaterVest', 'cardigan', 'blazerOffice', 'varsityJacket',
  'denimJacket', 'turtleneck', 'vneckKnit', 'jerseySport', 'stripedBreton',
];

export const BOTTOM_FEMALE = [
  'pleatedSkirt', 'alineSkirt', 'pencilSkirt', 'tieredRuffleSkirt', 'denimSkirt', 'plaidSkirt',
  'tennisSkirt', 'midiSkirt', 'wrapSkirt', 'overallSkirt', 'slimJeans', 'cuffedJeans',
  'wideLegPants', 'denimShorts', 'tailoredShorts', 'leggingsYoga', 'flaredPants', 'culottes',
];
export const BOTTOM_MALE = [
  'straightPants', 'slimJeans', 'cuffedJeans', 'wideLegPants', 'cargoPants', 'joggerTrack',
  'chinosBelt', 'tailoredSlacks', 'denimShorts', 'sportShorts', 'tailoredShorts',
  'sweatpantsCozy', 'stripedSlacks',
];

export const ACC_FEMALE = [
  'none', 'roundGlasses', 'catEyeGlasses', 'pearlEarrings', 'hoopEarrings', 'starDropEarrings',
  'hairClipDuo', 'silkHeadband', 'hairBowTop', 'beretHat', 'chokerRibbon', 'pendantNecklace',
  'pearlNecklace', 'silkScarf', 'crossbodyStrap', 'flowerClip', 'earbudsWireless',
];
export const ACC_MALE = [
  'none', 'roundGlasses', 'squareGlasses', 'halfRimGlasses', 'baseballCap', 'beanieHat',
  'neckHeadphones', 'crossbodyStrap', 'backpackStraps', 'earbudsWireless', 'sportSweatband',
];

export const SHOE_FEMALE = [
  'sneakerClassic', 'chunkyDadShoe', 'canvasHighTop', 'maryJane', 'balletFlat', 'loaferPenny',
  'chelseaBoot', 'ankleBootHeel', 'kittenHeel', 'platformShoes', 'strapSandal',
  'socksAndLoafer', 'ribbonPump', 'slipOnCanvas',
];
export const SHOE_MALE = [
  'sneakerClassic', 'chunkyDadShoe', 'canvasHighTop', 'sportRunner', 'loaferPenny',
  'oxfordFormal', 'chelseaBoot', 'combatBoot', 'boatShoe', 'retroStripeSneaker',
  'moccasin', 'basketballHigh', 'tennisCourt', 'slipOnCanvas', 'trailSneaker',
];

const SKINS = ['#ffe3d3', '#fbd5bd', '#f6cbae', '#f1be9b', '#e7ae86', '#d8986e'];
const HAIRS = [
  ['#231b24', '#564359'], ['#34221b', '#6e493a'], ['#523426', '#8c5b43'],
  ['#73482f', '#b07451'], ['#8c4a38', '#c97159'], ['#6d2e46', '#a84c6f'],
  ['#a47148', '#d9a273'], ['#2c364f', '#596b96'], ['#4a3b59', '#7e6696'],
];
const COLOR_SETS = [
  { shirt: '#ff758f', accent: '#fff0f3', pants: '#3d4f7c', shoes: '#ff4d6d' },
  { shirt: '#4ea8de', accent: '#ffffff', pants: '#2b3a55', shoes: '#3a86ff' },
  { shirt: '#7209b7', accent: '#f72585', pants: '#242038', shoes: '#7209b7' },
  { shirt: '#2ec4b6', accent: '#cbf3f0', pants: '#264653', shoes: '#2a9d8f' },
  { shirt: '#ff9f1c', accent: '#fff3b0', pants: '#33415c', shoes: '#e76f51' },
  { shirt: '#ef476f', accent: '#ffd166', pants: '#26547c', shoes: '#ef476f' },
  { shirt: '#52b788', accent: '#d8f3dc', pants: '#1b4332', shoes: '#40916c' },
  { shirt: '#8338ec', accent: '#ffbe0b', pants: '#22223b', shoes: '#8338ec' },
  { shirt: '#b5838d', accent: '#ffcdb2', pants: '#4a4e69', shoes: '#6d6875' },
  { shirt: '#e63946', accent: '#f1faee', pants: '#1d3557', shoes: '#e63946' },
  { shirt: '#fb8500', accent: '#ffffff', pants: '#023047', shoes: '#ffb703' },
  { shirt: '#00b4d8', accent: '#caf0f8', pants: '#03045e', shoes: '#0077b6' },
];

export const computeCharSignature = (rawDef) => {
  const base = rawDef?.profession && PROFESSION_MAP[rawDef.profession] ? PROFESSION_MAP[rawDef.profession].def : {};
  const def = { ...base, ...rawDef };
  return [
    def.profession ?? 'custom',
    def.gender,
    def.bodyBuild ?? def.bodyType ?? 'default',
    def.faceStyle ?? 'default',
    def.eyeStyle ?? 'default',
    def.hair,
    def.topStyle ?? 'default',
    def.bottomStyle ?? 'default',
    def.accessory ?? 'none',
    def.shirt,
    def.hairColor,
  ].join('|');
};

export const loadHistory = () => {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  let entries = [];
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      entries = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8')).entries ?? [];
    } catch {
      entries = [];
    }
  }
  // Tự quét các thư mục dự án hiện có để đảm bảo không bỏ sót dự án cũ nào
  const known = new Set(entries.map((e) => e.project));
  for (const dir of fs.readdirSync(PROJECTS_DIR)) {
    if (dir.startsWith('.')) continue;
    const shotsPath = path.join(PROJECTS_DIR, dir, 'shots.json');
    if (fs.existsSync(shotsPath) && !known.has(dir)) {
      try {
        const spec = JSON.parse(fs.readFileSync(shotsPath, 'utf8'));
        const stat = fs.statSync(shotsPath);
        const chars = Object.entries(spec.characters ?? {}).map(([id, c]) => ({
          id,
          signature: computeCharSignature(c),
          hair: c.hair,
          topStyle: c.topStyle ?? 'tshirtCrew',
          faceStyle: c.faceStyle ?? 'ovalClassic',
          eyeStyle: c.eyeStyle ?? 'almondClarity',
          bodyBuild: c.bodyBuild ?? (c.gender === 'male' ? 'maleBalanced' : 'femaleBalanced'),
          shirt: c.shirt,
        }));
        entries.push({
          project: dir,
          updatedAt: stat.mtime.toISOString(),
          visualStyle: spec.visualStyle ?? 'webtoon',
          characters: chars,
        });
      } catch {
        // Bỏ qua file lỗi
      }
    }
  }
  entries.sort((a, b) => String(a.updatedAt).localeCompare(String(b.updatedAt)));
  return entries;
};

export const saveProjectToHistory = (projectName, spec) => {
  const entries = loadHistory().filter((e) => e.project !== projectName);
  const chars = Object.entries(spec.characters ?? {}).map(([id, c]) => ({
    id,
    signature: computeCharSignature(c),
    hair: c.hair,
    topStyle: c.topStyle ?? 'tshirtCrew',
    faceStyle: c.faceStyle ?? 'ovalClassic',
    eyeStyle: c.eyeStyle ?? 'almondClarity',
    bodyBuild: c.bodyBuild ?? (c.gender === 'male' ? 'maleBalanced' : 'femaleBalanced'),
    shirt: c.shirt,
  }));
  entries.push({
    project: projectName,
    updatedAt: new Date().toISOString(),
    visualStyle: spec.visualStyle ?? 'webtoon',
    characters: chars,
  });
  const trimmed = entries.slice(-50);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify({ entries: trimmed }, null, 2));
  return trimmed;
};

const pickAvoiding = (pool, bannedSet, rng) => {
  const fresh = pool.filter((x) => !bannedSet.has(x));
  const list = fresh.length > 0 ? fresh : pool;
  return list[Math.floor(rng() * list.length)];
};

const makeRng = (seedText) => {
  const hash = crypto.createHash('sha256').update(seedText).digest();
  let s = hash.readUInt32LE(0) || 123456789;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
};

// Cấu hình vai diễn theo nội dung sản phẩm TikTok
const ROLE_PRESETS = {
  femaleLead: { gender: 'female', builds: ['femaleBalanced', 'femaleSlim', 'femaleTall', 'femaleHourglass', 'femaleFit'] },
  maleLead: { gender: 'male', builds: ['maleBalanced', 'maleTall', 'maleFit', 'maleLean', 'maleAthletic'] },
  doctorFemale: {
    gender: 'female',
    builds: ['femaleBalanced', 'femaleTall'],
    tops: ['doctorCoat'],
    bottoms: ['straightPants', 'pencilSkirt'],
    accs: ['stethoscope', 'halfRimGlasses', 'nameBadge'],
    faces: ['gentleExpert', 'vlineSoft', 'ovalClassic'],
    palette: { shirt: '#38bdf8', accent: '#0284c7', pants: '#334155', shoes: '#ffffff' },
  },
  doctorMale: {
    gender: 'male',
    builds: ['maleBalanced', 'maleTall'],
    tops: ['doctorCoat'],
    bottoms: ['tailoredSlacks', 'straightPants'],
    accs: ['stethoscope', 'halfRimGlasses', 'roundGlasses'],
    faces: ['gentleExpert', 'squareHero', 'sharpJaw'],
    palette: { shirt: '#0284c7', accent: '#38bdf8', pants: '#1e293b', shoes: '#1e293b' },
  },
  skincareGirl: {
    gender: 'female',
    builds: ['femaleBalanced', 'femaleSlim', 'femalePetite'],
    tops: ['spaWrap', 'pajamaTop', 'offShoulder', 'cardigan'],
    bottoms: ['pajamaPants', 'denimShorts', 'pleatedSkirt'],
    accs: ['spaHeadband', 'silkHeadband', 'hairClipDuo'],
  },
  heightMale: {
    gender: 'male',
    builds: ['maleShort'], // Để ghép cặp với build: 'maleTall' hoặc morphFrom: 'maleShort' -> build: 'maleGiant'
    faces: ['boyishFresh', 'koreanIdol', 'ovalClassic', 'dimpleSweet', 'freckleSun', 'athleticCut', 'sharpJaw'],
    tops: ['jerseySport', 'tshirtRinger', 'varsityJacket', 'hoodie'],
    bottoms: ['sportShorts', 'joggerTrack', 'cuffedJeans'],
    shoes: ['basketballHigh', 'chunkyDadShoe', 'sportRunner'],
  },
  heightFemale: {
    gender: 'female',
    builds: ['femaleShort'], // Để ghép cặp với build: 'femaleTall' / 'femaleModelTall'
    tops: ['cropTee', 'sailorCollar', 'tshirtRinger', 'sweaterVest'],
    bottoms: ['tennisSkirt', 'pleatedSkirt', 'flaredPants'],
    shoes: ['chunkyDadShoe', 'platformShoes', 'socksAndLoafer'],
  },
  weightLossFemale: {
    gender: 'female',
    builds: ['femalePlus'], // Khởi điểm béo tròn -> chuyển sang build: 'femaleSlim' / 'femaleHourglass'
    tops: ['tshirtCrew', 'hoodie', 'cropTee'],
    bottoms: ['leggingsYoga', 'joggerTrack', 'denimShorts'],
  },
  weightLossMale: {
    gender: 'male',
    builds: ['maleDadBod'], // Khởi điểm bụng bia -> chuyển sang build: 'maleFit' / 'maleAthletic'
    tops: ['poloShirt', 'buttonShirt', 'tshirtCrew'],
    bottoms: ['chinosBelt', 'sportShorts', 'joggerTrack'],
  },
  weightGainMale: {
    gender: 'male',
    builds: ['maleSkinny'],
    faces: ['gauntHollow', 'boyishFresh'],
    tops: ['tshirtCrew', 'tankSport', 'stripedBreton'],
  },
  weightGainFemale: {
    gender: 'female',
    builds: ['femaleSkinny'],
    faces: ['gauntHollow', 'slimModel'],
    tops: ['offShoulder', 'tshirtCrew', 'cardigan'],
  },
  gymMale: {
    gender: 'male',
    builds: ['maleMuscular', 'maleAthletic', 'maleBodybuilder'],
    tops: ['tankSport', 'jerseySport', 'tshirtCrew'],
    bottoms: ['sportShorts', 'joggerTrack'],
    accs: ['sportSweatband', 'earbudsWireless', 'none'],
  },
  gymFemale: {
    gender: 'female',
    builds: ['femaleFit', 'femaleAthletic'],
    tops: ['tankSport', 'cropTee'],
    bottoms: ['leggingsYoga', 'sportShorts', 'tennisSkirt'],
    accs: ['sportSweatband', 'earbudsWireless', 'none'],
  },
  kidGirl: {
    gender: 'female',
    bodyType: 'child',
    builds: ['childBalanced', 'childToddler'],
    hairs: ['spaceBuns', 'twinBraids', 'twinTails', 'mushroomBowl', 'bob'],
    tops: ['overallsTop', 'sailorCollar', 'tshirtGraphic', 'blouseBow'],
    bottoms: ['pleatedSkirt', 'overallSkirt', 'kidBloomers'],
    accs: ['hairBowTop', 'hairClipDuo', 'bandaidCheek', 'none'],
    shoes: ['velcroKidShoe', 'maryJane', 'rainBoot'],
  },
  kidBoy: {
    gender: 'male',
    bodyType: 'child',
    builds: ['childBalanced', 'childToddler', 'teenGrowing'],
    hairs: ['mushroomBowl', 'ahogeFluffy', 'spiky', 'short', 'curlyPermMale'],
    tops: ['overallsTop', 'tshirtGraphic', 'jerseySport', 'stripedBreton', 'hoodie'],
    bottoms: ['denimShorts', 'overallBibPants', 'sportShorts', 'joggerTrack'],
    accs: ['baseballCap', 'bandaidCheek', 'backpackStraps', 'none'],
    shoes: ['velcroKidShoe', 'sneakerClassic', 'sportSandal'],
  },
};

export const generateFreshCast = (projectName, roleSpecs, seedSalt = '') => {
  const history = loadHistory().filter((e) => e.project !== projectName);
  const recent = history.slice(-RECENT_WINDOW);

  const usedStyles = new Set(recent.slice(-8).map((e) => e.visualStyle));
  const usedHairs = new Set();
  const usedTops = new Set();
  const usedFaces = new Set();
  const usedEyes = new Set();
  const usedShirts = new Set();
  const usedSignatures = new Set();

  for (const entry of recent) {
    for (const ch of entry.characters ?? []) {
      if (ch.hair) usedHairs.add(ch.hair);
      if (ch.topStyle) usedTops.add(ch.topStyle);
      if (ch.faceStyle) usedFaces.add(ch.faceStyle);
      if (ch.eyeStyle) usedEyes.add(ch.eyeStyle);
      if (ch.shirt) usedShirts.add(ch.shirt);
      if (ch.signature) usedSignatures.add(ch.signature);
    }
  }

  const rng = makeRng(`${projectName}-${Date.now()}-${seedSalt}-${crypto.randomBytes(4).toString('hex')}`);
  const visualStyle = pickAvoiding(ART_STYLES, usedStyles, rng);

  const characters = {};
  const usedProfessions = new Set();
  for (const entry of recent) {
    for (const ch of entry.characters ?? []) {
      const pMatch = String(ch.signature ?? '').split('|')[0];
      if (pMatch && pMatch !== 'custom') usedProfessions.add(pMatch);
    }
  }

  for (const { id, role } of roleSpecs) {
    // 1. Hỗ trợ chọn trực tiếp 1 trong 56 nghề nghiệp (ví dụ: bs:doctor_female, me:beauty_blogger)
    //    hoặc chọn theo 1 trong 6 nhóm ngành (medical | genz | office | sport | family | service) tự tránh trùng!
    if (PROFESSION_MAP[role] || PROFESSION_CATEGORY_IDS.has(role)) {
      let chosenProf = PROFESSION_MAP[role];
      if (!chosenProf) {
        const catPool = PROFESSION_PRESETS.filter((p) => p.category === role);
        const freshPool = catPool.filter((p) => !usedProfessions.has(p.id));
        const list = freshPool.length > 0 ? freshPool : catPool;
        chosenProf = list[Math.floor(rng() * list.length)];
      }
      usedProfessions.add(chosenProf.id);
      characters[id] = {
        profession: chosenProf.id,
        ...chosenProf.def,
        artStyle: visualStyle,
      };
      continue;
    }

    const preset = ROLE_PRESETS[role] ?? (role === 'male' ? ROLE_PRESETS.maleLead : ROLE_PRESETS.femaleLead);
    const female = preset.gender === 'female';
    const isChild = preset.bodyType === 'child';

    let candidate = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const bodyBuild = pickAvoiding(preset.builds, new Set(), rng);
      const facePool = isChild ? ['childPudgy', 'babyRound', 'dimpleSweet', 'freckleSun'] : preset.faces ?? (female ? FACE_FEMALE : FACE_MALE);
      const eyePool = isChild ? ['babyButton', 'sparkleBig', 'doeInnocent', 'energeticWide'] : female ? EYE_FEMALE : EYE_MALE;
      const hairPool = preset.hairs ?? (female ? HAIR_FEMALE : HAIR_MALE);
      const topPool = preset.tops ?? (female ? TOP_FEMALE : TOP_MALE);
      const bottomPool = preset.bottoms ?? (female ? BOTTOM_FEMALE : BOTTOM_MALE);
      const accPool = preset.accs ?? (female ? ACC_FEMALE : ACC_MALE);
      const shoePool = preset.shoes ?? (female ? SHOE_FEMALE : SHOE_MALE);

      const faceStyle = pickAvoiding(facePool, usedFaces, rng);
      const eyeStyle = pickAvoiding(eyePool, usedEyes, rng);
      const hair = pickAvoiding(hairPool, usedHairs, rng);
      const topStyle = pickAvoiding(topPool, usedTops, rng);
      const bottomStyle = pickAvoiding(bottomPool, new Set(), rng);
      const accessory = pickAvoiding(accPool, new Set(), rng);
      const shoeStyle = pickAvoiding(shoePool, new Set(), rng);

      const skin = SKINS[Math.floor(rng() * SKINS.length)];
      const [hairColor, hairHighlight] = HAIRS[Math.floor(rng() * HAIRS.length)];
      const pal =
        preset.palette ??
        pickAvoiding(
          COLOR_SETS,
          new Set([...COLOR_SETS].filter((c) => usedShirts.has(c.shirt))),
          rng,
        );

      candidate = {
        gender: preset.gender,
        ...(isChild ? { bodyType: 'child' } : {}),
        bodyBuild,
        // Đồng bộ visualStyle chung cho toàn bộ dàn nhân vật trong cùng video
        artStyle: visualStyle,
        skin,
        faceStyle,
        eyeStyle,
        hair,
        hairColor,
        hairHighlight,
        topStyle,
        shirt: pal.shirt,
        shirtAccent: pal.accent,
        bottomStyle,
        pants: pal.pants,
        accessory,
        shoeStyle,
        shoes: pal.shoes,
      };

      const sig = computeCharSignature(candidate);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        usedHairs.add(hair);
        usedTops.add(topStyle);
        usedFaces.add(faceStyle);
        usedEyes.add(eyeStyle);
        usedShirts.add(pal.shirt);
        break;
      }
    }
    characters[id] = candidate;
  }

  return { visualStyle, characters, recentChecked: recent.length };
};

// ---------------- CLI ENTRYPOINT ----------------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = process.argv.slice(2);
  const opt = (k) => {
    const i = args.indexOf(k);
    return i >= 0 ? args[i + 1] : undefined;
  };

  if (args.includes('--list-professions')) {
    console.log(`=== Kho ${PROFESSION_PRESETS.length} Nghề Nghiệp & Phong Cách Thương Mại TikTok ===`);
    for (const cat of PROFESSIONS_DATA.categories ?? []) {
      const items = PROFESSION_PRESETS.filter((p) => p.category === cat.id);
      console.log(`\n[${cat.id}] ${cat.labelVi} (${items.length}):`);
      for (const it of items) {
        console.log(`  - ${it.id.padEnd(28)} : ${it.labelVi} (${it.def.gender}, ${it.def.topStyle}, ${it.def.hair})`);
      }
    }
    process.exit(0);
  }

  if (args.includes('--history')) {
    const hist = loadHistory().slice(-RECENT_WINDOW);
    console.log(`=== Lịch sử ${hist.length} dự án gần nhất (Cửa sổ chống trùng: ${RECENT_WINDOW} video) ===`);
    for (const h of hist) {
      console.log(`- ${h.project} [style=${h.visualStyle}]: ${(h.characters ?? []).map((c) => `${c.id}(${c.bodyBuild}/${c.hair}/${c.topStyle})`).join(', ')}`);
    }
    process.exit(0);
  }

  const projArg = opt('--project') ?? 'du-an-moi';
  const projName = path.basename(path.resolve(projArg));
  const swapId = opt('--swap');

  if (swapId) {
    const shotsFile = fs.existsSync(path.join(projArg, 'shots.json'))
      ? path.join(projArg, 'shots.json')
      : path.join(PROJECTS_DIR, projName, 'shots.json');
    if (!fs.existsSync(shotsFile)) {
      console.error('Không tìm thấy shots.json tại:', shotsFile);
      process.exit(1);
    }
    const spec = JSON.parse(fs.readFileSync(shotsFile, 'utf8'));
    const oldChar = spec.characters?.[swapId];
    const role = opt('--role') ?? (oldChar?.gender === 'male' ? 'maleLead' : 'femaleLead');
    const gen = generateFreshCast(projName, [{ id: swapId, role }], 'swap');
    spec.characters[swapId] = { ...gen.characters[swapId], artStyle: spec.visualStyle ?? gen.visualStyle };
    fs.writeFileSync(shotsFile, JSON.stringify(spec, null, 2));
    saveProjectToHistory(projName, spec);
    console.log(`Đã đổi mới hoàn toàn nhân vật "${swapId}" trong ${shotsFile} (không trùng ${gen.recentChecked} video gần nhất):`);
    console.log(JSON.stringify(spec.characters[swapId], null, 2));
    process.exit(0);
  }

  const rolesRaw = opt('--roles') ?? 'me:femaleLead,ban_nam:maleLead';
  const roleSpecs = rolesRaw.split(',').map((pair) => {
    const [id, r] = pair.trim().split(':');
    return { id: id || 'nv', role: r || 'femaleLead' };
  });

  const result = generateFreshCast(projName, roleSpecs);
  if (args.includes('--write')) {
    const targetDir = fs.existsSync(projArg) ? projArg : path.join(PROJECTS_DIR, projName);
    const shotsFile = path.join(targetDir, 'shots.json');
    if (fs.existsSync(shotsFile)) {
      const spec = JSON.parse(fs.readFileSync(shotsFile, 'utf8'));
      const lockedStyle = spec.visualStyle ?? result.visualStyle;
      spec.visualStyle = lockedStyle;
      for (const ch of Object.values(result.characters)) ch.artStyle = lockedStyle;
      spec.characters = { ...spec.characters, ...result.characters };
      for (const ch of Object.values(spec.characters)) ch.artStyle = lockedStyle;
      fs.writeFileSync(shotsFile, JSON.stringify(spec, null, 2));
      saveProjectToHistory(projName, spec);
      console.log(`Đã ghi visualStyle="${lockedStyle}" và ${Object.keys(result.characters).length} nhân vật mới đồng bộ vào ${shotsFile}`);
    }
  }

  console.log(
    JSON.stringify(
      {
        project: projName,
        checkedAgainstRecentVideos: result.recentChecked,
        visualStyle: result.visualStyle,
        characters: result.characters,
      },
      null,
      2,
    ),
  );
}
