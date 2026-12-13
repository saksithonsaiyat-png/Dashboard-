// Synced V7 Vertical Story: "The Shed at Dulwich" (Fake #1 London Restaurant)
// Exact Waveform Duration: 87.90s -> 2,637 frames @ 30 fps | Seamless Loop Ending
import * as THREE from 'three';
import { M, ramp, camFromKeys, applyCam, idle, talkBounce, blinkAt } from '../engine/motion.js';
import { Card } from '../engine/card.js';
import { OUTFITS, drawFxCard } from './cast.js';
import { buildWorld, updateWorld } from './world.js';

const DEG = Math.PI / 180;

export const title = 'ชายที่ปั้น "ร้านอาหารปลอม" จนขึ้นอันดับ 1 ในลอนดอน!';
export const slug = 'fake-london-restaurant-v7';
export const fps = 30;
export const durationSec = 87.90;
export const totalFrames = 2637;
export const background = '#4a8fe0';

export const shots = [
  { id: 'hook',      name: 'Shot 1: เพิงหลังบ้าน & โฟมโกนหนวด',  start: 0,    end: 263,  light: 'brightDay' },
  { id: 'shed_sign', name: 'Shot 2: ปั้นร้านหรู The Shed',        start: 264,  end: 666,  light: 'brightDay' },
  { id: 'fake_food', name: 'Shot 3: ผ่ากลไกอาหารปลอม (Macro)',     start: 667,  end: 1067, light: 'studioMacro' },
  { id: 'rank_one',  name: 'Shot 4: รีวิวปลอมพุ่งขึ้นอันดับ 1',    start: 1068, end: 1437, light: 'goldenCity' },
  { id: 'vip_queue', name: 'Shot 5: เศรษฐีแห่จองเป็นพันสาย',      start: 1438, end: 1827, light: 'brightDay' },
  { id: 'microwave', name: 'Shot 6: เปิด 1 คืน แอบเวฟอาหารแช่แข็ง', start: 1828, end: 2195, light: 'bistroNight' },
  { id: 'vip_love',  name: 'Shot 7: แขกชมอร่อยล้ำลึก!',           start: 2196, end: 2407, light: 'bistroNight' },
  { id: 'loop_end',  name: 'Shot 8: กินความรู้สึกพิเศษ (Loop)',    start: 2408, end: 2636, light: 'brightDay' },
];

// Synced phrase-by-phrase to the exact 87.90s audio waveform pauses
export const subtitles = [
  { start: 0,    end: 149,  text: 'ใช้แค่เพิงหลังบ้าน กับ[y]โฟมโกนหนวด[/y]' },
  { start: 150,  end: 263,  text: 'ปั้นร้านปลอมขึ้น[r]อันดับ 1 ลอนดอน![/r]' },
  { start: 264,  end: 445,  text: 'โอบาห์ บัตเลอร์ อยากลองปั่นระบบรีวิว' },
  { start: 446,  end: 592,  text: 'เอาเพิงไม้รก ๆ มาตั้งชื่อหรู [y]The Shed[/y]' },
  { start: 593,  end: 666,  text: 'ลงทะเบียนเป็นร้านระดับพรีเมียม!' },
  { start: 667,  end: 799,  text: 'รูปเมนูสุดน่ากิน... [r]กินไม่ได้สักจาน![/r]' },
  { start: 800,  end: 874,  text: 'ไข่ดาวทำจาก [y]เม็ดฟอกขาวขัดส้วม[/y]' },
  { start: 875,  end: 934,  text: 'วิปครีมทำจาก [y]โฟมโกนหนวด[/y]' },
  { start: 935,  end: 996,  text: 'สเต๊กก็แค่ [y]ฟองน้ำทาสี![/y]' },
  { start: 997,  end: 1067, text: 'จัดแสงถ่ายใกล้ ๆ ให้ดูแพง!' },
  { start: 1068, end: 1166, text: 'ให้เพื่อนช่วยกันเขียน[y]รีวิวปลอม[/y]ละเอียดยิบ' },
  { start: 1167, end: 1250, text: 'แค่ไม่กี่เดือน ร้านที่ไม่มีอยู่จริง...' },
  { start: 1251, end: 1356, text: 'แซงร้านดังเกือบ [y]20,000 ร้าน[/y]' },
  { start: 1357, end: 1437, text: 'ขึ้นครอง[r]อันดับ 1 ลอนดอน[/r]เฉยเลย!' },
  { start: 1438, end: 1493, text: 'โทรศัพท์ดังแทบระเบิด!' },
  { start: 1494, end: 1638, text: 'เศรษฐีและเซเลบ แห่โทรจอง[y]เป็นพันสาย![/y]' },
  { start: 1639, end: 1756, text: 'แกล้งบอก [r]"คิวเต็มยาวหลายเดือนครับ!"[/r]' },
  { start: 1757, end: 1827, text: 'ยิ่งห้าม... [y]คนก็ยิ่งอยากกิน![/y]' },
  { start: 1828, end: 1913, text: 'สุดท้ายลองเปิดรับแขกจริง ๆ แค่คืนเดียว' },
  { start: 1914, end: 1988, text: 'แขวนไฟประดับหรูในเพิงหลังบ้าน' },
  { start: 1989, end: 2076, text: 'แอบซื้อ[y]อาหารแช่แข็งราคาถูก[/y]จากห้าง' },
  { start: 2077, end: 2195, text: 'อุ่นไมโครเวฟ จัดจานหรูระดับมิชลิน!' },
  { start: 2196, end: 2343, text: 'พีกสุดคือ แขกชมว่า[y]"อร่อยล้ำลึก!"[/y]' },
  { start: 2344, end: 2407, text: 'แถมขอ[r]จองคิวกลับมาซ้ำอีก![/r]' },
  { start: 2408, end: 2492, text: 'ที่แท้คนไม่ได้กินแค่รสชาติอาหาร...' },
  { start: 2493, end: 2578, text: 'แต่กินความรู้สึกว่ามัน[y]หายากและพิเศษ[/y]' },
  { start: 2579, end: 2636, text: 'และทั้งหมดนี้คือเรื่องจริงของ...' },
];

export const audioCues = {
  bgm: { enabled: true, bpm: 114, mood: 'playful', vol: 0.34 },
  sfx: [
    { time: 5.0,  type: 'ding',      gain: 0.7 },
    { time: 15.0, type: 'pop',       gain: 0.7 },
    { time: 26.7, type: 'pop',       gain: 0.75 },
    { time: 29.2, type: 'pop',       gain: 0.75 },
    { time: 31.2, type: 'pop',       gain: 0.75 },
    { time: 45.2, type: 'cheer',     gain: 0.85 },
    { time: 48.0, type: 'sting',     gain: 0.7 },
    { time: 61.0, type: 'whoosh',    gain: 0.7 },
    { time: 69.3, type: 'ding',      gain: 0.85 },
    { time: 73.3, type: 'cheer',     gain: 0.8 },
    { time: 80.3, type: 'whoosh',    gain: 0.65 },
  ],
};

const LIGHTS = {
  brightDay: {
    sky: '#d9f0ff', ground: '#6da145', hemi: 1.05, sun: '#fff6de', sunI: 1.55,
    top: '#2475e8', hor: '#bde4ff', fog: '#bde4ff', sat: 1.20, gain: 1.05, lift: 0.005, vig: 0.16,
    bloom: 0.16, warmTint: '#fffaf0', coolTint: '#eef6ff', sunSize: 0.85,
  },
  studioMacro: {
    sky: '#cbd5e1', ground: '#1e293b', hemi: 0.72, sun: '#fff1d0', sunI: 1.45,
    top: '#0f172a', hor: '#334155', fog: '#1e293b', sat: 1.24, gain: 1.06, lift: 0.003, vig: 0.32,
    bloom: 0.28, warmTint: '#fff5e0', coolTint: '#e2ecff', sunSize: 0.0,
  },
  goldenCity: {
    sky: '#ffdfae', ground: '#5c5470', hemi: 0.95, sun: '#ffc773', sunI: 1.65,
    top: '#3b4d9b', hor: '#ffba73', fog: '#f7ca94', sat: 1.25, gain: 1.07, lift: 0.005, vig: 0.20,
    bloom: 0.42, warmTint: '#fff2db', coolTint: '#e6e8ff', sunSize: 1.1,
  },
  bistroNight: {
    sky: '#2a3d66', ground: '#141a2b', hemi: 0.52, sun: '#ffbe66', sunI: 1.05,
    top: '#090f24', hor: '#1e2f56', fog: '#141f3d', sat: 1.24, gain: 1.04, lift: 0.002, vig: 0.36,
    bloom: 0.56, warmTint: '#ffecc7', coolTint: '#ceddff', sunSize: 0.0,
  },
};

// Smooth, unhurried Tontorpai camera pacing (2-4s gliding moves)
const CAM_KEYS = [
  // Shot 1: Backyard Hook (x=0)
  { f: 0,    pos: [0.0, 1.85, 5.2],    look: [0.0, 1.25, -1.2],   fov: 40 },
  { f: 263,  pos: [0.45, 1.65, 3.8],   look: [0.0, 1.32, -1.0],   fov: 37 },
  // Shot 2: The Shed Sign & Profile (x=0)
  { f: 264,  pos: [-1.1, 1.72, 4.4],   look: [0.0, 1.55, -2.6],   fov: 38, cut: true },
  { f: 666,  pos: [0.85, 1.68, 3.6],   look: [0.0, 1.48, -2.4],   fov: 36 },
  // Shot 3: Macro Cutaway of Fake Food Plates (x=30)
  { f: 667,  pos: [30.0, 2.25, 2.65],  look: [30.0, 1.08, 0.05],  fov: 36, cut: true },
  { f: 800,  pos: [28.95, 1.85, 1.75], look: [28.95, 1.10, 0.1],  fov: 32 }, // Bleach egg
  { f: 895,  pos: [30.0, 1.82, 1.65],  look: [30.0, 1.22, 0.1],   fov: 32 }, // Shaving foam
  { f: 985,  pos: [31.05, 1.82, 1.75], look: [31.05, 1.12, 0.1],  fov: 32 }, // Sponge steak
  { f: 1067, pos: [30.0, 2.15, 2.95],  look: [30.0, 1.15, 0.05],  fov: 37 },
  // Shot 4: Fake Reviews Rocket to #1 (x=60)
  { f: 1068, pos: [59.0, 1.75, 4.6],   look: [60.2, 1.55, -1.2],  fov: 40, cut: true },
  { f: 1437, pos: [61.2, 2.55, 5.2],   look: [61.0, 2.45, -2.2],  fov: 42 },
  // Shot 5: VIPs Crowding Gate (x=90)
  { f: 1438, pos: [90.0, 1.72, 4.5],   look: [90.0, 1.28, -0.5],  fov: 40, cut: true },
  { f: 1638, pos: [89.2, 1.60, 3.3],   look: [90.0, 1.32, -0.2],  fov: 37 },
  { f: 1827, pos: [90.4, 1.70, 3.6],   look: [90.0, 1.38, -1.8],  fov: 36 },
  // Shot 6: Night Fairy Lights -> Pan to Secret Microwave (x=120)
  { f: 1828, pos: [119.5, 1.95, 4.4],  look: [120.0, 1.50, -1.6], fov: 40, cut: true },
  { f: 1988, pos: [120.2, 1.82, 3.8],  look: [120.6, 1.40, -1.6], fov: 38 },
  { f: 2195, pos: [122.4, 1.62, 1.6],  look: [123.1, 1.25, -1.5], fov: 34 },
  // Shot 7: Guests Loving Microwave Dinner (x=120)
  { f: 2196, pos: [119.4, 1.65, 3.1],  look: [119.4, 1.32, -0.1], fov: 36, cut: true },
  { f: 2407, pos: [120.4, 1.62, 3.4],  look: [119.8, 1.34, -0.2], fov: 36 },
  // Shot 8: Seamless Loop Return to Backyard Shed Frame 0 (x=0)
  { f: 2408, pos: [0.55, 1.70, 4.1],   look: [0.0, 1.30, -1.0],   fov: 38, cut: true },
  { f: 2636, pos: [0.0, 1.85, 5.2],    look: [0.0, 1.25, -1.2],   fov: 40 },
];

const KICKS = [
  { f: 1357, amp: 0.9 }, // Hits #1!
  { f: 1442, amp: 0.7 }, // Phones explode
  { f: 2198, amp: 0.8 }, // Guests rave!
];

let worldRefs = null;
let oobah = null, friend1 = null, friend2 = null, vip1 = null, vip2 = null, fxCard = null;

function shotAt(f) {
  return shots.find((s) => f >= s.start && f <= s.end) || shots[shots.length - 1];
}

export async function setup({ scene }) {
  worldRefs = buildWorld(scene);
  scene.fog = new THREE.Fog('#bde4ff', 14, 54);

  oobah = new Card({ outfit: OUTFITS.oobah, height: 1.78, maxYaw: 0.45 });
  friend1 = new Card({ outfit: OUTFITS.friend1, height: 1.72, maxYaw: 0.45 });
  friend2 = new Card({ outfit: OUTFITS.friend2, height: 1.68, maxYaw: 0.45 });
  vip1 = new Card({ outfit: OUTFITS.vipRich, height: 1.82, maxYaw: 0.45 });
  vip2 = new Card({ outfit: OUTFITS.vipCeleb, height: 1.72, maxYaw: 0.45 });
  fxCard = new Card({ outfit: {}, height: 1.15, shadowScale: 0, drawer: drawFxCard });
  fxCard.shadowMesh.visible = false;
  fxCard.mesh.castShadow = false;

  [oobah, friend1, friend2, vip1, vip2, fxCard].forEach((c) => scene.add(c.group));
}

export function update(frame, { scene, camera, lipOpen, hasVoice }) {
  const S = shotAt(frame);
  const L = LIGHTS[S.light] || LIGHTS.brightDay;

  let zoneX = 0;
  if (S.id === 'fake_food') zoneX = 30;
  else if (S.id === 'rank_one') zoneX = 60;
  else if (S.id === 'vip_queue') zoneX = 90;
  else if (S.id === 'microwave' || S.id === 'vip_love') zoneX = 120;

  // Apply dynamic Tontorpai lighting
  if (worldRefs) {
    worldRefs.hemi.color.set(L.sky);
    worldRefs.hemi.groundColor.set(L.ground);
    worldRefs.hemi.intensity = L.hemi;
    worldRefs.sun.color.set(L.sun);
    worldRefs.sun.intensity = L.sunI;
    worldRefs.sun.position.set(zoneX + 9, 13, 9);
    worldRefs.sun.target.position.set(zoneX, 1.0, -1.0);
    worldRefs.sun.target.updateMatrixWorld();
    worldRefs.sky.uniforms.uTop.value.set(L.top);
    worldRefs.sky.uniforms.uHor.value.set(L.hor);
    worldRefs.sky.uniforms.uSunSize.value = L.sunSize;
  }
  if (scene.fog) scene.fog.color.set(L.fog);

  // Camera
  const camState = camFromKeys(CAM_KEYS, frame, { kicks: KICKS, drift: 0.007 });
  applyCam(camera, camState);

  // World per-frame animation
  updateWorld(worldRefs, {
    inStudio: S.id === 'fake_food',
    inRank: S.id === 'rank_one',
    rankGrow: M.easeOut(ramp(frame, 1140, 1370)),
    inBistro: S.id === 'microwave' || S.id === 'vip_love',
  }, frame, camera);

  // Reset visibility cleanly per shot
  [oobah, friend1, friend2, vip1, vip2, fxCard].forEach((c) => { c.group.visible = false; });

  const mouth = hasVoice ? lipOpen : (Math.sin(frame * 0.68) > 0 ? 0.72 : 0.12);
  let focusTarget = [zoneX, 1.35, -0.5];
  let cinf = 4.2;
  let badges = null;

  if (S.id === 'hook' || S.id === 'shed_sign' || S.id === 'loop_end') {
    oobah.group.visible = true;
    oobah.setOutfit(OUTFITS.oobah);
    const isSign = S.id === 'shed_sign';
    const b = talkBounce(frame, mouth, isSign ? 'normal' : 'normal', 1);
    oobah.update(camera, {
      pos: [0.0, 0, -0.5], // 2.9m in front of shed -> 0% clipping!
      expr: isSign ? 'smug' : 'sparkle',
      pose: isSign ? 'holdPhone' : 'point',
      eyeLook: isSign ? [0.6, 0.2] : [0, 0],
      blink: blinkAt(frame, 1),
      mouthOpen: mouth,
      phase: frame * 0.25,
      ...idle(frame, 1),
      ...b,
    });
    focusTarget = [0.0, 1.35, -0.5];
  } else if (S.id === 'fake_food') {
    // Pure 3D Macro Cutaway (Tontorpai signature shot) with crisp 1-2 word Diagram Badges
    cinf = 3.2;
    if (frame >= 790 && frame < 875) {
      focusTarget = [28.95, 1.12, 0.1];
      badges = [{ text: 'เม็ดฟอกขาว = ไข่ดาว', x: 0.5, y: 0.22, color: '#FFE047' }];
    } else if (frame >= 875 && frame < 935) {
      focusTarget = [30.0, 1.22, 0.1];
      badges = [{ text: 'โฟมโกนหนวด = วิปครีม', x: 0.5, y: 0.22, color: '#38BDF8' }];
    } else if (frame >= 935 && frame < 1020) {
      focusTarget = [31.05, 1.12, 0.1];
      badges = [{ text: 'ฟองน้ำทาสี = สเต๊ก', x: 0.5, y: 0.22, color: '#FB923C' }];
    } else {
      focusTarget = [30.0, 1.12, 0.1];
      badges = [{ text: 'เบื้องหลังเมนูปลอม', x: 0.5, y: 0.20, color: '#FFE047' }];
    }
  } else if (S.id === 'rank_one') {
    friend1.group.visible = true;
    friend2.group.visible = true;
    const b1 = talkBounce(frame, 0.5, 'laugh', 2);
    const b2 = talkBounce(frame, 0.5, 'normal', 3);
    friend1.update(camera, {
      pos: [59.1, 0, -0.2], expr: 'laugh', pose: 'holdPhone', facing: 1,
      eyeLook: [0.5, -0.3], blink: blinkAt(frame, 2), mouthOpen: 0.3, phase: frame * 0.28,
      ...idle(frame, 2), ...b1,
    });
    friend2.update(camera, {
      pos: [60.6, 0, -0.1], expr: 'sparkle', pose: 'holdPhone', facing: -1,
      eyeLook: [-0.5, -0.3], blink: blinkAt(frame, 3), mouthOpen: 0.2, phase: frame * 0.28,
      ...idle(frame, 3), ...b2,
    });
    if (frame >= 1260) {
      fxCard.group.visible = true;
      fxCard.update(camera, { pos: [60.2, 2.35, -0.5], fxType: 'rank_one', phase: frame * 0.2, customKey: `r1_${Math.floor(frame / 3)}` });
    }
    focusTarget = [60.0, 1.5, -0.3];
  } else if (S.id === 'vip_queue') {
    oobah.group.visible = true;
    vip1.group.visible = true;
    vip2.group.visible = true;

    // VIPs stand in front of velvet rope (z = +0.6), Oobah stands behind gate (z = -2.0) -> Zero clipping!
    const bV1 = talkBounce(frame, 0.6, 'shock', 4);
    const bV2 = talkBounce(frame, 0.6, 'angry', 5);
    vip1.update(camera, {
      pos: [89.2, 0, 0.6], expr: 'shock', pose: 'holdPhone', facing: 1,
      eyeLook: [0.4, 0], blink: blinkAt(frame, 4), mouthOpen: 0.5, phase: frame * 0.35,
      ...idle(frame, 4), ...bV1,
    });
    vip2.update(camera, {
      pos: [90.8, 0, 0.65], expr: 'angry', pose: 'panic', facing: -1,
      eyeLook: [-0.4, 0], blink: blinkAt(frame, 5), mouthOpen: 0.6, phase: frame * 0.35,
      ...idle(frame, 5), ...bV2,
    });
    oobah.setOutfit(OUTFITS.oobah);
    oobah.update(camera, {
      pos: [90.0, 0, -1.95], expr: 'smug', pose: 'cross', facing: 1,
      blink: blinkAt(frame, 1), mouthOpen: frame >= 1639 ? mouth : 0, phase: frame * 0.25,
      ...idle(frame, 1), ...talkBounce(frame, mouth, 'normal', 1),
    });
    if (frame < 1638) {
      fxCard.group.visible = true;
      fxCard.update(camera, { pos: [90.0, 2.25, 0.4], fxType: 'phone_ring', phase: frame * 0.25, customKey: `pr_${Math.floor(frame / 2)}` });
    }
    focusTarget = frame >= 1639 ? [90.0, 1.35, -1.95] : [90.0, 1.35, 0.6];
  } else if (S.id === 'microwave') {
    oobah.group.visible = true;
    oobah.setOutfit(OUTFITS.oobahChef);
    const atMw = frame >= 1989;
    oobah.update(camera, {
      pos: atMw ? [122.3, 0, -0.55] : [120.2, 0, -1.0], // Well clear of counter at z=-1.6!
      expr: atMw ? 'smug' : 'sparkle',
      pose: atMw ? 'point' : 'cheer',
      facing: 1,
      eyeLook: atMw ? [0.7, -0.1] : [0, 0.2],
      blink: blinkAt(frame, 1),
      mouthOpen: mouth,
      phase: frame * 0.25,
      ...idle(frame, 1),
      ...talkBounce(frame, mouth, 'normal', 1),
    });
    if (atMw) {
      badges = [{ text: 'แอบอุ่นไมโครเวฟ!', x: 0.5, y: 0.20, color: '#38BDF8' }];
      focusTarget = [122.8, 1.25, -1.2];
    } else {
      focusTarget = [120.2, 1.4, -1.0];
    }
  } else if (S.id === 'vip_love') {
    vip1.group.visible = true;
    vip2.group.visible = true;
    oobah.group.visible = true;
    oobah.setOutfit(OUTFITS.oobahChef);

    // Guests positioned cleanly on left & right of candlelit table (x=-0.6, radius 0.75) -> Zero clipping!
    const bL1 = talkBounce(frame, 0.7, 'laugh', 4);
    const bL2 = talkBounce(frame, 0.7, 'laugh', 5);
    vip1.update(camera, {
      pos: [118.4, 0, 0.0], expr: 'laugh', pose: 'cheer', facing: 1,
      blink: blinkAt(frame, 4), mouthOpen: 0.75, phase: frame * 0.3, ...idle(frame, 4), ...bL1,
    });
    vip2.update(camera, {
      pos: [120.4, 0, 0.05], expr: 'sparkle', pose: 'wave', facing: -1,
      blink: blinkAt(frame, 5), mouthOpen: 0.6, phase: frame * 0.3, ...idle(frame, 5), ...bL2,
    });
    oobah.update(camera, {
      pos: [119.4, 0, -1.55], expr: 'smug', pose: 'cross', facing: 1,
      eyeLook: [0, 0], blink: blinkAt(frame, 1), mouthOpen: 0, phase: frame * 0.22, ...idle(frame, 1),
    });
    fxCard.group.visible = true;
    fxCard.update(camera, { pos: [119.4, 2.35, -0.2], fxType: 'five_stars', phase: frame * 0.25, customKey: `fs_${Math.floor(frame / 3)}` });
    focusTarget = [119.4, 1.35, 0.0];
  }

  return {
    focusTarget,
    cinf,
    inkStrength: 0.88,
    inkRadius: 1.42,
    saturation: L.sat,
    gain: L.gain,
    lift: L.lift,
    vignette: L.vig,
    bloom: L.bloom,
    warmTint: L.warmTint,
    coolTint: L.coolTint,
    flash: 0,
    badges,
  };
}

export const story = {
  title, slug, fps, durationSec, totalFrames, background,
  shots, subtitles, audioCues, setup, update,
};

export default story;
