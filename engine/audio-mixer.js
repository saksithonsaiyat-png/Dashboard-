const SAMPLE_RATE = 48000;

export async function decodeWavFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const tempCtx = new AudioCtx();
  try {
    return await tempCtx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    if (tempCtx.state !== 'closed') await tempCtx.close();
  }
}

export function measureGatedRmsAndPeak(buffer, gateThreshold = 0.012) {
  if (!buffer || buffer.length === 0) return { gatedRms: 0, peak: 0 };
  const numCh = buffer.numberOfChannels;
  const len = buffer.length;
  const winSize = Math.max(256, Math.floor(buffer.sampleRate * 0.02));
  const chs = Array.from({ length: numCh }, (_, c) => buffer.getChannelData(c));

  let peak = 0, actSum = 0, actWin = 0, totSum = 0, totWin = 0;
  for (let s = 0; s < len; s += winSize) {
    const e = Math.min(len, s + winSize);
    let wSq = 0;
    for (let i = s; i < e; i++) {
      let m = 0;
      for (let c = 0; c < numCh; c++) {
        const v = chs[c][i];
        const av = Math.abs(v);
        if (av > peak) peak = av;
        m += v;
      }
      m /= numCh;
      wSq += m * m;
    }
    const meanSq = wSq / (e - s);
    totSum += meanSq; totWin++;
    if (Math.sqrt(meanSq) >= gateThreshold) { actSum += meanSq; actWin++; }
  }
  const gatedRms = actWin > 0 ? Math.sqrt(actSum / actWin) : totWin > 0 ? Math.sqrt(totSum / totWin) : 0;
  return { gatedRms, peak };
}

export function computeLipSync(voiceBuffer, totalFrames, fps = 30) {
  const curve = new Float32Array(totalFrames);
  if (!voiceBuffer || totalFrames <= 0) return curve;
  const ch0 = voiceBuffer.getChannelData(0);
  const spf = voiceBuffer.sampleRate / fps;
  const { gatedRms } = measureGatedRmsAndPeak(voiceBuffer);
  const normRef = Math.max(gatedRms * 1.9, 0.04);

  let smooth = 0;
  for (let f = 0; f < totalFrames; f++) {
    const s0 = Math.floor(f * spf);
    const s1 = Math.min(ch0.length, Math.floor((f + 1) * spf));
    let sumSq = 0;
    const n = Math.max(1, s1 - s0);
    for (let i = s0; i < s1; i++) sumSq += ch0[i] * ch0[i];
    const raw = Math.max(0, Math.min(1, (Math.sqrt(sumSq / n) - normRef * 0.08) / normRef));
    smooth = raw > smooth ? smooth * 0.28 + raw * 0.72 : smooth * 0.52 + raw * 0.48;
    curve[f] = smooth < 0.04 ? 0 : smooth;
  }
  return curve;
}

function createNoiseBuffer(ctx, dur = 1.0, seed = 42) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let s = seed | 0;
  for (let i = 0; i < len; i++) {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    d[i] = ((s >>> 16) / 32768) - 1;
  }
  return buf;
}

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function scheduleSfx(ctx, dest, sfxCue, noiseBuf) {
  const type = sfxCue.type || sfxCue.sfx || 'pop';
  const t = Math.max(0.005, sfxCue.time ?? sfxCue.t ?? ((sfxCue.frame ?? sfxCue.f ?? 0) / 30));
  const vol = sfxCue.gain ?? sfxCue.vol ?? 0.8;
  const out = ctx.createGain();
  out.gain.setValueAtTime(vol, t);
  out.connect(dest);

  if (type === 'whoosh') {
    const dur = 0.28;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.4;
    f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.5);
    const e = ctx.createGain(); e.gain.setValueAtTime(0.001, t); e.gain.linearRampToValueAtTime(0.55, t + 0.1); e.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(e); e.connect(out); src.start(t); src.stop(t + dur + 0.02);
  } else if (type === 'crash' || type === 'explode') {
    const dur = type === 'explode' ? 0.95 : 0.48;
    // Low sub punch
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(type === 'explode' ? 110 : 160, t);
    o.frequency.exponentialRampToValueAtTime(28, t + dur * 0.6);
    const oe = ctx.createGain(); oe.gain.setValueAtTime(0.85, t); oe.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.65);
    o.connect(oe); oe.connect(out); o.start(t); o.stop(t + dur);
    // Filtered noise smash
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(type === 'explode' ? 1800 : 3200, t);
    f.frequency.exponentialRampToValueAtTime(180, t + dur);
    const ne = ctx.createGain(); ne.gain.setValueAtTime(0.75, t); ne.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(ne); ne.connect(out); src.start(t); src.stop(t + dur + 0.02);
  } else if (type === 'dig' || type === 'chop') {
    const dur = 0.18;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime(type === 'chop' ? 1200 : 650, t); f.Q.value = 1.6;
    const e = ctx.createGain(); e.gain.setValueAtTime(0.7, t); e.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(e); e.connect(out); src.start(t); src.stop(t + dur + 0.02);
  } else if (type === 'carRev') {
    const dur = 0.55;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(65, t); o.frequency.exponentialRampToValueAtTime(195, t + dur * 0.65); o.frequency.exponentialRampToValueAtTime(90, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const e = ctx.createGain(); e.gain.setValueAtTime(0.001, t); e.gain.linearRampToValueAtTime(0.35, t + 0.08); e.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f); f.connect(e); e.connect(out); o.start(t); o.stop(t + dur + 0.02);
  } else if (type === 'alarm') {
    for (let i = 0; i < 2; i++) {
      const nt = t + i * 0.18;
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(880, nt);
      const e = ctx.createGain(); e.gain.setValueAtTime(0.22, nt); e.gain.exponentialRampToValueAtTime(0.001, nt + 0.14);
      o.connect(e); e.connect(out); o.start(nt); o.stop(nt + 0.15);
    }
  } else if (type === 'ding' || type === 'cheer') {
    const notes = type === 'cheer' ? [523.25, 659.25, 783.99, 1046.5] : [1174.66];
    notes.forEach((hz, idx) => {
      const nt = t + idx * 0.06;
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(hz, nt);
      const e = ctx.createGain(); e.gain.setValueAtTime(0.001, nt); e.gain.linearRampToValueAtTime(0.35, nt + 0.01); e.gain.exponentialRampToValueAtTime(0.001, nt + 0.42);
      o.connect(e); e.connect(out); o.start(nt); o.stop(nt + 0.45);
    });
  } else if (type === 'powerdown' || type === 'sting') {
    const dur = 0.55;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(type === 'sting' ? 220 : 480, t);
    o.frequency.exponentialRampToValueAtTime(type === 'sting' ? 146 : 62, t + dur);
    const e = ctx.createGain(); e.gain.setValueAtTime(0.001, t); e.gain.linearRampToValueAtTime(0.36, t + 0.02); e.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + dur + 0.02);
  } else {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(type === 'tick' || type === 'clockTick' ? 1900 : 320, t);
    o.frequency.exponentialRampToValueAtTime(type === 'tick' || type === 'clockTick' ? 700 : 880, t + 0.04);
    const e = ctx.createGain(); e.gain.setValueAtTime(0.001, t); e.gain.linearRampToValueAtTime(0.48, t + 0.008); e.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + 0.11);
  }
}

async function renderBgmLoop(bgmConfig) {
  const bpm = bgmConfig?.bpm ?? 112;
  const stepSec = 60 / bpm / 2;
  const loopSteps = 32;
  const loopSamples = Math.ceil(loopSteps * stepSec * SAMPLE_RATE);

  const ctx = new OfflineAudioContext(2, loopSamples, SAMPLE_RATE);
  const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
  const arp = [0, 2, 1, 3, 2, 1, 3, 2];

  for (let step = 0; step < loopSteps; step++) {
    const t = step * stepSec;
    const chord = chords[Math.floor(step / 8) % chords.length];
    const beat = step % 8;

    if (beat % 2 === 0 || beat === 5 || beat === 7) {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(midiToHz(chord[arp[beat]]), t);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.001, t);
      e.gain.linearRampToValueAtTime(beat === 0 ? 0.18 : 0.11, t + 0.01);
      e.gain.exponentialRampToValueAtTime(0.0008, t + stepSec * 1.4);
      o.connect(e); e.connect(ctx.destination); o.start(t); o.stop(t + stepSec * 1.45);
    }
    if (beat === 0 || beat === 4) {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(midiToHz(chord[0] - 12), t);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.001, t);
      e.gain.linearRampToValueAtTime(0.24, t + 0.015);
      e.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 2.6);
      o.connect(e); e.connect(ctx.destination); o.start(t); o.stop(t + stepSec * 2.7);
    }
  }
  return ctx.startRendering();
}

export async function mixOfflineAudio(voiceBuffer, duration, cues = {}, enableBgmSfx = true) {
  if (!enableBgmSfx) return voiceBuffer || null;

  const safeDur = Math.max(0.1, duration || 1);
  const totalSamples = Math.ceil(safeDur * SAMPLE_RATE);
  const sfxList = Array.isArray(cues) ? cues : Array.isArray(cues?.sfx) ? cues.sfx : [];
  const bgmCfg = !Array.isArray(cues) && cues?.bgm ? cues.bgm : { enabled: true, bpm: 112 };

  const loopBuf = bgmCfg.enabled !== false ? await renderBgmLoop(bgmCfg) : null;
  const ctx = new OfflineAudioContext(2, totalSamples, SAMPLE_RATE);

  let bedGainVal = 0.22;
  if (voiceBuffer && loopBuf) {
    const { gatedRms: vRms } = measureGatedRmsAndPeak(voiceBuffer, 0.012);
    const { gatedRms: bRms } = measureGatedRmsAndPeak(loopBuf, 0.004);
    bedGainVal = bRms > 1e-5 ? Math.min(0.45, (vRms * 0.40) / bRms) : 0.18;
  }

  if (voiceBuffer) {
    const vSrc = ctx.createBufferSource();
    vSrc.buffer = voiceBuffer;
    vSrc.connect(ctx.destination);
    vSrc.start(0);
  }

  if (loopBuf) {
    const bSrc = ctx.createBufferSource();
    bSrc.buffer = loopBuf;
    bSrc.loop = true;
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.001, 0);
    bGain.gain.linearRampToValueAtTime(bedGainVal, Math.min(0.4, safeDur * 0.1));
    bGain.gain.setValueAtTime(bedGainVal, Math.max(0.4, safeDur - 0.6));
    bGain.gain.linearRampToValueAtTime(0.001, safeDur);
    bSrc.connect(bGain);
    bGain.connect(ctx.destination);
    bSrc.start(0);
    bSrc.stop(safeDur);
  }

  if (sfxList.length > 0) {
    const noiseBuf = createNoiseBuffer(ctx, 1.0, 2026);
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = Math.min(0.75, bedGainVal * 1.6);
    sfxBus.connect(ctx.destination);
    for (const cue of sfxList) {
      if ((cue.time ?? 0) < safeDur) scheduleSfx(ctx, sfxBus, cue, noiseBuf);
    }
  }

  return ctx.startRendering();
}
