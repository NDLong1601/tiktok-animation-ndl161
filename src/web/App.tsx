import React, { useEffect, useMemo, useState } from 'react';
import {
  ACCESSORY_STYLE_CATALOG,
  ART_STYLE_LIBRARY,
  BODY_BUILD_LIBRARY,
  BODY_BUILD_MAP,
  BOTTOM_STYLE_CATALOG,
  EYE_STYLE_CATALOG,
  FACE_STYLE_CATALOG,
  HAIR_PALETTE,
  HAIR_STYLE_CATALOG,
  OUTFIT_COLOR_SETS,
  SHOE_STYLE_CATALOG,
  SKIN_PALETTE,
  TOP_STYLE_CATALOG,
} from '../characters/AppearanceCatalog';
import { Character, CharacterDefs } from '../characters/Character';
import { HandRig, resolveHandPreset } from '../characters/HandRig';
import { solvePose } from '../characters/PoseLibrary';
import type { HandPose } from '../characters/rigTypes';
import { resolveBodyType } from '../characters/skeletons';
import { SCENES, SceneDefs } from '../scenes/Scenes';
import type {
  AccessoryStyle,
  ArtStyle,
  BodyBuild,
  BottomStyle,
  CharDef,
  Expr,
  EyeStyle,
  FaceStyle,
  HairStyle,
  HandPreset,
  Pose,
  SceneName,
  ShoeStyle,
  TopStyle,
} from '../types';
import { H, W } from '../util';
import {
  BODY_SCENARIO_LINEUPS,
  CHAR_PRESETS,
  COMPARE_SHOWCASE_POSES,
  EXPR_CATALOG,
  HAND_CATALOG,
  POSE_CATALOG,
  POSE_CATEGORIES,
  SCENE_CATALOG,
  type PoseCategory,
} from './data';

type MainTab = 'characterStudio' | 'compareDemo' | 'poses' | 'hands';
type StudioPartTab = 'build' | 'face' | 'eye' | 'hair' | 'top' | 'bottom' | 'accessory' | 'shoe' | 'style';
type HandGroup = 'all' | 'action' | 'gesture' | 'basic';
type BodyFilter = 'mix3' | 'female' | 'male' | 'child';

const FPS = 30;
const MAX_FRAME = 216;
const PRODUCT_COLORS: [string, string] = ['#ffffff', '#4aa3e0'];

const LAB_MODES: { id: HandPreset | 'customJoints'; label: string }[] = [
  { id: 'holdSpray', label: '💦 Chai xịt khoáng — Ngón trỏ ấn vòi (Sương rõ nét)' },
  { id: 'pinchDropper', label: '🧪 Kẹp 2 ngón Ống nhỏ Serum (Lộ trọn ống thuỷ tinh)' },
  { id: 'holdCup', label: '🥤 Cầm ly nước ống hút (Đưa lên môi)' },
  { id: 'holdLipstick', label: '💄 Kẹp thỏi son môi (Đưa lên môi)' },
  { id: 'holdTube', label: '🧴 Cầm trụ Tuýp SP (Cylindrical Wrap)' },
  { id: 'squeezeTube', label: '💧 Dốc ngược & Siết bóp kem (Active Squeeze)' },
  { id: 'holdJar', label: '🫙 Ôm hũ kem / TPCN (Spherical Cradle)' },
  { id: 'holdMirror', label: '🪞 Cầm gương soi tay' },
  { id: 'pinchPill', label: '💊 Nhúm viên uống / Viên nhai TPCN' },
  { id: 'phoneHold', label: '📱 Đỡ điện thoại (Pinky-Shelf Cradle)' },
  { id: 'customJoints', label: '🖐️ Tự chỉnh từng khớp ngón tay (MCP / PIP / DIP)' },
];

export const App: React.FC = () => {
  const [tab, setTab] = useState<MainTab>('characterStudio');
  const [playing, setPlaying] = useState(true);
  const [frame, setFrame] = useState(18);
  const [speed, setSpeed] = useState(1);

  const [showRig, setShowRig] = useState(false);
  const [xray, setXray] = useState(false);
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>('mix3');

  // ==================== STATE XƯỞNG GHÉP NHÂN VẬT 30×8 ====================
  const [lineupIdx, setLineupIdx] = useState(0);
  const [partTab, setPartTab] = useState<StudioPartTab>('build');
  const [customPose, setCustomPose] = useState<Pose>('hold');
  const [customExpr, setCustomExpr] = useState<Expr>('happy');
  const [customMorphFrom, setCustomMorphFrom] = useState<BodyBuild | ''>('');
  const [recentGenHistory, setRecentGenHistory] = useState<string[]>([]);
  const [customChar, setCustomChar] = useState<CharDef>({ ...CHAR_PRESETS[0].def });

  // Tab So sánh 3 Bộ Xương Nam / Nữ / Trẻ em & Demo Cầm Nắm
  const [comparePose, setComparePose] = useState<Pose>('shy');
  const [compareExpr, setCompareExpr] = useState<Expr>('shy');

  // Phòng Lab Khớp Tay
  const [labMode, setLabMode] = useState<HandPreset | 'customJoints'>('holdSpray');
  const [labSqueeze, setLabSqueeze] = useState(0.75);
  const [labTilt, setLabTilt] = useState(0);
  const [labSide, setLabSide] = useState<1 | -1>(1);
  const [labMcp, setLabMcp] = useState(28);
  const [labPip, setLabPip] = useState(34);
  const [labDip, setLabDip] = useState(22);
  const [labSpread, setLabSpread] = useState(12);
  const [labThumbOpp, setLabThumbOpp] = useState(26);
  const [labPalmSide, setLabPalmSide] = useState<'palm' | 'back'>('palm');

  // Tab Động tác & Bàn tay
  const [poseCat, setPoseCat] = useState<PoseCategory>('all');
  const [poseSearch, setPoseSearch] = useState('');
  const [handGroup, setHandGroup] = useState<HandGroup>('all');
  const [handSide, setHandSide] = useState<1 | -1>(1);
  const [handRotOffset, setHandRotOffset] = useState(0);

  // Lightbox chi tiết
  const [inspectPoseId, setInspectPoseId] = useState<Pose | null>(null);
  const [inspectHandId, setInspectHandId] = useState<HandPreset | null>(null);

  const [modalCharIdx, setModalCharIdx] = useState(0);
  const [modalExpr, setModalExpr] = useState<Expr>('happy');
  const [modalHandL, setModalHandL] = useState<HandPreset | ''>('');
  const [modalHandR, setModalHandR] = useState<HandPreset | ''>('');
  const [modalScene, setModalScene] = useState<SceneName | 'blueprint'>('studio');
  const [modalFlip, setModalFlip] = useState(false);
  const [modalTalk, setModalTalk] = useState(false);
  const [modalGlow, setModalGlow] = useState(false);
  const [modalOily, setModalOily] = useState(false);

  const [toast, setToast] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 1900);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`Đã chép: ${label}`);
    } catch {
      notify(`Mã: ${label}`);
    }
  };

  // Ngẫu nhiên sinh nhân vật mới hoàn toàn không trùng 12 lần gần nhất
  const randomizeNonDuplicateCharacter = (targetGender?: 'female' | 'male' | 'child') => {
    const mode = targetGender ?? (Math.random() < 0.52 ? 'female' : Math.random() < 0.85 ? 'male' : 'child');
    const isChild = mode === 'child';
    const gender: 'female' | 'male' = isChild ? (Math.random() < 0.5 ? 'female' : 'male') : mode;

    const builds = BODY_BUILD_LIBRARY.filter((b) =>
      isChild ? b.baseType === 'child' : b.baseType === gender,
    );
    const faces = FACE_STYLE_CATALOG.filter((x) =>
      isChild ? x.id === 'childPudgy' || x.id === 'babyRound' || x.id === 'dimpleSweet' || x.id === 'freckleSun' : x.genderHint === 'any' || x.genderHint === gender,
    );
    const eyes = EYE_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);
    const hairs = HAIR_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);
    const tops = TOP_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);
    const bottoms = BOTTOM_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);
    const accs = ACCESSORY_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);
    const shoes = SHOE_STYLE_CATALOG.filter((x) => x.genderHint === 'any' || x.genderHint === gender);

    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    let nextChar: CharDef = customChar;
    let sig = '';
    for (let attempt = 0; attempt < 30; attempt++) {
      const b = pick(builds);
      const f = pick(faces);
      const e = pick(eyes);
      const h = pick(hairs);
      const t = pick(tops);
      const bt = pick(bottoms);
      const ac = pick(accs);
      const sh = pick(shoes);
      const art = pick(ART_STYLE_LIBRARY);
      const skin = pick(SKIN_PALETTE);
      const hp = pick(HAIR_PALETTE);
      const col = pick(OUTFIT_COLOR_SETS);

      sig = `${b.id}|${h.id}|${t.id}|${f.id}|${art.id}`;
      const collided = recentGenHistory.slice(-12).some((old) => {
        const [ob, oh, ot, ofa, oart] = old.split('|');
        return oh === h.id || ot === t.id || ofa === f.id || oart === art.id || ob === b.id;
      });

      nextChar = {
        gender,
        ...(isChild ? { bodyType: 'child' } : { bodyType: gender }),
        bodyBuild: b.id,
        artStyle: art.id,
        skin: skin.hex,
        faceStyle: f.id,
        eyeStyle: e.id,
        hair: h.id,
        hairColor: hp.hex,
        hairHighlight: hp.hl,
        topStyle: t.id,
        shirt: col.shirt,
        shirtAccent: col.accent,
        bottomStyle: bt.id,
        pants: col.pants,
        accessory: ac.id,
        shoeStyle: sh.id,
        shoes: col.shoes,
        heightMod: 0,
        weightMod: 0,
        muscleMod: 0,
      };
      if (!collided) break;
    }

    setCustomMorphFrom('');
    setCustomChar(nextChar);
    setRecentGenHistory((prev) => [...prev.slice(-11), sig]);
    notify(`🎲 Đã tạo nhân vật mới (${nextChar.artStyle} · ${nextChar.bodyBuild}) — Không trùng 12 lần gần nhất!`);
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const stepMs = 1000 / FPS;
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      acc += dt * speed;
      if (acc >= stepMs) {
        const n = Math.floor(acc / stepMs);
        acc -= n * stepMs;
        setFrame((f) => (f + n) % MAX_FRAME);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const filteredPoses = useMemo(() => {
    const q = poseSearch.trim().toLowerCase();
    return POSE_CATALOG.filter((p) => {
      if (poseCat !== 'all' && p.category !== poseCat) return false;
      if (!q) return true;
      return p.id.toLowerCase().includes(q) || p.titleVi.toLowerCase().includes(q) || p.descVi.toLowerCase().includes(q);
    });
  }, [poseCat, poseSearch]);

  const filteredHands = useMemo(
    () => HAND_CATALOG.filter((h) => handGroup === 'all' || h.group === handGroup),
    [handGroup],
  );

  const openPoseModal = (meta: (typeof POSE_CATALOG)[number]) => {
    setInspectHandId(null);
    setInspectPoseId(meta.id);
    setModalExpr(meta.defaultExpr);
    setModalHandL('');
    setModalHandR('');
    setModalFlip(false);
    setModalTalk(false);
    setModalGlow(false);
    setModalOily(false);
  };

  const stepModal = (dir: -1 | 1) => {
    if (inspectPoseId) {
      const idx = filteredPoses.findIndex((p) => p.id === inspectPoseId);
      if (idx >= 0) {
        const next = filteredPoses[(idx + dir + filteredPoses.length) % filteredPoses.length];
        openPoseModal(next);
      }
    } else if (inspectHandId) {
      const idx = filteredHands.findIndex((h) => h.id === inspectHandId);
      if (idx >= 0) {
        const next = filteredHands[(idx + dir + filteredHands.length) % filteredHands.length];
        setInspectHandId(next.id);
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.code === 'Escape') {
        setInspectPoseId(null);
        setInspectHandId(null);
      } else if ((inspectPoseId || inspectHandId) && e.code === 'ArrowRight') {
        stepModal(1);
      } else if ((inspectPoseId || inspectHandId) && e.code === 'ArrowLeft') {
        stepModal(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const skinOpacity = xray ? 0.32 : 1;
  const activeRigOverlay = showRig || xray;
  const modalChar: CharDef = CHAR_PRESETS[modalCharIdx]?.def ?? CHAR_PRESETS[0].def;
  const envVal = modalTalk ? 0.22 + 0.78 * Math.abs(Math.sin(frame / 2.2) * Math.cos(frame / 4.8)) : 0;

  const inspectPoseMeta = inspectPoseId ? POSE_CATALOG.find((p) => p.id === inspectPoseId) : undefined;
  const inspectHandMeta = inspectHandId ? HAND_CATALOG.find((h) => h.id === inspectHandId) : undefined;
  const ModalScene = modalScene !== 'blueprint' ? SCENES[modalScene] ?? SCENES.studio : null;

  const labHandPose: HandPose = useMemo(() => {
    if (labMode !== 'customJoints') {
      const base = resolveHandPreset(labMode);
      return {
        ...base,
        propTilt: labTilt,
        squeeze: labSqueeze,
      };
    }
    return {
      palmSide: labPalmSide,
      archCup: Math.min(0.6, labMcp / 140),
      thumb: {
        spread: 36 - labThumbOpp * 0.25,
        cmc: labThumbOpp,
        mcp: labThumbOpp * 0.85,
        ip: labThumbOpp * 0.55,
      },
      index: { spread: -labSpread * 0.9, mcp: labMcp, pip: labPip, dip: labDip },
      middle: { spread: -labSpread * 0.15, mcp: labMcp * 1.03, pip: labPip * 1.04, dip: labDip * 1.04 },
      ring: { spread: labSpread * 0.55, mcp: labMcp * 1.06, pip: labPip * 1.06, dip: labDip * 1.06 },
      pinky: { spread: labSpread * 1.25, mcp: labMcp * 1.1, pip: labPip * 1.08, dip: labDip * 1.08 },
    };
  }, [labMode, labTilt, labSqueeze, labPalmSide, labMcp, labPip, labDip, labSpread, labThumbOpp]);

  const sampleJson = useMemo(() => {
    if (inspectPoseId) {
      return JSON.stringify(
        {
          id: 'nhan_vat',
          bodyType: resolveBodyType(modalChar),
          x: 0.5,
          y: modalScene === 'closeup' ? 1.2 : 0.88,
          scale: modalScene === 'closeup' ? 2.3 : 1.0,
          pose: inspectPoseId,
          expr: modalExpr,
          ...(modalHandL ? { handL: modalHandL } : {}),
          ...(modalHandR ? { handR: modalHandR } : {}),
          ...(activeRigOverlay ? { showRig: true } : {}),
          ...(modalFlip ? { flip: true } : {}),
          ...(modalTalk ? { talking: true } : {}),
          ...(modalGlow ? { glow: true } : {}),
          ...(modalOily ? { oily: true } : {}),
        },
        null,
        2,
      );
    }
    if (inspectHandId) {
      return JSON.stringify(
        {
          id: 'nhan_vat',
          x: 0.5,
          y: 0.88,
          pose: 'idle',
          ...(handSide === 1 ? { handR: inspectHandId } : { handL: inspectHandId }),
        },
        null,
        2,
      );
    }
    return '';
  }, [inspectPoseId, inspectHandId, modalChar, modalScene, modalExpr, modalHandL, modalHandR, activeRigOverlay, modalFlip, modalTalk, modalGlow, modalOily, handSide]);

  const pickCardChar = (idx: number): CharDef => {
    if (bodyFilter === 'female') return CHAR_PRESETS[[0, 4, 6, 7][idx % 4]].def;
    if (bodyFilter === 'male') return CHAR_PRESETS[[1, 5][idx % 2]].def;
    if (bodyFilter === 'child') return idx % 2 === 0 ? CHAR_PRESETS[2].def : CHAR_PRESETS[3].def;
    return CHAR_PRESETS[idx % CHAR_PRESETS.length].def;
  };

  const activeLineup = BODY_SCENARIO_LINEUPS[lineupIdx] ?? BODY_SCENARIO_LINEUPS[0];

  const updateCustomBuild = (b: BodyBuild) => {
    const spec = BODY_BUILD_MAP[b];
    const nextGender: 'female' | 'male' =
      spec.genderHint === 'male' ? 'male' : spec.genderHint === 'female' ? 'female' : customChar.gender;
    setCustomChar((prev) => ({
      ...prev,
      gender: nextGender,
      bodyType: spec.baseType,
      bodyBuild: b,
    }));
  };

  const customCharJson = useMemo(() => JSON.stringify(customChar, null, 2), [customChar]);

  return (
    <div className="page">
      <header className="header">
        <div className="header-top">
          <div className="brand">
            <div className="brand-icon">🎨</div>
            <div>
              <div className="brand-title">
                Xưởng Nhân Vật 2.5D Mới (30 Loại × 8 Thành Phần) · 30 Dáng Người &amp; 48 Động Tác
              </div>
              <div className="brand-sub">
                30 Dáng người (Cao/Thấp/Gầy/Béo/Cơ bắp/Trẻ em) · 30 Mặt · 30 Mắt · 30 Tóc · 30 Áo · 30 Quần/Váy · 30 Phụ kiện · Chống trùng 10+ Video
              </div>
            </div>
          </div>

          <nav className="tabs">
            <button className={`tab-btn ${tab === 'characterStudio' ? 'active' : ''}`} onClick={() => setTab('characterStudio')}>
              🎨 Xưởng Nhân Vật 30×8 &amp; Dáng Người
            </button>
            <button className={`tab-btn ${tab === 'compareDemo' ? 'active' : ''}`} onClick={() => setTab('compareDemo')}>
              👨‍👩‍👧 Nam / Nữ / Bé &amp; Lab Tay
            </button>
            <button className={`tab-btn ${tab === 'poses' ? 'active' : ''}`} onClick={() => setTab('poses')}>
              🏃 48 Động tác
            </button>
            <button className={`tab-btn ${tab === 'hands' ? 'active' : ''}`} onClick={() => setTab('hands')}>
              🖐️ 30 Bàn tay
            </button>
          </nav>
        </div>

        <div className="header-bar">
          {tab === 'characterStudio' && (
            <div className="pill-row">
              {BODY_SCENARIO_LINEUPS.map((sc, idx) => (
                <button
                  key={sc.id}
                  className={`pill ${lineupIdx === idx ? 'active' : ''}`}
                  onClick={() => setLineupIdx(idx)}
                >
                  {sc.id === 'height-male'
                    ? '📏 Tăng chiều cao'
                    : sc.id === 'weight-female'
                      ? '🔥 Giảm cân & Siêu mẫu'
                      : sc.id === 'muscle-male'
                        ? '💪 Gầy · Bụng bia · Cơ bắp'
                        : '🎬 5 Phong cách Video'}
                </button>
              ))}
              <button className="btn primary" onClick={() => randomizeNonDuplicateCharacter()}>
                🎲 Đổi nhân vật mới (Không trùng 10+ video)
              </button>
            </div>
          )}

          {tab === 'compareDemo' && (
            <div className="pill-row">
              <span style={{ fontSize: 12, fontWeight: 800, color: '#0369a1' }}>Đối chiếu trực tiếp Nam · Nữ · Bé gái · Bé trai trên cùng mặt sàn:</span>
              <select
                className="select"
                value={comparePose}
                onChange={(e) => {
                  const p = e.target.value as Pose;
                  setComparePose(p);
                  const found = POSE_CATALOG.find((x) => x.id === p);
                  if (found) setCompareExpr(found.defaultExpr);
                }}
              >
                {POSE_CATALOG.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.titleVi} ({p.id})
                  </option>
                ))}
              </select>
              <select className="select" value={compareExpr} onChange={(e) => setCompareExpr(e.target.value as Expr)}>
                {EXPR_CATALOG.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    Biểu cảm: {ex.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {tab === 'poses' && (
            <div className="pill-row">
              {POSE_CATEGORIES.map((c) => (
                <button key={c.id} className={`pill ${poseCat === c.id ? 'active' : ''}`} onClick={() => setPoseCat(c.id)}>
                  {c.label}
                </button>
              ))}
              <input
                className="search-input"
                placeholder="Tìm (vd: applyLip, drink, spray, shy, gội đầu, sách...)"
                value={poseSearch}
                onChange={(e) => setPoseSearch(e.target.value)}
              />
            </div>
          )}

          {tab === 'hands' && (
            <div className="pill-row">
              {(
                [
                  ['all', `Tất cả (${HAND_CATALOG.length})`],
                  ['action', 'Cầm nắm & Thao tác (16)'],
                  ['gesture', 'Cử chỉ ngón (9)'],
                  ['basic', 'Cơ bản (5)'],
                ] as [HandGroup, string][]
              ).map(([gid, glabel]) => (
                <button key={gid} className={`pill ${handGroup === gid ? 'active' : ''}`} onClick={() => setHandGroup(gid)}>
                  {glabel}
                </button>
              ))}
              <button className={`pill ${handSide === 1 ? 'active' : ''}`} onClick={() => setHandSide((s) => (s === 1 ? -1 : 1))}>
                {handSide === 1 ? 'Tay Phải (R)' : 'Tay Trái (L)'}
              </button>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#475569' }}>
                Xoay cổ tay: {handRotOffset}°
                <input type="range" min={-90} max={90} value={handRotOffset} onChange={(e) => setHandRotOffset(parseInt(e.target.value, 10))} />
              </label>
            </div>
          )}

          <div className="pill-row">
            <button className="btn primary" onClick={() => setPlaying((p) => !p)}>
              {playing ? '⏸ Dừng' : '▶ Chạy'}
            </button>
            {[0.25, 0.5, 1].map((sp) => (
              <button key={sp} className={`pill ${speed === sp ? 'active' : ''}`} onClick={() => setSpeed(sp)}>
                {sp}x
              </button>
            ))}
            <button
              className={`pill ${activeRigOverlay ? 'active' : ''}`}
              onClick={() => {
                if (activeRigOverlay) {
                  setShowRig(false);
                  setXray(false);
                } else {
                  setShowRig(true);
                }
              }}
            >
              🦴 Khung xương
            </button>
            <button
              className={`pill amber ${xray ? 'active' : ''}`}
              onClick={() => {
                setXray((v) => !v);
                if (!xray) setShowRig(true);
              }}
            >
              🔍 X-Ray
            </button>
            {tab === 'poses' && (
              <select className="select" value={bodyFilter} onChange={(e) => setBodyFilter(e.target.value as BodyFilter)}>
                <option value="mix3">👨‍👩‍👧 Đa dạng nhân vật</option>
                <option value="female">👩 Chỉ Nữ trưởng thành</option>
                <option value="male">👨 Chỉ Nam trưởng thành</option>
                <option value="child">👧👦 Chỉ Trẻ em</option>
              </select>
            )}
          </div>
        </div>
      </header>

      {/* ==================== TAB 1: XƯỞNG GHÉP NHÂN VẬT 30×8 & SO SÁNH DÁNG NGƯỜI ==================== */}
      {tab === 'characterStudio' && (
        <main className="container">
          <div className="demo-layout">
            {/* PHẦN A: SÂN KHẤU SO SÁNH CHIỀU CAO / CÂN NẶNG / CƠ BẮP / PHONG CÁCH VIDEO */}
            <section
              style={{
                background: '#ffffff',
                borderRadius: 18,
                border: '1px solid #cbd5e1',
                padding: 16,
                boxShadow: '0 6px 20px rgba(15,23,42,0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a' }}>{activeLineup.titleVi}</div>
                  <div style={{ fontSize: 12.5, color: '#475569' }}>{activeLineup.descVi} — Nhấn vào bất kỳ nhân vật nào bên dưới để đưa vào Xưởng chỉnh sửa!</div>
                </div>
              </div>

              <div
                style={{
                  background: 'linear-gradient(180deg, #f8fafc 0%, #eff6ff 100%)',
                  borderRadius: 14,
                  border: '1px solid #cbd5e1',
                  overflow: 'hidden',
                }}
              >
                <svg viewBox="0 0 1650 690" width="100%" style={{ display: 'block', maxHeight: 430 }}>
                  <CharacterDefs />
                  <defs>
                    <pattern id="studioGrid" width={40} height={40} patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth={1.1} />
                    </pattern>
                  </defs>
                  <rect width={1650} height={690} fill="url(#studioGrid)" />

                  {/* Thước đo chiều cao trực quan khi ở chế độ Tăng Chiều Cao */}
                  {activeLineup.showRuler &&
                    [
                      { y: 120, cm: '190 cm' },
                      { y: 185, cm: '175 cm' },
                      { y: 255, cm: '160 cm' },
                      { y: 330, cm: '140 cm' },
                      { y: 410, cm: '120 cm' },
                    ].map((r) => (
                      <g key={r.cm}>
                        <line x1={48} y1={r.y} x2={1605} y2={r.y} stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="8 6" opacity={0.7} />
                        <rect x={16} y={r.y - 14} width={68} height={24} rx={6} fill="#0284c7" />
                        <text x={50} y={r.y + 3} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffffff">
                          {r.cm}
                        </text>
                      </g>
                    ))}

                  <line x1={40} y1={612} x2={1610} y2={612} stroke="#64748b" strokeWidth={4} strokeLinecap="round" />

                  {activeLineup.members.map((m, idx) => {
                    const cx = 205 + idx * 315;
                    return (
                      <g
                        key={m.label}
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setCustomChar({ ...m.def });
                          setCustomPose(m.pose);
                          setCustomExpr(m.expr);
                          setCustomMorphFrom(m.morphFrom ?? '');
                          notify(`Đã nạp "${m.label}" xuống Xưởng chỉnh sửa!`);
                        }}
                      >
                        <g transform={`translate(${cx}, 612) scale(0.68) translate(-540, -1689.6)`}>
                          <Character
                            def={m.def}
                            actor={{
                              id: `lineup_${lineupIdx}_${idx}`,
                              x: 0.5,
                              y: 0.88,
                              scale: 1,
                              pose: m.pose,
                              expr: m.expr,
                              morphFrom: m.morphFrom,
                              showRig: activeRigOverlay,
                              enter: 'none',
                            }}
                            f={frame}
                            env={0}
                            productColors={PRODUCT_COLORS}
                            fps={FPS}
                            skinOpacity={skinOpacity}
                          />
                        </g>
                        <rect x={cx - 122} y={624} width={244} height={50} rx={10} fill="#ffffff" stroke="#cbd5e1" strokeWidth={1.5} />
                        <text x={cx} y={645} textAnchor="middle" fontSize={15} fontWeight={900} fill="#0f172a">
                          {m.label}
                        </text>
                        <text x={cx} y={664} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0284c7">
                          {m.subLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* PHẦN B: XƯỞNG GHÉP TỰ DO 30 LOẠI CHO MỖI THÀNH PHẦN */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: '410px 1fr',
                gap: 18,
                background: '#ffffff',
                borderRadius: 18,
                border: '1px solid #cbd5e1',
                padding: 18,
                boxShadow: '0 6px 20px rgba(15,23,42,0.05)',
              }}
            >
              {/* Cột trái: Xem trước Nhân Vật Lớn + Tinh chỉnh Chiều cao / Cân nặng / Cơ bắp */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    background: 'linear-gradient(180deg, #fdf4ff 0%, #e0f2fe 100%)',
                    borderRadius: 16,
                    border: '1px solid #cbd5e1',
                    height: 450,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <svg viewBox="0 0 640 820" width="100%" height="100%">
                    <CharacterDefs />
                    <line x1={80} y1={742} x2={560} y2={742} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />
                    <g transform="translate(320, 742) scale(0.9) translate(-540, -1689.6)">
                      <Character
                        def={customChar}
                        actor={{
                          id: 'studio_live',
                          x: 0.5,
                          y: 0.88,
                          scale: 1,
                          pose: customPose,
                          expr: customExpr,
                          morphFrom: customMorphFrom || undefined,
                          showRig: activeRigOverlay,
                          enter: 'none',
                        }}
                        f={frame}
                        env={0}
                        productColors={PRODUCT_COLORS}
                        fps={FPS}
                        skinOpacity={skinOpacity}
                      />
                    </g>
                  </svg>
                </div>

                {/* Ngẫu nhiên theo nhóm + Chọn động tác & Biến đổi */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                  <button className="btn primary" onClick={() => randomizeNonDuplicateCharacter('female')}>
                    🎲 Nữ mới
                  </button>
                  <button className="btn primary" onClick={() => randomizeNonDuplicateCharacter('male')}>
                    🎲 Nam mới
                  </button>
                  <button className="btn primary" onClick={() => randomizeNonDuplicateCharacter('child')}>
                    🎲 Bé mới
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <select className="select" value={customPose} onChange={(e) => setCustomPose(e.target.value as Pose)}>
                    {POSE_CATALOG.map((p) => (
                      <option key={p.id} value={p.id}>
                        Động tác: {p.titleVi}
                      </option>
                    ))}
                  </select>
                  <select className="select" value={customExpr} onChange={(e) => setCustomExpr(e.target.value as Expr)}>
                    {EXPR_CATALOG.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        Biểu cảm: {ex.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ctrl-group">
                  <div className="slider-row">
                    <div className="slider-head">
                      <span>📏 Chiều cao giải phẫu (heightMod)</span>
                      <span>{Math.round((customChar.heightMod ?? 0) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={30}
                      value={Math.round((customChar.heightMod ?? 0) * 100)}
                      onChange={(e) => setCustomChar((p) => ({ ...p, heightMod: parseInt(e.target.value, 10) / 100 }))}
                    />
                  </div>
                  <div className="slider-row">
                    <div className="slider-head">
                      <span>⚖️ Độ đầy đặn / Mũm mĩm (weightMod)</span>
                      <span>{Math.round((customChar.weightMod ?? 0) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={-30}
                      max={55}
                      value={Math.round((customChar.weightMod ?? 0) * 100)}
                      onChange={(e) => setCustomChar((p) => ({ ...p, weightMod: parseInt(e.target.value, 10) / 100 }))}
                    />
                  </div>
                  <div className="slider-row">
                    <div className="slider-head">
                      <span>💪 Độ nét Cơ bắp (muscleMod)</span>
                      <span>{Math.round((customChar.muscleMod ?? 0) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round((customChar.muscleMod ?? 0) * 100)}
                      onChange={(e) => setCustomChar((p) => ({ ...p, muscleMod: parseInt(e.target.value, 10) / 100 }))}
                    />
                  </div>
                  <select
                    className="select"
                    value={customMorphFrom}
                    onChange={(e) => setCustomMorphFrom(e.target.value as BodyBuild | '')}
                  >
                    <option value="">✨ Biến đổi hình thể động (Tắt)</option>
                    {BODY_BUILD_LIBRARY.map((b) => (
                      <option key={b.id} value={b.id}>
                        Biến đổi từ: {b.labelVi} ({b.id}) → {customChar.bodyBuild}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cột phải: Bộ chọn 30 loại cho từng thành phần + Bảng màu + Xuất JSON */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="pill-row">
                  {(
                    [
                      ['build', '🧍 30 Dáng người'],
                      ['face', '😊 30 Khuôn mặt'],
                      ['eye', '👁️ 30 Đôi mắt'],
                      ['hair', '💇 30 Kiểu tóc'],
                      ['top', '👕 30 Kiểu áo'],
                      ['bottom', '👖 30 Quần/Váy'],
                      ['accessory', '🎀 30 Phụ kiện'],
                      ['shoe', '👟 30 Giày dép'],
                      ['style', '🎨 12 Phong cách & Màu'],
                    ] as [StudioPartTab, string][]
                  ).map(([pid, plabel]) => (
                    <button
                      key={pid}
                      className={`pill ${partTab === pid ? 'active' : ''}`}
                      onClick={() => setPartTab(pid)}
                    >
                      {plabel}
                    </button>
                  ))}
                </div>

                {/* Danh sách 30 lựa chọn trực quan */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                    gap: 8,
                    maxHeight: 375,
                    overflowY: 'auto',
                    padding: 4,
                  }}
                >
                  {partTab === 'build' &&
                    BODY_BUILD_LIBRARY.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.bodyBuild === item.id ? 'active' : ''}`}
                        onClick={() => updateCustomBuild(item.id)}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">
                          [{item.tagVi}] {item.id}
                        </span>
                      </button>
                    ))}

                  {partTab === 'face' &&
                    FACE_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.faceStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, faceStyle: item.id as FaceStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'eye' &&
                    EYE_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.eyeStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, eyeStyle: item.id as EyeStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'hair' &&
                    HAIR_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.hair === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, hair: item.id as HairStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'top' &&
                    TOP_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.topStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, topStyle: item.id as TopStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'bottom' &&
                    BOTTOM_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.bottomStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, bottomStyle: item.id as BottomStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'accessory' &&
                    ACCESSORY_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.accessory === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, accessory: item.id as AccessoryStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'shoe' &&
                    SHOE_STYLE_CATALOG.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.shoeStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, shoeStyle: item.id as ShoeStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}

                  {partTab === 'style' &&
                    ART_STYLE_LIBRARY.map((item, i) => (
                      <button
                        key={item.id}
                        className={`step-card ${customChar.artStyle === item.id ? 'active' : ''}`}
                        onClick={() => setCustomChar((p) => ({ ...p, artStyle: item.id as ArtStyle }))}
                      >
                        <span className="step-title">
                          {i + 1}. {item.labelVi}
                        </span>
                        <span className="step-sub">{item.descVi}</span>
                      </button>
                    ))}
                </div>

                {/* Bảng chọn nhanh Màu da, Màu tóc, Bảng màu trang phục */}
                <div className="ctrl-group" style={{ gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, minWidth: 72 }}>Màu da:</span>
                    {SKIN_PALETTE.map((sk) => (
                      <button
                        key={sk.hex}
                        title={sk.name}
                        onClick={() => setCustomChar((p) => ({ ...p, skin: sk.hex }))}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: sk.hex,
                          border: customChar.skin === sk.hex ? '3px solid #0284c7' : '1.5px solid #64748b',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                    <span style={{ fontSize: 12, fontWeight: 800, marginLeft: 10 }}>Màu tóc:</span>
                    {HAIR_PALETTE.map((hp) => (
                      <button
                        key={hp.hex}
                        title={hp.name}
                        onClick={() => setCustomChar((p) => ({ ...p, hairColor: hp.hex, hairHighlight: hp.hl }))}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: hp.hex,
                          border: customChar.hairColor === hp.hex ? '3px solid #0284c7' : '1.5px solid #cbd5e1',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, minWidth: 72 }}>Phối đồ:</span>
                    {OUTFIT_COLOR_SETS.map((os) => (
                      <button
                        key={os.name}
                        className="pill"
                        onClick={() =>
                          setCustomChar((p) => ({
                            ...p,
                            shirt: os.shirt,
                            shirtAccent: os.accent,
                            pants: os.pants,
                            shoes: os.shoes,
                          }))
                        }
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 8px' }}
                      >
                        <span style={{ width: 12, height: 12, borderRadius: 3, background: os.shirt, border: '1px solid #334155' }} />
                        <span style={{ width: 12, height: 12, borderRadius: 3, background: os.pants, border: '1px solid #334155' }} />
                        <span style={{ fontSize: 11 }}>{os.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Xuất mã JSON trực tiếp vào shots.json */}
                <div className="ctrl-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ctrl-label">Cấu hình nhân vật cho shots.json (Ghép tự do 30×8 thành phần)</span>
                    <button className="btn primary" onClick={() => copyText(customCharJson, 'JSON Nhân vật')}>
                      📋 Chép JSON Nhân vật
                    </button>
                  </div>
                  <pre className="json-pre" style={{ maxHeight: 125 }}>
                    {customCharJson}
                  </pre>
                </div>
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ==================== TAB 2: SO SÁNH 3 BỘ XƯƠNG NAM / NỮ / TRẺ EM & PHÒNG LAB ==================== */}
      {tab === 'compareDemo' && (
        <main className="container">
          <div className="demo-layout">
            <section className="demo-hero" style={{ gridTemplateColumns: '320px 1fr' }}>
              <div className="step-list">
                <div className="ctrl-label">Động tác tiêu biểu (Khác biệt Giới tính &amp; Lên môi/mặt)</div>
                {COMPARE_SHOWCASE_POSES.map((item) => (
                  <button
                    key={item.pose}
                    className={`step-card ${comparePose === item.pose ? 'active' : ''}`}
                    onClick={() => {
                      setComparePose(item.pose);
                      setCompareExpr(item.expr);
                    }}
                  >
                    <span className="step-title">{item.label}</span>
                    <span className="step-sub">{item.note}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    background: 'linear-gradient(180deg, #f8fafc 0%, #e0f2fe 100%)',
                    borderRadius: 16,
                    border: '1px solid #cbd5e1',
                    overflow: 'hidden',
                  }}
                >
                  <svg viewBox="0 0 1560 760" width="100%" style={{ display: 'block', maxHeight: 470 }}>
                    <CharacterDefs />
                    <defs>
                      <pattern id="cmpGrid" width={40} height={40} patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth={1.2} />
                      </pattern>
                    </defs>
                    <rect width={1560} height={760} fill="url(#cmpGrid)" />
                    <line x1={50} y1={665} x2={1510} y2={665} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />

                    {[
                      { cx: 235, title: '👨 NAM SOÁI CA (Vai chữ V)', def: CHAR_PRESETS[1].def },
                      { cx: 625, title: '👩 NỮ IDOL (Eo đồng hồ cát)', def: CHAR_PRESETS[0].def },
                      { cx: 1005, title: '👧 BÉ GÁI (~3.1 đầu)', def: CHAR_PRESETS[2].def },
                      { cx: 1345, title: '👦 BÉ TRAI (~3.1 đầu)', def: CHAR_PRESETS[3].def },
                    ].map((col, idx) => (
                      <g key={col.title}>
                        <text x={col.cx} y={46} textAnchor="middle" fontSize={19} fontWeight={900} fill="#0f172a">
                          {col.title}
                        </text>
                        <g transform={`translate(${col.cx}, 665) scale(0.74) translate(-540, -1689.6)`}>
                          <Character
                            def={col.def}
                            actor={{
                              id: `cmp_${idx}_${comparePose}`,
                              x: 0.5,
                              y: 0.88,
                              scale: 1,
                              pose: comparePose,
                              expr: compareExpr,
                              showRig: activeRigOverlay,
                              enter: 'none',
                            }}
                            f={frame}
                            env={0}
                            productColors={PRODUCT_COLORS}
                            fps={FPS}
                            skinOpacity={skinOpacity}
                          />
                        </g>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="scrubber-row">
                  <button className="btn primary" onClick={() => setPlaying((p) => !p)}>
                    {playing ? '⏸' : '▶'}
                  </button>
                  <input
                    className="scrubber"
                    type="range"
                    min={0}
                    max={MAX_FRAME - 1}
                    value={frame}
                    onChange={(e) => {
                      setPlaying(false);
                      setFrame(parseInt(e.target.value, 10));
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 800 }}>Frame: {frame}</span>
                  <button
                    className="btn"
                    onClick={() => {
                      const rF = solvePose(comparePose, frame, true, 'female');
                      copyText(
                        JSON.stringify(
                          {
                            pose: comparePose,
                            R_arm_scale: {
                              uaScale: Math.round((rF.R_arm.uaScale ?? 1) * 100) / 100,
                              faScale: Math.round((rF.R_arm.faScale ?? 1) * 100) / 100,
                            },
                          },
                          null,
                          2,
                        ),
                        comparePose,
                      );
                    }}
                  >
                    📋 Chép thông số co giãn tay
                  </button>
                </div>
              </div>
            </section>

            {/* PHÒNG LAB TƯƠNG TÁC KHỚP TAY & CẦM NẮM */}
            <section className="lab-grid">
              <div
                style={{
                  background: 'linear-gradient(180deg, #f8fafc 0%, #e0f2fe 100%)',
                  border: '1px solid #cbd5e1',
                  borderRadius: 18,
                  height: 380,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <svg viewBox="0 0 340 360" width="100%" height="100%">
                  <circle cx={170} cy={185} r={116} fill="#ffffff" opacity={0.88} />
                  <g
                    transform={
                      labMode === 'customJoints'
                        ? `translate(170, 255) rotate(${180 + labTilt}) scale(3.5)`
                        : `translate(${labSide === 1 ? 205 : 135}, 195) scale(2.25)`
                    }
                    opacity={skinOpacity}
                  >
                    <HandRig
                      hand={labHandPose}
                      skin={CHAR_PRESETS[0].def.skin}
                      side={labSide}
                      forearmWorldDeg={0}
                      productColors={PRODUCT_COLORS}
                      showRig={false}
                    />
                  </g>
                  <g
                    transform={
                      labMode === 'customJoints'
                        ? `translate(170, 255) rotate(${180 + labTilt}) scale(3.5)`
                        : `translate(${labSide === 1 ? 205 : 135}, 195) scale(2.25)`
                    }
                  >
                    <HandRig
                      hand={labHandPose}
                      skin="transparent"
                      side={labSide}
                      forearmWorldDeg={0}
                      showRig
                    />
                  </g>
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a' }}>
                    🔬 Phòng Lab Khớp Bàn Tay 21 Khớp &amp; Kiểm Tra Đạo Cụ Cầm Nắm
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    Kiểm tra chi tiết hiệu ứng tia sương xịt khoáng, kẹp 2 ngón bầu cao su ống Serum, thỏi son, cốc ống hút và gập mở 14 đốt ngón
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                  <select
                    className="select"
                    value={labMode}
                    onChange={(e) => setLabMode(e.target.value as HandPreset | 'customJoints')}
                  >
                    {LAB_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <button className="btn" onClick={() => setLabSide((s) => (s === 1 ? -1 : 1))}>
                    {labSide === 1 ? '🤚 Tay Phải (R)' : '✋ Tay Trái (L)'}
                  </button>
                </div>

                {labMode !== 'customJoints' ? (
                  <div className="ctrl-group">
                    <div className="slider-row">
                      <div className="slider-head">
                        <span>Lực ấn vòi xịt / Bóp bầu Serum / Siết tuýp (squeeze)</span>
                        <span>{Math.round(labSqueeze * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(labSqueeze * 100)}
                        onChange={(e) => setLabSqueeze(parseInt(e.target.value, 10) / 100)}
                      />
                    </div>
                    <div className="slider-row">
                      <div className="slider-head">
                        <span>Góc nghiêng cổ tay &amp; vật phẩm (propTilt)</span>
                        <span>{labTilt}°</span>
                      </div>
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        value={labTilt}
                        onChange={(e) => setLabTilt(parseInt(e.target.value, 10))}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="ctrl-group">
                    <div className="pill-row">
                      <button className={`pill ${labPalmSide === 'palm' ? 'active' : ''}`} onClick={() => setLabPalmSide('palm')}>
                        Lòng bàn tay
                      </button>
                      <button className={`pill ${labPalmSide === 'back' ? 'active' : ''}`} onClick={() => setLabPalmSide('back')}>
                        Mu bàn tay
                      </button>
                      <button className="pill" onClick={() => { setLabMcp(82); setLabPip(98); setLabDip(64); setLabThumbOpp(48); }}>
                        ✊ Nắm đấm
                      </button>
                      <button className="pill" onClick={() => { setLabMcp(6); setLabPip(8); setLabDip(5); setLabSpread(16); setLabThumbOpp(8); }}>
                        🖐️ Mở bàn tay
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div className="slider-row">
                        <div className="slider-head"><span>Khớp MCP</span><span>{labMcp}°</span></div>
                        <input type="range" min={0} max={90} value={labMcp} onChange={(e) => setLabMcp(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head"><span>Khớp PIP</span><span>{labPip}°</span></div>
                        <input type="range" min={0} max={102} value={labPip} onChange={(e) => setLabPip(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head"><span>Khớp DIP</span><span>{labDip}°</span></div>
                        <input type="range" min={0} max={76} value={labDip} onChange={(e) => setLabDip(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head"><span>Đối chiếu cái CMC</span><span>{labThumbOpp}°</span></div>
                        <input type="range" min={0} max={56} value={labThumbOpp} onChange={(e) => setLabThumbOpp(parseInt(e.target.value, 10))} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ==================== TAB 3: 48 ĐỘNG TÁC TOÀN THÂN ==================== */}
      {tab === 'poses' && (
        <main className="container">
          <div className="card-grid">
            {filteredPoses.map((item, idx) => {
              const def = pickCardChar(idx);
              return (
                <div key={item.id} className="card" onClick={() => openPoseModal(item)}>
                  <div className="card-stage">
                    {item.badge && <span className="badge-new">{item.badge}</span>}
                    <svg viewBox={`0 0 ${W} ${H}`} width={210} height={235}>
                      <CharacterDefs />
                      <Character
                        def={def}
                        actor={{
                          id: `card_${item.id}`,
                          x: 0.5,
                          y: 0.88,
                          scale: 1.5,
                          pose: item.id,
                          expr: item.defaultExpr,
                          showRig: activeRigOverlay,
                          enter: 'none',
                        }}
                        f={frame}
                        env={0}
                        productColors={PRODUCT_COLORS}
                        fps={FPS}
                        skinOpacity={skinOpacity}
                      />
                    </svg>
                  </div>
                  <div className="card-body">
                    <div className="card-head">
                      <span className="card-title">{item.titleVi}</span>
                      <button
                        className="code-chip"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(item.id, item.id);
                        }}
                      >
                        {item.id}
                      </button>
                    </div>
                    <div className="card-desc">{item.descVi}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ==================== TAB 4: 30 BÀN TAY & CẦM NẮM ==================== */}
      {tab === 'hands' && (
        <main className="container">
          <div className="card-grid">
            {filteredHands.map((hm, idx) => {
              const basePreset = resolveHandPreset(hm.id);
              const isGrasp = Boolean(basePreset.grasp);
              const sideMult = hm.previewRot < 0 ? handSide : 1;
              const rot = hm.previewRot * sideMult + handRotOffset;
              const sc = isGrasp ? 1.58 : 2.7;
              const px = isGrasp ? 120 + handSide * 24 : hm.previewRot < 0 ? 120 - handSide * 38 : 120;
              const py = isGrasp ? 136 : hm.previewRot === 180 ? 176 : 132;
              return (
                <div
                  key={hm.id}
                  className="card"
                  onClick={() => {
                    setInspectPoseId(null);
                    setInspectHandId(hm.id);
                  }}
                >
                  <div className="card-stage">
                    {isGrasp && <span className="badge-new">3 LỚP ÔM</span>}
                    <svg viewBox="0 0 240 220" width="100%" height="100%">
                      <circle cx={120} cy={116} r={72} fill="#bae6fd" opacity={0.42} />
                      <g transform={`translate(${px},${py}) rotate(${rot}) scale(${sc})`} opacity={skinOpacity}>
                        <HandRig
                          hand={basePreset}
                          skin={idx % 2 === 0 ? CHAR_PRESETS[0].def.skin : CHAR_PRESETS[1].def.skin}
                          side={handSide}
                          forearmWorldDeg={isGrasp ? 0 : rot}
                          productColors={PRODUCT_COLORS}
                          showRig={false}
                        />
                      </g>
                      {activeRigOverlay && (
                        <g transform={`translate(${px},${py}) rotate(${rot}) scale(${sc})`}>
                          <HandRig
                            hand={basePreset}
                            skin="transparent"
                            side={handSide}
                            forearmWorldDeg={isGrasp ? 0 : rot}
                            showRig
                          />
                        </g>
                      )}
                    </svg>
                  </div>
                  <div className="card-body">
                    <div className="card-head">
                      <span className="card-title">{hm.titleVi}</span>
                      <button
                        className="code-chip"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(hm.id, hm.id);
                        }}
                      >
                        {hm.id}
                      </button>
                    </div>
                    <div className="card-desc">{hm.descVi}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ==================== MODAL CHI TIẾT ==================== */}
      {(inspectPoseMeta || inspectHandMeta) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setInspectPoseId(null);
            setInspectHandId(null);
          }}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <strong style={{ fontSize: 16 }}>
                  {inspectPoseMeta ? `${inspectPoseMeta.titleVi} (${inspectPoseMeta.id})` : `${inspectHandMeta?.titleVi} (${inspectHandMeta?.id})`}
                </strong>
                <div style={{ fontSize: 12, color: '#475569' }}>
                  {inspectPoseMeta?.descVi ?? inspectHandMeta?.descVi}
                </div>
              </div>
              <div className="pill-row">
                <button className="btn" onClick={() => stepModal(-1)}>← Trước</button>
                <button className="btn" onClick={() => stepModal(1)}>Tiếp →</button>
                <button className="btn" onClick={() => { setInspectPoseId(null); setInspectHandId(null); }}>✕ Đóng</button>
              </div>
            </div>

            <div className="modal-body">
              <div className="modal-stage">
                <div className="modal-viewport">
                  {inspectPoseMeta ? (
                    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
                      <SceneDefs />
                      <CharacterDefs />
                      {modalScene === 'blueprint' ? (
                        <g>
                          <rect width={W} height={H} fill="#f8fafc" />
                          <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="#cbd5e1" strokeWidth={2} strokeDasharray="8 8" />
                          <line x1={60} y1={0.85 * H} x2={W - 60} y2={0.85 * H} stroke="#94a3b8" strokeWidth={3} />
                        </g>
                      ) : (
                        ModalScene && (
                          <g>
                            <ModalScene.far f={frame} />
                            <ModalScene.mid f={frame} />
                          </g>
                        )
                      )}
                      <Character
                        def={modalChar}
                        actor={{
                          id: 'modal_char',
                          x: 0.5,
                          y: modalScene === 'closeup' ? 1.18 : 0.85,
                          scale: modalScene === 'closeup' ? 2.15 : 1.34,
                          pose: inspectPoseMeta.id,
                          expr: modalExpr,
                          handL: modalHandL || undefined,
                          handR: modalHandR || undefined,
                          showRig: activeRigOverlay,
                          flip: modalFlip,
                          talking: modalTalk,
                          glow: modalGlow,
                          oily: modalOily,
                          enter: 'none',
                        }}
                        f={frame}
                        env={envVal}
                        productColors={PRODUCT_COLORS}
                        fps={FPS}
                        skinOpacity={skinOpacity}
                      />
                      {ModalScene && <ModalScene.fg f={frame} />}
                    </svg>
                  ) : (
                    inspectHandMeta && (() => {
                      const hp = resolveHandPreset(inspectHandMeta.id);
                      const isG = Boolean(hp.grasp);
                      const sideM = inspectHandMeta.previewRot < 0 ? handSide : 1;
                      const rDeg = inspectHandMeta.previewRot * sideM + handRotOffset;
                      return (
                        <svg viewBox="0 0 360 640" width="100%" height="100%">
                          <rect width={360} height={640} fill="#f8fafc" />
                          <circle cx={180} cy={290} r={120} fill="#e0f2fe" />
                          <g
                            transform={`translate(${isG ? 180 + handSide * 34 : inspectHandMeta.previewRot < 0 ? 180 - handSide * 55 : 180},${isG ? 310 : inspectHandMeta.previewRot === 180 ? 390 : 300}) rotate(${rDeg}) scale(${isG ? 2.85 : 4.2})`}
                          >
                            <HandRig
                              hand={hp}
                              skin={modalChar.skin}
                              side={handSide}
                              forearmWorldDeg={isG ? 0 : rDeg}
                              productColors={PRODUCT_COLORS}
                              showRig={activeRigOverlay}
                            />
                          </g>
                        </svg>
                      );
                    })()
                  )}
                </div>

                <div className="scrubber-row">
                  <button className="btn primary" onClick={() => setPlaying((p) => !p)}>
                    {playing ? '⏸' : '▶'}
                  </button>
                  <input
                    className="scrubber"
                    type="range"
                    min={0}
                    max={MAX_FRAME - 1}
                    value={frame}
                    onChange={(e) => { setPlaying(false); setFrame(parseInt(e.target.value, 10)); }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 800, minWidth: 52, textAlign: 'right' }}>f:{frame}</span>
                </div>
              </div>

              <div className="modal-controls">
                <div className="ctrl-group">
                  <div className="ctrl-label">Chế độ soi khung &amp; Hiệu ứng</div>
                  <div className="pill-row">
                    <button className={`pill ${activeRigOverlay ? 'active' : ''}`} onClick={() => setShowRig((v) => !v)}>
                      🦴 Khung xương
                    </button>
                    <button className={`pill amber ${xray ? 'active' : ''}`} onClick={() => { setXray((v) => !v); if (!xray) setShowRig(true); }}>
                      🔍 X-Ray
                    </button>
                    {inspectPoseMeta && (
                      <>
                        <button className={`pill ${modalFlip ? 'active' : ''}`} onClick={() => setModalFlip((v) => !v)}>↔️ Lật</button>
                        <button className={`pill ${modalTalk ? 'active' : ''}`} onClick={() => setModalTalk((v) => !v)}>🗣️ Nhép miệng</button>
                        <button className={`pill amber ${modalGlow ? 'active' : ''}`} onClick={() => setModalGlow((v) => !v)}>✨ Da sáng</button>
                        <button className={`pill rose ${modalOily ? 'active' : ''}`} onClick={() => setModalOily((v) => !v)}>💧 Bóng dầu</button>
                      </>
                    )}
                  </div>
                </div>

                <div className="ctrl-group">
                  <div className="ctrl-label">Chọn Mẫu Nhân Vật Đa Dạng</div>
                  <select className="select" value={modalCharIdx} onChange={(e) => setModalCharIdx(parseInt(e.target.value, 10))}>
                    {CHAR_PRESETS.map((cp, i) => (
                      <option key={cp.id} value={i}>{cp.label}</option>
                    ))}
                  </select>
                  {inspectPoseMeta && (
                    <>
                      <select className="select" value={modalScene} onChange={(e) => setModalScene(e.target.value as SceneName | 'blueprint')}>
                        {SCENE_CATALOG.map((s) => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                      </select>
                      <select className="select" value={modalExpr} onChange={(e) => setModalExpr(e.target.value as Expr)}>
                        {EXPR_CATALOG.map((ex) => (
                          <option key={ex.id} value={ex.id}>Biểu cảm: {ex.label}</option>
                        ))}
                      </select>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        <select className="select" value={modalHandL} onChange={(e) => setModalHandL(e.target.value as HandPreset | '')}>
                          <option value="">Tay L: Mặc định</option>
                          {HAND_CATALOG.map((h) => (
                            <option key={h.id} value={h.id}>L: {h.id}</option>
                          ))}
                        </select>
                        <select className="select" value={modalHandR} onChange={(e) => setModalHandR(e.target.value as HandPreset | '')}>
                          <option value="">Tay R: Mặc định</option>
                          {HAND_CATALOG.map((h) => (
                            <option key={h.id} value={h.id}>R: {h.id}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="ctrl-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ctrl-label">Mã dùng trong shots.json</span>
                    <button className="btn primary" style={{ padding: '4px 9px' }} onClick={() => copyText(sampleJson, 'JSON')}>
                      📋 Chép JSON
                    </button>
                  </div>
                  <pre className="json-pre">{sampleJson}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
