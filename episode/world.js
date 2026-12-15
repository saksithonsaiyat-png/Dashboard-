// 5-Zone V8 Hybrid World for "ตำราฝนหลวง — เทเกลือออกจากเครื่องบิน"
// Loads all 5 Draco-compressed .glb models from ./assets/ + Procedural Mechanics & VFX
import * as THREE from 'three';
import { stone, grass, wood, planks, radial } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

// ============================================================================
// ปรับทิศหันหน้าของโมเดล .GLB ทั้ง 5 ตัวตรงนี้ (หน่วยเป็นองศา: 0, 90, -90, 180)
// ถ้าเช็กใน Contact Sheet แล้วเครื่องบิน ควาย หรือเถียงนาหันผิดด้าน แก้เลขนี้ได้เลย
// ============================================================================
const DEG = Math.PI / 180;
const MODEL_YAW = {
  prop_plane:    0 * DEG,
  water_buffalo: 0 * DEG,
  thai_hut:      0 * DEG,
  sugar_palm:    0 * DEG,
  clay_jar:      0 * DEG,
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
 * Procedural Cracked Dry Isan Earth Texture (looks vivid & unmistakably parched!)
 */
function createCrackedEarthTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c9a66b';
  ctx.fillRect(0, 0, 512, 512);
  // Warm dry clay patches
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(181,139,79,0.35)' : 'rgba(222,192,135,0.32)';
    ctx.beginPath();
    ctx.arc((i * 83) % 512, (i * 137) % 512, 22 + (i % 4) * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bold dark drought cracks (Voronoi-style polygonal fissures)
  ctx.strokeStyle = '#5c4123';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const pts = [];
  for (let gx = 0; gx < 6; gx++) {
    for (let gy = 0; gy < 6; gy++) {
      pts.push([
        gx * 86 + ((gx * 31 + gy * 17) % 44),
        gy * 86 + ((gx * 19 + gy * 41) % 44),
      ]);
    }
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      const d = Math.hypot(dx, dy);
      if (d < 106) {
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo((pts[i][0] + pts[j][0]) * 0.5 + ((i % 3) - 1) * 8, (pts[i][1] + pts[j][1]) * 0.5 + ((j % 3) - 1) * 8);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Altitude Patchwork Yellow-Dry Rice Fields + Winding River Map (for Aerial Shots)
 */
function createAerialRiceMapTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4b46a';
  ctx.fillRect(0, 0, 512, 512);
  const cols = ['#d8b96e', '#c6a257', '#e0c57e', '#b8944c', '#cbb066'];
  for (let x = 0; x < 512; x += 64) {
    for (let y = 0; y < 512; y += 48) {
      ctx.fillStyle = cols[(x * 3 + y * 5) % cols.length];
      ctx.fillRect(x + 2, y + 2, 60, 44);
      ctx.strokeStyle = '#8f7239';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, 62, 46);
    }
  }
  // Winding dried-down Isan river cutting across patchwork fields
  ctx.strokeStyle = '#5c9ec9';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(140, 0);
  ctx.bezierCurveTo(280, 140, 90, 320, 340, 512);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Canvas Label Helper (for "เกลือ 50 กก.", "เกลือ", "ตำราฝนหลวง")
 */
function createLabelPlane(text, subText, { w = 0.72, h = 0.42, bg = '#f5e6c8', fg = '#1e293b', border = '#8c6239' } = {}) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 244, 148);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = '800 44px "Kanit", sans-serif';
  ctx.fillText(text, 128, subText ? 76 : 96);
  if (subText) {
    ctx.font = '700 30px "Kanit", sans-serif';
    ctx.fillStyle = '#b91c1c';
    ctx.fillText(subText, 128, 122);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
}

/**
 * Zone 1 Prop: Tilted Salt Sack "เกลือ 50 กก." + Open Airplane Cargo Bay Frame
 */
function createCargoDoorAndSack(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const matHull = toonMat('#cbd5e1', null, { roughness: 0.45, metalness: 0.25 });
  const matDark = toonMat('#334155', null, { roughness: 0.55 });
  const matFloor = toonMat('#475569', null, { roughness: 0.75 });
  const matSack = toonMat('#e6d2ab', null, { roughness: 0.9 });

  // Open airplane cargo floor + doorframe framing left/top/bottom
  addMesh(g, roundedBoxGeo(3.6, 0.16, 2.8, 0.04), matFloor, 0, 0, 0);
  addMesh(g, roundedBoxGeo(0.28, 2.8, 2.8, 0.04), matHull, -1.65, 1.4, 0);
  addMesh(g, roundedBoxGeo(3.6, 0.28, 2.8, 0.04), matHull, 0, 2.75, 0);
  addMesh(g, roundedBoxGeo(0.22, 2.8, 0.24, 0.04), matDark, 1.55, 1.4, -1.25);

  // Stacked spare salt sacks inside cabin left
  for (let i = 0; i < 3; i++) {
    addMesh(g, roundedBoxGeo(0.68, 0.30, 0.46, 0.10), matSack, -1.05, 0.22 + i * 0.28, -0.45, 0, 0.15 * i, 0);
  }

  // Hero tilted Salt Sack being poured out the open door!
  const pourSack = new THREE.Group();
  pourSack.position.set(0.32, 0.92, -0.35);
  pourSack.rotation.z = -0.68;
  g.add(pourSack);
  addMesh(pourSack, roundedBoxGeo(0.56, 0.86, 0.38, 0.14), matSack, 0, 0, 0);
  const lbl = createLabelPlane('เกลือ', '50 กก.', { w: 0.44, h: 0.32, bg: '#f8edd6', fg: '#1e293b', border: '#9a7b4f' });
  lbl.position.set(0, 0.02, 0.195);
  pourSack.add(lbl);

  // White pouring stream of salt grains out the mouth of sack
  const saltStream = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 2.2, 12),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78 })
  );
  saltStream.position.set(0.62, -0.25, -0.35);
  saltStream.rotation.z = 0.28;
  saltStream.userData.hideInNd = true;
  g.add(saltStream);

  return { group: g, pourSack, saltStream };
}

/**
 * Zone 3 Prop: Multi-Puff Dynamic Rainmaking Cloud (scales tiny -> massive -> storm black!)
 */
function createDynamicCloud(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0.0 });
  const puffs = [
    [0.0, 0.25, 0.0, 1.45],
    [-1.35, -0.10, 0.18, 1.05],
    [1.40, -0.05, -0.15, 1.12],
    [-0.65, 0.88, 0.12, 0.98],
    [0.72, 0.78, -0.08, 1.02],
    [2.15, -0.28, 0.08, 0.82],
    [-2.10, -0.30, -0.08, 0.78],
  ];
  for (const [px, py, pz, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mat);
    m.position.set(px, py, pz);
    m.scale.set(1.22, 0.82, 0.92);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return { group: g, mat };
}

/**
 * Zone 3 Prop: Pilot Cockpit Instrument Panel + Spinning Propeller + "ตำราฝนหลวง" Document
 */
function createCockpitStage(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matDash = toonMat('#1e293b', null, { roughness: 0.5 });
  const matFrame = toonMat('#334155', null, { roughness: 0.45 });
  // Cockpit windshield mullions & dashboard
  addMesh(g, roundedBoxGeo(2.6, 0.75, 0.75, 0.06), matDash, 0, 0.38, -0.55);
  addMesh(g, new THREE.BoxGeometry(0.12, 2.2, 0.12), matFrame, -1.25, 1.45, -0.55);
  addMesh(g, new THREE.BoxGeometry(0.12, 2.2, 0.12), matFrame,  1.25, 1.45, -0.55);
  addMesh(g, new THREE.BoxGeometry(2.65, 0.16, 0.16), matFrame, 0, 2.48, -0.55);

  // Glowing instrument dials
  for (let i = -2; i <= 2; i++) {
    addMesh(g, new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), new THREE.MeshBasicMaterial({ color: i === 0 ? '#38bdf8' : '#22c55e' }), i * 0.36, 0.65, -0.16, Math.PI / 2, 0, 0, false);
  }

  // Spinning nose propeller visible out the windshield behind pilot
  const prop = new THREE.Group();
  prop.position.set(0, 1.25, -1.85);
  g.add(prop);
  const matProp = new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.45 });
  addMesh(prop, new THREE.BoxGeometry(1.7, 0.10, 0.04), matProp, 0, 0, 0, 0, 0, 0, false);
  addMesh(prop, new THREE.BoxGeometry(0.10, 1.7, 0.04), matProp, 0, 0, 0, 0, 0, 0, false);

  // "ตำราฝนหลวง" Paper Scroll held up in Shot 17!
  const manual = createLabelPlane('ตำราฝนหลวง', 'ในหลวง ร.9', { w: 0.86, h: 0.56, bg: '#fef9e7', fg: '#1e3a8a', border: '#d97706' });
  manual.position.set(0.32, 1.05, 0.18);
  manual.visible = false;
  g.add(manual);

  return { group: g, prop, manual };
}

/**
 * Zone 5 Prop: Macro Science Scene — Salt Crystal Cube Pulling Water Droplets -> Giant Falling Raindrop!
 */
function createSaltScienceRig(parent) {
  const g = new THREE.Group();
  parent.add(g);

  // Sparkling crystalline white Salt Cube at center
  const saltCube = addMesh(g, roundedBoxGeo(0.56, 0.56, 0.56, 0.06), new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.12, metalness: 0.15,
  }), 0, 2.0, 0, 0.4, 0.5, 0.2, false);

  // 14 orbiting tiny moisture droplets pulled radially into the salt cube
  const matDrop = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.08, transparent: true, opacity: 0.88 });
  const tinyDrops = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), matDrop);
    m.userData.hideInNd = true;
    g.add(m);
    const phi = (i / 14) * Math.PI * 2;
    const rad = 1.45 + (i % 3) * 0.45;
    const yOff = ((i % 5) - 2) * 0.36;
    tinyDrops.push({ m, phi, rad, yOff });
  }

  // Swelling Giant Raindrop enveloping the salt cube and plummeting downward!
  const bigDrop = new THREE.Group();
  bigDrop.position.set(0, 2.0, 0);
  g.add(bigDrop);
  const matBig = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82 });
  addMesh(bigDrop, new THREE.SphereGeometry(0.65, 22, 18), matBig, 0, -0.10, 0, 0, 0, 0, false);
  addMesh(bigDrop, new THREE.ConeGeometry(0.61, 1.05, 22), matBig, 0, 0.56, 0, 0, 0, 0, false);
  bigDrop.scale.setScalar(0.01);

  return { group: g, saltCube, tinyDrops, bigDrop };
}

/**
 * Heavy 3D Rain Curtain (for Shots 19–21!)
 */
function createRainCurtain(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const matRain = new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.65 });
  const streaks = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 5), matRain);
    const rx = ((i * 37) % 100) / 10 - 5.0;
    const ry = ((i * 53) % 70) / 10;
    const rz = ((i * 29) % 80) / 10 - 4.0;
    m.position.set(rx, ry, rz);
    m.rotation.z = 0.14;
    m.userData.hideInNd = true;
    g.add(m);
    streaks.push({ m, rx, ry, rz, spd: 0.26 + (i % 4) * 0.06 });
  }
  g.visible = false;
  return { group: g, streaks };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Calibrated Rich Lighting (no white sky washout!)
  const hemi = new THREE.HemisphereLight('#5ca4f0', '#3d3326', 0.36);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffe4a3', 3.05);
  sun.position.set(14, 12, -14);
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

  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.72);
  fillLight.position.set(-10, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#0a3a9c', mid: '#1f70d8', horizon: '#75bdf2', sunColor: '#ffe082', sunDir: [0.35, 0.30, -0.88], sunSize: 1.05,
  });
  const clouds = createCloudCluster(root, 12, 34, 9.5, -34);

  const texCracked = createCrackedEarthTex();
  const texAerialMap = createAerialRiceMapTex();
  const texPlank = planks({ seed: 44, base: '#9e6b43', rx: 5, ry: 5 });
  const texWood = wood({ seed: 55, base: '#6e472b', rx: 2, ry: 2 });

  // Load all 5 Draco-compressed .glb models in parallel from ./assets/
  const [glbPlane, glbBuffalo, glbHut, glbPalm, glbJar] = await Promise.all([
    loadGlbModel('./assets/prop_plane.glb', {
      targetLength: 4.8, rotY: MODEL_YAW.prop_plane,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(1.1, 1.0, 4.4, 0.25), toonMat('#f8fafc'), 0, 0.8, 0);
        addMesh(g, roundedBoxGeo(5.6, 0.14, 0.95, 0.04), toonMat('#38bdf8'), 0, 1.15, 0.3);
        return g;
      },
    }),
    loadGlbModel('./assets/water_buffalo.glb', {
      targetLength: 2.7, rotY: MODEL_YAW.water_buffalo,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(1.1, 1.0, 2.2, 0.25), toonMat('#3f3f46'), 0, 1.05, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/thai_hut.glb', {
      targetHeight: 4.2, rotY: MODEL_YAW.thai_hut,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, roundedBoxGeo(3.2, 2.2, 2.8, 0.06), toonMat('#925b34'), 0, 1.6, 0);
        return g;
      },
    }),
    loadGlbModel('./assets/sugar_palm.glb', {
      targetHeight: 7.5, rotY: MODEL_YAW.sugar_palm,
      fallback: () => createOrganicTree(new THREE.Group(), 0, 0, { scale: 2.0 }),
    }),
    loadGlbModel('./assets/clay_jar.glb', {
      targetHeight: 0.72, rotY: MODEL_YAW.clay_jar,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.CylinderGeometry(0.24, 0.20, 0.65, 16), toonMat('#9a5230'), 0, 0.33, 0);
        return g;
      },
    }),
  ]);

  // =========================================================================
  // ZONE 1 (x = 0): HIGH-ALTITUDE AIRPLANE DOOR & AERIAL PATCHWORK MAP
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  // Far-below yellow patchwork Isan fields + winding river map
  const aerialMap = new THREE.Mesh(new THREE.PlaneGeometry(78, 78), toonMat('#ffffff', texAerialMap, { roughness: 0.95 }));
  aerialMap.rotation.x = -Math.PI / 2;
  aerialMap.position.set(0, -14, -8);
  z1.add(aerialMap);

  // Open Cargo Door + Salt Sack stage hovering high at y = 0
  const cargoStage = createCargoDoorAndSack(z1);

  // Exterior Flying Plane #1 (for wide aerial shots 02, 07, 08)
  const aerialPlane = new THREE.Group();
  aerialPlane.add(glbPlane.clone(true));
  aerialPlane.position.set(0, 1.2, -7.5);
  z1.add(aerialPlane);

  // Sparkling floating salt crystals filling the clear blue sky (Shot 07)
  const skySaltGroup = new THREE.Group();
  z1.add(skySaltGroup);
  const saltMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const skySaltFlakes = [];
  for (let i = 0; i < 36; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 + (i % 3) * 0.03, 0), saltMat);
    const sx = ((i * 23) % 100) / 12 - 4.2;
    const sy = ((i * 31) % 70) / 12 - 1.5;
    const sz = -4.5 - (i % 5) * 1.4;
    m.position.set(sx, sy, sz);
    m.userData.hideInNd = true;
    skySaltGroup.add(m);
    skySaltFlakes.push({ m, sx, sy, sz, phase: i * 0.4 });
  }
  skySaltGroup.visible = false;

  // =========================================================================
  // ZONE 2 (x = 80): CRACKED DRY ISAN RICE FIELD (Hut, Palms, Buffalo & Rain!)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(80, 0, 0);
  root.add(z2);

  // Vast cracked drought earth floor
  const dryGround = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), toonMat('#e6c993', texCracked, { roughness: 0.95 }));
  dryGround.rotation.x = -Math.PI / 2;
  dryGround.receiveShadow = true;
  z2.add(dryGround);

  // Earthen rice-field bund ridges (คันนา) + tufts of dry yellow grass
  addMesh(z2, roundedBoxGeo(46, 0.24, 0.65, 0.08), toonMat('#a88751'), 0, 0.10, -4.5);
  addMesh(z2, roundedBoxGeo(0.65, 0.24, 34, 0.08), toonMat('#a88751'), -5.5, 0.10, -4.0);
  for (let i = 0; i < 18; i++) {
    const gx = -8 + i * 0.95, gz = -4.5 + ((i % 3) - 1) * 0.25;
    addMesh(z2, new THREE.ConeGeometry(0.16, 0.55, 6), toonMat('#c2a54f'), gx, 0.28, gz, 0, i, (i % 2 ? 0.18 : -0.18));
  }

  // Thai Stilted Field Hut (thai_hut.glb) at back-left
  const hutRig = new THREE.Group();
  hutRig.position.set(-4.2, 0, -7.2);
  hutRig.rotation.y = 0.42;
  hutRig.add(glbHut);
  z2.add(hutRig);

  // Row of tall Isan Sugar Palms (sugar_palm.glb) along horizon!
  const palmCoords = [[-9.5, -13], [-5.2, -15], [0.8, -14.5], [5.8, -13.5], [10.2, -12], [-12.5, -10]];
  for (let i = 0; i < palmCoords.length; i++) {
    const p = glbPalm.clone(true);
    p.position.set(palmCoords[i][0], 0, palmCoords[i][1]);
    p.rotation.y = i * 1.1;
    p.scale.setScalar(0.92 + (i % 3) * 0.14);
    z2.add(p);
  }

  // Hero Water Buffalo (water_buffalo.glb) standing beside farmer
  const buffaloRig = new THREE.Group();
  buffaloRig.position.set(1.35, 0, -1.35);
  buffaloRig.rotation.y = -0.55;
  buffaloRig.add(glbBuffalo);
  z2.add(buffaloRig);

  // High passing white clouds over the dry Isan field (Shots 04, 18)
  const passingCloud = createDynamicCloud(z2, 0, 9.2, -16);
  passingCloud.group.scale.setScalar(1.35);

  // "ตำราฝนหลวง" held in field during tribute shot (Shot 18)
  const fieldManual = createLabelPlane('ตำราฝนหลวง', 'ในหลวง ร.9', { w: 0.72, h: 0.46, bg: '#fef9e7', fg: '#1e3a8a', border: '#d97706' });
  fieldManual.position.set(0.32, 1.38, -0.55);
  fieldManual.visible = false;
  z2.add(fieldManual);

  // Heavy Rain Curtain for Isan Field (Shot 19)
  const rainField = createRainCurtain(z2, 0, 0);

  // =========================================================================
  // ZONE 3 (x = 160): CLOUD-SEEDING SANDWICH ARENA & PILOT COCKPIT
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(160, 0, 0);
  root.add(z3);

  // Hero Growable/Darkening Cloud (Shots 09, 10, 12)
  const seedCloud = createDynamicCloud(z3, 0, 2.2, -2.5);

  // Two Planes for the "Sandwich Attack" (Upper Plane & Lower Plane!)
  const planeTop = new THREE.Group();
  planeTop.add(glbPlane.clone(true));
  planeTop.scale.setScalar(0.75);
  z3.add(planeTop);

  const planeBot = new THREE.Group();
  planeBot.add(glbPlane.clone(true));
  planeBot.scale.setScalar(0.75);
  z3.add(planeBot);

  // Pilot Cockpit Sub-Stage tucked neatly at (x = 160 + 22 = 182) so it never overlaps cloud arena!
  const cockpit = createCockpitStage(z3, 22, 0, 0);

  // =========================================================================
  // ZONE 4 (x = 240): RUSTIC THAI HUT KITCHEN & SALT JAR (clay_jar.glb)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(240, 0, 0);
  root.add(z4);

  // Warm wooden hut floor & bamboo/plank walls
  const kFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toonMat('#ffffff', texPlank));
  kFloor.rotation.x = -Math.PI / 2; kFloor.receiveShadow = true; z4.add(kFloor);
  addMesh(z4, new THREE.BoxGeometry(12, 5.5, 0.22), toonMat('#7a5230', texWood), 0, 2.75, -3.2);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#694527', texWood), -4.2, 2.75, 0);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#694527', texWood),  4.2, 2.75, 0);

  // Wooden kitchen table/counter (z = -1.2)
  addMesh(z4, roundedBoxGeo(3.6, 0.14, 1.35, 0.04), toonMat('#a16a3e', texWood), 0, 0.92, -1.2);
  addMesh(z4, new THREE.BoxGeometry(0.16, 0.90, 0.16), toonMat('#5e3b20'), -1.5, 0.45, -1.6);
  addMesh(z4, new THREE.BoxGeometry(0.16, 0.90, 0.16), toonMat('#5e3b20'),  1.5, 0.45, -1.6);

  // Kitchen ambiance props (Retro Radio, Fish Sauce Bottle, Lantern) matching reference video!
  addMesh(z4, roundedBoxGeo(0.58, 0.36, 0.24, 0.04), toonMat('#dc2626'), -1.15, 1.18, -1.35); // Retro Red Radio
  addMesh(z4, new THREE.CylinderGeometry(0.09, 0.11, 0.44, 12), toonMat('#78350f'), 1.05, 1.22, -1.30); // Fish sauce bottle
  addMesh(z4, new THREE.CylinderGeometry(0.14, 0.16, 0.38, 12), new THREE.MeshBasicMaterial({ color: '#fde047' }), -0.78, 1.18, -1.55); // Warm lantern

  // Hero Salt Clay Jar (clay_jar.glb) on table center + "เกลือ" Label + Clumped Salt + Animated Lid!
  const jarRig = new THREE.Group();
  jarRig.position.set(0.0, 0.99, -1.05);
  z4.add(jarRig);
  jarRig.add(glbJar);

  const jarLabel = createLabelPlane('เกลือ', '', { w: 0.36, h: 0.22, bg: '#fef3c7', fg: '#1e293b', border: '#92400e' });
  jarLabel.position.set(0, 0.34, 0.34);
  jarRig.add(jarLabel);

  // Hard clumped white salt mound visible inside mouth when lid opens!
  const saltClump = new THREE.Group();
  saltClump.position.set(0, 0.66, 0);
  jarRig.add(saltClump);
  const matClump = toonMat('#f8fafc', null, { roughness: 0.85 });
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.16, 0), matClump, -0.05, 0.04, 0.02);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.14, 0), matClump,  0.07, 0.06, -0.02);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.12, 0), matClump,  0.00, 0.11, 0.04);

  // Animated Clay Jar Lid (floats open in Shot 14, slams shut in Shot 21!)
  const jarLid = new THREE.Group();
  jarLid.position.set(0, 0.74, 0);
  jarRig.add(jarLid);
  addMesh(jarLid, new THREE.CylinderGeometry(0.24, 0.27, 0.07, 16), toonMat('#7c3a1d'), 0, 0, 0);
  addMesh(jarLid, new THREE.SphereGeometry(0.07, 10, 8), toonMat('#7c3a1d'), 0, 0.07, 0);

  const rainKitchen = createRainCurtain(z4, 0, 0.8);

  // =========================================================================
  // ZONE 5 (x = 320): MACRO SCIENCE — SALT CRYSTAL ABSORBING MOISTURE
  // =========================================================================
  const z5 = new THREE.Group();
  z5.position.set(320, 0, 0);
  root.add(z5);
  const saltSci = createSaltScienceRig(z5);

  // =========================================================================
  // VFX SYSTEM (Salt Particles, Seeding Trails, Rain Splashes & Pop Bursts!)
  // =========================================================================
  const vfx = new VfxSystem(scene);
  // Pouring salt grains out of airplane cargo door (Shots 01 & 06)
  vfx.addLoop('dust', [0.65, 0.35, -0.45], { count: 40, spread: [1.2, 2.2, 1.0], color: '#ffffff', activeRange: [0, 105] });
  vfx.addLoop('dust', [0.65, 0.35, -0.45], { count: 40, spread: [1.2, 2.2, 1.0], color: '#ffffff', activeRange: [560, 635] });
  // Cloud-seeding white chemical trail behind sandwich planes (Shots 11–12)
  vfx.addLoop('smokeStream', [160, 2.2, -2.5], { count: 28, spread: [4.8, 2.8, 1.8], color: '#e2e8f0', activeRange: [964, 1132] });
  // Pop sparkle burst when tiny cloud first appears!
  vfx.addBurst('sparks', 750, [160, 2.2, -2.5], { duration: 30, count: 20, scale: 0.9, color: '#ffffff' });
  // Dramatic slam burst when farmer slams the salt jar lid shut!
  vfx.addBurst('sparks', 1930, [240, 1.75, -1.05], { duration: 28, count: 20, scale: 0.75, color: '#fde047' });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    cargoStage, aerialPlane, skySaltGroup, skySaltFlakes,
    buffaloRig, passingCloud, fieldManual, rainField,
    seedCloud, planeTop, planeBot, cockpit,
    jarLid, saltClump, rainKitchen, saltSci,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f, W.zoneX || 0);
  refs.vfx.update(f);

  // Zone 1: Cargo Door & Aerial Plane
  refs.cargoStage.group.visible = Boolean(W.showCargo);
  if (W.showCargo) {
    refs.cargoStage.pourSack.rotation.z = -0.68 + Math.sin(f * 0.25) * 0.08;
    refs.cargoStage.saltStream.scale.set(1 + Math.sin(f * 0.6) * 0.12, 1, 1);
  }
  refs.aerialPlane.visible = Boolean(W.showAerialPlane);
  if (W.showAerialPlane) {
    refs.aerialPlane.position.set(W.planeX ?? 0, W.planeY ?? 1.2, W.planeZ ?? -7.5);
    refs.aerialPlane.rotation.set(W.planeRx ?? 0, W.planeRy ?? 0.4, W.planeRz ?? -0.14);
  }
  refs.skySaltGroup.visible = Boolean(W.showSkySalt);
  if (W.showSkySalt) {
    for (const fl of refs.skySaltFlakes) {
      fl.m.rotation.set(f * 0.08 + fl.phase, f * 0.1, 0);
      fl.m.position.y = fl.sy - ((f * 0.015 + fl.phase) % 2.4) + 1.2;
    }
  }

  // Zone 2: Passing Cloud over Dry Isan Field + Rain + Tribute Manual
  refs.passingCloud.group.position.x = -6 + ((f * 0.03) % 14);
  refs.fieldManual.visible = Boolean(W.showFieldManual);

  refs.rainField.group.visible = Boolean(W.showFieldRain);
  if (W.showFieldRain) {
    for (const r of refs.rainField.streaks) {
      r.m.position.y = ((r.ry - f * r.spd) % 7 + 7) % 7;
    }
  }

  // Zone 3: Cloud-Seeding Arena + Cockpit
  const cScale = W.cloudScale ?? 1.0;
  refs.seedCloud.group.scale.setScalar(Math.max(0.01, cScale));
  refs.seedCloud.group.position.y = 2.2 + Math.sin(f * 0.08) * 0.12;
  const darkAmt = W.cloudDark ?? 0;
  refs.seedCloud.mat.color.setRGB(
    1.0 - darkAmt * 0.78,
    1.0 - darkAmt * 0.75,
    1.0 - darkAmt * 0.68
  );

  refs.planeTop.visible = Boolean(W.showSandwich);
  refs.planeBot.visible = Boolean(W.showSandwich);
  if (W.showSandwich) {
    const u = W.sandwichU ?? 0.5;
    // Top plane flies Left -> Right above cloud; Bottom plane flies Right -> Left beneath cloud!
    refs.planeTop.position.set(-7.5 + u * 15.0, 4.35, -2.2);
    refs.planeTop.rotation.set(0, Math.PI * 0.5, 0.08);
    refs.planeBot.position.set(7.5 - u * 15.0, 0.35, -2.0);
    refs.planeBot.rotation.set(0, -Math.PI * 0.5, -0.08);
  }

  refs.cockpit.prop.rotation.z = f * 0.95;
  refs.cockpit.manual.visible = Boolean(W.showCockpitManual);

  // Zone 4: Kitchen Salt Jar Lid (open in Shot 14, slams shut in Shot 21!)
  const lidOpen = W.lidOpen ?? 0;
  refs.jarLid.position.set(lidOpen * 0.36, 0.74 + lidOpen * 0.28, -lidOpen * 0.12);
  refs.jarLid.rotation.z = -lidOpen * 0.55;
  refs.rainKitchen.group.visible = Boolean(W.showKitchenRain);
  if (W.showKitchenRain) {
    for (const r of refs.rainKitchen.streaks) {
      r.m.position.y = ((r.ry - f * r.spd) % 6 + 6) % 6;
    }
  }

  // Zone 5: Macro Salt Science Rig
  if (W.inScience) {
    const pull = W.sciencePull ?? 0; // 0 -> 1 moisture pulled inward
    const drop = W.scienceDrop ?? 0; // 0 -> 1 giant raindrop falls!
    refs.saltSci.saltCube.rotation.set(f * 0.04, f * 0.06, 0.2);
    refs.saltSci.saltCube.visible = drop < 0.35;

    for (const td of refs.saltSci.tinyDrops) {
      const r = td.rad * (1 - pull * 0.88);
      const a = td.phi + f * 0.05;
      td.m.position.set(Math.cos(a) * r, 2.0 + td.yOff * (1 - pull * 0.85), Math.sin(a) * r * 0.5);
      td.m.visible = pull < 0.92;
    }

    const swell = Math.max(0.01, Math.min(1.25, pull * 1.25));
    refs.saltSci.bigDrop.scale.setScalar(swell);
    refs.saltSci.bigDrop.position.y = 2.0 - drop * drop * 5.2;
  }
}
