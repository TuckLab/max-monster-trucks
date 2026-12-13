// ============================================================
// WARM VOICE ENGINE: UTTERANCE QUEUE, VOICE PICKER & CLIP LOADER
// ============================================================

import { isMuted, isQuietMode } from './audio.js';

const STORAGE_VOICE = 'mmt_voice_enabled';

function loadVoiceBool(fallback) {
  try {
    const val = localStorage.getItem(STORAGE_VOICE);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch (e) {}
  return fallback;
}

let voiceEnabled = loadVoiceBool(true);
let preferredVoice = null;
let lastLowPriorityAt = 0;
let queue = [];
let activeUtterance = null;
let activeAudioEl = null;
let safetyTimer = null;
let delayedTimer = null;

// Optional pluggable human voice clip manifest (key -> relative audio path)
// Drop in lightweight .ogg/.mp3 recordings here to override speechSynthesis for core phrases!
export const VOICE_CLIP_MANIFEST = {};

export function registerVoiceClip(phraseKey, audioUrl) {
  if (!phraseKey || !audioUrl) return;
  VOICE_CLIP_MANIFEST[String(phraseKey).toLowerCase().trim()] = audioUrl;
}

export function isVoiceEnabled() {
  return voiceEnabled;
}

export function setVoiceEnabledState(enabled) {
  voiceEnabled = Boolean(enabled);
  try {
    localStorage.setItem(STORAGE_VOICE, String(voiceEnabled));
  } catch (e) {}
  if (!voiceEnabled) {
    stopAllVoice();
  }
}

export function canSpeakNow() {
  return voiceEnabled && !isMuted() && !isQuietMode();
}

// Pick the warmest, clearest built-in English voice available on the device
const PREFERRED_VOICE_PATTERNS = [
  /samantha/i,
  /karen/i,
  /moira/i,
  /tessa/i,
  /aria/i,
  /jenny/i,
  /google us english/i,
  /natural/i,
  /enhanced/i,
  /en[-_]us/i,
  /en[-_]/i
];

function selectBestVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  let voices = [];
  try {
    voices = window.speechSynthesis.getVoices() || [];
  } catch (e) {
    return null;
  }
  if (!voices.length) return null;

  const englishVoices = voices.filter((v) => /^en/i.test(v.lang || ''));
  const pool = englishVoices.length ? englishVoices : voices;

  for (let p = 0; p < PREFERRED_VOICE_PATTERNS.length; p++) {
    const rx = PREFERRED_VOICE_PATTERNS[p];
    const match = pool.find((v) => rx.test(v.name || '') || rx.test(v.lang || ''));
    if (match) {
      preferredVoice = match;
      return match;
    }
  }
  preferredVoice = pool[0] || null;
  return preferredVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  selectBestVoice();
  try {
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', selectBestVoice);
    }
  } catch (e) {}
}

function clearSafetyTimer() {
  if (safetyTimer) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

export function cancelQueuedVoice() {
  queue.length = 0;
  if (delayedTimer) {
    clearTimeout(delayedTimer);
    delayedTimer = null;
  }
}

export function stopAllVoice() {
  cancelQueuedVoice();
  clearSafetyTimer();
  activeUtterance = null;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch (e) {}
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

function finishActiveAndAdvance() {
  clearSafetyTimer();
  activeUtterance = null;
  activeAudioEl = null;
  if (queue.length > 0 && canSpeakNow()) {
    const nextItem = queue.shift();
    playItemNow(nextItem);
  }
}

function playItemNow(item) {
  if (!item || !item.text || !canSpeakNow()) {
    finishActiveAndAdvance();
    return;
  }

  const clipKey = (item.clipKey || item.text).toLowerCase().trim();
  const clipUrl = VOICE_CLIP_MANIFEST[clipKey];

  if (clipUrl && typeof Audio !== 'undefined') {
    try {
      const el = new Audio(clipUrl);
      el.volume = 0.92;
      activeAudioEl = el;
      el.onended = finishActiveAndAdvance;
      el.onerror = () => {
        activeAudioEl = null;
        speakViaSynthesis(item);
      };
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          activeAudioEl = null;
          speakViaSynthesis(item);
        });
      }
      safetyTimer = setTimeout(finishActiveAndAdvance, 4500);
      return;
    } catch (e) {
      activeAudioEl = null;
    }
  }

  speakViaSynthesis(item);
}

function speakViaSynthesis(item) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !canSpeakNow()) {
    finishActiveAndAdvance();
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance(item.text);
    const voice = preferredVoice || selectBestVoice();
    if (voice) utter.voice = voice;
    utter.lang = (voice && voice.lang) || 'en-US';
    utter.rate = item.rate || 0.94;
    utter.pitch = item.pitch || 1.06;
    utter.volume = 0.95;

    activeUtterance = utter;
    utter.onend = () => {
      if (activeUtterance === utter) finishActiveAndAdvance();
    };
    utter.onerror = () => {
      if (activeUtterance === utter) finishActiveAndAdvance();
    };

    // Safety fallback in case a browser speech engine drops onend
    const estMs = Math.max(1400, Math.min(5200, item.text.length * 95 + 900));
    safetyTimer = setTimeout(() => {
      if (activeUtterance === utter) finishActiveAndAdvance();
    }, estMs);

    window.speechSynthesis.speak(utter);
  } catch (e) {
    finishActiveAndAdvance();
  }
}

function isCurrentlySpeaking() {
  if (activeAudioEl || activeUtterance) return true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      return Boolean(window.speechSynthesis.speaking);
    } catch (e) {}
  }
  return false;
}

export function speakText(text, opts = {}) {
  if (!text || !canSpeakNow()) return;

  const priority = opts.priority || 'high';
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

  if (priority === 'low') {
    if (now - lastLowPriorityAt < (opts.cooldownMs || 2400)) return;
    if (isCurrentlySpeaking() || queue.length > 0) return;
    lastLowPriorityAt = now;
    playItemNow({ text, rate: opts.rate, pitch: opts.pitch, clipKey: opts.clipKey });
    return;
  }

  if (priority === 'queued') {
    const item = { text, rate: opts.rate, pitch: opts.pitch, clipKey: opts.clipKey };
    if (isCurrentlySpeaking()) {
      // Keep queue crisp (max 2 queued lines so speech never falls behind)
      if (queue.length >= 2) queue.shift();
      queue.push(item);
    } else {
      playItemNow(item);
    }
    return;
  }

  // High priority: clear stale speech & play immediately without stale overlaps
  stopAllVoice();
  playItemNow({ text, rate: opts.rate, pitch: opts.pitch, clipKey: opts.clipKey });
}

export function scheduleVoiceFollowUp(text, delayMs = 900, opts = {}) {
  if (delayedTimer) {
    clearTimeout(delayedTimer);
    delayedTimer = null;
  }
  if (!text || !canSpeakNow()) return;
  delayedTimer = setTimeout(() => {
    delayedTimer = null;
    speakText(text, { ...opts, priority: 'queued' });
  }, delayMs);
}
