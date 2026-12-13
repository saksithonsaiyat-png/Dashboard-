// Synced V8 Ricks-Style Short: "Target Fixation — The Lone Tree"
// Exact Audio Duration: 95.00s (1:35.00) -> 2,850 frames @ 30 fps | Rich Sky, Clouds & Long Shadows
import * as THREE from 'three';
import { M, lerp, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ทำไมรถถึงหักพวงมาลัยพุ่งชน "ต้นไม้ต้นเดียว" ริมถนน?!';
export const slug = 'target-fixation-lone-tree-v8';
export const fps = 30;
export const durationSec = 95.00;
export const totalFrames = 2850;
export const background = '#1d6ed6';

export const shots = [
  { id: 's01_hook_tree',  name: '01: ต้นไม้ต้นเดียวริมถนน',       start: 0,    end: 99,   light: 'brightPlains' },
  { id: 's02_hook_crash', name: '02: รถหักพวงมาลัยพุ่งชน!',       start: 100,  end: 183,  light: 'brightPlains' },
  { id: 's03_long_road',  name: '03: ถนนตรงแหน่วสุดลูกหูลูกตา',    start: 184,  end: 291,  light: 'brightPlains' },
  { id: 's04_empty_only', name: '04: รอบข้างไม่มีอะไรเลย',        start: 292,  end: 402,  light: 'brightPlains' },
  { id: 's05_weekly_hit', name: '05: ทุกอาทิตย์มีคนขับมาเสย!',     start: 403,  end: 525,  light: 'brightPlains' },
  { id: 's06_nail_arrow', name: '06: ตอกป้ายลูกศรไฟกะพริบยักษ์',   start: 526,  end: 677,  light: 'brightPlains' },
  { id: 's07_no_miss',    name: '07: จะได้ไม่มีใครพลาดอีก',       start: 678,  end: 766,  light: 'brightPlains' },
  { id: 's08_double_hit', name: '08: ยอดรถชนพุ่งขึ้น 2 เท่า!',     start: 767,  end: 850,  light: 'goldenDrama' },
  { id: 's09_lawn_chair', name: '09: รถลากกางเก้าอี้ผ้าใบเฝ้า',     start: 851,  end: 963,  light: 'brightPlains' },
  { id: 's10_rich_tow',   name: '10: ทำเงินได้เยอะที่สุดในชีวิต',   start: 964,  end: 1056, light: 'goldenDrama' },
  { id: 's11_sheriff_go', name: '11: นายอำเภอทนไม่ไหว!',         start: 1057, end: 1173, light: 'brightPlains' },
  { id: 's12_crawl_20',   name: '12: ค่อยๆ คลานมา 20 กม./ชม.',   start: 1174, end: 1265, light: 'brightPlains' },
  { id: 's13_pov_grip',   name: '13: POV สองมือจับพวงมาลัยแน่น',  start: 1266, end: 1340, light: 'brightPlains' },
  { id: 's14_sheriff_hit',name: '14: เสยกลางลำต้นดังโครม!',       start: 1341, end: 1425, light: 'goldenDrama' },
  { id: 's15_furious',    name: '15: นายอำเภอเดือดจัด!',         start: 1426, end: 1495, light: 'goldenDrama' },
  { id: 's16_chop_tree',  name: '16: คว้าขวานจามต้นไม้!',         start: 1496, end: 1599, light: 'goldenDrama' },
  { id: 's17_tree_falls', name: '17: ต้นไม้โค่นล้มทั้งต้น!',       start: 1600, end: 1680, light: 'goldenDrama' },
  { id: 's18_tow_cry',    name: '18: รถลากมองธุรกิจล้มครืน',      start: 1681, end: 1750, light: 'brightPlains' },
  { id: 's19_fixed_back', name: '19: ซ่อมรถเสร็จขับชมวิวสบายใจ',  start: 1751, end: 1886, light: 'brightPlains' },
  { id: 's20_stump_aim',  name: '20: แล้วแกก็พุ่งไปเสย...',        start: 1887, end: 1965, light: 'brightPlains' },
  { id: 's21_stump_hit',  name: '21: ตอไม้ที่เหลืออยู่เต็มๆ!',      start: 1966, end: 2036, light: 'goldenDrama' },
  { id: 's22_why_happen', name: '22: ทำไมถึงเกิดซ้ำแล้วซ้ำเล่า?',   start: 2037, end: 2125, light: 'twilightMind' },
  { id: 's23_target_fix', name: '23: ปรากฏการณ์ Target Fixation', start: 2126, end: 2296, light: 'twilightMind' },
  { id: 's24_empty_km',   name: '24: ขับผ่านถนนว่างเปล่าเป็นกิโล',  start: 2297, end: 2372, light: 'twilightMind' },
  { id: 's25_lighthouse', name: '25: เด่นเด้งเหมือนประภาคาร!',     start: 2373, end: 2455, light: 'lighthouseDark' },
  { id: 's26_eye_lock',   name: '26: สายตาจ้องเขม็งไม่ละสายตา',   start: 2456, end: 2605, light: 'twilightMind' },
  { id: 's27_pov_steer',  name: '27: มือค่อยๆ หมุนพวงมาลัยเข้าหา', start: 2606, end: 2745, light: 'twilightMind' },
  { id: 's28_stump_end',  name: '28: ต่อให้เหลือแค่ตอไม้ก็ตาม!',    start: 2746, end: 2849, light: 'twilightMind' },
];

export const subtitles = [
  { start: 0,    end: 99,   words: ['ปลูกต้นไม้ไว้', 'แค่[y]ต้นเดียว[/y]', 'ริมถนนโล่งๆ...'] },
  { start: 100,  end: 183,  words: ['รถจะหักพวงมาลัย', '[r]พุ่งชนมันเอง![/r]'] },
  { start: 184,  end: 291,  words: ['ถนนเส้นนี้[y]ตรงแหน่ว[/y]', 'ไกลสุดลูกหูลูกตา'] },
  { start: 292,  end: 402,  words: ['รอบข้างไม่มีอะไรเลย', 'นอกจาก[y]ต้นไม้นี้ต้นเดียว[/y]'] },
  { start: 403,  end: 525,  words: ['แต่ไม่รู้ทำไม...', 'ทุกอาทิตย์ต้องมีคน', '[r]ขับมาเสยมันจนได้![/r]'] },
  { start: 526,  end: 677,  words: ['ทางเมืองเลยแก้ด้วย', 'ตอกป้าย[y]ลูกศรไฟกะพริบ[/y]', 'อันเบ้อเริ่มติดต้นไม้'] },
  { start: 678,  end: 766,  words: ['จะได้ไม่มีใครพลาดอีก', 'แต่ผลลัพธ์คือ...'] },
  { start: 767,  end: 850,  words: ['ยอดรถชนดันพุ่ง', 'ขึ้นเป็น [r]2 เท่า![/r]'] },
  { start: 851,  end: 963,  words: ['คนขับรถลากถึงกับ', 'กาง[y]เก้าอี้ผ้าใบ[/y]', 'มานั่งเฝ้าข้างทาง!'] },
  { start: 964,  end: 1056, words: ['กลายเป็นช่วงที่เขา', '[g]ทำเงินได้เยอะที่สุดในชีวิต![/g]'] },
  { start: 1057, end: 1173, words: ['จน[y]นายอำเภอ[/y]ทนไม่ไหว', 'ต้องขับรถออกมาดูเองกับตา'] },
  { start: 1174, end: 1265, words: ['แกค่อยๆ คลานมา', 'แค่ [y]20 กม./ชม.[/y]'] },
  { start: 1266, end: 1340, words: ['สองมือจับพวงมาลัย', '[y]แน่นเปรี๊ยะ![/y]'] },
  { start: 1341, end: 1425, words: ['แล้วก็เสยเข้า', 'กลางลำต้น[r]ดังโครม![/r]'] },
  { start: 1426, end: 1495, words: ['นายอำเภอ[r]เดือดจัด![/r]'] },
  { start: 1496, end: 1599, words: ['ปีนลงจากรถ', 'คว้าขวานท้ายรถลาก', 'มา[r]จามต้นไม้โค่นทั้งต้น![/r]'] },
  { start: 1600, end: 1750, words: ['ท่ามกลางสายตารถลาก', 'ที่มองธุรกิจตัวเอง', '[r]ล้มครืนไปต่อหน้า![/r]'] },
  { start: 1751, end: 1886, words: ['ซ่อมรถเสร็จ...', 'นายอำเภอขับกลับมา', 'ชมวิวถนนโล่งๆ สบายใจ'] },
  { start: 1887, end: 1955, words: ['แล้วแกก็พุ่งไปเสย', 'เข้ากับ...'] },
  { start: 1956, end: 2036, words: ['[r]"ตอไม้"[/r]', 'ที่เหลืออยู่เต็มๆ!'] },
  { start: 2037, end: 2125, words: ['ทำไมเรื่องบ้าๆ แบบนี้', 'ถึงเกิด[y]ซ้ำแล้วซ้ำเล่า?[/y]'] },
  { start: 2126, end: 2296, words: ['คำตอบคือปรากฏการณ์', '[y]Target Fixation[/y]', 'อาการ[r]สายตาล็อกเป้า![/r]'] },
  { start: 2297, end: 2372, words: ['หลังขับผ่านถนน', 'ว่างเปล่ามาเป็นกิโล'] },
  { start: 2373, end: 2455, words: ['เจ้าต้นไม้นี้เด่นเด้ง', 'ออกมาเหมือน[y]ประภาคาร![/y]'] },
  { start: 2456, end: 2605, words: ['ยิ่งมีลูกศรไฟกะพริบชี้เป้า', 'สายตาคนขับยิ่ง[r]จ้องเขม็ง[/r]', 'ไม่ยอมละสายตา!'] },
  { start: 2606, end: 2790, words: ['จังหวะที่ตาจ้องนานๆ', 'มือจะค่อยๆ [y]หมุนพวงมาลัย[/y]', 'เลี้ยวเข้าหาโดยไม่รู้ตัว!'] },
  { start: 2791, end: 2849, words: ['ต่อให้มันจะเหลือแค่', '[r]"ตอไม้"[/r] ก็ตาม!'] },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 116, mood: 'playful', vol: 0.28 },
  sfx: [
    { time: 3.4,  type: 'carRev',  gain: 0.65 },
    { time: 4.8,  type: 'crash',   gain: 0.90 },
    { time: 16.5, type: 'crash',   gain: 0.85 },
    { time: 19.5, type: 'chop',    gain: 0.75 },
    { time: 20.4, type: 'ding',    gain: 0.70 },
    { time: 26.5, type: 'explode', gain: 0.90 },
    { time: 32.2, type: 'cheer',   gain: 0.80 },
    { time: 39.2, type: 'carRev',  gain: 0.60 },
    { time: 46.0, type: 'crash',   gain: 0.95 },
    { time: 48.0, type: 'sting',   gain: 0.85 },
    { time: 50.3, type: 'chop',    gain: 0.85 },
    { time: 51.5, type: 'chop',    gain: 0.85 },
    { time: 52.5, type: 'chop',    gain: 0.90 },
    { time: 54.8, type: 'crash',   gain: 0.85 },
    { time: 66.5, type: 'crash',   gain: 0.95 },
    { time: 71.0, type: 'whoosh',  gain: 0.75 },
    { time: 79.1, type: 'ding',    gain: 0.80 },
    { time: 82.0, type: 'alarm',   gain: 0.70 },
    { time: 89.2, type: 'whoosh',  gain: 0.75 },
    { time: 93.2, type: 'sting',   gain: 0.85 },
  ],
};

// Calibrated Cinematic Lighting (deep vivid sky, sunlit clouds, rich cast shadows — NO white washout!)
const LIGHTS = {
  brightPlains: {
    sky: '#5ca4f0', ground: '#24331d', hemi: 0.34, sun: '#ffe3a3', sunI: 3.15, fillI: 0.72,
    top: '#0a3a9c', mid: '#1f70d8', hor: '#76bcf0', fog: '#72b6eb',
    cloudTop: '#fffdf5', cloudBot: '#6c9cd4',
    sat: 1.24, gain: 1.08, lift: 0.001, vig: 0.20,
    bloom: 0.22, ao: 0.85, contrast: 1.05, warmTint: '#fff4d6', coolTint: '#cde0ff', shadowTint: '#232e4f', sunSize: 1.15,
  },
  goldenDrama: {
    sky: '#ffae5c', ground: '#2b2019', hemi: 0.28, sun: '#ffaa3b', sunI: 3.35, fillI: 0.58,
    top: '#183078', mid: '#c45e3d', hor: '#ffa64d', fog: '#e39652',
    cloudTop: '#ffe3b3', cloudBot: '#6b4768',
    sat: 1.28, gain: 1.10, lift: 0.001, vig: 0.26,
    bloom: 0.38, ao: 0.90, contrast: 1.07, warmTint: '#ffe1a8', coolTint: '#c8ccff', shadowTint: '#261f42', sunSize: 1.45,
  },
  twilightMind: {
    sky: '#38bdf8', ground: '#0f172a', hemi: 0.26, sun: '#fde047', sunI: 2.05, fillI: 0.45,
    top: '#050c24', mid: '#122859', hor: '#274d8a', fog: '#1b3563',
    cloudTop: '#5b84c4', cloudBot: '#132040',
    sat: 1.30, gain: 1.12, lift: 0.001, vig: 0.34,
    bloom: 0.50, ao: 0.92, contrast: 1.08, warmTint: '#ffecb8', coolTint: '#a5ccff', shadowTint: '#111836', sunSize: 0.0,
  },
  lighthouseDark: {
    sky: '#1e293b', ground: '#090d16', hemi: 0.22, sun: '#ffe57f', sunI: 1.45, fillI: 0.32,
    top: '#030612', mid: '#0b1633', hor: '#15274d', fog: '#0d1936',
    cloudTop: '#334d80', cloudBot: '#0a1226',
    sat: 1.32, gain: 1.10, lift: 0.001, vig: 0.40,
    bloom: 0.62, ao: 0.92, contrast: 1.08, warmTint: '#ffe8a3', coolTint: '#99b8ff', shadowTint: '#0d1329', sunSize: 0.0,
  },
};

const CAM_KEYS = [
  // 01: Hook lone tree (shows rich blue sky, sun, clouds & diagonal cast shadow across road!)
  { f: 0,    pos: [-1.5, 2.2, 11.5],   look: [3.6, 2.2, 0.0],     fov: 40 },
  { f: 99,   pos: [0.5, 1.8, 7.8],     look: [3.8, 2.0, 0.0],     fov: 38 },
  // 02: Hook sedan swerves straight into tree!
  { f: 100,  pos: [-1.2, 1.5, 9.0],    look: [2.4, 1.1, 2.0],     fov: 40, cut: true },
  { f: 183,  pos: [-0.4, 1.5, 5.4],    look: [3.2, 1.1, 0.5],     fov: 36, roll: -2.2 * DEG },
  // 03: Endless dead-straight road drone view
  { f: 184,  pos: [0.0, 9.0, 26.0],    look: [0.0, 1.5, -14.0],   fov: 44, cut: true },
  { f: 291,  pos: [0.0, 6.2, 18.0],    look: [1.5, 1.6, -4.0],    fov: 42 },
  // 04: Nothing around except this ONE tree
  { f: 292,  pos: [-4.5, 2.1, 6.8],    look: [4.1, 2.4, 0.0],     fov: 38, cut: true },
  { f: 402,  pos: [-2.0, 1.9, 6.0],    look: [4.1, 2.3, 0.0],     fov: 36 },
  // 05: Weekly crash into tree
  { f: 403,  pos: [6.8, 1.6, 7.2],     look: [2.2, 1.1, 1.5],     fov: 38, cut: true },
  { f: 525,  pos: [6.2, 1.5, 4.6],     look: [3.2, 1.1, 0.6],     fov: 35 },
  // 06: Worker nails giant flashing arrow onto trunk (pulled back so full sign fits cleanly!)
  { f: 526,  pos: [1.2, 2.2, 6.8],     look: [3.6, 2.2, 0.4],     fov: 38, cut: true },
  { f: 677,  pos: [2.2, 2.4, 5.8],     look: [3.8, 2.4, 0.4],     fov: 36 },
  // 07: Flashing arrow full framing
  { f: 678,  pos: [3.8, 2.75, 6.2],    look: [3.9, 2.75, 0.6],    fov: 36, cut: true },
  { f: 766,  pos: [3.8, 2.75, 5.2],    look: [3.9, 2.75, 0.6],    fov: 34 },
  // 08: Crashes DOUBLE!
  { f: 767,  pos: [-1.5, 2.2, 7.8],    look: [3.2, 1.2, 0.8],     fov: 40, cut: true },
  { f: 850,  pos: [0.5, 1.8, 5.6],     look: [3.2, 1.3, 0.8],     fov: 38, roll: 2.5 * DEG },
  // 09: Tow truck driver sets up lawn chair by roadside
  { f: 851,  pos: [-1.2, 1.65, 5.8],   look: [-4.6, 1.25, 3.2],   fov: 38, cut: true },
  { f: 963,  pos: [-1.8, 1.55, 4.8],   look: [-4.4, 1.25, 2.8],   fov: 36 },
  // 10: Cash flying around tow truck driver!
  { f: 964,  pos: [-2.0, 1.50, 4.2],   look: [-4.3, 1.35, 2.5],   fov: 35, cut: true },
  { f: 1056, pos: [-2.5, 1.65, 4.8],   look: [-4.3, 1.35, 2.5],   fov: 37 },
  // 11: Sheriff cruises out to investigate
  { f: 1057, pos: [-2.8, 1.45, 20.0],  look: [1.2, 1.1, 14.0],    fov: 38, cut: true },
  { f: 1173, pos: [-2.4, 1.40, 14.5],  look: [1.4, 1.1, 10.5],    fov: 36 },
  // 12: Crawling slowly at 20 km/h
  { f: 1174, pos: [-2.5, 1.15, 12.2],  look: [1.5, 0.95, 10.2],   fov: 35, cut: true },
  { f: 1265, pos: [-2.2, 1.15, 7.5],   look: [1.8, 0.95, 6.2],    fov: 35 },
  // 13: FIXED POV Inside Sheriff Car (clear windshield view of road + tree + turning wheel!)
  { f: 1266, pos: [1.5, 1.35, 10.5],   look: [2.8, 1.35, 0.0],    fov: 46, cut: true },
  { f: 1340, pos: [2.1, 1.35, 6.2],    look: [3.8, 1.35, 0.0],    fov: 46 },
  // 14: Sheriff SLAMS right into trunk!
  { f: 1341, pos: [0.0, 1.65, 6.6],    look: [3.2, 1.15, 0.8],    fov: 38, cut: true },
  { f: 1425, pos: [1.0, 1.50, 5.0],    look: [3.4, 1.15, 0.8],    fov: 36, roll: -2.4 * DEG },
  // 15: Furious Sheriff close-up
  { f: 1426, pos: [0.2, 1.55, 3.8],    look: [1.8, 1.40, 1.4],    fov: 32, cut: true },
  { f: 1495, pos: [0.8, 1.52, 3.1],    look: [1.8, 1.42, 1.4],    fov: 30 },
  // 16: Sheriff swings axe chopping tree!
  { f: 1496, pos: [0.4, 1.65, 4.8],    look: [3.4, 1.35, 0.2],    fov: 38, cut: true },
  { f: 1599, pos: [1.2, 1.55, 4.1],    look: [3.6, 1.30, 0.2],    fov: 36 },
  // 17: Tree topples down crashing to the grass!
  { f: 1600, pos: [1.5, 2.2, 9.5],     look: [5.2, 2.2, 0.0],     fov: 42, cut: true },
  { f: 1680, pos: [2.5, 1.8, 8.8],     look: [6.4, 1.0, 0.0],     fov: 42 },
  // 18: Tow driver horrified watching business collapse
  { f: 1681, pos: [-2.0, 1.55, 4.4],   look: [-4.3, 1.35, 2.5],   fov: 34, cut: true },
  { f: 1750, pos: [-2.5, 1.52, 3.8],   look: [-4.3, 1.38, 2.5],   fov: 32 },
  // 19: Fixed cruiser cruising back enjoying empty road
  { f: 1751, pos: [-2.2, 1.65, 15.5],  look: [1.2, 1.1, 9.5],     fov: 38, cut: true },
  { f: 1886, pos: [-1.8, 1.55, 10.0],  look: [1.6, 1.0, 5.0],     fov: 38 },
  // 20: FIXED POV drifting straight toward remaining STUMP!
  { f: 1887, pos: [1.7, 1.32, 9.2],    look: [3.9, 0.90, 0.0],    fov: 46, cut: true },
  { f: 1965, pos: [2.6, 1.30, 4.8],    look: [4.1, 0.72, 0.0],    fov: 46 },
  // 21: PLOWS straight into the STUMP!
  { f: 1966, pos: [0.4, 1.50, 5.2],    look: [3.6, 0.75, 0.4],    fov: 36, cut: true },
  { f: 2036, pos: [1.2, 1.35, 4.0],    look: [3.8, 0.70, 0.2],    fov: 34, roll: 2.8 * DEG },
  // 22: Why does this keep happening? High dramatic angle
  { f: 2037, pos: [0.0, 6.2, 11.0],    look: [3.5, 1.2, 0.0],     fov: 42, cut: true },
  { f: 2125, pos: [1.5, 4.8, 9.2],     look: [3.8, 1.4, 0.0],     fov: 40 },
  // 23: Target Fixation — Red reticle & laser reveal!
  { f: 2126, pos: [-0.8, 2.3, 8.8],    look: [3.8, 2.2, 0.0],     fov: 38, cut: true },
  { f: 2296, pos: [0.6, 2.1, 6.6],     look: [4.0, 2.2, 0.0],     fov: 36 },
  // 24: Miles of empty road lead-in
  { f: 2297, pos: [0.0, 3.2, 22.0],    look: [1.5, 1.8, 0.0],     fov: 42, cut: true },
  { f: 2372, pos: [0.0, 2.8, 14.0],    look: [2.8, 2.0, 0.0],     fov: 40 },
  // 25: Lighthouse metaphor (Zone 3 at x = 90)
  { f: 2373, pos: [90.0, 3.2, 9.5],    look: [90.0, 4.8, -4.5],   fov: 44, cut: true },
  { f: 2455, pos: [92.8, 4.5, 8.2],    look: [90.0, 5.2, -4.5],   fov: 42 },
  // 26: Giant flashing arrow locking driver's eyes
  { f: 2456, pos: [0.5, 2.2, 7.6],     look: [4.0, 2.4, 0.2],     fov: 36, cut: true },
  { f: 2605, pos: [1.6, 2.3, 5.8],     look: [4.0, 2.4, 0.2],     fov: 34 },
  // 27: FIXED POV Hands slowly turning wheel into the tree!
  { f: 2606, pos: [1.5, 1.35, 10.2],   look: [3.8, 1.45, 0.0],    fov: 46, cut: true },
  { f: 2745, pos: [2.5, 1.35, 5.2],    look: [4.1, 1.25, 0.0],    fov: 46 },
  // 28: Final punchline — even when it's JUST A STUMP!
  { f: 2746, pos: [1.8, 1.35, 4.6],    look: [4.1, 0.55, 0.0],    fov: 34, cut: true },
  { f: 2849, pos: [2.6, 1.10, 3.0],    look: [4.1, 0.50, 0.0],    fov: 30 },
];

const KICKS = [
  { f: 145,  amp: 1.0 },
  { f: 495,  amp: 0.9 },
  { f: 795,  amp: 1.0 },
  { f: 1380, amp: 1.0 },
  { f: 1510, amp: 0.55 },
  { f: 1545, amp: 0.55 },
  { f: 1575, amp: 0.70 },
  { f: 1645, amp: 0.85 },
  { f: 1995, amp: 1.0 },
];

let worldRefs = null;
let sheriff = null, towDriver = null, driver1 = null, worker = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = await buildWorld(scene);
  // Push fog much farther back (38..128m) so sky, clouds & trees NEVER wash out!
  scene.fog = new THREE.Fog('#72b6eb', 38, 128);

  sheriff = new Card({ outfit: OUTFITS.sheriff, height: 1.80, maxYaw: 0.42 });
  towDriver = new Card({ outfit: OUTFITS.towDriver, height: 1.76, maxYaw: 0.42 });
  driver1 = new Card({ outfit: OUTFITS.driver1, height: 1.74, maxYaw: 0.42 });
  worker = new Card({ outfit: OUTFITS.worker, height: 1.74, maxYaw: 0.42 });

  [sheriff, towDriver, driver1, worker].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.brightPlains;
  const inLighthouse = S.id === 's25_lighthouse';
  const zoneX = inLighthouse ? 90 : 0;

  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;

    // Cross-lighting oblique sun casting long visible shadows across the road!
    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 14, 10.5, -14);
    worldRefs.sun.target.position.set(zoneX + 1.5, 0.5, 2.0);
    worldRefs.sun.target.updateMatrixWorld();

    if (worldRefs.fillLight) {
      worldRefs.fillLight.intensity = L.fillI;
      worldRefs.fillLight.position.set(zoneX - 10, 6.5, 14);
    }

    worldRefs.sky.uniforms.uTop.value.set(L.top);
    worldRefs.sky.uniforms.uMid.value.set(L.mid);
    worldRefs.sky.uniforms.uHor.value.set(L.hor);
    worldRefs.sky.uniforms.uSunSize.value = L.sunSize;

    // Tint 3D clouds dynamically to match day / sunset / twilight mood!
    if (worldRefs.clouds?.uniforms) {
      worldRefs.clouds.uniforms.uTopColor.value.set(L.cloudTop);
      worldRefs.clouds.uniforms.uBotColor.value.set(L.cloudBot);
    }
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  // Camera
  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.006 });
  applyCam(camera, camState);

  const W = {
    treeFall: 0,
    hideTree: false,
    showArrow: (frame >= 565 && frame < 1681) || (frame >= 2456 && frame < 2746),
    sedan: null,
    sheriff: null,
    showTow: frame >= 851 && frame <= 1750,
    showChair: frame >= 851 && frame <= 1750,
    pov: null,
    showReticle: false,
    reticleY: 2.2,
    laserFrom: null,
    inLighthouse,
  };

  if (frame >= 1600 && frame < 1681) {
    W.treeFall = M.easeIn(ramp(frame, 1605, 1648));
  } else if (frame >= 1681 && frame <= 2036) {
    W.treeFall = 1.0;
  } else if (frame >= 2746) {
    W.hideTree = true;
  }

  if (S.id === 's02_hook_crash') {
    const u = M.easeIn(ramp(frame, 100, 145));
    W.sedan = { x: lerp(1.4, 3.2, u), z: lerp(14.0, 2.2, u), ry: Math.PI - u * 0.42 };
  } else if (S.id === 's05_weekly_hit') {
    const u = M.easeIn(ramp(frame, 425, 495));
    W.sedan = { x: lerp(1.3, 3.2, u), z: lerp(15.0, 2.2, u), ry: Math.PI - u * 0.38 };
  } else if (S.id === 's08_double_hit') {
    const u = M.easeIn(ramp(frame, 767, 795));
    W.sedan = { x: lerp(1.2, 3.2, u), z: lerp(11.0, 2.2, u), ry: Math.PI - u * 0.45 };
  } else if (S.id === 's09_lawn_chair' || S.id === 's10_rich_tow') {
    W.sedan = { x: 3.2, z: 2.2, ry: Math.PI - 0.45 };
  } else if (S.id === 's11_sheriff_go' || S.id === 's12_crawl_20') {
    const u = ramp(frame, 1057, 1265);
    W.sheriff = { x: lerp(1.4, 1.8, u), z: lerp(18.0, 6.2, u), ry: Math.PI };
  } else if (S.id === 's13_pov_grip') {
    const u = ramp(frame, 1266, 1340);
    W.pov = { steer: u * 0.55 };
  } else if (S.id === 's14_sheriff_hit') {
    const u = M.easeIn(ramp(frame, 1341, 1380));
    W.sheriff = { x: lerp(2.0, 3.3, u), z: lerp(5.6, 2.2, u), ry: Math.PI - u * 0.42 };
  } else if (S.id === 's15_furious' || S.id === 's16_chop_tree') {
    W.sheriff = { x: 3.3, z: 2.4, ry: Math.PI - 0.42 };
  } else if (S.id === 's19_fixed_back') {
    const u = ramp(frame, 1751, 1886);
    W.sheriff = { x: lerp(1.4, 1.9, u), z: lerp(14.5, 5.2, u), ry: Math.PI };
  } else if (S.id === 's20_stump_aim') {
    const u = ramp(frame, 1887, 1965);
    W.pov = { steer: u * 0.62 };
  } else if (S.id === 's21_stump_hit') {
    const u = M.easeIn(ramp(frame, 1966, 1995));
    W.sheriff = { x: lerp(2.5, 3.5, u), z: lerp(4.6, 1.6, u), ry: Math.PI - u * 0.35, rx: u > 0.9 ? -0.14 : 0 };
  } else if (S.id === 's23_target_fix') {
    W.showReticle = true;
    W.reticleY = 2.4;
    W.laserFrom = [0.6, 1.5, 9.5];
  } else if (S.id === 's26_eye_lock') {
    W.showReticle = true;
    W.reticleY = 2.6;
    W.laserFrom = [1.2, 1.6, 8.2];
  } else if (S.id === 's27_pov_steer') {
    const u = M.smooth(ramp(frame, 2606, 2745));
    W.pov = { steer: u * 0.85 };
    W.showReticle = true;
    W.reticleY = 2.2;
    W.laserFrom = [camera.position.x, camera.position.y - 0.05, camera.position.z - 0.8];
  } else if (S.id === 's28_stump_end') {
    W.showReticle = true;
    W.reticleY = 0.55;
    W.laserFrom = [2.4, 1.0, 4.5];
  }

  updateWorld(worldRefs, W, frame, camera);

  [sheriff, towDriver, driver1, worker].forEach((c) => { c.group.visible = false; });

  let focusTarget = [zoneX + 3.5, 1.6, 0.0];
  let cinf = 2.6; // Keep background clouds & hills gently crisp while hero pops!
  let badges = null;

  if (S.id === 's06_nail_arrow') {
    worker.group.visible = true;
    worker.update(camera, {
      pos: [2.5, 0, 1.4], expr: 'focused', pose: 'holdTool', facing: 1,
      eyeLook: [0.6, 0.3], blink: blinkAt(frame, 4), mouthOpen: 0, phase: frame * 0.35, ...idle(frame, 4),
    });
    focusTarget = [3.6, 2.3, 0.5];
  } else if (S.id === 's07_no_miss') {
    focusTarget = [3.9, 2.75, 0.6];
    badges = [{ text: 'ป้ายไฟกะพริบเตือน!', x: 0.5, y: 0.19, color: '#FFE047' }];
  } else if (S.id === 's08_double_hit') {
    focusTarget = [3.2, 1.2, 1.2];
    badges = [{ text: 'ยอดชนพุ่ง 2 เท่า!!', x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's09_lawn_chair' || S.id === 's10_rich_tow') {
    towDriver.group.visible = true;
    const isRich = S.id === 's10_rich_tow';
    towDriver.update(camera, {
      pos: [-3.9, 0.12, 2.75], expr: isRich ? 'sparkle' : 'laugh', pose: isRich ? 'cheer' : 'laughHold', facing: 1,
      clipBottom: 0.22,
      blink: blinkAt(frame, 2), mouthOpen: 0.55, phase: frame * 0.3, ...idle(frame, 2), ...talkBounce(frame, 0.6, 'laugh', 2),
    });
    focusTarget = [-4.2, 1.2, 2.6];
    if (isRich) badges = [{ text: '💸 รวยเละ!!', x: 0.5, y: 0.19, color: '#4ADE80' }];
  } else if (S.id === 's12_crawl_20') {
    focusTarget = [W.sheriff.x, 1.0, W.sheriff.z];
    badges = [{ text: 'ความเร็วแค่ 20 กม./ชม.', x: 0.5, y: 0.19, color: '#38BDF8' }];
  } else if (S.id === 's13_pov_grip' || S.id === 's20_stump_aim' || S.id === 's27_pov_steer') {
    focusTarget = [4.1, 1.2, 0.0];
    cinf = 0.0; // Crystal sharp steering wheel + road + tree in POV!
  } else if (S.id === 's15_furious') {
    sheriff.group.visible = true;
    sheriff.update(camera, {
      pos: [1.8, 0, 1.4], expr: 'furious', pose: 'angry', facing: 1,
      blink: 0, mouthOpen: 0.7, phase: frame * 0.4, ...idle(frame, 1), ...talkBounce(frame, 0.8, 'angry', 1),
    });
    focusTarget = [1.8, 1.4, 1.4];
  } else if (S.id === 's16_chop_tree') {
    sheriff.group.visible = true;
    sheriff.update(camera, {
      pos: [2.75, 0, 0.4], expr: 'fireEyes', pose: 'chop', facing: 1,
      blink: 0, mouthOpen: 0.5, phase: frame * 0.45, ...idle(frame, 1), ...talkBounce(frame, 0.6, 'angry', 1),
    });
    focusTarget = [3.3, 1.3, 0.3];
  } else if (S.id === 's18_tow_cry') {
    towDriver.group.visible = true;
    towDriver.update(camera, {
      pos: [-4.2, 0, 2.5], expr: 'sweatBurst', pose: 'panic', facing: 1,
      blink: 0, mouthOpen: 0.75, phase: frame * 0.4, ...idle(frame, 2), ...talkBounce(frame, 0.8, 'shock', 2),
    });
    focusTarget = [-4.2, 1.35, 2.5];
    badges = [{ text: 'ธุรกิจล่มแล้ว!! 😭', x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's21_stump_hit') {
    focusTarget = [3.8, 0.7, 0.2];
    badges = [{ text: 'ชน "ตอไม้" เต็มๆ!!', x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's23_target_fix') {
    focusTarget = [4.0, 2.2, 0.0];
    badges = [{ text: '🎯 TARGET FIXATION', x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's25_lighthouse') {
    focusTarget = [90.0, 4.8, -4.5];
    cinf = 1.6;
    badges = [{ text: 'เด่นเหมือนประภาคาร!', x: 0.5, y: 0.19, color: '#FFE047' }];
  } else if (S.id === 's26_eye_lock') {
    focusTarget = [4.0, 2.4, 0.2];
    badges = [{ text: '👁️ สายตาล็อกเป้า!', x: 0.5, y: 0.19, color: '#FF3B30' }];
  } else if (S.id === 's28_stump_end') {
    focusTarget = [4.1, 0.5, 0.0];
    cinf = 2.0;
    badges = [{ text: '🎯 ล็อกเป้าแม้เหลือแค่ตอ!', x: 0.5, y: 0.19, color: '#FFE047' }];
  }

  const flashes = [145, 495, 795, 1380, 1645, 1995, 2126];
  let flash = 0;
  for (const ff of flashes) {
    if (frame >= ff && frame <= ff + 4) flash = Math.max(flash, (1 - (frame - ff) / 4) * 0.42);
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.82,
    inkRadius: 1.35,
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
