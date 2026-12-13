import * as THREE from 'three';
import { toonMat } from './world-kit.js';

/**
 * Beveled rounded box geometry (ExtrudeGeometry) so props look sculpted, not raw sharp cubes.
 */
export function roundedBoxGeo(w = 1, h = 1, d = 1, r = 0.08) {
  const rad = Math.min(r, w * 0.45, h * 0.45);
  const hw = w * 0.5, hh = h * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);

  const depth = Math.max(0.02, d - rad * 1.4);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: rad * 0.65,
    bevelThickness: rad * 0.7,
  });
  geo.center();
  return geo;
}

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Multi-part Stylized 3D Car (20+ sub-parts: beveled chassis, cabin, headlights, wheels, steering wheel).
 * Returns { group, wheels, steeringWheel } for live animation & POV interior shots.
 */
export function createDetailedCar(parent, { color = '#e11d48', x = 0, y = 0, z = 0, rotY = 0, taxi = false } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);

  const matBody = toonMat(taxi ? '#facc15' : color, null, { roughness: 0.35, metalness: 0.18 });
  const matDark = toonMat('#1e293b', null, { roughness: 0.65 });
  const matTrim = toonMat('#cbd5e1', null, { roughness: 0.3, metalness: 0.5 });
  const matGlass = new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.72 });
  const matHead = new THREE.MeshBasicMaterial({ color: '#fff4c2' });
  const matTail = new THREE.MeshBasicMaterial({ color: '#ff3b30' });
  const matTire = toonMat('#111827', null, { roughness: 0.9 });

  // Lower chassis & bumpers
  addPart(g, roundedBoxGeo(1.92, 0.56, 4.15, 0.12), matBody, 0, 0.64, 0);
  addPart(g, roundedBoxGeo(1.96, 0.22, 0.26, 0.06), matDark, 0, 0.44, 2.04);
  addPart(g, roundedBoxGeo(1.96, 0.22, 0.26, 0.06), matDark, 0, 0.44, -2.04);
  // Front grille
  addPart(g, roundedBoxGeo(0.95, 0.20, 0.08, 0.03), matDark, 0, 0.64, 2.08);
  // Cabin & roof
  addPart(g, roundedBoxGeo(1.66, 0.62, 2.05, 0.12), matBody, 0, 1.18, -0.18);
  // Windshield & rear/side glass
  addPart(g, new THREE.BoxGeometry(1.48, 0.46, 0.08), matGlass, 0, 1.18, 0.85, -0.34, 0, 0);
  addPart(g, new THREE.BoxGeometry(1.48, 0.44, 0.08), matGlass, 0, 1.18, -1.20, 0.28, 0, 0);
  addPart(g, new THREE.BoxGeometry(1.70, 0.42, 1.48), matGlass, 0, 1.18, -0.18);

  // Headlights & Taillights (glow with V7.5/V8 Bloom)
  addPart(g, roundedBoxGeo(0.32, 0.18, 0.08, 0.04), matHead, -0.66, 0.68, 2.08);
  addPart(g, roundedBoxGeo(0.32, 0.18, 0.08, 0.04), matHead, 0.66, 0.68, 2.08);
  addPart(g, roundedBoxGeo(0.34, 0.18, 0.08, 0.04), matTail, -0.66, 0.68, -2.08);
  addPart(g, roundedBoxGeo(0.34, 0.18, 0.08, 0.04), matTail, 0.66, 0.68, -2.08);

  // Side mirrors
  addPart(g, roundedBoxGeo(0.20, 0.12, 0.14, 0.03), matBody, -0.96, 0.98, 0.56);
  addPart(g, roundedBoxGeo(0.20, 0.12, 0.14, 0.03), matBody, 0.96, 0.98, 0.56);

  if (taxi) {
    addPart(g, roundedBoxGeo(0.58, 0.20, 0.26, 0.05), matHead, 0, 1.58, -0.15);
  }

  // Interior dashboard & steering wheel (usable for POV driver shots!)
  addPart(g, roundedBoxGeo(1.42, 0.26, 0.42, 0.05), matDark, 0, 0.92, 0.62);
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.36, 1.02, 0.36);
  steeringWheel.rotation.x = -0.35;
  g.add(steeringWheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 18), matDark);
  steeringWheel.add(rim);
  addPart(steeringWheel, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), matTrim, 0, 0, 0, Math.PI / 2, 0, 0);

  // 4 Wheels with hubcaps
  const wheels = [];
  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.20, 0.20, 0.28, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.94, 1.24], [0.94, 1.24], [-0.94, -1.24], [0.94, -1.24]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.36, wz);
    wg.add(new THREE.Mesh(tireGeo, matTire));
    wg.add(new THREE.Mesh(rimGeo, matTrim));
    g.add(wg);
    wheels.push(wg);
  }

  return { group: g, wheels, steeringWheel };
}

/**
 * Organic 3D Tree built with curved TubeGeometry trunk & branches (supports living or dead/battlefield tree).
 */
export function createOrganicTree(parent, x, z, { scale = 1, leafColor = '#3f8a3c', trunkColor = '#5e3c24', dead = false } = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  parent.add(g);

  const matBark = toonMat(trunkColor, null, { roughness: 0.92 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 1.0, 0.04),
    new THREE.Vector3(-0.06, 2.0, -0.04),
    new THREE.Vector3(0.02, 2.85, 0.02),
  ]);
  addPart(g, new THREE.TubeGeometry(curve, 12, 0.22, 8, false), matBark);

  // Branches
  const branches = [
    [[0.0, 1.75, 0], [0.55, 2.35, 0.22], [1.05, 2.75, 0.36]],
    [[0.0, 1.95, 0], [-0.62, 2.48, -0.18], [-1.12, 2.85, -0.25]],
    [[0.0, 2.25, 0], [0.18, 2.78, -0.58], [0.32, 3.15, -0.92]],
  ];
  for (const pts of branches) {
    const bc = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    addPart(g, new THREE.TubeGeometry(bc, 8, 0.085, 6, false), matBark);
  }

  if (!dead) {
    const matLeaf = toonMat(leafColor, null, { roughness: 0.85 });
    const crowns = [
      [0, 3.25, 0, 1.08], [0.95, 2.82, 0.32, 0.78],
      [-0.98, 2.92, -0.22, 0.82], [0.28, 3.18, -0.82, 0.72], [-0.22, 2.72, 0.65, 0.68],
    ];
    for (const [cx, cy, cz, r] of crowns) {
      addPart(g, new THREE.IcosahedronGeometry(r, 1), matLeaf, cx, cy, cz);
    }
  }
  return g;
}

/**
 * Multi-part Building Facade with cornice roof, recessed glowing windows, and door trim.
 */
export function createBuildingFacade(parent, x, z, { w = 4.2, h = 5.4, d = 3.2, wallColor = '#334155', roofColor = '#1e293b', glowColor = '#ffe484' } = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const matWall = toonMat(wallColor);
  const matRoof = toonMat(roofColor);
  const matGlow = new THREE.MeshBasicMaterial({ color: glowColor });
  const matFrame = toonMat('#0f172a');

  addPart(g, roundedBoxGeo(w, h, d, 0.08), matWall, 0, h * 0.5, 0);
  addPart(g, roundedBoxGeo(w + 0.3, 0.28, d + 0.3, 0.06), matRoof, 0, h + 0.14, 0);

  const cols = Math.max(2, Math.floor(w / 1.4));
  const rows = Math.max(1, Math.floor((h - 1.6) / 1.35));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = ((c + 0.5) / cols - 0.5) * (w - 0.9);
      const wy = 1.9 + r * 1.35;
      addPart(g, new THREE.BoxGeometry(0.68, 0.82, 0.08), matFrame, wx, wy, d * 0.5 + 0.02);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.68), matGlow);
      pane.position.set(wx, wy, d * 0.5 + 0.07);
      g.add(pane);
    }
  }
  // Entrance door
  addPart(g, roundedBoxGeo(1.05, 1.55, 0.12, 0.04), matFrame, 0, 0.78, d * 0.5 + 0.03);
  return g;
}

/**
 * High-contrast 3D Sign Board (always pushed clear of roofs/walls via offset).
 */
export function createSignBoard(parent, line1, line2 = '', { x = 0, y = 2.0, z = 0, w = 2.0, h = 0.9, bg = '#1e293b', fg = '#ffe047', post = true } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = fg; ctx.lineWidth = 12; ctx.strokeRect(14, 14, 484, 228);
  ctx.fillStyle = fg; ctx.font = '800 58px "Kanit", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(line1, 256, line2 ? 96 : 128, 440);
  if (line2) {
    ctx.fillStyle = '#f8fafc'; ctx.font = '700 34px "Kanit", sans-serif';
    ctx.fillText(line2, 256, 174, 440);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  if (post) {
    addPart(g, new THREE.CylinderGeometry(0.06, 0.07, y, 8), toonMat('#475569'), 0, y * 0.5, -0.08);
  }
  addPart(g, roundedBoxGeo(w, h, 0.10, 0.04), toonMat(bg), 0, y, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.set(0, y, 0.06);
  g.add(face);
  return g;
}
