// V9 Bean-Head Stout Chibi 2D Character Rig (Inspired by cartoon-short-kit / roman.js & Reference Art)
// Canvas: 600x1000 (soles at y=975) with directional plum-brown ink (#2b181e), cel-shaded gradients,
// stout legs & detailed sandals/boots, expressive thick brows, 15+ arm poses, backView & nap!
import * as THREE from 'three';

const CW = 600;
const CH = 1000;
const INK = '#2b181e'; // Signature dark plum-brown ink outline from reference

function mulHex(hex, [mr, mg, mb]) {
  const c = new THREE.Color(hex);
  c.r = Math.min(1, c.r * mr);
  c.g = Math.min(1, c.g * mg);
  c.b = Math.min(1, c.b * mb);
  return `#${c.getHexString()}`;
}

function shadedFill(ctx, drawPathFn, baseCol, shadeCol, x0, y0, x1, y1) {
  ctx.save();
  drawPathFn();
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0.0, baseCol);
  grad.addColorStop(0.62, baseCol);
  grad.addColorStop(1.0, shadeCol);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function inkStroke(ctx, drawPathFn, lw = 8) {
  ctx.save();
  drawPathFn();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the signature rounded Bean-Head path centered at (cx, hc)
 */
function pathBeanHead(ctx, cx, hc, a, b) {
  ctx.beginPath();
  ctx.moveTo(cx, hc - b);
  ctx.bezierCurveTo(cx + a * 0.86, hc - b, cx + a * 1.02, hc - b * 0.42, cx + a * 0.98, hc + b * 0.12);
  ctx.bezierCurveTo(cx + a * 0.95, hc + b * 0.68, cx + a * 0.62, hc + b * 1.0, cx, hc + b);
  ctx.bezierCurveTo(cx - a * 0.62, hc + b * 1.0, cx - a * 0.95, hc + b * 0.68, cx - a * 0.98, hc + b * 0.12);
  ctx.bezierCurveTo(cx - a * 1.02, hc - b * 0.42, cx - a * 0.86, hc - b, cx, hc - b);
  ctx.closePath();
}

/**
 * Draws a stout leg with skin fill, thick plum ink outline, and Roman sandals or boots
 */
function drawStoutLeg(ctx, xTop, yTop, xFoot, yFoot, side, skin, skinShade, footwear = 'sandal', shoeCol = '#6e4226') {
  const legW = 30;
  const drawLegShape = () => {
    ctx.beginPath();
    ctx.moveTo(xTop - legW * 0.52, yTop);
    ctx.lineTo(xTop + legW * 0.52, yTop);
    ctx.quadraticCurveTo(xFoot + legW * 0.48, (yTop + yFoot) * 0.5, xFoot + legW * 0.46, yFoot - 12);
    ctx.lineTo(xFoot - legW * 0.46, yFoot - 12);
    ctx.quadraticCurveTo(xFoot - legW * 0.48, (yTop + yFoot) * 0.5, xTop - legW * 0.52, yTop);
    ctx.closePath();
  };

  shadedFill(ctx, drawLegShape, skin, skinShade, xTop - 16, yTop, xTop + 18, yFoot);
  inkStroke(ctx, drawLegShape, 7.5);

  if (footwear === 'boot') {
    // Sturdy farmer/officer boot
    const drawBoot = () => {
      ctx.beginPath();
      ctx.moveTo(xFoot - 17, yFoot - 46);
      ctx.lineTo(xFoot + 17, yFoot - 46);
      ctx.lineTo(xFoot + 19, yFoot - 16);
      ctx.quadraticCurveTo(xFoot + 42 * side, yFoot - 16, xFoot + 44 * side, yFoot + 4);
      ctx.lineTo(xFoot - 20, yFoot + 4);
      ctx.closePath();
    };
    shadedFill(ctx, drawBoot, shoeCol, mulHex(shoeCol, [0.68, 0.65, 0.72]), xFoot - 18, yFoot - 40, xFoot + 30, yFoot);
    inkStroke(ctx, drawBoot, 7.5);
  } else {
    // Iconic Roman crisscross leather sandals from reference image!
    ctx.save();
    ctx.strokeStyle = shoeCol;
    ctx.lineWidth = 5.5;
    for (let k = 0; k < 3; k++) {
      const sy = yFoot - 22 - k * 16;
      ctx.beginPath();
      ctx.moveTo(xFoot - 14, sy);
      ctx.lineTo(xFoot + 14, sy - 8);
      ctx.moveTo(xFoot + 14, sy);
      ctx.lineTo(xFoot - 14, sy - 8);
      ctx.stroke();
    }
    // Thick sandal sole + toe straps
    const drawSole = () => {
      ctx.beginPath();
      ctx.roundRect(xFoot - 20, yFoot - 14, 48, 18, 8);
    };
    shadedFill(ctx, drawSole, shoeCol, mulHex(shoeCol, [0.65, 0.62, 0.70]), xFoot, yFoot - 14, xFoot, yFoot + 4);
    inkStroke(ctx, drawSole, 7);
    ctx.beginPath();
    ctx.arc(xFoot + 8, yFoot - 14, 13, Math.PI, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws a stout, cel-shaded cartoon arm + rounded 4-fingered hand
 */
function drawStoutArm(ctx, x0, y0, cx, cy, x1, y1, sleeveCol, skin, skinShade, handType = 'fist', handAngle = 0) {
  // Sleeve / upper arm
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 34;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.strokeStyle = sleeveCol;
  ctx.lineWidth = 20;
  ctx.stroke();

  // Wrist bracer cuff
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(handAngle);
  const drawCuff = () => { ctx.beginPath(); ctx.roundRect(-14, -10, 28, 16, 6); };
  shadedFill(ctx, drawCuff, '#7a4a2a', '#4f2e18', -14, -10, 14, 6);
  inkStroke(ctx, drawCuff, 6);

  // Rounded chibi hand with thumb
  const drawHandShape = () => {
    ctx.beginPath();
    ctx.arc(0, 10, 16, 0, Math.PI * 2);
  };
  shadedFill(ctx, drawHandShape, skin, skinShade, -12, -4, 14, 24);
  inkStroke(ctx, drawHandShape, 6.5);

  if (handType === 'pointUp') {
    const drawFinger = () => { ctx.beginPath(); ctx.roundRect(-6, -24, 12, 26, 6); };
    shadedFill(ctx, drawFinger, skin, skinShade, -6, -24, 6, 0);
    inkStroke(ctx, drawFinger, 6);
  } else if (handType === 'open') {
    for (let i = -1; i <= 1; i++) {
      const df = () => { ctx.beginPath(); ctx.roundRect(i * 9 - 4, -14, 8, 18, 4); };
      shadedFill(ctx, df, skin, skinShade, -4, -14, 4, 4);
      inkStroke(ctx, df, 5);
    }
  } else {
    // Thumb nub
    const drawThumb = () => { ctx.beginPath(); ctx.arc(13, 4, 7, 0, Math.PI * 2); };
    shadedFill(ctx, drawThumb, skin, skinShade, 8, 0, 18, 10);
    inkStroke(ctx, drawThumb, 5.5);
  }
  ctx.restore();
  ctx.restore();
}

function drawManualBooklet(ctx, x, y, tilt = -0.05) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const drawPage = () => { ctx.beginPath(); ctx.roundRect(-72, -48, 144, 96, 10); };
  shadedFill(ctx, drawPage, '#fef9e7', '#ebdcb9', -72, -48, 72, 48);
  inkStroke(ctx, drawPage, 7);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4.5;
  ctx.strokeRect(-60, -36, 120, 72);
  ctx.fillStyle = '#1e3a8a';
  ctx.textAlign = 'center';
  ctx.font = '800 23px "Kanit", sans-serif';
  ctx.fillText('ตำราฝนหลวง', 0, -4);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '700 18px "Kanit", sans-serif';
  ctx.fillText('ในหลวง ร.9', 0, 24);
  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.85, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#f6d5b8',
      skinShadow: '#d8ad8a',
      shirt: '#b8322f',
      shirtShade: '#872022',
      cape: null,
      armor: false,
      spear: false,
      pattern: 'none',
      vestColor: '#1e293b',
      sashColor: null,
      collar: '#ffffff',
      footwear: 'boot',
      shoes: '#6e4226',
      hair: '#2a1a14',
      hairStyle: 'tuft',
      accessory: 'none',
      mustache: false,
      accentColor: '#d9a845',
      scaleX: 1,
      scaleY: 1,
      ...outfit,
    };
    this.height = height;
    this.maxYaw = maxYaw;

    this.canvas = document.createElement('canvas');
    this.canvas.width = CW;
    this.canvas.height = CH;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    const aspect = CW / CH;
    const planeW = height * aspect * 1.15;
    const planeH = height * 1.15;
    const geo = new THREE.PlaneGeometry(planeW, planeH);
    geo.translate(0, planeH * 0.485, 0);

    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.42,
      transparent: true,
      alphaTest: 0.42,
      roughness: 0.90,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.userData.hideInNd = true;
    this.mesh.userData.noInk = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.42,
    });

    this.group = new THREE.Group();
    this.group.add(this.mesh);
  }

  _drawHeadwear(ctx, o, cx, hc, a, b, backView) {
    const acc = o.accessory;

    // Hair base
    if (!backView) {
      if (o.hairStyle === 'bob') {
        const drawBob = () => {
          ctx.beginPath();
          ctx.arc(cx, hc - 10, a + 10, Math.PI * 0.88, Math.PI * 2.12);
          ctx.lineTo(cx + a + 14, hc + 52);
          ctx.quadraticCurveTo(cx + a - 6, hc + 64, cx + a - 16, hc + 40);
          ctx.lineTo(cx + a - 16, hc - 16);
          ctx.quadraticCurveTo(cx, hc - 38, cx - a + 16, hc - 16);
          ctx.lineTo(cx - a + 16, hc + 40);
          ctx.quadraticCurveTo(cx - a + 6, hc + 64, cx - a - 14, hc + 52);
          ctx.closePath();
        };
        shadedFill(ctx, drawBob, o.hair, mulHex(o.hair, [0.65, 0.65, 0.72]), cx - a, hc - b, cx + a, hc + 50);
        inkStroke(ctx, drawBob, 8);
      } else if (acc === 'none' || acc === 'glasses') {
        const drawHair = () => {
          ctx.beginPath();
          ctx.moveTo(cx - a * 0.92, hc - b * 0.36);
          ctx.quadraticCurveTo(cx - a * 0.35, hc - b * 1.18, cx + a * 0.48, hc - b * 0.96);
          ctx.quadraticCurveTo(cx + a * 0.98, hc - b * 0.72, cx + a * 0.94, hc - b * 0.24);
          ctx.quadraticCurveTo(cx + a * 0.38, hc - b * 0.56, cx - a * 0.14, hc - b * 0.46);
          ctx.quadraticCurveTo(cx - a * 0.58, hc - b * 0.60, cx - a * 0.92, hc - b * 0.36);
          ctx.closePath();
        };
        shadedFill(ctx, drawHair, o.hair, mulHex(o.hair, [0.65, 0.65, 0.72]), cx - a, hc - b, cx + a, hc - 20);
        inkStroke(ctx, drawHair, 7.5);
      }
    } else {
      const drawBackHair = () => {
        ctx.beginPath();
        ctx.arc(cx, hc - 6, a + 4, Math.PI * 0.78, Math.PI * 2.22);
        ctx.quadraticCurveTo(cx, hc + b * 0.56, cx - a * 0.90, hc + b * 0.44);
        ctx.closePath();
      };
      shadedFill(ctx, drawBackHair, o.hair, mulHex(o.hair, [0.65, 0.65, 0.72]), cx - a, hc - b, cx + a, hc + 50);
      inkStroke(ctx, drawBackHair, 8);
    }

    if (acc === 'galea' || acc === 'helmet') {
      // Iconic Roman Galea Helmet with Transverse Red Crest & Cheek Guards (exact match to reference image!)
      ctx.save();
      const crestY = hc - b * 0.96;
      const drawCrest = () => {
        ctx.beginPath();
        ctx.ellipse(cx, crestY, a * 0.82, b * 0.48, 0, Math.PI, 0);
        ctx.closePath();
      };
      shadedFill(ctx, drawCrest, '#d2372f', '#8f2228', cx - a * 0.8, crestY - b * 0.5, cx + a * 0.8, crestY);
      ctx.save();
      drawCrest();
      ctx.clip();
      ctx.strokeStyle = 'rgba(90, 15, 20, 0.45)';
      ctx.lineWidth = 3;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(cx + i * 11, crestY); ctx.lineTo(cx + i * 13, crestY - b * 0.5); ctx.stroke();
      }
      ctx.restore();
      inkStroke(ctx, drawCrest, 7.5);

      // Bronze crest holder base
      const drawHolder = () => { ctx.beginPath(); ctx.roundRect(cx - 18, crestY - 12, 36, 16, 4); };
      shadedFill(ctx, drawHolder, '#d9a845', '#9c7322', cx - 18, crestY - 12, cx + 18, crestY + 4);
      inkStroke(ctx, drawHolder, 6);

      // Steel helmet dome
      const bandY = hc - b * 0.36;
      const drawDome = () => {
        ctx.beginPath();
        ctx.ellipse(cx, bandY, a * 1.06, b * 0.72, 0, Math.PI, 0);
        ctx.closePath();
      };
      shadedFill(ctx, drawDome, '#b6bec7', '#7b848f', cx - a, bandY - b * 0.7, cx + a, bandY);
      inkStroke(ctx, drawDome, 8);

      // Brass brow band
      const drawBand = () => { ctx.beginPath(); ctx.roundRect(cx - a * 1.08, bandY - 10, a * 2.16, 18, 7); };
      shadedFill(ctx, drawBand, '#d9a845', '#9c7322', cx - a, bandY - 10, cx + a, bandY + 8);
      inkStroke(ctx, drawBand, 6.5);

      // Steel cheek guards framing jaw
      if (!backView) {
        for (const s of [-1, 1]) {
          const drawCheek = () => {
            ctx.beginPath();
            ctx.moveTo(cx + s * a * 0.84, bandY + 6);
            ctx.lineTo(cx + s * a * 1.08, bandY + 6);
            ctx.lineTo(cx + s * a * 1.02, hc + b * 0.52);
            ctx.lineTo(cx + s * a * 0.78, hc + b * 0.58);
            ctx.closePath();
          };
          shadedFill(ctx, drawCheek, '#aeb6bf', '#737c87', cx, bandY, cx + s * a, hc + b * 0.5);
          inkStroke(ctx, drawCheek, 7);
        }
      }
      ctx.restore();
    } else if (acc === 'ngob' || acc === 'strawHat') {
      // Thai Woven Farmer Hat (งอบสานชาวนา)
      ctx.save();
      ctx.translate(cx, hc - b * 0.66);
      if (!backView) {
        ctx.beginPath();
        ctx.moveTo(-a * 0.76, 26);
        ctx.quadraticCurveTo(0, b * 1.85, a * 0.76, 26);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5.5;
        ctx.stroke();
      }
      const drawBrim = () => { ctx.beginPath(); ctx.ellipse(0, 16, a * 1.56, 30, 0, 0, Math.PI * 2); };
      shadedFill(ctx, drawBrim, '#c48f3d', '#8c6122', -a * 1.5, 0, a * 1.5, 36);
      inkStroke(ctx, drawBrim, 7.5);

      const drawCone = () => {
        ctx.beginPath();
        ctx.moveTo(-a * 1.54, 14);
        ctx.quadraticCurveTo(-a * 0.58, -62, 0, -78);
        ctx.quadraticCurveTo(a * 0.58, -62, a * 1.54, 14);
        ctx.quadraticCurveTo(0, 34, -a * 1.54, 14);
        ctx.closePath();
      };
      shadedFill(ctx, drawCone, '#ebc267', '#b5842c', -a * 1.4, -70, a * 1.4, 24);
      ctx.save();
      drawCone();
      ctx.clip();
      ctx.strokeStyle = 'rgba(110, 68, 18, 0.35)';
      ctx.lineWidth = 4;
      for (const k of [-0.95, -0.45, 0, 0.45, 0.95]) {
        ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(k * a * 0.7, -20, k * a * 1.35, 24); ctx.stroke();
      }
      ctx.restore();
      inkStroke(ctx, drawCone, 8);
      ctx.restore();
    } else if (acc === 'aviator') {
      // Leather Aviator Helmet + Metallic Forehead Goggles
      ctx.save();
      ctx.translate(cx, hc);
      const drawCap = () => {
        ctx.beginPath();
        ctx.arc(0, -8, a + 8, Math.PI * 0.96, Math.PI * 2.04);
        ctx.lineTo(a + 10, 52);
        ctx.quadraticCurveTo(a + 2, 72, a - 16, 54);
        ctx.lineTo(a - 16, -8);
        ctx.quadraticCurveTo(0, -48, -a + 16, -8);
        ctx.lineTo(-a + 16, 54);
        ctx.quadraticCurveTo(-a - 2, 72, -a - 10, 52);
        ctx.closePath();
      };
      shadedFill(ctx, drawCap, '#6e472b', '#452b18', -a, -b, a, 60);
      inkStroke(ctx, drawCap, 8);

      if (!backView) {
        const drawStrap = () => { ctx.beginPath(); ctx.roundRect(-a - 8, -b * 0.72, (a + 8) * 2, 18, 7); };
        shadedFill(ctx, drawStrap, '#2b181e', '#1a0e12', -a, -b, a, -b * 0.5);
        inkStroke(ctx, drawStrap, 6);
        for (const gx of [-36, 36]) {
          const dRim = () => { ctx.beginPath(); ctx.ellipse(gx, -b * 0.65, 29, 22, 0, 0, Math.PI * 2); };
          shadedFill(ctx, dRim, '#aeb6bf', '#6d7580', gx - 28, -b * 0.8, gx + 28, -b * 0.5);
          inkStroke(ctx, dRim, 7);
          const dLens = () => { ctx.beginPath(); ctx.ellipse(gx, -b * 0.65, 20, 14, 0, 0, Math.PI * 2); };
          shadedFill(ctx, dLens, '#bae6fd', '#60a5fa', gx - 20, -b * 0.75, gx + 20, -b * 0.55);
          inkStroke(ctx, dLens, 5);
          ctx.beginPath(); ctx.moveTo(gx - 10, -b * 0.70); ctx.lineTo(gx - 2, -b * 0.60);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.stroke();
        }
      }
      ctx.restore();
    } else if (acc === 'officerCap' || acc === 'cap') {
      const capCol = acc === 'officerCap' ? '#1e3a5f' : (o.accentColor || '#dc2626');
      ctx.save();
      ctx.translate(cx, hc - b * 0.58);
      const drawCrown = () => {
        ctx.beginPath();
        ctx.moveTo(-a * 1.08, 8);
        ctx.quadraticCurveTo(-a * 1.15, -56, 0, -64);
        ctx.quadraticCurveTo(a * 1.15, -56, a * 1.08, 8);
        ctx.closePath();
      };
      shadedFill(ctx, drawCrown, capCol, mulHex(capCol, [0.62, 0.65, 0.74]), -a, -60, a, 10);
      inkStroke(ctx, drawCrown, 8);

      const drawBand = () => { ctx.beginPath(); ctx.roundRect(-a * 1.06, -4, a * 2.12, 18, 7); };
      shadedFill(ctx, drawBand, '#1e1618', '#0f0b0c', -a, -4, a, 14);
      inkStroke(ctx, drawBand, 6.5);

      if (!backView) {
        const drawVisor = () => { ctx.beginPath(); ctx.ellipse(0, 14, a * 0.98, 15, 0, 0, Math.PI); };
        shadedFill(ctx, drawVisor, '#1e1618', '#0f0b0c', -a, 14, a, 28);
        inkStroke(ctx, drawVisor, 6.5);
        if (acc === 'officerCap') {
          const dBadge = () => { ctx.beginPath(); ctx.arc(0, -28, 13, 0, Math.PI * 2); };
          shadedFill(ctx, dBadge, '#facc15', '#b45309', -12, -40, 12, -16);
          inkStroke(ctx, dBadge, 5);
        }
      }
      ctx.restore();
    }
  }

  _drawFace(ctx, o, cx, hc, expr, eyeLook, blink, mouthOpen) {
    const lx = (eyeLook?.[0] || 0) * 10;
    const ly = (eyeLook?.[1] || 0) * 7;
    const eyeY = hc - 4;
    const exL = cx - 34 + lx;
    const exR = cx + 34 + lx;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // --- EYES + BOLD EXPRESSIVE BROWS (Reference Roman Soldier Style!) ---
    if (expr === 'sleep') {
      ctx.lineWidth = 7.5;
      for (const ex of [exL, exR]) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 4, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'laugh' || expr === 'sparkle') {
      ctx.lineWidth = 8;
      for (const ex of [exL, exR]) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 8, 15, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      }
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(exL - 18, eyeY - 24); ctx.quadraticCurveTo(exL, eyeY - 34, exL + 16, eyeY - 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 16, eyeY - 24); ctx.quadraticCurveTo(exR, eyeY - 34, exR + 18, eyeY - 24); ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst' || expr === 'grit') {
      for (const ex of [exL, exR]) {
        const dEye = () => { ctx.beginPath(); ctx.arc(ex, eyeY, 20, 0, Math.PI * 2); };
        shadedFill(ctx, dEye, '#ffffff', '#e2e8f0', ex - 18, eyeY - 18, ex + 18, eyeY + 18);
        inkStroke(ctx, dEye, 6.5);
        ctx.beginPath(); ctx.arc(ex + lx * 0.25, eyeY + ly * 0.25, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
      }
      ctx.lineWidth = 7.5;
      if (expr === 'grit') {
        ctx.beginPath(); ctx.moveTo(exL - 18, eyeY - 26); ctx.lineTo(exL + 16, eyeY - 34); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 16, eyeY - 34); ctx.lineTo(exR + 18, eyeY - 26); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(exL - 18, eyeY - 32); ctx.quadraticCurveTo(exL, eyeY - 42, exL + 16, eyeY - 30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 16, eyeY - 30); ctx.quadraticCurveTo(exR, eyeY - 42, exR + 18, eyeY - 32); ctx.stroke();
      }
    } else if (blink > 0.5) {
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(exL - 15, eyeY); ctx.lineTo(exL + 15, eyeY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 15, eyeY); ctx.lineTo(exR + 15, eyeY); ctx.stroke();
    } else {
      // Crisp solid dark eyes + heavy determined/stubborn eyebrows just like the Roman Soldier image!
      const isStubborn = expr === 'focused' || expr === 'furious' || expr === 'stubborn';
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.ellipse(ex + lx * 0.2, eyeY + 2 + ly * 0.2, 8.5, isStubborn ? 10 : 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
        if (isStubborn) {
          // Flat heavy top lid line for stubborn/determined glare
          ctx.lineWidth = 7.5;
          ctx.beginPath(); ctx.moveTo(ex - 16, eyeY - 8); ctx.lineTo(ex + 16, eyeY - 4); ctx.stroke();
        }
      }
      // Thick angled eyebrows
      ctx.lineWidth = 9;
      if (isStubborn) {
        ctx.beginPath(); ctx.moveTo(exL - 18, eyeY - 28); ctx.lineTo(exL + 18, eyeY - 12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 18, eyeY - 12); ctx.lineTo(exR + 18, eyeY - 28); ctx.stroke();
      } else if (expr === 'smug') {
        ctx.beginPath(); ctx.moveTo(exL - 16, eyeY - 22); ctx.lineTo(exL + 15, eyeY - 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 14, eyeY - 28); ctx.quadraticCurveTo(exR + 2, eyeY - 36, exR + 18, eyeY - 24); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(exL - 16, eyeY - 24); ctx.lineTo(exL + 15, eyeY - 26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 15, eyeY - 26); ctx.lineTo(exR + 16, eyeY - 24); ctx.stroke();
      }
    }

    // Subtle cute nose bump in center-right
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(cx + 3 + lx * 0.35, eyeY + 20, 6.5, -0.35 * Math.PI, 0.45 * Math.PI);
    ctx.stroke();

    // Optional stylish mustache
    if (o.mustache) {
      const drawStache = () => {
        ctx.beginPath();
        ctx.moveTo(cx, eyeY + 32);
        ctx.quadraticCurveTo(cx - 20, eyeY + 24, cx - 38, eyeY + 36);
        ctx.quadraticCurveTo(cx - 16, eyeY + 46, cx, eyeY + 38);
        ctx.quadraticCurveTo(cx + 16, eyeY + 46, cx + 38, eyeY + 36);
        ctx.quadraticCurveTo(cx + 20, eyeY + 24, cx, eyeY + 32);
        ctx.closePath();
      };
      shadedFill(ctx, drawStache, o.hair, mulHex(o.hair, [0.7, 0.7, 0.7]), cx - 36, eyeY + 24, cx + 36, eyeY + 44);
      inkStroke(ctx, drawStache, 5.5);
    }

    // --- MOUTH ---
    const my = hc + 46 + (o.mustache ? 10 : 0);
    ctx.lineWidth = 7;
    if (expr === 'grit') {
      const dTeeth = () => { ctx.beginPath(); ctx.roundRect(cx - 28, my - 12, 56, 26, 11); };
      shadedFill(ctx, dTeeth, '#ffffff', '#e2e8f0', cx - 28, my - 12, cx + 28, my + 14);
      inkStroke(ctx, dTeeth, 6.5);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 26, my + 1); ctx.lineTo(cx + 26, my + 1);
      for (const tx of [-12, 0, 12]) { ctx.moveTo(cx + tx, my - 11); ctx.lineTo(cx + tx, my + 13); }
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst') {
      const r = 15 + mouthOpen * 9;
      const dO = () => { ctx.beginPath(); ctx.ellipse(cx, my + 4, r * 0.85, r, 0, 0, Math.PI * 2); };
      shadedFill(ctx, dO, '#4a141c', '#2b090e', cx - 14, my - 10, cx + 14, my + 18);
      inkStroke(ctx, dO, 6.5);
    } else if (expr === 'laugh') {
      const dLaugh = () => {
        ctx.beginPath();
        ctx.moveTo(cx - 32, my - 8);
        ctx.quadraticCurveTo(cx, my - 2, cx + 32, my - 8);
        ctx.quadraticCurveTo(cx + 28, my + 36, cx, my + 36);
        ctx.quadraticCurveTo(cx - 28, my + 36, cx - 32, my - 8);
        ctx.closePath();
      };
      shadedFill(ctx, dLaugh, '#6e1624', '#420a12', cx - 30, my - 8, cx + 30, my + 36);
      ctx.save();
      drawLaughClip(ctx, cx, my);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 32, my - 10, 64, 14);
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(cx, my + 32, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      inkStroke(ctx, dLaugh, 6.5);
    } else if (mouthOpen > 0.25) {
      const dTalk = () => { ctx.beginPath(); ctx.ellipse(cx, my + 2, 16, 8 + mouthOpen * 11, 0, 0, Math.PI * 2); };
      shadedFill(ctx, dTalk, '#4a141c', '#2b090e', cx - 16, my - 8, cx + 16, my + 14);
      inkStroke(ctx, dTalk, 6.5);
    } else if (expr === 'focused' || expr === 'furious' || expr === 'stubborn') {
      // Determined downward frown curve just like the Roman Soldier image!
      ctx.beginPath();
      ctx.moveTo(cx - 22, my + 8);
      ctx.quadraticCurveTo(cx, my - 8, cx + 22, my + 8);
      ctx.stroke();
    } else if (expr === 'smug' || expr === 'sparkle' || expr === 'sleep') {
      ctx.beginPath();
      ctx.moveTo(cx - 22, my - 2);
      ctx.quadraticCurveTo(cx, my + 16, cx + 24, my - 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 18, my + 2);
      ctx.quadraticCurveTo(cx, my + 10, cx + 18, my + 1);
      ctx.stroke();
    }
  }

  _drawTorsoAndSkirt(ctx, o, cx, chin, torsoBot, backView) {
    const tW = 94;
    const tTop = chin - 6;

    // 1. Optional Flowing Cape behind body (like Roman Soldier red cape!)
    if (o.cape) {
      const drawCape = () => {
        ctx.beginPath();
        ctx.moveTo(cx - tW * 0.92, tTop + 14);
        ctx.lineTo(cx + tW * 0.92, tTop + 14);
        ctx.lineTo(cx + tW * 1.24, torsoBot + 78);
        ctx.quadraticCurveTo(cx, torsoBot + 92, cx - tW * 1.24, torsoBot + 78);
        ctx.closePath();
      };
      shadedFill(ctx, drawCape, o.cape, mulHex(o.cape, [0.62, 0.58, 0.68]), cx - tW, tTop, cx + tW, torsoBot + 80);
      inkStroke(ctx, drawCape, 8);
    }

    // 2. Pleated Tunic / Pteruges Skirt Hem below belt (iconic stout chibi silhouette!)
    const drawHem = () => {
      ctx.beginPath();
      ctx.moveTo(cx - tW * 0.96, torsoBot - 24);
      ctx.lineTo(cx + tW * 0.96, torsoBot - 24);
      ctx.lineTo(cx + tW * 1.08, torsoBot + 54);
      ctx.quadraticCurveTo(cx, torsoBot + 64, cx - tW * 1.08, torsoBot + 54);
      ctx.closePath();
    };
    shadedFill(ctx, drawHem, o.shirt, o.shirtShade || mulHex(o.shirt, [0.7, 0.7, 0.78]), cx - tW, torsoBot - 20, cx + tW, torsoBot + 56);
    if (o.armor && !backView) {
      for (let i = -2; i <= 2; i++) {
        const px = cx + i * 34;
        const dTab = () => { ctx.beginPath(); ctx.roundRect(px - 13, torsoBot - 6, 26, 52, 5); };
        shadedFill(ctx, dTab, '#7a4a2a', '#4f2e18', px - 13, torsoBot - 6, px + 13, torsoBot + 46);
        inkStroke(ctx, dTab, 5.5);
      }
    }
    inkStroke(ctx, drawHem, 8);

    // 3. Stout Upper Torso (connects directly beneath chin!)
    const drawTorso = () => {
      ctx.beginPath();
      ctx.moveTo(cx - tW * 0.86, tTop + 10);
      ctx.quadraticCurveTo(cx - tW * 1.02, (tTop + torsoBot) * 0.5, cx - tW * 0.98, torsoBot);
      ctx.quadraticCurveTo(cx, torsoBot + 14, cx + tW * 0.98, torsoBot);
      ctx.quadraticCurveTo(cx + tW * 1.02, (tTop + torsoBot) * 0.5, cx + tW * 0.86, tTop + 10);
      ctx.quadraticCurveTo(cx, tTop, cx - tW * 0.86, tTop + 10);
      ctx.closePath();
    };
    const bodyBase = o.armor ? '#9c6239' : o.shirt;
    const bodyShade = o.armor ? '#6e4222' : (o.shirtShade || mulHex(o.shirt, [0.7, 0.7, 0.78]));
    shadedFill(ctx, drawTorso, bodyBase, bodyShade, cx - tW, tTop, cx + tW, torsoBot);

    ctx.save();
    drawTorso();
    ctx.clip();

    if (!backView) {
      if (o.armor) {
        // Sculpted bronze/leather muscle cuirass lines + shoulder pauldrons
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx - 32, tTop + 66, 28, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 32, tTop + 66, 28, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (o.pattern === 'vest') {
        ctx.fillStyle = o.vestColor || '#1e293b';
        ctx.fillRect(cx - tW - 10, tTop, 68, torsoBot - tTop + 10);
        ctx.fillRect(cx + tW - 58, tTop, 68, torsoBot - tTop + 10);
        ctx.beginPath();
        ctx.moveTo(cx - 28, tTop + 6); ctx.lineTo(cx, tTop + 62); ctx.lineTo(cx + 28, tTop + 6);
        ctx.closePath();
        ctx.fillStyle = o.collar || '#ffffff'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
      } else {
        // Traditional Farmer Mohom shirt placket & wooden buttons
        ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(cx, tTop + 8); ctx.lineTo(cx, tTop + 96); ctx.stroke();
        ctx.fillStyle = '#e5cca0';
        for (const by of [36, 62, 88]) {
          ctx.beginPath(); ctx.arc(cx + 12, tTop + by, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Waist Sash (Pha-Khao-Ma) or Leather Belt with Brass Buckle
      if (o.sashColor || o.pattern === 'plaid') {
        ctx.fillStyle = o.sashColor || '#dc2626';
        ctx.fillRect(cx - tW - 10, torsoBot - 38, (tW + 10) * 2, 34);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        for (let sx = -84; sx <= 84; sx += 26) { ctx.fillRect(cx + sx, torsoBot - 38, 10, 34); }
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - tW - 10, torsoBot - 38); ctx.lineTo(cx + tW + 10, torsoBot - 38);
        ctx.moveTo(cx - tW - 10, torsoBot - 4); ctx.lineTo(cx + tW + 10, torsoBot - 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#4a2c18';
        ctx.fillRect(cx - tW - 10, torsoBot - 32, (tW + 10) * 2, 26);
        ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
        ctx.strokeRect(cx - tW - 10, torsoBot - 32, (tW + 10) * 2, 26);
        ctx.fillStyle = '#d9a845';
        ctx.fillRect(cx - 16, torsoBot - 35, 32, 32);
        ctx.strokeRect(cx - 16, torsoBot - 35, 32, 32);
      }
    }
    ctx.restore();
    inkStroke(ctx, drawTorso, 8);

    // Shoulder guards / rolled sleeves
    for (const s of [-1, 1]) {
      const dSh = () => { ctx.beginPath(); ctx.ellipse(cx + s * tW * 0.88, tTop + 26, 28, 22, s * 0.25, 0, Math.PI * 2); };
      shadedFill(ctx, dSh, o.armor ? '#7a4a2a' : o.shirt, bodyShade, cx + s * tW * 0.7, tTop + 10, cx + s * tW, tTop + 44);
      inkStroke(ctx, dSh, 7);
    }

    // Cape collar clasp on front chest
    if (o.cape && !backView) {
      const dClasp = () => { ctx.beginPath(); ctx.arc(cx - 32, tTop + 24, 13, 0, Math.PI * 2); };
      shadedFill(ctx, dClasp, '#d9a845', '#9c7322', cx - 44, tTop + 12, cx - 20, tTop + 36);
      inkStroke(ctx, dClasp, 5.5);
    }
  }

  _renderCanvas(state) {
    const ctx = this.ctx;
    const o = this.outfit;
    const {
      expr = 'normal',
      pose = 'idle',
      facing = 1,
      eyeLook = [0, 0],
      blink = 0,
      mouthOpen = 0,
      phase = 0,
      clipBottom = 0,
      backView = false,
      wet = false,
      sweat = false,
    } = state;

    ctx.clearRect(0, 0, CW, CH);

    if (clipBottom > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, CW, CH * (1 - clipBottom));
      ctx.clip();
    }

    ctx.save();

    // --- HORIZONTAL NAP POSE (Farmer sleeping under Water Buffalo) ---
    if (pose === 'nap') {
      const breathe = Math.sin(phase * 0.45) * 5;
      ctx.fillStyle = 'rgba(30, 18, 12, 0.26)';
      ctx.beginPath(); ctx.ellipse(310, 932, 210, 28, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(300, 815 + breathe * 0.5);
      ctx.rotate(-Math.PI * 0.45);
      ctx.scale(0.84, 0.84);

      drawStoutLeg(ctx, -34, 80, -42, 240, -1, o.skin, o.skinShadow, o.footwear, o.shoes);
      drawStoutLeg(ctx,  34, 80,  42, 240,  1, o.skin, o.skinShadow, o.footwear, o.shoes);
      this._drawTorsoAndSkirt(ctx, o, 0, -155, 95, false);

      const ha = 114, hb = 122, hc = -280;
      shadedFill(ctx, () => pathBeanHead(ctx, 0, hc, ha, hb), o.skin, o.skinShadow, -ha, hc - hb, ha, hc + hb);
      inkStroke(ctx, () => pathBeanHead(ctx, 0, hc, ha, hb), 8.5);
      this._drawFace(ctx, o, 0, hc, 'sleep', [0, 0], 1, 0);
      this._drawHeadwear(ctx, o, 0, hc, ha, hb, false);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.font = '900 44px "Kanit", sans-serif';
      for (let i = 0; i < 3; i++) {
        const u = ((phase * 0.08 + i * 0.33) % 1);
        const zx = 210 + u * 80;
        const zy = 650 - u * 150;
        ctx.save();
        ctx.globalAlpha = Math.sin(u * Math.PI);
        ctx.translate(zx, zy);
        ctx.scale(0.65 + u * 0.5, 0.65 + u * 0.5);
        ctx.strokeText('Z', 0, 0);
        ctx.fillText('Z', 0, 0);
        ctx.restore();
      }

      ctx.restore();
      if (clipBottom > 0) ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    // --- STANDARD BEAN-HEAD STOUT CHIBI RIG ---
    const cx = CW * 0.5;
    const sole = 975;
    const isRun = pose === 'run' || pose === 'panicRun';
    const stride = isRun ? Math.sin(phase * 1.15) : 0;
    const bob = isRun ? Math.abs(Math.sin(phase * 1.15)) * -22 : Math.sin(phase * 0.5) * 6;
    const tilt = isRun ? 0.12 : pose === 'pour' ? 0.08 : pose === 'laughTease' ? -0.06 : 0;

    // Ground contact shadow blob directly beneath soles
    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(30, 18, 12, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, sole + 6, 118, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, sole);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const ha = 116, hb = 124;
    const legsH = 225;
    const torsoH = 220;
    const torsoBot = -legsH + bob;
    const chin = torsoBot - torsoH;
    const hc = chin - hb;
    const hipY = torsoBot - 15;

    // 1. STOUT LEGS & SANDALS / BOOTS
    if (isRun) {
      const lFootX = -32 + stride * 78, lFootY = -6 - Math.max(0, stride) * 34;
      const rFootX =  32 - stride * 78, rFootY = -6 - Math.max(0, -stride) * 34;
      drawStoutLeg(ctx, -34, hipY, lFootX, lFootY, 1, o.skin, o.skinShadow, o.footwear, o.shoes);
      drawStoutLeg(ctx,  34, hipY, rFootX, rFootY, 1, o.skin, o.skinShadow, o.footwear, o.shoes);
    } else if (pose === 'panic') {
      const j = Math.sin(phase * 1.4) * 10;
      drawStoutLeg(ctx, -36, hipY, -44 + j, -6, -1, o.skin, o.skinShadow, o.footwear, o.shoes);
      drawStoutLeg(ctx,  36, hipY,  44 - j, -6,  1, o.skin, o.skinShadow, o.footwear, o.shoes);
    } else {
      drawStoutLeg(ctx, -36, hipY, -42, -6, -1, o.skin, o.skinShadow, o.footwear, o.shoes);
      drawStoutLeg(ctx,  36, hipY,  42, -6,  1, o.skin, o.skinShadow, o.footwear, o.shoes);
    }

    // Apply upper body tilt
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(tilt);
    ctx.translate(0, -hipY);

    const shY = chin + 34;
    const sleeveCol = o.armor ? '#b8322f' : o.shirt;

    // 2. BACK ARM + OPTIONAL SPEAR (Reference Roman Soldier!)
    if (o.spear && (pose === 'spear' || pose === 'idle')) {
      // Long wooden spear with steel leaf blade held in right hand!
      const sx = 114, sy = shY + 55;
      const drawShaft = () => { ctx.beginPath(); ctx.roundRect(sx - 8, -860, 16, 862, 6); };
      shadedFill(ctx, drawShaft, '#8a5a34', '#5c3a1e', sx - 8, -500, sx + 8, 0);
      inkStroke(ctx, drawShaft, 6.5);
      const drawTip = () => {
        ctx.beginPath();
        ctx.moveTo(sx, -935);
        ctx.lineTo(sx + 24, -855);
        ctx.lineTo(sx, -838);
        ctx.lineTo(sx - 24, -855);
        ctx.closePath();
      };
      shadedFill(ctx, drawTip, '#cfd6de', '#86909c', sx - 20, -930, sx + 20, -840);
      inkStroke(ctx, drawTip, 7);
      drawStoutArm(ctx, 74, shY, 108, shY + 32, sx, sy, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'pour') {
      drawStoutArm(ctx, 72, shY, 132, shY + 22, 178, shY + 8, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'point') {
      const wave = Math.sin(phase * 0.7) * 10;
      drawStoutArm(ctx, 74, shY, 134, shY - 46, 152, shY - 145 + wave, sleeveCol, o.skin, o.skinShadow, 'pointUp', 0.14);
    } else if (pose === 'panicRun' || pose === 'panic') {
      const flail = Math.sin(phase * 1.3) * 24;
      drawStoutArm(ctx, 76, shY, 138, shY - 36, 154, shY - 116 + flail, sleeveCol, o.skin, o.skinShadow, 'open', 0.25);
    } else if (pose === 'slam') {
      drawStoutArm(ctx, 74, shY, 146, shY - 22, 212, shY + 14, sleeveCol, o.skin, o.skinShadow, 'open', 1.35);
    } else if (pose === 'holdManual') {
      drawStoutArm(ctx, 72, shY, 118, shY - 14, 138, shY - 68, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'drive') {
      drawStoutArm(ctx, 74, shY, 116, shY + 34, 88, shY + 66, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (isRun) {
      drawStoutArm(ctx, 72, shY, 106 + stride * 28, shY + 42, 88 + stride * 62, shY + 72, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else {
      drawStoutArm(ctx, 74, shY, 102, shY + 50, 90, shY + 104, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    }

    // 3. TORSO + CAPE + PLEATED TUNIC HEM
    this._drawTorsoAndSkirt(ctx, o, 0, chin, torsoBot, backView);

    // 4. BIG BEAN-HEAD WITH DIRECTIONAL SHADED FILL & THICK PLUM INK
    const headTilt = Math.sin(phase * 0.45) * 0.04 + (expr === 'laugh' ? -0.07 : 0);
    ctx.save();
    ctx.translate(0, chin);
    ctx.rotate(headTilt);
    ctx.translate(0, -chin);

    shadedFill(ctx, () => pathBeanHead(ctx, 0, hc, ha, hb), o.skin, o.skinShadow, -ha * 0.6, hc - hb * 0.8, ha * 1.1, hc + hb * 0.9);
    inkStroke(ctx, () => pathBeanHead(ctx, 0, hc, ha, hb), 8.5);

    if (!backView) {
      this._drawFace(ctx, o, 0, hc, expr, eyeLook, blink, mouthOpen);
    }
    this._drawHeadwear(ctx, o, 0, hc, ha, hb, backView);

    // Wet raindrops on hat & cheeks
    if (wet) {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 3.5;
      const drops = [[-96, 16], [-72, 58], [82, 30], [102, -8], [-28, 76]];
      drops.forEach(([dx, dy], i) => {
        const dropY = hc + dy + ((phase * 16 + i * 24) % 44);
        ctx.beginPath();
        ctx.moveTo(dx, dropY - 14);
        ctx.quadraticCurveTo(dx + 10, dropY + 5, dx, dropY + 10);
        ctx.quadraticCurveTo(dx - 10, dropY + 5, dx, dropY - 14);
        ctx.fill(); ctx.stroke();
      });
    }

    // Comic sweat drop at temple
    if (sweat || expr === 'grit' || expr === 'sweatBurst') {
      const sy = hc - 26 + ((phase * 9) % 22);
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-98, sy - 18);
      ctx.quadraticCurveTo(-84, sy + 7, -98, sy + 14);
      ctx.quadraticCurveTo(-112, sy + 7, -98, sy - 18);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore(); // end head

    // 5. FRONT ARM (Hand on hip like Roman Soldier, pouring sack, holding manual, etc.)
    if (pose === 'pour') {
      drawStoutArm(ctx, -70, shY, 38, shY + 68, 162, shY + 42, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'hip' || pose === 'spear' || pose === 'idle') {
      // Confident fist planted on hip — exact match to the Roman Soldier reference image!
      drawStoutArm(ctx, -72, shY, -134, shY + 34, -84, shY + 86, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'panic' || pose === 'panicRun') {
      const flail = Math.cos(phase * 1.3) * 22;
      drawStoutArm(ctx, -74, shY, -136, shY - 32, -150, shY - 110 + flail, sleeveCol, o.skin, o.skinShadow, 'open', -0.25);
    } else if (pose === 'holdManual') {
      drawManualBooklet(ctx, 152, shY - 82, -0.05);
      drawStoutArm(ctx, -72, shY, -104, shY + 50, -86, shY + 104, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (pose === 'drive') {
      drawStoutArm(ctx, -72, shY, -114, shY + 34, -84, shY + 66, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else if (isRun) {
      drawStoutArm(ctx, -72, shY, -102 - stride * 28, shY + 42, -86 - stride * 62, shY + 72, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    } else {
      drawStoutArm(ctx, -72, shY, -100, shY + 50, -88, shY + 104, sleeveCol, o.skin, o.skinShadow, 'fist', 0);
    }

    ctx.restore(); // end upper body tilt
    ctx.restore(); // end main transform
    if (clipBottom > 0) ctx.restore();
    this.texture.needsUpdate = true;
  }

  update(camera, opts = {}) {
    const pos = opts.pos || [0, 0, 0];
    const bobY = opts.bobY ?? opts.dy ?? 0;
    const tilt = opts.tilt ?? opts.rotZ ?? 0;
    const sx = opts.sx ?? opts.scaleX ?? opts.squashX ?? 1;
    const sy = opts.sy ?? opts.scaleY ?? opts.squashY ?? 1;

    this.group.position.set(pos[0], pos[1] + bobY, pos[2]);
    this.group.scale.set(sx, sy, 1);

    const dx = camera.position.x - pos[0];
    const dz = camera.position.z - pos[2];
    const targetYaw = Math.atan2(dx, dz);
    this.group.rotation.set(0, targetYaw, tilt);

    this._renderCanvas(opts);
  }
}

function drawLaughClip(ctx, cx, my) {
  ctx.beginPath();
  ctx.moveTo(cx - 32, my - 8);
  ctx.quadraticCurveTo(cx, my - 2, cx + 32, my - 8);
  ctx.quadraticCurveTo(cx + 28, my + 36, cx, my + 36);
  ctx.quadraticCurveTo(cx - 28, my + 36, cx - 32, my - 8);
  ctx.closePath();
  ctx.clip();
}

export default Card;
