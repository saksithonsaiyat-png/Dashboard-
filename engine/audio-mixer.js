const SAMPLE_RATE = 48000;

/**
 * Decode an uploaded WAV (or browser-supported audio) File into an AudioBuffer.
 */
export async function decodeWavFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const tempCtx = new AudioCtx({ sampleRate: SAMPLE_RATE });
  try {
    const decoded = await tempCtx.decodeAudioData(arrayBuffer.slice(0));
    return decoded;
  } finally {
    if (tempCtx.state !== 'closed') {
      await tempCtx.close();
    }
  }
}

/**
 * Compute per-frame normalized lip-sync envelope [0..1] directly from a voice AudioBuffer.
 */
export function computeLipSync(voiceBuffer, totalFrames, fps = 30) {
  const curve = new Float32Array(totalFrames);
  if (!voiceBuffer || totalFrames <= 0) return curve;

  const ch0 = voiceBuffer.getChannelData(0);
  const sr = voiceBuffer.sampleRate;
  const spf = sr / fps;

  // Measure gated active speech RMS to normalize lip-sync cleanly across any recording level
  const { gatedRms } = measureGatedRmsAndPeak(voiceBuffer);
  const normRef = Math.max(gatedRms * 1.9, 0.04);

  let smooth = 0;
  for (let f = 0; f < totalFrames; f++) {
    const s0 = Math.floor(f * spf);
    const s1 = Math.min(ch0.length, Math.floor((f + 1) * spf));
    let sumSq = 0;
    const count = Math.max(1, s1 - s0);
    for (let i = s0; i < s1; i++) {
      const v = ch0[i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / count);
    const raw = Math.max(0, Math.min(1, (rms - normRef * 0.08) / normRef));
    // Fast attack, slightly softer release for natural cartoon mouth flaps
    smooth = raw > smooth ? smooth * 0.28 + raw * 0.72 : smooth * 0.52 + raw * 0.48;
    curve[f] = smooth < 0.04 ? 0 : smooth;
  }

  return curve;
}

/**
 * Measure Gated RMS (ignoring silent gaps below threshold) and true peak of an AudioBuffer.
 */
export function measureGatedRmsAndPeak(buffer, gateThreshold = 0.012) {
  if (!buffer || buffer.length === 0) {
    return { gatedRms: 0, peak: 0 };
  }

  const numCh = buffer.numberOfChannels;
  const len = buffer.length;
  const sr = buffer.sampleRate;
  const winSize = Math.max(256, Math.floor(sr * 0.02)); // 20 ms analysis windows

  let peak = 0;
  let activeEnergySum = 0;
  let activeWindows = 0;
  let totalEnergySum = 0;
  let totalWindows = 0;

  const channels = [];
  for (let c = 0; c < numCh; c++) {
    channels.push(buffer.getChannelData(c));
  }

  for (let start = 0; start < len; start += winSize) {
    const end = Math.min(len, start + winSize);
    const count = end - start;
    let winSumSq = 0;

    for (let i = start; i < end; i++) {
      let mono = 0;
      for (let c = 0; c < numCh; c++) {
        const s = channels[c][i];
        const absS = Math.abs(s);
        if (absS > peak) peak = absS;
        mono += s;
      }
      mono /= numCh;
      winSumSq += mono * mono;
    }

    const winMeanSq = winSumSq / count;
    const winRms = Math.sqrt(winMeanSq);
    totalEnergySum += winMeanSq;
    totalWindows++;

    if (winRms >= gateThreshold) {
      activeEnergySum += winMeanSq;
      activeWindows++;
    }
  }

  const gatedRms =
    activeWindows > 0
      ? Math.sqrt(activeEnergySum / activeWindows)
      : totalWindows > 0
        ? Math.sqrt(totalEnergySum / totalWindows)
        : 0;

  return { gatedRms, peak };
}

/* ==================== NOISE BUFFER & SYNTH HELPERS ==================== */

function createNoiseBuffer(ctx, durationSec = 1.5, seed = 42) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let s = seed | 0;
  for (let i = 0; i < length; i++) {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    data[i] = ((s >>> 16) / 32768) - 1;
  }
  return buffer;
}

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/* ==================== PROCEDURAL SFX LIBRARY (10 TYPES) ==================== */

export function scheduleSfx(ctx, dest, sfxCue, noiseBuf) {
  const type = sfxCue.type || sfxCue.sfx || 'pop';
  const t = Math.max(0.005, sfxCue.time ?? sfxCue.t ?? ((sfxCue.frame ?? sfxCue.f ?? 0) / 30));
  const vol = sfxCue.gain ?? sfxCue.vol ?? 1.0;

  const out = ctx.createGain();
  out.gain.setValueAtTime(vol, t);
  out.connect(dest);

  switch (type) {
    case 'whoosh': {
      const dur = sfxCue.dur ?? 0.34;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, t);
      filter.frequency.setValueAtTime(220, t);
      filter.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(340, t + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.55, t + dur * 0.38);
      env.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(filter);
      filter.connect(env);
      env.connect(out);
      src.start(t);
      src.stop(t + dur + 0.02);
      break;
    }

    case 'pop': {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.035);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.09);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.7, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

      osc.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + 0.11);
      break;
    }

    case 'ding': {
      const baseHz = sfxCue.freq ?? 1174.66; // D6 crisp bell
      const partials = [
        { mult: 1.0, amp: 0.45, decay: 0.72 },
        { mult: 2.0, amp: 0.22, decay: 0.48 },
        { mult: 3.01, amp: 0.12, decay: 0.32 },
      ];
      for (const p of partials) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseHz * p.mult, t);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(p.amp, t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0008, t + p.decay);
        osc.connect(env);
        env.connect(out);
        osc.start(t);
        osc.stop(t + p.decay + 0.02);
      }
      break;
    }

    case 'sweat': {
      // Comic descending liquid wobble
      const dur = 0.42;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + dur);

      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(22, t);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(34, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.46, t + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(env);
      env.connect(out);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + dur + 0.02);
      lfo.stop(t + dur + 0.02);
      break;
    }

    case 'slap': {
      // Crisp transient slap + punchy low body
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, t);
      bp.Q.setValueAtTime(1.2, t);

      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.001, t);
      nEnv.gain.linearRampToValueAtTime(0.85, t + 0.004);
      nEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(out);
      noise.start(t);
      noise.stop(t + 0.15);

      const thump = ctx.createOscillator();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(210, t);
      thump.frequency.exponentialRampToValueAtTime(62, t + 0.09);
      const tEnv = ctx.createGain();
      tEnv.gain.setValueAtTime(0.65, t);
      tEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      thump.connect(tEnv);
      tEnv.connect(out);
      thump.start(t);
      thump.stop(t + 0.12);
      break;
    }

    case 'sting': {
      // Dramatic brassy comedy shock chord (diminished / minor tension stab)
      const freqs = [146.83, 220.0, 277.18, 349.23];
      const dur = 0.65;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, t);
      lp.frequency.exponentialRampToValueAtTime(650, t + dur);
      lp.connect(out);

      for (const hz of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, t);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(0.18, t + 0.014);
        env.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(env);
        env.connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      }
      break;
    }

    case 'powerdown': {
      // Classic cartoon tape-stop / energy drain
      const dur = 0.68;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + dur);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, t);
      lp.frequency.exponentialRampToValueAtTime(180, t + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.44, t + 0.025);
      env.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(lp);
      lp.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      break;
    }

    case 'cheer': {
      // Bright celebratory ascending arpeggio + airy shimmer burst
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((hz, idx) => {
        const nt = t + idx * 0.065;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, nt);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.001, nt);
        env.gain.linearRampToValueAtTime(0.32, nt + 0.015);
        env.gain.exponentialRampToValueAtTime(0.001, nt + 0.45);
        osc.connect(env);
        env.connect(out);
        osc.start(nt);
        osc.stop(nt + 0.48);
      });

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400, t);
      hp.Q.setValueAtTime(0.8, t);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.001, t);
      nEnv.gain.linearRampToValueAtTime(0.18, t + 0.14);
      nEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      noise.connect(hp);
      hp.connect(nEnv);
      nEnv.connect(out);
      noise.start(t);
      noise.stop(t + 0.75);
      break;
    }

    case 'chessMove': {
      // Crisp wooden piece knock on board: resonant wooden body + tight click
      const click = ctx.createBufferSource();
      click.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, t);
      bp.Q.setValueAtTime(4.8, t);
      const cEnv = ctx.createGain();
      cEnv.gain.setValueAtTime(0.85, t);
      cEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      click.connect(bp);
      bp.connect(cEnv);
      cEnv.connect(out);
      click.start(t);
      click.stop(t + 0.06);

      const woodBody = ctx.createOscillator();
      woodBody.type = 'triangle';
      woodBody.frequency.setValueAtTime(420, t);
      woodBody.frequency.exponentialRampToValueAtTime(185, t + 0.055);
      const wEnv = ctx.createGain();
      wEnv.gain.setValueAtTime(0.6, t);
      wEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      woodBody.connect(wEnv);
      wEnv.connect(out);
      woodBody.start(t);
      woodBody.stop(t + 0.075);
      break;
    }

    case 'clockTick': {
      // Sharp mechanical escapement tick (alternates pitch if tock flag set)
      const isTock = Boolean(sfxCue.tock);
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(isTock ? 1850 : 2350, t);
      osc.frequency.exponentialRampToValueAtTime(isTock ? 680 : 920, t + 0.022);

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1100, t);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.48, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

      osc.connect(hp);
      hp.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + 0.035);
      break;
    }

    default: {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.4, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + 0.14);
      break;
    }
  }
}

/* ==================== PROCEDURAL BGM SYNTHESIZER ==================== */

function scheduleProceduralBgm(ctx, dest, duration, bgmConfig, noiseBuf) {
  if (!bgmConfig || bgmConfig.enabled === false) return;

  const bpm = bgmConfig.bpm ?? 116;
  const mood = bgmConfig.mood || 'playful'; // 'playful' | 'tense' | 'cozy' | 'upbeat'
  const stepSec = 60 / bpm / 2; // 8th-note grid
  const totalSteps = Math.ceil(duration / stepSec);

  const progressions = {
    playful: [
      [60, 64, 67, 72], // C
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [55, 59, 62, 67], // G
    ],
    upbeat: [
      [62, 66, 69, 74], // D
      [59, 62, 66, 71], // Bm
      [55, 59, 62, 67], // G
      [57, 61, 64, 69], // A
    ],
    cozy: [
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 65], // G7
    ],
    tense: [
      [57, 60, 64, 69], // Am
      [56, 59, 64, 68], // E/G#
      [53, 57, 60, 65], // F
      [52, 56, 59, 64], // E
    ],
  };

  const chords = progressions[mood] || progressions.playful;
  const bgmMaster = ctx.createGain();
  const vol = bgmConfig.vol ?? 0.42;

  // Smooth fade-in and fade-out at clip boundaries
  bgmMaster.gain.setValueAtTime(0.001, 0);
  bgmMaster.gain.linearRampToValueAtTime(vol, Math.min(0.4, duration * 0.15));
  bgmMaster.gain.setValueAtTime(vol, Math.max(0.4, duration - 0.55));
  bgmMaster.gain.linearRampToValueAtTime(0.001, duration);
  bgmMaster.connect(dest);

  const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];

  for (let step = 0; step < totalSteps; step++) {
    const t = step * stepSec;
    if (t >= duration) break;

    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;
    const chord = chords[bar % chords.length];

    // 1. Warm plucked marimba/kalimba melody
    if (beatInBar % 2 === 0 || beatInBar === 5 || beatInBar === 7) {
      const noteIdx = arpPattern[beatInBar];
      const midi = chord[noteIdx] + (mood === 'cozy' ? 0 : 12);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToHz(midi), t);

      const env = ctx.createGain();
      const accent = beatInBar === 0 ? 0.24 : 0.15;
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(accent, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, t + stepSec * 1.4);

      osc.connect(env);
      env.connect(bgmMaster);
      osc.start(t);
      osc.stop(t + stepSec * 1.45);
    }

    // 2. Round upright bass on downbeats
    if (beatInBar === 0 || beatInBar === 4) {
      const bassMidi = chord[0] - 12;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToHz(bassMidi), t);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(beatInBar === 0 ? 0.34 : 0.24, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 2.8);

      osc.connect(env);
      env.connect(bgmMaster);
      osc.start(t);
      osc.stop(t + stepSec * 2.9);
    }

    // 3. Soft brushed shaker on off-beats
    if (beatInBar % 2 === 1 && mood !== 'tense') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6500, t);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      src.connect(hp);
      hp.connect(env);
      env.connect(bgmMaster);
      src.start(t);
      src.stop(t + 0.055);
    }
  }
}

/* ==================== MAIN OFFLINE MIXER (48 kHz) ==================== */

/**
 * Render final 48 kHz stereo AudioBuffer combining optional voice WAV + procedural BGM/SFX.
 *
 * Leveling law when voiceBuffer is provided:
 *  - Measures Gated RMS and Peak of voiceBuffer.
 *  - Sets BGM/SFX bed strictly to 50% (-6 dB) of voice Gated RMS.
 *  - Caps BGM/SFX Peak to <= 0.7x of voice Peak using pure linear scaling (zero compressor pumping).
 *
 * Works cleanly when voiceBuffer is null (renders BGM/SFX or silent track of exact `duration`).
 */
export async function mixOfflineAudio(
  voiceBuffer,
  duration,
  cues = {},
  enableBgmSfx = true
) {
  const safeDuration = Math.max(0.1, duration || 1);
  const totalSamples = Math.ceil(safeDuration * SAMPLE_RATE);

  const sfxList = Array.isArray(cues)
    ? cues
    : Array.isArray(cues?.sfx)
      ? cues.sfx
      : [];
  const bgmConfig = !Array.isArray(cues) && cues?.bgm
    ? cues.bgm
    : { enabled: true, bpm: 116, mood: 'playful' };

  // Step 1: Pre-render BGM + SFX bed offline (if enabled) so we can measure exact Gated RMS & Peak
  let bedBuffer = null;
  if (enableBgmSfx && (bgmConfig.enabled !== false || sfxList.length > 0)) {
    const bedCtx = new OfflineAudioContext(2, totalSamples, SAMPLE_RATE);
    const noiseBuf = createNoiseBuffer(bedCtx, 1.5, 2026);

    scheduleProceduralBgm(bedCtx, bedCtx.destination, safeDuration, bgmConfig, noiseBuf);
    for (let i = 0; i < sfxList.length; i++) {
      scheduleSfx(bedCtx, bedCtx.destination, sfxList[i], noiseBuf);
    }
    bedBuffer = await bedCtx.startRendering();
  }

  // Step 2: Compute exact linear gain for BGM/SFX bed (no pumping compressors)
  let bedGain = 0;
  if (bedBuffer) {
    const { gatedRms: bedRms, peak: bedPeak } = measureGatedRmsAndPeak(bedBuffer, 0.005);

    if (voiceBuffer) {
      const { gatedRms: voiceRms, peak: voicePeak } = measureGatedRmsAndPeak(voiceBuffer, 0.012);
      const targetBedRms = voiceRms * 0.5;   // 50% (-6 dB) of active voice RMS
      const maxBedPeak = voicePeak * 0.7;    // Never exceed 0.7x voice Peak

      const gainByRms = bedRms > 1e-5 ? targetBedRms / bedRms : 0;
      const gainByPeak = bedPeak > 1e-5 ? maxBedPeak / bedPeak : 0;
      bedGain = Math.min(gainByRms, gainByPeak);
    } else {
      // No-WAV mode: calibrate bed cleanly for standalone listening
      const gainByRms = bedRms > 1e-5 ? 0.16 / bedRms : 0;
      const gainByPeak = bedPeak > 1e-5 ? 0.82 / bedPeak : 0;
      bedGain = Math.min(gainByRms, gainByPeak);
    }
  }

  // Step 3: Final 48 kHz Offline mix pass (pure linear summation)
  const finalCtx = new OfflineAudioContext(2, totalSamples, SAMPLE_RATE);

  if (voiceBuffer) {
    const voiceSrc = finalCtx.createBufferSource();
    voiceSrc.buffer = voiceBuffer;
    const voiceGainNode = finalCtx.createGain();
    voiceGainNode.gain.setValueAtTime(1.0, 0);
    voiceSrc.connect(voiceGainNode);
    voiceGainNode.connect(finalCtx.destination);
    voiceSrc.start(0);
  }

  if (bedBuffer && bedGain > 1e-5) {
    const bedSrc = finalCtx.createBufferSource();
    bedSrc.buffer = bedBuffer;
    const bedGainNode = finalCtx.createGain();
    bedGainNode.gain.setValueAtTime(bedGain, 0);
    bedSrc.connect(bedGainNode);
    bedGainNode.connect(finalCtx.destination);
    bedSrc.start(0);
  }

  const mixed = await finalCtx.startRendering();

  // Soft transparent ceiling guard only if summed peaks exceed 0.985 (prevents digital clipping)
  let maxSumPeak = 0;
  for (let c = 0; c < mixed.numberOfChannels; c++) {
    const data = mixed.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > maxSumPeak) maxSumPeak = a;
    }
  }
  if (maxSumPeak > 0.985) {
    const trim = 0.98 / maxSumPeak;
    for (let c = 0; c < mixed.numberOfChannels; c++) {
      const data = mixed.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        data[i] *= trim;
      }
    }
  }

  return mixed;
}
