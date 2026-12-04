import type { PartialRigOverride } from './characters/rigTypes';

export type BodyType = 'female' | 'male' | 'child';

export type Pose =
  | 'idle' | 'wave' | 'point' | 'hold' | 'give' | 'shy' | 'wash'
  | 'thumbs' | 'cheer' | 'think' | 'sad' | 'present'
  | 'walk' | 'run' | 'jump' | 'bow' | 'confident' | 'crossed'
  | 'squeeze' | 'apply' | 'pat' | 'checkFace' | 'spray'
  | 'pickup' | 'openJar' | 'dropper' | 'holdBox' | 'drink' | 'inspectItem'
  | 'applyLip' | 'washHair' | 'scratchHead' | 'smellProduct' | 'takePill'
  | 'mirrorCheck' | 'readBook' | 'tired' | 'celebrate' | 'whisper'
  | 'ok' | 'peace' | 'heart' | 'count' | 'stop' | 'shrug' | 'clap' | 'pointDown' | 'phone';

export type HandPreset =
  | 'relaxed' | 'open' | 'splay' | 'fist' | 'point' | 'thumbsUp'
  | 'peace' | 'ok' | 'heartFinger' | 'pinch'
  | 'holdTube' | 'squeezeTube' | 'holdSpray' | 'holdJar' | 'pinchDropper' | 'holdBox' | 'holdCup' | 'phoneHold'
  | 'holdLipstick' | 'holdMirror' | 'holdBook' | 'pinchPill'
  | 'cupPalm' | 'presentPalm' | 'touchFace' | 'chinRest'
  | 'countOne' | 'countTwo' | 'countThree' | 'waveSpread';

export type Expr = 'neutral' | 'happy' | 'sad' | 'shy' | 'surprised' | 'smug' | 'love' | 'worried';
export type SceneName = 'street' | 'bedroom' | 'bathroom' | 'classroom' | 'studio' | 'closeup' | 'cafe';
export type Fx =
  | 'dust' | 'sparkle' | 'sunrays' | 'bubbles' | 'foam' | 'dirtAway' | 'droplets'
  | 'hearts' | 'sunmoon' | 'cart' | 'flash' | 'oilShine';

export type CharDef = {
  gender: 'female' | 'male';
  /** Loại khung xương giải phẫu: 'female' (nữ), 'male' (nam), 'child' (trẻ em). Mặc định lấy theo gender */
  bodyType?: BodyType;
  skin: string;
  hair: 'long' | 'short' | 'bun' | 'spiky' | 'bob';
  hairColor: string;
  shirt: string;
  pants?: string;
  glasses?: boolean;
  eyeColor?: string;
  /** female mặc định váy, male mặc định quần */
  bottom?: 'skirt' | 'pants';
  shoes?: string;
};

export type Actor = {
  id: string;
  /** vị trí chân nhân vật, tỉ lệ 0..1 theo khung hình */
  x: number;
  y?: number;
  scale?: number;
  pose?: Pose;
  expr?: Expr;
  /** tuỳ biến dáng bàn tay 5 ngón trái / phải */
  handL?: HandPreset;
  handR?: HandPreset;
  /** hiển thị khung xương & các khớp (kể cả ngón tay) */
  showRig?: boolean;
  /** tinh chỉnh khớp xương thủ công */
  rig?: PartialRigOverride;
  /** nhép miệng theo voice */
  talking?: boolean;
  /** da phát sáng lấp lánh */
  glow?: boolean;
  /** da bóng dầu, có mụn */
  oily?: boolean;
  flip?: boolean;
  enter?: 'pop' | 'left' | 'right' | 'none';
  /** nhìn về phía: -1 trái, 1 phải */
  look?: number;
};

export type Label = { text: string; x: number; y: number; tx?: number; ty?: number };

export type Shot = {
  start: number;
  end: number;
  scene: SceneName;
  camera?: { zoom?: [number, number]; panX?: [number, number]; panY?: [number, number] };
  actors?: Actor[];
  fx?: Fx[];
  label?: Label;
  product?: { mode: 'hero' | 'card'; x?: number; y?: number; scale?: number };
  badge?: string;
  /** màu nền cho scene closeup / studio */
  tint?: string;
  /** hiệu ứng âm thanh thêm tay: name = tên file trong public/sfx, at = giây tính từ đầu cảnh */
  sfx?: { name: string; at?: number; volume?: number }[];
  /** tắt SFX tự động của cảnh này */
  noAutoSfx?: boolean;
  /** ghi chú cho người đọc, không render */
  note?: string;
};

export type Spec = {
  title?: string;
  productImage?: string;
  /** màu thân và màu nhấn của sản phẩm vẽ trong tay nhân vật */
  productColors?: [string, string];
  productName?: string;
  characters: Record<string, CharDef>;
  shots: Shot[];
  captions?: { enabled?: boolean; maxWords?: number; y?: number; highlight?: string };
  music?: string;
  musicVolume?: number;
  /** tự gắn SFX theo cảnh / hiệu ứng / biểu cảm (mặc định bật) */
  autoSfx?: boolean;
  /** nhân âm lượng toàn bộ SFX (mặc định 1) */
  sfxVolume?: number;
};

export type Word = { w: string; s: number; e: number };
export type Timeline = {
  duration: number;
  fps: number;
  voice: string;
  words: Word[];
  lines: { s: number; e: number; words: number[] }[];
  env: number[];
};

export type VideoProps = { project: string; timeline: Timeline; spec: Spec };
