// 3-Zone V10.5 World for "ขอปี้แฟนบนรถไฟ (กอล์ฟ vs ก้อย)"
// Uses uploaded ./assets/train_car.glb, ./assets/rooster.glb & ./assets/sugar_palm.glb
import * as THREE from 'three';
import { wood, planks } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

// ============================================================================
// ปรับทิศหันหน้าของโมเดล .GLB ตรงนี้ (0, 90, -90, 180 องศา)
// ถ้าเช็ก Contact Sheet แล้วรถไฟหรือไก่หันผิดด้าน แก้เลขนี้ได้เลยครับ
// ============================================================================
const DEG = Math.PI / 180;
const MODEL_YAW = {
  train_car:  0 * DEG,
  rooster:    0 * DEG,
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
 * Sculpted 3D Grilled Chicken on Banana Leaf + Sticky Rice Kratib + Chili Sauce + Bone Skeleton!
 */
function createGrilledChickenFeast(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  // Glossy green banana leaf platter
  const leaf = addMesh(g, new THREE.CylinderGeometry(0.46, 0.48, 0.02, 18), toonMat('#22c55e'), 0, 0.01, 0);
  leaf.scale.set(1.25, 1, 0.85);

  // Bamboo sticky rice kratib basket (กระติ๊บข้าวเหนียว) + spicy jaew dipping bowl
  addMesh(g, new THREE.CylinderGeometry(0.13, 0.12, 0.20, 14), toonMat('#d97706'), -0.44, 0.10, -0.14);
  addMesh(g, new THREE.CylinderGeometry(0.14, 0.14, 0.06, 14), toonMat('#b45309'), -0.44, 0.21, -0.14);
  addMesh(g, new THREE.CylinderGeometry(0.10, 0.08, 0.06, 12), toonMat('#f8fafc'), 0.42, 0.03, 0.16);
  addMesh(g, new THREE.CylinderGeometry(0.085, 0.085, 0.01, 12), new THREE.MeshBasicMaterial({ color: '#b91c1c' }), 0.42, 0.062, 0.16, 0, 0, 0, false);

  // WHOLE GOLDEN-BROWN GRILLED CHICKEN (shown while luring Koi!)
  const wholeChicken = new THREE.Group();
  g.add(wholeChicken);
  const matRoast = toonMat('#b45309', null, { roughness: 0.45 });
  const matChar  = toonMat('#78350f', null, { roughness: 0.65 });
  const body = addMesh(wholeChicken, new THREE.SphereGeometry(0.22, 16, 12), matRoast, 0, 0.16, 0);
  body.scale.set(1.38, 0.88, 1.0);
  // Two juicy drumsticks with white bone tips
  for (const s of [-1, 1]) {
    addMesh(wholeChicken, new THREE.SphereGeometry(0.11, 12, 10), matChar, 0.14, 0.14, s * 0.22, 0, 0, 0.35);
    addMesh(wholeChicken, new THREE.CylinderGeometry(0.025, 0.03, 0.16, 8), toonMat('#fef3c7'), 0.26, 0.16, s * 0.25, 0, 0, -1.1);
  }
  // Golden grill marks
  addMesh(wholeChicken, roundedBoxGeo(0.32, 0.03, 0.04, 0.01), matChar, -0.02, 0.33, 0.06);
  addMesh(wholeChicken, roundedBoxGeo(0.32, 0.03, 0.04, 0.01), matChar, -0.02, 0.33, -0.06);

  // PICKED-CLEAN CHICKEN BONES SKELETON (swaps in right after "เธอกินหมดทั้งตัว"!)
  const bones = new THREE.Group();
  g.add(bones);
  const matBone = toonMat('#f8fafc', null, { roughness: 0.6 });
  addMesh(bones, new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), matBone, 0, 0.05, 0, 0, 0, Math.PI / 2);
  for (let i = -2; i <= 2; i++) {
    addMesh(bones, new THREE.TorusGeometry(0.11, 0.018, 6, 12, Math.PI), matBone, i * 0.08, 0.05, 0, 0, Math.PI / 2, 0);
  }
  addMesh(bones, new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), matBone, 0.22, 0.04, 0.14, 0.2, 0.5, Math.PI / 2);
  addMesh(bones, new THREE.SphereGeometry(0.04, 8, 6), matBone, 0.32, 0.04, 0.18);
  bones.visible = false;

  return { group: g, wholeChicken, bones };
}

/**
 * Woven Bamboo Rooster Basket (เข่งไก่) + Rice / Plara Sacks for the 11-Hour Standing Ticket Finale!
 */
function createStandingCrowdProps(parent, glbRooster, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  // Woven bamboo chicken basket (เข่งไก่) on right side next to Golf
  const basket = new THREE.Group();
  basket.position.set(0.62, 0, 0.18);
  g.add(basket);
  const matBamboo = toonMat('#d97706', null, { roughness: 0.88 });
  const matRim = toonMat('#92400e', null, { roughness: 0.85 });
  addMesh(basket, new THREE.CylinderGeometry(0.32, 0.24, 0.36, 16, 1, true), matBamboo, 0, 0.18, 0);
  addMesh(basket, new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), matRim, 0, 0.02, 0);
  addMesh(basket, new THREE.TorusGeometry(0.32, 0.025, 8, 20), matRim, 0, 0.36, 0, Math.PI / 2, 0, 0);

  // User's real uploaded ./assets/rooster.glb perched right inside the bamboo basket!
  const roosterRig = new THREE.Group();
  roosterRig.position.set(0, 0.22, 0);
  roosterRig.add(glbRooster);
  basket.add(roosterRig);

  // Sticky rice sack ("ข้าวเหนียว") + Plara jar ("ปลาร้า") on left side!
  const sack = addMesh(g, new THREE.SphereGeometry(0.28, 14, 12), toonMat('#e6d2ab'), -0.66, 0.28, 0.12);
  sack.scale.set(1.0, 1.32, 0.85);
  const sackLbl = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 14; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
    ctx.font = '800 62px "Kanit", sans-serif'; ctx.fillText('ข้าวเหนียว', w / 2, h * 0.62);
  }, 0.36, 0.20, 320, 160);
  sackLbl.position.set(-0.66, 0.32, 0.38);
  g.add(sackLbl);

  addMesh(g, new THREE.CylinderGeometry(0.14, 0.12, 0.34, 14), toonMat('#78350f'), -0.40, 0.17, 0.38);
  const jarLbl = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fee2e2'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 14; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#991b1b'; ctx.textAlign = 'center';
    ctx.font = '800 68px "Kanit", sans-serif'; ctx.fillText('ปลาร้า', w / 2, h * 0.66);
  }, 0.24, 0.14, 256, 140);
  jarLbl.position.set(-0.40, 0.18, 0.53);
  g.add(jarLbl);

  return { group: g, roosterRig };
}

/**
 * Zone 3: Crisp 3D Pop-Up Cards (Checklist, Giant Train Ticket + Heart Punch, Isan Dictionary)
 */
function createPopUpCards(parent) {
  const g = new THREE.Group();
  parent.add(g);

  // Card 1: 3-Year Relationship Checklist ("ทุกเรื่องยอมหมด ยกเว้นเรื่องนี้")
  const checklist = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 32); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = '#1e293b'; ctx.stroke();

    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.roundRect(14, 14, w - 28, 118, [32, 32, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 44px "Kanit", sans-serif';
    ctx.fillText('คบกันมา 3 ปี ❤️', w / 2, 88);

    const rows = [
      ['✅', 'พาไปกินของอร่อย', '#15803d', '#dcfce7'],
      ['✅', 'เปย์ช้อปปิ้งไม่อั้น', '#15803d', '#dcfce7'],
      ['✅', 'ซักผ้าล้างจานให้', '#15803d', '#dcfce7'],
      ['❌', 'ขอ "ปี้" แฟน!!', '#b91c1c', '#fee2e2'],
    ];
    rows.forEach(([ic, txt, fg, bg], i) => {
      const ry = 165 + i * 112;
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(38, ry, w - 76, 86, 18); ctx.fill();
      ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '800 40px "Kanit", sans-serif';
      ctx.fillStyle = fg;
      ctx.fillText(`${ic}  ${txt}`, 64, ry + 57);
    });
  }, 2.15, 2.65, 512, 640);
  checklist.position.set(-4.2, 1.9, 0);
  g.add(checklist);

  // Card 2: Giant Thai Train Ticket ("ปี้ • กรุงเทพ ➔ อุบลฯ") + Animated Heart Punch Hole!
  const ticketGroup = new THREE.Group();
  ticketGroup.position.set(0, 1.9, 0);
  g.add(ticketGroup);

  const ticketBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 24); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = '#92400e'; ctx.stroke();
    // Red Thai railway header stripe
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(20, 20, w - 40, 96);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 44px "Kanit", sans-serif';
    ctx.fillText('ตั๋วโดยสารรถไฟ (ปี้)', w / 2, 82);

    ctx.fillStyle = '#1e293b';
    ctx.font = '900 72px "Kanit", sans-serif';
    ctx.fillText('กรุงเทพ ➔ อุบลฯ', w / 2, 225);

    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 44px "Kanit", sans-serif';
    ctx.fillText('ประเภท: ปี้ยืน (11 ชม.)', w / 2, 310);

    // Dashed perforation line
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(40, 360); ctx.lineTo(w - 40, 360); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#475569';
    ctx.font = '700 32px "Kanit", sans-serif';
    ctx.fillText('บ่มีเงิน... กะบ่ให้ขึ้นเด้อ!', w / 2, 420);
  }, 2.55, 1.85, 680, 480);
  ticketGroup.add(ticketBoard);

  // Cute pink heart stamp/punch hole appearing when Koi softens up!
  const heartPunch = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.82);
    ctx.bezierCurveTo(w * 0.1, h * 0.55, w * 0.1, h * 0.15, w / 2, h * 0.34);
    ctx.bezierCurveTo(w * 0.9, h * 0.15, w * 0.9, h * 0.55, w / 2, h * 0.82);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }, 0.58, 0.58, 256, 256);
  heartPunch.position.set(0.82, -0.45, 0.05);
  heartPunch.visible = false;
  ticketGroup.add(heartPunch);

  // Card 3: Isan Dictionary Definition Card ("ปี้ [น.] = ตั๋ว")
  const dictCard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 28); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = '#1e3a8a'; ctx.stroke();

    ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center';
    ctx.font = '700 34px "Kanit", sans-serif';
    ctx.fillText('📖 พจนานุกรมภาษาอีสาน', w / 2, 86);

    ctx.fillStyle = '#dc2626';
    ctx.font = '900 118px "Kanit", sans-serif';
    ctx.fillText('"ปี้"', w / 2, 232);

    ctx.fillStyle = '#64748b';
    ctx.font = '700 34px "Kanit", sans-serif';
    ctx.fillText('(คำนาม • ภาษาอีสาน)', w / 2, 296);

    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.roundRect(54, 344, w - 108, 122, 22); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px "Kanit", sans-serif';
    ctx.fillText('= ตั๋ว / บัตร', w / 2, 428);

    ctx.fillStyle = '#334155';
    ctx.font = '700 30px "Kanit", sans-serif';
    ctx.fillText('เช่น ปี้รถไฟ, ปี้รถทัวร์, ปี้หนัง', w / 2, 540);
  }, 2.25, 2.65, 512, 620);
  dictCard.position.set(4.6, 1.9, 0);
  g.add(dictCard);

  return { group: g, checklist, ticketGroup, heartPunch, dictCard };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const hemi = new THREE.HemisphereLight('#78b8f5', '#3d3326', 0.55);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffe8b5', 2.8);
  sun.position.set(14, 12, 12);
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

  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.80);
  fillLight.position.set(-10, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#081a4a', mid: '#142d6e', horizon: '#2a467d', sunColor: '#fff0b8', sunDir: [0.35, 0.30, -0.88], sunSize: 0.0,
  });
  const clouds = createCloudCluster(root, 12, 42, 13.0, -42);

  const texPlank = planks({ seed: 18, base: '#8c5a34', rx: 6, ry: 6 });
  const texWood = wood({ seed: 27, base: '#6e472b', rx: 2, ry: 2 });

  // Load user's uploaded train_car.glb, rooster.glb & sugar_palm.glb!
  const [glbTrain, glbRooster, glbPalm] = await Promise.all([
    loadGlbModel('./assets/train_car.glb', {
      targetLength: 14.5, rotY: MODEL_YAW.train_car,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(13.5, 3.2, 2.9, 0.25), toonMat('#1e3a8a'), 0, 2.0, 0);
        addMesh(g, new THREE.BoxGeometry(13.6, 0.35, 2.95), toonMat('#eab308'), 0, 1.4, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/rooster.glb', {
      targetHeight: 0.56, rotY: MODEL_YAW.rooster,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.SphereGeometry(0.18, 12, 10), toonMat('#dc2626'), 0, 0.22, 0);
        addMesh(g, new THREE.SphereGeometry(0.10, 10, 8), toonMat('#facc15'), 0.12, 0.40, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/sugar_palm.glb', {
      targetHeight: 7.5, rotY: MODEL_YAW.sugar_palm,
      fallback: () => createOrganicTree(new THREE.Group(), 0, 0, { scale: 2.0 }),
    }),
  ]);

  // =========================================================================
  // ZONE 1 (x = 0): EXTERIOR RAILWAY TRACK & REAL train_car.glb (ZOOM-IN & FINALE!)
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  // Lush Isan countryside plains alongside railway embankment
  const extGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 180), toonMat('#74a84c', null, { roughness: 0.95 }));
  extGround.rotation.x = -Math.PI / 2;
  extGround.receiveShadow = true;
  z1.add(extGround);

  // Gravel ballast bed + steel rails + wooden railway sleepers along X axis
  addMesh(z1, new THREE.BoxGeometry(180, 0.22, 3.6), toonMat('#78716c'), 0, 0.11, 0);
  addMesh(z1, new THREE.BoxGeometry(180, 0.10, 0.10), toonMat('#94a3b8'), 0, 0.26, -0.75);
  addMesh(z1, new THREE.BoxGeometry(180, 0.10, 0.10), toonMat('#94a3b8'), 0, 0.26,  0.75);
  for (let i = -36; i <= 36; i++) {
    addMesh(z1, new THREE.BoxGeometry(0.28, 0.08, 2.2), toonMat('#5c3d24'), i * 1.4, 0.22, 0, 0, 0, 0, false);
  }

  // Row of Isan Sugar Palms & power poles scrolling past the tracks
  const extScenery = new THREE.Group();
  z1.add(extScenery);
  for (let i = -5; i <= 5; i++) {
    const p = glbPalm.clone(true);
    p.position.set(i * 11.5, 0, -10.5 - (Math.abs(i) % 3) * 3.5);
    p.rotation.y = i * 0.9;
    extScenery.add(p);
  }

  // Hero 2-Car Train built from user's uploaded ./assets/train_car.glb!
  const trainGroup = new THREE.Group();
  trainGroup.position.set(0, 0.30, 0);
  z1.add(trainGroup);

  const car1 = glbTrain.clone(true);
  car1.position.set(0, 0, 0);
  trainGroup.add(car1);

  const car2 = glbTrain.clone(true);
  car2.position.set(-14.9, 0, 0);
  trainGroup.add(car2);

  // Warm glowing sleeper window target beacon on side of train car for cinematic Zoom-In!
  const zoomWindowGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.85),
    new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.78 })
  );
  zoomWindowGlow.position.set(0.6, 2.15, 1.62);
  zoomWindowGlow.userData.hideInNd = true;
  trainGroup.add(zoomWindowGlow);

  // =========================================================================
  // ZONE 2 (x = 120): SLEEPER TRAIN INTERIOR (2-Tier Bunks, 10 Animated Curtains, Bathroom!)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(120, 0, 0);
  root.add(z2);

  // Floor & classic Thai Sleeper Train Red Carpet Aisle Runner!
  const carFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 26), toonMat('#ffffff', texPlank));
  carFloor.rotation.x = -Math.PI / 2; carFloor.position.set(0, 0, -3.5); carFloor.receiveShadow = true; z2.add(carFloor);
  addMesh(z2, new THREE.PlaneGeometry(1.75, 24), toonMat('#b91c1c', null, { roughness: 0.92 }), 0, 0.015, -3.5, -Math.PI / 2, 0, 0, false);
  // Gold border trim stripes along red aisle carpet
  addMesh(z2, new THREE.PlaneGeometry(0.08, 24), toonMat('#facc15'), -0.82, 0.018, -3.5, -Math.PI / 2, 0, 0, false);
  addMesh(z2, new THREE.PlaneGeometry(0.08, 24), toonMat('#facc15'),  0.82, 0.018, -3.5, -Math.PI / 2, 0, 0, false);

  // Left/Right Cabin Walls, Curved Cream Ceiling & Overhead Ceiling Light Strip
  addMesh(z2, new THREE.BoxGeometry(0.18, 3.6, 26), toonMat('#7a5030', texWood), -2.55, 1.8, -3.5);
  addMesh(z2, new THREE.BoxGeometry(0.18, 3.6, 26), toonMat('#7a5030', texWood),  2.55, 1.8, -3.5);
  addMesh(z2, new THREE.BoxGeometry(5.3, 0.22, 26), toonMat('#e2e8f0'), 0, 3.55, -3.5);
  const ceilingStripMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
  addMesh(z2, new THREE.BoxGeometry(0.42, 0.06, 22), ceilingStripMat, 0, 3.42, -3.5, 0, 0, 0, false);

  // Interior Controllable Sleeper Lights (dim romantic amber -> FLASHES BRIGHT WHITE!)
  const interiorMainLight = new THREE.PointLight('#ffdf9e', 6.0, 18);
  interiorMainLight.position.set(0, 2.95, 0.2);
  z2.add(interiorMainLight);

  const aisleLight = new THREE.PointLight('#ffe7ba', 5.5, 18);
  aisleLight.position.set(0, 2.95, -8.5);
  z2.add(aisleLight);

  // --- 10 ANIMATED SLEEPER BUNKS & CURTAINS (5 Left, 5 Right along z = 0, -2.5, -5.0, -7.5, -10.0) ---
  const matFrame = toonMat('#334155', null, { roughness: 0.45, metalness: 0.35 });
  const matMattress = toonMat('#f8fafc', null, { roughness: 0.9 });
  const matBlanket = toonMat('#1d4ed8', null, { roughness: 0.9 });
  const matCurtain = toonMat('#3b5998', null, { roughness: 0.85 });
  const matCurtainHero = toonMat('#991b1b', null, { roughness: 0.85 });

  // Hero Shaking Bunk Group (Left Lower Bunk #0 at x = -1.7, z = 0.0)
  const heroBunkGroup = new THREE.Group();
  heroBunkGroup.position.set(-1.68, 0, 0.0);
  z2.add(heroBunkGroup);
  addMesh(heroBunkGroup, roundedBoxGeo(1.45, 0.22, 2.15, 0.04), matFrame, 0, 0.45, 0);
  addMesh(heroBunkGroup, roundedBoxGeo(1.38, 0.18, 2.05, 0.05), matMattress, 0, 0.62, 0);
  addMesh(heroBunkGroup, roundedBoxGeo(1.34, 0.12, 1.35, 0.05), matBlanket, 0, 0.72, 0.28);
  addMesh(heroBunkGroup, roundedBoxGeo(0.75, 0.16, 0.42, 0.06), toonMat('#fef3c7'), 0, 0.76, -0.72);
  // Warm bedside reading lamp inside bunk
  addMesh(heroBunkGroup, new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#fde047' }), -0.58, 1.48, -0.75, 0, 0, 0, false);

  // Upper bunk above hero bunk
  addMesh(z2, roundedBoxGeo(1.45, 0.18, 2.15, 0.04), matFrame, -1.68, 1.85, 0.0);

  // Build all 10 animated curtains (index 0 = Grandma's bunk RIGHT #0; index 1..9 = other 9 bunks!)
  const curtains = [];
  const bunkPositions = [
    // [side (-1 left / +1 right), zPos, isGrandma]
    [ 1,  0.0, true],   // Curtain 0: Grandma's curtain RIGHT across from Golf & Koi!
    [-1, -2.5, false],
    [ 1, -2.5, false],
    [-1, -5.0, false],
    [ 1, -5.0, false],
    [-1, -7.5, false],
    [ 1, -7.5, false],
    [-1, -10.0, false],
    [ 1, -10.0, false],
    [-1,  0.0, false],  // Curtain 9: Golf & Koi's own hero bunk curtain
  ];

  for (const [side, bz, isGrandma] of bunkPositions) {
    // Bunk bed frame + mattress (skip duplicating hero bunk at [-1, 0])
    if (!(side === -1 && bz === 0)) {
      addMesh(z2, roundedBoxGeo(1.42, 0.20, 2.10, 0.04), matFrame, side * 1.68, 0.45, bz);
      addMesh(z2, roundedBoxGeo(1.34, 0.16, 2.00, 0.05), matMattress, side * 1.68, 0.60, bz);
      addMesh(z2, roundedBoxGeo(1.42, 0.18, 2.10, 0.04), matFrame, side * 1.68, 1.85, bz);
      addMesh(z2, roundedBoxGeo(1.34, 0.16, 2.00, 0.05), matMattress, side * 1.68, 2.00, bz);
    }

    // Two sliding curtain panels per berth (front & back halves that slide apart cleanly!)
    const curX = side * 0.96;
    const matC = isGrandma ? matCurtainHero : matCurtain;
    const panelF = addMesh(z2, new THREE.BoxGeometry(0.05, 1.42, 1.04), matC, curX, 1.15, bz + 0.52);
    const panelB = addMesh(z2, new THREE.BoxGeometry(0.05, 1.42, 1.04), matC, curX, 1.15, bz - 0.52);
    curtains.push({ panelF, panelB, bz, isGrandma, isHero: (side === -1 && bz === 0) });
  }

  // Grilled Chicken Feast sitting on Golf & Koi's bunk tray table!
  const chickenFeast = createGrilledChickenFeast(z2, -1.30, 0.72, 0.18);
  chickenFeast.group.visible = false;

  // --- FAR END OF SLEEPER CAR: OCCUPIED BATHROOM DOOR + ROOSTER IN BASKET (z = -12.6) ---
  addMesh(z2, new THREE.BoxGeometry(5.1, 3.55, 0.20), toonMat('#475569'), 0, 1.78, -13.2);
  // Metallic train bathroom door
  addMesh(z2, roundedBoxGeo(1.22, 2.18, 0.12, 0.04), toonMat('#cbd5e1', null, { roughness: 0.4, metalness: 0.35 }), 0, 1.09, -13.05);
  addMesh(z2, new THREE.SphereGeometry(0.06, 8, 8), toonMat('#334155'), 0.44, 1.05, -12.96);

  // Glowing red "ห้องน้ำ (ไม่ว่าง)" sign right above bathroom door!
  const wcSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 18); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.textAlign = 'center';
    ctx.font = '900 54px "Kanit", sans-serif';
    ctx.fillText('🚽 ห้องน้ำ • ไม่ว่าง!', w / 2, h * 0.66);
  }, 1.65, 0.44, 560, 150);
  wcSign.position.set(0, 2.48, -13.04);
  z2.add(wcSign);

  // Standing-ticket props: Rooster inside bamboo basket + Rice Sack + Plara Jar!
  const standingProps = createStandingCrowdProps(z2, glbRooster, 0, 0, -11.4);

  // =========================================================================
  // ZONE 3 (x = 240): BRIGHT CLEAN 3D POP-UP CARDS STAGE (Checklist, Ticket, Dictionary)
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(240, 0, 0);
  root.add(z3);
  const bgWall3 = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), toonMat('#f8fafc'));
  bgWall3.position.set(0, 3.0, -3.0);
  bgWall3.userData.hideInNd = true;
  z3.add(bgWall3);
  const cardsStage = createPopUpCards(z3);

  // =========================================================================
  // VFX SYSTEM
  // =========================================================================
  const vfx = new VfxSystem(scene);
  vfx.addBurst('sparks', 1272, [120.85, 1.45, 0.0],  { duration: 24, count: 18, scale: 0.75, color: '#fde047' }); // Grandma curtain burst!
  vfx.addBurst('sparks', 1430, [120.0, 1.65, -3.5],  { duration: 28, count: 24, scale: 0.90, color: '#38bdf8' }); // 10 curtains burst!
  vfx.addBurst('sparks', 1538, [120.0, 2.25, 0.0],   { duration: 24, count: 22, scale: 0.85, color: '#ffffff' }); // Light switch flash!
  vfx.addBurst('sparks', 1938, [240.82, 1.45, 0.08], { duration: 26, count: 22, scale: 0.80, color: '#ec4899' }); // Heart ticket punch!

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    trainGroup, extScenery, zoomWindowGlow,
    interiorMainLight, aisleLight, ceilingStripMat,
    heroBunkGroup, curtains, chickenFeast, standingProps,
    cardsStage,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f, W.zoneX || 0);
  refs.vfx.update(f);

  // Zone 1: Speeding Train Vibration & Scrolling Scenery
  if (W.zoneX === 0) {
    refs.trainGroup.position.y = 0.30 + Math.sin(f * 0.9) * 0.025;
    refs.extScenery.position.x = -((f * 0.42) % 23);
    refs.zoomWindowGlow.material.opacity = W.isNightTrain ? 0.85 : 0.15;
  }

  // Zone 2: Sleeper Car Lighting, Bed Shake, Curtain Opening & Chicken Swap!
  if (W.zoneX === 120) {
    const bright = Boolean(W.cabinBright);
    refs.interiorMainLight.intensity = bright ? 12.5 : 4.2;
    refs.interiorMainLight.color.set(bright ? '#ffffff' : '#ffb86c');
    refs.aisleLight.intensity = bright ? 11.5 : 3.2;
    refs.aisleLight.color.set(bright ? '#ffffff' : '#ffb86c');
    refs.ceilingStripMat.color.set(bright ? '#ffffff' : '#fbbf24');

    // Comic rhythmic bunk bed shake during "เตียงก็สั่น"
    const sh = W.bedShake ?? 0;
    refs.heroBunkGroup.position.x = -1.68 + Math.sin(f * 1.8) * 0.045 * sh;
    refs.heroBunkGroup.position.y = Math.abs(Math.cos(f * 1.8)) * 0.03 * sh;

    // Animated sliding bunk curtains!
    for (const c of refs.curtains) {
      let openAmt = 0;
      if (c.isHero) openAmt = W.heroCurtainOpen ?? 1;
      else if (c.isGrandma) openAmt = W.grandmaCurtainOpen ?? 0;
      else openAmt = W.allCurtainsOpen ?? 0;

      const scaleZ = Math.max(0.14, 1.0 - openAmt * 0.86);
      c.panelF.scale.z = scaleZ;
      c.panelB.scale.z = scaleZ;
      c.panelF.position.z = c.bz + 0.52 + openAmt * 0.44;
      c.panelB.position.z = c.bz - 0.52 - openAmt * 0.44;
    }

    // Chicken feast visibility & whole -> bone skeleton swap!
    refs.chickenFeast.group.visible = Boolean(W.showChicken);
    refs.chickenFeast.wholeChicken.visible = !W.chickenEaten;
    refs.chickenFeast.bones.visible = Boolean(W.chickenEaten);

    // Rooster in basket lively head-bob animation!
    refs.standingProps.roosterRig.position.y = 0.22 + Math.abs(Math.sin(f * 0.32)) * 0.05;
    refs.standingProps.roosterRig.rotation.y = Math.sin(f * 0.14) * 0.35;
  }

  // Zone 3: Pop-Up Cards gentle float & Heart Punch Pop!
  if (W.zoneX === 240) {
    refs.cardsStage.checklist.position.y = 1.9 + Math.sin(f * 0.10) * 0.04;
    refs.cardsStage.ticketGroup.position.y = 1.9 + Math.sin(f * 0.12) * 0.04;
    refs.cardsStage.ticketGroup.rotation.z = Math.sin(f * 0.07) * 0.03;
    refs.cardsStage.dictCard.position.y = 1.9 + Math.sin(f * 0.10) * 0.04;

    const hp = W.heartPunchScale ?? 0;
    refs.cardsStage.heartPunch.visible = hp > 0.01;
    refs.cardsStage.heartPunch.scale.setScalar(Math.max(0.01, hp));
  }
}
