import * as THREE from 'three';
import { radial } from './paint.js';

export const PLUM_INK = '#241726';

const CANVAS_W = 1200;
const CANVAS_H = 2000;
const LOGIC_W = 600;
const LOGIC_H = 1000;
const FOOT_Y = 975;

let sharedBlobTexture = null;
function getContactBlobTexture() {
  if (!sharedBlobTexture) {
    sharedBlobTexture = radial({
      size: 256,
      color: '22, 14, 30',
      innerAlpha: 0.56,
      midAlpha: 0.22,
    });
  }
  return sharedBlobTexture;
}

const DEFAULT_OUTFIT = {
  skin: '#f8d3b2',
  skinShadow: '#e3b08a',
  cheek: '#ff8da1',
  shirt: '#4f7cff',
  shirtShade: '#3458c7',
  pattern: 'none', // 'none' | 'plaid' | 'rider' | 'hospital' | 'tech' | 'stripe'
  patternColor: 'rgba(255,255,255,0.22)',
  pants: '#2f354d',
  shoes: '#1f1b28',
  hair: '#2b1c2d',
  hairStyle: 'tuft', // 'tuft' | 'bob' | 'spiky' | 'bun' | 'parted' | 'bald'
  collar: '#ffffff',
  accessory: 'none', // 'none' | 'glasses' | 'tie' | 'cap' | 'badge' | 'helmet' | 'headband'
  accentColor: '#ffca4b',
  rimColor: 'rgba(255, 245, 220, 0.35)',
  phoneColor: '#1f2937',
  screenColor: '#7dd3fc',
  scaleX: 1,
  scaleY: 1,
};

function mergeOutfit(outfit = {}) {
  return { ...DEFAULT_OUTFIT, ...outfit };
}

function traceTorso(ctx, bodyX, shoulderY, hipY) {
  ctx.beginPath();
  ctx.moveTo(bodyX, shoulderY - 52);
  ctx.bezierCurveTo(bodyX + 102, shoulderY - 42, bodyX + 112, hipY - 34, bodyX + 84, hipY + 18);
  ctx.quadraticCurveTo(bodyX, hipY + 40, bodyX - 84, hipY + 18);
  ctx.bezierCurveTo(bodyX - 112, hipY - 34, bodyX - 102, shoulderY - 42, bodyX, shoulderY - 52);
  ctx.closePath();
}

function traceHead(ctx, bodyX, headY) {
  ctx.beginPath();
  ctx.moveTo(bodyX, headY - 116);
  ctx.bezierCurveTo(bodyX + 112, headY - 116, bodyX + 118, headY + 14, bodyX + 92, headY + 80);
  ctx.bezierCurveTo(bodyX + 66, headY + 124, bodyX - 66, headY + 124, bodyX - 92, headY + 80);
  ctx.bezierCurveTo(bodyX - 118, headY + 14, bodyX - 112, headY - 116, bodyX, headY - 116);
  ctx.closePath();
}

function drawArm(ctx, side, shoulderX, shoulderY, pose, o, opts) {
  const dir = side === 'L' ? -1 : 1;
  const phase = opts.phase || 0;
  const sway = opts.sway || 0;
  const walkArm = side === 'L' ? (opts.armL || 0) : (opts.armR || 0);

  let elbowX = shoulderX + dir * 34;
  let elbowY = shoulderY + 90;
  let handX = shoulderX + dir * 48;
  let handY = shoulderY + 182;
  let handStyle = 'open';

  switch (pose) {
    case 'hang': {
      const swing = walkArm * 52 + sway * 7;
      elbowX = shoulderX + dir * 30 + swing * 0.45;
      elbowY = shoulderY + 88;
      handX = shoulderX + dir * 38 + swing;
      handY = shoulderY + 180 - Math.abs(swing) * 0.14;
      break;
    }
    case 'point': {
      if (side === 'R' || opts.bothArms) {
        elbowX = shoulderX + dir * 88;
        elbowY = shoulderY + 18;
        handX = shoulderX + dir * 182;
        handY = shoulderY - 18 + Math.sin(phase * 0.3) * 5;
        handStyle = 'point';
      }
      break;
    }
    case 'wave': {
      if (side === 'R' || opts.bothArms) {
        const wOsc = Math.sin(phase * 0.65) * 32;
        elbowX = shoulderX + dir * 88;
        elbowY = shoulderY - 30;
        handX = shoulderX + dir * 132 + wOsc;
        handY = shoulderY - 140 + Math.abs(wOsc) * 0.18;
      }
      break;
    }
    case 'think': {
      if (side === 'R') {
        elbowX = shoulderX + 74;
        elbowY = shoulderY + 68;
        handX = 312;
        handY = shoulderY - 38 + Math.sin(phase * 0.15) * 3;
      } else {
        elbowX = shoulderX - 42;
        elbowY = shoulderY + 76;
        handX = 324;
        handY = shoulderY + 78;
      }
      break;
    }
    case 'panic': {
      const jitter = Math.sin(phase * 1.4 + (side === 'L' ? 0 : 1.7)) * 6;
      elbowX = shoulderX + dir * 112;
      elbowY = shoulderY - 10 + jitter;
      handX = 300 + dir * 92 + jitter * 0.5;
      handY = shoulderY - 122 + jitter * 0.6;
      break;
    }
    case 'holdPhone': {
      if (side === 'R') {
        elbowX = shoulderX + 58;
        elbowY = shoulderY + 86;
        handX = 352;
        handY = shoulderY + 24 + Math.sin(phase * 0.12) * 3;
        handStyle = 'phone';
      }
      break;
    }
    case 'holdBill': {
      if (side === 'R') {
        elbowX = shoulderX + 62;
        elbowY = shoulderY + 78;
        handX = 365;
        handY = shoulderY + 16 + Math.sin(phase * 0.15) * 4;
        handStyle = 'bill';
      }
      break;
    }
    case 'holdTool': {
      if (side === 'R') {
        elbowX = shoulderX + 76;
        elbowY = shoulderY + 34;
        handX = shoulderX + 122;
        handY = shoulderY - 46 + Math.sin(phase * 0.4) * 8;
        handStyle = 'wrench';
      }
      break;
    }
    case 'slapKnee': {
      const slap = Math.abs(Math.sin(phase * 0.55));
      if (side === 'R') {
        elbowX = shoulderX + 66;
        elbowY = shoulderY + 106 - slap * 22;
        handX = 334 + slap * 8;
        handY = shoulderY + 206 - slap * 34;
      }
      break;
    }
    case 'cheer': {
      const bounce = Math.sin(phase * 0.5) * 14;
      elbowX = shoulderX + dir * 86;
      elbowY = shoulderY - 42;
      handX = shoulderX + dir * 122;
      handY = shoulderY - 170 + bounce;
      handStyle = 'fist';
      break;
    }
    case 'cross': {
      elbowX = shoulderX + dir * 60;
      elbowY = shoulderY + 74;
      handX = 300 - dir * 52;
      handY = shoulderY + (side === 'L' ? 66 : 80);
      break;
    }
    case 'write': {
      if (side === 'R') {
        const scribble = Math.sin(phase * 1.1) * 10;
        elbowX = shoulderX + 68;
        elbowY = shoulderY + 76;
        handX = 335 + scribble;
        handY = shoulderY + 115 + Math.cos(phase * 1.1) * 4;
      }
      break;
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Full arm outline + skin fill
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
  ctx.stroke();

  ctx.strokeStyle = o.skin;
  ctx.lineWidth = 22;
  ctx.stroke();

  // Sleeve over upper arm
  const midX = 0.25 * shoulderX + 0.5 * elbowX + 0.25 * handX;
  const midY = 0.25 * shoulderY + 0.5 * elbowY + 0.25 * handY;
  const ctrlX = (shoulderX + elbowX) * 0.5;
  const ctrlY = (shoulderY + elbowY) * 0.5;

  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, midX, midY);
  ctx.stroke();

  ctx.strokeStyle = o.shirt;
  ctx.lineWidth = 28;
  ctx.stroke();

  // Hand / Prop
  if (handStyle === 'phone') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(-0.18);
    ctx.fillStyle = o.phoneColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-24, -46, 48, 86, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = o.screenColor;
    ctx.beginPath();
    ctx.roundRect(-18, -36, 36, 66, 5);
    ctx.fill();
    ctx.fillStyle = o.skin;
    ctx.beginPath();
    ctx.ellipse(18, 6, 12, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'bill') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(-0.22);
    ctx.fillStyle = '#fff5f5';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-34, -52, 68, 88, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-24, -40, 48, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-24, -18, 42, 6);
    ctx.fillRect(-24, -4, 34, 6);
    ctx.fillRect(-24, 10, 46, 6);
    ctx.restore();
  } else if (handStyle === 'wrench') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-9, -76, 18, 92, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -82, 20, 0.35 * Math.PI, 2.15 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = o.skin;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'point') {
    const ang = Math.atan2(handY - elbowY, handX - elbowX);
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(ang);
    ctx.fillStyle = o.skin;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(4, -8, 28, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (handStyle === 'fist') {
    ctx.fillStyle = o.skin;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(handX, handY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = o.skin;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(handX, handY, 17, 14, dir * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawLeg(ctx, side, hipX, hipY, swing, lift, o) {
  const dir = side === 'L' ? -1 : 1;
  const footX = hipX + dir * 10 + swing * 56;
  const footY = FOOT_Y - 14 - Math.max(0, lift) * 32;
  const kneeX = (hipX + footX) * 0.5 + swing * 20 + dir * 6;
  const kneeY = (hipY + footY) * 0.5 - Math.abs(swing) * 10;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
  ctx.stroke();

  ctx.strokeStyle = o.pants;
  ctx.lineWidth = 26;
  ctx.stroke();

  ctx.fillStyle = o.shoes;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(footX + dir * 12, footY + 3, 30, 14, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(footX + dir * 12 + 30, footY + 11);
  ctx.lineTo(footX + dir * 12 - 30, footY + 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(footX + dir * 12 - 24, footY + 8);
  ctx.lineTo(footX + dir * 12 + 24, footY + 8);
  ctx.stroke();

  ctx.restore();
}

function drawHair(ctx, headX, headY, o) {
  if (o.hairStyle === 'bald') return;
  ctx.save();
  ctx.fillStyle = o.hair;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (o.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.moveTo(headX - 106, headY + 18);
    ctx.quadraticCurveTo(headX - 116, headY - 120, headX, headY - 124);
    ctx.quadraticCurveTo(headX + 116, headY - 120, headX + 106, headY + 18);
    ctx.quadraticCurveTo(headX + 84, headY - 34, headX + 46, headY - 62);
    ctx.quadraticCurveTo(headX, headY - 46, headX - 54, headY - 62);
    ctx.quadraticCurveTo(headX - 86, headY - 32, headX - 106, headY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (o.hairStyle === 'parted') {
    ctx.beginPath();
    ctx.moveTo(headX - 96, headY - 42);
    ctx.quadraticCurveTo(headX - 94, headY - 126, headX + 6, headY - 122);
    ctx.quadraticCurveTo(headX + 102, headY - 120, headX + 96, headY - 40);
    ctx.quadraticCurveTo(headX + 42, headY - 84, headX - 18, headY - 62);
    ctx.quadraticCurveTo(headX - 56, headY - 80, headX - 96, headY - 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(headX - 88, headY - 60);
    ctx.quadraticCurveTo(headX - 84, headY - 122, headX - 18, headY - 118);
    ctx.quadraticCurveTo(headX - 6, headY - 152, headX + 26, headY - 134);
    ctx.quadraticCurveTo(headX + 18, headY - 118, headX + 38, headY - 116);
    ctx.quadraticCurveTo(headX + 92, headY - 114, headX + 90, headY - 56);
    ctx.quadraticCurveTo(headX + 10, headY - 84, headX - 88, headY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawFace(ctx, fx, fy, o, opts) {
  const expr = opts.expr || 'normal';
  const blink = Math.max(0, Math.min(1, opts.blink || 0));
  const mouthOpen = Math.max(0, Math.min(1, opts.mouthOpen || 0));
  const phase = opts.phase || 0;

  const eyeLX = fx - 38;
  const eyeRX = fx + 38;
  const eyeY = fy - 12;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft cheeks
  const cheekAlpha = expr === 'blush' ? 0.65 : expr === 'laugh' ? 0.45 : expr === 'tired' ? 0.1 : 0.24;
  ctx.fillStyle = o.cheek;
  ctx.globalAlpha = cheekAlpha;
  ctx.beginPath();
  ctx.ellipse(fx - 58, fy + 16, 17, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 58, fy + 16, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Under-eye dark circles for tired / hospital expressions
  if (expr === 'tired' || expr === 'sick') {
    ctx.strokeStyle = 'rgba(72, 54, 96, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(eyeLX, eyeY + 10, 14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeRX, eyeY + 10, 14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  // Eyes
  const closedByBlink = blink > 0.65 || expr === 'sick';
  const drawClosedArcEye = (ex, ey, happy = false) => {
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (happy) ctx.arc(ex, ey + 6, 17, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(ex, ey - 4, 15, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  };

  if (expr === 'laugh') {
    drawClosedArcEye(eyeLX, eyeY, true);
    drawClosedArcEye(eyeRX, eyeY, true);
  } else if (closedByBlink) {
    drawClosedArcEye(eyeLX, eyeY, false);
    drawClosedArcEye(eyeRX, eyeY, false);
  } else {
    const scaleY = 1 - blink * 0.85;
    for (const [idx, ex] of [eyeLX, eyeRX].entries()) {
      ctx.save();
      ctx.translate(ex, eyeY);
      ctx.scale(1, scaleY);

      if (expr === 'shock') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === 'sparkle') {
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = p % 2 === 0 ? 10 : 4;
          const a = (p * Math.PI) / 4;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r - 2);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r - 2);
        }
        ctx.closePath();
        ctx.fill();
      } else if (expr === 'smug' || expr === 'tired') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 2, 15, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.arc(expr === 'smug' ? 3 : 0, 6, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-17, 1);
        ctx.lineTo(17, 1);
        ctx.stroke();
      } else {
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 14.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-3.5, -5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Eyebrows
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6;
  if (expr === 'angry' || expr === 'focused') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 16, eyeY - 26);
    ctx.lineTo(eyeLX + 16, eyeY - 14);
    ctx.moveTo(eyeRX + 16, eyeY - 26);
    ctx.lineTo(eyeRX - 16, eyeY - 14);
    ctx.stroke();
  } else if (expr === 'sweat' || expr === 'tired' || expr === 'sick') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 16, eyeY - 18);
    ctx.lineTo(eyeLX + 14, eyeY - 28);
    ctx.moveTo(eyeRX + 16, eyeY - 18);
    ctx.lineTo(eyeRX - 14, eyeY - 28);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 14, eyeY - 26);
    ctx.quadraticCurveTo(eyeLX, eyeY - 31, eyeLX + 14, eyeY - 26);
    ctx.moveTo(eyeRX - 14, eyeY - 26);
    ctx.quadraticCurveTo(eyeRX, eyeY - 31, eyeRX + 14, eyeY - 26);
    ctx.stroke();
  }

  // Sweat drop
  if (expr === 'sweat' || expr === 'tired') {
    const dropY = fy - 48 + Math.sin(phase * 0.25) * 4;
    const dropX = fx + 82;
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(dropX, dropY - 20);
    ctx.quadraticCurveTo(dropX + 14, dropY + 4, dropX, dropY + 14);
    ctx.quadraticCurveTo(dropX - 14, dropY + 4, dropX, dropY - 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Mouth + Lip-Sync
  const my = fy + 34;
  const open = expr === 'laugh' ? Math.max(0.65, mouthOpen) : expr === 'shock' ? Math.max(0.55, mouthOpen) : mouthOpen;
  if (open > 0.08) {
    const mw = expr === 'shock' ? 18 + open * 12 : 22 + open * 16;
    const mh = 10 + open * 24;
    ctx.fillStyle = '#7b2038';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    if (expr === 'shock') {
      ctx.ellipse(fx, my + 2, mw * 0.72, mh * 0.85, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(fx - mw, my - 4);
      ctx.lineTo(fx + mw, my - 4);
      ctx.quadraticCurveTo(fx + mw * 0.9, my + mh, fx, my + mh);
      ctx.quadraticCurveTo(fx - mw * 0.9, my + mh, fx - mw, my - 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (expr === 'sweat' || expr === 'tired' || expr === 'sick') {
      ctx.moveTo(fx - 18, my + 6);
      ctx.quadraticCurveTo(fx, my - 4, fx + 18, my + 6);
    } else if (expr === 'focused' || expr === 'angry') {
      ctx.moveTo(fx - 18, my + 2);
      ctx.lineTo(fx + 18, my + 2);
    } else {
      ctx.moveTo(fx - 18, my - 2);
      ctx.quadraticCurveTo(fx, my + 14, fx + 18, my - 2);
    }
    ctx.stroke();
  }

  if (o.accessory === 'glasses') {
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.roundRect(eyeLX - 25, eyeY - 21, 50, 42, 13);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(eyeRX - 25, eyeY - 21, 50, 42, 13);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(eyeLX + 25, eyeY - 2);
    ctx.lineTo(eyeRX - 25, eyeY - 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBeanCharacter(ctx, outfit = {}, opts = {}) {
  const o = mergeOutfit(outfit);
  const pose = opts.pose || 'hang';
  const leftPose = opts.leftPose || pose;
  const rightPose = opts.rightPose || pose;
  const breath = opts.breath ?? 0.5;
  const sway = opts.sway ?? 0;
  const bob = opts.bob ?? 0;
  const tilt = opts.tilt ?? 0;
  const facing = opts.facing === -1 ? -1 : 1;
  const legL = opts.legL ?? 0;
  const legR = opts.legR ?? 0;

  ctx.save();
  if (facing === -1) {
    ctx.translate(LOGIC_W, 0);
    ctx.scale(-1, 1);
  }
  if (o.scaleX !== 1 || o.scaleY !== 1) {
    ctx.translate(300, FOOT_Y);
    ctx.scale(o.scaleX, o.scaleY);
    ctx.translate(-300, -FOOT_Y);
  }

  const bodyX = 300 + sway * 6;
  const bodyBounce = -bob * 10 - breath * 4;
  const hipY = 746 + bodyBounce;
  const shoulderY = 518 + bodyBounce;
  const headY = 336 + bodyBounce - breath * 2.5;

  // 1. Legs
  drawLeg(ctx, 'L', bodyX - 42, hipY, legL, Math.max(0, legL), o);
  drawLeg(ctx, 'R', bodyX + 42, hipY, legR, Math.max(0, legR), o);

  // 2. Back arm (anchored closer to torso so shoulders never detach)
  const backLeft = leftPose === 'hang' || leftPose === 'holdPhone' || leftPose === 'holdBill';
  if (backLeft) drawArm(ctx, 'L', bodyX - 78, shoulderY, leftPose, o, opts);

  // 3. Torso + Head
  ctx.save();
  ctx.translate(bodyX, hipY);
  ctx.rotate(tilt + sway * 0.025);
  ctx.translate(-bodyX, -hipY);

  // --- Torso (ZERO-BUG: re-trace outer path before final stroke!) ---
  ctx.save();
  traceTorso(ctx, bodyX, shoulderY, hipY);
  ctx.fillStyle = o.shirt;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Side shade
  ctx.fillStyle = o.shirtShade;
  ctx.beginPath();
  ctx.ellipse(bodyX - 78, (shoulderY + hipY) * 0.5 + 14, 56, 150, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Rim highlight on right edge
  ctx.fillStyle = o.rimColor;
  ctx.beginPath();
  ctx.ellipse(bodyX + 94, (shoulderY + hipY) * 0.5, 22, 130, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Shirt patterns (Tontorpai detail style)
  if (o.pattern === 'plaid') {
    ctx.strokeStyle = o.patternColor;
    ctx.lineWidth = 10;
    for (let x = bodyX - 100; x <= bodyX + 100; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, shoulderY - 60); ctx.lineTo(x, hipY + 50); ctx.stroke();
    }
    for (let y = shoulderY - 40; y <= hipY + 40; y += 36) {
      ctx.beginPath(); ctx.moveTo(bodyX - 120, y); ctx.lineTo(bodyX + 120, y); ctx.stroke();
    }
  } else if (o.pattern === 'rider') {
    // Reflective safety stripes for delivery rider jacket
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bodyX - 115, shoulderY + 62, 230, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bodyX - 115, shoulderY + 68, 230, 6);
  } else if (o.pattern === 'hospital') {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 8;
    for (let x = bodyX - 90; x <= bodyX + 90; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, shoulderY - 60); ctx.lineTo(x, hipY + 50); ctx.stroke();
    }
  } else if (o.pattern === 'tech') {
    // Technician pockets & strap
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bodyX - 18, shoulderY - 52, 36, 280);
    ctx.fillStyle = o.accentColor;
    ctx.fillRect(bodyX + 26, shoulderY + 18, 42, 30);
  }

  // Collar
  ctx.fillStyle = o.collar;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bodyX - 34, shoulderY - 54);
  ctx.lineTo(bodyX, shoulderY - 10);
  ctx.lineTo(bodyX + 34, shoulderY - 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (o.accessory === 'tie') {
    ctx.fillStyle = o.accentColor;
    ctx.beginPath();
    ctx.moveTo(bodyX - 10, shoulderY - 16);
    ctx.lineTo(bodyX + 10, shoulderY - 16);
    ctx.lineTo(bodyX + 15, shoulderY + 76);
    ctx.lineTo(bodyX, shoulderY + 102);
    ctx.lineTo(bodyX - 15, shoulderY + 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Re-trace torso cleanly before stroking (prevents inner-clip stroke bug!)
  traceTorso(ctx, bodyX, shoulderY, hipY);
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.stroke();
  ctx.restore();

  // --- Bean Head (ZERO-BUG: re-trace head cleanly before final stroke!) ---
  ctx.save();
  ctx.translate(bodyX, headY + 95);
  ctx.rotate((opts.headNod || 0) + sway * 0.03);
  ctx.translate(-bodyX, -(headY + 95));

  // Ears
  ctx.fillStyle = o.skin;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.arc(bodyX - 100, headY + 8, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(bodyX + 100, headY + 8, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Head fill + clipped shade + clipped rim light
  traceHead(ctx, bodyX, headY);
  ctx.fillStyle = o.skin;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = o.skinShadow;
  ctx.beginPath();
  ctx.ellipse(bodyX - 88, headY + 16, 40, 126, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = o.rimColor;
  ctx.beginPath();
  ctx.ellipse(bodyX + 94, headY + 4, 18, 108, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Re-trace head outline cleanly (ZERO black oval across face!)
  traceHead(ctx, bodyX, headY);
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.stroke();

  drawHair(ctx, bodyX, headY, o);

  if (o.accessory === 'helmet') {
    // Delivery rider safety helmet
    ctx.fillStyle = o.accentColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(bodyX, headY - 26, 114, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(20, 30, 48, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bodyX - 86, headY - 62, 172, 34, 12);
    ctx.fill();
    ctx.stroke();
  } else if (o.accessory === 'cap') {
    ctx.fillStyle = o.accentColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(bodyX, headY - 56, 98, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bodyX + 34, headY - 56, 84, 16, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
  constructor({ outfit = {}, height = 1.78, shadowScale = 1.0, drawer = drawBeanCharacter } = {}) {
    this.outfit = mergeOutfit(outfit);
    this.height = height;
    this.width = height * (LOGIC_W / LOGIC_H);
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
      map: this.texture,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      fog: true,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.5,
    });
    this.mesh.userData.nd = true;

    const blobGeo = new THREE.PlaneGeometry(this.width * 0.78 * shadowScale, this.width * 0.42 * shadowScale);
    blobGeo.rotateX(-Math.PI / 2);
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: getContactBlobTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
      fog: true,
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
    const q = (v, s = 50) => Math.round((v || 0) * s);
    return [
      opts.pose || 'hang', opts.leftPose || '', opts.rightPose || '',
      opts.expr || 'normal', opts.facing === -1 ? -1 : 1,
      q(opts.blink, 20), q(opts.mouthOpen, 20), q(opts.breath, 25),
      q(opts.sway, 25), q(opts.bob, 25), q(opts.legL, 25), q(opts.legR, 25),
      q(opts.phase, 10), opts.customKey || '',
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
    const shadowFade = Math.max(0.28, 1 - liftY * 0.42);
    this.shadowMesh.scale.set(shadowFade, 1, shadowFade);
    this.shadowMat.opacity = 0.88 * shadowFade;
    this.redraw(opts);
    if (cam) {
      this.group.getWorldPosition(this._worldPos);
      const yaw = Math.atan2(cam.position.x - this._worldPos.x, cam.position.z - this._worldPos.z);
      this.mesh.rotation.set(0, yaw - this.group.rotation.y, 0);
    }
  }
}
