// Synced V8 Ricks-Style Short: "ตัวขาว ทำไม Pee ดำ?!" (Polished Framing + "Pee" Subtitles)
// Exact Audio Duration: 87.18s (1:27.18) -> 2,615 frames @ 30 fps | 24 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ตัวขาว ทำไม Pee ดำ?! (พีช vs แฟนสาว)';
export const slug = 'peach-skincare-myth-v8';
export const fps = 30;
export const durationSec = 87.18;
export const totalFrames = 2615;
export const background = '#fef3e2';

export const shots = [
  { id: 's01_title_hook',   name: '01: ตัวขาว ทำไม Pee ดำ?!',          start: 0,    end: 72,   light: 'cozyRoom' },
  { id: 's02_peach_intro',  name: '02: พีชผู้ชายผิวเข้ม',              start: 73,   end: 135,  light: 'cozyRoom' },
  { id: 's03_gf_glow',      name: '03: แฟนสาวขาวแทบสะท้อนแสง!',      start: 136,  end: 258,  light: 'radiantRoom' },
  { id: 's04_wonder_why',   name: '04: พีชเกิดข้อสงสัยขึ้นมา',         start: 259,  end: 344,  light: 'cozyRoom' },
  { id: 's05_contrast_q',   name: '05: ทำไมสีเข้มกว่าส่วนอื่น?',       start: 345,  end: 489,  light: 'cozyRoom' },
  { id: 's06_rush_shop',    name: '06: ด้วยความรักและความหวังดี',      start: 490,  end: 557,  light: 'cozyRoom' },
  { id: 's07_buy_lotions',  name: '07: บุกร้านเหมาโลชั่นเต็มถุง!',      start: 558,  end: 660,  light: 'brightStore' },
  { id: 's08_dream_white',  name: '08: หวังให้แฟนขาวทั้งตัว',          start: 661,  end: 725,  light: 'brightStore' },
  { id: 's09_give_bag',     name: '09: กลับบ้านยื่นถุงครีมให้แฟน',      start: 726,  end: 839,  light: 'cozyRoom' },
  { id: 's10_peach_line',   name: '10: ที่รัก ผมซื้อครีมมาให้!',        start: 840,  end: 989,  light: 'cozyRoom' },
  { id: 's11_eye_roll',     name: '11: แฟนสาวมองบน "คุณคะ..."',        start: 990,  end: 1094, light: 'cozyRoom' },
  { id: 's12_gf_natural',   name: '12: เป็นเรื่องธรรมชาติ!',           start: 1095, end: 1296, light: 'cozyRoom' },
  { id: 's13_cut_dna',      name: '13: Cutaway 1 พันธุกรรม (DNA)',    start: 1297, end: 1345, light: 'cutawayDark' },
  { id: 's14_cut_hormone',  name: '14: Cutaway 2 ฮอร์โมน',            start: 1346, end: 1378, light: 'cutawayDark' },
  { id: 's15_cut_friction', name: '15: Cutaway 3 การเสียดสี',          start: 1379, end: 1483, light: 'cutawayDark' },
  { id: 's16_care_water',   name: '16: ดูแลถูกวิธี: น้ำสะอาด/อ่อนโยน', start: 1484, end: 1633, light: 'cleanCare' },
  { id: 's17_dont_scrub',   name: '17: ห้ามขัด! ห้ามสวนล้าง!',         start: 1634, end: 1720, light: 'cleanCare' },
  { id: 's18_dont_bleach',  name: '18: เลี่ยงครีมฟอกสี/น้ำหอม',        start: 1721, end: 1852, light: 'cleanCare' },
  { id: 's19_see_doctor',   name: '19: อาการผิดปกติ → ปรึกษาแพทย์',    start: 1853, end: 2092, light: 'cleanCare' },
  { id: 's20_peach_nod',    name: '20: พีชพยักหน้าอย่างเข้าใจ',        start: 2093, end: 2204, light: 'cozyRoom' },
  { id: 's21_peach_ask',    name: '21: ไม่ต้องซื้อครีมแล้วใช่ไหม?',     start: 2205, end: 2293, light: 'cozyRoom' },
  { id: 's22_gf_yes',       name: '22: แฟนสาวตอบ "ใช่ค่ะ"',            start: 2294, end: 2374, light: 'cozyRoom' },
  { id: 's23_peach_grin',   name: '23: งั้นเอาเงินไปซื้อครีมทาเอง!',    start: 2375, end: 2555, light: 'cozyRoom' },
  { id: 's24_finale_glow',  name: '24: เผื่อจะขาวทันแฟนซะที!',         start: 2556, end: 2614, light: 'radiantRoom' },
];

// Kinetic Subtitles — all instances of "ปิ๊" replaced cleanly with "Pee"
export const subtitles = [
  { start: 0,    end: 72,   words: ['[y]ตัวขาว[/y]', 'ทำไม [r]Pee ดำ?[/r]'] },
  { start: 73,   end: 135,  words: ['พีชเป็นผู้ชาย', '[y]ผิวเข้ม[/y]'] },
  { start: 136,  end: 204,  words: ['ที่มีแฟนสาว', 'ผิว[y]ขาวมาก![/y]'] },
  { start: 205,  end: 258,  words: ['ขาวจนแทบจะ', '[y]สะท้อนแสง![/y]'] },
  { start: 259,  end: 344,  words: ['แต่วันนึง พีชกลับ', 'เกิดข้อสงสัยว่า...'] },
  { start: 345,  end: 411,  words: ['ทำไมผิวแฟน', '[y]ขาวทั้งตัว[/y]'] },
  { start: 412,  end: 489,  words: ['แต่ Pee กลับมีสี', '[r]เข้มกว่าส่วนอื่น?[/r]'] },
  { start: 490,  end: 557,  words: ['ด้วยความรัก', 'และความหวังดี...'] },
  { start: 558,  end: 660,  words: ['พีชรีบออกไปซื้อ', '[y]โลชั่นและครีมบำรุง[/y]', 'มาเต็มถุง!'] },
  { start: 661,  end: 725,  words: ['หวังจะทำให้แฟน', '[y]ขาวไปทั้งตัว![/y]'] },
  { start: 726,  end: 839,  words: ['พอกลับถึงบ้าน', 'เขายื่นถุงครีมให้แฟน', 'แล้วพูดว่า...'] },
  { start: 840,  end: 908,  words: ['"ที่รัก ผมซื้อครีมมาให้"'] },
  { start: 909,  end: 989,  words: ['"ใช้แล้ว Pee จะได้', '[y]ขาวเหมือนผิวเลยนะ!"[/y]'] },
  { start: 990,  end: 1094, words: ['แฟนสาวถึงกับ[r]มองบน[/r]', 'แล้วตอบว่า "คุณคะ..."'] },
  { start: 1095, end: 1180, words: ['"Pee ไม่จำเป็นต้องขาว', 'เหมือนผิวส่วนอื่นสักหน่อย"'] },
  { start: 1181, end: 1296, words: ['"สีผิวบริเวณ Pee ที่เข้มกว่า', 'เป็น[g]เรื่องธรรมชาติ![/g]"'] },
  { start: 1297, end: 1345, words: ['เกิดได้จาก', '[y]พันธุกรรม[/y]'] },
  { start: 1346, end: 1378, words: ['[y]ฮอร์โมน[/y]'] },
  { start: 1379, end: 1406, words: ['และ[y]การเสียดสี[/y]'] },
  { start: 1407, end: 1483, words: ['ไม่ได้แปลว่า[r]สกปรก[/r]', 'หรือผิดปกติเสมอไป'] },
  { start: 1484, end: 1633, words: ['ดูแลให้ถูกวิธี', 'ล้างเฉพาะภายนอก', 'ด้วย[g]น้ำสะอาด / อ่อนโยน[/g]'] },
  { start: 1634, end: 1666, words: ['[r]ไม่ต้องขัด![/r]'] },
  { start: 1667, end: 1725, words: ['[r]ไม่ต้องสวนล้าง![/r]'] },
  { start: 1726, end: 1852, words: ['เลี่ยง[r]ครีมฟอกสี น้ำหอม[/r]', 'หรือโลชั่นทั่วไปบริเวณนั้น'] },
  { start: 1853, end: 1984, words: ['แต่ถ้ามีอาการ', '[r]คัน แสบ เจ็บ[/r]', 'มีกลิ่นผิดปกติ'] },
  { start: 1985, end: 2092, words: ['หรือสีเปลี่ยนเร็ว', 'ควร[g]ปรึกษาแพทย์[/g]นะคะ'] },
  { start: 2093, end: 2204, words: ['พีชฟังจบก็พยักหน้า', 'อย่างเข้าใจ ก่อนถามว่า...'] },
  { start: 2205, end: 2293, words: ['"อ๋อ... งั้นผมไม่ต้อง', 'ซื้อครีมแล้วใช่ไหม?"'] },
  { start: 2294, end: 2374, words: ['แฟนสาวตอบทันทีว่า', '[y]"ใช่ค่ะ"[/y]'] },
  { start: 2375, end: 2468, words: ['พีชยิ้มกว้างแล้วพูดว่า', '[g]"งั้นดีเลย!"[/g]'] },
  { start: 2469, end: 2555, words: ['"เงินที่เหลือ ผมเอาไปซื้อ', '[y]ครีมทาผิวตัวเอง[/y]ดีกว่า"'] },
  { start: 2556, end: 2614, words: ['"เผื่อจะได้[y]ขาวทันแฟน[/y]ซะที!"'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 114, mood: 'playful', vol: 0.26 },
  sfx: [
    { time: 0.2,  type: 'pop',    gain: 0.70 },
    { time: 6.8,  type: 'ding',   gain: 0.85 },
    { time: 11.5, type: 'pop',    gain: 0.65 },
    { time: 18.6, type: 'whoosh', gain: 0.75 },
    { time: 24.3, type: 'whoosh', gain: 0.70 },
    { time: 28.1, type: 'ding',   gain: 0.70 },
    { time: 33.1, type: 'sting',  gain: 0.85 },
    { time: 43.3, type: 'pop',    gain: 0.75 },
    { time: 44.9, type: 'pop',    gain: 0.75 },
    { time: 45.7, type: 'pop',    gain: 0.75 },
    { time: 49.6, type: 'ding',   gain: 0.75 },
    { time: 54.6, type: 'alarm',  gain: 0.70 },
    { time: 57.6, type: 'alarm',  gain: 0.70 },
    { time: 62.0, type: 'ding',   gain: 0.70 },
    { time: 70.0, type: 'whoosh', gain: 0.65 },
    { time: 78.2, type: 'pop',    gain: 0.75 },
    { time: 80.5, type: 'cheer',  gain: 0.85 },
    { time: 85.3, type: 'ding',   gain: 0.90 },
  ],
};

const LIGHTS = {
  cozyRoom: {
    sky: '#fff4e0', ground: '#6b5344', hemi: 0.54, sun: '#ffefd1', sunI: 2.35, fillI: 0.72,
    sat: 1.20, gain: 1.08, lift: 0.002, vig: 0.18,
    bloom: 0.24, ao: 0.82, contrast: 1.04, warmTint: '#fff5e0', coolTint: '#dce8ff', shadowTint: '#362d47',
  },
  radiantRoom: {
    sky: '#ffffff', ground: '#786254', hemi: 0.62, sun: '#fff8db', sunI: 2.75, fillI: 0.85,
    sat: 1.24, gain: 1.12, lift: 0.003, vig: 0.16,
    bloom: 0.54, ao: 0.78, contrast: 1.05, warmTint: '#fff9e6', coolTint: '#e3efff', shadowTint: '#332b45',
  },
  brightStore: {
    sky: '#f8fafc', ground: '#64748b', hemi: 0.66, sun: '#ffffff', sunI: 2.25, fillI: 0.85,
    sat: 1.24, gain: 1.08, lift: 0.003, vig: 0.16,
    bloom: 0.30, ao: 0.80, contrast: 1.04, warmTint: '#fff8f0', coolTint: '#e0eeff', shadowTint: '#303654',
  },
  cutawayDark: {
    sky: '#38bdf8', ground: '#0f172a', hemi: 0.42, sun: '#fef08a', sunI: 2.20, fillI: 0.55,
    sat: 1.32, gain: 1.14, lift: 0.002, vig: 0.34,
    bloom: 0.50, ao: 0.88, contrast: 1.07, warmTint: '#ffefc4', coolTint: '#a8ccff', shadowTint: '#111836',
  },
  cleanCare: {
    sky: '#e0f2fe', ground: '#64748b', hemi: 0.68, sun: '#ffffff', sunI: 2.15, fillI: 0.85,
    sat: 1.24, gain: 1.06, lift: 0.002, vig: 0.18,
    bloom: 0.32, ao: 0.82, contrast: 1.05, warmTint: '#fffdf5', coolTint: '#dceeff', shadowTint: '#2a3754',
  },
};

// Re-calculated 9:16 Safe-Area Camera Moves (every subject & 3D cutaway fits cleanly inside!)
const CAM_KEYS = [
  // 01: FIXED Hook Two-Shot — both Peach & Girlfriend 100% inside frame!
  { f: 0,    pos: [0.0, 1.72, 4.75],    look: [0.0, 1.15, -1.1],   fov: 42 },
  { f: 72,   pos: [0.0, 1.68, 4.35],    look: [0.0, 1.18, -1.1],   fov: 41 },
  // 02: Peach Intro
  { f: 73,   pos: [-0.70, 1.48, 2.35],  look: [-0.56, 1.20, -1.1], fov: 36, cut: true },
  { f: 135,  pos: [-0.45, 1.46, 2.15],  look: [-0.56, 1.20, -1.1], fov: 35 },
  // 03: Girlfriend Blinding Glow!
  { f: 136,  pos: [0.75, 1.48, 2.45],   look: [0.56, 1.22, -1.1],  fov: 36, cut: true },
  { f: 258,  pos: [0.45, 1.44, 1.95],   look: [0.56, 1.22, -1.1],  fov: 34 },
  // 04: FIXED Peach Thinking + compact Question Mark 100% inside frame!
  { f: 259,  pos: [-0.45, 1.56, 2.65],  look: [-0.45, 1.32, -1.1], fov: 36, cut: true },
  { f: 344,  pos: [-0.35, 1.56, 2.35],  look: [-0.45, 1.34, -1.1], fov: 35 },
  // 05: FIXED Contrast Question Two-Shot — both characters + Question Mark fit cleanly!
  { f: 345,  pos: [-0.15, 1.72, 4.75],  look: [0.0, 1.20, -1.1],   fov: 42, cut: true },
  { f: 489,  pos: [0.15, 1.68, 4.45],   look: [0.0, 1.20, -1.1],   fov: 41 },
  // 06: Peach Runs Out to Shop!
  { f: 490,  pos: [0.1, 1.50, 3.1],     look: [-0.2, 1.18, -0.8],  fov: 40, cut: true },
  { f: 557,  pos: [0.8, 1.48, 2.8],     look: [1.4, 1.18, -0.8],   fov: 40 },
  // 07: Zone 2 Store — Peach grabbing creams from shelves (x=60)
  { f: 558,  pos: [59.8, 1.68, 3.4],    look: [60.0, 1.25, -1.2],  fov: 42, cut: true },
  { f: 660,  pos: [60.6, 1.62, 2.8],    look: [60.2, 1.25, -1.0],  fov: 38 },
  // 08: Close-up Hero Lotion Bottles Counter (x=60)
  { f: 661,  pos: [61.2, 1.48, 2.15],   look: [61.15, 1.05, 0.2],  fov: 36, cut: true },
  { f: 725,  pos: [60.8, 1.38, 1.85],   look: [61.15, 1.05, 0.2],  fov: 34 },
  // 09: FIXED Back Home Two-Shot — compact bag on table + both characters clearly visible!
  { f: 726,  pos: [0.15, 1.85, 4.85],   look: [0.0, 1.08, -1.1],   fov: 42, cut: true },
  { f: 839,  pos: [-0.15, 1.78, 4.45],  look: [0.0, 1.08, -1.1],   fov: 41 },
  // 10: Peach proudly presenting creams
  { f: 840,  pos: [-1.15, 1.52, 2.65],  look: [-0.55, 1.15, -0.7], fov: 36, cut: true },
  { f: 989,  pos: [-0.85, 1.48, 2.35],  look: [-0.48, 1.12, -0.6], fov: 35 },
  // 11: Girlfriend EYE-ROLL Close-Up!
  { f: 990,  pos: [0.56, 1.38, 1.05],   look: [0.56, 1.26, -1.95], fov: 32, cut: true },
  { f: 1094, pos: [0.56, 1.38, 0.65],   look: [0.56, 1.28, -1.95], fov: 30, roll: -1.8 * DEG },
  // 12: FIXED Girlfriend explaining calmly (both Peach & Girlfriend unobstructed!)
  { f: 1095, pos: [0.25, 1.82, 4.75],   look: [0.0, 1.12, -1.3],   fov: 42, cut: true },
  { f: 1296, pos: [-0.15, 1.78, 4.50],  look: [0.05, 1.14, -1.4],  fov: 41 },
  // 13: FIXED Zone 3 Cutaway — Full DNA Helix fits inside 9:16! (x = 116.4)
  { f: 1297, pos: [116.4, 1.85, 5.15],  look: [116.4, 1.72, -0.4], fov: 40, cut: true },
  { f: 1345, pos: [116.4, 1.80, 4.75],  look: [116.4, 1.72, -0.4], fov: 39 },
  // 14: FIXED Zone 3 Cutaway — Full Hormone Cluster fits inside 9:16! (x = 120.0)
  { f: 1346, pos: [120.0, 1.82, 5.45],  look: [120.0, 1.72, -0.4], fov: 40, cut: true },
  { f: 1378, pos: [120.0, 1.78, 5.05],  look: [120.0, 1.72, -0.4], fov: 39 },
  // 15: FIXED Zone 3 Cutaway — Full Friction Pads fit cleanly with side margins! (x = 123.6)
  { f: 1379, pos: [123.6, 1.82, 5.25],  look: [123.6, 1.72, -0.4], fov: 40, cut: true },
  { f: 1425, pos: [123.6, 1.80, 4.95],  look: [123.6, 1.72, -0.4], fov: 39 },
  { f: 1483, pos: [120.0, 2.25, 10.5],  look: [120.0, 1.72, -0.4], fov: 44 },
  // 16: FIXED Zone 4 Care — Full Water Droplet + Green Ring below top badge! (x = 175.2)
  { f: 1484, pos: [175.2, 1.82, 6.10],  look: [175.2, 1.72, -0.4], fov: 40, cut: true },
  { f: 1633, pos: [175.2, 1.78, 5.65],  look: [175.2, 1.72, -0.4], fov: 39 },
  // 17: FIXED Zone 4 Care — Full Scrub Brush + Red X centered cleanly! (x = 178.6)
  { f: 1634, pos: [178.6, 1.72, 4.35],  look: [178.6, 1.55, -0.3], fov: 38, cut: true },
  { f: 1720, pos: [178.6, 1.68, 3.95],  look: [178.6, 1.55, -0.3], fov: 37 },
  // 18: FIXED Zone 4 Care — Dead-Center Bleach Lotion + Perfume + Red X! (x = 181.8)
  { f: 1721, pos: [181.8, 1.72, 4.85],  look: [181.8, 1.56, -0.3], fov: 38, cut: true },
  { f: 1852, pos: [181.8, 1.68, 4.35],  look: [181.8, 1.56, -0.3], fov: 37 },
  // 19: FIXED Zone 4 Care — Full Round Medical Cross Emblem cleanly inside! (x = 185.6)
  { f: 1853, pos: [185.6, 1.85, 6.20],  look: [185.6, 1.75, -0.4], fov: 40, cut: true },
  { f: 2092, pos: [185.6, 1.80, 5.65],  look: [185.6, 1.75, -0.4], fov: 39 },
  // 20: Back to Living Room — Peach nods understanding
  { f: 2093, pos: [-0.75, 1.48, 2.35],  look: [-0.56, 1.22, -1.1], fov: 36, cut: true },
  { f: 2204, pos: [-0.56, 1.46, 2.15],  look: [-0.56, 1.22, -1.1], fov: 35 },
  // 21: Peach asks hopefully
  { f: 2205, pos: [-0.56, 1.46, 2.05],  look: [-0.56, 1.24, -1.1], fov: 34, cut: true },
  { f: 2293, pos: [-0.48, 1.48, 1.85],  look: [-0.56, 1.26, -1.1], fov: 33 },
  // 22: Quick cut to Girlfriend "ใช่ค่ะ"
  { f: 2294, pos: [0.56, 1.38, 1.15],   look: [0.56, 1.24, -1.95], fov: 34, cut: true },
  { f: 2374, pos: [0.56, 1.38, 0.95],   look: [0.56, 1.24, -1.95], fov: 33 },
  // 23: Peach Grins Wide + Cash Flying!
  { f: 2375, pos: [-0.56, 1.54, 2.75],  look: [-0.56, 1.22, -1.0], fov: 38, cut: true },
  { f: 2555, pos: [-0.30, 1.50, 2.45],  look: [-0.56, 1.24, -1.0], fov: 36 },
  // 24: FIXED Finale Two-Shot — Glowing Peach & Deadpan Girlfriend BOTH cleanly inside!
  { f: 2556, pos: [0.0, 1.82, 4.85],    look: [0.0, 1.12, -1.3],   fov: 42, cut: true },
  { f: 2614, pos: [0.0, 1.76, 4.45],    look: [0.0, 1.14, -1.3],   fov: 41 },
];

const KICKS = [
  { f: 140,  amp: 0.65 },
  { f: 992,  amp: 0.85 },
  { f: 1640, amp: 0.75 },
  { f: 1730, amp: 0.75 },
  { f: 2378, amp: 0.80 },
];

let worldRefs = null;
let peach = null, gf = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#fef3e2', 20, 72);

  peach = new Card({ outfit: OUTFITS.peach, height: 1.76, maxYaw: 0.42 });
  gf = new Card({ outfit: OUTFITS.girlfriend, height: 1.66, maxYaw: 0.42 });

  scene.add(peach.group);
  scene.add(gf.group);
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.cozyRoom;

  let zoneX = 0;
  if (S.id === 's07_buy_lotions' || S.id === 's08_dream_white') zoneX = 60;
  else if (S.id.startsWith('s13_') || S.id.startsWith('s14_') || S.id.startsWith('s15_')) zoneX = 120;
  else if (S.id.startsWith('s16_') || S.id.startsWith('s17_') || S.id.startsWith('s18_') || S.id.startsWith('s19_')) zoneX = 180;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;

    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 7, 10, 9);
    worldRefs.sun.target.position.set(zoneX, 1.0, -1.0);
    worldRefs.sun.target.updateMatrixWorld();

    if (worldRefs.fillLight) {
      worldRefs.fillLight.intensity = L.fillI;
      worldRefs.fillLight.position.set(zoneX - 7, 5, 10);
    }
  }
  if (scene.fog) scene.fog.color.set(zoneX === 120 ? '#0f172a' : zoneX === 180 ? '#e2e8f0' : '#fef3e2');

  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

  const W = {
    showBag: frame >= 726 && frame <= 2614,
    showGfAura: S.id === 's03_gf_glow' || S.id === 's01_title_hook' || S.id === 's24_finale_glow',
    showPeachAura: S.id === 's24_finale_glow',
    showQMark: S.id === 's04_wonder_why' || S.id === 's05_contrast_q',
    inStore: zoneX === 60,
    inCauses: zoneX === 120,
    inCare: zoneX === 180,
    cross1Scale: M.back(ramp(frame, 1636, 1650)),
    cross2Scale: M.back(ramp(frame, 1726, 1740)),
  };
  updateWorld(worldRefs, W, frame, camera);

  peach.group.visible = false;
  gf.group.visible = false;

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.72) > 0 ? 0.65 : 0.10);
  const peachSpeaking = (frame >= 840 && frame <= 989) || (frame >= 2205 && frame <= 2293) || (frame >= 2432 && frame <= 2614);
  const gfSpeaking = (frame >= 1061 && frame <= 1296) || (frame >= 2345 && frame <= 2374);

  let focusTarget = [zoneX, 1.25, -1.1];
  let cinf = 2.4;
  let badges = null;

  if (zoneX === 0) {
    peach.group.visible = true;
    gf.group.visible = true;

    const sittingOnSofa = frame >= 726;
    // Closer horizontal spacing (±0.56m) so BOTH characters fit comfortably in 9:16 Safe Area!
    const gfPos = sittingOnSofa ? [0.56, 0.22, -1.95] : [0.56, 0, -1.1];
    const gfClip = sittingOnSofa ? 0.26 : 0;

    let pPos = [-0.56, 0, -1.1];
    let pExpr = 'normal', pPose = 'hang', pFace = 1, pLook = [0.5, 0], pMode = 'normal';
    let gExpr = 'normal', gPose = 'hang', gFace = -1, gLook = [-0.4, 0], gMode = 'normal';

    if (S.id === 's01_title_hook') {
      pExpr = 'shock'; pPose = 'think';
      gExpr = 'sparkle'; gPose = 'wave';
    } else if (S.id === 's02_peach_intro') {
      pExpr = 'laugh'; pPose = 'wave'; pLook = [0, 0];
      focusTarget = [-0.56, 1.22, -1.1];
    } else if (S.id === 's03_gf_glow') {
      pExpr = 'shock'; pPose = 'panic';
      gExpr = 'sparkle'; gPose = 'cheer'; gLook = [0, 0];
      focusTarget = [0.56, 1.22, -1.1];
      badges = [{ text: '✨ ขาวสะท้อนแสง!', x: 0.5, y: 0.15, color: '#FFE047' }];
    } else if (S.id === 's04_wonder_why' || S.id === 's05_contrast_q') {
      pExpr = 'focused'; pPose = 'think'; pLook = [0.7, -0.2];
      gExpr = 'normal'; gPose = 'hang';
      focusTarget = S.id === 's04_wonder_why' ? [-0.56, 1.32, -1.1] : [0, 1.22, -1.1];
    } else if (S.id === 's06_rush_shop') {
      const u = ramp(frame, 490, 557);
      pPos = [lerp(-0.6, 2.2, u), 0, -0.8];
      pExpr = 'sparkle'; pPose = 'run'; pFace = 1;
      focusTarget = [pPos[0], 1.2, -0.8];
    } else if (S.id === 's09_give_bag' || S.id === 's10_peach_line') {
      pPos = [-0.56, 0, -1.1];
      pExpr = 'sparkle'; pPose = 'point'; pLook = [0.4, -0.3];
      gExpr = 'shock'; gPose = 'hang';
      focusTarget = S.id === 's10_peach_line' ? [-0.52, 1.2, -1.0] : [0, 1.15, -1.1];
    } else if (S.id === 's11_eye_roll') {
      pPos = [-0.56, 0, -1.1];
      gExpr = 'deadpan'; gPose = 'cross'; gLook = [0, -0.8];
      focusTarget = [0.56, 1.28, -1.95];
      badges = [{ text: '🙄 มองบน...', x: 0.5, y: 0.16, color: '#F472B6' }];
    } else if (S.id === 's12_gf_natural') {
      pPos = [-0.56, 0, -1.1];
      pExpr = 'sweat'; pPose = 'think';
      gExpr = 'normal'; gPose = 'point';
      focusTarget = [0.05, 1.2, -1.4];
    } else if (S.id === 's20_peach_nod' || S.id === 's21_peach_ask') {
      pPos = [-0.56, 0, -1.1];
      pExpr = S.id === 's21_peach_ask' ? 'sparkle' : 'normal';
      pPose = S.id === 's21_peach_ask' ? 'point' : 'think';
      gExpr = 'normal'; gPose = 'hang';
      focusTarget = [-0.56, 1.24, -1.1];
    } else if (S.id === 's22_gf_yes') {
      pPos = [-0.56, 0, -1.1];
      gExpr = 'smug'; gPose = 'point'; gLook = [-0.2, 0];
      focusTarget = [0.56, 1.24, -1.95];
    } else if (S.id === 's23_peach_grin') {
      pPos = [-0.56, 0, -1.0];
      pExpr = 'laugh'; pPose = 'cheer'; pMode = 'laugh'; pLook = [0, 0];
      gExpr = 'shock'; gPose = 'hang';
      focusTarget = [-0.56, 1.24, -1.0];
      badges = [{ text: '💸 ประหยัดงบ!', x: 0.5, y: 0.16, color: '#4ADE80' }];
    } else if (S.id === 's24_finale_glow') {
      pPos = [-0.56, 0, -1.1];
      pExpr = 'sparkle'; pPose = 'cheer'; pMode = 'laugh'; pLook = [0, 0];
      gExpr = 'deadpan'; gPose = 'cross';
      focusTarget = [0.0, 1.18, -1.3];
      badges = [{ text: '✨ ขอขาวทันแฟน!', x: 0.5, y: 0.15, color: '#FFE047' }];
    }

    const pBounce = talkBounce(frame, peachSpeaking ? mouth : 0.2, pMode, 1);
    const gBounce = talkBounce(frame, gfSpeaking ? mouth : 0.1, gMode, 2);

    peach.update(camera, {
      pos: pPos, expr: pExpr, pose: pPose, facing: pFace, eyeLook: pLook,
      blink: blinkAt(frame, 1), mouthOpen: peachSpeaking ? mouth : (pExpr === 'laugh' ? 0.65 : 0),
      phase: frame * 0.30, ...idle(frame, 1), ...pBounce,
    });
    gf.update(camera, {
      pos: gfPos, clipBottom: gfClip, expr: gExpr, pose: gPose, facing: gFace, eyeLook: gLook,
      blink: gExpr === 'deadpan' ? 0 : blinkAt(frame, 2), mouthOpen: gfSpeaking ? mouth : 0,
      phase: frame * 0.28, ...idle(frame, 2), ...gBounce,
    });
  } else if (zoneX === 60) {
    peach.group.visible = true;
    const grabX = S.id === 's07_buy_lotions' ? lerp(58.8, 60.4, M.smooth(ramp(frame, 558, 650))) : 60.15;
    peach.update(camera, {
      pos: [grabX, 0, -0.65],
      expr: 'sparkle',
      pose: S.id === 's07_buy_lotions' ? 'grab' : 'cheer',
      facing: 1,
      eyeLook: [0.5, -0.1],
      blink: blinkAt(frame, 1),
      mouthOpen: 0.35,
      phase: frame * 0.38,
      ...idle(frame, 1),
      ...talkBounce(frame, 0.5, 'laugh', 1),
    });
    focusTarget = S.id === 's08_dream_white' ? [61.15, 1.05, 0.2] : [grabX, 1.25, -0.8];
    badges = [{ text: '🧴 เหมาครีมเต็มถุง!', x: 0.5, y: 0.15, color: '#38BDF8' }];
  } else if (zoneX === 120) {
    cinf = 1.4;
    if (S.id === 's13_cut_dna') {
      focusTarget = [116.4, 1.75, -0.4];
      badges = [{ text: '🧬 พันธุกรรม', x: 0.5, y: 0.16, color: '#38BDF8' }];
    } else if (S.id === 's14_cut_hormone') {
      focusTarget = [120.0, 1.75, -0.4];
      badges = [{ text: '✨ ฮอร์โมน', x: 0.5, y: 0.16, color: '#C084FC' }];
    } else {
      focusTarget = [frame < 1425 ? 123.6 : 120.0, 1.75, -0.4];
      badges = [{ text: frame < 1425 ? '🔥 การเสียดสี' : '✅ เรื่องธรรมชาติ 100%', x: 0.5, y: 0.16, color: frame < 1425 ? '#FB923C' : '#4ADE80' }];
    }
  } else if (zoneX === 180) {
    cinf = 1.4;
    if (S.id === 's16_care_water') {
      focusTarget = [175.2, 1.65, -0.4];
      badges = [{ text: '💧 น้ำสะอาด / อ่อนโยน', x: 0.5, y: 0.15, color: '#22C55E', size: 46 }];
    } else if (S.id === 's17_dont_scrub') {
      focusTarget = [178.6, 1.55, -0.3];
      badges = [{ text: '❌ ไม่ต้องขัด ไม่ต้องสวนล้าง', x: 0.5, y: 0.15, color: '#FF3B30', size: 44 }];
    } else if (S.id === 's18_dont_bleach') {
      focusTarget = [181.8, 1.56, -0.3];
      badges = [{ text: '❌ เลี่ยงครีมฟอกสี & น้ำหอม', x: 0.5, y: 0.15, color: '#FF3B30', size: 44 }];
    } else if (S.id === 's19_see_doctor') {
      focusTarget = [185.6, 1.75, -0.4];
      badges = [{ text: '🏥 อาการผิดปกติ → พบแพทย์', x: 0.5, y: 0.15, color: '#EF4444', size: 44 }];
    }
  }

  const flashes = [136, 558, 990, 1297, 1484, 2375, 2556];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.35);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.80,
    inkRadius: 1.32,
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
