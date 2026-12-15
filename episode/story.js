// Synced V10 Reference-Grade Short: "ตำราฝนหลวง — เทเกลือออกจากเครื่องบิน"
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
export const background = '#0c62d8';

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

// Reference-Video Atmospheric Lighting Presets (Cobalt Top -> Pastel Mid -> Creamy-White Horizon Haze!)
const LIGHTS = {
  clearSky: {
    sky: '#75b8f5', ground: '#857756', hemi: 0.52, sun: '#fff0c4', sunI: 3.05, fillI: 0.85,
    top: '#0c62d8', mid: '#56aef7', hor: '#f5f2e6', fog: '#f2efe2', fogNear: 45, fogFar: 220,
    cloudTop: '#ffffff', cloudBot: '#b3cbe6',
    sat: 1.20, gain: 1.08, lift: 0.002, vig: 0.16,
    bloom: 0.22, ao: 0.80, contrast: 1.04, warmTint: '#fff6de', coolTint: '#d4e6ff', shadowTint: '#253152', sunSize: 1.0,
  },
  dryHeat: {
    sky: '#ffd996', ground: '#78613f', hemi: 0.50, sun: '#ffe2a3', sunI: 3.15, fillI: 0.82,
    top: '#126bd6', mid: '#63b4f5', hor: '#f5eedc', fog: '#f0e8d4', fogNear: 28, fogFar: 135,
    cloudTop: '#ffffff', cloudBot: '#b6cce3',
    sat: 1.22, gain: 1.08, lift: 0.002, vig: 0.16,
    bloom: 0.24, ao: 0.82, contrast: 1.04, warmTint: '#fff0c9', coolTint: '#dceaff', shadowTint: '#362d26', sunSize: 1.25,
  },
  stormBrew: {
    sky: '#64748b', ground: '#1e293b', hemi: 0.36, sun: '#cbd5e1', sunI: 2.25, fillI: 0.58,
    top: '#0f172a', mid: '#334155', hor: '#94a3b8', fog: '#64748b', fogNear: 40, fogFar: 180,
    cloudTop: '#64748b', cloudBot: '#1e293b',
    sat: 1.15, gain: 1.06, lift: 0.001, vig: 0.30,
    bloom: 0.28, ao: 0.88, contrast: 1.08, warmTint: '#e2e8f0', coolTint: '#94a3b8', shadowTint: '#0f172a', sunSize: 0.0,
  },
  warmKitchen: {
    sky: '#fff1c9', ground: '#5c3f26', hemi: 0.78, sun: '#ffe3ad', sunI: 2.75, fillI: 0.95,
    top: '#2b2017', mid: '#473322', hor: '#735339', fog: '#6e5036', fogNear: 24, fogFar: 90,
    cloudTop: '#fff5e0', cloudBot: '#94a3b8',
    sat: 1.22, gain: 1.14, lift: 0.003, vig: 0.16,
    bloom: 0.24, ao: 0.82, contrast: 1.04, warmTint: '#fff2d6', coolTint: '#e0ebff', shadowTint: '#2b1e16', sunSize: 0.0,
  },
  scienceSky: {
    sky: '#8fd8fc', ground: '#3b82f6', hemi: 0.62, sun: '#ffffff', sunI: 2.85, fillI: 0.88,
    top: '#38bdf8', mid: '#7dd3fc', hor: '#e0f2fe', fog: '#bae6fd', fogNear: 30, fogFar: 140,
    cloudTop: '#ffffff', cloudBot: '#bae6fd',
    sat: 1.24, gain: 1.08, lift: 0.002, vig: 0.12,
    bloom: 0.34, ao: 0.78, contrast: 1.04, warmTint: '#fffef2', coolTint: '#bae6fd', shadowTint: '#1e3a8a', sunSize: 0.9,
  },
  warmTribute: {
    sky: '#ffdf9e', ground: '#6b5336', hemi: 0.52, sun: '#ffd88a', sunI: 3.10, fillI: 0.85,
    top: '#1868cf', mid: '#6fb5f0', hor: '#f7ead0', fog: '#f0e2c6', fogNear: 30, fogFar: 140,
    cloudTop: '#fff9eb', cloudBot: '#b3c6de',
    sat: 1.22, gain: 1.08, lift: 0.002, vig: 0.18,
    bloom: 0.30, ao: 0.82, contrast: 1.04, warmTint: '#ffedc2', coolTint: '#d6e4ff', shadowTint: '#2e2740', sunSize: 1.35,
  },
  heavyRain: {
    sky: '#94a3b8', ground: '#334155', hemi: 0.72, sun: '#e2e8f0', sunI: 2.35, fillI: 1.05,
    top: '#1e293b', mid: '#334155', hor: '#64748b', fog: '#475569', fogNear: 20, fogFar: 90,
    cloudTop: '#64748b', cloudBot: '#1e293b',
    sat: 1.18, gain: 1.14, lift: 0.003, vig: 0.24,
    bloom: 0.22, ao: 0.80, contrast: 1.05, warmTint: '#e2e8f0', coolTint: '#bae6fd', shadowTint: '#1e293b', sunSize: 0.0,
  },
  rainKitchen: {
    sky: '#e2e8f0', ground: '#63472e', hemi: 0.84, sun: '#ffedd0', sunI: 2.85, fillI: 1.05,
    top: '#1f2937', mid: '#374151', hor: '#4b5563', fog: '#523d2c', fogNear: 20, fogFar: 90,
    cloudTop: '#64748b', cloudBot: '#1e293b',
    sat: 1.20, gain: 1.16, lift: 0.003, vig: 0.16,
    bloom: 0.24, ao: 0.80, contrast: 1.04, warmTint: '#fff0db', coolTint: '#cbd5e1', shadowTint: '#1f1814', sunSize: 0.0,
  },
};

const CAM_KEYS = [
  // 01: Officer pouring burlap salt sack out white open airplane door (micro-fields below!)
  { f: 0,    pos: [0.06, 1.48, 3.45],    look: [0.02, 0.96, -0.28],   fov: 42 },
  { f: 100,  pos: [0.22, 1.44, 3.10],    look: [0.06, 0.94, -0.28],   fov: 40 },
  // 02: Wide aerial shot — plane flying high over endless hazy micro-patchwork rice fields!
  { f: 101,  pos: [1.5, 4.6, -1.2],      look: [0.0, 0.2, -11.0],     fov: 44, cut: true },
  { f: 192,  pos: [-1.2, 4.0, -2.2],     look: [0.5, 0.0, -11.0],     fov: 42 },
  // 03: Low sweep over bright creamy-sand drought earth + Thai hut + sugar palms + distant forest (Zone 2: x=380)
  { f: 193,  pos: [380.0, 0.72, 4.2],    look: [378.0, 1.65, -7.2],   fov: 42, cut: true },
  { f: 307,  pos: [378.6, 0.95, 2.4],    look: [376.5, 1.85, -7.2],   fov: 40 },
  // 04: Pan over rice bunds up to passing white clouds in dry sky
  { f: 308,  pos: [380.0, 1.10, 3.6],    look: [380.0, 4.5, -12.0],   fov: 44, cut: true },
  { f: 408,  pos: [380.8, 1.35, 2.8],    look: [380.5, 7.2, -14.0],   fov: 44 },
  // 05: Minimal White-Head Farmer beside Water Buffalo pointing up & laughing!
  { f: 409,  pos: [380.0, 1.40, 4.05],   look: [380.1, 1.12, -1.4],   fov: 40, cut: true },
  { f: 560,  pos: [379.8, 1.36, 3.35],   look: [380.0, 1.18, -1.4],   fov: 38 },
  // 06: Back at cargo door — still pouring burlap sack
  { f: 561,  pos: [0.06, 1.46, 3.35],    look: [0.02, 0.96, -0.28],   fov: 41, cut: true },
  { f: 629,  pos: [0.18, 1.42, 3.00],    look: [0.06, 0.94, -0.28],   fov: 39 },
  // 07: Sparkling salt crystals filling clear cobalt-to-cream sky!
  { f: 630,  pos: [0.0, 2.2, 0.5],       look: [0.0, 1.6, -9.5],      fov: 44, cut: true },
  { f: 721,  pos: [0.8, 2.4, -0.8],      look: [0.2, 1.5, -9.5],      fov: 42 },
  // 08: Cel-shaded baby cloud pops into existence! (Zone 3: x=660)
  { f: 722,  pos: [660.0, 2.4, 5.8],     look: [660.0, 2.2, -2.5],    fov: 40, cut: true },
  { f: 820,  pos: [660.0, 2.3, 4.8],     look: [660.0, 2.2, -2.5],    fov: 38 },
  // 09: Cloud grows fatter & fluffier
  { f: 821,  pos: [660.0, 2.3, 6.2],     look: [660.0, 2.2, -2.5],    fov: 42, cut: true },
  { f: 901,  pos: [660.6, 2.4, 7.6],     look: [660.0, 2.2, -2.5],    fov: 44 },
  // 10: Pilot Cockpit Close-Up (Zone 3 Cockpit: x=682)
  { f: 902,  pos: [682.0, 1.38, 2.45],   look: [682.0, 1.24, 0.0],    fov: 36, cut: true },
  { f: 963,  pos: [682.0, 1.38, 2.08],   look: [682.0, 1.24, 0.0],    fov: 34 },
  // 11: Side-View Sandwich Attack — TWO BIG PLANES above & below cloud!
  { f: 964,  pos: [660.0, 2.30, 10.2],   look: [660.0, 2.25, -1.4],   fov: 44, cut: true },
  { f: 1047, pos: [660.0, 2.30, 9.5],    look: [660.0, 2.25, -1.4],   fov: 44 },
  // 12: Cloud turns pitch-black storm cloud!
  { f: 1048, pos: [660.0, 2.30, 9.5],    look: [660.0, 2.25, -1.4],   fov: 44, cut: true },
  { f: 1132, pos: [660.0, 2.15, 8.2],    look: [660.0, 2.20, -1.4],   fov: 42, roll: -1.8 * DEG },
  // 13: Farmer napping peacefully underneath the Water Buffalo
  { f: 1133, pos: [380.65, 1.25, 3.65],  look: [380.65, 0.88, -1.55], fov: 42, cut: true },
  { f: 1231, pos: [380.65, 1.18, 3.20],  look: [380.65, 0.85, -1.55], fov: 40 },
  // 14: Warm Kitchen Zoom into Clay Salt Jar on wall shelf (Zone 4: x=840)
  { f: 1232, pos: [840.34, 1.60, 0.65],  look: [840.34, 1.32, -1.72], fov: 36, cut: true },
  { f: 1381, pos: [840.34, 1.64, -0.35], look: [840.34, 1.38, -1.72], fov: 34 },
  // 15: Macro Science — Salt cube pulling moisture droplets inward! (Zone 5: x=980)
  { f: 1382, pos: [980.0, 2.05, 5.2],    look: [980.0, 2.0, 0.0],     fov: 38, cut: true },
  { f: 1480, pos: [980.0, 2.02, 4.2],    look: [980.0, 2.0, 0.0],     fov: 36 },
  // 16: Swells into clear droplet (white cube visible inside!) & falls downward!
  { f: 1481, pos: [980.0, 2.02, 4.4],    look: [980.0, 2.02, 0.0],    fov: 38, cut: true },
  { f: 1545, pos: [980.0, 1.85, 4.4],    look: [980.0, 1.80, 0.0],    fov: 38 },
  { f: 1605, pos: [980.0, 0.60, 4.8],    look: [980.0, -1.6, 0.0],    fov: 40 },
  // 17: Pilot holding crisp "ตำราฝนหลวง" cleanly beside chest
  { f: 1606, pos: [682.12, 1.38, 2.85],  look: [682.12, 1.20, 0.0],   fov: 38, cut: true },
  { f: 1701, pos: [682.12, 1.36, 2.55],  look: [682.12, 1.20, 0.0],   fov: 37 },
  // 18: Royal Tribute — Glossy-black-hair Back-View Officer gazing up at Isan clouds & palms!
  { f: 1702, pos: [380.05, 1.55, 3.45],  look: [380.05, 1.30, -3.5],  fov: 42, cut: true },
  { f: 1815, pos: [380.05, 1.48, 3.05],  look: [380.05, 4.40, -11.0], fov: 44 },
  // 19: Sudden Downpour! Farmer wakes up soaked in heavy rain
  { f: 1816, pos: [380.0, 1.40, 3.15],   look: [380.0, 1.12, -1.2],   fov: 38, cut: true },
  { f: 1905, pos: [380.0, 1.36, 2.65],   look: [380.0, 1.15, -1.2],   fov: 36, roll: 1.8 * DEG },
  // 20: Farmer sprinting cleanly beside wall-mounted salt shelf (ZERO clipping!)
  { f: 1906, pos: [839.92, 1.42, 2.45],  look: [839.92, 1.12, -1.60], fov: 42, cut: true },
  { f: 1945, pos: [839.95, 1.40, 2.15],  look: [839.95, 1.14, -1.60], fov: 40 },
  // 21: Slams salt jar lid shut & nervous clenched-teeth grin finale!
  { f: 1946, pos: [839.95, 1.40, 2.10],  look: [839.95, 1.16, -1.60], fov: 40, cut: true },
  { f: 1975, pos: [839.95, 1.38, 1.88],  look: [839.95, 1.18, -1.60], fov: 38 },
];

const KICKS = [
  { f: 732,  amp: 0.55 },
  { f: 1055, amp: 0.70 },
  { f: 1820, amp: 0.90 },
  { f: 1930, amp: 0.85 },
];

let worldRefs = null;
let farmer = null, officer = null, pilot = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#f2efe2', 45, 220);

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
    zoneX = 380;
  } else if (S.id === 's08_tiny_cloud' || S.id === 's09_cloud_fat' || S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black') {
    zoneX = 660;
  } else if (S.id === 's10_pilot_attack' || S.id === 's17_manual_show') {
    zoneX = 682;
  } else if (S.id === 's14_salt_jar' || S.id === 's20_run_jar' || S.id === 's21_jar_slam') {
    zoneX = 840;
  } else if (S.id === 's15_macro_pull' || S.id === 's16_macro_drop') {
    zoneX = 980;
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
  if (scene.fog) {
    scene.fog.color.set(L.fog);
    scene.fog.near = L.fogNear ?? 36;
    scene.fog.far = L.fogFar ?? 180;
  }

  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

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
    showBuffalo: S.id === 's05_farmer_tease' || S.id === 's13_farmer_nap' || S.id === 's19_farmer_wet',
    showFieldRain: S.id === 's19_farmer_wet',
    cloudScale: S.id === 's08_tiny_cloud'
      ? lerp(0.10, 0.46, M.back(ramp(frame, 730, 810)))
      : S.id === 's09_cloud_fat'
      ? lerp(0.46, 1.18, M.easeOut(ramp(frame, 821, 901)))
      : 1.24,
    cloudDark: S.id === 's12_cloud_black' ? M.smooth(ramp(frame, 1048, 1120)) : 0,
    showSandwich: S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black',
    sandwichU: S.id === 's11_sandwich_fly' ? ramp(frame, 964, 1047) : ramp(frame, 1048, 1132),
    lidOpen: S.id === 's14_salt_jar'
      ? M.easeOut(ramp(frame, 1275, 1320))
      : S.id === 's20_run_jar'
      ? 1.0 - M.easeIn(ramp(frame, 1922, 1934))
      : 0.0,
    showKitchenRain: S.id === 's20_run_jar' || S.id === 's21_jar_slam',
    inScience: zoneX === 980,
    sciencePull: S.id === 's15_macro_pull' ? M.smooth(ramp(frame, 1385, 1480)) : 1.0,
    scienceDrop: S.id === 's16_macro_drop' ? M.easeIn(ramp(frame, 1540, 1605)) : 0.0,
  };
  updateWorld(worldRefs, W, frame, camera);

  [farmer, officer, pilot].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.65 : 0.10);
  let focusTarget = [zoneX, 1.3, -1.0];
  let cinf = 2.0;
  let badges = null;

  if (S.id === 's01_pour_salt' || S.id === 's06_morning_none') {
    officer.group.visible = true;
    officer.update(camera, {
      pos: [-0.36, 0.08, -0.32], expr: 'focused', pose: 'pour', facing: 1,
      eyeLook: [0.6, -0.3], blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 1),
    });
    focusTarget = [0.02, 1.02, -0.28];
    cinf = 1.2;
  } else if (S.id === 's02_empty_sky' || S.id === 's07_salt_sky') {
    focusTarget = [W.planeX, W.planeY, W.planeZ];
    cinf = 1.0;
    if (S.id === 's07_salt_sky') badges = [{ text: '✨ เกลือเต็มฟ้า!', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's05_farmer_tease') {
    farmer.group.visible = true;
    const isTeasing = frame >= 458;
    farmer.update(camera, {
      pos: [379.55, 0, -1.15], expr: isTeasing ? 'laugh' : 'smug', pose: 'laughTease', facing: 1,
      eyeLook: [0.4, -0.7], blink: blinkAt(frame, 2), mouthOpen: isTeasing ? mouth : 0.2,
      phase: frame * 0.32, ...idle(frame, 2), ...talkBounce(frame, isTeasing ? mouth : 0.25, 'laugh', 2),
    });
    focusTarget = [379.9, 1.18, -1.35];
  } else if (S.id === 's08_tiny_cloud' || S.id === 's09_cloud_fat') {
    focusTarget = [660.0, 2.2, -2.5];
    cinf = 1.0;
    badges = [{ text: S.id === 's08_tiny_cloud' ? '☁️ เมฆก้อนจิ๋วผุดขึ้น!' : '☁️ อ้วนขึ้นเรื่อยๆ!', x: 0.5, y: 0.14, color: '#38BDF8' }];
  } else if (S.id === 's10_pilot_attack') {
    pilot.group.visible = true;
    pilot.update(camera, {
      pos: [682.0, -0.10, -0.05], clipBottom: 0.38, expr: 'focused', pose: 'drive', facing: 1,
      eyeLook: [0, 0], blink: 0, mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 3),
    });
    focusTarget = [682.0, 1.24, 0.0];
    cinf = 0.0;
    badges = [{ text: '✈️ โจมตีเมฆ!', x: 0.5, y: 0.14, color: '#FF3B30' }];
  } else if (S.id === 's11_sandwich_fly' || S.id === 's12_cloud_black') {
    focusTarget = [660.0, 2.25, -1.4];
    cinf = 0.8;
    badges = [{ text: S.id === 's11_sandwich_fly' ? '🥪 ประกบแบบแซนด์วิช!' : '⛈️ เมฆดำปี๋!', x: 0.5, y: 0.14, color: S.id === 's11_sandwich_fly' ? '#FFE047' : '#38BDF8' }];
  } else if (S.id === 's13_farmer_nap') {
    farmer.group.visible = true;
    farmer.update(camera, {
      pos: [380.72, 0.02, -1.10], expr: 'sleep', pose: 'nap', facing: 1,
      phase: frame * 0.30,
    });
    focusTarget = [380.65, 0.88, -1.55];
    cinf = 1.2;
  } else if (S.id === 's14_salt_jar') {
    focusTarget = [840.34, 1.34, -1.72];
    cinf = 1.0;
    badges = [{ text: '🧂 เกลือดูดน้ำจับเป็นก้อน!', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's15_macro_pull' || S.id === 's16_macro_drop') {
    focusTarget = [980.0, 1.8, 0.0];
    cinf = 0.0;
    badges = [{ text: S.id === 's15_macro_pull' ? '💧 ดูดละอองน้ำมารวมกัน' : '🌧️ หนักจนร่วงเป็นฝน!', x: 0.5, y: 0.14, color: '#38BDF8' }];
  } else if (S.id === 's17_manual_show') {
    pilot.group.visible = true;
    pilot.update(camera, {
      pos: [681.82, -0.06, -0.05], clipBottom: 0.36, expr: 'sparkle', pose: 'holdManual', facing: 1,
      eyeLook: [0.2, 0], blink: blinkAt(frame, 3), mouthOpen: 0, phase: frame * 0.28, ...idle(frame, 3),
    });
    focusTarget = [682.12, 1.22, 0.0];
    cinf = 0.0;
    badges = [{ text: '📖 ตำราฝนหลวง ร.9', x: 0.5, y: 0.13, color: '#FFE047' }];
  } else if (S.id === 's18_isan_tribute') {
    officer.group.visible = true;
    officer.update(camera, {
      pos: [379.92, 0, -0.75], backView: true, expr: 'normal',
      pose: frame < 1765 ? 'holdManual' : 'idle', facing: 1,
      phase: frame * 0.22, ...idle(frame, 1),
    });
    focusTarget = [380.05, 2.0, -4.5];
    cinf = 1.2;
  } else if (S.id === 's19_farmer_wet') {
    farmer.group.visible = true;
    farmer.update(camera, {
      pos: [380.0, 0, -1.25], expr: 'shock', pose: 'panic', facing: 1,
      wet: true, sweat: true, eyeLook: [0, -0.5], blink: 0, mouthOpen: 0.85,
      phase: frame * 0.45, ...idle(frame, 2), ...talkBounce(frame, 0.85, 'shock', 2),
    });
    focusTarget = [380.0, 1.15, -1.25];
    badges = [{ text: '🌧️ ตื่นมาเปียกโชก!!', x: 0.5, y: 0.14, color: '#38BDF8' }];
  } else if (S.id === 's20_run_jar' || S.id === 's21_jar_slam') {
    farmer.group.visible = true;
    const isSlam = S.id === 's21_jar_slam';
    // Runs cleanly right in front of wall-mounted shelf (z = -1.25 -> ZERO clipping!)
    const fx = isSlam ? 839.72 : lerp(839.05, 839.72, M.easeOut(ramp(frame, 1906, 1938)));
    farmer.update(camera, {
      pos: [fx, 0, -1.25],
      expr: isSlam ? 'grit' : 'shock',
      pose: isSlam ? 'slam' : 'panicRun',
      facing: 1,
      wet: true,
      sweat: true,
      eyeLook: [isSlam ? 0 : 0.6, 0],
      blink: 0,
      mouthOpen: isSlam ? 0.1 : 0.65,
      phase: frame * 0.48,
      ...idle(frame, 2),
      ...talkBounce(frame, isSlam ? 0.35 : 0.7, 'shock', 2),
    });
    focusTarget = [839.95, 1.15, -1.60];
    cinf = 1.2;
    if (isSlam) badges = [{ text: '🧂 รีบปิดฝาโถเกลือ!! 😅', x: 0.5, y: 0.14, color: '#FFE047' }];
  }

  const flashes = [722, 964, 1232, 1382, 1606, 1816, 1930];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.35);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.76,
    inkRadius: 1.25,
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
