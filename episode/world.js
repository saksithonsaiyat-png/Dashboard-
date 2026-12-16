// 4-Zone Procedural 3D World for "ภารกิจ 45 วิ ดึงปลั๊กเซิร์ฟเวอร์!" (Zero .GLB Needed!)
import * as THREE from 'three';
import { toonMat, createSkyDome } from '../engine/world-kit.js';
import { roundedBoxGeo } from '../engine/props-kit.js';
import { VfxSystem } from '../engine/vfx.js';

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}

function makeCanvasBoard(drawFn, w = 2.0, h = 2.4, cw = 512, ch = 640) {
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  drawFn(ctx, cw, ch);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: false, alphaTest: 0.42, side: THREE.DoubleSide })
  );
  m.userData.hideInNd = true;
  return m;
}

function createTileFloorTex(c1 = '#e2e8f0', c2 = '#cbd5e1') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = 'rgba(100,116,139,0.28)'; ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createServerRackTex(alive = true) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 246, 502);
  for (let i = 0; i < 11; i++) {
    const y = 18 + i * 44;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(18, y, 220, 34);
    ctx.fillStyle = '#020617'; ctx.fillRect(28, y + 8, 120, 18);
    if (alive) {
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = (i + j) % 3 === 0 ? '#22c55e' : (i + j) % 3 === 1 ? '#38bdf8' : '#ef4444';
        ctx.beginPath(); ctx.arc(172 + j * 16, y + 17, 5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.arc(172 + j * 16, y + 17, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Zone 1 (x = 0): Bright Modern Corporate Office, Glass Meeting Room & Sales Desk Row!
 */
function buildOfficeStage(parent, texTile) {
  const g = new THREE.Group();
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), toonMat('#ffffff', texTile));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  // Back office wall + glass conference room on left-back (x = -3.2)
  addMesh(g, new THREE.BoxGeometry(24, 4.4, 0.2), toonMat('#f1f5f9'), 0, 2.2, -4.5);
  addMesh(g, new THREE.BoxGeometry(24, 0.2, 20), toonMat('#e2e8f0'), 0, 4.3, 0);

  // Glass Conference Room Frame ("ห้องประชุม")
  addMesh(g, new THREE.BoxGeometry(5.2, 3.2, 0.14), new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.28, roughness: 0.1 }), -3.2, 1.6, -1.8, 0, 0, 0, false);
  addMesh(g, new THREE.BoxGeometry(0.14, 3.3, 0.16), toonMat('#334155'), -5.8, 1.65, -1.8);
  addMesh(g, new THREE.BoxGeometry(0.14, 3.3, 0.16), toonMat('#334155'), -0.6, 1.65, -1.8);
  addMesh(g, new THREE.BoxGeometry(5.3, 0.16, 0.16), toonMat('#334155'), -3.2, 3.25, -1.8);
  // Conference table inside
  addMesh(g, roundedBoxGeo(3.2, 0.10, 1.3, 0.04), toonMat('#78350f'), -3.2, 0.78, -3.0);
  addMesh(g, new THREE.BoxGeometry(0.16, 0.76, 1.0), toonMat('#451a03'), -4.4, 0.38, -3.0);
  addMesh(g, new THREE.BoxGeometry(0.16, 0.76, 1.0), toonMat('#451a03'), -2.0, 0.38, -3.0);

  const meetSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 50px "Kanit", sans-serif'; ctx.fillText('ห้องประชุม', w / 2, h * 0.68);
  }, 1.35, 0.42, 420, 130);
  meetSign.position.set(-3.2, 3.25, -1.68);
  g.add(meetSign);

  // Hero's Desk (Center: x = 0, z = -0.3) + Sales Department Long Desk Row (Right: x = +5.0)
  const monitors = [];
  const makeDesk = (dx, dz, w = 1.9) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);
    g.add(dg);
    // Clean wide leg clearance underneath (height 0.92m -> ample room to slide under!)
    addMesh(dg, roundedBoxGeo(w, 0.08, 0.95, 0.02), toonMat('#d6b485'), 0, 0.92, 0);
    addMesh(dg, new THREE.BoxGeometry(0.08, 0.90, 0.85), toonMat('#475569'), -w * 0.46, 0.45, 0);
    addMesh(dg, new THREE.BoxGeometry(0.08, 0.90, 0.85), toonMat('#475569'),  w * 0.46, 0.45, 0);
    // Computer monitor + glowing screen
    addMesh(dg, roundedBoxGeo(0.76, 0.48, 0.05, 0.02), toonMat('#1e293b'), 0, 1.28, -0.15);
    addMesh(dg, new THREE.BoxGeometry(0.08, 0.16, 0.06), toonMat('#334155'), 0, 1.01, -0.15);
    const scrMat = new THREE.MeshBasicMaterial({ color: '#bae6fd' });
    addMesh(dg, new THREE.PlaneGeometry(0.68, 0.40), scrMat, 0, 1.28, -0.115, 0, 0, 0, false);
    monitors.push(scrMat);
    // Keyboard + coffee mug
    addMesh(dg, new THREE.BoxGeometry(0.46, 0.03, 0.16), toonMat('#334155'), 0, 0.98, 0.18);
    addMesh(dg, new THREE.CylinderGeometry(0.055, 0.05, 0.12, 10), toonMat('#dc2626'), 0.56, 1.02, 0.15);
  };

  makeDesk(0.0, -0.25, 1.85);
  makeDesk(5.0, -0.45, 2.30); // Long Sales Desk for dramatic Low-Angle Slide Underneath!

  // Sales Department Overhead Sign
  const salesSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 50px "Kanit", sans-serif'; ctx.fillText('แผนกขาย (SALES)', w / 2, h * 0.68);
  }, 1.85, 0.46, 520, 130);
  salesSign.position.set(5.0, 2.75, -1.8);
  g.add(salesSign);

  // Floating 500-Email Panic Icons behind Hero in Shot 02!
  const emailSwarm = new THREE.Group();
  g.add(emailSwarm);
  for (let i = 0; i < 6; i++) {
    const em = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 14); ctx.fill();
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(w / 2, h * 0.56); ctx.lineTo(w - 16, 20); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
      ctx.font = '900 34px "Kanit", sans-serif'; ctx.fillText('ส่งแล้ว!', w / 2, h - 26);
    }, 0.52, 0.36, 220, 150);
    const ang = (i / 6) * Math.PI * 2;
    em.position.set(Math.cos(ang) * 0.85, 1.48 + Math.sin(ang) * 0.55, -0.65);
    em.rotation.z = (i % 2 ? 0.18 : -0.18);
    emailSwarm.add(em);
  }
  emailSwarm.visible = false;

  const offLight = new THREE.PointLight('#fff8eb', 10.5, 24);
  offLight.position.set(1.5, 3.6, 3.5);
  g.add(offLight);

  return { group: g, offLight, monitors, emailSwarm };
}

/**
 * Zone 2 (x = 120): Sleek Office Corridor + Sweeping Red CCTV Cone + Steel Server Room Door!
 */
function buildCorridorStage(parent, texTile) {
  const g = new THREE.Group();
  g.position.set(120, 0, 0);
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 26), toonMat('#ffffff', texTile));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -6); floor.receiveShadow = true; g.add(floor);

  addMesh(g, new THREE.BoxGeometry(0.22, 3.8, 26), toonMat('#e2e8f0'), -1.95, 1.9, -6);
  addMesh(g, new THREE.BoxGeometry(0.22, 3.8, 26), toonMat('#e2e8f0'),  1.95, 1.9, -6);
  // Blue corporate wainscoting stripe along corridor walls
  addMesh(g, new THREE.BoxGeometry(0.24, 0.95, 26), toonMat('#cbd5e1'), -1.94, 0.48, -6);
  addMesh(g, new THREE.BoxGeometry(0.24, 0.95, 26), toonMat('#cbd5e1'),  1.94, 0.48, -6);
  addMesh(g, new THREE.BoxGeometry(4.2, 0.22, 26), toonMat('#f8fafc'), 0, 3.7, -6);

  for (let i = 0; i < 4; i++) {
    addMesh(g, new THREE.BoxGeometry(0.55, 0.06, 1.1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 3.56, -1.5 - i * 4.2, 0, 0, 0, false);
  }

  // Sweeping Ceiling CCTV Camera + Translucent Red Laser Scan Cone (at z = -4.2)
  const cctvRig = new THREE.Group();
  cctvRig.position.set(1.55, 3.25, -4.2);
  g.add(cctvRig);
  addMesh(cctvRig, roundedBoxGeo(0.22, 0.20, 0.42, 0.04), toonMat('#334155'), 0, 0, 0);
  addMesh(cctvRig, new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }), 0, 0.04, 0.22, 0, 0, 0, false);
  const coneGeo = new THREE.ConeGeometry(1.45, 4.2, 18, 1, true);
  coneGeo.translate(0, -2.1, 0);
  const cctvCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  cctvCone.rotation.x = 0.72;
  cctvCone.rotation.z = 0.55;
  cctvCone.userData.hideInNd = true;
  cctvRig.add(cctvCone);

  // Far End: Heavy Steel "ห้องเซิร์ฟเวอร์ (SERVER ROOM)" Door (z = -11.5)
  addMesh(g, new THREE.BoxGeometry(4.2, 3.8, 0.22), toonMat('#475569'), 0, 1.9, -11.8);
  addMesh(g, roundedBoxGeo(1.45, 2.45, 0.14, 0.04), toonMat('#334155'), 0, 1.22, -11.65);
  addMesh(g, new THREE.BoxGeometry(0.16, 0.26, 0.06), new THREE.MeshBasicMaterial({ color: '#ef4444' }), 0.55, 1.25, -11.55, 0, 0, 0, false);
  const srvSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
    ctx.font = '900 44px "Kanit", sans-serif'; ctx.fillText('🔒 ห้องเซิร์ฟเวอร์', w / 2, h * 0.66);
  }, 1.75, 0.50, 480, 140);
  srvSign.position.set(0, 2.75, -11.60);
  g.add(srvSign);

  const corrLight = new THREE.PointLight('#ffffff', 10.0, 22);
  corrLight.position.set(0, 3.1, -3.5);
  g.add(corrLight);

  return { group: g, cctvRig, corrLight };
}

/**
 * Zone 3 (x = 240): High-Tech Server Room (Blinking Racks -> Total Blackout + Red Emergency Lamp + Boss Flashlight!)
 */
function buildServerRoomStage(parent, texTile) {
  const g = new THREE.Group();
  g.position.set(240, 0, 0);
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), toonMat('#334155', texTile));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  addMesh(g, new THREE.BoxGeometry(10, 4.2, 0.2), toonMat('#1e293b'), 0, 2.1, -3.8);
  addMesh(g, new THREE.BoxGeometry(0.2, 4.2, 14), toonMat('#1e293b'), -3.6, 2.1, 0);
  addMesh(g, new THREE.BoxGeometry(0.2, 4.2, 14), toonMat('#1e293b'),  3.6, 2.1, 0);
  addMesh(g, new THREE.BoxGeometry(10, 0.2, 14), toonMat('#0f172a'), 0, 4.1, 0);

  const texRackOn  = createServerRackTex(true);
  const texRackOff = createServerRackTex(false);
  const rackFaceMat = new THREE.MeshBasicMaterial({ map: texRackOn });

  // 4 Tall Server Racks flanking center main power socket!
  const rackCoords = [[-2.05, -2.5], [-0.95, -2.8], [0.95, -2.8], [2.05, -2.5]];
  for (const [rx, rz] of rackCoords) {
    addMesh(g, roundedBoxGeo(0.95, 2.85, 0.90, 0.04), toonMat('#0f172a'), rx, 1.42, rz);
    addMesh(g, new THREE.PlaneGeometry(0.86, 2.65), rackFaceMat, rx, 1.42, rz + 0.46, 0, 0, 0, false);
  }

  // CENTER HERO PROP: Giant Main Power Socket + Thick Red Plug ("ปลั๊กเน็ตหลักทั้งตึก")!
  const socketGroup = new THREE.Group();
  socketGroup.position.set(0, 1.25, -2.55);
  g.add(socketGroup);
  addMesh(socketGroup, roundedBoxGeo(0.88, 0.88, 0.22, 0.04), toonMat('#facc15'), 0, 0, 0);
  addMesh(socketGroup, roundedBoxGeo(0.56, 0.56, 0.26, 0.04), toonMat('#1e293b'), 0, 0, 0.04);
  const plugLabel = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 42px "Kanit", sans-serif'; ctx.fillText('⚡ ปลั๊กเน็ตทั้งตึก', w / 2, h * 0.68);
  }, 1.25, 0.34, 420, 115);
  plugLabel.position.set(0, 0.72, 0.05);
  socketGroup.add(plugLabel);

  // Pullable Giant Red Plug!
  const mainPlug = new THREE.Group();
  mainPlug.position.set(0, 0, 0.22);
  socketGroup.add(mainPlug);
  addMesh(mainPlug, roundedBoxGeo(0.32, 0.32, 0.26, 0.04), toonMat('#dc2626'), 0, 0, 0);
  addMesh(mainPlug, new THREE.CylinderGeometry(0.055, 0.055, 1.25, 10), toonMat('#dc2626'), 0, -0.62, 0.06);

  // Giant Countdown Number Overlay ("5", "4", "3") & Server Down Warning Banner!
  const mkBigNum = (txt) => {
    const m = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18;
      ctx.textAlign = 'center'; ctx.font = '900 280px "Kanit", sans-serif';
      ctx.strokeText(txt, w / 2, h * 0.72); ctx.fillText(txt, w / 2, h * 0.72);
    }, 1.65, 1.65, 380, 380);
    m.position.set(0, 2.35, -0.6);
    m.visible = false;
    g.add(m);
    return m;
  };
  const num5 = mkBigNum('5');
  const num4 = mkBigNum('4');
  const num3 = mkBigNum('3');

  const crashBanner = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 20); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.textAlign = 'center';
    ctx.font = '900 72px "Kanit", sans-serif'; ctx.fillText('⚠️ SERVER DOWN', w / 2, 112);
    ctx.fillStyle = '#fde047'; ctx.font = '800 44px "Kanit", sans-serif';
    ctx.fillText('ล่มทั้งบริษัท 500 เครื่อง!!', w / 2, 186);
  }, 2.45, 1.05, 680, 290);
  crashBanner.position.set(0, 2.38, -1.2);
  crashBanner.visible = false;
  g.add(crashBanner);

  // Overhead Blue Tech Light (turns OFF at blackout!) + Red Emergency Exit Light + Boss Flashlight Beam!
  const techLight = new THREE.PointLight('#7dd3fc', 11.0, 22);
  techLight.position.set(0, 3.2, 1.2);
  g.add(techLight);

  const emergLight = new THREE.PointLight('#ef4444', 0.0, 16);
  emergLight.position.set(-1.6, 3.2, 1.5);
  g.add(emergLight);

  const phoneGlowLight = new THREE.PointLight('#38bdf8', 0.0, 8);
  phoneGlowLight.position.set(0, 0.9, 1.2);
  g.add(phoneGlowLight);

  // Boss Flashlight Light + Translucent Golden Beam Cone (Shot 17 Finale!)
  const bossBeamLight = new THREE.PointLight('#fef08a', 0.0, 16);
  bossBeamLight.position.set(0.4, 1.6, 1.8);
  g.add(bossBeamLight);

  const beamGeo = new THREE.ConeGeometry(1.15, 3.2, 18, 1, true);
  beamGeo.rotateZ(-Math.PI / 2);
  const bossBeamCone = new THREE.Mesh(
    beamGeo,
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  bossBeamCone.position.set(0.05, 1.25, 0.0);
  bossBeamCone.visible = false;
  bossBeamCone.userData.hideInNd = true;
  g.add(bossBeamCone);

  return {
    group: g, rackFaceMat, texRackOn, texRackOff, mainPlug,
    num5, num4, num3, crashBanner,
    techLight, emergLight, phoneGlowLight, bossBeamLight, bossBeamCone,
  };
}

/**
 * Zone 4 (x = 360 & 380): Crisp Full-Screen UI Stages (Email Sent 500 + Undo Gone + Mobile Wi-Fi Error!)
 */
function buildUiStages(parent) {
  const g = new THREE.Group();
  parent.add(g);

  // 4A (x = 360): Laptop Email Window ("ส่งถึงทุกคนทั้งบริษัท 500 คน!")
  const emailSendBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(36, 95, w - 72, 610, 22); ctx.fill();
    // Header bar
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(36, 95, w - 72, 86, [22, 22, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
    ctx.font = '800 34px "Kanit", sans-serif'; ctx.fillText('📧 อีเมลใหม่ • OfficeMail', 64, 152);

    // "To: ALL 500" highlighted in screaming red!
    ctx.fillStyle = '#fee2e2'; ctx.beginPath(); ctx.roundRect(58, 204, w - 116, 76, 12); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.font = '900 32px "Kanit", sans-serif';
    ctx.fillText('ถึง: ทุกคนทั้งบริษัท (500 คน) ⚠️', 78, 254);

    // Subject & angry body
    ctx.fillStyle = '#1e293b'; ctx.font = '800 32px "Kanit", sans-serif';
    ctx.fillText('หัวข้อ: บ่นเรื่องเจ้านาย!!', 68, 336);
    ctx.fillStyle = '#475569'; ctx.font = '700 30px "Kanit", sans-serif';
    ctx.fillText('"สั่งงานวันศุกร์ตอน 5 โมงเย็น..."', 68, 398);
    ctx.fillText('"หน้าบึ้งเหมือนยักษ์วัดแจ้ง!"', 68, 446);
    ctx.fillText('"เมื่อไหร่จะขึ้นเงินเดือนครับ?!"', 68, 494);

    // Giant Glowing Red SEND button + Mouse Arrow clicking right on it!
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.roundRect(140, 560, 320, 92, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 44px "Kanit", sans-serif'; ctx.fillText('ส่งเลย! 📨', 300, 620);
    // White mouse cursor
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(410, 610); ctx.lineTo(410, 682); ctx.lineTo(432, 662); ctx.lineTo(458, 662); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }, 2.45, 3.85, 600, 940);
  emailSendBoard.position.set(360, 1.9, 0);
  g.add(emailSendBoard);

  // 4A-alt: Undo Button Disappeared Card (swaps in at Shot 04a!)
  const undoGoneBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#1e1b2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(44, 150, w - 88, 480, 24); ctx.fill();
    ctx.fillStyle = '#15803d'; ctx.textAlign = 'center';
    ctx.font = '900 46px "Kanit", sans-serif'; ctx.fillText('📨 กำลังส่งถึง 500 คน...', w / 2, 248);
    // Disabled gray Undo button crossed out with giant red X!
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.roundRect(108, 320, 384, 108, 18); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.font = '800 40px "Kanit", sans-serif'; ctx.fillText('ยกเลิกการส่ง (0 วิ)', w / 2, 388);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(130, 315); ctx.lineTo(470, 435); ctx.moveTo(470, 315); ctx.lineTo(130, 435); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.font = '900 44px "Kanit", sans-serif';
    ctx.fillText('หมดเวลายกเลิกแล้ว!! 😱', w / 2, 540);
  }, 2.45, 3.85, 600, 940);
  undoGoneBoard.position.set(360, 1.9, 0.02);
  undoGoneBoard.visible = false;
  g.add(undoGoneBoard);

  // 4B (x = 380): Twist Payoff — Glowing Smartphone in Darkness: "ส่งไม่สำเร็จ: ไม่ได้เชื่อมต่อ Wi-Fi"!
  const phoneErrorBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#050814'; ctx.fillRect(0, 0, w, h);
    // Sleek Smartphone frame centered nicely above bottom subtitle zone!
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(78, 72, w - 156, 620, 42); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(96, 94, w - 192, 576, 30); ctx.fill();
    // Top notch & status bar with crossed-out Wi-Fi
    ctx.fillStyle = '#ef4444'; ctx.textAlign = 'right';
    ctx.font = '800 24px "Kanit", sans-serif'; ctx.fillText('📵 No Wi-Fi  •  09:45', w - 122, 136);

    // Screaming Red Error Popup Modal!
    ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.roundRect(122, 184, w - 244, 386, 24); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.stroke();

    // Giant Red Warning Circle
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(w / 2, 266, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 72px "Kanit", sans-serif'; ctx.fillText('!', w / 2, 290);

    ctx.fillStyle = '#b91c1c'; ctx.font = '900 44px "Kanit", sans-serif';
    ctx.fillText('ส่งไม่สำเร็จ!', w / 2, 378);

    ctx.fillStyle = '#1e293b'; ctx.font = '800 34px "Kanit", sans-serif';
    ctx.fillText('ไม่ได้เชื่อมต่อ Wi-Fi', w / 2, 434);

    ctx.fillStyle = '#64748b'; ctx.font = '700 26px "Kanit", sans-serif';
    ctx.fillText('ข้อความถูกเก็บใน "กล่องขาออก (1)"', w / 2, 492);
    ctx.fillStyle = '#dc2626'; ctx.font = '800 26px "Kanit", sans-serif';
    ctx.fillText('(ยังไม่ได้ส่งถึงใครเลยแม้แต่คนเดียว)', w / 2, 534);
  }, 2.45, 3.85, 600, 940);
  phoneErrorBoard.position.set(380, 1.9, 0);
  g.add(phoneErrorBoard);

  return { group: g, emailSendBoard, undoGoneBoard, phoneErrorBoard };
}

export async function buildWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const hemi = new THREE.HemisphereLight('#ffffff', '#64748b', 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff8eb', 2.2);
  sun.position.set(10, 12, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 75;
  const ext = 16;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);

  const fillLight = new THREE.DirectionalLight('#e2e8f0', 0.80);
  fillLight.position.set(-8, 6.5, 14);
  scene.add(fillLight);

  const sky = createSkyDome(scene, {
    top: '#0f172a', mid: '#1e293b', horizon: '#334155', sunColor: '#ffffff', sunDir: [0.3, 0.4, -0.8], sunSize: 0.0,
  });

  const texTile = createTileFloorTex();

  const officeStage   = buildOfficeStage(root, texTile);
  const corridorStage = buildCorridorStage(root, texTile);
  const serverStage   = buildServerRoomStage(root, texTile);
  const uiStage       = buildUiStages(root);

  // Electric sparks burst when yanking plug (F 1392) + Server smoke after blackout!
  const vfx = new VfxSystem(scene);
  vfx.addBurst('sparks', 1392, [240.0, 1.25, -2.1], { duration: 30, count: 32, scale: 1.1, color: '#fde047' });
  vfx.addLoop('smokeStream', [240.0, 2.2, -2.5], { count: 24, spread: [3.2, 1.8, 1.0], color: '#64748b', activeRange: [1400, 2200] });

  return {
    hemi, sun, fillLight, sky, vfx,
    officeStage, corridorStage, serverStage, uiStage,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.vfx.update(f);

  // Zone 1: Office monitors & panic email swarm
  if (W.zoneX === 0) {
    refs.officeStage.emailSwarm.visible = Boolean(W.showEmailSwarm);
    if (W.showEmailSwarm) {
      refs.officeStage.emailSwarm.rotation.z = Math.sin(f * 0.25) * 0.06;
    }
    const dead = Boolean(W.isBlackout);
    refs.officeStage.offLight.intensity = dead ? 0.6 : 10.5;
    for (const m of refs.officeStage.monitors) {
      m.color.set(dead ? '#020617' : '#bae6fd');
    }
  }

  // Zone 2: Sweeping CCTV camera cone!
  if (W.zoneX === 120) {
    refs.corridorStage.cctvRig.rotation.y = Math.sin(f * 0.09) * 0.55;
  }

  // Zone 3: Server Room Power State, Plug Pull, Countdown 5-4-3, Emergency Red & Boss Flashlight!
  if (W.zoneX === 240) {
    const off = Boolean(W.isBlackout);
    refs.serverStage.rackFaceMat.map = off ? refs.serverStage.texRackOff : refs.serverStage.texRackOn;
    refs.serverStage.techLight.intensity = off ? 0.0 : 11.0;
    refs.serverStage.emergLight.intensity = off ? (4.5 + Math.sin(f * 0.25) * 1.4) : 0.0;
    refs.serverStage.phoneGlowLight.intensity = W.phoneGlow ? 7.5 : 0.0;

    // Plug physically yanks outward from wall socket!
    const pull = W.plugPull ?? 0;
    refs.serverStage.mainPlug.position.z = 0.22 + pull * 1.35;
    refs.serverStage.mainPlug.position.y = -pull * 0.25;

    refs.serverStage.num5.visible = W.bigNum === 5;
    refs.serverStage.num4.visible = W.bigNum === 4;
    refs.serverStage.num3.visible = W.bigNum === 3;
    refs.serverStage.crashBanner.visible = Boolean(W.showCrashBanner);

    refs.serverStage.bossBeamCone.visible = Boolean(W.bossFlashlight);
    refs.serverStage.bossBeamLight.intensity = W.bossFlashlight ? 14.0 : 0.0;
  }

  // Zone 4: Email Send vs Undo Disappeared UI swap
  if (W.zoneX === 360) {
    refs.uiStage.emailSendBoard.visible = !W.showUndoGone;
    refs.uiStage.undoGoneBoard.visible = Boolean(W.showUndoGone);
  }
}
