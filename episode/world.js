// 5-Zone V11 Reference-Standard World for "ขอปี้แฟนบนรถไฟ (กอล์ฟ vs ก้อย)"
// Uses uploaded ./assets/train_car.glb, ./assets/rooster.glb & ./assets/sugar_palm.glb
import * as THREE from 'three';
import { wood, planks } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

const DEG = Math.PI / 180;
const MODEL_YAW = {
  train_car:  0 * DEG,
  rooster:    -90 * DEG, // หันหน้าเข้าหากอล์ฟทางซ้ายเหมือนภาพ 00:54
  sugar_palm: 0 * DEG,
};

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}

function makeCanvasBoard(drawFn, w = 2.0, h = 2.4, cw = 512, ch = 640) {
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  drawFn(ctx, cw, ch);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  m.userData.hideInNd = true;
  return m;
}

/**
 * Pleated Sage-Teal Thai Sleeper Curtain Texture (vertical soft fabric folds!)
 */
function createPleatedCurtainTex(base = '#5b9e8f', dark = '#3e786b', light = '#7bb8aa') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 24) {
    const g = ctx.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0.0, dark);
    g.addColorStop(0.45, light);
    g.addColorStop(0.85, base);
    g.addColorStop(1.0, dark);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 24, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pastel Green-Yellow Patchwork Countryside Map for Finale Train Shot (00:57)
 */
function createPastelPatchworkTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  const cols = ['#a8d672', '#c2e082', '#95c962', '#d7e68e', '#8cc25a', '#b8db79'];
  for (let y = 0; y < 1024; y += 64) {
    for (let x = 0; x < 1024; x += 96) {
      ctx.fillStyle = cols[((x / 96) * 3 + (y / 64) * 5) % cols.length | 0];
      ctx.fillRect(x, y, 96, 64);
      ctx.strokeStyle = 'rgba(72, 118, 48, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 96, 64);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Zone 2: Spacious Side-Elevation Sleeper Wall Stage (00:02, 00:14, 00:28, 00:42!)
 * Perpendicular pleated sage-teal curtains, warm wood berth dividers, starry night window,
 * water bottle & cup noodles table, and "ที่นอน 15 / ที่นอน 17" plaques!
 */
function buildSideElevationStage(parent, texCurtain, texWood, texPlank) {
  const g = new THREE.Group();
  parent.add(g);

  // Polished warm wood floor catching full-body character shadows!
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), toonMat('#a67c52', texPlank));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  // Back wall warm wood wainscoting + upper berth structure
  addMesh(g, new THREE.BoxGeometry(10, 4.2, 0.20), toonMat('#735032', texWood), 0, 2.1, -1.75);
  // Lower cabinet paneling below bunks (y = 0..0.72)
  addMesh(g, new THREE.BoxGeometry(10, 0.72, 0.28), toonMat('#66452a', texWood), 0, 0.36, -1.62);
  // Horizontal wooden berth divider beams (lower & upper bunk frames)
  addMesh(g, new THREE.BoxGeometry(10, 0.14, 0.34), toonMat('#9a6b3e', texWood), 0, 0.76, -1.56);
  addMesh(g, new THREE.BoxGeometry(10, 0.16, 0.34), toonMat('#9a6b3e', texWood), 0, 2.38, -1.56);

  // Pleated Sage-Teal Curtains flanking center window!
  const matCurt = toonMat('#ffffff', texCurtain, { roughness: 0.90 });
  addMesh(g, new THREE.PlaneGeometry(2.1, 1.56), matCurt, -1.85, 1.56, -1.52, 0, 0, 0, false);
  addMesh(g, new THREE.PlaneGeometry(2.1, 1.56), matCurt,  1.85, 1.56, -1.52, 0, 0, 0, false);
  // Upper-tier pleated curtains above beam
  addMesh(g, new THREE.PlaneGeometry(2.8, 1.25), matCurt, -1.65, 3.05, -1.52, 0, 0, 0, false);
  addMesh(g, new THREE.PlaneGeometry(2.8, 1.25), matCurt,  1.65, 3.05, -1.52, 0, 0, 0, false);

  // Center night window with twinkling stars between curtains!
  const starWin = makeCanvasBoard((ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#131838'); gr.addColorStop(1, '#262d54');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fef9c3';
    for (const [sx, sy, r] of [[60, 48, 4], [140, 88, 3], [220, 42, 4.5], [310, 110, 3.5], [390, 56, 4], [460, 96, 3], [180, 155, 3]]) {
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#5c3c24'; ctx.lineWidth = 18; ctx.strokeRect(0, 0, w, h);
  }, 1.65, 1.12, 512, 340);
  starWin.position.set(0, 1.64, -1.58);
  g.add(starWin);

  // Berth Number Plaques ("ที่นอน 15" & "ที่นอน 17") above lower curtain beam!
  for (const [bx, txt] of [[-1.05, 'ที่นอน 15'], [1.05, 'ที่นอน 17']]) {
    const pq = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, 10); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 8; ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
      ctx.font = '800 44px "Kanit", sans-serif';
      ctx.fillText(txt, w / 2, h * 0.68);
    }, 0.62, 0.24, 256, 100);
    pq.position.set(bx, 2.38, -1.36);
    g.add(pq);
  }

  // Cute small side table with Water Bottle & Red Cup Noodles ("บะหมี่") at z = -1.15!
  addMesh(g, roundedBoxGeo(0.86, 0.06, 0.44, 0.02), toonMat('#7a5030'), 0.0, 0.66, -1.18);
  addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 0.26, 12), toonMat('#93c5fd', null, { roughness: 0.2 }), -0.14, 0.82, -1.18);
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.04, 10), toonMat('#2563eb'), -0.14, 0.96, -1.18);
  addMesh(g, new THREE.CylinderGeometry(0.085, 0.065, 0.20, 14), toonMat('#dc2626'), 0.14, 0.79, -1.18);

  // Warm Overhead Cabin Wall Sconce Lamp
  const lampMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.14, 0.16, 12), lampMat, 0, 2.75, -1.36, 0, 0, 0, false);

  // Subtle floating bokeh hearts (visible during dim romantic Rounds 1–3!)
  const bokehGroup = new THREE.Group();
  g.add(bokehGroup);
  const bMat = new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.24, depthWrite: false });
  for (const [bx, by, bz, r] of [[-1.1, 2.1, -1.2, 0.14], [1.2, 1.9, -1.1, 0.16], [0.2, 2.4, -1.3, 0.12], [-0.8, 0.9, -1.1, 0.10]]) {
    const bm = new THREE.Mesh(new THREE.CircleGeometry(r, 16), bMat);
    bm.position.set(bx, by, bz);
    bm.userData.hideInNd = true;
    bokehGroup.add(bm);
  }

  // Dramatic Red Speech Stamp ("บ่ให้!") & Broken Heart popup above characters!
  const refuseStamp = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 18); ctx.fill();
    ctx.lineWidth = 14; ctx.strokeStyle = '#dc2626'; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
    ctx.font = '900 104px "Kanit", sans-serif';
    ctx.fillText('บ่ให้!', w / 2, h * 0.68);
  }, 1.05, 0.56, 380, 200);
  refuseStamp.position.set(0.35, 2.15, -0.1);
  refuseStamp.rotation.z = 0.08;
  refuseStamp.visible = false;
  g.add(refuseStamp);

  const brokenHeart = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.84);
    ctx.bezierCurveTo(w * 0.08, h * 0.54, w * 0.08, h * 0.14, w / 2, h * 0.34);
    ctx.bezierCurveTo(w * 0.92, h * 0.14, w * 0.92, h * 0.54, w / 2, h * 0.84);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // White jagged crack down middle
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.30); ctx.lineTo(w * 0.43, h * 0.48); ctx.lineTo(w * 0.56, h * 0.60); ctx.lineTo(w * 0.48, h * 0.82); ctx.stroke();
  }, 0.56, 0.56, 256, 256);
  brokenHeart.position.set(0, 2.28, -0.1);
  brokenHeart.visible = false;
  g.add(brokenHeart);

  // Floating Mini Train Ticket floating ABOVE Golf & Koi during Conductor Reveal (00:42!)
  const overheadTicket = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 18); ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(14, 14, w - 28, 72);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 36px "Kanit", sans-serif'; ctx.fillText('รถไฟสายอีสาน • ขบวน 88', w / 2, 62);
    ctx.fillStyle = '#dc2626'; ctx.font = '900 104px "Kanit", sans-serif'; ctx.fillText('ปี้', w / 2, 194);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 44px "Kanit", sans-serif'; ctx.fillText('กรุงเทพ ➔ อุบลฯ', w / 2, 266);
    ctx.fillStyle = '#64748b'; ctx.font = '700 28px "Kanit", sans-serif'; ctx.fillText('11 ชั่วโมง • ที่รักไม่ลดราคา', w / 2, 314);
  }, 1.75, 1.05, 620, 360);
  overheadTicket.position.set(0, 2.32, -0.3);
  overheadTicket.visible = false;
  g.add(overheadTicket);

  const sideLight = new THREE.PointLight('#ffd699', 8.5, 16);
  sideLight.position.set(0, 2.8, 2.2);
  g.add(sideLight);

  return { group: g, sideLight, lampMat, bokehGroup, refuseStamp, brokenHeart, overheadTicket };
}

/**
 * Zone 3: Deep Perspective 10-Curtain Sleeper Hallway (00:37 & 00:40!)
 */
function buildCorridorStage(parent, texCurtain, texWood, texPlank) {
  const g = new THREE.Group();
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 24), toonMat('#ffffff', texPlank));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -6); floor.receiveShadow = true; g.add(floor);
  addMesh(g, new THREE.PlaneGeometry(1.55, 22), toonMat('#b91c1c'), 0, 0.015, -6, -Math.PI / 2, 0, 0, false);

  addMesh(g, new THREE.BoxGeometry(0.18, 3.6, 24), toonMat('#6e472b', texWood), -2.4, 1.8, -6);
  addMesh(g, new THREE.BoxGeometry(0.18, 3.6, 24), toonMat('#6e472b', texWood),  2.4, 1.8, -6);
  addMesh(g, new THREE.BoxGeometry(5.0, 0.22, 24), toonMat('#e2e8f0'), 0, 3.55, -6);

  // Far hallway EXIT door glowing green!
  addMesh(g, new THREE.BoxGeometry(5.0, 3.6, 0.20), toonMat('#5c3c24'), 0, 1.8, -15.5);
  addMesh(g, roundedBoxGeo(1.15, 2.25, 0.12, 0.04), toonMat('#7a5030'), 0, 1.12, -15.35);
  addMesh(g, new THREE.BoxGeometry(0.45, 0.18, 0.06), new THREE.MeshBasicMaterial({ color: '#4ade80' }), 0, 2.48, -15.35, 0, 0, 0, false);

  // Row of warm/white ceiling pendant lights
  const ceilingMats = [];
  for (let i = 0; i < 4; i++) {
    const lm = new THREE.MeshBasicMaterial({ color: '#fde68a' });
    ceilingMats.push(lm);
    addMesh(g, new THREE.BoxGeometry(0.36, 0.08, 0.8), lm, 0, 3.42, -1.5 - i * 3.8, 0, 0, 0, false);
  }

  // 2-tier wooden bunk frames + sage-teal open curtains on BOTH left & right sides
  const matCurt = toonMat('#ffffff', texCurtain);
  for (let i = 0; i < 4; i++) {
    const bz = -1.8 - i * 3.1;
    for (const s of [-1, 1]) {
      addMesh(g, roundedBoxGeo(1.35, 0.18, 2.6, 0.04), toonMat('#6e472b', texWood), s * 1.65, 0.50, bz);
      addMesh(g, roundedBoxGeo(1.35, 0.18, 2.6, 0.04), toonMat('#6e472b', texWood), s * 1.65, 1.88, bz);
      // Pulled-back curtain edge framing each bunk
      addMesh(g, new THREE.BoxGeometry(0.06, 1.35, 0.45), matCurt, s * 0.98, 1.18, bz + 1.1);
      addMesh(g, new THREE.BoxGeometry(0.06, 1.35, 0.45), matCurt, s * 0.98, 2.55, bz + 1.1);
    }
  }

  const corrLight1 = new THREE.PointLight('#ffcf87', 7.5, 18);
  corrLight1.position.set(0, 2.9, -2.5);
  g.add(corrLight1);
  const corrLight2 = new THREE.PointLight('#ffcf87', 7.5, 18);
  corrLight2.position.set(0, 2.9, -10.5);
  g.add(corrLight2);

  return { group: g, corrLight1, corrLight2, ceilingMats };
}

/**
 * Zone 4A (x = 340): Top-Down Shaking Bed Stage (00:08–00:11!)
 * Vertical backdrop plane styled as overhead sleeper berth + pink heart blanket + "เอี๊ยด!" popups!
 */
function buildTopDownBedStage(parent, x) {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  parent.add(g);

  // Wooden floor & bed frame viewed directly top-down (vertical upright rig for crisp lighting!)
  const bedBack = makeCanvasBoard((ctx, w, h) => {
    // Rich wood surround
    ctx.fillStyle = '#472c1a'; ctx.fillRect(0, 0, w, h);
    // Warm cream mattress inside wooden bunk frame
    ctx.fillStyle = '#9a6b3e'; ctx.beginPath(); ctx.roundRect(62, 56, w - 124, h - 112, 24); ctx.fill();
    ctx.fillStyle = '#f8f0dc'; ctx.beginPath(); ctx.roundRect(82, 76, w - 164, h - 152, 18); ctx.fill();
    // Soft white pillow at top
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#d6cfc2'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(138, 128, w - 276, 220, 42); ctx.fill(); ctx.stroke();
    // Pleated teal curtain border along left edge!
    ctx.fillStyle = '#3e786b'; ctx.fillRect(46, 50, 42, h - 100);
    for (let cy = 60; cy < h - 60; cy += 52) {
      ctx.fillStyle = '#6eb0a1'; ctx.beginPath(); ctx.arc(88, cy, 18, 0, Math.PI * 2); ctx.fill();
    }
  }, 3.1, 4.4, 600, 860);
  bedBack.position.set(0, 1.9, -0.35);
  g.add(bedBack);

  // Foreground Pink Heart-Patterned Blanket sitting IN FRONT of Golf's lower chest!
  const blanket = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(14, 14, w - 28, 76, 18); ctx.fill();
    ctx.fillStyle = '#dc6b7a'; ctx.beginPath(); ctx.roundRect(14, 72, w - 28, h - 86, 12); ctx.fill();
    // Cute pale pink hearts scattered across blanket
    ctx.fillStyle = 'rgba(255, 225, 232, 0.55)';
    for (const [hx, hy] of [[110, 180], [270, 230], [410, 170], [180, 330], [340, 360]]) {
      ctx.beginPath(); ctx.arc(hx - 12, hy, 14, 0, Math.PI * 2); ctx.arc(hx + 12, hy, 14, 0, Math.PI * 2);
      ctx.moveTo(hx - 25, hy + 4); ctx.lineTo(hx, hy + 34); ctx.lineTo(hx + 25, hy + 4); ctx.fill();
    }
  }, 2.18, 2.35, 520, 560);
  blanket.position.set(0, 0.92, 0.16);
  g.add(blanket);

  // Comic Shake Sound Words: "เอี๊ยด!" & "เอี๊ยด ๆ ๆ"
  const mkCreak = (txt, bx, by, rot) => {
    const m = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
      ctx.font = '900 54px "Kanit", sans-serif'; ctx.fillText(txt, w / 2, h * 0.68);
    }, 0.72, 0.34, 280, 130);
    m.position.set(bx, by, 0.25);
    m.rotation.z = rot;
    g.add(m);
    return m;
  };
  const creaks = [
    mkCreak('เอี๊ยด!', -0.78, 2.55, -0.14),
    mkCreak('เอี๊ยด!',  0.76, 2.18,  0.12),
    mkCreak('เอี๊ยด ๆ ๆ', -0.68, 1.38, -0.08),
  ];

  return { group: g, blanket, creaks };
}

/**
 * Zone 4B (x = 360): Crisp Close-Up Grilled Chicken on Banana Leaf (00:17!)
 * Swaps cleanly between Whole Skewered Golden Chicken and Picked-Clean White Bones!
 */
function buildGrilledChickenStage(parent, x) {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  parent.add(g);

  // Warm wood dining backdrop
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 6.5), new THREE.MeshBasicMaterial({ color: '#5c3118' }));
  bg.position.set(0, 1.9, -0.5); bg.userData.hideInNd = true; g.add(bg);

  const wholeBoard = makeCanvasBoard((ctx, w, h) => {
    // Vibrant green banana leaf platter
    ctx.fillStyle = '#2e9e44'; ctx.strokeStyle = '#166534'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.62, 260, 74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(60, h * 0.62); ctx.lineTo(w - 60, h * 0.62); ctx.stroke();

    // Sticky rice dish (left) & spicy red jaew dipping dish (right)
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(130, h * 0.68, 62, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(130, h * 0.65, 48, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(w - 130, h * 0.68, 62, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.ellipse(w - 130, h * 0.67, 46, 15, 0, 0, Math.PI * 2); ctx.fill();

    // Big Golden-Brown Whole Grilled Chicken flattened Thai street-food style (ไก่ย่างไม้หนีบ!)
    ctx.fillStyle = '#c4711d'; ctx.strokeStyle = '#5c2c0a'; ctx.lineWidth = 9;
    // Two plump drumsticks & wings
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(w / 2 + s * 145, h * 0.42, 68, 36, s * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(w / 2 + s * 130, h * 0.54, 62, 34, -s * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // White drumstick bone ends sticking out bottom!
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w / 2 + s * 150, h * 0.58); ctx.lineTo(w / 2 + s * 195, h * 0.64); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(w / 2 + s * 200, h * 0.64, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c4711d'; ctx.strokeStyle = '#5c2c0a'; ctx.lineWidth = 9;
    }
    // Central juicy roasted chicken body
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.48, 145, 110, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Glossy roasted highlight & grill marks
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath(); ctx.ellipse(w / 2 - 28, h * 0.42, 72, 42, -0.2, 0, Math.PI * 2); ctx.fill();

    // Horizontal Bamboo Skewer Clamp (ไม้หนีบไก่ย่าง!)
    ctx.fillStyle = '#eab364'; ctx.strokeStyle = '#784812'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(22, h * 0.46, w - 44, 24, 10); ctx.fill(); ctx.stroke();
  }, 2.25, 2.25, 640, 640);
  wholeBoard.position.set(0, 1.95, 0);
  g.add(wholeBoard);

  const bonesBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#2e9e44'; ctx.strokeStyle = '#166534'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.62, 260, 74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Empty dishes
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(130, h * 0.68, 62, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(w - 130, h * 0.68, 62, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Picked-clean white chicken bones & empty bamboo skewer!
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(180, h * 0.54); ctx.lineTo(w - 180, h * 0.54); ctx.stroke();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(180, h * 0.54); ctx.lineTo(w - 180, h * 0.54); ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(w / 2 + i * 38, h * 0.54, 42, Math.PI, 0); ctx.stroke();
    }
    ctx.fillStyle = '#eab364'; ctx.strokeStyle = '#784812'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(22, h * 0.58, w - 44, 20, 8); ctx.fill(); ctx.stroke();
  }, 2.25, 2.25, 640, 640);
  bonesBoard.position.set(0, 1.95, 0);
  bonesBoard.visible = false;
  g.add(bonesBoard);

  return { group: g, wholeBoard, bonesBoard };
}

/**
 * Zone 4C (x = 380): Occupied Bathroom Standing Finale (00:54!)
 * Clean bright train bulkhead wall + "ห้องน้ำ / ไม่ว่าง" + Rooster.glb in basket + 3 Sacks!
 */
function buildBathroomStandingStage(parent, glbRooster, x) {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  parent.add(g);

  // Clean light-gray metallic train wall & floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), toonMat('#94a3b8'));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  addMesh(g, new THREE.BoxGeometry(8, 4.4, 0.2), toonMat('#cbd5e1'), 0, 2.2, -1.3);
  // Bathroom door outline on left & frosted window on right
  addMesh(g, roundedBoxGeo(1.15, 2.4, 0.08, 0.03), toonMat('#94a3b8'), -0.82, 1.2, -1.18);
  addMesh(g, roundedBoxGeo(1.05, 0.95, 0.06, 0.04), toonMat('#e2e8f0'), 0.85, 1.85, -1.18);

  // "ห้องน้ำ" (blue) + "ไม่ว่าง" (red) signs cleanly on upper-left!
  const wcSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, 96, 16); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 54px "Kanit", sans-serif'; ctx.fillText('ห้องน้ำ', w / 2, 76);
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.roundRect(22, 122, w - 44, 68, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 42px "Kanit", sans-serif'; ctx.fillText('ไม่ว่าง', w / 2, 170);
  }, 0.66, 0.48, 280, 204);
  wcSign.position.set(-0.78, 1.82, -1.10);
  g.add(wcSign);

  // Big angled "ปี้ยืน!" + "ชั่วโมงที่ 11" banners across top!
  const standBanner = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 22); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
    ctx.font = '900 108px "Kanit", sans-serif'; ctx.fillText('ปี้ยืน!', w / 2, h * 0.72);
  }, 1.55, 0.68, 480, 210);
  standBanner.position.set(-0.08, 2.48, -0.4);
  standBanner.rotation.z = 0.08;
  g.add(standBanner);

  // User's uploaded ./assets/rooster.glb inside woven bamboo basket on right!
  const basket = new THREE.Group();
  basket.position.set(0.68, 0.56, 0.15);
  g.add(basket);
  addMesh(basket, new THREE.CylinderGeometry(0.28, 0.22, 0.24, 14), toonMat('#d97706'), 0, 0.12, 0);
  const roosterRig = new THREE.Group();
  roosterRig.position.set(0, 0.22, 0);
  roosterRig.add(glbRooster);
  basket.add(roosterRig);

  // 3 Labeled Rustic Sacks ("ข้าวเหนียว", "ปลาร้า", "มะม่วง") framing bottom foreground!
  const mkSack = (txt, sx, sy, sz) => {
    const m = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#d6c3a5'; ctx.strokeStyle = '#8c7352'; ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(w * 0.34, 42); ctx.lineTo(w * 0.66, 42);
      ctx.quadraticCurveTo(w * 0.94, 120, w * 0.92, h - 20);
      ctx.lineTo(w * 0.08, h - 20);
      ctx.quadraticCurveTo(w * 0.06, 120, w * 0.34, 42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c3c24'; ctx.textAlign = 'center';
      ctx.font = '800 58px "Kanit", sans-serif'; ctx.fillText(txt, w / 2, h * 0.64);
    }, 0.72, 0.72, 320, 320);
    m.position.set(sx, sy, sz);
    g.add(m);
  };
  mkSack('ข้าวเหนียว', -0.78, 0.68, 0.08);
  mkSack('ปลาร้า',     -0.66, 0.28, 0.42);
  mkSack('มะม่วง',      0.68, 0.28, 0.42);

  const wcLight = new THREE.PointLight('#ffffff', 9.5, 14);
  wcLight.position.set(0, 2.6, 2.4);
  g.add(wcLight);

  return { group: g, roosterRig };
}

/**
 * Zone 5 (x = 500): Polished Graphic Cards (Checklist + Polaroids, Dictionary, Sunburst Ticket!)
 */
function buildPopUpCardsStage(parent, x) {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  parent.add(g);

  // 5A (x = -20 -> world 480): Deep Burgundy Romantic Backdrop + 3 Polaroids + Tilted Checklist!
  const checklistBoard = makeCanvasBoard((ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h * 0.4, 40, w / 2, h / 2, h * 0.7);
    gr.addColorStop(0, '#782633'); gr.addColorStop(1, '#3b1018');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    // Soft bokeh circles
    ctx.fillStyle = 'rgba(255, 200, 210, 0.14)';
    for (const [bx, by, r] of [[90, 120, 44], [520, 180, 56], [110, 820, 48], [490, 780, 62]]) {
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    }
    // 3 Cute Polaroid Memories across the top (ดูหนัง, ไหว้แม่, ทะเล)
    const pols = [
      { cx: 118, cy: 196, rot: -0.10, bg: '#7c2d12', lbl: 'ดูหนัง' },
      { cx: 300, cy: 184, rot:  0.04, bg: '#38bdf8', lbl: 'ไหว้แม่' },
      { cx: 482, cy: 196, rot:  0.09, bg: '#60a5fa', lbl: 'ทะเล' },
    ];
    for (const pl of pols) {
      ctx.save();
      ctx.translate(pl.cx, pl.cy); ctx.rotate(pl.rot);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-74, -84, 148, 174);
      ctx.fillStyle = pl.bg; ctx.fillRect(-64, -72, 128, 114);
      // Cute mini silhouettes of Golf (yellow) & Koi (pink) inside Polaroid!
      ctx.fillStyle = '#c48a54'; ctx.beginPath(); ctx.arc(-22, -26, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.fillRect(-40, -6, 36, 48);
      ctx.fillStyle = '#e6b48a'; ctx.beginPath(); ctx.arc(24, -22, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ec4899'; ctx.fillRect(8, -4, 32, 46);
      ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
      ctx.font = '800 22px "Kanit", sans-serif'; ctx.fillText(pl.lbl, 0, 74);
      ctx.restore();
    }
    // Cream Notepad Card positioned cleanly in middle (leaves bottom 25% clear for subtitles!)
    ctx.save();
    ctx.translate(w / 2, 540); ctx.rotate(-0.02);
    ctx.fillStyle = '#fff9eb'; ctx.beginPath(); ctx.roundRect(-236, -185, 472, 370, 22); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.textAlign = 'left';
    ctx.font = '900 36px "Kanit", sans-serif'; ctx.fillText('ก้อยยอมทุกเรื่อง ❤️', -195, -118);
    const items = ['✅  ซื้อข้าวให้', '✅  ยืมเงินได้', '✅  ใช้รหัสเดียวกัน'];
    ctx.font = '800 34px "Kanit", sans-serif';
    items.forEach((it, idx) => {
      ctx.fillStyle = '#15803d'; ctx.fillText(it, -195, -52 + idx * 66);
    });
    ctx.fillStyle = '#dc2626'; ctx.font = '900 38px "Kanit", sans-serif';
    ctx.fillText('❌  ขอ "ปี้" แฟน!!', -195, 148);
    ctx.restore();
  }, 2.45, 3.85, 600, 940);
  checklistBoard.position.set(-20, 1.9, 0);
  g.add(checklistBoard);

  // 5B (x = 0 -> world 500): Warm Desk + Crisp Isan Dictionary Page (00:45!)
  const dictBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#7c5533'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h * 0.44); ctx.rotate(-0.02);
    ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.roundRect(-248, -280, 496, 560, 16); ctx.fill();
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(-248, -280, 496, 78);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 34px "Kanit", sans-serif'; ctx.fillText('พจนานุกรมคนคิดลึก 📖', 0, -228);
    // Yellow highlight box
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.roundRect(-210, -160, 420, 190, 14); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.textAlign = 'left';
    ctx.font = '900 116px "Kanit", sans-serif'; ctx.fillText('ปี้', -185, -36);
    ctx.fillStyle = '#475569'; ctx.font = '700 30px "Kanit", sans-serif';
    ctx.fillText('(คำนาม • อีสาน)', -15, -96);
    ctx.fillStyle = '#15803d'; ctx.font = '900 54px "Kanit", sans-serif';
    ctx.fillText('= ตั๋วรถไฟ', -15, -24);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 34px "Kanit", sans-serif';
    ctx.fillText('"ขอปี้หน่อย"', -195, 110);
    ctx.fillStyle = '#475569'; ctx.font = '700 32px "Kanit", sans-serif';
    ctx.fillText('แปลว่า ขอตั๋วใบหนึ่ง', -195, 162);
    ctx.restore();
  }, 2.45, 3.85, 600, 940);
  dictBoard.position.set(0, 1.9, 0);
  g.add(dictBoard);

  // 5C (x = +20 -> world 520): Golden Sunburst Backdrop + Perfectly Framed Train Ticket + Heart Punch (00:48–00:51!)
  const ticketStage = new THREE.Group();
  ticketStage.position.set(20, 1.9, 0);
  g.add(ticketStage);

  const sunburst = makeCanvasBoard((ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h * 0.45, 30, w / 2, h * 0.45, h * 0.65);
    gr.addColorStop(0, '#facc15'); gr.addColorStop(0.55, '#a16207'); gr.addColorStop(1, '#451a03');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h * 0.45);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, -620); ctx.lineTo(42, -620); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }, 3.6, 5.2, 600, 860);
  sunburst.position.set(0, 0, -0.4);
  ticketStage.add(sunburst);

  // Perfectly sized ticket (w=2.05 inside 2.48m viewport = ZERO edge clipping!)
  const ticketBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 18); ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(16, 16, w - 32, 74);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
    ctx.font = '800 34px "Kanit", sans-serif'; ctx.fillText('รถไฟสายอีสาน', 36, 65);
    ctx.textAlign = 'right'; ctx.fillText('ขบวน 88', w - 36, 65);

    // Left main section
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dc2626'; ctx.font = '900 110px "Kanit", sans-serif'; ctx.fillText('ปี้', w * 0.38, 200);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 44px "Kanit", sans-serif'; ctx.fillText('กรุงเทพ ➔ อุบลฯ', w * 0.38, 268);
    ctx.fillStyle = '#64748b'; ctx.font = '700 26px "Kanit", sans-serif'; ctx.fillText('11 ชั่วโมง • ที่รักไม่ลดราคา', w * 0.38, 314);

    // Perforated vertical line + "ตอกตรงนี้" stub on right
    ctx.setLineDash([12, 10]); ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(w * 0.72, 102); ctx.lineTo(w * 0.72, h - 26); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#92400e'; ctx.font = '800 28px "Kanit", sans-serif'; ctx.fillText('ตอกตรงนี้', w * 0.86, 286);
  }, 2.05, 1.24, 680, 410);
  ticketBoard.position.set(0, 0.25, 0);
  ticketBoard.rotation.z = 0.05;
  ticketStage.add(ticketBoard);

  // Heart Punch Hole popping right onto the right stub!
  const heartPunch = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#854d0e'; ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.84);
    ctx.bezierCurveTo(w * 0.08, h * 0.54, w * 0.08, h * 0.14, w / 2, h * 0.34);
    ctx.bezierCurveTo(w * 0.92, h * 0.14, w * 0.92, h * 0.54, w / 2, h * 0.84);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }, 0.36, 0.36, 256, 256);
  heartPunch.position.set(0.73, 0.44, 0.05);
  heartPunch.visible = false;
  ticketStage.add(heartPunch);

  return { group: g, ticketStage, ticketBoard, heartPunch };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const hemi = new THREE.HemisphereLight('#ffe5c4', '#4a3525', 0.65);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff0d6', 2.4);
  sun.position.set(10, 12, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 75;
  const ext = 16;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);

  const fillLight = new THREE.DirectionalLight('#e2e8f0', 0.75);
  fillLight.position.set(-8, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#0c62d8', mid: '#56aef7', horizon: '#f5f2e6', sunColor: '#fff0b8', sunDir: [0.35, 0.30, -0.88], sunSize: 0.9,
  });
  const clouds = createCloudCluster(root, 10, 42, 14.0, -44);

  const texPlank = planks({ seed: 18, base: '#9e7048', rx: 6, ry: 6 });
  const texWood = wood({ seed: 27, base: '#754e30', rx: 2, ry: 2 });
  const texCurtain = createPleatedCurtainTex();
  const texPastel = createPastelPatchworkTex();

  const [glbTrain, glbRooster, glbPalm] = await Promise.all([
    loadGlbModel('./assets/train_car.glb', {
      targetLength: 13.5, rotY: MODEL_YAW.train_car,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(13.0, 3.0, 2.8, 0.2), toonMat('#991b1b'), 0, 1.8, 0);
        addMesh(g, new THREE.BoxGeometry(13.1, 1.0, 2.85), toonMat('#fef3c7'), 0, 2.1, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/rooster.glb', {
      targetHeight: 0.56, rotY: MODEL_YAW.rooster,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.SphereGeometry(0.18, 12, 10), toonMat('#dc2626'), 0, 0.22, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/sugar_palm.glb', {
      targetHeight: 7.5, rotY: MODEL_YAW.sugar_palm,
      fallback: () => createOrganicTree(new THREE.Group(), 0, 0, { scale: 2.0 }),
    }),
  ]);

  // =========================================================================
  // ZONE 1 (x = 0): EXTERIOR RAILWAY & REAL train_car.glb ON PASTEL PATCHWORK FIELDS!
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const extGround = new THREE.Mesh(new THREE.PlaneGeometry(360, 280), toonMat('#ffffff', texPastel, { roughness: 0.96 }));
  extGround.rotation.x = -Math.PI / 2;
  extGround.receiveShadow = true;
  extGround.userData.hideInNd = true;
  z1.add(extGround);

  // Diagonal railway embankment + steel rails (clean, NO yellow box blocking train!)
  const trackGroup = new THREE.Group();
  trackGroup.rotation.y = 0.12;
  z1.add(trackGroup);
  addMesh(trackGroup, new THREE.BoxGeometry(180, 0.22, 3.4), toonMat('#78716c'), 0, 0.11, 0);
  addMesh(trackGroup, new THREE.BoxGeometry(180, 0.10, 0.10), toonMat('#94a3b8'), 0, 0.26, -0.75);
  addMesh(trackGroup, new THREE.BoxGeometry(180, 0.10, 0.10), toonMat('#94a3b8'), 0, 0.26,  0.75);

  const extScenery = new THREE.Group();
  z1.add(extScenery);
  for (let i = -5; i <= 5; i++) {
    const p = glbPalm.clone(true);
    p.position.set(i * 12.5, 0, -14.0 - (Math.abs(i) % 3) * 4.0);
    p.rotation.y = i * 0.9;
    extScenery.add(p);
  }

  // Real uploaded ./assets/train_car.glb (2 linked cars moving smoothly along track!)
  const trainGroup = new THREE.Group();
  trainGroup.position.set(0, 0.30, 0);
  trackGroup.add(trainGroup);
  const car1 = glbTrain.clone(true); car1.position.set(0, 0, 0); trainGroup.add(car1);
  const car2 = glbTrain.clone(true); car2.position.set(-13.8, 0, 0); trainGroup.add(car2);

  // Crisp Finale Banner floating cleanly above speeding train in Shot 21 ("ปี้ = ตั๋ว")
  const finaleBanner = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 22); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 12; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
    ctx.font = '900 102px "Kanit", sans-serif'; ctx.fillText('ปี้ = ตั๋ว', w / 2, 134);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 36px "Kanit", sans-serif';
    ctx.fillText('(ภาษาอีสาน ไม่ได้ทะลึ่งนะ!)', w / 2, 198);
  }, 6.2, 2.6, 620, 260);
  finaleBanner.position.set(0, 5.2, 0.5);
  finaleBanner.visible = false;
  z1.add(finaleBanner);

  // =========================================================================
  // ZONE 2 (x = 120): SIDE-ELEVATION SLEEPER STAGE (Pleated Teal Curtains!)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(120, 0, 0);
  root.add(z2);
  const sideStage = buildSideElevationStage(z2, texCurtain, texWood, texPlank);

  // =========================================================================
  // ZONE 3 (x = 240): DEEP PERSPECTIVE 10-CURTAIN CORRIDOR
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(240, 0, 0);
  root.add(z3);
  const corrStage = buildCorridorStage(z3, texCurtain, texWood, texPlank);

  // =========================================================================
  // ZONE 4 (x = 340, 360, 380): TOP-DOWN BED / GRILLED CHICKEN / BATHROOM FINALE
  // =========================================================================
  const bedStage = buildTopDownBedStage(root, 340);
  const chickenStage = buildGrilledChickenStage(root, 360);
  const bathroomStage = buildBathroomStandingStage(root, glbRooster, 380);

  // =========================================================================
  // ZONE 5 (x = 480, 500, 520): POLAROID CHECKLIST / DICTIONARY / SUNBURST TICKET
  // =========================================================================
  const cardsStage = buildPopUpCardsStage(root, 500);

  // VFX System
  const vfx = new VfxSystem(scene);
  vfx.addBurst('sparks', 1936, [520.73, 2.34, 0.1], { duration: 26, count: 22, scale: 0.75, color: '#facc15' });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    trainGroup, extScenery, finaleBanner,
    sideStage, corrStage, bedStage, chickenStage, bathroomStage, cardsStage,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f, W.zoneX || 0);
  refs.vfx.update(f);

  // Zone 1: Train exterior
  if (W.zoneX === 0) {
    refs.trainGroup.position.y = 0.30 + Math.sin(f * 0.85) * 0.02;
    refs.trainGroup.position.x = W.trainX ?? 0;
    refs.extScenery.position.x = -((f * 0.35) % 25);
    refs.finaleBanner.visible = Boolean(W.showFinaleBanner);
  }

  // Zone 2: Side-elevation sleeper lighting & stamps
  if (W.zoneX === 120) {
    const bright = Boolean(W.cabinBright);
    refs.sideStage.sideLight.intensity = bright ? 12.5 : 7.5;
    refs.sideStage.sideLight.color.set(bright ? '#ffffff' : '#ffcf87');
    refs.sideStage.lampMat.color.set(bright ? '#ffffff' : '#fde68a');
    refs.sideStage.bokehGroup.visible = !bright;
    refs.sideStage.refuseStamp.visible = Boolean(W.showRefuseStamp);
    refs.sideStage.brokenHeart.visible = Boolean(W.showBrokenHeart);
    refs.sideStage.overheadTicket.visible = Boolean(W.showOverheadTicket);
  }

  // Zone 3: Corridor warm -> cool white switch!
  if (W.zoneX === 240) {
    const bright = Boolean(W.cabinBright);
    refs.corrStage.corrLight1.color.set(bright ? '#ffffff' : '#ffcf87');
    refs.corrStage.corrLight2.color.set(bright ? '#ffffff' : '#ffcf87');
    refs.corrStage.corrLight1.intensity = bright ? 12.0 : 7.5;
    refs.corrStage.corrLight2.intensity = bright ? 11.0 : 7.0;
    for (const lm of refs.corrStage.ceilingMats) lm.color.set(bright ? '#ffffff' : '#fde68a');
  }

  // Zone 4A: Top-Down Bed Shaking + Comic "เอี๊ยด!" Popups!
  if (W.zoneX === 340) {
    const sh = W.bedShake ?? 0;
    const dx = Math.sin(f * 1.9) * 0.04 * sh;
    refs.bedStage.blanket.position.x = dx;
    refs.bedStage.creaks.forEach((m, i) => {
      m.visible = sh > 0.2 && ((f + i * 11) % 34) < 22;
      m.scale.setScalar(0.92 + Math.sin(f * 0.8 + i) * 0.12);
    });
  }

  // Zone 4B: Grilled Chicken -> Bones swap!
  if (W.zoneX === 360) {
    refs.chickenStage.wholeBoard.visible = !W.chickenEaten;
    refs.chickenStage.bonesBoard.visible = Boolean(W.chickenEaten);
  }

  // Zone 4C: Rooster lively head bob inside bamboo basket!
  if (W.zoneX === 380) {
    refs.bathroomStage.roosterRig.position.y = 0.22 + Math.abs(Math.sin(f * 0.35)) * 0.04;
    refs.bathroomStage.roosterRig.rotation.y = Math.sin(f * 0.15) * 0.25;
  }

  // Zone 5: Sunburst Ticket Heart Punch Pop!
  if (W.zoneX === 520) {
    const hp = W.heartPunchScale ?? 0;
    refs.cardsStage.heartPunch.visible = hp > 0.01;
    refs.cardsStage.heartPunch.scale.setScalar(Math.max(0.01, hp));
  }
}
