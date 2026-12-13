// 3-Zone V8 Hybrid World for "Target Fixation — The Lone Tree"
// Loads your 5 Draco-compressed .glb assets from ./assets/ + Procedural Mechanics & VFX
import * as THREE from 'three';
import { stone, grass, wood } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createDetailedCar, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

// ============================================================================
// ปรับทิศหน้าโมเดล .GLB ตรงนี้ (หน่วยเป็นองศา: 0, 90, -90, 180)
// ถ้ารถหันข้างหรือหันหลังใน Contact Sheet ให้ลองเปลี่ยนค่าเหล่านี้ได้เลย
// ============================================================================
const DEG = Math.PI / 180;
const MODEL_YAW = {
  lone_tree:   0 * DEG,
  sheriff_car: 0 * DEG,
  tow_truck:   0 * DEG,
  sedan_car:   0 * DEG,
  lawn_chair:  0 * DEG,
};

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Giant Flashing LED Warning Arrow Sign bolted onto the lone tree
 */
function createFlashingArrowSign(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const matBoard = toonMat('#111827', null, { roughness: 0.5 });
  const matYellow = toonMat('#facc15', null, { roughness: 0.35 });
  const matPole = toonMat('#475569', null, { metalness: 0.5 });

  // Support bracket & sign board
  addMesh(g, roundedBoxGeo(2.35, 1.05, 0.14, 0.06), matBoard, 0, 0, 0);
  addMesh(g, roundedBoxGeo(2.20, 0.90, 0.16, 0.05), matYellow, 0, 0, 0.01);
  // Black border frame
  addMesh(g, roundedBoxGeo(1.98, 0.68, 0.17, 0.04), matBoard, 0, 0, 0.015);
  // Mounting clamp to tree trunk
  addMesh(g, new THREE.BoxGeometry(0.18, 0.22, 0.45), matPole, 0, 0, -0.22);

  // Flashing LED Bulbs arranged as a bold arrow pointing RIGHT (toward tree / warning)
  const bulbs = [];
  const bulbPts = [
    [-0.78, 0], [-0.46, 0], [-0.14, 0], [0.18, 0], [0.50, 0], [0.76, 0],
    [0.44, 0.22], [0.22, 0.34], [0.44, -0.22], [0.22, -0.34],
  ];
  for (let i = 0; i < bulbPts.length; i++) {
    const matOn = new THREE.MeshBasicMaterial({ color: '#ffe047' });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), matOn);
    m.position.set(bulbPts[i][0], bulbPts[i][1], 0.13);
    g.add(m);
    bulbs.push({ mesh: m, mat: matOn, idx: i });
  }
  return { group: g, bulbs };
}

/**
 * Tree Stump sitting directly beneath the lone tree (revealed once tree is chopped!)
 */
function createTreeStump(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matBark = toonMat('#5c3a21', null, { roughness: 0.92 });
  const matCut = toonMat('#deb887', null, { roughness: 0.78 });
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.52, 0.72, 12), matBark, 0, 0.36, 0);
  addMesh(g, new THREE.CylinderGeometry(0.34, 0.34, 0.04, 12), matCut, 0, 0.72, 0);
  // Subtle wood ring on top
  addMesh(g, new THREE.TorusGeometry(0.18, 0.018, 6, 16), matBark, 0, 0.745, 0, Math.PI / 2, 0, 0);
  return g;
}

/**
 * Zone 2: First-Person POV Car Dashboard + Turning Steering Wheel + Speedometer
 */
function createPovCockpit(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const matDash = toonMat('#18181b', null, { roughness: 0.65 });
  const matTrim = toonMat('#3f3f46', null, { roughness: 0.45, metalness: 0.3 });
  const matWheel = toonMat('#09090b', null, { roughness: 0.4 });
  const matSkin = toonMat('#f6cfa9', null, { roughness: 0.7 });
  const matSleeve = toonMat('#b48a4e', null, { roughness: 0.8 });

  // Windshield A-pillars framing the 9:16 POV shot
  addMesh(g, roundedBoxGeo(0.16, 1.9, 0.16, 0.03), matDash, -0.95, 1.25, -0.65, 0.25, 0, -0.08);
  addMesh(g, roundedBoxGeo(0.16, 1.9, 0.16, 0.03), matDash, 0.95, 1.25, -0.65, 0.25, 0, 0.08);
  addMesh(g, roundedBoxGeo(2.1, 0.22, 0.25, 0.04), matDash, 0, 2.08, -0.45);

  // Dashboard + Hood visible through windshield
  addMesh(g, roundedBoxGeo(2.15, 0.55, 0.75, 0.08), matDash, 0, 0.52, -0.78);
  addMesh(g, roundedBoxGeo(1.85, 0.12, 1.65, 0.05), toonMat('#1e293b', null, { roughness: 0.35 }), 0, 0.48, -1.85);

  // Speedometer cluster (glowing green/yellow dial showing ~20 km/h)
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 256; dialCanvas.height = 128;
  const dctx = dialCanvas.getContext('2d');
  dctx.fillStyle = '#090d16'; dctx.fillRect(0, 0, 256, 128);
  dctx.strokeStyle = '#38bdf8'; dctx.lineWidth = 6; dctx.beginPath(); dctx.arc(128, 92, 68, Math.PI, 0); dctx.stroke();
  dctx.fillStyle = '#4ade80'; dctx.font = '800 36px "Kanit", sans-serif'; dctx.textAlign = 'center';
  dctx.fillText('20 km/h', 128, 98);
  const dialTex = new THREE.CanvasTexture(dialCanvas);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  const dialMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.26), new THREE.MeshBasicMaterial({ map: dialTex }));
  dialMesh.position.set(0, 0.82, -0.58);
  g.add(dialMesh);

  // Steering Wheel Group + Two Hands Gripping at 10-and-2!
  const wheel = new THREE.Group();
  wheel.position.set(0, 0.62, -0.42);
  wheel.rotation.x = -0.25;
  g.add(wheel);

  addMesh(wheel, new THREE.TorusGeometry(0.32, 0.042, 12, 28), matWheel, 0, 0, 0);
  addMesh(wheel, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), matTrim, 0, 0, 0, Math.PI / 2, 0, 0);
  addMesh(wheel, new THREE.BoxGeometry(0.58, 0.055, 0.04), matTrim, 0, -0.02, 0);
  addMesh(wheel, new THREE.BoxGeometry(0.055, 0.30, 0.04), matTrim, 0, -0.15, 0);

  // Left & Right gripping hands (rotate WITH the steering wheel!)
  for (const dir of [-1, 1]) {
    addMesh(wheel, new THREE.SphereGeometry(0.075, 12, 10), matSkin, dir * 0.27, 0.14, 0.03);
    addMesh(wheel, new THREE.CylinderGeometry(0.055, 0.065, 0.42, 10), matSleeve, dir * 0.34, -0.08, 0.16, 0.6, 0, dir * 0.28);
  }

  return { group: g, wheel };
}

/**
 * Zone 3: Dramatic Glowing Lighthouse (for "เด่นเด้งออกมาเหมือนประภาคาร")
 */
function createLighthouse(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matWhite = toonMat('#f8fafc');
  const matRed = toonMat('#dc2626');
  const matDark = toonMat('#1e293b');
  const matGlow = new THREE.MeshBasicMaterial({ color: '#fff3a0' });

  // Striped tapered tower
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const rBot = 1.35 - i * 0.12;
    const rTop = 1.35 - (i + 1) * 0.12;
    addMesh(g, new THREE.CylinderGeometry(rTop, rBot, 1.25, 18), i % 2 === 0 ? matWhite : matRed, 0, 0.625 + i * 1.25, 0);
  }
  const topY = bands * 1.25;
  addMesh(g, new THREE.CylinderGeometry(0.95, 0.95, 0.18, 18), matDark, 0, topY + 0.09, 0);
  addMesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.95, 16), matGlow, 0, topY + 0.64, 0);
  addMesh(g, new THREE.ConeGeometry(0.88, 0.72, 16), matRed, 0, topY + 1.46, 0);

  // Rotating volumetric lighthouse beams
  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, topY + 0.64, 0);
  g.add(beamPivot);
  const beamGeo = new THREE.ConeGeometry(1.6, 14, 18, 1, true);
  beamGeo.rotateZ(-Math.PI / 2);
  beamGeo.translate(7, 0, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffe57f', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const b1 = new THREE.Mesh(beamGeo, beamMat); b1.userData.hideInNd = true; beamPivot.add(b1);
  const b2 = new THREE.Mesh(beamGeo, beamMat); b2.rotation.y = Math.PI; b2.userData.hideInNd = true; beamPivot.add(b2);

  return { group: g, beamPivot };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Lights
  const hemi = new THREE.HemisphereLight('#a8d8ff', '#4b553a', 0.50);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff0c8', 2.75);
  sun.position.set(14, 11, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 75;
  const ext = 20;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  const sky = createSkyDome(scene, { top: '#1862d6', horizon: '#b9e2ff', sunColor: '#ffe49e', sunSize: 1.05 });
  const clouds = createCloudCluster(root, 12, 55, 14, -26);

  // Painted Textures
  const texGrass = grass({ seed: 71, rx: 22, ry: 22 });
  const texAsphalt = stone({ seed: 81, base: '#374151', rx: 4, ry: 28 });
  const matField = toonMat('#c5d696', texGrass);
  const matRoad = toonMat('#4b5563', texAsphalt);
  const matLineY = toonMat('#facc15');
  const matLineW = toonMat('#f8fafc');

  // =========================================================================
  // ZONE 1 (x = 0): ENDLESS STRAIGHT HIGHWAY & THE LONE TREE
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  // Vast flat open plains (completely empty except for the ONE tree!)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 180), matField);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; z1.add(ground);

  // Dead-straight 2-lane highway running along Z axis (-85 to +85)
  addMesh(z1, new THREE.BoxGeometry(6.2, 0.06, 170), matRoad, 0, 0.03, 0);
  // White side shoulder lines
  addMesh(z1, new THREE.BoxGeometry(0.14, 0.07, 170), matLineW, -2.85, 0.032, 0);
  addMesh(z1, new THREE.BoxGeometry(0.14, 0.07, 170), matLineW, 2.85, 0.032, 0);
  // Dashed yellow center lines
  for (let z = -76; z <= 76; z += 4.8) {
    addMesh(z1, new THREE.BoxGeometry(0.16, 0.07, 2.2), matLineY, 0, 0.032, z);
  }
  // Subtle gravel shoulders
  addMesh(z1, new THREE.BoxGeometry(1.4, 0.04, 170), toonMat('#a89b84'), -3.8, 0.02, 0);
  addMesh(z1, new THREE.BoxGeometry(1.4, 0.04, 170), toonMat('#a89b84'), 3.8, 0.02, 0);

  // Load all 5 compressed .glb models in parallel from ./assets/
  const [glbTree, glbSheriff, glbTow, glbSedan, glbChair] = await Promise.all([
    loadGlbModel('./assets/lone_tree.glb', {
      targetHeight: 6.2, rotY: MODEL_YAW.lone_tree,
      fallback: () => createOrganicTree(new THREE.Group(), 0, 0, { scale: 1.85 }),
    }),
    loadGlbModel('./assets/sheriff_car.glb', {
      targetLength: 4.5, rotY: MODEL_YAW.sheriff_car,
      fallback: () => createDetailedCar(new THREE.Group(), { color: '#1e293b' }).group,
    }),
    loadGlbModel('./assets/tow_truck.glb', {
      targetLength: 5.6, rotY: MODEL_YAW.tow_truck,
      fallback: () => createDetailedCar(new THREE.Group(), { color: '#f97316' }).group,
    }),
    loadGlbModel('./assets/sedan_car.glb', {
      targetLength: 4.3, rotY: MODEL_YAW.sedan_car,
      fallback: () => createDetailedCar(new THREE.Group(), { color: '#dc2626' }).group,
    }),
    loadGlbModel('./assets/lawn_chair.glb', {
      targetHeight: 1.05, rotY: MODEL_YAW.lawn_chair,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(0.75, 0.45, 0.75, 0.04), toonMat('#0ea5e9'), 0, 0.35, 0);
        return g;
      },
    }),
  ]);

  // --- HERO 1: LONE TREE + STUMP + GIANT FLASHING ARROW (Right roadside: x = 4.1, z = 0.0) ---
  const TREE_POS = [4.1, 0, 0.0];
  const stump = createTreeStump(z1, TREE_POS[0], TREE_POS[2]);
  stump.visible = true; // stays behind when tree topples!

  const treePivot = new THREE.Group();
  treePivot.position.set(TREE_POS[0], 0.45, TREE_POS[2]);
  z1.add(treePivot);
  glbTree.position.set(0, -0.45, 0);
  treePivot.add(glbTree);

  // Giant Flashing Arrow bolted onto tree trunk facing approaching traffic (+Z)
  const arrowSign = createFlashingArrowSign(treePivot);
  arrowSign.group.position.set(-0.2, 2.35, 0.75);
  arrowSign.group.visible = false;

  // --- HERO 2: CIVILIAN SEDAN CAR RIG ---
  const sedanRig = new THREE.Group();
  sedanRig.add(glbSedan);
  z1.add(sedanRig);

  // --- HERO 3: SHERIFF CRUISER RIG ---
  const sheriffRig = new THREE.Group();
  sheriffRig.add(glbSheriff);
  // Subtle red/blue police roof lightbar glow overlay (pulses with Bloom!)
  const sRed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }));
  sRed.position.set(-0.32, 1.62, 0.0); sheriffRig.add(sRed);
  const sBlue = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  sBlue.position.set(0.32, 1.62, 0.0); sheriffRig.add(sBlue);
  z1.add(sheriffRig);

  // --- HERO 4: TOW TRUCK & LAWN CHAIR (Parked on left shoulder: x = -5.4, z = 4.8) ---
  const towRig = new THREE.Group();
  towRig.position.set(-5.6, 0, 5.2);
  towRig.rotation.y = 0.45;
  towRig.add(glbTow);
  z1.add(towRig);

  const chairRig = new THREE.Group();
  chairRig.position.set(-4.3, 0, 2.5);
  chairRig.rotation.y = 1.1;
  chairRig.add(glbChair);
  z1.add(chairRig);

  // --- TARGET FIXATION LASER LINES (Glowing red sightlines locking driver -> tree/stump!) ---
  const laserMat = new THREE.MeshBasicMaterial({
    color: '#ff2a2a', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const laserLine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), laserMat);
  laserLine.userData.hideInNd = true;
  laserLine.visible = false;
  z1.add(laserLine);

  // Pulsing Red Target Reticle Ring around tree / stump
  const reticle = new THREE.Group();
  reticle.position.set(TREE_POS[0], 2.2, TREE_POS[2] + 0.5);
  const rMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a', side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const r1 = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.02, 28), rMat); r1.userData.hideInNd = true; reticle.add(r1);
  const r2 = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 24), rMat); r2.userData.hideInNd = true; reticle.add(r2);
  reticle.visible = false;
  z1.add(reticle);

  // =========================================================================
  // ZONE 2 (x = 0, attached to moving camera rig): POV COCKPIT STAGE
  // =========================================================================
  const povRig = createPovCockpit(z1);
  povRig.group.visible = false;

  // =========================================================================
  // ZONE 3 (x = 90): DRAMATIC LIGHTHOUSE METAPHOR STAGE (Shot 23)
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(90, 0, 0);
  root.add(z3);

  const darkPlain = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), toonMat('#111827'));
  darkPlain.rotation.x = -Math.PI / 2; darkPlain.receiveShadow = true; z3.add(darkPlain);
  const lighthouse = createLighthouse(z3, 0, -4.5);

  // =========================================================================
  // VFX SYSTEM (Deterministic Crashes, Wood Chips, Smoke & Flying Cash!)
  // =========================================================================
  const vfx = new VfxSystem(scene);
  // Hook crash sparks & smoke (F 145)
  vfx.addBurst('sparks', 145, [3.2, 1.1, 1.2], { duration: 42, count: 28, scale: 1.0 });
  vfx.addBurst('smoke',  148, [3.2, 1.1, 1.2], { duration: 60, count: 18, scale: 1.1 });
  // Weekly crash (F 495)
  vfx.addBurst('sparks', 495, [3.2, 1.1, 1.2], { duration: 40, count: 26, scale: 1.0 });
  vfx.addBurst('smoke',  498, [3.2, 1.1, 1.2], { duration: 55, count: 18, scale: 1.1 });
  // Double crash pile-up (F 795)
  vfx.addBurst('explosion', 795, [3.2, 1.2, 1.2], { duration: 46, count: 26, scale: 0.95 });
  vfx.addLoop('smokeStream', [3.2, 1.1, 1.2], { count: 22, spread: [1.5, 2.6, 1.4], color: '#cbd5e1', activeRange: [796, 940] });
  // Cash fluttering around Tow Truck Driver (F 964–1056)
  vfx.addLoop('cash', [-4.3, 0.8, 2.6], { count: 32, spread: [3.4, 3.2, 2.6], color: '#4ade80', activeRange: [950, 1060] });
  // Sheriff crash #1 into tree (F 1380)
  vfx.addBurst('sparks', 1380, [3.2, 1.1, 1.2], { duration: 44, count: 30, scale: 1.1 });
  vfx.addBurst('smoke',  1384, [3.2, 1.1, 1.2], { duration: 70, count: 22, scale: 1.15 });
  // Wood chips flying on Sheriff axe chops! (F 1510, 1545, 1575)
  vfx.addBurst('debris', 1510, [3.9, 1.0, 0.2], { duration: 30, count: 18, scale: 0.85, color: '#a16207' });
  vfx.addBurst('debris', 1545, [3.9, 1.0, 0.2], { duration: 30, count: 22, scale: 0.9, color: '#a16207' });
  vfx.addBurst('debris', 1575, [3.9, 1.0, 0.2], { duration: 35, count: 28, scale: 1.0, color: '#854d0e' });
  // Dust cloud when tree hits the ground! (F 1645)
  vfx.addBurst('smoke',  1645, [7.2, 0.5, 0.0], { duration: 60, count: 26, scale: 1.35, color: '#d6ccb8' });
  // Sheriff crash #2 into STUMP! (F 1995)
  vfx.addBurst('sparks', 1995, [3.3, 0.7, 0.9], { duration: 45, count: 30, scale: 1.0 });
  vfx.addBurst('smoke',  1998, [3.3, 0.7, 0.9], { duration: 65, count: 22, scale: 1.1 });
  // Spotlight GodRay on lone tree during Target Fixation reveal
  vfx.addGodRay([TREE_POS[0], 4.2, TREE_POS[2]], {
    radiusTop: 0.6, radiusBot: 2.3, height: 8.4, color: '#ffe57f', opacity: 0.30, rotZ: 0.08, activeRange: [2126, 2672],
  });

  return {
    hemi, sun, sky, clouds, vfx,
    treePivot, stump, arrowSign, sedanRig, sheriffRig, sRed, sBlue,
    towRig, chairRig, povRig, laserLine, reticle, lighthouse, TREE_POS,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f);
  refs.vfx.update(f);

  // Tree standing vs chopped & fallen onto right grass field
  const fall = W.treeFall || 0;
  refs.treePivot.rotation.z = -fall * (Math.PI * 0.48); // falls rightwards (+X) away from road!
  refs.treePivot.visible = !W.hideTree;

  // Giant Flashing Arrow LED Chase Animation
  refs.arrowSign.group.visible = Boolean(W.showArrow);
  if (W.showArrow) {
    const flashOn = Math.floor(f / 6) % 2 === 0;
    const chase = Math.floor(f / 3) % 6;
    for (const b of refs.arrowSign.bulbs) {
      const lit = flashOn || b.idx === chase;
      b.mat.color.set(lit ? '#ffe047' : '#78350f');
      b.mesh.scale.setScalar(lit ? 1.18 : 0.75);
    }
  }

  // Vehicles visibility & poses
  refs.sedanRig.visible = Boolean(W.sedan);
  if (W.sedan) {
    refs.sedanRig.position.set(W.sedan.x, W.sedan.y || 0, W.sedan.z);
    refs.sedanRig.rotation.set(W.sedan.rx || 0, W.sedan.ry || 0, W.sedan.rz || 0);
  }

  refs.sheriffRig.visible = Boolean(W.sheriff);
  if (W.sheriff) {
    refs.sheriffRig.position.set(W.sheriff.x, W.sheriff.y || 0, W.sheriff.z);
    refs.sheriffRig.rotation.set(W.sheriff.rx || 0, W.sheriff.ry || 0, W.sheriff.rz || 0);
    const sirenAlt = Math.floor(f / 5) % 2 === 0;
    refs.sRed.visible = sirenAlt;
    refs.sBlue.visible = !sirenAlt;
  }

  refs.towRig.visible = Boolean(W.showTow);
  refs.chairRig.visible = Boolean(W.showChair);

  // POV Cockpit & Steering Wheel Rig
  refs.povRig.group.visible = Boolean(W.pov);
  if (W.pov) {
    refs.povRig.group.position.set(W.pov.x, W.pov.y, W.pov.z);
    refs.povRig.group.rotation.y = W.pov.ry || 0;
    refs.povRig.wheel.rotation.z = -(W.pov.steer || 0); // steers clockwise toward right-side tree!
  }

  // Target Fixation Laser & Pulsing Reticle
  refs.reticle.visible = Boolean(W.showReticle);
  if (W.showReticle) {
    refs.reticle.position.set(refs.TREE_POS[0], W.reticleY ?? 2.2, refs.TREE_POS[2] + 0.55);
    refs.reticle.rotation.z = f * 0.05;
    refs.reticle.scale.setScalar(0.92 + Math.sin(f * 0.35) * 0.14);
  }

  refs.laserLine.visible = Boolean(W.laserFrom);
  if (W.laserFrom) {
    const a = new THREE.Vector3(...W.laserFrom);
    const b = new THREE.Vector3(refs.TREE_POS[0], W.reticleY ?? 2.2, refs.TREE_POS[2]);
    const len = a.distanceTo(b);
    refs.laserLine.position.copy(a).lerp(b, 0.5);
    refs.laserLine.scale.set(1, len, 1);
    refs.laserLine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  }

  // Lighthouse spinning beam
  if (W.inLighthouse) {
    refs.lighthouse.beamPivot.rotation.y = f * 0.055;
  }
}
