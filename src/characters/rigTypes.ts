import type { HandPreset } from '../types';

export type FingerJoints = {
  spread: number;
  mcp: number;
  pip: number;
  dip: number;
  planar?: boolean;
};

export type ThumbJoints = {
  spread: number;
  cmc: number;
  mcp: number;
  ip: number;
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
  | 'phone'
  | 'lipstick'
  | 'mirror'
  | 'book'
  | 'pill'
  | 'pillBottle';

export type GraspMode =
  | 'cylindrical'
  | 'squeeze'
  | 'triggerSpray'
  | 'jarHold'
  | 'dropperPinch'
  | 'boxHold'
  | 'cupHold'
  | 'phoneCradle'
  | 'lipstickHold'
  | 'mirrorHold'
  | 'bookHold'
  | 'pillPinch';

export type HandPose = {
  palmSide: 'palm' | 'back' | 'side';
  thumbUp?: boolean;
  wristDev?: number;
  archCup?: number;
  thumb: ThumbJoints;
  index: FingerJoints;
  middle: FingerJoints;
  ring: FingerJoints;
  pinky: FingerJoints;
  grasp?: GraspMode;
  prop?: HandProp;
  propTilt?: number;
  propScale?: number;
  squeeze?: number;
};

export type ArmRig = {
  shX?: number;
  shY?: number;
  /** Co ngắn linh hoạt của cánh tay trên khi đưa tay lên mặt / môi / ngực (0.45..1.05) */
  uaScale?: number;
  /** Co ngắn linh hoạt của cẳng tay (0.50..1.05) */
  faScale?: number;
  /** Phóng nhẹ bàn tay cử chỉ để đọc rõ hình ngón trên màn hình dọc (0.9..1.3) */
  handScale?: number;
  s: number;
  f: number;
  w?: number;
  upperLayer?: 'back' | 'front';
  lowerLayer?: 'back' | 'overTorso' | 'overHead';
  hand: HandPose;
  handPreset?: HandPreset;
};

export type LegRig = {
  hipX?: number;
  hipY?: number;
  thigh: number;
  knee: number;
  ankle: number;
  toe?: number;
  footTurn?: number;
  thighScale?: number;
  shinScale?: number;
  z?: 'back' | 'front';
};

export type BodyRig = {
  pelvisX: number;
  pelvisY: number;
  pelvisRot: number;
  torsoRot: number;
  chestRot?: number;
  torsoLeanX?: number;
  torsoSquash?: number;
  bodyTurn?: number;
  faceTurn?: number;
  neckRot: number;
  headRot: number;
  headX?: number;
  headY?: number;
  /** Ghi đè hướng liếc mắt (-1..+1) cho các tư thế ngại ngùng, soi nhãn, đọc sách, chỉ giỏ */
  eyeLook?: number;
  /** Mắt nhắm thư giãn (0..1) khi ngửi hương, xịt khoáng... */
  eyeClose?: number;
  /** Tạo bóng tóc bay ngược chiều khi chạy / nhảy */
  hairFlow?: number;
  airborne?: boolean;
  armOrder?: 'LR' | 'RL';
  L_arm: ArmRig;
  R_arm: ArmRig;
  L_leg: LegRig;
  R_leg: LegRig;
  propFx?:
    | 'heartPop'
    | 'overheadHeart'
    | 'clapSpark'
    | 'sprayMist'
    | 'creamDrop'
    | 'serumDrop'
    | 'pickupPedestal'
    | 'jarScoop'
    | 'creamCheekDabs'
    | 'patGlow'
    | 'shampooFoam'
    | 'scentWaves'
    | 'questionMark'
    | 'ctaArrows'
    | 'centerBox'
    | 'openBookCenter'
    | 'secretWhisper';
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
