import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

let lastExportUrl = null;

function sanitizeFilename(title) {
  return String(title || 'vertical-short')
    .trim()
    .replace(/[^\wก-๙-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'vertical-short';
}

function showDownloadOverlay(blob, filename) {
  if (lastExportUrl) {
    URL.revokeObjectURL(lastExportUrl);
  }
  const url = URL.createObjectURL(blob);
  lastExportUrl = url;

  const sizeMb = (blob.size / (1024 * 1024)).toFixed(1);

  // Try automatic download first (works on desktop Chrome/Edge)
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {}

  // Persistent manual download modal (essential for iOS Safari / mobile)
  const old = document.getElementById('export-ready-modal');
  if (old) old.remove();

  const overlay = document.createElement('div');
  overlay.id = 'export-ready-modal';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9999;background:rgba(6,8,14,0.86);backdrop-filter:blur(8px);' +
    'display:flex;align-items:center;justify-content:center;padding:20px;font-family:"Kanit",sans-serif;';

  overlay.innerHTML = `
    <div style="background:#151826;border:2px solid #2dd4bf;border-radius:18px;padding:24px;max-width:440px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.7);">
      <div style="font-size:22px;font-weight:800;color:#2dd4bf;margin-bottom:8px;">เรนเดอร์เสร็จ 100% แล้ว!</div>
      <div style="font-size:14px;color:#cbd5e1;margin-bottom:18px;word-break:break-word;">
        ${filename}<br/>ขนาดไฟล์ประมาณ <b>${sizeMb} MB</b>
      </div>
      <a href="${url}" download="${filename}" style="display:inline-block;width:100%;padding:13px 18px;border-radius:12px;background:linear-gradient(135deg,#7c5cff,#2dd4bf);color:#0b0d14;font-weight:800;font-size:16px;text-decoration:none;margin-bottom:10px;">
        ⬇ กดเพื่อบันทึกไฟล์วิดีโอ
      </a>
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

  // 4 Mbps is sharp for 2D-in-3D cel-shaded animation and cuts mobile RAM usage by 60%
  const bitrate = width >= 1920 ? 4_000_000 : 3_500_000;
  const candidates = [
    'avc1.640028',
    'avc1.420028',
    'avc1.64002a',
    'avc1.4d002a',
  ];

  for (const codec of candidates) {
    const config = {
      codec,
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support && support.supported) {
        return support.config || config;
      }
    } catch {}
  }

  return null;
}

async function resolveAacConfig(audioBuffer) {
  if (!audioBuffer || typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  const config = {
    codec: 'mp4a.40.2',
    sampleRate: audioBuffer.sampleRate,
    numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
    bitrate: 128_000,
  };

  try {
    const support = await AudioEncoder.isConfigSupported(config);
    if (support && support.supported) {
      return support.config || config;
    }
  } catch {
    return null;
  }

  return null;
}

async function encodeAudioTrack(audioEncoder, audioBuffer, onAudioProgress) {
  const sampleRate = audioBuffer.sampleRate;
  const numChannels = Math.min(2, audioBuffer.numberOfChannels);
  const totalSamples = audioBuffer.length;
  const chunkSize = 1024;

  const chData = [];
  for (let c = 0; c < numChannels; c++) {
    chData.push(audioBuffer.getChannelData(c));
  }

  for (let offset = 0; offset < totalSamples; offset += chunkSize) {
    const frames = Math.min(chunkSize, totalSamples - offset);
    const planar = new Float32Array(frames * numChannels);

    for (let c = 0; c < numChannels; c++) {
      planar.set(chData[c].subarray(offset, offset + frames), c * frames);
    }

    const timestampUs = Math.round((offset / sampleRate) * 1_000_000);
    const audioData = new AudioData({
      format: 'f32-planar',
      sampleRate,
      numberOfFrames: frames,
      numberOfChannels: numChannels,
      timestamp: timestampUs,
      data: planar,
    });

    while (audioEncoder.encodeQueueSize > 16) {
      await new Promise((r) => setTimeout(r, 4));
    }

    audioEncoder.encode(audioData);
    audioData.close();

    if (onAudioProgress && offset % (chunkSize * 16) === 0) {
      onAudioProgress(Math.min(1, offset / totalSamples));
    }
  }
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
  audioConfig,
}) {
  const width = compositeCanvas.width;
  const height = compositeCanvas.height;
  const hasAudio = Boolean(mixedAudioBuffer && audioConfig);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width, height },
    audio: hasAudio
      ? {
          codec: 'aac',
          numberOfChannels: audioConfig.numberOfChannels,
          sampleRate: audioConfig.sampleRate,
        }
      : undefined,
    // fastStart: false prevents doubling RAM at 100% finalize() (fixes mobile tab crash)
    fastStart: false,
    firstTimestampBehavior: 'offset',
  });

  let encoderError = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => { encoderError = err; },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder = null;
  if (hasAudio) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => { encoderError = err; },
    });
    audioEncoder.configure(audioConfig);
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
      if (encoderError) {
        frame.close();
        throw encoderError;
      }
    }

    videoEncoder.encode(frame, { keyFrame: f % keyFrameInterval === 0 });
    frame.close();

    if (onProgress && (f % 3 === 0 || f === totalFrames - 1)) {
      const pct = 5 + ((f + 1) / totalFrames) * (hasAudio ? 80 : 90);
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
    onProgress({
      phase: 'flush-video',
      frame: totalFrames,
      totalFrames,
      percent: hasAudio ? 86 : 96,
      status: 'กำลังปิดแพ็กเก็ตวิดีโอ H.264...',
    });
  }

  await videoEncoder.flush();
  videoEncoder.close();
  if (encoderError) throw encoderError;

  if (audioEncoder && mixedAudioBuffer) {
    await encodeAudioTrack(audioEncoder, mixedAudioBuffer, (ratio) => {
      if (onProgress) {
        onProgress({
          phase: 'audio',
          frame: totalFrames,
          totalFrames,
          percent: 86 + ratio * 11,
          status: 'กำลังเข้ารหัสเสียง AAC...',
        });
      }
    });
    await audioEncoder.flush();
    audioEncoder.close();
  }

  if (encoderError) throw encoderError;

  muxer.finalize();
  const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' });
  const filename = `${sanitizeFilename(title)}.mp4`;

  if (onProgress) {
    onProgress({
      phase: 'done',
      frame: totalFrames,
      totalFrames,
      percent: 100,
      status: 'พร้อมบันทึกไฟล์ ✓',
    });
  }

  showDownloadOverlay(blob, filename);
  return { format: 'mp4', filename, blob };
}

async function exportWebmFallback({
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
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const canvasStream = compositeCanvas.captureStream(fps);
  const tracks = [...canvasStream.getVideoTracks()];

  let audioCtx = null;
  let audioSource = null;
  if (mixedAudioBuffer) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx({ sampleRate: mixedAudioBuffer.sampleRate });
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = mixedAudioBuffer;
    audioSource.connect(dest);
    tracks.push(...dest.stream.getAudioTracks());
  }

  const combinedStream = new MediaStream(tracks);
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 4_000_000,
    audioBitsPerSecond: 128_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopPromise = new Promise((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(500);
  if (audioSource) audioSource.start(0);

  const startMs = performance.now();
  const frameMs = 1000 / fps;

  for (let f = 0; f < totalFrames; f++) {
    await renderFrame(f);
    if (onProgress && f % 3 === 0) {
      onProgress({
        phase: 'fallback-webm',
        frame: f + 1,
        totalFrames,
        percent: 5 + ((f + 1) / totalFrames) * 92,
        status: `กำลังบันทึก WebM เฟรม ${f + 1}/${totalFrames}`,
      });
    }
    const waitMs = startMs + (f + 1) * frameMs - performance.now();
    await new Promise((r) => setTimeout(r, waitMs > 1 ? waitMs : 0));
  }

  recorder.stop();
  await stopPromise;
  if (audioSource) { try { audioSource.stop(); } catch {} }
  if (audioCtx && audioCtx.state !== 'closed') await audioCtx.close();
  tracks.forEach((tr) => tr.stop());

  const blob = new Blob(chunks, { type: 'video/webm' });
  const filename = `${sanitizeFilename(title)}.webm`;
  showDownloadOverlay(blob, filename);
  return { format: 'webm', filename, blob };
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
  const audioConfig = mixedAudioBuffer ? await resolveAacConfig(mixedAudioBuffer) : null;

  if (videoConfig && (!mixedAudioBuffer || audioConfig)) {
    return exportMp4WebCodecs({
      totalFrames,
      fps,
      renderFrame,
      compositeCanvas,
      mixedAudioBuffer,
      title,
      onProgress,
      videoConfig,
      audioConfig,
    });
  }

  return exportWebmFallback({
    totalFrames,
    fps,
    renderFrame,
    compositeCanvas,
    mixedAudioBuffer,
    title,
    onProgress,
  });
}
