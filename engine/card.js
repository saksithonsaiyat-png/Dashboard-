// V10.5 Minimal White-Head Stick-Limb 2D Character Rig (Sleeper Train Episode Upgrade)
// Supports: Golf, Koi (casual + railway conductor), Grandma (curlers + glasses), Passengers,
// Poses: beg (praying + tears), shush, giggle, punchTicket, cryStand, peek, pour, nap, slam, etc.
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
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -25); ctx.stroke();
  } else if (type === 'open') {
    ctx.beginPath(); ctx.arc(0, 3, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5.5;
    for (const a of [-0.55, -0.18, 0.18, 0.55]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 20, -Math.cos(a) * 20); ctx.stroke();
    }
  } else {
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

function drawTicketPuncher(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  // Metallic railway ticket punch pliers (คีมตอกตั๋วรถไฟ)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath(); ctx.roundRect(-10, -34, 24, 34, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.roundRect(-14, 0, 11, 34, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(4, 0, 11, 34, 5); ctx.fill(); ctx.stroke();
  // Pivot bolt
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(2, -4, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawMiniTicket(ctx, x, y, tilt = -0.12) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.roundRect(-48, -28, 96, 56, 6);
  strokeFill(ctx, '#fef3c7', 5.5);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-40, -20, 80, 40);
  ctx.fillStyle = '#b91c1c';
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Kanit", sans-serif';
  ctx.fillText('ปี้รถไฟ', 0, 6);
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
  constructor({ outfit = {}, height = 1.72, maxYaw = 0.42 } = {}) {
    this.outfit = {
      skin: '#ffffff',
      skinShadow: '#d8e0eb',
      shirt: '#2563eb',
      shirtShade: '#1d4ed8',
      pattern: 'none',
      vestColor: '#1e293b',
      sashColor: null,
      collar: '#ffffff',
      hair: '#1c1817',
      hairStyle: 'tuft',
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

    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      emissiveMap: this.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.56,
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

  _drawBackHairLayer(ctx, o, hx, hy, rx, ry) {
    // Drawn behind white head so long female hair frames the face naturally
    if (o.hairStyle === 'femaleLong') {
      ctx.beginPath();
      ctx.ellipse(hx, hy + 26, rx + 14, ry + 36, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.hair || '#1c1817', 7);
    } else if (o.hairStyle === 'femaleBun') {
      ctx.beginPath();
      ctx.arc(hx + 58, hy - 58, 30, 0, Math.PI * 2);
      strokeFill(ctx, o.hair || '#1c1817', 6.5);
    } else if (o.hairStyle === 'grannyBun') {
      ctx.beginPath();
      ctx.arc(hx, hy - ry - 12, 30, 0, Math.PI * 2);
      strokeFill(ctx, '#94a3b8', 6.5);
    }
  }

  _drawHeadwear(ctx, o, hx, hy, rx, ry, backView) {
    const acc = o.accessory;

    if (backView) {
      ctx.beginPath();
      ctx.ellipse(hx, hy, rx + 2, ry + 2, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.hair || '#1c1817', 7);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(hx, hy, rx * 0.72, Math.PI * 1.12, Math.PI * 1.46);
      ctx.stroke();
      ctx.restore();
    } else {
      // Front bangs / hair tuft
      if (o.hairStyle === 'femaleLong' || o.hairStyle === 'femaleBun') {
        ctx.beginPath();
        ctx.arc(hx, hy - 8, rx + 4, Math.PI * 1.04, Math.PI * 1.96);
        ctx.quadraticCurveTo(hx + 28, hy - 44, hx, hy - 34);
        ctx.quadraticCurveTo(hx - 28, hy - 44, hx - rx - 2, hy - 14);
        ctx.closePath();
        strokeFill(ctx, o.hair || '#1c1817', 6.5);
        // Cute pink hairpin bow (when not wearing conductor cap)
        if (acc === 'none') {
          ctx.beginPath();
          ctx.ellipse(hx + 56, hy - 52, 16, 10, 0.35, 0, Math.PI * 2);
          strokeFill(ctx, '#f472b6', 4.5);
        }
      } else if (o.hairStyle === 'grannyBun') {
        ctx.beginPath();
        ctx.arc(hx, hy - 8, rx + 4, Math.PI * 1.04, Math.PI * 1.96);
        ctx.quadraticCurveTo(hx, hy - 36, hx - rx - 2, hy - 14);
        ctx.closePath();
        strokeFill(ctx, '#94a3b8', 6.5);
      } else if (o.hairStyle === 'tuft' && acc === 'none') {
        // Minimal cute hair cowlick tuft on top of white head
        ctx.beginPath();
        ctx.moveTo(hx - 18, hy - ry + 4);
        ctx.quadraticCurveTo(hx - 6, hy - ry - 24, hx + 16, hy - ry - 12);
        ctx.quadraticCurveTo(hx + 26, hy - ry - 26, hx + 32, hy - ry + 6);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    if (acc === 'curlers') {
      // Classic Thai Grandma Hair Curlers + Round Reading Glasses!
      const cols = ['#f472b6', '#38bdf8', '#f472b6'];
      const pos = [[-46, -ry - 4, -0.32], [0, -ry - 14, 0], [46, -ry - 4, 0.32]];
      pos.forEach(([cx, cy, rot], idx) => {
        ctx.save();
        ctx.translate(hx + cx, hy + cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.roundRect(-20, -13, 40, 26, 9);
        strokeFill(ctx, cols[idx], 5);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-10, 10); ctx.moveTo(10, -10); ctx.lineTo(10, 10); ctx.stroke();
        ctx.restore();
      });
      if (!backView) {
        // Round granny spectacles
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(hx - 24, hy - 2, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx + 24, hy - 2, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 6, hy - 2); ctx.lineTo(hx + 6, hy - 2); ctx.stroke();
      }
    } else if (acc === 'conductorCap' || acc === 'officerCap') {
      // Crisp Official Thai Railway Conductor / Officer Cap with Gold Wing Badge!
      ctx.save();
      ctx.translate(hx, hy - ry * 0.58);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.04, 6);
      ctx.quadraticCurveTo(-rx * 1.14, -48, 0, -56);
      ctx.quadraticCurveTo(rx * 1.14, -48, rx * 1.04, 6);
      ctx.closePath();
      strokeFill(ctx, '#1e3a5f', 6.5);
      // Gold stripe band
      ctx.beginPath(); ctx.roundRect(-rx * 1.0, -4, rx * 2.0, 15, 5);
      strokeFill(ctx, '#0f172a', 5.5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-rx * 0.96, 1, rx * 1.92, 4);
      if (!backView) {
        ctx.beginPath(); ctx.ellipse(0, 11, rx * 0.92, 12, 0, 0, Math.PI);
        strokeFill(ctx, '#0f172a', 5.5);
        // Railway emblem crest
        ctx.beginPath(); ctx.arc(0, -26, 12, 0, Math.PI * 2);
        strokeFill(ctx, '#facc15', 4.5);
      }
      ctx.restore();
    } else if (acc === 'ngob' || acc === 'strawHat') {
      ctx.save();
      ctx.translate(hx, hy - ry * 0.66);
      ctx.beginPath(); ctx.ellipse(0, 14, rx * 1.54, 24, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#b8863c', 6.5);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.52, 12);
      ctx.quadraticCurveTo(-rx * 0.56, -54, 0, -68);
      ctx.quadraticCurveTo(rx * 0.56, -54, rx * 1.52, 12);
      ctx.quadraticCurveTo(0, 28, -rx * 1.52, 12);
      ctx.closePath();
      strokeFill(ctx, '#ebbf5e', 6.5);
      ctx.restore();
    }
  }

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
    } else if (expr === 'cry' || expr === 'plead') {
      // Cute pleading watery eyes (>< or glossy teary eyes!)
      if (expr === 'cry') {
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(exL - 12, eyeY - 9); ctx.lineTo(exL + 6, eyeY); ctx.lineTo(exL - 12, eyeY + 9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR + 12, eyeY - 9); ctx.lineTo(exR - 6, eyeY); ctx.lineTo(exR + 12, eyeY + 9); ctx.stroke();
      } else {
        for (const ex of [exL, exR]) {
          ctx.beginPath(); ctx.arc(ex, eyeY, 13, 0, Math.PI * 2);
          strokeFill(ctx, INK, 4);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex - 4, eyeY - 4, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + 4, eyeY + 4, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        // Puppy-dog pleading eyebrows
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(exL - 14, eyeY - 14); ctx.lineTo(exL + 10, eyeY - 22); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 10, eyeY - 22); ctx.lineTo(exR + 14, eyeY - 14); ctx.stroke();
      }
    } else if (expr === 'laugh' || expr === 'sparkle' || expr === 'giggle') {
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
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.ellipse(ex + lx * 0.15, eyeY + ly * 0.15, 5.5, 7.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
      }
      if (expr === 'focused' || expr === 'furious' || expr === 'angry') {
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(exL - 14, eyeY - 16); ctx.lineTo(exL + 12, eyeY - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 12, eyeY - 8); ctx.lineTo(exR + 14, eyeY - 16); ctx.stroke();
      } else if (expr === 'deadpan' || expr === 'smug') {
        ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(exL - 13, eyeY - 9); ctx.lineTo(exL + 13, eyeY - 9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR - 13, eyeY - 9); ctx.lineTo(exR + 13, eyeY - 9); ctx.stroke();
      }
    }

    // --- MOUTH ---
    const my = hy + 30;
    ctx.lineWidth = 5.5;
    if (expr === 'grit') {
      ctx.beginPath();
      ctx.roundRect(hx - 24, my - 10, 48, 22, 9);
      strokeFill(ctx, '#ffffff', 5);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx - 22, my + 1); ctx.lineTo(hx + 22, my + 1);
      for (const tx of [-10, 0, 10]) { ctx.moveTo(hx + tx, my - 9); ctx.lineTo(hx + tx, my + 11); }
      ctx.stroke();
    } else if (expr === 'shock' || expr === 'panic' || expr === 'angry' || expr === 'cry') {
      const r = 11 + mouthOpen * 8;
      ctx.beginPath(); ctx.ellipse(hx, my + 4, r * 0.9, r, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#4a141c', 5);
    } else if (expr === 'laugh') {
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
    } else if (mouthOpen > 0.25) {
      ctx.beginPath(); ctx.ellipse(hx, my + 2, 12, 6 + mouthOpen * 9, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#4a141c', 5);
    } else if (expr === 'plead') {
      ctx.beginPath(); ctx.moveTo(hx - 14, my + 8); ctx.quadraticCurveTo(hx, my - 4, hx + 14, my + 8); ctx.stroke();
    } else if (expr === 'smug' || expr === 'sparkle' || expr === 'giggle') {
      ctx.beginPath(); ctx.moveTo(hx - 14, my - 2); ctx.quadraticCurveTo(hx, my + 12, hx + 16, my - 3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(hx - 11, my + 2); ctx.lineTo(hx + 11, my + 2); ctx.stroke();
    }
  }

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
    ctx.fillStyle = o.shirtShade || 'rgba(0,0,0,0.20)';
    ctx.fillRect(cx + 16, ty - 95, 55, 200);

    if (!backView) {
      if (o.pattern === 'vest' || o.pattern === 'conductor') {
        ctx.fillStyle = o.vestColor || '#1e3a5f';
        ctx.fillRect(cx - 58, ty - 80, 38, 175);
        ctx.fillRect(cx + 20, ty - 80, 38, 175);
        ctx.beginPath();
        ctx.moveTo(cx - 18, ty - 78); ctx.lineTo(cx, ty - 38); ctx.lineTo(cx + 18, ty - 78);
        ctx.closePath();
        strokeFill(ctx, o.collar || '#ffffff', 4.5);
        // Red necktie + gold buttons for conductor uniform!
        if (o.pattern === 'conductor') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(cx - 6, ty - 52); ctx.lineTo(cx + 6, ty - 52); ctx.lineTo(cx + 8, ty + 18); ctx.lineTo(cx, ty + 30); ctx.lineTo(cx - 8, ty + 18); ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = o.accentColor || '#facc15';
        for (const by of [-14, 16, 46]) {
          ctx.beginPath(); ctx.arc(cx - 22, ty + by, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 22, ty + by, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (o.pattern === 'floral') {
        // Cute grandma house blouse polka/flower dots
        ctx.fillStyle = '#fde047';
        for (const [fx, fy] of [[-24, -40], [18, -32], [-18, 6], [22, 18], [-8, 48], [26, 54]]) {
          ctx.beginPath(); ctx.arc(cx + fx, ty + fy, 6.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (o.pattern === 'hoodie') {
        // Casual hoodie drawstrings
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(cx - 12, ty - 72); ctx.lineTo(cx - 14, ty - 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 12, ty - 72); ctx.lineTo(cx + 14, ty - 20); ctx.stroke();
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

    // --- HORIZONTAL BUNK LYING / NAP POSE ---
    if (pose === 'nap' || pose === 'lieAwake') {
      const shake = pose === 'lieAwake' ? Math.sin(phase * 1.9) * 6 : Math.sin(phase * 0.45) * 4;
      ctx.save();
      ctx.translate(256 + shake, 560);
      ctx.rotate(-Math.PI * 0.45);
      ctx.scale(0.84, 0.84);

      drawStick(ctx, -20, 72, -46, 140, -24, 198, 10.5);
      drawStick(ctx,  20, 72,  46, 134,  18, 192, 10.5);
      drawDarkFoot(ctx, -24, 200, 1);
      drawDarkFoot(ctx,  20, 194, 1);

      this._drawTorso(ctx, o, 0, 0, false);

      const hx = 0, hy = -152, rx = 88, ry = 76;
      this._drawBackHairLayer(ctx, o, hx, hy, rx, ry);
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
      strokeFill(ctx, o.skin, 7);
      this._drawFace(ctx, hx, hy, pose === 'lieAwake' ? expr : 'sleep', eyeLook, pose === 'lieAwake' ? blink : 1, mouthOpen);
      this._drawHeadwear(ctx, o, hx, hy, rx, ry, false);
      ctx.restore();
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
    const bodyLean = isRun ? 0.14 : pose === 'beg' ? 0.12 : pose === 'cryStand' ? 0.08 : 0;

    if (clipBottom <= 0.05) {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
      ctx.beginPath(); ctx.ellipse(cx, footY + 10, 74, 16, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.translate(cx, footY);
    ctx.scale(facing * (o.scaleX || 1), o.scaleY || 1);

    const torsoY = -222 + bob;
    const hipY = torsoY + 76;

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

    // Back arm
    if (pose === 'point' || pose === 'laughTease' || pose === 'scold') {
      const w = Math.sin(phase * 0.9) * 8;
      drawStick(ctx, 38, shY, 102, shY - 22, 138, shY - 58 + w, 10);
      drawDarkHand(ctx, 138, shY - 58 + w, 'pointUp', 0.85);
    } else if (pose === 'punchTicket') {
      drawStick(ctx, 38, shY, 96, shY - 24, 128, shY - 56, 10);
      drawTicketPuncher(ctx, 134, shY - 72);
      drawDarkHand(ctx, 128, shY - 56, 'dot');
    } else if (pose === 'panic' || pose === 'panicRun') {
      const flail = Math.sin(phase * 1.3) * 20;
      drawStick(ctx, 40, shY, 108, shY - 28, 122, shY - 94 + flail, 10);
      drawDarkHand(ctx, 122, shY - 94 + flail, 'open', 0.25);
    } else if (pose === 'cryStand') {
      // Holding tiny standing ticket weakly in right hand!
      drawStick(ctx, 38, shY, 82, shY + 14, 108, shY - 8, 10);
      drawMiniTicket(ctx, 128, shY - 18, 0.14);
      drawDarkHand(ctx, 108, shY - 8, 'dot');
    } else if (pose === 'holdManual') {
      drawStick(ctx, 38, shY, 94, shY - 12, 116, shY - 56, 10);
    } else if (pose === 'beg') {
      drawStick(ctx, 38, shY, 62, shY + 26, 8, shY - 12, 10);
    } else if (pose === 'giggle') {
      drawStick(ctx, 38, shY, 72, shY + 8, 14, -112, 10);
    } else if (pose === 'peek') {
      drawStick(ctx, 38, shY, 72, shY - 12, 92, shY - 24, 10);
      drawDarkHand(ctx, 92, shY - 24, 'open', 0.4);
    } else {
      drawStick(ctx, 38, shY, 64, shY + 42, 56, shY + 84, 10);
      drawDarkHand(ctx, 56, shY + 84, 'dot');
    }

    // Torso
    this._drawTorso(ctx, o, 0, 0, backView);

    // Head
    const headTilt = Math.sin(phase * 0.45) * 0.04 + (expr === 'cry' ? 0.08 : 0);
    ctx.save();
    ctx.translate(0, -152);
    ctx.rotate(headTilt);

    const rx = 92, ry = 78;
    if (!backView) this._drawBackHairLayer(ctx, o, 0, 0, rx, ry);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    strokeFill(ctx, o.skin, 7);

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

    // Animated comic waterfall tears!
    if (tears || expr === 'cry') {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      const tOff = (phase * 14) % 28;
      for (const sx of [-24, 24]) {
        ctx.beginPath();
        ctx.roundRect(sx - 6, 8, 12, 52 + Math.sin(phase * 0.9) * 8, 6);
        ctx.fill(); ctx.stroke();
        // Flying tear drop splashes
        ctx.beginPath();
        ctx.arc(sx + (sx < 0 ? -16 : 16), 24 + tOff, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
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

    // Front arm (drawn over torso/face for expressive gestures!)
    if (pose === 'beg') {
      // Classic Thai praying/pleading palms pressed together in front of chest!
      drawStick(ctx, -38, shY, -62, shY + 26, -8, shY - 12, 10);
      ctx.save();
      ctx.translate(0, shY - 18);
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(14, 10); ctx.lineTo(-14, 10); ctx.closePath();
      strokeFill(ctx, INK, 4);
      ctx.restore();
    } else if (pose === 'shush') {
      // Index finger held upright right over mouth ("อย่าขอเสียงดัง!")
      drawStick(ctx, -38, shY, -74, shY + 14, -4, -108, 10);
      drawDarkHand(ctx, -4, -108, 'pointUp', 0.04);
    } else if (pose === 'giggle') {
      // Cute hand covering mouth giggling!
      drawDarkHand(ctx, 14, -112, 'dot');
      drawStick(ctx, -38, shY, -66, shY + 34, -52, shY + 72, 10);
      drawDarkHand(ctx, -52, shY + 72, 'dot');
    } else if (pose === 'punchTicket') {
      // Confident hip hand while holding puncher in other hand!
      drawStick(ctx, -38, shY, -90, shY + 24, -52, shY + 62, 10);
      drawDarkHand(ctx, -52, shY + 62, 'dot');
    } else if (pose === 'cross') {
      // Stubborn crossed arms ("บ่ให้!")
      drawStick(ctx, -38, shY, -62, shY + 36, 36, shY + 28, 10);
      drawStick(ctx,  38, shY,  62, shY + 36, -36, shY + 38, 10);
      drawDarkHand(ctx, 36, shY + 28, 'dot');
      drawDarkHand(ctx, -36, shY + 38, 'dot');
    } else if (pose === 'panic' || pose === 'panicRun') {
      const flail = Math.cos(phase * 1.3) * 18;
      drawStick(ctx, -40, shY, -104, shY - 26, -118, shY - 90 + flail, 10);
      drawDarkHand(ctx, -118, shY - 90 + flail, 'open', -0.25);
    } else if (pose === 'scold' || pose === 'hip') {
      drawStick(ctx, -38, shY, -90, shY + 26, -50, shY + 62, 10);
      drawDarkHand(ctx, -50, shY + 62, 'dot');
    } else if (pose === 'holdManual') {
      drawManualBooklet(ctx, 130, shY - 66, -0.05);
      drawDarkHand(ctx, 112, shY - 44, 'dot');
      drawStick(ctx, -38, shY, -64, shY + 42, -54, shY + 84, 10);
      drawDarkHand(ctx, -54, shY + 84, 'dot');
    } else if (pose === 'peek') {
      drawStick(ctx, -38, shY, -72, shY - 12, -92, shY - 24, 10);
      drawDarkHand(ctx, -92, shY - 24, 'open', -0.4);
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
