// 4-Zone Procedural 3D World for "ภารกิจ 45 วิ ดึงปลั๊กเซิร์ฟเวอร์!" (V12.5 Bug-Fixed)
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
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.arc(172 + j * 16, y + 17, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Zone 1 (x = 0): Office (Hero's Desk cleanly BEHIND Hero at z=-1.15 -> ZERO clipping!)
 */
function buildOfficeStage(parent, texTile) {
  const g = new THREE.Group();
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), toonMat('#ffffff', texTile));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  addMesh(g, new THREE.BoxGeometry(24, 4.4, 0.2), toonMat('#f1f5f9'), 0, 2.2, -4.8);
  addMesh(g, new THREE.BoxGeometry(24, 0.2, 20), toonMat('#e2e8f0'), 0, 4.3, 0);

  // Subtle Crystal-Clear Glass Conference Room (opacity 0.11 -> Boss stays 100% sharp!)
  addMesh(g, new THREE.BoxGeometry(5.2, 3.2, 0.10), new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.11, roughness: 0.1 }), -3.2, 1.6, -1.65, 0, 0, 0, false);
  addMesh(g, new THREE.BoxGeometry(0.14, 3.3, 0.16), toonMat('#334155'), -5.8, 1.65, -1.65);
  addMesh(g, new THREE.BoxGeometry(0.14, 3.3, 0.16), toonMat('#334155'), -0.6, 1.65, -1.65);
  addMesh(g, new THREE.BoxGeometry(5.3, 0.16, 0.16), toonMat('#334155'), -3.2, 3.25, -1.65);
  // Conference table pushed deeper to z=-3.4 so Boss at z=-2.35 NEVER clips into table!
  addMesh(g, roundedBoxGeo(3.2, 0.10, 1.2, 0.04), toonMat('#78350f'), -3.2, 0.78, -3.45);
  addMesh(g, new THREE.BoxGeometry(0.16, 0.76, 0.9), toonMat('#451a03'), -4.4, 0.38, -3.45);
  addMesh(g, new THREE.BoxGeometry(0.16, 0.76, 0.9), toonMat('#451a03'), -2.0, 0.38, -3.45);

  const meetSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 50px "Kanit", sans-serif'; ctx.fillText('ห้องประชุม', w / 2, h * 0.68);
  }, 1.35, 0.42, 420, 130);
  meetSign.position.set(-3.2, 3.25, -1.52);
  g.add(meetSign);

  const monitors = [];
  const makeDesk = (dx, dz, w = 1.9, h = 0.92) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);
    g.add(dg);
    addMesh(dg, roundedBoxGeo(w, 0.08, 0.85, 0.02), toonMat('#d6b485'), 0, h, 0);
    addMesh(dg, new THREE.BoxGeometry(0.08, h - 0.02, 0.78), toonMat('#475569'), -w * 0.46, (h - 0.02) * 0.5, 0);
    addMesh(dg, new THREE.BoxGeometry(0.08, h - 0.02, 0.78), toonMat('#475569'),  w * 0.46, (h - 0.02) * 0.5, 0);
    addMesh(dg, roundedBoxGeo(0.76, 0.48, 0.05, 0.02), toonMat('#1e293b'), 0, h + 0.36, -0.14);
    addMesh(dg, new THREE.BoxGeometry(0.08, 0.16, 0.06), toonMat('#334155'), 0, h + 0.09, -0.14);
    const scrMat = new THREE.MeshBasicMaterial({ color: '#bae6fd' });
    addMesh(dg, new THREE.PlaneGeometry(0.68, 0.40), scrMat, 0, h + 0.36, -0.105, 0, 0, 0, false);
    monitors.push(scrMat);
    addMesh(dg, new THREE.BoxGeometry(0.46, 0.03, 0.16), toonMat('#334155'), 0, h + 0.06, 0.16);
    addMesh(dg, new THREE.CylinderGeometry(0.055, 0.05, 0.12, 10), toonMat('#dc2626'), 0.56, h + 0.10, 0.14);
  };

  // Hero's Desk positioned cleanly behind Hero (z = -1.25 -> spans -1.67..-0.82; Hero stands at z = +0.05!)
  makeDesk(0.0, -1.25, 1.95, 0.92);
  // Extra-tall Sales Desk (h = 1.08m, w = 2.45m) giving spacious slide clearance underneath!
  makeDesk(5.0, -0.45, 2.45, 1.08);

  const salesSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '800 50px "Kanit", sans-serif'; ctx.fillText('แผนกขาย (SALES)', w / 2, h * 0.68);
  }, 1.85, 0.46, 520, 130);
  salesSign.position.set(5.0, 2.75, -1.8);
  g.add(salesSign);

  // Floating 500-Email Panic Icons behind Hero in Shot 03
  const emailSwarm = new THREE.Group();
  g.add(emailSwarm);
  for (let i = 0; i < 6; i++) {
    const em = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 14); ctx.fill();
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(w / 2, h * 0.56); ctx.lineTo(w - 16, 20); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
      ctx.font = '900 34px "Kanit", sans-serif'; ctx.fillText('ส่งแล้ว!', w / 2, h - 26);
    }, 0.50, 0.34, 220, 150);
    const ang = (i / 6) * Math.PI * 2;
    em.position.set(Math.cos(ang) * 0.85, 1.50 + Math.sin(ang) * 0.52, -0.55);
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
 * Zone 2 (x = 120): Corridor (x = ±1.76m -> Hero's wallCling hands & shoes brace directly on walls!)
 * CCTV Camera mounted IN FRONT of Hero (z = -1.9) sweeping red laser cone right UNDER his legs!
 */
function buildCorridorStage(parent, texTile) {
  const g = new THREE.Group();
  g.position.set(120, 0, 0);
  parent.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 26), toonMat('#ffffff', texTile));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -6); floor.receiveShadow = true; g.add(floor);

  // Corridor walls at x = ±1.78 so wallCling hands/feet touch both walls accurately!
  addMesh(g, new THREE.BoxGeometry(0.22, 3.8, 26), toonMat('#e2e8f0'), -1.86, 1.9, -6);
  addMesh(g, new THREE.BoxGeometry(0.22, 3.8, 26), toonMat('#e2e8f0'),  1.86, 1.9, -6);
  addMesh(g, new THREE.BoxGeometry(0.24, 0.95, 26), toonMat('#cbd5e1'), -1.85, 0.48, -6);
  addMesh(g, new THREE.BoxGeometry(0.24, 0.95, 26), toonMat('#cbd5e1'),  1.85, 0.48, -6);
  addMesh(g, new THREE.BoxGeometry(4.0, 0.22, 26), toonMat('#f8fafc'), 0, 3.7, -6);

  for (let i = 0; i < 4; i++) {
    addMesh(g, new THREE.BoxGeometry(0.55, 0.06, 1.1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 3.56, -1.5 - i * 4.2, 0, 0, 0, false);
  }

  // Sweeping Wall-Mounted CCTV Camera + Bright Red Laser Scan Cone directly BELOW Hero in Shot 09!
  const cctvRig = new THREE.Group();
  cctvRig.position.set(1.48, 2.25, -2.15);
  g.add(cctvRig);
  addMesh(cctvRig, roundedBoxGeo(0.24, 0.22, 0.44, 0.04), toonMat('#1e293b'), 0, 0, 0);
  addMesh(cctvRig, new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }), -0.08, 0.04, -0.22, 0, 0, 0, false);
  const coneGeo = new THREE.ConeGeometry(1.15, 3.4, 18, 1, true);
  coneGeo.translate(0, -1.7, 0);
  const cctvCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
  );
  cctvCone.rotation.z = -0.68; // Points downward-left across corridor floor right under clinging Hero!
  cctvCone.rotation.x = -0.25;
  cctvCone.userData.hideInNd = true;
  cctvRig.add(cctvCone);

  // Far End: Heavy Steel "ห้องเซิร์ฟเวอร์" Door (z = -11.5)
  addMesh(g, new THREE.BoxGeometry(4.0, 3.8, 0.22), toonMat('#475569'), 0, 1.9, -11.8);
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
 * Zone 3 (x = 240): High-Tech Server Room (Bright Red/White Main Socket, Glowing EXIT Sign, Clean Boss Flashlight!)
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

  const rackCoords = [[-2.05, -2.5], [-1.02, -2.8], [1.02, -2.8], [2.05, -2.5]];
  for (const [rx, rz] of rackCoords) {
    addMesh(g, roundedBoxGeo(0.95, 2.85, 0.90, 0.04), toonMat('#0f172a'), rx, 1.42, rz);
    addMesh(g, new THREE.PlaneGeometry(0.86, 2.65), rackFaceMat, rx, 1.42, rz + 0.46, 0, 0, 0, false);
  }

  // Glowing Red Emergency "EXIT" Sign high on back wall (keeps Blackout scenes visually rich & readable!)
  const exitSign = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 10); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#fecaca'; ctx.textAlign = 'center';
    ctx.font = '900 44px "Kanit", sans-serif'; ctx.fillText('EXIT', w / 2, h * 0.68);
  }, 0.72, 0.28, 220, 90);
  exitSign.position.set(-1.55, 3.15, -3.55);
  g.add(exitSign);

  // BRIGHT SELF-LIT MAIN POWER SOCKET (No muddy olive-green tint under blue tech lights!)
  const socketGroup = new THREE.Group();
  socketGroup.position.set(0.55, 1.25, -2.35);
  g.add(socketGroup);
  addMesh(socketGroup, roundedBoxGeo(0.88, 0.88, 0.22, 0.04), new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: '#e2e8f0', emissiveIntensity: 0.35, roughness: 0.4 }), 0, 0, 0);
  addMesh(socketGroup, roundedBoxGeo(0.58, 0.58, 0.26, 0.04), toonMat('#0f172a'), 0, 0, 0.04);
  const plugLabel = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 42px "Kanit", sans-serif'; ctx.fillText('⚡ ปลั๊กเน็ตทั้งตึก', w / 2, h * 0.68);
  }, 1.25, 0.34, 420, 115);
  plugLabel.position.set(0, 0.68, 0.06);
  socketGroup.add(plugLabel);

  // Bright Red Pullable Main Plug (with emissive lift so it stays vivid red!)
  const mainPlug = new THREE.Group();
  mainPlug.position.set(0, 0, 0.24);
  socketGroup.add(mainPlug);
  const plugRedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.45, roughness: 0.35 });
  addMesh(mainPlug, roundedBoxGeo(0.34, 0.34, 0.28, 0.04), plugRedMat, 0, 0, 0);
  addMesh(mainPlug, new THREE.CylinderGeometry(0.055, 0.055, 1.25, 10), plugRedMat, 0, -0.62, 0.06);

  // Giant Countdown Numbers ("5", "4", "3") cleanly centered below top HUD!
  const mkBigNum = (txt) => {
    const m = makeCanvasBoard((ctx, w, h) => {
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18;
      ctx.textAlign = 'center'; ctx.font = '900 240px "Kanit", sans-serif';
      ctx.strokeText(txt, w / 2, h * 0.72); ctx.fillText(txt, w / 2, h * 0.72);
    }, 1.15, 1.15, 340, 340);
    m.position.set(-0.25, 2.05, -0.6);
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
  }, 2.15, 0.92, 680, 290);
  crashBanner.position.set(0, 2.22, -1.2);
  crashBanner.visible = false;
  g.add(crashBanner);

  const techLight = new THREE.PointLight('#bae6fd', 12.0, 22);
  techLight.position.set(0, 3.2, 1.5);
  g.add(techLight);

  const emergLight = new THREE.PointLight('#ef4444', 0.0, 18);
  emergLight.position.set(-1.4, 3.2, 2.2);
  g.add(emergLight);

  const phoneGlowLight = new THREE.PointLight('#38bdf8', 0.0, 8);
  phoneGlowLight.position.set(-0.3, 1.1, 1.2);
  g.add(phoneGlowLight);

  // Subtle Boss Flashlight Cone originating cleanly from Boss's flashlight tip aiming LEFT at Hero!
  const bossBeamLight = new THREE.PointLight('#fef08a', 0.0, 14);
  bossBeamLight.position.set(-0.5, 1.35, 1.4);
  g.add(bossBeamLight);

  const beamGeo = new THREE.ConeGeometry(0.68, 1.45, 18, 1, true);
  beamGeo.rotateZ(-Math.PI / 2); // Tip points RIGHT (at flashlight), wide flare opens LEFT (onto Hero!)
  const bossBeamCone = new THREE.Mesh(
    beamGeo,
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  bossBeamCone.position.set(-0.42, 1.16, -0.35);
  bossBeamCone.visible = false;
  bossBeamCone.userData.hideInNd = true;
  g.add(bossBeamCone);

  return {
    group: g, socketGroup, rackFaceMat, texRackOn, texRackOff, mainPlug,
    num5, num4, num3, crashBanner,
    techLight, emergLight, phoneGlowLight, bossBeamLight, bossBeamCone,
  };
}

/**
 * Zone 4 (x = 360 & 380): Polished UI Stages (Raised above subtitles + Text cleanly inside borders!)
 */
function buildUiStages(parent) {
  const g = new THREE.Group();
  parent.add(g);

  // 4A (x = 360): Laptop Email Window shifted higher so "ส่งเลย!" sits cleanly above bottom subtitle!
  const emailSendBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(36, 52, w - 72, 588, 22); ctx.fill();
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(36, 52, w - 72, 82, [22, 22, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
    ctx.font = '800 34px "Kanit", sans-serif'; ctx.fillText('📧 อีเมลใหม่ • OfficeMail', 64, 106);

    ctx.fillStyle = '#fee2e2'; ctx.beginPath(); ctx.roundRect(58, 154, w - 116, 74, 12); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.font = '900 31px "Kanit", sans-serif';
    ctx.fillText('ถึง: ทุกคนทั้งบริษัท (500 คน) ⚠️', 76, 202);

    ctx.fillStyle = '#1e293b'; ctx.font = '800 31px "Kanit", sans-serif';
    ctx.fillText('หัวข้อ: บ่นเรื่องเจ้านาย!!', 68, 282);
    ctx.fillStyle = '#475569'; ctx.font = '700 29px "Kanit", sans-serif';
    ctx.fillText('"สั่งงานวันศุกร์ตอน 5 โมงเย็น..."', 68, 340);
    ctx.fillText('"หน้าบึ้งเหมือนยักษ์วัดแจ้ง!"', 68, 386);
    ctx.fillText('"เมื่อไหร่จะขึ้นเงินเดือนครับ?!"', 68, 432);

    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.roundRect(140, 494, 320, 88, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 42px "Kanit", sans-serif'; ctx.fillText('ส่งเลย! 📨', 300, 552);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(410, 542); ctx.lineTo(410, 614); ctx.lineTo(432, 594); ctx.lineTo(458, 594); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }, 2.45, 3.85, 600, 940);
  emailSendBoard.position.set(360, 1.9, 0);
  g.add(emailSendBoard);

  const undoGoneBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#1e1b2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(44, 130, w - 88, 470, 24); ctx.fill();
    ctx.fillStyle = '#15803d'; ctx.textAlign = 'center';
    ctx.font = '900 44px "Kanit", sans-serif'; ctx.fillText('📨 กำลังส่งถึง 500 คน...', w / 2, 224);
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.roundRect(108, 294, 384, 106, 18); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.font = '800 38px "Kanit", sans-serif'; ctx.fillText('ยกเลิกการส่ง (0 วิ)', w / 2, 360);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(130, 290); ctx.lineTo(470, 408); ctx.moveTo(470, 290); ctx.lineTo(130, 408); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.font = '900 42px "Kanit", sans-serif';
    ctx.fillText('หมดเวลายกเลิกแล้ว!! 😱', w / 2, 510);
  }, 2.45, 3.85, 600, 940);
  undoGoneBoard.position.set(360, 1.9, 0.02);
  undoGoneBoard.visible = false;
  g.add(undoGoneBoard);

  // 4B (x = 380): Smartphone Wi-Fi Error Modal (All text sized cleanly INSIDE modal borders!)
  const phoneErrorBoard = makeCanvasBoard((ctx, w, h) => {
    ctx.fillStyle = '#050814'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(74, 62, w - 148, 600, 42); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(92, 84, w - 184, 556, 30); ctx.fill();

    ctx.fillStyle = '#ef4444'; ctx.textAlign = 'right';
    ctx.font = '800 22px "Kanit", sans-serif'; ctx.fillText('📵 No Wi-Fi  •  09:45', w - 118, 126);

    ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.roundRect(114, 166, w - 228, 396, 24); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.stroke();

    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(w / 2, 248, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '900 68px "Kanit", sans-serif'; ctx.fillText('!', w / 2, 271);

    ctx.fillStyle = '#b91c1c'; ctx.font = '900 42px "Kanit", sans-serif';
    ctx.fillText('ส่งไม่สำเร็จ!', w / 2, 354);

    ctx.fillStyle = '#1e293b'; ctx.font = '800 32px "Kanit", sans-serif';
    ctx.fillText('ไม่ได้เชื่อมต่อ Wi-Fi', w / 2, 408);

    // Properly sized sub-lines fitting 100% inside the red-bordered modal!
    ctx.fillStyle = '#64748b'; ctx.font = '700 21px "Kanit", sans-serif';
    ctx.fillText('เก็บไว้ใน "กล่องขาออก (1)"', w / 2, 466);
    ctx.fillStyle = '#dc2626'; ctx.font = '800 21px "Kanit", sans-serif';
    ctx.fillText('(ยังไม่ได้ส่งถึงใครเลยแม้แต่คนเดียว)', w / 2, 506);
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

  const vfx = new VfxSystem(scene);
  vfx.addBurst('sparks', 1392, [240.55, 1.25, -2.0], { duration: 36, count: 36, scale: 1.15, color: '#fde047' });
  vfx.addLoop('smokeStream', [240.0, 2.0, -2.3], { count: 28, spread: [3.2, 1.8, 1.0], color: '#94a3b8', activeRange: [1394, 2200] });

  return {
    hemi, sun, fillLight, sky, vfx,
    officeStage, corridorStage, serverStage, uiStage,
  };
}

export function updateWorld(refs, W, f, camera) {
  if (!refs) return;
  refs.sky.mesh.position.copy(camera.position);
  refs.vfx.update(f);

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

  if (W.zoneX === 120) {
    // Sweeps back & forth across corridor floor right under clinging Hero!
    refs.corridorStage.cctvRig.rotation.y = -0.15 + Math.sin(f * 0.08) * 0.42;
  }

  if (W.zoneX === 240) {
    const off = Boolean(W.isBlackout);
    refs.serverStage.rackFaceMat.map = off ? refs.serverStage.texRackOff : refs.serverStage.texRackOn;
    refs.serverStage.techLight.intensity = off ? 0.0 : 12.0;
    refs.serverStage.emergLight.intensity = off ? (8.5 + Math.sin(f * 0.22) * 2.0) : 0.0;
    refs.serverStage.phoneGlowLight.intensity = W.phoneGlow ? 3.2 : 0.0;
    // Hide wall socket label during close-up phone/boss shots so it never floats over characters' heads!
    refs.serverStage.socketGroup.visible = Boolean(W.showWallSocket);

    const pull = W.plugPull ?? 0;
    refs.serverStage.mainPlug.position.z = 0.24 + pull * 1.35;
    refs.serverStage.mainPlug.position.y = -pull * 0.25;

    refs.serverStage.num5.visible = W.bigNum === 5;
    refs.serverStage.num4.visible = W.bigNum === 4;
    refs.serverStage.num3.visible = W.bigNum === 3;
    refs.serverStage.crashBanner.visible = Boolean(W.showCrashBanner);

    refs.serverStage.bossBeamCone.visible = Boolean(W.bossFlashlight);
    refs.serverStage.bossBeamLight.intensity = W.bossFlashlight ? 11.5 : 0.0;
  }

  if (W.zoneX === 360) {
    refs.uiStage.emailSendBoard.visible = !W.showUndoGone;
    refs.uiStage.undoGoneBoard.visible = Boolean(W.showUndoGone);
  }
}
