// 3-Layer Depth 3D World for "Fake Chess Master"
// Self-contained procedural textures + Sky Dome + Multi-Part Chess Room & Porch
import * as THREE from 'three';

function makeCanvasTex(size, drawFn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  drawFn(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeToonMat(color, map = null) {
  const grad = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]);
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

export function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Lights
  const hemi = new THREE.HemisphereLight('#d9ecff', '#8c6b4f', 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff4de', 1.45);
  sun.position.set(8, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 45;
  const ext = 10;
  sun.shadow.camera.left = -ext;
  sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext;
  sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  // Sky Dome (hidden in ND pass via userData.isSky)
  const skyUniforms = {
    uTop: { value: new THREE.Color('#4a8fe0') },
    uHor: { value: new THREE.Color('#cce2f7') },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uHor;
      varying vec3 vPos;
      void main() {
        float h = clamp(vPos.y * 1.4 + 0.1, 0.0, 1.0);
        gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.7)), 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(75, 24, 16), skyMat);
  sky.userData.isSky = true;
  scene.add(sky);

  // Procedural painted textures
  const plankTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#c29260';
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      const x = (i * s) / 6;
      g.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
      g.fillRect(x, 0, s / 6, s);
      g.strokeStyle = 'rgba(55,32,14,0.45)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, s);
      g.stroke();
    }
  }, 6, 6);

  const woodTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#82522f';
    g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(42,22,10,0.28)';
    g.lineWidth = 4;
    for (let y = 12; y < s; y += 22) {
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(s * 0.3, y + 6, s * 0.7, y - 6, s, y);
      g.stroke();
    }
  }, 2, 2);

  const chessTex = makeCanvasTex(256, (g, s) => {
    const cell = s / 8;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        g.fillStyle = (r + c) % 2 === 0 ? '#f4ead5' : '#4a3222';
        g.fillRect(c * cell, r * cell, cell, cell);
      }
    }
  }, 1, 1);

  const grassTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#6da145';
    g.fillRect(0, 0, s, s);
    g.fillStyle = '#5c8c38';
    for (let i = 0; i < 60; i++) {
      const gx = (i * 47) % s;
      const gy = (i * 83) % s;
      g.fillRect(gx, gy, 8, 18);
    }
  }, 14, 14);

  const matFloor = makeToonMat('#d6aa7c', plankTex);
  const matWall = makeToonMat('#efe4cf');
  const matTrim = makeToonMat('#6b4628', woodTex);
  const matTable = makeToonMat('#8a5632', woodTex);
  const matChair = makeToonMat('#633c22', woodTex);
  const matBoard = makeToonMat('#ffffff', chessTex);
  const matWhitePiece = makeToonMat('#f7efe1');
  const matBlackPiece = makeToonMat('#2a2630');
  const matGrass = makeToonMat('#74ab4a', grassTex);
  const matLeaf = makeToonMat('#3f7a38');
  const matPorch = makeToonMat('#e2d6c0');
  const matPhone = makeToonMat('#1a2230');
  const matPhoneGlow = new THREE.MeshBasicMaterial({ color: '#47d1ff' });

  // ---------- 1. Living Room Interior (x: -6..6, z: -6..6, y=0) ----------
  const roomG = new THREE.Group();
  root.add(roomG);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomG.add(floor);

  // Back wall with window cutout
  addBox(roomG, 4.5, 4.6, 0.3, matWall, -4.25, 2.3, -4.2);
  addBox(roomG, 4.5, 4.6, 0.3, matWall, 4.25, 2.3, -4.2);
  addBox(roomG, 4.2, 1.3, 0.3, matWall, 0, 0.65, -4.2);
  addBox(roomG, 4.2, 1.0, 0.3, matWall, 0, 4.1, -4.2);
  addBox(roomG, 4.2, 0.12, 0.36, matTrim, 0, 1.32, -4.2);
  addBox(roomG, 4.2, 0.12, 0.36, matTrim, 0, 3.6, -4.2);
  addBox(roomG, 0.10, 2.3, 0.36, matTrim, 0, 2.46, -4.2);

  // Side walls (wide clearance so camera never clips)
  addBox(roomG, 0.3, 4.6, 14, matWall, -6.6, 2.3, 1.5);
  addBox(roomG, 0.3, 4.6, 14, matWall, 6.6, 2.3, 1.5);

  // Bookshelf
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

  // Potted Plant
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

  // ---------- 2. Multi-Part Chess Table & Chairs ----------
  const tableG = new THREE.Group();
  roomG.add(tableG);
  addBox(tableG, 2.1, 0.10, 1.35, matTable, 0, 0.77, 0);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, -0.92, 0.37, -0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, 0.92, 0.37, -0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, -0.92, 0.37, 0.54);
  addBox(tableG, 0.11, 0.74, 0.11, matTable, 0.92, 0.37, 0.54);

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

  // Teacup prop
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.10, 12), makeToonMat('#f4f1ea'));
  cup.position.set(0.78, 0.87, 0.44);
  cup.castShadow = true;
  tableG.add(cup);

  // Chessboard + pieces
  const boardG = new THREE.Group();
  boardG.position.set(0, 0.83, 0);
  tableG.add(boardG);
  addBox(boardG, 0.94, 0.035, 0.94, matTrim, 0, 0, 0);
  const boardTop = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), matBoard);
  boardTop.rotation.x = -Math.PI / 2;
  boardTop.position.y = 0.02;
  boardTop.receiveShadow = true;
  boardG.add(boardTop);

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
    boardG.add(p);
  });

  // Hero's sacrificial Rook
  const heroRook = createChessPiece('rook', matWhitePiece);
  heroRook.position.set(-0.26, 0.02, 0.24);
  boardG.add(heroRook);

  // Under-table hidden smartphone
  const phoneG = new THREE.Group();
  phoneG.position.set(-0.82, 0.48, 0.12);
  phoneG.rotation.set(-0.55, 0.35, 0);
  roomG.add(phoneG);
  addBox(phoneG, 0.15, 0.018, 0.28, matPhone, 0, 0, 0);
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.125, 0.24), matPhoneGlow);
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.y = 0.011;
  phoneG.add(phoneScreen);

  const phoneLight = new THREE.PointLight('#38cfff', 0, 3.2);
  phoneLight.position.set(-0.82, 0.62, 0.12);
  roomG.add(phoneLight);

  // ---------- 3. Outdoor Front Porch (x = 22, z = 0) ----------
  const porchG = new THREE.Group();
  porchG.position.set(22, 0, 0);
  root.add(porchG);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), matGrass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  porchG.add(lawn);

  addBox(porchG, 7.5, 4.5, 4.0, matPorch, 0, 2.25, -4.2);
  addBox(porchG, 8.2, 0.25, 2.2, matTrim, 0, 0.12, -1.2);
  addBox(porchG, 1.2, 2.3, 0.12, matTable, 0, 1.35, -2.18);
  for (let i = -3; i <= 3; i += 2) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), matLeaf);
    bush.position.set(i * 1.4, 0.45, -2.2);
    bush.scale.set(1.2, 0.75, 1.0);
    bush.castShadow = true;
    porchG.add(bush);
  }

  // ---------- 4. Exterior Trees visible through Living Room window ----------
  for (let i = -4; i <= 4; i++) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 8), matTrim);
    trunk.position.set(i * 2.4, 0.9, -10.5 - (Math.abs(i) % 2) * 2);
    root.add(trunk);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 8), matLeaf);
    canopy.position.set(i * 2.4, 2.9, -10.5 - (Math.abs(i) % 2) * 2);
    root.add(canopy);
  }

  // ---------- 5. Impact Particles ----------
  const particles = [];
  const pMat = makeToonMat('#ffe58f');
  for (let i = 0; i < 20; i++) {
    const pm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035), pMat);
    pm.visible = false;
    boardG.add(pm);
    particles.push({
      mesh: pm,
      ang: (i / 20) * Math.PI * 2,
      spd: 0.4 + (i % 5) * 0.16,
      up: 0.35 + (i % 3) * 0.2,
    });
  }

  return {
    root,
    hemi,
    sun,
    sky,
    skyUniforms,
    heroRook,
    phoneScreen,
    phoneLight,
    particles,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.position.copy(camera.position);

  // Rook slam move
  const mv = W.rookMove || 0;
  const arcY = Math.sin(mv * Math.PI) * 0.28;
  refs.heroRook.position.set(-0.26 + mv * 0.44, 0.02 + arcY, 0.24 - mv * 0.32);
  refs.heroRook.rotation.z = mv > 0 && mv < 1 ? Math.sin(mv * Math.PI * 3) * 0.18 : 0;

  // Smartphone screen glow / dead state
  const phoneOn = W.phoneOn ? 1 : 0;
  const dead = W.phoneDead ? 1 : 0;
  refs.phoneLight.intensity = phoneOn ? 2.4 + Math.sin(f * 0.3) * 0.3 : (dead ? 0.6 : 0);
  refs.phoneLight.color.set(dead ? '#ff3b30' : '#38cfff');
  refs.phoneScreen.material.color.set(dead ? '#8f1111' : (phoneOn ? '#47d1ff' : '#11161f'));

  // Impact particles
  const burst = W.slamBurst || 0;
  refs.particles.forEach((p) => {
    if (burst <= 0 || burst >= 1) {
      p.mesh.visible = false;
      return;
    }
    p.mesh.visible = true;
    p.mesh.position.set(
      0.18 + Math.cos(p.ang) * p.spd * burst,
      0.04 + p.up * burst - 0.65 * burst * burst,
      -0.08 + Math.sin(p.ang) * p.spd * burst
    );
    p.mesh.scale.setScalar(Math.max(0.01, 1 - burst));
  });
}
