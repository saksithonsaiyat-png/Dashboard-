import * as THREE from 'three';
import { radial } from './paint.js';

export const PLUM_INK = '#231726';

const CANVAS_W = 1200;
const CANVAS_H = 2000;
const LOGIC_W = 600;
const LOGIC_H = 1000;
const FOOT_Y = 975;

let sharedBlobTexture = null;
function getContactBlobTexture() {
  if (!sharedBlobTexture) {
    sharedBlobTexture = radial({ size: 256, color: '20, 14, 28', innerAlpha: 0.56, midAlpha: 0.22 });
  }
  return sharedBlobTexture;
}

const DEFAULT_OUTFIT = {
  skin: '#f9d4b4',
  skinShadow: '#e2ae88',
  cheek: '#ff8da1',
  shirt: '#4f7cff',
  shirtShade: '#3458c7',
  pattern: 'none', // 'none' | 'plaid' | 'vest' | 'apron' | 'stripe' | 'uniform'
  patternColor: 'rgba(255,255,255,0.24)',
  vestColor: '#1e293b',
  pants: '#2f354d',
  shoes: '#1f1b28',
  hair: '#2b1c2d',
  hairStyle: 'tuft', // 'tuft' | 'bob' | 'bun' | 'parted' | 'elder' | 'bald'
  collar: '#ffffff',
  accessory: 'none', // 'none' | 'glasses' | 'tie' | 'cap' | 'strawHat' | 'helmet' | 'scarf'
  accentColor: '#ffca4b',
  rimColor: 'rgba(255, 246, 224, 0.38)',
  phoneColor: '#1f2937',
  screenColor: '#7dd3fc',
  scaleX: 1,
  scaleY: 1,
};

function mergeOutfit(outfit = {}) {
  return { ...DEFAULT_OUTFIT, ...outfit };
}

function traceTorso(ctx, bx, sy, hy) {
  ctx.beginPath();
  ctx.moveTo(bx, sy - 52);
  ctx.bezierCurveTo(bx + 102, sy - 42, bx + 112, hy - 34, bx + 84, hy + 18);
  ctx.quadraticCurveTo(bx, hy + 40, bx - 84, hy + 18);
  ctx.bezierCurveTo(bx - 112, hy - 34, bx - 102, sy - 42, bx, sy - 52);
  ctx.closePath();
}

function traceHead(ctx, bx, hy) {
  ctx.beginPath();
  ctx.moveTo(bx, hy - 116);
  ctx.bezierCurveTo(bx + 112, hy - 116, bx + 118, hy + 14, bx + 92, hy + 80);
  ctx.bezierCurveTo(bx + 66, hy + 124, bx - 66, hy + 124, bx - 92, hy + 80);
  ctx.bezierCurveTo(bx - 118, hy + 14, bx - 112, hy - 116, bx, hy - 116);
  ctx.closePath();
}

function drawArm(ctx, side, sx, sy, pose, o, opts) {
  const dir = side === 'L' ? -1 : 1;
  const phase = opts.phase || 0;
  const sway = opts.sway || 0;
  const walkArm = side === 'L' ? (opts.armL || 0) : (opts.armR || 0);

  let ex = sx + dir * 34, ey = sy + 88;
  let hx = sx + dir * 48, hy = sy + 180;
  let handStyle = 'open';

  switch (pose) {
    case 'hang': {
      const sw = walkArm * 54 + sway * 7;
      ex = sx + dir * 30 + sw * 0.45; ey = sy + 88;
      hx = sx + dir * 38 + sw; hy = sy + 180 - Math.abs(sw) * 0.14;
      break;
    }
    case 'run': {
      const swing = Math.sin(phase * 1.45 + (side === 'L' ? 0 : Math.PI)) * 96;
      ex = sx + dir * 42 + swing * 0.65; ey = sy + 64 - Math.abs(swing) * 0.18;
      hx = sx + dir * 64 + swing; hy = sy + 24 - swing * 0.35;
      handStyle = 'fist';
      break;
    }
    case 'drive': {
      const steer = Math.sin(phase * 0.5) * 14;
      ex = sx + dir * 62; ey = sy + 52;
      hx = sx + dir * 136; hy = sy + 10 + (side === 'L' ? steer : -steer);
      handStyle = 'fist';
      break;
    }
    case 'dig': {
      const stroke = Math.sin(phase * 0.85);
      ex = sx + dir * 56 + stroke * 28; ey = sy + 72 + stroke * 18;
      hx = 352 + stroke * 42; hy = sy + 108 + stroke * 42;
      handStyle = side === 'R' ? 'shovel' : 'fist';
      break;
    }
    case 'chop': {
      const swing = Math.sin(phase * 0.95);
      ex = sx + dir * 74; ey = sy - 10 + swing * 48;
      hx = sx + dir * 124; hy = sy - 76 + swing * 112;
      handStyle = side === 'R' ? 'axe' : 'fist';
      break;
    }
    case 'sneak': {
      ex = sx + dir * 66; ey = sy + 42;
      hx = sx + dir * 118; hy = sy + 68 + Math.sin(phase * 0.8) * 10;
      break;
    }
    case 'grab': {
      ex = sx + dir * 84; ey = sy + 16;
      hx = sx + dir * 168; hy = sy + 4 + Math.sin(phase * 0.5) * 8;
      break;
    }
    case 'point': {
      if (side === 'R' || opts.bothArms) {
        ex = sx + dir * 88; ey = sy + 18;
        hx = sx + dir * 184; hy = sy - 20 + Math.sin(phase * 0.35) * 6;
        handStyle = 'point';
      }
      break;
    }
    case 'wave': {
      if (side === 'R' || opts.bothArms) {
        const w = Math.sin(phase * 0.65) * 34;
        ex = sx + dir * 88; ey = sy - 30;
        hx = sx + dir * 134 + w; hy = sy - 142 + Math.abs(w) * 0.18;
      }
      break;
    }
    case 'think': {
      if (side === 'R') { ex = sx + 72; ey = sy + 68; hx = 312; hy = sy - 38 + Math.sin(phase * 0.18) * 3; }
      else { ex = sx - 42; ey = sy + 76; hx = 322; hy = sy + 78; }
      break;
    }
    case 'panic': {
      const j = Math.sin(phase * 1.45 + (side === 'L' ? 0 : 1.7)) * 7;
      ex = sx + dir * 112; ey = sy - 12 + j;
      hx = 300 + dir * 92 + j * 0.5; hy = sy - 124 + j * 0.6;
      break;
    }
    case 'holdPhone': {
      if (side === 'R') { ex = sx + 58; ey = sy + 86; hx = 354; hy = sy + 22 + Math.sin(phase * 0.15) * 3; handStyle = 'phone'; }
      break;
    }
    case 'holdBlueprint': {
      if (side === 'R') { ex = sx + 66; ey = sy + 74; hx = 372; hy = sy + 16 + Math.sin(phase * 0.16) * 4; handStyle = 'blueprint'; }
      break;
    }
    case 'holdTool': {
      if (side === 'R') { ex = sx + 74; ey = sy + 32; hx = sx + 124; hy = sy - 46 + Math.sin(phase * 0.45) * 9; handStyle = 'wrench'; }
      break;
    }
    case 'turnWheel': {
      const r = Math.sin(phase * 0.55) * 28;
      ex = sx + dir * 74; ey = sy + 36 + r * 0.4;
      hx = sx + dir * 126; hy = sy + 20 + (side === 'L' ? r : -r);
      handStyle = 'fist';
      break;
    }
    case 'laughHold': {
      const shake = Math.sin(phase * 0.85) * 8;
      ex = sx + dir * 72; ey = sy + 78 + shake;
      hx = 300 + dir * 24; hy = sy + 114 + shake;
      break;
    }
    case 'cheer': {
      const b = Math.sin(phase * 0.55) * 14;
      ex = sx + dir * 86; ey = sy - 44;
      hx = sx + dir * 122; hy = sy - 172 + b;
      handStyle = 'fist';
      break;
    }
    case 'cross': {
      ex = sx + dir * 60; ey = sy + 74;
      hx = 300 - dir * 52; hy = sy + (side === 'L' ? 66 : 80);
      break;
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Arm outline + skin fill
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke();
  ctx.strokeStyle = o.skin; ctx.lineWidth = 22; ctx.stroke();

  // Upper sleeve
  const mx = 0.25 * sx + 0.5 * ex + 0.25 * hx;
  const my = 0.25 * sy + 0.5 * ey + 0.25 * hy;
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 40;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5, mx, my); ctx.stroke();
  ctx.strokeStyle = o.shirt; ctx.lineWidth = 28; ctx.stroke();

  // Hand & Action Prop
  if (handStyle === 'phone') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.18);
    ctx.fillStyle = o.phoneColor; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-24, -46, 48, 86, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.screenColor; ctx.beginPath(); ctx.roundRect(-18, -36, 36, 66, 5); ctx.fill();
    ctx.fillStyle = o.skin; ctx.beginPath(); ctx.ellipse(18, 6, 12, 9, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'blueprint') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.16);
    ctx.fillStyle = '#1d4ed8'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-42, -52, 84, 96, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(-30, -38, 60, 68);
    ctx.restore();
  } else if (handStyle === 'wrench') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.55);
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-9, -76, 18, 92, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -82, 20, 0.35 * Math.PI, 2.15 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.skin; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'axe') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.35 + Math.sin(phase * 0.95) * 0.65);
    ctx.fillStyle = '#8b5e3c'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-8, -110, 16, 130, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.moveTo(8, -108); ctx.quadraticCurveTo(58, -98, 52, -56); ctx.lineTo(8, -68); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.skin; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'shovel') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.45);
    ctx.fillStyle = '#8b5e3c'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-7, -50, 14, 155, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.moveTo(-24, 96); ctx.lineTo(24, 96); ctx.lineTo(18, 142); ctx.lineTo(0, 158); ctx.lineTo(-18, 142); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.skin; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'point') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - ey, hx - ex));
    ctx.fillStyle = o.skin; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(4, -8, 28, 12, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'fist') {
    ctx.fillStyle = o.skin; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(hx, hy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = o.skin; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.ellipse(hx, hy, 17, 14, dir * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawLeg(ctx, side, hipX, hipY, swing, lift, o) {
  const dir = side === 'L' ? -1 : 1;
  const footX = hipX + dir * 10 + swing * 66;
  const footY = FOOT_Y - 14 - Math.max(0, lift) * 42;
  const kneeX = (hipX + footX) * 0.5 + swing * 24 + dir * 6;
  const kneeY = (hipY + footY) * 0.5 - Math.abs(swing) * 14;

  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 38;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.quadraticCurveTo(kneeX, kneeY, footX, footY); ctx.stroke();
  ctx.strokeStyle = o.pants; ctx.lineWidth = 26; ctx.stroke();

  ctx.fillStyle = o.shoes; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(footX + dir * 12, footY + 3, 30, 14, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(footX + dir * 12 + 30, footY + 11);
  ctx.lineTo(footX + dir * 12 - 30, footY + 11);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(footX + dir * 12 - 24, footY + 8); ctx.lineTo(footX + dir * 12 + 24, footY + 8); ctx.stroke();
  ctx.restore();
}

function drawHair(ctx, headX, headY, o) {
  if (o.hairStyle === 'bald') return;
  ctx.save();
  ctx.fillStyle = o.hair; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (o.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.moveTo(headX - 106, headY + 18);
    ctx.quadraticCurveTo(headX - 116, headY - 120, headX, headY - 124);
    ctx.quadraticCurveTo(headX + 116, headY - 120, headX + 106, headY + 18);
    ctx.quadraticCurveTo(headX + 84, headY - 34, headX + 46, headY - 62);
    ctx.quadraticCurveTo(headX, headY - 46, headX - 54, headY - 62);
    ctx.quadraticCurveTo(headX - 86, headY - 32, headX - 106, headY + 18);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (o.hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(headX, headY - 138, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(headX - 96, headY - 44);
    ctx.quadraticCurveTo(headX - 90, headY - 124, headX, headY - 120);
    ctx.quadraticCurveTo(headX + 90, headY - 124, headX + 96, headY - 44);
    ctx.quadraticCurveTo(headX + 20, headY - 76, headX - 96, headY - 44);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (o.hairStyle === 'parted') {
    ctx.beginPath();
    ctx.moveTo(headX - 96, headY - 42);
    ctx.quadraticCurveTo(headX - 94, headY - 126, headX + 6, headY - 122);
    ctx.quadraticCurveTo(headX + 102, headY - 120, headX + 96, headY - 40);
    ctx.quadraticCurveTo(headX + 42, headY - 84, headX - 18, headY - 62);
    ctx.quadraticCurveTo(headX - 56, headY - 80, headX - 96, headY - 42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (o.hairStyle === 'elder') {
    ctx.beginPath(); ctx.arc(headX - 92, headY - 38, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(headX + 92, headY - 38, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(headX - 88, headY - 60);
    ctx.quadraticCurveTo(headX - 84, headY - 122, headX - 18, headY - 118);
    ctx.quadraticCurveTo(headX - 6, headY - 152, headX + 26, headY - 134);
    ctx.quadraticCurveTo(headX + 18, headY - 118, headX + 38, headY - 116);
    ctx.quadraticCurveTo(headX + 92, headY - 114, headX + 90, headY - 56);
    ctx.quadraticCurveTo(headX + 10, headY - 84, headX - 88, headY - 60);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawFace(ctx, fx, fy, o, opts) {
  const expr = opts.expr || 'normal';
  const blink = Math.max(0, Math.min(1, opts.blink || 0));
  const mouthOpen = Math.max(0, Math.min(1, opts.mouthOpen || 0));
  const phase = opts.phase || 0;
  const lookX = (opts.eyeLook?.[0] || 0) * 6;
  const lookY = (opts.eyeLook?.[1] || 0) * 4;

  const eyeLX = fx - 38, eyeRX = fx + 38, eyeY = fy - 12;

  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Soft cheeks
  ctx.fillStyle = o.cheek;
  ctx.globalAlpha = expr === 'blush' ? 0.65 : expr === 'laugh' ? 0.45 : expr === 'furious' ? 0.55 : 0.24;
  ctx.beginPath();
  ctx.ellipse(fx - 58, fy + 16, 17, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 58, fy + 16, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Eyes
  const drawClosedArcEye = (ex, ey, happy = false) => {
    ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (happy) ctx.arc(ex, ey + 6, 17, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(ex, ey - 4, 15, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  };

  if (expr === 'laugh') {
    drawClosedArcEye(eyeLX, eyeY, true);
    drawClosedArcEye(eyeRX, eyeY, true);
  } else if (blink > 0.65 || expr === 'sick') {
    drawClosedArcEye(eyeLX, eyeY, false);
    drawClosedArcEye(eyeRX, eyeY, false);
  } else {
    const sy = 1 - blink * 0.85;
    for (const ex of [eyeLX, eyeRX]) {
      ctx.save();
      ctx.translate(ex, eyeY);
      ctx.scale(1, sy);
      if (expr === 'shock' || expr === 'sweatBurst') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PLUM_INK; ctx.beginPath(); ctx.arc(lookX * 0.5, lookY * 0.5, 5, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'fireEyes') {
        ctx.fillStyle = '#ff3b30'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, 17, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath(); ctx.arc(0, 2, 9, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'sparkle') {
        ctx.fillStyle = PLUM_INK; ctx.beginPath(); ctx.ellipse(0, 0, 16, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = p % 2 === 0 ? 10 : 4, a = (p * Math.PI) / 4;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r - 2);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r - 2);
        }
        ctx.closePath(); ctx.fill();
      } else if (expr === 'smug' || expr === 'tired' || expr === 'deadpan') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.arc(0, 2, 15, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PLUM_INK; ctx.beginPath(); ctx.arc(lookX * 0.6, 6, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-17, 1); ctx.lineTo(17, 1); ctx.stroke();
      } else {
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath(); ctx.ellipse(lookX, lookY, 11, 14.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(lookX - 3.5, lookY - 5, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Eyebrows
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
  if (expr === 'angry' || expr === 'furious' || expr === 'focused' || expr === 'fireEyes') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 18, eyeY - 28); ctx.lineTo(eyeLX + 18, eyeY - 12);
    ctx.moveTo(eyeRX + 18, eyeY - 28); ctx.lineTo(eyeRX - 18, eyeY - 12);
    ctx.stroke();
  } else if (expr === 'sweat' || expr === 'sweatBurst' || expr === 'tired') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 16, eyeY - 18); ctx.lineTo(eyeLX + 14, eyeY - 28);
    ctx.moveTo(eyeRX + 16, eyeY - 18); ctx.lineTo(eyeRX - 14, eyeY - 28);
    ctx.stroke();
  } else if (expr === 'deadpan') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 16, eyeY - 22); ctx.lineTo(eyeLX + 16, eyeY - 22);
    ctx.moveTo(eyeRX - 16, eyeY - 22); ctx.lineTo(eyeRX + 16, eyeY - 22);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 14, eyeY - 26); ctx.quadraticCurveTo(eyeLX, eyeY - 31, eyeLX + 14, eyeY - 26);
    ctx.moveTo(eyeRX - 14, eyeY - 26); ctx.quadraticCurveTo(eyeRX, eyeY - 31, eyeRX + 14, eyeY - 26);
    ctx.stroke();
  }

  // Anime anger vein mark for furious
  if (expr === 'furious') {
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
    const vx = fx + 62, vy = fy - 58;
    ctx.beginPath();
    ctx.moveTo(vx - 12, vy - 4); ctx.quadraticCurveTo(vx - 4, vy - 4, vx - 4, vy - 12);
    ctx.moveTo(vx + 12, vy - 4); ctx.quadraticCurveTo(vx + 4, vy - 4, vx + 4, vy - 12);
    ctx.moveTo(vx - 12, vy + 4); ctx.quadraticCurveTo(vx - 4, vy + 4, vx - 4, vy + 12);
    ctx.moveTo(vx + 12, vy + 4); ctx.quadraticCurveTo(vx + 4, vy + 4, vx + 4, vy + 12);
    ctx.stroke();
  }

  // Sweat drops (single or flying burst)
  if (expr === 'sweat' || expr === 'tired' || expr === 'sweatBurst') {
    const drops = expr === 'sweatBurst'
      ? [[fx + 86, fy - 54, 1], [fx - 86, fy - 42, -1], [fx + 96, fy - 18, 1]]
      : [[fx + 82, fy - 48, 1]];
    for (const [dx0, dy0, sgn] of drops) {
      const dy = dy0 + Math.sin(phase * 0.4 + sgn) * 6;
      ctx.fillStyle = '#7dd3fc'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(dx0, dy - 18); ctx.quadraticCurveTo(dx0 + 13, dy + 4, dx0, dy + 13); ctx.quadraticCurveTo(dx0 - 13, dy + 4, dx0, dy - 18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Mouth + Lip-Sync
  const my = fy + 34;
  if (expr === 'furious') {
    // Clenched gritty teeth
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.roundRect(fx - 26, my - 10, 52, 22, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx - 26, my + 1); ctx.lineTo(fx + 26, my + 1); ctx.stroke();
  } else {
    const open = expr === 'laugh' ? Math.max(0.68, mouthOpen) : (expr === 'shock' || expr === 'sweatBurst') ? Math.max(0.55, mouthOpen) : mouthOpen;
    if (open > 0.08) {
      const mw = (expr === 'shock' || expr === 'sweatBurst') ? 18 + open * 12 : 22 + open * 16;
      const mh = 10 + open * 24;
      ctx.fillStyle = '#7b2038'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      if (expr === 'shock' || expr === 'sweatBurst') ctx.ellipse(fx, my + 2, mw * 0.72, mh * 0.85, 0, 0, Math.PI * 2);
      else {
        ctx.moveTo(fx - mw, my - 4); ctx.lineTo(fx + mw, my - 4);
        ctx.quadraticCurveTo(fx + mw * 0.9, my + mh, fx, my + mh);
        ctx.quadraticCurveTo(fx - mw * 0.9, my + mh, fx - mw, my - 4);
      }
      ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#f4728a'; ctx.beginPath(); ctx.ellipse(fx, my + mh * 0.8, mw * 0.65, mh * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      if (expr === 'laugh' || open > 0.55) { ctx.fillStyle = '#ffffff'; ctx.fillRect(fx - mw, my - 6, mw * 2, 10); }
      ctx.restore();
      ctx.stroke();
    } else {
      ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6;
      ctx.beginPath();
      if (expr === 'sweat' || expr === 'tired') { ctx.moveTo(fx - 18, my + 6); ctx.quadraticCurveTo(fx, my - 4, fx + 18, my + 6); }
      else if (expr === 'focused' || expr === 'angry' || expr === 'deadpan') { ctx.moveTo(fx - 18, my + 2); ctx.lineTo(fx + 18, my + 2); }
      else { ctx.moveTo(fx - 18, my - 2); ctx.quadraticCurveTo(fx, my + 14, fx + 18, my - 2); }
      ctx.stroke();
    }
  }

  if (o.accessory === 'glasses') {
    ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5; ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(eyeLX - 25, eyeY - 21, 50, 42, 13); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(eyeRX - 25, eyeY - 21, 50, 42, 13); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(eyeLX + 25, eyeY - 2); ctx.lineTo(eyeRX - 25, eyeY - 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawBeanCharacter(ctx, outfit = {}, opts = {}) {
  const o = mergeOutfit(outfit);
  const pose = opts.pose || 'hang';
  const leftPose = opts.leftPose || pose;
  const rightPose = opts.rightPose || pose;
  const phase = opts.phase || 0;
  const breath = opts.breath ?? 0.5;
  const sway = opts.sway ?? 0;
  const bob = opts.bob ?? 0;
  const isRun = pose === 'run';
  const isSneak = pose === 'sneak';
  const tilt = (opts.tilt ?? 0) + (opts.bodyTilt ?? 0) + (isRun ? 0.14 : isSneak ? 0.18 : 0);
  const squash = opts.squash ?? 0;
  const facing = opts.facing === -1 ? -1 : 1;
  const legL = isRun ? Math.sin(phase * 1.45) * 1.15 : (opts.legL ?? 0);
  const legR = isRun ? -Math.sin(phase * 1.45) * 1.15 : (opts.legR ?? 0);
  const clipBottom = Math.max(0, Math.min(0.65, opts.clipBottom || (pose === 'drive' ? 0.34 : 0)));

  ctx.save();
  if (clipBottom > 0) {
    ctx.beginPath();
    ctx.rect(0, 0, LOGIC_W, LOGIC_H * (1 - clipBottom));
    ctx.clip();
  }
  if (facing === -1) { ctx.translate(LOGIC_W, 0); ctx.scale(-1, 1); }

  const sx = o.scaleX * (1 - squash * 0.65);
  const sy = o.scaleY * (1 + squash);
  ctx.translate(300, FOOT_Y);
  ctx.scale(sx, sy);
  ctx.translate(-300, -FOOT_Y);

  const bodyX = 300 + sway * 6;
  const runBob = isRun ? Math.abs(Math.cos(phase * 1.45)) * 18 : 0;
  const bodyBounce = -bob * 10 - breath * 4 - runBob + (isSneak ? 26 : 0);
  const hipY = 746 + bodyBounce;
  const shoulderY = 518 + bodyBounce;
  const headY = 336 + bodyBounce - breath * 2.5;

  // 1. Legs
  drawLeg(ctx, 'L', bodyX - 42, hipY, legL, Math.max(0, legL), o);
  drawLeg(ctx, 'R', bodyX + 42, hipY, legR, Math.max(0, legR), o);

  // 2. Back arm
  const backLeft = leftPose === 'hang' || leftPose === 'holdPhone' || leftPose === 'holdBlueprint' || leftPose === 'run';
  if (backLeft) drawArm(ctx, 'L', bodyX - 78, shoulderY, leftPose, o, opts);

  // 3. Torso + Head
  ctx.save();
  ctx.translate(bodyX, hipY);
  ctx.rotate(tilt + sway * 0.025);
  ctx.translate(-bodyX, -hipY);

  // Torso (always re-traced before final stroke -> zero oval bug)
  ctx.save();
  traceTorso(ctx, bodyX, shoulderY, hipY);
  ctx.fillStyle = o.shirt; ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = o.shirtShade;
  ctx.beginPath(); ctx.ellipse(bodyX - 78, (shoulderY + hipY) * 0.5 + 14, 56, 150, 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = o.rimColor;
  ctx.beginPath(); ctx.ellipse(bodyX + 94, (shoulderY + hipY) * 0.5, 22, 130, -0.1, 0, Math.PI * 2); ctx.fill();

  if (o.pattern === 'plaid') {
    ctx.strokeStyle = o.patternColor; ctx.lineWidth = 10;
    for (let x = bodyX - 100; x <= bodyX + 100; x += 36) { ctx.beginPath(); ctx.moveTo(x, shoulderY - 60); ctx.lineTo(x, hipY + 50); ctx.stroke(); }
    for (let y = shoulderY - 40; y <= hipY + 40; y += 36) { ctx.beginPath(); ctx.moveTo(bodyX - 120, y); ctx.lineTo(bodyX + 120, y); ctx.stroke(); }
  } else if (o.pattern === 'vest') {
    ctx.fillStyle = o.vestColor;
    ctx.fillRect(bodyX - 120, shoulderY - 56, 86, 300);
    ctx.fillRect(bodyX + 34, shoulderY - 56, 86, 300);
  } else if (o.pattern === 'apron') {
    ctx.fillStyle = o.accentColor; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(bodyX - 64, shoulderY + 12, 128, 220, 14); ctx.fill(); ctx.stroke();
  } else if (o.pattern === 'stripe') {
    ctx.fillStyle = o.patternColor;
    for (let y = shoulderY - 30; y <= hipY + 30; y += 34) ctx.fillRect(bodyX - 120, y, 240, 14);
  }

  ctx.fillStyle = o.collar; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bodyX - 34, shoulderY - 54); ctx.lineTo(bodyX, shoulderY - 10); ctx.lineTo(bodyX + 34, shoulderY - 54); ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (o.accessory === 'tie') {
    ctx.fillStyle = o.accentColor;
    ctx.beginPath();
    ctx.moveTo(bodyX - 10, shoulderY - 16); ctx.lineTo(bodyX + 10, shoulderY - 16);
    ctx.lineTo(bodyX + 15, shoulderY + 76); ctx.lineTo(bodyX, shoulderY + 102); ctx.lineTo(bodyX - 15, shoulderY + 76);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (o.accessory === 'scarf') {
    ctx.fillStyle = o.accentColor;
    ctx.beginPath(); ctx.roundRect(bodyX - 66, shoulderY - 58, 132, 34, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(bodyX + 18, shoulderY - 36, 32, 92, 10); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  traceTorso(ctx, bodyX, shoulderY, hipY);
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 7.5; ctx.stroke();
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(bodyX, headY + 95);
  ctx.rotate((opts.headNod || 0) + sway * 0.03);
  ctx.translate(-bodyX, -(headY + 95));

  ctx.fillStyle = o.skin; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.arc(bodyX - 100, headY + 8, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(bodyX + 100, headY + 8, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  traceHead(ctx, bodyX, headY);
  ctx.fillStyle = o.skin; ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = o.skinShadow; ctx.beginPath(); ctx.ellipse(bodyX - 88, headY + 16, 40, 126, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = o.rimColor; ctx.beginPath(); ctx.ellipse(bodyX + 94, headY + 4, 18, 108, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  traceHead(ctx, bodyX, headY);
  ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 7.5; ctx.stroke();

  drawHair(ctx, bodyX, headY, o);

  if (o.accessory === 'strawHat') {
    ctx.fillStyle = '#e6c27a'; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.ellipse(bodyX, headY - 62, 152, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(bodyX, headY - 66, 86, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.accentColor; ctx.fillRect(bodyX - 84, headY - 78, 168, 14);
  } else if (o.accessory === 'cap') {
    ctx.fillStyle = o.accentColor; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(bodyX, headY - 56, 98, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bodyX + 34, headY - 56, 84, 16, 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (o.accessory === 'helmet') {
    ctx.fillStyle = o.accentColor; ctx.strokeStyle = PLUM_INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.arc(bodyX, headY - 26, 114, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  drawFace(ctx, bodyX, headY + 8, o, opts);
  ctx.restore();
  ctx.restore();

  // 4. Front arms
  if (!backLeft) drawArm(ctx, 'L', bodyX - 78, shoulderY, leftPose, o, opts);
  drawArm(ctx, 'R', bodyX + 78, shoulderY, rightPose, o, opts);

  ctx.restore();
}

export class Card {
  constructor({ outfit = {}, height = 1.78, shadowScale = 1.0, maxYaw = null, drawer = drawBeanCharacter } = {}) {
    this.outfit = mergeOutfit(outfit);
    this.height = height;
    this.width = height * (LOGIC_W / LOGIC_H);
    this.maxYaw = maxYaw;
    this.drawer = drawer;
    this.lastKey = '';
    this._worldPos = new THREE.Vector3();

    this.canvas = document.createElement('canvas');
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.anisotropy = 4;

    const footFrac = (LOGIC_H - FOOT_Y) / LOGIC_H;
    const geo = new THREE.PlaneGeometry(this.width, this.height);
    geo.translate(0, this.height * (0.5 - footFrac), 0);

    this.material = new THREE.MeshBasicMaterial({
      map: this.texture, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, map: this.texture, alphaTest: 0.5,
    });
    this.mesh.userData.nd = true;

    const blobGeo = new THREE.PlaneGeometry(this.width * 0.78 * shadowScale, this.width * 0.42 * shadowScale);
    blobGeo.rotateX(-Math.PI / 2);
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: getContactBlobTexture(), transparent: true, depthWrite: false, opacity: 0.88, fog: true,
    });
    this.shadowMesh = new THREE.Mesh(blobGeo, this.shadowMat);
    this.shadowMesh.position.y = 0.01;
    this.shadowMesh.renderOrder = -1;
    this.shadowMesh.userData.nd = true;

    this.group = new THREE.Group();
    this.group.userData.nd = true;
    this.group.add(this.shadowMesh);
    this.group.add(this.mesh);
    this.redraw({ pose: 'hang', expr: 'normal' });
  }

  _makeKey(opts) {
    const q = (v, s = 40) => Math.round((v || 0) * s);
    return [
      opts.pose || 'hang', opts.leftPose || '', opts.rightPose || '',
      opts.expr || 'normal', opts.facing === -1 ? -1 : 1,
      q(opts.blink, 20), q(opts.mouthOpen, 20), q(opts.breath, 25),
      q(opts.sway, 25), q(opts.bob, 25), q(opts.squash, 40), q(opts.bodyTilt, 40),
      q(opts.clipBottom, 30), q(opts.eyeLook?.[0], 10), q(opts.eyeLook?.[1], 10),
      q(opts.legL, 25), q(opts.legR, 25), q(opts.phase, 10), opts.customKey || '',
      this.outfit.shirt, this.outfit.pattern, this.outfit.accessory,
    ].join('|');
  }

  redraw(opts = {}, force = false) {
    const key = this._makeKey(opts);
    if (!force && key === this.lastKey) return false;
    this.lastKey = key;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.setTransform(CANVAS_W / LOGIC_W, 0, 0, CANVAS_H / LOGIC_H, 0, 0);
    this.drawer(ctx, this.outfit, opts);
    this.texture.needsUpdate = true;
    return true;
  }

  setOutfit(partialOutfit) {
    this.outfit = mergeOutfit({ ...this.outfit, ...partialOutfit });
    this.lastKey = '';
  }

  update(cam, opts = {}) {
    if (opts.pos) this.group.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
    const liftY = Math.max(0, opts.jumpY || 0);
    this.mesh.position.y = liftY;
    const hideShadow = (opts.clipBottom || 0) > 0.05 || opts.pose === 'drive';
    this.shadowMesh.visible = !hideShadow;
    if (!hideShadow) {
      const fade = Math.max(0.28, 1 - liftY * 0.42);
      this.shadowMesh.scale.set(fade, 1, fade);
      this.shadowMat.opacity = 0.88 * fade;
    }
    this.redraw(opts);

    if (cam) {
      this.group.getWorldPosition(this._worldPos);
      let yaw = Math.atan2(cam.position.x - this._worldPos.x, cam.position.z - this._worldPos.z) - this.group.rotation.y;
      if (typeof this.maxYaw === 'number') {
        yaw = Math.max(-this.maxYaw, Math.min(this.maxYaw, yaw));
      }
      this.mesh.rotation.set(0, yaw, 0);
    }
  }
}
