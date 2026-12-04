import React, { useEffect, useMemo, useState } from 'react';
import { Character, CharacterDefs } from '../characters/Character';
import { HandRig, resolveHandPreset } from '../characters/HandRig';
import { solvePose } from '../characters/PoseLibrary';
import type { HandPose } from '../characters/rigTypes';
import { resolveBodyType } from '../characters/skeletons';
import { SCENES, SceneDefs } from '../scenes/Scenes';
import type { CharDef, Expr, HandPreset, Pose, SceneName } from '../types';
import { H, W } from '../util';
import {
  CHAR_PRESETS,
  COMPARE_SHOWCASE_POSES,
  EXPR_CATALOG,
  HAND_CATALOG,
  POSE_CATALOG,
  POSE_CATEGORIES,
  SCENE_CATALOG,
  type PoseCategory,
} from './data';

type MainTab = 'compareDemo' | 'poses' | 'hands';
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
  const [tab, setTab] = useState<MainTab>('compareDemo');
  const [playing, setPlaying] = useState(true);
  const [frame, setFrame] = useState(18);
  const [speed, setSpeed] = useState(1);

  const [showRig, setShowRig] = useState(false);
  const [xray, setXray] = useState(false);
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>('mix3');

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
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 1700);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`Đã chép: ${label}`);
    } catch {
      notify(`Mã: ${label}`);
    }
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
  const StudioScene = SCENES.studio;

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
    if (bodyFilter === 'female') return CHAR_PRESETS[0].def;
    if (bodyFilter === 'male') return CHAR_PRESETS[1].def;
    if (bodyFilter === 'child') return idx % 2 === 0 ? CHAR_PRESETS[2].def : CHAR_PRESETS[3].def;
    return CHAR_PRESETS[idx % 4].def;
  };

  return (
    <div className="page">
      <header className="header">
        <div className="header-top">
          <div className="brand">
            <div className="brand-icon">👨‍👩‍👧</div>
            <div>
              <div className="brand-title">Bộ Xương Nam · Nữ · Trẻ Em | Tay Co Giãn Linh Hoạt &amp; 48 Động Tác Thực Tế</div>
              <div className="brand-sub">
                3 Bộ khung xương giải phẫu riêng biệt · Ngôn ngữ cơ thể theo giới tính · 30 Dáng bàn tay 21 khớp &amp; Đưa vật phẩm lên mặt/môi chuẩn xác
              </div>
            </div>
          </div>

          <nav className="tabs">
            <button className={`tab-btn ${tab === 'compareDemo' ? 'active' : ''}`} onClick={() => setTab('compareDemo')}>
              👨‍👩‍👧 So sánh Nam / Nữ / Trẻ em &amp; Lab
            </button>
            <button className={`tab-btn ${tab === 'poses' ? 'active' : ''}`} onClick={() => setTab('poses')}>
              🏃 Thư viện 48 Động tác
            </button>
            <button className={`tab-btn ${tab === 'hands' ? 'active' : ''}`} onClick={() => setTab('hands')}>
              🖐️ 30 Bàn tay &amp; Cầm nắm
            </button>
          </nav>
        </div>

        <div className="header-bar">
          {tab === 'compareDemo' && (
            <div className="pill-row">
              <span style={{ fontSize: 12, fontWeight: 800, color: '#0369a1' }}>Chọn nhanh bất kỳ động tác nào để so sánh trực tiếp Nam vs Nữ vs Trẻ em trên cùng mặt sàn:</span>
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
                <option value="mix3">👨‍👩‍👧 Trộn Nam + Nữ + Bé</option>
                <option value="female">👩 Chỉ Nữ trưởng thành</option>
                <option value="male">👨 Chỉ Nam trưởng thành</option>
                <option value="child">👧👦 Chỉ Trẻ em</option>
              </select>
            )}
          </div>
        </div>
      </header>

      {/* ==================== TAB 1: SO SÁNH 3 BỘ XƯƠNG NAM / NỮ / TRẺ EM & PHÒNG LAB ==================== */}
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

              {/* Sân khấu rộng đặt Nam - Nữ - Bé gái - Bé trai đứng cùng 1 sàn y = 800 */}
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
                    {/* Đường sàn chung chuẩn y = 665 */}
                    <line x1={50} y1={665} x2={1510} y2={665} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />

                    {[
                      { cx: 235, title: '👨 BỘ XƯƠNG NAM (Vai chữ V)', def: CHAR_PRESETS[1].def },
                      { cx: 625, title: '👩 BỘ XƯƠNG NỮ (Eo đồng hồ cát)', def: CHAR_PRESETS[0].def },
                      { cx: 1005, title: '👧 TRẺ EM — BÉ GÁI (~3.1 đầu)', def: CHAR_PRESETS[2].def },
                      { cx: 1345, title: '👦 TRẺ EM — BÉ TRAI (~3.1 đầu)', def: CHAR_PRESETS[3].def },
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

      {/* ==================== TAB 2: 48 ĐỘNG TÁC TOÀN THÂN ==================== */}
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

      {/* ==================== TAB 3: 30 BÀN TAY & CẦM NẮM ==================== */}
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
                  <div className="ctrl-label">Chọn Bộ Xương Nhân Vật (Nam / Nữ / Bé gái / Bé trai)</div>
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
