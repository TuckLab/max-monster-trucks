// ============================================================
// SYNTHESIZED SOUND ENGINE (Web Audio API - zero external files)
// ============================================================

let audioCtx = null;
let masterGain = null;
let calmAudio = false;

function loadAudioBool(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch (e) {}
  return fallback;
}

let sfxEnabled = loadAudioBool('mmt_sfx_enabled', true);
let muted = loadAudioBool('mmt_muted', false);
let quietMode = loadAudioBool('mmt_quiet_mode', false);

function computeMasterGain() {
  if (quietMode) return 0.22;
  if (calmAudio) return 0.55;
  return 1.0;
}

function syncMasterGain() {
  const target = computeMasterGain();
  if (masterGain && audioCtx) {
    try {
      masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.08);
    } catch (e) {
      masterGain.gain.value = target;
    }
  }
}

export function isQuietMode() {
  return quietMode;
}

export function setQuietMode(enabled) {
  quietMode = Boolean(enabled);
  try {
    localStorage.setItem('mmt_quiet_mode', String(quietMode));
  } catch (e) {}
  syncMasterGain();
  if (quietMode && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

export function setAudioCalmMode(isCalm) {
  calmAudio = Boolean(isCalm);
  syncMasterGain();
}

export function isSfxEnabled() {
  return sfxEnabled;
}

export function setSfxEnabled(enabled) {
  sfxEnabled = Boolean(enabled);
  try {
    localStorage.setItem('mmt_sfx_enabled', String(sfxEnabled));
  } catch (e) {}
}

export function isMuted() {
  return muted;
}

export function setMuted(isNowMuted) {
  muted = Boolean(isNowMuted);
  try {
    localStorage.setItem('mmt_muted', String(muted));
  } catch (e) {}
  if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

export function isSoundEnabled() {
  return !muted && sfxEnabled;
}

export function setSoundEnabled(enabled) {
  setMuted(!enabled);
}

export function ensureAudio() {
  if (muted || !sfxEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = computeMasterGain();
      masterGain.connect(audioCtx.destination);
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getOut(ctx) {
  return masterGain || ctx.destination;
}

export function playEngineRev(boost) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sawtooth';
  osc2.type = 'triangle';
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(boost ? 750 : 380, now);

  const baseFreq = boost ? 95 : 65;
  const peakFreq = boost ? 210 : 125;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.14);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.34);

  osc2.frequency.setValueAtTime(baseFreq * 0.5, now);
  osc2.frequency.exponentialRampToValueAtTime(peakFreq * 0.5, now + 0.14);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(boost ? 0.18 : 0.13, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(getOut(ctx));

  osc.start(now);
  osc2.start(now);
  osc.stop(now + 0.38);
  osc2.stop(now + 0.38);
}

export function playBlastOffSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufSize = Math.floor(ctx.sampleRate * 0.55);
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.55));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(320, now);
  filter.frequency.exponentialRampToValueAtTime(1400, now + 0.45);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.24, now);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
  noise.connect(filter);
  filter.connect(ng);
  ng.connect(getOut(ctx));
  noise.start(now);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.42);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.5);
}

export function playJumpSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(560, now + 0.18);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.32);
}

export function playBoingSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(540, now + 0.16);
  osc.frequency.exponentialRampToValueAtTime(260, now + 0.44);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(22, now);
  lfoGain.gain.setValueAtTime(55, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.24, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.5);
  lfo.stop(now + 0.5);
}

// Helper: create a short white-noise buffer with exponential decay
function createNoiseBuffer(ctx, duration, decayScale = 0.45) {
  const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * decayScale));
  }
  return buffer;
}

// Helper: warm struck bell / glockenspiel note (fundamental + metallic harmonic overtone)
function playBellNote(ctx, freq, startTime, duration = 0.45, volume = 0.12) {
  // Fundamental warm tone
  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, startTime);
  g1.gain.setValueAtTime(0.0001, startTime);
  g1.gain.linearRampToValueAtTime(volume, startTime + 0.008);
  g1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc1.connect(g1);
  g1.connect(getOut(ctx));
  osc1.start(startTime);
  osc1.stop(startTime + duration + 0.02);

  // Shimmering bell overtone (2.756x inharmonic brass/chime partial, decays fast)
  const osc2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2.756, startTime);
  g2.gain.setValueAtTime(0.0001, startTime);
  g2.gain.linearRampToValueAtTime(volume * 0.35, startTime + 0.004);
  g2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.32);
  osc2.connect(g2);
  g2.connect(getOut(ctx));
  osc2.start(startTime);
  osc2.stop(startTime + duration * 0.35 + 0.02);
}

export function playSleighBellsSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Crisp metallic sleigh-bell shaker rhythm (high-pass + resonant bandpass noise)
  const shakeTimes = [0, 0.13, 0.26, 0.4];
  shakeTimes.forEach((offset, idx) => {
    const dur = idx === 3 ? 0.24 : 0.12;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, dur, idx === 3 ? 0.5 : 0.38);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5200, now + offset);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(7200 + idx * 350, now + offset);
    bp.Q.setValueAtTime(3.2, now + offset);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now + offset);
    ng.gain.linearRampToValueAtTime(0.26, now + offset + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(ng);
    ng.connect(getOut(ctx));
    src.start(now + offset);
  });

  // 2. Joyful "Jingle Bells" glockenspiel chime motif (E6 - E6 - E6 - G6!)
  const melody = [
    { f: 1318.5, t: 0.0, d: 0.22, v: 0.11 },
    { f: 1318.5, t: 0.13, d: 0.22, v: 0.11 },
    { f: 1318.5, t: 0.26, d: 0.34, v: 0.13 },
    { f: 1567.98, t: 0.4, d: 0.45, v: 0.12 }
  ];
  melody.forEach((n) => {
    playBellNote(ctx, n.f, now + n.t, n.d, n.v);
  });
}

export function playSantaSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  playSleighBellsSound();
  const now = ctx.currentTime;
  // Jolly warm "Ho! Ho! Ho!" bouncy low-mid brassy notes layered with sleigh bells
  [
    { f: 261.63, t: 0.04 },
    { f: 329.63, t: 0.22 },
    { f: 392.0, t: 0.4 }
  ].forEach(({ f, t }) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 0.92, now + t);
    osc.frequency.exponentialRampToValueAtTime(f, now + t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(f * 0.85, now + t + 0.15);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now + t);

    gain.gain.setValueAtTime(0.001, now + t);
    gain.gain.linearRampToValueAtTime(0.18, now + t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + t);
    osc.stop(now + t + 0.18);
  });
}

export function playCloudSound(isSnow = false) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (isSnow) {
    // Soft frosty snow-puff breeze + crystalline snow chimes
    const puff = ctx.createBufferSource();
    puff.buffer = createNoiseBuffer(ctx, 0.45, 0.55);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.42);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.001, now);
    pg.gain.linearRampToValueAtTime(0.18, now + 0.05);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    puff.connect(filter);
    filter.connect(pg);
    pg.connect(getOut(ctx));
    puff.start(now);

    [1567.98, 1760, 2093, 1396.91].forEach((freq, i) => {
      playBellNote(ctx, freq, now + 0.05 + i * 0.075, 0.38, 0.075);
    });
    return;
  }

  // Rain cloud: soft rain-shower whoosh + playful water-drop plinks!
  const rain = ctx.createBufferSource();
  rain.buffer = createNoiseBuffer(ctx, 0.52, 0.6);
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = 'bandpass';
  rainFilter.Q.setValueAtTime(1.1, now);
  rainFilter.frequency.setValueAtTime(1800, now);
  rainFilter.frequency.exponentialRampToValueAtTime(850, now + 0.48);
  const rg = ctx.createGain();
  rg.gain.setValueAtTime(0.001, now);
  rg.gain.linearRampToValueAtTime(0.22, now + 0.06);
  rg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  rain.connect(rainFilter);
  rainFilter.connect(rg);
  rg.connect(getOut(ctx));
  rain.start(now);

  // Cute water-drop bloop/plip droplets falling from the cloud
  [
    { t: 0.04, f: 420 },
    { t: 0.12, f: 560 },
    { t: 0.21, f: 480 },
    { t: 0.3, f: 640 },
    { t: 0.38, f: 520 }
  ].forEach(({ t, f }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * 0.65, now + t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + t + 0.055);
    g.gain.setValueAtTime(0.001, now + t);
    g.gain.linearRampToValueAtTime(0.11, now + t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.07);
    osc.connect(g);
    g.connect(getOut(ctx));
    osc.start(now + t);
    osc.stop(now + t + 0.08);
  });
}

export function playSunMoonSound(isNight = false, isSnow = false) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (isSnow) {
    playSleighBellsSound();
    return;
  }
  const now = ctx.currentTime;
  if (isNight) {
    // Dreamy twinkling lullaby celesta chord for the smiling Moon
    const moonNotes = [783.99, 659.25, 1046.5, 1318.5, 1567.98];
    moonNotes.forEach((f, i) => {
      playBellNote(ctx, f, now + i * 0.085, 0.65, 0.095);
    });
  } else {
    // Cheerful sunny harp/glockenspiel sparkle for the spinning Sun
    const sunNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    sunNotes.forEach((f, i) => {
      playBellNote(ctx, f, now + i * 0.055, 0.52, 0.11);
    });
  }
}

export function playDinoRoarSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(175, now);
  osc.frequency.exponentialRampToValueAtTime(92, now + 0.45);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(28, now);
  lfoGain.gain.setValueAtTime(26, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(210, now + 0.45);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.52);
  lfo.stop(now + 0.52);
}

export function playDuckQuackSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.2].forEach((offset) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(390, now + offset);
    osc.frequency.exponentialRampToValueAtTime(250, now + offset + 0.13);

    filter.type = 'bandpass';
    filter.Q.setValueAtTime(4.5, now + offset);
    filter.frequency.setValueAtTime(1250, now + offset);
    filter.frequency.exponentialRampToValueAtTime(620, now + offset + 0.13);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.22, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.17);
  });
}

export function playSirenSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(660, now);
  osc.frequency.linearRampToValueAtTime(980, now + 0.16);
  osc.frequency.linearRampToValueAtTime(640, now + 0.34);
  osc.frequency.linearRampToValueAtTime(980, now + 0.5);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
  gain.gain.setValueAtTime(0.18, now + 0.44);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.57);
}

export function playAirHornSound(truckIdx) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const pitches = [
    [260, 328],
    [210, 265],
    [295, 370],
    [340, 428]
  ];
  const [f1, f2] = pitches[(truckIdx || 0) % pitches.length];

  [0, 0.18].forEach((offset, idx) => {
    const dur = idx === 0 ? 0.13 : 0.22;
    [f1, f2].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + offset);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.02);
      gain.gain.setValueAtTime(0.11, now + offset + dur - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(getOut(ctx));
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  });
}

export function playTrainHornSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Friendly steam-train two-blast chord ("CHOO-CHOO!")
  [0, 0.24].forEach((offset, idx) => {
    const dur = idx === 0 ? 0.19 : 0.34;
    [392.0, 493.88, 587.33].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.095, now + offset + 0.025);
      gain.gain.setValueAtTime(0.085, now + offset + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(getOut(ctx));
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  });
}

export function playLaserHornSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.14].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now + offset);
    osc.frequency.exponentialRampToValueAtTime(240, now + offset + 0.13);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.15);
  });
}

export function playHonkSound(truckIdx, hornId = 'airhorn') {
  switch (hornId) {
    case 'sleigh':
      playSleighBellsSound();
      break;
    case 'dino':
      playDinoRoarSound();
      break;
    case 'duck':
      playDuckQuackSound();
      break;
    case 'boing':
      playBoingSound();
      break;
    case 'siren':
      playSirenSound();
      break;
    case 'train':
      playTrainHornSound();
      break;
    case 'laser':
      playLaserHornSound();
      break;
    case 'airhorn':
    default:
      playAirHornSound(truckIdx);
      break;
  }
}

export function playBubbleWashSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.06, 0.13, 0.2, 0.28, 0.36].forEach((offset, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 320 + i * 75;
    osc.frequency.setValueAtTime(base * 0.75, now + offset);
    osc.frequency.exponentialRampToValueAtTime(base * 1.75, now + offset + 0.065);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.15, now + offset + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.095);
  });
  playSplashSound();
}

export function playGiftOpenSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  playPopSound(2);
  const now = ctx.currentTime;
  const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
  notes.forEach((freq, i) => {
    playBellNote(ctx, freq, now + 0.04 + i * 0.055, 0.42, 0.11);
  });
}

export function playIceSlideSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Crisp ice-skate whoosh + shimmering ice crystals
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = createNoiseBuffer(ctx, 0.36, 0.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(2.5, now);
  filter.frequency.setValueAtTime(2600, now);
  filter.frequency.exponentialRampToValueAtTime(1100, now + 0.34);
  const wg = ctx.createGain();
  wg.gain.setValueAtTime(0.001, now);
  wg.gain.linearRampToValueAtTime(0.18, now + 0.04);
  wg.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  whoosh.connect(filter);
  filter.connect(wg);
  wg.connect(getOut(ctx));
  whoosh.start(now);

  [1046.5, 1318.5, 1568, 2093].forEach((freq, i) => {
    playBellNote(ctx, freq, now + i * 0.045, 0.28, 0.07);
  });
}

export function playCrushSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.16, 0.35);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(600, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(getOut(ctx));
  noise.start(now);

  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(135, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
  og.gain.setValueAtTime(0.26, now);
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
  osc.connect(og);
  og.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.18);
}

export function playPopSound(pitchOffset) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Crisp balloon-pop snap burst
  const snap = ctx.createBufferSource();
  snap.buffer = createNoiseBuffer(ctx, 0.04, 0.25);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400 + (pitchOffset || 0) * 180, now);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.22, now);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
  snap.connect(filter);
  filter.connect(ng);
  ng.connect(getOut(ctx));
  snap.start(now);

  // Warm juicy bubble-pop thump
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const base = 280 + (pitchOffset || 0) * 45;
  osc.frequency.setValueAtTime(base * 1.4, now);
  osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.065);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.085);
}

export function playSplashSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, 0.22, 0.4);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100, now);
  filter.frequency.exponentialRampToValueAtTime(350, now + 0.2);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(getOut(ctx));
  src.start(now);
}

export function playChimeSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playBellNote(ctx, freq, now + i * 0.065, 0.48, 0.11);
  });
}

export function playUfoSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(920, now + 0.22);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.52);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(16, now);
  lfoGain.gain.setValueAtTime(95, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.58);
  lfo.stop(now + 0.58);
}

export function playAlienSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freqs = [480, 760, 560, 980];
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const t = now + i * 0.075;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.06);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(t);
    osc.stop(t + 0.08);
  });
}

export function playCosmicBounceSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(840, now + 0.28);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.45);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.5);
}

export function playCoconutSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.14].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = idx === 0 ? 320 : 255;
    osc.frequency.setValueAtTime(base, now + offset);
    osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + offset + 0.09);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.24, now + offset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.12);
  });
}

export function playLullabySound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Gentle, warm music-box lullaby phrase (E5 -> C5 -> G4 -> A4 -> C5)
  const notes = [
    { f: 659.25, t: 0.0, d: 0.55, v: 0.1 },
    { f: 523.25, t: 0.36, d: 0.55, v: 0.095 },
    { f: 392.0, t: 0.72, d: 0.65, v: 0.09 },
    { f: 440.0, t: 1.12, d: 0.55, v: 0.085 },
    { f: 523.25, t: 1.5, d: 1.05, v: 0.1 }
  ];
  notes.forEach((n) => {
    playBellNote(ctx, n.f, now + n.t, n.d, n.v);
  });
}

export function playCowMooSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(145, now);
  osc.frequency.linearRampToValueAtTime(168, now + 0.16);
  osc.frequency.linearRampToValueAtTime(125, now + 0.62);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, now);
  filter.frequency.linearRampToValueAtTime(620, now + 0.2);
  filter.frequency.linearRampToValueAtTime(340, now + 0.62);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
  gain.gain.setValueAtTime(0.14, now + 0.45);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.68);
}

export function playPigOinkSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.16].forEach((offset) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now + offset);
    osc.frequency.exponentialRampToValueAtTime(330, now + offset + 0.07);
    osc.frequency.exponentialRampToValueAtTime(170, now + offset + 0.13);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now + offset);
    filter.Q.setValueAtTime(2.6, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.22, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.15);
  });
}

export function playRoosterSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const phrase = [
    { f1: 540, f2: 740, t: 0.0, d: 0.11 },
    { f1: 680, f2: 880, t: 0.12, d: 0.1 },
    { f1: 760, f2: 1020, t: 0.24, d: 0.12 },
    { f1: 980, f2: 640, t: 0.38, d: 0.28 }
  ];
  phrase.forEach((p) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(p.f1, now + p.t);
    osc.frequency.exponentialRampToValueAtTime(p.f2, now + p.t + p.d);
    gain.gain.setValueAtTime(0.001, now + p.t);
    gain.gain.linearRampToValueAtTime(0.16, now + p.t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.t + p.d);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + p.t);
    osc.stop(now + p.t + p.d + 0.02);
  });
}

export function playMeowSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
  osc.frequency.exponentialRampToValueAtTime(540, now + 0.36);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.17, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  osc.connect(gain);
  gain.connect(getOut(ctx));
  osc.start(now);
  osc.stop(now + 0.4);
}

export function playConstructionBeepSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.17].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.12);
  });
}
