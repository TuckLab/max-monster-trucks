// ============================================================
// OPTIONAL COMPETITIVE & FAMILY CO-OP MODES (STRICTLY OPT-IN)
// ============================================================

import {
  getProfiles,
  getActiveProfile,
  switchProfile,
  registerProfileSwitchListener
} from './profiles.js';
import { parentSettings } from './parent-controls.js';

const KEYS = {
  stuntEnabled: 'mmt_stunt_track_enabled',
  passPlaySec: 'mmt_pass_play_sec',
  coopMode: 'mmt_coop_mode'
};

export const PASS_PLAY_OPTIONS = [0, 30, 45, 60];

function loadBool(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch (e) {}
  return fallback;
}

function loadPassPlaySec() {
  try {
    const n = parseInt(localStorage.getItem(KEYS.passPlaySec) || '0', 10);
    if (PASS_PLAY_OPTIONS.includes(n)) return n;
  } catch (e) {}
  return 0;
}

export const familyModes = {
  // Strictly opt-in via Parent Settings (never leaks in toddler mode!)
  stuntTrackEnabled: loadBool(KEYS.stuntEnabled, false),
  passPlaySec: loadPassPlaySec(), // 0 = OFF, or 30/45/60 seconds per sibling turn
  coopMode: loadBool(KEYS.coopMode, false),
  coopAutoCruise: false,

  // Pass-and-Play live turn state
  turnRemainingSec: 0,
  turnWarned: false,
  handoffPending: false,
  handoffFromProfile: null,
  handoffNextProfile: null,

  // Callbacks injected by main.js / parent-ui.js
  onChanged: null,
  onTurnWarn: null,
  onTurnHandoff: null,
  onTurnResumed: null
};

// Guarantee Toddler preset never accidentally inherits competitive stunt UI on load
if (parentSettings.agePreset === 'toddler') {
  familyModes.stuntTrackEnabled = false;
}

function notifyChanged() {
  if (typeof familyModes.onChanged === 'function') {
    familyModes.onChanged();
  }
}

export function isPassPlayActive() {
  return familyModes.passPlaySec > 0 && getProfiles().length >= 2;
}

export function isStuntModeAvailable() {
  return Boolean(familyModes.stuntTrackEnabled) && parentSettings.agePreset !== 'toddler';
}

export function resetTurnClock() {
  familyModes.turnRemainingSec = isPassPlayActive() ? familyModes.passPlaySec : 0;
  familyModes.turnWarned = false;
  familyModes.handoffPending = false;
  familyModes.handoffFromProfile = null;
  familyModes.handoffNextProfile = null;
}

// Initialize turn timer if Pass-and-Play was previously enabled with 2+ siblings
if (isPassPlayActive()) {
  resetTurnClock();
}

registerProfileSwitchListener(() => {
  if (parentSettings.agePreset === 'toddler' && familyModes.stuntTrackEnabled) {
    familyModes.stuntTrackEnabled = false;
  }
  resetTurnClock();
  notifyChanged();
});

export function setStuntTrackEnabled(enabled) {
  // Strictly keep Toddler preset 100% pressure-free!
  const allow = parentSettings.agePreset !== 'toddler';
  familyModes.stuntTrackEnabled = Boolean(enabled) && allow;
  try {
    localStorage.setItem(KEYS.stuntEnabled, String(familyModes.stuntTrackEnabled));
  } catch (e) {}
  notifyChanged();
  return familyModes.stuntTrackEnabled;
}

export function enforceAgePresetGuard(presetId) {
  if (presetId === 'toddler' && familyModes.stuntTrackEnabled) {
    familyModes.stuntTrackEnabled = false;
    try {
      localStorage.setItem(KEYS.stuntEnabled, 'false');
    } catch (e) {}
    notifyChanged();
  }
}

export function setPassPlaySec(seconds) {
  const valid = PASS_PLAY_OPTIONS.includes(seconds) ? seconds : 0;
  familyModes.passPlaySec = valid;
  try {
    localStorage.setItem(KEYS.passPlaySec, String(valid));
  } catch (e) {}
  resetTurnClock();
  notifyChanged();
}

export function setCoopMode(enabled) {
  familyModes.coopMode = Boolean(enabled);
  if (!familyModes.coopMode) {
    familyModes.coopAutoCruise = false;
  }
  try {
    localStorage.setItem(KEYS.coopMode, String(familyModes.coopMode));
  } catch (e) {}
  notifyChanged();
}

export function setCoopAutoCruise(enabled) {
  familyModes.coopAutoCruise = familyModes.coopMode ? Boolean(enabled) : false;
  notifyChanged();
}

export function getNextSiblingProfile() {
  const profiles = getProfiles();
  if (profiles.length < 2) return null;
  const active = getActiveProfile();
  const idx = profiles.findIndex((p) => p.id === active.id);
  const nextIdx = (idx + 1) % profiles.length;
  return profiles[nextIdx] || null;
}

export function triggerTurnHandoff() {
  if (!isPassPlayActive() || familyModes.handoffPending) return false;
  const current = getActiveProfile();
  const next = getNextSiblingProfile();
  if (!next || next.id === current.id) return false;

  familyModes.handoffPending = true;
  familyModes.handoffFromProfile = { id: current.id, name: current.name, avatar: current.avatar, color: current.color };
  familyModes.handoffNextProfile = { id: next.id, name: next.name, avatar: next.avatar, color: next.color };
  familyModes.turnRemainingSec = 0;

  if (typeof familyModes.onTurnHandoff === 'function') {
    familyModes.onTurnHandoff(familyModes.handoffFromProfile, familyModes.handoffNextProfile);
  }
  notifyChanged();
  return true;
}

export function confirmTurnHandoff() {
  if (!familyModes.handoffPending || !familyModes.handoffNextProfile) return null;
  const nextId = familyModes.handoffNextProfile.id;
  familyModes.handoffPending = false;
  familyModes.handoffFromProfile = null;
  familyModes.handoffNextProfile = null;
  const switched = switchProfile(nextId);
  resetTurnClock();
  if (typeof familyModes.onTurnResumed === 'function') {
    familyModes.onTurnResumed(switched);
  }
  notifyChanged();
  return switched;
}

export function formatTurnClock(sec = familyModes.turnRemainingSec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}

export function tickPassPlayTurn(dt, paused) {
  if (!isPassPlayActive() || paused || familyModes.handoffPending) return;
  if (familyModes.turnRemainingSec <= 0) {
    familyModes.turnRemainingSec = familyModes.passPlaySec;
  }
  familyModes.turnRemainingSec = Math.max(0, familyModes.turnRemainingSec - dt);

  if (familyModes.turnRemainingSec <= 5 && !familyModes.turnWarned) {
    familyModes.turnWarned = true;
    const next = getNextSiblingProfile();
    if (next && typeof familyModes.onTurnWarn === 'function') {
      familyModes.onTurnWarn(next);
    }
  }

  if (familyModes.turnRemainingSec <= 0) {
    triggerTurnHandoff();
  }
}
