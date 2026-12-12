/**
 * Clamp value v between lo and hi.
 */
export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Linear interpolation between scalars a and b.
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Linear interpolation between two 3D vectors (arrays [x,y,z] or {x,y,z}).
 * Always returns a fresh [x, y, z] tuple.
 */
export function lerp3(a, b, t) {
  const ax = Array.isArray(a) ? a[0] : a.x;
  const ay = Array.isArray(a) ? a[1] : a.y;
  const az = Array.isArray(a) ? a[2] : a.z;
  const bx = Array.isArray(b) ? b[0] : b.x;
  const by = Array.isArray(b) ? b[1] : b.y;
  const bz = Array.isArray(b) ? b[2] : b.z;
  return [
    ax + (bx - ax) * t,
    ay + (by - ay) * t,
    az + (bz - az) * t,
  ];
}

/**
 * Map frame f into normalized [0, 1] across [a, b], with optional easing function.
 */
export function ramp(f, a, b, easeFn = null) {
  if (b === a) return f >= b ? 1 : 0;
  const t = clamp((f - a) / (b - a), 0, 1);
  return typeof easeFn === 'function' ? easeFn(t) : t;
}

/**
 * Motion easing library (M).
 */
export const M = {
  smooth(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  },

  easeOut(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  },

  easeIn(t) {
    const x = clamp(t, 0, 1);
    return x * x * x;
  },

  back(t, s = 1.70158) {
    const x = clamp(t, 0, 1);
    const inv = x - 1;
    return 1 + inv * inv * ((s + 1) * inv + s);
  },

  anticip(t, s = 1.70158) {
    const x = clamp(t, 0, 1);
    return x * x * ((s + 1) * x - s);
  },

  spring(t, freq = 2.6, decay = 5.2) {
    const x = clamp(t, 0, 1);
    if (x === 0) return 0;
    if (x === 1) return 1;
    const raw = 1 - Math.exp(-decay * x) * Math.cos(Math.PI * 2 * freq * x);
    const tail = 1 - Math.exp(-decay) * Math.cos(Math.PI * 2 * freq);
    return raw / tail;
  },
};

/* ==================== CENTRIPETAL CATMULL-ROM 3D SPLINE ==================== */

function toVec3Array(p) {
  if (Array.isArray(p)) return [p[0], p[1], p[2]];
  return [p.x, p.y, p.z];
}

function dist3(a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function catmullRomSegment(p0, p1, p2, p3, u) {
  const alpha = 0.5; // Centripetal parameterization prevents loops & cusps
  const eps = 1e-4;

  const d01 = Math.max(dist3(p0, p1), eps);
  const d12 = Math.max(dist3(p1, p2), eps);
  const d23 = Math.max(dist3(p2, p3), eps);

  const t0 = 0;
  const t1 = t0 + Math.pow(d01, alpha);
  const t2 = t1 + Math.pow(d12, alpha);
  const t3 = t2 + Math.pow(d23, alpha);

  const t = lerp(t1, t2, clamp(u, 0, 1));

  const blend = (va, vb, ta, tb) => {
    const denom = tb - ta;
    const w1 = denom === 0 ? 0 : (tb - t) / denom;
    const w2 = denom === 0 ? 1 : (t - ta) / denom;
    return [
      va[0] * w1 + vb[0] * w2,
      va[1] * w1 + vb[1] * w2,
      va[2] * w1 + vb[2] * w2,
    ];
  };

  const A1 = blend(p0, p1, t0, t1);
  const A2 = blend(p1, p2, t1, t2);
  const A3 = blend(p2, p3, t2, t3);

  const B1 = blend(A1, A2, t0, t2);
  const B2 = blend(A2, A3, t1, t3);

  return blend(B1, B2, t1, t2);
}

/**
 * Evaluate a 3D Centripetal Catmull-Rom spline across control points `pts` at `u` in [0, 1].
 */
export function spline(pts, u) {
  if (!pts || pts.length === 0) return [0, 0, 0];
  if (pts.length === 1) return toVec3Array(pts[0]);

  const arr = pts.map(toVec3Array);
  if (arr.length === 2) return lerp3(arr[0], arr[1], clamp(u, 0, 1));

  const clampedU = clamp(u, 0, 1);
  const segCount = arr.length - 1;
  const scaled = clampedU * segCount;
  const idx = Math.min(Math.floor(scaled), segCount - 1);
  const localU = scaled - idx;

  // Extrapolate phantom endpoints smoothly
  const p1 = arr[idx];
  const p2 = arr[idx + 1];
  const p0 = idx > 0
    ? arr[idx - 1]
    : [p1[0] * 2 - p2[0], p1[1] * 2 - p2[1], p1[2] * 2 - p2[2]];
  const p3 = idx + 2 < arr.length
    ? arr[idx + 2]
    : [p2[0] * 2 - p1[0], p2[1] * 2 - p1[1], p2[2] * 2 - p1[2]];

  return catmullRomSegment(p0, p1, p2, p3, localU);
}

/* ==================== CAMERA KEYFRAME ENGINE ==================== */

function resolveEase(ease) {
  if (typeof ease === 'function') return ease;
  if (typeof ease === 'string' && typeof M[ease] === 'function') return M[ease];
  return M.smooth;
}

/**
 * Evaluate camera rig state from sorted keyframes `keys` at frame `f`.
 * Supports:
 *  - Smooth continuous camera moves (no dead frames via subtle organic drift)
 *  - Hard cuts (`cut: true` on target keyframe)
 *  - Camera roll (radians)
 *  - 7-frame impact flip-kick (`kicks`: array of frame numbers or `{ f, amp, dir, fovKick }`)
 */
export function camFromKeys(keys, f, { kicks = [], drift = 0.018 } = {}) {
  if (!keys || keys.length === 0) {
    return { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 42, roll: 0 };
  }

  let k0 = keys[0];
  let k1 = keys[keys.length - 1];

  if (f <= keys[0].f) {
    k0 = keys[0];
    k1 = keys[0];
  } else if (f >= keys[keys.length - 1].f) {
    k0 = keys[keys.length - 1];
    k1 = keys[keys.length - 1];
  } else {
    for (let i = 0; i < keys.length - 1; i++) {
      if (f >= keys[i].f && f <= keys[i + 1].f) {
        k0 = keys[i];
        k1 = keys[i + 1];
        break;
      }
    }
  }

  let pos;
  let look;
  let fov;
  let roll;

  const isCut = Boolean(k1.cut) || k1.f === k0.f;
  if (isCut) {
    const active = f >= k1.f ? k1 : k0;
    pos = toVec3Array(active.pos);
    look = toVec3Array(active.look);
    fov = active.fov ?? 42;
    roll = active.roll ?? 0;
  } else {
    const easeFn = resolveEase(k1.ease ?? k0.ease);
    const u = ramp(f, k0.f, k1.f, easeFn);

    if (Array.isArray(k1.path) && k1.path.length >= 2) {
      pos = spline(k1.path, u);
    } else {
      pos = lerp3(k0.pos, k1.pos, u);
    }

    if (Array.isArray(k1.lookPath) && k1.lookPath.length >= 2) {
      look = spline(k1.lookPath, u);
    } else {
      look = lerp3(k0.look, k1.look, u);
    }

    fov = lerp(k0.fov ?? 42, k1.fov ?? 42, u);
    roll = lerp(k0.roll ?? 0, k1.roll ?? 0, u);
  }

  // Continuous living handheld breath so there is never a dead static frame
  if (drift > 0) {
    pos = [
      pos[0] + Math.sin(f * 0.043) * drift,
      pos[1] + Math.sin(f * 0.067 + 1.1) * drift * 0.7,
      pos[2] + Math.cos(f * 0.031) * drift * 0.5,
    ];
    roll += Math.sin(f * 0.037 + 0.5) * 0.0025;
  }

  // 7-frame impact flip-kick envelope: sharp snap on frames 0..1, counter-flip on 2..3, settle on 4..6
  let kickX = 0;
  let kickY = 0;
  let kickZ = 0;
  let kickRoll = 0;
  let kickFov = 0;

  if (Array.isArray(kicks) && kicks.length > 0) {
    // 7-frame normalized punch profile (index 0..6)
    const rollCurve = [1.0, 0.72, -0.58, -0.32, 0.18, -0.07, 0.02];
    const joltCurve = [1.0, 0.62, -0.38, 0.22, -0.11, 0.05, 0.0];
    const fovCurve = [1.0, 0.85, 0.52, 0.28, 0.14, 0.05, 0.0];

    for (let i = 0; i < kicks.length; i++) {
      const ev = typeof kicks[i] === 'number' ? { f: kicks[i] } : kicks[i];
      const df = f - ev.f;
      if (df >= 0 && df < 7) {
        const idx0 = Math.floor(df);
        const idx1 = Math.min(6, idx0 + 1);
        const frac = df - idx0;

        const rEnv = lerp(rollCurve[idx0], rollCurve[idx1], frac);
        const jEnv = lerp(joltCurve[idx0], joltCurve[idx1], frac);
        const fEnv = lerp(fovCurve[idx0], fovCurve[idx1], frac);

        const amp = ev.amp ?? 1.0;
        const dir = ev.dir ?? (i % 2 === 0 ? 1 : -1);
        const fovPunch = ev.fovKick ?? -3.8;

        kickRoll += rEnv * 0.085 * amp * dir;
        kickX += jEnv * 0.09 * amp * dir;
        kickY += jEnv * 0.075 * amp;
        kickZ += -fEnv * 0.12 * amp;
        kickFov += fEnv * fovPunch * amp;
      }
    }
  }

  return {
    pos: [pos[0] + kickX, pos[1] + kickY, pos[2] + kickZ],
    look: [look[0] + kickX * 0.35, look[1] + kickY * 0.35, look[2]],
    fov: clamp(fov + kickFov, 18, 95),
    roll: roll + kickRoll,
  };
}

/**
 * Apply evaluated camera state to a THREE.PerspectiveCamera (including roll around look axis).
 */
export function applyCam(camera, state) {
  camera.position.set(state.pos[0], state.pos[1], state.pos[2]);
  if (Math.abs(camera.fov - state.fov) > 1e-4) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  camera.up.set(0, 1, 0);
  camera.lookAt(state.look[0], state.look[1], state.look[2]);
  if (state.roll) {
    camera.rotateZ(state.roll);
  }
}

/* ==================== CHARACTER MOTION HELPERS ==================== */

/**
 * Continuous idle breathing, body sway, and subtle head bob so characters always feel alive.
 */
export function idle(f, seed = 0) {
  const s = seed * 1.6180339;
  const breath = Math.sin(f * 0.11 + s) * 0.5 + 0.5; // 0..1 smooth inhale/exhale
  const sway = Math.sin(f * 0.055 + s * 1.3);       // -1..1 gentle lateral sway
  const bob = Math.sin(f * 0.11 + s - 0.6) * 0.5;   // -0.5..0.5 vertical breath bob
  const tilt = Math.sin(f * 0.048 + s * 0.7) * 0.035;
  const headNod = Math.sin(f * 0.085 + s * 2.1) * 0.025;
  return { breath, sway, bob, tilt, headNod };
}

/**
 * Deterministic natural eye blinking (returns 0 = open, 1 = fully closed).
 * Includes irregular intervals and occasional quick double-blinks.
 */
export function blinkAt(f, seed = 0) {
  const period = 92 + Math.floor(Math.abs(Math.sin(seed * 12.9898) * 44));
  const offset = Math.floor(Math.abs(Math.cos(seed * 78.233) * period));
  const shifted = f + offset;
  const cycleIdx = Math.floor(shifted / period);
  const local = shifted - cycleIdx * period;

  const blinkCurve = (t) => {
    if (t < 0 || t > 5) return 0;
    if (t <= 2) return M.easeIn(t / 2);
    return 1 - M.easeOut((t - 2) / 3);
  };

  let v = blinkCurve(local);

  // Occasional double-blink every few cycles
  const hash = Math.abs(Math.sin((cycleIdx + seed * 3.17) * 43.13));
  if (hash > 0.72) {
    v = Math.max(v, blinkCurve(local - 8));
  }

  return clamp(v, 0, 1);
}

/**
 * Compute walk cycle locomotion and limb phase over frame interval [a, b].
 */
export function walk(f, a, b, speed = 1) {
  const t = ramp(f, a, b);
  const active = f >= a && f <= b && b > a;

  if (!active) {
    return {
      active: false,
      t,
      phase: 0,
      stride: 0,
      legL: 0,
      legR: 0,
      armL: 0,
      armR: 0,
      bob: 0,
      lean: 0,
    };
  }

  // Smooth fade-in and fade-out of walk energy at start/end of step interval
  const edgeFrames = Math.min(6, (b - a) * 0.2);
  const envIn = edgeFrames > 0 ? clamp((f - a) / edgeFrames, 0, 1) : 1;
  const envOut = edgeFrames > 0 ? clamp((b - f) / edgeFrames, 0, 1) : 1;
  const env = M.smooth(Math.min(envIn, envOut));

  const phase = (f - a) * 0.36 * speed;
  const stride = Math.sin(phase) * env;
  const bob = Math.abs(Math.cos(phase)) * env;

  return {
    active: true,
    t,
    phase,
    stride,
    legL: stride,
    legR: -stride,
    armL: -stride * 0.8,
    armR: stride * 0.8,
    bob,
    lean: 0.06 * env * Math.sign(speed || 1),
  };
}
