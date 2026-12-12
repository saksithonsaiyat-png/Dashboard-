import * as THREE from 'three';
import { clamp, M } from './motion.js';
import { decodeWavFile, mixOfflineAudio, computeLipSync } from './audio-mixer.js';
import { exportVideo } from './mp4-exporter.js';

export const VIDEO_W = 1920;
export const VIDEO_H = 1080;
export const DEFAULT_FPS = 30;

/* ==================== GLSL SHADERS (4-PASS PIPELINE) ==================== */

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const ND_WORLD_VERT = /* glsl */ `
  varying vec3 vViewNormal;
  varying float vLinearDepth;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewNormal = normalize(normalMatrix * normal);
    vLinearDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ND_WORLD_FRAG = /* glsl */ `
  uniform float uFar;
  varying vec3 vViewNormal;
  varying float vLinearDepth;
  void main() {
    vec3 encN = normalize(vViewNormal) * 0.4 + 0.5;
    float normDepth = clamp(vLinearDepth / uFar, 0.0001, 0.999);
    gl_FragColor = vec4(encN, normDepth);
  }
`;

const ND_CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vLinearDepth;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vLinearDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ND_CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uAlphaTest;
  uniform float uFar;
  varying vec2 vUv;
  varying float vLinearDepth;
  void main() {
    if (texture2D(uMap, vUv).a < uAlphaTest) discard;
    gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(vLinearDepth / uFar, 0.0001, 0.999));
  }
`;

const INK_GRADE_FRAG = /* glsl */ `
  uniform sampler2D uColorTex, uNdTex;
  uniform vec2 uTexel;
  uniform float uFar, uInkStrength, uInkRadius, uDepthThresh, uNormalThresh;
  uniform float uSaturation, uGain, uLift, uVignette, uFlash;
  varying vec2 vUv;

  bool isCard(vec4 nd) { return (nd.r + nd.g + nd.b) < 0.05 && nd.a < 0.9995; }
  bool isSky(vec4 nd)  { return nd.a >= 0.9995; }
  vec3 decN(vec4 nd)   { return normalize((nd.rgb - 0.5) / 0.4); }

  void main() {
    vec3 col = texture2D(uColorTex, vUv).rgb;
    vec4 ndC = texture2D(uNdTex, vUv);
    float edge = 0.0;

    if (!isCard(ndC) && !isSky(ndC) && uInkStrength > 0.001) {
      float dC = ndC.a * uFar;
      vec3 nC = decN(ndC);
      vec2 dirs[8];
      dirs[0] = vec2(1.,0.); dirs[1] = vec2(-1.,0.); dirs[2] = vec2(0.,1.); dirs[3] = vec2(0.,-1.);
      dirs[4] = vec2(.7071,.7071); dirs[5] = vec2(-.7071,.7071); dirs[6] = vec2(.7071,-.7071); dirs[7] = vec2(-.7071,-.7071);

      float maxD = 0.0, maxN = 0.0;
      for (int i = 0; i < 8; i++) {
        for (int r = 0; r < 2; r++) {
          float rad = r == 0 ? uInkRadius * 0.85 : uInkRadius * 1.6;
          vec4 tap = texture2D(uNdTex, vUv + dirs[i] * uTexel * rad);
          if (!isCard(tap)) {
            float dt = tap.a * uFar;
            float rel = abs(dt - dC) / max(dC, 0.35);
            maxD = max(maxD, dt > dC ? rel * (r == 0 ? 1.0 : 0.72) : rel * 0.3);
            if (!isSky(tap)) {
              float ndiff = 1.0 - max(0.0, dot(nC, decN(tap)));
              maxN = max(maxN, ndiff * (r == 0 ? 1.0 : 0.7));
            }
          }
        }
      }
      float dMask = smoothstep(uDepthThresh, uDepthThresh * 2.3, maxD);
      float nMask = smoothstep(uNormalThresh, uNormalThresh * 2.0, maxN);
      float fade = 1.0 - smoothstep(uFar * 0.45, uFar * 0.88, dC);
      edge = clamp(max(dMask, nMask * 0.88) * uInkStrength * fade, 0.0, 1.0);
    }

    col = mix(col, vec3(0.001, 0.001, 0.0015), edge);
    col = max(vec3(0.0), col * uGain + vec3(uLift));
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(luma), col, uSaturation);
    vec2 q = (vUv - 0.5) * vec2(1.1, 1.0);
    col *= clamp(1.0 - dot(q, q) * uVignette, 0.45, 1.0);
    col = mix(col, vec3(1.0), clamp(uFlash, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DOF_48_FRAG = /* glsl */ `
  uniform sampler2D uInkTex, uNdTex;
  uniform vec2 uTexel;
  uniform float uFar, uFocus, uCinf;
  varying vec2 vUv;

  vec3 linToSrgb(vec3 c) {
    vec3 cl = max(c, vec3(0.0));
    return mix(cl * 12.92, 1.055 * pow(cl, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), cl));
  }

  float coc(float d) {
    return clamp(abs(max(d, 0.15) - max(uFocus, 0.25)) / max(d, 0.15) * uCinf, 0.0, 16.0);
  }

  void main() {
    vec3 center = texture2D(uInkTex, vUv).rgb;
    float d0 = texture2D(uNdTex, vUv).a * uFar;
    float c0 = coc(d0);
    if (uCinf <= 0.05 || c0 < 0.35) {
      gl_FragColor = vec4(linToSrgb(center), 1.0);
      return;
    }
    vec3 acc = center; float wsum = 1.0;
    for (int i = 0; i < 48; i++) {
      float fi = float(i) + 0.5;
      float rn = sqrt(fi / 48.0);
      float th = fi * 2.39996323;
      vec2 uv = clamp(vUv + vec2(cos(th), sin(th)) * rn * c0 * uTexel, vec2(0.001), vec2(0.999));
      float ds = texture2D(uNdTex, uv).a * uFar;
      float cs = coc(ds);
      float dist = rn * c0;
      float w = ds + 0.18 < d0
        ? smoothstep(dist - 0.75, dist + 0.75, cs)
        : smoothstep(0.45, 2.2, c0) * smoothstep(dist - 0.75, dist + 0.75, max(cs, c0 * 0.85));
      if (w > 0.001) { acc += texture2D(uInkTex, uv).rgb * w; wsum += w; }
    }
    gl_FragColor = vec4(linToSrgb(acc / max(wsum, 1.0)), 1.0);
  }
`;

/* ==================== SURVIVAL DEBT HUD & CAPTIONS ==================== */

function drawSurvivalHud(ctx, hud, frame) {
  if (!hud) return;
  ctx.save();

  const x0 = 44, y0 = 36;
  ctx.fillStyle = 'rgba(12, 16, 26, 0.82)';
  ctx.strokeStyle = hud.alert ? '#ff3b30' : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x0, y0, 420, 102, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffe047';
  ctx.font = '800 34px "Kanit", sans-serif';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${hud.day} / ${hud.maxDay || 720}`, x0 + 22, y0 + 12);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px "Kanit", sans-serif';
  ctx.fillText(hud.chapterTitle || '', x0 + 22, y0 + 58, 376);

  const wR = 470, xR = VIDEO_W - wR - 44;
  const pulse = hud.alert ? (0.5 + 0.5 * Math.sin(frame * 0.35)) : 0;
  ctx.fillStyle = hud.alert
    ? `rgba(${Math.round(45 + 65 * pulse)}, 12, 18, 0.88)`
    : 'rgba(12, 16, 26, 0.82)';
  ctx.strokeStyle = hud.debt <= 0 ? '#ffe047' : hud.alert ? '#ff3b30' : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(xR, y0, wR, 142, 20);
  ctx.fill();
  ctx.stroke();

  const isZero = (hud.debt || 0) <= 0;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Kanit", sans-serif';
  ctx.fillText('ยอดหนี้คงเหลือ', xR + 22, y0 + 14);

  ctx.textAlign = 'right';
  ctx.fillStyle = isZero ? '#ffe047' : '#ff5252';
  ctx.font = '800 38px "Kanit", sans-serif';
  ctx.fillText(isZero ? '0 ฿' : `-${Math.round(hud.debt).toLocaleString()} ฿`, xR + wR - 22, y0 + 8);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Kanit", sans-serif';
  ctx.fillText('เงินสดติดตัว', xR + 22, y0 + 58);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4ade80';
  ctx.font = '700 26px "Kanit", sans-serif';
  ctx.fillText(`${Math.round(hud.cash || 0).toLocaleString()} ฿`, xR + wR - 22, y0 + 54);

  const hp = clamp(hud.hp ?? 100, 0, 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = hp <= 20 ? '#ff5252' : '#cbd5e1';
  ctx.font = '700 18px "Kanit", sans-serif';
  ctx.fillText(`HP ${Math.round(hp)}%`, xR + 22, y0 + 100);

  const barX = xR + 116, barY = y0 + 102, barW = wR - 138, barH = 20;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 10);
  ctx.fill();

  ctx.fillStyle = hp <= 20 ? '#ff3b30' : hp <= 50 ? '#fbbf24' : '#2dd4bf';
  ctx.beginPath();
  ctx.roundRect(barX, barY, Math.max(8, (barW * hp) / 100), barH, 10);
  ctx.fill();

  ctx.restore();
}

function parseSubtitleSpans(entry) {
  if (!entry) return [];
  const raw = String(entry.text ?? '');
  if (!raw) return [];
  const spans = [];
  const rx = /\[([yr])\](.*?)\[\/\1\]/g;
  let last = 0, m;
  while ((m = rx.exec(raw)) !== null) {
    if (m.index > last) spans.push({ text: raw.slice(last, m.index), color: '#FFFFFF' });
    spans.push({ text: m[2], color: m[1] === 'y' ? '#FFE047' : '#FF3B30' });
    last = rx.lastIndex;
  }
  if (last < raw.length) spans.push({ text: raw.slice(last), color: '#FFFFFF' });
  return spans;
}

function drawThaiSubtitle(ctx, entry, frame) {
  const spans = parseSubtitleSpans(entry);
  if (!spans.length) return;
  const fullText = spans.map((s) => s.text).join('');
  const age = Math.max(0, frame - (entry.start ?? 0));
  const pop = age < 4 ? 0.88 + 0.12 * M.back(age / 4) : 1.0;

  ctx.save();
  let fontSize = entry.size || 58;
  ctx.font = `800 ${fontSize}px "Kanit", sans-serif`;
  while (ctx.measureText(fullText).width > VIDEO_W * 0.84 && fontSize > 34) {
    fontSize -= 2;
    ctx.font = `800 ${fontSize}px "Kanit", sans-serif`;
  }

  ctx.translate(VIDEO_W * 0.5, VIDEO_H * 0.90);
  ctx.scale(pop, pop);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';

  const widths = spans.map((s) => ctx.measureText(s.text).width);
  let cx = -widths.reduce((a, b) => a + b, 0) * 0.5;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.88)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 14;
  let sx = cx;
  for (let i = 0; i < spans.length; i++) {
    ctx.strokeText(spans[i].text, sx, 0);
    sx += widths[i];
  }
  ctx.restore();

  for (let i = 0; i < spans.length; i++) {
    ctx.fillStyle = spans[i].color;
    ctx.fillText(spans[i].text, cx, 0);
    cx += widths[i];
  }
  ctx.restore();
}

function drawSummaryCard(ctx, card, frame, totalFrames, fps) {
  if (!card) return;
  const dur = Math.max(1, Math.round((card.durationSec ?? 2.2) * fps));
  const start = totalFrames - dur;
  if (frame < start) return;

  const p = clamp((frame - start) / 14, 0, 1);
  const eased = M.easeOut(p);
  ctx.save();
  ctx.fillStyle = `rgba(8, 10, 18, ${0.68 * eased})`;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

  const cw = 1120, ch = 560;
  ctx.translate(VIDEO_W * 0.5, VIDEO_H * 0.5);
  ctx.scale(0.92 + 0.08 * M.back(p), 0.92 + 0.08 * M.back(p));
  ctx.globalAlpha = eased;

  ctx.fillStyle = 'rgba(20, 24, 38, 0.96)';
  ctx.strokeStyle = card.accent || '#FFE047';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 32);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = card.accent || '#FFE047';
  ctx.font = '800 32px "Kanit", sans-serif';
  ctx.fillText(card.badge || 'บทสรุป', 0, -ch * 0.5 + 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Kanit", sans-serif';
  ctx.fillText(card.title || '', 0, -ch * 0.5 + 132, cw - 80);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 34px "Kanit", sans-serif';
  ctx.fillText(card.subtitle || '', 0, -ch * 0.5 + 198, cw - 80);

  ctx.textAlign = 'left';
  ctx.font = '700 32px "Kanit", sans-serif';
  let y = -18;
  for (const b of (card.bullets || [])) {
    ctx.fillStyle = card.accent || '#FFE047';
    ctx.beginPath(); ctx.arc(-cw * 0.42, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(b, -cw * 0.42 + 28, y, cw - 140);
    y += 66;
  }

  if (card.cta) {
    ctx.textAlign = 'center';
    ctx.fillStyle = card.accent || '#FFE047';
    ctx.font = '800 30px "Kanit", sans-serif';
    ctx.fillText(card.cta, 0, ch * 0.5 - 52);
  }
  ctx.restore();
}

/* ==================== ENGINE STATE & PIPELINE ==================== */

const state = {
  initialized: false, story: null, fps: DEFAULT_FPS, totalFrames: 300, currentFrame: 0,
  playing: false, exporting: false, showSubs: true, enableBgmSfx: true,
  webglCanvas: null, renderer: null, scene: null, camera: null,
  rtColor: null, rtNd: null, rtInk: null, postCam: null,
  inkScene: null, inkMat: null, dofScene: null, dofMat: null,
  ndWorldMat: null, ndCardMatCache: new WeakMap(),
  compositeCanvas: null, compositeCtx: null,
  voiceBuffer: null, lipSyncCurve: null, mixedBufferCache: null, mixedCacheDirty: true,
  audioCtx: null, audioSource: null, playStartWallMs: 0, playStartFrame: 0, rafId: 0,
  lastContactCanvas: null, dom: {},
};

const fmtTime = (s) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:${(Math.max(0, s) % 60).toFixed(1).padStart(4, '0')}`;

function getShots() {
  const s = state.story?.shots;
  if (Array.isArray(s) && s.length) return s.map((x, i) => ({ index: i + 1, label: x.name || `Shot ${i + 1}`, start: x.start ?? 0, end: x.end ?? 0 }));
  return [{ index: 1, label: 'Shot 1', start: 0, end: state.totalFrames - 1 }];
}

function updateHud(f) {
  const cf = clamp(Math.round(f), 0, state.totalFrames - 1);
  if (state.dom.scrubber && !state.dom.scrubber.matches(':active')) state.dom.scrubber.value = String(cf);
  if (state.dom.frameDisplay) state.dom.frameDisplay.textContent = `F ${cf} / ${state.totalFrames - 1}`;
  if (state.dom.timeDisplay) state.dom.timeDisplay.textContent = `${fmtTime(cf / state.fps)} / ${fmtTime(state.totalFrames / state.fps)}`;
  if (state.dom.hudShot) {
    const sh = getShots().find((x) => cf >= x.start && cf <= x.end) || getShots()[0];
    state.dom.hudShot.textContent = sh.label;
  }
}

async function ensureMixedAudio() {
  if (!state.mixedCacheDirty && state.mixedBufferCache) return state.mixedBufferCache;
  // If BGM/SFX is OFF and WAV is loaded, return voiceBuffer directly (instant, zero memory overhead)
  if (!state.enableBgmSfx && state.voiceBuffer) {
    state.mixedBufferCache = state.voiceBuffer;
    state.mixedCacheDirty = false;
    return state.mixedBufferCache;
  }
  state.mixedBufferCache = await mixOfflineAudio(
    state.voiceBuffer, state.totalFrames / state.fps, state.story?.audioCues || {}, state.enableBgmSfx
  );
  state.mixedCacheDirty = false;
  return state.mixedBufferCache;
}

function stopAudio() {
  if (state.audioSource) {
    try { state.audioSource.stop(); state.audioSource.disconnect(); } catch {}
    state.audioSource = null;
  }
}

function pausePlayback() {
  state.playing = false;
  cancelAnimationFrame(state.rafId);
  stopAudio();
  if (state.dom.btnPlay) state.dom.btnPlay.textContent = '▶ เล่น';
  if (!state.exporting && state.dom.hudStatus) state.dom.hudStatus.textContent = 'หยุดชั่วคราว';
}

function startPlayback() {
  if (state.exporting) return;
  if (state.currentFrame >= state.totalFrames - 1) state.currentFrame = 0;
  state.playing = true;
  if (state.dom.btnPlay) state.dom.btnPlay.textContent = '⏸ หยุด';
  if (state.dom.hudStatus) state.dom.hudStatus.textContent = 'กำลังเล่น';
  stopAudio();

  // Instant preview playback: play uploaded WAV directly without blocking on 7-min offline BGM synthesis
  if (state.voiceBuffer) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!state.audioCtx) state.audioCtx = new AC();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
      const src = state.audioCtx.createBufferSource();
      src.buffer = state.voiceBuffer;
      src.connect(state.audioCtx.destination);
      const offset = Math.min(state.currentFrame / state.fps, Math.max(0, state.voiceBuffer.duration - 0.02));
      src.start(0, offset);
      state.audioSource = src;
    } catch {}
  }

  // Always drive playhead via performance.now() so iOS AudioContext never freezes frames at 00:00.0
  state.playStartWallMs = performance.now();
  state.playStartFrame = state.currentFrame;

  const tick = () => {
    if (!state.playing) return;
    const elapsedSec = Math.max(0, (performance.now() - state.playStartWallMs) / 1000);
    const tf = Math.floor(state.playStartFrame + elapsedSec * state.fps);
    if (tf >= state.totalFrames) {
      pausePlayback();
      state.currentFrame = state.totalFrames - 1;
      renderFrame(state.currentFrame);
      updateHud(state.currentFrame);
      return;
    }
    if (tf !== state.currentFrame) {
      state.currentFrame = tf;
      renderFrame(tf);
      updateHud(tf);
    }
    state.rafId = requestAnimationFrame(tick);
  };
  cancelAnimationFrame(state.rafId);
  state.rafId = requestAnimationFrame(tick);
}

function getCardNdMat(map, alphaTest = 0.5) {
  let mat = state.ndCardMatCache.get(map);
  if (!mat) {
    mat = new THREE.ShaderMaterial({
      vertexShader: ND_CARD_VERT, fragmentShader: ND_CARD_FRAG,
      uniforms: { uMap: { value: map }, uAlphaTest: { value: alphaTest }, uFar: { value: state.camera.far } },
      side: THREE.DoubleSide,
    });
    state.ndCardMatCache.set(map, mat);
  } else {
    mat.uniforms.uFar.value = state.camera.far;
  }
  return mat;
}

export function renderFrame(f) {
  const frame = clamp(Math.round(f), 0, state.totalFrames - 1);
  const { renderer, scene, camera, rtColor, rtNd, rtInk, postCam, inkScene, inkMat, dofScene, dofMat, ndWorldMat, compositeCtx, webglCanvas, story, fps, totalFrames } = state;

  const lipOpen = state.lipSyncCurve ? (state.lipSyncCurve[frame] || 0) : 0;
  const cfg = story?.update ? (story.update(frame, { scene, camera, fps, totalFrames, time: frame / fps, lipOpen, hasVoice: Boolean(state.voiceBuffer) }) || {}) : {};

  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const uFar = camera.far;

  // Pass 1: Color MSAA
  renderer.setViewport(0, 0, VIDEO_W, VIDEO_H);
  renderer.setRenderTarget(rtColor);
  renderer.setClearColor(scene.background instanceof THREE.Color ? scene.background : 0x0b0d14, 1);
  renderer.clear(true, true, true);
  renderer.render(scene, camera);

  // Pass 2: Normal + Depth
  const savedMats = [], hidden = [], savedBg = scene.background, savedFog = scene.fog;
  ndWorldMat.uniforms.uFar.value = uFar;
  scene.traverse((o) => {
    if (!o.visible) return;
    if (o.userData.hideInNd || o.userData.isSky || o.userData.isCloud || o.userData.isShadowBlob) {
      hidden.push(o); o.visible = false; return;
    }
    if (!o.isMesh) return;
    const mat = o.material;
    if (o.userData.nd) {
      if (!Array.isArray(mat) && mat?.depthWrite === false) { hidden.push(o); o.visible = false; return; }
      if (!Array.isArray(mat) && mat?.map) { savedMats.push([o, mat]); o.material = getCardNdMat(mat.map, o.customDepthMaterial?.alphaTest ?? 0.5); return; }
    }
    if (!Array.isArray(mat) && mat?.transparent && mat?.depthWrite === false) { hidden.push(o); o.visible = false; return; }
    savedMats.push([o, mat]);
    o.material = ndWorldMat;
  });
  scene.background = null; scene.fog = null;
  renderer.setRenderTarget(rtNd);
  renderer.setClearColor(0x000000, 1.0);
  renderer.clear(true, true, true);
  renderer.render(scene, camera);
  for (const [o, m] of savedMats) o.material = m;
  for (const o of hidden) o.visible = true;
  scene.background = savedBg; scene.fog = savedFog;

  // Pass 3: Ink + Grade
  inkMat.uniforms.uColorTex.value = rtColor.texture;
  inkMat.uniforms.uNdTex.value = rtNd.texture;
  inkMat.uniforms.uFar.value = uFar;
  inkMat.uniforms.uInkStrength.value = cfg.inkStrength ?? 0.90;
  inkMat.uniforms.uInkRadius.value = cfg.inkRadius ?? 1.45;
  inkMat.uniforms.uSaturation.value = cfg.saturation ?? 1.15;
  inkMat.uniforms.uGain.value = cfg.gain ?? 1.05;
  inkMat.uniforms.uLift.value = cfg.lift ?? 0.004;
  inkMat.uniforms.uVignette.value = cfg.vignette ?? 0.24;
  inkMat.uniforms.uFlash.value = cfg.flash ?? 0.0;
  renderer.setRenderTarget(rtInk);
  renderer.clear(true, true, false);
  renderer.render(inkScene, postCam);

  // Pass 4: 48-Tap DOF
  dofMat.uniforms.uInkTex.value = rtInk.texture;
  dofMat.uniforms.uNdTex.value = rtNd.texture;
  dofMat.uniforms.uFar.value = uFar;
  dofMat.uniforms.uFocus.value = cfg.focus ?? 5.5;
  dofMat.uniforms.uCinf.value = cfg.cinf ?? 3.5;
  renderer.setRenderTarget(null);
  renderer.clear(true, true, false);
  renderer.render(dofScene, postCam);

  // 2D Composite Overlay
  compositeCtx.setTransform(1, 0, 0, 1, 0, 0);
  compositeCtx.clearRect(0, 0, VIDEO_W, VIDEO_H);
  compositeCtx.drawImage(webglCanvas, 0, 0, VIDEO_W, VIDEO_H);

  if (typeof story?.getHud === 'function') drawSurvivalHud(compositeCtx, story.getHud(frame), frame);
  if (typeof story?.drawOverlay === 'function') story.drawOverlay(compositeCtx, frame, { width: VIDEO_W, height: VIDEO_H, fps, totalFrames });
  if (state.showSubs && Array.isArray(story?.subtitles)) {
    const sub = story.subtitles.find((s) => frame >= s.start && frame <= s.end);
    if (sub) drawThaiSubtitle(compositeCtx, sub, frame);
  }
  if (story?.summaryCard) drawSummaryCard(compositeCtx, story.summaryCard, frame, totalFrames, fps);

  return state.compositeCanvas;
}

export async function generateContactSheet() {
  if (state.playing) pausePlayback();
  const saved = state.currentFrame;
  const shots = getShots();
  const cols = 4, rows = Math.ceil(shots.length / cols);
  const cw = 384, ch = 216, hh = 44, pad = 16, th = 64;

  const sheet = document.createElement('canvas');
  sheet.width = cols * cw + (cols + 1) * pad;
  sheet.height = th + rows * (ch + hh) + (rows + 1) * pad;
  const g = sheet.getContext('2d');
  g.fillStyle = '#0c0e14'; g.fillRect(0, 0, sheet.width, sheet.height);
  g.fillStyle = '#fff'; g.font = '800 28px "Kanit", sans-serif'; g.textBaseline = 'middle';
  g.fillText(`CONTACT SHEET (16:9) • ${state.story?.title || ''}`, pad, th * 0.5);

  if (state.dom.contactGrid) state.dom.contactGrid.innerHTML = '';

  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i];
    const mid = Math.floor((sh.start + sh.end) * 0.5);
    renderFrame(mid);

    const c = i % cols, r = Math.floor(i / cols);
    const x = pad + c * (cw + pad), y = th + pad + r * (ch + hh + pad);
    g.fillStyle = '#181c2b'; g.fillRect(x, y, cw, ch + hh);
    g.drawImage(state.compositeCanvas, 0, 0, VIDEO_W, VIDEO_H, x, y, cw, ch);
    g.fillStyle = '#fff'; g.font = '700 17px "Kanit", sans-serif';
    g.fillText(sh.label, x + 10, y + ch + 18, cw - 20);

    if (state.dom.contactGrid) {
      const tc = document.createElement('canvas'); tc.width = 384; tc.height = 216;
      tc.getContext('2d').drawImage(state.compositeCanvas, 0, 0, 384, 216);
      const card = document.createElement('div'); card.className = 'contact-card';
      card.innerHTML = `<img class="contact-thumb" src="${tc.toDataURL('image/jpeg', 0.86)}" /><div class="contact-info"><div class="contact-shot-label">${sh.label}</div><div class="contact-shot-meta">F ${mid} • ${fmtTime(mid / state.fps)}</div></div>`;
      card.onclick = () => { state.currentFrame = mid; renderFrame(mid); updateHud(mid); state.dom.contactModal?.classList.remove('open'); };
      state.dom.contactGrid.appendChild(card);
    }
    await new Promise((res) => setTimeout(res, 0));
  }

  state.lastContactCanvas = sheet;
  state.currentFrame = saved; renderFrame(saved); updateHud(saved);
  state.dom.contactModal?.classList.add('open');
  return sheet;
}

export async function initEngine(story) {
  if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
  state.story = story;
  state.fps = story.fps || DEFAULT_FPS;
  state.totalFrames = story.totalFrames || Math.round((story.durationSec || 10) * state.fps);

  const preview = document.getElementById('preview-canvas');
  preview.width = VIDEO_W; preview.height = VIDEO_H;
  state.compositeCanvas = preview;
  state.compositeCtx = preview.getContext('2d');

  const glCanvas = document.createElement('canvas');
  glCanvas.width = VIDEO_W; glCanvas.height = VIDEO_H;
  state.webglCanvas = glCanvas;

  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(VIDEO_W, VIDEO_H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  state.renderer = renderer;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(story.background || '#161b2e');
  const camera = new THREE.PerspectiveCamera(42, VIDEO_W / VIDEO_H, 0.15, 160);
  state.scene = scene; state.camera = camera;

  state.rtColor = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, { type: THREE.HalfFloatType, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  state.rtNd = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  state.rtInk = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });

  state.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qGeo = new THREE.PlaneGeometry(2, 2);
  state.ndWorldMat = new THREE.ShaderMaterial({ vertexShader: ND_WORLD_VERT, fragmentShader: ND_WORLD_FRAG, uniforms: { uFar: { value: camera.far } } });
  state.inkMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT, fragmentShader: INK_GRADE_FRAG, depthTest: false, depthWrite: false,
    uniforms: {
      uColorTex: { value: null }, uNdTex: { value: null }, uTexel: { value: new THREE.Vector2(1 / VIDEO_W, 1 / VIDEO_H) },
      uFar: { value: camera.far }, uInkStrength: { value: 0.9 }, uInkRadius: { value: 1.45 },
      uDepthThresh: { value: 0.03 }, uNormalThresh: { value: 0.24 },
      uSaturation: { value: 1.15 }, uGain: { value: 1.05 }, uLift: { value: 0.004 }, uVignette: { value: 0.24 }, uFlash: { value: 0 },
    },
  });
  state.inkScene = new THREE.Scene(); state.inkScene.add(new THREE.Mesh(qGeo, state.inkMat));

  state.dofMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT, fragmentShader: DOF_48_FRAG, depthTest: false, depthWrite: false,
    uniforms: { uInkTex: { value: null }, uNdTex: { value: null }, uTexel: { value: new THREE.Vector2(1 / VIDEO_W, 1 / VIDEO_H) }, uFar: { value: camera.far }, uFocus: { value: 5.5 }, uCinf: { value: 3.5 } },
  });
  state.dofScene = new THREE.Scene(); state.dofScene.add(new THREE.Mesh(qGeo, state.dofMat));

  if (typeof story.setup === 'function') await story.setup({ scene, camera, renderer, width: VIDEO_W, height: VIDEO_H, fps: state.fps, totalFrames: state.totalFrames });
  state.initialized = true;

  const $ = (id) => document.getElementById(id);
  state.dom = {
    clipTitle: $('clip-title'), clipMeta: $('clip-meta'), wavInput: $('wav-input'), wavPill: $('wav-pill'),
    wavStatus: $('wav-status'), btnLoadWav: $('btn-load-wav'), btnClearWav: $('btn-clear-wav'),
    btnContactSheet: $('btn-contact-sheet'), hudShot: $('hud-shot'), hudStatus: $('hud-status'),
    timeDisplay: $('time-display'), scrubber: $('scrubber'), frameDisplay: $('frame-display'),
    btnPlay: $('btn-play'), btnRestart: $('btn-restart'), toggleSubs: $('toggle-subs'), toggleBgm: $('toggle-bgm'),
    progressStatus: $('progress-status'), progressPercent: $('progress-percent'), progressBar: $('progress-bar'),
    btnExport: $('btn-export'), contactModal: $('contact-modal'), contactGrid: $('contact-grid'),
    btnDownloadSheet: $('btn-download-sheet'), btnCloseModal: $('btn-close-modal'),
  };

  if (state.dom.clipTitle) state.dom.clipTitle.textContent = story.title || '16:9 Cinematic Short';
  if (state.dom.clipMeta) state.dom.clipMeta.textContent = `1920 × 1080 • ${state.fps} fps • ${fmtTime(state.totalFrames / state.fps)} (${state.totalFrames} เฟรม)`;
  if (state.dom.scrubber) {
    state.dom.scrubber.max = String(state.totalFrames - 1);
    state.dom.scrubber.oninput = () => { pausePlayback(); state.currentFrame = +state.dom.scrubber.value; renderFrame(state.currentFrame); updateHud(state.currentFrame); };
  }
  if (state.dom.btnPlay) state.dom.btnPlay.onclick = () => (state.playing ? pausePlayback() : startPlayback());
  if (state.dom.btnRestart) state.dom.btnRestart.onclick = () => { pausePlayback(); state.currentFrame = 0; renderFrame(0); updateHud(0); startPlayback(); };
  if (state.dom.toggleSubs) state.dom.toggleSubs.onclick = () => { state.showSubs = !state.showSubs; state.dom.toggleSubs.setAttribute('aria-pressed', String(state.showSubs)); state.dom.toggleSubs.textContent = state.showSubs ? 'ซับไทย: เปิด' : 'ซับไทย: ปิด'; renderFrame(state.currentFrame); };
  if (state.dom.toggleBgm) state.dom.toggleBgm.onclick = () => { state.enableBgmSfx = !state.enableBgmSfx; state.mixedCacheDirty = true; state.dom.toggleBgm.setAttribute('aria-pressed', String(state.enableBgmSfx)); state.dom.toggleBgm.textContent = state.enableBgmSfx ? 'BGM/SFX: เปิด' : 'BGM/SFX: ปิด'; };
  if (state.dom.btnLoadWav) state.dom.btnLoadWav.onclick = () => state.dom.wavInput?.click();
  if (state.dom.wavInput) {
    state.dom.wavInput.onchange = async () => {
      const f = state.dom.wavInput.files?.[0]; if (!f) return;
      pausePlayback();
      const buf = await decodeWavFile(f);
      state.voiceBuffer = buf;
      state.lipSyncCurve = computeLipSync(buf, state.totalFrames, state.fps);
      state.mixedCacheDirty = true;
      state.dom.wavPill?.classList.add('loaded');
      if (state.dom.wavStatus) state.dom.wavStatus.textContent = `${f.name} (${fmtTime(buf.duration)})`;
      if (state.dom.btnClearWav) state.dom.btnClearWav.disabled = false;
      renderFrame(state.currentFrame);
    };
  }
  if (state.dom.btnClearWav) {
    state.dom.btnClearWav.onclick = () => {
      pausePlayback(); state.voiceBuffer = null; state.lipSyncCurve = null; state.mixedBufferCache = null; state.mixedCacheDirty = true;
      if (state.dom.wavInput) state.dom.wavInput.value = '';
      state.dom.wavPill?.classList.remove('loaded');
      if (state.dom.wavStatus) state.dom.wavStatus.textContent = 'ไม่มีไฟล์เสียง (โหมดเงียบ/SFX)';
      state.dom.btnClearWav.disabled = true;
      renderFrame(state.currentFrame);
    };
  }
  if (state.dom.btnContactSheet) state.dom.btnContactSheet.onclick = () => generateContactSheet();
  if (state.dom.btnCloseModal) state.dom.btnCloseModal.onclick = () => state.dom.contactModal?.classList.remove('open');
  if (state.dom.btnDownloadSheet) state.dom.btnDownloadSheet.onclick = () => {
    if (!state.lastContactCanvas) return;
    const a = document.createElement('a'); a.download = `${story.slug || 'sheet'}_16x9.png`; a.href = state.lastContactCanvas.toDataURL('image/png'); a.click();
  };
  if (state.dom.btnExport) {
    state.dom.btnExport.onclick = async () => {
      if (state.exporting) return;
      pausePlayback(); state.exporting = true; state.dom.btnExport.disabled = true;
      try {
        if (state.dom.progressStatus) state.dom.progressStatus.textContent = 'กำลังเตรียมเสียง...';
        const mixed = await ensureMixedAudio();
        await exportVideo({
          totalFrames: state.totalFrames, fps: state.fps,
          renderFrame: (f) => { renderFrame(f); updateHud(f); },
          compositeCanvas: state.compositeCanvas, mixedAudioBuffer: mixed,
          title: story.slug || story.title,
          onProgress: ({ percent, status }) => {
            const p = clamp(Math.round(percent), 0, 100);
            if (state.dom.progressBar) state.dom.progressBar.style.width = `${p}%`;
            if (state.dom.progressPercent) state.dom.progressPercent.textContent = `${p}%`;
            if (state.dom.progressStatus && status) state.dom.progressStatus.textContent = status;
          },
        });
      } finally {
        state.exporting = false; state.dom.btnExport.disabled = false;
        renderFrame(state.currentFrame); updateHud(state.currentFrame);
      }
    };
  }

  renderFrame(0);
  updateHud(0);
}
