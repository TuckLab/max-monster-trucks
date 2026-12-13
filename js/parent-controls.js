// ============================================================
// PARENT PEACE-OF-MIND: ADULT GATE, CALM MODE, AGE PRESETS & SLEEPY TIMER
// ============================================================

import {
  getActiveProfile,
  patchActiveProfile,
  registerProfileSwitchListener
} from './profiles.js';

const KEYS = {
  calm: 'mmt_calm_mode',
  hideScore: 'mmt_hide_score',
  agePreset: 'mmt_age_preset',
  sessionMin: 'mmt_session_minutes',
  onboarded: 'mmt_onboarded'
};

export const AGE_PRESETS = [
  {
    id: 'toddler',
    icon: '🐣',
    label: 'Little Toddler',
    ages: '1.5–3 yrs',
    desc: '4 big buttons, calm pace'
  },
  {
    id: 'preschool',
    icon: '🚚',
    label: 'Preschool',
    ages: '3–5 yrs',
    desc: 'All buttons + learning'
  },
  {
    id: 'bigkid',
    icon: '🚀',
    label: 'Big Kid',
    ages: '5–7 yrs',
    desc: 'Full stunts & high flips'
  }
];

export const SESSION_OPTIONS = [0, 5, 10, 15, 20];

function loadBool(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch (e) {}
  return fallback;
}

function loadAgePreset() {
  const active = getActiveProfile();
  if (active && AGE_PRESETS.some((p) => p.id === active.agePreset)) {
    return active.agePreset;
  }
  try {
    const val = localStorage.getItem(KEYS.agePreset);
    if (AGE_PRESETS.some((p) => p.id === val)) return val;
  } catch (e) {}
  return 'preschool';
}

function loadSessionMinutes() {
  try {
    const n = parseInt(localStorage.getItem(KEYS.sessionMin) || '0', 10);
    if (SESSION_OPTIONS.includes(n)) return n;
  } catch (e) {}
  return 0;
}

function loadOnboarded() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('skipWelcome') === '1') return true;
    if (localStorage.getItem(KEYS.onboarded) === 'true') return true;
  } catch (e) {}
  return false;
}

export const parentSettings = {
  calmMode: loadBool(KEYS.calm, false),
  hideScore: loadBool(KEYS.hideScore, false),
  agePreset: loadAgePreset(),
  sessionMinutes: loadSessionMinutes(),
  onboarded: loadOnboarded(),

  // Live Sleepy Truck session timer runtime state
  timerState: 'off', // 'off' | 'running' | 'winding_down' | 'sleeping'
  remainingSec: 0,
  totalSec: 0,
  windDownSpoken: false,

  // Hooks injected by main.js / audio.js
  onSettingsChanged: null,
  onWindDownStart: null,
  onSleepStart: null,
  onSleepWake: null
};

// Restore timer on page load if parent left a session timer active
if (parentSettings.sessionMinutes > 0) {
  parentSettings.totalSec = parentSettings.sessionMinutes * 60;
  parentSettings.remainingSec = parentSettings.totalSec;
  parentSettings.timerState = 'running';
}

function notifySettingsChanged() {
  if (typeof parentSettings.onSettingsChanged === 'function') {
    parentSettings.onSettingsChanged();
  }
}

registerProfileSwitchListener((profile) => {
  if (profile && AGE_PRESETS.some((p) => p.id === profile.agePreset)) {
    parentSettings.agePreset = profile.agePreset;
    notifySettingsChanged();
  }
});

export function setCalmMode(enabled) {
  parentSettings.calmMode = Boolean(enabled);
  try {
    localStorage.setItem(KEYS.calm, String(parentSettings.calmMode));
  } catch (e) {}
  notifySettingsChanged();
}

export function setHideScore(enabled) {
  parentSettings.hideScore = Boolean(enabled);
  try {
    localStorage.setItem(KEYS.hideScore, String(parentSettings.hideScore));
  } catch (e) {}
  notifySettingsChanged();
}

export function setAgePreset(presetId, applyDefaults = true) {
  if (!AGE_PRESETS.some((p) => p.id === presetId)) presetId = 'preschool';
  parentSettings.agePreset = presetId;
  patchActiveProfile({ agePreset: presetId });
  try {
    localStorage.setItem(KEYS.agePreset, presetId);
  } catch (e) {}

  if (applyDefaults) {
    if (presetId === 'toddler') {
      parentSettings.calmMode = true;
      parentSettings.hideScore = true;
      try {
        localStorage.setItem(KEYS.calm, 'true');
        localStorage.setItem(KEYS.hideScore, 'true');
      } catch (e) {}
    } else if (presetId === 'bigkid') {
      parentSettings.calmMode = false;
      parentSettings.hideScore = false;
      try {
        localStorage.setItem(KEYS.calm, 'false');
        localStorage.setItem(KEYS.hideScore, 'false');
      } catch (e) {}
    }
  }
  notifySettingsChanged();
}

export function markOnboarded() {
  parentSettings.onboarded = true;
  try {
    localStorage.setItem(KEYS.onboarded, 'true');
  } catch (e) {}
}

// ------------------------------------------------------------
// SLEEPY TRUCK SESSION TIMER
// ------------------------------------------------------------
export function setSessionMinutes(minutes) {
  const valid = SESSION_OPTIONS.includes(minutes) ? minutes : 0;
  parentSettings.sessionMinutes = valid;
  try {
    localStorage.setItem(KEYS.sessionMin, String(valid));
  } catch (e) {}

  const wasSleeping = parentSettings.timerState === 'sleeping';
  if (valid <= 0) {
    parentSettings.timerState = 'off';
    parentSettings.remainingSec = 0;
    parentSettings.totalSec = 0;
    parentSettings.windDownSpoken = false;
    if (wasSleeping && typeof parentSettings.onSleepWake === 'function') {
      parentSettings.onSleepWake();
    }
  } else {
    parentSettings.totalSec = valid * 60;
    parentSettings.remainingSec = parentSettings.totalSec;
    parentSettings.timerState = 'running';
    parentSettings.windDownSpoken = false;
    if (wasSleeping && typeof parentSettings.onSleepWake === 'function') {
      parentSettings.onSleepWake();
    }
  }
  notifySettingsChanged();
}

export function extendSessionMinutes(extraMinutes = 5) {
  const sec = Math.max(60, extraMinutes * 60);
  const wasSleeping = parentSettings.timerState === 'sleeping';
  parentSettings.totalSec = sec;
  parentSettings.remainingSec = sec;
  parentSettings.timerState = 'running';
  parentSettings.windDownSpoken = false;
  if (wasSleeping && typeof parentSettings.onSleepWake === 'function') {
    parentSettings.onSleepWake();
  }
  notifySettingsChanged();
}

export function triggerSleepyPreview() {
  // Lets parents preview the cozy Sleepy Truck bedtime routine immediately!
  parentSettings.totalSec = 10;
  parentSettings.remainingSec = 0;
  parentSettings.timerState = 'sleeping';
  parentSettings.windDownSpoken = true;
  if (typeof parentSettings.onSleepStart === 'function') {
    parentSettings.onSleepStart();
  }
  notifySettingsChanged();
}

export function tickSessionTimer(dt, isPaused = false) {
  if (isPaused) return;
  if (parentSettings.timerState !== 'running' && parentSettings.timerState !== 'winding_down') {
    return;
  }

  parentSettings.remainingSec = Math.max(0, parentSettings.remainingSec - dt);
  const windDownThreshold = Math.min(120, parentSettings.totalSec * 0.35);

  if (parentSettings.remainingSec <= 0) {
    parentSettings.timerState = 'sleeping';
    if (typeof parentSettings.onSleepStart === 'function') {
      parentSettings.onSleepStart();
    }
    notifySettingsChanged();
  } else if (parentSettings.remainingSec <= windDownThreshold) {
    parentSettings.timerState = 'winding_down';
    if (!parentSettings.windDownSpoken) {
      parentSettings.windDownSpoken = true;
      if (typeof parentSettings.onWindDownStart === 'function') {
        parentSettings.onWindDownStart();
      }
      notifySettingsChanged();
    }
  }
}

export function isTruckSleeping() {
  return parentSettings.timerState === 'sleeping';
}

export function getTwilightBlend() {
  if (parentSettings.timerState === 'sleeping') return 1;
  if (parentSettings.timerState !== 'winding_down') return 0;
  const threshold = Math.max(1, Math.min(120, parentSettings.totalSec * 0.35));
  return Math.max(0, Math.min(1, 1 - parentSettings.remainingSec / threshold));
}

export function formatRemainingTime() {
  if (parentSettings.timerState === 'off') return 'Off';
  if (parentSettings.timerState === 'sleeping') return 'Sleeping 🌙';
  const total = Math.ceil(parentSettings.remainingSec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins + ':' + (secs < 10 ? '0' : '') + secs;
}

// ------------------------------------------------------------
// HARDENED COPPA / KIDS-CATEGORY ADULT GATE CHALLENGES
// ------------------------------------------------------------
const DIGIT_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

export function createAdultGateChallenge(preferredKind = null) {
  const kind = preferredKind || (Math.random() < 0.55 ? 'math' : 'sequence');

  if (kind === 'math') {
    const a = 4 + Math.floor(Math.random() * 6); // 4..9
    const b = 3 + Math.floor(Math.random() * 6); // 3..8
    const answer = a + b;
    const options = new Set([answer]);
    while (options.size < 4) {
      const offset = [-3, -2, -1, 1, 2, 3, 4][Math.floor(Math.random() * 7)];
      const candidate = Math.max(2, answer + offset);
      options.add(candidate);
    }
    const shuffled = Array.from(options).sort(() => Math.random() - 0.5);
    return {
      kind: 'math',
      prompt: 'What is ' + a + ' + ' + b + '?',
      answer,
      options: shuffled
    };
  }

  // Written word sequence ("Tap in order: FOUR · EIGHT · TWO")
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const targetDigits = pool.slice(0, 3);
  const options = pool.slice(0, 6).sort((x, y) => x - y);
  return {
    kind: 'sequence',
    prompt: 'Tap in order: ' + targetDigits.map((d) => DIGIT_WORDS[d]).join(' · '),
    targetDigits,
    options
  };
}
