import type { HandPreset } from '../types';

export type FingerJoints = {
  /** Góc xòe tại khớp bàn-ngón (độ, 0 = theo trục xương bàn tay) */
  spread: number;
  /** Độ gập khớp bàn-ngón (MCP, 0 = duỗi thẳng, 90 = gập vuông góc vào lòng bàn tay) */
  mcp: number;
  /** Độ gập khớp liên đốt gần (PIP, 0..105 độ) */
  pip: number;
  /** Độ gập khớp liên đốt xa (DIP, 0..80 độ) */
  dip: number;
  /** Nếu true, dựng theo chuỗi khớp phẳng trong mặt phẳng nhìn (ok, heartFinger, pinch, cupPalm) */
  planar?: boolean;
};

export type ThumbJoints = {
  /** Góc dạng ngón cái tại khớp yên CMC (độ) */
  spread: number;
  /** Độ gập/đối chiếu khớp cổ-bàn ngón cái (1st CMC) */
  cmc: number;
  /** Độ gập khớp bàn-ngón cái (MCP) */
  mcp: number;
  /** Độ gập khớp liên đốt ngón cái (IP) */
  ip: number;
  /** Lớp hiển thị ưu tiên của ngón cái (ví dụ bắt chéo trước ngón trỏ trong heartFinger) */
  layerOverride?: 'back' | 'front';
};

export type HandProp =
  | 'tube'
  | 'tubeInvert'
  | 'spray'
  | 'jar'
  | 'jarOpen'
  | 'dropper'
  | 'serumBottle'
  | 'box'
  | 'cup'
  | 'phone';

export type GraspMode =
  | 'cylindrical'
  | 'squeeze'
  | 'triggerSpray'
  | 'jarHold'
  | 'dropperPinch'
  | 'boxHold'
  | 'cupHold'
  | 'phoneCradle';

export type HandPose = {
  palmSide: 'palm' | 'back' | 'side';
  /** Với palmSide === 'side', true để ngón cái hướng lên / cùng phía ngón cái mặt lòng */
  thumbUp?: boolean;
  /** Nghiêng cổ tay quay/trụ (radial/ulnar deviation, -20..+30 độ) */
  wristDev?: number;
  /** Độ khụm cung ngang xương bàn tay (0..1, làm sâu lòng bàn tay) */
  archCup?: number;
  thumb: ThumbJoints;
  index: FingerJoints;
  middle: FingerJoints;
  ring: FingerJoints;
  pinky: FingerJoints;
  /** Chế độ cầm nắm vật phẩm chuyên biệt theo giải phẫu bàn tay người */
  grasp?: GraspMode;
  prop?: HandProp;
  /** Góc nghiêng thế giới của vật phẩm cầm tay (độ, 0 = thẳng đứng) */
  propTilt?: number;
  /** Độ siết / bóp / nhấn vòi (0..1) */
  squeeze?: number;
};

export type ArmRig = {
  shX?: number;
  shY?: number;
  /** Co ngắn phối cảnh 2.5D của cánh tay trên khi khuỷu tay đưa ra phía trước ngực (0.6..1.0) */
  uaScale?: number;
  /** Co ngắn phối cảnh 2.5D của cẳng tay (0.7..1.0) */
  faScale?: number;
  /** Góc cánh tay trên từ khớp vai (0 = buông thẳng xuống) */
  s: number;
  /** Góc thế giới cục bộ của cẳng tay theo hệ thân */
  f: number;
  /** Góc xoay cổ tay tương đối so với cẳng tay */
  w?: number;
  upperLayer?: 'back' | 'front';
  lowerLayer?: 'back' | 'overTorso' | 'overHead';
  hand: HandPose;
  handPreset?: HandPreset;
};

export type LegRig = {
  hipX?: number;
  hipY?: number;
  /** Góc đùi (0 = thẳng xuống) */
  thigh: number;
  /** Góc gấp gối (tương đối so với đùi) */
  knee: number;
  /** Góc cổ chân (tương đối so với cẳng chân) */
  ankle: number;
  /** Độ nhón/bẻ khớp bàn-ngón chân (toe-off) */
  toe?: number;
  /** Hướng xoay bàn chân 2.5D (-1 = sang trái, 0 = chính diện, +1 = sang phải) */
  footTurn?: number;
  /** Co ngắn phối cảnh dọc đùi/cẳng chân khi bước về trước/sau (0.82..1) */
  thighScale?: number;
  shinScale?: number;
  z?: 'back' | 'front';
};

export type BodyRig = {
  pelvisX: number;
  pelvisY: number;
  pelvisRot: number;
  torsoRot: number;
  /** Góc gập/ưỡn ngực trên bổ sung so với thắt lưng */
  chestRot?: number;
  torsoLeanX?: number;
  torsoSquash?: number;
  /** Góc xoay thân 2.5D (-1..+1: 0 = chính diện, +0.55 = nghiêng 3/4 phải, -0.55 = nghiêng 3/4 trái) */
  bodyTurn?: number;
  /** Hướng quay mặt 2.5D (-1..+1) */
  faceTurn?: number;
  neckRot: number;
  headRot: number;
  headX?: number;
  headY?: number;
  airborne?: boolean;
  /** Thứ tự vẽ chồng hai tay trước ngực ('LR' = tay phải vẽ trên tay trái, 'RL' = tay trái vẽ trên tay phải) */
  armOrder?: 'LR' | 'RL';
  L_arm: ArmRig;
  R_arm: ArmRig;
  L_leg: LegRig;
  R_leg: LegRig;
  propFx?:
    | 'heartPop'
    | 'clapSpark'
    | 'sprayMist'
    | 'creamDrop'
    | 'serumDrop'
    | 'pickupPedestal'
    | 'jarScoop';
  /** Tiến trình động tác (0..1) cho các hoạt cảnh có đạo cụ nền như pickup */
  actionProgress?: number;
};

export type PartialRigOverride = {
  pelvisX?: number;
  pelvisY?: number;
  pelvisRot?: number;
  torsoRot?: number;
  chestRot?: number;
  bodyTurn?: number;
  faceTurn?: number;
  neckRot?: number;
  headRot?: number;
  airborne?: boolean;
  armOrder?: 'LR' | 'RL';
  L_arm?: Partial<Omit<ArmRig, 'hand'>> & { hand?: Partial<HandPose> };
  R_arm?: Partial<Omit<ArmRig, 'hand'>> & { hand?: Partial<HandPose> };
  L_leg?: Partial<LegRig>;
  R_leg?: Partial<LegRig>;
};
