// 5-Zone V8 Full-3D Animated World for "ตำราฝนหลวง — เทเกลือออกจากเครื่องบิน"
// Uses Real Animated 3D Characters (Soldier.glb & farmer.glb) + 5 .glb Props
import * as THREE from 'three';
import { wood, planks } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel, loadAnimatedCharacter } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

// ============================================================================
// ปรับทิศหันหน้าของโมเดล .GLB ทั้ง 7 ตัวตรงนี้ (หน่วยเป็นองศา: 0, 90, -90, 180)
// ถ้ารอบเช็ก Contact Sheet เห็นตัวละครหรือพร็อพตัวไหนหันหลัง/หันข้าง แก้เลขนี้ได้เลย
// ============================================================================
const DEG = Math.PI / 180;
const MODEL_YAW = {
  Soldier:       180 * DEG, // โมเดล Soldier.glb ส่วนใหญ่หันหน้าไป -Z จึงหมุน 180° ให้หันเข้ากล้อง (+Z)
  farmer:        0 * DEG,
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
 * Woven Burlap Canvas Texture for the 50kg Salt Sack
 */
function createBurlapTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d6b98c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(130, 95, 52, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 6) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrackedEarthTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c9a66b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(181,139,79,0.35)' : 'rgba(222,192,135,0.32)';
    ctx.beginPath();
    ctx.arc((i * 83) % 512, (i * 137) % 512, 22 + (i % 4) * 14, 0, Math.PI * 2);
    ctx.fill();
  }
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
      if (Math.hypot(dx, dy) < 106) {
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

function createLabelPlane(text, subText, { w = 0.44, h = 0.28, bg = '#f8f0dc', fg = '#1e293b', border = '#8c6239' } = {}) {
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
  ctx.font = '800 42px "Kanit", sans-serif';
  ctx.fillText(text, 128, subText ? 74 : 96);
  if (subText) {
    ctx.font = '700 28px "Kanit", sans-serif';
    ctx.fillStyle = '#b91c1c';
    ctx.fillText(subText, 128, 120);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
}

/**
 * Sculpted Organic Burlap Salt Sack (bulging belly + cinched neck + rope + crisp label)
 */
function createSculptedSaltSack(texBurlap, { showLabel = true } = {}) {
  const g = new THREE.Group();
  const matSack = toonMat('#e5cca0', texBurlap, { roughness: 0.94 });
  const matRope = toonMat('#7c4a21', null, { roughness: 0.9 });

  // Bulging organic lower body (squashed sphere + tapered cylinder)
  const belly = addMesh(g, new THREE.SphereGeometry(0.24, 16, 12), matSack, 0, -0.06, 0);
  belly.scale.set(1.05, 1.38, 0.78);
  const topNeck = addMesh(g, new THREE.CylinderGeometry(0.10, 0.19, 0.24, 14), matSack, 0, 0.24, 0);
  topNeck.scale.set(1.0, 1.0, 0.78);
  // Rope tie & flared open pouring cuff
  addMesh(g, new THREE.TorusGeometry(0.11, 0.022, 8, 16), matRope, 0, 0.28, 0, Math.PI / 2, 0, 0);
  const cuff = addMesh(g, new THREE.CylinderGeometry(0.14, 0.09, 0.11, 14), matSack, 0, 0.35, 0);
  cuff.scale.set(1.0, 1.0, 0.78);
  // White salt mound visible inside open mouth
  addMesh(g, new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 0.37, 0, 0, 0, 0, false);

  if (showLabel) {
    const lbl = createLabelPlane('เกลือ', '50 กก.', { w: 0.26, h: 0.18, bg: '#faf1db', fg: '#1e293b', border: '#8c6239' });
    lbl.position.set(0, -0.04, 0.195);
    g.add(lbl);
  }
  return g;
}

/**
 * Zone 1: Realistic Open Airplane Cargo Bay + Sculpted Pouring Burlap Salt Sack
 */
function createCargoDoorAndSack(parent, texBurlap) {
  const g = new THREE.Group();
  parent.add(g);

  const matHull = toonMat('#cbd5e1', null, { roughness: 0.45, metalness: 0.28 });
  const matRib = toonMat('#64748b', null, { roughness: 0.55, metalness: 0.35 });
  const matFloor = toonMat('#475569', null, { roughness: 0.78 });

  // Cargo floor & cabin ribs framing open right-side drop door cleanly
  addMesh(g, roundedBoxGeo(3.6, 0.14, 2.8, 0.04), matFloor, -0.2, 0, 0);
  addMesh(g, roundedBoxGeo(0.24, 2.7, 2.8, 0.04), matHull, -1.85, 1.35, 0);
  addMesh(g, roundedBoxGeo(3.6, 0.24, 2.8, 0.04), matHull, -0.2, 2.68, 0);
  addMesh(g, roundedBoxGeo(0.16, 2.6, 0.18, 0.03), matRib, 1.48, 1.35, -1.28);
  // Subtle interior cabin ribs along back wall
  for (let i = -1; i <= 0; i++) {
    addMesh(g, new THREE.BoxGeometry(0.10, 2.6, 0.12), matRib, -1.68, 1.35, i * 0.9);
  }

  // Stacked spare burlap salt sacks neatly inside left cabin
  for (let i = 0; i < 3; i++) {
    const sp = createSculptedSaltSack(texBurlap, { showLabel: false });
    sp.position.set(-1.18, 0.24 + i * 0.28, -0.55);
    sp.rotation.set(Math.PI * 0.48, 0.25 * i, 0.15);
    sp.scale.setScalar(0.85);
    g.add(sp);
  }

  // Hero Sculpted Burlap Sack held at waist height & tilted out the door!
  const pourSack = createSculptedSaltSack(texBurlap, { showLabel: true });
  pourSack.position.set(0.30, 0.92, -0.28);
  pourSack.rotation.set(0.08, 0.15, -1.05);
  pourSack.scale.setScalar(1.08);
  g.add(pourSack);

  // Soft tapering pouring salt stream cascading downward into the sky
  const saltStream = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 2.1, 12),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.72 })
  );
  saltStream.position.set(0.76, -0.22, -0.28);
  saltStream.rotation.z = 0.22;
  saltStream.userData.hideInNd = true;
  g.add(saltStream);

  return { group: g, pourSack, saltStream };
}

/**
 * Zone 3: Soft Volumetric-Look Dynamic Rainmaking Cloud (NO hard black plastic outlines!)
 */
function createDynamicCloud(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const uniforms = {
    uTopColor: { value: new THREE.Color('#ffffff') },
    uBotColor: { value: new THREE.Color('#8cb5e3') },
    uSunDir: { value: new THREE.Vector3(0.4, 0.75, 0.5).normalize() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      void main() {
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor, uBotColor, uSunDir;
      varying vec3 vNormalW;
      void main() {
        vec3 n = normalize(vNormalW);
        float lit = clamp((n.y * 0.5 + 0.5) * 0.65 + max(0.0, dot(n, normalize(uSunDir))) * 0.45, 0.0, 1.0);
        vec3 col = mix(uBotColor, uTopColor, smoothstep(0.16, 0.86, lit));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const puffs = [
    [0.0, 0.22, 0.0, 1.42],
    [-1.30, -0.10, 0.16, 1.04],
    [1.35, -0.06, -0.14, 1.10],
    [-0.62, 0.85, 0.12, 0.96],
    [0.70, 0.76, -0.08, 1.00],
    [2.05, -0.26, 0.08, 0.80],
    [-2.02, -0.28, -0.08, 0.76],
    [0.05, -0.32, 0.48, 0.92],
  ];
  for (const [px, py, pz, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
    m.position.set(px, py, pz);
    m.scale.set(1.22, 0.82, 0.92);
    // Mark as cloud so ink outline shader NEVER draws ugly black rings on puff seams!
    m.userData.isCloud = true;
    m.userData.hideInNd = true;
    g.add(m);
  }
  return { group: g, uniforms };
}

/**
 * Zone 3: Sleek Aviation Pilot Cockpit (clean compact gauges + handheld "ตำราฝนหลวง")
 */
function createCockpitStage(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matDash = toonMat('#18181b', null, { roughness: 0.55 });
  const matBezel = toonMat('#3f3f46', null, { roughness: 0.4, metalness: 0.4 });
  const matFrame = toonMat('#27272a', null, { roughness: 0.45 });

  // Glare-shield & instrument panel sitting cleanly below pilot chest (y <= 0.88)
  addMesh(g, roundedBoxGeo(2.5, 0.72, 0.65, 0.06), matDash, 0, 0.42, 0.55);
  addMesh(g, new THREE.BoxGeometry(0.10, 2.1, 0.10), matFrame, -1.18, 1.55, 0.45);
  addMesh(g, new THREE.BoxGeometry(0.10, 2.1, 0.10), matFrame,  1.18, 1.55, 0.45);
  addMesh(g, new THREE.BoxGeometry(2.46, 0.14, 0.14), matFrame, 0, 2.55, 0.45);

  // Subtle realistic aviation gauges facing pilot/camera
  for (let i = -2; i <= 2; i++) {
    addMesh(g, new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14), matBezel, i * 0.24, 0.66, 0.88, Math.PI / 2, 0, 0, false);
    addMesh(g, new THREE.CylinderGeometry(0.068, 0.068, 0.035, 14), new THREE.MeshBasicMaterial({ color: i === 0 ? '#0ea5e9' : '#1e293b' }), i * 0.24, 0.66, 0.885, Math.PI / 2, 0, 0, false);
  }

  // Spinning blurred nose propeller outside rear/front window
  const prop = new THREE.Group();
  prop.position.set(0, 1.38, -1.95);
  g.add(prop);
  const matProp = new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.35 });
  addMesh(prop, new THREE.BoxGeometry(1.65, 0.09, 0.03), matProp, 0, 0, 0, 0, 0, 0, false);
  addMesh(prop, new THREE.BoxGeometry(0.09, 1.65, 0.03), matProp, 0, 0, 0, 0, 0, 0, false);

  // Compact handheld "ตำราฝนหลวง" booklet — held neatly at lower-right (NEVER blocks face!)
  const manual = createLabelPlane('ตำราฝนหลวง', 'ในหลวง ร.9', { w: 0.48, h: 0.32, bg: '#fef9e7', fg: '#1e3a8a', border: '#d97706' });
  manual.position.set(0.32, 1.08, 0.42);
  manual.rotation.y = -0.18;
  manual.visible = false;
  g.add(manual);

  return { group: g, prop, manual };
}

function createSaltScienceRig(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const saltCube = addMesh(g, roundedBoxGeo(0.56, 0.56, 0.56, 0.06), new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.12, metalness: 0.15,
  }), 0, 2.0, 0, 0.4, 0.5, 0.2, false);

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

  const bigDrop = new THREE.Group();
  bigDrop.position.set(0, 2.0, 0);
  g.add(bigDrop);
  const matBig = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82 });
  addMesh(bigDrop, new THREE.SphereGeometry(0.62, 22, 18), matBig, 0, -0.08, 0, 0, 0, 0, false);
  addMesh(bigDrop, new THREE.ConeGeometry(0.58, 0.98, 22), matBig, 0, 0.54, 0, 0, 0, 0, false);
  bigDrop.scale.setScalar(0.01);

  return { group: g, saltCube, tinyDrops, bigDrop };
}

function createRainCurtain(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const matRain = new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.65 });
  const streaks = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.85, 5), matRain);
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

  const hemi = new THREE.HemisphereLight('#5ca4f0', '#3d3326', 0.42);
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

  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.78);
  fillLight.position.set(-10, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#0a3a9c', mid: '#1f70d8', horizon: '#75bdf2', sunColor: '#ffe082', sunDir: [0.35, 0.30, -0.88], sunSize: 1.05,
  });
  const clouds = createCloudCluster(root, 12, 34, 9.5, -34);

  const texCracked = createCrackedEarthTex();
  const texAerialMap = createAerialRiceMapTex();
  const texBurlap = createBurlapTex();
  const texPlank = planks({ seed: 44, base: '#a6744c', rx: 5, ry: 5 });
  const texWood = wood({ seed: 55, base: '#7d5333', rx: 2, ry: 2 });

  // Load 2 Animated 3D Characters + 5 Static 3D Props in parallel!
  const [soldierChar, farmerChar, glbPlane, glbBuffalo, glbHut, glbPalm, glbJar] = await Promise.all([
    loadAnimatedCharacter('./assets/Soldier.glb', { targetHeight: 1.78, rotY: MODEL_YAW.Soldier }),
    loadAnimatedCharacter('./assets/farmer.glb',  { targetHeight: 1.72, rotY: MODEL_YAW.farmer }),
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
      targetLength: 2.95, rotY: MODEL_YAW.water_buffalo,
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
      targetHeight: 0.42, rotY: MODEL_YAW.clay_jar, // Fixed: realistic tabletop salt jar size!
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.CylinderGeometry(0.16, 0.14, 0.40, 16), toonMat('#9a5230'), 0, 0.20, 0);
        return g;
      },
    }),
  ]);

  scene.add(soldierChar.group);
  scene.add(farmerChar.group);

  // =========================================================================
  // ZONE 1 (x = 0): HIGH-ALTITUDE CARGO DOOR & AERIAL PATCHWORK MAP
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const aerialMap = new THREE.Mesh(new THREE.PlaneGeometry(78, 78), toonMat('#ffffff', texAerialMap, { roughness: 0.95 }));
  aerialMap.rotation.x = -Math.PI / 2;
  aerialMap.position.set(0, -14, -8);
  z1.add(aerialMap);

  const cargoStage = createCargoDoorAndSack(z1, texBurlap);
  // Warm interior cabin bounce light so 3D Soldier is crisply lit!
  const cabinLight = new THREE.PointLight('#fff3d6', 4.5, 9);
  cabinLight.position.set(0.4, 2.1, 1.0);
  z1.add(cabinLight);

  const aerialPlane = new THREE.Group();
  aerialPlane.add(glbPlane.clone(true));
  aerialPlane.position.set(0, 1.2, -7.5);
  z1.add(aerialPlane);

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

  const dryGround = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), toonMat('#e6c993', texCracked, { roughness: 0.95 }));
  dryGround.rotation.x = -Math.PI / 2;
  dryGround.receiveShadow = true;
  z2.add(dryGround);

  addMesh(z2, roundedBoxGeo(46, 0.24, 0.65, 0.08), toonMat('#a88751'), 0, 0.10, -4.5);
  addMesh(z2, roundedBoxGeo(0.65, 0.24, 34, 0.08), toonMat('#a88751'), -5.5, 0.10, -4.0);
  for (let i = 0; i < 18; i++) {
    const gx = -8 + i * 0.95, gz = -4.5 + ((i % 3) - 1) * 0.25;
    addMesh(z2, new THREE.ConeGeometry(0.16, 0.55, 6), toonMat('#c2a54f'), gx, 0.28, gz, 0, i, (i % 2 ? 0.18 : -0.18));
  }

  const hutRig = new THREE.Group();
  hutRig.position.set(-4.2, 0, -7.2);
  hutRig.rotation.y = 0.42;
  hutRig.add(glbHut);
  z2.add(hutRig);

  const palmCoords = [[-9.5, -13], [-5.2, -15], [0.8, -14.5], [5.8, -13.5], [10.2, -12], [-12.5, -10]];
  for (let i = 0; i < palmCoords.length; i++) {
    const p = glbPalm.clone(true);
    p.position.set(palmCoords[i][0], 0, palmCoords[i][1]);
    p.rotation.y = i * 1.1;
    p.scale.setScalar(0.92 + (i % 3) * 0.14);
    z2.add(p);
  }

  // Hero Water Buffalo positioned clearly in Shots 05 & 13!
  const buffaloRig = new THREE.Group();
  buffaloRig.position.set(0.85, 0, -1.65);
  buffaloRig.rotation.y = -1.15; // Side-angle profile so buffalo silhouette is unmistakable!
  buffaloRig.add(glbBuffalo);
  z2.add(buffaloRig);

  const passingCloud = createDynamicCloud(z2, 0, 9.2, -16);
  passingCloud.group.scale.setScalar(1.35);

  // Compact handheld "ตำราฝนหลวง" held neatly at Soldier's side during Tribute Shot 18
  const fieldManual = createLabelPlane('ตำราฝนหลวง', 'ในหลวง ร.9', { w: 0.42, h: 0.28, bg: '#fef9e7', fg: '#1e3a8a', border: '#d97706' });
  fieldManual.position.set(0.42, 1.08, -0.65);
  fieldManual.visible = false;
  z2.add(fieldManual);

  const rainField = createRainCurtain(z2, 0, 0);

  // =========================================================================
  // ZONE 3 (x = 160): CLOUD-SEEDING SANDWICH ARENA & PILOT COCKPIT
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(160, 0, 0);
  root.add(z3);

  const seedCloud = createDynamicCloud(z3, 0, 2.2, -2.5);

  // Scaled-up Sandwich Attack Planes so BOTH planes are huge & unmistakable!
  const planeTop = new THREE.Group();
  planeTop.add(glbPlane.clone(true));
  planeTop.scale.setScalar(1.12);
  z3.add(planeTop);

  const planeBot = new THREE.Group();
  planeBot.add(glbPlane.clone(true));
  planeBot.scale.setScalar(1.12);
  z3.add(planeBot);

  const cockpit = createCockpitStage(z3, 22, 0, 0);
  const cockpitLight = new THREE.PointLight('#fff5db', 4.8, 8);
  cockpitLight.position.set(22, 2.1, 1.4);
  z3.add(cockpitLight);

  // =========================================================================
  // ZONE 4 (x = 240): BRIGHT WARM THAI HUT KITCHEN & REALISTIC SALT JAR
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(240, 0, 0);
  root.add(z4);

  const kFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toonMat('#ffffff', texPlank));
  kFloor.rotation.x = -Math.PI / 2; kFloor.receiveShadow = true; z4.add(kFloor);
  addMesh(z4, new THREE.BoxGeometry(12, 5.5, 0.22), toonMat('#9c6e44', texWood), 0, 2.75, -3.2);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#8c613a', texWood), -4.2, 2.75, 0);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#8c613a', texWood),  4.2, 2.75, 0);

  // Dedicated Warm Kitchen Ceiling Lantern Light so Farmer & Jar are BRIGHT & CLEAR!
  const kitchenLight = new THREE.PointLight('#ffe2a8', 7.5, 14);
  kitchenLight.position.set(0.2, 2.85, 0.85);
  z4.add(kitchenLight);

  // Wooden kitchen counter (height = 0.90m)
  addMesh(z4, roundedBoxGeo(3.4, 0.12, 1.25, 0.04), toonMat('#b87c4b', texWood), 0, 0.88, -1.25);
  addMesh(z4, new THREE.BoxGeometry(0.14, 0.86, 0.14), toonMat('#6e472b'), -1.4, 0.43, -1.6);
  addMesh(z4, new THREE.BoxGeometry(0.14, 0.86, 0.14), toonMat('#6e472b'),  1.4, 0.43, -1.6);

  // Retro Red Radio, Fish Sauce Bottle & Glowing Lantern
  addMesh(z4, roundedBoxGeo(0.52, 0.32, 0.22, 0.04), toonMat('#dc2626'), -1.10, 1.10, -1.35);
  addMesh(z4, new THREE.CylinderGeometry(0.08, 0.10, 0.40, 12), toonMat('#78350f'), 0.95, 1.14, -1.32);
  addMesh(z4, new THREE.CylinderGeometry(0.12, 0.14, 0.34, 12), new THREE.MeshBasicMaterial({ color: '#fde047' }), -0.72, 1.11, -1.52);

  // Realistic tabletop Clay Salt Jar sitting cleanly on counter at y = 0.94!
  const jarRig = new THREE.Group();
  jarRig.position.set(0.15, 0.94, -1.10);
  z4.add(jarRig);
  jarRig.add(glbJar);

  const jarLabel = createLabelPlane('เกลือ', '', { w: 0.22, h: 0.14, bg: '#fef3c7', fg: '#1e293b', border: '#92400e' });
  jarLabel.position.set(0, 0.20, 0.22);
  jarRig.add(jarLabel);

  // Clumped white salt mound inside jar mouth
  const saltClump = new THREE.Group();
  saltClump.position.set(0, 0.39, 0);
  jarRig.add(saltClump);
  const matClump = toonMat('#f8fafc', null, { roughness: 0.85 });
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.095, 0), matClump, -0.03, 0.02, 0.01);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.085, 0), matClump,  0.04, 0.03, -0.01);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.075, 0), matClump,  0.00, 0.06, 0.02);

  // Compact animated Clay Lid matched to 0.42m jar height!
  const jarLid = new THREE.Group();
  jarLid.position.set(0, 0.44, 0);
  jarRig.add(jarLid);
  addMesh(jarLid, new THREE.CylinderGeometry(0.15, 0.17, 0.045, 16), toonMat('#7c3a1d'), 0, 0, 0);
  addMesh(jarLid, new THREE.SphereGeometry(0.045, 10, 8), toonMat('#7c3a1d'), 0, 0.045, 0);

  const rainKitchen = createRainCurtain(z4, 0, 0.8);

  // =========================================================================
  // ZONE 5 (x = 320): MACRO SCIENCE — SALT CRYSTAL ABSORBING MOISTURE
  // =========================================================================
  const z5 = new THREE.Group();
  z5.position.set(320, 0, 0);
  root.add(z5);
  const saltSci = createSaltScienceRig(z5);

  // =========================================================================
  // VFX SYSTEM
  // =========================================================================
  const vfx = new VfxSystem(scene);
  vfx.addLoop('dust', [0.76, 0.35, -0.28], { count: 42, spread: [1.1, 2.2, 0.9], color: '#ffffff', activeRange: [0, 105] });
  vfx.addLoop('dust', [0.76, 0.35, -0.28], { count: 42, spread: [1.1, 2.2, 0.9], color: '#ffffff', activeRange: [560, 635] });
  vfx.addLoop('smokeStream', [160, 2.2, -2.5], { count: 28, spread: [5.2, 2.8, 1.8], color: '#e2e8f0', activeRange: [964, 1132] });
  vfx.addBurst('sparks', 750, [160, 2.2, -2.5], { duration: 30, count: 20, scale: 0.9, color: '#ffffff' });
  vfx.addBurst('sparks', 1930, [240.15, 1.40, -1.10], { duration: 28, count: 20, scale: 0.72, color: '#fde047' });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    soldierChar, farmerChar,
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

  refs.cargoStage.group.visible = Boolean(W.showCargo);
  if (W.showCargo) {
    refs.cargoStage.pourSack.rotation.z = -1.05 + Math.sin(f * 0.25) * 0.08;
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

  refs.passingCloud.group.position.x = -6 + ((f * 0.03) % 14);
  refs.fieldManual.visible = Boolean(W.showFieldManual);

  refs.rainField.group.visible = Boolean(W.showFieldRain);
  if (W.showFieldRain) {
    for (const r of refs.rainField.streaks) {
      r.m.position.y = ((r.ry - f * r.spd) % 7 + 7) % 7;
    }
  }

  // Soft Volumetric Cloud Scale & Storm Darkening
  const cScale = W.cloudScale ?? 1.0;
  refs.seedCloud.group.scale.setScalar(Math.max(0.01, cScale));
  refs.seedCloud.group.position.y = 2.2 + Math.sin(f * 0.08) * 0.12;
  const darkAmt = W.cloudDark ?? 0;
  refs.seedCloud.uniforms.uTopColor.value.setRGB(
    1.0 - darkAmt * 0.68,
    1.0 - darkAmt * 0.66,
    1.0 - darkAmt * 0.60
  );
  refs.seedCloud.uniforms.uBotColor.value.setRGB(
    0.55 - darkAmt * 0.44,
    0.71 - darkAmt * 0.56,
    0.89 - darkAmt * 0.68
  );

  refs.planeTop.visible = Boolean(W.showSandwich);
  refs.planeBot.visible = Boolean(W.showSandwich);
  if (W.showSandwich) {
    const u = W.sandwichU ?? 0.5;
    // Upper plane flies Left -> Right above cloud; Lower plane flies Right -> Left beneath cloud!
    refs.planeTop.position.set(-5.8 + u * 11.6, 4.15, -2.0);
    refs.planeTop.rotation.set(0, Math.PI * 0.5, 0.08);
    refs.planeBot.position.set(5.8 - u * 11.6, 0.42, -1.8);
    refs.planeBot.rotation.set(0, -Math.PI * 0.5, -0.08);
  }

  refs.cockpit.prop.rotation.z = f * 0.95;
  refs.cockpit.manual.visible = Boolean(W.showCockpitManual);

  const lidOpen = W.lidOpen ?? 0;
  refs.jarLid.position.set(lidOpen * 0.24, 0.44 + lidOpen * 0.20, -lidOpen * 0.08);
  refs.jarLid.rotation.z = -lidOpen * 0.52;
  refs.rainKitchen.group.visible = Boolean(W.showKitchenRain);
  if (W.showKitchenRain) {
    for (const r of refs.rainKitchen.streaks) {
      r.m.position.y = ((r.ry - f * r.spd) % 6 + 6) % 6;
    }
  }

  if (W.inScience) {
    const pull = W.sciencePull ?? 0;
    const drop = W.scienceDrop ?? 0;
    refs.saltSci.saltCube.rotation.set(f * 0.04, f * 0.06, 0.2);
    refs.saltSci.saltCube.visible = drop < 0.35;

    for (const td of refs.saltSci.tinyDrops) {
      const r = td.rad * (1 - pull * 0.88);
      const a = td.phi + f * 0.05;
      td.m.position.set(Math.cos(a) * r, 2.0 + td.yOff * (1 - pull * 0.85), Math.sin(a) * r * 0.5);
      td.m.visible = pull < 0.92;
    }

    const swell = Math.max(0.01, Math.min(1.22, pull * 1.22));
    refs.saltSci.bigDrop.scale.setScalar(swell);
    refs.saltSci.bigDrop.position.y = 2.0 - drop * drop * 5.2;
  }
}
