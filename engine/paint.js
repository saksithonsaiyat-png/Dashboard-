import * as THREE from 'three';

/**
 * Deterministic PRNG (Mulberry32) locked to an integer seed.
 * Returns a generator function producing floats in [0, 1).
 */
export function rng(seed = 1337) {
  let a = (seed | 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create an offscreen canvas + 2D context pair.
 */
export function makeCanvas(w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

/**
 * Convert an HTMLCanvasElement into a repeating THREE.CanvasTexture.
 */
export function tex(canvas, rx = 1, ry = 1, { clamp = false } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) {
    texture.repeat.set(rx, ry);
  }
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/* ==================== COLOR & BRUSH HELPERS ==================== */

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function shiftColor(hex, dr, dg, db, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  const cr = Math.max(0, Math.min(255, Math.round(r + dr)));
  const cg = Math.max(0, Math.min(255, Math.round(g + dg)));
  const cb = Math.max(0, Math.min(255, Math.round(b + db)));
  return `rgba(${cr}, ${cg}, ${cb}, ${alpha})`;
}

function paintWash(ctx, w, h, baseHex, r, count = 140, spread = 20, alpha = 0.16) {
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h;
    const bw = 24 + r() * (w * 0.24);
    const bh = 8 + r() * (h * 0.1);
    const delta = (r() - 0.5) * 2 * spread;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r() - 0.5) * 0.5);
    ctx.fillStyle = shiftColor(baseHex, delta, delta * 0.9, delta * 0.85, alpha);
    ctx.beginPath();
    ctx.ellipse(0, 0, bw * 0.5, bh * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function handDrawnLine(ctx, x1, y1, x2, y2, r, jitter = 1.6, steps = 8) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const jx = (r() - 0.5) * jitter;
    const jy = (r() - 0.5) * jitter;
    ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/* ==================== PAINTED TEXTURE GENERATORS ==================== */

/**
 * Wooden floor/wall planks with painterly grain, knots, and dark groove seams.
 */
export function planks({
  seed = 101,
  size = 512,
  rows = 6,
  base = '#b67d4c',
  groove = '#2a1816',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);
  const rowH = size / rows;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const y0 = row * rowH;
    const toneShift = (r() - 0.5) * 28;
    ctx.fillStyle = shiftColor(base, toneShift, toneShift * 0.85, toneShift * 0.65, 1);
    ctx.fillRect(0, y0, size, rowH);

    // Subtle top highlight and bottom shade per plank
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + rowH);
    grad.addColorStop(0, 'rgba(255, 240, 215, 0.16)');
    grad.addColorStop(0.25, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(1, 'rgba(30, 14, 10, 0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, size, rowH);

    // Painted grain fibers
    for (let g = 0; g < 18; g++) {
      const gy = y0 + 4 + r() * (rowH - 8);
      ctx.strokeStyle = shiftColor(base, -36 - r() * 18, -32, -26, 0.28 + r() * 0.2);
      ctx.lineWidth = 1 + r() * 2.2;
      handDrawnLine(ctx, 0, gy, size, gy + (r() - 0.5) * 6, r, 2.2, 10);
    }

    // Occasional wood knot
    if (r() > 0.45) {
      const kx = 40 + r() * (size - 80);
      const ky = y0 + rowH * (0.28 + r() * 0.44);
      const krx = 10 + r() * 12;
      const kry = 4 + r() * 5;
      ctx.strokeStyle = shiftColor(groove, 20, 14, 12, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(kx, ky, krx, kry, (r() - 0.5) * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(kx, ky, krx * 0.5, kry * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Staggered vertical plank joint
    const jointX = ((row % 2 === 0 ? 0.28 : 0.72) + (r() - 0.5) * 0.16) * size;
    ctx.strokeStyle = groove;
    ctx.lineWidth = 3.5;
    handDrawnLine(ctx, jointX, y0, jointX, y0 + rowH, r, 1.4, 5);

    // Nail heads near joints
    ctx.fillStyle = groove;
    for (const dx of [-10, 10]) {
      ctx.beginPath();
      ctx.arc(jointX + dx, y0 + rowH * 0.28, 2.4, 0, Math.PI * 2);
      ctx.arc(jointX + dx, y0 + rowH * 0.72, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dark horizontal groove lines
  ctx.strokeStyle = groove;
  ctx.lineWidth = 4;
  for (let row = 0; row <= rows; row++) {
    const y = row * rowH;
    handDrawnLine(ctx, 0, y, size, y, r, 1.8, 12);
  }

  return tex(canvas, rx, ry);
}

/**
 * Rich painted wood grain for furniture, counters, and props.
 */
export function wood({
  seed = 102,
  size = 512,
  base = '#96613a',
  groove = '#2b1614',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  paintWash(ctx, size, size, base, r, 120, 24, 0.22);

  // Flowing painted wood rings and streaks
  for (let i = 0; i < 65; i++) {
    const y = (i / 65) * size + (r() - 0.5) * 8;
    const dark = r() > 0.3;
    ctx.strokeStyle = dark
      ? shiftColor(groove, 28, 18, 14, 0.22 + r() * 0.22)
      : shiftColor(base, 36, 28, 18, 0.18 + r() * 0.16);
    ctx.lineWidth = 1.4 + r() * 3.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const waveAmp = 4 + r() * 14;
    const waveFreq = 1 + Math.floor(r() * 2);
    const phase = r() * Math.PI * 2;
    for (let x = 0; x <= size; x += 24) {
      const wy = y + Math.sin((x / size) * Math.PI * 2 * waveFreq + phase) * waveAmp;
      ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  // Subtle dark border groove for prop edges
  ctx.strokeStyle = shiftColor(groove, 0, 0, 0, 0.45);
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, size - 5, size - 5);

  return tex(canvas, rx, ry);
}

/**
 * Painted cobblestone / masonry blocks with dark recessed mortar grooves.
 */
export function stone({
  seed = 103,
  size = 512,
  rows = 5,
  cols = 4,
  base = '#888a96',
  groove = '#24202b',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);
  const rowH = size / rows;
  const colW = size / cols;

  ctx.fillStyle = groove;
  ctx.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 1 ? colW * 0.5 : 0;
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const y = row * rowH;
      const pad = 4;
      const bw = colW - pad * 2;
      const bh = rowH - pad * 2;
      const shift = (r() - 0.5) * 38;
      const radius = 10 + r() * 8;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, bw, bh, radius);
      ctx.fillStyle = shiftColor(base, shift, shift * 0.95, shift * 1.05, 1);
      ctx.fill();
      ctx.clip();

      // Inner stone shading and speckles
      const grad = ctx.createLinearGradient(x, y, x, y + rowH);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
      grad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, 'rgba(18, 16, 26, 0.34)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, colW, rowH);

      for (let s = 0; s < 14; s++) {
        ctx.fillStyle = r() > 0.5
          ? 'rgba(255, 255, 255, 0.14)'
          : 'rgba(20, 16, 28, 0.2)';
        ctx.beginPath();
        ctx.arc(x + pad + r() * bw, y + pad + r() * bh, 1.5 + r() * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Micro crack
      if (r() > 0.55) {
        ctx.strokeStyle = shiftColor(groove, 0, 0, 0, 0.55);
        ctx.lineWidth = 1.6;
        const cx = x + pad + r() * bw * 0.7;
        const cy = y + pad + r() * bh * 0.7;
        handDrawnLine(ctx, cx, cy, cx + (r() - 0.5) * 34, cy + (r() - 0.5) * 28, r, 4, 4);
      }

      ctx.restore();

      // Bold dark ink outline around each stone
      ctx.strokeStyle = groove;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, bw, bh, radius);
      ctx.stroke();
    }
  }

  return tex(canvas, rx, ry);
}

/**
 * Painted stucco / warm plaster wall with soft trowel marks and subtle cracks.
 */
export function plaster({
  seed = 104,
  size = 512,
  base = '#ece2d0',
  groove = '#4f3e38',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  paintWash(ctx, size, size, base, r, 220, 18, 0.22);

  // Trowel arcs
  for (let i = 0; i < 60; i++) {
    const cx = r() * size;
    const cy = r() * size;
    const rad = 18 + r() * 44;
    const a0 = r() * Math.PI * 2;
    ctx.strokeStyle = r() > 0.45
      ? 'rgba(255, 255, 255, 0.22)'
      : shiftColor(groove, 30, 24, 20, 0.14);
    ctx.lineWidth = 2 + r() * 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, a0, a0 + 0.8 + r() * 1.1);
    ctx.stroke();
  }

  // Fine mineral grain
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = r() > 0.5
      ? 'rgba(255, 252, 244, 0.28)'
      : shiftColor(groove, 0, 0, 0, 0.16);
    ctx.fillRect(r() * size, r() * size, 2, 2);
  }

  // Hairline painted plaster cracks
  ctx.strokeStyle = shiftColor(groove, 0, 0, 0, 0.42);
  ctx.lineWidth = 1.8;
  for (let c = 0; c < 4; c++) {
    const sx = r() * size;
    const sy = r() * size;
    handDrawnLine(ctx, sx, sy, sx + (r() - 0.5) * 90, sy + (r() - 0.5) * 90, r, 7, 6);
  }

  return tex(canvas, rx, ry);
}

/**
 * Stylized painted grass with layered blades and dark shadow tufts.
 */
export function grass({
  seed = 105,
  size = 512,
  base = '#5da649',
  groove = '#1e3c22',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  paintWash(ctx, size, size, base, r, 160, 26, 0.25);

  // Dark base tufts for depth
  for (let i = 0; i < 190; i++) {
    const x = r() * size;
    const y = r() * size;
    const h = 10 + r() * 16;
    const lean = (r() - 0.5) * 14;
    ctx.strokeStyle = shiftColor(groove, 12, 18, 10, 0.55);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h);
    ctx.stroke();
  }

  // Bright painterly grass blades
  for (let i = 0; i < 240; i++) {
    const x = r() * size;
    const y = r() * size;
    const h = 12 + r() * 18;
    const lean = (r() - 0.5) * 16;
    const bright = r() > 0.35;
    ctx.strokeStyle = bright
      ? shiftColor(base, 36 + r() * 20, 42 + r() * 16, -8, 0.78)
      : shiftColor(base, -18, -10, -14, 0.68);
    ctx.lineWidth = 2.2 + r() * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.5, y - h * 0.65, x + lean, y - h);
    ctx.stroke();
  }

  return tex(canvas, rx, ry);
}

/**
 * Painted soil / dirt ground with pebbles, ruts, and dark organic grooves.
 */
export function dirt({
  seed = 106,
  size = 512,
  base = '#8f6746',
  groove = '#2c1c16',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  paintWash(ctx, size, size, base, r, 190, 26, 0.24);

  // Dark soil grooves / cracks
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = r() * size;
    const y = r() * size;
    ctx.strokeStyle = shiftColor(groove, 10, 8, 6, 0.36 + r() * 0.24);
    ctx.lineWidth = 1.6 + r() * 2.4;
    handDrawnLine(ctx, x, y, x + (r() - 0.5) * 65, y + (r() - 0.5) * 40, r, 5, 5);
  }

  // Painted pebbles with dark outlines
  for (let p = 0; p < 55; p++) {
    const px = r() * size;
    const py = r() * size;
    const rxP = 3 + r() * 7;
    const ryP = 2 + r() * 5;
    const ang = r() * Math.PI;
    const d = (r() - 0.5) * 45;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = shiftColor(base, d + 12, d + 10, d + 8, 0.9);
    ctx.strokeStyle = groove;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rxP, ryP, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  return tex(canvas, rx, ry);
}

/**
 * Painted ceramic / floor tiles with crisp dark grout grooves and glossy sheen.
 */
export function tiles({
  seed = 107,
  size = 512,
  grid = 4,
  base = '#d9dedc',
  accent = '#c7d3d6',
  groove = '#272530',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);
  const cell = size / grid;

  ctx.fillStyle = groove;
  ctx.fillRect(0, 0, size, size);

  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const x = gx * cell;
      const y = gy * cell;
      const pad = 3.5;
      const colHex = (gx + gy) % 2 === 0 ? base : accent;
      const shift = (r() - 0.5) * 18;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2, 5);
      ctx.fillStyle = shiftColor(colHex, shift, shift, shift, 1);
      ctx.fill();
      ctx.clip();

      // Diagonal painterly specular streak
      const grad = ctx.createLinearGradient(x, y, x + cell, y + cell);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
      grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
      grad.addColorStop(1, 'rgba(24, 24, 38, 0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cell, cell);

      // Subtle brush strokes inside tile
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(x + pad + r() * cell * 0.7, y + pad + r() * cell * 0.7, 20, 6);
      }
      ctx.restore();

      // Dark tile outline groove
      ctx.strokeStyle = groove;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2, 5);
      ctx.stroke();
    }
  }

  return tex(canvas, rx, ry);
}

/**
 * Painted woven fabric / upholstery texture with thread crosshatch and stitch grooves.
 */
export function fabric({
  seed = 108,
  size = 512,
  base = '#556c96',
  groove = '#1e2233',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  paintWash(ctx, size, size, base, r, 120, 20, 0.2);

  // Horizontal & vertical woven fibers
  const step = 8;
  for (let y = 0; y < size; y += step) {
    ctx.strokeStyle = y % 16 === 0
      ? shiftColor(base, 26, 26, 30, 0.28)
      : shiftColor(groove, 10, 12, 18, 0.26);
    ctx.lineWidth = 2;
    handDrawnLine(ctx, 0, y, size, y, r, 0.9, 10);
  }

  for (let x = 0; x < size; x += step) {
    ctx.strokeStyle = x % 16 === 0
      ? shiftColor(base, 22, 22, 26, 0.22)
      : shiftColor(groove, 10, 12, 18, 0.28);
    ctx.lineWidth = 2;
    handDrawnLine(ctx, x, 0, x, size, r, 0.9, 10);
  }

  // Soft cloth crease grooves
  for (let c = 0; c < 6; c++) {
    const sy = r() * size;
    ctx.strokeStyle = shiftColor(groove, 0, 0, 0, 0.28);
    ctx.lineWidth = 3;
    handDrawnLine(ctx, 0, sy, size, sy + (r() - 0.5) * 40, r, 6, 8);
  }

  return tex(canvas, rx, ry);
}

/**
 * Classroom / cafe chalkboard with dark slate base, chalk dust streaks, and faint writing marks.
 */
export function chalkboard({
  seed = 109,
  size = 512,
  base = '#243c33',
  groove = '#121d19',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Dusty erased chalk clouds
  for (let i = 0; i < 95; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 24 + r() * 68;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, `rgba(235, 242, 238, ${0.04 + r() * 0.05})`);
    g.addColorStop(1, 'rgba(235, 242, 238, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal eraser wipes
  ctx.lineCap = 'round';
  for (let s = 0; s < 16; s++) {
    const sx = r() * size;
    const sy = r() * size;
    ctx.strokeStyle = `rgba(245, 248, 245, ${0.05 + r() * 0.05})`;
    ctx.lineWidth = 14 + r() * 20;
    handDrawnLine(ctx, sx, sy, sx + 80 + r() * 90, sy - 30 + r() * 60, r, 4, 5);
  }

  // Scratches and slate border groove
  for (let k = 0; k < 28; k++) {
    const sx = r() * size;
    const sy = r() * size;
    ctx.strokeStyle = shiftColor(groove, 0, 0, 0, 0.35);
    ctx.lineWidth = 1.4;
    handDrawnLine(ctx, sx, sy, sx + (r() - 0.5) * 40, sy + (r() - 0.5) * 18, r, 2, 4);
  }

  ctx.strokeStyle = groove;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  return tex(canvas, rx, ry);
}

/**
 * Painted chessboard / checkered floor with hand-painted wear and dark grid grooves.
 */
export function chessboard({
  seed = 110,
  size = 512,
  squares = 8,
  light = '#ede5d5',
  dark = '#332c3b',
  groove = '#1b1420',
  rx = 1,
  ry = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const r = rng(seed);
  const cell = size / squares;

  for (let row = 0; row < squares; row++) {
    for (let col = 0; col < squares; col++) {
      const isLight = (row + col) % 2 === 0;
      const hex = isLight ? light : dark;
      const shift = (r() - 0.5) * 16;
      const x = col * cell;
      const y = row * cell;

      ctx.fillStyle = shiftColor(hex, shift, shift, shift, 1);
      ctx.fillRect(x, y, cell, cell);

      // Subtle painted brush highlight inside each square
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 4, y + 4, cell - 8, cell * 0.25);

      // Painted wear specks
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = isLight ? 'rgba(40,30,45,0.08)' : 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        ctx.arc(x + r() * cell, y + r() * cell, 1.5 + r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Dark painted groove grid lines
  ctx.strokeStyle = groove;
  ctx.lineWidth = 3.2;
  for (let i = 0; i <= squares; i++) {
    const pos = i * cell;
    handDrawnLine(ctx, 0, pos, size, pos, r, 1.1, 10);
    handDrawnLine(ctx, pos, 0, pos, size, r, 1.1, 10);
  }

  return tex(canvas, rx, ry);
}

/**
 * Soft radial gradient blob texture for underfoot contact shadows.
 */
export function radial({
  size = 256,
  color = '26, 16, 34',
  innerAlpha = 0.52,
  midAlpha = 0.22,
} = {}) {
  const { canvas, ctx } = makeCanvas(size, size);
  const half = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(half, half, size * 0.04, half, half, half * 0.94);
  grad.addColorStop(0, `rgba(${color}, ${innerAlpha})`);
  grad.addColorStop(0.55, `rgba(${color}, ${midAlpha})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return tex(canvas, 1, 1, { clamp: true });
}
