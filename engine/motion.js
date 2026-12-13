export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerp3(a, b, t) {
  const ax = Array.isArray(a) ? a[0] : a.x;
  const ay = Array.isArray(a) ? a[1] : a.y;
  const az = Array.isArray(a) ? a[2] : a.z;
  const bx = Array.isArray(b) ? b[0] : b.x;
  const by = Array.isArray(b) ? b[1] : b.y;
  const bz = Array.isArray(b) ? b[2] : b.z;
  return [ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t];
}

export function ramp(f, a, b, easeFn = null) {
  if (b === a) return f >= b ? 1 : 0;
  const t = clamp((f - a) / (b - a), 0, 1);
  return typeof easeFn === 'function' ? easeFn(t) : t;
}

export const M = {
  smooth(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  },
  smoother(t) {
    const x = clamp(t, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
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
    if (x === 0 || x === 1) return x;
    const raw = 1 - Math.exp(-decay * x) * Math.cos(Math.PI * 2 * freq * x);
    const tail = 1 - Math.exp(-decay) * Math.cos(Math.PI * 2 * freq);
    return raw / tail;
  },
};

function toVec3(p) {
  return Array.isArray(p) ? [p[0], p[1], p[2]] : [p.x, p.y, p.z];
}

function dist3(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function catmullSegment(p0, p1, p2, p3, u) {
  const alpha = 0.5, eps = 1e-4;
  const t0 = 0;
  const t1 = Math.pow(Math.max(dist3(p0, p1), eps), alpha);
  const t2 = t1 + Math.pow(Math.max(dist3(p1, p2), eps), alpha);
  const t3 = t2 + Math.pow(Math.max(dist3(p2, p3), eps), alpha);
  const t = lerp(t1, t2, clamp(u, 0, 1));
  const b = (va, vb, ta, tb) => {
    const d = tb - ta;
    const w1 = d === 0 ? 0 : (tb - t) / d;
    const w2 = d === 0 ? 1 : (t - ta) / d;
    return [va[0] * w1 + vb[0] * w2, va[1] * w1 + vb[1] * w2, va[2] * w1 + vb[2] * w2];
  };
  return b(b(b(p0, p1, t0, t1), b(p1, p2, t1, t2), t0, t2), b(b(p1, p2, t1, t2), b(p2, p3, t2, t3), t1, t3), t1, t2);
}

export function spline(pts, u) {
  if (!pts || pts.length === 0) return [0, 0, 0];
  if (pts.length === 1) return toVec3(pts[0]);
  const arr = pts.map(toVec3);
  if (arr.length === 2) return lerp3(arr[0], arr[1], clamp(u, 0, 1));

  const cu = clamp(u, 0, 1);
  const segs = arr.length - 1;
  const idx = Math.min(Math.floor(cu * segs), segs - 1);
  const lu = cu * segs - idx;
  const p1 = arr[idx], p2 = arr[idx + 1];
  const p0 = idx > 0 ? arr[idx - 1] : [p1[0] * 2 - p2[0], p1[1] * 2 - p2[1], p1[2] * 2 - p2[2]];
  const p3 = idx + 2 < arr.length ? arr[idx + 2] : [p2[0] * 2 - p1[0], p2[1] * 2 - p1[1], p2[2] * 2 - p1[2]];
  return catmullSegment(p0, p1, p2, p3, lu);
}

function resolveEase(ease) {
  if (typeof ease === 'function') return ease;
  if (typeof ease === 'string' && typeof M[ease] === 'function') return M[ease];
  return M.smoother;
}

/**
 * V7 Cinematic Camera Keyframes — steady, unhurried drift (0.008) & smooth easing.
 */
export function camFromKeys(keys, f, { kicks = [], drift = 0.008 } = {}) {
  if (!keys || keys.length === 0) return { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 40, roll: 0 };

  let k0 = keys[0], k1 = keys[keys.length - 1];
  if (f <= keys[0].f) { k0 = k1 = keys[0]; }
  else if (f >= keys[keys.length - 1].f) { k0 = k1 = keys[keys.length - 1]; }
  else {
    for (let i = 0; i < keys.length - 1; i++) {
      if (f >= keys[i].f && f <= keys[i + 1].f) { k0 = keys[i]; k1 = keys[i + 1]; break; }
    }
  }

  let pos, look, fov, roll;
  if (Boolean(k1.cut) || k1.f === k0.f) {
    const active = f >= k1.f ? k1 : k0;
    pos = toVec3(active.pos);
    look = toVec3(active.look);
    fov = active.fov ?? 40;
    roll = active.roll ?? 0;
  } else {
    const u = ramp(f, k0.f, k1.f, resolveEase(k1.ease ?? k0.ease));
    pos = Array.isArray(k1.path) && k1.path.length >= 2 ? spline(k1.path, u) : lerp3(k0.pos, k1.pos, u);
    look = Array.isArray(k1.lookPath) && k1.lookPath.length >= 2 ? spline(k1.lookPath, u) : lerp3(k0.look, k1.look, u);
    fov = lerp(k0.fov ?? 40, k1.fov ?? 40, u);
    roll = lerp(k0.roll ?? 0, k1.roll ?? 0, u);
  }

  // Subtle living breath (half the old jitter so shots look composed and cinematic)
  if (drift > 0) {
    pos = [
      pos[0] + Math.sin(f * 0.032) * drift,
      pos[1] + Math.sin(f * 0.051 + 1.1) * drift * 0.65,
      pos[2] + Math.cos(f * 0.025) * drift * 0.45,
    ];
    roll += Math.sin(f * 0.028 + 0.4) * 0.0012;
  }

  // Soft 7-frame impact kick
  let kx = 0, ky = 0, kz = 0, kr = 0, kfov = 0;
  if (Array.isArray(kicks) && kicks.length > 0) {
    const rc = [1.0, 0.65, -0.45, -0.22, 0.12, -0.05, 0.0];
    const jc = [1.0, 0.58, -0.32, 0.18, -0.08, 0.03, 0.0];
    const fc = [1.0, 0.80, 0.48, 0.24, 0.10, 0.03, 0.0];
    for (let i = 0; i < kicks.length; i++) {
      const ev = typeof kicks[i] === 'number' ? { f: kicks[i] } : kicks[i];
      const df = f - ev.f;
      if (df >= 0 && df < 7) {
        const i0 = Math.floor(df), i1 = Math.min(6, i0 + 1), fr = df - i0;
        const amp = ev.amp ?? 0.75;
        const dir = ev.dir ?? (i % 2 === 0 ? 1 : -1);
        kr += lerp(rc[i0], rc[i1], fr) * 0.055 * amp * dir;
        kx += lerp(jc[i0], jc[i1], fr) * 0.065 * amp * dir;
        ky += lerp(jc[i0], jc[i1], fr) * 0.055 * amp;
        kz += -lerp(fc[i0], fc[i1], fr) * 0.09 * amp;
        kfov += lerp(fc[i0], fc[i1], fr) * (ev.fovKick ?? -2.8) * amp;
      }
    }
  }

  return {
    pos: [pos[0] + kx, pos[1] + ky, pos[2] + kz],
    look: [look[0] + kx * 0.3, look[1] + ky * 0.3, look[2]],
    fov: clamp(fov + kfov, 18, 90),
    roll: roll + kr,
  };
}

/**
 * Helper: Gentle orbital camera around a focus point for smooth reveals.
 */
export function orbitCam(center, radius, height, startAngle, endAngle, u, fov = 38) {
  const ang = lerp(startAngle, endAngle, M.smoother(u));
  return {
    pos: [center[0] + Math.sin(ang) * radius, center[1] + height, center[2] + Math.cos(ang) * radius],
    look: [center[0], center[1], center[2]],
    fov,
    roll: 0,
  };
}

/**
 * Helper: Smooth dolly in/out along sightline.
 */
export function dollyCam(look, fromPos, toPos, u, fovFrom = 40, fovTo = 34) {
  const e = M.smoother(u);
  return { pos: lerp3(fromPos, toPos, e), look: toVec3(look), fov: lerp(fovFrom, fovTo, e), roll: 0 };
}

export function applyCam(camera, state) {
  camera.position.set(state.pos[0], state.pos[1], state.pos[2]);
  if (Math.abs(camera.fov - state.fov) > 1e-4) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  camera.up.set(0, 1, 0);
  camera.lookAt(state.look[0], state.look[1], state.look[2]);
  if (state.roll) camera.rotateZ(state.roll);
}

export function idle(f, seed = 0) {
  const s = seed * 1.6180339;
  return {
    breath: Math.sin(f * 0.11 + s) * 0.5 + 0.5,
    sway: Math.sin(f * 0.055 + s * 1.3),
    bob: Math.sin(f * 0.11 + s - 0.6) * 0.5,
    tilt: Math.sin(f * 0.048 + s * 0.7) * 0.032,
    headNod: Math.sin(f * 0.085 + s * 2.1) * 0.025,
  };
}

/**
 * Lively cartoon squash-and-stretch + bounce driven by talking or emotion.
 */
export function talkBounce(f, mouthOpen = 0, mode = 'normal', seed = 0) {
  const s = seed * 2.13;
  if (mode === 'laugh') {
    const hop = Math.abs(Math.sin(f * 0.48 + s));
    return { squash: -0.06 + hop * 0.12, jumpY: hop * 0.09, bodyTilt: Math.sin(f * 0.24 + s) * 0.07 };
  }
  if (mode === 'shock') {
    const jitter = Math.sin(f * 1.35 + s) * 0.04;
    return { squash: 0.08, jumpY: Math.abs(Math.sin(f * 0.6 + s)) * 0.06, bodyTilt: jitter };
  }
  if (mode === 'angry') {
    const stomp = Math.abs(Math.sin(f * 0.42 + s));
    return { squash: -0.05 + stomp * 0.09, jumpY: stomp * 0.05, bodyTilt: -0.05 + Math.sin(f * 0.42) * 0.04 };
  }
  // Natural speaking squash & nod emphasis
  const speakLift = mouthOpen * 0.055;
  return {
    squash: speakLift * Math.sin(f * 0.45 + s),
    jumpY: mouthOpen > 0.35 ? Math.abs(Math.sin(f * 0.35 + s)) * 0.025 : 0,
    bodyTilt: Math.sin(f * 0.12 + s) * (0.02 + mouthOpen * 0.045),
  };
}

export function blinkAt(f, seed = 0) {
  const period = 88 + Math.floor(Math.abs(Math.sin(seed * 12.9898) * 42));
  const offset = Math.floor(Math.abs(Math.cos(seed * 78.233) * period));
  const shifted = f + offset;
  const cycleIdx = Math.floor(shifted / period);
  const local = shifted - cycleIdx * period;
  const curve = (t) => (t < 0 || t > 5 ? 0 : t <= 2 ? M.easeIn(t / 2) : 1 - M.easeOut((t - 2) / 3));
  let v = curve(local);
  if (Math.abs(Math.sin((cycleIdx + seed * 3.17) * 43.13)) > 0.72) v = Math.max(v, curve(local - 8));
  return clamp(v, 0, 1);
}

export function walk(f, a, b, speed = 1) {
  const t = ramp(f, a, b);
  const active = f >= a && f <= b && b > a;
  if (!active) return { active: false, t, phase: 0, stride: 0, legL: 0, legR: 0, armL: 0, armR: 0, bob: 0, lean: 0 };
  const edge = Math.min(6, (b - a) * 0.2);
  const env = M.smooth(Math.min(edge > 0 ? clamp((f - a) / edge, 0, 1) : 1, edge > 0 ? clamp((b - f) / edge, 0, 1) : 1));
  const phase = (f - a) * 0.36 * speed;
  const stride = Math.sin(phase) * env;
  return {
    active: true, t, phase, stride,
    legL: stride, legR: -stride,
    armL: -stride * 0.8, armR: stride * 0.8,
    bob: Math.abs(Math.cos(phase)) * env,
    lean: 0.07 * env * Math.sign(speed || 1),
  };
}
