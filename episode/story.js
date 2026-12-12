// Synced 10-Chapter Story Module (20 Micro-Shots) for 16:9 Long-Form Video
// Exact Merged WAV Duration: 432.50s (7:12.50) -> 12,975 frames @ 30 fps
import * as THREE from 'three';
import { M, clamp, lerp, ramp, camFromKeys, applyCam, idle, blinkAt, walk } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS, drawFxCard } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ติดหนี้ 500,000 บาท ตอนอายุ 25... ต้องใช้กี่วันถึงจะกลับมาเป็น "0 บาท"?';
export const slug = 'debt-500k-to-0-days-16x9';
export const fps = 30;
export const durationSec = 432.50;
export const totalFrames = 12975;
export const background = '#1e293b';

// 20 Micro-Shots across 10 Chapters (synced to merged WAV timestamps)
export const shots = [
  { id: 'ch1_a', name: '1A: เช้าวันที่ 1 หนี้ 5 แสน',         start: 0,     end: 580,   light: 'gloomyMorning' },
  { id: 'ch1_b', name: '1B: เงินติดตัว 300 บาท',              start: 581,   end: 1137,  light: 'gloomyMorning' },
  { id: 'ch2_a', name: '2A: เปิดสมุดบัญชีอุดรูรั่ว',           start: 1138,  end: 1890,  light: 'warmDeskNight' },
  { id: 'ch2_b', name: '2B: ตัดรายจ่ายที่ไม่จำเป็นทิ้ง',        start: 1891,  end: 2642,  light: 'warmDeskNight' },
  { id: 'ch3_a', name: '3A: ทำงานประจำ + กะสองไรเดอร์',        start: 2643,  end: 3280,  light: 'nightCity' },
  { id: 'ch3_b', name: '3B: ฝ่าฝนกลางคืนจนหมดสภาพ',           start: 3281,  end: 3872,  light: 'nightRain' },
  { id: 'ch4_a', name: '4A: เพื่อนชวนลงเว็บกำไรไว',            start: 3873,  end: 4620,  light: 'cafeWarm' },
  { id: 'ch4_b', name: '4B: เว็บปลิว! เสียเงินก้อน 35,000',     start: 4621,  end: 5376,  light: 'scamRed' },
  { id: 'ch5_a', name: '5A: เลิกหนี หันหน้าคุยธนาคาร',         start: 5377,  end: 6020,  light: 'brightOffice' },
  { id: 'ch5_b', name: '5B: เป้าปิดก้อนดอกเบี้ยโหด 25%',       start: 6021,  end: 6660,  light: 'brightOffice' },
  { id: 'ch6_a', name: '6A: อัปสกิลซ่อมแอร์หลังเลิกงาน',       start: 6661,  end: 7300,  light: 'sunnyDay' },
  { id: 'ch6_b', name: '6B: ค่าแรงพุ่ง 45 -> 350 บาท/ชม.',     start: 7301,  end: 7944,  light: 'sunnyDay' },
  { id: 'ch7_a', name: '7A: วูบเข้าโรงพยาบาล (DAY 365)',       start: 7945,  end: 8740,  light: 'hospitalCold' },
  { id: 'ch7_b', name: '7B: ร่างกายคือทรัพย์สินชิ้นเดียว',      start: 8741,  end: 9543,  light: 'hospitalCold' },
  { id: 'ch8_a', name: '8A: ปิดหนี้ก้อนแรกสำเร็จ!',            start: 9544,  end: 10220, light: 'goldenHope' },
  { id: 'ch8_b', name: '8B: พลัง Snowball ทลายก้อนที่ 2',      start: 10221, end: 10919, light: 'goldenHope' },
  { id: 'ch9_a', name: '9A: 100 วันสุดท้าย ยอดลดฮวบ',          start: 10920, end: 11380, light: 'brightWarm' },
  { id: 'ch9_b', name: '9B: คืนวันที่ 719 เหลือ 3,200 บาท',    start: 11381, end: 11826, light: 'warmDeskNight' },
  { id: 'ch10_a', name: '10A: โอนปิดยอดสุดท้าย 0.00 บาท',      start: 11827, end: 12450, light: 'sunriseGold' },
  { id: 'ch10_b', name: '10B: อิสระเริ่มต้นที่ศูนย์',           start: 12451, end: 12974, light: 'sunriseGold' },
];

export const subtitles = [
  // Ch 1
  { start: 0,     end: 210,   text: 'ติดหนี้ [r]500,000 บาท[/r] ตอนอายุ 25...' },
  { start: 211,   end: 420,   text: 'ต้องใช้กี่วัน ถึงจะกลับมาเป็น [y]"0 บาท"[/y]?' },
  { start: 421,   end: 690,   text: 'เช้าวันที่ 1 ในห้องเช่าเต็มไปด้วยใบแจ้งหนี้' },
  { start: 691,   end: 930,   text: 'เงินสดติดตัวทั้งชีวิตเหลือแค่ [r]300 บาท![/r]' },
  { start: 931,   end: 1137,  text: 'ถ้าไม่เริ่มสู้วันนี้ ตัวเลข [r]500,000[/r] ไม่มีวันหยุดโต' },
  // Ch 2
  { start: 1138,  end: 1450,  text: 'DAY 14: กฎข้อแรกคือ [y]อุดรูรั่ว[/y] ให้เลือดหยุดไหล' },
  { start: 1451,  end: 1890,  text: 'จดหนี้ทุกก้อน แยกดอกเบี้ยโหดสุดไว้บนสุด' },
  { start: 1891,  end: 2300,  text: 'ตัดกาแฟ 80 บาท และแอปสตรีมมิงทิ้งทั้งหมด!' },
  { start: 2301,  end: 2642,  text: 'เงินทุกบาทที่ประหยัดได้ คือ[y]กระสุนยิงหนี้[/y]' },
  // Ch 3
  { start: 2643,  end: 3000,  text: 'DAY 60: ตัดสินใจลุย [y]งาน 2 กะ[/y] เต็มระบบ' },
  { start: 3001,  end: 3340,  text: 'กลางวันทำงานประจำ กลางคืนวิ่งส่งอาหารถึงเที่ยงคืน' },
  { start: 3341,  end: 3650,  text: 'บางคืนฝนตกหนักจนมือชา แทบคลานขึ้นเตียง' },
  { start: 3651,  end: 3872,  text: 'ยอดหนี้ยังไม่ลดมาก... แต่อย่างน้อย[y]มันหยุดโตแล้ว![/y]' },
  // Ch 4
  { start: 3873,  end: 4280,  text: 'DAY 135: เพื่อนชวนลง [y]"เว็บลงทุนกำไรวันละ 10%"[/y]' },
  { start: 4281,  end: 4650,  text: 'หน้ามืดโอนเงินเก็บ [r]35,000 บาท[/r] ลงไปหมดหน้าตัก' },
  { start: 4651,  end: 5050,  text: 'พอกดถอน... [r]ระบบล็อก เว็บปลิว เพื่อนบล็อกหนี![/r]' },
  { start: 5051,  end: 5376,  text: 'ในโลกของคนเป็นหนี้ [r]ไม่มีคำว่าทางลัดอยู่จริง![/r]' },
  // Ch 5
  { start: 5377,  end: 5760,  text: 'DAY 180: เลิกตัดสายหนี หันหน้าคุยเจ้าหนี้ตรง ๆ' },
  { start: 5761,  end: 6220,  text: 'กางบัญชีขอ[y]ปรับโครงสร้างหนี้[/y]และลดดอกเบี้ย' },
  { start: 6221,  end: 6660,  text: 'รุมปิดก้อนที่ดอกเบี้ยโหด [r]25%[/r] ให้ตายก่อน!' },
  // Ch 6
  { start: 6661,  end: 7050,  text: 'DAY 290: วิ่งส่งอาหารตันที่ [r]45 บาท/ชั่วโมง[/r]' },
  { start: 7051,  end: 7480,  text: 'เจียดเวลาวันละ 2 ชม. ฝึก[y]ซ่อมแอร์และรับฟรีแลนซ์[/y]' },
  { start: 7481,  end: 7944,  text: 'ค่าแรงพุ่งจาก 45 บาท เป็น [y]350 บาท/ชั่วโมง![/y]' },
  // Ch 7
  { start: 7945,  end: 8420,  text: 'DAY 365: นอนวันละ 4 ชม. จน[r]วูบหามส่งโรงพยาบาล![/r]' },
  { start: 8421,  end: 8950,  text: 'ถ้าตัวเราพัง รายได้เป็น 0 [r]แต่ดอกเบี้ยไม่เคยป่วยตาม[/r]' },
  { start: 8951,  end: 9543,  text: 'บังคับตัวเองนอนครบ 7 ชม. เพราะ[y]ร่างกายคือทรัพย์สินเดียว[/y]' },
  // Ch 8
  { start: 9544,  end: 9980,  text: 'DAY 480: ปิดหนี้ก้อนแรกสำเร็จเป็น [y]0 บาท![/y]' },
  { start: 9981,  end: 10450, text: 'เอาเงินผ่อนก้อนแรก โยนทบโปะก้อนที่สองทันที!' },
  { start: 10451, end: 10919, text: 'พลัง [y]Snowball[/y] ยิ่งกลิ้งยิ่งใหญ่และแรงขึ้นเรื่อย ๆ' },
  // Ch 9
  { start: 10920, end: 11380, text: '100 วันสุดท้าย! ยอดหนี้ร่วงจากหลักแสนเหลือหลักหมื่น' },
  { start: 11381, end: 11826, text: 'คืนวันที่ 719 ยอดหนี้เหลือแค่ [y]3,200 บาท![/y]' },
  // Ch 10
  { start: 11827, end: 12220, text: 'เช้าวันที่ 720: กดโอน [y]3,200 บาทสุดท้าย[/y]...' },
  { start: 12221, end: 12540, text: 'ทำรายการสำเร็จ ยอดหนี้คงเหลือ [y]0.00 บาท![/y]' },
  { start: 12541, end: 12880, text: '[y]อิสระไม่ได้เริ่มต้นที่เงินล้าน... แต่เริ่มต้นที่เลขศูนย์![/y]' },
];

export const summaryCard = {
  durationSec: 2.6,
  badge: 'DAY 720 • ปลดหนี้ 500,000 บาทสำเร็จ',
  title: 'อิสระเริ่มต้นที่ "0 บาท" ไม่ใช่ที่ "ล้าน"',
  subtitle: '3 กฎรอดชีวิตจากหนี้ 5 แสนด้วยสองมือเปล่า',
  bullets: [
    '1. อุดรูรั่ว + เจรจาเจ้าหนี้ ปิดก้อนดอกเบี้ยโหดสุดก่อน',
    '2. อย่าหลงทางลัด ให้อัปสกิลเพิ่มค่าแรงต่อชั่วโมงแทน',
    '3. รักษาร่างกายให้รอด แล้วใช้พลัง Snowball ปิดเกม!',
  ],
  cta: 'ใครกำลังสู้เพื่อปลดหนี้อยู่ คอมเมนต์ "สู้ไปด้วยกัน" เป็นกำลังใจให้กันครับ!',
  accent: '#FFE047',
};

export const audioCues = {
  bgm: { enabled: true, bpm: 104, mood: 'cozy', vol: 0.36 },
  sfx: [
    { time: 14.0,  type: 'sweat',     gain: 0.7 },
    { time: 38.2,  type: 'pop',       gain: 0.75 },
    { time: 65.0,  type: 'whoosh',    gain: 0.7 },
    { time: 88.5,  type: 'whoosh',    gain: 0.75 },
    { time: 154.0, type: 'powerdown', gain: 0.95 },
    { time: 156.0, type: 'sting',     gain: 0.9 },
    { time: 180.0, type: 'ding',      gain: 0.75 },
    { time: 222.0, type: 'ding',      gain: 0.8 },
    { time: 248.0, type: 'cheer',     gain: 0.65 },
    { time: 266.0, type: 'sting',     gain: 0.9 },
    { time: 280.0, type: 'clockTick', gain: 0.6 },
    { time: 282.0, type: 'clockTick', gain: 0.6 },
    { time: 319.0, type: 'cheer',     gain: 0.85 },
    { time: 345.0, type: 'whoosh',    gain: 0.75 },
    { time: 365.0, type: 'ding',      gain: 0.8 },
    { time: 395.0, type: 'ding',      gain: 0.9 },
    { time: 408.0, type: 'cheer',     gain: 0.95 },
  ],
};

const LIGHTS = {
  gloomyMorning: { sky: '#9fb3c8', ground: '#334155', hemi: 0.75, sun: '#dbeafe', sunI: 1.05, top: '#334e68', hor: '#9fb3c8', fog: '#829ab1', sat: 0.88, gain: 0.96, lift: 0.002, vig: 0.32, sunSize: 0 },
  warmDeskNight: { sky: '#243b53', ground: '#102a43', hemi: 0.55, sun: '#fbd38d', sunI: 0.95, top: '#0b192c', hor: '#243b53', fog: '#1b2d45', sat: 1.15, gain: 1.02, lift: 0.003, vig: 0.36, sunSize: 0 },
  nightCity:     { sky: '#1e3a5f', ground: '#0f172a', hemi: 0.58, sun: '#ffaa44', sunI: 1.15, top: '#091124', hor: '#1e3a5f', fog: '#162542', sat: 1.22, gain: 1.04, lift: 0.002, vig: 0.35, sunSize: 0 },
  nightRain:     { sky: '#162c47', ground: '#0b1322', hemi: 0.50, sun: '#93c5fd', sunI: 0.90, top: '#070d1c', hor: '#1e3a5f', fog: '#112038', sat: 1.05, gain: 0.95, lift: 0.001, vig: 0.42, sunSize: 0 },
  cafeWarm:      { sky: '#fde68a', ground: '#78350f', hemi: 0.90, sun: '#fcd34d', sunI: 1.35, top: '#78350f', hor: '#fde68a', fog: '#d97706', sat: 1.16, gain: 1.04, lift: 0.004, vig: 0.24, sunSize: 0 },
  scamRed:       { sky: '#450a0a', ground: '#1f0707', hemi: 0.55, sun: '#ff5252', sunI: 1.30, top: '#2b0606', hor: '#5c1010', fog: '#3b0a0a', sat: 1.24, gain: 1.02, lift: 0.005, vig: 0.44, sunSize: 0 },
  brightOffice:  { sky: '#e0f2fe', ground: '#64748b', hemi: 1.05, sun: '#ffffff', sunI: 1.40, top: '#38bdf8', hor: '#e0f2fe', fog: '#e0f2fe', sat: 1.10, gain: 1.05, lift: 0.005, vig: 0.18, sunSize: 0 },
  sunnyDay:      { sky: '#bae6fd', ground: '#65a30d', hemi: 1.00, sun: '#fff7d6', sunI: 1.55, top: '#0284c7', hor: '#bae6fd', fog: '#bae6fd', sat: 1.18, gain: 1.06, lift: 0.005, vig: 0.18, sunSize: 0.4 },
  hospitalCold:  { sky: '#cffafe', ground: '#64748b', hemi: 0.95, sun: '#e0f2fe', sunI: 1.15, top: '#0e7490', hor: '#cffafe', fog: '#bae6fd', sat: 0.82, gain: 1.00, lift: 0.006, vig: 0.34, sunSize: 0 },
  goldenHope:    { sky: '#fed7aa', ground: '#7c2d12', hemi: 0.95, sun: '#fdba74', sunI: 1.60, top: '#4338ca', hor: '#fb923c', fog: '#fdba74', sat: 1.20, gain: 1.08, lift: 0.005, vig: 0.22, sunSize: 0.7 },
  brightWarm:    { sky: '#fef08a', ground: '#713f12', hemi: 1.00, sun: '#fde047', sunI: 1.55, top: '#2563eb', hor: '#fef08a', fog: '#fde68a', sat: 1.18, gain: 1.06, lift: 0.005, vig: 0.18, sunSize: 0.5 },
  sunriseGold:   { sky: '#ffedd5', ground: '#4c1d95', hemi: 1.05, sun: '#fbbf24', sunI: 1.75, top: '#312e81', hor: '#fb923c', fog: '#fdba74', sat: 1.25, gain: 1.10, lift: 0.008, vig: 0.18, sunSize: 1.3 },
};

// Camera keyframes across 7 Zones (16:9 widescreen framing, continuous living moves)
const CAM_KEYS = [
  // Ch 1: Rental room (x=0)
  { f: 0,     pos: [-2.8, 2.1, 4.4],   look: [0.0, 1.15, -0.8],  fov: 40 },
  { f: 580,   pos: [-0.8, 1.65, 2.7],  look: [0.0, 1.10, -0.8],  fov: 36 },
  { f: 581,   pos: [0.9, 1.55, 2.3],   look: [0.2, 1.22, -0.5],  fov: 34, cut: true },
  { f: 1137,  pos: [1.4, 1.50, 2.0],   look: [0.3, 1.25, -0.5],  fov: 33, roll: 1.5 * DEG },
  // Ch 2: Desk lamp budgeting (x=0)
  { f: 1138,  pos: [0.0, 2.8, 2.3],    look: [0.0, 0.90, -0.8],  fov: 38, cut: true },
  { f: 1890,  pos: [-1.4, 1.75, 2.6],  look: [0.0, 1.15, -0.8],  fov: 36 },
  { f: 1891,  pos: [1.8, 1.70, 2.8],   look: [0.2, 1.20, -0.8],  fov: 36, cut: true },
  { f: 2642,  pos: [1.1, 1.58, 2.2],   look: [0.2, 1.25, -0.8],  fov: 34 },
  // Ch 3: Night City Delivery Street (x=30)
  { f: 2643,  pos: [27.5, 1.9, 4.8],   look: [30.0, 1.2, -1.0],  fov: 42, cut: true },
  { f: 3280,  pos: [32.5, 1.7, 4.4],   look: [30.0, 1.2, -1.0],  fov: 40 },
  { f: 3281,  pos: [28.2, 1.4, 3.4],   look: [30.0, 1.1, -0.6],  fov: 38, roll: -2.5 * DEG, cut: true },
  { f: 3872,  pos: [31.6, 1.5, 3.6],   look: [30.0, 1.1, -0.6],  fov: 39, roll: 1.5 * DEG },
  // Ch 4: Cafe & Scam Crash Chart (x=60)
  { f: 3873,  pos: [58.4, 1.68, 3.5],  look: [58.4, 1.25, -0.4], fov: 38, cut: true },
  { f: 4620,  pos: [59.8, 1.62, 3.2],  look: [58.8, 1.25, -0.4], fov: 36 },
  { f: 4621,  pos: [61.2, 1.80, 3.4],  look: [62.4, 1.30, -1.4], fov: 38, roll: -3.5 * DEG, cut: true },
  { f: 5376,  pos: [62.8, 1.55, 2.8],  look: [62.2, 1.20, -1.4], fov: 35, roll: -4.5 * DEG },
  // Ch 5: Bank Counter (x=90)
  { f: 5377,  pos: [88.2, 1.75, 3.8],  look: [90.0, 1.25, -1.0], fov: 38, cut: true },
  { f: 6020,  pos: [91.4, 1.65, 3.5],  look: [90.0, 1.25, -1.0], fov: 36 },
  { f: 6021,  pos: [89.2, 1.95, 2.2],  look: [89.6, 1.35, -1.0], fov: 34, cut: true },
  { f: 6660,  pos: [90.5, 1.75, 2.6],  look: [89.8, 1.35, -1.0], fov: 35 },
  // Ch 6: AC Repair Skill Upgrade (x=120)
  { f: 6661,  pos: [118.2, 1.85, 3.8], look: [119.2, 1.45, -2.0], fov: 40, cut: true },
  { f: 7300,  pos: [119.8, 1.72, 3.2], look: [119.2, 1.55, -2.0], fov: 38 },
  { f: 7301,  pos: [120.8, 1.85, 3.9], look: [121.6, 1.35, -1.6], fov: 38, cut: true },
  { f: 7944,  pos: [122.2, 1.70, 3.3], look: [121.6, 1.35, -1.6], fov: 36 },
  // Ch 7: Hospital Room (x=150)
  { f: 7945,  pos: [148.4, 1.95, 3.4], look: [150.0, 1.15, -1.2], fov: 38, cut: true },
  { f: 8740,  pos: [150.6, 1.65, 2.6], look: [150.2, 1.15, -1.2], fov: 34 },
  { f: 8741,  pos: [151.6, 1.70, 2.9], look: [150.2, 1.25, -1.2], fov: 35, cut: true },
  { f: 9543,  pos: [149.4, 1.80, 3.4], look: [150.2, 1.25, -1.2], fov: 37 },
  // Ch 8: Snowball Breakthrough (x=0)
  { f: 9544,  pos: [-1.2, 1.65, 3.2],  look: [0.0, 1.25, -0.8],   fov: 38, cut: true },
  { f: 10220, pos: [0.8, 1.65, 3.0],   look: [1.0, 1.25, -0.8],   fov: 37 },
  { f: 10221, pos: [2.4, 1.75, 3.6],   look: [3.2, 1.05, -0.8],   fov: 38, cut: true },
  { f: 10919, pos: [4.0, 1.55, 3.1],   look: [3.4, 0.95, -0.8],   fov: 35, roll: 2.0 * DEG },
  // Ch 9: Final 100 Days Countdown (x=0)
  { f: 10920, pos: [-2.0, 1.90, 3.8],  look: [0.0, 1.20, -0.8],   fov: 39, cut: true },
  { f: 11380, pos: [1.6, 1.70, 3.3],   look: [0.0, 1.20, -0.8],   fov: 37 },
  { f: 11381, pos: [0.4, 1.52, 2.1],   look: [0.0, 1.15, -0.8],   fov: 34, cut: true },
  { f: 11826, pos: [-0.4, 1.55, 2.0],  look: [0.0, 1.20, -0.8],   fov: 33 },
  // Ch 10: Day 720 Rooftop Sunrise Finale (x=180)
  { f: 11827, pos: [179.4, 1.58, 2.5], look: [180.0, 1.32, -0.6], fov: 34, cut: true },
  { f: 12450, pos: [180.6, 1.62, 2.8], look: [180.0, 1.35, -0.6], fov: 36 },
  { f: 12451, pos: [180.0, 1.75, 3.6], look: [180.0, 1.40, -1.8], fov: 40, cut: true },
  { f: 12974, pos: [180.0, 3.60, 7.6], look: [180.0, 1.50, -3.5], fov: 45 },
];

const KICKS = [
  { f: 4655, amp: 1.3 },  // Scam crash
  { f: 7960, amp: 1.1 },  // Hospital collapse
  { f: 10720, amp: 1.1 }, // Snowball smashes debt wall
  { f: 12220, amp: 0.8 }, // 0.00 THB transfer success
];

// Interpolated Survival HUD Timeline
const HUD_KEYS = [
  { f: 0,     day: 1,   debt: 500000, cash: 300,   hp: 65, title: 'ตอนที่ 1: เช้าวันที่ 1' },
  { f: 1138,  day: 14,  debt: 498500, cash: 1200,  hp: 70, title: 'ตอนที่ 2: อุดรูรั่ว' },
  { f: 2643,  day: 60,  debt: 465000, cash: 3500,  hp: 38, title: 'ตอนที่ 3: งาน 2 กะ' },
  { f: 3873,  day: 135, debt: 455000, cash: 35450, hp: 35, title: 'ตอนที่ 4: กับดักทางลัด' },
  { f: 4655,  day: 142, debt: 492000, cash: 450,   hp: 26, title: 'ตอนที่ 4: เว็บปลิว -35,000!' },
  { f: 5377,  day: 180, debt: 455000, cash: 2000,  hp: 55, title: 'ตอนที่ 5: เจรจาเจ้าหนี้' },
  { f: 6661,  day: 290, debt: 340000, cash: 8000,  hp: 48, title: 'ตอนที่ 6: อัปสกิลเสริม' },
  { f: 7945,  day: 365, debt: 260000, cash: 12000, hp: 8,  title: 'ตอนที่ 7: ร่างกายประท้วง!' },
  { f: 9544,  day: 480, debt: 155000, cash: 18000, hp: 82, title: 'ตอนที่ 8: จุดเปลี่ยน Snowball' },
  { f: 10920, day: 620, debt: 85000,  cash: 14000, hp: 90, title: 'ตอนที่ 9: 100 วันสุดท้าย' },
  { f: 11381, day: 719, debt: 3200,   cash: 18200, hp: 94, title: 'ตอนที่ 9: คืนวันที่ 719' },
  { f: 12220, day: 720, debt: 0,      cash: 15000, hp: 100, title: 'ตอนที่ 10: อิสระเริ่มต้นที่ 0' },
  { f: 12974, day: 720, debt: 0,      cash: 15000, hp: 100, title: 'ตอนที่ 10: อิสระเริ่มต้นที่ 0' },
];

export function getHud(frame) {
  let k0 = HUD_KEYS[0], k1 = HUD_KEYS[HUD_KEYS.length - 1];
  for (let i = 0; i < HUD_KEYS.length - 1; i++) {
    if (frame >= HUD_KEYS[i].f && frame <= HUD_KEYS[i + 1].f) {
      k0 = HUD_KEYS[i]; k1 = HUD_KEYS[i + 1]; break;
    }
  }
  const u = k1.f === k0.f ? 1 : clamp((frame - k0.f) / (k1.f - k0.f), 0, 1);
  const hp = lerp(k0.hp, k1.hp, u);
  return {
    day: Math.round(lerp(k0.day, k1.day, u)),
    maxDay: 720,
    chapterTitle: k0.title,
    debt: Math.max(0, lerp(k0.debt, k1.debt, u)),
    cash: lerp(k0.cash, k1.cash, u),
    hp,
    alert: hp <= 18 || (frame >= 4655 && frame <= 5376),
  };
}

let worldRefs = null;
let heroCard = null;
let npcCard = null;
let fxCard = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = buildWorld(scene);
  scene.fog = new THREE.Fog('#829ab1', 16, 56);

  heroCard = new Card({ outfit: OUTFITS.heroHome, height: 1.78 });
  npcCard = new Card({ outfit: OUTFITS.scamFriend, height: 1.78 });
  fxCard = new Card({ outfit: {}, height: 1.32, shadowScale: 0, drawer: drawFxCard });
  fxCard.shadowMesh.visible = false;
  fxCard.mesh.castShadow = false;

  scene.add(heroCard.group);
  scene.add(npcCard.group);
  scene.add(fxCard.group);
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.gloomyMorning;
  const hud = getHud(frame);

  // Determine active zone X center for shadow camera
  let zoneX = 0;
  if (S.id.startsWith('ch3')) zoneX = 30;
  else if (S.id.startsWith('ch4')) zoneX = 60;
  else if (S.id.startsWith('ch5')) zoneX = 90;
  else if (S.id.startsWith('ch6')) zoneX = 120;
  else if (S.id.startsWith('ch7')) zoneX = 150;
  else if (S.id.startsWith('ch10')) zoneX = 180;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;
    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 9, 13, 9);
    worldRefs.sun.target.position.set(zoneX, 1, -1);
    worldRefs.sun.target.updateMatrixWorld();
    worldRefs.skyUniforms.uTop.value.set(L.top);
    worldRefs.skyUniforms.uHor.value.set(L.hor);
    worldRefs.skyUniforms.uSunSize.value = L.sunSize || 0;
    worldRefs.deskLight.intensity = S.light === 'warmDeskNight' ? 3.2 : 1.0;
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  // Camera
  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS });
  applyCam(camera, camState);

  // World per-frame state
  const W = {
    debtRatio: hud.debt / 500000,
    showSnowball: S.id === 'ch8_b',
    snowProgress: M.easeIn(ramp(frame, 10300, 10820)),
    inStreet: S.id.startsWith('ch3'),
    inBank: S.id.startsWith('ch5'),
    bankProgress: ramp(frame, 6021, 6660),
    inWorkshop: S.id.startsWith('ch6'),
    wageGrow: M.easeOut(ramp(frame, 7320, 7780)),
    inHospital: S.id.startsWith('ch7'),
  };
  updateWorld(worldRefs, W, frame, camera);

  // Character Rig State
  const hi = idle(frame, 1);
  const ni = idle(frame, 2);
  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.7) > 0 ? 0.75 : 0.15);

  let heroOutfit = OUTFITS.heroHome;
  let hPos = [-0.6, 0, -0.1];
  let hExpr = 'normal', hPose = 'hang', hFacing = 1;
  let showNpc = false, npcOutfit = OUTFITS.scamFriend, nPos = [0, 0, 0], nExpr = 'normal', nPose = 'hang';
  let fxType = 'none', fxPos = [0, 0, 0];

  if (S.id === 'ch1_a') {
    hPos = [-0.85, 0, -0.2]; hExpr = 'tired'; hPose = 'holdBill';
  } else if (S.id === 'ch1_b') {
    hPos = [-0.65, 0, -0.2]; hExpr = 'sweat'; hPose = 'holdPhone';
    fxType = 'bank_300'; fxPos = [1.05, 0.55, -0.1];
  } else if (S.id === 'ch2_a') {
    hPos = [-0.75, 0, -0.15]; hExpr = 'focused'; hPose = 'write';
  } else if (S.id === 'ch2_b') {
    hPos = [-0.85, 0, -0.15]; hExpr = 'focused'; hPose = 'point';
    fxType = 'cut_expenses'; fxPos = [1.05, 0.60, -0.2];
  } else if (S.id === 'ch3_a') {
    heroOutfit = OUTFITS.heroRider;
    const loopX = ((frame * 0.08) % 14) - 7;
    hPos = [30 + loopX, 0.25, -0.55]; hExpr = 'focused'; hPose = 'point';
  } else if (S.id === 'ch3_b') {
    heroOutfit = OUTFITS.heroRider;
    const loopX = ((frame * 0.08) % 14) - 7;
    hPos = [30 + loopX, 0.25, -0.55]; hExpr = 'tired'; hPose = 'hang';
  } else if (S.id === 'ch4_a') {
    heroOutfit = OUTFITS.heroOffice;
    hPos = [57.4, 0, -0.3]; hExpr = 'sparkle'; hPose = 'holdPhone';
    showNpc = true; npcOutfit = OUTFITS.scamFriend; nPos = [59.4, 0, -0.3]; nExpr = 'smug'; nPose = 'point';
  } else if (S.id === 'ch4_b') {
    heroOutfit = OUTFITS.heroOffice;
    hPos = [60.8, 0, -0.2]; hExpr = 'shock'; hPose = 'panic';
    fxType = 'scam_crash'; fxPos = [63.2, 0.72, -0.6];
  } else if (S.id === 'ch5_a') {
    heroOutfit = OUTFITS.heroOffice;
    hPos = [88.8, 0, 0.2]; hExpr = 'focused'; hPose = 'holdBill';
    showNpc = true; npcOutfit = OUTFITS.banker; nPos = [91.2, 0, -1.8]; nExpr = 'normal'; nPose = 'think';
  } else if (S.id === 'ch5_b') {
    heroOutfit = OUTFITS.heroOffice;
    hPos = [88.6, 0, 0.2]; hExpr = 'focused'; hPose = 'point';
    showNpc = true; npcOutfit = OUTFITS.banker; nPos = [91.2, 0, -1.8]; nExpr = 'normal'; nPose = 'wave';
  } else if (S.id === 'ch6_a') {
    heroOutfit = OUTFITS.heroTech;
    hPos = [118.4, 0, -1.6]; hExpr = 'focused'; hPose = 'holdTool';
    showNpc = true; npcOutfit = OUTFITS.customer; nPos = [120.4, 0, -1.2]; nExpr = 'sparkle'; nPose = 'wave';
  } else if (S.id === 'ch6_b') {
    heroOutfit = OUTFITS.heroTech;
    hPos = [120.2, 0, -0.8]; hExpr = 'laugh'; hPose = 'cheer';
    fxType = 'wage_compare'; fxPos = [122.6, 0.65, -0.8];
  } else if (S.id === 'ch7_a') {
    heroOutfit = OUTFITS.heroHospital;
    hPos = [149.7, 0.12, -0.55]; hExpr = 'sick'; hPose = 'hang';
  } else if (S.id === 'ch7_b') {
    heroOutfit = OUTFITS.heroHospital;
    hPos = [149.4, 0.12, -0.55]; hExpr = 'tired'; hPose = 'think';
    fxType = 'hospital_bill'; fxPos = [151.4, 0.65, -0.5];
  } else if (S.id === 'ch8_a') {
    heroOutfit = OUTFITS.heroSunrise;
    hPos = [-0.6, 0, -0.1]; hExpr = 'laugh'; hPose = 'cheer';
  } else if (S.id === 'ch8_b') {
    heroOutfit = OUTFITS.heroSunrise;
    hPos = [1.5, 0, -0.1]; hExpr = 'sparkle'; hPose = 'point';
  } else if (S.id === 'ch9_a') {
    heroOutfit = OUTFITS.heroTech;
    const wk = walk(frame, 10920, 11380, 1.0);
    hPos = [lerp(-1.8, 0.8, wk.t), 0, 0.1]; hExpr = 'laugh'; hPose = 'hang';
  } else if (S.id === 'ch9_b') {
    heroOutfit = OUTFITS.heroHome;
    hPos = [-0.65, 0, -0.15]; hExpr = 'sparkle'; hPose = 'holdPhone';
  } else if (S.id === 'ch10_a') {
    heroOutfit = OUTFITS.heroSunrise;
    hPos = [179.2, 0, -0.6]; hExpr = 'blush'; hPose = 'holdPhone';
    fxType = 'zero_phone'; fxPos = [180.9, 0.62, -0.5];
  } else if (S.id === 'ch10_b') {
    heroOutfit = OUTFITS.heroSunrise;
    hPos = [180.0, 0, -1.2]; hExpr = 'laugh'; hPose = 'cheer';
  }

  heroCard.setOutfit(heroOutfit);
  heroCard.update(camera, {
    pos: hPos, expr: hExpr, pose: hPose, facing: hFacing,
    blink: blinkAt(frame, 1), mouthOpen: mouth, phase: frame * 0.22, ...hi,
  });

  npcCard.group.visible = showNpc;
  if (showNpc) {
    npcCard.setOutfit(npcOutfit);
    npcCard.update(camera, {
      pos: nPos, expr: nExpr, pose: nPose, facing: -1,
      blink: blinkAt(frame, 2), mouthOpen: 0, phase: frame * 0.22, ...ni,
    });
  }

  fxCard.group.visible = fxType !== 'none';
  if (fxType !== 'none') {
    fxCard.update(camera, {
      pos: fxPos, fxType, phase: frame * 0.2,
      customKey: `${fxType}_${Math.floor(frame / 3)}`,
    });
  }

  // Brief white flash on chapter jumps
  const jumpFrames = [1138, 2643, 3873, 5377, 6661, 7945, 9544, 10920, 11827];
  let flash = 0;
  for (const jf of jumpFrames) {
    if (frame >= jf && frame <= jf + 5) flash = Math.max(flash, (1 - (frame - jf) / 5) * 0.65);
  }

  return {
    inkStrength: 0.90,
    inkRadius: 1.45,
    saturation: L.sat,
    gain: L.gain,
    lift: L.lift,
    vignette: L.vig,
    flash,
    focus: S.id === 'ch10_b' ? 5.5 : 3.2,
    cinf: S.id === 'ch10_b' ? 2.5 : 5.0,
  };
}

export const story = {
  title, slug, fps, durationSec, totalFrames, background,
  shots, subtitles, summaryCard, audioCues, getHud, setup, update,
};

export default story;
