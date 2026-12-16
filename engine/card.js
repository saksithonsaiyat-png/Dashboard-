// V12 Full-Body 2D Action Puppet Rig (Office Spy Blackout Episode)
// Solid Alpha-Cutout (ZERO see-through bug!), supports:
// views: 'front' | 'side' | 'back' | 'slideUnder' | 'wallCling' | 'slowmoDive' | 'floorVictory'
// poses: 'idle' | 'point' | 'spyRun' | 'matrixDodge' | 'carryFiles' | 'holdPlug' | 'holdPhone' | 'holdFlashlight' | 'panic' | 'cower' | 'type'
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
    ctx.beginPath(); ctx.roundRect(-8, -10, 22, 20, 9); strokeFill(ctx, skin, 5);
    ctx.beginPath(); ctx.roundRect(10, -8, 24, 9, 4.5); strokeFill(ctx, skin, 4.5);
  } else if (type === 'open') {
    ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    for (let i = -1.5; i <= 1.5; i++) {
      ctx.beginPath(); ctx.roundRect(i * 6.5 - 3, -18 + Math.abs(i) * 3, 6, 18, 3); strokeFill(ctx, skin, 4);
    }
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
  }
  ctx.restore();
}

function drawShoe(ctx, x, y, dir = 1, col = '#1e293b', sideView = false) {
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
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? -18 : -(w + 6), -3, w + 24, 9, 4);
  strokeFill(ctx, '#f8fafc', 4.5);
  ctx.restore();
}

function drawAngerVein(ctx, x, y, pulse = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(sx * 16, sy * 4);
    ctx.quadraticCurveTo(sx * 4, sy * 4, sx * 4, sy * 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawYankedPlugProp(ctx, x, y, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Thick red power cable dangling
  ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(-24, 64, 18, 118); ctx.stroke();
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(-24, 64, 18, 118); ctx.stroke();
  // Heavy black industrial plug body + 3 metallic prongs!
  ctx.beginPath(); ctx.roundRect(-20, -24, 40, 38, 8); strokeFill(ctx, '#1e293b', 5);
  ctx.beginPath(); ctx.roundRect(-14, -46, 8, 24, 3); strokeFill(ctx, '#e2e8f0', 4);
  ctx.beginPath(); ctx.roundRect(6, -46, 8, 24, 3); strokeFill(ctx, '#e2e8f0', 4);
  ctx.restore();
}

function drawPhoneProp(ctx, x, y, errorGlow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.beginPath(); ctx.roundRect(-22, -38, 44, 76, 8); strokeFill(ctx, '#0f172a', 5);
  ctx.fillStyle = errorGlow ? '#fee2e2' : '#e0f2fe';
  ctx.fillRect(-16, -30, 32, 58);
  if (errorGlow) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, -4, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 14px sans-serif'; ctx.fillText('!', 0, 1);
  }
  ctx.restore();
}

function drawFlashlightProp(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.beginPath(); ctx.roundRect(-36, -12, 62, 24, 6); strokeFill(ctx, '#334155', 5);
  ctx.beginPath(); ctx.moveTo(24, -14); ctx.lineTo(44, -22); ctx.lineTo(44, 22); ctx.lineTo(24, 14); ctx.closePath();
  strokeFill(ctx, '#facc15', 5);
  ctx.beginPath(); ctx.ellipse(44, 0, 6, 18, 0, 0, Math.PI * 2); strokeFill(ctx, '#fef9c3', 4);
  ctx.restore();
}

function drawToweringFiles(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const cols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f97316', '#ec4899'];
  for (let i = 0; i < 6; i++) {
    const ox = ((i % 2) - 0.5) * 10;
    ctx.beginPath();
    ctx.roundRect(-52 + ox, -i * 28, 104, 26, 4);
    strokeFill(ctx, cols[i], 4.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-38 + ox, -i * 28 + 6, 76, 12);
  }
  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.74, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#e0b088',
      skinShade: '#bf8e67',
      shirt: '#f8fafc',
      shirtShade: '#cbd5e1',
      pants: '#1e293b',
      pantsShade: '#0f172a',
      shoes: '#1e293b',
      hair: '#241914',
      hairStyle: 'spiky',
      accessory: 'none',
      pattern: 'office',
      tieColor: '#2563eb',
      lanyard: false,
      glasses: false,
      mustache: false,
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

    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.16,
      transparent: false,
      alphaTest: 0.42,
      depthWrite: true,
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

  _drawHairAndAcc(ctx, o, hx, hy, rx, ry, view, spyShades = false) {
    const isSide = view === 'side';
    const isBack = view === 'back';

    if (isBack) {
      ctx.beginPath(); ctx.arc(hx - rx + 2, hy + 10, 14, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5);
      ctx.beginPath(); ctx.arc(hx + rx - 2, hy + 10, 14, 0, Math.PI * 2); strokeFill(ctx, o.skin, 5);
      ctx.beginPath(); ctx.ellipse(hx, hy - 2, rx + 2, ry + 2, 0, 0, Math.PI * 2); strokeFill(ctx, o.hair, 6);
    } else if (o.hairStyle === 'spiky') {
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(hx - rx * 0.9, hy + 16);
        ctx.lineTo(hx - rx * 1.05, hy - 28);
        ctx.lineTo(hx - 56, hy - ry - 26);
        ctx.lineTo(hx - 30, hy - ry + 4);
        ctx.lineTo(hx - 10, hy - ry - 36);
        ctx.lineTo(hx + 14, hy - ry + 2);
        ctx.lineTo(hx + 36, hy - ry - 32);
        ctx.lineTo(hx + 56, hy - ry + 6);
        ctx.lineTo(hx + rx * 0.80, hy - 20);
        ctx.quadraticCurveTo(hx, hy - 44, hx - rx * 0.55, hy - 14);
        ctx.lineTo(hx - rx * 0.62, hy + 20);
        ctx.closePath();
      } else {
        ctx.moveTo(hx - rx * 0.95, hy - 12);
        ctx.lineTo(hx - 74, hy - ry - 18);
        ctx.lineTo(hx - 48, hy - ry + 8);
        ctx.lineTo(hx - 24, hy - ry - 36);
        ctx.lineTo(hx, hy - ry + 4);
        ctx.lineTo(hx + 24, hy - ry - 36);
        ctx.lineTo(hx + 48, hy - ry + 8);
        ctx.lineTo(hx + 74, hy - ry - 18);
        ctx.lineTo(hx + rx * 0.95, hy - 12);
        ctx.quadraticCurveTo(hx, hy - 54, hx - rx * 0.95, hy - 12);
        ctx.closePath();
      }
      strokeFill(ctx, o.hair, 6);
    } else if (o.hairStyle === 'bossBald') {
      // Stern boss: slick gray-black side temples + slight bald shiny dome!
      for (const s of (isSide ? [-1] : [-1, 1])) {
        ctx.beginPath();
        ctx.ellipse(hx + s * (isSide ? 42 : rx * 0.86), hy - 26, 26, 34, s * 0.2, 0, Math.PI * 2);
        strokeFill(ctx, o.hair, 5.5);
      }
      // Subtle dome shine
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.beginPath(); ctx.ellipse(hx - 18, hy - 54, 24, 10, -0.25, 0, Math.PI * 2); ctx.fill();
    } else if (o.hairStyle === 'bun') {
      ctx.beginPath(); ctx.arc(hx + (isSide ? -rx - 10 : 0), hy - (isSide ? 2 : ry + 14), 26, 0, Math.PI * 2); strokeFill(ctx, o.hair, 5.5);
      ctx.beginPath();
      ctx.arc(hx, hy - 8, rx + 4, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(hx, hy - 44, hx - rx - 4, hy - 12);
      ctx.closePath();
      strokeFill(ctx, o.hair, 6);
    } else if (o.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - 8, rx + 6, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(hx + rx + 10, hy + 44); ctx.lineTo(hx + rx - 16, hy + 44);
      ctx.lineTo(hx + rx - 16, hy - 18); ctx.quadraticCurveTo(hx, hy - 40, hx - rx + 16, hy - 18);
      ctx.lineTo(hx - rx + 16, hy + 44); ctx.lineTo(hx - rx - 10, hy + 44);
      ctx.closePath();
      strokeFill(ctx, o.hair, 6);
    }

    // Office reading glasses (Accountant)
    if (o.glasses && !isBack) {
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4.5;
      if (isSide) {
        ctx.beginPath(); ctx.roundRect(hx + 20, hy - 14, 30, 22, 6); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.roundRect(hx - 48, hy - 14, 38, 24, 6); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(hx + 10, hy - 14, 38, 24, 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 10, hy - 2); ctx.lineTo(hx + 10, hy - 2); ctx.stroke();
      }
    }

    // Cool Black Secret-Agent Sunglasses! (Activated during spy mission!)
    if (spyShades && !isBack) {
      ctx.save();
      if (isSide) {
        ctx.beginPath(); ctx.roundRect(hx + 16, hy - 16, 44, 24, 6); strokeFill(ctx, '#0f172a', 4.5);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(hx - 14, hy - 4); ctx.lineTo(hx + 18, hy - 6); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(hx + 26, hy - 12); ctx.lineTo(hx + 34, hy + 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.roundRect(hx - 54, hy - 16, 46, 26, 7); strokeFill(ctx, '#0f172a', 4.5);
        ctx.beginPath(); ctx.roundRect(hx + 8, hy - 16, 46, 26, 7); strokeFill(ctx, '#0f172a', 4.5);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(hx - 8, hy - 5); ctx.lineTo(hx + 8, hy - 5); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(hx - 42, hy - 12); ctx.lineTo(hx - 32, hy + 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx + 20, hy - 12); ctx.lineTo(hx + 30, hy + 4); ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawFace(ctx, o, hx, hy, expr, view, eyeLook, blink, mouthOpen, phase, holdBreath = false) {
    const isSide = view === 'side';
    const lx = (eyeLook?.[0] || 0) * 6;
    const ly = (eyeLook?.[1] || 0) * 5;
    const eyeY = hy - 2;

    ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Subtle nose
    ctx.strokeStyle = '#7a4f2d'; ctx.lineWidth = 4;
    if (isSide) {
      ctx.beginPath(); ctx.moveTo(hx + 68, eyeY + 2); ctx.lineTo(hx + 78, eyeY + 14); ctx.lineTo(hx + 66, eyeY + 18); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(hx + 2, eyeY + 16, 5, -0.3 * Math.PI, 0.4 * Math.PI); ctx.stroke();
    }

    // Boss stern mustache!
    if (o.mustache) {
      ctx.beginPath();
      if (isSide) {
        ctx.roundRect(hx + 34, eyeY + 20, 34, 12, 5);
      } else {
        ctx.moveTo(hx, eyeY + 22);
        ctx.quadraticCurveTo(hx - 24, eyeY + 16, hx - 36, eyeY + 30);
        ctx.quadraticCurveTo(hx - 12, eyeY + 34, hx, eyeY + 28);
        ctx.quadraticCurveTo(hx + 12, eyeY + 34, hx + 36, eyeY + 30);
        ctx.quadraticCurveTo(hx + 24, eyeY + 16, hx, eyeY + 22);
        ctx.closePath();
      }
      strokeFill(ctx, o.hair, 4);
    }

    const eyes = isSide ? [hx + 36] : [hx - 28 + lx, hx + 28 + lx];
    ctx.strokeStyle = INK; ctx.fillStyle = INK;

    if (expr === 'victory' || expr === 'laugh') {
      ctx.lineWidth = 6;
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY + 6, 11, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      }
    } else if (expr === 'shock' || expr === 'panic' || holdBreath) {
      for (const ex of eyes) {
        ctx.beginPath(); ctx.arc(ex, eyeY, 14, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4.5);
        ctx.beginPath(); ctx.arc(ex + (isSide ? 4 : lx * 0.2), eyeY + ly * 0.2, 4, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
      }
      ctx.lineWidth = 5;
      for (const ex of eyes) {
        ctx.beginPath(); ctx.moveTo(ex - 12, eyeY - 22); ctx.quadraticCurveTo(ex, eyeY - 30, ex + 12, eyeY - 22); ctx.stroke();
      }
    } else if (blink > 0.5) {
      ctx.lineWidth = 5.5;
      for (const ex of eyes) { ctx.beginPath(); ctx.moveTo(ex - 10, eyeY); ctx.lineTo(ex + 10, eyeY); ctx.stroke(); }
    } else {
      for (const ex of eyes) {
        ctx.beginPath(); ctx.ellipse(ex + (isSide ? 3 : 0), eyeY, 6, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex + (isSide ? 5 : 2), eyeY - 3, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 6;
      if (expr === 'angry' || expr === 'focused') {
        if (isSide) {
          ctx.beginPath(); ctx.moveTo(eyes[0] - 14, eyeY - 18); ctx.lineTo(eyes[0] + 14, eyeY - 10); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(eyes[0] - 16, eyeY - 18); ctx.lineTo(eyes[0] + 12, eyeY - 8); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(eyes[1] - 12, eyeY - 8); ctx.lineTo(eyes[1] + 16, eyeY - 18); ctx.stroke();
        }
      } else {
        for (const ex of eyes) {
          ctx.beginPath(); ctx.moveTo(ex - 11, eyeY - 16); ctx.quadraticCurveTo(ex, eyeY - 20, ex + 11, eyeY - 16); ctx.stroke();
        }
      }
    }

    // MOUTH
    const mx = isSide ? hx + 46 : hx;
    const my = hy + 36;
    ctx.lineWidth = 5.5;
    if (holdBreath) {
      // Puffed cheeks holding breath!
      ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
      ctx.beginPath(); ctx.arc(hx - 36, my - 4, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + 36, my - 4, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(mx - 16, my); ctx.lineTo(mx + 16, my); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx - 18, my, 8, -0.6 * Math.PI, 0.6 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx + 18, my, 8, 0.4 * Math.PI, 1.6 * Math.PI); ctx.stroke();
    } else if (expr === 'grit' || expr === 'angry') {
      ctx.beginPath(); ctx.roundRect(mx - 20, my - 9, 40, 18, 7); strokeFill(ctx, '#ffffff', 4.5);
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(mx - 18, my); ctx.lineTo(mx + 18, my);
      ctx.moveTo(mx - 6, my - 8); ctx.lineTo(mx - 6, my + 8);
      ctx.moveTo(mx + 6, my - 8); ctx.lineTo(mx + 6, my + 8);
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic') {
      const r = 12 + Math.min(1, mouthOpen) * 7;
      ctx.beginPath(); ctx.ellipse(mx, my + 2, r * 0.85, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#4a141c', 4.5);
    } else if (expr === 'victory' || expr === 'smug') {
      ctx.beginPath(); ctx.moveTo(mx - 20, my - 4); ctx.quadraticCurveTo(mx, my + 22, mx + 20, my - 4); ctx.closePath();
      strokeFill(ctx, '#ffffff', 4.5);
    } else if (mouthOpen > 0.28) {
      const r = 6 + Math.min(1, mouthOpen) * 8;
      ctx.beginPath(); ctx.ellipse(mx, my + 2, r * 0.9, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#5c1824', 4.5);
    } else {
      ctx.beginPath(); ctx.moveTo(mx - 11, my + 2); ctx.lineTo(mx + 11, my + 2); ctx.stroke();
    }

    if (expr === 'angry') {
      drawAngerVein(ctx, hx + 44, hy - 44, 0.92 + Math.sin(phase * 1.4) * 0.14);
    }
  }

  _drawTorso(ctx, o, cx, ty, tw, th, view) {
    const isSide = view === 'side';
    const isBack = view === 'back';
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - tw, ty, tw * 2, th, 24);
    strokeFill(ctx, o.shirt, 6);

    ctx.save();
    ctx.clip();
    ctx.fillStyle = o.shirtShade || 'rgba(0,0,0,0.16)';
    ctx.fillRect(cx + tw * 0.35, ty, tw, th);

    if (!isBack) {
      if (o.pattern === 'bossSuit') {
        // Dark executive suit jacket + crisp white V shirt + crimson power tie!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(cx - 26, ty); ctx.lineTo(cx, ty + 74); ctx.lineTo(cx + 26, ty); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.moveTo(cx - 8, ty + 8); ctx.lineTo(cx + 8, ty + 8); ctx.lineTo(cx + 11, ty + 96); ctx.lineTo(cx, ty + 112); ctx.lineTo(cx - 11, ty + 96); ctx.closePath(); ctx.fill();
      } else if (o.pattern === 'office') {
        // White dress shirt + tie + employee ID lanyard!
        const tx = isSide ? cx + tw * 0.45 : cx;
        ctx.fillStyle = o.tieColor || '#2563eb';
        ctx.beginPath(); ctx.moveTo(tx - 8, ty + 8); ctx.lineTo(tx + 8, ty + 8); ctx.lineTo(tx + 10, ty + 118); ctx.lineTo(tx, ty + 136); ctx.lineTo(tx - 10, ty + 118); ctx.closePath();
        strokeFill(ctx, o.tieColor || '#2563eb', 4);
        if (o.lanyard && !isSide) {
          ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(cx - 24, ty); ctx.lineTo(cx - 14, ty + 110); ctx.lineTo(cx + 24, ty); ctx.stroke();
          ctx.beginPath(); ctx.roundRect(cx - 32, ty + 106, 36, 48, 5); strokeFill(ctx, '#ffffff', 4);
          ctx.fillStyle = '#0ea5e9'; ctx.fillRect(cx - 26, ty + 114, 24, 14);
        }
      }
      ctx.fillStyle = '#1e293b'; ctx.fillRect(cx - tw, ty + th - 22, tw * 2, 16);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx - 10, ty + th - 24, 20, 20);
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
      view = 'front',
      facing = 1,
      eyeLook = [0, 0],
      blink = 0,
      mouthOpen = 0,
      phase = 0,
      clipBottom = 0,
      spyShades = false,
      greenFace = false,
      paleFace = false,
      sweat = false,
    } = state;

    ctx.clearRect(0, 0, CW, CH);
    if (clipBottom > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, CW, CH * (1 - clipBottom)); ctx.clip();
    }

    const skinCol = greenFace ? '#86efac' : paleFace ? '#dbeafe' : o.skin;
    const skinShadeCol = greenFace ? '#4ade80' : paleFace ? '#93c5fd' : o.skinShade;
    const effOutfit = { ...o, skin: skinCol, skinShade: skinShadeCol };

    ctx.save();

    // =========================================================================
    // SPECIAL SPY ACTION VIEWS: slideUnder | wallCling | slowmoDive | floorVictory
    // =========================================================================
    if (view === 'slideUnder' || view === 'slowmoDive') {
      const isDive = view === 'slowmoDive';
      ctx.translate(CW * 0.5, CH * 0.58);
      ctx.scale(facing, 1);
      ctx.rotate(isDive ? 1.25 : -1.32); // Horizontal flying dive / low floor slide!

      const tw = 56, torsoTop = -120, torsoH = 195;
      // Extended legs trailing behind
      ctx.beginPath(); ctx.roundRect(-24, torsoTop + torsoH - 12, 46, 240, 14); strokeFill(ctx, o.pantsShade, 6);
      drawShoe(ctx, 8, torsoTop + torsoH + 225, 1, o.shoes, true);
      ctx.beginPath(); ctx.roundRect(-12, torsoTop + torsoH - 10, 46, 245, 14); strokeFill(ctx, o.pants, 6);
      drawShoe(ctx, 18, torsoTop + torsoH + 230, 1, o.shoes, true);

      // Arms reaching straight forward to grab the red power plug (or braced for slide!)
      drawCapsuleArm(ctx, 10, torsoTop + 30, 32, torsoTop - 90, 26, torsoTop - 210, 26, o.shirt);
      drawHandSkin(ctx, 26, torsoTop - 222, skinCol, 'open', 0);

      this._drawTorso(ctx, effOutfit, 0, torsoTop, tw, torsoH, 'side');

      const hx = 10, hy = torsoTop - 95, rx = 72, ry = 80;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, skinCol, 6);
      this._drawFace(ctx, effOutfit, hx, hy, isDive ? 'grit' : 'focused', 'side', eyeLook, 0, 0.3, phase, false);
      this._drawHairAndAcc(ctx, effOutfit, hx, hy, rx, ry, 'side', spyShades);

      // Dynamic speed lines behind body
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6;
      for (const sx of [-70, 0, 70]) {
        ctx.beginPath(); ctx.moveTo(sx, torsoTop + 260); ctx.lineTo(sx, torsoTop + 360); ctx.stroke();
      }
      ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    if (view === 'wallCling') {
      // Sprawl-braced high between two corridor walls holding breath until face turns green!
      ctx.translate(CW * 0.5, CH * 0.50);
      const jitter = Math.sin(phase * 2.2) * 3;
      ctx.translate(jitter, 0);
      // Wide-spread legs braced left & right against walls!
      drawCapsuleArm(ctx, -28, 60, -120, 95, -218, 120, 38, o.pants);
      drawCapsuleArm(ctx,  28, 60,  120, 95,  218, 120, 38, o.pantsShade);
      drawShoe(ctx, -222, 124, -1, o.shoes, false);
      drawShoe(ctx,  222, 124,  1, o.shoes, false);
      // Wide-spread arms braced against upper walls!
      drawCapsuleArm(ctx, -56, -80, -140, -100, -214, -110, 26, o.shirt);
      drawCapsuleArm(ctx,  56, -80,  140, -100,  214, -110, 26, o.shirt);
      drawHandSkin(ctx, -222, -110, skinCol, 'open', -1.4);
      drawHandSkin(ctx,  222, -110, skinCol, 'open',  1.4);

      this._drawTorso(ctx, effOutfit, 0, -110, 74, 185, 'front');
      const hx = 0, hy = -195, rx = 74, ry = 80;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, skinCol, 6);
      this._drawFace(ctx, effOutfit, hx, hy, 'shock', 'front', [0, 0.5], 0, 0, phase, true);
      this._drawHairAndAcc(ctx, effOutfit, hx, hy, rx, ry, 'front', spyShades);
      ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    if (view === 'floorVictory') {
      // Lying/sitting sprawled happily on dark server room floor holding the yanked red plug!
      ctx.translate(CW * 0.5, CH - 60);
      const breath = Math.sin(phase * 0.9) * 6;
      // Sprawled legs sitting forward on floor
      drawCapsuleArm(ctx, -32, -45, -105, -20, -155, -8, 42, o.pants);
      drawCapsuleArm(ctx,  32, -45,  105, -20,  155, -8, 42, o.pantsShade);
      drawShoe(ctx, -168, -4, -1, o.shoes, false);
      drawShoe(ctx,  168, -4,  1, o.shoes, false);

      this._drawTorso(ctx, effOutfit, 0, -245 + breath, 78, 200, 'front');
      // Right hand triumphantly holding up the yanked red power plug!
      drawCapsuleArm(ctx, 68, -210 + breath, 128, -240 + breath, 152, -310 + breath, 26, o.shirt);
      drawYankedPlugProp(ctx, 158, -330 + breath, 0.25);
      drawHandSkin(ctx, 152, -312 + breath, skinCol, 'normal');
      // Left hand resting on floor or holding glowing smartphone!
      if (pose === 'holdPhone') {
        drawCapsuleArm(ctx, -68, -210 + breath, -116, -155, -96, -195, 26, o.shirt);
        drawPhoneProp(ctx, -104, -222, true);
        drawHandSkin(ctx, -96, -198, skinCol, 'normal');
      } else {
        drawCapsuleArm(ctx, -68, -210 + breath, -118, -125, -135, -35, 26, o.shirt);
        drawHandSkin(ctx, -138, -28, skinCol, 'open');
      }

      const hx = 0, hy = -336 + breath, rx = 76, ry = 82;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, skinCol, 6);
      this._drawFace(ctx, effOutfit, hx, hy, expr, 'front', eyeLook, blink, mouthOpen, phase, false);
      this._drawHairAndAcc(ctx, effOutfit, hx, hy, rx, ry, 'front', spyShades);
      ctx.restore();
      this.texture.needsUpdate = true;
      return;
    }

    // =========================================================================
    // STANDARD FULL-BODY STANDING / RUNNING / MATRIX DODGE RIG
    // =========================================================================
    const isSide = view === 'side';
    const isBack = view === 'back';
    const isRun = pose === 'spyRun';
    const stride = isRun ? Math.sin(phase * 1.45) : 0;
    const cx = CW * 0.5;
    const soleY = CH - 30;
    const bob = isRun ? Math.abs(Math.sin(phase * 1.45)) * -18 : Math.sin(phase * 0.45) * 4;
    const lean = pose === 'matrixDodge' ? -0.58 : isRun ? 0.22 : pose === 'cower' ? 0.16 : 0;

    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(15, 10, 8, 0.28)';
      ctx.beginPath(); ctx.ellipse(cx, soleY + 4, isSide ? 76 : 92, 18, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.translate(cx, soleY);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const hipY = -305 + bob;
    const torsoH = 218;
    const torsoTop = hipY - torsoH;
    const tw = isSide ? 56 : 82;

    if (isRun && isSide) {
      drawCapsuleArm(ctx, 0, hipY, -40 - stride * 50, hipY + 130, -20 - stride * 120, -14, 42, o.pantsShade);
      drawShoe(ctx, -12 - stride * 120, -6, 1, o.shoes, true);
      drawCapsuleArm(ctx, 0, hipY,  40 + stride * 50, hipY + 130,  20 + stride * 120, -14, 42, o.pants);
      drawShoe(ctx,  28 + stride * 120, -6, 1, o.shoes, true);
    } else if (isSide) {
      ctx.beginPath(); ctx.roundRect(-24, hipY - 12, 46, 296, 16); strokeFill(ctx, o.pantsShade, 6);
      drawShoe(ctx, 4, -8, 1, o.shoes, true);
      ctx.beginPath(); ctx.roundRect(-18, hipY - 10, 48, 296, 16); strokeFill(ctx, o.pants, 6);
      drawShoe(ctx, 10, -4, 1, o.shoes, true);
    } else {
      for (const s of [-1, 1]) {
        const lx = s * 34;
        ctx.beginPath(); ctx.roundRect(lx - 24, hipY - 14, 48, 298, 16);
        strokeFill(ctx, s > 0 ? o.pantsShade : o.pants, 6);
        drawShoe(ctx, lx, -4, s, o.shoes, false);
      }
    }

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);
    ctx.translate(0, -hipY);

    const shY = torsoTop + 34;

    // BACK ARM
    if (isSide) {
      if (pose === 'point') {
        drawCapsuleArm(ctx, 12, shY, 84, shY + 10, 152, shY - 8, 24, o.shirtShade);
        drawHandSkin(ctx, 158, shY - 10, skinCol, 'point', -0.05);
      } else if (pose === 'holdFlashlight') {
        drawCapsuleArm(ctx, 12, shY, 74, shY + 26, 128, shY + 6, 26, o.shirtShade);
        drawFlashlightProp(ctx, 158, shY + 2);
        drawHandSkin(ctx, 132, shY + 6, skinCol, 'normal');
      } else if (pose === 'matrixDodge') {
        drawCapsuleArm(ctx, 10, shY, 64, shY - 38, 118, shY - 64, 24, o.shirtShade);
        drawHandSkin(ctx, 124, shY - 68, skinCol, 'open');
      }
    } else if (!isBack) {
      if (pose === 'point') {
        drawCapsuleArm(ctx, tw - 8, shY, tw + 68, shY - 16, tw + 116, shY - 42, 26, o.shirt);
        drawHandSkin(ctx, tw + 122, shY - 44, skinCol, 'point', -0.2);
      } else if (pose === 'panic') {
        const fl = Math.sin(phase * 1.4) * 18;
        drawCapsuleArm(ctx, tw - 6, shY, tw + 62, shY - 24, tw + 86, shY - 82 + fl, 26, o.shirt);
        drawHandSkin(ctx, tw + 86, shY - 88 + fl, skinCol, 'open', 0.25);
      } else if (pose === 'holdPlug') {
        drawCapsuleArm(ctx, tw - 6, shY, tw + 52, shY + 18, tw + 74, shY - 32, 26, o.shirt);
        drawYankedPlugProp(ctx, tw + 80, shY - 52, 0.2);
        drawHandSkin(ctx, tw + 74, shY - 32, skinCol, 'normal');
      } else {
        drawCapsuleArm(ctx, tw - 6, shY, tw + 24, shY + 72, tw + 16, shY + 148, 26, o.shirt);
        drawHandSkin(ctx, tw + 16, shY + 156, skinCol, 'normal');
      }
    }

    this._drawTorso(ctx, effOutfit, 0, torsoTop, tw, torsoH, view);

    ctx.beginPath(); ctx.roundRect(-20, torsoTop - 32, 40, 44, 12); strokeFill(ctx, skinShadeCol, 5.5);
    const hx = isSide ? 8 : 0, hy = torsoTop - 108, rx = isSide ? 72 : 76, ry = 82;

    if (!isSide && !isBack) {
      ctx.beginPath(); ctx.arc(hx - rx + 2, hy + 8, 15, 0, Math.PI * 2); strokeFill(ctx, skinCol, 5.5);
      ctx.beginPath(); ctx.arc(hx + rx - 2, hy + 8, 15, 0, Math.PI * 2); strokeFill(ctx, skinCol, 5.5);
    }
    ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); strokeFill(ctx, skinCol, 6);

    if (!isBack) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = skinShadeCol; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.arc(hx - 14, hy - 14, rx * 1.02, 0.1 * Math.PI, 0.72 * Math.PI); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

      this._drawFace(ctx, effOutfit, hx, hy, expr, view, eyeLook, blink, mouthOpen, phase, false);
    }

    this._drawHairAndAcc(ctx, effOutfit, hx, hy, rx, ry, view, spyShades);
    if (isSide) {
      ctx.beginPath(); ctx.arc(hx - 14, hy + 10, 14, 0, Math.PI * 2); strokeFill(ctx, skinCol, 5);
    }

    // Comic sweat drop flying off temple during panic!
    if (sweat || expr === 'shock' || expr === 'panic') {
      const sy = hy - 28 + ((phase * 10) % 24);
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx - 62, sy - 16);
      ctx.quadraticCurveTo(hx - 50, sy + 6, hx - 62, sy + 12);
      ctx.quadraticCurveTo(hx - 74, sy + 6, hx - 62, sy - 16);
      ctx.fill(); ctx.stroke();
    }

    // FRONT ARM
    if (isSide) {
      if (pose === 'carryFiles') {
        drawToweringFiles(ctx, 112, shY + 54);
        drawCapsuleArm(ctx, -6, shY, 46, shY + 62, 108, shY + 56, 26, o.shirt);
        drawHandSkin(ctx, 114, shY + 56, skinCol, 'normal');
      } else if (pose === 'holdFlashlight') {
        drawCapsuleArm(ctx, -8, shY, 54, shY + 38, 126, shY + 12, 26, o.shirt);
        drawFlashlightProp(ctx, 158, shY + 8);
        drawHandSkin(ctx, 130, shY + 12, skinCol, 'normal');
      } else if (pose === 'spyRun') {
        drawCapsuleArm(ctx, -6, shY, 36 + stride * 40, shY + 42, 78 + stride * 52, shY + 22, 26, o.shirt);
        drawHandSkin(ctx, 84 + stride * 52, shY + 20, skinCol, 'normal');
      } else if (pose === 'matrixDodge') {
        drawCapsuleArm(ctx, -8, shY, -56, shY - 22, -98, shY - 46, 26, o.shirt);
        drawHandSkin(ctx, -104, shY - 50, skinCol, 'open');
      } else if (pose === 'cower') {
        drawCapsuleArm(ctx, -6, shY, 36, shY + 14, 52, shY - 58, 26, o.shirt);
        drawHandSkin(ctx, 56, shY - 64, skinCol, 'open');
      } else {
        drawCapsuleArm(ctx, -8, shY, 24, shY + 68, 42, shY + 132, 26, o.shirt);
        drawHandSkin(ctx, 44, shY + 140, skinCol, 'normal');
      }
    } else if (!isBack) {
      if (pose === 'panic') {
        const fl = Math.cos(phase * 1.4) * 18;
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 62, shY - 24, -tw - 86, shY - 82 + fl, 26, o.shirt);
        drawHandSkin(ctx, -tw - 86, shY - 88 + fl, skinCol, 'open', -0.25);
      } else if (pose === 'holdPhone') {
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 26, shY + 52, -46, shY + 28, 26, o.shirt);
        drawPhoneProp(ctx, -46, shY + 6, true);
        drawHandSkin(ctx, -46, shY + 28, skinCol, 'normal');
      } else if (pose === 'holdFlashlight') {
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 36, shY + 42, -tw + 8, shY + 110, 26, o.shirt);
        drawFlashlightProp(ctx, tw + 26, shY + 10);
        drawHandSkin(ctx, tw + 16, shY + 16, skinCol, 'normal');
      } else {
        drawCapsuleArm(ctx, -tw + 6, shY, -tw - 24, shY + 72, -tw - 16, shY + 148, 26, o.shirt);
        drawHandSkin(ctx, -tw - 16, shY + 156, skinCol, 'normal');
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
