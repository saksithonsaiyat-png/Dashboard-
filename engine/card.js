// V11 Full-Body 2D Puppet Rig (Sigma-Lens Reference Standard)
// Natural warm skin tones (ZERO glow/bloom), 1:4.5 head-to-body ratio with full trousers & sneakers,
// supports view: 'front' | 'side' | 'back' | 'topDownBed' | 'leanPeek'
import * as THREE from 'three';

const CW = 560;
const CH = 840;
const INK = '#261a14';

function strokeFill(ctx, fill, lw = 6) {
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

function drawCapsuleArm(ctx, x0, y0, mx, my, x1, y1, w, fill) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + 10;
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = w;
  ctx.stroke();
  ctx.restore();
}

function drawHandSkin(ctx, x, y, skin, type = 'normal', angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (type === 'point') {
    ctx.beginPath();
    ctx.roundRect(-8, -10, 22, 20, 9);
    strokeFill(ctx, skin, 5);
    ctx.beginPath();
    ctx.roundRect(10, -8, 24, 9, 4.5);
    strokeFill(ctx, skin, 4.5);
  } else if (type === 'open') {
    ctx.beginPath();
    ctx.arc(0, 4, 14, 0, Math.PI * 2);
    strokeFill(ctx, skin, 5);
    for (let i = -1.5; i <= 1.5; i++) {
      ctx.beginPath();
      ctx.roundRect(i * 6.5 - 3, -18 + Math.abs(i) * 3, 6, 18, 3);
      strokeFill(ctx, skin, 4);
    }
  } else if (type === 'pray') {
    // Classic Thai pleading palms pressed together!
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(18, -8, 14, 16);
    ctx.lineTo(-14, 16);
    ctx.quadraticCurveTo(-18, -8, 0, -28);
    ctx.closePath();
    strokeFill(ctx, skin, 5.5);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
    strokeFill(ctx, skin, 5);
  }
  ctx.restore();
}

function drawSneaker(ctx, x, y, dir = 1, col = '#dc2626', sideView = false) {
  ctx.save();
  ctx.translate(x, y);
  const w = sideView ? 48 : 34;
  ctx.beginPath();
  ctx.moveTo(-16 * dir, -18);
  ctx.lineTo(14 * dir, -18);
  ctx.quadraticCurveTo(w * dir, -14, (w + 6) * dir, 4);
  ctx.lineTo(-18 * dir, 4);
  ctx.closePath();
  strokeFill(ctx, col, 5.5);
  // Crisp white sole rim
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? -18 : -(w + 6), -3, w + 24, 9, 4);
  strokeFill(ctx, '#f8fafc', 4.5);
  ctx.restore();
}

function drawTicketPuncher(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.beginPath(); ctx.roundRect(-8, -32, 22, 32, 6); strokeFill(ctx, '#cbd5e1', 5);
  ctx.beginPath(); ctx.roundRect(-12, 0, 10, 32, 4); strokeFill(ctx, '#dc2626', 4.5);
  ctx.beginPath(); ctx.roundRect(4, 0, 10, 32, 4); strokeFill(ctx, '#dc2626', 4.5);
  ctx.beginPath(); ctx.arc(3, -3, 4.5, 0, Math.PI * 2); strokeFill(ctx, '#facc15', 3.5);
  ctx.restore();
}

function drawAngerVein(ctx, x, y, pulse = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(sx * 16, sy * 4);
    ctx.quadraticCurveTo(sx * 4, sy * 4, sx * 4, sy * 16);
    ctx.stroke();
  }
  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.74, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#c48a54',
      skinShade: '#a66f3f',
      shirt: '#eab308',
      shirtShade: '#ca8a04',
      stripeColor: null,
      pants: '#b48a46',
      pantsShade: '#8c682e',
      shoes: '#dc2626',
      hair: '#2b1b12',
      hairStyle: 'spiky',
      accessory: 'none',
      pattern: 'none',
      vestColor: '#1e3a5f',
      collar: '#ffffff',
      mole: false,
      earrings: false,
      heartPocket: false,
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
    const planeW = height * aspect * 1.12;
    const planeH = height * 1.12;
    const geo = new THREE.PlaneGeometry(planeW, planeH);
    geo.translate(0, planeH * 0.485, 0);

    // LOW emissive (0.12) + warm natural colors = ZERO white glow/bloom around head!
    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.12,
      transparent: true,
      alphaTest: 0.42,
      roughness: 0.94,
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

  _drawHairAndHat(ctx, o, hx, hy, rx, ry, view) {
    const isSide = view === 'side';
    const isBack = view === 'back';

    if (isBack) {
      ctx.beginPath();
      ctx.ellipse(hx, hy - 4, rx + 4, ry + 4, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.hair, 6.5);
      if (o.hairStyle === 'lowBun') {
        ctx.beginPath(); ctx.arc(hx, hy + 42, 34, 0, Math.PI * 2); strokeFill(ctx, o.hair, 6);
        ctx.beginPath(); ctx.roundRect(hx - 24, hy + 10, 48, 12, 6); strokeFill(ctx, '#dc2626', 4.5);
      } else if (o.hairStyle === 'spiky') {
        ctx.beginPath();
        ctx.moveTo(hx - 62, hy - 42);
        for (let i = -2; i <= 2; i++) {
          ctx.lineTo(hx + i * 24 - 10, hy - ry - 34 + Math.abs(i) * 8);
          ctx.lineTo(hx + i * 24 + 12, hy - ry + 6);
        }
        ctx.closePath();
        strokeFill(ctx, o.hair, 6);
      }
    } else if (o.hairStyle === 'spiky') {
      // Golf's iconic spiky dark brown hair!
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(hx - rx * 0.9, hy + 18);
        ctx.lineTo(hx - rx * 1.05, hy - 28);
        ctx.lineTo(hx - 58, hy - ry - 26);
        ctx.lineTo(hx - 34, hy - ry + 4);
        ctx.lineTo(hx - 14, hy - ry - 38);
        ctx.lineTo(hx + 10, hy - ry + 2);
        ctx.lineTo(hx + 34, hy - ry - 34);
        ctx.lineTo(hx + 52, hy - ry + 6);
        ctx.lineTo(hx + 76, hy - ry - 18);
        ctx.lineTo(hx + rx * 0.78, hy - 22);
        ctx.quadraticCurveTo(hx, hy - 44, hx - rx * 0.55, hy - 14);
        ctx.lineTo(hx - rx * 0.62, hy + 22);
        ctx.closePath();
      } else {
        ctx.moveTo(hx - rx * 0.95, hy - 12);
        ctx.lineTo(hx - 74, hy - ry - 18);
        ctx.lineTo(hx - 48, hy - ry + 8);
        ctx.lineTo(hx - 26, hy - ry - 36);
        ctx.lineTo(hx, hy - ry + 4);
        ctx.lineTo(hx + 24, hy - ry - 36);
        ctx.lineTo(hx + 48, hy - ry + 8);
        ctx.lineTo(hx + 74, hy - ry - 18);
        ctx.lineTo(hx + rx * 0.95, hy - 12);
        ctx.quadraticCurveTo(hx, hy - 54, hx - rx * 0.95, hy - 12);
        ctx.closePath();
      }
      strokeFill(ctx, o.hair, 6);
    } else if (o.hairStyle === 'lowBun') {
      // Koi's sleek pulled-back black hair + back bun + cute red bow!
      if (isSide) {
        ctx.beginPath(); ctx.arc(hx - rx - 14, hy + 12, 28, 0, Math.PI * 2); strokeFill(ctx, o.hair, 6);
        ctx.beginPath();
        ctx.arc(hx - 4, hy - 10, rx + 4, Math.PI * 0.82, Math.PI * 1.88);
        ctx.quadraticCurveTo(hx + 14, hy - 34, hx - 22, hy - 20);
        ctx.quadraticCurveTo(hx - 54, hy + 8, hx - rx + 4, hy + 34);
        ctx.closePath();
        strokeFill(ctx, o.hair, 6);
      } else {
        ctx.beginPath();
        ctx.arc(hx, hy - 8, rx + 4, Math.PI * 1.02, Math.PI * 1.98);
        ctx.quadraticCurveTo(hx + 16, hy - 44, hx, hy - 54);
        ctx.quadraticCurveTo(hx - 16, hy - 44, hx - rx - 4, hy - 12);
        ctx.closePath();
        strokeFill(ctx, o.hair, 6);
      }
      if (o.accessory === 'none') {
        // Small red bow hairpin on upper side
        ctx.beginPath();
        ctx.ellipse(hx + (isSide ? -26 : -44), hy - ry + 20, 14, 9, -0.3, 0, Math.PI * 2);
        strokeFill(ctx, '#ef4444', 4);
      }
    } else if (o.hairStyle === 'grannyCurly') {
      // Grandma's fluffy curly silver-gray hair framing both sides!
      for (const [cx, cy, r] of [
        [-rx + 2, -26, 28], [-rx - 4, 8, 26], [-rx + 4, 42, 24],
        [rx - 2, -26, 28], [rx + 4, 8, 26], [rx - 4, 42, 24],
        [-44, -ry + 8, 26], [0, -ry, 28], [44, -ry + 8, 26],
      ]) {
        ctx.beginPath(); ctx.arc(hx + cx, hy + cy, r, 0, Math.PI * 2); strokeFill(ctx, '#cbd5e1', 5.5);
      }
    } else if (o.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - 8, rx + 6, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(hx + rx + 10, hy + 44);
      ctx.lineTo(hx + rx - 16, hy + 44);
      ctx.lineTo(hx + rx - 16, hy - 18);
      ctx.quadraticCurveTo(hx, hy - 40, hx - rx + 16, hy - 18);
      ctx.lineTo(hx - rx + 16, hy + 44);
      ctx.lineTo(hx - rx - 10, hy + 44);
      ctx.closePath();
      strokeFill(ctx, o.hair, 6);
    }

    // --- ACCESSORIES ---
    if (o.accessory === 'sleepMask' && !isBack) {
      // Golf's navy blue sleep mask resting on forehead with sleepy closed-eye arcs!
      ctx.save();
      ctx.translate(hx + (isSide ? 12 : 0), hy - 42);
      ctx.beginPath();
      ctx.roundRect(isSide ? -56 : -66, -18, isSide ? 116 : 132, 34, 16);
      strokeFill(ctx, '#3b5284', 5);
      // White sleepy crescent stitches
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.5;
      if (isSide) {
        ctx.beginPath(); ctx.arc(22, 0, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(-26, 0, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(26, 0, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.restore();
    } else if (o.accessory === 'curlers') {
      // 5 Classic Pink/White Hair Curlers on Grandma's head (matching 00:31 reference!)
      const items = [
        [-64, -52, -0.5, '#f9a8d4'], [-32, -74, -0.25, '#f472b6'],
        [0, -82, 0, '#f9a8d4'], [32, -74, 0.25, '#f472b6'], [64, -52, 0.5, '#f9a8d4'],
      ];
      for (const [cx, cy, rot, col] of items) {
        ctx.save();
        ctx.translate(hx + cx, hy + cy);
        ctx.rotate(rot);
        ctx.beginPath(); ctx.roundRect(-18, -11, 36, 22, 8); strokeFill(ctx, col, 4.5);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-8, 9); ctx.moveTo(8, -9); ctx.lineTo(8, 9); ctx.stroke();
        ctx.restore();
      }
    } else if (o.accessory === 'conductorCap') {
      // Official Navy Railway Conductor Cap with Red Band & Gold Badge (matching 00:40–00:42!)
      ctx.save();
      ctx.translate(hx, hy - ry * 0.62);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.06, 6);
      ctx.quadraticCurveTo(-rx * 1.18, -50, 0, -56);
      ctx.quadraticCurveTo(rx * 1.18, -50, rx * 1.06, 6);
      ctx.closePath();
      strokeFill(ctx, '#1e3a5f', 6);
      // Red railway trim band
      ctx.beginPath(); ctx.roundRect(-rx * 1.02, -6, rx * 2.04, 15, 5);
      strokeFill(ctx, '#dc2626', 4.5);
      if (!isBack) {
        if (isSide) {
          ctx.beginPath(); ctx.ellipse(rx * 0.72, 10, rx * 0.72, 11, 0.08, 0, Math.PI * 2);
          strokeFill(ctx, '#0f172a', 5);
        } else {
          ctx.beginPath(); ctx.ellipse(0, 10, rx * 0.96, 12, 0, 0, Math.PI);
          strokeFill(ctx, '#0f172a', 5);
        }
        ctx.beginPath(); ctx.arc(isSide ? rx * 0.42 : 0, -24, 11, 0, Math.PI * 2);
        strokeFill(ctx, '#facc15', 4);
      }
      ctx.restore();
    } else if (o.accessory === 'cap') {
      ctx.save();
      ctx.translate(hx, hy - ry * 0.56);
      ctx.beginPath(); ctx.arc(0, 8, rx * 1.02, Math.PI, 0); ctx.closePath();
      strokeFill(ctx, '#a18056', 6);
      ctx.beginPath(); ctx.ellipse(isSide ? rx * 0.65 : 22, 10, rx * 0.75, 11, 0.08, 0, Math.PI * 2);
      strokeFill(ctx, '#7d6240', 5);
      ctx.restore();
    }
  }

  _drawFace(ctx, o, hx, hy, expr, view, eyeLook, blink, mouthOpen, phase) {
    const isSide = view === 'side';
    const lx = (eyeLook?.[0] || 0) * 6;
    const ly = (eyeLook?.[1] || 0) * 5;
    const eyeY = hy - 2;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Cute soft pink blush cheeks (subtle & warm)
    if (expr === 'giggle' || expr === 'angry' || expr === 'laugh' || expr === 'plead') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      if (isSide) {
        ctx.beginPath(); ctx.ellipse(hx + 34, eyeY + 26, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(hx - 44, eyeY + 24, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 44, eyeY + 24, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Subtle cute nose line
    ctx.strokeStyle = '#7a4f2d';
    ctx.lineWidth = 4;
    if (isSide) {
      ctx.beginPath(); ctx.moveTo(hx + 68, eyeY + 2); ctx.lineTo(hx + 78, eyeY + 14); ctx.lineTo(hx + 66, eyeY + 18); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(hx + 2, eyeY + 16, 5, -0.3 * Math.PI, 0.4 * Math.PI); ctx.stroke();
    }

    // Koi's signature beauty mole & pearl earrings!
    if (o.mole) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(hx + (isSide ? 42 : 34), eyeY + 28, 3.8, 0, Math.PI * 2); ctx.fill();
    }
    if (o.earrings) {
      ctx.beginPath();
      if (isSide) {
        ctx.arc(hx - 14, eyeY + 24, 6.5, 0, Math.PI * 2);
        strokeFill(ctx, '#ffffff', 3);
      } else {
        ctx.arc(hx - 78, eyeY + 24, 6.5, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 3);
        ctx.beginPath(); ctx.arc(hx + 78, eyeY + 24, 6.5, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 3);
      }
    }

    const eyes = isSide ? [hx + 36] : [hx - 28 + lx, hx + 28 + lx];
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    if (expr === 'sleep') {
      ctx.lineWidth = 5.5;
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 4, 10, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'giggle' || expr === 'laugh' || expr === 'sparkle') {
      ctx.lineWidth = 6;
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 6, 11, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'shock' || expr === 'panic') {
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY, 13.5, 0, Math.PI * 2);
        strokeFill(ctx, '#ffffff', 4.5);
        ctx.beginPath(); ctx.arc(ex + (isSide ? 4 : lx * 0.2), eyeY + ly * 0.2, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
      }
      ctx.lineWidth = 5;
      for (const ex of eyes) {
        ctx.beginPath(); ctx.moveTo(ex - 12, eyeY - 22); ctx.quadraticCurveTo(ex, eyeY - 30, ex + 12, eyeY - 22); ctx.stroke();
      }
    } else if (expr === 'plead' || expr === 'cry') {
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY, 10.5, 0, Math.PI * 2);
        strokeFill(ctx, INK, 3.5);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex - 3, eyeY - 3, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 5;
      if (isSide) {
        ctx.beginPath(); ctx.moveTo(eyes[0] - 12, eyeY - 18); ctx.lineTo(eyes[0] + 10, eyeY - 12); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(eyes[0] - 14, eyeY - 12); ctx.lineTo(eyes[0] + 10, eyeY - 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(eyes[1] - 10, eyeY - 20); ctx.lineTo(eyes[1] + 14, eyeY - 12); ctx.stroke();
      }
    } else if (blink > 0.5) {
      ctx.lineWidth = 5.5;
      for (const ex of eyes) { ctx.beginPath(); ctx.moveTo(ex - 10, eyeY); ctx.lineTo(ex + 10, eyeY); ctx.stroke(); }
    } else {
      for (const ex of eyes) {
        ctx.beginPath(); ctx.ellipse(ex + (isSide ? 3 : 0), eyeY, 6, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + (isSide ? 5 : 2), eyeY - 3, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 5.5;
      if (expr === 'angry' || expr === 'focused') {
        if (isSide) {
          ctx.beginPath(); ctx.moveTo(eyes[0] - 14, eyeY - 18); ctx.lineTo(eyes[0] + 14, eyeY - 10); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(eyes[0] - 14, eyeY - 16); ctx.lineTo(eyes[0] + 12, eyeY - 8); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(eyes[1] - 12, eyeY - 8); ctx.lineTo(eyes[1] + 14, eyeY - 16); ctx.stroke();
        }
      } else if (expr === 'deadpan') {
        for (const ex of eyes) {
          ctx.beginPath(); ctx.moveTo(ex - 13, eyeY - 11); ctx.lineTo(ex + 13, eyeY - 11); ctx.stroke();
        }
      } else {
        for (const ex of eyes) {
          ctx.beginPath(); ctx.moveTo(ex - 11, eyeY - 16); ctx.quadraticCurveTo(ex, eyeY - 20, ex + 11, eyeY - 16); ctx.stroke();
        }
      }
    }

    // --- MOUTH ---
    const mx = isSide ? hx + 46 : hx;
    const my = hy + 34;
    ctx.lineWidth = 5.5;
    if (expr === 'grit' || (expr === 'angry' && mouthOpen < 0.25)) {
      ctx.beginPath(); ctx.roundRect(mx - 18, my - 8, 36, 17, 7); strokeFill(ctx, '#ffffff', 4.5);
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(mx - 16, my); ctx.lineTo(mx + 16, my);
      ctx.moveTo(mx - 6, my - 7); ctx.lineTo(mx - 6, my + 8);
      ctx.moveTo(mx + 6, my - 7); ctx.lineTo(mx + 6, my + 8);
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || mouthOpen > 0.28) {
      const r = 8 + Math.min(1, mouthOpen) * 9;
      ctx.beginPath(); ctx.ellipse(mx, my + 2, r * 0.85, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#6e1624', 4.5);
    } else if (expr === 'plead' || expr === 'cry' || expr === 'sad') {
      ctx.beginPath(); ctx.moveTo(mx - 14, my + 8); ctx.quadraticCurveTo(mx, my - 6, mx + 14, my + 8); ctx.stroke();
    } else if (expr === 'smug' || expr === 'giggle' || expr === 'sparkle') {
      ctx.beginPath(); ctx.moveTo(mx - 14, my - 2); ctx.quadraticCurveTo(mx, my + 12, mx + 14, my - 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(mx - 11, my + 2); ctx.lineTo(mx + 11, my + 2); ctx.stroke();
    }

    // Red anger vein popping on Grandma's temple!
    if (expr === 'angry') {
      drawAngerVein(ctx, hx + 42, hy - 44, 0.9 + Math.sin(phase * 1.4) * 0.14);
    }
  }

  _drawTorso(ctx, o, cx, ty, tw, th, view) {
    const isSide = view === 'side';
    const isBack = view === 'back';
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - tw, ty, tw * 2, th, 26);
    strokeFill(ctx, o.shirt, 6);

    ctx.save();
    ctx.clip();
    // Subtle vertical cel shadow
    ctx.fillStyle = o.shirtShade || 'rgba(0,0,0,0.16)';
    ctx.fillRect(cx + tw * 0.35, ty, tw, th);

    // Golf's iconic yellow vertical-striped pajamas + little red heart pocket!
    if (o.stripeColor) {
      ctx.strokeStyle = o.stripeColor;
      ctx.lineWidth = 4;
      for (let sx = -tw + 14; sx < tw; sx += 18) {
        ctx.beginPath(); ctx.moveTo(cx + sx, ty); ctx.lineTo(cx + sx, ty + th); ctx.stroke();
      }
    }

    if (!isBack) {
      if (o.pattern === 'conductor') {
        // Official Navy Railway Conductor Uniform with lapel collar, tie & gold buttons!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(cx - 22, ty); ctx.lineTo(cx + (isSide ? 18 : 0), ty + 52); ctx.lineTo(cx + 24, ty);
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
        // Red tie
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.moveTo(cx - 6, ty + 14); ctx.lineTo(cx + 6, ty + 14); ctx.lineTo(cx + 8, ty + 86); ctx.lineTo(cx, ty + 98); ctx.lineTo(cx - 8, ty + 86); ctx.closePath(); ctx.fill();
        // Gold buttons & shoulder epaulettes
        ctx.fillStyle = '#facc15';
        for (const by of [58, 92, 126]) {
          ctx.beginPath(); ctx.arc(cx + (isSide ? 24 : 22), ty + by, 5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (o.pattern === 'pajama') {
        // Button placket + collar + cute red heart pocket!
        const bx = isSide ? cx + tw * 0.55 : cx;
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(bx, ty + 10); ctx.lineTo(bx, ty + th); ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        for (const by of [44, 82, 120, 156]) {
          ctx.beginPath(); ctx.arc(bx, ty + by, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        if (o.heartPocket && !isSide) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(cx + 26, ty + 78, 9, 0, Math.PI * 2); ctx.fill();
        }
      } else if (o.pattern === 'blouse') {
        // Koi's chic bow-collar blouse
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.ellipse(cx - 12, ty + 28, 14, 9, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 12, ty + 28, 14, 9,  0.3, 0, Math.PI * 2); ctx.fill();
      } else if (o.pattern === 'floral') {
        // Grandma's purple floral blouse + orange-striped shawl collar!
        ctx.fillStyle = '#e9d5ff';
        for (const [fx, fy] of [[-28, 86], [26, 98], [-16, 134], [30, 142], [-34, 154]]) {
          ctx.beginPath(); ctx.arc(cx + fx, ty + fy, 8, 0, Math.PI * 2); ctx.fill();
        }
        // Orange scarf draped around neck
        ctx.beginPath();
        ctx.moveTo(cx - 38, ty); ctx.lineTo(cx - 14, ty); ctx.lineTo(cx - 26, ty + 108); ctx.lineTo(cx - 46, ty + 94); ctx.closePath();
        strokeFill(ctx, '#ea580c', 4);
        ctx.beginPath();
        ctx.moveTo(cx + 38, ty); ctx.lineTo(cx + 14, ty); ctx.lineTo(cx + 26, ty + 108); ctx.lineTo(cx + 46, ty + 94); ctx.closePath();
        strokeFill(ctx, '#ea580c', 4);
      }
      // Belt line at waist
      ctx.fillStyle = '#29201c';
      ctx.fillRect(cx - tw, ty + th - 22, tw * 2, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx - 10, ty + th - 24, 20, 20);
    } else if (o.pattern === 'conductor') {
      // Back shoulder seam & belt for Koi's iconic 00:40 back view!
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - tw, ty + 48); ctx.lineTo(cx + tw, ty + 48); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - tw, ty + th - 26, tw * 2, 20);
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
      view = 'front',   // 'front' | 'side' | 'back' | 'topDownBed' | 'leanPeek'
      facing = 1,
      eyeLook = [0, 0],
      blink = 0,
      mouthOpen = 0,
      phase = 0,
      clipBottom = 0,
      tears = false,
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

    // --- SPECIAL TOP-DOWN BED MODE (00:08–00:11 Golf lying under heart blanket!) ---
    if (view === 'topDownBed') {
      const cx = CW * 0.5;
      const shakeX = Math.sin(phase * 1.9) * 10;
      ctx.translate(cx + shakeX, 340);

      // Shoulders + Striped Yellow Pajama Shirt peeking out above blanket!
      this._drawTorso(ctx, o, 0, 50, 108, 175, 'front');
      // Neck
      ctx.beginPath(); ctx.roundRect(-24, 24, 48, 40, 12); strokeFill(ctx, o.skin, 5.5);
      // Head resting on pillow
      const hx = 0, hy = -42, rx = 86, ry = 88;
      // Ears
      ctx.beginPath(); ctx.arc(-rx + 2, hy + 8, 16, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5.5);
      ctx.beginPath(); ctx.arc( rx - 2, hy + 8, 16, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5.5);
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, o.skin, 6);
      this._drawFace(ctx, o, hx, hy, expr, 'front', eyeLook, blink, mouthOpen, phase);
      this._drawHairAndHat(ctx, o, hx, hy, rx, ry, 'front');
      ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    // --- SPECIAL DIAGONAL CURTAIN LEAN-PEEK MODE (00:37–00:40 Nosy passengers!) ---
    if (view === 'leanPeek') {
      const cx = CW * 0.5;
      ctx.translate(cx, 560);
      ctx.scale(facing, 1);
      ctx.rotate(0.72 + Math.sin(phase * 0.5) * 0.05); // Tilted 42° poking out of berth curtain!
      this._drawTorso(ctx, o, 0, -90, 56, 150, 'front');
      ctx.beginPath(); ctx.roundRect(-18, -124, 36, 42, 10); strokeFill(ctx, o.skin, 5);
      const hx = 0, hy = -195, rx = 74, ry = 76;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, o.skin, 6);
      this._drawFace(ctx, o, hx, hy, expr, 'front', [0.3, 0.2], blink, mouthOpen, phase);
      this._drawHairAndHat(ctx, o, hx, hy, rx, ry, 'front');
      ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    // --- FULL-BODY STANDING / SIDE / BACK RIG (HEAD-TO-TOE WITH REAL PANTS & SHOES!) ---
    const isSide = view === 'side';
    const isBack = view === 'back';
    const cx = CW * 0.5;
    const soleY = CH - 30;
    const bob = Math.sin(phase * 0.45) * 4;
    const slouch = pose === 'slouch' ? 0.14 : pose === 'beg' ? 0.08 : 0;

    // Ground contact shadow right under shoes!
    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(20, 12, 8, 0.30)';
      ctx.beginPath();
      ctx.ellipse(cx, soleY + 4, isSide ? 76 : 92, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, soleY);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const hipY = -305 + bob;
    const torsoH = 218;
    const torsoTop = hipY - torsoH;
    const tw = isSide ? 56 : 82;

    // 1. REAL FULL-LENGTH TROUSERS / JEANS + SNEAKERS (NOBODY MISSING LEGS!)
    if (isSide) {
      // Back leg slightly shaded + stepped slightly behind
      ctx.beginPath();
      ctx.roundRect(-24, hipY - 12, 46, 296, 16);
      strokeFill(ctx, o.pantsShade, 6);
      drawSneaker(ctx, 4, -8, 1, o.shoes, true);
      // Front leg
      ctx.beginPath();
      ctx.roundRect(-18, hipY - 10, 48, 296, 16);
      strokeFill(ctx, o.pants, 6);
      drawSneaker(ctx, 10, -4, 1, o.shoes, true);
    } else {
      // Left & Right full trousers!
      for (const s of [-1, 1]) {
        const lx = s * 34;
        ctx.beginPath();
        ctx.roundRect(lx - 24, hipY - 14, 48, 298, 16);
        strokeFill(ctx, s > 0 ? o.pantsShade : o.pants, 6);
        drawSneaker(ctx, lx, -4, s, o.shoes, false);
      }
    }

    // Apply subtle expressive upper-body lean / slouch
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(slouch);
    ctx.translate(0, -hipY);

    const shY = torsoTop + 34;

    // 2. BACK ARM (drawn behind torso)
    if (isSide) {
      if (pose === 'point' || pose === 'scold') {
        drawCapsuleArm(ctx, 12, shY, 84, shY + 10, 152, shY - 8, 24, o.shirtShade);
        drawHandSkin(ctx, 158, shY - 10, o.skin, 'point', -0.05);
      } else if (pose === 'beg') {
        drawCapsuleArm(ctx, 12, shY, 68, shY + 58, 92, shY + 34, 24, o.shirtShade);
        drawHandSkin(ctx, 96, shY + 30, o.skin, 'pray', 0.25);
      }
    } else {
      if (pose === 'point' || pose === 'scold') {
        drawCapsuleArm(ctx, tw - 8, shY, tw + 68, shY - 16, tw + 116, shY - 42, 26, o.shirt);
        drawHandSkin(ctx, tw + 122, shY - 44, o.skin, 'point', -0.2);
      } else if (pose === 'punchTicket') {
        drawCapsuleArm(ctx, tw - 8, shY, tw + 56, shY - 18, tw + 92, shY - 52, 26, o.shirt);
        drawTicketPuncher(ctx, tw + 102, shY - 68);
        drawHandSkin(ctx, tw + 92, shY - 52, o.skin, 'normal');
      } else if (pose === 'panic') {
        const fl = Math.sin(phase * 1.4) * 18;
        drawCapsuleArm(ctx, tw - 6, shY, tw + 62, shY - 24, tw + 86, shY - 82 + fl, 26, o.shirt);
        drawHandSkin(ctx, tw + 86, shY - 88 + fl, o.skin, 'open', 0.25);
      } else if (!isBack) {
        drawCapsuleArm(ctx, tw - 6, shY, tw + 24, shY + 72, tw + 16, shY + 148, 26, o.shirt);
        drawHandSkin(ctx, tw + 16, shY + 156, o.skin, 'normal');
      }
    }

    // 3. TORSO
    this._drawTorso(ctx, o, 0, torsoTop, tw, torsoH, view);

    // 4. NECK + HEAD
    ctx.beginPath(); ctx.roundRect(-20, torsoTop - 32, 40, 44, 12); strokeFill(ctx, o.skinShade, 5.5);

    const hx = isSide ? 8 : 0;
    const hy = torsoTop - 108;
    const rx = isSide ? 72 : 76;
    const ry = 82;

    const headTilt = Math.sin(phase * 0.45) * 0.03 + (pose === 'slouch' ? 0.14 : 0);
    ctx.save();
    ctx.translate(hx, hy + 48);
    ctx.rotate(headTilt);
    ctx.translate(-hx, -(hy + 48));

    // Ears (front view)
    if (!isSide && !isBack) {
      ctx.beginPath(); ctx.arc(hx - rx + 2, hy + 8, 15, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5.5);
      ctx.beginPath(); ctx.arc(hx + rx - 2, hy + 8, 15, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5.5);
    }

    // Oval natural-skin head with warm chin shading
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    strokeFill(ctx, o.skin, 6);

    if (!isBack) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = o.skinShade;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(hx - 14, hy - 14, rx * 1.02, 0.1 * Math.PI, 0.72 * Math.PI);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

      this._drawFace(ctx, o, hx, hy, expr, view, eyeLook, blink, mouthOpen, phase);
    }

    this._drawHairAndHat(ctx, o, hx, hy, rx, ry, view);

    // Side-view ear over hair edge
    if (isSide) {
      ctx.beginPath(); ctx.arc(hx - 14, hy + 10, 14, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5);
    }

    // Watery cartoon tears (Golf crying!)
    if (tears || expr === 'cry') {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.5;
      const tEyes = isSide ? [hx + 34] : [hx - 28, hx + 28];
      for (const tx of tEyes) {
        ctx.beginPath();
        ctx.roundRect(tx - 5, hy + 8, 10, 48 + Math.sin(phase * 0.9) * 8, 5);
        ctx.fill(); ctx.stroke();
      }
    }

    ctx.restore(); // end head

    // 5. FRONT ARM (expressive gestures!)
    if (isSide) {
      if (pose === 'point' || pose === 'scold') {
        drawCapsuleArm(ctx, -6, shY, 62, shY + 26, 138, shY - 6, 26, o.shirt);
        drawHandSkin(ctx, 146, shY - 8, o.skin, 'point', -0.05);
      } else if (pose === 'beg') {
        drawCapsuleArm(ctx, -8, shY, 44, shY + 62, 88, shY + 34, 26, o.shirt);
        drawHandSkin(ctx, 94, shY + 28, o.skin, 'pray', 0.2);
      } else if (pose === 'slouch') {
        drawCapsuleArm(ctx, -8, shY, 16, shY + 76, 26, shY + 150, 26, o.shirt);
        drawHandSkin(ctx, 26, shY + 158, o.skin, 'normal');
      } else if (pose === 'wipe') {
        // Passenger wiping brow in standing finale!
        drawCapsuleArm(ctx, -6, shY, 54, shY + 12, 66, shY - 120, 25, o.shirt);
        drawHandSkin(ctx, 62, shY - 124, o.skin, 'normal');
      } else {
        drawCapsuleArm(ctx, -8, shY, 24, shY + 68, 42, shY + 132, 26, o.shirt);
        drawHandSkin(ctx, 44, shY + 140, o.skin, 'normal');
      }
    } else if (isBack) {
      // Koi standing with hand on hip in back view (00:40)!
      drawCapsuleArm(ctx, -tw + 6, shY, -tw - 42, shY + 58, -tw + 10, shY + 132, 26, o.shirt);
      drawCapsuleArm(ctx,  tw - 6, shY,  tw + 28, shY + 70,  tw + 14, shY + 146, 26, o.shirt);
    } else {
      if (pose === 'beg') {
        // Both arms folded praying cleanly in front of chest!
        drawCapsuleArm(ctx, -tw + 8, shY, -tw - 22, shY + 74, -14, shY + 38, 26, o.shirt);
        drawCapsuleArm(ctx,  tw - 8, shY,  tw + 22, shY + 74,  14, shY + 38, 26, o.shirt);
        drawHandSkin(ctx, 0, shY + 32, o.skin, 'pray', 0);
      } else if (pose === 'giggle') {
        // Koi giggling with hand neatly covering mouth (00:20)!
        drawCapsuleArm(ctx, tw - 8, shY, tw + 24, shY + 18, 12, hy + 36, 26, o.shirt);
        drawHandSkin(ctx, 6, hy + 36, o.skin, 'normal', -0.2);
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 22, shY + 72, -tw - 10, shY + 146, 26, o.shirt);
        drawHandSkin(ctx, -tw - 10, shY + 154, o.skin, 'normal');
      } else if (pose === 'shush') {
        drawCapsuleArm(ctx, -tw + 8, shY, -tw - 24, shY + 26, -2, hy + 36, 26, o.shirt);
        drawHandSkin(ctx, 0, hy + 30, o.skin, 'point', -Math.PI * 0.5);
      } else if (pose === 'panic') {
        const fl = Math.cos(phase * 1.4) * 18;
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 62, shY - 24, -tw - 86, shY - 82 + fl, 26, o.shirt);
        drawHandSkin(ctx, -tw - 86, shY - 88 + fl, o.skin, 'open', -0.25);
      } else if (pose === 'hip' || pose === 'punchTicket') {
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 46, shY + 56, -tw + 8, shY + 126, 26, o.shirt);
        drawHandSkin(ctx, -tw + 10, shY + 128, o.skin, 'normal');
      } else {
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 24, shY + 72, -tw - 16, shY + 148, 26, o.shirt);
        drawHandSkin(ctx, -tw - 16, shY + 156, o.skin, 'normal');
      }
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
    const sx = opts.sx ?? opts.scaleX ?? 1;
    const sy = opts.sy ?? opts.scaleY ?? 1;

    this.group.position.set(pos[0], pos[1] + bobY, pos[2]);
    this.group.scale.set(sx, sy, 1);

    if (opts.fixedRot) {
      this.group.rotation.set(opts.fixedRot[0], opts.fixedRot[1], opts.fixedRot[2]);
    } else {
      const dx = camera.position.x - pos[0];
      const dz = camera.position.z - pos[2];
      this.group.rotation.set(0, Math.atan2(dx, dz), tilt);
    }

    this._renderCanvas(opts);
  }
}

export default Card;
