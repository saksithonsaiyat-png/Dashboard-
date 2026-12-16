// Synced V10.5 Short: "ขอปี้แฟนบนรถไฟ (กอล์ฟ vs ก้อย)"
// Exact Audio Duration: 68.23s (1:08.23) -> 2,047 frames @ 30 fps | 21 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ขอ "ปี้" แฟนบนรถไฟ! 3 รอบไม่ให้ จนยายเตียงข้างๆ เปิดม่านด่า!! (กอล์ฟ vs ก้อย)';
export const slug = 'golf-koi-train-pee-v10';
export const fps = 30;
export const durationSec = 68.23;
export const totalFrames = 2047;
export const background = '#081a4a';

export const shots = [
  { id: 's01_hook_beg',       name: '01: ถ้าแฟนไม่ให้ปี้ จะขอกี่รอบ?',     start: 0,    end: 112,  light: 'dimSleeper' },
  { id: 's02_rule_shush',     name: '02: กฎข้อ 1 อย่าขอเสียงดัง!',          start: 113,  end: 214,  light: 'dimSleeper' },
  { id: 's03_checklist_3yr',  name: '03: คบกับก้อย 3 ปี ยอมหมดเว้นเรื่องนี้', start: 215,  end: 400,  light: 'popCard' },
  { id: 's04_train_zoom_in',  name: '04: ซูมเข้าตัวรถไฟ (คืนนั้นไฟสลัว)',   start: 401,  end: 472,  light: 'nightTrain' },
  { id: 's05_bed_shake',      name: '05: ม่านปิด เตียงก็สั่น บรรยากาศได้!', start: 473,  end: 618,  light: 'dimSleeper' },
  { id: 's06_round1_ask',     name: '06: รอบ 1 — ที่รัก ขอปี้หน่อย...',     start: 619,  end: 680,  light: 'dimSleeper' },
  { id: 's07_round1_no',      name: '07: ก้อยสวน "บ่ให้!"',                start: 681,  end: 710,  light: 'dimSleeper' },
  { id: 's08_round2_chicken', name: '08: รอบ 2 — เอาไก่ย่างมาล่อ เกลี้ยง!', start: 711,  end: 842,  light: 'dimSleeper' },
  { id: 's09_round2_no',      name: '09: ก้อยขำ "แซ่บหลาย... แต่บ่ให้!"',   start: 843,  end: 912,  light: 'dimSleeper' },
  { id: 's10_round3_plead',   name: '10: รอบ 3 — อ้อนสุดชีวิต แป๊บเดียว!',  start: 913,  end: 1076, light: 'dimSleeper' },
  { id: 's11_round3_pay',     name: '11: ก้อยสวน "แป๊บเดียว กะต้องจ่าย!"',  start: 1077, end: 1122, light: 'dimSleeper' },
  { id: 's12_golf_yell',      name: '12: กอล์ฟโวย "จ่าย?! เราแฟนกันนะ!"',   start: 1123, end: 1255, light: 'dimSleeper' },
  { id: 's13_grandma_burst',  name: '13: ม่านเปิดพรึบ! ยายด่า "นอนบ่หลับ!"', start: 1256, end: 1418, light: 'dimSleeper' },
  { id: 's14_ten_curtains',   name: '14: เปิดอีก 10 ม่าน ทั้งตู้นอนฟังอยู่!', start: 1419, end: 1525, light: 'dimSleeper' },
  { id: 's15_light_switch',   name: '15: ก้อยเปิดไฟ ใส่หมวก หยิบที่ตอก!',   start: 1526, end: 1626, light: 'brightSleeper' },
  { id: 's16_koi_reveal',     name: '16: "ปี้ คือตั๋วรถไฟ! บ่มีเงินบ่ให้!"', start: 1627, end: 1726, light: 'brightSleeper' },
  { id: 's17_dictionary',     name: '17: ภาษาอีสาน "ปี้" แปลว่า "ตั๋ว"',     start: 1727, end: 1834, light: 'popCard' },
  { id: 's18_fourth_wall',    name: '18: แล้วคุณคิดอะไรอยู่?!',             start: 1835, end: 1884, light: 'brightSleeper' },
  { id: 's19_ticket_punch',   name: '19: สุดท้ายใจอ่อน ตอกตั๋วให้แล้ว!',    start: 1885, end: 1972, light: 'popCard' },
  { id: 's20_stand_rooster',  name: '20: ปี้ยืน! ข้างห้องน้ำ + เข่งไก่!',   start: 1973, end: 2018, light: 'brightSleeper' },
  { id: 's21_train_finale',   name: '21: สิบเอ็ดชั่วโมง! รถไฟสู่อีสาน',     start: 2019, end: 2046, light: 'morningIsan' },
];

// Kinetic Thai Subtitles synced frame-by-frame to all 53 speech segments in golf_koi_train_combined.wav
export const subtitles = [
  { start: 0,    end: 50,   words: ['ถ้าแฟนคุณ', 'ไม่ให้[y]ปี้[/y]...'] },
  { start: 51,   end: 112,  words: ['คุณจะกล้าขอ', 'อีกกี่รอบ?'] },
  { start: 113,  end: 158,  words: ['[y]กฎข้อ 1[/y]'] },
  { start: 159,  end: 214,  words: ['[r]อย่าขอเสียงดัง![/r]'] },
  { start: 215,  end: 254,  words: ['ผมชื่อ[y]กอล์ฟ[/y]'] },
  { start: 255,  end: 310,  words: ['คบกับ[y]ก้อย[/y]มา 3 ปี'] },
  { start: 311,  end: 356,  words: ['ทุกเรื่อง[g]ยอมหมด[/g]'] },
  { start: 357,  end: 400,  words: ['ยกเว้น[r]เรื่องนี้![/r]'] },
  { start: 401,  end: 436,  words: ['คืนนั้น...'] },
  { start: 437,  end: 472,  words: ['[y]ไฟสลัว[/y]'] },
  { start: 473,  end: 505,  words: ['[y]ม่านปิด[/y]'] },
  { start: 506,  end: 542,  words: ['[r]เตียงก็สั่น![/r]'] },
  { start: 543,  end: 618,  words: ['บรรยากาศมัน', '[y]ได้เลยครับ...[/y]'] },
  { start: 619,  end: 650,  words: ['"ที่รัก..."'] },
  { start: 651,  end: 680,  words: ['"[y]ขอปี้หน่อย[/y]"'] },
  { start: 681,  end: 710,  words: ['[r]"บ่ให้!"[/r]'] },
  { start: 711,  end: 740,  words: ['[y]รอบสอง[/y]'] },
  { start: 741,  end: 790,  words: ['ผมเอา[y]ไก่ย่าง[/y]มาล่อ'] },
  { start: 791,  end: 842,  words: ['เธอกินหมด[r]ทั้งตัว![/r]'] },
  { start: 843,  end: 880,  words: ['"แซ่บหลาย..."'] },
  { start: 881,  end: 912,  words: ['[r]"แต่บ่ให้!"[/r]'] },
  { start: 913,  end: 948,  words: ['[y]รอบสาม[/y]'] },
  { start: 949,  end: 995,  words: ['ผมอ้อนสุดชีวิต!'] },
  { start: 996,  end: 1026, words: ['"ครั้งเดียว"'] },
  { start: 1027, end: 1052, words: ['"แป๊บเดียว"'] },
  { start: 1053, end: 1076, words: ['"ก็ยอม!"'] },
  { start: 1077, end: 1122, words: ['[r]"แป๊บเดียว กะต้องจ่าย!"[/r]'] },
  { start: 1123, end: 1150, words: ['[r]"จ่าย?!"[/r]'] },
  { start: 1151, end: 1176, words: ['[r]"จ่าย?!"[/r]'] },
  { start: 1177, end: 1218, words: ['"เราแฟนกันนะ!"'] },
  { start: 1219, end: 1292, words: ['ทันใดนั้น ม่านเตียงข้างๆ', 'ก็[y]เปิดพรึบ![/y]'] },
  { start: 1293, end: 1330, words: ['[r]"อีหล่า!"[/r]'] },
  { start: 1331, end: 1375, words: ['"ให้มันไปเถาะ"'] },
  { start: 1376, end: 1418, words: ['[y]"ยายนอนบ่หลับ!"[/y]'] },
  { start: 1419, end: 1468, words: ['แล้วก็เปิดอีก[r]สิบม่าน![/r]'] },
  { start: 1469, end: 1525, words: ['[y]ทั้งตู้นอน[/y]ฟังอยู่!!'] },
  { start: 1526, end: 1562, words: ['ก้อยเลย[y]เปิดไฟ[/y]'] },
  { start: 1563, end: 1586, words: ['[y]ใส่หมวก[/y]'] },
  { start: 1587, end: 1626, words: ['แล้วหยิบ[y]ที่ตอก[/y]ออกมา'] },
  { start: 1627, end: 1680, words: ['"[y]ปี้[/y] คือ[g]ตั๋วรถไฟ![/g]"'] },
  { start: 1681, end: 1726, words: ['[r]"บ่มีเงิน กะบ่ให้!"[/r]'] },
  { start: 1727, end: 1786, words: ['ใช่ครับ ภาษาอีสาน'] },
  { start: 1787, end: 1834, words: ['[y]"ปี้"[/y] แปลว่า [g]"ตั๋ว"[/g]'] },
  { start: 1835, end: 1884, words: ['แล้วคุณ[y]คิดอะไรอยู่?[/y] 😏'] },
  { start: 1885, end: 1924, words: ['สุดท้ายเธอใจอ่อน'] },
  { start: 1925, end: 1972, words: ['คืนนั้นผมได้[g]ปี้[/g]แล้วครับ'] },
  { start: 1973, end: 2010, words: ['[r]ปี้ยืน!![/r]'] },
  { start: 2011, end: 2046, words: ['[y]สิบเอ็ดชั่วโมง!![/y]'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 116, mood: 'playful', vol: 0.24 },
  sfx: [
    { time: 4.3,  type: 'pop',    gain: 0.70 },
    { time: 13.8, type: 'whoosh', gain: 0.70 },
    { time: 22.8, type: 'sting',  gain: 0.75 },
    { time: 28.2, type: 'pop',    gain: 0.65 },
    { time: 36.0, type: 'sting',  gain: 0.80 },
    { time: 42.3, type: 'whoosh', gain: 0.85 },
    { time: 47.6, type: 'alarm',  gain: 0.75 },
    { time: 51.1, type: 'ding',   gain: 0.85 },
    { time: 54.4, type: 'ding',   gain: 0.80 },
    { time: 64.5, type: 'pop',    gain: 0.85 },
    { time: 66.1, type: 'crash',  gain: 0.80 },
  ],
};

const LIGHTS = {
  dimSleeper: {
    sky: '#ffcf87', ground: '#3b2416', hemi: 0.60, sun: '#ffca7a', sunI: 2.1, fillI: 0.82,
    top: '#0f172a', mid: '#1e293b', hor: '#334155', fog: '#2b1f1a', fogNear: 14, fogFar: 55,
    sat: 1.22, gain: 1.12, lift: 0.002, vig: 0.28, bloom: 0.28, ao: 0.84, contrast: 1.05,
    warmTint: '#ffe4b5', coolTint: '#b8c8e6', shadowTint: '#1f161c', sunSize: 0.0,
  },
  brightSleeper: {
    sky: '#ffffff', ground: '#6e5038', hemi: 0.88, sun: '#ffffff', sunI: 2.8, fillI: 1.05,
    top: '#1e293b', mid: '#334155', hor: '#64748b', fog: '#4a3c32', fogNear: 18, fogFar: 70,
    sat: 1.24, gain: 1.14, lift: 0.003, vig: 0.16, bloom: 0.24, ao: 0.80, contrast: 1.04,
    warmTint: '#fffdf5', coolTint: '#e0eeff', shadowTint: '#252638', sunSize: 0.0,
  },
  nightTrain: {
    sky: '#3b5998', ground: '#1e293b', hemi: 0.45, sun: '#fde68a', sunI: 2.3, fillI: 0.70,
    top: '#040b24', mid: '#0c1f4d', hor: '#1e3a73', fog: '#162954', fogNear: 24, fogFar: 130,
    sat: 1.22, gain: 1.10, lift: 0.002, vig: 0.26, bloom: 0.42, ao: 0.84, contrast: 1.06,
    warmTint: '#ffecb3', coolTint: '#93c5fd', shadowTint: '#081229', sunSize: 0.0,
  },
  morningIsan: {
    sky: '#75b8f5', ground: '#6b8c42', hemi: 0.56, sun: '#ffe8a8', sunI: 3.1, fillI: 0.85,
    top: '#0c62d8', mid: '#56aef7', hor: '#f5f2e6', fog: '#ebe8dc', fogNear: 32, fogFar: 165,
    sat: 1.24, gain: 1.08, lift: 0.002, vig: 0.16, bloom: 0.24, ao: 0.80, contrast: 1.04,
    warmTint: '#fff4d6', coolTint: '#d4e6ff', shadowTint: '#23304d', sunSize: 1.15,
  },
  popCard: {
    sky: '#ffffff', ground: '#cbd5e1', hemi: 0.92, sun: '#ffffff', sunI: 2.2, fillI: 0.95,
    top: '#e0f2fe', mid: '#f1f5f9', hor: '#ffffff', fog: '#f8fafc', fogNear: 30, fogFar: 120,
    sat: 1.22, gain: 1.08, lift: 0.002, vig: 0.12, bloom: 0.18, ao: 0.78, contrast: 1.04,
    warmTint: '#ffffff', coolTint: '#e2e8f0', shadowTint: '#334155', sunSize: 0.0,
  },
};

const CAM_KEYS = [
  // 01: Hook — Golf begging on knees in sleeper aisle! (Zone 2: x=120)
  { f: 0,    pos: [120.0, 1.48, 3.25],   look: [120.0, 1.18, -0.2],   fov: 40 },
  { f: 112,  pos: [120.0, 1.45, 2.75],   look: [120.0, 1.22, -0.2],   fov: 38 },
  // 02: Rule #1 — Golf shushing camera down sleeper corridor!
  { f: 113,  pos: [120.0, 1.42, 2.35],   look: [120.0, 1.26, -0.2],   fov: 35, cut: true },
  { f: 214,  pos: [120.0, 1.42, 1.98],   look: [120.0, 1.28, -0.2],   fov: 34 },
  // 03: 3-Year Checklist Card (Zone 3: x=240, card at x=235.8)
  { f: 215,  pos: [235.8, 1.90, 5.20],   look: [235.8, 1.90, 0.0],    fov: 38, cut: true },
  { f: 400,  pos: [235.8, 1.90, 4.65],   look: [235.8, 1.90, 0.0],    fov: 37 },
  // 04: EXTERIOR REAL train_car.glb -> CINEMATIC ZOOM STRAIGHT INTO GLOWING WINDOW! (Zone 1: x=0)
  { f: 401,  pos: [0.8, 2.35, 11.2],     look: [0.6, 2.05, 0.0],      fov: 44, cut: true },
  { f: 448,  pos: [0.6, 2.20, 4.8],      look: [0.6, 2.15, 1.5],      fov: 40 },
  { f: 472,  pos: [0.6, 2.15, 1.95],     look: [0.6, 2.15, 0.0],      fov: 34 },
  // 05: INSIDE SLEEPER CAR — Curtain closed & Shaking Bunk Bed! (Zone 2: x=120)
  { f: 473,  pos: [120.55, 1.68, 2.25],  look: [118.45, 1.05, 0.0],   fov: 42, cut: true },
  { f: 618,  pos: [120.35, 1.62, 1.85],  look: [118.45, 1.08, 0.0],   fov: 40 },
  // 06: Round 1 — Golf whispering pleadingly to Koi!
  { f: 619,  pos: [119.85, 1.44, 2.55],  look: [119.85, 1.20, -0.35], fov: 38, cut: true },
  { f: 680,  pos: [119.75, 1.42, 2.25],  look: [119.75, 1.22, -0.35], fov: 36 },
  // 07: Round 1 — Koi flatly crossing arms "บ่ให้!"
  { f: 681,  pos: [120.35, 1.42, 2.10],  look: [120.35, 1.22, -0.35], fov: 34, cut: true },
  { f: 710,  pos: [120.35, 1.42, 1.85],  look: [120.35, 1.24, -0.35], fov: 33 },
  // 08: Round 2 — Close-up Grilled Chicken on Banana Leaf -> Swaps to Bone Skeleton!
  { f: 711,  pos: [119.75, 1.48, 1.75],  look: [118.70, 0.88, 0.18],  fov: 38, cut: true },
  { f: 842,  pos: [119.45, 1.40, 1.35],  look: [118.70, 0.85, 0.18],  fov: 36 },
  // 09: Round 2 — Koi giggling behind hand "แซ่บหลาย... แต่บ่ให้!"
  { f: 843,  pos: [120.35, 1.42, 2.15],  look: [120.35, 1.22, -0.35], fov: 34, cut: true },
  { f: 912,  pos: [120.35, 1.42, 1.90],  look: [120.35, 1.24, -0.35], fov: 33 },
  // 10: Round 3 — Golf crying waterfalls begging desperately!
  { f: 913,  pos: [119.65, 1.44, 2.45],  look: [119.65, 1.20, -0.35], fov: 36, cut: true },
  { f: 1076, pos: [119.65, 1.40, 1.85],  look: [119.65, 1.24, -0.35], fov: 34 },
  // 11: Round 3 — Koi deadpan "แป๊บเดียว กะต้องจ่าย!"
  { f: 1077, pos: [120.35, 1.42, 2.05],  look: [120.35, 1.22, -0.35], fov: 34, cut: true },
  { f: 1122, pos: [120.35, 1.42, 1.78],  look: [120.35, 1.24, -0.35], fov: 32 },
  // 12: Golf yelling shocked "จ่าย?! เราแฟนกันนะ!"
  { f: 1123, pos: [119.85, 1.46, 2.65],  look: [119.85, 1.20, -0.35], fov: 38, cut: true },
  { f: 1255, pos: [119.85, 1.42, 2.05],  look: [119.85, 1.22, -0.35], fov: 36, roll: -2.2 * DEG },
  // 13: Grandma's red curtain BURSTS OPEN! Furious Grandma in hair curlers!
  { f: 1256, pos: [119.65, 1.50, 2.25],  look: [121.35, 1.30, 0.0],   fov: 38, cut: true },
  { f: 1418, pos: [119.85, 1.46, 1.80],  look: [121.35, 1.32, 0.0],   fov: 35 },
  // 14: WIDE PERSPECTIVE CORRIDOR — ALL 10 CURTAINS BURST OPEN WITH NOSY PASSENGERS!
  { f: 1419, pos: [120.0, 1.62, 4.40],   look: [120.0, 1.32, -6.5],   fov: 48, cut: true },
  { f: 1525, pos: [120.0, 1.56, 3.20],   look: [120.0, 1.32, -6.5],   fov: 46 },
  // 15: LIGHTS FLASH BRIGHT! Koi puts on Railway Conductor Cap & pulls out Ticket Puncher!
  { f: 1526, pos: [120.15, 1.46, 2.65],  look: [120.15, 1.22, -0.35], fov: 38, cut: true },
  { f: 1626, pos: [120.15, 1.44, 2.10],  look: [120.15, 1.24, -0.35], fov: 35 },
  // 16: Koi Conductor Reveal — "ปี้ คือตั๋วรถไฟ! บ่มีเงิน กะบ่ให้!"
  { f: 1627, pos: [120.0, 1.46, 2.95],   look: [120.0, 1.22, -0.35],  fov: 38, cut: true },
  { f: 1726, pos: [120.0, 1.44, 2.45],   look: [120.0, 1.24, -0.35],  fov: 36 },
  // 17: Isan Dictionary Card — "ปี้ = ตั๋ว" (Zone 3: x=240, card at x=244.6)
  { f: 1727, pos: [244.6, 1.90, 5.20],   look: [244.6, 1.90, 0.0],    fov: 38, cut: true },
  { f: 1834, pos: [244.6, 1.90, 4.65],   look: [244.6, 1.90, 0.0],    fov: 37 },
  // 18: Golf smug fourth-wall break — "แล้วคุณคิดอะไรอยู่?"
  { f: 1835, pos: [119.85, 1.44, 2.15],  look: [119.85, 1.26, -0.35], fov: 34, cut: true },
  { f: 1884, pos: [119.85, 1.44, 1.85],  look: [119.85, 1.26, -0.35], fov: 33 },
  // 19: Giant Train Ticket Card + Pink Heart Punch Pop! (Zone 3: x=240, ticket at x=240)
  { f: 1885, pos: [240.0, 1.90, 4.60],   look: [240.0, 1.90, 0.0],    fov: 38, cut: true },
  { f: 1972, pos: [240.0, 1.90, 4.05],   look: [240.0, 1.90, 0.0],    fov: 36 },
  // 20: HILARIOUS PAYOFF — Golf crying with Standing Ticket by "ห้องน้ำ ไม่ว่าง" + Rooster in Basket!
  { f: 1973, pos: [120.0, 1.44, -7.85],  look: [120.0, 1.18, -11.8],  fov: 42, cut: true },
  { f: 2018, pos: [120.0, 1.42, -8.35],  look: [120.0, 1.20, -11.8],  fov: 40 },
  // 21: FINALE WIDE SHOT — Morning train_car.glb speeding through Isan palms ("11 ชั่วโมง!")
  { f: 2019, pos: [-2.0, 3.2, 13.5],     look: [0.0, 1.8, 0.0],       fov: 44, cut: true },
  { f: 2046, pos: [1.5, 3.4, 15.2],      look: [0.0, 1.8, 0.0],       fov: 44 },
];

const KICKS = [
  { f: 685,  amp: 0.65 },
  { f: 1082, amp: 0.70 },
  { f: 1270, amp: 0.85 },
  { f: 1428, amp: 0.75 },
  { f: 1536, amp: 0.80 },
  { f: 1975, amp: 0.85 },
];

let worldRefs = null;
let golf = null, koi = null, koiCond = null, grandma = null;
let paxCards = [];

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#2b1f1a', 14, 55);

  golf    = new Card({ outfit: OUTFITS.golf, height: 1.72, maxYaw: 0.42 });
  koi     = new Card({ outfit: OUTFITS.koiCasual, height: 1.66, maxYaw: 0.42 });
  koiCond = new Card({ outfit: OUTFITS.koiConductor, height: 1.68, maxYaw: 0.42 });
  grandma = new Card({ outfit: OUTFITS.grandma, height: 1.58, maxYaw: 0.42 });

  const paxOutfits = [OUTFITS.paxA, OUTFITS.paxB, OUTFITS.paxC, OUTFITS.paxA, OUTFITS.paxB, OUTFITS.paxC];
  paxCards = paxOutfits.map((of) => new Card({ outfit: of, height: 1.62, maxYaw: 0.42 }));

  [golf, koi, koiCond, grandma, ...paxCards].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.dimSleeper;

  let zoneX = 120;
  if (S.id === 's04_train_zoom_in' || S.id === 's21_train_finale') zoneX = 0;
  else if (S.id === 's03_checklist_3yr' || S.id === 's17_dictionary' || S.id === 's19_ticket_punch') zoneX = 240;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;

    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 10, 11, 12);
    worldRefs.sun.target.position.set(zoneX, 1.0, -1.5);
    worldRefs.sun.target.updateMatrixWorld();

    if (worldRefs.fillLight) {
      worldRefs.fillLight.intensity = L.fillI;
      worldRefs.fillLight.position.set(zoneX - 8, 6.5, 14);
    }

    worldRefs.sky.uniforms.uTop.value.set(L.top);
    worldRefs.sky.uniforms.uMid.value.set(L.mid);
    worldRefs.sky.uniforms.uHor.value.set(L.hor);
    worldRefs.sky.uniforms.uSunSize.value = L.sunSize;
  }
  if (scene.fog) {
    scene.fog.color.set(L.fog);
    scene.fog.near = L.fogNear;
    scene.fog.far = L.fogFar;
  }

  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

  const W = {
    zoneX,
    isNightTrain: S.id === 's04_train_zoom_in',
    cabinBright: frame >= 1534,
    bedShake: S.id === 's05_bed_shake' ? 1.0 : 0.0,
    heroCurtainOpen: S.id === 's05_bed_shake' ? 0.35 : 1.0,
    grandmaCurtainOpen: frame >= 1265 ? M.back(ramp(frame, 1265, 1280)) : 0.0,
    allCurtainsOpen: frame >= 1425 ? M.back(ramp(frame, 1425, 1445)) : 0.0,
    showChicken: S.id === 's08_round2_chicken',
    chickenEaten: frame >= 795,
    heartPunchScale: frame >= 1932 ? M.back(ramp(frame, 1932, 1948)) : 0.0,
  };
  updateWorld(worldRefs, W, frame, camera);

  [golf, koi, koiCond, grandma, ...paxCards].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.65 : 0.10);
  const koiSpeaking = (frame >= 685 && frame <= 701) || (frame >= 847 && frame <= 905) || (frame >= 1082 && frame <= 1118) || (frame >= 1630 && frame <= 1720);
  const grandmaSpeaking = (frame >= 1295 && frame <= 1415);
  const golfSpeaking = !koiSpeaking && !grandmaSpeaking;

  let focusTarget = [zoneX, 1.3, -0.5];
  let cinf = 1.6;
  let badges = null;

  if (S.id === 's01_hook_beg') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [120.0, 0, -0.2], expr: 'plead', pose: 'beg', facing: 1, tears: true,
      eyeLook: [0, 0], blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0.2,
      phase: frame * 0.35, ...idle(frame, 1), ...talkBounce(frame, mouth, 'normal', 1),
    });
    focusTarget = [120.0, 1.22, -0.2];
  } else if (S.id === 's02_rule_shush') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [120.0, 0, -0.2], expr: 'focused', pose: 'shush', facing: 1,
      eyeLook: [0, 0], blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0,
      phase: frame * 0.30, ...idle(frame, 1),
    });
    focusTarget = [120.0, 1.26, -0.2];
    badges = [{ text: '🤫 กฎข้อ 1: ห้ามเสียงดัง!', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's03_checklist_3yr') {
    focusTarget = [235.8, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's04_train_zoom_in') {
    focusTarget = [0.6, 2.15, 0.5];
    cinf = 0.8;
    badges = [{ text: '🚂 บนรถไฟตู้นอนกลางดึก...', x: 0.5, y: 0.14, color: '#FDE047' }];
  } else if (S.id === 's05_bed_shake') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [118.65, 0.65, 0.0], expr: 'smug', pose: 'lieAwake', facing: 1,
      eyeLook: [0.2, -0.2], blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0,
      phase: frame * 0.42,
    });
    focusTarget = [118.5, 1.05, 0.0];
    badges = [{ text: '💥 เอี๊ยด! เอี๊ยด! เตียงสั่น...', x: 0.5, y: 0.14, color: '#F472B6' }];
  } else if (S.id === 's06_round1_ask' || S.id === 's07_round1_no') {
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.52, 0, -0.35], expr: S.id === 's07_round1_no' ? 'shock' : 'plead', pose: 'beg', facing: 1,
      eyeLook: [0.6, 0], blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0,
      phase: frame * 0.35, ...idle(frame, 1),
    });
    koi.update(camera, {
      pos: [120.38, 0, -0.35], expr: 'deadpan', pose: 'cross', facing: -1,
      eyeLook: [-0.5, 0], blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0,
      phase: frame * 0.28, ...idle(frame, 2), ...talkBounce(frame, koiSpeaking ? mouth : 0, 'normal', 2),
    });
    focusTarget = S.id === 's07_round1_no' ? [120.35, 1.24, -0.35] : [119.8, 1.22, -0.35];
    badges = [{ text: S.id === 's06_round1_ask' ? '🙏 รอบที่ 1' : '🙅‍♀️ บ่ให้!', x: 0.5, y: 0.14, color: S.id === 's06_round1_ask' ? '#38BDF8' : '#FF3B30' }];
  } else if (S.id === 's08_round2_chicken') {
    focusTarget = [118.7, 0.86, 0.18];
    cinf = 0.8;
    badges = [{ text: frame < 795 ? '🍗 รอบที่ 2: เอาไก่ย่างมาล่อ!' : '🦴 เกลี้ยงทั้งตัว!!', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's09_round2_no') {
    koi.group.visible = true;
    const isRefuse = frame >= 882;
    koi.update(camera, {
      pos: [120.35, 0, -0.35], expr: isRefuse ? 'deadpan' : 'giggle', pose: isRefuse ? 'cross' : 'giggle', facing: -1,
      eyeLook: [-0.2, 0], blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0.2,
      phase: frame * 0.32, ...idle(frame, 2), ...talkBounce(frame, koiSpeaking ? mouth : 0.2, 'laugh', 2),
    });
    focusTarget = [120.35, 1.24, -0.35];
  } else if (S.id === 's10_round3_plead' || S.id === 's11_round3_pay') {
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.55, 0, -0.35], expr: 'cry', pose: 'beg', facing: 1, tears: true,
      eyeLook: [0.6, 0], blink: 0, mouthOpen: golfSpeaking ? mouth : 0.4,
      phase: frame * 0.42, ...idle(frame, 1), ...talkBounce(frame, golfSpeaking ? mouth : 0.3, 'shock', 1),
    });
    koi.update(camera, {
      pos: [120.38, 0, -0.35], expr: 'focused', pose: 'point', facing: -1,
      eyeLook: [-0.6, 0], blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0,
      phase: frame * 0.30, ...idle(frame, 2), ...talkBounce(frame, koiSpeaking ? mouth : 0, 'normal', 2),
    });
    focusTarget = S.id === 's11_round3_pay' ? [120.35, 1.24, -0.35] : [119.65, 1.22, -0.35];
    badges = [{ text: S.id === 's10_round3_plead' ? '😭 รอบที่ 3: อ้อนสุดชีวิต!' : '💸 แป๊บเดียวก็ต้องจ่าย!', x: 0.5, y: 0.14, color: S.id === 's10_round3_plead' ? '#38BDF8' : '#FFE047' }];
  } else if (S.id === 's12_golf_yell') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [119.85, 0, -0.35], expr: 'shock', pose: 'panic', facing: 1, sweat: true,
      eyeLook: [0.3, 0], blink: 0, mouthOpen: golfSpeaking ? mouth : 0.8,
      phase: frame * 0.48, ...idle(frame, 1), ...talkBounce(frame, 0.85, 'shock', 1),
    });
    focusTarget = [119.85, 1.22, -0.35];
    badges = [{ text: '😱 จ่าย?! เราแฟนกันนะ!!', x: 0.5, y: 0.14, color: '#FF3B30' }];
  } else if (S.id === 's13_grandma_burst') {
    grandma.group.visible = true;
    grandma.update(camera, {
      pos: [121.25, 0.15, 0.0], clipBottom: 0.28, expr: 'angry', pose: 'scold', facing: -1,
      eyeLook: [-0.5, 0], blink: 0, mouthOpen: grandmaSpeaking ? mouth : 0.4,
      phase: frame * 0.42, ...idle(frame, 3), ...talkBounce(frame, grandmaSpeaking ? mouth : 0.4, 'shock', 3),
    });
    focusTarget = [121.35, 1.32, 0.0];
    badges = [{ text: '👵 ม่านเตียงข้างๆ เปิดพรึบ!!', x: 0.5, y: 0.14, color: '#F472B6' }];
  } else if (S.id === 's14_ten_curtains') {
    // 6 Nosy Passengers popping out of open sleeper curtains on BOTH sides of the red carpet aisle!
    const peekCoords = [
      [119.05, 0.25, -2.5,  1],
      [120.95, 0.25, -2.5, -1],
      [119.05, 0.25, -5.0,  1],
      [120.95, 0.25, -5.0, -1],
      [119.05, 0.25, -7.5,  1],
      [120.95, 0.25, -7.5, -1],
    ];
    paxCards.forEach((p, idx) => {
      const [px, py, pz, pf] = peekCoords[idx];
      p.group.visible = true;
      p.update(camera, {
        pos: [px, py, pz], clipBottom: 0.34, expr: 'shock', pose: 'peek', facing: pf,
        eyeLook: [0, 0], blink: blinkAt(frame + idx * 17, idx + 4), mouthOpen: 0.3,
        phase: frame * 0.32 + idx, ...idle(frame, idx + 4),
      });
    });
    focusTarget = [120.0, 1.32, -5.0];
    cinf = 0.8;
    badges = [{ text: '👀 เปิดอีก 10 ม่าน! ทั้งตู้นอนฟังอยู่!!', x: 0.5, y: 0.14, color: '#FFE047', size: 42 }];
  } else if (S.id === 's15_light_switch' || S.id === 's16_koi_reveal') {
    const showUniform = frame >= 1565;
    const activeKoi = showUniform ? koiCond : koi;
    activeKoi.group.visible = true;
    activeKoi.update(camera, {
      pos: [120.22, 0, -0.35],
      backView: frame < 1558,
      expr: showUniform ? 'focused' : 'normal',
      pose: frame >= 1588 ? 'punchTicket' : 'idle',
      facing: -1,
      eyeLook: [-0.3, 0],
      blink: blinkAt(frame, 2),
      mouthOpen: koiSpeaking ? mouth : 0,
      phase: frame * 0.32,
      ...idle(frame, 2),
      ...talkBounce(frame, koiSpeaking ? mouth : 0, 'normal', 2),
    });
    if (S.id === 's16_koi_reveal') {
      golf.group.visible = true;
      golf.update(camera, {
        pos: [119.45, 0, -0.35], expr: 'shock', pose: 'panic', facing: 1, sweat: true,
        eyeLook: [0.6, 0], blink: 0, mouthOpen: 0.6, phase: frame * 0.36, ...idle(frame, 1),
      });
      badges = [{ text: '🎫 ปี้ = ตั๋วรถไฟ!!', x: 0.5, y: 0.14, color: '#4ADE80' }];
    } else {
      badges = [{ text: '💡 เปิดไฟ! ใส่หมวก! หยิบที่ตอก!', x: 0.5, y: 0.14, color: '#FFE047' }];
    }
    focusTarget = [120.1, 1.24, -0.35];
  } else if (S.id === 's17_dictionary') {
    focusTarget = [244.6, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's18_fourth_wall') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [119.85, 0, -0.35], expr: 'smug', pose: 'hip', facing: 1,
      eyeLook: [0, 0], blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0.2,
      phase: frame * 0.30, ...idle(frame, 1),
    });
    focusTarget = [119.85, 1.26, -0.35];
    badges = [{ text: '😏 แล้วคุณคิดอะไรอยู่?!', x: 0.5, y: 0.14, color: '#FFE047' }];
  } else if (S.id === 's19_ticket_punch') {
    focusTarget = [240.0, 1.9, 0];
    cinf = 0.0;
    badges = [{ text: '❤️ เธอใจอ่อน ตอกปี้ให้แล้ว!', x: 0.5, y: 0.14, color: '#F472B6' }];
  } else if (S.id === 's20_stand_rooster') {
    // Golf crying holding standing ticket right next to occupied bathroom & ROOSTER IN BASKET!
    golf.group.visible = true;
    golf.update(camera, {
      pos: [119.95, 0, -11.45], expr: 'cry', pose: 'cryStand', facing: 1, tears: true,
      eyeLook: [0, 0], blink: 0, mouthOpen: golfSpeaking ? mouth : 0.4,
      phase: frame * 0.42, ...idle(frame, 1),
    });
    // Crowded passengers behind Golf
    paxCards[0].group.visible = true;
    paxCards[0].update(camera, { pos: [119.15, 0, -12.1], expr: 'deadpan', pose: 'idle', facing: 1, phase: frame * 0.2 });
    paxCards[1].group.visible = true;
    paxCards[1].update(camera, { pos: [120.85, 0, -12.1], expr: 'sleep', pose: 'idle', facing: -1, phase: frame * 0.2 });

    focusTarget = [120.0, 1.18, -11.6];
    cinf = 0.8;
    badges = [{ text: '😭 ปี้ยืน!! ข้างห้องน้ำ + เข่งไก่!', x: 0.5, y: 0.14, color: '#FF3B30' }];
  } else if (S.id === 's21_train_finale') {
    focusTarget = [0, 1.8, 0];
    cinf = 0.6;
    badges = [{ text: '🚂 11 ชั่วโมง! ปี้ = ตั๋วรถไฟ 😂', x: 0.5, y: 0.14, color: '#FFE047' }];
  }

  const flashes = [472, 1265, 1425, 1534, 1727, 1885, 1973];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 5) flash = Math.max(flash, (1 - (frame - ff) / 5) * 0.48);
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
