// Synced Story Module for "Fake Chess Master" (1:15.2 / 75.18s / 2255 frames @ 30fps)
// 100% matched to engine/renderer.js (setup/update) + engine/card.js + engine/motion.js
import * as THREE from 'three';
import { M, ramp, camFromKeys, applyCam, idle, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS, drawFxCard } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'โม้ว่าเป็น "เซียนหมากรุก" เอาใจพ่อตา... ทั้งที่เดินม้ายังไม่เป็น!';
export const slug = 'fake-chess-master';
export const fps = 30;
export const durationSec = 75.18;
export const totalFrames = 2255;
export const background = '#cce2f7';

export const shots = [
  { id: 'hook',             name: 'Shot 1: บ้านแฟน & กระดานหมากรุก', start: 0,    end: 171,  light: 'warmDay' },
  { id: 'boast',            name: 'Shot 2: โม้เป็นแชมป์โรงเรียน',     start: 172,  end: 249,  light: 'warmDay' },
  { id: 'clueless',         name: 'Shot 3: เดินม้ายังไม่เป็น!',       start: 250,  end: 368,  light: 'comicBlue' },
  { id: 'challenge',        name: 'Shot 4: พ่อตาท้าดวลทันที',         start: 369,  end: 542,  light: 'warmDay' },
  { id: 'ai_cheat',         name: 'Shot 5: แอบเปิด AI ใต้โต๊ะ',       start: 543,  end: 705,  light: 'underTable' },
  { id: 'master_act',       name: 'Shot 6: เก๊กขรึมลูบคาง',           start: 706,  end: 942,  light: 'warmDay' },
  { id: 'father_praise',    name: 'Shot 7: พ่อตาชมไม่ขาดปาก',         start: 943,  end: 1073, light: 'warmDay' },
  { id: 'battery_dead',     name: 'Shot 8: แบตหมดดับพรึ่บ!',          start: 1074, end: 1219, light: 'dangerRed' },
  { id: 'random_move',      name: 'Shot 9: หลับตาเดินมั่ว 1 ช่อง',    start: 1220, end: 1410, light: 'drama' },
  { id: 'silence_5s',       name: 'Shot 10: พ่อตาอึ้ง 5 วิเต็ม',      start: 1411, end: 1603, light: 'drama' },
  { id: 'father_surrender', name: 'Shot 11: พ่อยอมแพ้!',              start: 1604, end: 1790, light: 'triumph' },
  { id: 'relief',           name: 'Shot 12: รอดตายแล้วโว้ย!',         start: 1791, end: 1912, light: 'golden' },
  { id: 'twist_whisper',    name: 'Shot 13: เฉลยหักมุมหน้าบ้าน',      start: 1913, end: 2254, light: 'golden' },
];

// Clean 2-4 word viral Thai captions with [y]...[/y] & [r]...[/r] inline highlight tags
export const subtitles = [
  { start: 0,    end: 38,   text: 'ไปบ้านแฟนครั้งแรก!' },
  { start: 38,   end: 97,   text: 'เห็นกระดานหมากรุกวางกลางบ้าน' },
  { start: 97,   end: 171,  text: 'เลยโม้เอาใจพ่อตาไปว่า...' },
  { start: 172,  end: 249,  text: '"ผมอดีต[y]แชมป์โรงเรียน[/y]ครับพ่อ!"' },
  { start: 250,  end: 312,  text: 'ทั้งที่[r]เดินม้ายังไม่เป็น![/r]' },
  { start: 312,  end: 368,  text: 'กติกายังไม่รู้เลยครับ!' },
  { start: 369,  end: 432,  text: 'พ่อตา [y]ตาเป็นประกาย![/y]' },
  { start: 432,  end: 494,  text: 'รีบตั้งกระดานท้าดวลทันที!' },
  { start: 494,  end: 542,  text: '[r]งานงอก[/r]เลยครับทีนี้!' },
  { start: 543,  end: 642,  text: 'แอบเปิดแอป [y]AI โหดใต้โต๊ะ![/y]' },
  { start: 642,  end: 705,  text: 'แอบส่องเดินตามทีละตา' },
  { start: 706,  end: 840,  text: 'เก๊กหน้าขรึม ลูบคางแบบปรมาจารย์' },
  { start: 840,  end: 942,  text: 'จน[y]พ่อตาเหงื่อแตก[/y] ชมไม่ขาดปาก!' },
  { start: 943,  end: 1073, text: '"โอ้โห... [y]เดินเกมคมมากลูก![/y]"' },
  { start: 1074, end: 1138, text: 'พอถึงจังหวะเข้าด้ายเข้าเข็ม...' },
  { start: 1138, end: 1219, text: 'มือถือใต้โต๊ะ [r]แบตหมดดับพรึ่บ!![/r]' },
  { start: 1220, end: 1268, text: 'ผม[r]สติแตก[/r]เลยครับ!' },
  { start: 1268, end: 1410, text: 'หลับตาปี๋ หยิบหมากเดินมั่ว 1 ช่อง!' },
  { start: 1411, end: 1532, text: 'พ่อตานั่งเงียบ[y]อึ้ง 5 วิเต็ม ๆ...[/y]' },
  { start: 1532, end: 1603, text: 'ก่อนตบเข่าฉาดแล้วตะโกนว่า...' },
  { start: 1604, end: 1694, text: '"แผน[y]ยอมเสียเรือเพื่อล่อขุน![/y]"' },
  { start: 1694, end: 1790, text: '"โคตรเหนือชั้น! [r]พ่อยอมแพ้![/r]"' },
  { start: 1791, end: 1912, text: '[y]รอดตายแล้วโว้ย!![/y]' },
  { start: 1913, end: 2033, text: 'ตอนกลับบ้าน แฟนแอบกระซิบว่า...' },
  { start: 2033, end: 2145, text: 'พ่อเห็นแสงมือถือ[r]สะท้อนแว่นตั้งแต่ตา 3![/r]' },
  { start: 2145, end: 2210, text: 'พ่อแค่[y]แกล้งแพ้เพราะเอ็นดู[/y]พี่น่ะ!' },
];

export const summaryCard = {
  durationSec: 1.5,
  badge: 'สรุปหักมุมสองชั้น',
  title: 'เซียนหมากรุกกำมะลอ',
  subtitle: 'แผนโม้เอาใจพ่อตา... เกือบขิตแต่รอด!',
  bullets: [
    '1. แอบเปิด AI ใต้โต๊ะจนแบตหมดดับพรึ่บ',
    '2. พ่อตาเห็นแสงสะท้อนแว่นตั้งแต่ตาที่ 3',
    '3. แกล้งยอมแพ้เพราะเอ็นดูที่พยายามลน!',
  ],
  cta: 'เคยโม้เอาใจพ่อตาไหม? คอมเมนต์เล่าหน่อย!',
  accent: '#FFE047',
};

export const audioCues = {
  bgm: { tempo: 114, style: 'comedy' },
  sfx: [
    { time: 172 / 30,  type: 'ding',      gain: 0.7 },
    { time: 252 / 30,  type: 'pop',       gain: 0.7 },
    { time: 455 / 30,  type: 'chessMove', gain: 0.8 },
    { time: 545 / 30,  type: 'whoosh',    gain: 0.7 },
    { time: 655 / 30,  type: 'chessMove', gain: 0.7 },
    { time: 845 / 30,  type: 'sweat',     gain: 0.6 },
    { time: 1138 / 30, type: 'powerdown', gain: 0.9 },
    { time: 1345 / 30, type: 'chessMove', gain: 1.0 },
    { time: 1415 / 30, type: 'clockTick', gain: 0.6 },
    { time: 1455 / 30, type: 'clockTick', gain: 0.6 },
    { time: 1495 / 30, type: 'clockTick', gain: 0.6 },
    { time: 1555 / 30, type: 'slap',      gain: 0.95 },
    { time: 1792 / 30, type: 'cheer',     gain: 0.75 },
    { time: 1915 / 30, type: 'whoosh',    gain: 0.6 },
    { time: 2035 / 30, type: 'sting',     gain: 0.8 },
  ],
};

const LIGHT_PRESETS = {
  warmDay:    { sky: '#d9ecff', ground: '#8c6b4f', hemi: 0.95, sun: '#fff4de', sunI: 1.45, top: '#4a8fe0', hor: '#cce2f7', fog: '#cce2f7', sat: 1.12, gain: 1.04, lift: 0.004, vig: 0.22 },
  comicBlue:  { sky: '#8bb8e8', ground: '#4a5568', hemi: 0.85, sun: '#d8eaff', sunI: 1.15, top: '#2c5385', hor: '#8db4db', fog: '#8db4db', sat: 1.06, gain: 1.00, lift: 0.002, vig: 0.30 },
  underTable: { sky: '#324869', ground: '#1a202c', hemi: 0.55, sun: '#90c8ff', sunI: 0.95, top: '#16243a', hor: '#2d4666', fog: '#1e2c42', sat: 1.18, gain: 0.96, lift: 0.000, vig: 0.38 },
  dangerRed:  { sky: '#4a2028', ground: '#241418', hemi: 0.55, sun: '#ff8a80', sunI: 1.25, top: '#2a0f14', hor: '#59202a', fog: '#30141a', sat: 1.22, gain: 1.02, lift: 0.005, vig: 0.42 },
  drama:      { sky: '#8fa5bd', ground: '#444380', hemi: 0.75, sun: '#ffe8c2', sunI: 1.50, top: '#334866', hor: '#95a8bf', fog: '#7e90a8', sat: 1.14, gain: 1.02, lift: 0.002, vig: 0.32 },
  triumph:    { sky: '#ffdfb0', ground: '#6e5a7a', hemi: 1.00, sun: '#ffcf7d', sunI: 1.65, top: '#e88b48', hor: '#ffe2b8', fog: '#ffd9a8', sat: 1.20, gain: 1.08, lift: 0.006, vig: 0.20 },
  golden:     { sky: '#ffc98b', ground: '#444380', hemi: 0.92, sun: '#ffb36b', sunI: 1.55, top: '#5b5a9e', hor: '#ffb36b', fog: '#f7c594', sat: 1.16, gain: 1.06, lift: 0.004, vig: 0.22 },
};

// Camera keyframes (roll in radians)
const CAM_KEYS = [
  { f: 0,    pos: [0.0, 2.3, 4.4],     look: [0.0, 1.05, 0.0],    fov: 40, roll: 0 },
  { f: 171,  pos: [-0.3, 1.85, 2.9],   look: [0.0, 0.95, 0.0],    fov: 38, roll: 0 },
  { f: 172,  pos: [-0.45, 1.65, 2.35], look: [-1.25, 1.38, 0.0],  fov: 35, roll: 0, cut: true },
  { f: 249,  pos: [-0.65, 1.62, 2.05], look: [-1.25, 1.40, 0.0],  fov: 34, roll: 2.5 * DEG },
  { f: 250,  pos: [-0.95, 1.58, 2.25], look: [-1.35, 1.38, 0.0],  fov: 36, roll: -3.5 * DEG, cut: true },
  { f: 368,  pos: [-1.10, 1.55, 2.45], look: [-1.35, 1.35, 0.0],  fov: 37, roll: -2.0 * DEG },
  { f: 369,  pos: [0.55, 1.68, 2.55],  look: [1.20, 1.38, 0.0],   fov: 36, roll: 0, cut: true },
  { f: 542,  pos: [0.25, 1.62, 2.85],  look: [0.45, 1.20, 0.0],   fov: 38, roll: 0 },
  { f: 543,  pos: [-0.25, 0.68, 1.75], look: [-0.90, 0.56, 0.08], fov: 38, roll: 3.0 * DEG, cut: true },
  { f: 705,  pos: [-0.55, 0.72, 1.55], look: [-0.85, 0.55, 0.10], fov: 35, roll: 1.5 * DEG },
  { f: 706,  pos: [-0.55, 1.65, 2.35], look: [-1.25, 1.38, 0.0],  fov: 35, roll: 0, cut: true },
  { f: 830,  pos: [0.0, 1.68, 2.75],   look: [0.0, 1.30, 0.0],    fov: 37, roll: 0 },
  { f: 942,  pos: [0.55, 1.65, 2.35],  look: [1.25, 1.38, 0.0],   fov: 35, roll: 0 },
  { f: 943,  pos: [0.60, 1.62, 2.15],  look: [1.28, 1.40, 0.0],   fov: 33, roll: 0, cut: true },
  { f: 1073, pos: [0.70, 1.60, 1.98],  look: [1.28, 1.42, 0.0],   fov: 32, roll: 2.0 * DEG },
  { f: 1074, pos: [-0.30, 0.68, 1.65], look: [-0.85, 0.52, 0.12], fov: 36, roll: -4.0 * DEG, cut: true },
  { f: 1219, pos: [-0.52, 0.64, 1.35], look: [-0.82, 0.48, 0.12], fov: 32, roll: -5.5 * DEG },
  { f: 1220, pos: [-0.35, 1.72, 2.45], look: [-0.65, 1.25, 0.0],  fov: 38, roll: 4.0 * DEG, cut: true },
  { f: 1330, pos: [0.0, 1.48, 1.75],   look: [0.05, 0.92, 0.0],   fov: 34, roll: 0 },
  { f: 1410, pos: [0.10, 1.42, 1.60],  look: [0.15, 0.88, -0.05], fov: 33, roll: 0 },
  { f: 1411, pos: [0.45, 1.62, 2.35],  look: [1.28, 1.38, 0.0],   fov: 35, roll: 0, cut: true },
  { f: 1603, pos: [0.68, 1.58, 1.85],  look: [1.28, 1.42, 0.0],   fov: 30, roll: 3.0 * DEG },
  { f: 1604, pos: [0.40, 1.55, 2.25],  look: [1.25, 1.38, 0.0],   fov: 36, roll: -5.0 * DEG, cut: true },
  { f: 1790, pos: [0.25, 1.65, 2.55],  look: [1.15, 1.40, 0.0],   fov: 37, roll: -3.0 * DEG },
  { f: 1791, pos: [-0.55, 1.60, 2.30], look: [-1.25, 1.38, 0.0],  fov: 35, roll: 2.5 * DEG, cut: true },
  { f: 1912, pos: [-0.70, 1.68, 2.55], look: [-1.20, 1.42, 0.0],  fov: 36, roll: 0 },
  { f: 1913, pos: [22.0, 1.62, 3.15],  look: [22.0, 1.32, -0.4],  fov: 36, roll: 0, cut: true },
  { f: 2040, pos: [21.8, 1.58, 2.35],  look: [21.9, 1.36, -0.2],  fov: 33, roll: 2.0 * DEG },
  { f: 2254, pos: [22.0, 1.78, 3.65],  look: [22.0, 1.32, -0.8],  fov: 38, roll: 0 },
];

const KICKS = [
  { f: 1138, amp: 1.0 },
  { f: 1345, amp: 1.2 },
  { f: 1555, amp: 1.1 },
];

let worldRefs = null;
let heroCard = null;
let fatherCard = null;
let gfCard = null;
let fxCard = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = buildWorld(scene);
  scene.fog = new THREE.Fog('#cce2f7', 12, 42);

  heroCard = new Card({ outfit: OUTFITS.hero, height: 1.76 });
  fatherCard = new Card({ outfit: OUTFITS.father, height: 1.84 });
  gfCard = new Card({ outfit: OUTFITS.girlfriend, height: 1.68 });
  fxCard = new Card({ outfit: {}, height: 1.05, shadowScale: 0, drawer: drawFxCard });
  fxCard.shadowMesh.visible = false;
  fxCard.mesh.castShadow = false;

  scene.add(heroCard.group);
  scene.add(fatherCard.group);
  scene.add(gfCard.group);
  scene.add(fxCard.group);
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHT_PRESETS[S.light] || LIGHT_PRESETS.warmDay;

  // Apply lighting & fog
  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;
    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.skyUniforms.uTop.value.set(L.top);
    worldRefs.skyUniforms.uHor.value.set(L.hor);
    const focusX = frame >= 1913 ? 22 : 0;
    worldRefs.sun.position.set(focusX + 8, 12, 8);
    worldRefs.sun.target.position.set(focusX, 0.8, 0);
    worldRefs.sun.target.updateMatrixWorld();
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  // Camera
  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS });
  applyCam(camera, camState);

  // World animations
  const W = {
    rookMove: M.easeOut(ramp(frame, 1300, 1348)),
    slamBurst: ramp(frame, 1345, 1378),
    phoneOn: frame >= 543 && frame < 1138,
    phoneDead: frame >= 1138 && frame <= 1225,
  };
  updateWorld(worldRefs, W, frame, camera);

  // Speaker lip-sync routing
  const isFatherTalk = (frame >= 943 && frame <= 1073) || (frame >= 1604 && frame <= 1790);
  const isGfTalk = frame >= 2033 && frame <= 2245;
  const isHeroTalk = !isFatherTalk && !isGfTalk;
  const liveMouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.75 : 0.15);

  const hi = idle(frame, 1);
  const fi = idle(frame, 2);
  const gi = idle(frame, 3);

  // Update Characters
  if (frame < 1913) {
    // Indoor living room
    gfCard.group.visible = false;
    heroCard.group.visible = true;
    fatherCard.group.visible = true;

    let hExpr = 'normal', hPose = 'hang';
    if (S.id === 'boast') { hExpr = 'smug'; hPose = 'point'; }
    else if (S.id === 'clueless') { hExpr = 'sweat'; hPose = 'panic'; }
    else if (S.id === 'challenge') { hExpr = 'shock'; hPose = 'panic'; }
    else if (S.id === 'ai_cheat') { hExpr = 'smug'; hPose = 'holdPhone'; }
    else if (S.id === 'master_act' || S.id === 'father_praise') { hExpr = 'smug'; hPose = 'think'; }
    else if (S.id === 'battery_dead' || S.id === 'random_move') { hExpr = 'shock'; hPose = 'panic'; }
    else if (S.id === 'silence_5s') { hExpr = 'sweat'; hPose = 'hang'; }
    else if (S.id === 'relief') { hExpr = 'laugh'; hPose = 'cheer'; }

    heroCard.update(camera, {
      pos: [-1.32, 0, 0],
      expr: hExpr,
      pose: hPose,
      facing: 1,
      blink: blinkAt(frame, 1),
      mouthOpen: isHeroTalk ? liveMouth : 0,
      phase: frame * 0.25,
      ...hi,
    });

    let fExpr = 'normal', fPose = 'hang';
    if (S.id === 'challenge') { fExpr = 'sparkle'; fPose = 'point'; }
    else if (S.id === 'master_act') { fExpr = 'sweat'; fPose = 'think'; }
    else if (S.id === 'father_praise') { fExpr = 'sparkle'; fPose = 'point'; }
    else if (S.id === 'silence_5s') { fExpr = 'shock'; fPose = 'think'; }
    else if (S.id === 'father_surrender') { fExpr = 'sparkle'; fPose = 'slapKnee'; }

    fatherCard.update(camera, {
      pos: [1.32, 0, 0],
      expr: fExpr,
      pose: fPose,
      facing: -1,
      blink: blinkAt(frame, 2),
      mouthOpen: isFatherTalk ? liveMouth : 0,
      phase: frame * 0.25,
      ...fi,
    });

    // Floating 2D FX Card
    let fxType = 'none', fxPos = [0, 0, 0];
    if (S.id === 'clueless') { fxType = 'question_knight'; fxPos = [-1.35, 1.55, 0.22]; }
    else if (S.id === 'ai_cheat') { fxType = 'ai_phone'; fxPos = [-0.75, 0.25, 0.45]; }
    else if (S.id === 'battery_dead') { fxType = 'battery_dead'; fxPos = [-0.75, 0.25, 0.45]; }
    else if (S.id === 'challenge' || S.id === 'father_surrender') { fxType = 'sparkle'; fxPos = [1.05, 1.55, 0.20]; }

    fxCard.group.visible = fxType !== 'none';
    if (fxType !== 'none') {
      fxCard.update(camera, {
        pos: fxPos,
        fxType,
        phase: frame * 0.2,
        customKey: `${fxType}_${Math.floor(frame / 2)}`,
      });
    }
  } else {
    // Outdoor front porch twist ending
    heroCard.group.visible = true;
    fatherCard.group.visible = true;
    gfCard.group.visible = true;

    heroCard.update(camera, {
      pos: [21.55, 0, 0],
      expr: frame > 2040 ? 'blush' : 'laugh',
      pose: frame > 2040 ? 'panic' : 'wave',
      facing: 1,
      blink: blinkAt(frame, 1),
      mouthOpen: isHeroTalk ? liveMouth : 0,
      phase: frame * 0.25,
      ...hi,
    });

    gfCard.update(camera, {
      pos: [22.35, 0, 0.15],
      expr: 'laugh',
      pose: 'wave',
      facing: -1,
      blink: blinkAt(frame, 3),
      mouthOpen: isGfTalk ? liveMouth : 0,
      phase: frame * 0.25,
      ...gi,
    });

    fatherCard.update(camera, {
      pos: [22.0, 0.25, -1.75],
      expr: 'laugh',
      pose: 'cross',
      facing: 1,
      blink: blinkAt(frame, 2),
      mouthOpen: 0,
      phase: frame * 0.25,
      ...fi,
    });

    const showGlint = frame >= 2033 && frame <= 2160;
    fxCard.group.visible = showGlint;
    if (showGlint) {
      fxCard.update(camera, {
        pos: [21.55, 1.50, 0.25],
        fxType: 'glasses_glint',
        phase: frame * 0.2,
        customKey: `glint_${Math.floor(frame / 2)}`,
      });
    }
  }

  // Per-frame 4-pass look parameters returned to engine/renderer.js
  const flash = frame >= 1913 && frame <= 1919 ? 1 - (frame - 1913) / 6 : 0;
  let focus = 2.6, cinf = 5.0;
  if (S.id === 'hook') { focus = 3.5; cinf = 3.0; }
  else if (S.id === 'ai_cheat' || S.id === 'battery_dead') { focus = 1.6; cinf = 9.0; }
  else if (S.id === 'boast' || S.id === 'father_praise' || S.id === 'silence_5s') { focus = 2.1; cinf = 8.0; }

  return {
    inkStrength: 0.92,
    inkRadius: 1.5,
    saturation: L.sat,
    gain: L.gain,
    lift: L.lift,
    vignette: L.vig,
    flash,
    focus,
    cinf,
  };
}

export const story = {
  title,
  slug,
  fps,
  durationSec,
  totalFrames,
  background,
  shots,
  subtitles,
  summaryCard,
  audioCues,
  setup,
  update,
};

export default story;
