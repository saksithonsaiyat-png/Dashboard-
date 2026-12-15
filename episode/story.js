// Synced V8 Short: "ตำราฝนหลวง — เทเกลือออกจากเครื่องบิน"
// Exact Audio Duration: 65.86s (1:05.86) -> 1,976 frames @ 30 fps | 21 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'เทเกลือทีละกระสอบออกจากเครื่องบิน... ตำราฝนหลวงของในหลวง ร.9!';
export const slug = 'royal-rainmaking-salt-v8';
export const fps = 30;
export const durationSec = 65.86;
export const totalFrames = 1976;
export const background = '#1f70d8';

// 21 Fast-Paced Shots matching the reference video structure & exact 26 audio pauses
export const shots = [
  { id: 's01_pour_salt',    name: '01: เทเกลือออกจากเครื่องบิน',       start: 0,    end: 100,  light: 'clearSky' },
  { id: 's02_empty_sky',    name: '02: ฟ้าโล่งไม่มีเมฆสักก้อน',        start: 101,  end: 192,  light: 'clearSky' },
  { id: 's03_dry_isan',     name: '03: นาอีสานแห้งจนแตกระแหง',        start: 193,  end: 307,  light: 'dryHeat' },
  { id: 's04_cloud_pass',   name: '04: เมฆลอยผ่านไม่ตกสักหยด',        start: 308,  end: 408,  light: 'dryHeat' },
  { id: 's05_farmer_tease', name: '05: ชาวนาแซว "หมักปลาร้าเหรอ?"',   start: 409,  end: 560,  light: 'dryHeat' },
  { id: 's06_morning_none', name: '06: เช้าแรกไม่มีอะไรเกิดขึ้น',       start: 561,  end: 629,  light: 'clearSky' },
  { id: 's07_salt_sky',     name: '07: มีแต่ฟ้าโล่งๆ กับเกลือเต็มฟ้า',  start: 630,  end: 721,  light: 'clearSky' },
  { id: 's08_tiny_cloud',   name: '08: พอสาย เมฆก้อนจิ๋วผุดขึ้น!',      start: 722,  end: 820,  light: 'clearSky' },
  { id: 's09_cloud_fat',    name: '09: โรยเพิ่มจนเมฆอ้วนขึ้นเรื่อยๆ',   start: 821,  end: 901,  light: 'clearSky' },
  { id: 's10_pilot_attack', name: '10: ถึงขั้นโจมตีเมฆ! (ห้องนักบิน)',  start: 902,  end: 963,  light: 'clearSky' },
  { id: 's11_sandwich_fly', name: '11: ลำบน-ลำล่าง ประกบแซนด์วิช!',    start: 964,  end: 1047, light: 'clearSky' },
  { id: 's12_cloud_black',  name: '12: เมฆเปลี่ยนเป็นสีดำปี๋!',         start: 1048, end: 1132, light: 'stormBrew' },
  { id: 's13_farmer_nap',   name: '13: ชาวนาหัวเราะนอนใต้ท้องควาย',    start: 1133, end: 1231, light: 'dryHeat' },
  { id: 's14_salt_jar',     name: '14: โถเกลือจับก้อนแข็งตอนหน้าฝน',   start: 1232, end: 1381, light: 'warmKitchen' },
  { id: 's15_macro_pull',   name: '15: เกลือทุกเม็ดดึงละอองน้ำรวมกัน',  start: 1382, end: 1480, light: 'scienceSky' },
  { id: 's16_macro_drop',   name: '16: อ้วนหนักเกินลอย → ร่วงเป็นฝน!', start: 1481, end: 1605, light: 'scienceSky' },
  { id: 's17_manual_show',  name: '17: ตำราฝนหลวงของในหลวง ร.9',      start: 1606, end: 1701, light: 'warmTribute' },
  { id: 's18_isan_tribute', name: '18: ทอดพระเนตรเมฆลอยผ่านอีสาน',    start: 1702, end: 1815, light: 'warmTribute' },
  { id: 's19_farmer_wet',   name: '19: ชาวนาตื่นมาตัวเปียกโชก!',       start: 1816, end: 1905, light: 'heavyRain' },
  { id: 's20_run_jar',      name: '20: รีบวิ่งไปปิดฝาโถเกลือ!',        start: 1906, end: 1945, light: 'rainKitchen' },
  { id: 's21_jar_slam',     name: '21: ปิดฝาดังปัง! ยิ้มแห้งปิดจบ',     start: 1946, end: 1975, light: 'rainKitchen' },
];

// Punchy 2–4 Word Thai Subtitles synced precisely to all 26 audio pauses
export const subtitles = [
  { start: 0,    end: 100,  words: ['ชายคนหนึ่งเท[y]เกลือ[/y]', 'ทีละกระสอบ', 'ออกจากเครื่องบิน'] },
  { start: 101,  end: 192,  words: ['ลงไปในฟ้าที่', 'ไม่มีเมฆสักก้อน'] },
  { start: 193,  end: 307,  words: ['ข้างล่าง นาอีสาน', '[r]แห้งจนแตกระแหง[/r]'] },
  { start: 308,  end: 408,  words: ['เมฆที่ลอยผ่าน', 'ไม่เคยตกลงมาสักหยด'] },
  { start: 409,  end: 460,  words: ['ชาวนาเงยหน้าแซว'] },
  { start: 461,  end: 508,  words: ['"ฟ้าไม่ใช่ปลานะเว้ย"'] },
  { start: 509,  end: 560,  words: ['"จะหมักทำ[y]ปลาร้า[/y]เหรอ?"'] },
  { start: 561,  end: 629,  words: ['เช้าแรก', 'ไม่มีอะไรเกิดขึ้น'] },
  { start: 630,  end: 721,  words: ['มีแต่ฟ้าโล่งๆ', 'กับ[y]เกลือเต็มฟ้า[/y]'] },
  { start: 722,  end: 820,  words: ['พอสาย [y]เมฆก้อนจิ๋ว[/y]', 'ผุดขึ้นตรงที่โรยเกลือ!'] },
  { start: 821,  end: 901,  words: ['เขาเลยโรยเพิ่ม', 'จนมัน[y]อ้วนขึ้นเรื่อยๆ[/y]'] },
  { start: 902,  end: 963,  words: ['แล้วก็ถึงขั้น', '[r]โจมตีเมฆ![/r]'] },
  { start: 964,  end: 1047, words: ['ลำหนึ่งบินบน', 'อีกลำบินล่าง'] },
  { start: 1048, end: 1132, words: ['ประกบเหมือน[y]แซนด์วิช[/y]', 'จนเมฆ[r]ดำปี๋![/r]'] },
  { start: 1133, end: 1231, words: ['ชาวนาหัวเราะ', 'นอนหลับใต้ท้องควาย'] },
  { start: 1232, end: 1291, words: ['เพราะเกลือ', '[y]ชอบดูดน้ำ![/y]'] },
  { start: 1292, end: 1381, words: ['เหมือนเกลือในโถ', 'ที่จับตัวเป็น[y]ก้อนแข็ง[/y]ตอนหน้าฝน'] },
  { start: 1382, end: 1480, words: ['เกลือทุกเม็ดดึง', '[y]ละอองน้ำ[/y]ในอากาศมารวมกัน'] },
  { start: 1481, end: 1544, words: ['จนอ้วนหนักเกินจะลอย'] },
  { start: 1545, end: 1605, words: ['มันจึงร่วงลงมา', 'เป็น[g]ฝน![/g]'] },
  { start: 1606, end: 1701, words: ['นี่คือ[y]ตำราฝนหลวง[/y]', 'ของในหลวงรัชกาลที่ 9'] },
  { start: 1702, end: 1815, words: ['หลังทอดพระเนตรเห็นเมฆ', 'ลอยผ่านอีสานโดยไม่ตกสักหยด'] },
  { start: 1816, end: 1905, words: ['ชาวนาคนนั้นตื่นมา', '[y]ตัวเปียกโชก![/y]'] },
  { start: 1906, end: 1975, words: ['รีบวิ่งไปปิดฝา', '[y]โถเกลือ[/y]ของตัวเอง!'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 112, mood: 'playful', vol: 0.26 },
  sfx: [
    { time: 0.3,  type: 'whoosh',  gain: 0.70 },
    { time: 6.6,  type: 'whoosh',  gain: 0.55 },
    { time: 15.4, type: 'pop',     gain: 0.70 },
    { time: 24.4, type: 'pop',     gain: 0.85 },
    { time: 27.6, type: 'ding',    gain: 0.75 },
    { time: 30.2, type: 'carRev',  gain: 0.70 },
    { time: 35.1, type: 'crash',   gain: 0.65 },
    { time: 41.2, type: 'pop',     gain: 0.70 },
    { time: 49.5, type: 'ding',    gain: 0.80 },
    { time: 51.6, type: 'whoosh',  gain: 0.75 },
    { time: 53.6, type: 'ding',    gain: 0.85 },
    { time: 60.6, type: 'crash',   gain: 0.85 },
    { time: 64.3, type: 'pop',     gain: 0.90 },
  ],
};

// Calibrated 5-Mood Lighting (deep vivid sky, golden Isan heat, stormy rain & warm kitchen!)
const LIGHTS = {
  clearSky: {
    sky: '#5ca4f0', ground: '#6e5e3f', hemi: 0.38, sun: '#ffe8ad', sunI: 3.05, fillI: 0.72,
    top: '#0a3a9c', mid: '#1f70d8', hor: '#75bdf2', fog: '#75bdf2',
    cloudTop: '#fffdf7', cloudBot: '#6e9fd6',
    sat: 1.24, gain: 1.08, lift: 0.001, vig: 0.18,
    bloom: 0.24, ao: 0.84, contrast: 1.05, warmTint: '#fff5d9', coolTint: '#cde0ff', shadowTint: '#232e4f', sunSize: 1.05,
  },
  dryHeat: {
    sky: '#ffc875', ground: '#594225', hemi: 0.34, sun: '#ffd178', sunI: 3.25, fillI: 0.65,
    top: '#1854b8', mid: '#4893e0', hor: '#edd498', fog: '#d9c496',
    cloudTop: '#fff9e6', cloudBot: '#8ea8c7',
    sat: 1.26, gain: 1.10, lift: 0.001, vig: 0.20,
    bloom: 0.28, ao: 0.86, contrast: 1.06, warmTint: '#ffebb8', coolTint: '#d6e4ff', shadowTint: '#362a20', sunSize: 1.35,
  },
  stormBrew: {
    sky: '#64748b', ground: '#1e293b', hemi: 0.32, sun: '#cbd5e1', sunI: 2.15, fillI: 0.50,
    top: '#0f172a', mid: '#334155', hor: '#64748b', fog: '#475569',
    cloudTop: '#64748b', cloudBot: '#1e293b',
    sat: 1.15, gain: 1.04, lift: 0.001, vig: 0.34,
    bloom: 0.32, ao: 0.90, contrast: 1.09, warmTint: '#e2e8f0', coolTint: '#94a3b8', shadowTint: '#0f172a', sunSize: 0.0,
  },
  warmKitchen: {
    sky: '#fde68a', ground: '#4a311d', hemi: 0.56, sun: '#ffd89b', sunI: 2.35, fillI: 0.72,
    top: '#1f2937', mid: '#374151', hor: '#6b7280', fog: '#5c4028',
    cloudTop: '#fff5e0', cloudBot: '#94a3b8',
    sat: 1.22, gain: 1.08, lift: 0.002, vig: 0.22,
    bloom: 0.26, ao: 0.86, contrast: 1.05, warmTint: '#ffefd1', coolTint: '#dce8ff', shadowTint: '#2b1e16', sunSize: 0.0,
  },
  scienceSky: {
    sky: '#7dd3fc', ground: '#1e3a8a', hemi: 0.52, sun: '#ffffff', sunI: 2.85, fillI: 0.82,
    top: '#0284c7', mid: '#38bdf8', hor: '#bae6fd', fog: '#7dd3fc',
    cloudTop: '#ffffff', cloudBot: '#93c5fd',
    sat: 1.28, gain: 1.10, lift: 0.002, vig: 0.16,
    bloom: 0.38, ao: 0.80, contrast: 1.06, warmTint: '#fffef0', coolTint: '#bae6fd', shadowTint: '#1e3a8a', sunSize: 1.2,
  },
  warmTribute: {
    sky: '#ffcf7d', ground: '#4d3a24', hemi: 0.40, sun: '#ffca6b', sunI: 3.10, fillI: 0.68,
    top: '#1b479e', mid: '#598ed6', hor: '#ffcb80', fog: '#e3ba82',
    cloudTop: '#fff3d1', cloudBot: '#8b8ea8',
    sat: 1.24, gain: 1.10, lift: 0.002, vig: 0.22,
    bloom: 0.36, ao: 0.84, contrast: 1.05, warmTint: '#ffe8b3', coolTint: '#d0deff', shadowTint: '#2e2740', sunSize: 1.4,
  },
  heavyRain: {
    sky: '#475569', ground: '#1e293b', hemi: 0.36, sun: '#94a3b8', sunI: 1.65, fillI: 0.55,
    top: '#0f172a', mid: '#1e293b', hor: '#475569', fog: '#334155',
    cloudTop: '#475569', cloudBot: '#1e293b',
    sat: 1.10, gain: 1.06, lift: 0.002, vig: 0.34,
    bloom: 0.24, ao: 0.88, contrast: 1.08, warmTint: '#cbd5e1', coolTint: '#94a3b8', shadowTint: '#0f172a', sunSize: 0.0,
  },
  rainKitchen: {
    sky: '#94a3b8', ground: '#3b2818', hemi: 0.52, sun: '#fde68a', sunI: 2.15, fillI: 0.68,
    top: '#0f172a', mid: '#1e293b', hor: '#334155', fog: '#3d2c1e',
    cloudTop: '#64748b', cloudBot: '#1e293b',
    sat: 1.18, gain: 1.08, lift: 0.002, vig: 0.24,
    bloom: 0.26, ao: 0.86, contrast: 1.05, warmTint: '#ffedd5', coolTint: '#cbd5e1', shadowTint: '#1f1814', sunSize: 0.0,
  },
};

// 21 Fast-Paced Camera Shots across all 5 zones (generous 9:16 framing)
const CAM_KEYS = [
  // 01: Inside open airplane cargo door pouring 50kg salt sack! (Zone 1: x=0)
  { f: 0,    pos: [0.3, 1.48, 2.75],    look: [0.15, 1.02, -0.45],  fov: 40 },
  { f: 100,  pos: [0.55, 1.42, 2.25],   look: [0.25, 0.98, -0.45],  fov: 38 },
  // 02: Wide aerial shot — Prop plane flying over empty yellow patchwork fields! (Zone 1)
  { f: 101,  pos: [1.5, 4.2, -1.5],     look: [0.0, 0.4, -8.5],     fov: 44, cut: true },
  { f: 192,  pos: [-1.2, 3.6, -2.5],    look: [0.5, 0.2, -8.5],     fov: 42 },
  // 03: Low sweep over cracked drought earth + Thai hut + sugar palms! (Zone 2: x=80)
  { f: 193,  pos: [80.0, 0.72, 4.2],    look: [78.0, 1.65, -7.2],   fov: 42, cut: true },
  { f: 307,  pos: [78.6, 0.95, 2.4],    look: [76.5, 1.85, -7.2],   fov: 40 },
  // 04: Pan over rice bunds up to passing white clouds in dry sky (Zone 2)
  { f: 308,  pos: [80.0, 1.10, 3.6],    look: [80.0, 4.5, -12.0],   fov: 44, cut: true },
  { f: 408,  pos: [80.8, 1.35, 2.8],    look: [80.5, 7.2, -14.0],   fov: 44 },
  // 05: Farmer beside Water Buffalo pointing & teasing sky! (Zone 2)
  { f: 409,  pos: [80.1, 1.45, 3.65],   look: [80.1, 1.18, -1.2],   fov: 38, cut: true },
  { f: 560,  pos: [79.6, 1.42, 2.75],   look: [79.6, 1.25, -1.2],   fov: 35 },
  // 06: Back at cargo door — still pouring salt! (Zone 1)
  { f: 561,  pos: [0.2, 1.45, 2.55],    look: [0.15, 1.05, -0.45],  fov: 38, cut: true },
  { f: 629,  pos: [0.45, 1.42, 2.25],   look: [0.22, 1.02, -0.45],  fov: 36 },
  // 07: Sparkling salt crystals filling clear blue sky! (Zone 1)
  { f: 630,  pos: [0.0, 2.0, 0.5],      look: [0.0, 1.6, -7.5],     fov: 44, cut: true },
  { f: 721,  pos: [0.8, 2.2, -0.8],     look: [0.2, 1.5, -7.5],     fov: 42 },
  // 08: Tiny baby cloud POPS into existence! (Zone 3: x=160)
  { f: 722,  pos: [160.0, 2.4, 5.8],    look: [160.0, 2.2, -2.5],   fov: 40, cut: true },
  { f: 820,  pos: [160.0, 2.3, 4.8],    look: [160.0, 2.2, -2.5],   fov: 38 },
  // 09: Cloud grows fatter & fluffier! (Zone 3)
  { f: 821,  pos: [160.0, 2.3, 6.2],    look: [160.0, 2.2, -2.5],   fov: 42, cut: true },
  { f: 901,  pos: [160.6, 2.4, 7.6],    look: [160.0, 2.2, -2.5],   fov: 44 },
  // 10: Pilot Cockpit Close-Up — Serious Attack Mode! (Zone 3 Cockpit: x=182)
  { f: 902,  pos: [182.0, 1.38, 2.35],  look: [182.0, 1.25, -0.4],  fov: 36, cut: true },
  { f: 963,  pos: [182.0, 1.38, 1.95],  look: [182.0, 1.25, -0.4],  fov: 34 },
  // 11: Side-View Sandwich Attack — 2 Planes flying above & below cloud! (Zone 3)
  { f: 964,  pos: [160.0, 2.4, 11.8],   look: [160.0, 2.3, -2.2],   fov: 44, cut: true },
  { f: 1047, pos: [160.0, 2.4, 11.0],   look: [160.0, 2.3, -2.2],   fov: 44 },
  // 12: Cloud turns pitch-black storm cloud! (Zone 3)
  { f: 1048, pos: [160.0, 2.4, 10.6],   look: [160.0, 2.3, -2.2],   fov: 44, cut: true },
  { f: 1132, pos: [160.0, 2.1, 8.8],    look: [160.0, 2.2, -2.2],   fov: 42, roll: -1.8 * DEG },
  // 13: Farmer laughing & napping beside/under Water Buffalo! (Zone 2: x=80)
  { f: 1133, pos: [80.6, 1.15, 3.2],    look: [80.8, 0.78, -1.2],   fov: 38, cut: true },
  { f: 1231, pos: [81.0, 1.05, 2.6],    look: [80.9, 0.72, -1.2],   fov: 36 },
  // 14: Rustic Kitchen Zoom into Clay Salt Jar — lid opens revealing clumped salt! (Zone 4: x=240)
  { f: 1232, pos: [240.0, 1.85, 2.25],  look: [240.0, 1.38, -1.05], fov: 38, cut: true },
  { f: 1381, pos: [240.0, 1.92, 1.05],  look: [240.0, 1.46, -1.05], fov: 34 },
  // 15: Macro Science — Salt cube pulling moisture droplets inward! (Zone 5: x=320)
  { f: 1382, pos: [320.0, 2.05, 5.2],   look: [320.0, 2.0, 0.0],    fov: 38, cut: true },
  { f: 1480, pos: [320.0, 2.02, 4.2],   look: [320.0, 2.0, 0.0],    fov: 36 },
  // 16: Swells into giant raindrop & falls downward! (Zone 5)
  { f: 1481, pos: [320.0, 2.00, 4.4],   look: [320.0, 1.9, 0.0],    fov: 38, cut: true },
  { f: 1605, pos: [320.0, 1.25, 4.8],   look: [320.0, -0.8, 0.0],   fov: 40 },
  // 17: Pilot holding up "ตำราฝนหลวง" in Cockpit! (Zone 3 Cockpit: x=182)
  { f: 1606, pos: [182.0, 1.35, 2.25],  look: [182.0, 1.18, -0.2],  fov: 36, cut: true },
  { f: 1701, pos: [182.0, 1.32, 1.85],  look: [182.0, 1.15, -0.2],  fov: 34 },
  // 18: Warm Tribute Shot — Standing in Isan field looking up at clouds & palms (Zone 2: x=80)
  { f: 1702, pos: [80.0, 1.62, 3.2],    look: [80.0, 1.55, -5.0],   fov: 40, cut: true },
  { f: 1815, pos: [80.0, 1.50, 2.8],    look: [80.0, 5.6, -12.0],   fov: 44 },
  // 19: Sudden Downpour! Farmer wakes up soaked in heavy rain! (Zone 2)
  { f: 1816, pos: [80.0, 1.45, 2.95],   look: [80.0, 1.12, -1.2],   fov: 38, cut: true },
  { f: 1905, pos: [80.0, 1.38, 2.25],   look: [80.0, 1.18, -1.2],   fov: 35, roll: 2.0 * DEG },
  // 20: Farmer sprints into kitchen toward open salt jar! (Zone 4: x=240)
  { f: 1906, pos: [240.0, 1.65, 2.85],  look: [240.0, 1.25, -1.05], fov: 40, cut: true },
  { f: 1945, pos: [240.0, 1.58, 2.35],  look: [240.0, 1.28, -1.05], fov: 38 },
  // 21: Slams salt jar lid shut & nervous grin finale! (Zone 4)
  { f: 1946, pos: [240.0, 1.55, 2.15],  look: [240.0, 1.30, -1.05], fov: 36, cut: true },
  { f: 1975, pos: [240.0, 1.52, 1.95],  look: [240.0, 1.32, -1.05], fov: 35 },
];

const KICKS = [
  { f: 732,  amp: 0.55 }, // Tiny cloud pops!
  { f: 1055, amp: 0.70 }, // Storm cloud darkens!
  { f: 1820, amp: 0.90 }, // Sudden rainstorm shock!
  { f: 1930, amp: 0.85 }, // Lid slam!
];

let worldRefs = null;
let farmer = null, officer = null, pilot = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#75bdf2', 36, 125);

  farmer = new Card({ outfit: OUTFITS.farmer, height: 1.72, maxYaw: 0.42 });
  officer = new Card({ outfit: OUTFITS.officer, height: 1.76, maxYaw: 0.42 });
  pilot = new Card({ outfit: OUTFITS.pilot, height: 1.76, maxYaw: 0.42 });

  [farmer, officer, pilot].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.clearSky;

  let zoneX = 0;
  if (S.id === 's03_dry_isan' || S.id === 's04_cloud_pass' || S.id === 's05_farmer_tease' ||
      S.id === 's13_farmer_nap' || S.id === 's18_isan_tribute' || S.id === 's19_farmer_wet') {
    zoneX = 80;
  } else if (S.id === 's08_tiny_cloud' || S.id === 's09_cloud_fat' || S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black') {
    zoneX = 160;
  } else if (S.id === 's10_pilot_attack' || S.id === 's17_manual_show') {
    zoneX = 182;
  } else if (S.id === 's14_salt_jar' || S.id === 's20_run_jar' || S.id === 's21_jar_slam') {
    zoneX = 240;
  } else if (S.id === 's15_macro_pull' || S.id === 's16_macro_drop') {
    zoneX = 320;
  }

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;

    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 12, 11, -12);
    worldRefs.sun.target.position.set(zoneX, 1.0, -1.5);
    worldRefs.sun.target.updateMatrixWorld();

    if (worldRefs.fillLight) {
      worldRefs.fillLight.intensity = L.fillI;
      worldRefs.fillLight.position.set(zoneX - 10, 6.5, 14);
    }

    worldRefs.sky.uniforms.uTop.value.set(L.top);
    worldRefs.sky.uniforms.uMid.value.set(L.mid);
    worldRefs.sky.uniforms.uHor.value.set(L.hor);
    worldRefs.sky.uniforms.uSunSize.value = L.sunSize;

    if (worldRefs.clouds?.uniforms) {
      worldRefs.clouds.uniforms.uTopColor.value.set(L.cloudTop);
      worldRefs.clouds.uniforms.uBotColor.value.set(L.cloudBot);
    }
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

  // Dynamic World Props State per Shot
  const W = {
    zoneX,
    showCargo: S.id === 's01_pour_salt' || S.id === 's06_morning_none',
    showAerialPlane: S.id === 's02_empty_sky' || S.id === 's07_salt_sky',
    planeX: S.id === 's02_empty_sky' ? lerp(-3.5, 3.2, ramp(frame, 101, 192)) : lerp(-4.0, 4.0, ramp(frame, 630, 721)),
    planeY: S.id === 's02_empty_sky' ? 1.4 : 1.6,
    planeZ: -7.5,
    planeRy: Math.PI * 0.42,
    planeRz: -0.14,
    showSkySalt: S.id === 's07_salt_sky',
    showFieldManual: S.id === 's18_isan_tribute' && frame < 1765,
    showFieldRain: S.id === 's19_farmer_wet',
    cloudScale: S.id === 's08_tiny_cloud'
      ? lerp(0.08, 0.42, M.back(ramp(frame, 730, 810)))
      : S.id === 's09_cloud_fat'
      ? lerp(0.42, 1.18, M.easeOut(ramp(frame, 821, 901)))
      : 1.32,
    cloudDark: S.id === 's12_cloud_black' ? M.smooth(ramp(frame, 1048, 1120)) : 0,
    showSandwich: S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black',
    sandwichU: S.id === 's11_sandwich_fly' ? ramp(frame, 964, 1047) : ramp(frame, 1048, 1132),
    showCockpitManual: S.id === 's17_manual_show',
    lidOpen: S.id === 's14_salt_jar'
      ? M.easeOut(ramp(frame, 1275, 1320))
      : S.id === 's20_run_jar'
      ? 1.0 - M.easeIn(ramp(frame, 1922, 1934))
      : 0.0,
    showKitchenRain: S.id === 's20_run_jar' || S.id === 's21_jar_slam',
    inScience: zoneX === 320,
    sciencePull: S.id === 's15_macro_pull' ? M.smooth(ramp(frame, 1385, 1480)) : 1.0,
    scienceDrop: S.id === 's16_macro_drop' ? M.easeIn(ramp(frame, 1525, 1605)) : 0.0,
  };
  updateWorld(worldRefs, W, frame, camera);

  [farmer, officer, pilot].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.65 : 0.10);
  let focusTarget = [zoneX, 1.3, -1.0];
  let cinf = 2.2;
  let badges = null;

  if (S.id === 's01_pour_salt' || S.id === 's06_morning_none') {
    officer.group.visible = true;
    officer.update(camera, {
      pos: [-0.35, 0.08, -0.45], expr: 'focused', pose: 'grab', facing: 1,
      eyeLook: [0.6, -0.3], blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 1),
    });
    focusTarget = [0.1, 1.0, -0.45];
  } else if (S.id === 's02_empty_sky' || S.id === 's07_salt_sky') {
    focusTarget = [W.planeX, W.planeY, W.planeZ];
    cinf = 1.4;
    if (S.id === 's07_salt_sky') badges = [{ text: '✨ เกลือเต็มฟ้า!', x: 0.5, y: 0.15, color: '#FFE047' }];
  } else if (S.id === 's05_farmer_tease') {
    farmer.group.visible = true;
    const isTeasing = frame >= 458;
    farmer.update(camera, {
      pos: [79.45, 0, -1.15], expr: isTeasing ? 'laugh' : 'smug', pose: isTeasing ? 'point' : 'laughHold', facing: 1,
      eyeLook: [0.4, 0.7], blink: blinkAt(frame, 2), mouthOpen: isTeasing ? mouth : 0.3,
      phase: frame * 0.32, ...idle(frame, 2), ...talkBounce(frame, isTeasing ? mouth : 0.3, 'laugh', 2),
    });
    focusTarget = [79.7, 1.25, -1.15];
  } else if (S.id === 's08_tiny_cloud' || S.id === 's09_cloud_fat') {
    focusTarget = [160.0, 2.2, -2.5];
    cinf = 1.2;
    badges = [{ text: S.id === 's08_tiny_cloud' ? '☁️ เมฆก้อนจิ๋วผุดขึ้น!' : '☁️ อ้วนขึ้นเรื่อยๆ!', x: 0.5, y: 0.15, color: '#38BDF8' }];
  } else if (S.id === 's10_pilot_attack') {
    pilot.group.visible = true;
    pilot.update(camera, {
      pos: [182.0, 0.05, -0.25], clipBottom: 0.42, expr: 'focused', pose: 'drive', facing: 1,
      eyeLook: [0, 0], blink: 0, mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 3),
    });
    focusTarget = [182.0, 1.25, -0.35];
    cinf = 0.0;
    badges = [{ text: '✈️ โจมตีเมฆ!', x: 0.5, y: 0.15, color: '#FF3B30' }];
  } else if (S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black') {
    focusTarget = [160.0, 2.3, -2.2];
    cinf = 1.0;
    badges = [{ text: S.id === 's11_sandwich_fly' ? '🥪 ประกบแบบแซนด์วิช!' : '⛈️ เมฆดำปี๋!', x: 0.5, y: 0.15, color: S.id === 's11_sandwich_fly' ? '#FFE047' : '#38BDF8' }];
  } else if (S.id === 's13_farmer_nap') {
    farmer.group.visible = true;
    farmer.update(camera, {
      pos: [80.45, 0.0, -1.05], clipBottom: 0.36, expr: 'laugh', pose: 'laughHold', facing: 1,
      eyeLook: [0, 0], blink: 1, mouthOpen: 0.4, phase: frame * 0.22, ...idle(frame, 2),
    });
    focusTarget = [80.8, 0.78, -1.2];
  } else if (S.id === 's14_salt_jar') {
    focusTarget = [240.0, 1.45, -1.05];
    cinf = 1.6;
    badges = [{ text: '🧂 เกลือดูดน้ำจับเป็นก้อน!', x: 0.5, y: 0.15, color: '#FFE047' }];
  } else if (S.id === 's15_macro_pull' || S.id === 's16_macro_drop') {
    focusTarget = [320.0, 2.0, 0.0];
    cinf = 0.0;
    badges = [{ text: S.id === 's15_macro_pull' ? '💧 ดูดละอองน้ำมารวมกัน' : '🌧️ หนักจนร่วงเป็นฝน!', x: 0.5, y: 0.15, color: '#38BDF8' }];
  } else if (S.id === 's17_manual_show') {
    pilot.group.visible = true;
    pilot.update(camera, {
      pos: [181.75, 0.05, -0.25], clipBottom: 0.42, expr: 'sparkle', pose: 'point', facing: 1,
      eyeLook: [0.3, 0], blink: blinkAt(frame, 3), mouthOpen: 0, phase: frame * 0.25, ...idle(frame, 3),
    });
    focusTarget = [182.0, 1.18, -0.2];
    cinf = 0.0;
    badges = [{ text: '📖 ตำราฝนหลวง ร.9', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's18_isan_tribute') {
    officer.group.visible = true;
    officer.update(camera, {
      pos: [80.0, 0, -0.65], expr: 'normal', pose: frame < 1765 ? 'point' : 'hang', facing: 1,
      eyeLook: [0, 0.7], blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.2, ...idle(frame, 1),
    });
    focusTarget = [80.0, 2.4, -5.0];
    cinf = 1.4;
  } else if (S.id === 's19_farmer_wet') {
    farmer.group.visible = true;
    farmer.update(camera, {
      pos: [80.0, 0, -1.2], expr: 'sweatBurst', pose: 'panic', facing: 1,
      eyeLook: [0, 0.6], blink: 0, mouthOpen: 0.8, phase: frame * 0.42, ...idle(frame, 2), ...talkBounce(frame, 0.85, 'shock', 2),
    });
    focusTarget = [80.0, 1.15, -1.2];
    badges = [{ text: '🌧️ ตื่นมาเปียกโชก!!', x: 0.5, y: 0.15, color: '#38BDF8' }];
  } else if (S.id === 's20_run_jar' || S.id === 's21_jar_slam') {
    farmer.group.visible = true;
    const isSlam = S.id === 's21_jar_slam';
    const fx = isSlam ? 239.42 : lerp(238.1, 239.42, M.easeOut(ramp(frame, 1906, 1938)));
    farmer.update(camera, {
      pos: [fx, 0, -0.75], expr: isSlam ? 'sweat' : 'shock', pose: isSlam ? 'grab' : 'run', facing: 1,
      eyeLook: [isSlam ? 0 : 0.6, 0], blink: 0, mouthOpen: isSlam ? 0.25 : 0.6,
      phase: frame * 0.42, ...idle(frame, 2), ...talkBounce(frame, isSlam ? 0.5 : 0.7, 'shock', 2),
    });
    focusTarget = [239.8, 1.3, -1.0];
    if (isSlam) badges = [{ text: '🧂 รีบปิดฝาโถเกลือ!! 😅', x: 0.5, y: 0.15, color: '#FFE047' }];
  }

  const flashes = [722, 964, 1232, 1382, 1606, 1816, 1930];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.35);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.84,
    inkRadius: 1.36,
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
