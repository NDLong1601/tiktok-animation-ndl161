import React, { useEffect, useMemo, useState } from 'react';
import { Character, CharacterDefs } from '../characters/Character';
import { HandRig, resolveHandPreset } from '../characters/HandRig';
import { solvePose } from '../characters/PoseLibrary';
import type { HandPose } from '../characters/rigTypes';
import { SCENES, SceneDefs } from '../scenes/Scenes';
import type { CharDef, Expr, HandPreset, Pose, SceneName } from '../types';
import { H, W } from '../util';
import {
  CHAR_PRESETS,
  EXPR_CATALOG,
  GRASP_DEMO_STEPS,
  HAND_CATALOG,
  POSE_CATALOG,
  POSE_CATEGORIES,
  SCENE_CATALOG,
  type PoseCategory,
} from './data';

type MainTab = 'graspDemo' | 'poses' | 'hands' | 'anatomy';
type HandGroup = 'all' | 'action' | 'gesture' | 'basic';
type BoneGroupId = 'fingers' | 'arms' | 'spineHead' | 'legs' | 'pelvis';

const FPS = 30;
const MAX_FRAME = 216;
const PRODUCT_COLORS: [string, string] = ['#ffffff', '#4aa3e0'];

const LAB_MODES: { id: HandPreset | 'customJoints'; label: string }[] = [
  { id: 'holdTube', label: '🧴 Cầm trụ Tuýp SP (Cylindrical Wrap)' },
  { id: 'squeezeTube', label: '💧 Dốc ngược & Siết bóp kem (Active Squeeze)' },
  { id: 'holdSpray', label: '💦 Chai xịt khoáng — Ngón trỏ ấn vòi (Trigger)' },
  { id: 'holdJar', label: '🫙 Ôm hũ kem / TPCN (Spherical Cradle)' },
  { id: 'pinchDropper', label: '🧪 Nhúm 3 ngón Ống nhỏ Serum (Tripod Pinch)' },
  { id: 'holdBox', label: '📦 Đỡ hộp sản phẩm không che nhãn' },
  { id: 'holdCup', label: '🥤 Cầm ly / Bình nước ống hút' },
  { id: 'phoneHold', label: '📱 Đỡ điện thoại (Pinky-Shelf Cradle)' },
  { id: 'customJoints', label: '🖐️ Tự chỉnh từng khớp ngón tay (MCP / PIP / DIP)' },
];

const BONE_GROUPS: {
  id: BoneGroupId;
  title: string;
  joints: string;
  desc: string;
  demoPose: Pose;
}[] = [
  {
    id: 'fingers',
    title: '1. Bàn tay 21 khớp (Cổ tay + 5 Xương bàn + 14 Đốt ngón)',
    joints: 'Wrist · 5 Metacarpals + Cung MCP · Cái (CMC-MCP-IP) · 4 Ngón (MCP-PIP-DIP)',
    desc: 'Mô phỏng đầy đủ 5 tia xương bàn tay (Metacarpal I–V), cung khớp bàn-ngón (knuckle arch), đối chiếu ngón cái 90° và cơ chế quấn ngang 3 lớp quanh vật phẩm thực tế.',
    demoPose: 'squeeze',
  },
  {
    id: 'arms',
    title: '2. Xương đòn, Vai, Khuỷu IK & Cổ tay sinh lý (±65°)',
    joints: 'Clavicle -> Shoulder (s) -> Elbow 2-Bone IK -> Forearm (f) -> Wrist (w)',
    desc: 'Bộ giải Động Học Ngược 2 xương (armIK) tự hướng khuỷu tay theo trọng lực xuống dưới/ra ngoài; hỗ trợ khoanh tay chồng lớp thực (armOrder) và đặt tay trước tóc (overHead).',
    demoPose: 'crossed',
  },
  {
    id: 'spineHead',
    title: '3. Cột sống 2 đoạn, Đầu cổ & Xoay phối cảnh 2.5D',
    joints: 'Pelvis -> Lumbar -> Sternum · bodyTurn (-1..+1) · faceTurn · neckRot · headRot',
    desc: 'Cho phép xoay nghiêng thân và khuôn mặt sang góc 3/4 tự nhiên khi cúi chào (bow), đưa sản phẩm (give), bước đi (walk) hoặc soi nhãn thành phần (inspectItem).',
    demoPose: 'bow',
  },
  {
    id: 'legs',
    title: '4. Chân 2.5D: Hông, Đùi, Gối, Cổ chân & Khớp mũi giày',
    joints: 'thigh, knee, ankle, toe (Toe-off), footTurn (Giày nghiêng 3/4)',
    desc: 'Loại bỏ hoàn toàn lỗi chân bắt chéo hình chữ X: khi đi/chạy ở góc 3/4, hai hông xếp lớp tự nhiên, bàn chân xoay đúng chiều tiến và nhón mũi chân đẩy đất.',
    demoPose: 'walk',
  },
  {
    id: 'pelvis',
    title: '5. Xương chậu & Trọng tâm tự chạm đất (Auto-Grounding)',
    joints: 'pelvisX, pelvisY, pelvisRot, airborne',
    desc: 'Tự động giữ đế giày thấp nhất chạm mặt sàn y = 800 khi đứng/đi, và tách khỏi mặt đất kèm thu nhỏ bóng đổ theo độ cao khi nhảy (jump) hoặc chạy (run).',
    demoPose: 'jump',
  },
];

export const App: React.FC = () => {
  const [tab, setTab] = useState<MainTab>('graspDemo');
  const [playing, setPlaying] = useState(true);
  const [frame, setFrame] = useState(18);
  const [speed, setSpeed] = useState(1);

  // Bộ lọc & hiển thị chung
  const [showRig, setShowRig] = useState(false);
  const [xray, setXray] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'mix' | 'female' | 'male'>('mix');

  // Tab Demo Cầm Nắm & Phòng Lab Khớp Tay
  const [demoStepIdx, setDemoStepIdx] = useState(0);
  const [autoCycleDemo, setAutoCycleDemo] = useState(true);
  const [labMode, setLabMode] = useState<HandPreset | 'customJoints'>('holdTube');
  const [labSqueeze, setLabSqueeze] = useState(0.55);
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

  const [boneGroup, setBoneGroup] = useState<BoneGroupId>('fingers');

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

  // Nhịp 30fps mượt cho toàn bộ trang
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
        setFrame((f) => {
          const next = (f + n) % MAX_FRAME;
          if (autoCycleDemo && tab === 'graspDemo' && next < f) {
            setDemoStepIdx((s) => (s + 1) % GRASP_DEMO_STEPS.length);
          }
          return next;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, autoCycleDemo, tab]);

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

  // Cấu hình bàn tay tương tác trong Phòng Lab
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

  const activeDemoStep = GRASP_DEMO_STEPS[demoStepIdx] ?? GRASP_DEMO_STEPS[0];
  const activeDemoRig = useMemo(() => solvePose(activeDemoStep.pose, frame, true), [activeDemoStep.pose, frame]);
  const StudioScene = SCENES.studio;

  const sampleJson = useMemo(() => {
    if (inspectPoseId) {
      return JSON.stringify(
        {
          id: 'nhan_vat',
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
  }, [inspectPoseId, inspectHandId, modalScene, modalExpr, modalHandL, modalHandR, activeRigOverlay, modalFlip, modalTalk, modalGlow, modalOily, handSide]);

  return (
    <div className="page">
      {/* Header cố định */}
      <header className="header">
        <div className="header-top">
          <div className="brand">
            <div className="brand-icon">🤲</div>
            <div>
              <div className="brand-title">Khung Xương Nhân Vật 2.5D · Khớp Ngón Tay &amp; Demo Cầm Nắm Vật Phẩm</div>
              <div className="brand-sub">
                38 Động tác chuẩn cơ sinh học người thật · 26 Dáng bàn tay 21 khớp · Demo cầm nắm 3 lớp &amp; Phòng Lab khớp ngón tay
              </div>
            </div>
          </div>

          <nav className="tabs">
            <button className={`tab-btn ${tab === 'graspDemo' ? 'active' : ''}`} onClick={() => setTab('graspDemo')}>
              🤲 Demo Cầm Nắm &amp; Khớp Tay
            </button>
            <button className={`tab-btn ${tab === 'poses' ? 'active' : ''}`} onClick={() => setTab('poses')}>
              🏃 Động tác toàn thân ({POSE_CATALOG.length})
            </button>
            <button className={`tab-btn ${tab === 'hands' ? 'active' : ''}`} onClick={() => setTab('hands')}>
              🖐️ Bàn tay 5 ngón ({HAND_CATALOG.length})
            </button>
            <button className={`tab-btn ${tab === 'anatomy' ? 'active' : ''}`} onClick={() => setTab('anatomy')}>
              🦴 Giải phẫu Khung Xương
            </button>
          </nav>
        </div>

        {/* Thanh điều khiển lọc & chuyển động */}
        <div className="header-bar">
          {tab === 'graspDemo' && (
            <div className="pill-row">
              <button
                className={`pill ${autoCycleDemo ? 'active' : ''}`}
                onClick={() => setAutoCycleDemo((v) => !v)}
              >
                🔄 {autoCycleDemo ? 'Đang tự chuyển 6 bước cầm nắm' : 'Giữ cố định bước đang chọn'}
              </button>
              <span style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>
                Bật 🦴 Khung xương hoặc 🔍 X-Ray bên phải để soi 21 khớp ngón tay ôm quanh vật phẩm!
              </span>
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
                placeholder="Tìm nhanh (vd: pickup, bóp, jar, walk, khoanh tay...)"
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
                  ['action', 'Cầm nắm & Thao tác (12)'],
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
                 Bù góc cổ tay: {handRotOffset}°
                <input
                  type="range"
                  min={-90}
                  max={90}
                  value={handRotOffset}
                  onChange={(e) => setHandRotOffset(parseInt(e.target.value, 10))}
                />
              </label>
            </div>
          )}

          {tab === 'anatomy' && (
            <div style={{ fontSize: 13, fontWeight: 800, color: '#0369a1' }}>
              Chọn từng nhóm khớp bên dưới để kiểm tra hệ thống xương 2.5D + IK cánh tay + 21 khớp bàn tay
            </div>
          )}

          {/* Điều khiển chung: Play/Pause, Tốc độ, Khung xương, X-Ray, Mẫu */}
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
              <button
                className="pill"
                onClick={() => setGenderFilter((g) => (g === 'mix' ? 'female' : g === 'female' ? 'male' : 'mix'))}
              >
                👤 {genderFilter === 'mix' ? 'Nam + Nữ' : genderFilter === 'female' ? 'Nữ' : 'Nam'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== TAB MỚI: DEMO CẦM NẮM VẬT PHẨM & PHÒNG LAB KHỚP TAY ==================== */}
      {tab === 'graspDemo' && (
        <main className="container">
          <div className="demo-layout">
            {/* PHẦN 1: CHUỖI 6 BƯỚC CẦM NẮM & THAO TÁC VẬT PHẨM THỰC TẾ */}
            <section className="demo-hero">
              <div className="step-list">
                <div className="ctrl-label">Chuỗi Demo Cầm Nắm Vật Phẩm (6 Bước)</div>
                {GRASP_DEMO_STEPS.map((st, i) => (
                  <button
                    key={st.pose}
                    className={`step-card ${demoStepIdx === i ? 'active' : ''}`}
                    onClick={() => {
                      setDemoStepIdx(i);
                      setAutoCycleDemo(false);
                      setFrame(16);
                    }}
                  >
                    <span className="step-title">{st.title}</span>
                    <span className="step-sub">{st.graspType}</span>
                  </button>
                ))}
              </div>

              {/* Sân khấu nhân vật 9:16 thực hiện thao tác cầm nắm */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 'min(340px, 100%)',
                    aspectRatio: '9 / 16',
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.1)',
                    background: '#f8fafc',
                  }}
                >
                  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
                    <SceneDefs />
                    <CharacterDefs />
                    <StudioScene.far f={frame} tint="#e0f2fe" />
                    <StudioScene.mid f={frame} tint="#e0f2fe" />
                    <Character
                      def={CHAR_PRESETS[demoStepIdx % 2].def}
                      actor={{
                        id: `demo_${activeDemoStep.pose}`,
                        x: 0.5,
                        y: 0.87,
                        scale: 1.36,
                        pose: activeDemoStep.pose,
                        expr: 'happy',
                        showRig: activeRigOverlay,
                        enter: 'none',
                      }}
                      f={frame}
                      env={0}
                      productColors={PRODUCT_COLORS}
                      fps={FPS}
                      skinOpacity={skinOpacity}
                    />
                    <StudioScene.fg f={frame} />
                  </svg>
                </div>
                <div className="scrubber-row" style={{ maxWidth: 340 }}>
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
                  <span style={{ fontSize: 12, fontWeight: 800 }}>f:{frame}</span>
                </div>
              </div>

              {/* Cửa sổ Zoom cận cảnh 21 khớp bàn tay đang cầm vật phẩm */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="ctrl-label">Cận cảnh Khớp Tay &amp; Đốt Ngón Đang Cầm</div>
                <div
                  style={{
                    background: 'linear-gradient(180deg, #ffffff 0%, #eff6ff 100%)',
                    border: '1px solid #cbd5e1',
                    borderRadius: 16,
                    height: 270,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <svg viewBox="0 0 260 250" width="100%" height="100%">
                    <circle cx={130} cy={128} r={86} fill="#dbeafe" opacity={0.65} />
                    <g transform="translate(154, 146) scale(2.15)" opacity={skinOpacity}>
                      <HandRig
                        hand={
                          activeDemoRig.R_arm.hand.prop
                            ? activeDemoRig.R_arm.hand
                            : activeDemoRig.L_arm.hand.prop
                              ? activeDemoRig.L_arm.hand
                              : resolveHandPreset(activeDemoStep.hand)
                        }
                        skin={CHAR_PRESETS[0].def.skin}
                        side={activeDemoRig.R_arm.hand.prop ? 1 : -1}
                        forearmWorldDeg={0}
                        productColors={PRODUCT_COLORS}
                        showRig={false}
                      />
                    </g>
                    <g transform="translate(154, 146) scale(2.15)">
                      <HandRig
                        hand={
                          activeDemoRig.R_arm.hand.prop
                            ? activeDemoRig.R_arm.hand
                            : activeDemoRig.L_arm.hand.prop
                              ? activeDemoRig.L_arm.hand
                              : resolveHandPreset(activeDemoStep.hand)
                        }
                        skin="transparent"
                        side={activeDemoRig.R_arm.hand.prop ? 1 : -1}
                        forearmWorldDeg={0}
                        showRig
                      />
                    </g>
                  </svg>
                </div>

                <div className="ctrl-group">
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#0369a1' }}>{activeDemoStep.subtitle}</div>
                  <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.5 }}>{activeDemoStep.detail}</div>
                  <button
                    className="btn primary"
                    onClick={() => copyText(`"pose": "${activeDemoStep.pose}"`, activeDemoStep.pose)}
                  >
                    📋 Chép pose: &quot;{activeDemoStep.pose}&quot;
                  </button>
                </div>
              </div>
            </section>

            {/* PHẦN 2: PHÒNG LAB TƯƠNG TÁC KHỚP NGÓN TAY & LỰC SIẾT VẬT PHẨM */}
            <section className="lab-grid">
              <div
                style={{
                  background: 'linear-gradient(180deg, #f8fafc 0%, #e0f2fe 100%)',
                  border: '1px solid #cbd5e1',
                  borderRadius: 18,
                  height: 390,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <svg viewBox="0 0 320 360" width="100%" height="100%">
                  <circle cx={160} cy={185} r={112} fill="#ffffff" opacity={0.85} />
                  <g
                    transform={
                      labMode === 'customJoints'
                        ? `translate(160, 255) rotate(${180 + labTilt}) scale(3.6)`
                        : `translate(${labSide === 1 ? 186 : 134}, 200) scale(2.55)`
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
                        ? `translate(160, 255) rotate(${180 + labTilt}) scale(3.6)`
                        : `translate(${labSide === 1 ? 186 : 134}, 200) scale(2.55)`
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
                  <text x={160} y={338} textAnchor="middle" fontSize={13} fontWeight={800} fill="#334155">
                    🔴 Cổ tay (Wrist) · 💠 5 Xương bàn &amp; Đốt MCP-PIP-DIP · 🟡 Ngón cái CMC-MCP-IP
                  </text>
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a' }}>
                    🔬 Phòng Thí Nghiệm Khớp Tay &amp; Thao Tác Cầm Nắm Trực Tiếp
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    Thử nghiệm trực tiếp độ siết ngón tay trên từng loại vật phẩm hoặc tự uốn từng đốt khớp MCP / PIP / DIP / CMC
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
                        <span>Độ siết ngón tay / Bóp kem / Ấn vòi (squeeze)</span>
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
                      <button
                        className={`pill ${labPalmSide === 'palm' ? 'active' : ''}`}
                        onClick={() => setLabPalmSide('palm')}
                      >
                        Lòng bàn tay (Palm)
                      </button>
                      <button
                        className={`pill ${labPalmSide === 'back' ? 'active' : ''}`}
                        onClick={() => setLabPalmSide('back')}
                      >
                        Mu bàn tay (Dorsal)
                      </button>
                      <button
                        className="pill"
                        onClick={() => {
                          setLabMcp(82);
                          setLabPip(98);
                          setLabDip(64);
                          setLabThumbOpp(48);
                        }}
                      >
                        ✊ Cuộn nắm đấm
                      </button>
                      <button
                        className="pill"
                        onClick={() => {
                          setLabMcp(6);
                          setLabPip(8);
                          setLabDip(5);
                          setLabSpread(16);
                          setLabThumbOpp(8);
                        }}
                      >
                        🖐️ Duỗi mở bàn tay
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Khớp bàn-ngón (MCP)</span>
                          <span>{labMcp}°</span>
                        </div>
                        <input type="range" min={0} max={90} value={labMcp} onChange={(e) => setLabMcp(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Khớp đốt giữa (PIP)</span>
                          <span>{labPip}°</span>
                        </div>
                        <input type="range" min={0} max={102} value={labPip} onChange={(e) => setLabPip(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Khớp đốt xa (DIP)</span>
                          <span>{labDip}°</span>
                        </div>
                        <input type="range" min={0} max={76} value={labDip} onChange={(e) => setLabDip(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Đối chiếu ngón cái (1st CMC)</span>
                          <span>{labThumbOpp}°</span>
                        </div>
                        <input type="range" min={0} max={56} value={labThumbOpp} onChange={(e) => setLabThumbOpp(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Độ xoè ngón (Abduction)</span>
                          <span>{labSpread}°</span>
                        </div>
                        <input type="range" min={0} max={24} value={labSpread} onChange={(e) => setLabSpread(parseInt(e.target.value, 10))} />
                      </div>
                      <div className="slider-row">
                        <div className="slider-head">
                          <span>Nghiêng cổ tay (Wrist)</span>
                          <span>{labTilt}°</span>
                        </div>
                        <input type="range" min={-35} max={35} value={labTilt} onChange={(e) => setLabTilt(parseInt(e.target.value, 10))} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ==================== TAB 2: 38 ĐỘNG TÁC TOÀN THÂN ==================== */}
      {tab === 'poses' && (
        <main className="container">
          <div className="card-grid">
            {filteredPoses.map((item, idx) => {
              const useMale = genderFilter === 'male' || (genderFilter === 'mix' && idx % 2 === 1);
              const def = useMale ? CHAR_PRESETS[1].def : CHAR_PRESETS[0].def;
              return (
                <div key={item.id} className="card" onClick={() => openPoseModal(item)}>
                  <div className="card-stage">
                    {item.isGrasp && <span className="badge-new">CẦM NẮM</span>}
                    <svg viewBox={`0 0 ${W} ${H}`} width={210} height={235}>
                      <CharacterDefs />
                      <Character
                        def={def}
                        actor={{
                          id: `card_${item.id}`,
                          x: 0.5,
                          y: 0.88,
                          scale: 1.52,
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
                        title="Nhấn để chép tên pose"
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

      {/* ==================== TAB 3: 26 DÁNG BÀN TAY 5 NGÓN (ĐỀU ĐỨNG XUÔI CHIỀU!) ==================== */}
      {tab === 'hands' && (
        <main className="container">
          <div className="card-grid">
            {filteredHands.map((hm, idx) => {
              const basePreset = resolveHandPreset(hm.id);
              const isGrasp = Boolean(basePreset.grasp);
              const sideMult = hm.previewRot === -98 || hm.previewRot === -90 || hm.previewRot === -115 ? handSide : 1;
              const rot = hm.previewRot * sideMult + handRotOffset;
              const sc = isGrasp ? 1.68 : 2.7;
              const px = isGrasp ? 120 + handSide * 22 : hm.previewRot === -98 || hm.previewRot === -90 ? 120 - handSide * 38 : 120;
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
                        title="Nhấn để chép tên handPreset"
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

      {/* ==================== TAB 4: GIẢI PHẪU KHUNG XƯƠNG & KHỚP ==================== */}
      {tab === 'anatomy' && (
        <main className="container">
          <div className="anatomy-wrap">
            <div className="bone-list">
              {BONE_GROUPS.map((bg) => (
                <button
                  key={bg.id}
                  className={`bone-card ${boneGroup === bg.id ? 'active' : ''}`}
                  onClick={() => {
                    setBoneGroup(bg.id);
                    setPlaying(true);
                  }}
                >
                  <span className="bone-title">{bg.title}</span>
                  <span className="bone-joints">{bg.joints}</span>
                  <span className="bone-desc">{bg.desc}</span>
                </button>
              ))}
            </div>

            <div className="anatomy-stage">
              <div style={{ display: 'grid', placeItems: 'center', background: '#f8fafc', borderRadius: 14, border: '1px solid #e2e8f0', padding: 12 }}>
                <svg viewBox={`0 0 ${W} ${H}`} style={{ maxHeight: '72vh', width: '100%' }}>
                  <CharacterDefs />
                  <defs>
                    <pattern id="anatGrid" width={60} height={60} patternUnits="userSpaceOnUse">
                      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#e2e8f0" strokeWidth={1.5} />
                    </pattern>
                  </defs>
                  <rect width={W} height={H} fill="url(#anatGrid)" />
                  <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="#cbd5e1" strokeWidth={2} strokeDasharray="8 8" />
                  <line x1={80} y1={0.85 * H} x2={W - 80} y2={0.85 * H} stroke="#94a3b8" strokeWidth={3} />
                  <Character
                    def={CHAR_PRESETS[0].def}
                    actor={{
                      id: 'anat_demo',
                      x: 0.5,
                      y: 0.85,
                      scale: 1.44,
                      pose: BONE_GROUPS.find((b) => b.id === boneGroup)?.demoPose ?? 'present',
                      expr: 'happy',
                      showRig: true,
                      enter: 'none',
                    }}
                    f={frame}
                    env={0}
                    productColors={PRODUCT_COLORS}
                    fps={FPS}
                    skinOpacity={xray ? 0.28 : 0.52}
                  />
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="ctrl-label">Chú giải màu khớp xương</div>
                <div style={{ fontSize: 12, lineHeight: 1.65, color: '#334155' }}>
                  <div>🔴 <strong>Đỏ hồng:</strong> Xương chậu, Thắt lưng, Ngực, Xương đòn, Cổ &amp; Đầu</div>
                  <div>🔵 <strong>Xanh dương:</strong> Hông → Đùi → Gối → Cổ chân → Mũi giày</div>
                  <div>💠 <strong>Xanh ngọc:</strong> Vai → Khuỷu → Cổ tay → 5 Xương bàn &amp; MCP-PIP-DIP</div>
                  <div>🟡 <strong>Vàng cam:</strong> Ngón cái đối chiếu (1st CMC → MCP → IP)</div>
                </div>
                <div className="ctrl-label" style={{ marginTop: 6 }}>Thông số Khớp tại Frame {frame}</div>
                <pre className="json-pre" style={{ maxHeight: 360 }}>
                  {JSON.stringify(
                    (() => {
                      const p = BONE_GROUPS.find((b) => b.id === boneGroup)?.demoPose ?? 'present';
                      const r = solvePose(p, frame, true);
                      return {
                        pose: p,
                        bodyTurn: r.bodyTurn ?? 0,
                        pelvis: { y: Math.round(r.pelvisY * 10) / 10, airborne: r.airborne },
                        torsoRot: Math.round(r.torsoRot * 10) / 10,
                        L_arm: { s: Math.round(r.L_arm.s), f: Math.round(r.L_arm.f), w: Math.round(r.L_arm.w ?? 0), layer: r.L_arm.lowerLayer },
                        R_arm: { s: Math.round(r.R_arm.s), f: Math.round(r.R_arm.f), w: Math.round(r.R_arm.w ?? 0), layer: r.R_arm.lowerLayer },
                        L_leg: r.L_leg,
                        R_leg: r.R_leg,
                      };
                    })(),
                    null,
                    2,
                  )}
                </pre>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================== MODAL XEM CHI TIẾT ĐỘNG TÁC / BÀN TAY ==================== */}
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
                <button
                  className="btn"
                  onClick={() => {
                    setInspectPoseId(null);
                    setInspectHandId(null);
                  }}
                >
                  ✕ Đóng
                </button>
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
                            transform={`translate(${isG ? 180 + handSide * 34 : inspectHandMeta.previewRot < 0 ? 180 - handSide * 55 : 180},${isG ? 310 : inspectHandMeta.previewRot === 180 ? 390 : 300}) rotate(${rDeg}) scale(${isG ? 3.1 : 4.3})`}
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
                          <text x={180} y={560} textAnchor="middle" fontSize={18} fontWeight={800} fill="#334155" fontFamily="BVP-Vi, sans-serif">
                            {handSide === 1 ? 'Tay Phải (R)' : 'Tay Trái (L)'} · {inspectHandMeta.id}
                          </text>
                        </svg>
                      );
                    })()
                  )}
                </div>

                {/* Thanh tua khung hình */}
                <div className="scrubber-row">
                  <button className="btn primary" onClick={() => setPlaying((p) => !p)}>
                    {playing ? '⏸' : '▶'}
                  </button>
                  <button className="btn" onClick={() => { setPlaying(false); setFrame((f) => (f - 1 + MAX_FRAME) % MAX_FRAME); }}>
                    -1f
                  </button>
                  <input
                    className="scrubber"
                    type="range"
                    min={0}
                    max={MAX_FRAME - 1}
                    value={frame}
                    onChange={(e) => { setPlaying(false); setFrame(parseInt(e.target.value, 10)); }}
                  />
                  <button className="btn" onClick={() => { setPlaying(false); setFrame((f) => (f + 1) % MAX_FRAME); }}>
                    +1f
                  </button>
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
                  <div className="ctrl-label">Nhân vật &amp; Bối cảnh</div>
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
