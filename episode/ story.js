// Synced Timeline for "Fake Chess Master"
// Exact WAV Duration: 75.18s (1:15.2) -> 2255 frames @ 30fps
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt } from '../engine/motion.js';
import { drawBeanCharacter } from '../engine/card.js';
import { OUTFITS, drawFxCard } from './cast.js';

export const TITLE = 'โม้ว่าเป็น "เซียนหมากรุก" เอาใจพ่อตา... ทั้งที่เดินม้ายังไม่เป็น!';
export const FPS = 30;
export const DURATION = 75.18;
export const TOTAL = 2255;

export const SHOTS = [
  { id: 'hook',             a: 0,    b: 171,  light: 'warmDay' },
  { id: 'boast',            a: 172,  b: 249,  light: 'warmDay' },
  { id: 'clueless',         a: 250,  b: 368,  light: 'comicBlue' },
  { id: 'challenge',        a: 369,  b: 542,  light: 'warmDay' },
  { id: 'ai_cheat',         a: 543,  b: 705,  light: 'underTable' },
  { id: 'master_act',       a: 706,  b: 942,  light: 'warmDay' },
  { id: 'father_praise',    a: 943,  b: 1073, light: 'warmDay' },
  { id: 'battery_dead',     a: 1074, b: 1219, light: 'dangerRed' },
  { id: 'random_move',      a: 1220, b: 1410, light: 'drama' },
  { id: 'silence_5s',       a: 1411, b: 1603, light: 'drama' },
  { id: 'father_surrender', a: 1604, b: 1790, light: 'triumph' },
  { id: 'relief',           a: 1791, b: 1912, light: 'golden' },
  { id: 'twist_whisper',    a: 1913, b: 2254, light: 'golden' },
];

export const LIGHTS = {
  warmDay: {
    sky: '#d9ecff', ground: '#8c6b4f', hemi: 0.95,
    sun: '#fff4de', sunI: 1.45, az: 38, el: 48,
    fog: '#d9ecff', fogNear: 14, fogFar: 42,
    skyTop: '#4a8fe0', skyHor: '#cce2f7',
    sat: 1.12, gain: '#ffffff', lift: '#000000', vig: 0.18,
  },
  comicBlue: {
    sky: '#8bb8e8', ground: '#4a5568', hemi: 0.85,
    sun: '#d8eaff', sunI: 1.15, az: 60, el: 50,
    fog: '#7fa8d4', fogNear: 12, fogFar: 36,
    skyTop: '#2c5385', skyHor: '#8db4db',
    sat: 1.05, gain: '#eef6ff', lift: '#020612', vig: 0.28,
  },
  underTable: {
    sky: '#324869', ground: '#1a202c', hemi: 0.55,
    sun: '#90c8ff', sunI: 0.95, az: -35, el: 28,
    fog: '#1e2c42', fogNear: 8, fogFar: 26,
    skyTop: '#16243a', skyHor: '#2d4666',
    sat: 1.18, gain: '#dff3ff', lift: '#000816', vig: 0.36,
  },
  dangerRed: {
    sky: '#4a2028', ground: '#241418', hemi: 0.55,
    sun: '#ff8a80', sunI: 1.25, az: -20, el: 32,
    fog: '#30141a', fogNear: 8, fogFar: 26,
    skyTop: '#2a0f14', skyHor: '#59202a',
    sat: 1.22, gain: '#ffe5e5', lift: '#140004', vig: 0.42,
  },
  drama: {
    sky: '#8fa5bd', ground: '#444380', hemi: 0.72,
    sun: '#ffe8c2', sunI: 1.55, az: 25, el: 30,
    fog: '#7e90a8', fogNear: 12, fogFar: 36,
    skyTop: '#334866', skyHor: '#95a8bf',
    sat: 1.14, gain: '#fff8eb', lift: '#060612', vig: 0.32,
  },
  triumph: {
    sky: '#ffdfb0', ground: '#6e5a7a', hemi: 1.0,
    sun: '#ffcf7d', sunI: 1.65, az: 45, el: 36,
    fog: '#ffd9a8', fogNear: 14, fogFar: 44,
    skyTop: '#e88b48', skyHor: '#ffe2b8',
    sat: 1.20, gain: '#fff9ed', lift: '#080400', vig: 0.20,
  },
  golden: {
    sky: '#ffc98b', ground: '#444380', hemi: 0.92,
    sun: '#ffb36b', sunI: 1.55, az: -42, el: 22,
    fog: '#f7c594', fogNear: 14, fogFar: 45,
    skyTop: '#5b5a9e', skyHor: '#ffb36b',
    sat: 1.16, gain: '#fff4e6', lift: '#0a0410', vig: 0.22,
  },
};

export const SUMMARY_CARD = {
  startFrame: TOTAL - 42,
  title: 'เซียนหมากรุกกำมะลอ',
  lines: ['1. แอบเปิด AI ใต้โต๊ะจนแบตดับ', '2. พ่อตาเห็นแสงสะท้อนแว่นตั้งแต่ตา 3', '3. แกล้งแพ้เพราะเอ็นดู!'],
};

// Clean 2-4 word viral Thai captions synced to exact WAV pauses
export const SUBTITLES = [
  { a: 0,    b: 38,   text: 'ไปบ้านแฟนครั้งแรก!' },
  { a: 38,   b: 97,   text: 'เห็นกระดานหมากรุกวางกลางบ้าน' },
  { a: 97,   b: 171,  text: 'เลยโม้เอาใจพ่อตาไปว่า...' },
  { a: 172,  b: 249,  text: '"ผมอดีตแชมป์โรงเรียนครับพ่อ!"', highlight: 'แชมป์โรงเรียน', color: 'yellow' },
  { a: 250,  b: 312,  text: 'ทั้งที่เดินม้ายังไม่เป็น!', highlight: 'เดินม้ายังไม่เป็น!', color: 'red' },
  { a: 312,  b: 368,  text: 'กติกายังไม่รู้เลยครับ!' },
  { a: 369,  b: 432,  text: 'พ่อตา ตาเป็นประกาย!', highlight: 'ตาเป็นประกาย!', color: 'yellow' },
  { a: 432,  b: 494,  text: 'รีบตั้งกระดานท้าดวลทันที!' },
  { a: 494,  b: 542,  text: 'งานงอกเลยครับทีนี้!', highlight: 'งานงอก', color: 'red' },
  { a: 543,  b: 642,  text: 'แอบเปิดแอป AI โหดใต้โต๊ะ!', highlight: 'AI โหดใต้โต๊ะ!', color: 'yellow' },
  { a: 642,  b: 705,  text: 'แอบส่องเดินตามทีละตา' },
  { a: 706,  b: 840,  text: 'เก๊กหน้าขรึม ลูบคางแบบปรมาจารย์' },
  { a: 840,  b: 942,  text: 'จนพ่อตาเหงื่อแตก ชมไม่ขาดปาก!', highlight: 'พ่อตาเหงื่อแตก', color: 'yellow' },
  { a: 943,  b: 1073, text: '"โอ้โห... เดินเกมคมมากลูก!"', highlight: 'เดินเกมคมมากลูก!', color: 'yellow' },
  { a: 1074, b: 1138, text: 'พอถึงจังหวะเข้าด้ายเข้าเข็ม...' },
  { a: 1138, b: 1219, text: 'มือถือใต้โต๊ะ แบตหมดดับพรึ่บ!!', highlight: 'แบตหมดดับพรึ่บ!!', color: 'red' },
  { a: 1220, b: 1268, text: 'ผมสติแตกเลยครับ!', highlight: 'สติแตก', color: 'red' },
  { a: 1268, b: 1410, text: 'หลับตาปี๋ หยิบหมากเดินมั่ว 1 ช่อง!' },
  { a: 1411, b: 1532, text: 'พ่อตานั่งเงียบอึ้ง 5 วิเต็ม ๆ...', highlight: 'อึ้ง 5 วิเต็ม ๆ', color: 'yellow' },
  { a: 1532, b: 1603, text: 'ก่อนตบเข่าฉาดแล้วตะโกนว่า...' },
  { a: 1604, b: 1694, text: '"แผนยอมเสียเรือเพื่อล่อขุน!"', highlight: 'ยอมเสียเรือเพื่อล่อขุน!', color: 'yellow' },
  { a: 1694, b: 1790, text: '"โคตรเหนือชั้น! พ่อยอมแพ้!"', highlight: 'พ่อยอมแพ้!', color: 'red' },
  { a: 1791, b: 1912, text: 'รอดตายแล้วโว้ย!!', highlight: 'รอดตายแล้วโว้ย!!', color: 'yellow' },
  { a: 1913, b: 2033, text: 'ตอนกลับบ้าน แฟนแอบกระซิบว่า...' },
  { a: 2033, b: 2145, text: 'พ่อเห็นแสงมือถือสะท้อนแว่นตั้งแต่ตา 3!', highlight: 'สะท้อนแว่นตั้งแต่ตา 3!', color: 'red' },
  { a: 2145, b: 2235, text: 'พ่อแค่แกล้งแพ้เพราะเอ็นดูพี่น่ะ!', highlight: 'แกล้งแพ้เพราะเอ็นดู', color: 'yellow' },
];

export const SFX_CUES = [
  { f: 172,  type: 'ding',      gain: 0.7 },
  { f: 252,  type: 'pop',       gain: 0.7 },
  { f: 370,  type: 'sparkle',   gain: 0.6 },
  { f: 455,  type: 'chessMove', gain: 0.8 },
  { f: 545,  type: 'whoosh',    gain: 0.7 },
  { f: 655,  type: 'chessMove', gain: 0.7 },
  { f: 845,  type: 'sweat',     gain: 0.6 },
  { f: 1138, type: 'powerdown', gain: 0.9 },
  { f: 1345, type: 'chessMove', gain: 1.0 },
  { f: 1415, type: 'clockTick', gain: 0.6 },
  { f: 1455, type: 'clockTick', gain: 0.6 },
  { f: 1495, type: 'clockTick', gain: 0.6 },
  { f: 1555, type: 'slap',      gain: 0.95 },
  { f: 1792, type: 'cheer',     gain: 0.75 },
  { f: 1915, type: 'whoosh',    gain: 0.6 },
  { f: 2035, type: 'sting',     gain: 0.8 },
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S) => LIGHTS[S.light] || LIGHTS.warmDay;

// Camera keyframes per shot (Safe-Zone verified: zero wall clipping, zero blocked faces)
const CAM_KEYS = [
  // Shot 1: Living room wide -> glide toward chessboard
  { f: 0,    pos: [0.0, 2.3, 4.4],   look: [0.0, 1.05, 0.0],  fov: 40 },
  { f: 171,  pos: [-0.3, 1.85, 2.9], look: [0.0, 0.95, 0.0],  fov: 38 },
  // Shot 2: Hero boast MCU
  { f: 172,  pos: [-0.45, 1.65, 2.35], look: [-1.25, 1.45, 0.0], fov: 35, cut: true },
  { f: 249,  pos: [-0.65, 1.62, 2.05], look: [-1.25, 1.48, 0.0], fov: 34, roll: 2.5 },
  // Shot 3: Clueless reaction
  { f: 250,  pos: [-0.95, 1.58, 2.25], look: [-1.35, 1.45, 0.0], fov: 36, cut: true, roll: -3.5 },
  { f: 368,  pos: [-1.10, 1.55, 2.45], look: [-1.35, 1.42, 0.0], fov: 37, roll: -2.0 },
  // Shot 4: Father excited challenge
  { f: 369,  pos: [0.55, 1.68, 2.55],  look: [1.20, 1.42, 0.0],  fov: 36, cut: true },
  { f: 542,  pos: [0.25, 1.62, 2.85],  look: [0.45, 1.20, 0.0],  fov: 38 },
  // Shot 5: Under-table AI smartphone cutaway
  { f: 543,  pos: [-0.25, 0.62, 1.65], look: [-0.95, 0.56, 0.08], fov: 38, cut: true, roll: 3.0 },
  { f: 705,  pos: [-0.55, 0.68, 1.45], look: [-0.88, 0.55, 0.10], fov: 35, roll: 1.5 },
  // Shot 6: Hero stroking chin like grandmaster -> pan to sweating father
  { f: 706,  pos: [-0.55, 1.65, 2.35], look: [-1.25, 1.45, 0.0], fov: 35, cut: true },
  { f: 830,  pos: [0.0, 1.68, 2.75],   look: [0.0, 1.35, 0.0],   fov: 37 },
  { f: 942,  pos: [0.55, 1.65, 2.35],  look: [1.25, 1.45, 0.0],  fov: 35 },
  // Shot 7: Father praise CU
  { f: 943,  pos: [0.60, 1.62, 2.10],  look: [1.28, 1.46, 0.0],  fov: 33, cut: true },
  { f: 1073, pos: [0.70, 1.60, 1.95],  look: [1.28, 1.48, 0.0],  fov: 32, roll: 2.0 },
  // Shot 8: Battery dead under table!
  { f: 1074, pos: [-0.30, 0.64, 1.55], look: [-0.85, 0.52, 0.12], fov: 36, cut: true, roll: -4.0 },
  { f: 1219, pos: [-0.52, 0.60, 1.25], look: [-0.82, 0.48, 0.12], fov: 32, roll: -5.5 },
  // Shot 9: Hero panic random move -> slam rook on board
  { f: 1220, pos: [-0.35, 1.72, 2.45], look: [-0.65, 1.25, 0.0], fov: 38, cut: true, roll: 4.0 },
  { f: 1330, pos: [0.0, 1.48, 1.75],   look: [0.05, 0.92, 0.0],  fov: 34, roll: 0.0 },
  { f: 1410, pos: [0.10, 1.42, 1.60],  look: [0.15, 0.88, -0.05], fov: 33 },
  // Shot 10: Father 5-second stunned silence slow push-in
  { f: 1411, pos: [0.45, 1.62, 2.35],  look: [1.28, 1.45, 0.0],  fov: 35, cut: true },
  { f: 1603, pos: [0.68, 1.58, 1.85],  look: [1.28, 1.48, 0.0],  fov: 30, roll: 3.0 },
  // Shot 11: Father slaps knee & surrenders!
  { f: 1604, pos: [0.40, 1.55, 2.25],  look: [1.25, 1.42, 0.0],  fov: 36, cut: true, roll: -5.0 },
  { f: 1790, pos: [0.25, 1.65, 2.55],  look: [1.15, 1.45, 0.0],  fov: 37, roll: -3.0 },
  // Shot 12: Hero secret victory celebration
  { f: 1791, pos: [-0.55, 1.60, 2.30], look: [-1.25, 1.45, 0.0], fov: 35, cut: true, roll: 2.5 },
  { f: 1912, pos: [-0.70, 1.68, 2.55], look: [-1.20, 1.50, 0.0], fov: 36, roll: 0.0 },
  // Shot 13: Outdoor front porch Golden Hour twist whisper
  { f: 1913, pos: [22.0, 1.62, 3.15],  look: [22.0, 1.38, -0.4], fov: 36, cut: true, flash: 1 },
  { f: 2040, pos: [21.8, 1.58, 2.35],  look: [21.9, 1.42, -0.2], fov: 33, roll: 2.0 },
  { f: 2254, pos: [22.0, 1.78, 3.65],  look: [22.0, 1.38, -0.8], fov: 38, roll: 0.0 },
];

const KICKS = [
  { f: 1138, amp: 0.16, dur: 7 }, // battery dead shock
  { f: 1345, amp: 0.22, dur: 7 }, // rook slam
  { f: 1555, amp: 0.20, dur: 7 }, // father slaps knee
];

export function camAt(f) {
  const c = camFromKeys(CAM_KEYS, f, { kicks: KICKS });
  // Brief 6-frame white flash when jumping outdoors to front porch
  const flash = f >= 1913 && f <= 1919 ? 1 - (f - 1913) / 6 : 0;
  return { ...c, flash, shadowAt: f >= 1913 ? [22, 0, -1] : [0, 0.8, 0] };
}

export function dofAt(f) {
  const S = shotAt(f);
  if (S.id === 'hook') return { focus: 3.4, cinf: 4, near: 0.8 };
  if (S.id === 'ai_cheat' || S.id === 'battery_dead') return { focus: 1.5, cinf: 12, near: 1.0 };
  if (S.id === 'boast' || S.id === 'father_praise' || S.id === 'silence_5s') return { focus: 2.1, cinf: 10, near: 1.0 };
  return { focus: 2.6, cinf: 8, near: 0.9 };
}

export function worldAt(f) {
  const rookMove = M.easeOut(ramp(f, 1300, 1348));
  const slamBurst = ramp(f, 1345, 1378);
  const phoneOn = f >= 543 && f < 1138;
  const phoneDead = f >= 1138 && f <= 1225;
  return { rookMove, slamBurst, phoneOn, phoneDead };
}

export function actorsAt(f) {
  const t = f / FPS;
  const S = shotAt(f);
  const list = [];

  const speakHero = (f < 943 || (f >= 1074 && f < 1604) || (f >= 1791 && f < 2033));
  const speakFather = (f >= 943 && f <= 1073) || (f >= 1604 && f <= 1790);
  const speakGf = f >= 2033 && f <= 2245;

  const mouthHero = speakHero ? (Math.sin(f * 0.75) > 0 ? 0.8 : 0.2) : 0;
  const mouthFather = speakFather ? (Math.sin(f * 0.65) > 0 ? 0.9 : 0.25) : 0;
  const mouthGf = speakGf ? (Math.sin(f * 0.8) > 0 ? 0.75 : 0.2) : 0;

  // ---------- Indoor Shots (1 to 12) ----------
  if (f < 1913) {
    // Hero on left side of chess table
    let hExpr = 'normal', hPose = 'hang', hTilt = 0;
    if (S.id === 'boast') { hExpr = 'smug'; hPose = 'point'; hTilt = 0.06; }
    else if (S.id === 'clueless') { hExpr = 'sweat'; hPose = 'panic'; hTilt = -0.08; }
    else if (S.id === 'challenge') { hExpr = 'shock'; hPose = 'panic'; }
    else if (S.id === 'ai_cheat') { hExpr = 'smug'; hPose = 'holdPhone'; }
    else if (S.id === 'master_act' || S.id === 'father_praise') { hExpr = 'smug'; hPose = 'think'; }
    else if (S.id === 'battery_dead' || S.id === 'random_move') { hExpr = 'shock'; hPose = 'panic'; hTilt = Math.sin(f * 0.9) * 0.1; }
    else if (S.id === 'silence_5s') { hExpr = 'sweat'; hPose = 'hang'; }
    else if (S.id === 'relief') { hExpr = 'laugh'; hPose = 'cheer'; }

    const hi = idle(f, 1);
    const hBlink = blinkAt(f, 1);
    const hOutfit = { ...OUTFITS.hero, glassesGlint: f >= 543 && f < 1138 };

    list.push({
      key: `hero_${hExpr}_${hPose}_${hBlink ? 1 : 0}_${Math.round(mouthHero * 2)}_${hOutfit.glassesGlint ? 1 : 0}`,
      x: -1.32, y: 0.02 + hi.y * 0.04, z: 0.0, s: 1.0,
      roll: hTilt + hi.r * 0.03,
      draw: (ctx) => drawBeanCharacter(ctx, hOutfit, { expr: hExpr, pose: hPose, blink: hBlink, mouthOpen: mouthHero }),
    });

    // Father-in-law on right side of chess table
    let fExpr = 'normal', fPose = 'hang', fTilt = 0;
    if (S.id === 'challenge') { fExpr = 'sparkle'; fPose = 'point'; }
    else if (S.id === 'master_act') { fExpr = 'sweat'; fPose = 'think'; }
    else if (S.id === 'father_praise') { fExpr = 'sparkle'; fPose = 'point'; }
    else if (S.id === 'silence_5s') { fExpr = 'shock'; fPose = 'think'; }
    else if (S.id === 'father_surrender') { fExpr = 'sparkle'; fPose = 'slapKnee'; fTilt = -0.06; }

    const fi = idle(f, 2);
    const fBlink = blinkAt(f, 2);
    list.push({
      key: `father_${fExpr}_${fPose}_${fBlink ? 1 : 0}_${Math.round(mouthFather * 2)}`,
      x: 1.32, y: 0.02 + fi.y * 0.04, z: 0.0, s: 1.06, flip: true,
      roll: fTilt + fi.r * 0.025,
      draw: (ctx) => drawBeanCharacter(ctx, OUTFITS.father, { expr: fExpr, pose: fPose, blink: fBlink, mouthOpen: mouthFather }),
    });

    // Contextual 2D FX Cards
    if (S.id === 'clueless') {
      list.push({
        key: `fx_q_${Math.floor(f / 2)}`,
        x: -1.35, y: 1.95, z: 0.15, s: 0.55, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'question_knight', { t }),
      });
    } else if (S.id === 'ai_cheat') {
      list.push({
        key: `fx_ai_${Math.floor(f / 3)}`,
        x: -0.78, y: 0.15, z: 0.45, s: 0.48, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'ai_phone', { t }),
      });
    } else if (S.id === 'battery_dead') {
      list.push({
        key: `fx_dead_${Math.floor(f / 2)}`,
        x: -0.78, y: 0.15, z: 0.45, s: 0.50, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'battery_dead', { t }),
      });
    } else if (S.id === 'master_act' && f > 820) {
      list.push({
        key: `fx_sweat_${Math.floor(f / 2)}`,
        x: 1.08, y: 1.65, z: 0.18, s: 0.35, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'sweat', { t }),
      });
    } else if (S.id === 'challenge' || S.id === 'father_surrender') {
      list.push({
        key: `fx_spark_${Math.floor(f / 2)}`,
        x: 1.05, y: 1.85, z: 0.15, s: 0.38, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'sparkle', { t }),
      });
    }
  } else {
    // ---------- Shot 13: Outdoor Porch Twist Ending (x ~ 22) ----------
    const hi = idle(f, 1), gi = idle(f, 3), fi = idle(f, 2);
    const hExpr = f > 2040 ? 'blush' : 'laugh';
    const hPose = f > 2040 ? 'panic' : 'wave';

    list.push({
      key: `hero_end_${hExpr}_${hPose}_${blinkAt(f, 1) ? 1 : 0}`,
      x: 21.55, y: 0.02 + hi.y * 0.04, z: 0.0, s: 1.0,
      draw: (ctx) => drawBeanCharacter(ctx, OUTFITS.hero, { expr: hExpr, pose: hPose, blink: blinkAt(f, 1), mouthOpen: 0 }),
    });

    list.push({
      key: `gf_end_${blinkAt(f, 3) ? 1 : 0}_${Math.round(mouthGf * 2)}`,
      x: 22.35, y: 0.02 + gi.y * 0.04, z: 0.15, s: 0.96, flip: true,
      draw: (ctx) => drawBeanCharacter(ctx, OUTFITS.girlfriend, { expr: 'laugh', pose: 'wave', blink: blinkAt(f, 3), mouthOpen: mouthGf }),
    });

    // Father-in-law smiling warmly at doorway in background
    list.push({
      key: `father_end_${blinkAt(f, 2) ? 1 : 0}`,
      x: 22.0, y: 0.25 + fi.y * 0.03, z: -1.75, s: 1.02,
      draw: (ctx) => drawBeanCharacter(ctx, OUTFITS.father, { expr: 'laugh', pose: 'cross', blink: blinkAt(f, 2), mouthOpen: 0 }),
    });

    // Comic glasses reflection glint when girlfriend mentions turn 3
    if (f >= 2033 && f <= 2160) {
      list.push({
        key: `fx_glint_${Math.floor(f / 2)}`,
        x: 21.55, y: 1.75, z: 0.25, s: 0.45, blob: false, shadow: false,
        draw: (ctx) => drawFxCard(ctx, 'glasses_glint', { t }),
      });
    }
  }

  return list;
}
