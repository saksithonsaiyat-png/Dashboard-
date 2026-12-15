// V8.5 Segment-Zero-Style 2D Character Rig in 3D World
// Features: Large shaded oval head, half-lidded/wide-eyed expressions, expressive fingered hands,
// slender Bézier stick limbs with detailed boots, backView, nap pose, wet raindrops & 3D light integration!
import * as THREE from 'three';

const CW = 512;
const CH = 720;
const INK = '#1b1512';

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

function drawLimb(ctx, x1, y1, cx, cy, x2, y2, lw = 11) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawBoot(ctx, x, y, dir = 1, color = '#29201c', accent = '#d4a359', flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(12, -14);
  ctx.lineTo(14, -2);
  ctx.quadraticCurveTo(32 * dir, -2, 34 * dir, 12);
  ctx.lineTo(-16, 12);
  ctx.closePath();
  strokeFill(ctx, color, 6);
  // Subtle buckle / highlight detail
  ctx.fillStyle = accent;
  ctx.fillRect(dir > 0 ? 4 : -12, -4, 9, 7);
  ctx.restore();
}

function drawHand(ctx, x, y, type = 'fist', skin = '#f7efe6', angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'pointUp') {
    // Expressive cartoon hand with raised index finger!
    ctx.beginPath();
    ctx.arc(0, 4, 13, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-6, -28, 12, 28, 6);
    ctx.fill(); ctx.stroke();
    // Thumb tucked on side
    ctx.beginPath();
    ctx.ellipse(-12, 2, 7, 5, -0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (type === 'open' || type === 'stop') {
    ctx.beginPath();
    ctx.arc(0, 6, 13, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    for (let i = -1.5; i <= 1.5; i += 1) {
      ctx.beginPath();
      ctx.roundRect(i * 7.5 - 3.5, -18 + Math.abs(i) * 3, 7, 20, 3.5);
      ctx.fill(); ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(-15, 6, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (type === 'salute') {
    ctx.beginPath();
    ctx.roundRect(-16, -9, 32, 16, 8);
    ctx.fill(); ctx.stroke();
  } else {
    // Clean expressive cartoon mitten/fist
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Subtle thumb nub
    ctx.beginPath();
    ctx.arc(9, -6, 5.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawManualBooklet(ctx, x, y, tilt = -0.08) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Crisp golden-cream royal manual page
  ctx.beginPath();
  ctx.roundRect(-68, -46, 136, 92, 8);
  strokeFill(ctx, '#fef9e7', 6);
  // Gold border frame
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.strokeRect(-58, -36, 116, 72);
  // Text
  ctx.fillStyle = '#1e3a8a';
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Kanit", sans-serif';
  ctx.fillText('ตำราฝนหลวง', 0, -4);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '700 18px "Kanit", sans-serif';
  ctx.fillText('ในหลวง ร.9', 0, 24);
  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.72, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#faf6f0',
      skinShadow: '#d8d2cb',
      shirt: '#2563eb',
      shirtShade: '#1d4ed8',
      pattern: 'none',
      patternColor: 'rgba(255,255,255,0.22)',
      vestColor: '#1e293b',
      sashColor: null,
      collar: '#ffffff',
      shoes: '#241c18',
      hair: '#2a1e18',
      hairStyle: 'tuft',
      accessory: 'none',
      mustache: false,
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

    // Standard material + soft self-emissive so 2D characters catch 3D sun/rain/lantern light
    // cleanly like Segment Zero without ever turning muddy black!
    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.34,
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
    this._lastSig = '';
  }

  _drawHeadwear(ctx, o, hx, hy, rx, ry, backView) {
    const acc = o.accessory;

    // Hair layer underneath hat (or standalone hair)
    if (!backView) {
      if (o.hairStyle === 'bob') {
        ctx.beginPath();
        ctx.arc(hx, hy - 8, rx + 8, Math.PI * 0.88, Math.PI * 2.12);
        ctx.lineTo(hx + rx + 12, hy + 44);
        ctx.quadraticCurveTo(hx + rx - 6, hy + 56, hx + rx - 14, hy + 34);
        ctx.lineTo(hx + rx - 14, hy - 14);
        ctx.quadraticCurveTo(hx, hy - 34, hx - rx + 14, hy - 14);
        ctx.lineTo(hx - rx + 14, hy + 34);
        ctx.quadraticCurveTo(hx - rx + 6, hy + 56, hx - rx - 12, hy + 44);
        ctx.closePath();
        strokeFill(ctx, o.hair, 7);
      } else if (acc === 'none' || acc === 'glasses') {
        ctx.beginPath();
        ctx.moveTo(hx - rx * 0.85, hy - ry * 0.38);
        ctx.quadraticCurveTo(hx - rx * 0.3, hy - ry * 1.18, hx + rx * 0.45, hy - ry * 0.95);
        ctx.quadraticCurveTo(hx + rx * 0.95, hy - ry * 0.72, hx + rx * 0.88, hy - ry * 0.25);
        ctx.quadraticCurveTo(hx + rx * 0.35, hy - ry * 0.55, hx - rx * 0.12, hy - ry * 0.45);
        ctx.quadraticCurveTo(hx - rx * 0.55, hy - ry * 0.60, hx - rx * 0.85, hy - ry * 0.38);
        ctx.closePath();
        strokeFill(ctx, o.hair, 6.5);
      }
    } else {
      // Back of head hair cover
      ctx.beginPath();
      ctx.arc(hx, hy - 4, rx + 2, Math.PI * 0.78, Math.PI * 2.22);
      ctx.quadraticCurveTo(hx, hy + ry * 0.52, hx - rx * 0.85, hy + ry * 0.42);
      ctx.closePath();
      strokeFill(ctx, o.hair, 7);
    }

    if (acc === 'ngob' || acc === 'strawHat') {
      // Iconic Thai Woven Farmer Hat (งอบ / หมวกสานชาวนา)
      ctx.save();
      ctx.translate(hx, hy - ry * 0.68);
      // Chin strap (front view)
      if (!backView) {
        ctx.beginPath();
        ctx.moveTo(-rx * 0.72, 24);
        ctx.quadraticCurveTo(0, ry * 1.92, rx * 0.72, 24);
        ctx.strokeStyle = '#6b4226';
        ctx.lineWidth = 4.5;
        ctx.stroke();
      }
      // Underside shadow ellipse
      ctx.beginPath();
      ctx.ellipse(0, 14, rx * 1.58, 28, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#b8863c', 7);
      // Conical woven dome
      ctx.beginPath();
      ctx.moveTo(-rx * 1.56, 12);
      ctx.quadraticCurveTo(-rx * 0.6, -54, 0, -68);
      ctx.quadraticCurveTo(rx * 0.6, -54, rx * 1.56, 12);
      ctx.quadraticCurveTo(0, 32, -rx * 1.56, 12);
      ctx.closePath();
      strokeFill(ctx, '#e2b659', 7);
      // Shaded right half of hat cone
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(130, 82, 20, 0.22)';
      ctx.fillRect(0, -80, rx * 1.8, 130);
      // Woven rib lines
      ctx.strokeStyle = 'rgba(120, 74, 22, 0.38)';
      ctx.lineWidth = 3.5;
      for (const a of [-0.95, -0.45, 0, 0.45, 0.95]) {
        ctx.beginPath();
        ctx.moveTo(0, -66);
        ctx.quadraticCurveTo(a * rx * 0.7, -18, a * rx * 1.35, 22);
        ctx.stroke();
      }
      ctx.restore();
      // Top weave cap
      ctx.beginPath();
      ctx.arc(0, -64, 11, 0, Math.PI * 2);
      strokeFill(ctx, '#9c6827', 5);
      ctx.restore();
    } else if (acc === 'aviator') {
      // Vintage Leather Aviator Helmet + Metallic Goggles on Forehead (Segment Zero Tank Pilot style!)
      ctx.save();
      ctx.translate(hx, hy);
      // Leather skullcap & ear flaps
      ctx.beginPath();
      ctx.arc(0, -8, rx + 7, Math.PI * 0.96, Math.PI * 2.04);
      ctx.lineTo(rx + 9, 44);
      ctx.quadraticCurveTo(rx + 2, 62, rx - 14, 46);
      ctx.lineTo(rx - 14, -8);
      ctx.quadraticCurveTo(0, -44, -rx + 14, -8);
      ctx.lineTo(-rx + 14, 46);
      ctx.quadraticCurveTo(-rx - 2, 62, -rx - 9, 44);
      ctx.closePath();
      strokeFill(ctx, '#5c3c24', 7);

      if (!backView) {
        // Goggle strap
        ctx.beginPath();
        ctx.roundRect(-rx - 6, -ry * 0.72, (rx + 6) * 2, 16, 6);
        strokeFill(ctx, '#29201c', 5.5);
        // Twin metallic aviator goggles resting on forehead
        for (const gx of [-30, 30]) {
          ctx.beginPath();
          ctx.ellipse(gx, -ry * 0.65, 25, 19, 0, 0, Math.PI * 2);
          strokeFill(ctx, '#94a3b8', 6);
          ctx.beginPath();
          ctx.ellipse(gx, -ry * 0.65, 18, 12, 0, 0, Math.PI * 2);
          strokeFill(ctx, '#bae6fd', 4);
          // Crisp white lens glint
          ctx.beginPath();
          ctx.moveTo(gx - 9, -ry * 0.70);
          ctx.lineTo(gx - 2, -ry * 0.60);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (acc === 'officerCap' || acc === 'helmet') {
      // Crisp Royal Rainmaking Officer Cap / Aviation Helmet
      ctx.save();
      ctx.translate(hx, hy - ry * 0.58);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.08, 6);
      ctx.quadraticCurveTo(-rx * 1.15, -48, 0, -54);
      ctx.quadraticCurveTo(rx * 1.15, -48, rx * 1.08, 6);
      ctx.closePath();
      strokeFill(ctx, '#1e3a5f', 7);
      // Cap band & visor
      ctx.beginPath();
      ctx.roundRect(-rx * 1.05, -2, rx * 2.1, 16, 6);
      strokeFill(ctx, '#0f172a', 6);
      if (!backView) {
        ctx.beginPath();
        ctx.ellipse(0, 12, rx * 0.96, 13, 0, 0, Math.PI);
        strokeFill(ctx, '#0f172a', 6);
        // Gold insignia badge
        ctx.beginPath();
        ctx.arc(0, -24, 11, 0, Math.PI * 2);
        strokeFill(ctx, '#facc15', 4.5);
      }
      ctx.restore();
    } else if (acc === 'cap') {
      ctx.save();
      ctx.translate(hx, hy - ry * 0.55);
      ctx.beginPath();
      ctx.arc(0, 6, rx * 1.02, Math.PI, 0);
      ctx.closePath();
      strokeFill(ctx, o.accentColor || '#dc2626', 7);
      if (!backView) {
        ctx.beginPath();
        ctx.ellipse(24, 8, rx * 0.78, 12, 0.08, 0, Math.PI * 2);
        strokeFill(ctx, o.accentColor || '#dc2626', 6);
      }
      ctx.restore();
    }
  }

  _drawFace(ctx, o, hx, hy, expr, eyeLook, blink, mouthOpen, phase) {
    const lx = (eyeLook?.[0] || 0) * 9;
    const ly = (eyeLook?.[1] || 0) * 6;
    const eyeY = hy - 6;
    const exL = hx - 28 + lx;
    const exR = hx + 28 + lx;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // --- EYES + BROWS (Segment Zero iconic contrast!) ---
    if (expr === 'sleep') {
      ctx.lineWidth = 6.5;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 4, 12, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    } else if (expr === 'laugh' || expr === 'sparkle') {
      ctx.lineWidth = 7;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 8, 13, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      }
      // Raised happy brows
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(exL - 14, eyeY - 22); ctx.quadraticCurveTo(exL, eyeY - 30, exL + 12, eyeY - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 22); ctx.quadraticCurveTo(exR, eyeY - 30, exR + 14, eyeY - 22); ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst' || expr === 'grit') {
      // Giant white circle sclera + tiny pinpoint pupils (instant comedic contrast!)
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY, 17, 0, Math.PI * 2);
        strokeFill(ctx, '#ffffff', 5.5);
        ctx.beginPath();
        ctx.arc(ex + lx * 0.25, eyeY + ly * 0.25, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
      }
      // High alarmed / angled brows
      ctx.lineWidth = 6;
      if (expr === 'grit') {
        ctx.beginPath(); ctx.moveTo(exL - 16, eyeY - 24); ctx.lineTo(exL + 12, eyeY - 30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 30); ctx.lineTo(exR + 16, eyeY - 24); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(exL - 16, eyeY - 30); ctx.quadraticCurveTo(exL, eyeY - 38, exL + 14, eyeY - 28); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 14, eyeY - 28); ctx.quadraticCurveTo(exR, eyeY - 38, exR + 16, eyeY - 30); ctx.stroke();
      }
    } else if (blink > 0.5) {
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(exL - 13, eyeY); ctx.lineTo(exL + 13, eyeY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 13, eyeY); ctx.lineTo(exR + 13, eyeY); ctx.stroke();
    } else {
      // Iconic Segment Zero HALF-LIDDED Eyes (clean horizontal eyelid + pupil dot underneath)
      ctx.lineWidth = 6.5;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.moveTo(ex - 14, eyeY - 3);
        ctx.lineTo(ex + 14, eyeY - 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex + lx * 0.2, eyeY + 5 + ly * 0.2, 6, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
      }
      // Expressive floating eyebrows
      ctx.lineWidth = 6;
      if (expr === 'focused' || expr === 'furious') {
        ctx.beginPath(); ctx.moveTo(exL - 15, eyeY - 26); ctx.lineTo(exL + 14, eyeY - 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 14, eyeY - 16); ctx.lineTo(exR + 15, eyeY - 26); ctx.stroke();
      } else if (expr === 'smug') {
        ctx.beginPath(); ctx.moveTo(exL - 14, eyeY - 22); ctx.lineTo(exL + 13, eyeY - 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 28); ctx.quadraticCurveTo(exR + 2, eyeY - 34, exR + 15, eyeY - 24); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(exL - 13, eyeY - 23); ctx.lineTo(exL + 12, eyeY - 24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 24); ctx.lineTo(exR + 13, eyeY - 23); ctx.stroke();
      }
    }

    // Optional stylish mustache (like Segment Zero guards!)
    if (o.mustache) {
      ctx.beginPath();
      ctx.moveTo(hx, eyeY + 26);
      ctx.quadraticCurveTo(hx - 18, eyeY + 18, hx - 34, eyeY + 30);
      ctx.quadraticCurveTo(hx - 14, eyeY + 40, hx, eyeY + 32);
      ctx.quadraticCurveTo(hx + 14, eyeY + 40, hx + 34, eyeY + 30);
      ctx.quadraticCurveTo(hx + 18, eyeY + 18, hx, eyeY + 26);
      ctx.closePath();
      strokeFill(ctx, o.hair, 4.5);
    }

    // --- MOUTH ---
    const my = hy + 36 + (o.mustache ? 10 : 0);
    ctx.lineWidth = 6;
    if (expr === 'grit') {
      // Iconic Segment Zero clenched white teeth grid!
      ctx.beginPath();
      ctx.roundRect(hx - 24, my - 10, 48, 22, 10);
      strokeFill(ctx, '#ffffff', 5.5);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx - 22, my + 1); ctx.lineTo(hx + 22, my + 1);
      for (const tx of [-10, 0, 10]) {
        ctx.moveTo(hx + tx, my - 9); ctx.lineTo(hx + tx, my + 11);
      }
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'sweatBurst') {
      const r = 13 + mouthOpen * 8;
      ctx.beginPath();
      ctx.ellipse(hx, my + 4, r * 0.85, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#3b1018', 5.5);
    } else if (expr === 'laugh') {
      ctx.beginPath();
      ctx.moveTo(hx - 28, my - 6);
      ctx.quadraticCurveTo(hx, my - 2, hx + 28, my - 6);
      ctx.quadraticCurveTo(hx + 24, my + 32, hx, my + 32);
      ctx.quadraticCurveTo(hx - 24, my + 32, hx - 28, my - 6);
      ctx.closePath();
      strokeFill(ctx, '#6e1624', 5.5);
      // Clean white top teeth bar
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx - 28, my - 8, 56, 12);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(hx, my + 28, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (mouthOpen > 0.25) {
      ctx.beginPath();
      ctx.ellipse(hx, my + 2, 14, 7 + mouthOpen * 10, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#4a141c', 5.5);
    } else if (expr === 'focused' || expr === 'furious') {
      ctx.beginPath();
      ctx.moveTo(hx - 16, my + 4);
      ctx.quadraticCurveTo(hx, my - 4, hx + 16, my + 4);
      ctx.stroke();
    } else if (expr === 'smug' || expr === 'sparkle' || expr === 'sleep') {
      ctx.beginPath();
      ctx.moveTo(hx - 18, my - 2);
      ctx.quadraticCurveTo(hx, my + 14, hx + 20, my - 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(hx - 14, my + 2);
      ctx.quadraticCurveTo(hx, my + 8, hx + 14, my + 1);
      ctx.stroke();
    }

    // Optional Aviator / Reading Glasses
    if (o.accessory === 'glasses') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(exL - 18, eyeY - 14, 36, 26, 7); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(exR - 18, eyeY - 14, 36, 26, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 18, eyeY - 2); ctx.lineTo(exR - 18, eyeY - 2); ctx.stroke();
    }
  }

  _drawTorso(ctx, o, cx, ty, backView) {
    // Sleek Segment Zero Bell / Capsule Coat Torso
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 54, ty - 84);
    ctx.quadraticCurveTo(cx - 64, ty + 18, cx - 72, ty + 88);
    ctx.quadraticCurveTo(cx, ty + 102, cx + 72, ty + 88);
    ctx.quadraticCurveTo(cx + 64, ty + 18, cx + 54, ty - 84);
    ctx.quadraticCurveTo(cx, ty - 96, cx - 54, ty - 84);
    ctx.closePath();
    strokeFill(ctx, o.shirt, 7.5);

    ctx.save();
    ctx.clip();
    // Cel-shaded right shadow strip + subtle left rim light!
    ctx.fillStyle = o.shirtShade || 'rgba(0,0,0,0.18)';
    ctx.fillRect(cx + 18, ty - 110, 75, 230);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(cx - 75, ty - 110, 20, 230);

    // Vest / Lapels / Collar / Farmer Pha-Khao-Ma Sash details
    if (!backView) {
      if (o.pattern === 'vest') {
        ctx.fillStyle = o.vestColor || '#1e293b';
        ctx.fillRect(cx - 75, ty - 90, 52, 200);
        ctx.fillRect(cx + 23, ty - 90, 52, 200);
        // Tie / collar V-neck
        ctx.beginPath();
        ctx.moveTo(cx - 24, ty - 88); ctx.lineTo(cx, ty - 42); ctx.lineTo(cx + 24, ty - 88);
        ctx.closePath();
        strokeFill(ctx, o.collar || '#ffffff', 5);
        // Crisp gold buttons
        ctx.fillStyle = o.accentColor || '#facc15';
        for (const by of [-18, 14, 46]) {
          ctx.beginPath(); ctx.arc(cx - 28, ty + by, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 28, ty + by, 5, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Traditional Farmer Mohom placket + buttons
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(cx, ty - 86); ctx.lineTo(cx, ty - 14); ctx.stroke();
        ctx.fillStyle = '#d6c3a5';
        for (const by of [-62, -40, -18]) {
          ctx.beginPath(); ctx.arc(cx + 10, ty + by, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Red plaid Pha-Khao-Ma waist sash (ผ้าขาวม้าคาดเอว!)
      if (o.sashColor || o.pattern === 'plaid') {
        ctx.fillStyle = o.sashColor || '#dc2626';
        ctx.fillRect(cx - 76, ty + 34, 152, 26);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        for (let sx = -68; sx <= 68; sx += 22) {
          ctx.fillRect(cx + sx, ty + 34, 8, 26);
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 76, ty + 34); ctx.lineTo(cx + 76, ty + 34);
        ctx.moveTo(cx - 76, ty + 60); ctx.lineTo(cx + 76, ty + 60);
        ctx.stroke();
      } else {
        // Belt with buckle
        ctx.fillStyle = '#29201c';
        ctx.fillRect(cx - 76, ty + 38, 152, 18);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(cx - 12, ty + 36, 24, 22);
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.strokeRect(cx - 12, ty + 36, 24, 22);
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

    // Clip lower body cleanly when seated in cockpit or behind counter/chair
    if (clipBottom > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, CW, CH * (1 - clipBottom));
      ctx.clip();
    }

    ctx.save();

    // --- SPECIAL HORIZONTAL NAP POSE (Farmer sleeping happily under Buffalo!) ---
    if (pose === 'nap') {
      const breathe = Math.sin(phase * 0.45) * 4;
      // Soft ground shadow
      ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
      ctx.beginPath(); ctx.ellipse(256, 650, 178, 26, 0, 0, Math.PI * 2); ctx.fill();

      // Rotate character smoothly into a comfy reclining pose near ground!
      ctx.save();
      ctx.translate(230, 565 + breathe * 0.5);
      ctx.rotate(-Math.PI * 0.44);
      ctx.scale(0.84, 0.84);

      // Crossed relaxed stick legs
      drawLimb(ctx, -26, 75, -62, 150, -34, 215, 11);
      drawLimb(ctx, 26, 75, 58, 138, 18, 205, 11);
      drawBoot(ctx, -34, 218, 1, o.shoes);
      drawBoot(ctx, 22, 208, 1, o.shoes);

      this._drawTorso(ctx, o, 0, 0, false);

      // Arms tucked peacefully behind head!
      drawLimb(ctx, -54, -52, -112, -98, -68, -162, 10);
      drawLimb(ctx,  54, -52,  112, -98,  68, -162, 10);
      drawHand(ctx, -68, -162, 'fist', o.skin);
      drawHand(ctx,  68, -162, 'fist', o.skin);

      // Head
      const hx = 0, hy = -172, rx = 86, ry = 80;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.skin, 7.5);
      this._drawFace(ctx, o, hx, hy, 'sleep', [0, 0], 1, 0, phase);
      this._drawHeadwear(ctx, o, hx, hy, rx, ry, false);
      ctx.restore();

      // Floating animated "Zzz" bubbles!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.font = '800 34px "Kanit", sans-serif';
      for (let i = 0; i < 3; i++) {
        const u = ((phase * 0.08 + i * 0.33) % 1);
        const zx = 155 + u * 65;
        const zy = 435 - u * 115;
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

    // --- STANDARD STANDING / ACTION RIG ---
    const cx = CW * 0.5;
    const footY = CH - 46;
    const isRun = pose === 'run' || pose === 'panicRun';
    const stride = isRun ? Math.sin(phase * 1.1) : 0;
    const bob = isRun ? Math.abs(Math.sin(phase * 1.1)) * -18 : Math.sin(phase * 0.5) * 5;
    const bodyLean = isRun ? 0.14 : pose === 'pour' ? 0.10 : pose === 'laughTease' ? -0.07 : 0;

    // Ground contact shadow directly beneath boots
    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 12, 86, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, footY);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const torsoY = -228 + bob;

    // --- STICK LEGS + BOOTS ---
    const hipY = torsoY + 84;
    if (isRun) {
      const lFootX = -24 + stride * 72, lFootY = -6 - Math.max(0, stride) * 28;
      const rFootX =  24 - stride * 72, rFootY = -6 - Math.max(0, -stride) * 28;
      drawLimb(ctx, -26, hipY, -10 + stride * 45, hipY + 75, lFootX, lFootY, 11);
      drawLimb(ctx,  26, hipY,  10 - stride * 45, hipY + 75, rFootX, rFootY, 11);
      drawBoot(ctx, lFootX, lFootY, 1, o.shoes, o.accentColor);
      drawBoot(ctx, rFootX, rFootY, 1, o.shoes, o.accentColor);
    } else if (pose === 'panic') {
      const j = Math.sin(phase * 1.4) * 8;
      drawLimb(ctx, -26, hipY, -46, hipY + 70, -34 + j, -6, 11);
      drawLimb(ctx,  26, hipY,  46, hipY + 70,  34 - j, -6, 11);
      drawBoot(ctx, -34 + j, -6, -1, o.shoes, o.accentColor);
      drawBoot(ctx,  34 - j, -6,  1, o.shoes, o.accentColor);
    } else {
      drawLimb(ctx, -28, hipY, -34, hipY + 72, -32, -6, 11);
      drawLimb(ctx,  28, hipY,  34, hipY + 72,  32, -6, 11);
      drawBoot(ctx, -32, -6, -1, o.shoes, o.accentColor);
      drawBoot(ctx,  32, -6,  1, o.shoes, o.accentColor);
    }

    // Apply subtle expressive upper-body lean
    ctx.save();
    ctx.translate(0, torsoY);
    ctx.rotate(bodyLean);

    // --- BACK ARM (drawn behind torso for clean depth) ---
    const shY = -58;
    if (pose === 'pour') {
      drawLimb(ctx, 48, shY, 108, shY + 18, 152, shY + 6, 10.5);
      drawHand(ctx, 152, shY + 6, 'fist', o.skin);
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'point') {
      const wave = Math.sin(phase * 0.7) * 8;
      drawLimb(ctx, 50, shY, 112, shY - 38, 128, shY - 122 + wave, 10.5);
      drawHand(ctx, 128, shY - 122 + wave, 'pointUp', o.skin, 0.12);
    } else if (pose === 'panicRun' || pose === 'panic') {
      const flail = Math.sin(phase * 1.3) * 20;
      drawLimb(ctx, 52, shY, 115, shY - 30, 128, shY - 96 + flail, 10.5);
      drawHand(ctx, 128, shY - 96 + flail, 'open', o.skin, 0.25);
    } else if (pose === 'slam') {
      drawLimb(ctx, 50, shY, 115, shY - 10, 148, shY + 26, 10.5);
      drawHand(ctx, 148, shY + 26, 'open', o.skin, 1.15);
    } else if (pose === 'holdManual') {
      drawLimb(ctx, 48, shY, 96, shY + 24, 116, shY - 12, 10.5);
    } else if (pose === 'salute') {
      drawLimb(ctx, 50, shY, 106, shY - 46, 62, -195, 10.5);
      drawHand(ctx, 62, -195, 'salute', o.skin, -0.2);
    } else if (pose === 'drive') {
      drawLimb(ctx, 50, shY, 95, shY + 28, 72, shY + 54, 10.5);
      drawHand(ctx, 72, shY + 54, 'fist', o.skin);
    } else if (isRun) {
      drawLimb(ctx, 48, shY, 85 + stride * 24, shY + 34, 72 + stride * 52, shY + 58, 10.5);
      drawHand(ctx, 72 + stride * 52, shY + 58, 'fist', o.skin);
    } else {
      drawLimb(ctx, 50, shY, 78, shY + 42, 68, shY + 86, 10.5);
      drawHand(ctx, 68, shY + 86, 'fist', o.skin);
    }

    // --- TORSO ---
    this._drawTorso(ctx, o, 0, 0, backView);

    // --- HEAD (Big Segment Zero Oval with Soft 3D Bottom-Right Crescent Shading!) ---
    const headTilt = Math.sin(phase * 0.45) * 0.045 + (expr === 'laugh' ? -0.08 : 0);
    ctx.save();
    ctx.translate(0, -162);
    ctx.rotate(headTilt);

    const rx = 90, ry = 82;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    strokeFill(ctx, o.skin, 7.5);

    // Soft tactile 3D crescent shading inside face (signature Segment Zero look!)
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(18, 14, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    // Subtle inner shadow arc along bottom-right rim
    ctx.strokeStyle = o.skinShadow || 'rgba(130, 120, 140, 0.25)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(-10, -12, rx * 1.02, 0.08 * Math.PI, 0.72 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Redraw crisp outer head ink ring over shading
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.stroke();

    if (!backView) {
      this._drawFace(ctx, o, 0, 0, expr, eyeLook, blink, mouthOpen, phase);
    }
    this._drawHeadwear(ctx, o, 0, 0, rx, ry, backView);

    // Wet Raindrops dripping off hat/face (Shot 19–21!)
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

    // Comic Sweat Drop at temple (panic / nervous grin!)
    if (sweat || expr === 'grit' || expr === 'sweatBurst') {
      const sy = -22 + ((phase * 8) % 18);
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-76, sy - 16);
      ctx.quadraticCurveTo(-64, sy + 6, -76, sy + 12);
      ctx.quadraticCurveTo(-88, sy + 6, -76, sy - 16);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore(); // end head

    // --- FRONT ARM (drawn in front of torso for expressive gestures!) ---
    if (pose === 'pour') {
      drawLimb(ctx, -46, shY, 32, shY + 56, 138, shY + 34, 10.5);
      drawHand(ctx, 138, shY + 34, 'fist', o.skin);
    } else if (pose === 'laughTease' || pose === 'pointSky' || pose === 'handsOnHips') {
      // Confident hand on hip!
      drawLimb(ctx, -48, shY, -104, shY + 26, -62, shY + 66, 10.5);
      drawHand(ctx, -62, shY + 66, 'fist', o.skin);
    } else if (pose === 'panic' || pose === 'panicRun') {
      const flail = Math.cos(phase * 1.3) * 18;
      drawLimb(ctx, -50, shY, -112, shY - 26, -124, shY - 92 + flail, 10.5);
      drawHand(ctx, -124, shY - 92 + flail, 'open', o.skin, -0.25);
    } else if (pose === 'holdManual') {
      // Hold crisp "ตำราฝนหลวง" booklet neatly beside body (never covering face!)
      drawManualBooklet(ctx, 128, shY - 22, -0.06);
      drawHand(ctx, 114, shY - 6, 'fist', o.skin);
      drawLimb(ctx, -48, shY, -78, shY + 42, -64, shY + 86, 10.5);
      drawHand(ctx, -64, shY + 86, 'fist', o.skin);
    } else if (pose === 'drive') {
      drawLimb(ctx, -48, shY, -92, shY + 28, -68, shY + 54, 10.5);
      drawHand(ctx, -68, shY + 54, 'fist', o.skin);
    } else if (pose === 'shush') {
      drawLimb(ctx, -48, shY, -78, shY + 12, -8, -118, 10.5);
      drawHand(ctx, -8, -118, 'pointUp', o.skin, 0.08);
    } else if (pose === 'think') {
      drawLimb(ctx, -48, shY, -82, shY + 18, -14, -108, 10.5);
      drawHand(ctx, -14, -108, 'fist', o.skin);
    } else if (isRun) {
      drawLimb(ctx, -48, shY, -82 - stride * 24, shY + 34, -70 - stride * 52, shY + 58, 10.5);
      drawHand(ctx, -70 - stride * 52, shY + 58, 'fist', o.skin);
    } else {
      drawLimb(ctx, -48, shY, -76, shY + 42, -66, shY + 86, 10.5);
      drawHand(ctx, -66, shY + 86, 'fist', o.skin);
    }

    ctx.restore(); // end upper body lean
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

    // Smooth billboard toward camera (clamped by maxYaw so side shots still feel grounded in 3D!)
    const dx = camera.position.x - pos[0];
    const dz = camera.position.z - pos[2];
    const targetYaw = Math.atan2(dx, dz);
    this.group.rotation.set(0, targetYaw, tilt);

    this._renderCanvas(opts);
  }
}

export default Card;
