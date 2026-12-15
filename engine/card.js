// V10 Minimal White-Head Stick-Limb 2D Character Rig (Exact Reference Video Standard!)
// Pure white oval head (no nose!), cool crescent rim shading, narrow capsule torso,
// sleek curved dark stick arms/legs with dark round hands/feet, glossy black hair backView!
import * as THREE from 'three';

const CW = 512;
const CH = 720;
const INK = '#231b18';

function strokeFill(ctx, fill, lw = 7) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawStick(ctx, x1, y1, cx, cy, x2, y2, lw = 11) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawDarkHand(ctx, x, y, type = 'dot', angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (type === 'pointUp') {
    ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke();
  } else if (type === 'open') {
    ctx.beginPath(); ctx.arc(0, 3, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5.5;
    for (const a of [-0.55, -0.18, 0.18, 0.55]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 20, -Math.cos(a) * 20); ctx.stroke();
    }
  } else {
    // Signature clean dark round mitten hand from reference video!
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDarkFoot(ctx, x, y, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(dir * 9, 0, 18, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
}

function drawManualBooklet(ctx, x, y, tilt = -0.05) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.roundRect(-66, -44, 132, 88, 8);
  strokeFill(ctx, '#fef9e7', 6);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.strokeRect(-56, -34, 112, 68);
  ctx.fillStyle = '#1e3a8a';
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Kanit", sans-serif';
  ctx.fillText('ตำราฝนหลวง', 0, -4);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '700 17px "Kanit", sans-serif';
  ctx.fillText('ในหลวง ร.9', 0, 22);
  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.74, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#ffffff',            // Pure crisp white head (reference standard!)
      skinShadow: '#d8e0eb',      // Pale cool crescent rim shading
      shirt: '#2563eb',
      shirtShade: '#1d4ed8',
      pattern: 'none',
      vestColor: '#1e293b',
      sashColor: null,
      collar: '#ffffff',
      hair: '#1c1817',
      accessory: 'none',
      accentColor: '#eab308',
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
    const planeW = height * aspect * 1.18;
    const planeH = height * 1.18;
    const geo = new THREE.PlaneGeometry(planeW, planeH);
    geo.translate(0, planeH * 0.48, 0);

    // High emissive lift (0.55) keeps the white head crisp and readable in BOTH bright sun & dark rain!
    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.55,
      transparent: true,
      alphaTest: 0.42,
      roughness: 0.92,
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

  _drawHeadwear(ctx, o, hx, hy, rx, ry, backView) {
    const acc = o.accessory;

    if (backView) {
      // Glossy black hair dome with sleek curved white highlight (exact 0:48–0:52 reference look!)
      ctx.beginPath();
      ctx.ellipse(hx, hy, rx + 2, ry + 2, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.hair || '#1c1817', 7);
      // Curved top-left specular shine arc
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(hx, hy, rx * 0.72, Math.PI * 1.12, Math.PI * 1.46);
      ctx.stroke();
      ctx.restore();
    }

    if (acc === 'ngob' || acc === 'strawHat') {
      ctx.save();
      ctx.translate(hx, hy - ry * 0.66);
      if (!backView) {
        // Thin chin strap
        ctx.beginPath();
        ctx.moveTo(-rx * 0.68, 22);
        ctx.quadraticCurveTo(0, ry * 1.76, rx * 0.68, 22);
        ctx.strokeStyle = '#7a4f2b';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      // Underside brim
      ctx.beginPath();
      ctx.ellipse(0, 14, rx * 1.54, 24, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#b8863c', 6.5);
      // Conical woven Ngob dome
      ctx.beginPath();
      ctx.moveTo(-rx * 1.52, 12);
      ctx.quadraticCurveTo(-rx * 0.56, -54, 0, -68);
      ctx.quadraticCurveTo(rx * 0.56, -54, rx * 1.52, 12);
      ctx.quadraticCurveTo(0, 28, -rx * 1.52, 12);
      ctx.closePath();
      strokeFill(ctx, '#ebbf5e', 6.5);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(130, 82, 20, 0.20)';
      ctx.fillRect(0, -76, rx * 1.7, 120);
      ctx.strokeStyle = 'rgba(120, 74, 22, 0.34)';
      ctx.lineWidth = 3;
      for (const k of [-0.95, -0.45, 0, 0.45, 0.95]) {
        ctx.beginPath(); ctx.moveTo(0, -66); ctx.quadraticCurveTo(k * rx * 0.68, -18, k * rx * 1.32, 20); ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, -65, 9, 0, Math.PI * 2);
      strokeFill(ctx, '#9c6827', 4.5);
      ctx.restore();
    } else if (acc === 'aviator') {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.beginPath();
      ctx.arc(0, -6, rx + 5, Math.PI * 0.96, Math.PI * 2.04);
      ctx.lineTo(rx + 6, 40);
      ctx.quadraticCurveTo(rx, 54, rx - 14, 40);
      ctx.lineTo(rx - 14, -6);
      ctx.quadraticCurveTo(0, -40, -rx + 14, -6);
      ctx.lineTo(-rx + 14, 40);
      ctx.quadraticCurveTo(-rx, 54, -rx - 6, 40);
      ctx.closePath();
      strokeFill(ctx, '#634129', 6.5);

      if (!backView) {
        ctx.beginPath();
        ctx.roundRect(-rx - 5, -ry * 0.72, (rx + 5) * 2, 14, 5);
        strokeFill(ctx, '#231b18', 5);
        for (const gx of [-30, 30]) {
          ctx.beginPath(); ctx.ellipse(gx, -ry * 0.66, 24, 18, 0, 0, Math.PI * 2);
          strokeFill(ctx, '#94a3b8', 5.5);
          ctx.beginPath(); ctx.ellipse(gx, -ry * 0.66, 17, 11, 0, 0, Math.PI * 2);
          strokeFill(ctx, '#bae6fd', 4);
          ctx.beginPath(); ctx.moveTo(gx - 8, -ry * 0.70); ctx.lineTo(gx - 2, -ry * 0.61);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.stroke();
        }
      }
      ctx.restore();
    } else if (acc === 'officerCap') {
      ctx.save();
      ctx.translate(hx, hy - ry * 0.56);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.02, 6);
      ctx.quadraticCurveTo(-rx * 1.08, -46, 0, -52);
      ctx.quadraticCurveTo(rx * 1.08, -46, rx * 1.02, 6);
      ctx.closePath();
      strokeFill(ctx, '#1e3a5f', 6.5);
      ctx.beginPath(); ctx.roundRect(-rx * 1.0, -2, rx * 2.0, 14, 5);
      strokeFill(ctx, '#0f172a', 5.5);
      if (!backView) {
        ctx.beginPath(); ctx.ellipse(0, 10, rx * 0.90, 11, 0, 0, Math.PI);
        strokeFill(ctx, '#0f172a', 5.5);
        ctx.beginPath(); ctx.arc(0, -24, 10, 0, Math.PI * 2);
        strokeFill(ctx, '#facc15', 4);
      }
      ctx.restore();
    }
  }

  /**
   * Minimalist Reference-Video Face: NO nose! Small close-set bean eyes + clean readable expressions!
   */
  _drawFace(ctx, hx, hy, expr, eyeLook, blink, mouthOpen) {
    const lx = (eyeLook?.[0] || 0) * 10;
    const ly = (eyeLook?.[1] || 0) * 6;
    const eyeY = hy - 2;
    const exL = hx - 22 + lx;
    const exR = hx + 22 + lx;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (expr === 'sleep') {
      ctx.lineWidth = 6;
      for (const ex of [exL, exR]) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 4, 10, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'laugh' || expr === 'sparkle') {
      ctx.lineWidth = 6.5;
      for (const ex of [exL, exR]) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 6, 11, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst' || expr === 'grit') {
      for (const ex of [exL, exR]) {
        ctx.beginPath(); ctx.arc(ex, eyeY, 15, 0, Math.PI * 2);
        strokeFill(ctx, '#ffffff', 5);
        ctx.beginPath(); ctx.arc(ex + lx * 0.2, eyeY + ly * 0.2, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
      }
      ctx.lineWidth = 5;
      if (expr === 'grit') {
        ctx.beginPath(); ctx.moveTo(exL - 12, eyeY - 22); ctx.lineTo(exL + 10, eyeY - 26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 10, eyeY - 26); ctx.lineTo(exR + 12, eyeY - 22); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(exL - 12, eyeY - 26); ctx.quadraticCurveTo(exL, eyeY - 34, exL + 12, eyeY - 24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 24); ctx.quadraticCurveTo(exR, eyeY - 34, exR + 12, eyeY - 26); ctx.stroke();
      }
    } else if (blink > 0.5) {
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(exL - 10, eyeY); ctx.lineTo(exL + 10, eyeY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 10, eyeY); ctx.lineTo(exR + 10, eyeY); ctx.stroke();
    } else {
      // Minimalist small close-set black oval bean eyes!
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.ellipse(ex + lx * 0.15, eyeY + ly * 0.15, 5.5, 7.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
      }
      if (expr === 'focused' || expr === 'furious') {
        // Straight determined brow slant right over eyes
        ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(exL - 13, eyeY - 14); ctx.lineTo(exL + 11, eyeY - 9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 11, eyeY - 9); ctx.lineTo(exR + 13, eyeY - 14); ctx.stroke();
      } else if (expr === 'smug') {
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(exL - 11, eyeY - 11); ctx.lineTo(exL + 11, eyeY - 11); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 11, eyeY - 16); ctx.quadraticCurveTo(exR, eyeY - 22, exR + 12, eyeY - 13); ctx.stroke();
      }
    }

    // --- MOUTH (Clean minimalist line or expressive comedic reaction!) ---
    const my = hy + 30;
    ctx.lineWidth = 5.5;
    if (expr === 'grit') {
      // Iconic nervous clenched-teeth rectangle from 0:58 of reference video!
      ctx.beginPath();
      ctx.roundRect(hx - 24, my - 10, 48, 22, 9);
      strokeFill(ctx, '#ffffff', 5);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx - 22, my + 1); ctx.lineTo(hx + 22, my + 1);
      for (const tx of [-10, 0, 10]) { ctx.moveTo(hx + tx, my - 9); ctx.lineTo(hx + tx, my + 11); }
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst') {
      const r = 11 + mouthOpen * 8;
      ctx.beginPath(); ctx.ellipse(hx, my + 4, r * 0.85, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#3b1018', 5);
    } else if (expr === 'laugh') {
      // Big cheerful laughing mouth (0:14 reference look!)
      ctx.beginPath();
      ctx.moveTo(hx - 24, my - 6);
      ctx.quadraticCurveTo(hx, my - 2, hx + 24, my - 6);
      ctx.quadraticCurveTo(hx + 20, my + 28, hx, my + 28);
      ctx.quadraticCurveTo(hx - 20, my + 28, hx - 24, my - 6);
      ctx.closePath();
      strokeFill(ctx, '#6e1624', 5);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(hx - 24, my - 8, 48, 10);
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(hx, my + 24, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (mouthOpen > 0.28) {
      ctx.beginPath(); ctx.ellipse(hx, my + 2, 12, 6 + mouthOpen * 9, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#4a141c', 5);
    } else if (expr === 'smug' || expr === 'sparkle' || expr === 'sleep') {
      ctx.beginPath(); ctx.moveTo(hx - 14, my - 2); ctx.quadraticCurveTo(hx, my + 12, hx + 16, my - 3); ctx.stroke();
    } else {
      // Signature calm flat dash mouth!
      ctx.beginPath(); ctx.moveTo(hx - 11, my + 2); ctx.lineTo(hx + 11, my + 2); ctx.stroke();
    }
  }

  /**
   * Narrow Capsule Torso (~1.4x narrower than the big white head!)
   */
  _drawTorso(ctx, o, cx, ty, backView) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 42, ty - 76);
    ctx.quadraticCurveTo(cx - 48, ty + 16, cx - 54, ty + 78);
    ctx.quadraticCurveTo(cx, ty + 90, cx + 54, ty + 78);
    ctx.quadraticCurveTo(cx + 48, ty + 16, cx + 42, ty - 76);
    ctx.quadraticCurveTo(cx, ty - 86, cx - 42, ty - 76);
    ctx.closePath();
    strokeFill(ctx, o.shirt, 7);

    ctx.save();
    ctx.clip();
    // Clean 2-step cel shadow on right edge
    ctx.fillStyle = o.shirtShade || 'rgba(0,0,0,0.20)';
    ctx.fillRect(cx + 16, ty - 95, 55, 200);

    if (!backView) {
      if (o.pattern === 'vest') {
        ctx.fillStyle = o.vestColor || '#1e293b';
        ctx.fillRect(cx - 58, ty - 80, 38, 175);
        ctx.fillRect(cx + 20, ty - 80, 38, 175);
        ctx.beginPath();
        ctx.moveTo(cx - 18, ty - 78); ctx.lineTo(cx, ty - 38); ctx.lineTo(cx + 18, ty - 78);
        ctx.closePath();
        strokeFill(ctx, o.collar || '#ffffff', 4.5);
        ctx.fillStyle = o.accentColor || '#facc15';
        for (const by of [-14, 16, 46]) {
          ctx.beginPath(); ctx.arc(cx - 22, ty + by, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 22, ty + by, 4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Mohom farmer collar V & wooden buttons
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, ty - 76); ctx.lineTo(cx, ty - 14); ctx.stroke();
        ctx.fillStyle = '#e5cca0';
        for (const by of [-54, -34, -14]) {
          ctx.beginPath(); ctx.arc(cx + 9, ty + by, 3.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Red plaid Pha-Khao-Ma waist sash or clean belt
      if (o.sashColor || o.pattern === 'plaid') {
        ctx.fillStyle = o.sashColor || '#dc2626';
        ctx.fillRect(cx - 60, ty + 32, 120, 24);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        for (let sx = -52; sx <= 52; sx += 18) ctx.fillRect(cx + sx, ty + 32, 7, 24);
        ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx - 60, ty + 32); ctx.lineTo(cx + 60, ty + 32);
        ctx.moveTo(cx - 60, ty + 56); ctx.lineTo(cx + 60, ty + 56);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#29201c';
        ctx.fillRect(cx - 60, ty + 36, 120, 14);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - 10, ty + 34, 20, 18);
      }
    }
    ctx.restore();
    ctx.restore();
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

    // --- HORIZONTAL NAP POSE (Farmer sleeping happily under Buffalo!) ---
    if (pose === 'nap') {
      const breathe = Math.sin(phase * 0.45) * 4;
      ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
      ctx.beginPath(); ctx.ellipse(268, 650, 165, 22, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(256, 565 + breathe * 0.5);
      ctx.rotate(-Math.PI * 0.44);
      ctx.scale(0.84, 0.84);

      drawStick(ctx, -20, 72, -52, 144, -26, 205, 10.5);
      drawStick(ctx,  20, 72,  48, 134,  14, 196, 10.5);
      drawDarkFoot(ctx, -26, 208, 1);
      drawDarkFoot(ctx,  18, 198, 1);

      this._drawTorso(ctx, o, 0, 0, false);

      drawStick(ctx, -42, -50, -96, -92, -58, -152, 10);
      drawStick(ctx,  42, -50,  96, -92,  58, -152, 10);
      drawDarkHand(ctx, -58, -152, 'dot');
      drawDarkHand(ctx,  58, -152, 'dot');

      const hx = 0, hy = -156, rx = 86, ry = 76;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.skin, 7);
      this._drawFace(ctx, hx, hy, 'sleep', [0, 0], 1, 0);
      this._drawHeadwear(ctx, o, hx, hy, rx, ry, false);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.font = '800 34px "Kanit", sans-serif';
      for (let i = 0; i < 3; i++) {
        const u = ((phase * 0.08 + i * 0.33) % 1);
        const zx = 175 + u * 65;
        const zy = 440 - u * 115;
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

    // --- STANDARD MINIMAL WHITE-HEAD STICK-LIMB RIG ---
    const cx = CW * 0.5;
    const footY = CH - 46;
    const isRun = pose === 'run' || pose === 'panicRun';
    const stride = isRun ? Math.sin(phase * 1.15) : 0;
    const bob = isRun ? Math.abs(Math.sin(phase * 1.15)) * -18 : Math.sin(phase * 0.5) * 5;
    const bodyLean = isRun ? 0.14 : pose === 'pour' ? 0.09 : pose === 'laughTease' ? -0.06 : 0;

    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
      ctx.beginPath(); ctx.ellipse(cx, footY + 10, 74, 16, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.translate(cx, footY);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const torsoY = -222 + bob;
    const hipY = torsoY + 76;

    // Sleek dark curved stick legs + dark oval feet
    if (isRun) {
      const lFootX = -20 + stride * 72, lFootY = -6 - Math.max(0, stride) * 28;
      const rFootX =  20 - stride * 72, rFootY = -6 - Math.max(0, -stride) * 28;
      drawStick(ctx, -20, hipY, -6 + stride * 42, hipY + 72, lFootX, lFootY, 10.5);
      drawStick(ctx,  20, hipY,  6 - stride * 42, hipY + 72, rFootX, rFootY, 10.5);
      drawDarkFoot(ctx, lFootX, lFootY, 1);
      drawDarkFoot(ctx, rFootX, rFootY, 1);
    } else if (pose === 'panic') {
      const j = Math.sin(phase * 1.4) * 8;
      drawStick(ctx, -20, hipY, -38, hipY + 70, -28 + j, -6, 10.5);
      drawStick(ctx,  20, hipY,  38, hipY + 70,  28 - j, -6, 10.5);
      drawDarkFoot(ctx, -28 + j, -6, -1);
      drawDarkFoot(ctx,  28 - j, -6,  1);
    } else {
      drawStick(ctx, -22, hipY, -26, hipY + 72, -24, -6, 10.5);
      drawStick(ctx,  22, hipY,  26, hipY + 72,  24, -6, 10.5);
      drawDarkFoot(ctx, -24, -6, -1);
      drawDarkFoot(ctx,  24, -6,  1);
    }

    ctx.save();
    ctx.translate(0, torsoY);
    ctx.rotate(bodyLean);

    const shY = -54;

    // Back stick arm
    if (pose === 'pour') {
      drawStick(ctx, 38, shY, 102, shY + 14, 152, shY + 2, 10);
      drawDarkHand(ctx, 152, shY + 2, 'dot');
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'point') {
      const wave = Math.sin(phase * 0.7) * 8;
      drawStick(ctx, 38, shY, 104, shY - 38, 122, shY - 120 + wave, 10);
      drawDarkHand(ctx, 122, shY - 120 + wave, 'pointUp', 0.14);
    } else if (pose === 'panicRun' || pose === 'panic') {
      const flail = Math.sin(phase * 1.3) * 20;
      drawStick(ctx, 40, shY, 108, shY - 28, 122, shY - 94 + flail, 10);
      drawDarkHand(ctx, 122, shY - 94 + flail, 'open', 0.25);
    } else if (pose === 'slam') {
      drawStick(ctx, 38, shY, 114, shY - 18, 178, shY + 10, 10);
      drawDarkHand(ctx, 178, shY + 10, 'open', 1.35);
    } else if (pose === 'holdManual') {
      drawStick(ctx, 38, shY, 94, shY - 12, 116, shY - 56, 10);
    } else if (pose === 'drive') {
      drawStick(ctx, 38, shY, 84, shY + 26, 62, shY + 52, 10);
      drawDarkHand(ctx, 62, shY + 52, 'dot');
    } else if (isRun) {
      drawStick(ctx, 38, shY, 78 + stride * 24, shY + 34, 68 + stride * 52, shY + 58, 10);
      drawDarkHand(ctx, 68 + stride * 52, shY + 58, 'dot');
    } else {
      drawStick(ctx, 38, shY, 64, shY + 42, 56, shY + 84, 10);
      drawDarkHand(ctx, 56, shY + 84, 'dot');
    }

    // Narrow Capsule Torso
    this._drawTorso(ctx, o, 0, 0, backView);

    // Big Pure-White Horizontal-Oval Head (1.4x wider than torso!)
    const headTilt = Math.sin(phase * 0.45) * 0.04 + (expr === 'laugh' ? -0.07 : 0);
    ctx.save();
    ctx.translate(0, -152);
    ctx.rotate(headTilt);

    const rx = 92, ry = 78;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    strokeFill(ctx, o.skin, 7);

    // Subtle cool bottom-right crescent rim shadow inside pure white head
    if (!backView) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = o.skinShadow || '#d8e0eb';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(-10, -14, rx * 1.02, 0.06 * Math.PI, 0.72 * Math.PI);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();

      this._drawFace(ctx, 0, 0, expr, eyeLook, blink, mouthOpen);
    }
    this._drawHeadwear(ctx, o, 0, 0, rx, ry, backView);

    if (wet) {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 3;
      const drops = [[-78, 12], [-56, 48], [64, 24], [82, -6], [-22, 62]];
      drops.forEach(([dx, dy], i) => {
        const dropY = dy + ((phase * 14 + i * 21) % 36);
        ctx.beginPath();
        ctx.moveTo(dx, dropY - 12);
        ctx.quadraticCurveTo(dx + 8, dropY + 4, dx, dropY + 8);
        ctx.quadraticCurveTo(dx - 8, dropY + 4, dx, dropY - 12);
        ctx.fill(); ctx.stroke();
      });
    }

    if (sweat || expr === 'grit' || expr === 'sweatBurst') {
      const sy = -22 + ((phase * 8) % 18);
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-78, sy - 16);
      ctx.quadraticCurveTo(-66, sy + 6, -78, sy + 12);
      ctx.quadraticCurveTo(-90, sy + 6, -78, sy - 16);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore(); // end head

    // Front stick arm
    if (pose === 'pour') {
      drawStick(ctx, -38, shY, 34, shY + 52, 138, shY + 30, 10);
      drawDarkHand(ctx, 138, shY + 30, 'dot');
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'hip') {
      drawStick(ctx, -38, shY, -90, shY + 26, -50, shY + 62, 10);
      drawDarkHand(ctx, -50, shY + 62, 'dot');
    } else if (pose === 'panic' || pose === 'panicRun') {
      const flail = Math.cos(phase * 1.3) * 18;
      drawStick(ctx, -40, shY, -104, shY - 26, -118, shY - 90 + flail, 10);
      drawDarkHand(ctx, -118, shY - 90 + flail, 'open', -0.25);
    } else if (pose === 'holdManual') {
      drawManualBooklet(ctx, 130, shY - 66, -0.05);
      drawDarkHand(ctx, 112, shY - 44, 'dot');
      drawStick(ctx, -38, shY, -64, shY + 42, -54, shY + 84, 10);
      drawDarkHand(ctx, -54, shY + 84, 'dot');
    } else if (pose === 'drive') {
      drawStick(ctx, -38, shY, -82, shY + 26, -60, shY + 52, 10);
      drawDarkHand(ctx, -60, shY + 52, 'dot');
    } else if (isRun) {
      drawStick(ctx, -38, shY, -76 - stride * 24, shY + 34, -66 - stride * 52, shY + 58, 10);
      drawDarkHand(ctx, -66 - stride * 52, shY + 58, 'dot');
    } else {
      drawStick(ctx, -38, shY, -64, shY + 42, -56, shY + 84, 10);
      drawDarkHand(ctx, -56, shY + 84, 'dot');
    }

    ctx.restore();
    ctx.restore();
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

export default Card;
