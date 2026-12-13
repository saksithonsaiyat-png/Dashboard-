// 5-Zone Tontorpai-Grade 3D World for "The Shed at Dulwich" (V7 9:16)
// Uses engine/world-kit.js + engine/paint.js for vibrant textures, clouds, trees & emissive bloom
import * as THREE from 'three';
import { planks, grass, wood, stone, tiles } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster, createStylizedTree } from '../engine/world-kit.js';

function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeSignTexture(line1, line2, bg = '#2b1e16', fg = '#ffe047') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = '800 56px "Kanit", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(line1, 256, 98);
  g.fillStyle = '#f8fafc'; g.font = '700 34px "Kanit", sans-serif';
  g.fillText(line2, 256, 174);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Lights
  const hemi = new THREE.HemisphereLight('#d6eeff', '#5e7a48', 1.0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff5db', 1.55);
  sun.position.set(10, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 55;
  const ext = 12;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  // Sky Dome & Drifting 3D Clouds
  const sky = createSkyDome(scene, { top: '#2575e6', horizon: '#bce3ff', sunColor: '#fff2b2', sunSize: 0.85 });
  const clouds = createCloudCluster(root, 10, 45, 10.5, -20);

  // Painted Textures from engine/paint.js
  const texGrass = grass({ seed: 21, rx: 10, ry: 10 });
  const texPlank = planks({ seed: 31, base: '#9e6b43', rx: 2, ry: 2 });
  const texWood = wood({ seed: 41, base: '#784c2c', rx: 2, ry: 2 });
  const texStone = stone({ seed: 51, base: '#7a808f', rx: 4, ry: 4 });
  const texTile = tiles({ seed: 61, base: '#e2e8f0', accent: '#cbd5e1', rx: 4, ry: 4 });

  const matGrass = toonMat('#ffffff', texGrass);
  const matPlank = toonMat('#ffffff', texPlank);
  const matWood = toonMat('#ffffff', texWood);
  const matStone = toonMat('#ffffff', texStone);
  const matTile = toonMat('#ffffff', texTile);
  const matRoof = toonMat('#475569');
  const matMetal = toonMat('#334155');
  const matGold = toonMat('#facc15');
  const matRed = toonMat('#dc2626');
  const matWhite = toonMat('#f8fafc');
  const matGlowWarm = new THREE.MeshBasicMaterial({ color: '#ffe58f' });
  const matGlowCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const matGlowGold = new THREE.MeshBasicMaterial({ color: '#ffdf4d' });

  // =========================================================================
  // ZONE 1 (x = 0): BACKYARD SHED GARDEN (Shots 1, 2, 8 - Seamless Loop)
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const lawn1 = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), matGrass);
  lawn1.rotation.x = -Math.PI / 2; lawn1.receiveShadow = true; z1.add(lawn1);

  // Backyard wooden fence behind shed
  for (let i = -6; i <= 6; i++) {
    addBox(z1, 1.35, 2.0, 0.14, matWood, i * 1.4, 1.0, -5.8);
  }
  // Multi-puff Stylized Trees (left & right background framing)
  createStylizedTree(z1, -4.6, -4.4, { scale: 1.15, leafColor: '#3f8a3c' });
  createStylizedTree(z1, 4.4, -4.6, { scale: 1.05, leafColor: '#4da342' });
  createStylizedTree(z1, -2.5, -7.2, { scale: 1.35, leafColor: '#367536' });

  // Wooden Backyard Shed (placed at z = -3.4 -> plenty of clearance so characters at z=0 never clip!)
  const shedG = new THREE.Group();
  shedG.position.set(0, 0, -3.4);
  z1.add(shedG);
  addBox(shedG, 3.4, 2.6, 2.6, matPlank, 0, 1.3, 0);
  // Slanted roof
  addBox(shedG, 3.9, 0.18, 3.2, matRoof, 0, 2.75, 0, 0.14, 0, 0);
  // Shed door (slightly crooked rustic charm)
  addBox(shedG, 1.15, 2.1, 0.12, matWood, -0.35, 1.05, 1.32);
  // Small shed window
  addBox(shedG, 0.72, 0.72, 0.12, toonMat('#bae6fd'), 0.85, 1.55, 1.32);
  // Rustic junk prop boxes beside shed (far enough from characters)
  addBox(shedG, 0.65, 0.55, 0.65, toonMat('#b45309'), -2.25, 0.275, 0.4);
  addBox(shedG, 0.52, 0.42, 0.52, toonMat('#92400e'), -2.15, 0.76, 0.35, 0, 0.3, 0);

  // Fancy "THE SHED AT DULWICH" Sign (animates dropping down in Shot 2)
  const signTex = makeSignTexture('THE SHED', 'AT DULWICH • LONDON');
  const signMesh = addBox(shedG, 2.1, 0.92, 0.10, new THREE.MeshBasicMaterial({ map: signTex }), 0, 2.45, 1.48);

  // Foreground grass tufts for crisp Parallax (kept at edges x=±1.8, z=+2.8)
  for (const [gx, gz] of [[-1.9, 2.6], [1.9, 2.5], [-2.4, 1.2], [2.3, 1.4]]) {
    const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), toonMat('#4ea644'));
    tuft.position.set(gx, 0.22, gz); tuft.scale.set(1.2, 0.7, 1.0);
    z1.add(tuft);
  }

  // =========================================================================
  // ZONE 2 (x = 30): MACRO FAKE FOOD STUDIO TABLE (Shot 3 Cutaway)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(30, 0, 0);
  root.add(z2);

  const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), matTile);
  studioFloor.rotation.x = -Math.PI / 2; studioFloor.receiveShadow = true; z2.add(studioFloor);
  addBox(z2, 16, 6, 0.3, toonMat('#1e293b'), 0, 3, -4.5);

  // Studio Photography Table
  addBox(z2, 3.6, 0.14, 1.8, matWood, 0, 0.95, 0);
  addBox(z2, 0.14, 0.95, 0.14, matMetal, -1.6, 0.475, -0.7);
  addBox(z2, 0.14, 0.95, 0.14, matMetal, 1.6, 0.475, -0.7);
  addBox(z2, 0.14, 0.95, 0.14, matMetal, -1.6, 0.475, 0.7);
  addBox(z2, 0.14, 0.95, 0.14, matMetal, 1.6, 0.475, 0.7);

  // Glowing Overhead Studio Softbox Light
  addBox(z2, 1.4, 0.12, 0.9, matGlowWarm, 0, 2.9, 0);
  const studioSpot = new THREE.PointLight('#fff3d1', 2.8, 8);
  studioSpot.position.set(0, 2.5, 0.4); z2.add(studioSpot);

  // 3 Giant "Michelin" Fake Food Plates (Macro Reveal!)
  const plateGeo = new THREE.CylinderGeometry(0.46, 0.38, 0.06, 20);

  // Plate A (Left): Toilet Bleach Tablet "Fried Egg"
  const p1 = new THREE.Group(); p1.position.set(-1.05, 1.05, 0.1); z2.add(p1);
  p1.add(new THREE.Mesh(plateGeo, matWhite));
  const eggWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 16), toonMat('#e0f2fe'));
  eggWhite.position.y = 0.06; p1.add(eggWhite);
  const bleachYolk = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), toonMat('#facc15'));
  bleachYolk.position.y = 0.12; bleachYolk.scale.set(1, 0.6, 1); p1.add(bleachYolk);

  // Plate B (Center): Shaving Foam "Gourmet Whipped Cream" Swirl
  const p2 = new THREE.Group(); p2.position.set(0, 1.05, 0.1); z2.add(p2);
  p2.add(new THREE.Mesh(plateGeo, matWhite));
  const foamSwirl = new THREE.Group(); p2.add(foamSwirl);
  for (let i = 0; i < 4; i++) {
    const r = 0.26 - i * 0.055;
    const tier = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), matWhite);
    tier.position.y = 0.12 + i * 0.12; tier.scale.set(1.1, 0.72, 1.1);
    foamSwirl.add(tier);
  }
  // Shaving foam spray can beside plate
  const sprayCan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 14), toonMat('#2563eb'));
  sprayCan.position.set(0.45, 0.28, -0.35); p2.add(sprayCan);
  const sprayCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.12, 12), matRed);
  sprayCap.position.set(0.45, 0.58, -0.35); p2.add(sprayCap);

  // Plate C (Right): Painted Kitchen Sponge "Wagyu Steak"
  const p3 = new THREE.Group(); p3.position.set(1.05, 1.05, 0.1); z2.add(p3);
  p3.add(new THREE.Mesh(plateGeo, matWhite));
  addBox(p3, 0.52, 0.14, 0.34, toonMat('#7c2d12'), 0, 0.10, 0, 0, 0.2, 0);
  // Yellow sponge core peeking from bottom edge
  addBox(p3, 0.53, 0.05, 0.35, toonMat('#fde047'), 0, 0.04, 0, 0, 0.2, 0);

  // =========================================================================
  // ZONE 3 (x = 60): LONDON #1 RANKING PODIUM & RISING BARS (Shot 4)
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(60, 0, 0);
  root.add(z3);

  const floor3 = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), matStone);
  floor3.rotation.x = -Math.PI / 2; floor3.receiveShadow = true; z3.add(floor3);

  // London skyline silhouettes in background (including Big Ben tower)
  addBox(z3, 1.6, 7.5, 1.6, toonMat('#334155'), -4.5, 3.75, -9.5);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), matGlowWarm);
  clockFace.position.set(-4.5, 6.2, -8.68); z3.add(clockFace);
  addBox(z3, 2.8, 5.2, 2.2, toonMat('#1e293b'), 4.2, 2.6, -9.5);
  addBox(z3, 2.4, 4.0, 2.0, toonMat('#283548'), 0.8, 2.0, -10.2);

  // Animated Ranking Pillars (The Shed bar rockets past 3 rival London restaurants!)
  addBox(z3, 0.72, 1.4, 0.72, toonMat('#64748b'), -1.5, 0.7, -2.5);
  addBox(z3, 0.72, 2.0, 0.72, toonMat('#475569'), -0.5, 1.0, -2.5);
  addBox(z3, 0.72, 2.5, 0.72, toonMat('#334155'), 0.5, 1.25, -2.5);
  const rankBarHero = addBox(z3, 0.88, 3.6, 0.88, matGlowGold, 1.55, 1.8, -2.5);

  // Glowing floating 5-star cluster above #1 bar
  const starGroup = new THREE.Group();
  starGroup.position.set(1.55, 4.1, -2.5);
  z3.add(starGroup);
  for (let i = -2; i <= 2; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), matGlowGold);
    st.position.set(i * 0.42, Math.abs(i) * -0.08, 0);
    starGroup.add(st);
  }

  // =========================================================================
  // ZONE 4 (x = 90): VIP VELVET ROPE GATE (Shot 5)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(90, 0, 0);
  root.add(z4);

  const floor4 = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), matStone);
  floor4.rotation.x = -Math.PI / 2; floor4.receiveShadow = true; z4.add(floor4);
  // Red carpet leading to gate
  addBox(z4, 2.4, 0.04, 7.5, matRed, 0, 0.02, 0.5);
  // Iron garden gate arch
  addBox(z4, 0.35, 3.2, 0.35, matMetal, -1.8, 1.6, -2.2);
  addBox(z4, 0.35, 3.2, 0.35, matMetal, 1.8, 1.6, -2.2);
  addBox(z4, 4.0, 0.35, 0.35, matMetal, 0, 3.2, -2.2);
  // Velvet rope barrier (placed at z = -0.7 -> VIPs stand at z=+0.5, Oobah stands at z=-2.0 -> zero clipping!)
  addBox(z4, 0.14, 1.0, 0.14, matGold, -1.5, 0.5, -0.7);
  addBox(z4, 0.14, 1.0, 0.14, matGold, 1.5, 0.5, -0.7);
  addBox(z4, 3.0, 0.09, 0.09, matRed, 0, 0.78, -0.7);

  // =========================================================================
  // ZONE 5 (x = 120): FAIRY-LIGHT NIGHT BISTRO & SECRET MICROWAVE (Shots 6 & 7)
  // =========================================================================
  const z5 = new THREE.Group();
  z5.position.set(120, 0, 0);
  root.add(z5);

  const floor5 = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), matGrass);
  floor5.rotation.x = -Math.PI / 2; floor5.receiveShadow = true; z5.add(floor5);

  // Night Shed Backdrop
  addBox(z5, 4.4, 2.8, 2.4, matPlank, 0, 1.4, -3.6);
  addBox(z5, 4.8, 0.18, 2.8, matRoof, 0, 2.88, -3.6);

  // Warm Glowing Fairy Lights draped overhead (Triggers V7 Emissive Bloom!)
  const fairyBulbs = [];
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.55;
    const sag = 2.95 - (1 - Math.pow(i / 5, 2)) * 0.45;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), matGlowWarm);
    bulb.position.set(x, sag, -1.6);
    z5.add(bulb);
    fairyBulbs.push(bulb);
  }
  const bistroLight = new THREE.PointLight('#ffbe55', 3.4, 11);
  bistroLight.position.set(0, 2.5, -0.8); z5.add(bistroLight);

  // Romantic Candlelit Dinner Table (Front-Left: x = -0.6, z = 0.0)
  const dTable = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 18), matWhite);
  dTable.position.set(-0.6, 0.86, 0.0); dTable.castShadow = true; z5.add(dTable);
  const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.20, 0.86, 12), matMetal);
  dLeg.position.set(-0.6, 0.43, 0.0); z5.add(dLeg);
  // Candle glowing on table
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8), matWhite);
  candle.position.set(-0.6, 0.99, 0.0); z5.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), matGlowWarm);
  flame.position.set(-0.6, 1.12, 0.0); z5.add(flame);

  // Secret Backroom Microwave Counter (Right side: x = +3.2, z = -1.6)
  addBox(z5, 1.8, 0.92, 1.0, matWood, 3.2, 0.46, -1.6);
  // 3D Microwave with Glowing Cyan Window
  addBox(z5, 0.95, 0.56, 0.62, matWhite, 3.2, 1.20, -1.6);
  const mwWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), matGlowCyan);
  mwWindow.position.set(3.08, 1.20, -1.28); z5.add(mwWindow);
  const mwLight = new THREE.PointLight('#38bdf8', 2.2, 5.5);
  mwLight.position.set(3.2, 1.25, -0.8); z5.add(mwLight);
  // Supermarket frozen dinner boxes stacked next to microwave
  addBox(z5, 0.34, 0.08, 0.26, toonMat('#ef4444'), 3.85, 0.96, -1.5);
  addBox(z5, 0.34, 0.08, 0.26, toonMat('#3b82f6'), 3.85, 1.05, -1.5, 0, 0.15, 0);

  return {
    hemi, sun, sky, clouds, signMesh, foamSwirl,
    rankBarHero, starGroup, fairyBulbs, bistroLight, mwWindow, mwLight,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f);

  // Shot 2 sign gentle swing
  refs.signMesh.rotation.z = Math.sin(f * 0.06) * 0.04;

  // Shot 3 foam swirl subtle rotation
  if (W.inStudio) {
    refs.foamSwirl.rotation.y = f * 0.04;
  }

  // Shot 4 #1 Ranking Bar shooting upwards + spinning gold stars
  if (W.inRank) {
    const h = 0.35 + (W.rankGrow || 0) * 3.25;
    refs.rankBarHero.scale.y = h / 3.6;
    refs.rankBarHero.position.y = h * 0.5;
    refs.starGroup.position.y = h + 0.55 + Math.sin(f * 0.15) * 0.12;
    refs.starGroup.rotation.y = f * 0.05;
  }

  // Shot 6/7 warm fairy lights twinkle + microwave glow pulse
  if (W.inBistro) {
    refs.bistroLight.intensity = 3.2 + Math.sin(f * 0.2) * 0.35;
    refs.mwLight.intensity = 2.0 + Math.sin(f * 0.55) * 0.55;
  }
}
