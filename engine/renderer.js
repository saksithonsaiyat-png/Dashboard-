import * as THREE from 'three';
import { clamp, M } from './motion.js';
import {
  decodeWavFile,
  mixOfflineAudio,
  computeLipSync,
} from './audio-mixer.js';
import { exportVideo } from './mp4-exporter.js';

export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
export const DEFAULT_FPS = 30;

/* ==================== GLSL SHADERS (4-PASS PIPELINE) ==================== */

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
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
    vec3 n = normalize(vViewNormal);
    // Encode normal into [0.10, 0.90] so rgb sum is always >= 0.30 (distinct from card mask rgb=0)
    vec3 encN = n * 0.4 + 0.5;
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
    float a = texture2D(uMap, vUv).a;
    if (a < uAlphaTest) discard;
    // rgb = 0.0 explicitly signals Ink Pass to skip edge lines on 2D character cards
    float normDepth = clamp(vLinearDepth / uFar, 0.0001, 0.999);
    gl_FragColor = vec4(0.0, 0.0, 0.0, normDepth);
  }
`;

const INK_GRADE_FRAG = /* glsl */ `
  uniform sampler2D uColorTex;
  uniform sampler2D uNdTex;
  uniform vec2 uTexel;
  uniform float uFar;
  uniform float uInkStrength;
  uniform float uInkRadius;
  uniform float uDepthThresh;
  uniform float uNormalThresh;
  uniform float uSaturation;
  uniform float uGain;
  uniform float uLift;
  uniform float uVignette;
  uniform float uFlash;
  varying vec2 vUv;

  bool isCardPixel(vec4 nd) {
    return (nd.r + nd.g + nd.b) < 0.05 && nd.a < 0.9995;
  }

  bool isSkyPixel(vec4 nd) {
    return nd.a >= 0.9995;
  }

  vec3 decodeNormal(vec4 nd) {
    return normalize((nd.rgb - 0.5) / 0.4);
  }

  void main() {
    vec4 colorSample = texture2D(uColorTex, vUv);
    vec4 ndCenter = texture2D(uNdTex, vUv);

    vec3 col = colorSample.rgb;
    float edge = 0.0;

    // 100% skip ink edge detection on 2D character cards and sky
    if (!isCardPixel(ndCenter) && !isSkyPixel(ndCenter) && uInkStrength > 0.001) {
      float centerDepth = ndCenter.a * uFar;
      vec3 centerNormal = decodeNormal(ndCenter);

      // 16-tap dual-ring edge kernel (8 inner + 8 outer)
      vec2 dirs[8];
      dirs[0] = vec2( 1.0,  0.0);
      dirs[1] = vec2(-1.0,  0.0);
      dirs[2] = vec2( 0.0,  1.0);
      dirs[3] = vec2( 0.0, -1.0);
      dirs[4] = vec2( 0.7071,  0.7071);
      dirs[5] = vec2(-0.7071,  0.7071);
      dirs[6] = vec2( 0.7071, -0.7071);
      dirs[7] = vec2(-0.7071, -0.7071);

      float maxDepthEdge = 0.0;
      float maxNormalEdge = 0.0;
      float rInner = uInkRadius * 0.85;
      float rOuter = uInkRadius * 1.65;

      for (int i = 0; i < 8; i++) {
        // Inner ring tap
        vec4 tap1 = texture2D(uNdTex, vUv + dirs[i] * uTexel * rInner);
        if (!isCardPixel(tap1)) {
          float d1 = tap1.a * uFar;
          float relD1 = abs(d1 - centerDepth) / max(centerDepth, 0.35);
          // Favor silhouette side (foreground draws the crisp line)
          if (d1 > centerDepth) {
            maxDepthEdge = max(maxDepthEdge, relD1);
          } else {
            maxDepthEdge = max(maxDepthEdge, relD1 * 0.35);
          }
          if (!isSkyPixel(tap1)) {
            vec3 n1 = decodeNormal(tap1);
            float nDiff1 = 1.0 - max(0.0, dot(centerNormal, n1));
            maxNormalEdge = max(maxNormalEdge, nDiff1);
          }
        }

        // Outer ring tap
        vec4 tap2 = texture2D(uNdTex, vUv + dirs[i] * uTexel * rOuter);
        if (!isCardPixel(tap2)) {
          float d2 = tap2.a * uFar;
          float relD2 = abs(d2 - centerDepth) / max(centerDepth, 0.35);
          if (d2 > centerDepth) {
            maxDepthEdge = max(maxDepthEdge, relD2 * 0.75);
          }
          if (!isSkyPixel(tap2)) {
            vec3 n2 = decodeNormal(tap2);
            float nDiff2 = 1.0 - max(0.0, dot(centerNormal, n2));
            maxNormalEdge = max(maxNormalEdge, nDiff2 * 0.72);
          }
        }
      }

      float dMask = smoothstep(uDepthThresh, uDepthThresh * 2.4, maxDepthEdge);
      float nMask = smoothstep(uNormalThresh, uNormalThresh * 2.1, maxNormalEdge);
      // Fade ink gently at extreme far distances so horizon stays clean
      float distFade = 1.0 - smoothstep(uFar * 0.45, uFar * 0.85, centerDepth);
      edge = clamp(max(dMask, nMask * 0.88) * uInkStrength * distFade, 0.0, 1.0);
    }

    // Pure deep ink #030303 in linear space (~0.0009)
    vec3 inkColor = vec3(0.0009, 0.0009, 0.0009);
    col = mix(col, inkColor, edge);

    // Lift & Gain
    col = max(vec3(0.0), col * uGain + vec3(uLift));

    // Saturation
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(luma), col, uSaturation);

    // Subtle filmic vignette
    vec2 centered = (vUv - 0.5) * vec2(1.0, 1.15);
    float vig = 1.0 - dot(centered, centered) * uVignette;
    col *= clamp(vig, 0.45, 1.0);

    // White impact flash
    col = mix(col, vec3(1.0), clamp(uFlash, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const DOF_48_FRAG = /* glsl */ `
  uniform sampler2D uInkTex;
  uniform sampler2D uNdTex;
  uniform vec2 uTexel;
  uniform float uFar;
  uniform float uFocus;
  uniform float uCinf;
  varying vec2 vUv;

  vec3 linearToSrgb(vec3 c) {
    vec3 clamped = max(c, vec3(0.0));
    vec3 lo = clamped * 12.92;
    vec3 hi = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
    return mix(lo, hi, step(vec3(0.0031308), clamped));
  }

  float computeCoc(float depth) {
    float safeDepth = max(depth, 0.15);
    float safeFocus = max(uFocus, 0.25);
    // Physical thin-lens style CoC normalized by cinf (pixels)
    float raw = abs(safeDepth - safeFocus) / safeDepth;
    return clamp(raw * uCinf, 0.0, 18.0);
  }

  void main() {
    vec4 centerCol = texture2D(uInkTex, vUv);
    float centerDepth = texture2D(uNdTex, vUv).a * uFar;
    float centerCoc = computeCoc(centerDepth);

    if (uCinf <= 0.05 || centerCoc < 0.35) {
      gl_FragColor = vec4(linearToSrgb(centerCol.rgb), 1.0);
      return;
    }

    vec3 acc = centerCol.rgb;
    float totalWeight = 1.0;

    // 48-tap golden-angle Vogel disk CoC-tested gather
    const int TAPS = 48;
    const float GOLDEN_ANGLE = 2.39996323;

    for (int i = 0; i < TAPS; i++) {
      float fi = float(i) + 0.5;
      float rNorm = sqrt(fi / float(TAPS));
      float theta = fi * GOLDEN_ANGLE;
      vec2 offset = vec2(cos(theta), sin(theta)) * rNorm * centerCoc * uTexel;
      vec2 sampleUv = clamp(vUv + offset, vec2(0.001), vec2(0.999));

      float sampleDepth = texture2D(uNdTex, sampleUv).a * uFar;
      float sampleCoc = computeCoc(sampleDepth);
      float tapDist = rNorm * centerCoc;

      // CoC-tested occlusion guard: prevent background from bleeding over sharper foreground
      float weight = 0.0;
      if (sampleDepth + 0.18 < centerDepth) {
        // Sample is in front of center: contributes only if its own CoC reaches center
        weight = smoothstep(tapDist - 0.75, tapDist + 0.75, sampleCoc);
      } else {
        // Sample is at same depth or behind center: only contribute if center itself is defocused
        // and background does not leak onto a sharply focused foreground pixel
        float bgGuard = smoothstep(0.45, 2.2, centerCoc);
        float sampleReach = smoothstep(tapDist - 0.75, tapDist + 0.75, max(sampleCoc, centerCoc * 0.85));
        weight = bgGuard * sampleReach;
      }

      if (weight > 0.001) {
        acc += texture2D(uInkTex, sampleUv).rgb * weight;
        totalWeight += weight;
      }
    }

    vec3 finalLin = acc / max(totalWeight, 1.0);
    gl_FragColor = vec4(linearToSrgb(finalLin), 1.0);
  }
`;

/* ==================== SUBTITLE & SUMMARY CARD OVERLAYS ==================== */

/**
 * Parse Thai subtitle entry into colored spans.
 * Supports:
 *  - entry.segments = [{ text, color: 'white'|'yellow'|'red'|'#hex' }]
 *  - Inline markup in entry.text: [y]...[/y], [r]...[/r], {y:...}, {r:...}
 */
function parseSubtitleSpans(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.segments)) {
    return entry.segments.map((seg) => ({
      text: String(seg.text ?? ''),
      color:
        seg.color === 'yellow' ? '#FFE047'
          : seg.color === 'red' ? '#FF3B30'
            : seg.color === 'white' || !seg.color ? '#FFFFFF'
              : seg.color,
    }));
  }

  const raw = String(entry.text ?? '');
  if (!raw) return [];

  const spans = [];
  const tokenRegex = /\[([yr])\](.*?)\[\/\1\]|\{([yr]):(.*?)\}/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ text: raw.slice(lastIndex, match.index), color: '#FFFFFF' });
    }
    const tag = match[1] || match[3];
    const content = match[2] ?? match[4] ?? '';
    spans.push({
      text: content,
      color: tag === 'y' ? '#FFE047' : '#FF3B30',
    });
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    spans.push({ text: raw.slice(lastIndex), color: '#FFFFFF' });
  }

  return spans;
}

function getActiveSubtitle(story, frame, fps) {
  if (!story) return null;
  if (typeof story.getSubtitle === 'function') {
    return story.getSubtitle(frame, fps);
  }
  const list = story.subtitles;
  if (!Array.isArray(list)) return null;

  const sec = frame / fps;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (typeof item.start === 'number' && typeof item.end === 'number') {
      if (frame >= item.start && frame <= item.end) return item;
    } else if (typeof item.f0 === 'number' && typeof item.f1 === 'number') {
      if (frame >= item.f0 && frame <= item.f1) return item;
    } else if (typeof item.startFrame === 'number' && typeof item.endFrame === 'number') {
      if (frame >= item.startFrame && frame <= item.endFrame) return item;
    } else if (typeof item.t0 === 'number' && typeof item.t1 === 'number') {
      if (sec >= item.t0 && sec <= item.t1) return item;
    }
  }
  return null;
}

function drawThaiSubtitle(ctx, entry, frame, fps) {
  const spans = parseSubtitleSpans(entry);
  if (spans.length === 0) return;

  const fullText = spans.map((s) => s.text).join('');
  if (!fullText.trim()) return;

  // Pop-in micro-scale over first 4 frames of subtitle cue
  const startF = entry.start ?? entry.f0 ?? entry.startFrame ?? Math.round((entry.t0 ?? 0) * fps);
  const age = Math.max(0, frame - startF);
  const pop = age < 4 ? 0.86 + 0.14 * M.back(age / 4) : 1.0;

  ctx.save();
  const maxWidth = VIDEO_W * 0.88;
  let fontSize = entry.size || 74;
  ctx.font = `800 ${fontSize}px "Kanit", sans-serif`;

  while (ctx.measureText(fullText).width > maxWidth && fontSize > 42) {
    fontSize -= 2;
    ctx.font = `800 ${fontSize}px "Kanit", sans-serif`;
  }

  // Safe Zone: 22% above bottom edge
  const anchorX = VIDEO_W * 0.5;
  const anchorY = VIDEO_H * (1 - 0.22);

  ctx.translate(anchorX, anchorY);
  ctx.scale(pop, pop);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  const widths = spans.map((s) => ctx.measureText(s.text).width);
  const totalWidth = widths.reduce((a, b) => a + b, 0);
  let cursorX = -totalWidth * 0.5;

  // Pass A: Drop shadow + thick 8px outer black outline (16px centered stroke = 8px outer edge)
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 7;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 16;

  let strokeX = cursorX;
  for (let i = 0; i < spans.length; i++) {
    ctx.strokeText(spans[i].text, strokeX, 0);
    strokeX += widths[i];
  }
  ctx.restore();

  // Pass B: Crisp inner colored fill (no shadow bleed over outline)
  for (let i = 0; i < spans.length; i++) {
    ctx.fillStyle = spans[i].color;
    ctx.fillText(spans[i].text, cursorX, 0);
    cursorX += widths[i];
  }

  ctx.restore();
}

function drawSummaryCard(ctx, summaryCard, frame, totalFrames, fps) {
  if (!summaryCard) return;
  const durationFrames = Math.max(1, Math.round((summaryCard.durationSec ?? 1.2) * fps));
  const startFrame = totalFrames - durationFrames;
  if (frame < startFrame) return;

  const progress = clamp((frame - startFrame) / Math.min(12, durationFrames * 0.4), 0, 1);
  const eased = M.easeOut(progress);
  const pop = 0.92 + 0.08 * M.back(progress);

  ctx.save();
  // Subtle dark dim behind card for clean readability
  ctx.fillStyle = `rgba(9, 10, 18, ${0.58 * eased})`;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

  const cardW = 900;
  const bullets = Array.isArray(summaryCard.bullets) ? summaryCard.bullets : [];
  const cardH = 380 + bullets.length * 92 + (summaryCard.cta ? 96 : 0);
  const cx = VIDEO_W * 0.5;
  const cy = VIDEO_H * 0.46;

  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.globalAlpha = eased;

  // Card body
  const grad = ctx.createLinearGradient(-cardW * 0.5, -cardH * 0.5, cardW * 0.5, cardH * 0.5);
  grad.addColorStop(0, 'rgba(24, 26, 42, 0.96)');
  grad.addColorStop(1, 'rgba(15, 16, 28, 0.96)');

  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = grad;
  ctx.strokeStyle = summaryCard.accent || '#FFE047';
  ctx.lineWidth = 6;

  ctx.beginPath();
  ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 36);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.stroke();

  // Top badge
  const badgeText = summaryCard.badge || 'สรุปสั้น ๆ';
  ctx.font = '800 34px "Kanit", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 64;
  ctx.fillStyle = summaryCard.accent || '#FFE047';
  ctx.beginPath();
  ctx.roundRect(-badgeW * 0.5, -cardH * 0.5 - 32, badgeW, 64, 32);
  ctx.fill();

  ctx.fillStyle = '#14131d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 0, -cardH * 0.5);

  // Main title
  let yCursor = -cardH * 0.5 + 108;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px "Kanit", sans-serif';
  ctx.fillText(summaryCard.title || '', 0, yCursor, cardW - 96);

  if (summaryCard.subtitle) {
    yCursor += 68;
    ctx.fillStyle = '#FFE047';
    ctx.font = '700 38px "Kanit", sans-serif';
    ctx.fillText(summaryCard.subtitle, 0, yCursor, cardW - 96);
  }

  // Divider line
  yCursor += 48;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-cardW * 0.42, yCursor);
  ctx.lineTo(cardW * 0.42, yCursor);
  ctx.stroke();

  // Bullet items
  ctx.textAlign = 'left';
  ctx.font = '700 40px "Kanit", sans-serif';
  yCursor += 64;
  for (let i = 0; i < bullets.length; i++) {
    ctx.fillStyle = summaryCard.accent || '#FFE047';
    ctx.beginPath();
    ctx.arc(-cardW * 0.4, yCursor, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(bullets[i], -cardW * 0.4 + 34, yCursor, cardW - 140);
    yCursor += 86;
  }

  // CTA footer pill
  if (summaryCard.cta) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 224, 71, 0.15)';
    ctx.strokeStyle = 'rgba(255, 224, 71, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.38, yCursor - 16, cardW * 0.76, 74, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFE047';
    ctx.font = '800 36px "Kanit", sans-serif';
    ctx.fillText(summaryCard.cta, 0, yCursor + 21, cardW * 0.7);
  }

  ctx.restore();
}

/* ==================== ENGINE SINGLETON STATE ==================== */

const state = {
  initialized: false,
  story: null,
  fps: DEFAULT_FPS,
  totalFrames: 300,
  currentFrame: 0,
  playing: false,
  exporting: false,
  showSubs: true,
  enableBgmSfx: true,

  // Three.js core & 4-pass targets
  webglCanvas: null,
  renderer: null,
  scene: null,
  camera: null,
  rtColor: null,
  rtNd: null,
  rtInk: null,
  postCam: null,
  inkScene: null,
  inkMat: null,
  dofScene: null,
  dofMat: null,
  ndWorldMat: null,
  ndCardMatCache: new WeakMap(),

  // Composite 2D output canvas
  compositeCanvas: null,
  compositeCtx: null,

  // Audio playback & lip-sync state
  voiceBuffer: null,
  voiceFileName: '',
  lipSyncCurve: null,
  mixedBufferCache: null,
  mixedCacheDirty: true,
  audioCtx: null,
  audioSource: null,
  playStartWallMs: 0,
  playStartFrame: 0,
  rafId: 0,

  // Contact sheet latest generated canvas
  lastContactCanvas: null,

  // DOM refs
  dom: {},
};

/* ==================== FORMAT HELPERS ==================== */

function formatTime(sec) {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

function getShotsList() {
  const story = state.story;
  if (story && Array.isArray(story.shots) && story.shots.length > 0) {
    return story.shots.map((sh, idx) => {
      const start = sh.start ?? sh.f0 ?? sh.startFrame ?? 0;
      const end = sh.end ?? sh.f1 ?? sh.endFrame ?? start;
      const label = sh.name || sh.label || `Shot ${idx + 1}`;
      return { index: idx + 1, label, start, end };
    });
  }

  const count = Math.min(12, Math.max(4, Math.ceil(state.totalFrames / 60)));
  const span = state.totalFrames / count;
  const fallback = [];
  for (let i = 0; i < count; i++) {
    fallback.push({
      index: i + 1,
      label: `Shot ${i + 1}`,
      start: Math.floor(i * span),
      end: Math.min(state.totalFrames - 1, Math.floor((i + 1) * span - 1)),
    });
  }
  return fallback;
}

function getShotForFrame(f) {
  const shots = getShotsList();
  for (let i = 0; i < shots.length; i++) {
    if (f >= shots[i].start && f <= shots[i].end) return shots[i];
  }
  return shots[shots.length - 1] || { index: 1, label: 'Shot 1', start: 0, end: state.totalFrames - 1 };
}

function updateHudAndTransport(f) {
  const { dom, fps, totalFrames } = state;
  const clampedF = clamp(Math.round(f), 0, Math.max(0, totalFrames - 1));
  if (dom.scrubber && !dom.scrubber.matches(':active')) {
    dom.scrubber.value = String(clampedF);
  }
  if (dom.frameDisplay) {
    dom.frameDisplay.textContent = `F ${clampedF} / ${totalFrames - 1}`;
  }
  if (dom.timeDisplay) {
    dom.timeDisplay.textContent = `${formatTime(clampedF / fps)} / ${formatTime(totalFrames / fps)}`;
  }
  if (dom.hudShot) {
    const sh = getShotForFrame(clampedF);
    dom.hudShot.textContent = sh.label;
  }
}

function setStatusBadge(text) {
  if (state.dom.hudStatus) {
    state.dom.hudStatus.textContent = text;
  }
}

/* ==================== AUDIO PLAYBACK & MIX CACHE ==================== */

async function ensureMixedAudio() {
  if (!state.mixedCacheDirty && state.mixedBufferCache) {
    return state.mixedBufferCache;
  }
  const duration = state.totalFrames / state.fps;
  const cues = state.story?.audioCues || state.story?.cues || {};
  state.mixedBufferCache = await mixOfflineAudio(
    state.voiceBuffer,
    duration,
    cues,
    state.enableBgmSfx
  );
  state.mixedCacheDirty = false;
  return state.mixedBufferCache;
}

function stopAudioPreview() {
  if (state.audioSource) {
    try {
      state.audioSource.onended = null;
      state.audioSource.stop();
      state.audioSource.disconnect();
    } catch {
      // Already stopped
    }
    state.audioSource = null;
  }
}

async function startPlayback() {
  if (state.exporting) return;
  if (state.currentFrame >= state.totalFrames - 1) {
    state.currentFrame = 0;
  }

  state.playing = true;
  if (state.dom.btnPlay) state.dom.btnPlay.textContent = '⏸ หยุด';
  setStatusBadge('กำลังเล่น');

  stopAudioPreview();

  const startOffsetSec = state.currentFrame / state.fps;
  let audioStarted = false;

  if (state.voiceBuffer || state.enableBgmSfx) {
    try {
      const mixed = await ensureMixedAudio();
      if (!state.playing) return;

      if (!state.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        state.audioCtx = new AudioCtx({ sampleRate: 48000 });
      }
      if (state.audioCtx.state === 'suspended') {
        await state.audioCtx.resume();
      }

      const src = state.audioCtx.createBufferSource();
      src.buffer = mixed;
      src.connect(state.audioCtx.destination);
      src.start(0, Math.min(startOffsetSec, Math.max(0, mixed.duration - 0.02)));
      state.audioSource = src;
      state.playStartWallMs = state.audioCtx.currentTime * 1000;
      state.playStartFrame = state.currentFrame;
      audioStarted = true;
    } catch (err) {
      console.warn('Preview audio start failed, falling back to silent timer:', err);
    }
  }

  if (!audioStarted) {
    state.playStartWallMs = performance.now();
    state.playStartFrame = state.currentFrame;
  }

  const tick = () => {
    if (!state.playing) return;
    const nowMs = audioStarted && state.audioCtx
      ? state.audioCtx.currentTime * 1000
      : performance.now();
    const elapsedSec = Math.max(0, (nowMs - state.playStartWallMs) / 1000);
    const targetFrame = Math.floor(state.playStartFrame + elapsedSec * state.fps);

    if (targetFrame >= state.totalFrames) {
      pausePlayback();
      state.currentFrame = state.totalFrames - 1;
      renderFrame(state.currentFrame);
      updateHudAndTransport(state.currentFrame);
      setStatusBadge('เล่นจบแล้ว');
      return;
    }

    if (targetFrame !== state.currentFrame) {
      state.currentFrame = targetFrame;
      renderFrame(state.currentFrame);
      updateHudAndTransport(state.currentFrame);
    }

    state.rafId = requestAnimationFrame(tick);
  };

  cancelAnimationFrame(state.rafId);
  state.rafId = requestAnimationFrame(tick);
}

function pausePlayback() {
  state.playing = false;
  cancelAnimationFrame(state.rafId);
  stopAudioPreview();
  if (state.dom.btnPlay) state.dom.btnPlay.textContent = '▶ เล่น';
  if (!state.exporting) setStatusBadge('หยุดชั่วคราว');
}

/* ==================== 4-PASS CORE RENDERER ==================== */

function getCardDepthMaskMaterial(map, alphaTest = 0.5) {
  let mat = state.ndCardMatCache.get(map);
  if (!mat) {
    mat = new THREE.ShaderMaterial({
      vertexShader: ND_CARD_VERT,
      fragmentShader: ND_CARD_FRAG,
      uniforms: {
        uMap: { value: map },
        uAlphaTest: { value: alphaTest },
        uFar: { value: state.camera.far },
      },
      side: THREE.DoubleSide,
      depthWrite: true,
      depthTest: true,
    });
    state.ndCardMatCache.set(map, mat);
  } else {
    mat.uniforms.uFar.value = state.camera.far;
    mat.uniforms.uAlphaTest.value = alphaTest;
  }
  return mat;
}

/**
 * Render a single frame `f` through the 4-pass WebGL pipeline + 2D Composite overlay.
 */
export function renderFrame(f) {
  if (!state.initialized) {
    throw new Error('renderFrame() called before initEngine()');
  }

  const frame = clamp(Math.round(f), 0, Math.max(0, state.totalFrames - 1));
  const {
    renderer,
    scene,
    camera,
    rtColor,
    rtNd,
    rtInk,
    postCam,
    inkScene,
    inkMat,
    dofScene,
    dofMat,
    ndWorldMat,
    compositeCtx,
    webglCanvas,
    story,
    fps,
    totalFrames,
  } = state;

  // 1. Update story world, camera, characters & collect per-frame look parameters
  const lipOpen = state.lipSyncCurve ? (state.lipSyncCurve[frame] || 0) : 0;
  let frameCfg = {};
  if (story && typeof story.update === 'function') {
    frameCfg = story.update(frame, {
      scene,
      camera,
      fps,
      totalFrames,
      time: frame / fps,
      lipOpen,
      hasVoice: Boolean(state.voiceBuffer),
    }) || {};
  }

  // Ensure world matrices are fresh before passes
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);

  const uFar = camera.far;

  // ================= PASS 1: Color MSAA (rtColor) =================
  renderer.setViewport(0, 0, VIDEO_W, VIDEO_H);
  renderer.setScissorTest(false);
  renderer.setRenderTarget(rtColor);
  renderer.setClearColor(scene.background instanceof THREE.Color ? scene.background : 0x0b0d14, 1);
  renderer.clear(true, true, true);
  renderer.render(scene, camera);

  // ================= PASS 2: Normal + Depth (rtNd) =================
  const savedMaterials = [];
  const hiddenObjects = [];
  const savedBg = scene.background;
  const savedFog = scene.fog;

  ndWorldMat.uniforms.uFar.value = uFar;

  scene.traverse((obj) => {
    if (!obj.visible) return;

    // Hide sky domes, clouds, volumetric props, or ground shadow blobs
    if (
      obj.userData.hideInNd ||
      obj.userData.isSky ||
      obj.userData.isCloud ||
      obj.userData.isShadowBlob
    ) {
      hiddenObjects.push(obj);
      obj.visible = false;
      return;
    }

    if (!obj.isMesh) return;

    const mat = obj.material;
    const isArrayMat = Array.isArray(mat);

    if (obj.userData.nd) {
      // Ground contact blob or transparent FX under nd flag (depthWrite: false) -> hide in ND pass
      if (!isArrayMat && mat && mat.depthWrite === false) {
        hiddenObjects.push(obj);
        obj.visible = false;
        return;
      }

      // 2D Character Card -> Alpha-tested Depth Mask (rgb = 0 so Ink Pass skips it 100%)
      if (!isArrayMat && mat && mat.map) {
        savedMaterials.push([obj, mat]);
        const depthAlpha = obj.customDepthMaterial?.alphaTest ?? 0.5;
        obj.material = getCardDepthMaskMaterial(mat.map, depthAlpha);
        return;
      }
    }

    // Skip purely transparent non-depth-writing meshes (particles, light beams)
    if (!isArrayMat && mat && mat.transparent && mat.depthWrite === false) {
      hiddenObjects.push(obj);
      obj.visible = false;
      return;
    }

    // Standard 3D world mesh -> Normal + Depth Shader
    savedMaterials.push([obj, mat]);
    obj.material = ndWorldMat;
  });

  scene.background = null;
  scene.fog = null;

  renderer.setViewport(0, 0, VIDEO_W, VIDEO_H);
  renderer.setScissorTest(false);
  renderer.setRenderTarget(rtNd);
  // Clear to rgb=0, alpha=1.0 (far sky depth sentinel)
  renderer.setClearColor(0x000000, 1.0);
  renderer.clear(true, true, true);
  renderer.render(scene, camera);

  // Restore original scene materials, visibility, background, and fog
  for (let i = 0; i < savedMaterials.length; i++) {
    savedMaterials[i][0].material = savedMaterials[i][1];
  }
  for (let i = 0; i < hiddenObjects.length; i++) {
    hiddenObjects[i].visible = true;
  }
  scene.background = savedBg;
  scene.fog = savedFog;

  // ================= PASS 3: Ink + Grade (rtInk) =================
  inkMat.uniforms.uColorTex.value = rtColor.texture;
  inkMat.uniforms.uNdTex.value = rtNd.texture;
  inkMat.uniforms.uFar.value = uFar;
  inkMat.uniforms.uInkStrength.value = frameCfg.inkStrength ?? 0.92;
  inkMat.uniforms.uInkRadius.value = frameCfg.inkRadius ?? 1.5;
  inkMat.uniforms.uDepthThresh.value = frameCfg.depthThresh ?? 0.032;
  inkMat.uniforms.uNormalThresh.value = frameCfg.normalThresh ?? 0.24;
  inkMat.uniforms.uSaturation.value = frameCfg.saturation ?? 1.12;
  inkMat.uniforms.uGain.value = frameCfg.gain ?? 1.04;
  inkMat.uniforms.uLift.value = frameCfg.lift ?? 0.004;
  inkMat.uniforms.uVignette.value = frameCfg.vignette ?? 0.28;
  inkMat.uniforms.uFlash.value = frameCfg.flash ?? 0.0;

  renderer.setViewport(0, 0, VIDEO_W, VIDEO_H);
  renderer.setScissorTest(false);
  renderer.setRenderTarget(rtInk);
  renderer.clear(true, true, false);
  renderer.render(inkScene, postCam);

  // ================= PASS 4: 48-Tap CoC-Tested DOF -> Screen =================
  dofMat.uniforms.uInkTex.value = rtInk.texture;
  dofMat.uniforms.uNdTex.value = rtNd.texture;
  dofMat.uniforms.uFar.value = uFar;
  dofMat.uniforms.uFocus.value = frameCfg.focus ?? 5.5;
  dofMat.uniforms.uCinf.value = frameCfg.cinf ?? 3.6;

  renderer.setViewport(0, 0, VIDEO_W, VIDEO_H);
  renderer.setScissorTest(false);
  renderer.setRenderTarget(null);
  renderer.clear(true, true, false);
  renderer.render(dofScene, postCam);

  // ================= 2D COMPOSITE PASS (1080x1920) =================
  compositeCtx.setTransform(1, 0, 0, 1, 0, 0);
  compositeCtx.clearRect(0, 0, VIDEO_W, VIDEO_H);
  compositeCtx.drawImage(webglCanvas, 0, 0, VIDEO_W, VIDEO_H);

  // Optional custom 2D overlay hook from story.js (e.g. comic speedlines, stickers)
  if (story && typeof story.drawOverlay === 'function') {
    compositeCtx.save();
    story.drawOverlay(compositeCtx, frame, { width: VIDEO_W, height: VIDEO_H, fps, totalFrames });
    compositeCtx.restore();
  }

  // Thai Subtitles (Safe Zone 22% from bottom)
  if (state.showSubs) {
    const subEntry = getActiveSubtitle(story, frame, fps);
    if (subEntry) {
      drawThaiSubtitle(compositeCtx, subEntry, frame, fps);
    }
  }

  // Summary Card Overlay during final 1.2s
  if (story && story.summaryCard) {
    drawSummaryCard(compositeCtx, story.summaryCard, frame, totalFrames, fps);
  }

  return state.compositeCanvas;
}

/* ==================== CONTACT SHEET GENERATOR ==================== */

/**
 * Render the middle frame of every shot into a single Grid Canvas PNG
 * and populate the Contact Sheet modal for instant visual QA.
 */
export async function generateContactSheet() {
  if (!state.initialized) {
    throw new Error('generateContactSheet() called before initEngine()');
  }

  const wasPlaying = state.playing;
  if (wasPlaying) pausePlayback();

  const savedFrame = state.currentFrame;
  const shots = getShotsList();
  const { dom } = state;

  setStatusBadge('กำลังสร้าง Contact Sheet...');

  const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(shots.length))));
  const rows = Math.ceil(shots.length / cols);
  const cellW = 360;
  const cellH = 640;
  const headerH = 52;
  const pad = 20;
  const titleBarH = 74;

  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = cols * cellW + (cols + 1) * pad;
  sheetCanvas.height = titleBarH + rows * (cellH + headerH) + (rows + 1) * pad;
  const sctx = sheetCanvas.getContext('2d');

  // Dark studio sheet backdrop
  sctx.fillStyle = '#0d0e14';
  sctx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);

  // Sheet header
  sctx.fillStyle = '#f3f5fc';
  sctx.font = '800 32px "Kanit", sans-serif';
  sctx.textBaseline = 'middle';
  sctx.fillText(
    `CONTACT SHEET • ${state.story?.title || 'Untitled'} (${shots.length} Shots)`,
    pad,
    titleBarH * 0.52
  );

  if (dom.contactGrid) {
    dom.contactGrid.innerHTML = '';
  }

  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i];
    const midFrame = Math.floor((sh.start + sh.end) * 0.5);

    renderFrame(midFrame);

    // Draw into combined Grid PNG
    const c = i % cols;
    const r = Math.floor(i / cols);
    const gx = pad + c * (cellW + pad);
    const gy = titleBarH + pad + r * (cellH + headerH + pad);

    sctx.fillStyle = '#191c2b';
    sctx.fillRect(gx, gy, cellW, cellH + headerH);
    sctx.drawImage(state.compositeCanvas, 0, 0, VIDEO_W, VIDEO_H, gx, gy, cellW, cellH);

    sctx.strokeStyle = '#363c58';
    sctx.lineWidth = 2;
    sctx.strokeRect(gx, gy, cellW, cellH + headerH);

    sctx.fillStyle = '#ffffff';
    sctx.font = '700 20px "Kanit", sans-serif';
    sctx.fillText(`${sh.label}`, gx + 12, gy + cellH + 19, cellW - 24);
    sctx.fillStyle = '#98a0be';
    sctx.font = '600 14px sans-serif';
    sctx.fillText(
      `Mid F${midFrame} (${sh.start}–${sh.end}) • ${formatTime(midFrame / state.fps)}`,
      gx + 12,
      gy + cellH + 40
    );

    // Build clickable card thumbnail for modal UI
    if (dom.contactGrid) {
      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 270;
      thumbCanvas.height = 480;
      thumbCanvas.getContext('2d').drawImage(state.compositeCanvas, 0, 0, 270, 480);

      const card = document.createElement('div');
      card.className = 'contact-card';

      const img = document.createElement('img');
      img.className = 'contact-thumb';
      img.src = thumbCanvas.toDataURL('image/jpeg', 0.88);
      img.alt = sh.label;

      const info = document.createElement('div');
      info.className = 'contact-info';

      const titleEl = document.createElement('div');
      titleEl.className = 'contact-shot-label';
      titleEl.textContent = sh.label;

      const metaEl = document.createElement('div');
      metaEl.className = 'contact-shot-meta';
      metaEl.textContent = `F ${midFrame} (${sh.start}–${sh.end}) • ${formatTime(midFrame / state.fps)}`;

      info.appendChild(titleEl);
      info.appendChild(metaEl);
      card.appendChild(img);
      card.appendChild(info);

      card.addEventListener('click', () => {
        state.currentFrame = midFrame;
        renderFrame(midFrame);
        updateHudAndTransport(midFrame);
        if (dom.contactModal) dom.contactModal.classList.remove('open');
      });

      dom.contactGrid.appendChild(card);
    }

    // Yield briefly so UI remains responsive
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  state.lastContactCanvas = sheetCanvas;

  // Restore original playhead frame
  state.currentFrame = savedFrame;
  renderFrame(savedFrame);
  updateHudAndTransport(savedFrame);
  setStatusBadge('พร้อมเล่น');

  if (dom.contactModalSub) {
    dom.contactModalSub.textContent = `ครบ ${shots.length} ช็อต (ภาพนิ่งกึ่งกลางทุกช็อต) — คลิกที่การ์ดเพื่อกระโดดไปเฟรมนั้น`;
  }
  if (dom.contactModal) {
    dom.contactModal.classList.add('open');
  }

  return sheetCanvas;
}

/* ==================== UI WIRING ==================== */

function bindStudioUI() {
  const dom = {
    clipTitle: document.getElementById('clip-title'),
    clipMeta: document.getElementById('clip-meta'),
    wavInput: document.getElementById('wav-input'),
    wavPill: document.getElementById('wav-pill'),
    wavStatus: document.getElementById('wav-status'),
    btnLoadWav: document.getElementById('btn-load-wav'),
    btnClearWav: document.getElementById('btn-clear-wav'),
    btnContactSheet: document.getElementById('btn-contact-sheet'),
    previewCanvas: document.getElementById('preview-canvas'),
    hudShot: document.getElementById('hud-shot'),
    hudStatus: document.getElementById('hud-status'),
    timeDisplay: document.getElementById('time-display'),
    scrubber: document.getElementById('scrubber'),
    frameDisplay: document.getElementById('frame-display'),
    btnPlay: document.getElementById('btn-play'),
    btnRestart: document.getElementById('btn-restart'),
    toggleSubs: document.getElementById('toggle-subs'),
    toggleBgm: document.getElementById('toggle-bgm'),
    progressStatus: document.getElementById('progress-status'),
    progressPercent: document.getElementById('progress-percent'),
    progressBar: document.getElementById('progress-bar'),
    btnExport: document.getElementById('btn-export'),
    contactModal: document.getElementById('contact-modal'),
    contactModalSub: document.getElementById('contact-modal-sub'),
    contactGrid: document.getElementById('contact-grid'),
    btnDownloadSheet: document.getElementById('btn-download-sheet'),
    btnCloseModal: document.getElementById('btn-close-modal'),
  };
  state.dom = dom;

  const durationSec = (state.totalFrames / state.fps).toFixed(1);
  if (dom.clipTitle) {
    dom.clipTitle.textContent = state.story?.title || '2D-in-3D Vertical Short';
  }
  if (dom.clipMeta) {
    dom.clipMeta.textContent = `1080 × 1920 • ${state.fps} fps • ${durationSec}s (${state.totalFrames} เฟรม)`;
  }

  if (dom.scrubber) {
    dom.scrubber.min = '0';
    dom.scrubber.max = String(Math.max(0, state.totalFrames - 1));
    dom.scrubber.value = '0';
    dom.scrubber.addEventListener('input', () => {
      if (state.playing) pausePlayback();
      const target = parseInt(dom.scrubber.value, 10) || 0;
      state.currentFrame = clamp(target, 0, state.totalFrames - 1);
      renderFrame(state.currentFrame);
      updateHudAndTransport(state.currentFrame);
    });
  }

  // Play / Pause
  if (dom.btnPlay) {
    dom.btnPlay.addEventListener('click', () => {
      if (state.playing) pausePlayback();
      else startPlayback();
    });
  }

  // Restart
  if (dom.btnRestart) {
    dom.btnRestart.addEventListener('click', () => {
      pausePlayback();
      state.currentFrame = 0;
      renderFrame(0);
      updateHudAndTransport(0);
      startPlayback();
    });
  }

  // Subtitles Toggle (Default ON)
  if (dom.toggleSubs) {
    dom.toggleSubs.setAttribute('aria-pressed', 'true');
    dom.toggleSubs.textContent = 'ซับไทย: เปิด';
    dom.toggleSubs.addEventListener('click', () => {
      state.showSubs = !state.showSubs;
      dom.toggleSubs.setAttribute('aria-pressed', String(state.showSubs));
      dom.toggleSubs.textContent = state.showSubs ? 'ซับไทย: เปิด' : 'ซับไทย: ปิด';
      renderFrame(state.currentFrame);
    });
  }

  // BGM / SFX Toggle
  if (dom.toggleBgm) {
    dom.toggleBgm.setAttribute('aria-pressed', 'true');
    dom.toggleBgm.textContent = 'BGM/SFX: เปิด';
    dom.toggleBgm.addEventListener('click', () => {
      state.enableBgmSfx = !state.enableBgmSfx;
      state.mixedCacheDirty = true;
      dom.toggleBgm.setAttribute('aria-pressed', String(state.enableBgmSfx));
      dom.toggleBgm.textContent = state.enableBgmSfx ? 'BGM/SFX: เปิด' : 'BGM/SFX: ปิด';
      if (state.playing) {
        pausePlayback();
        startPlayback();
      }
    });
  }

  // Load WAV file
  if (dom.btnLoadWav && dom.wavInput) {
    dom.btnLoadWav.addEventListener('click', () => dom.wavInput.click());
    dom.wavInput.addEventListener('change', async () => {
      const file = dom.wavInput.files?.[0];
      if (!file) return;
      try {
        pausePlayback();
        setStatusBadge('กำลังถอดรหัส WAV...');
        const decoded = await decodeWavFile(file);
        state.voiceBuffer = decoded;
        state.voiceFileName = file.name;
        state.lipSyncCurve = computeLipSync(decoded, state.totalFrames, state.fps);
        state.mixedCacheDirty = true;

        if (dom.wavPill) dom.wavPill.classList.add('loaded');
        if (dom.wavStatus) {
          dom.wavStatus.textContent = `${file.name} (${decoded.duration.toFixed(1)}s)`;
        }
        if (dom.btnClearWav) dom.btnClearWav.disabled = false;

        renderFrame(state.currentFrame);
        setStatusBadge('โหลดไฟล์เสียงแล้ว');
      } catch (err) {
        console.error('WAV decode error:', err);
        setStatusBadge('อ่านไฟล์ WAV ไม่สำเร็จ');
        window.alert(`ไม่สามารถอ่านไฟล์เสียงได้: ${err.message || err}`);
      }
    });
  }

  // Clear WAV file
  if (dom.btnClearWav) {
    dom.btnClearWav.addEventListener('click', () => {
      pausePlayback();
      state.voiceBuffer = null;
      state.voiceFileName = '';
      state.lipSyncCurve = null;
      state.mixedBufferCache = null;
      state.mixedCacheDirty = true;
      if (dom.wavInput) dom.wavInput.value = '';
      if (dom.wavPill) dom.wavPill.classList.remove('loaded');
      if (dom.wavStatus) dom.wavStatus.textContent = 'ไม่มีไฟล์เสียง (โหมดเงียบ/SFX)';
      dom.btnClearWav.disabled = true;

      renderFrame(state.currentFrame);
      setStatusBadge('ลบไฟล์เสียงแล้ว');
    });
  }

  // Contact Sheet button + modal controls
  if (dom.btnContactSheet) {
    dom.btnContactSheet.addEventListener('click', () => {
      generateContactSheet();
    });
  }

  if (dom.btnCloseModal && dom.contactModal) {
    dom.btnCloseModal.addEventListener('click', () => {
      dom.contactModal.classList.remove('open');
    });
    dom.contactModal.addEventListener('click', (e) => {
      if (e.target === dom.contactModal) {
        dom.contactModal.classList.remove('open');
      }
    });
  }

  if (dom.btnDownloadSheet) {
    dom.btnDownloadSheet.addEventListener('click', () => {
      if (!state.lastContactCanvas) return;
      const a = document.createElement('a');
      const slug = (state.story?.slug || state.story?.title || 'contact-sheet')
        .replace(/[^\wก-๙-]+/g, '_');
      a.download = `${slug}_contact_sheet.png`;
      a.href = state.lastContactCanvas.toDataURL('image/png');
      a.click();
    });
  }

  // Export MP4 (works both WITH and WITHOUT WAV)
  if (dom.btnExport) {
    dom.btnExport.addEventListener('click', async () => {
      if (state.exporting) return;
      pausePlayback();
      state.exporting = true;
      dom.btnExport.disabled = true;
      if (dom.btnPlay) dom.btnPlay.disabled = true;
      if (dom.btnContactSheet) dom.btnContactSheet.disabled = true;
      setStatusBadge('กำลัง Export...');

      const setProgress = (pct, label) => {
        const clamped = clamp(Math.round(pct), 0, 100);
        if (dom.progressBar) dom.progressBar.style.width = `${clamped}%`;
        if (dom.progressPercent) dom.progressPercent.textContent = `${clamped}%`;
        if (dom.progressStatus && label) dom.progressStatus.textContent = label;
      };

      try {
        setProgress(2, 'กำลังมิกซ์เสียง Offline (48 kHz)...');
        const mixedAudioBuffer = await ensureMixedAudio();

        const savedFrame = state.currentFrame;
        await exportVideo({
          totalFrames: state.totalFrames,
          fps: state.fps,
          renderFrame: (f) => {
            renderFrame(f);
            updateHudAndTransport(f);
          },
          compositeCanvas: state.compositeCanvas,
          mixedAudioBuffer,
          title: state.story?.slug || state.story?.title || 'vertical-short',
          onProgress: ({ percent, status }) => {
            setProgress(percent, status);
          },
        });

        state.currentFrame = savedFrame;
        renderFrame(savedFrame);
        updateHudAndTransport(savedFrame);
        setProgress(100, 'Export สำเร็จแล้ว ✓');
        setStatusBadge('Export สำเร็จ');
      } catch (err) {
        console.error('Export failed:', err);
        setProgress(0, 'Export ล้มเหลว');
        setStatusBadge('Export ผิดพลาด');
        window.alert(`เกิดข้อผิดพลาดระหว่าง Export: ${err.message || err}`);
      } finally {
        state.exporting = false;
        dom.btnExport.disabled = false;
        if (dom.btnPlay) dom.btnPlay.disabled = false;
        if (dom.btnContactSheet) dom.btnContactSheet.disabled = false;
      }
    });
  }

  // Spacebar shortcut for Play / Pause
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.matches('input, textarea, button')) {
      e.preventDefault();
      if (state.playing) pausePlayback();
      else startPlayback();
    }
  });
}

/* ==================== ENGINE INITIALIZER ==================== */

/**
 * Initialize WebGL 4-Pass Pipeline, 2D Composite Canvas, Story Scene, and Studio UI.
 */
export async function initEngine(story) {
  if (!story) {
    throw new Error('initEngine(story) requires a story definition object.');
  }

  // Ensure Google Font Kanit is ready before first frame text draw
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font loader rejects
    }
  }

  state.story = story;
  state.fps = story.fps || DEFAULT_FPS;
  state.totalFrames =
    story.totalFrames ||
    Math.max(1, Math.round((story.durationSec || 10) * state.fps));
  state.currentFrame = 0;
  state.mixedCacheDirty = true;

  // Bind composite 2D canvas (#preview-canvas)
  const previewCanvas = document.getElementById('preview-canvas') || document.createElement('canvas');
  previewCanvas.width = VIDEO_W;
  previewCanvas.height = VIDEO_H;
  state.compositeCanvas = previewCanvas;
  state.compositeCtx = previewCanvas.getContext('2d');

  // Dedicated 1080x1920 WebGL canvas for crisp 1:1 rendering regardless of CSS display scale
  const webglCanvas = document.createElement('canvas');
  webglCanvas.width = VIDEO_W;
  webglCanvas.height = VIDEO_H;
  state.webglCanvas = webglCanvas;

  const renderer = new THREE.WebGLRenderer({
    canvas: webglCanvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(VIDEO_W, VIDEO_H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  state.renderer = renderer;

  // Scene & Vertical 9:16 Camera
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(story.background || '#161b2e');
  const camera = new THREE.PerspectiveCamera(42, VIDEO_W / VIDEO_H, 0.15, 120);
  camera.position.set(0, 1.6, 6);
  state.scene = scene;
  state.camera = camera;

  // Pass 1 Target: Color MSAA 4x, HalfFloatType
  state.rtColor = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    samples: 4,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false,
  });

  // Pass 2 Target: Normal + Linear Depth (NearestFilter keeps alpha-tested card mask razor-sharp)
  state.rtNd = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
    stencilBuffer: false,
  });

  // Pass 3 Target: Ink + Grade
  state.rtInk = new THREE.WebGLRenderTarget(VIDEO_W, VIDEO_H, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });

  // Shared Post-Processing Orthographic Camera & Full-Screen Quad
  state.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);

  // Pass 2 World Normal/Depth Material
  state.ndWorldMat = new THREE.ShaderMaterial({
    vertexShader: ND_WORLD_VERT,
    fragmentShader: ND_WORLD_FRAG,
    uniforms: {
      uFar: { value: camera.far },
    },
    side: THREE.FrontSide,
  });

  // Pass 3 Ink + Grade Scene
  state.inkMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: INK_GRADE_FRAG,
    uniforms: {
      uColorTex: { value: null },
      uNdTex: { value: null },
      uTexel: { value: new THREE.Vector2(1 / VIDEO_W, 1 / VIDEO_H) },
      uFar: { value: camera.far },
      uInkStrength: { value: 0.92 },
      uInkRadius: { value: 1.5 },
      uDepthThresh: { value: 0.032 },
      uNormalThresh: { value: 0.24 },
      uSaturation: { value: 1.12 },
      uGain: { value: 1.04 },
      uLift: { value: 0.004 },
      uVignette: { value: 0.28 },
      uFlash: { value: 0.0 },
    },
    depthTest: false,
    depthWrite: false,
  });
  state.inkScene = new THREE.Scene();
  state.inkScene.add(new THREE.Mesh(quadGeo, state.inkMat));

  // Pass 4 48-Tap CoC-Tested DOF Scene
  state.dofMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: DOF_48_FRAG,
    uniforms: {
      uInkTex: { value: null },
      uNdTex: { value: null },
      uTexel: { value: new THREE.Vector2(1 / VIDEO_W, 1 / VIDEO_H) },
      uFar: { value: camera.far },
      uFocus: { value: 5.5 },
      uCinf: { value: 3.6 },
    },
    depthTest: false,
    depthWrite: false,
  });
  state.dofScene = new THREE.Scene();
  state.dofScene.add(new THREE.Mesh(quadGeo, state.dofMat));

  // Allow story.js to construct 3D sets, lights, props, and Cards
  if (typeof story.setup === 'function') {
    await story.setup({
      scene,
      camera,
      renderer,
      width: VIDEO_W,
      height: VIDEO_H,
      fps: state.fps,
      totalFrames: state.totalFrames,
    });
  }

  state.initialized = true;
  bindStudioUI();

  // Render initial frame 0
  renderFrame(0);
  updateHudAndTransport(0);
  setStatusBadge('พร้อมเล่น');

  return {
    renderFrame,
    generateContactSheet,
    play: startPlayback,
    pause: pausePlayback,
    seek(f) {
      pausePlayback();
      state.currentFrame = clamp(Math.round(f), 0, state.totalFrames - 1);
      renderFrame(state.currentFrame);
      updateHudAndTransport(state.currentFrame);
    },
    getState() {
      return state;
    },
  };
}
