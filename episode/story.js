// Synced V12 Spy Action Short: "เผลอกดส่งเมลด่าเจ้านาย 500 คน — ภารกิจ 45 วิ ดึงปลั๊กเซิร์ฟเวอร์!"
// Exact Audio Duration: 73.36s (1:13.36) -> 2,201 frames @ 30 fps | 17 Fast-Paced Shots
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

export const title = 'เผลอกดส่งเมลด่าเจ้านายทั้งบริษัท 500 คน! ภารกิจสายลับ 45 วิ ดึงปลั๊กเน็ตทั้งตึก!';
export const slug = 'office-spy-server-blackout-v12';
export const fps = 30;
export const durationSec = 73.36;
export const totalFrames = 2201;
export const background = '#0f172a';

export const shots = [
  { id: 's01_hero_intro',      name: '01: นี่คือคุณ... พนักงานธรรมดา',          start: 0,    end: 94,   light: 'officeBright' },
  { id: 's02_email_click',     name: '02: กดส่งอีเมลด่าเจ้านาย (500 คน)',       start: 95,   end: 158,  light: 'flatUi' },
  { id: 's03_panic_500',       name: '03: ส่งถึงทุกคนทั้งบริษัท 500 คน!',       start: 159,  end: 238,  light: 'officeBright' },
  { id: 's04_boss_45sec',      name: '04: เหลือ 45 วิ ก่อนเจ้านายเปิดคอม!',     start: 239,  end: 378,  light: 'officeBright' },
  { id: 's05_undo_gone',       name: '05: ปุ่มยกเลิกหายไปแล้ว!',                start: 379,  end: 458,  light: 'flatUi' },
  { id: 's06_spy_plan',        name: '06: ทางรอดเดียว บุกห้องเซิร์ฟเวอร์!',     start: 459,  end: 556,  light: 'officeBright' },
  { id: 's07_40s_accountant',  name: '07: วิที่ 40! หมุนตัวหลบพี่บัญชี Matrix', start: 557,  end: 690,  light: 'officeBright' },
  { id: 's08_30s_sales_slide', name: '08: วิที่ 30! สไลด์ตัวลอดใต้โต๊ะแผนกขาย', start: 691,  end: 868,  light: 'officeBright' },
  { id: 's09_20s_cctv_cling',  name: '09: วิที่ 20! เกาะผนังหลบกล้อง หน้าเขียว', start: 869,  end: 1048, light: 'officeBright' },
  { id: 's10_10s_door_boss',   name: '10: วิที่ 10! ประตูเซิร์ฟเวอร์ / เจ้านายออก!', start: 1049, end: 1188, light: 'officeBright' },
  { id: 's11_countdown_543',   name: '11: 5... 4... 3... หน้าปลั๊กเซิร์ฟเวอร์', start: 1189, end: 1255, light: 'serverBlue' },
  { id: 's12_slowmo_yank',     name: '12: พุ่งสโลว์โมชันกระชากปลั๊กสุดแรง!',    start: 1256, end: 1392, light: 'serverBlue' },
  { id: 's13_blackout',        name: '13: พรึ่บ! ไฟดับมืดทั้งชั้น คอมดับสนิท!', start: 1393, end: 1498, light: 'blackoutRed' },
  { id: 's14_floor_victory',   name: '14: นอนหอบยิ้มผู้ชนะ "รอดแล้วโว้ย!"',     start: 1499, end: 1632, light: 'blackoutRed' },
  { id: 's15_phone_look',      name: '15: ก้มมองจอมือถือ แจ้งเตือนแดงเด้ง!',    start: 1633, end: 1756, light: 'phoneDark' },
  { id: 's16_wifi_error',      name: '16: "ส่งไม่สำเร็จ: ไม่ได้เชื่อมต่อ Wi-Fi"', start: 1757, end: 1868, light: 'flatUi' },
  { id: 's17_shock_crashed',   name: '17: เมลยังไม่ออก แต่ทำเซิร์ฟเวอร์ล่ม!',   start: 1869, end: 2095, light: 'blackoutRed' },
  { id: 's18_boss_flashlight', name: '18: เจ้านายถือไฟฉายจ้องหน้าข้างหลัง!!',   start: 2096, end: 2200, light: 'bossFinale' },
];

// Kinetic Thai Subtitles synced frame-by-frame to all 44 verified speech segments!
export const subtitles = [
  { start: 0,    end: 30,   words: ['นี่คือ[y]คุณ...[/y]'] },
  { start: 31,   end: 68,   words: ['พนักงานธรรมดา'] },
  { start: 69,   end: 96,   words: ['ที่เพิ่งเผลอ...'] },
  { start: 97,   end: 152,  words: ['กดส่ง[r]อีเมลด่าเจ้านาย[/r]'] },
  { start: 153,  end: 232,  words: ['แบบส่งถึงทุกคน', 'ทั้งบริษัท [y]500 คน![/y]'] },
  { start: 233,  end: 300,  words: ['คุณมีเวลาแค่', '[r]45 วินาที![/r]'] },
  { start: 301,  end: 372,  words: ['ก่อนเจ้านายจะเดิน', 'ออกจากห้องประชุมมาเปิดคอม'] },
  { start: 373,  end: 425,  words: ['[r]ปุ่มยกเลิกหายไปแล้ว![/r]'] },
  { start: 426,  end: 460,  words: ['ทางรอดเดียว...'] },
  { start: 461,  end: 496,  words: ['คือบุก[y]ห้องเซิร์ฟเวอร์[/y]'] },
  { start: 497,  end: 550,  words: ['แล้วดึง[r]ปลั๊กเน็ตทั้งตึก![/r]'] },
  { start: 551,  end: 588,  words: ['[y]วินาทีที่ 40![/y]'] },
  { start: 589,  end: 642,  words: ['พี่บัญชีเดินถือแฟ้มมาขวาง'] },
  { start: 643,  end: 686,  words: ['คุณหมุนตัวหลบแบบ[y]สายลับ![/y]'] },
  { start: 687,  end: 722,  words: ['[y]วินาทีที่ 30![/y]'] },
  { start: 723,  end: 760,  words: ['ข้างหน้าคือแผนกขาย'] },
  { start: 761,  end: 818,  words: ['คุณพุ่ง[y]สไลด์ตัว[/y]', 'ลอดใต้โต๊ะ!'] },
  { start: 819,  end: 864,  words: ['หลบสายตาได้[g]ฉิวเฉียด![/g]'] },
  { start: 865,  end: 902,  words: ['[y]วินาทีที่ 20![/y]'] },
  { start: 903,  end: 950,  words: ['[r]กล้องวงจรปิด[/r]กำลังหันมา!'] },
  { start: 951,  end: 996,  words: ['คุณกระโดด[y]เกาะขอบผนัง[/y]'] },
  { start: 997,  end: 1044, words: ['กลั้นหายใจจน[g]หน้าเขียว![/g]'] },
  { start: 1045, end: 1082, words: ['[r]วินาทีที่ 10![/r]'] },
  { start: 1083, end: 1124, words: ['ประตูห้องเซิร์ฟเวอร์อยู่ตรงหน้า'] },
  { start: 1125, end: 1184, words: ['แต่[r]เจ้านาย[/r]เดินออก', 'จากห้องประชุมมาแล้ว!'] },
  { start: 1185, end: 1208, words: ['[r]5...[/r]'] },
  { start: 1209, end: 1230, words: ['[r]4...[/r]'] },
  { start: 1231, end: 1254, words: ['[r]3...[/r]'] },
  { start: 1255, end: 1302, words: ['คุณพุ่งตัว[y]สโลว์โมชัน![/y]'] },
  { start: 1303, end: 1388, words: ['คว้าสายไฟหลัก แล้ว', '[r]กระชากปลั๊กออกสุดแรง![/r]'] },
  { start: 1389, end: 1412, words: ['[y]พรึ่บ!![/y]'] },
  { start: 1413, end: 1448, words: ['[r]ไฟดับมืดทั้งชั้น![/r]'] },
  { start: 1449, end: 1492, words: ['คอมทุกเครื่องดับสนิท!'] },
  { start: 1493, end: 1546, words: ['คุณนอนหอบแฮ่กอยู่บนพื้น'] },
  { start: 1547, end: 1580, words: ['ยิ้มอย่าง[g]ผู้ชนะ...[/g]'] },
  { start: 1581, end: 1626, words: ['[g]"รอดแล้วโว้ย!"[/g]'] },
  { start: 1627, end: 1690, words: ['แต่พอก้มลงมอง', 'หน้าจอมือถือตัวเอง...'] },
  { start: 1691, end: 1756, words: ['[r]แจ้งเตือนสีแดง[/r]ก็เด้งขึ้นมา'] },
  { start: 1757, end: 1802, words: ['[r]"ส่งไม่สำเร็จ..."[/r]'] },
  { start: 1803, end: 1864, words: ['[y]"ไม่ได้เชื่อมต่อ Wi-Fi"[/y]'] },
  { start: 1865, end: 1972, words: ['เมลด่าเจ้านาย...', 'ยังไม่ได้ส่งออกไป[g]สักฉบับ![/g]'] },
  { start: 1973, end: 2008, words: ['แต่ตอนนี้...'] },
  { start: 2009, end: 2092, words: ['คุณเพิ่งทำ[r]เซิร์ฟเวอร์บริษัท[/r]', '[r]ล่มทั้งตึก!![/r]'] },
  { start: 2093, end: 2158, words: ['แถม[y]เจ้านาย[/y]กำลังยืนถือไฟฉาย'] },
  { start: 2159, end: 2200, words: ['[r]จ้องหน้าคุณอยู่ข้างหลัง!![/r]'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 132, mood: 'playful', vol: 0.14 },
  sfx: [
    { time: 3.3,  type: 'pop',    gain: 0.65 },
    { time: 18.6, type: 'whoosh', gain: 0.65 },
    { time: 25.5, type: 'whoosh', gain: 0.70 },
    { time: 31.9, type: 'pop',    gain: 0.65 },
    { time: 46.4, type: 'crash',  gain: 0.85 },
    { time: 56.5, type: 'alarm',  gain: 0.70 },
    { time: 70.0, type: 'sting',  gain: 0.85 },
  ],
};

const LIGHTS = {
  officeBright: {
    sky: '#ffffff', ground: '#cbd5e1', hemi: 0.96, sun: '#fff8eb', sunI: 2.2, fillI: 0.92,
    top: '#cbd5e1', mid: '#e2e8f0', hor: '#f8fafc', fog: '#e2e8f0', fogNear: 26, fogFar: 90,
    sat: 1.14, gain: 1.05, lift: 0.002, vig: 0.14, bloom: 0.02, ao: 0.60, contrast: 1.03,
    warmTint: '#ffffff', coolTint: '#e2efff', shadowTint: '#334155', sunSize: 0.0,
  },
  serverBlue: {
    sky: '#7dd3fc', ground: '#1e293b', hemi: 0.68, sun: '#bae6fd', sunI: 2.1, fillI: 0.75,
    top: '#020617', mid: '#0f172a', hor: '#1e3a8a', fog: '#0f172a', fogNear: 14, fogFar: 50,
    sat: 1.18, gain: 1.06, lift: 0.002, vig: 0.24, bloom: 0.03, ao: 0.68, contrast: 1.06,
    warmTint: '#e0f2fe', coolTint: '#7dd3fc', shadowTint: '#020617', sunSize: 0.0,
  },
  blackoutRed: {
    sky: '#7f1d1d', ground: '#09090b', hemi: 0.42, sun: '#fca5a5', sunI: 0.85, fillI: 0.35,
    top: '#020617', mid: '#09090b', hor: '#18181b', fog: '#09090b', fogNear: 12, fogFar: 42,
    sat: 1.16, gain: 1.04, lift: 0.001, vig: 0.34, bloom: 0.03, ao: 0.72, contrast: 1.08,
    warmTint: '#fecaca', coolTint: '#475569', shadowTint: '#020617', sunSize: 0.0,
  },
  phoneDark: {
    sky: '#38bdf8', ground: '#09090b', hemi: 0.48, sun: '#bae6fd', sunI: 0.95, fillI: 0.45,
    top: '#020617', mid: '#09090b', hor: '#0f172a', fog: '#050814', fogNear: 12, fogFar: 42,
    sat: 1.16, gain: 1.06, lift: 0.001, vig: 0.32, bloom: 0.03, ao: 0.70, contrast: 1.06,
    warmTint: '#e0f2fe', coolTint: '#7dd3fc', shadowTint: '#020617', sunSize: 0.0,
  },
  bossFinale: {
    sky: '#fef08a', ground: '#09090b', hemi: 0.56, sun: '#fef08a', sunI: 1.45, fillI: 0.45,
    top: '#020617', mid: '#09090b', hor: '#18181b', fog: '#09090b', fogNear: 12, fogFar: 42,
    sat: 1.18, gain: 1.08, lift: 0.002, vig: 0.34, bloom: 0.04, ao: 0.70, contrast: 1.08,
    warmTint: '#fef08a', coolTint: '#64748b', shadowTint: '#020617', sunSize: 0.0,
  },
  flatUi: {
    sky: '#ffffff', ground: '#ffffff', hemi: 1.0, sun: '#ffffff', sunI: 1.1, fillI: 0.85,
    top: '#0f172a', mid: '#1e293b', hor: '#334155', fog: '#0f172a', fogNear: 40, fogFar: 140,
    sat: 1.12, gain: 1.02, lift: 0.001, vig: 0.10, bloom: 0.01, ao: 0.45, contrast: 1.02,
    warmTint: '#ffffff', coolTint: '#ffffff', shadowTint: '#0f172a', sunSize: 0.0,
  },
};

const CAM_KEYS = [
  // 01: Hero standing by office desk (Zone 1: x=0)
  { f: 0,    pos: [0.0, 1.38, 3.25],     look: [0.0, 1.24, -0.2],    fov: 38 },
  { f: 94,   pos: [0.0, 1.38, 2.75],     look: [0.0, 1.26, -0.2],    fov: 37 },
  // 02: Email UI Screen (Zone 4A: x=360)
  { f: 95,   pos: [360.0, 1.90, 6.20],   look: [360.0, 1.90, 0.0],   fov: 38, cut: true },
  { f: 158,  pos: [360.0, 1.90, 5.75],   look: [360.0, 1.90, 0.0],   fov: 38 },
  // 03: Hero total panic with 500-email swarm! (Zone 1: x=0)
  { f: 159,  pos: [0.0, 1.44, 2.35],     look: [0.0, 1.34, -0.35],   fov: 36, cut: true },
  { f: 238,  pos: [0.0, 1.44, 1.95],     look: [0.0, 1.36, -0.35],   fov: 35 },
  // 04: Boss inside Glass Meeting Room closing folder (Zone 1: x=-3.2)
  { f: 239,  pos: [-3.2, 1.48, 2.40],    look: [-3.2, 1.28, -2.5],   fov: 39, cut: true },
  { f: 378,  pos: [-3.2, 1.45, 1.65],    look: [-3.2, 1.28, -2.5],   fov: 38 },
  // 05: Undo button disappeared UI (Zone 4A: x=360)
  { f: 379,  pos: [360.0, 1.90, 6.15],   look: [360.0, 1.90, 0.0],   fov: 38, cut: true },
  { f: 458,  pos: [360.0, 1.90, 5.80],   look: [360.0, 1.90, 0.0],   fov: 38 },
  // 06: Hero puts on Spy Shades pointing dramatically! (Zone 1: x=0)
  { f: 459,  pos: [0.0, 1.36, 2.55],     look: [0.0, 1.24, -0.2],    fov: 37, cut: true },
  { f: 556,  pos: [0.0, 1.36, 2.15],     look: [0.0, 1.26, -0.2],    fov: 36 },
  // 07: 40s — Accountant with towering files vs Hero Matrix Dodge! (Zone 2: x=120)
  { f: 557,  pos: [120.0, 1.15, 4.95],   look: [120.0, 1.08, -0.5],  fov: 39, cut: true },
  { f: 690,  pos: [120.0, 1.15, 4.45],   look: [120.0, 1.08, -0.5],  fov: 38 },
  // 08: 30s — Low-angle Sales Desk Row: Hero sliding underneath! (Zone 1: x=5.0)
  { f: 691,  pos: [5.0, 0.85, 3.85],     look: [5.0, 0.92, -0.45],   fov: 42, cut: true },
  { f: 868,  pos: [5.0, 0.82, 3.35],     look: [5.0, 0.92, -0.45],   fov: 40 },
  // 09: 20s — CCTV Red Laser Sweep while Hero clings high on walls green-faced! (Zone 2: x=120)
  { f: 869,  pos: [120.0, 1.85, 1.25],   look: [120.0, 1.85, -4.5],  fov: 46, cut: true },
  { f: 1048, pos: [120.0, 1.88, 0.65],   look: [120.0, 1.92, -4.5],  fov: 44 },
  // 10a: 10s — Hero sprinting to steel Server Room Door (Zone 2: z=-8.5)
  { f: 1049, pos: [120.0, 1.35, -5.2],   look: [120.0, 1.35, -11.6], fov: 44, cut: true },
  { f: 1124, pos: [120.0, 1.35, -6.2],   look: [120.0, 1.35, -11.6], fov: 42 },
  // 10b: Quick cut — Boss stepping OUT of glass conference room! (Zone 1: x=-3.2)
  { f: 1125, pos: [-3.2, 1.28, 3.85],    look: [-3.2, 1.15, -0.8],   fov: 39, cut: true },
  { f: 1188, pos: [-3.2, 1.28, 3.15],    look: [-3.2, 1.18, -0.8],   fov: 38 },
  // 11: 5... 4... 3... Push-in on glowing Server Room & Giant Red Main Plug! (Zone 3: x=240)
  { f: 1189, pos: [240.0, 1.55, 2.85],   look: [240.0, 1.35, -2.5],  fov: 44, cut: true },
  { f: 1255, pos: [240.0, 1.45, 1.85],   look: [240.0, 1.30, -2.5],  fov: 40 },
  // 12: Epic Slow-Mo Mid-Air Dive grabbing & yanking the red power plug!
  { f: 1256, pos: [240.0, 1.38, 3.65],   look: [240.0, 1.28, -2.2],  fov: 42, cut: true },
  { f: 1392, pos: [240.0, 1.32, 2.65],   look: [240.0, 1.25, -2.2],  fov: 39 },
  // 13: BLACKOUT! Dark smoking server room & dead red emergency light!
  { f: 1393, pos: [240.0, 1.60, 4.25],   look: [240.0, 1.38, -2.5],  fov: 45, cut: true },
  { f: 1498, pos: [240.0, 1.60, 3.65],   look: [240.0, 1.38, -2.5],  fov: 44 },
  // 14: Hero lying happily on dark floor holding yanked plug ("รอดแล้วโว้ย!")
  { f: 1499, pos: [240.0, 1.05, 3.15],   look: [240.0, 0.86, -0.4],  fov: 38, cut: true },
  { f: 1632, pos: [240.0, 1.02, 2.75],   look: [240.0, 0.88, -0.4],  fov: 37 },
  // 15: Hero looks down at glowing blue smartphone in darkness!
  { f: 1633, pos: [240.0, 1.15, 2.35],   look: [240.0, 0.96, -0.4],  fov: 36, cut: true },
  { f: 1756, pos: [240.0, 1.15, 2.02],   look: [240.0, 0.98, -0.4],  fov: 35 },
  // 16: TWIST! Full-frame Smartphone UI: "ส่งไม่สำเร็จ: ไม่ได้เชื่อมต่อ Wi-Fi" (Zone 4B: x=380)
  { f: 1757, pos: [380.0, 1.90, 6.20],   look: [380.0, 1.90, 0.0],   fov: 38, cut: true },
  { f: 1868, pos: [380.0, 1.90, 5.75],   look: [380.0, 1.90, 0.0],   fov: 38 },
  // 17: Pale-shocked Hero sitting with unplugged cord + Smoking "SERVER DOWN" racks!
  { f: 1869, pos: [240.0, 1.38, 3.55],   look: [240.0, 1.24, -1.2],  fov: 41, cut: true },
  { f: 2095, pos: [240.0, 1.48, 4.35],   look: [240.0, 1.35, -1.8],  fov: 43 },
  // 18: FINALE! Boss looming directly behind with glowing flashlight beam aimed at Hero!
  { f: 2096, pos: [240.0, 1.28, 3.85],   look: [240.0, 1.18, -0.5],  fov: 40, cut: true },
  { f: 2200, pos: [240.0, 1.28, 3.35],   look: [240.0, 1.20, -0.5],  fov: 38 },
];

const KICKS = [
  { f: 159,  amp: 0.60 },
  { f: 557,  amp: 0.50 },
  { f: 691,  amp: 0.50 },
  { f: 869,  amp: 0.50 },
  { f: 1393, amp: 0.95 },
  { f: 1757, amp: 0.70 },
  { f: 2098, amp: 0.85 },
];

let worldRefs = null;
let hero = null, boss = null, accountant = null, salesA = null, salesB = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  scene.fog = new THREE.Fog('#e2e8f0', 26, 90);

  hero       = new Card({ outfit: OUTFITS.hero, height: 1.72, maxYaw: 0.42 });
  boss       = new Card({ outfit: OUTFITS.boss, height: 1.82, maxYaw: 0.42 });
  accountant = new Card({ outfit: OUTFITS.accountant, height: 1.66, maxYaw: 0.42 });
  salesA     = new Card({ outfit: OUTFITS.salesA, height: 1.68, maxYaw: 0.42 });
  salesB     = new Card({ outfit: OUTFITS.salesB, height: 1.64, maxYaw: 0.42 });

  [hero, boss, accountant, salesA, salesB].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera }) {
  if (camera.far < 400) {
    camera.far = 400;
    camera.updateProjectionMatrix();
  }

  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.officeBright;

  let zoneX = 0;
  if (S.id === 's07_40s_accountant' || S.id === 's09_20s_cctv_cling' || (S.id === 's10_10s_door_boss' && frame < 1125)) {
    zoneX = 120;
  } else if (S.id === 's11_countdown_543' || S.id === 's12_slowmo_yank' || S.id === 's13_blackout' ||
             S.id === 's14_floor_victory' || S.id === 's15_phone_look' || S.id === 's17_shock_crashed' || S.id === 's18_boss_flashlight') {
    zoneX = 240;
  } else if (S.id === 's02_email_click' || S.id === 's05_undo_gone') {
    zoneX = 360;
  } else if (S.id === 's16_wifi_error') {
    zoneX = 380;
  }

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

  const isBlackout = frame >= 1393;
  const plugPull = frame >= 1393 ? 1.0 : frame >= 1330 ? M.easeIn(ramp(frame, 1330, 1392)) : 0.0;
  const bigNum = S.id === 's11_countdown_543'
    ? (frame < 1210 ? 5 : frame < 1232 ? 4 : 3)
    : 0;

  const W = {
    zoneX,
    isBlackout,
    showEmailSwarm: S.id === 's03_panic_500',
    showUndoGone: S.id === 's05_undo_gone',
    plugPull,
    bigNum,
    phoneGlow: S.id === 's15_phone_look',
    showCrashBanner: S.id === 's17_shock_crashed' && frame >= 1985,
    bossFlashlight: S.id === 's18_boss_flashlight',
  };
  updateWorld(worldRefs, W, frame, camera);

  [hero, boss, accountant, salesA, salesB].forEach((c) => {
    c.group.visible = false;
    // Slight readability lift during blackout scenes so silhouettes & faces stay crisp without glowing!
    c.material.emissiveIntensity = isBlackout ? 0.28 : 0.14;
  });

  // Dynamic Spy Countdown Timer Badge (runs from 00:45 down to 00:00!)
  let badges = null;
  if (frame >= 240 && frame < 1393) {
    let secLeft = 45;
    if (frame >= 1232) secLeft = Math.max(1, Math.round(lerp(3, 1, ramp(frame, 1232, 1392))));
    else if (frame >= 1210) secLeft = 4;
    else if (frame >= 1189) secLeft = 5;
    else if (frame >= 1049) secLeft = Math.round(lerp(10, 6, ramp(frame, 1049, 1188)));
    else if (frame >= 869)  secLeft = Math.round(lerp(20, 11, ramp(frame, 869, 1048)));
    else if (frame >= 691)  secLeft = Math.round(lerp(30, 21, ramp(frame, 691, 868)));
    else if (frame >= 557)  secLeft = Math.round(lerp(40, 31, ramp(frame, 557, 690)));
    else secLeft = Math.round(lerp(45, 41, ramp(frame, 240, 556)));
    const txt = `⏱️ 00:${String(secLeft).padStart(2, '0')}`;
    badges = [{ text: txt, x: 0.76, y: 0.11, color: secLeft <= 10 ? '#FF3B30' : '#FFE047' }];
  }

  let focusTarget = [zoneX, 1.3, -0.2];
  let cinf = 0.4;

  if (S.id === 's01_hero_intro') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [0.0, 0, -0.55], view: 'front', expr: frame > 68 ? 'shock' : 'normal',
      pose: frame > 68 ? 'panic' : 'idle', facing: 1, blink: blinkAt(frame, 1),
      mouthOpen: 0, phase: frame * 0.30, ...idle(frame, 1),
    });
    focusTarget = [0.0, 1.24, -0.55];
  } else if (S.id === 's03_panic_500') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [0.0, 0, -0.35], view: 'front', expr: 'panic', pose: 'panic', sweat: true,
      facing: 1, blink: 0, mouthOpen: 0.85, phase: frame * 0.48, ...talkBounce(frame, 0.8, 'shock', 1),
    });
    focusTarget = [0.0, 1.34, -0.35];
  } else if (S.id === 's04_boss_45sec') {
    boss.group.visible = true;
    boss.update(camera, {
      pos: [-3.2, 0, -2.55], view: 'front', expr: 'angry', pose: 'idle', facing: 1,
      blink: blinkAt(frame, 2), mouthOpen: 0, phase: frame * 0.25, ...idle(frame, 2),
    });
    focusTarget = [-3.2, 1.28, -2.55];
  } else if (S.id === 's06_spy_plan') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [0.0, 0, -0.2], view: 'front', expr: 'focused', pose: 'point',
      spyShades: frame >= 472, facing: 1, blink: 0, mouthOpen: 0, phase: frame * 0.32, ...idle(frame, 1),
    });
    focusTarget = [0.0, 1.24, -0.2];
  } else if (S.id === 's07_40s_accountant') {
    const t = ramp(frame, 557, 690);
    accountant.group.visible = true;
    accountant.update(camera, {
      pos: [lerp(118.4, 121.2, t), 0, -0.55], view: 'side', expr: 'normal', pose: 'carryFiles',
      facing: 1, blink: blinkAt(frame, 3), mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 3),
    });
    hero.group.visible = true;
    hero.update(camera, {
      pos: [lerp(120.8, 119.3, M.easeOut(ramp(frame, 615, 680))), 0, -0.15],
      view: 'side', expr: 'focused', pose: frame >= 615 ? 'matrixDodge' : 'spyRun',
      spyShades: true, facing: -1, phase: frame * 0.42,
    });
    focusTarget = [120.0, 1.08, -0.4];
  } else if (S.id === 's08_30s_sales_slide') {
    // Two Sales Coworkers oblivious behind desk while Hero slides underneath!
    salesA.group.visible = true;
    salesA.update(camera, { pos: [4.55, 0, -0.95], view: 'front', expr: 'normal', pose: 'idle', facing: 1, phase: frame * 0.25 });
    salesB.group.visible = true;
    salesB.update(camera, { pos: [5.45, 0, -0.95], view: 'front', expr: 'smug', pose: 'idle', facing: 1, phase: frame * 0.25 });

    hero.group.visible = true;
    const sx = lerp(3.4, 6.6, M.easeOut(ramp(frame, 755, 855)));
    hero.update(camera, {
      pos: [sx, -0.25, -0.35], sx: 0.76, sy: 0.76, view: 'slideUnder', spyShades: true, facing: 1, phase: frame * 0.55,
    });
    focusTarget = [5.0, 0.92, -0.45];
  } else if (S.id === 's09_20s_cctv_cling') {
    hero.group.visible = true;
    const jumped = frame >= 952;
    hero.update(camera, {
      pos: [120.0, jumped ? 1.55 : 0.0, -3.2],
      sx: jumped ? 1.15 : 1.0, sy: jumped ? 1.15 : 1.0,
      view: jumped ? 'wallCling' : 'front',
      expr: 'shock', pose: 'panic',
      spyShades: !jumped,
      greenFace: frame >= 995,
      phase: frame * 0.45,
    });
    focusTarget = [120.0, 1.9, -3.2];
  } else if (S.id === 's10_10s_door_boss') {
    if (frame < 1125) {
      hero.group.visible = true;
      hero.update(camera, {
        pos: [120.0, 0, lerp(-7.2, -9.8, ramp(frame, 1049, 1124))],
        view: 'side', expr: 'focused', pose: 'spyRun', spyShades: true, facing: 1, phase: frame * 0.55,
      });
      focusTarget = [120.0, 1.35, -10.5];
    } else {
      boss.group.visible = true;
      boss.update(camera, {
        pos: [-3.2, 0, lerp(-2.2, 0.2, ramp(frame, 1125, 1188))],
        view: 'front', expr: 'angry', pose: 'idle', facing: 1, phase: frame * 0.35, ...idle(frame, 2),
      });
      focusTarget = [-3.2, 1.18, -0.5];
    }
  } else if (S.id === 's12_slowmo_yank') {
    // Epic slow-motion horizontal mid-air dive reaching straight for the red power plug!
    hero.group.visible = true;
    const u = M.easeOut(ramp(frame, 1256, 1388));
    hero.update(camera, {
      pos: [lerp(238.9, 239.65, u), lerp(0.55, 0.72, Math.sin(u * Math.PI)), -1.45],
      sx: 0.92, sy: 0.92, view: 'slowmoDive', spyShades: true, facing: 1, phase: frame * 0.18,
    });
    focusTarget = [240.0, 1.25, -2.0];
  } else if (S.id === 's14_floor_victory') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [240.0, 0.0, -0.45], view: 'floorVictory', expr: 'victory', pose: 'idle',
      spyShades: false, sweat: true, facing: 1, phase: frame * 0.38,
    });
    focusTarget = [240.0, 0.88, -0.45];
  } else if (S.id === 's15_phone_look') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [240.0, 0.0, -0.45], view: 'floorVictory', expr: frame >= 1700 ? 'shock' : 'normal',
      pose: 'holdPhone', eyeLook: [-0.4, 0.5], facing: 1, phase: frame * 0.30,
    });
    focusTarget = [240.0, 0.98, -0.45];
  } else if (S.id === 's17_shock_crashed') {
    hero.group.visible = true;
    hero.update(camera, {
      pos: [240.0, 0.0, -0.55], view: 'floorVictory', expr: 'shock', pose: 'holdPhone',
      paleFace: true, sweat: true, facing: 1, phase: frame * 0.35,
    });
    focusTarget = [240.0, 1.24, -1.2];
  } else if (S.id === 's18_boss_flashlight') {
    // Finale: Cowering Hero on left + Furious Boss looming directly behind right holding glowing flashlight!
    hero.group.visible = true;
    hero.update(camera, {
      pos: [239.55, 0, -0.35], view: 'side', expr: 'shock', pose: 'cower',
      paleFace: true, sweat: true, facing: 1, phase: frame * 0.45, ...talkBounce(frame, 0.6, 'shock', 1),
    });
    boss.group.visible = true;
    boss.update(camera, {
      pos: [240.48, 0, -0.55], view: 'side', expr: 'angry', pose: 'holdFlashlight',
      facing: -1, phase: frame * 0.40, ...idle(frame, 2),
    });
    focusTarget = [240.0, 1.20, -0.45];
  }

  const flashes = [95, 159, 557, 691, 869, 1393, 1757, 2096];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 5) flash = Math.max(flash, (1 - (frame - ff) / 5) * (ff === 1393 ? 0.85 : 0.32));
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.0,
    inkRadius: 0.0,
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
