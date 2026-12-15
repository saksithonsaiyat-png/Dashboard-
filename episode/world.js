// 5-Zone V10 Reference-Grade Hybrid World for "ตำราฝนหลวง — เทเกลือออกจากเครื่องบิน"
import * as THREE from 'three';
import { wood, planks } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createOrganicTree } from '../engine/props-kit.js';
import { loadGlbModel } from '../engine/asset-loader.js';
import { VfxSystem } from '../engine/vfx.js';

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

/**
 * Bright Creamy-Sand Cracked Isan Drought Earth Texture (clean & airy like reference video!)
 */
function createCrackedEarthTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f0d79c';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220,185,118,0.34)' : 'rgba(250,232,185,0.34)';
    ctx.beginPath();
    ctx.arc((i * 83) % 512, (i * 137) % 512, 24 + (i % 4) * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#9c7848';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const pts = [];
  for (let gx = 0; gx < 6; gx++) {
    for (let gy = 0; gy < 6; gy++) {
      pts.push([gx * 86 + ((gx * 31 + gy * 17) % 44), gy * 86 + ((gx * 19 + gy * 41) % 44)]);
    }
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      if (Math.hypot(dx, dy) < 104) {
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo((pts[i][0] + pts[j][0]) * 0.5 + ((i % 3) - 1) * 7, (pts[i][1] + pts[j][1]) * 0.5 + ((j % 3) - 1) * 7);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Altitude Detailed Micro-Patchwork Isan Rice Fields Map (hundreds of tiny irregular plots,
 * pale straw / sand / muted green-gold variation, scattered tree-cluster dots & winding river!)
 */
function createAerialRiceMapTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e5cf94';
  ctx.fillRect(0, 0, 1024, 1024);

  const palette = ['#ebd79d', '#dfca8a', '#f2e2b2', '#d2bc7b', '#d9cc88', '#c7bd78', '#e6c985'];
  let seed = 42;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Draw irregular subdivided rice field strips (looks genuinely thousands of feet up!)
  let y = 0;
  while (y < 1024) {
    const rowH = 18 + Math.floor(rnd() * 26);
    let x = 0;
    while (x < 1024) {
      const colW = 20 + Math.floor(rnd() * 34);
      ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
      ctx.fillRect(x, y, colW, rowH);
      // Thin subtle earthen bund line
      ctx.strokeStyle = 'rgba(138, 114, 68, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x + 0.5, y + 0.5, colW - 1, rowH - 1);
      // Occasional tiny scattered dark-green tree clusters along field edges
      if (rnd() < 0.22) {
        const tx = x + 3 + rnd() * (colW - 6);
        const ty = y + 3 + rnd() * (rowH - 6);
        ctx.fillStyle = rnd() < 0.5 ? '#5b7a44' : '#4a6938';
        ctx.beginPath();
        ctx.arc(tx, ty, 2.2 + rnd() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      x += colW;
    }
    y += rowH;
  }

  // Winding dirt road & meandering Isan river with pale sandy banks
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d1b980';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(280, 0);
  ctx.bezierCurveTo(540, 260, 180, 660, 680, 1024);
  ctx.stroke();

  ctx.strokeStyle = '#6da6c9';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(280, 0);
  ctx.bezierCurveTo(540, 260, 180, 660, 680, 1024);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelPlane(text, subText, { w = 0.26, h = 0.18, bg = '#f8f0dc', fg = '#1e293b', border = '#8c6239' } = {}) {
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
  ctx.fillText(text, 128, subText ? 74 : 96);
  if (subText) {
    ctx.font = '700 30px "Kanit", sans-serif';
    ctx.fillStyle = '#b91c1c';
    ctx.fillText(subText, 128, 122);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
}

function createSculptedSaltSack(texBurlap, { showLabel = true, labelRotZ = 0 } = {}) {
  const g = new THREE.Group();
  const matSack = toonMat('#e5cca0', texBurlap, { roughness: 0.94 });
  const matRope = toonMat('#7c4a21', null, { roughness: 0.9 });

  const belly = addMesh(g, new THREE.SphereGeometry(0.24, 16, 12), matSack, 0, -0.06, 0);
  belly.scale.set(1.05, 1.38, 0.78);
  const topNeck = addMesh(g, new THREE.CylinderGeometry(0.10, 0.19, 0.24, 14), matSack, 0, 0.24, 0);
  topNeck.scale.set(1.0, 1.0, 0.78);
  addMesh(g, new THREE.TorusGeometry(0.11, 0.022, 8, 16), matRope, 0, 0.28, 0, Math.PI / 2, 0, 0);
  const cuff = addMesh(g, new THREE.CylinderGeometry(0.14, 0.09, 0.11, 14), matSack, 0, 0.35, 0);
  cuff.scale.set(1.0, 1.0, 0.78);
  addMesh(g, new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 0.37, 0, 0, 0, 0, false);

  if (showLabel) {
    const lbl = createLabelPlane('เกลือ', '50 กก.', { w: 0.26, h: 0.18, bg: '#faf1db', fg: '#1e293b', border: '#8c6239' });
    lbl.position.set(0, -0.04, 0.195);
    lbl.rotation.z = labelRotZ;
    g.add(lbl);
  }
  return g;
}

/**
 * Zone 1: White Royal Rainmaking Airplane Open Cargo Door with Green/Red Stripes & Micro-Fields Below!
 */
function createCargoDoorAndSack(parent, texBurlap) {
  const g = new THREE.Group();
  parent.add(g);

  const matHull = toonMat('#f1f5f9', null, { roughness: 0.42, metalness: 0.12 });
  const matGreen = toonMat('#16a34a', null, { roughness: 0.45 });
  const matRed = toonMat('#dc2626', null, { roughness: 0.45 });
  const matFloor = toonMat('#64748b', null, { roughness: 0.78 });

  // White cabin floor, left fuselage wall, ceiling & exterior green/red aviation livery stripes!
  addMesh(g, roundedBoxGeo(2.8, 0.14, 2.4, 0.04), matFloor, -0.55, 0, -0.1);
  addMesh(g, roundedBoxGeo(0.26, 2.7, 2.6, 0.04), matHull, -1.85, 1.35, -0.1);
  addMesh(g, roundedBoxGeo(2.8, 0.24, 2.6, 0.04), matHull, -0.55, 2.68, -0.1);
  // Crisp aviation stripes running along outer edge of cargo doorframe
  addMesh(g, new THREE.BoxGeometry(0.12, 0.14, 2.62), matGreen, -1.72, 0.22, -0.1, 0, 0, 0, false);
  addMesh(g, new THREE.BoxGeometry(0.12, 0.07, 2.62), matRed,   -1.72, 0.34, -0.1, 0, 0, 0, false);

  for (let i = 0; i < 3; i++) {
    const sp = createSculptedSaltSack(texBurlap, { showLabel: false });
    sp.position.set(-1.18, 0.24 + i * 0.28, -0.55);
    sp.rotation.set(Math.PI * 0.48, 0.25 * i, 0.15);
    sp.scale.setScalar(0.85);
    g.add(sp);
  }

  const pourSack = createSculptedSaltSack(texBurlap, { showLabel: true, labelRotZ: 2.12 });
  pourSack.position.set(0.32, 0.94, -0.22);
  pourSack.rotation.set(0.06, 0.12, -2.12);
  pourSack.scale.setScalar(1.06);
  g.add(pourSack);

  const saltStream = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 2.1, 12),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78 })
  );
  saltStream.position.set(0.76, -0.20, -0.22);
  saltStream.rotation.z = 0.18;
  saltStream.userData.hideInNd = true;
  g.add(saltStream);

  return { group: g, pourSack, saltStream };
}

/**
 * Distant Hazy Pale Blue-Green Forest Treeline Ring (Atmospheric Perspective behind Isan palms!)
 */
function createDistantTreeline(parent) {
  const g = new THREE.Group();
  parent.add(g);
  const matFar1 = toonMat('#88aba8', null, { roughness: 0.95 });
  const matFar2 = toonMat('#9bb8b0', null, { roughness: 0.95 });
  for (let i = 0; i < 28; i++) {
    const ang = ((i / 28) - 0.5) * Math.PI * 1.45;
    const dist = 36 + (i % 3) * 6;
    const tx = Math.sin(ang) * dist;
    const tz = -Math.cos(ang) * dist - 6;
    const rad = 3.2 + (i % 4) * 1.4;
    const bush = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), i % 2 === 0 ? matFar1 : matFar2);
    bush.position.set(tx, -0.2, tz);
    bush.scale.set(1.5, 0.62 + (i % 3) * 0.18, 1.0);
    bush.userData.hideInNd = true;
    g.add(bush);
  }
  return g;
}

/**
 * Crisp 2-Step Cel-Shaded Dynamic Rainmaking Cloud (clean white top / sharp cel shadow / storm black!)
 */
function createDynamicCloud(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const uniforms = {
    uTopColor: { value: new THREE.Color('#ffffff') },
    uBotColor: { value: new THREE.Color('#a6c2e3') },
    uSunDir: { value: new THREE.Vector3(0.35, 0.72, 0.55).normalize() },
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
        float lit = clamp((n.y * 0.5 + 0.5) * 0.62 + max(0.0, dot(n, normalize(uSunDir))) * 0.45, 0.0, 1.0);
        // Clean 2-step anime/cel-shaded light break!
        float cel = smoothstep(0.44, 0.56, lit);
        vec3 col = mix(uBotColor, uTopColor, cel);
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
    m.userData.isCloud = true;
    m.userData.hideInNd = true;
    g.add(m);
  }
  return { group: g, uniforms };
}

function createCockpitStage(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matDash = toonMat('#18181b', null, { roughness: 0.55 });
  const matBezel = toonMat('#3f3f46', null, { roughness: 0.4, metalness: 0.4 });
  const matFrame = toonMat('#27272a', null, { roughness: 0.45 });

  addMesh(g, roundedBoxGeo(2.5, 0.74, 0.65, 0.06), matDash, 0, 0.42, 0.55);
  addMesh(g, new THREE.BoxGeometry(0.10, 2.2, 0.10), matFrame, -1.18, 1.55, 0.45);
  addMesh(g, new THREE.BoxGeometry(0.10, 2.2, 0.10), matFrame,  1.18, 1.55, 0.45);
  addMesh(g, new THREE.BoxGeometry(2.46, 0.14, 0.14), matFrame, 0, 2.55, 0.45);

  for (let i = -2; i <= 2; i++) {
    addMesh(g, new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14), matBezel, i * 0.24, 0.66, 0.88, Math.PI / 2, 0, 0, false);
    addMesh(g, new THREE.CylinderGeometry(0.068, 0.068, 0.035, 14), new THREE.MeshBasicMaterial({ color: i === 0 ? '#0ea5e9' : '#22c55e' }), i * 0.24, 0.66, 0.885, Math.PI / 2, 0, 0, false);
  }

  const prop = new THREE.Group();
  prop.position.set(0, 1.38, -1.95);
  g.add(prop);
  const matProp = new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.35 });
  addMesh(prop, new THREE.BoxGeometry(1.65, 0.09, 0.03), matProp, 0, 0, 0, 0, 0, 0, false);
  addMesh(prop, new THREE.BoxGeometry(0.09, 1.65, 0.03), matProp, 0, 0, 0, 0, 0, 0, false);

  return { group: g, prop };
}

/**
 * Zone 5 Macro Science Scene (0:40–0:44 Reference Look!):
 * Pastel clouds ring + single soft diagonal sunbeam + white salt cube visible INSIDE clear blue droplet!
 */
function createSaltScienceRig(parent) {
  const g = new THREE.Group();
  parent.add(g);

  // Soft pastel cloud framing around macro background
  const matBgCloud = new THREE.MeshBasicMaterial({ color: '#eef7ff', transparent: true, opacity: 0.92 });
  const bgCoords = [[-2.4, 3.3, -2.5, 1.2], [2.3, 3.1, -2.5, 1.3], [-2.2, 0.4, -2.5, 1.4], [2.5, 0.5, -2.5, 1.25]];
  for (const [cx, cy, cz, r] of bgCoords) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), matBgCloud);
    m.position.set(cx, cy, cz);
    m.scale.set(1.3, 0.78, 0.5);
    m.userData.hideInNd = true;
    g.add(m);
  }

  // Single delicate diagonal warm sunbeam shaft
  const rayMat = new THREE.MeshBasicMaterial({
    color: '#fff7d6', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const ray = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 8.5), rayMat);
  ray.position.set(0.3, 2.2, -1.6);
  ray.rotation.z = -0.35;
  ray.userData.hideInNd = true;
  g.add(ray);

  // Sparkling crystalline white Salt Cube — stays visible INSIDE the swelling clear raindrop!
  const saltCube = addMesh(g, roundedBoxGeo(0.42, 0.42, 0.42, 0.05), new THREE.MeshStandardMaterial({
    color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.1,
  }), 0, 2.0, 0, 0.4, 0.5, 0.2, false);
  saltCube.userData.hideInNd = true;

  const matDrop = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.08, transparent: true, opacity: 0.85 });
  const tinyDrops = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), matDrop);
    m.userData.hideInNd = true;
    g.add(m);
    const phi = (i / 16) * Math.PI * 2;
    const rad = 1.45 + (i % 3) * 0.48;
    const yOff = ((i % 5) - 2) * 0.36;
    tinyDrops.push({ m, phi, rad, yOff });
  }

  // Translucent glossy Giant Raindrop enveloping the white salt cube!
  const bigDrop = new THREE.Group();
  bigDrop.position.set(0, 2.0, 0);
  g.add(bigDrop);
  const matBig = new THREE.MeshStandardMaterial({
    color: '#38bdf8', roughness: 0.05, metalness: 0.08, transparent: true, opacity: 0.46, depthWrite: false,
  });
  const bSph = addMesh(bigDrop, new THREE.SphereGeometry(0.64, 24, 18), matBig, 0, -0.08, 0, 0, 0, 0, false);
  const bCone = addMesh(bigDrop, new THREE.ConeGeometry(0.60, 1.02, 24), matBig, 0, 0.56, 0, 0, 0, 0, false);
  bSph.userData.hideInNd = true;
  bCone.userData.hideInNd = true;
  // Crisp white specular glint crescent on droplet surface
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
  glint.position.set(-0.24, 0.18, 0.48);
  glint.scale.set(0.55, 1.35, 0.4);
  glint.userData.hideInNd = true;
  bigDrop.add(glint);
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

  const hemi = new THREE.HemisphereLight('#78b8f5', '#6b5c42', 0.52);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffe8b5', 3.05);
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

  const fillLight = new THREE.DirectionalLight('#d8eaff', 0.82);
  fillLight.position.set(-10, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#0c62d8', mid: '#56aef7', horizon: '#f4f1e4', sunColor: '#fff0b8', sunDir: [0.35, 0.30, -0.88], sunSize: 1.0,
  });
  const clouds = createCloudCluster(root, 12, 42, 12.0, -44);

  const texCracked = createCrackedEarthTex();
  const texAerialMap = createAerialRiceMapTex();
  const texBurlap = createBurlapTex();
  const texPlank = planks({ seed: 44, base: '#b07e54', rx: 5, ry: 5 });
  const texWood = wood({ seed: 55, base: '#946742', rx: 2, ry: 2 });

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
      targetLength: 3.15, rotY: MODEL_YAW.water_buffalo,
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
      targetHeight: 0.44, rotY: MODEL_YAW.clay_jar,
      fallback: () => {
        const g = new THREE.Group();
        addMesh(g, new THREE.CylinderGeometry(0.16, 0.14, 0.42, 16), toonMat('#9a5230'), 0, 0.21, 0);
        return g;
      },
    }),
  ]);

  // =========================================================================
  // ZONE 1 (x = 0): MASSIVE 600x600 MICRO-PATCHWORK MAP & AIRPLANE CARGO DOOR
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  // Massive 600x600 patchwork plain melting seamlessly into creamy horizon fog (zero hard edges!)
  const aerialMap = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    toonMat('#ffffff', texAerialMap, { roughness: 0.96 })
  );
  aerialMap.rotation.x = -Math.PI / 2;
  aerialMap.position.set(0, -18, -35);
  aerialMap.userData.hideInNd = true;
  z1.add(aerialMap);

  const cargoStage = createCargoDoorAndSack(z1, texBurlap);
  const cabinLight = new THREE.PointLight('#fff5de', 4.8, 10);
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
  // ZONE 2 (x = 380): BRIGHT CREAMY-SAND CRACKED ISAN FIELD + DISTANT FOREST
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(380, 0, 0);
  root.add(z2);

  const dryGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), toonMat('#fff5db', texCracked, { roughness: 0.95 }));
  dryGround.rotation.x = -Math.PI / 2;
  dryGround.receiveShadow = true;
  z2.add(dryGround);

  // Hazy pale blue-green treeline behind palms for atmospheric depth!
  createDistantTreeline(z2);

  addMesh(z2, roundedBoxGeo(46, 0.24, 0.65, 0.08), toonMat('#c9ab72'), 0, 0.10, -4.5);
  addMesh(z2, roundedBoxGeo(0.65, 0.24, 34, 0.08), toonMat('#c9ab72'), -5.5, 0.10, -4.0);
  for (let i = 0; i < 18; i++) {
    const gx = -8 + i * 0.95, gz = -4.5 + ((i % 3) - 1) * 0.25;
    addMesh(z2, new THREE.ConeGeometry(0.16, 0.55, 6), toonMat('#d4b85e'), gx, 0.28, gz, 0, i, (i % 2 ? 0.18 : -0.18));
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

  const buffaloRig = new THREE.Group();
  buffaloRig.position.set(0.65, 0, -1.95);
  buffaloRig.rotation.y = -Math.PI * 0.45;
  buffaloRig.add(glbBuffalo);
  z2.add(buffaloRig);

  const passingCloud = createDynamicCloud(z2, 0, 9.2, -16);
  passingCloud.group.scale.setScalar(1.35);

  const rainField = createRainCurtain(z2, 0, 0);

  // =========================================================================
  // ZONE 3 (x = 660): CLOUD-SEEDING SANDWICH ARENA & PILOT COCKPIT
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(660, 0, 0);
  root.add(z3);

  const seedCloud = createDynamicCloud(z3, 0, 2.2, -2.5);

  const planeTop = new THREE.Group();
  planeTop.add(glbPlane.clone(true));
  planeTop.scale.setScalar(1.32);
  z3.add(planeTop);

  const planeBot = new THREE.Group();
  planeBot.add(glbPlane.clone(true));
  planeBot.scale.setScalar(1.32);
  z3.add(planeBot);

  const cockpit = createCockpitStage(z3, 22, 0, 0);
  const cockpitLight = new THREE.PointLight('#fff5db', 4.8, 8);
  cockpitLight.position.set(22, 2.1, 1.4);
  z3.add(cockpitLight);

  // =========================================================================
  // ZONE 4 (x = 840): RUSTIC THAI KITCHEN WITH WALL-MOUNTED SHELF (ZERO CLIPPING!)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(840, 0, 0);
  root.add(z4);

  const kFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toonMat('#ffffff', texPlank));
  kFloor.rotation.x = -Math.PI / 2; kFloor.receiveShadow = true; z4.add(kFloor);
  addMesh(z4, new THREE.BoxGeometry(12, 5.5, 0.22), toonMat('#b08358', texWood), 0, 2.75, -2.2);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#9e7249', texWood), -4.2, 2.75, 0);
  addMesh(z4, new THREE.BoxGeometry(0.22, 5.5, 10), toonMat('#9e7249', texWood),  4.2, 2.75, 0);

  const kitchenLight = new THREE.PointLight('#ffebd0', 11.5, 18);
  kitchenLight.position.set(0.1, 2.8, 1.4);
  z4.add(kitchenLight);

  // Chest-height Wall-Mounted Rustic Wooden Shelf (z = -1.80 -> ZERO leg/body obstruction!)
  addMesh(z4, roundedBoxGeo(3.2, 0.10, 0.64, 0.03), toonMat('#cc905c', texWood), 0, 1.02, -1.80);
  addMesh(z4, new THREE.BoxGeometry(0.10, 0.42, 0.46), toonMat('#734c2e'), -1.15, 0.78, -1.86);
  addMesh(z4, new THREE.BoxGeometry(0.10, 0.42, 0.46), toonMat('#734c2e'),  1.15, 0.78, -1.86);

  // Retro Red Radio, Fish Sauce Bottle & Warm Lantern sitting neatly on wall shelf
  addMesh(z4, roundedBoxGeo(0.46, 0.28, 0.20, 0.04), toonMat('#dc2626'), -1.02, 1.21, -1.82);
  addMesh(z4, new THREE.CylinderGeometry(0.07, 0.09, 0.36, 12), toonMat('#78350f'), 0.96, 1.25, -1.80);
  addMesh(z4, new THREE.CylinderGeometry(0.11, 0.13, 0.32, 12), new THREE.MeshBasicMaterial({ color: '#fde047' }), -0.60, 1.23, -1.88);

  // Hero Clay Salt Jar sitting cleanly on wall shelf at right-center (x = +0.34, y = 1.07, z = -1.72)
  const jarRig = new THREE.Group();
  jarRig.position.set(0.34, 1.07, -1.72);
  z4.add(jarRig);
  jarRig.add(glbJar);

  const jarLabel = createLabelPlane('เกลือ', '', { w: 0.22, h: 0.14, bg: '#fef3c7', fg: '#1e293b', border: '#92400e' });
  jarLabel.position.set(0, 0.21, 0.22);
  jarRig.add(jarLabel);

  const saltClump = new THREE.Group();
  saltClump.position.set(0, 0.41, 0);
  jarRig.add(saltClump);
  const matClump = toonMat('#f8fafc', null, { roughness: 0.85 });
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.095, 0), matClump, -0.03, 0.02, 0.01);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.085, 0), matClump,  0.04, 0.03, -0.01);
  addMesh(saltClump, new THREE.DodecahedronGeometry(0.075, 0), matClump,  0.00, 0.06, 0.02);

  const jarLid = new THREE.Group();
  jarLid.position.set(0, 0.46, 0);
  jarRig.add(jarLid);
  addMesh(jarLid, new THREE.CylinderGeometry(0.15, 0.17, 0.045, 16), toonMat('#7c3a1d'), 0, 0, 0);
  addMesh(jarLid, new THREE.SphereGeometry(0.045, 10, 8), toonMat('#7c3a1d'), 0, 0.045, 0);

  const rainKitchen = createRainCurtain(z4, 0, 0.4);

  // =========================================================================
  // ZONE 5 (x = 980): MACRO SCIENCE — SALT CUBE INSIDE CLEAR DROPLET
  // =========================================================================
  const z5 = new THREE.Group();
  z5.position.set(980, 0, 0);
  root.add(z5);
  const saltSci = createSaltScienceRig(z5);

  const vfx = new VfxSystem(scene);
  vfx.addLoop('dust', [0.76, 0.30, -0.22], { count: 42, spread: [1.0, 2.2, 0.9], color: '#ffffff', activeRange: [0, 105] });
  vfx.addLoop('dust', [0.76, 0.30, -0.22], { count: 42, spread: [1.0, 2.2, 0.9], color: '#ffffff', activeRange: [560, 635] });
  vfx.addLoop('smokeStream', [660, 2.2, -2.5], { count: 28, spread: [5.2, 2.8, 1.8], color: '#e2e8f0', activeRange: [964, 1132] });
  vfx.addBurst('sparks', 750, [660, 2.2, -2.5], { duration: 30, count: 20, scale: 0.9, color: '#ffffff' });
  vfx.addBurst('sparks', 1930, [840.34, 1.54, -1.72], { duration: 28, count: 20, scale: 0.72, color: '#fde047' });

  return {
    hemi, sun, fillLight, sky, clouds, vfx,
    cargoStage, aerialPlane, skySaltGroup, skySaltFlakes,
    buffaloRig, passingCloud, rainField,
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
    refs.cargoStage.pourSack.rotation.z = -2.12 + Math.sin(f * 0.25) * 0.08;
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
  refs.buffaloRig.visible = W.showBuffalo !== false;
  refs.rainField.group.visible = Boolean(W.showFieldRain);
  if (W.showFieldRain) {
    for (const r of refs.rainField.streaks) {
      r.m.position.y = ((r.ry - f * r.spd) % 7 + 7) % 7;
    }
  }

  const cScale = W.cloudScale ?? 1.0;
  refs.seedCloud.group.scale.setScalar(Math.max(0.01, cScale));
  refs.seedCloud.group.position.y = 2.2 + Math.sin(f * 0.08) * 0.12;
  const darkAmt = W.cloudDark ?? 0;
  refs.seedCloud.uniforms.uTopColor.value.setRGB(1.0 - darkAmt * 0.72, 1.0 - darkAmt * 0.70, 1.0 - darkAmt * 0.64);
  refs.seedCloud.uniforms.uBotColor.value.setRGB(0.65 - darkAmt * 0.56, 0.76 - darkAmt * 0.64, 0.89 - darkAmt * 0.72);

  refs.planeTop.visible = Boolean(W.showSandwich);
  refs.planeBot.visible = Boolean(W.showSandwich);
  if (W.showSandwich) {
    const u = W.sandwichU ?? 0.5;
    refs.planeTop.position.set(-3.4 + u * 6.8, 3.80, -1.4);
    refs.planeTop.rotation.set(0, Math.PI * 0.5, 0.08);
    refs.planeBot.position.set(3.4 - u * 6.8, 0.68, -1.1);
    refs.planeBot.rotation.set(0, -Math.PI * 0.5, -0.08);
  }

  refs.cockpit.prop.rotation.z = f * 0.95;

  const lidOpen = W.lidOpen ?? 0;
  refs.jarLid.position.set(lidOpen * 0.24, 0.46 + lidOpen * 0.20, -lidOpen * 0.08);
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
    const fallY = 2.0 - drop * drop * 4.8;
    // Salt cube stays clearly visible INSIDE the translucent raindrop as it swells & falls!
    refs.saltSci.saltCube.visible = true;
    refs.saltSci.saltCube.position.y = fallY;
    refs.saltSci.saltCube.rotation.set(f * 0.04, f * 0.06, 0.2);

    for (const td of refs.saltSci.tinyDrops) {
      const r = td.rad * (1 - pull * 0.88);
      const a = td.phi + f * 0.05;
      td.m.position.set(Math.cos(a) * r, 2.0 + td.yOff * (1 - pull * 0.85), Math.sin(a) * r * 0.5);
      td.m.visible = pull < 0.92;
    }

    const swell = Math.max(0.01, Math.min(1.22, pull * 1.22));
    refs.saltSci.bigDrop.scale.setScalar(swell);
    refs.saltSci.bigDrop.position.y = fallY;
  }
}
