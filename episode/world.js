// 3-Zone V8 Ricks-Style 3D World for "The Walkie-Talkie Death Ray (20 Fenchurch Street)"
// Includes all 9 custom multi-part 3D props + deterministic VfxSystem
import * as THREE from 'three';
import { stone, tiles, wood } from '../engine/paint.js';
import { toonMat, createSkyDome, createCloudCluster } from '../engine/world-kit.js';
import { roundedBoxGeo, createDetailedCar, createOrganicTree, createBuildingFacade, createSignBoard } from '../engine/props-kit.js';
import { VfxSystem } from '../engine/vfx.js';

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
 * Prop 1: 20 Fenchurch Street ("Walkie-Talkie") — Top-heavy flared silhouette,
 * curved CONCAVE glass facade, and animated sliding Sunshade Louvers!
 */
function createWalkieTalkieBuilding(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matFrame = toonMat('#334155', null, { roughness: 0.4, metalness: 0.35 });
  const matGlass = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.08, metalness: 0.65 });
  const matGlassBright = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
  const matShade = toonMat('#94a3b8', null, { roughness: 0.55, metalness: 0.35 });

  // Stepped flared core (narrow base -> wide Walkie-Talkie crown)
  const tiers = 14;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const w = 5.4 + Math.pow(u, 1.35) * 2.8;
    const d = 4.2 + u * 1.4;
    const h = 1.32;
    const y = i * h + h * 0.5;
    addMesh(g, roundedBoxGeo(w, h - 0.06, d, 0.08), matFrame, 0, y, -d * 0.5);

    // Concave curved glass facade ribs facing +Z
    const curveZ = -Math.sin(u * Math.PI) * 1.25; // inward concave dip!
    const segs = 7;
    for (let s = 0; s < segs; s++) {
      const su = (s / (segs - 1)) * 2 - 1; // -1..1
      const gx = su * (w * 0.44);
      const gz = 0.05 + curveZ + (su * su) * 0.55;
      const pane = addMesh(g, new THREE.BoxGeometry(w / segs - 0.08, h - 0.14, 0.10), (i > 4 && i < 11 && Math.abs(su) < 0.6) ? matGlassBright : matGlass, gx, y, gz, 0, -su * 0.28, 0);
      pane.castShadow = false;
    }
  }

  // Iconic arched Sky Garden glass roof crown
  addMesh(g, roundedBoxGeo(8.5, 0.9, 5.8, 0.22), matFrame, 0, tiers * 1.32 + 0.45, -2.8);

  // Sliding Horizontal Sunshade Louver Shield (animates down in Shot 24!)
  const sunshade = new THREE.Group();
  sunshade.position.set(0, tiers * 1.32 + 2.0, 0.72);
  g.add(sunshade);
  for (let r = 0; r < 22; r++) {
    addMesh(sunshade, new THREE.BoxGeometry(7.8, 0.16, 0.24), matShade, 0, -r * 0.72, 0, 0.22, 0, 0);
  }
  // Vertical louver rails
  addMesh(sunshade, new THREE.BoxGeometry(0.18, 16.0, 0.18), matFrame, -3.7, -7.8, -0.06);
  addMesh(sunshade, new THREE.BoxGeometry(0.18, 16.0, 0.18), matFrame, 3.7, -7.8, -0.06);

  return { group: g, sunshade };
}

/**
 * Prop 2: Red London Telephone Booth
 */
function createPhoneBooth(parent, x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);

  const matRed = toonMat('#dc2626', null, { roughness: 0.35 });
  const matDark = toonMat('#1e293b');
  const matGlass = new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.1, transparent: true, opacity: 0.68 });

  addMesh(g, roundedBoxGeo(1.02, 0.16, 1.02, 0.04), matDark, 0, 0.08, 0);
  // 4 corner pillars
  for (const [px, pz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) {
    addMesh(g, new THREE.BoxGeometry(0.12, 2.05, 0.12), matRed, px, 1.12, pz);
  }
  addMesh(g, new THREE.BoxGeometry(0.84, 1.82, 0.84), matGlass, 0, 1.12, 0);
  // Top crown dome + white "TELEPHONE" header
  addMesh(g, roundedBoxGeo(1.06, 0.24, 1.06, 0.05), matRed, 0, 2.24, 0);
  addMesh(g, new THREE.BoxGeometry(0.76, 0.12, 1.08), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 2.24, 0);
  addMesh(g, new THREE.SphereGeometry(0.56, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matRed, 0, 2.34, 0);
  return g;
}

/**
 * Prop 3: Antique London Street Lamp
 */
function createLondonLamp(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matIron = toonMat('#18181b', null, { roughness: 0.5, metalness: 0.5 });
  const matBulb = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
  addMesh(g, new THREE.CylinderGeometry(0.14, 0.22, 0.75, 10), matIron, 0, 0.375, 0);
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.10, 3.1, 10), matIron, 0, 2.25, 0);
  addMesh(g, new THREE.CylinderGeometry(0.24, 0.16, 0.44, 6), matBulb, 0, 4.0, 0);
  addMesh(g, new THREE.ConeGeometry(0.32, 0.28, 6), matIron, 0, 4.35, 0);
  return g;
}

/**
 * Prop 4: Orange & White Striped Traffic Cone
 */
function createTrafficCone(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const matOrange = toonMat('#f97316');
  const matWhite = toonMat('#f8fafc');
  addMesh(g, roundedBoxGeo(0.46, 0.06, 0.46, 0.02), matOrange, 0, 0.03, 0);
  addMesh(g, new THREE.ConeGeometry(0.18, 0.62, 12), matOrange, 0, 0.35, 0);
  addMesh(g, new THREE.CylinderGeometry(0.095, 0.125, 0.14, 12), matWhite, 0, 0.38, 0);
  return g;
}

/**
 * Prop 5: Sizzling Frying Pan + Animated Cooking Fried Egg
 */
function createFryingPanEgg(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matPan = toonMat('#1e293b', null, { roughness: 0.35, metalness: 0.5 });
  addMesh(g, new THREE.CylinderGeometry(0.34, 0.28, 0.08, 22), matPan, 0, 0.04, 0);
  // Pan handle
  addMesh(g, roundedBoxGeo(0.08, 0.05, 0.42, 0.02), matPan, 0, 0.07, 0.48, -0.1, 0, 0);

  // Egg white (expands and turns opaque white as it cooks!)
  const eggWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, transparent: true, opacity: 0.25 });
  const eggWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.025, 18), eggWhiteMat);
  eggWhite.position.set(0, 0.085, 0);
  g.add(eggWhite);

  const eggYolk = addMesh(g, new THREE.SphereGeometry(0.085, 14, 10), toonMat('#f59e0b', null, { roughness: 0.15 }), 0.02, 0.10, -0.02);
  eggYolk.scale.set(1, 0.55, 1);

  return { group: g, eggWhite, eggWhiteMat, eggYolk };
}

/**
 * Prop 6: Styled 3D Magnifying Glass (for Cutaway Shot 20)
 */
function createMagnifyingGlass(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matRim = toonMat('#f59e0b', null, { roughness: 0.3, metalness: 0.6 });
  const matHandle = toonMat('#78350f', null, { roughness: 0.6 });
  const matLens = new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55 });

  addMesh(g, new THREE.TorusGeometry(0.72, 0.09, 12, 28), matRim, 0, 0, 0);
  addMesh(g, new THREE.CylinderGeometry(0.68, 0.68, 0.08, 24), matLens, 0, 0, 0, Math.PI / 2, 0, 0);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.12, 1.15, 12), matHandle, 0, -1.25, 0);
  return g;
}

/**
 * Prop 7: Animated Giant 3D Thermometer (30C -> 110C red mercury spike!)
 */
function createThermometer(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  const matBoard = toonMat('#f8fafc');
  const matGlass = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.1, transparent: true, opacity: 0.5 });
  const matMercury = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });

  addMesh(g, roundedBoxGeo(0.75, 2.55, 0.14, 0.06), matBoard, 0, 1.28, -0.06);
  // Tick marks on side
  for (let i = 0; i < 8; i++) {
    addMesh(g, new THREE.BoxGeometry(0.18, 0.03, 0.04), toonMat(i >= 6 ? '#ef4444' : '#334155'), 0.22, 0.55 + i * 0.24, 0.03);
  }
  // Bulb & glass tube
  addMesh(g, new THREE.SphereGeometry(0.24, 16, 14), matMercury, 0, 0.28, 0.06);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.11, 2.0, 14), matGlass, 0, 1.38, 0.06);
  // Dynamic rising mercury column
  const mercuryCol = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.9, 12), matMercury);
  mercuryCol.position.set(0, 0.42, 0.06);
  g.add(mercuryCol);

  return { group: g, mercuryCol };
}

export function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const hemi = new THREE.HemisphereLight('#a8d8ff', '#3a4659', 0.52);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff0c4', 2.65);
  sun.position.set(12, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 65;
  const ext = 16;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  const sky = createSkyDome(scene, { top: '#1862d6', horizon: '#a8dcff', sunColor: '#ffe49e', sunSize: 1.1 });
  const clouds = createCloudCluster(root, 10, 48, 16, -24);

  const texAsphalt = stone({ seed: 101, base: '#3b4252', rx: 8, ry: 8 });
  const texSidewalk = tiles({ seed: 202, base: '#cbd5e1', accent: '#94a3b8', rx: 10, ry: 4 });
  const texWood = wood({ seed: 303, base: '#7c4d2b', rx: 2, ry: 2 });

  const matRoad = toonMat('#475569', texAsphalt);
  const matWalk = toonMat('#e2e8f0', texSidewalk);
  const matDoor = toonMat('#854d27', texWood);

  // =========================================================================
  // ZONE 1 (x = 0): LONDON FENCHURCH STREET (Shots 1–17, 23–25)
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  // Asphalt street + raised sidewalk
  const road = new THREE.Mesh(new THREE.PlaneGeometry(42, 34), matRoad);
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; z1.add(road);
  addMesh(z1, new THREE.BoxGeometry(36, 0.16, 4.6), matWalk, 0, 0.08, -4.4);
  addMesh(z1, new THREE.BoxGeometry(36, 0.16, 4.6), matWalk, 0, 0.08, 6.2);
  // Road dashed markings
  for (let i = -4; i <= 4; i++) {
    addMesh(z1, new THREE.BoxGeometry(1.8, 0.02, 0.18), toonMat('#f8fafc'), i * 3.8, 0.015, 0.6);
  }

  // Opposite-side Storefront with Wooden Door & Scorched Doormat (z = -6.6)
  createBuildingFacade(z1, -3.2, -8.2, { w: 5.4, h: 6.4, d: 3.4, wallColor: '#991b1b', roofColor: '#450a0a', glowColor: '#fef08a' });
  createBuildingFacade(z1, 3.6, -8.2, { w: 5.2, h: 6.0, d: 3.4, wallColor: '#475569', roofColor: '#1e293b', glowColor: '#bae6fd' });
  // Burnt Doormat on sidewalk in front of shop (x = -3.2, z = -5.5)
  addMesh(z1, roundedBoxGeo(1.15, 0.04, 0.72, 0.02), toonMat('#a16207'), -3.2, 0.18, -5.5);
  const burnHole = addMesh(z1, new THREE.CylinderGeometry(0.28, 0.30, 0.05, 16), toonMat('#09090b'), -3.2, 0.185, -5.5);
  const burnGlow = addMesh(z1, new THREE.TorusGeometry(0.29, 0.03, 8, 18), new THREE.MeshBasicMaterial({ color: '#ff5500' }), -3.2, 0.21, -5.5, Math.PI / 2, 0, 0);
  // Shop wooden door that smokes
  addMesh(z1, roundedBoxGeo(1.1, 2.0, 0.14, 0.03), matDoor, -3.2, 1.15, -6.45);

  // Iconic London Street Props: Red Phone Booth, Antique Street Lamps, Organic Trees & Sign
  createPhoneBooth(z1, 2.6, -4.6, -0.15);
  createLondonLamp(z1, -5.2, -2.5);
  createLondonLamp(z1, 4.6, -2.5);
  createOrganicTree(z1, -7.2, -4.8, { scale: 1.05, leafColor: '#3f8a3c' });
  createOrganicTree(z1, 6.8, -4.8, { scale: 1.1, leafColor: '#4da342' });
  createSignBoard(z1, 'LONDON 2013', 'FENCHURCH ST.', { x: 4.1, y: 2.35, z: -4.2, w: 1.9, h: 0.85, bg: '#1e293b', fg: '#ffe047' });

  // Traffic Cones closing street (shown starting Shot 15)
  const coneGroup = new THREE.Group();
  z1.add(coneGroup);
  createTrafficCone(coneGroup, -1.8, 0.6);
  createTrafficCone(coneGroup, -0.4, 0.6);
  createTrafficCone(coneGroup, 1.0, 0.6);
  createTrafficCone(coneGroup, 2.4, 0.6);
  coneGroup.visible = false;

  // Hero Prop: Luxury Jaguar Car (parked at x = 0.0, z = -1.2, facing +X along curb)
  const jag = createDetailedCar(z1, { color: '#1e293b', x: 0.0, y: 0, z: -1.2, rotY: Math.PI * 0.5 });
  // Attach animated melting side-mirror & bubbling hood overlay onto Jaguar!
  const meltMirror = new THREE.Group();
  meltMirror.position.set(0.98, 0.98, 0.56); // roadside mirror facing +Z camera!
  jag.group.add(meltMirror);
  const mirrorBlob = addMesh(meltMirror, new THREE.SphereGeometry(0.14, 12, 10), toonMat('#111827', null, { roughness: 0.25 }), 0, 0, 0);
  const mirrorDrip = addMesh(meltMirror, new THREE.CylinderGeometry(0.05, 0.08, 0.42, 10), toonMat('#0f172a', null, { roughness: 0.2 }), 0, -0.22, 0);
  mirrorDrip.visible = false;

  const warpedHood = addMesh(jag.group, roundedBoxGeo(1.58, 0.16, 1.15, 0.06), toonMat('#0f172a', null, { roughness: 0.25 }), 0, 0.94, 1.32);
  warpedHood.visible = false;

  // Hero Prop: Sizzling Frying Pan & Egg on sidewalk (x = -0.3, z = -3.1)
  const panEgg = createFryingPanEgg(z1, -0.3, 0.16, -3.1);
  panEgg.group.visible = false;

  // Hero Prop: 20 Fenchurch Street Walkie-Talkie Tower across street (x = 0.0, z = +14.5 facing -Z, AND mirror copy at z = -18 for easy front shots)
  // Placed at x = 0, z = -15.5 behind street so Tilt-Up & Hero Reveal look effortlessly dramatic!
  const tower = createWalkieTalkieBuilding(z1, 0.0, -15.5);

  // Scorching Glowing Hotspot decal on pavement
  const hotSpot = new THREE.Mesh(
    new THREE.CircleGeometry(1.35, 24),
    new THREE.MeshBasicMaterial({ color: '#ffdd66', transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  hotSpot.rotation.x = -Math.PI / 2;
  hotSpot.position.set(0, 0.03, -1.2);
  hotSpot.userData.hideInNd = true;
  z1.add(hotSpot);

  // =========================================================================
  // ZONE 2 (x = 45): OPTICAL DEATH-RAY CUTAWAY STAGE (Shots 18–22)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(45, 0, 0);
  root.add(z2);

  const stageFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), toonMat('#111827'));
  stageFloor.rotation.x = -Math.PI / 2; stageFloor.receiveShadow = true; z2.add(stageFloor);
  // Subtle blueprint grid floor
  const grid = new THREE.GridHelper(18, 18, '#38bdf8', '#1e293b');
  grid.position.y = 0.02; grid.userData.hideInNd = true; z2.add(grid);

  // Miniature Curved Concave Facade Cross-Section (Left side: x = -2.2)
  const cutCurve = new THREE.Group();
  cutCurve.position.set(-2.1, 0, -0.4);
  z2.add(cutCurve);
  const matCurveGlass = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.08, metalness: 0.7 });
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const y = 0.4 + u * 4.4;
    const xOff = -Math.sin(u * Math.PI) * 0.85;
    const tilt = (u - 0.5) * 0.65;
    addMesh(cutCurve, roundedBoxGeo(0.24, 0.46, 2.2, 0.04), matCurveGlass, xOff, y, 0, 0, 0, tilt);
  }
  // Curved backing wall
  addMesh(cutCurve, roundedBoxGeo(0.5, 4.9, 2.3, 0.06), toonMat('#334155'), -1.15, 2.5, 0);

  // 5 Converging Laser-like Sunbeams (from curved glass -> focal point at x = +1.8, y = 0.15)
  const beams = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe047', transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 5; i++) {
    const sy = 1.0 + i * 0.85;
    const sx = -2.1 - Math.sin(((i + 1) / 6) * Math.PI) * 0.7;
    const start = new THREE.Vector3(sx, sy, -0.4);
    const end = new THREE.Vector3(1.85, 0.18, -0.4);
    const len = start.distanceTo(end);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, len, 8), beamMat);
    bm.position.copy(start).lerp(end, 0.5);
    bm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    bm.userData.hideInNd = true;
    z2.add(bm);
    beams.push(bm);
  }

  // Focal Hotspot Fire Glow on cutaway floor (x = +1.85)
  const cutHot = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff4500' }));
  cutHot.position.set(1.85, 0.12, -0.4); cutHot.scale.set(1.4, 0.25, 1.4); cutHot.userData.hideInNd = true;
  z2.add(cutHot);

  // Giant Magnifying Glass (positioned along beam path for Shot 20!)
  const magGlass = createMagnifyingGlass(z2, 0.0, 2.2, -0.4);
  magGlass.rotation.y = Math.PI * 0.5;
  magGlass.rotation.z = -0.35;
  magGlass.visible = false;

  // Giant 3D Thermometer beside focal hotspot (for Shot 22: 30C -> 110C!)
  const thermo = createThermometer(z2, 2.15, 0.0, -0.4);
  thermo.group.visible = false;

  // =========================================================================
  // VFX SYSTEM (V8 Deterministic Particles & God Rays)
  // =========================================================================
  const vfx = new VfxSystem(scene);
  // Blinding solar death-ray shaft hitting the Jaguar
  const deathRay = vfx.addGodRay([0.2, 3.6, -1.2], { radiusTop: 0.45, radiusBot: 1.55, height: 7.2, color: '#ffe58f', opacity: 0.34, rotZ: -0.22, activeRange: [0, 1940] });
  // Sizzling smoke rising from Jaguar & melted plastic
  vfx.addLoop('smokeStream', [0.2, 1.0, -1.2], { count: 24, spread: [1.4, 2.6, 1.0], color: '#cbd5e1', activeRange: [0, 221] });
  vfx.addLoop('smokeStream', [0.2, 0.9, -1.2], { count: 28, spread: [1.5, 2.8, 1.1], color: '#94a3b8', activeRange: [474, 754] });
  // Cooking steam rising from frying pan
  vfx.addLoop('smokeStream', [-0.3, 0.25, -3.1], { count: 16, spread: [0.5, 1.6, 0.5], color: '#ffffff', activeRange: [867, 1016] });
  // Smoke & sparks from burnt doormat
  vfx.addLoop('smokeStream', [-3.2, 0.25, -5.5], { count: 22, spread: [0.8, 2.4, 0.8], color: '#64748b', activeRange: [1017, 1195] });
  vfx.addBurst('sparks', 118, [0.4, 1.0, -0.3], { duration: 48, count: 22, scale: 0.9 });
  vfx.addBurst('sparks', 1025, [-3.2, 0.35, -5.5], { duration: 60, count: 26, scale: 1.0 });
  vfx.addBurst('sparks', 1650, [46.85, 0.25, -0.4], { duration: 75, count: 32, scale: 1.15, color: '#ff5500' });
  vfx.addBurst('explosion', 1730, [46.85, 0.4, -0.4], { duration: 55, count: 24, scale: 0.85 });
  // Cash fluttering when building owner pays Martin for Jaguar repairs!
  vfx.addLoop('cash', [0.0, 0.6, 0.2], { count: 26, spread: [3.2, 3.2, 2.2], color: '#4ade80', activeRange: [1794, 1895] });

  return {
    hemi, sun, sky, clouds, vfx,
    jag, meltMirror, mirrorBlob, mirrorDrip, warpedHood,
    panEgg, burnHole, burnGlow, coneGroup, tower, hotSpot, deathRay,
    beams, cutHot, magGlass, thermo,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.clouds.update(f);
  refs.vfx.update(f);

  // Jaguar position & wheel spin (drives into frame in Shot 4, parked elsewhere)
  refs.jag.group.position.x = W.carX ?? 0;
  if (W.carSpin) {
    refs.jag.wheels.forEach((w) => { w.rotation.x = W.carSpin; });
  }

  // Animated melting side mirror & warped hood!
  const melt = W.meltAmt || 0;
  refs.mirrorDrip.visible = melt > 0.05;
  refs.warpedHood.visible = melt > 0.2;
  if (melt > 0.05) {
    refs.mirrorBlob.scale.set(1 + melt * 0.25, 1 + melt * 0.9, 1);
    refs.mirrorDrip.scale.set(1, 0.2 + melt * 1.4, 1);
    refs.mirrorDrip.position.y = -0.14 - melt * 0.24;
    refs.warpedHood.scale.y = 1 + Math.sin(f * 0.15) * 0.08 * melt;
  }

  // Frying pan & animated cooking egg (raw -> cooked fluffy white)
  refs.panEgg.group.visible = Boolean(W.showPan);
  if (W.showPan) {
    const cook = W.eggCook || 0;
    refs.panEgg.eggWhiteMat.opacity = 0.25 + cook * 0.75;
    refs.panEgg.eggWhite.scale.set(0.65 + cook * 0.45, 1 + cook * 0.6, 0.65 + cook * 0.45);
    refs.panEgg.eggYolk.position.y = 0.10 + cook * 0.025;
  }

  // Burnt doormat glow pulse & traffic cones
  refs.burnGlow.visible = Boolean(W.showBurn);
  refs.coneGroup.visible = Boolean(W.showCones);
  refs.hotSpot.visible = Boolean(W.showHotspot);

  // Walkie-Talkie Sunshade Louvers sliding down in Shot 24!
  const shadeP = W.shadeProgress || 0;
  refs.tower.sunshade.position.y = 20.5 - shadeP * 3.0;
  refs.tower.sunshade.visible = shadeP > 0.01;

  // Optical Cutaway beams, Magnifying Glass & Thermometer 30C -> 110C
  refs.magGlass.visible = Boolean(W.showMag);
  if (W.showMag) {
    refs.magGlass.position.y = 2.05 + Math.sin(f * 0.12) * 0.08;
  }
  const beamOn = W.beamGrow || 0;
  refs.beams.forEach((b) => { b.visible = beamOn > 0.01; b.scale.set(1, beamOn, 1); });
  refs.cutHot.visible = beamOn > 0.75;
  refs.cutHot.scale.setScalar(0.85 + Math.sin(f * 0.4) * 0.18);

  refs.thermo.group.visible = Boolean(W.showThermo);
  if (W.showThermo) {
    const tp = W.thermoProgress || 0;
    const h = 0.25 + tp * 1.65;
    refs.thermo.mercuryCol.scale.y = h / 1.9;
    refs.thermo.mercuryCol.position.y = 0.34 + h * 0.5;
  }
}
