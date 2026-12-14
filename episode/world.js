// 4-Zone V8 Hybrid World for "ตัวขาวทำไมปิ๊ดำ" (Peach & Girlfriend)
// Loads 4 Draco-compressed .glb models from ./assets/ + Procedural 3D Educational Cutaways & VFX
import * as THREE from 'three';
import { planks, tiles, wood, radial } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

// ============================================================================
// ปรับทิศหันหน้าของโมเดล .GLB ทั้ง 4 ตัวตรงนี้ (หน่วยเป็นองศา: 0, 90, -90, 180)
// ถ้าเช็กใน Contact Sheet แล้วโซฟา โต๊ะ หรือชั้นวางหันข้าง/หันหลัง ปรับแก้ตรงนี้ได้เลย
// ============================================================================
const DEG = Math.PI / 180;
const MODEL_YAW = {
  sofa:          0 * DEG,
  coffee_table:  0 * DEG,
  store_shelf:   0 * DEG,
  lotion_bottle: 0 * DEG,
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

/**
 * Floating 3D Sparkle Star Cluster (for Girlfriend's blinding-white glow & Peach's finale!)
 */
function createSparkleAura(parent, color = '#fff7c2') {
  const g = new THREE.Group();
  parent.add(g);
  const mat = new THREE.MeshBasicMaterial({ color });
  const stars = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
    m.userData.hideInNd = true;
    g.add(m);
    stars.push({ m, ang: (i / 8) * Math.PI * 2, h: 0.45 + (i % 4) * 0.36, r: 0.58 + (i % 3) * 0.14 });
  }
  const glowLight = new THREE.PointLight(color, 3.2, 6);
  glowLight.position.set(0, 1.2, 0.4);
  g.add(glowLight);
  return { group: g, stars, glowLight };
}

/**
 * Giant 3D Question Mark Prop (floats above Peach when wondering)
 */
function createQuestionMark(parent) {
  const g = new THREE.Group();
  parent.add(g);
  const mat = new THREE.MeshBasicMaterial({ color: '#ffe047' });
  addMesh(g, new THREE.TorusGeometry(0.18, 0.055, 8, 18, Math.PI * 1.45), mat, 0, 0.24, 0, 0, 0, -0.35, false);
  addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 0.20, 10), mat, 0, 0.02, 0, 0, 0, 0, false);
  addMesh(g, new THREE.SphereGeometry(0.068, 10, 8), mat, 0, -0.18, 0, 0, 0, 0, false);
  g.traverse((o) => { o.userData.hideInNd = true; });
  return g;
}

/**
 * Zone 3 Cutaway Prop A: Spinning 3D DNA Double Helix (พันธุกรรม)
 */
function createDnaHelix(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matA = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const matB = new THREE.MeshBasicMaterial({ color: '#f472b6' });
  const matRung = toonMat('#e2e8f0');

  for (let i = 0; i < 12; i++) {
    const py = (i - 5.5) * 0.22;
    const ang = i * 0.52;
    const r = 0.46;
    const x1 = Math.cos(ang) * r, z1 = Math.sin(ang) * r;
    const x2 = -x1, z2 = -z1;
    addMesh(g, new THREE.SphereGeometry(0.11, 12, 10), matA, x1, py, z1, 0, 0, 0, false);
    addMesh(g, new THREE.SphereGeometry(0.11, 12, 10), matB, x2, py, z2, 0, 0, 0, false);
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, r * 2, 8), matRung);
    rung.position.set(0, py, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -ang;
    g.add(rung);
  }
  return g;
}

/**
 * Zone 3 Cutaway Prop B: Orbiting 3D Hormone Molecule (ฮอร์โมน)
 */
function createHormoneCluster(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matCore = new THREE.MeshBasicMaterial({ color: '#c084fc' });
  const matOrb = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const matLink = toonMat('#e2e8f0');

  addMesh(g, new THREE.SphereGeometry(0.32, 16, 14), matCore, 0, 0, 0, 0, 0, 0, false);
  const dirs = [[0.78, 0.35, 0.15], [-0.75, 0.42, -0.15], [0.15, -0.78, 0.25], [-0.45, -0.58, -0.45], [0.52, -0.25, -0.62]];
  for (const [dx, dy, dz] of dirs) {
    addMesh(g, new THREE.SphereGeometry(0.17, 12, 10), matOrb, dx, dy, dz, 0, 0, 0, false);
    const v = new THREE.Vector3(dx, dy, dz);
    const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, v.length(), 8), matLink);
    bond.position.copy(v).multiplyScalar(0.5);
    bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    g.add(bond);
  }
  return g;
}

/**
 * Zone 3 Cutaway Prop C: Animated Sliding Friction Pads (การเสียดสี)
 */
function createFrictionModel(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const topPad = addMesh(g, roundedBoxGeo(1.15, 0.26, 0.65, 0.06), toonMat('#fb923c'), 0, 0.26, 0);
  const botPad = addMesh(g, roundedBoxGeo(1.15, 0.26, 0.65, 0.06), toonMat('#f97316'), 0, -0.26, 0);
  const heatGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.10, 0.68),
    new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0.85 })
  );
  heatGlow.userData.hideInNd = true;
  g.add(heatGlow);
  return { group: g, topPad, botPad, heatGlow };
}

/**
 * Zone 4 Care Prop A: Glistening 3D Water Droplet + Soap Bubbles (น้ำสะอาด / อ่อนโยน)
 */
function createWaterDroplet(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matWater = new THREE.MeshStandardMaterial({
    color: '#38bdf8', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88,
  });
  const matBubble = new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.72 });

  addMesh(g, new THREE.SphereGeometry(0.52, 20, 16), matWater, 0, -0.08, 0, 0, 0, 0, false);
  addMesh(g, new THREE.ConeGeometry(0.49, 0.88, 20), matWater, 0, 0.45, 0, 0, 0, 0, false);

  // Green check halo ring behind droplet
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.085, 10, 32),
    new THREE.MeshBasicMaterial({ color: '#22c55e' })
  );
  ring.position.set(0, 0.15, -0.35);
  ring.userData.hideInNd = true;
  g.add(ring);

  const bubbles = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.04, 12, 10), matBubble);
    b.userData.hideInNd = true;
    g.add(b);
    bubbles.push({ b, bx: (i - 2.5) * 0.34, by: -0.4 + (i % 3) * 0.4, spd: 0.018 + i * 0.004 });
  }
  return { group: g, bubbles };
}

/**
 * Bold 3D Red Cross Stamp (❌) for forbidden care items
 */
function createRedCross(parent, x, y, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  parent.add(g);
  const matRed = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  addMesh(g, roundedBoxGeo(1.15, 0.16, 0.10, 0.03), matRed, 0, 0, 0, 0, 0, Math.PI * 0.25, false);
  addMesh(g, roundedBoxGeo(1.15, 0.16, 0.10, 0.03), matRed, 0, 0, 0, 0, 0, -Math.PI * 0.25, false);
  g.traverse((o) => { o.userData.hideInNd = true; });
  return g;
}

/**
 * Zone 4 Care Prop C: Glowing 3D Medical Clinic Cross Emblem (ปรึกษาแพทย์)
 */
function createMedicalCross(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matBadge = toonMat('#f8fafc', null, { roughness: 0.3 });
  const matRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  addMesh(g, new THREE.CylinderGeometry(1.05, 1.05, 0.18, 28), matBadge, 0, 0, -0.06, Math.PI / 2, 0, 0);
  addMesh(g, roundedBoxGeo(1.18, 0.36, 0.16, 0.04), matRed, 0, 0, 0.06, 0, 0, 0, false);
  addMesh(g, roundedBoxGeo(0.36, 1.18, 0.16, 0.04), matRed, 0, 0, 0.06, 0, 0, 0, false);
  return g;
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const hemi = new THREE.HemisphereLight('#fff2df', '#5a4a3f', 0.56);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff0cf', 2.45);
  sun.position.set(8, 10, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  const ext = 14;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);

  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.65);
  fillLight.position.set(-8, 5, 10);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#1f70d8', mid: '#5ca9f5', horizon: '#b5e0ff', sunColor: '#ffe8a3', sunSize: 0.7,
  });
  const clouds = createCloudCluster(root, 6, 30, 9, -28);

  const texPlank = planks({ seed: 11, base: '#c4956a', rx: 6, ry: 6 });
  const texTile = tiles({ seed: 22, base: '#f1f5f9', accent: '#e2e8f0', rx: 8, ry: 8 });
  const texWood = wood({ seed: 33, base: '#8c5a34', rx: 2, ry: 2 });

  // Load all 4 compressed .glb models in parallel from ./assets/
  const [glbSofa, glbTable, glbShelf, glbLotion] = await Promise.all([
    loadGlbModel('./assets/sofa.glb', {
      targetLength: 2.85, rotY: MODEL_YAW.sofa,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(2.6, 0.55, 0.95, 0.08), toonMat('#60a5fa'), 0, 0.28, 0);
        addMesh(g, roundedBoxGeo(2.6, 0.72, 0.24, 0.08), toonMat('#3b82f6'), 0, 0.68, -0.36);
        return g;
      },
    }),
    loadGlbModel('./assets/coffee_table.glb', {
      targetLength: 1.55, rotY: MODEL_YAW.coffee_table,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(1.4, 0.08, 0.8, 0.03), toonMat('#925b34'), 0, 0.45, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/store_shelf.glb', {
      targetHeight: 2.35, rotY: MODEL_YAW.store_shelf,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(2.2, 2.2, 0.6, 0.05), toonMat('#cbd5e1'), 0, 1.1, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/lotion_bottle.glb', {
      targetHeight: 0.44, rotY: MODEL_YAW.lotion_bottle,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.CylinderGeometry(0.08, 0.09, 0.34, 12), toonMat('#f8fafc'), 0, 0.17, 0);
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.09, 10), toonMat('#38bdf8'), 0, 0.38, 0);
        return g;
      },
    }),
  ]);

  // Measure actual coffee_table top height so shopping bag & bottles sit cleanly on top (zero floating/clipping!)
  const tblBox = new THREE.Box3().setFromObject(glbTable);
  const TABLE_TOP_Y = Math.max(0.32, Math.min(0.75, tblBox.max.y || 0.46));

  // =========================================================================
  // ZONE 1 (x = 0): WARM COZY LIVING ROOM (Peach & Girlfriend)
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const floor1 = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), toonMat('#ffffff', texPlank));
  floor1.rotation.x = -Math.PI / 2; floor1.receiveShadow = true; z1.add(floor1);

  // Soft cozy pastel rug under living room set
  addMesh(z1, roundedBoxGeo(4.8, 0.04, 3.8, 0.02), toonMat('#fde6d2'), 0, 0.02, -0.5, 0, 0, 0, false);

  // Living room back & side walls (warm cream tones)
  addMesh(z1, new THREE.BoxGeometry(16, 6.2, 0.25), toonMat('#fef3e2'), 0, 3.1, -3.8);
  addMesh(z1, new THREE.BoxGeometry(0.25, 6.2, 14), toonMat('#fae8d0'), -5.4, 3.1, 0.5);
  addMesh(z1, new THREE.BoxGeometry(0.25, 6.2, 14), toonMat('#fae8d0'),  5.4, 3.1, 0.5);
  // Baseboard trim
  addMesh(z1, new THREE.BoxGeometry(15.8, 0.18, 0.08), toonMat('#ffffff'), 0, 0.09, -3.64);

  // Framed Pastel Painting on back wall above sofa
  addMesh(z1, roundedBoxGeo(1.65, 1.05, 0.08, 0.03), toonMat('#784c2c', texWood), 0, 2.55, -3.64);
  addMesh(z1, new THREE.PlaneGeometry(1.42, 0.84), new THREE.MeshBasicMaterial({ color: '#bae6fd' }), 0, 2.55, -3.59, 0, 0, 0, false);

  // Glowing Sunlit Window on right back wall
  addMesh(z1, roundedBoxGeo(1.55, 1.85, 0.08, 0.03), toonMat('#ffffff'), 3.1, 2.35, -3.64);
  addMesh(z1, new THREE.PlaneGeometry(1.32, 1.62), new THREE.MeshBasicMaterial({ color: '#fff8d6' }), 3.1, 2.35, -3.59, 0, 0, 0, false);

  // Potted Indoor Plant on left corner
  addMesh(z1, new THREE.CylinderGeometry(0.26, 0.20, 0.45, 12), toonMat('#d97706'), -2.7, 0.225, -2.8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    addMesh(z1, new THREE.IcosahedronGeometry(0.32, 1), toonMat('#22c55e'), -2.7 + Math.cos(a) * 0.18, 0.72 + (i % 2) * 0.22, -2.8 + Math.sin(a) * 0.18);
  }

  // Hero .GLB Props: Sofa & Coffee Table (generous 1.9m corridor between them -> ZERO clipping!)
  const sofaRig = new THREE.Group();
  sofaRig.position.set(0.0, 0, -2.35);
  sofaRig.add(glbSofa);
  z1.add(sofaRig);

  const tableRig = new THREE.Group();
  tableRig.position.set(0.0, 0, 0.55);
  tableRig.add(glbTable);
  z1.add(tableRig);

  // Overflowing Shopping Bag + 5 Cloned lotion_bottle.glb sitting right on Coffee Table!
  const creamBagGroup = new THREE.Group();
  creamBagGroup.position.set(0.0, TABLE_TOP_Y, 0.55);
  z1.add(creamBagGroup);

  // Cute pink/coral shopping bag
  addMesh(creamBagGroup, roundedBoxGeo(0.56, 0.46, 0.36, 0.04), toonMat('#fb7185'), 0, 0.23, 0);
  addMesh(creamBagGroup, new THREE.TorusGeometry(0.14, 0.02, 8, 16, Math.PI), toonMat('#ffffff'), 0, 0.46, 0.14);
  addMesh(creamBagGroup, new THREE.TorusGeometry(0.14, 0.02, 8, 16, Math.PI), toonMat('#ffffff'), 0, 0.46, -0.14);

  // Clone lotion_bottle.glb sticking out of the bag & piled beside it!
  const bagBottleCoords = [
    [-0.14, 0.26, 0.02, 0.12, 0.3],
    [ 0.12, 0.28, -0.02, -0.16, -0.4],
    [ 0.00, 0.30, 0.04, 0.05, 0.8],
    [-0.46, 0.00, 0.08, 0, 0.5],
    [ 0.46, 0.00, 0.06, 0, -0.6],
    [ 0.36, 0.00, -0.14, 0, 1.2],
  ];
  for (const [bx, by, bz, rz, ry] of bagBottleCoords) {
    const b = glbLotion.clone(true);
    b.position.set(bx, by, bz);
    b.rotation.set(0, ry, rz);
    creamBagGroup.add(b);
  }
  creamBagGroup.visible = false;

  // Sparkle Auras & Question Mark
  const gfAura = createSparkleAura(z1, '#fff8d1');
  gfAura.group.position.set(0.75, 0, -0.8);
  gfAura.group.visible = false;

  const peachAura = createSparkleAura(z1, '#e0f2fe');
  peachAura.group.position.set(-0.65, 0, -0.5);
  peachAura.group.visible = false;

  const qMark = createQuestionMark(z1);
  qMark.position.set(-0.65, 2.15, -0.7);
  qMark.visible = false;

  // =========================================================================
  // ZONE 2 (x = 60): BRIGHT COSMETICS STORE (store_shelf.glb + lotion_bottle.glb)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(60, 0, 0);
  root.add(z2);

  const floor2 = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), toonMat('#ffffff', texTile));
  floor2.rotation.x = -Math.PI / 2; floor2.receiveShadow = true; z2.add(floor2);
  addMesh(z2, new THREE.BoxGeometry(16, 6.2, 0.25), toonMat('#fce7f3'), 0, 3.1, -3.5);
  // Overhead glowing store ceiling light strips
  addMesh(z2, new THREE.BoxGeometry(5.5, 0.12, 0.45), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 4.4, -0.8, 0, 0, 0, false);

  // Two Side-by-Side Store Shelves from ./assets/store_shelf.glb
  const shelf1 = glbShelf.clone(true);
  shelf1.position.set(-1.35, 0, -2.35);
  z2.add(shelf1);
  const shelf2 = glbShelf.clone(true);
  shelf2.position.set(1.35, 0, -2.35);
  z2.add(shelf2);

  // Display Counter in foreground right (x = 1.15, z = 0.2) packed with hero lotion_bottle.glb!
  addMesh(z2, roundedBoxGeo(1.75, 0.85, 0.85, 0.05), toonMat('#ffffff'), 1.15, 0.425, 0.2);
  const heroBottles = [];
  for (let i = 0; i < 6; i++) {
    const hb = glbLotion.clone(true);
    const col = i % 3, row = Math.floor(i / 3);
    hb.position.set(0.75 + col * 0.42, 0.86, 0.02 + row * 0.34);
    hb.scale.setScalar(1.25);
    z2.add(hb);
    heroBottles.push(hb);
  }

  // =========================================================================
  // ZONE 3 (x = 120): EDUCATIONAL 3D CUTAWAY — NATURAL CAUSES
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(120, 0, 0);
  root.add(z3);

  const floor3 = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), toonMat('#0f172a'));
  floor3.rotation.x = -Math.PI / 2; floor3.receiveShadow = true; z3.add(floor3);
  const grid3 = new THREE.GridHelper(18, 18, '#38bdf8', '#1e293b');
  grid3.position.y = 0.02; grid3.userData.hideInNd = true; z3.add(grid3);

  const dnaHelix = createDnaHelix(z3, -2.2, 1.75, -0.4);
  const hormoneCluster = createHormoneCluster(z3, 0.0, 1.75, -0.4);
  const frictionModel = createFrictionModel(z3, 2.2, 1.75, -0.4);

  // =========================================================================
  // ZONE 4 (x = 180): MEDICAL CARE CUTAWAY — DO's, DON'Ts & DOCTOR WARNING
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(180, 0, 0);
  root.add(z4);

  const floor4 = new THREE.Mesh(new THREE.PlaneGeometry(28, 24), toonMat('#e2e8f0'));
  floor4.rotation.x = -Math.PI / 2; floor4.receiveShadow = true; z4.add(floor4);
  addMesh(z4, new THREE.BoxGeometry(26, 7.5, 0.25), toonMat('#f8fafc'), 0, 3.75, -4.2);

  // Stage A (x = -3.2): Gentle Water Care
  const waterDrop = createWaterDroplet(z4, -3.2, 1.65, -0.4);

  // Stage B (x = 0.0): DON'T Scrub / Bleach / Perfume
  // 1) Rough Scrub Brush (left of Stage B: x = -0.75)
  const scrubGroup = new THREE.Group();
  scrubGroup.position.set(-0.75, 1.55, -0.4);
  z4.add(scrubGroup);
  addMesh(scrubGroup, roundedBoxGeo(0.76, 0.22, 0.36, 0.05), toonMat('#a16207'), 0, 0.14, 0);
  addMesh(scrubGroup, roundedBoxGeo(0.72, 0.22, 0.32, 0.03), toonMat('#fde047'), 0, -0.08, 0);
  const crossScrub = createRedCross(z4, -0.75, 1.55, 0.15, 0.85);

  // 2) Bleaching Cream (lotion_bottle.glb) & Perfume Spray (right of Stage B: x = +0.75)
  const badChemGroup = new THREE.Group();
  badChemGroup.position.set(0.75, 1.25, -0.4);
  z4.add(badChemGroup);
  const badLotion = glbLotion.clone(true);
  badLotion.scale.setScalar(1.9);
  badLotion.position.set(-0.28, 0, 0);
  badChemGroup.add(badLotion);
  // Perfume glass bottle
  addMesh(badChemGroup, roundedBoxGeo(0.42, 0.56, 0.26, 0.06), toonMat('#c084fc', null, { roughness: 0.15 }), 0.34, 0.28, 0);
  addMesh(badChemGroup, new THREE.CylinderGeometry(0.08, 0.08, 0.18, 12), toonMat('#facc15', null, { metalness: 0.6 }), 0.34, 0.65, 0);
  const crossChem = createRedCross(z4, 0.75, 1.62, 0.18, 0.92);

  // Stage C (x = +3.8): Medical Doctor Cross Warning
  const medCross = createMedicalCross(z4, 3.8, 1.75, -0.4);

  // =========================================================================
  // VFX SYSTEM (Sparkles, Store Dust & Finale Cash!)
  // =========================================================================
  const vfx = new VfxSystem(scene);
  // Shimmering white sparkles around Girlfriend during opening glow
  vfx.addLoop('dust', [0.75, 0.5, -0.8], { count: 28, spread: [2.0, 2.2, 1.4], color: '#ffffff', activeRange: [130, 265] });
  // Cash fluttering when Peach realizes he can spend the money on himself!
  vfx.addLoop('cash', [-0.6, 0.7, -0.4], { count: 32, spread: [3.2, 3.0, 2.2], color: '#4ade80', activeRange: [2375, 2560] });
  // Finale sparkles around Peach!
  vfx.addLoop('dust', [-0.65, 0.5, -0.5], { count: 30, spread: [2.2, 2.4, 1.4], color: '#ffe047', activeRange: [2550, 2614] });
  // Subtle burst when Red X stamps onto forbidden products
  vfx.addBurst('sparks', 1640, [179.25, 1.55, 0.2], { duration: 28, count: 18, scale: 0.75, color: '#ff3b30' });
  vfx.addBurst('sparks', 1730, [180.75, 1.62, 0.2], { duration: 28, count: 18, scale: 0.75, color: '#ff3b30' });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    creamBagGroup, gfAura, peachAura, qMark, heroBottles,
    dnaHelix, hormoneCluster, frictionModel,
    waterDrop, crossScrub, crossChem, medCross,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f, 0);
  refs.vfx.update(f);

  // Living Room Dynamic Props
  refs.creamBagGroup.visible = Boolean(W.showBag);
  refs.qMark.visible = Boolean(W.showQMark);
  if (W.showQMark) {
    refs.qMark.position.y = 2.15 + Math.sin(f * 0.22) * 0.08;
    refs.qMark.rotation.y = Math.sin(f * 0.08) * 0.45;
  }

  // Girlfriend & Peach Sparkle Auras
  refs.gfAura.group.visible = Boolean(W.showGfAura);
  if (W.showGfAura) {
    for (const s of refs.gfAura.stars) {
      const a = s.ang + f * 0.06;
      s.m.position.set(Math.cos(a) * s.r, s.h + Math.sin(f * 0.14 + s.ang) * 0.12, Math.sin(a) * s.r * 0.4);
      s.m.rotation.set(f * 0.08, f * 0.1, 0);
      s.m.scale.setScalar(0.85 + Math.sin(f * 0.25 + s.ang) * 0.35);
    }
  }

  refs.peachAura.group.visible = Boolean(W.showPeachAura);
  if (W.showPeachAura) {
    for (const s of refs.peachAura.stars) {
      const a = s.ang - f * 0.08;
      s.m.position.set(Math.cos(a) * s.r, s.h + Math.cos(f * 0.18 + s.ang) * 0.14, Math.sin(a) * s.r * 0.4);
      s.m.rotation.set(f * 0.1, f * 0.12, 0);
    }
  }

  // Store Lotion Bottles gentle bobbing showcase
  if (W.inStore) {
    refs.heroBottles.forEach((b, i) => {
      b.position.y = 0.86 + Math.abs(Math.sin(f * 0.14 + i * 0.7)) * 0.06;
    });
  }

  // Zone 3 Cutaway Animations (DNA, Hormones, Friction)
  if (W.inCauses) {
    refs.dnaHelix.rotation.y = f * 0.05;
    refs.hormoneCluster.rotation.y = f * 0.04;
    refs.hormoneCluster.rotation.x = Math.sin(f * 0.04) * 0.3;
    const rub = Math.sin(f * 0.38) * 0.24;
    refs.frictionModel.topPad.position.x = rub;
    refs.frictionModel.botPad.position.x = -rub;
    refs.frictionModel.heatGlow.material.opacity = 0.45 + Math.abs(Math.cos(f * 0.38)) * 0.50;
  }

  // Zone 4 Care Animations (Water Droplet, Stamped Red Crosses, Pulsing Medical Cross)
  if (W.inCare) {
    refs.waterDrop.group.rotation.y = f * 0.03;
    for (const it of refs.waterDrop.bubbles) {
      const y = (((it.by + f * it.spd) + 0.6) % 1.8) - 0.6;
      it.b.position.set(it.bx + Math.sin(f * 0.08 + it.bx) * 0.08, y, 0.2);
    }
    const sc1 = W.cross1Scale ?? 0;
    refs.crossScrub.visible = sc1 > 0.01;
    refs.crossScrub.scale.setScalar(0.85 * Math.max(0.01, sc1));

    const sc2 = W.cross2Scale ?? 0;
    refs.crossChem.visible = sc2 > 0.01;
    refs.crossChem.scale.setScalar(0.92 * Math.max(0.01, sc2));

    refs.medCross.scale.setScalar(0.94 + Math.sin(f * 0.2) * 0.08);
    refs.medCross.rotation.y = Math.sin(f * 0.05) * 0.22;
  }
}
