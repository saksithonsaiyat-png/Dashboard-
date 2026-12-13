// 3-Zone V8 Hybrid World for "Target Fixation — The Lone Tree"
// Upgraded Sky/Clouds/Sun/Shadows + Rolling Horizon Hills + Fixed Camera-Locked POV Cockpit
import * as THREE from 'three';
import { stone, grass, radial } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createDetailedCar, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

const DEG = Math.PI / 180;
const MODEL_YAW = {
  lone_tree:   0 * DEG,
  sheriff_car: 0 * DEG,
  tow_truck:   0 * DEG,
  sedan_car:   0 * DEG,
  lawn_chair:  0 * DEG,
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
 * Giant Flashing LED Warning Arrow Sign bolted onto the lone tree
 */
function createFlashingArrowSign(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const matBoard = toonMat('#111827', null, { roughness: 0.5 });
  const matYellow = toonMat('#facc15', null, { roughness: 0.35 });
  const matPole = toonMat('#475569', null, { metalness: 0.5 });

  addMesh(g, roundedBoxGeo(2.35, 1.05, 0.14, 0.06), matBoard, 0, 0, 0);
  addMesh(g, roundedBoxGeo(2.20, 0.90, 0.16, 0.05), matYellow, 0, 0, 0.01);
  addMesh(g, roundedBoxGeo(1.98, 0.68, 0.17, 0.04), matBoard, 0, 0, 0.015);
  addMesh(g, new THREE.BoxGeometry(0.18, 0.22, 0.45), matPole, 0, 0, -0.22);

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
 * Slimmer realistic Tree Stump tucked cleanly beneath the trunk (revealed once chopped!)
 */
function createTreeStump(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matBark = toonMat('#4a2e1a', null, { roughness: 0.94 });
  const matCut = toonMat('#deb887', null, { roughness: 0.78 });
  addMesh(g, new THREE.CylinderGeometry(0.24, 0.35, 0.62, 12), matBark, 0, 0.31, 0);
  addMesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.04, 12), matCut, 0, 0.62, 0);
  addMesh(g, new THREE.TorusGeometry(0.13, 0.015, 6, 14), matBark, 0, 0.642, 0, Math.PI / 2, 0, 0);
  return g;
}

/**
 * Distant Rolling Horizon Hills — eliminates harsh flat horizon line and adds depth!
 */
function createHorizonHills(parent) {
  const g = new THREE.Group();
  parent.add(g);
  const colors = ['#557a4a', '#4a6e44', '#638754', '#4e7348'];
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const dist = 76 + (i % 3) * 8;
    const hx = Math.sin(ang) * dist;
    const hz = Math.cos(ang) * dist - 10;
    // Keep road corridor completely open!
    if (Math.abs(hx) < 9.5) continue;
    const rad = 14 + (i % 4) * 5;
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      toonMat(colors[i % colors.length], null, { roughness: 0.95 })
    );
    hill.position.set(hx, -0.4, hz);
    hill.scale.set(1.5, 0.26 + (i % 3) * 0.09, 1.15);
    hill.receiveShadow = true;
    g.add(hill);
  }
  return g;
}

/**
 * Fixed Camera-Locked POV Cockpit (lower 35% steering wheel + hands + speedometer;
 * top 65% crystal clear windshield view of the highway and lone tree!).
 */
function createPovCockpit(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const matDash = toonMat('#18181b', null, { roughness: 0.65 });
  const matTrim = toonMat('#52525b', null, { roughness: 0.4, metalness: 0.35 });
  const matWheel = toonMat('#09090b', null, { roughness: 0.45 });
  const matSkin = toonMat('#f6cfa9', null, { roughness: 0.7 });
  const matSleeve = toonMat('#b48a4e', null, { roughness: 0.8 });

  // Windshield left/right A-pillars + top visor framing the 9:16 screen edges
  addMesh(g, new THREE.BoxGeometry(0.055, 0.95, 0.06), matDash, -0.27, 0.05, -0.92, 0, 0, -0.06, false);
  addMesh(g, new THREE.BoxGeometry(0.055, 0.95, 0.06), matDash,  0.27, 0.05, -0.92, 0, 0,  0.06, false);
  addMesh(g, new THREE.BoxGeometry(0.62, 0.08, 0.08), matDash, 0, 0.43, -0.92, 0, 0, 0, false);

  // Low Dashboard (sits cleanly below y = -0.30 so it NEVER blocks the road!)
  addMesh(g, roundedBoxGeo(0.82, 0.18, 0.42, 0.03), matDash, 0, -0.39, -1.04, 0, 0, 0, false);
  // Subtle hood peeking below windshield
  addMesh(g, roundedBoxGeo(0.76, 0.05, 0.88, 0.02), toonMat('#1e293b', null, { roughness: 0.35 }), 0, -0.43, -1.62, 0, 0, 0, false);

  // Glowing Speedometer Gauge (20 km/h) cleanly visible above steering column
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 256; dialCanvas.height = 128;
  const dctx = dialCanvas.getContext('2d');
  dctx.fillStyle = '#090d16'; dctx.fillRect(0, 0, 256, 128);
  dctx.strokeStyle = '#38bdf8'; dctx.lineWidth = 8; dctx.beginPath(); dctx.arc(128, 92, 66, Math.PI, 0); dctx.stroke();
  dctx.fillStyle = '#4ade80'; dctx.font = '800 42px "Kanit", sans-serif'; dctx.textAlign = 'center';
  dctx.fillText('20 km/h', 128, 96);
  const dialTex = new THREE.CanvasTexture(dialCanvas);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  const dialMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.10), new THREE.MeshBasicMaterial({ map: dialTex }));
  dialMesh.position.set(0, -0.255, -0.96);
  g.add(dialMesh);

  // Steering Wheel + Two Gripping Hands (lower center: y = -0.25, z = -0.76)
  const wheel = new THREE.Group();
  wheel.position.set(0, -0.25, -0.76);
  wheel.rotation.x = -0.18;
  g.add(wheel);

  addMesh(wheel, new THREE.TorusGeometry(0.155, 0.021, 10, 26), matWheel, 0, 0, 0, 0, 0, 0, false);
  addMesh(wheel, new THREE.CylinderGeometry(0.052, 0.052, 0.028, 14), matTrim, 0, 0, 0, Math.PI / 2, 0, 0, false);
  addMesh(wheel, new THREE.BoxGeometry(0.28, 0.026, 0.018), matTrim, 0, -0.01, 0, 0, 0, 0, false);
  addMesh(wheel, new THREE.BoxGeometry(0.026, 0.14, 0.018), matTrim, 0, -0.075, 0, 0, 0, 0, false);

  for (const dir of [-1, 1]) {
    addMesh(wheel, new THREE.SphereGeometry(0.036, 10, 8), matSkin, dir * 0.135, 0.068, 0.016, 0, 0, 0, false);
    addMesh(wheel, new THREE.CylinderGeometry(0.026, 0.032, 0.22, 8), matSleeve, dir * 0.175, -0.05, 0.09, 0.65, 0, dir * 0.28, false);
  }

  return { group: g, wheel };
}

/**
 * Zone 3: Dramatic Glowing Lighthouse (Shot 25)
 */
function createLighthouse(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matWhite = toonMat('#f8fafc');
  const matRed = toonMat('#dc2626');
  const matDark = toonMat('#1e293b');
  const matGlow = new THREE.MeshBasicMaterial({ color: '#fff3a0' });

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

  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, topY + 0.64, 0);
  g.add(beamPivot);
  const beamGeo = new THREE.ConeGeometry(1.6, 14, 18, 1, true);
  beamGeo.rotateZ(-Math.PI / 2);
  beamGeo.translate(7, 0, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffe57f', transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const b1 = new THREE.Mesh(beamGeo, beamMat); b1.userData.hideInNd = true; beamPivot.add(b1);
  const b2 = new THREE.Mesh(beamGeo, beamMat); b2.rotation.y = Math.PI; b2.userData.hideInNd = true; beamPivot.add(b2);

  return { group: g, beamPivot };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // 3-Point Outdoor Lighting: Cool Sky Hemi + Strong Cross-Lighting Key Sun (Long Shadows!) + Soft Front Fill
  const hemi = new THREE.HemisphereLight('#69a8f0', '#24331d', 0.34);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffe4a8', 3.15);
  sun.position.set(16, 10.5, -16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 75;
  const ext = 16;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);

  // Front-left bounce fill so vehicles & characters stay vibrant while cast shadows stay deep!
  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.72);
  fillLight.position.set(-10, 6.5, 14);
  fillLight.castShadow = false;
  scene.add(fillLight);

  // Rich 3-stop Sky Dome with visible Sun Disc + Fog-immune 2-tone Shaded 3D Clouds
  const sky = createSkyDome(scene, {
    top: '#0a3a9c',
    mid: '#1f70d8',
    horizon: '#75bdf2',
    sunColor: '#ffe082',
    sunDir: [0.40, 0.28, -0.87],
    sunSize: 1.15,
  });
  const clouds = createCloudCluster(root, 14, 34, 8.2, -32);

  // Painted Textures
  const texGrass = grass({ seed: 71, rx: 24, ry: 24 });
  const texAsphalt = stone({ seed: 81, base: '#46505e', rx: 4, ry: 28 });
  const matField = toonMat('#9db86b', texGrass);
  const matRoad = toonMat('#556070', texAsphalt);
  const matLineY = toonMat('#facc15');
  const matLineW = toonMat('#f8fafc');

  // =========================================================================
  // ZONE 1 (x = 0): ENDLESS STRAIGHT HIGHWAY & THE LONE TREE
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 200), matField);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; z1.add(ground);

  createHorizonHills(z1);

  addMesh(z1, new THREE.BoxGeometry(6.2, 0.06, 175), matRoad, 0, 0.03, 0);
  addMesh(z1, new THREE.BoxGeometry(0.14, 0.07, 175), matLineW, -2.85, 0.032, 0);
  addMesh(z1, new THREE.BoxGeometry(0.14, 0.07, 175), matLineW, 2.85, 0.032, 0);
  for (let z = -80; z <= 80; z += 4.8) {
    addMesh(z1, new THREE.BoxGeometry(0.16, 0.07, 2.2), matLineY, 0, 0.032, z);
  }
  addMesh(z1, new THREE.BoxGeometry(1.4, 0.04, 175), toonMat('#b0a084'), -3.8, 0.02, 0);
  addMesh(z1, new THREE.BoxGeometry(1.4, 0.04, 175), toonMat('#b0a084'), 3.8, 0.02, 0);

  // Load all 5 Draco-compressed .glb models from ./assets/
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

  // --- HERO 1: LONE TREE + SLIM STUMP + LONG GROUNDED CANOPY SHADOW + FLASHING ARROW ---
  const TREE_POS = [4.1, 0, 0.0];
  const stump = createTreeStump(z1, TREE_POS[0], TREE_POS[2]);
  stump.visible = false; // stays hidden until chopped so trunk base looks clean!

  // Soft elongated shadow stretching diagonally across road toward foreground (-X, +Z)
  const treeShadowTex = radial({ size: 256, color: '18, 26, 40', innerAlpha: 0.48, midAlpha: 0.22 });
  const treeShadowMat = new THREE.MeshBasicMaterial({ map: treeShadowTex, transparent: true, depthWrite: false, opacity: 0.85 });
  const treeShadow = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8.8), treeShadowMat);
  treeShadow.rotation.x = -Math.PI / 2;
  treeShadow.rotation.z = -0.58;
  treeShadow.position.set(TREE_POS[0] - 2.1, 0.075, TREE_POS[2] + 2.4);
  treeShadow.userData.isShadowBlob = true;
  z1.add(treeShadow);

  const treePivot = new THREE.Group();
  treePivot.position.set(TREE_POS[0], 0.45, TREE_POS[2]);
  z1.add(treePivot);
  glbTree.position.set(0, -0.45, 0);
  treePivot.add(glbTree);

  const arrowSign = createFlashingArrowSign(treePivot);
  arrowSign.group.position.set(-0.2, 2.35, 0.75);
  arrowSign.group.visible = false;

  // --- HERO 2 & 3: SEDAN & SHERIFF CRUISER ---
  const sedanRig = new THREE.Group();
  sedanRig.add(glbSedan);
  z1.add(sedanRig);

  const sheriffRig = new THREE.Group();
  sheriffRig.add(glbSheriff);
  const sRed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }));
  sRed.position.set(-0.32, 1.62, 0.0); sheriffRig.add(sRed);
  const sBlue = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  sBlue.position.set(0.32, 1.62, 0.0); sheriffRig.add(sBlue);
  z1.add(sheriffRig);

  // --- HERO 4: TOW TRUCK & LAWN CHAIR (pushed slightly left so frame is cleaner) ---
  const towRig = new THREE.Group();
  towRig.position.set(-6.4, 0, 4.4);
  towRig.rotation.y = 0.42;
  towRig.add(glbTow);
  z1.add(towRig);

  const chairRig = new THREE.Group();
  chairRig.position.set(-4.3, 0, 2.5);
  chairRig.rotation.y = 1.1;
  chairRig.add(glbChair);
  z1.add(chairRig);

  // --- TARGET FIXATION LASER & RETICLE ---
  const laserMat = new THREE.MeshBasicMaterial({
    color: '#ff2a2a', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const laserLine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), laserMat);
  laserLine.userData.hideInNd = true;
  laserLine.visible = false;
  z1.add(laserLine);

  const reticle = new THREE.Group();
  reticle.position.set(TREE_POS[0], 2.2, TREE_POS[2] + 0.5);
  const rMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a', side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const r1 = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.02, 28), rMat); r1.userData.hideInNd = true; reticle.add(r1);
  const r2 = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 24), rMat); r2.userData.hideInNd = true; reticle.add(r2);
  reticle.visible = false;
  z1.add(reticle);

  // --- CAMERA-LOCKED POV COCKPIT ---
  const povRig = createPovCockpit(z1);
  povRig.group.visible = false;

  // --- ZONE 3 (x = 90): LIGHTHOUSE ---
  const z3 = new THREE.Group();
  z3.position.set(90, 0, 0);
  root.add(z3);
  const darkPlain = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), toonMat('#111827'));
  darkPlain.rotation.x = -Math.PI / 2; darkPlain.receiveShadow = true; z3.add(darkPlain);
  const lighthouse = createLighthouse(z3, 0, -4.5);

  // =========================================================================
  // VFX SYSTEM (Sunbeams, Crashes, Wood Chips, Smoke & Cash!)
  // =========================================================================
  const vfx = new VfxSystem(scene);
  // Subtle warm diagonal sunbeams streaming through the lone tree in daytime shots!
  vfx.addGodRay([6.2, 4.6, -2.0], {
    radiusTop: 0.8, radiusBot: 2.8, height: 10.5, color: '#ffe599', opacity: 0.14, rotZ: -0.45, activeRange: [0, 1425],
  });
  vfx.addBurst('sparks', 145, [3.2, 1.1, 1.2], { duration: 42, count: 28, scale: 1.0 });
  vfx.addBurst('smoke',  148, [3.2, 1.1, 1.2], { duration: 60, count: 18, scale: 1.1 });
  vfx.addBurst('sparks', 495, [3.2, 1.1, 1.2], { duration: 40, count: 26, scale: 1.0 });
  vfx.addBurst('smoke',  498, [3.2, 1.1, 1.2], { duration: 55, count: 18, scale: 1.1 });
  vfx.addBurst('explosion', 795, [3.2, 1.2, 1.2], { duration: 46, count: 26, scale: 0.95 });
  vfx.addLoop('smokeStream', [3.2, 1.1, 1.2], { count: 22, spread: [1.5, 2.6, 1.4], color: '#cbd5e1', activeRange: [796, 940] });
  vfx.addLoop('cash', [-4.3, 0.8, 2.6], { count: 32, spread: [3.4, 3.2, 2.6], color: '#4ade80', activeRange: [950, 1060] });
  vfx.addBurst('sparks', 1380, [3.2, 1.1, 1.2], { duration: 44, count: 30, scale: 1.1 });
  vfx.addBurst('smoke',  1384, [3.2, 1.1, 1.2], { duration: 70, count: 22, scale: 1.15 });
  vfx.addBurst('debris', 1510, [3.9, 1.0, 0.2], { duration: 30, count: 18, scale: 0.85, color: '#a16207' });
  vfx.addBurst('debris', 1545, [3.9, 1.0, 0.2], { duration: 30, count: 22, scale: 0.9, color: '#a16207' });
  vfx.addBurst('debris', 1575, [3.9, 1.0, 0.2], { duration: 35, count: 28, scale: 1.0, color: '#854d0e' });
  vfx.addBurst('smoke',  1645, [7.2, 0.5, 0.0], { duration: 60, count: 26, scale: 1.35, color: '#d6ccb8' });
  vfx.addBurst('sparks', 1995, [3.3, 0.7, 0.9], { duration: 45, count: 30, scale: 1.0 });
  vfx.addBurst('smoke',  1998, [3.3, 0.7, 0.9], { duration: 65, count: 22, scale: 1.1 });
  vfx.addGodRay([TREE_POS[0], 4.2, TREE_POS[2]], {
    radiusTop: 0.6, radiusBot: 2.3, height: 8.4, color: '#ffe57f', opacity: 0.30, rotZ: 0.08, activeRange: [2126, 2672],
  });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    treePivot, stump, treeShadow, treeShadowMat, arrowSign, sedanRig, sheriffRig, sRed, sBlue,
    towRig, chairRig, povRig, laserLine, reticle, lighthouse, TREE_POS,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f, W.inLighthouse ? 90 : 0);
  refs.vfx.update(f);

  const fall = W.treeFall || 0;
  refs.treePivot.rotation.z = -fall * (Math.PI * 0.48);
  refs.treePivot.visible = !W.hideTree;

  // Reveal slim stump when chopping starts or tree is gone; fade canopy shadow when tree falls
  refs.stump.visible = fall > 0.02 || Boolean(W.hideTree) || f >= 1496;
  refs.treeShadow.visible = !W.hideTree && fall < 0.85;
  refs.treeShadowMat.opacity = 0.82 * (1 - fall);

  // Flashing LED Arrow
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

  // Vehicles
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

  // Camera-Locked POV Cockpit — always sits cleanly at bottom 35% of screen, NEVER blocks view!
  refs.povRig.group.visible = Boolean(W.pov);
  if (W.pov) {
    refs.povRig.group.position.copy(camera.position);
    refs.povRig.group.quaternion.copy(camera.quaternion);
    refs.povRig.wheel.rotation.z = -(W.pov.steer || 0);
  }

  // Target Fixation Laser & Reticle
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

  if (W.inLighthouse) {
    refs.lighthouse.beamPivot.rotation.y = f * 0.055;
  }
}
