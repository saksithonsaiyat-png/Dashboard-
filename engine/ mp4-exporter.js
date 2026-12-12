import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

function sanitizeFilename(title) {
  return String(title || 'vertical-short')
    .trim()
    .replace(/[^\wก-๙-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'vertical-short';
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Probe WebCodecs H.264 video support (preferring avc1.640028 / avc1.420028).
 */
async function resolveH264Config(width, height, fps) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }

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
      bitrate: 10_000_000,
      framerate: fps,
      avc: { format: 'avc' },
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support && support.supported) {
        return support.config || config;
      }
    } catch {
      // Try next profile/level
    }
  }

  return null;
}

/**
 * Probe WebCodecs AAC audio support.
 */
async function resolveAacConfig(audioBuffer) {
  if (!audioBuffer || typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  const config = {
    codec: 'mp4a.40.2',
    sampleRate: audioBuffer.sampleRate,
    numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
    bitrate: 192_000,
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

/**
 * Encode an entire AudioBuffer into planar float32 AudioData chunks for WebCodecs AudioEncoder.
 */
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

/* ==================== PRIMARY PATH: OFFLINE WEBCODECS MP4 ==================== */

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
    video: {
      codec: 'avc',
      width,
      height,
    },
    audio: hasAudio
      ? {
          codec: 'aac',
          numberOfChannels: audioConfig.numberOfChannels,
          sampleRate: audioConfig.sampleRate,
        }
      : undefined,
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });

  let encoderError = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err;
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder = null;
  if (hasAudio) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderError = err;
      },
    });
    audioEncoder.configure(audioConfig);
  }

  const frameDurationUs = Math.round(1_000_000 / fps);
  const keyFrameInterval = fps * 2;

  // Deterministic Offline Frame-by-Frame Render Loop (Zero dropped frames)
  for (let f = 0; f < totalFrames; f++) {
    if (encoderError) throw encoderError;

    await renderFrame(f);

    const timestampUs = Math.round((f * 1_000_000) / fps);
    const frame = new VideoFrame(compositeCanvas, {
      timestamp: timestampUs,
      duration: frameDurationUs,
    });

    while (videoEncoder.encodeQueueSize > 8) {
      await new Promise((r) => setTimeout(r, 6));
      if (encoderError) {
        frame.close();
        throw encoderError;
      }
    }

    videoEncoder.encode(frame, { keyFrame: f % keyFrameInterval === 0 });
    frame.close();

    if (onProgress) {
      const pct = 5 + ((f + 1) / totalFrames) * (hasAudio ? 80 : 90);
      onProgress({
        phase: 'video',
        frame: f + 1,
        totalFrames,
        percent: pct,
        status: `กำลังเรนเดอร์ MP4 เฟรม ${f + 1}/${totalFrames}`,
      });
    }

    // Yield periodically so browser UI paints smoothly
    if (f % 3 === 0) {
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
          status: 'กำลังเข้ารหัสเสียง AAC (48 kHz)...',
        });
      }
    });
    await audioEncoder.flush();
    audioEncoder.close();
  }

  if (encoderError) throw encoderError;

  muxer.finalize();
  const buffer = muxer.target.buffer;
  const blob = new Blob([buffer], { type: 'video/mp4' });
  const filename = `${sanitizeFilename(title)}.mp4`;
  triggerDownload(blob, filename);

  return { format: 'mp4', filename, blob };
}

/* ==================== FALLBACK PATH: MEDIARECORDER (.WEBM) ==================== */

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
    videoBitsPerSecond: 10_000_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopPromise = new Promise((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(250);
  if (audioSource) {
    audioSource.start(0);
  }

  const startMs = performance.now();
  const frameMs = 1000 / fps;

  for (let f = 0; f < totalFrames; f++) {
    await renderFrame(f);

    if (onProgress) {
      const pct = 5 + ((f + 1) / totalFrames) * 92;
      onProgress({
        phase: 'fallback-webm',
        frame: f + 1,
        totalFrames,
        percent: pct,
        status: `กำลังบันทึก WebM (Fallback) เฟรม ${f + 1}/${totalFrames}`,
      });
    }

    const nextTargetMs = startMs + (f + 1) * frameMs;
    const waitMs = nextTargetMs - performance.now();
    if (waitMs > 1) {
      await new Promise((r) => setTimeout(r, waitMs));
    } else {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  recorder.stop();
  await stopPromise;

  if (audioSource) {
    try {
      audioSource.stop();
    } catch {
      // Already ended
    }
  }
  if (audioCtx && audioCtx.state !== 'closed') {
    await audioCtx.close();
  }
  tracks.forEach((tr) => tr.stop());

  const blob = new Blob(chunks, { type: 'video/webm' });
  const filename = `${sanitizeFilename(title)}.webm`;
  triggerDownload(blob, filename);

  return { format: 'webm', filename, blob };
}

/* ==================== PUBLIC EXPORT ENTRYPOINT ==================== */

/**
 * Export 1080x1920 30 fps video via WebCodecs H.264/AAC + mp4-muxer,
 * automatically falling back to honest MediaRecorder .webm with clear user notice if unsupported.
 */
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

  const webCodecsReady = Boolean(videoConfig) && (!mixedAudioBuffer || Boolean(audioConfig));

  if (webCodecsReady) {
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

  const reason = !videoConfig
    ? 'เบราว์เซอร์นี้ไม่รองรับ WebCodecs H.264'
    : 'เบราว์เซอร์นี้ไม่รองรับ WebCodecs AAC';

  window.alert(
    `${reason}\nระบบจะสลับไปใช้โหมดสำรอง MediaRecorder และส่งออกเป็นไฟล์ .webm ที่เล่นได้จริงแทน`
  );

  if (onProgress) {
    onProgress({
      phase: 'fallback-notice',
      frame: 0,
      totalFrames,
      percent: 5,
      status: 'สลับเป็นโหมดสำรอง MediaRecorder (.webm)...',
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
