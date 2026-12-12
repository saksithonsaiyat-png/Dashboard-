// 7-Zone 3D World for "Debt 500k to 0 in 720 Days" (16:9 Tontorpai Grade)
// Emissive Windows, Warm Desk Lamps, Foreground Parallax, Multi-Part Props & Visual Metaphors
import * as THREE from 'three';

function makeCanvasTex(size, drawFn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  drawFn(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeToonMat(color, map = null, extra = {}) {
  const grad = new Uint8Array([98, 98, 98, 255, 255, 255, 255, 255]);
  const gt = new THREE.DataTexture(grad, 2, 1);
  gt.minFilter = gt.magFilter = THREE.NearestFilter;
  gt.needsUpdate = true;
  const opts = { color, gradientMap: gt, ...extra };
  if (map) opts.map = map;
  return new THREE.MeshToonMaterial(opts);
}

function box(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Lights
  const hemi = new THREE.HemisphereLight('#b8d4f5', '#4c5268', 0.9);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff2d6', 1.45);
  sun.position.set(10, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 55;
  const ext = 14;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  // Sky Dome (Tontorpai gradient + sun disc)
  const skyUniforms = {
    uTop: { value: new THREE.Color('#2c5282') },
    uHor: { value: new THREE.Color('#90cdf4') },
    uSunCol: { value: new THREE.Color('#ffe08a') },
    uSunDir: { value: new THREE.Vector3(0.4, 0.3, -0.8).normalize() },
    uSunSize: { value: 0.0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 28, 18),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop, uHor, uSunCol, uSunDir; uniform float uSunSize; varying vec3 vD;
        void main(){
          float h = clamp(vD.y * 1.35 + 0.08, 0.0, 1.0);
          vec3 c = mix(uHor, uTop, pow(h, 0.68));
          float sd = dot(normalize(vD), normalize(uSunDir));
          if (uSunSize > 0.001) {
            c += uSunCol * smoothstep(1.0 - uSunSize * 0.025, 1.0 - uSunSize * 0.005, sd);
            c += uSunCol * 0.35 * pow(max(0.0, sd), 18.0);
          }
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    })
  );
  sky.userData.isSky = true;
  scene.add(sky);

  // Procedural Painted Textures
  const plankTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#a67b51'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.04)';
      g.fillRect((i * s) / 6, 0, s / 6, s);
      g.strokeStyle = 'rgba(38,22,12,0.45)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo((i * s) / 6, 0); g.lineTo((i * s) / 6, s); g.stroke();
    }
  }, 5, 5);

  const roadTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#2a2e39'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#facc15'; g.fillRect(0, s * 0.47, s * 0.55, s * 0.06);
  }, 10, 1);

  const tileTex = makeCanvasTex(256, (g, s) => {
    g.fillStyle = '#dbeafe'; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#93c5fd'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo((i * s) / 4, 0); g.lineTo((i * s) / 4, s); g.stroke();
      g.beginPath(); g.moveTo(0, (i * s) / 4); g.lineTo(s, (i * s) / 4); g.stroke();
    }
  }, 5, 5);

  const matPlank = makeToonMat('#c79b6d', plankTex);
  const matWall = makeToonMat('#e2ddd2');
  const matWallDark = makeToonMat('#cbd5e1');
  const matWood = makeToonMat('#6e472b');
  const matDesk = makeToonMat('#8c5b36');
  const matMetal = makeToonMat('#64748b');
  const matRed = makeToonMat('#ef4444');
  const matGreen = makeToonMat('#22c55e');
  const matGold = makeToonMat('#facc15');
  const matBlue = makeToonMat('#3b82f6');
  const matRoad = makeToonMat('#374151', roadTex);
  const matHospFloor = makeToonMat('#e0f2fe', tileTex);
  const matGlowWarm = new THREE.MeshBasicMaterial({ color: '#ffdf85' });
  const matGlowCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const matGlowGreen = new THREE.MeshBasicMaterial({ color: '#4ade80' });
  const matGlowRed = new THREE.MeshBasicMaterial({ color: '#ff4d4f' });

  // =========================================================================
  // ZONE 1 (x = 0): CRAMPED RENTAL ROOM + DESK LAMP + SNOWBALL RAMP (Ch 1,2,8,9)
  // =========================================================================
  const z1 = new THREE.Group();
  root.add(z1);

  const floor1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), matPlank);
  floor1.rotation.x = -Math.PI / 2; floor1.receiveShadow = true; z1.add(floor1);

  // Back wall with glowing window
  box(z1, 5.2, 4.6, 0.25, matWall, -4.4, 2.3, -3.8);
  box(z1, 5.2, 4.6, 0.25, matWall, 4.4, 2.3, -3.8);
  box(z1, 3.8, 1.3, 0.25, matWall, 0, 0.65, -3.8);
  box(z1, 3.8, 1.1, 0.25, matWall, 0, 4.05, -3.8);
  box(z1, 3.8, 0.1, 0.32, matWood, 0, 1.32, -3.8);
  box(z1, 3.8, 0.1, 0.32, matWood, 0, 3.5, -3.8);
  box(z1, 0.08, 2.2, 0.32, matWood, 0, 2.4, -3.8);
  box(z1, 0.25, 4.6, 12, matWallDark, -6.8, 2.3, 1.5);
  box(z1, 0.25, 4.6, 12, matWallDark, 6.8, 2.3, 1.5);

  // Bed on left
  box(z1, 2.1, 0.45, 1.2, matWood, -4.2, 0.22, -2.6);
  box(z1, 1.95, 0.22, 1.08, makeToonMat('#64748b'), -4.2, 0.54, -2.6);
  box(z1, 0.48, 0.18, 0.72, makeToonMat('#f8fafc'), -4.85, 0.72, -2.6);

  // Wooden Desk (center)
  box(z1, 2.6, 0.10, 1.2, matDesk, 0, 0.78, -0.8);
  box(z1, 0.10, 0.76, 0.10, matDesk, -1.15, 0.38, -1.3);
  box(z1, 0.10, 0.76, 0.10, matDesk, 1.15, 0.38, -1.3);
  box(z1, 0.10, 0.76, 0.10, matDesk, -1.15, 0.38, -0.3);
  box(z1, 0.10, 0.76, 0.10, matDesk, 1.15, 0.38, -0.3);

  // Warm Emissive Desk Lamp (Tontorpai warm-cool lighting contrast)
  box(z1, 0.22, 0.05, 0.22, matMetal, 0.92, 0.85, -1.1);
  box(z1, 0.05, 0.48, 0.05, matMetal, 0.92, 1.10, -1.1);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 12), makeToonMat('#f59e0b'));
  lampShade.position.set(0.84, 1.32, -1.04); lampShade.rotation.z = 0.35; z1.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), matGlowWarm);
  lampBulb.position.set(0.82, 1.24, -1.02); z1.add(lampBulb);
  const deskLight = new THREE.PointLight('#ffcf70', 2.4, 7.5);
  deskLight.position.set(0.7, 1.3, -0.8); z1.add(deskLight);

  // Stacked Red Debt Bills on desk (animated height in Ch 1-9)
  const billStacks = [];
  for (let i = 0; i < 4; i++) {
    const st = box(z1, 0.28, 0.35, 0.36, i === 0 ? matRed : makeToonMat('#f8fafc'), -0.75 + i * 0.36, 1.0, -0.95);
    billStacks.push(st);
  }
  // Open ledger notebook on desk
  box(z1, 0.56, 0.04, 0.40, makeToonMat('#fef9c3'), 0.22, 0.85, -0.62);

  // Snowball Visual Metaphor (Ch 8, positioned to right side of room)
  const snowGroup = new THREE.Group();
  snowGroup.position.set(3.2, 0, -0.8);
  z1.add(snowGroup);
  const snowRamp = box(snowGroup, 3.6, 0.14, 1.1, makeToonMat('#475569'), 0, 0.55, 0, 0, 0, -0.28);
  const snowBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), makeToonMat('#f8fafc'));
  snowBall.position.set(-1.3, 1.18, 0); snowBall.castShadow = true; snowGroup.add(snowBall);
  const debtWall = box(snowGroup, 0.35, 1.1, 0.95, matRed, 1.45, 0.55, 0);
  snowGroup.visible = false;

  // Foreground potted plant parallax prop (kept at z=+2.8, clear of center)
  const fgPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10), makeToonMat('#b45309'));
  fgPot.position.set(-3.4, 0.21, 2.2); z1.add(fgPot);
  const fgBush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), makeToonMat('#2f6e38'));
  fgBush.position.set(-3.4, 0.65, 2.2); z1.add(fgBush);

  // =========================================================================
  // ZONE 2 (x = 30): NIGHT CITY RIDER STREET & OFFICE (Ch 3)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(30, 0, 0);
  root.add(z2);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(36, 10), matRoad);
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; z2.add(road);
  box(z2, 36, 0.16, 4, makeToonMat('#475569'), 0, 0.08, -5.8);

  // City buildings with warm emissive windows
  const bCols = ['#1e293b', '#273043', '#1f2937', '#2b3447'];
  for (let i = -3; i <= 3; i++) {
    const bh = 4.5 + ((Math.abs(i) * 3) % 4) * 1.2;
    box(z2, 3.6, bh, 3.2, makeToonMat(bCols[(i + 4) % bCols.length]), i * 4.4, bh * 0.5, -7.8);
    // Glowing windows
    for (let wy = 1.2; wy < bh - 0.8; wy += 1.2) {
      for (let wx = -1.0; wx <= 1.0; wx += 1.0) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.65), (Math.abs(i + wy) % 2 < 1) ? matGlowWarm : matGlowCyan);
        win.position.set(i * 4.4 + wx, wy, -6.18);
        z2.add(win);
      }
    }
  }

  // Glowing Orange Streetlamps (Foreground & Midground Parallax)
  for (let i = -2; i <= 2; i++) {
    box(z2, 0.12, 4.4, 0.12, matMetal, i * 6.5, 2.2, -3.6);
    box(z2, 0.9, 0.10, 0.12, matMetal, i * 6.5, 4.4, -3.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), matGlowWarm);
    bulb.position.set(i * 6.5, 4.28, -2.9); z2.add(bulb);
  }
  const streetLight = new THREE.PointLight('#ffaa44', 3.2, 16);
  streetLight.position.set(0, 4.2, -1.5); z2.add(streetLight);

  // 3D Delivery Motorcycle + Green Food Box (animated moving along road)
  const bikeG = new THREE.Group();
  bikeG.position.set(0, 0, -0.6);
  z2.add(bikeG);
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14);
  wheelGeo.rotateX(Math.PI / 2);
  const w1 = new THREE.Mesh(wheelGeo, makeToonMat('#111827')); w1.position.set(-0.72, 0.32, 0); bikeG.add(w1);
  const w2 = new THREE.Mesh(wheelGeo, makeToonMat('#111827')); w2.position.set(0.72, 0.32, 0); bikeG.add(w2);
  box(bikeG, 1.35, 0.36, 0.44, makeToonMat('#dc2626'), 0, 0.62, 0);
  box(bikeG, 0.18, 0.65, 0.42, makeToonMat('#1e293b'), 0.56, 0.96, 0, 0, 0, -0.25);
  box(bikeG, 0.58, 0.56, 0.54, matGreen, -0.62, 1.05, 0); // Delivery thermal box
  const headLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), matGlowWarm);
  headLight.position.set(0.75, 0.92, 0); bikeG.add(headLight);

  // Rain streaks in Zone 2
  const rainDrops = [];
  const rainMat = new THREE.MeshBasicMaterial({ color: '#93c5fd', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 45; i++) {
    const rd = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.55, 0.02), rainMat);
    rd.position.set(((i * 37) % 16) - 8, ((i * 19) % 6) + 0.5, ((i * 13) % 6) - 3);
    rd.rotation.z = -0.18;
    z2.add(rd);
    rainDrops.push(rd);
  }

  // =========================================================================
  // ZONE 3 (x = 60): CAFE & SCAM INVESTMENT CRASH CHART (Ch 4)
  // =========================================================================
  const z3 = new THREE.Group();
  z3.position.set(60, 0, 0);
  root.add(z3);

  const floor3 = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), matPlank);
  floor3.rotation.x = -Math.PI / 2; floor3.receiveShadow = true; z3.add(floor3);
  box(z3, 16, 4.8, 0.25, makeToonMat('#3b2820'), 0, 2.4, -4.2);

  // Cafe Table
  const cTop = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 16), matDesk);
  cTop.position.set(-1.6, 0.80, -0.4); cTop.castShadow = true; z3.add(cTop);
  const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.80, 10), matMetal);
  cLeg.position.set(-1.6, 0.40, -0.4); z3.add(cLeg);

  // Giant 3D Scam Chart on right side (x = +2.4)
  const chartBars = [];
  const chartHeights = [0.6, 1.1, 1.8, 2.6, 0.25];
  for (let i = 0; i < 5; i++) {
    const isCrash = i === 4;
    const bar = box(z3, 0.42, chartHeights[i], 0.42, isCrash ? matGlowRed : matGlowGreen, 1.2 + i * 0.65, chartHeights[i] * 0.5, -1.6);
    chartBars.push(bar);
  }
  const trapLight = new THREE.PointLight('#ff3b30', 2.2, 9);
  trapLight.position.set(2.5, 2.0, -0.6); z3.add(trapLight);

  // =========================================================================
  // ZONE 4 (x = 90): BANK COUNTER & 4 DEBT BLOCKS (Ch 5)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(90, 0, 0);
  root.add(z4);

  const floor4 = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), matHospFloor);
  floor4.rotation.x = -Math.PI / 2; floor4.receiveShadow = true; z4.add(floor4);
  box(z4, 16, 4.8, 0.25, makeToonMat('#f1f5f9'), 0, 2.4, -4.2);
  // Bank Counter
  box(z4, 5.2, 1.05, 0.9, makeToonMat('#1e3a8a'), 0, 0.52, -1.0);
  box(z4, 5.4, 0.10, 1.05, makeToonMat('#f8fafc'), 0, 1.08, -1.0);

  // 4 Visual Metaphor Debt Blocks on counter (tallest red 25% block gets targeted)
  const debtBlocks = [];
  const blockSpecs = [
    { h: 0.95, mat: matRed, x: -1.4 },
    { h: 0.68, mat: makeToonMat('#f97316'), x: -0.5 },
    { h: 0.50, mat: makeToonMat('#eab308'), x: 0.4 },
    { h: 0.36, mat: matBlue, x: 1.3 },
  ];
  blockSpecs.forEach((b) => {
    const m = box(z4, 0.52, b.h, 0.52, b.mat, b.x, 1.13 + b.h * 0.5, -1.0);
    debtBlocks.push(m);
  });

  // =========================================================================
  // ZONE 5 (x = 120): AC REPAIR SKILL UPGRADE & WAGE BARS (Ch 6)
  // =========================================================================
  const z5 = new THREE.Group();
  z5.position.set(120, 0, 0);
  root.add(z5);

  const floor5 = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), matPlank);
  floor5.rotation.x = -Math.PI / 2; floor5.receiveShadow = true; z5.add(floor5);
  box(z5, 16, 4.8, 0.25, makeToonMat('#fef3c7'), 0, 2.4, -3.6);

  // Wall-Mounted 3D Air Conditioner Unit
  box(z5, 1.85, 0.56, 0.42, makeToonMat('#f8fafc'), -1.4, 2.45, -3.25);
  box(z5, 1.65, 0.10, 0.08, makeToonMat('#334155'), -1.4, 2.26, -3.02);
  // Toolbox & step ladder
  box(z5, 0.68, 0.36, 0.36, matRed, -2.5, 0.18, -1.2);
  box(z5, 0.10, 1.45, 0.48, matMetal, -1.75, 0.72, -2.35, 0, 0, 0.12);
  box(z5, 0.10, 1.45, 0.48, matMetal, -1.05, 0.72, -2.35, 0, 0, -0.12);

  // 3D Wage Growth Comparison Pillars (45 vs 350 THB/hr)
  box(z5, 0.65, 0.55, 0.65, matMetal, 1.4, 0.275, -1.8);
  const wageBarHigh = box(z5, 0.75, 2.4, 0.75, matGreen, 2.55, 1.2, -1.8);

  // =========================================================================
  // ZONE 6 (x = 150): HOSPITAL ROOM & ECG MONITOR (Ch 7)
  // =========================================================================
  const z6 = new THREE.Group();
  z6.position.set(150, 0, 0);
  root.add(z6);

  const floor6 = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), matHospFloor);
  floor6.rotation.x = -Math.PI / 2; floor6.receiveShadow = true; z6.add(floor6);
  box(z6, 16, 4.8, 0.25, makeToonMat('#e2e8f0'), 0, 2.4, -3.8);

  // Hospital Bed
  box(z6, 2.5, 0.52, 1.25, makeToonMat('#cbd5e1'), 0, 0.35, -1.2);
  box(z6, 2.38, 0.24, 1.15, makeToonMat('#ffffff'), 0, 0.68, -1.2);
  box(z6, 1.65, 0.26, 1.18, makeToonMat('#93c5fd'), 0.35, 0.72, -1.2);
  box(z6, 0.52, 0.20, 0.80, makeToonMat('#f8fafc'), -0.88, 0.84, -1.2);

  // IV Drip Stand
  box(z6, 0.06, 2.2, 0.06, matMetal, -1.55, 1.1, -1.3);
  box(z6, 0.18, 0.32, 0.12, matGlowCyan, -1.35, 1.95, -1.3);

  // ECG Monitor with pulsing screen
  box(z6, 0.72, 0.58, 0.35, makeToonMat('#334155'), 1.65, 1.55, -1.6);
  const ecgScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42), matGlowGreen);
  ecgScreen.position.set(1.65, 1.56, -1.41); z6.add(ecgScreen);
  const hospLight = new THREE.PointLight('#7dd3fc', 1.8, 8);
  hospLight.position.set(0, 3.2, -0.5); z6.add(hospLight);

  // =========================================================================
  // ZONE 7 (x = 180): SUNRISE ROOFTOP FINALE (Ch 10)
  // =========================================================================
  const z7 = new THREE.Group();
  z7.position.set(180, 0, 0);
  root.add(z7);

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeToonMat('#94a3b8'));
  deck.rotation.x = -Math.PI / 2; deck.receiveShadow = true; z7.add(deck);

  // Rooftop Railing (low enough not to block character face!)
  box(z7, 18, 0.08, 0.08, matMetal, 0, 0.95, -3.4);
  for (let i = -8; i <= 8; i += 2) {
    box(z7, 0.08, 0.95, 0.08, matMetal, i, 0.475, -3.4);
  }
  // Distant city skyline silhouettes bathed in sunrise
  for (let i = -7; i <= 7; i++) {
    const h = 5 + ((Math.abs(i * 5 + 3)) % 6) * 2.2;
    box(z7, 3.2, h, 3.2, makeToonMat('#4c4b75'), i * 4.5, h * 0.5 - 3.5, -18 - (Math.abs(i) % 3) * 4);
  }

  return {
    hemi, sun, sky, skyUniforms, deskLight,
    billStacks, snowGroup, snowBall, debtWall,
    bikeG, rainDrops, chartBars, debtBlocks, wageBarHigh, ecgScreen,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.position.copy(camera.position);

  // Zone 1: Bill stack height scales with remaining debt ratio
  const debtRatio = Math.max(0.05, W.debtRatio ?? 1);
  refs.billStacks.forEach((st, i) => {
    const h = Math.max(0.04, 0.48 * debtRatio * (1.2 - i * 0.18));
    st.scale.y = h / 0.35;
    st.position.y = 0.83 + h * 0.5;
  });

  // Zone 1: Snowball roll animation (Ch 8)
  refs.snowGroup.visible = Boolean(W.showSnowball);
  if (W.showSnowball) {
    const p = W.snowProgress || 0;
    const sc = 0.75 + p * 1.15;
    refs.snowBall.scale.setScalar(sc);
    refs.snowBall.position.set(-1.35 + p * 2.75, 1.15 - p * 0.55 + sc * 0.14, 0);
    refs.snowBall.rotation.z = -p * 10;
    // Debt wall topples when snowball hits (p > 0.78)
    const hit = Math.max(0, (p - 0.76) / 0.24);
    refs.debtWall.rotation.z = -hit * 1.45;
    refs.debtWall.position.x = 1.45 + hit * 0.65;
    refs.debtWall.position.y = 0.55 - hit * 0.25;
  }

  // Zone 2: Rider bike cruising & falling rain
  if (W.inStreet) {
    const loopX = ((f * 0.08) % 14) - 7;
    refs.bikeG.position.x = loopX;
    refs.bikeG.position.y = Math.abs(Math.sin(f * 0.45)) * 0.05;
    refs.rainDrops.forEach((rd, idx) => {
      rd.position.y -= 0.28;
      if (rd.position.y < 0.1) rd.position.y = 6.2 + (idx % 3) * 0.4;
    });
  }

  // Zone 4: Target 25% red debt block shrinks in Ch 5
  if (W.inBank) {
    const s = Math.max(0.15, 1 - (W.bankProgress || 0) * 0.7);
    refs.debtBlocks[0].scale.y = s;
    refs.debtBlocks[0].position.y = 1.13 + (0.95 * s) * 0.5;
  }

  // Zone 5: Wage bar grows dynamically in Ch 6
  if (W.inWorkshop) {
    const g = 0.25 + (W.wageGrow || 0) * 0.75;
    refs.wageBarHigh.scale.y = g;
    refs.wageBarHigh.position.y = 1.2 * g;
  }

  // Zone 6: ECG monitor blinks rhythmically
  if (W.inHospital) {
    const beat = (f % 26) < 4;
    refs.ecgScreen.material.color.set(beat ? '#ff5252' : '#4ade80');
  }
}
