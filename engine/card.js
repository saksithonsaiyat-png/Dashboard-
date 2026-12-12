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
      color: '28, 16, 34',
      innerAlpha: 0.56,
      midAlpha: 0.24,
    });
  }
  return sharedBlobTexture;
}

/* ==================== ARTICULATED BEAN-HEAD RIG ==================== */

const DEFAULT_OUTFIT = {
  skin: '#ffe0c8',
  skinShadow: '#f2bfa0',
  cheek: '#ff8da1',
  shirt: '#4f7cff',
  shirtShade: '#3458c7',
  pants: '#2f354d',
  shoes: '#1f1b28',
  hair: '#2b1c2d',
  hairStyle: 'tuft', // 'tuft' | 'bob' | 'spiky' | 'bun' | 'parted' | 'bald'
  collar: '#ffffff',
  accessory: 'none', // 'none' | 'glasses' | 'tie' | 'cap' | 'badge'
  accentColor: '#ffca4b',
  phoneColor: '#1f2937',
  screenColor: '#7dd3fc',
  scaleX: 1,
  scaleY: 1,
};

function mergeOutfit(outfit = {}) {
  return { ...DEFAULT_OUTFIT, ...outfit };
}

/**
 * Draw curved articulated arm with sleeve, forearm, and stylized hand.
 */
function drawArm(ctx, side, shoulderX, shoulderY, pose, o, opts) {
  const dir = side === 'L' ? -1 : 1; // -1 = viewer left, +1 = viewer right
  const phase = opts.phase || 0;
  const sway = opts.sway || 0;
  const walkArm = side === 'L' ? (opts.armL || 0) : (opts.armR || 0);

  let elbowX = shoulderX + dir * 42;
  let elbowY = shoulderY + 95;
  let handX = shoulderX + dir * 56;
  let handY = shoulderY + 188;
  let handStyle = 'open'; // 'open' | 'point' | 'fist' | 'phone' | 'flat'

  switch (pose) {
    case 'hang': {
      const swing = walkArm * 54 + sway * 8;
      elbowX = shoulderX + dir * 34 + swing * 0.45;
      elbowY = shoulderY + 92;
      handX = shoulderX + dir * 42 + swing;
      handY = shoulderY + 186 - Math.abs(swing) * 0.14;
      break;
    }

    case 'point': {
      if (side === 'R' || opts.bothArms) {
        elbowX = shoulderX + dir * 96;
        elbowY = shoulderY + 20;
        handX = shoulderX + dir * 195;
        handY = shoulderY - 22 + Math.sin(phase * 0.3) * 5;
        handStyle = 'point';
      } else {
        elbowX = shoulderX + dir * 36;
        elbowY = shoulderY + 96;
        handX = shoulderX + dir * 44;
        handY = shoulderY + 186;
      }
      break;
    }

    case 'wave': {
      if (side === 'R' || opts.bothArms) {
        const wOsc = Math.sin(phase * 0.65) * 34;
        elbowX = shoulderX + dir * 92;
        elbowY = shoulderY - 34;
        handX = shoulderX + dir * 138 + wOsc;
        handY = shoulderY - 148 + Math.abs(wOsc) * 0.18;
        handStyle = 'open';
      } else {
        elbowX = shoulderX + dir * 36;
        elbowY = shoulderY + 94;
        handX = shoulderX + dir * 46;
        handY = shoulderY + 184;
      }
      break;
    }

    case 'think': {
      if (side === 'R') {
        elbowX = shoulderX + 86;
        elbowY = shoulderY + 72;
        handX = 314;
        handY = shoulderY - 42 + Math.sin(phase * 0.15) * 3;
        handStyle = 'flat';
      } else {
        elbowX = shoulderX - 58;
        elbowY = shoulderY + 78;
        handX = 330;
        handY = shoulderY + 84;
        handStyle = 'flat';
      }
      break;
    }

    case 'panic': {
      const jitter = Math.sin(phase * 1.4 + (side === 'L' ? 0 : 1.7)) * 7;
      elbowX = shoulderX + dir * 124;
      elbowY = shoulderY - 12 + jitter;
      handX = 300 + dir * 96 + jitter * 0.5;
      handY = shoulderY - 128 + jitter * 0.6;
      handStyle = 'open';
      break;
    }

    case 'holdPhone': {
      if (side === 'R') {
        elbowX = shoulderX + 64;
        elbowY = shoulderY + 96;
        handX = 358;
        handY = shoulderY + 26 + Math.sin(phase * 0.12) * 3;
        handStyle = 'phone';
      } else {
        elbowX = shoulderX - 38;
        elbowY = shoulderY + 94;
        handX = shoulderX - 42;
        handY = shoulderY + 184;
      }
      break;
    }

    case 'slapKnee': {
      const slap = Math.abs(Math.sin(phase * 0.55));
      if (side === 'R') {
        elbowX = shoulderX + 76;
        elbowY = shoulderY + 112 - slap * 24;
        handX = 336 + slap * 10;
        handY = shoulderY + 216 - slap * 36;
        handStyle = 'flat';
      } else {
        elbowX = shoulderX - 56;
        elbowY = shoulderY + 86;
        handX = shoulderX - 34;
        handY = shoulderY + 168;
      }
      break;
    }

    case 'cheer': {
      const bounce = Math.sin(phase * 0.5) * 14;
      elbowX = shoulderX + dir * 92;
      elbowY = shoulderY - 46;
      handX = shoulderX + dir * 126;
      handY = shoulderY - 178 + bounce;
      handStyle = 'fist';
      break;
    }

    case 'cross': {
      elbowX = shoulderX + dir * 68;
      elbowY = shoulderY + 78;
      handX = 300 - dir * 56;
      handY = shoulderY + (side === 'L' ? 68 : 82);
      handStyle = 'flat';
      break;
    }

    default: {
      elbowX = shoulderX + dir * 36;
      elbowY = shoulderY + 92;
      handX = shoulderX + dir * 46;
      handY = shoulderY + 184;
      break;
    }
  }

  // Outer plum stroke for arm
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Full arm dark outline
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
  ctx.stroke();

  // Inner skin fill
  ctx.strokeStyle = o.skin;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
  ctx.stroke();

  // Half-sleeve painted over upper arm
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
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, midX, midY);
  ctx.stroke();

  // Hand rendering
  if (handStyle === 'phone') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(-0.18);
    // Phone body
    ctx.fillStyle = o.phoneColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-24, -46, 48, 86, 10);
    ctx.fill();
    ctx.stroke();
    // Glowing screen
    ctx.fillStyle = o.screenColor;
    ctx.beginPath();
    ctx.roundRect(-18, -36, 36, 66, 5);
    ctx.fill();
    // Screen glare
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -24);
    ctx.lineTo(4, -30);
    ctx.moveTo(-12, -12);
    ctx.lineTo(10, -20);
    ctx.stroke();
    // Thumb gripping phone
    ctx.fillStyle = o.skin;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(18, 6, 12, 9, -0.3, 0, Math.PI * 2);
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
    // Palm
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pointing index finger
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
    // Open / flat cartoon mitten hand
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

/**
 * Draw curved articulated leg anchored to FOOT_Y (975).
 */
function drawLeg(ctx, side, hipX, hipY, swing, lift, o) {
  const dir = side === 'L' ? -1 : 1;
  const footX = hipX + dir * 10 + swing * 58;
  const footY = FOOT_Y - 14 - Math.max(0, lift) * 34;
  const kneeX = (hipX + footX) * 0.5 + swing * 22 + dir * 6;
  const kneeY = (hipY + footY) * 0.5 - Math.abs(swing) * 10;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Leg plum outline
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
  ctx.stroke();

  // Inner pants fill
  ctx.strokeStyle = o.pants;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
  ctx.stroke();

  // Cartoon rounded shoe resting cleanly at y = FOOT_Y (975)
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

  // Sole accent stripe
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(footX + dir * 12 - 24, footY + 8);
  ctx.lineTo(footX + dir * 12 + 24, footY + 8);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw hair styles on top of the bean head.
 */
function drawHair(ctx, headX, headY, o) {
  if (o.hairStyle === 'bald') return;

  ctx.save();
  ctx.fillStyle = o.hair;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (o.hairStyle) {
    case 'bob': {
      ctx.beginPath();
      ctx.moveTo(headX - 108, headY + 18);
      ctx.quadraticCurveTo(headX - 118, headY - 122, headX, headY - 126);
      ctx.quadraticCurveTo(headX + 118, headY - 122, headX + 108, headY + 18);
      ctx.quadraticCurveTo(headX + 86, headY - 34, headX + 46, headY - 62);
      ctx.quadraticCurveTo(headX, headY - 46, headX - 54, headY - 62);
      ctx.quadraticCurveTo(headX - 88, headY - 32, headX - 108, headY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'spiky': {
      ctx.beginPath();
      ctx.moveTo(headX - 88, headY - 58);
      ctx.lineTo(headX - 96, headY - 116);
      ctx.lineTo(headX - 46, headY - 98);
      ctx.lineTo(headX - 16, headY - 152);
      ctx.lineTo(headX + 18, headY - 104);
      ctx.lineTo(headX + 64, headY - 142);
      ctx.lineTo(headX + 76, headY - 92);
      ctx.lineTo(headX + 104, headY - 102);
      ctx.lineTo(headX + 90, headY - 52);
      ctx.quadraticCurveTo(headX, headY - 82, headX - 88, headY - 58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bun': {
      // Top bun
      ctx.beginPath();
      ctx.arc(headX, headY - 140, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bangs cap
      ctx.beginPath();
      ctx.moveTo(headX - 98, headY - 44);
      ctx.quadraticCurveTo(headX - 92, headY - 126, headX, headY - 122);
      ctx.quadraticCurveTo(headX + 92, headY - 126, headX + 98, headY - 44);
      ctx.quadraticCurveTo(headX + 20, headY - 76, headX - 98, headY - 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'parted': {
      ctx.beginPath();
      ctx.moveTo(headX - 98, headY - 42);
      ctx.quadraticCurveTo(headX - 95, headY - 128, headX + 6, headY - 124);
      ctx.quadraticCurveTo(headX + 104, headY - 122, headX + 98, headY - 40);
      ctx.quadraticCurveTo(headX + 42, headY - 86, headX - 18, headY - 62);
      ctx.quadraticCurveTo(headX - 58, headY - 82, headX - 98, headY - 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'tuft':
    default: {
      ctx.beginPath();
      ctx.moveTo(headX - 88, headY - 60);
      ctx.quadraticCurveTo(headX - 84, headY - 122, headX - 18, headY - 118);
      ctx.quadraticCurveTo(headX - 6, headY - 154, headX + 26, headY - 134);
      ctx.quadraticCurveTo(headX + 18, headY - 118, headX + 38, headY - 116);
      ctx.quadraticCurveTo(headX + 92, headY - 114, headX + 90, headY - 56);
      ctx.quadraticCurveTo(headX + 10, headY - 84, headX - 88, headY - 60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

/**
 * Draw 8 facial expressions + blinking + lip-sync mouthOpen.
 */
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

  // Cheeks (always soft on blush & laugh, subtle on normal/sparkle)
  const cheekAlpha = expr === 'blush' ? 0.68 : expr === 'laugh' ? 0.45 : 0.24;
  ctx.fillStyle = o.cheek;
  ctx.globalAlpha = cheekAlpha;
  ctx.beginPath();
  ctx.ellipse(fx - 60, fy + 16, 18, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 60, fy + 16, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (expr === 'blush') {
    ctx.strokeStyle = '#d94862';
    ctx.lineWidth = 3;
    for (const cx of [fx - 60, fx + 60]) {
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx - 3, fy + 21);
        ctx.lineTo(cx + dx + 3, fy + 11);
        ctx.stroke();
      }
    }
  }

  // ===== EYES =====
  const closedByBlink = blink > 0.65;

  const drawClosedArcEye = (ex, ey, happy = false) => {
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (happy) {
      ctx.arc(ex, ey + 6, 17, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.arc(ex, ey - 4, 15, Math.PI * 0.15, Math.PI * 0.85);
    }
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
        // Huge white eyes with tiny pinpoint pupils
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 21, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === 'sparkle') {
        // Shining starry eyes
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Four-point star sparkle inside eye
        const pulse = 1 + Math.sin(phase * 0.6 + idx) * 0.12;
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = (p % 2 === 0 ? 11 : 4) * pulse;
          const a = (p * Math.PI) / 4;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r - 2;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(6, 7, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === 'smug') {
        // Half-lidded confident eyes
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 2, 16, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.arc(3, 6, 7, 0, Math.PI * 2);
        ctx.fill();

        // Heavy upper eyelid
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-18, 1);
        ctx.lineTo(18, 1);
        ctx.stroke();
      } else if (expr === 'angry') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = PLUM_INK;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 15, 13, idx === 0 ? 0.22 : -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.arc(0, 3, 6.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // normal, sweat, blush
        const lookX = expr === 'blush' ? 4 : expr === 'sweat' ? -3 : 0;
        ctx.fillStyle = PLUM_INK;
        ctx.beginPath();
        ctx.ellipse(lookX, 0, 11.5, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp eye catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lookX - 3.5, -5, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // ===== EYEBROWS =====
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6;
  if (expr === 'angry') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 18, eyeY - 26);
    ctx.lineTo(eyeLX + 18, eyeY - 12);
    ctx.moveTo(eyeRX + 18, eyeY - 26);
    ctx.lineTo(eyeRX - 18, eyeY - 12);
    ctx.stroke();
  } else if (expr === 'shock') {
    ctx.beginPath();
    ctx.arc(eyeLX, eyeY - 26, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeRX, eyeY - 26, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(eyeLX - 16, eyeY - 18);
    ctx.quadraticCurveTo(eyeLX, eyeY - 22, eyeLX + 16, eyeY - 14);
    ctx.moveTo(eyeRX - 14, eyeY - 14);
    ctx.quadraticCurveTo(eyeRX + 2, eyeY - 32, eyeRX + 18, eyeY - 22);
    ctx.stroke();
  } else if (expr === 'sweat' || expr === 'blush') {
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

  // ===== EMOTION FX (Sweat drop / Anger vein) =====
  if (expr === 'sweat') {
    const dropY = fy - 48 + Math.sin(phase * 0.25) * 4;
    const dropX = fx + 82;
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(dropX, dropY - 22);
    ctx.quadraticCurveTo(dropX + 16, dropY + 4, dropX, dropY + 14);
    ctx.quadraticCurveTo(dropX - 16, dropY + 4, dropX, dropY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dropX - 3, dropY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (expr === 'angry') {
    // Classic anime/comic anger pop mark on temple
    const ax = fx + 72;
    const ay = fy - 58;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4.5;
    for (const [dx, dy, a0, a1] of [
      [-8, -8, 0, Math.PI * 0.5],
      [8, -8, Math.PI * 0.5, Math.PI],
      [8, 8, Math.PI, Math.PI * 1.5],
      [-8, 8, Math.PI * 1.5, Math.PI * 2],
    ]) {
      ctx.beginPath();
      ctx.arc(ax + dx, ay + dy, 7, a0, a1);
      ctx.stroke();
    }
  }

  // ===== MOUTH + LIP-SYNC =====
  const my = fy + 34;
  const effectiveOpen =
    expr === 'laugh' ? Math.max(0.65, mouthOpen)
      : expr === 'shock' ? Math.max(0.55, mouthOpen)
        : mouthOpen;

  if (effectiveOpen > 0.08) {
    const mw = expr === 'shock' ? 20 + effectiveOpen * 12 : 24 + effectiveOpen * 18;
    const mh = 10 + effectiveOpen * 26;

    ctx.fillStyle = '#7b2038';
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();

    if (expr === 'angry') {
      ctx.roundRect(fx - mw, my - mh * 0.45, mw * 2, mh * 0.95, 8);
    } else if (expr === 'shock') {
      ctx.ellipse(fx, my + 2, mw * 0.72, mh * 0.88, 0, 0, Math.PI * 2);
    } else {
      // D-shape expressive mouth
      ctx.moveTo(fx - mw, my - 4);
      ctx.lineTo(fx + mw, my - 4);
      ctx.quadraticCurveTo(fx + mw * 0.9, my + mh, fx, my + mh);
      ctx.quadraticCurveTo(fx - mw * 0.9, my + mh, fx - mw, my - 4);
    }
    ctx.closePath();
    ctx.fill();

    // Inner tongue highlight
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f4728a';
    ctx.beginPath();
    ctx.ellipse(fx, my + mh * 0.82, mw * 0.65, mh * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Upper teeth bar on laugh/angry/wide talk
    if (expr === 'laugh' || expr === 'angry' || effectiveOpen > 0.5) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx - mw, my - 6, mw * 2, 10);
    }
    ctx.restore();

    ctx.stroke();
  } else {
    // Closed expressive mouth lines
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (expr === 'smug') {
      ctx.moveTo(fx - 18, my + 4);
      ctx.quadraticCurveTo(fx + 6, my + 8, fx + 26, my - 8);
    } else if (expr === 'angry') {
      ctx.moveTo(fx - 22, my + 8);
      ctx.quadraticCurveTo(fx, my - 6, fx + 22, my + 8);
    } else if (expr === 'sweat') {
      ctx.moveTo(fx - 20, my + 4);
      ctx.quadraticCurveTo(fx - 8, my - 4, fx, my + 4);
      ctx.quadraticCurveTo(fx + 8, my + 12, fx + 20, my + 4);
    } else if (expr === 'blush') {
      ctx.moveTo(fx - 12, my + 2);
      ctx.quadraticCurveTo(fx, my + 10, fx + 12, my + 2);
    } else {
      // Friendly smile
      ctx.moveTo(fx - 20, my - 2);
      ctx.quadraticCurveTo(fx, my + 16, fx + 20, my - 2);
    }
    ctx.stroke();
  }

  // Optional glasses accessory
  if (o.accessory === 'glasses') {
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.roundRect(eyeLX - 26, eyeY - 22, 52, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(eyeRX - 26, eyeY - 22, 52, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(eyeLX + 26, eyeY - 2);
    ctx.lineTo(eyeRX - 26, eyeY - 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw the complete Articulated Bean-Head Character onto a 600x1000 logical coordinate space.
 * Soles of feet sit cleanly at y = 975.
 */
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
  const slapLift = pose === 'slapKnee' ? Math.abs(Math.sin((opts.phase || 0) * 0.55)) * 0.45 : 0;

  ctx.save();

  // Horizontal mirror around character centerline (x = 300) when facing left
  if (facing === -1) {
    ctx.translate(LOGIC_W, 0);
    ctx.scale(-1, 1);
  }

  // Proportion scaling anchored to floor center (300, FOOT_Y)
  if (o.scaleX !== 1 || o.scaleY !== 1) {
    ctx.translate(300, FOOT_Y);
    ctx.scale(o.scaleX, o.scaleY);
    ctx.translate(-300, -FOOT_Y);
  }

  const bodyX = 300 + sway * 7;
  const bodyBounce = -bob * 12 - breath * 4;
  const hipY = 746 + bodyBounce;
  const shoulderY = 518 + bodyBounce;
  const headY = 336 + bodyBounce - breath * 2.5;

  // 1. LEGS (grounded at y = 975)
  drawLeg(ctx, 'L', bodyX - 42, hipY, legL, Math.max(0, legL), o);
  drawLeg(ctx, 'R', bodyX + 42, hipY, legR, Math.max(0, legR, slapLift), o);

  // 2. BACK ARM (for certain poses where left arm layers behind torso)
  const backLeft = leftPose === 'hang' || leftPose === 'holdPhone';
  if (backLeft) {
    drawArm(ctx, 'L', bodyX - 88, shoulderY, leftPose, o, opts);
  }

  // 3. TEARDROP / BEAN TORSO + HEAD SILHOUETTE
  ctx.save();
  ctx.translate(bodyX, hipY);
  ctx.rotate(tilt + sway * 0.025);
  ctx.translate(-bodyX, -hipY);

  // Teardrop torso (shirt)
  const torsoStretch = 1 + breath * 0.022;
  ctx.save();
  ctx.translate(bodyX, (shoulderY + hipY) * 0.5);
  ctx.scale(torsoStretch, 1 / Math.sqrt(torsoStretch));
  ctx.translate(-bodyX, -(shoulderY + hipY) * 0.5);

  ctx.fillStyle = o.shirt;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(bodyX, shoulderY - 56);
  ctx.bezierCurveTo(bodyX + 104, shoulderY - 46, bodyX + 116, hipY - 36, bodyX + 86, hipY + 18);
  ctx.quadraticCurveTo(bodyX, hipY + 42, bodyX - 86, hipY + 18);
  ctx.bezierCurveTo(bodyX - 116, hipY - 36, bodyX - 104, shoulderY - 46, bodyX, shoulderY - 56);
  ctx.closePath();
  ctx.fill();

  // Soft side shadow clipped inside torso
  ctx.save();
  ctx.clip();
  ctx.fillStyle = o.shirtShade;
  ctx.beginPath();
  ctx.ellipse(bodyX - 78, (shoulderY + hipY) * 0.5 + 14, 58, 150, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Collar V-neck detail
  ctx.fillStyle = o.collar;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bodyX - 36, shoulderY - 58);
  ctx.lineTo(bodyX, shoulderY - 12);
  ctx.lineTo(bodyX + 36, shoulderY - 58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Optional tie or name badge
  if (o.accessory === 'tie') {
    ctx.fillStyle = o.accentColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(bodyX - 10, shoulderY - 18);
    ctx.lineTo(bodyX + 10, shoulderY - 18);
    ctx.lineTo(bodyX + 16, shoulderY + 78);
    ctx.lineTo(bodyX, shoulderY + 104);
    ctx.lineTo(bodyX - 16, shoulderY + 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (o.accessory === 'badge') {
    ctx.fillStyle = o.accentColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(bodyX + 26, shoulderY + 18, 38, 24, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outer torso ink line
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.stroke();
  ctx.restore();

  // Bean-shaped head (slightly wider jaw / soft rounded crown)
  ctx.save();
  ctx.translate(bodyX, headY + 95);
  ctx.rotate((opts.headNod || 0) + sway * 0.03);
  ctx.translate(-bodyX, -(headY + 95));

  // Small cute ears
  ctx.fillStyle = o.skin;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(bodyX - 102, headY + 8, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bodyX + 102, headY + 8, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bean head contour
  ctx.fillStyle = o.skin;
  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(bodyX, headY - 118);
  ctx.bezierCurveTo(bodyX + 114, headY - 118, bodyX + 120, headY + 14, bodyX + 94, headY + 82);
  ctx.bezierCurveTo(bodyX + 68, headY + 126, bodyX - 68, headY + 126, bodyX - 94, headY + 82);
  ctx.bezierCurveTo(bodyX - 120, headY + 14, bodyX - 114, headY - 118, bodyX, headY - 118);
  ctx.closePath();
  ctx.fill();

  // Chin / side rim shadow inside head
  ctx.save();
  ctx.clip();
  ctx.fillStyle = o.skinShadow;
  ctx.beginPath();
  ctx.ellipse(bodyX - 88, headY + 16, 42, 128, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = PLUM_INK;
  ctx.lineWidth = 7.5;
  ctx.stroke();

  // Hair & optional cap
  drawHair(ctx, bodyX, headY, o);
  if (o.accessory === 'cap') {
    ctx.fillStyle = o.accentColor;
    ctx.strokeStyle = PLUM_INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(bodyX, headY - 56, 98, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bodyX + 34, headY - 56, 86, 16, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Facial expression + blink + lip-sync
  drawFace(ctx, bodyX, headY + 8, o, opts);
  ctx.restore();

  ctx.restore(); // end torso/head tilt transform

  // 4. FRONT ARMS
  if (!backLeft) {
    drawArm(ctx, 'L', bodyX - 88, shoulderY, leftPose, o, opts);
  }
  drawArm(ctx, 'R', bodyX + 88, shoulderY, rightPose, o, opts);

  ctx.restore();
}

/* ==================== ZERO-BUG 3D CHARACTER CARD CLASS ==================== */

export class Card {
  /**
   * @param {Object} config
   * @param {Object} config.outfit - Outfit & character appearance definition
   * @param {number} [config.height=1.78] - World-space height in meters
   * @param {number} [config.shadowScale=1.0] - Contact shadow blob multiplier
   * @param {Function} [config.drawer] - Optional custom drawer(ctx, outfit, opts)
   */
  constructor({
    outfit = {},
    height = 1.78,
    shadowScale = 1.0,
    drawer = drawBeanCharacter,
  } = {}) {
    this.outfit = mergeOutfit(outfit);
    this.height = height;
    this.width = height * (LOGIC_W / LOGIC_H);
    this.shadowScale = shadowScale;
    this.drawer = drawer;
    this.lastKey = '';
    this._worldPos = new THREE.Vector3();

    // High-res 1200x2000 transparent offscreen canvas (logical 600x1000 @ 2x)
    this.canvas = document.createElement('canvas');
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.anisotropy = 4;

    // Plane shifted so logical y = 975 (soles of feet) aligns exactly with local y = 0
    const footFrac = (LOGIC_H - FOOT_Y) / LOGIC_H; // 0.025
    const geo = new THREE.PlaneGeometry(this.width, this.height);
    geo.translate(0, this.height * (0.5 - footFrac), 0);

    // Zero-Bug Material + customDepthMaterial + Ink Pass skip flag (userData.nd)
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      fog: true,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.5,
    });
    this.mesh.userData.nd = true;

    // Ground-hugging Contact Blob shadow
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
    this.shadowMesh.position.y = 0.008;
    this.shadowMesh.renderOrder = -1;
    this.shadowMesh.userData.nd = true;

    // Root container positioned on floor
    this.group = new THREE.Group();
    this.group.userData.nd = true;
    this.group.add(this.shadowMesh);
    this.group.add(this.mesh);

    // Initial default draw so texture is never blank
    this.redraw({ pose: 'hang', expr: 'normal' });
  }

  /**
   * Build deterministic cache key from visual state to avoid redundant canvas redraws.
   */
  _makeKey(opts) {
    const q = (v, step = 100) => Math.round((v || 0) * step);
    return [
      opts.pose || 'hang',
      opts.leftPose || '',
      opts.rightPose || '',
      opts.expr || 'normal',
      opts.facing === -1 ? -1 : 1,
      opts.bothArms ? 1 : 0,
      q(opts.blink, 20),
      q(opts.mouthOpen, 25),
      q(opts.breath, 30),
      q(opts.sway, 30),
      q(opts.bob, 30),
      q(opts.tilt, 40),
      q(opts.headNod, 40),
      q(opts.legL, 30),
      q(opts.legR, 30),
      q(opts.armL, 30),
      q(opts.armR, 30),
      q(opts.phase, 10),
      opts.customKey || '',
    ].join('|');
  }

  /**
   * Force-redraw or cached-redraw the offscreen 1200x2000 transparent canvas.
   */
  redraw(opts = {}, force = false) {
    const key = this._makeKey(opts);
    if (!force && key === this.lastKey) return false;
    this.lastKey = key;

    const ctx = this.ctx;
    // Mandatory full clear (never white background)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Map 600x1000 logical rig coordinates into 1200x2000 pixels
    ctx.setTransform(CANVAS_W / LOGIC_W, 0, 0, CANVAS_H / LOGIC_H, 0, 0);
    this.drawer(ctx, this.outfit, opts);

    this.texture.needsUpdate = true;
    return true;
  }

  /**
   * Update outfit dynamically and mark dirty.
   */
  setOutfit(partialOutfit) {
    this.outfit = { ...this.outfit, ...partialOutfit };
    this.lastKey = '';
  }

  /**
   * Set world/local position of the character (feet rest at y = jumpHeight).
   */
  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
  }

  /**
   * Update character pose, ground contact shadow attenuation, and Y-axis billboarding toward camera.
   */
  update(cam, opts = {}) {
    if (opts.pos) {
      this.group.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
    }

    const liftY = Math.max(0, opts.jumpY || 0);
    this.mesh.position.y = liftY;

    // Keep contact shadow anchored on floor and shrink/soften naturally during jumps
    const shadowFade = Math.max(0.28, 1 - liftY * 0.42);
    this.shadowMesh.scale.set(shadowFade, 1, shadowFade);
    this.shadowMat.opacity = 0.88 * shadowFade;

    this.redraw(opts);

    // Forced Y-Axis Billboarding: card always faces active camera cleanly around Y
    if (cam) {
      this.group.getWorldPosition(this._worldPos);
      const yaw = Math.atan2(
        cam.position.x - this._worldPos.x,
        cam.position.z - this._worldPos.z
      );
      this.mesh.rotation.set(0, yaw - this.group.rotation.y, 0);
    }
  }

  /**
   * Clean up GPU resources.
   */
  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.customDepthMaterial.dispose();
    this.shadowMesh.geometry.dispose();
    this.shadowMat.dispose();
    this.texture.dispose();
  }
}
