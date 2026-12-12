import type { PartialRigOverride } from './characters/rigTypes';

export type BodyType = 'female' | 'male' | 'child';

export type ArtStyle =
  | 'webtoon'
  | 'anime'
  | 'pastel'
  | 'pop'
  | 'storybook'
  | 'sleek'
  | 'idolGlow'
  | 'cozyCream'
  | 'freshMint'
  | 'vividComic'
  | 'sunsetPeach'
  | 'luxuryChic';

export type BodyBuild =
  | 'femalePetite'
  | 'femaleShort'
  | 'femaleBalanced'
  | 'femaleTall'
  | 'femaleModelTall'
  | 'femaleSkinny'
  | 'femaleSlim'
  | 'femaleHourglass'
  | 'femaleCurvy'
  | 'femalePear'
  | 'femaleChubby'
  | 'femalePlus'
  | 'femaleFit'
  | 'femaleAthletic'
  | 'maleShort'
  | 'maleCompact'
  | 'maleBalanced'
  | 'maleTall'
  | 'maleGiant'
  | 'maleSkinny'
  | 'maleLean'
  | 'maleFit'
  | 'maleAthletic'
  | 'maleMuscular'
  | 'maleBodybuilder'
  | 'maleChubby'
  | 'maleDadBod'
  | 'childToddler'
  | 'childBalanced'
  | 'teenGrowing';

export type FaceStyle =
  | 'vlineSoft'
  | 'ovalClassic'
  | 'babyRound'
  | 'heartSweet'
  | 'chubbyBun'
  | 'slimModel'
  | 'koreanIdol'
  | 'dimpleSweet'
  | 'freckleSun'
  | 'moleUnderEye'
  | 'moleCheek'
  | 'moleLip'
  | 'dollRosy'
  | 'diamondChic'
  | 'pearGentle'
  | 'petiteCute'
  | 'sharpJaw'
  | 'squareHero'
  | 'athleticCut'
  | 'boyishFresh'
  | 'gauntHollow'
  | 'plumpRound'
  | 'gentleExpert'
  | 'stubbleCool'
  | 'goateeNeat'
  | 'mustacheRetro'
  | 'fullBeardWarm'
  | 'angularCool'
  | 'childPudgy'
  | 'sunBlushBand';

export type EyeStyle =
  | 'sparkleBig'
  | 'almondClarity'
  | 'catWing'
  | 'puppyDroop'
  | 'koreanMonolid'
  | 'idolStarry'
  | 'crescentWarm'
  | 'foxSlant'
  | 'doeInnocent'
  | 'phoenixNoble'
  | 'thickLashGlam'
  | 'wispyDoll'
  | 'cleanBoy'
  | 'sharpCool'
  | 'gentlemanWarm'
  | 'sportyFierce'
  | 'sleepySoft'
  | 'energeticWide'
  | 'heartShine'
  | 'amberJewel'
  | 'oceanCrystal'
  | 'emeraldMist'
  | 'violetDream'
  | 'babyButton'
  | 'wiseExpert'
  | 'smokyChic'
  | 'glassGradient'
  | 'softPastelEye'
  | 'boldPopEye'
  | 'goldenRing';

export type HairStyle =
  | 'long'
  | 'longWavy'
  | 'himeCut'
  | 'bob'
  | 'wolfCut'
  | 'pixieChic'
  | 'bun'
  | 'lowBun'
  | 'spaceBuns'
  | 'highPonytail'
  | 'sidePonytail'
  | 'twinTails'
  | 'twinBraids'
  | 'sideBraid'
  | 'halfUpRibbon'
  | 'curlyCloud'
  | 'shoulderFlip'
  | 'longSidePart'
  | 'short'
  | 'commaHair'
  | 'undercutQuiff'
  | 'sideSweptMale'
  | 'spiky'
  | 'curlyPermMale'
  | 'pompadour'
  | 'buzzFade'
  | 'manBun'
  | 'middlePartCurtain'
  | 'mushroomBowl'
  | 'ahogeFluffy';

export type TopStyle =
  | 'tshirtCrew'
  | 'tshirtGraphic'
  | 'tshirtRinger'
  | 'poloShirt'
  | 'buttonShirt'
  | 'officeTie'
  | 'blouseBow'
  | 'sailorCollar'
  | 'hoodie'
  | 'zipHoodie'
  | 'sweaterVest'
  | 'cardigan'
  | 'blazerOffice'
  | 'doctorCoat'
  | 'varsityJacket'
  | 'denimJacket'
  | 'turtleneck'
  | 'vneckKnit'
  | 'offShoulder'
  | 'squareNeckPuff'
  | 'cropTee'
  | 'tankSport'
  | 'jerseySport'
  | 'stripedBreton'
  | 'overallsTop'
  | 'pajamaTop'
  | 'spaWrap'
  | 'traditionalStand'
  | 'peplumWaist'
  | 'apronHome';

export type BottomStyle =
  | 'pleatedSkirt'
  | 'alineSkirt'
  | 'pencilSkirt'
  | 'tieredRuffleSkirt'
  | 'denimSkirt'
  | 'plaidSkirt'
  | 'tennisSkirt'
  | 'midiSkirt'
  | 'wrapSkirt'
  | 'overallSkirt'
  | 'straightPants'
  | 'slimJeans'
  | 'cuffedJeans'
  | 'wideLegPants'
  | 'cargoPants'
  | 'joggerTrack'
  | 'chinosBelt'
  | 'tailoredSlacks'
  | 'denimShorts'
  | 'sportShorts'
  | 'tailoredShorts'
  | 'leggingsYoga'
  | 'flaredPants'
  | 'pajamaPants'
  | 'capriCropped'
  | 'overallBibPants'
  | 'sweatpantsCozy'
  | 'stripedSlacks'
  | 'kidBloomers'
  | 'culottes';

export type AccessoryStyle =
  | 'none'
  | 'roundGlasses'
  | 'squareGlasses'
  | 'halfRimGlasses'
  | 'catEyeGlasses'
  | 'tintedSunglasses'
  | 'pearlEarrings'
  | 'hoopEarrings'
  | 'starDropEarrings'
  | 'hairClipDuo'
  | 'silkHeadband'
  | 'spaHeadband'
  | 'hairBowTop'
  | 'baseballCap'
  | 'beretHat'
  | 'beanieHat'
  | 'sunHat'
  | 'neckHeadphones'
  | 'chokerRibbon'
  | 'pendantNecklace'
  | 'pearlNecklace'
  | 'silkScarf'
  | 'stethoscope'
  | 'nameBadge'
  | 'crossbodyStrap'
  | 'backpackStraps'
  | 'bandaidCheek'
  | 'flowerClip'
  | 'sportSweatband'
  | 'earbudsWireless';

export type ShoeStyle =
  | 'sneakerClassic'
  | 'chunkyDadShoe'
  | 'canvasHighTop'
  | 'sportRunner'
  | 'maryJane'
  | 'balletFlat'
  | 'loaferPenny'
  | 'oxfordFormal'
  | 'chelseaBoot'
  | 'combatBoot'
  | 'ankleBootHeel'
  | 'kittenHeel'
  | 'platformShoes'
  | 'strapSandal'
  | 'sportSandal'
  | 'slideSlipper'
  | 'bunnySlipper'
  | 'clogCrocs'
  | 'boatShoe'
  | 'retroStripeSneaker'
  | 'velcroKidShoe'
  | 'rainBoot'
  | 'espadrille'
  | 'moccasin'
  | 'basketballHigh'
  | 'tennisCourt'
  | 'socksAndLoafer'
  | 'ribbonPump'
  | 'slipOnCanvas'
  | 'trailSneaker';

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
export type SceneName =
  | 'street'
  | 'bedroom'
  | 'bathroom'
  | 'classroom'
  | 'studio'
  | 'closeup'
  | 'cafe'
  | 'office'
  | 'gym'
  | 'livingRoom'
  | 'bench';

export type BenchAction =
  | 'pickup'
  | 'squeezeFoam'
  | 'wipeClean'
  | 'moistureTouch'
  | 'oilBlot'
  | 'calendarCheck'
  | 'priceTag'
  | 'pourFilter';

export type BenchSurface = 'wood' | 'sink' | 'vanity' | 'cool';

export type BenchSpec = {
  /** Thao tác tay cận cảnh theo chuẩn Show, Don't Tell (biến đổi vật lý nhìn thấy ngay 0 -> 1) */
  action: BenchAction;
  /** ID nhân vật thực hiện thao tác tay (tự đồng bộ màu da, màu tay áo và nét vẽ) */
  actorId?: string;
  /** Bề mặt bàn / bồn rửa cận cảnh */
  surface?: BenchSurface;
  /** Chữ ngắn gắn trực tiếp lên đạo cụ thật (ví dụ giá trên mác, số lần trên lịch, nhãn ô đối chứng) */
  propLabel?: string;
  propSub?: string;
};
export type Fx =
  | 'dust' | 'sparkle' | 'sunrays' | 'bubbles' | 'foam' | 'dirtAway' | 'droplets'
  | 'hearts' | 'sunmoon' | 'cart' | 'flash' | 'oilShine';
export type TransitionType = 'none' | 'slideLeft' | 'slideRight' | 'pushUp' | 'zoomPop' | 'wipeLeft';

export type MgKind = 'chu' | 'so' | 'nhan' | 'gach' | 'tem' | 'soSanh';
export type MgTone = 'pain' | 'solution' | 'neutral';
export type MgItem = {
  kind: MgKind;
  /** Vị trí tâm (chu, so, tem, gach, soSanh) hoặc vị trí thẻ chữ (nhan), tỉ lệ 0..1 theo khung 1080×1920 */
  x?: number;
  y?: number;
  /** Điểm neo đầu mũi tên/chấm chỉ vào đối tượng (dùng cho kind: 'nhan'), tỉ lệ 0..1 */
  ax?: number;
  ay?: number;
  text?: string;
  sub?: string;
  /** Chạy số cho kind: 'so' */
  from?: number;
  to?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  tone?: MgTone;
  color?: string;
  /** Giây bắt đầu tính từ đầu shot (mặc định 0.1) & thời lượng hiển thị (mặc định gần hết shot) */
  at?: number;
  dur?: number;
  scale?: number;
  rot?: number;
  /** 2 cột so sánh cho kind: 'soSanh' */
  cols?: { label: string; value: number; unit?: string }[];
};

export type CharacterRenderMode = 'classic' | 'sticker' | 'aiPack' | 'hybrid';

export type CharDef = {
  /** Mã nghề nghiệp / phong cách định danh sẵn trong Kho 56+ Preset (ví dụ: 'doctor_female', 'beauty_blogger', 'ceo_male'...) */
  profession?: string;
  /** Mã gói nhân vật Chibi AI cắt khớp (ví dụ: 'chibi-me', 'chibi-ban-nam'...) dùng cho chế độ aiPack / hybrid */
  packId?: string;
  gender: 'female' | 'male';
  /** Loại khung xương gốc: 'female' (nữ), 'male' (nam), 'child' (trẻ em). Mặc định suy từ bodyBuild hoặc gender */
  bodyType?: BodyType;
  /** Dáng người chi tiết (30 loại: thấp, cao, gầy, béo, cơ bắp, đồng hồ cát, bụng bia, trẻ em, thiếu niên...) */
  bodyBuild?: BodyBuild;
  /** Tinh chỉnh chiều cao giải phẫu thực (-0.25..+0.30, kéo dài xương chân/thân mà đầu giữ tỉ lệ tự nhiên) */
  heightMod?: number;
  /** Tinh chỉnh độ mập/gầy (-0.35..+0.55) */
  weightMod?: number;
  /** Tinh chỉnh độ cơ bắp (0..1) */
  muscleMod?: number;
  /** Phong cách nét vẽ & ánh sáng nhân vật */
  artStyle?: ArtStyle;
  skin: string;
  /** Kiểu khuôn mặt & đặc điểm nhận diện (30 loại) */
  faceStyle?: FaceStyle;
  /** Kiểu đôi mắt & dáng lông mày (30 loại) */
  eyeStyle?: EyeStyle;
  /** Kiểu tóc (30 loại, tương thích ngược long/short/bun/spiky/bob) */
  hair: HairStyle;
  hairColor: string;
  /** Điểm nhấn màu tóc phụ / highlight ombre */
  hairHighlight?: string;
  /** Màu áo chính */
  shirt: string;
  /** Màu phối phụ của áo (cổ áo, cà vạt, áo trong, viền tay...) */
  shirtAccent?: string;
  /** Kiểu trang phục thân trên (30 loại) */
  topStyle?: TopStyle;
  /** Màu quần / chân váy */
  pants?: string;
  /** Kiểu quần / chân váy chi tiết (30 loại) */
  bottomStyle?: BottomStyle;
  /** Tương thích ngược: female mặc định váy, male mặc định quần */
  bottom?: 'skirt' | 'pants';
  /** Phụ kiện điểm nhấn (30 loại: kính, mũ, hoa tai, dây chuyền, ống nghe bác sĩ, băng đô...) */
  accessory?: AccessoryStyle;
  /** Màu phụ kiện tuỳ chọn */
  accessoryColor?: string;
  /** Tương thích ngược: bật kính nhanh */
  glasses?: boolean;
  eyeColor?: string;
  lipColor?: string;
  /** Màu giày chính */
  shoes?: string;
  /** Kiểu giày dép chi tiết (30 loại) */
  shoeStyle?: ShoeStyle;
};

export type Actor = {
  id: string;
  /** vị trí chân nhân vật, tỉ lệ 0..1 theo khung hình */
  x: number;
  y?: number;
  scale?: number;
  pose?: Pose;
  expr?: Expr;
  /** Ghi đè dáng người ngay trong cảnh (vd: cảnh 1 'maleShort', cảnh 2 'maleTall') */
  build?: BodyBuild;
  /** Biến đổi mượt mà từ dáng người morphFrom sang build trong suốt cảnh (vd: cao dần / giảm cân dần!) */
  morphFrom?: BodyBuild;
  /** Ghi đè hệ số chiều cao giải phẫu riêng cho cảnh này (-0.25..+0.30) */
  heightMod?: number;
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
  /** Gắn trực tiếp ảnh sản phẩm đã tách nền vào bàn tay 21 khớp khi cầm/xịt/bôi (mặc định true nếu có productCutout) */
  useRealProduct?: boolean;
};

export type Label = { text: string; x: number; y: number; tx?: number; ty?: number };

export type Shot = {
  start: number;
  end: number;
  scene: SceneName;
  camera?: { zoom?: [number, number]; panX?: [number, number]; panY?: [number, number] };
  actors?: Actor[];
  fx?: Fx[];
  /** Đặc tả mặt bàn / cận bàn tay thao tác với sản phẩm & đạo cụ (Show, Don't Tell, dùng với scene: 'bench') */
  bench?: BenchSpec;
  /** Motion graphic nhấn ý chính (chữ nổi, số đếm, nhãn trỏ chuẩn, gạch bỏ, tem, cột so sánh) */
  mg?: MgItem[];
  /** Chuyển cảnh mượt nhẹ 5 frame ở đầu shot (không dùng blur nặng) */
  transition?: TransitionType;
  /** Zoom nhấn nhịp đầu shot (hoặc hệ số 0.04..0.1) */
  punch?: boolean | number;
  /** Rung khung nhẹ đầu shot cho khoảnh khắc bất ngờ / vấn đề */
  shake?: boolean | number;
  label?: Label;
  product?: { mode: 'hero' | 'card' | 'pedestal'; x?: number; y?: number; scale?: number };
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

export type CoverSpec = {
  /** Dòng tiêu đề trên (chữ 3D lớn, ví dụ: "DA PHÁT SÁNG") */
  line1?: string;
  /** Dòng thanh màu nghiêng dưới (ví dụ: "NHỜ BÍ MẬT NÀY?") */
  line2?: string;
  /** Chủ đề màu poster chuẩn video-doc-san-pham: 'auto' (theo mùa), 'mac-dinh', 'dong', 'noel', 'xuan', 'tet', 'he', 'thu', 'sale' */
  theme?: string;
  /** Nhãn con dấu răng cưa góc sản phẩm (ví dụ: "XEM\nNGAY", "REVIEW\nTHẬT", "DEAL\nHỜI") */
  badge?: string;
  /** Mốc giây lấy frame sạch làm nền poster (tự động chọn shot đẹp nếu bỏ trống) */
  stillTime?: number;
  /** Hệ số phóng cận nhẹ khung still khi dựng ảnh bìa (mặc định tự cân theo cảnh) */
  zoom?: number;
};

export type Spec = {
  title?: string;
  /** Chế độ dựng nhân vật: 'sticker' (Phương án A - Chibi Sticker SVG), 'aiPack' (Phương án B - Chibi AI PNG Pack), 'hybrid' (Phương án C - Chính dùng AI Pack + Phụ dùng Chibi Sticker) */
  characterMode?: CharacterRenderMode;
  /** Phong cách nét vẽ & bảng màu chung cho video (mỗi video dùng 1 phong cách riêng) */
  visualStyle?: ArtStyle;
  productImage?: string;
  /** Ảnh sản phẩm đã tách nền RGBA trong suốt (tự sinh bởi pipeline/prepare_product.py) */
  productCutout?: string;
  /** Tỉ lệ ngang/dọc thực tế (width / height) của ảnh tách nền sản phẩm để bàn tay Edge-Wrap kẹp đúng rìa vật */
  productAspect?: number;
  /** màu thân và màu nhấn của sản phẩm vẽ trong tay nhân vật */
  productColors?: [string, string];
  productName?: string;
  characters: Record<string, CharDef>;
  shots: Shot[];
  captions?: {
    enabled?: boolean;
    maxWords?: number;
    maxChars?: number;
    y?: number;
    highlight?: string;
    style?: 'pill' | 'outline';
  };
  /** Đường dẫn nhạc nền riêng (trong thư mục dự án) hoặc để trống để tự dùng nhạc mặc định */
  music?: string;
  /** Tự động chèn nhạc nền relaxed.mp3 kèm sidechain ducking theo giọng (mặc định true) */
  musicAuto?: boolean;
  /** Tên preset nhạc hệ thống nếu không cung cấp music riêng ('relaxed' | 'upbeat') */
  musicPreset?: 'relaxed' | 'upbeat';
  musicVolume?: number;
  /** Cấu hình poster ảnh bìa TikTok 1080×1920 */
  cover?: CoverSpec;
  /** Tăng tốc hậu kỳ nhẹ cho nhịp TikTok (ví dụ 1.08), mặc định 1.0 */
  speed?: number;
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

export type VideoProps = {
  project: string;
  timeline: Timeline;
  spec: Spec;
  /** Ẩn phụ đề/nhãn phụ khi render frame sạch cho ảnh bìa */
  hideCaptions?: boolean;
};
