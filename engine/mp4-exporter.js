import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

let lastExportUrl = null;
let lastAudioUrl = null;

function sanitizeFilename(title) {
  return String(title || 'vertical-short')
    .trim()
    .replace(/[^\wก-๙-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'vertical-short';
}

/**
 * ISO 14496-3 2-byte AudioSpecificConfig for AAC-LC (fixes silent AAC on Safari/iOS/TikTok).
 */
function buildAacConfigBytes(sampleRate, channels) {
  const freqTable = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  let freqIdx = freqTable.indexOf(sampleRate);
  if (freqIdx < 0) freqIdx = 3; // 48000 Hz fallback
  const objType = 2; // AAC-LC
  const ch = Math.max(1, Math.min(2, channels || 2));
  const b0 = ((objType & 0x1f) << 3) | ((freqIdx & 0x0e) >> 1);
  const b1 = ((freqIdx & 0x01) << 7) | ((ch & 0x0f) << 3);
  return new Uint8Array([b0, b1]);
}

/**
 * Convert any AudioBuffer (e.g. 24kHz Mono from Google AI Studio) to standard 48kHz/44.1kHz Stereo.
 */
async function resampleToStereo(audioBuffer, targetRate = 48000) {
  if (!audioBuffer) return null;
  if (audioBuffer.sampleRate === targetRate && audioBuffer.numberOfChannels === 2) {
    return audioBuffer;
  }
  const length = Math.max(1, Math.ceil(audioBuffer.duration * targetRate));
  const ctx = new OfflineAudioContext(2, length, targetRate);
  const src = ctx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(ctx.destination);
  src.start(0);
  return ctx.startRendering();
}

/**
 * Lightweight 16-bit PCM WAV encoder (used as backup download if a mobile browser lacks AudioEncoder).
 */
function encodeWavBlob(audioBuffer) {
  const numCh = Math.min(2, audioBuffer.numberOfChannels);
  const sr = audioBuffer.sampleRate;
  const len = audioBuffer.length;
  const dataSize = len * numCh * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const chs = Array.from({ length: numCh }, (_, c) => audioBuffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, chs[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function showDownloadOverlay(blob, filename, { audioStatus = '', audioOk = true, backupAudioBlob = null, backupAudioName = '' } = {}) {
  if (lastExportUrl) URL.revokeObjectURL(lastExportUrl);
  if (lastAudioUrl) URL.revokeObjectURL(lastAudioUrl);

  const url = URL.createObjectURL(blob);
  lastExportUrl = url;

  let audioUrl = null;
  if (backupAudioBlob) {
    audioUrl = URL.createObjectURL(backupAudioBlob);
    lastAudioUrl = audioUrl;
  }

  const sizeMb = (blob.size / (1024 * 1024)).toFixed(1);

  // Auto-download on desktop Chrome/Edge
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {}

  const old = document.getElementById('export-ready-modal');
  if (old) old.remove();

  const overlay = document.createElement('div');
  overlay.id = 'export-ready-modal';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9999;background:rgba(6,8,14,0.88);backdrop-filter:blur(8px);' +
    'display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Kanit",sans-serif;overflow:auto;';

  const statusColor = audioOk ? '#2dd4bf' : '#fbbf24';
  const backupBtnHtml = audioUrl
    ? `<a href="${audioUrl}" download="${backupAudioName}" style="display:inline-block;width:100%;padding:11px 16px;border-radius:12px;border:1px solid #fbbf24;background:rgba(251,191,36,0.14);color:#fde68a;font-weight:700;font-size:14px;text-decoration:none;margin-bottom:10px;">
        🎙️ ดาวน์โหลดไฟล์เสียงผสมแยก (.WAV)
      </a>`
    : '';

  overlay.innerHTML = `
    <div style="background:#151826;border:2px solid ${statusColor};border-radius:18px;padding:20px;max-width:440px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.75);">
      <div style="font-size:21px;font-weight:800;color:${statusColor};margin-bottom:6px;">เรนเดอร์เสร็จ 100% แล้ว!</div>
      <div style="font-size:13px;color:#cbd5e1;margin-bottom:10px;word-break:break-word;">
        ${filename} • <b>${sizeMb} MB</b><br/>
        <span style="color:${statusColor};font-weight:700;">${audioStatus}</span>
      </div>
      <video src="${url}" controls playsinline style="width:100%;max-height:260px;border-radius:12px;background:#000;margin-bottom:12px;border:1px solid #334155;"></video>
      <a href="${url}" download="${filename}" style="display:inline-block;width:100%;padding:13px 18px;border-radius:12px;background:linear-gradient(135deg,#7c5cff,#2dd4bf);color:#0b0d14;font-weight:800;font-size:16px;text-decoration:none;margin-bottom:10px;">
        ⬇ กดเพื่อบันทึกไฟล์วิดีโอ
      </a>
      ${backupBtnHtml}
      <button type="button" id="btn-close-export-ready" style="width:100%;padding:10px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-family:inherit;font-size:14px;cursor:pointer;">
        ปิดหน้าต่างนี้
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
  const closeBtn = document.getElementById('btn-close-export-ready');
  if (closeBtn) closeBtn.onclick = () => overlay.remove();
}

async function resolveH264Config(width, height, fps) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }

  const bitrate = width >= 1920 ? 4_000_000 : 3_500_000;
  const candidates = ['avc1.640028', 'avc1.420028', 'avc1.64002a', 'avc1.4d002a'];

  for (const codec of candidates) {
    const config = { codec, width, height, bitrate, framerate: fps, avc: { format: 'avc' } };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support && support.supported) return support.config || config;
    } catch {}
  }
  return null;
}

async function resolveAudioPlan() {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  const attempts = [
    { muxerCodec: 'aac',  targetRate: 48000, config: { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128_000, aac: { format: 'aac' } } },
    { muxerCodec: 'aac',  targetRate: 44100, config: { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 128_000, aac: { format: 'aac' } } },
    { muxerCodec: 'aac',  targetRate: 48000, config: { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128_000 } },
    { muxerCodec: 'opus', targetRate: 48000, config: { codec: 'opus',      sampleRate: 48000, numberOfChannels: 2, bitrate: 128_000 } },
  ];

  for (const att of attempts) {
    try {
      const support = await AudioEncoder.isConfigSupported(att.config);
      if (support && support.supported) {
        return {
          muxerCodec: att.muxerCodec,
          targetRate: att.targetRate,
          config: support.config || att.config,
        };
      }
    } catch {}
  }
  return null;
}

async function exportMp4WebCodecs({
  totalFrames,
  fps,
  renderFrame,
  compositeCanvas,
  mixedAudioBuffer,
  title,
  onProgress,
  videoConfig,
  audioPlan,
}) {
  const width = compositeCanvas.width;
  const height = compositeCanvas.height;

  // Normalize audio to standard 48kHz/44.1kHz Stereo before muxing
  let readyAudio = null;
  if (mixedAudioBuffer && audioPlan) {
    if (onProgress) onProgress({ phase: 'prep-audio', frame: 0, totalFrames, percent: 3, status: 'กำลังปรับเสียงเป็น 48kHz Stereo...' });
    readyAudio = await resampleToStereo(mixedAudioBuffer, audioPlan.targetRate);
  }

  const hasAudio = Boolean(readyAudio && audioPlan);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width, height },
    audio: hasAudio
      ? {
          codec: audioPlan.muxerCodec,
          numberOfChannels: 2,
          sampleRate: audioPlan.targetRate,
        }
      : undefined,
    fastStart: false,
    firstTimestampBehavior: 'offset',
  });

  let encoderError = null;
  let audioChunkCount = 0;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => { encoderError = err; },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder = null;
  if (hasAudio) {
    const isAac = audioPlan.muxerCodec === 'aac';
    const fallbackDesc = isAac ? buildAacConfigBytes(audioPlan.targetRate, 2) : null;

    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        audioChunkCount++;
        let safeMeta = meta;
        if (isAac && audioChunkCount === 1 && (!safeMeta || !safeMeta.decoderConfig || !safeMeta.decoderConfig.description)) {
          safeMeta = {
            ...(safeMeta || {}),
            decoderConfig: {
              ...(safeMeta?.decoderConfig || {}),
              codec: audioPlan.config.codec,
              sampleRate: audioPlan.targetRate,
              numberOfChannels: 2,
              description: fallbackDesc,
            },
          };
        }
        muxer.addAudioChunk(chunk, safeMeta);
      },
      error: (err) => { encoderError = err; },
    });
    audioEncoder.configure(audioPlan.config);
  }

  // Interleaved audio encoding cursor (writes audio packets in lockstep with video frames!)
  const sr = hasAudio ? readyAudio.sampleRate : 48000;
  const totalSamples = hasAudio ? readyAudio.length : 0;
  const ch0 = hasAudio ? readyAudio.getChannelData(0) : null;
  const ch1 = hasAudio ? readyAudio.getChannelData(1) : null;
  const audioChunkSize = hasAudio && audioPlan.muxerCodec === 'opus' ? 960 : 1024;
  let audioOffset = 0;

  async function encodeAudioUpTo(targetSample, flushTail = false) {
    if (!audioEncoder || !hasAudio) return;
    while (
      (flushTail && audioOffset < totalSamples) ||
      (!flushTail && audioOffset + audioChunkSize <= targetSample)
    ) {
      if (encoderError) throw encoderError;
      const frames = Math.min(audioChunkSize, totalSamples - audioOffset);
      const planar = new Float32Array(frames * 2);
      planar.set(ch0.subarray(audioOffset, audioOffset + frames), 0);
      planar.set(ch1.subarray(audioOffset, audioOffset + frames), frames);

      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate: sr,
        numberOfFrames: frames,
        numberOfChannels: 2,
        timestamp: Math.round((audioOffset / sr) * 1_000_000),
        data: planar,
      });

      while (audioEncoder.encodeQueueSize > 12) {
        await new Promise((r) => setTimeout(r, 4));
        if (encoderError) { audioData.close(); throw encoderError; }
      }

      audioEncoder.encode(audioData);
      audioData.close();
      audioOffset += frames;
    }
  }

  const frameDurationUs = Math.round(1_000_000 / fps);
  const keyFrameInterval = fps * 2;

  for (let f = 0; f < totalFrames; f++) {
    if (encoderError) throw encoderError;

    await renderFrame(f);

    const timestampUs = Math.round((f * 1_000_000) / fps);
    const frame = new VideoFrame(compositeCanvas, {
      timestamp: timestampUs,
      duration: frameDurationUs,
    });

    while (videoEncoder.encodeQueueSize > 6) {
      await new Promise((r) => setTimeout(r, 8));
      if (encoderError) { frame.close(); throw encoderError; }
    }

    videoEncoder.encode(frame, { keyFrame: f % keyFrameInterval === 0 });
    frame.close();

    // Interleave matching audio chunks every 15 video frames
    if (hasAudio && (f % 15 === 14 || f === totalFrames - 1)) {
      const targetSample = Math.min(totalSamples, Math.floor(((f + 1) / fps) * sr));
      await encodeAudioUpTo(targetSample, f === totalFrames - 1);
    }

    if (onProgress && (f % 3 === 0 || f === totalFrames - 1)) {
      const pct = 5 + ((f + 1) / totalFrames) * 89;
      onProgress({
        phase: 'video',
        frame: f + 1,
        totalFrames,
        percent: pct,
        status: `กำลังเรนเดอร์ MP4 เฟรม ${f + 1}/${totalFrames}`,
      });
    }

    if (f % 4 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (onProgress) {
    onProgress({ phase: 'flush', frame: totalFrames, totalFrames, percent: 96, status: 'กำลังปิดแพ็กเก็ตวิดีโอและเสียง...' });
  }

  await videoEncoder.flush();
  videoEncoder.close();

  if (audioEncoder) {
    await audioEncoder.flush();
    audioEncoder.close();
  }
  if (encoderError) throw encoderError;

  muxer.finalize();
  const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' });
  const baseName = sanitizeFilename(title);
  const filename = `${baseName}.mp4`;

  // Diagnostic audio status & backup WAV if browser lacked WebCodecs AudioEncoder
  let audioStatus = 'โหมดไม่มีเสียง (ไม่ได้ใส่ WAV และปิด BGM/SFX)';
  let audioOk = true;
  let backupAudioBlob = null;
  let backupAudioName = '';

  if (hasAudio && audioChunkCount > 0) {
    audioStatus = `เสียง: ${audioPlan.muxerCodec.toUpperCase()} ${audioPlan.targetRate / 1000}kHz Stereo ✓ (${audioChunkCount} แพ็กเก็ต)`;
    audioOk = true;
  } else if (mixedAudioBuffer && !hasAudio) {
    audioStatus = '⚠️ เบราว์เซอร์นี้ไม่รองรับฝังเสียง AAC ใน MP4 (แนะนำ Export บน Chrome/Edge คอม หรือโหลดไฟล์เสียง WAV ด้านล่างไปซ้อนใน CapCut)';
    audioOk = false;
    backupAudioBlob = encodeWavBlob(mixedAudioBuffer);
    backupAudioName = `${baseName}_audio.wav`;
  }

  if (onProgress) {
    onProgress({ phase: 'done', frame: totalFrames, totalFrames, percent: 100, status: 'พร้อมบันทึกไฟล์ ✓' });
  }

  showDownloadOverlay(blob, filename, { audioStatus, audioOk, backupAudioBlob, backupAudioName });
  return { format: 'mp4', filename, blob };
}

async function exportMediaRecorderFallback({
  totalFrames,
  fps,
  renderFrame,
  compositeCanvas,
  mixedAudioBuffer,
  title,
  onProgress,
}) {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับทั้ง WebCodecs และ MediaRecorder');
  }

  const mimeCandidates = [
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const isMp4 = mimeType.includes('mp4');

  const canvasStream = compositeCanvas.captureStream(fps);
  const tracks = [...canvasStream.getVideoTracks()];

  let audioCtx = null;
  let audioSource = null;
  if (mixedAudioBuffer) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx({ sampleRate: mixedAudioBuffer.sampleRate });
    if (audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch {}
    }
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = mixedAudioBuffer;
    audioSource.connect(dest);
    tracks.push(...dest.stream.getAudioTracks());
  }

  const combinedStream = new MediaStream(tracks);
  const opts = { videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 };
  if (mimeType) opts.mimeType = mimeType;

  const recorder = new MediaRecorder(combinedStream, opts);
  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
  const stopPromise = new Promise((resolve) => { recorder.onstop = () => resolve(); });

  recorder.start(500);
  if (audioSource) audioSource.start(0);

  const startMs = performance.now();
  const frameMs = 1000 / fps;

  for (let f = 0; f < totalFrames; f++) {
    await renderFrame(f);
    if (onProgress && f % 3 === 0) {
      onProgress({ phase: 'fallback', frame: f + 1, totalFrames, percent: 5 + ((f + 1) / totalFrames) * 92, status: `กำลังบันทึกเฟรม ${f + 1}/${totalFrames}` });
    }
    const waitMs = startMs + (f + 1) * frameMs - performance.now();
    await new Promise((r) => setTimeout(r, waitMs > 1 ? waitMs : 0));
  }

  recorder.stop();
  await stopPromise;
  if (audioSource) { try { audioSource.stop(); } catch {} }
  if (audioCtx && audioCtx.state !== 'closed') await audioCtx.close();
  tracks.forEach((tr) => tr.stop());

  const blob = new Blob(chunks, { type: isMp4 ? 'video/mp4' : 'video/webm' });
  const filename = `${sanitizeFilename(title)}.${isMp4 ? 'mp4' : 'webm'}`;
  showDownloadOverlay(blob, filename, {
    audioStatus: mixedAudioBuffer ? 'บันทึกผ่านโหมดสำรอง (เช็กเสียงในตัวเล่นด้านล่าง)' : 'ไม่มีไฟล์เสียง',
    audioOk: true,
  });
  return { format: isMp4 ? 'mp4' : 'webm', filename, blob };
}

export async function exportVideo({
  totalFrames,
  fps = 30,
  renderFrame,
  compositeCanvas,
  mixedAudioBuffer = null,
  title = 'vertical-short',
  onProgress = null,
}) {
  const width = compositeCanvas.width;
  const height = compositeCanvas.height;

  const videoConfig = await resolveH264Config(width, height, fps);
  const audioPlan = mixedAudioBuffer ? await resolveAudioPlan() : null;

  if (videoConfig) {
    return exportMp4WebCodecs({
      totalFrames,
      fps,
      renderFrame,
      compositeCanvas,
      mixedAudioBuffer,
      title,
      onProgress,
      videoConfig,
      audioPlan,
    });
  }

  return exportMediaRecorderFallback({
    totalFrames,
    fps,
    renderFrame,
    compositeCanvas,
    mixedAudioBuffer,
    title,
    onProgress,
  });
}
