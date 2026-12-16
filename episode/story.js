// Synced V11 Reference-Standard Short: "ขอปี้แฟนบนรถไฟ (กอล์ฟ vs ก้อย)"
// Exact Audio Duration: 68.23s (1:08.23) -> 2,047 frames @ 30 fps | 21 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ขอ "ปี้" แฟนบนรถไฟ! 3 รอบไม่ให้ จนยายเตียงข้างๆ เปิดม่านด่า!! (กอล์ฟ vs ก้อย)';
export const slug = 'golf-koi-train-pee-v11';
export const fps = 30;
export const durationSec = 68.23;
export const totalFrames = 2047;
export const background = '#241610';

export const shots = [
  { id: 's01_hook_beg',       name: '01: ถ้าแฟนไม่ให้ปี้ จะขอกี่รอบ?',     start: 0,    end: 112,  light: 'dimWarm' },
  { id: 's02_rule_shush',     name: '02: กฎข้อ 1 อย่าขอเสียงดัง!',          start: 113,  end: 214,  light: 'dimWarm' },
  { id: 's03_checklist_3yr',  name: '03: คบกับก้อย 3 ปี ยอมหมดเว้นเรื่องนี้', start: 215,  end: 400,  light: 'flatCard' },
  { id: 's04_train_exterior', name: '04: คืนนั้น บนรถไฟตู้นอน...',          start: 401,  end: 472,  light: 'nightExt' },
  { id: 's05_bed_shake',      name: '05: ม่านปิด เตียงก็สั่น (Top-Down!)',  start: 473,  end: 618,  light: 'dimWarm' },
  { id: 's06_round1_ask',     name: '06: รอบ 1 — ที่รัก ขอปี้หน่อย...',     start: 619,  end: 680,  light: 'dimWarm' },
  { id: 's07_round1_no',      name: '07: ก้อยสวน "บ่ให้!"',                start: 681,  end: 710,  light: 'dimWarm' },
  { id: 's08_round2_chicken', name: '08: รอบ 2 — ไก่ย่างบนใบตอง เกลี้ยง!',  start: 711,  end: 842,  light: 'flatCard' },
  { id: 's09_round2_no',      name: '09: ก้อยขำปิดปาก "แซ่บหลาย แต่บ่ให้!"', start: 843,  end: 912,  light: 'dimWarm' },
  { id: 's10_round3_plead',   name: '10: รอบ 3 — กอล์ฟร้องไห้อ้อนสุดชีวิต!', start: 913,  end: 1076, light: 'dimWarm' },
  { id: 's11_round3_pay',     name: '11: ก้อยสวน "แป๊บเดียว กะต้องจ่าย!"',  start: 1077, end: 1122, light: 'dimWarm' },
  { id: 's12_golf_yell',      name: '12: กอล์ฟเถียง "จ่าย?! เราแฟนกันนะ!"', start: 1123, end: 1255, light: 'dimWarm' },
  { id: 's13_grandma_burst',  name: '13: ม่านเปิดพรึบ! ยายด่า "นอนบ่หลับ!"', start: 1256, end: 1418, light: 'dimWarm' },
  { id: 's14_ten_curtains',   name: '14: เปิดอีก 10 ม่าน ชะโงกฟังทั้งตู้!', start: 1419, end: 1525, light: 'dimWarm' },
  { id: 's15_light_switch',   name: '15: ก้อยเปิดไฟสว่าง ใส่หมวก หยิบที่ตอก!', start: 1526, end: 1626, light: 'brightCool' },
  { id: 's16_koi_reveal',     name: '16: "ปี้ คือตั๋วรถไฟ! บ่มีเงินบ่ให้!"', start: 1627, end: 1726, light: 'brightCool' },
  { id: 's17_dictionary',     name: '17: พจนานุกรมคนคิดลึก "ปี้ = ตั๋ว"',   start: 1727, end: 1834, light: 'flatCard' },
  { id: 's18_fourth_wall',    name: '18: แล้วคุณคิดอะไรอยู่?!',             start: 1835, end: 1884, light: 'brightCool' },
  { id: 's19_ticket_punch',   name: '19: สุดท้ายใจอ่อน ตอกตั๋วรูปหัวใจ!',   start: 1885, end: 1972, light: 'flatCard' },
  { id: 's20_stand_rooster',  name: '20: ปี้ยืน! หน้าห้องน้ำ + เข่งไก่!',   start: 1973, end: 2018, light: 'brightCool' },
  { id: 's21_train_finale',   name: '21: สิบเอ็ดชั่วโมง! ปี้ = ตั๋วรถไฟ',   start: 2019, end: 2046, light: 'morningExt' },
];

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
  bgm: { enabled: true, bpm: 116, mood: 'playful', vol: 0.14 },
  sfx: [
    { time: 4.3,  type: 'pop',    gain: 0.65 },
    { time: 13.8, type: 'whoosh', gain: 0.65 },
    { time: 22.8, type: 'sting',  gain: 0.70 },
    { time: 28.2, type: 'pop',    gain: 0.60 },
    { time: 36.0, type: 'sting',  gain: 0.75 },
    { time: 42.3, type: 'whoosh', gain: 0.80 },
    { time: 47.6, type: 'alarm',  gain: 0.70 },
    { time: 51.1, type: 'ding',   gain: 0.80 },
    { time: 54.4, type: 'ding',   gain: 0.75 },
    { time: 64.5, type: 'pop',    gain: 0.80 },
    { time: 66.1, type: 'crash',  gain: 0.75 },
  ],
};

// ZERO-GLOW Reference Lighting (bloom = 0.03 max so characters NEVER glow or wash out!)
const LIGHTS = {
  dimWarm: {
    sky: '#ffdfa8', ground: '#4a311e', hemi: 0.76, sun: '#ffe0a6', sunI: 2.0, fillI: 0.82,
    top: '#1a1210', mid: '#2b1d18', hor: '#3d2920', fog: '#2b1d18', fogNear: 18, fogFar: 65,
    sat: 1.14, gain: 1.06, lift: 0.002, vig: 0.24, bloom: 0.03, ao: 0.72, contrast: 1.04,
    warmTint: '#ffebcc', coolTint: '#cfdbe8', shadowTint: '#241818', sunSize: 0.0,
  },
  brightCool: {
    sky: '#f8fafc', ground: '#64748b', hemi: 0.96, sun: '#ffffff', sunI: 2.3, fillI: 0.95,
    top: '#334155', mid: '#475569', hor: '#94a3b8', fog: '#cbd5e1', fogNear: 24, fogFar: 85,
    sat: 1.14, gain: 1.06, lift: 0.002, vig: 0.14, bloom: 0.02, ao: 0.70, contrast: 1.03,
    warmTint: '#ffffff', coolTint: '#e2efff', shadowTint: '#283042', sunSize: 0.0,
  },
  flatCard: {
    sky: '#ffffff', ground: '#ffffff', hemi: 1.0, sun: '#ffffff', sunI: 1.2, fillI: 0.85,
    top: '#1e293b', mid: '#334155', hor: '#475569', fog: '#334155', fogNear: 40, fogFar: 140,
    sat: 1.10, gain: 1.02, lift: 0.001, vig: 0.10, bloom: 0.01, ao: 0.50, contrast: 1.02,
    warmTint: '#ffffff', coolTint: '#ffffff', shadowTint: '#1e293b', sunSize: 0.0,
  },
  nightExt: {
    sky: '#3b5998', ground: '#1e293b', hemi: 0.65, sun: '#fde68a', sunI: 2.4, fillI: 0.80,
    top: '#0b1433', mid: '#1b2c5e', hor: '#3b518a', fog: '#283b6e', fogNear: 30, fogFar: 160,
    sat: 1.16, gain: 1.08, lift: 0.002, vig: 0.22, bloom: 0.04, ao: 0.72, contrast: 1.04,
    warmTint: '#ffecb3', coolTint: '#a5c8f0', shadowTint: '#0f172a', sunSize: 0.0,
  },
  morningExt: {
    sky: '#8cc2f5', ground: '#7eb555', hemi: 0.72, sun: '#fff2cc', sunI: 2.6, fillI: 0.85,
    top: '#5280d6', mid: '#91bff2', hor: '#f7f4e8', fog: '#eef0e6', fogNear: 38, fogFar: 190,
    sat: 1.18, gain: 1.06, lift: 0.002, vig: 0.12, bloom: 0.03, ao: 0.68, contrast: 1.03,
    warmTint: '#fff5d9', coolTint: '#dbeafe', shadowTint: '#25314d', sunSize: 0.9,
  },
};

// Carefully computed 9:16 camera distances so FULL bodies & cards fit 100% with ZERO clipping!
const CAM_KEYS = [
  // 01: Hook — Golf close-up crying & praying on knees in warm sleeper (Zone 2: x=120)
  { f: 0,    pos: [120.0, 1.38, 2.55],   look: [120.0, 1.24, -0.2],   fov: 38 },
  { f: 112,  pos: [120.0, 1.36, 2.25],   look: [120.0, 1.26, -0.2],   fov: 37 },
  // 02: Rule #1 — Full-Body Side-Profile Golf pointing right in front of pleated teal curtains! (00:02)
  { f: 113,  pos: [120.0, 1.08, 4.65],   look: [120.0, 1.02, -0.2],   fov: 38, cut: true },
  { f: 214,  pos: [120.0, 1.08, 4.35],   look: [120.0, 1.02, -0.2],   fov: 38 },
  // 03: Burgundy 3-Polaroid + Checklist Card (Zone 5A: x=480, d=6.2 -> fits 100% inside 9:16!)
  { f: 215,  pos: [480.0, 1.90, 6.20],   look: [480.0, 1.90, 0.0],    fov: 38, cut: true },
  { f: 400,  pos: [480.0, 1.90, 5.85],   look: [480.0, 1.90, 0.0],    fov: 38 },
  // 04: Night Exterior Real train_car.glb gliding on track (Zone 1: x=0, clean wide view!)
  { f: 401,  pos: [1.5, 3.2, 13.5],      look: [0.0, 1.8, 0.0],       fov: 42, cut: true },
  { f: 472,  pos: [0.4, 2.4, 7.2],       look: [0.0, 1.8, 0.0],       fov: 38 },
  // 05: Top-Down Shaking Bed with Golf in Yellow Striped Pajamas & Heart Blanket! (Zone 4A: x=340, 00:08–00:11)
  { f: 473,  pos: [340.0, 1.90, 5.80],   look: [340.0, 1.90, 0.0],    fov: 38, cut: true },
  { f: 618,  pos: [340.0, 1.90, 5.45],   look: [340.0, 1.90, 0.0],    fov: 38 },
  // 06–07: Round 1 — Full-Body Two-Shot Side-Profile Golf begging & Koi standing arms crossed! (00:14)
  { f: 619,  pos: [120.0, 1.05, 5.20],   look: [120.0, 1.02, -0.2],   fov: 38, cut: true },
  { f: 680,  pos: [120.0, 1.05, 4.95],   look: [120.0, 1.02, -0.2],   fov: 38 },
  { f: 681,  pos: [120.0, 1.05, 4.85],   look: [120.0, 1.05, -0.2],   fov: 37, cut: true },
  { f: 710,  pos: [120.0, 1.05, 4.65],   look: [120.0, 1.05, -0.2],   fov: 37 },
  // 08: Round 2 — Crisp Skewered Grilled Chicken on Banana Leaf -> Swaps to Bones! (Zone 4B: x=360, 00:17)
  { f: 711,  pos: [360.0, 1.95, 5.80],   look: [360.0, 1.95, 0.0],    fov: 38, cut: true },
  { f: 842,  pos: [360.0, 1.95, 5.45],   look: [360.0, 1.95, 0.0],    fov: 38 },
  // 09: Round 2 — Close-up Koi giggling behind hand "แซ่บหลาย... แต่บ่ให้!" (00:20)
  { f: 843,  pos: [120.0, 1.38, 2.55],   look: [120.0, 1.24, -0.2],   fov: 36, cut: true },
  { f: 912,  pos: [120.0, 1.36, 2.30],   look: [120.0, 1.26, -0.2],   fov: 35 },
  // 10: Round 3 — Over-the-Shoulder (Koi's back in foreground) looking at crying Golf begging! (00:22)
  { f: 913,  pos: [120.1, 1.38, 2.75],   look: [119.85, 1.24, -0.35], fov: 37, cut: true },
  { f: 1076, pos: [120.1, 1.36, 2.45],   look: [119.85, 1.26, -0.35], fov: 36 },
  // 11: Round 3 — Over-the-Shoulder (Golf's back in foreground) looking at Koi "แป๊บเดียว กะต้องจ่าย!" (00:25)
  { f: 1077, pos: [119.9, 1.38, 2.75],   look: [120.15, 1.24, -0.35], fov: 37, cut: true },
  { f: 1122, pos: [119.9, 1.36, 2.48],   look: [120.15, 1.26, -0.35], fov: 36 },
  // 12: Golf arguing full-body side-profile with Broken Heart above! (00:28)
  { f: 1123, pos: [120.0, 1.08, 5.10],   look: [120.0, 1.08, -0.2],   fov: 38, cut: true },
  { f: 1255, pos: [120.0, 1.08, 4.75],   look: [120.0, 1.08, -0.2],   fov: 37 },
  // 13: Furious Grandma in pink hair curlers & red anger vein (Full upper/full body, NO cut legs! 00:31–00:34)
  { f: 1256, pos: [120.0, 1.32, 2.85],   look: [120.0, 1.22, -0.2],   fov: 38, cut: true },
  { f: 1418, pos: [120.0, 1.32, 2.48],   look: [120.0, 1.24, -0.2],   fov: 36 },
  // 14: DEEP PERSPECTIVE CORRIDOR — 6 Passengers leaning 45° out of BOTH upper & lower curtains! (Zone 3: x=240, 00:37)
  { f: 1419, pos: [240.0, 1.65, 2.20],   look: [240.0, 1.55, -10.5],  fov: 48, cut: true },
  { f: 1525, pos: [240.0, 1.65, 1.40],   look: [240.0, 1.55, -10.5],  fov: 48 },
  // 15: LIGHTS FLASH COOL WHITE! Koi's Back-View in Conductor Cap & Uniform in Corridor! (00:40)
  { f: 1526, pos: [240.0, 1.44, 1.95],   look: [240.0, 1.32, -5.0],   fov: 40, cut: true },
  { f: 1626, pos: [240.0, 1.44, 1.65],   look: [240.0, 1.32, -5.0],   fov: 39 },
  // 16: Full-Body Side-Profile Conductor Koi pointing at Golf + Floating Overhead Ticket + "ที่นอน 15 / 17"! (00:42)
  { f: 1627, pos: [120.0, 1.18, 5.45],   look: [120.0, 1.20, -0.2],   fov: 39, cut: true },
  { f: 1726, pos: [120.0, 1.18, 5.15],   look: [120.0, 1.20, -0.2],   fov: 38 },
  // 17: Crisp Isan Dictionary Page ("พจนานุกรมคนคิดลึก • ปี้ = ตั๋วรถไฟ") (Zone 5B: x=500, 00:45)
  { f: 1727, pos: [500.0, 1.90, 6.20],   look: [500.0, 1.90, 0.0],    fov: 38, cut: true },
  { f: 1834, pos: [500.0, 1.90, 5.85],   look: [500.0, 1.90, 0.0],    fov: 38 },
  // 18: Golf smug fourth-wall look directly at viewer ("แล้วคุณคิดอะไรอยู่?")
  { f: 1835, pos: [120.0, 1.38, 2.45],   look: [120.0, 1.26, -0.2],   fov: 36, cut: true },
  { f: 1884, pos: [120.0, 1.38, 2.18],   look: [120.0, 1.26, -0.2],   fov: 35 },
  // 19: Sunburst Giant Train Ticket + Heart Punch Hole (Zone 5C: x=520, d=6.4 -> 100% inside frame! 00:48–00:51)
  { f: 1885, pos: [520.0, 1.90, 6.45],   look: [520.0, 1.90, 0.0],    fov: 38, cut: true },
  { f: 1972, pos: [520.0, 1.90, 6.05],   look: [520.0, 1.90, 0.0],    fov: 38 },
  // 20: Standing Ticket Finale by "ห้องน้ำ / ไม่ว่าง" + Rooster.glb in basket + 3 Sacks! (Zone 4C: x=380, 00:54)
  { f: 1973, pos: [380.0, 1.28, 5.45],   look: [380.0, 1.24, -0.2],   fov: 39, cut: true },
  { f: 2018, pos: [380.0, 1.28, 5.15],   look: [380.0, 1.24, -0.2],   fov: 38 },
  // 21: Morning Finale — Real train_car.glb speeding across pastel patchwork rice fields + "ปี้ = ตั๋ว"! (Zone 1: x=0, 00:57)
  { f: 2019, pos: [0.0, 5.2, 16.5],      look: [0.0, 2.6, 0.0],       fov: 42, cut: true },
  { f: 2046, pos: [0.8, 5.0, 15.6],      look: [0.0, 2.6, 0.0],       fov: 42 },
];

const KICKS = [
  { f: 685,  amp: 0.45 },
  { f: 1082, amp: 0.45 },
  { f: 1265, amp: 0.65 },
  { f: 1425, amp: 0.60 },
  { f: 1532, amp: 0.65 },
  { f: 1975, amp: 0.60 },
];

let worldRefs = null;
let golf = null, koi = null, koiCond = null, grandma = null;
let paxCards = [];

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#2b1d18', 18, 65);

  golf    = new Card({ outfit: OUTFITS.golf, height: 1.72, maxYaw: 0.42 });
  koi     = new Card({ outfit: OUTFITS.koiCasual, height: 1.66, maxYaw: 0.42 });
  koiCond = new Card({ outfit: OUTFITS.koiConductor, height: 1.68, maxYaw: 0.42 });
  grandma = new Card({ outfit: OUTFITS.grandma, height: 1.62, maxYaw: 0.42 });

  const paxOutfits = [OUTFITS.paxA, OUTFITS.paxB, OUTFITS.paxC, OUTFITS.paxB, OUTFITS.paxA, OUTFITS.paxC];
  paxCards = paxOutfits.map((of) => new Card({ outfit: of, height: 1.56, maxYaw: 0.42 }));

  [golf, koi, koiCond, grandma, ...paxCards].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.dimWarm;

  let zoneX = 120;
  if (S.id === 's04_train_exterior' || S.id === 's21_train_finale') zoneX = 0;
  else if (S.id === 's14_ten_curtains' || S.id === 's15_light_switch') zoneX = 240;
  else if (S.id === 's05_bed_shake') zoneX = 340;
  else if (S.id === 's08_round2_chicken') zoneX = 360;
  else if (S.id === 's20_stand_rooster') zoneX = 380;
  else if (S.id === 's03_checklist_3yr') zoneX = 480;
  else if (S.id === 's17_dictionary') zoneX = 500;
  else if (S.id === 's19_ticket_punch') zoneX = 520;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;

    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 8, 10, 12);
    worldRefs.sun.target.position.set(zoneX, 1.0, -1.0);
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

  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.005 });
  applyCam(camera, camState);

  const W = {
    zoneX,
    trainX: S.id === 's21_train_finale' ? lerp(-1.5, 4.5, ramp(frame, 2019, 2046)) : lerp(-2.5, 2.5, ramp(frame, 401, 472)),
    showFinaleBanner: S.id === 's21_train_finale',
    cabinBright: frame >= 1530,
    showRefuseStamp: S.id === 's07_round1_no',
    showBrokenHeart: S.id === 's12_golf_yell',
    showOverheadTicket: S.id === 's16_koi_reveal',
    bedShake: S.id === 's05_bed_shake' && frame >= 500 ? 1.0 : 0.0,
    chickenEaten: frame >= 792,
    heartPunchScale: frame >= 1932 ? M.back(ramp(frame, 1932, 1948)) : 0.0,
  };
  updateWorld(worldRefs, W, frame, camera);

  [golf, koi, koiCond, grandma, ...paxCards].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.65 : 0.10);
  const koiSpeaking = (frame >= 685 && frame <= 701) || (frame >= 847 && frame <= 905) || (frame >= 1082 && frame <= 1118) || (frame >= 1630 && frame <= 1720);
  const grandmaSpeaking = (frame >= 1295 && frame <= 1415);
  const golfSpeaking = !koiSpeaking && !grandmaSpeaking;

  let focusTarget = [zoneX, 1.3, -0.2];
  let cinf = 0.8;
  let badges = null;

  if (S.id === 's01_hook_beg') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [120.0, 0, -0.2], view: 'front', expr: 'plead', pose: 'beg', facing: 1, tears: true,
      blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0.15,
      phase: frame * 0.32, ...idle(frame, 1), ...talkBounce(frame, mouth, 'normal', 1),
    });
    focusTarget = [120.0, 1.24, -0.2];
  } else if (S.id === 's02_rule_shush') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [119.95, 0, -0.2], view: 'side', expr: 'focused', pose: 'point', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0,
      phase: frame * 0.30, ...idle(frame, 1),
    });
    focusTarget = [120.0, 1.02, -0.2];
    badges = [{ text: 'กฎข้อ 1 • อย่าขอเสียงดัง!', x: 0.5, y: 0.12, color: '#FFE047' }];
  } else if (S.id === 's03_checklist_3yr') {
    focusTarget = [480.0, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's04_train_exterior') {
    focusTarget = [0, 1.8, 0];
    cinf = 0.6;
  } else if (S.id === 's05_bed_shake') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [340.0, 1.15, 0.0], fixedRot: [0, 0, 0], view: 'topDownBed',
      expr: frame >= 500 ? 'smug' : 'sleep', blink: blinkAt(frame, 1),
      mouthOpen: golfSpeaking ? mouth : 0, phase: frame * 0.42,
    });
    focusTarget = [340.0, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's06_round1_ask' || S.id === 's07_round1_no') {
    // Full-Body Side-Profile Two-Shot! (00:14)
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.45, 0, -0.2], view: 'side', expr: S.id === 's07_round1_no' ? 'shock' : 'plead',
      pose: 'beg', facing: 1, blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0,
      phase: frame * 0.32, ...idle(frame, 1),
    });
    koi.update(camera, {
      pos: [120.52, 0, -0.2], view: 'side', expr: 'deadpan', pose: 'idle', facing: -1,
      blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0,
      phase: frame * 0.28, ...idle(frame, 2),
    });
    focusTarget = [120.0, 1.04, -0.2];
    badges = [{ text: 'ขอรอบที่ 1', x: 0.26, y: 0.12, color: '#FFE047' }];
  } else if (S.id === 's08_round2_chicken') {
    focusTarget = [360.0, 1.95, 0];
    cinf = 0.0;
    badges = [{ text: 'ขอรอบที่ 2 • ไก่ย่าง', x: 0.34, y: 0.12, color: '#FFE047' }];
  } else if (S.id === 's09_round2_no') {
    koi.group.visible = true;
    const isRefuse = frame >= 882;
    koi.update(camera, {
      pos: [120.0, 0, -0.2], view: 'front', expr: isRefuse ? 'deadpan' : 'giggle',
      pose: isRefuse ? 'idle' : 'giggle', facing: 1, blink: blinkAt(frame, 2),
      mouthOpen: koiSpeaking ? mouth : 0.15, phase: frame * 0.32, ...idle(frame, 2),
    });
    focusTarget = [120.0, 1.24, -0.2];
  } else if (S.id === 's10_round3_plead') {
    // Over-the-Shoulder: Koi's back right foreground, Golf crying begging center-left! (00:22)
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.72, 0, -0.35], view: 'front', expr: 'plead', pose: 'beg', facing: 1, tears: true,
      blink: 0, mouthOpen: golfSpeaking ? mouth : 0.35, phase: frame * 0.36, ...idle(frame, 1),
    });
    koi.update(camera, {
      pos: [120.48, -0.06, 0.72], view: 'back', expr: 'normal', pose: 'idle', facing: 1, phase: frame * 0.2,
    });
    focusTarget = [119.72, 1.26, -0.35];
    badges = [{ text: 'ขอรอบที่ 3 • น้ำตา', x: 0.32, y: 0.12, color: '#FFE047' }];
  } else if (S.id === 's11_round3_pay') {
    // Reverse Over-the-Shoulder: Golf's back left foreground, Koi deadpan pointing! (00:25)
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.50, -0.06, 0.72], view: 'back', expr: 'normal', pose: 'idle', facing: 1, phase: frame * 0.2,
    });
    koi.update(camera, {
      pos: [120.22, 0, -0.35], view: 'front', expr: 'focused', pose: 'point', facing: 1,
      blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0.35, phase: frame * 0.32, ...idle(frame, 2),
    });
    focusTarget = [120.22, 1.26, -0.35];
  } else if (S.id === 's12_golf_yell') {
    // Full-Body Side-Profile Argument with Broken Heart above! (00:28)
    golf.group.visible = true;
    koi.group.visible = true;
    golf.update(camera, {
      pos: [119.48, 0, -0.2], view: 'side', expr: 'shock', pose: 'beg', facing: 1,
      blink: 0, mouthOpen: golfSpeaking ? mouth : 0.7, phase: frame * 0.44, ...talkBounce(frame, 0.7, 'shock', 1),
    });
    koi.update(camera, {
      pos: [120.50, 0, -0.2], view: 'side', expr: 'smug', pose: 'idle', facing: -1,
      blink: blinkAt(frame, 2), mouthOpen: 0, phase: frame * 0.28, ...idle(frame, 2),
    });
    focusTarget = [120.0, 1.08, -0.2];
  } else if (S.id === 's13_grandma_burst') {
    // Furious Grandma in pink hair curlers & red anger vein (Full standing rig, ZERO clipped legs! 00:31–00:34)
    grandma.group.visible = true;
    grandma.update(camera, {
      pos: [120.0, 0, -0.2], view: 'front', expr: 'angry', pose: grandmaSpeaking ? 'scold' : 'idle', facing: 1,
      blink: 0, mouthOpen: grandmaSpeaking ? mouth : 0.2, phase: frame * 0.42,
      ...idle(frame, 3), ...talkBounce(frame, grandmaSpeaking ? mouth : 0.2, 'shock', 3),
    });
    focusTarget = [120.0, 1.24, -0.2];
  } else if (S.id === 's14_ten_curtains') {
    // 6 Passengers leaning diagonally 45° out of BOTH upper & lower bunks in Deep Corridor! (00:37)
    const leanCoords = [
      [238.95, 2.05, -2.2,  1],
      [241.05, 2.05, -2.6, -1],
      [238.95, 0.72, -3.2,  1],
      [241.05, 0.72, -3.6, -1],
      [238.95, 2.05, -5.8,  1],
      [241.05, 0.72, -6.2, -1],
    ];
    paxCards.forEach((p, idx) => {
      const [px, py, pz, pf] = leanCoords[idx];
      p.group.visible = true;
      p.update(camera, {
        pos: [px, py, pz], view: 'leanPeek', expr: 'shock', facing: pf,
        blink: blinkAt(frame + idx * 15, idx + 4), mouthOpen: 0.25, phase: frame * 0.3 + idx,
      });
    });
    focusTarget = [240.0, 1.55, -5.0];
  } else if (S.id === 's15_light_switch') {
    // Lights FLASH COOL WHITE! Koi's Back-View in Conductor Cap + Passengers leaning behind! (00:40)
    const activeKoi = frame >= 1562 ? koiCond : koi;
    activeKoi.group.visible = true;
    activeKoi.update(camera, {
      pos: [240.0, 0.08, -0.35], view: 'back', expr: 'normal', pose: 'hip', facing: 1, phase: frame * 0.26,
    });
    const bgPeers = [[238.95, 1.15, -3.2, 1], [241.05, 1.95, -3.6, -1], [241.05, 1.05, -5.2, -1]];
    bgPeers.forEach(([px, py, pz, pf], i) => {
      paxCards[i].group.visible = true;
      paxCards[i].update(camera, { pos: [px, py, pz], view: 'leanPeek', expr: 'shock', facing: pf, phase: frame * 0.25 + i });
    });
    focusTarget = [240.0, 1.32, -0.35];
  } else if (S.id === 's16_koi_reveal') {
    // Full-Body Side-Profile Conductor Koi pointing firmly at shocked Golf + Overhead Ticket! (00:42)
    golf.group.visible = true;
    koiCond.group.visible = true;
    golf.update(camera, {
      pos: [119.48, 0, -0.2], view: 'side', expr: 'shock', pose: 'idle', facing: 1,
      blink: 0, mouthOpen: 0.4, phase: frame * 0.30, ...idle(frame, 1),
    });
    koiCond.update(camera, {
      pos: [120.52, 0, -0.2], view: 'side', expr: 'focused', pose: 'point', facing: -1,
      blink: blinkAt(frame, 2), mouthOpen: koiSpeaking ? mouth : 0.4, phase: frame * 0.32, ...idle(frame, 2),
    });
    focusTarget = [120.0, 1.20, -0.2];
  } else if (S.id === 's17_dictionary') {
    focusTarget = [500.0, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's18_fourth_wall') {
    golf.group.visible = true;
    golf.update(camera, {
      pos: [120.0, 0, -0.2], view: 'front', expr: 'smug', pose: 'hip', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: golfSpeaking ? mouth : 0.15, phase: frame * 0.30, ...idle(frame, 1),
    });
    focusTarget = [120.0, 1.26, -0.2];
  } else if (S.id === 's19_ticket_punch') {
    focusTarget = [520.0, 1.9, 0];
    cinf = 0.0;
  } else if (S.id === 's20_stand_rooster') {
    // Full-Body Slouching Crying Golf squeezed next to standing passenger + Rooster in Basket + 3 Sacks! (00:54)
    golf.group.visible = true;
    golf.update(camera, {
      pos: [379.74, 0, -0.25], view: 'side', expr: 'cry', pose: 'slouch', facing: 1, tears: true,
      blink: 0, mouthOpen: golfSpeaking ? mouth : 0.25, phase: frame * 0.34,
    });
    paxCards[0].group.visible = true;
    paxCards[0].update(camera, {
      pos: [380.24, 0, -0.25], view: 'side', expr: 'sad', pose: 'wipe', facing: 1,
      blink: blinkAt(frame, 4), mouthOpen: 0, phase: frame * 0.25,
    });
    focusTarget = [380.0, 1.24, -0.2];
    cinf = 0.4;
    badges = [{ text: 'ชั่วโมงที่ 11', x: 0.68, y: 0.23, color: '#FFE047' }];
  } else if (S.id === 's21_train_finale') {
    focusTarget = [0, 2.6, 0];
    cinf = 0.3;
  }

  const flashes = [473, 1256, 1419, 1526, 1727, 1885, 1973];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.36);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.65,
    inkRadius: 1.15,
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
