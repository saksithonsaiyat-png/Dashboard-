// 3-Layer Depth 3D World for "Fake Chess Master"
// Foreground: teacup / plants (kept > 2m from camera)
// Midground: Multi-part wooden table, 3D chessboard + pieces, chairs, living room & porch
// Background: Window view, distant trees, 3D Sky Dome + clouds + atmospheric fog
import * as THREE from 'three';

let worldRefs = {};

function makeToonMat(color, map = null) {
  const grad = new Uint8Array([95, 95, 95, 255, 255, 255, 255, 255]);
  const gradTex = new THREE.DataTexture(grad, 2, 1);
  gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
  gradTex.needsUpdate = true;
  const opts = { color, gradientMap: gradTex };
  if (map) opts.map = map;
  return new THREE.MeshToonMaterial(opts);
}

function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function createChessPiece(type, colorMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.035, 12), colorMat);
  base.position.y = 0.0175;
  base.castShadow = true;
  g.add(base);

  if (type === 'rook') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.14, 12), colorMat);
    body.position.y = 0.10;
    body.castShadow = true;
    g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.04, 12), colorMat);
    top.position.y = 0.18;
    top.castShadow = true;
    g.add(top);
  } else if (type === 'king') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.056, 0.19, 12), colorMat);
    body.position.y = 0.125;
    body.castShadow = true;
    g.add(body);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), colorMat);
    crown.position.y = 0.235;
    crown.castShadow = true;
    g.add(crown);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.055, 0.018), colorMat);
    crossV.position.y = 0.295;
    g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.018), colorMat);
    crossH.position.y = 0.30;
    g.add(crossH);
  } else if (type === 'knight') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.11, 10), colorMat);
    body.position.y = 0.085;
    g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.095), colorMat);
    head.position.set(0, 0.165, 0.015);
    head.rotation.x = 0.25;
    head.castShadow = true;
    g.add(head);
  } else {
    // pawn
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.048, 0.10, 10), colorMat);
    body.position.y = 0.08;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), colorMat);
    head.position.y = 0.145;
    head.castShadow = true;
    g.add(head);
  }
  return g;
}

export function buildWorld(scene, P = {}) {
  const root = new THREE.Group();
  scene.add(root);

  // Textures with safe fallbacks
  const woodTex = P.wood ? P.tex(P.wood(11), 2, 2) : null;
  const plankTex = P.planks ? P.tex(P.planks(22), 6, 6) : null;
  const plasterTex = P.plaster ? P.tex(P.plaster(33), 2, 2) : null;
  const chessTex = P.chessboard ? P.tex(P.chessboard(44), 1, 1) : null;
  const grassTex = P.grass ? P.tex(P.grass(55), 14, 14) : null;

  const matFloor = makeToonMat('#b88958', plankTex);
  const matWall = makeToonMat('#efe4cf', plasterTex);
  const matTrim = makeToonMat('#6b4628', woodTex);
  const matTable = makeToonMat('#7a4b2a', woodTex);
  const matChair = makeToonMat('#5e3820', woodTex);
  const matBoard = makeToonMat('#ffffff', chessTex);
  const matWhitePiece = makeToonMat('#f7efe1');
  const matBlackPiece = makeToonMat('#2a2630');
  const matGrass = makeToonMat('#6ca044', grassTex);
  const matLeaf = makeToonMat('#3f7a38');
  const matPorch = makeToonMat('#d8ccb6', plasterTex);
  const matPhone = makeToonMat('#1a2230');
  const matPhoneGlow = new THREE.MeshBasicMaterial({ color: '#47d1ff' });

  // ---------- 1. Living Room Interior (x: -6..6, z: -6..6, y=0) ----------
  const roomG = new THREE.Group();
  root.add(roomG);

  // Wooden Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomG.add(floor);

  // Back wall (z = -4.2) with large window cutout panels
  addBox(roomG, 4.5, 4.6, 0.3, matWall, -4.25, 2.3, -4.2);
  addBox(roomG, 4.5, 4.6, 0.3, matWall, 4.25, 2.3, -4.2);
  addBox(roomG, 4.2, 1.3, 0.3, matWall, 0, 0.65, -4.2);
  addBox(roomG, 4.2, 1.0, 0.3, matWall, 0, 4.1, -4.2);
  // Window frame
  addBox(roomG, 4.2, 0.12, 0.36, matTrim, 0, 1.32, -4.2);
  addBox(roomG, 4.2, 0.12, 0.36, matTrim, 0, 3.6, -4.2);
  addBox(roomG, 0.10, 2.3, 0.36, matTrim, 0, 2.46, -4.2);

  // Side walls (far enough so camera never clips)
  addBox(roomG, 0.3, 4.6, 14, matWall, -6.4, 2.3, 1.5);
  addBox(roomG, 0.3, 4.6, 14, matWall, 6.4, 2.3, 1.5);

  // Decorative Bookshelf on left background (Midground detail)
  addBox(roomG, 1.8, 2.6, 0.5, matTrim, -3.6, 1.3, -3.7);
  const bookColors = ['#b8322f', '#3b6ea5', '#d9a441', '#4a8540', '#7a4988'];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 6; b++) {
      addBox(
        roomG,
        0.18,
        0.42 + ((b + row) % 2) * 0.08,
        0.34,
        makeToonMat(bookColors[(b + row * 2) % bookColors.length]),
        -4.2 + b * 0.24,
        0.55 + row * 0.72,
        -3.65
      );
    }
  }

  // Potted Plant on right background
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.48, 12), makeToonMat('#b8603a'));
  pot.position.set(3.4, 0.24, -3.4);
  pot.castShadow = true;
  roomG.add(pot);
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matLeaf);
    const a = (i / 5) * Math.PI * 2;
    leaf.position.set(3.4 + Math.cos(a) * 0.24, 0.65 + (i % 2) * 0.18, -3.4 + Math.sin(a) * 0.24);
    leaf.scale.set(1.2, 0.6, 1.2);
    leaf.castShadow = true;
    roomG.add(leaf);
  }

  // ---------- 2. Center Multi-Part Chess Table (x=0, z=0, top y=0.82) ----------
  const tableG = new THREE.Group();
  roomG.add(tableG);
  addBox(tableG, 2.1, 0.10, 1.35, matTable, 0, 0.77, 0);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, -0.92, 0.37, -0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, 0.92, 0.37, -0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, -0.92, 0.37, 0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, 0.92, 0.37, 0.54);

  // Two Chairs (Hero left x=-1.45, Father right x=+1.45)
  const buildChair = (cx, dir) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, 0);
    addBox(cg, 0.62, 0.08, 0.62, matChair, 0, 0.46, 0);
    addBox(cg, 0.08, 0.46, 0.08, matChair, -0.25, 0.23, -0.25);
    addBox(cg, 0.08, 0.46, 0.08, matChair, 0.25, 0.23, -0.25);
    addBox(cg, 0.08, 0.46, 0.08, matChair, -0.25, 0.23, 0.25);
    addBox(cg, 0.08, 0.46, 0.08, matChair, 0.25, 0.23, 0.25);
    addBox(cg, 0.08, 0.72, 0.62, matChair, dir * 0.28, 0.84, 0);
    roomG.add(cg);
  };
  buildChair(-1.45, -1);
  buildChair(1.45, 1);

  // Teacup prop on corner of table
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.10, 12), makeToonMat('#f4f1ea'));
  cup.position.set(0.78, 0.87, 0.44);
  cup.castShadow = true;
  tableG.add(cup);

  // Chessboard (on top of table y = 0.83)
  const boardG = new THREE.Group();
  boardG.position.set(0, 0.83, 0);
  tableG.add(boardG);
  addBox(boardG, 0.94, 0.035, 0.94, matTrim, 0, 0, 0);
  const boardTop = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), matBoard);
  boardTop.rotation.x = -Math.PI / 2;
  boardTop.position.y = 0.02;
  boardTop.receiveShadow = true;
  boardG.add(boardTop);

  // Chess pieces on board
  const piecesG = new THREE.Group();
  boardG.add(piecesG);
  const layout = [
    ['king', matWhitePiece, -0.32, 0.0],
    ['knight', matWhitePiece, -0.20, -0.22],
    ['pawn', matWhitePiece, -0.10, 0.12],
    ['pawn', matWhitePiece, -0.10, -0.12],
    ['king', matBlackPiece, 0.32, 0.05],
    ['rook', matBlackPiece, 0.22, -0.24],
    ['knight', matBlackPiece, 0.14, 0.20],
    ['pawn', matBlackPiece, 0.10, -0.05],
  ];
  layout.forEach(([type, mat, px, pz]) => {
    const p = createChessPiece(type, mat);
    p.position.set(px, 0.02, pz);
    piecesG.add(p);
  });

  // Hero's sacrificial Rook (animated in Shot 9!)
  const heroRook = createChessPiece('rook', matWhitePiece);
  heroRook.position.set(-0.26, 0.02, 0.24);
  piecesG.add(heroRook);

  // Under-table hidden smartphone (x = -0.82, y = 0.48, z = 0.12)
  const phoneG = new THREE.Group();
  phoneG.position.set(-0.82, 0.48, 0.12);
  phoneG.rotation.set(-0.55, 0.35, 0);
  roomG.add(phoneG);
  addBox(phoneG, 0.15, 0.018, 0.28, matPhone, 0, 0, 0);
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.125, 0.24), matPhoneGlow);
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.y = 0.011;
  phoneG.add(phoneScreen);

  // Blue glow light under table from smartphone
  const phoneLight = new THREE.PointLight('#38cfff', 0, 3.2);
  phoneLight.position.set(-0.82, 0.62, 0.12);
  roomG.add(phoneLight);

  // ---------- 3. Outdoor Front Porch (for Shot 13 Ending, x = 22, z = 0) ----------
  const porchG = new THREE.Group();
  porchG.position.set(22, 0, 0);
  root.add(porchG);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), matGrass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  porchG.add(lawn);

  // House facade & porch deck
  addBox(porchG, 7.5, 4.5, 4.0, matPorch, 0, 2.25, -4.2);
  addBox(porchG, 8.2, 0.25, 2.2, matTrim, 0, 0.12, -1.2);
  addBox(porchG, 1.2, 2.3, 0.12, matTable, 0, 1.35, -2.18); // Front door
  // Porch bushes & trees
  for (let i = -3; i <= 3; i += 2) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), matLeaf);
    bush.position.set(i * 1.4, 0.45, -2.2);
    bush.scale.set(1.2, 0.75, 1.0);
    bush.castShadow = true;
    porchG.add(bush);
  }

  // ---------- 4. Background Exterior Trees visible through Living Room window ----------
  for (let i = -4; i <= 4; i++) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 8), matTrim);
    trunk.position.set(i * 2.4, 0.9, -10.5 - (Math.abs(i) % 2) * 2);
    root.add(trunk);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 8), matLeaf);
    canopy.position.set(i * 2.4, 2.9, -10.5 - (Math.abs(i) % 2) * 2);
    root.add(canopy);
  }

  // ---------- 5. Particle System (Dust / Sparkle burst on chess slam) ----------
  const pCount = 24;
  const particles = [];
  const pMat = makeToonMat('#ffe58f');
  for (let i = 0; i < pCount; i++) {
    const pm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035), pMat);
    pm.visible = false;
    boardG.add(pm);
    particles.push({
      mesh: pm,
      ang: (i / pCount) * Math.PI * 2,
      spd: 0.4 + (i % 5) * 0.18,
      up: 0.35 + (i % 3) * 0.22,
    });
  }

  worldRefs = {
    root,
    heroRook,
    phoneG,
    phoneScreen,
    phoneLight,
    particles,
  };
  return worldRefs;
}

export function updateWorld(W, f) {
  if (!worldRefs.heroRook) return;

  // 1. Hero Rook random sacrifice move (0..1)
  const mv = W.rookMove || 0;
  const arcY = Math.sin(mv * Math.PI) * 0.28;
  worldRefs.heroRook.position.set(
    -0.26 + mv * 0.44,
    0.02 + arcY,
    0.24 - mv * 0.32
  );
  worldRefs.heroRook.rotation.z = mv > 0 && mv < 1 ? Math.sin(mv * Math.PI * 3) * 0.18 : 0;

  // 2. Smartphone screen glow & battery dead state
  const phoneOn = W.phoneOn ? 1 : 0;
  const dead = W.phoneDead ? 1 : 0;
  worldRefs.phoneLight.intensity = phoneOn ? 2.4 + Math.sin(f * 0.3) * 0.3 : (dead ? 0.6 : 0);
  worldRefs.phoneLight.color.set(dead ? '#ff3b30' : '#38cfff');
  worldRefs.phoneScreen.material.color.set(dead ? '#8f1111' : (phoneOn ? '#47d1ff' : '#11161f'));

  // 3. Impact particles when Rook slams onto board
  const burst = W.slamBurst || 0;
  worldRefs.particles.forEach((p) => {
    if (burst <= 0 || burst >= 1) {
      p.mesh.visible = false;
      return;
    }
    p.mesh.visible = true;
    const t = burst;
    p.mesh.position.set(
      0.18 + Math.cos(p.ang) * p.spd * t,
      0.04 + p.up * t - 0.65 * t * t,
      -0.08 + Math.sin(p.ang) * p.spd * t
    );
    const sc = Math.max(0.01, 1 - t);
    p.mesh.scale.setScalar(sc);
  });
}
