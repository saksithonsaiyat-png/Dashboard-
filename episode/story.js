// Synced V8 Ricks-Style Short: "The Walkie-Talkie Death Ray (20 Fenchurch Street)"
// Exact Audio Duration: 67.81s (1:07.81) -> 2,034 frames @ 30 fps | 25 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt, walk } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ตึกหรูกลางลอนดอนที่ "หลอมรถยนต์" เหมือนลำแสงเลเซอร์!';
export const slug = 'walkie-talkie-death-ray-v8';
export const fps = 30;
export const durationSec = 67.81;
export const totalFrames = 2034;
export const background = '#1862d6';

// 25 Fast-Paced Shots (average 2.7s/shot — zero dead/stagnant frames!)
export const shots = [
  { id: 's01_hook_car',   name: '01: รถหรูจอดหน้าตึก 2 ชม.',     start: 0,    end: 115,  light: 'scorchDay' },
  { id: 's02_hook_melt',  name: '02: ละลายเหมือนโดนเลเซอร์!',     start: 116,  end: 221,  light: 'scorchDay' },
  { id: 's03_year_2013',  name: '03: ลอนดอน ปี 2013',            start: 222,  end: 278,  light: 'brightLondon' },
  { id: 's04_car_park',   name: '04: มาร์ตินขับ Jaguar จอด',     start: 279,  end: 345,  light: 'brightLondon' },
  { id: 's05_walk_away',  name: '05: เดินไปคุยธุระตามปกติ',       start: 346,  end: 394,  light: 'brightLondon' },
  { id: 's06_shock_face', name: '06: กลับมาช็อกตาค้าง!',          start: 395,  end: 473,  light: 'scorchDay' },
  { id: 's07_melt_mirr',  name: '07: กระจกย้อยเหมือนชีสละลาย',    start: 474,  end: 557,  light: 'scorchDay' },
  { id: 's08_warp_hood',  name: '08: ตัวถังบิดเบี้ยวเป็นคลื่น',    start: 558,  end: 607,  light: 'scorchDay' },
  { id: 's09_burn_smoke', name: '09: กลิ่นพลาสติกไหม้คลุ้ง',      start: 608,  end: 676,  light: 'scorchDay' },
  { id: 's10_arson_crowd',name: '10: ชาวบ้านนึกว่าโดนวางเพลิง',   start: 677,  end: 754,  light: 'scorchDay' },
  { id: 's11_pan_down',   name: '11: นักข่าววางกระทะบนฟุตบาท',    start: 755,  end: 866,  light: 'scorchDay' },
  { id: 's12_egg_crack',  name: '12: ตอกไข่ลงกระทะ!',             start: 867,  end: 913,  light: 'scorchDay' },
  { id: 's13_egg_cooked', name: '13: ไข่สุกจนกินได้จริง ๆ!',      start: 914,  end: 1016, light: 'scorchDay' },
  { id: 's14_mat_burn',   name: '14: พรมหน้าร้านไหม้เป็นรู!',      start: 1017, end: 1110, light: 'scorchDay' },
  { id: 's15_close_road', name: '15: แตกตื่นรีบปิดถนน!',           start: 1111, end: 1195, light: 'scorchDay' },
  { id: 's16_not_alien',  name: '16: ไม่ใช่เอเลี่ยนหรือเลเซอร์',   start: 1196, end: 1290, light: 'dramaticSun' },
  { id: 's17_tower_rev',  name: '17: ตึกกระจกหรูสูง 37 ชั้น!',     start: 1291, end: 1407, light: 'dramaticSun' },
  { id: 's18_cut_curve',  name: '18: ผ่าครึ่งผนังกระจกเว้าโค้ง',   start: 1408, end: 1513, light: 'cutawayDark' },
  { id: 's19_sun_beams',  name: '19: แดดชนกระจกหลายพันบาน',       start: 1514, end: 1579, light: 'cutawayDark' },
  { id: 's20_mag_glass',  name: '20: กลายเป็นแว่นขยายยักษ์!',      start: 1580, end: 1643, light: 'cutawayDark' },
  { id: 's21_focus_beam', name: '21: รวมลำแสงยิงลงจุดเดียว',      start: 1644, end: 1718, light: 'cutawayDark' },
  { id: 's22_temp_100c',  name: '22: อุณหภูมิทะลุ 100°C!',         start: 1719, end: 1793, light: 'cutawayHot' },
  { id: 's23_pay_repair', name: '23: เจ้าของตึกควักจ่ายค่าซ่อม',   start: 1794, end: 1895, light: 'brightLondon' },
  { id: 's24_sunshade',   name: '24: ติดแผงกันแดดครอบทั้งตึก',    start: 1896, end: 1965, light: 'brightLondon' },
  { id: 's25_peace_end',  name: '25: ปิดลำแสงมรณะถาวร!',          start: 1966, end: 2033, light: 'coolCalm' },
];

// Kinetic Word-by-Word Thai Subtitles (Ricks-Style Punchy Pop synced to audio pauses!)
export const subtitles = [
  { start: 0,    end: 115,  words: ['จอดรถหรู', 'หน้าตึกใหม่', 'กลางลอนดอน', 'แค่ [y]2 ชั่วโมง[/y]'] },
  { start: 116,  end: 221,  words: ['กลับมาอีกที...', 'รถทั้งคัน', '[r]ละลายเป็นน้ำ[/r]', 'เหมือนโดน[r]เลเซอร์![/r]'] },
  { start: 222,  end: 278,  words: ['เรื่องเกิดขึ้น', 'ในปี [y]2013[/y]'] },
  { start: 279,  end: 394,  words: ['มาร์ตินขับ [y]Jaguar[/y]', 'มาจอดริมถนน', 'แล้วเดินไปคุยธุระ'] },
  { start: 395,  end: 473,  words: ['พอเดินกลับมา', 'เขาก็ต้อง', '[r]ช็อกตาค้าง![/r]'] },
  { start: 474,  end: 557,  words: ['กระจกมองข้าง', 'ห้อยย้อยลงมา', 'เหมือน[y]ชีสละลาย![/y]'] },
  { start: 558,  end: 607,  words: ['ตัวถังรถ', '[r]บิดเบี้ยวเป็นคลื่น[/r]'] },
  { start: 608,  end: 676,  words: ['กลิ่นพลาสติกไหม้', 'คลุ้งไปทั่วรถ!'] },
  { start: 677,  end: 754,  words: ['ตอนแรกทุกคนนึกว่า', 'มีคนแอบมา[r]วางเพลิง![/r]'] },
  { start: 755,  end: 866,  words: ['จนนักข่าวคนหนึ่ง', 'ถือ[y]กระทะ[/y]มาวาง', 'บนฟุตบาทจุดเดิม'] },
  { start: 867,  end: 913,  words: ['แล้วตอก[y]ไข่[/y]', 'ใส่ลงไป!'] },
  { start: 914,  end: 1016, words: ['ไม่กี่นาที...', '[g]ไข่สุกจนกินได้จริง ๆ![/g]'] },
  { start: 1017, end: 1110, words: ['ชาวบ้านแตกตื่น!', 'พรมหน้าร้าน[r]ไหม้เป็นรู![/r]'] },
  { start: 1111, end: 1195, words: ['ประตูไม้ควันขึ้น', 'จนต้องรีบ[r]ปิดถนน![/r]'] },
  { start: 1196, end: 1290, words: ['ที่แท้ตัวการ', 'ไม่ใช่เอเลี่ยน', 'หรือปืนเลเซอร์'] },
  { start: 1291, end: 1407, words: ['แต่คือ[y]ตึกกระจกหรู[/y]', 'สูง [y]37 ชั้น[/y]', 'ฝั่งตรงข้ามนั่นเอง!'] },
  { start: 1408, end: 1513, words: ['ด้านหน้าตึก', 'ออกแบบให้', '[y]เว้าโค้งลงมา[/y]'] },
  { start: 1514, end: 1579, words: ['พอแดดส่องกระทบ', 'กระจกหลายพันบาน'] },
  { start: 1580, end: 1643, words: ['ตึกทั้งหลังกลายเป็น', '[y]แว่นขยายยักษ์![/y]'] },
  { start: 1644, end: 1718, words: ['รวมลำแสงแดด', 'ยิงลง[r]จุดเดียวบนถนน[/r]'] },
  { start: 1719, end: 1793, words: ['จนอุณหภูมิพุ่ง', 'ทะลุ [r]100 องศา![/r]'] },
  { start: 1794, end: 1895, words: ['เจ้าของตึก', 'ต้องควักเงินจ่าย', '[g]ค่าซ่อมรถ[/g]ให้มาร์ติน'] },
  { start: 1896, end: 1965, words: ['แล้วรีบติด', '[y]แผงกันแดด[/y]', 'ครอบทั้งตึก'] },
  { start: 1966, end: 2033, words: ['เพื่อปิด[r]ลำแสงมรณะ[/r]', 'ของตึกหรูแห่งนี้!'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 118, mood: 'energetic', vol: 0.30 },
  sfx: [
    { time: 0.3,  type: 'whoosh',  gain: 0.75 },
    { time: 3.9,  type: 'sting',   gain: 0.90 },
    { time: 9.4,  type: 'carRev',  gain: 0.70 },
    { time: 13.3, type: 'sting',   gain: 0.90 },
    { time: 16.0, type: 'pop',     gain: 0.75 },
    { time: 20.5, type: 'alarm',   gain: 0.65 },
    { time: 25.3, type: 'pop',     gain: 0.75 },
    { time: 29.0, type: 'pop',     gain: 0.85 },
    { time: 31.2, type: 'ding',    gain: 0.85 },
    { time: 34.2, type: 'crash',   gain: 0.80 },
    { time: 37.2, type: 'alarm',   gain: 0.75 },
    { time: 40.0, type: 'whoosh',  gain: 0.85 },
    { time: 43.2, type: 'sting',   gain: 0.85 },
    { time: 47.0, type: 'whoosh',  gain: 0.75 },
    { time: 52.8, type: 'ding',    gain: 0.80 },
    { time: 55.0, type: 'whoosh',  gain: 0.85 },
    { time: 57.5, type: 'explode', gain: 0.85 },
    { time: 60.0, type: 'cheer',   gain: 0.75 },
    { time: 63.3, type: 'chop',    gain: 0.80 },
    { time: 65.5, type: 'ding',    gain: 0.85 },
  ],
};

const LIGHTS = {
  scorchDay: {
    sky: '#ffdf9e', ground: '#382f26', hemi: 0.45, sun: '#ffe18c', sunI: 2.85,
    top: '#1a5ac8', hor: '#ffe2a8', fog: '#f0cfa0', sat: 1.32, gain: 1.35, lift: 0.002, vig: 0.25,
    bloom: 0.46, ao: 0.88, contrast: 1.07, warmTint: '#ffecc2', coolTint: '#c8d8ff', shadowTint: '#2b2848', sunSize: 1.35,
  },
  brightLondon: {
    sky: '#9fd0ff', ground: '#2f3d4c', hemi: 0.52, sun: '#fff2cc', sunI: 2.55,
    top: '#1b64d8', hor: '#b8e2ff', fog: '#b8e2ff', sat: 1.24, gain: 1.30, lift: 0.003, vig: 0.22,
    bloom: 0.24, ao: 0.86, contrast: 1.05, warmTint: '#fff5db', coolTint: '#d0e2ff', shadowTint: '#2a3354', sunSize: 0.85,
  },
  dramaticSun: {
    sky: '#ffd080', ground: '#1f2937', hemi: 0.38, sun: '#ffca57', sunI: 3.05,
    top: '#103580', hor: '#ffba66', fog: '#e0a96d', sat: 1.35, gain: 1.38, lift: 0.002, vig: 0.30,
    bloom: 0.62, ao: 0.90, contrast: 1.09, warmTint: '#ffe6ad', coolTint: '#b8c8ff', shadowTint: '#22244a', sunSize: 1.65,
  },
  cutawayDark: {
    sky: '#38bdf8', ground: '#0f172a', hemi: 0.42, sun: '#fde047', sunI: 2.35,
    top: '#050814', hor: '#0f172a', fog: '#0b1120', sat: 1.34, gain: 1.34, lift: 0.002, vig: 0.38,
    bloom: 0.58, ao: 0.94, contrast: 1.08, warmTint: '#ffecb8', coolTint: '#a5ccff', shadowTint: '#131936', sunSize: 0.0,
  },
  cutawayHot: {
    sky: '#ff5252', ground: '#1f0808', hemi: 0.38, sun: '#ff6b35', sunI: 2.65,
    top: '#140507', hor: '#3b0d0c', fog: '#240808', sat: 1.38, gain: 1.36, lift: 0.002, vig: 0.44,
    bloom: 0.72, ao: 0.92, contrast: 1.10, warmTint: '#ffd1a3', coolTint: '#ffb3b3', shadowTint: '#2b0f18', sunSize: 0.0,
  },
  coolCalm: {
    sky: '#bae6fd', ground: '#334155', hemi: 0.62, sun: '#fff8e1', sunI: 2.15,
    top: '#2563eb', hor: '#d8f0ff', fog: '#c7e6ff', sat: 1.20, gain: 1.26, lift: 0.004, vig: 0.18,
    bloom: 0.18, ao: 0.80, contrast: 1.04, warmTint: '#fff8e8', coolTint: '#d8e8ff', shadowTint: '#2d3b5c', sunSize: 0.55,
  },
};

// 25 Fast-Paced Camera Moves (no shot lingers > 3.5s; every shot has distinct framing!)
const CAM_KEYS = [
  // 01: Hook Jaguar under beam
  { f: 0,    pos: [2.2, 1.85, 3.6],    look: [0.0, 0.95, -1.2],   fov: 40 },
  { f: 115,  pos: [1.0, 1.45, 2.2],    look: [0.0, 0.95, -1.2],   fov: 36 },
  // 02: Melting mirror close-up hook
  { f: 116,  pos: [0.9, 1.22, 0.85],   look: [0.55, 0.88, -0.35], fov: 32, cut: true },
  { f: 221,  pos: [0.45, 1.15, 0.72],  look: [0.55, 0.80, -0.35], fov: 30, roll: -2.5 * DEG },
  // 03: London 2013 sign & street establishing
  { f: 222,  pos: [4.2, 2.25, 0.6],    look: [3.8, 2.15, -4.2],   fov: 38, cut: true },
  { f: 278,  pos: [3.6, 2.10, -0.2],   look: [3.9, 2.15, -4.2],   fov: 35 },
  // 04: Martin drives Jaguar into spot
  { f: 279,  pos: [-3.4, 1.10, 1.8],   look: [-1.5, 0.85, -1.2],  fov: 38, cut: true },
  { f: 345,  pos: [0.6, 1.15, 2.0],    look: [0.0, 0.85, -1.2],   fov: 38 },
  // 05: Martin walks casually away
  { f: 346,  pos: [1.8, 1.70, 2.4],    look: [0.4, 1.35, -3.2],   fov: 38, cut: true },
  { f: 394,  pos: [2.4, 1.70, 2.0],    look: [1.6, 1.35, -3.4],   fov: 36 },
  // 06: Martin returns -> SHOCK CLOSE-UP
  { f: 395,  pos: [0.5, 1.62, 1.45],   look: [0.2, 1.38, -2.4],   fov: 34, cut: true },
  { f: 473,  pos: [0.3, 1.56, 0.25],   look: [0.2, 1.40, -2.4],   fov: 30, roll: 2.2 * DEG },
  // 07: Macro side mirror melting like cheese
  { f: 474,  pos: [1.2, 1.18, 0.75],   look: [0.56, 0.82, -0.32], fov: 30, cut: true },
  { f: 557,  pos: [0.65, 1.08, 0.58],  look: [0.56, 0.74, -0.32], fov: 28 },
  // 08: Pan across warped hood
  { f: 558,  pos: [2.6, 1.45, 0.6],    look: [1.2, 0.95, -1.2],   fov: 34, cut: true },
  { f: 607,  pos: [1.8, 1.55, 1.2],    look: [0.8, 0.95, -1.2],   fov: 34 },
  // 09: Smoke billowing off car
  { f: 608,  pos: [-1.8, 1.65, 2.6],   look: [0.2, 1.35, -1.2],   fov: 38, cut: true },
  { f: 676,  pos: [-1.2, 2.05, 3.0],   look: [0.2, 1.65, -1.2],   fov: 40 },
  // 10: Crowd pointing thinking arson
  { f: 677,  pos: [0.0, 2.55, 3.8],    look: [-0.2, 1.25, -2.6],  fov: 42, cut: true },
  { f: 754,  pos: [1.0, 2.15, 3.2],    look: [-0.2, 1.25, -2.6],  fov: 38 },
  // 11: Reporter places pan on sidewalk
  { f: 755,  pos: [-2.1, 1.55, -0.3],  look: [-0.5, 1.05, -3.1],  fov: 38, cut: true },
  { f: 866,  pos: [-1.3, 1.15, -1.2],  look: [-0.3, 0.45, -3.1],  fov: 34 },
  // 12: Top-Down Macro crack egg into pan!
  { f: 867,  pos: [-0.3, 1.75, -2.45], look: [-0.3, 0.22, -3.1],  fov: 32, cut: true },
  { f: 913,  pos: [-0.3, 1.35, -2.62], look: [-0.3, 0.22, -3.1],  fov: 30 },
  // 13: Egg cooked + Reporter amazed!
  { f: 914,  pos: [0.6, 1.32, -0.9],   look: [-0.8, 1.15, -3.2],  fov: 36, cut: true },
  { f: 1016, pos: [0.9, 1.48, -0.5],   look: [-0.9, 1.25, -3.2],  fov: 35 },
  // 14: Opposite storefront doormat burning!
  { f: 1017, pos: [-2.0, 1.25, -3.6],  look: [-3.2, 0.35, -5.5],  fov: 36, cut: true },
  { f: 1110, pos: [-2.6, 0.95, -4.1],  look: [-3.2, 0.35, -5.5],  fov: 32, roll: -2.0 * DEG },
  // 15: Panic running & closing road with traffic cones
  { f: 1111, pos: [0.4, 2.10, 4.4],    look: [-0.2, 1.10, -1.0],  fov: 42, cut: true },
  { f: 1195, pos: [-0.6, 1.75, 3.8],   look: [0.2, 0.90, 0.4],    fov: 40 },
  // 16: Dramatic tilt up from street toward sky
  { f: 1196, pos: [0.0, 1.20, 4.2],    look: [0.0, 2.50, -10.0],  fov: 42, cut: true },
  { f: 1290, pos: [0.0, 1.40, 4.0],    look: [0.0, 11.5, -15.5],  fov: 44 },
  // 17: Hero Reveal of 37-story Walkie-Talkie Tower!
  { f: 1291, pos: [4.8, 6.5, 4.8],     look: [0.0, 10.5, -15.5],  fov: 46, cut: true },
  { f: 1407, pos: [-4.2, 9.2, 3.8],    look: [0.0, 10.2, -15.5],  fov: 44 },
  // 18: Cutaway Zone — Concave glass side profile (x=45)
  { f: 1408, pos: [44.2, 2.8, 7.6],    look: [43.2, 2.4, -0.4],   fov: 38, cut: true },
  { f: 1513, pos: [45.0, 2.6, 6.8],    look: [43.5, 2.4, -0.4],   fov: 36 },
  // 19: Sunbeams striking thousands of panes
  { f: 1514, pos: [45.2, 3.2, 6.2],    look: [44.8, 2.1, -0.4],   fov: 40, cut: true },
  { f: 1579, pos: [45.8, 2.6, 5.8],    look: [45.2, 1.8, -0.4],   fov: 38 },
  // 20: Giant Magnifying Glass metaphor
  { f: 1580, pos: [45.2, 2.4, 5.2],    look: [45.0, 2.0, -0.4],   fov: 36, cut: true },
  { f: 1643, pos: [45.6, 2.1, 4.4],    look: [45.2, 1.9, -0.4],   fov: 34 },
  // 21: Beams converging on single street hotspot
  { f: 1644, pos: [46.2, 1.85, 4.2],   look: [46.85, 0.55, -0.4], fov: 36, cut: true },
  { f: 1718, pos: [46.6, 1.25, 2.8],   look: [46.85, 0.35, -0.4], fov: 33, roll: -2.0 * DEG },
  // 22: Giant Thermometer shooting past 100C!
  { f: 1719, pos: [47.15, 1.55, 3.4],  look: [47.15, 1.40, -0.4], fov: 36, cut: true },
  { f: 1793, pos: [47.15, 2.05, 2.6],  look: [47.15, 1.95, -0.4], fov: 32 },
  // 23: Building owner pays Martin for car repair
  { f: 1794, pos: [0.0, 1.62, 3.8],    look: [0.0, 1.32, 0.2],    fov: 38, cut: true },
  { f: 1895, pos: [0.4, 1.58, 3.2],    look: [0.0, 1.35, 0.2],    fov: 36 },
  // 24: Installing Sunshade Louvers across facade!
  { f: 1896, pos: [3.2, 10.5, 4.2],    look: [0.0, 11.2, -15.0],  fov: 42, cut: true },
  { f: 1965, pos: [-2.8, 9.2, 4.5],    look: [0.0, 10.2, -15.0],  fov: 44 },
  // 25: Peaceful London street pull-back finale
  { f: 1966, pos: [0.0, 2.1, 4.6],     look: [0.0, 2.8, -12.0],   fov: 42, cut: true },
  { f: 2033, pos: [0.0, 4.2, 8.8],     look: [0.0, 6.2, -14.5],   fov: 46 },
];

const KICKS = [
  { f: 118,  amp: 0.9 },
  { f: 398,  amp: 0.85 },
  { f: 1025, amp: 0.8 },
  { f: 1650, amp: 0.75 },
  { f: 1730, amp: 1.0 },
];

let worldRefs = null;
let martin = null, reporter = null, shopkeeper = null, bystander = null, owner = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = buildWorld(scene);
  scene.fog = new THREE.Fog('#b8e2ff', 18, 66);

  martin = new Card({ outfit: OUTFITS.martin, height: 1.78, maxYaw: 0.42 });
  reporter = new Card({ outfit: OUTFITS.reporter, height: 1.70, maxYaw: 0.42 });
  shopkeeper = new Card({ outfit: OUTFITS.shopkeeper, height: 1.74, maxYaw: 0.42 });
  bystander = new Card({ outfit: OUTFITS.bystander, height: 1.74, maxYaw: 0.42 });
  owner = new Card({ outfit: OUTFITS.buildingOwner, height: 1.80, maxYaw: 0.42 });

  [martin, reporter, shopkeeper, bystander, owner].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.brightLondon;
  const inCutaway = S.light === 'cutawayDark' || S.light === 'cutawayHot';
  const zoneX = inCutaway ? 45 : 0;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;
    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 12, 11, 8);
    worldRefs.sun.target.position.set(zoneX, 1.5, -2.5);
    worldRefs.sun.target.updateMatrixWorld();
    worldRefs.sky.uniforms.uTop.value.set(L.top);
    worldRefs.sky.uniforms.uHor.value.set(L.hor);
    worldRefs.sky.uniforms.uSunSize.value = L.sunSize;
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  // Camera
  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

  // World Dynamic Props State
  const carDriveU = M.easeOut(ramp(frame, 279, 340));
  const W = {
    carX: S.id === 's04_car_park' ? lerp(-5.5, 0.0, carDriveU) : 0.0,
    carSpin: S.id === 's04_car_park' ? carDriveU * 14 : 0,
    meltAmt: (frame < 222) ? M.easeIn(ramp(frame, 80, 190)) : (frame >= 395 && frame < 1896) ? 1.0 : 0.0,
    showPan: frame >= 755 && frame <= 1016,
    eggCook: M.smooth(ramp(frame, 880, 975)),
    showBurn: frame >= 1017 && frame <= 1290,
    showCones: frame >= 1111 && frame <= 1965,
    showHotspot: frame < 222 || (frame >= 395 && frame <= 1407),
    shadeProgress: frame >= 1896 ? M.smoother(ramp(frame, 1896, 1960)) : 0,
    showMag: S.id === 's20_mag_glass',
    beamGrow: inCutaway ? M.easeOut(ramp(frame, 1514, 1595)) : 0,
    showThermo: S.id === 's22_temp_100c',
    thermoProgress: M.easeOut(ramp(frame, 1720, 1785)),
  };
  updateWorld(worldRefs, W, frame, camera);

  // Hide all characters by default per shot
  [martin, reporter, shopkeeper, bystander, owner].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.7) > 0 ? 0.65 : 0.12);
  let focusTarget = [zoneX, 1.3, -1.2];
  let cinf = 3.8;
  let badges = null;

  if (S.id === 's01_hook_car' || S.id === 's02_hook_melt') {
    focusTarget = [0.4, 0.9, -0.8];
    badges = S.id === 's02_hook_melt' ? [{ text: 'ละลายเหมือนชีส!', x: 0.5, y: 0.20, color: '#FF3B30' }] : null;
  } else if (S.id === 's04_car_park') {
    martin.group.visible = true;
    martin.update(camera, {
      pos: [W.carX - 0.1, 0.18, -1.2], expr: 'normal', pose: 'drive', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.3, ...idle(frame, 1),
    });
    focusTarget = [W.carX, 0.95, -1.2];
  } else if (S.id === 's05_walk_away') {
    martin.group.visible = true;
    const wk = walk(frame, 346, 394, 1.15);
    martin.update(camera, {
      pos: [lerp(-0.4, 2.2, wk.t), 0.16, -3.3], expr: 'normal', pose: 'hang', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.3, ...idle(frame, 1), ...wk,
    });
    focusTarget = [lerp(-0.4, 2.2, wk.t), 1.35, -3.3];
  } else if (S.id === 's06_shock_face') {
    martin.group.visible = true;
    const b = talkBounce(frame, 0.8, 'shock', 1);
    martin.update(camera, {
      pos: [0.2, 0.16, -2.5], expr: 'sweatBurst', pose: 'panic', facing: 1,
      eyeLook: [0, -0.4], blink: 0, mouthOpen: 0.75, phase: frame * 0.4, ...idle(frame, 1), ...b,
    });
    focusTarget = [0.2, 1.4, -2.5];
  } else if (S.id === 's07_melt_mirr' || S.id === 's08_warp_hood' || S.id === 's09_burn_smoke') {
    focusTarget = [0.5, 0.9, -0.9];
    cinf = 3.2;
  } else if (S.id === 's10_arson_crowd') {
    martin.group.visible = true; bystander.group.visible = true; shopkeeper.group.visible = true;
    martin.update(camera, { pos: [-1.4, 0.16, -2.9], expr: 'sweat', pose: 'think', facing: 1, blink: blinkAt(frame, 1), phase: frame * 0.25, ...idle(frame, 1) });
    bystander.update(camera, { pos: [0.2, 0.16, -3.1], expr: 'shock', pose: 'point', facing: -1, blink: blinkAt(frame, 2), phase: frame * 0.3, ...idle(frame, 2), ...talkBounce(frame, 0.5, 'shock', 2) });
    shopkeeper.update(camera, { pos: [1.5, 0.16, -2.8], expr: 'furious', pose: 'panic', facing: -1, blink: blinkAt(frame, 3), phase: frame * 0.3, ...idle(frame, 3) });
    focusTarget = [0.0, 1.25, -2.9];
  } else if (S.id === 's11_pan_down' || S.id === 's13_egg_cooked') {
    reporter.group.visible = true;
    const cooked = S.id === 's13_egg_cooked';
    reporter.update(camera, {
      pos: [-1.25, 0.16, -3.2], expr: cooked ? 'sparkle' : 'focused', pose: cooked ? 'cheer' : 'point', facing: 1,
      eyeLook: [0.6, -0.4], blink: blinkAt(frame, 4), mouthOpen: cooked ? 0.65 : 0.2, phase: frame * 0.28,
      ...idle(frame, 4), ...talkBounce(frame, cooked ? 0.7 : 0.2, cooked ? 'laugh' : 'normal', 4),
    });
    focusTarget = cooked ? [-0.9, 1.25, -3.2] : [-0.4, 0.6, -3.1];
    if (cooked) badges = [{ text: 'สุกจริงบนฟุตบาท!', x: 0.5, y: 0.20, color: '#4ADE80' }];
  } else if (S.id === 's12_egg_crack') {
    focusTarget = [-0.3, 0.22, -3.1];
    cinf = 2.6;
  } else if (S.id === 's14_mat_burn') {
    focusTarget = [-3.2, 0.35, -5.5];
    badges = [{ text: 'พรมไหม้เป็นรู!', x: 0.5, y: 0.20, color: '#FF3B30' }];
  } else if (S.id === 's15_close_road') {
    shopkeeper.group.visible = true; bystander.group.visible = true;
    const runU = ramp(frame, 1111, 1195);
    shopkeeper.update(camera, {
      pos: [lerp(-2.8, 2.2, runU), 0.16, -2.8], expr: 'sweatBurst', pose: 'run', facing: 1,
      blink: 0, mouthOpen: 0.6, phase: frame * 0.35, ...idle(frame, 3),
    });
    bystander.update(camera, {
      pos: [lerp(2.4, -2.0, runU), 0, 1.6], expr: 'shock', pose: 'run', facing: -1,
      blink: 0, mouthOpen: 0.5, phase: frame * 0.35, ...idle(frame, 2),
    });
    focusTarget = [0.0, 1.0, 0.2];
  } else if (S.id === 's16_not_alien' || S.id === 's17_tower_rev') {
    focusTarget = [0.0, 9.5, -15.5];
    cinf = 1.6;
    if (S.id === 's17_tower_rev') badges = [{ text: '20 FENCHURCH ST. (37 ชั้น)', x: 0.5, y: 0.18, color: '#FFE047' }];
  } else if (S.id === 's18_cut_curve') {
    focusTarget = [43.2, 2.4, -0.4];
    cinf = 2.2;
    badges = [{ text: 'ผนังกระจกเว้าโค้ง', x: 0.5, y: 0.20, color: '#38BDF8' }];
  } else if (S.id === 's19_sun_beams') {
    focusTarget = [44.8, 2.0, -0.4];
    cinf = 2.2;
  } else if (S.id === 's20_mag_glass') {
    focusTarget = [45.0, 2.0, -0.4];
    cinf = 2.2;
    badges = [{ text: 'แว่นขยายยักษ์!', x: 0.5, y: 0.19, color: '#FFE047' }];
  } else if (S.id === 's21_focus_beam') {
    focusTarget = [46.85, 0.35, -0.4];
    cinf = 2.6;
    badges = [{ text: 'จุดรวมแสงมรณะ', x: 0.5, y: 0.20, color: '#FF3B30' }];
  } else if (S.id === 's22_temp_100c') {
    focusTarget = [47.15, 1.75, -0.4];
    cinf = 2.4;
    const deg = Math.round(lerp(32, 117, W.thermoProgress));
    badges = [{ text: `🔥 ${deg}°C (ทะลุจุดเดือด!)`, x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's23_pay_repair') {
    owner.group.visible = true; martin.group.visible = true;
    owner.update(camera, {
      pos: [-0.85, 0, 0.2], expr: 'sweat', pose: 'grab', facing: 1,
      blink: blinkAt(frame, 5), mouthOpen: mouth * 0.5, phase: frame * 0.25, ...idle(frame, 5),
    });
    martin.update(camera, {
      pos: [0.85, 0, 0.2], expr: 'smug', pose: 'cheer', facing: -1,
      blink: blinkAt(frame, 1), mouthOpen: 0.4, phase: frame * 0.25, ...idle(frame, 1), ...talkBounce(frame, 0.5, 'laugh', 1),
    });
    focusTarget = [0.0, 1.35, 0.2];
  } else if (S.id === 's24_sunshade') {
    focusTarget = [0.0, 10.5, -15.0];
    cinf = 1.6;
    badges = [{ text: 'ติดแผงกันแดดครอบตึก!', x: 0.5, y: 0.19, color: '#4ADE80' }];
  } else if (S.id === 's25_peace_end') {
    martin.group.visible = true;
    martin.update(camera, {
      pos: [0.0, 0.16, -3.2], expr: 'laugh', pose: 'wave', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: 0.3, phase: frame * 0.25, ...idle(frame, 1),
    });
    focusTarget = [0.0, 4.5, -12.0];
    cinf = 1.4;
  }

  // Brief crisp flash on major transition beats
  const flashes = [116, 395, 1017, 1408, 1719, 1896];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.45);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.86,
    inkRadius: 1.4,
    saturation: L.sat,
    gain: L.gain,
    lift: L.lift,
    vignette: L.vig,
    bloom: L.bloom,
    aoStrength: L.ao,
    contrast: L.contrast,
    warmTint: L.warmTint,
    coolTint: L.coolTint,
    shadowTint: L.shadowTint,
    flash,
    badges,
  };
}

export const story = {
  title, slug, fps, durationSec, totalFrames, background,
  shots, subtitles, audioCues, setup, update,
};

export default story;
