// ============================================================
// MULTI-PROFILE FAMILY STORE (UP TO 4 LOCAL KID PROFILES)
// ============================================================

import {
  TRUCKS,
  SCENES,
  TOPPER_STYLES,
  EYE_STYLES,
  HORN_STYLES,
  TRUCK_SIZES,
  TRAIL_STYLES
} from './config.js';

export const MAX_PROFILES = 4;
export const SAVED_SLOT_COUNT = 3;

const STORAGE_PROFILES_KEY = 'mmt_profiles_v1';

export const PROFILE_AVATARS = [
  { id: 'dino', icon: '🦖', color: '#10b981', label: 'Dino' },
  { id: 'unicorn', icon: '🦄', color: '#ec4899', label: 'Unicorn' },
  { id: 'rocket', icon: '🚀', color: '#8b5cf6', label: 'Rocket' },
  { id: 'shark', icon: '🦈', color: '#0ea5e9', label: 'Shark' },
  { id: 'lion', icon: '🦁', color: '#f59e0b', label: 'Lion' },
  { id: 'flame', icon: '🔥', color: '#ef4444', label: 'Flame' },
  { id: 'butterfly', icon: '🦋', color: '#a855f7', label: 'Butterfly' },
  { id: 'bear', icon: '🐻', color: '#d97706', label: 'Bear' }
];

export const STARTER_STICKER_IDS = [
  'stk_blaze',
  'stk_chomp',
  'stk_star',
  'stk_balloon',
  'stk_rainbow',
  'stk_sun'
];

export function sanitizeProfileName(raw, fallback = 'Max') {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9 '\-]/g, '')
    .trim()
    .slice(0, 16);
  return cleaned || fallback;
}

export function getCurrentWeekKey() {
  const d = new Date();
  const dayNum = (d.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayNum);
  return monday.getFullYear() + '-' + (monday.getMonth() + 1) + '-' + monday.getDate();
}

export function createEmptyWeeklyStats() {
  return {
    weekKey: getCurrentWeekKey(),
    colorsMatched: 0,
    countedToTen: 0,
    cratesLoaded: 0,
    lettersFound: 0,
    namesSpelled: 0,
    shapesMatched: 0,
    bridgesFixed: 0,
    patternsSolved: 0,
    missionsDone: 0
  };
}

export function createDefaultTruckSnapshot(truckIdx = 0) {
  const safeIdx = Number.isInteger(truckIdx) && truckIdx >= 0 && truckIdx < TRUCKS.length ? truckIdx : 0;
  const base = TRUCKS[safeIdx] || TRUCKS[0];
  return {
    truckIndex: safeIdx,
    name: base.name,
    bodyMain: base.bodyMain,
    bodyDark: base.bodyDark,
    accent: base.accent,
    rimColor: base.rimColor,
    flameColors: base.flameColors.slice(),
    style: base.style,
    eyes: 'normal',
    horn: 'airhorn',
    size: 'normal',
    trail: 'classic'
  };
}

export function sanitizeTruckSnapshot(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const fallback = TRUCKS[0];
  const idx =
    Number.isInteger(raw.truckIndex) && raw.truckIndex >= 0 && raw.truckIndex < TRUCKS.length
      ? raw.truckIndex
      : 0;
  const base = TRUCKS[idx] || fallback;
  const validStyle = TOPPER_STYLES.some((s) => s.id === raw.style) ? raw.style : base.style;
  const validEyes = EYE_STYLES.some((e) => e.id === raw.eyes) ? raw.eyes : 'normal';
  const validHorn = HORN_STYLES.some((h) => h.id === raw.horn) ? raw.horn : 'airhorn';
  const validSize = TRUCK_SIZES.some((sz) => sz.id === raw.size) ? raw.size : 'normal';
  const validTrail = TRAIL_STYLES.some((tr) => tr.id === raw.trail) ? raw.trail : 'classic';

  return {
    truckIndex: idx,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 24) : base.name,
    bodyMain: typeof raw.bodyMain === 'string' ? raw.bodyMain : base.bodyMain,
    bodyDark: typeof raw.bodyDark === 'string' ? raw.bodyDark : base.bodyDark,
    accent: typeof raw.accent === 'string' ? raw.accent : base.accent,
    rimColor: typeof raw.rimColor === 'string' ? raw.rimColor : base.rimColor,
    flameColors:
      Array.isArray(raw.flameColors) && raw.flameColors.length >= 3
        ? raw.flameColors.slice(0, 3)
        : base.flameColors.slice(),
    style: validStyle,
    eyes: validEyes,
    horn: validHorn,
    size: validSize,
    trail: validTrail
  };
}

function createEmptyStickerBook() {
  return {
    unlockedIds: STARTER_STICKER_IDS.slice(),
    unreadCount: 0,
    scenes: {
      park: [],
      snow: [],
      space: [],
      jungle: []
    }
  };
}

function createEmptyUnlocks() {
  return {
    garageIds: [],
    milestones: {
      balloonsPopped: 0,
      carsCrushed: 0,
      giftsOpened: 0,
      honks: 0,
      washes: 0,
      blasts: 0,
      learningSolved: 0,
      colorsMatched: 0,
      cranesLoaded: 0,
      lettersFound: 0,
      bridgesFixed: 0,
      patternsSolved: 0,
      namesSpelled: 0,
      missionsDone: 0,
      maxStars: 0,
      worldsVisited: ['park']
    }
  };
}

function sanitizeStickerBook(raw) {
  const empty = createEmptyStickerBook();
  if (!raw || typeof raw !== 'object') return empty;
  const set = new Set(STARTER_STICKER_IDS);
  if (Array.isArray(raw.unlockedIds)) {
    raw.unlockedIds.forEach((id) => {
      if (typeof id === 'string' && id) set.add(id);
    });
  }
  const scenes = { park: [], snow: [], space: [], jungle: [] };
  if (raw.scenes && typeof raw.scenes === 'object') {
    Object.keys(scenes).forEach((sceneKey) => {
      const arr = raw.scenes[sceneKey];
      if (!Array.isArray(arr)) return;
      scenes[sceneKey] = arr
        .filter((item) => item && typeof item.stickerId === 'string')
        .slice(0, 40)
        .map((item, idx) => ({
          uid: typeof item.uid === 'string' ? item.uid : 'st_' + sceneKey + '_' + idx,
          stickerId: item.stickerId,
          xRatio: Math.max(0.06, Math.min(0.94, Number(item.xRatio) || 0.5)),
          yRatio: Math.max(0.1, Math.min(0.9, Number(item.yRatio) || 0.55)),
          scale: Math.max(0.65, Math.min(1.85, Number(item.scale) || 1)),
          flipX: Boolean(item.flipX)
        }));
    });
  }
  return {
    unlockedIds: Array.from(set),
    unreadCount: Math.max(0, parseInt(raw.unreadCount || '0', 10) || 0),
    scenes
  };
}

function sanitizeUnlocks(raw) {
  const empty = createEmptyUnlocks();
  if (!raw || typeof raw !== 'object') return empty;
  const garageIds = Array.isArray(raw.garageIds)
    ? Array.from(new Set(raw.garageIds.filter((id) => typeof id === 'string')))
    : [];
  const rawM = raw.milestones && typeof raw.milestones === 'object' ? raw.milestones : {};
  const milestones = { ...empty.milestones };
  Object.keys(empty.milestones).forEach((k) => {
    if (k === 'worldsVisited') {
      milestones.worldsVisited = Array.isArray(rawM.worldsVisited)
        ? Array.from(new Set(['park', ...rawM.worldsVisited.filter((w) => typeof w === 'string')]))
        : ['park'];
    } else {
      milestones[k] = Math.max(0, parseInt(rawM[k] || '0', 10) || 0);
    }
  });
  return { garageIds, milestones };
}

function sanitizeWeeklyStats(raw) {
  const currentWeek = getCurrentWeekKey();
  const base = createEmptyWeeklyStats();
  if (!raw || typeof raw !== 'object' || raw.weekKey !== currentWeek) return base;
  Object.keys(base).forEach((k) => {
    if (k !== 'weekKey') {
      base[k] = Math.max(0, parseInt(raw[k] || '0', 10) || 0);
    }
  });
  return base;
}

function sanitizeStuntBest(raw) {
  const empty = {
    bestScore: 0,
    bestFlips: 0,
    bestHoops: 0,
    bestGates: 0,
    truckSnapshot: null,
    frames: []
  };
  if (!raw || typeof raw !== 'object') return empty;
  const frames = Array.isArray(raw.frames)
    ? raw.frames
        .slice(0, 320)
        .filter((f) => Array.isArray(f) && f.length >= 4 && f.every((n) => Number.isFinite(Number(n))))
        .map((f) => [
          Math.max(0, Number(f[0])),
          Number(f[1]),
          Math.max(0, Number(f[2])),
          Number(f[3])
        ])
    : [];
  return {
    bestScore: Math.max(0, parseInt(raw.bestScore || '0', 10) || 0),
    bestFlips: Math.max(0, parseInt(raw.bestFlips || '0', 10) || 0),
    bestHoops: Math.max(0, parseInt(raw.bestHoops || '0', 10) || 0),
    bestGates: Math.max(0, parseInt(raw.bestGates || '0', 10) || 0),
    truckSnapshot: sanitizeTruckSnapshot(raw.truckSnapshot),
    frames
  };
}

export const CUSTOM_TRACK_SLOTS = 3;
export const BUILDER_BAY_COUNT = 8;

function sanitizeCustomTracks(raw) {
  const empty = Array.from({ length: CUSTOM_TRACK_SLOTS }, () => null);
  if (!Array.isArray(raw)) return empty;
  return empty.map((_, idx) => {
    const t = raw[idx];
    if (!t || typeof t !== 'object' || !Array.isArray(t.items)) return null;
    const seenBays = new Set();
    const items = t.items
      .filter((it) => it && typeof it.type === 'string' && Number.isInteger(it.bay) && it.bay >= 0 && it.bay < BUILDER_BAY_COUNT)
      .filter((it) => {
        if (seenBays.has(it.bay)) return false;
        seenBays.add(it.bay);
        return true;
      })
      .map((it) => ({
        uid: typeof it.uid === 'string' ? it.uid : 'tr_' + idx + '_' + it.bay,
        type: it.type,
        bay: it.bay
      }));
    if (items.length === 0) return null;
    return {
      name: typeof t.name === 'string' && t.name.trim() ? t.name.slice(0, 24) : 'Track #' + (idx + 1),
      sceneIndex:
        Number.isInteger(t.sceneIndex) && t.sceneIndex >= 0 && t.sceneIndex < SCENES.length
          ? t.sceneIndex
          : 0,
      items
    };
  });
}

function sanitizeProfile(raw, idx = 0) {
  const avatarPreset = PROFILE_AVATARS[idx % PROFILE_AVATARS.length];
  const validModes = ['free', 'colors', 'counting', 'abcs', 'shapes', 'patterns'];
  const validAges = ['toddler', 'preschool', 'bigkid'];
  const emptySlots = Array.from({ length: SAVED_SLOT_COUNT }, () => null);
  const rawSlots = Array.isArray(raw && raw.savedTruckSlots) ? raw.savedTruckSlots : [];

  return {
    id: typeof (raw && raw.id) === 'string' && raw.id ? raw.id : 'p_' + Date.now() + '_' + idx,
    name: sanitizeProfileName(raw && raw.name, idx === 0 ? 'Max' : 'Kid ' + (idx + 1)),
    avatar: typeof (raw && raw.avatar) === 'string' && raw.avatar ? raw.avatar : avatarPreset.icon,
    color: typeof (raw && raw.color) === 'string' && raw.color ? raw.color : avatarPreset.color,
    agePreset: validAges.includes(raw && raw.agePreset) ? raw.agePreset : 'preschool',
    learningMode: validModes.includes(raw && raw.learningMode) ? raw.learningMode : 'free',
    missionsEnabled: Boolean(raw && raw.missionsEnabled),
    phonicsEnabled: raw && raw.phonicsEnabled === false ? false : true,
    letterCase: raw && raw.letterCase === 'both' ? 'both' : 'upper',
    sceneIndex:
      Number.isInteger(raw && raw.sceneIndex) && raw.sceneIndex >= 0 && raw.sceneIndex < SCENES.length
        ? raw.sceneIndex
        : 0,
    bestScore: Math.max(0, parseInt((raw && raw.bestScore) || '0', 10) || 0),
    customTruck: sanitizeTruckSnapshot(raw && raw.customTruck) || createDefaultTruckSnapshot(idx % 4),
    savedTruckSlots: emptySlots.map((_, sIdx) => sanitizeTruckSnapshot(rawSlots[sIdx])),
    weeklyStats: sanitizeWeeklyStats(raw && raw.weeklyStats),
    stickers: sanitizeStickerBook(raw && raw.stickers),
    unlocks: sanitizeUnlocks(raw && raw.unlocks),
    stuntBest: sanitizeStuntBest(raw && raw.stuntBest),
    customTracks: sanitizeCustomTracks(raw && raw.customTracks)
  };
}

function readLegacySingleProfile() {
  let name = 'Max';
  let learningMode = 'free';
  let missionsEnabled = false;
  let phonicsEnabled = true;
  let letterCase = 'upper';
  let agePreset = 'preschool';
  let sceneIndex = 0;
  let bestScore = 0;
  let customTruck = null;
  let savedTruckSlots = [];
  let weeklyStats = null;

  try {
    const savedName = localStorage.getItem('mmt_child_name');
    if (savedName) name = sanitizeProfileName(savedName, 'Max');
    const savedMode = localStorage.getItem('mmt_learning_mode');
    if (savedMode) learningMode = savedMode;
    missionsEnabled = localStorage.getItem('mmt_missions_enabled') === 'true';
    const ph = localStorage.getItem('mmt_phonics_enabled');
    if (ph === 'false') phonicsEnabled = false;
    const lc = localStorage.getItem('mmt_letter_case');
    if (lc === 'both') letterCase = 'both';
    const ap = localStorage.getItem('mmt_age_preset');
    if (ap) agePreset = ap;
    const sc = parseInt(localStorage.getItem('mmt_scene_index') || '0', 10);
    if (Number.isInteger(sc)) sceneIndex = sc;
    bestScore = parseInt(localStorage.getItem('max_monster_trucks_best') || '0', 10) || 0;
    const ctRaw = localStorage.getItem('mmt_custom_truck');
    if (ctRaw) customTruck = JSON.parse(ctRaw);
    const slRaw = localStorage.getItem('mmt_saved_trucks');
    if (slRaw) savedTruckSlots = JSON.parse(slRaw);
    const wsRaw = localStorage.getItem('mmt_weekly_stats');
    if (wsRaw) weeklyStats = JSON.parse(wsRaw);
  } catch (e) {}

  return sanitizeProfile(
    {
      id: 'p1',
      name,
      avatar: PROFILE_AVATARS[0].icon,
      color: PROFILE_AVATARS[0].color,
      agePreset,
      learningMode,
      missionsEnabled,
      phonicsEnabled,
      letterCase,
      sceneIndex,
      bestScore,
      customTruck,
      savedTruckSlots,
      weeklyStats
    },
    0
  );
}

function loadStore() {
  let store = null;
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.slice(0, MAX_PROFILES).map((p, idx) => sanitizeProfile(p, idx));
        const activeId = profiles.some((p) => p.id === parsed.activeId) ? parsed.activeId : profiles[0].id;
        store = { activeId, profiles };
      }
    }
  } catch (e) {}

  if (!store) {
    const migrated = readLegacySingleProfile();
    store = { activeId: migrated.id, profiles: [migrated] };
  }

  // Respect ?name=... share URL on active profile without touching sibling profiles
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      const urlName = params.get('name');
      if (urlName && urlName.trim()) {
        const active = store.profiles.find((p) => p.id === store.activeId) || store.profiles[0];
        active.name = sanitizeProfileName(urlName, active.name);
      }
    }
  } catch (e) {}

  return store;
}

const profileStore = loadStore();
const switchListeners = [];

function persistStore() {
  try {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profileStore));
  } catch (e) {}
}

// Persist migrated initial profile immediately so storage is always normalized
persistStore();

export function getProfiles() {
  return profileStore.profiles;
}

export function getActiveProfileId() {
  return profileStore.activeId;
}

export function getActiveProfile() {
  return profileStore.profiles.find((p) => p.id === profileStore.activeId) || profileStore.profiles[0];
}

export function registerProfileSwitchListener(fn) {
  if (typeof fn === 'function' && !switchListeners.includes(fn)) {
    switchListeners.push(fn);
  }
}

function notifyProfileSwitch(profile) {
  switchListeners.forEach((fn) => {
    try {
      fn(profile);
    } catch (e) {}
  });
}

export function patchActiveProfile(patch) {
  const active = getActiveProfile();
  if (!active || !patch || typeof patch !== 'object') return active;
  Object.assign(active, patch);
  persistStore();
  return active;
}

export function saveProfilesNow() {
  persistStore();
}

export function updateProfile(profileId, patch) {
  const target = profileStore.profiles.find((p) => p.id === profileId);
  if (!target || !patch || typeof patch !== 'object') return null;
  if (patch.name !== undefined) {
    target.name = sanitizeProfileName(patch.name, target.name);
  }
  if (typeof patch.avatar === 'string' && patch.avatar) {
    target.avatar = patch.avatar;
  }
  if (typeof patch.color === 'string' && patch.color) {
    target.color = patch.color;
  }
  if (typeof patch.agePreset === 'string') {
    target.agePreset = patch.agePreset;
  }
  persistStore();
  return target;
}

export function createProfile(opts = {}) {
  if (profileStore.profiles.length >= MAX_PROFILES) return null;
  const nextIdx = profileStore.profiles.length;
  // Pick first unused avatar preset so siblings look distinct immediately!
  const usedIcons = new Set(profileStore.profiles.map((p) => p.avatar));
  const preset =
    PROFILE_AVATARS.find((a) => !usedIcons.has(a.icon)) || PROFILE_AVATARS[nextIdx % PROFILE_AVATARS.length];

  const newProfile = sanitizeProfile(
    {
      id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      name: sanitizeProfileName(opts.name, 'Kid ' + (nextIdx + 1)),
      avatar: opts.avatar || preset.icon,
      color: opts.color || preset.color,
      agePreset: opts.agePreset || 'preschool',
      learningMode: opts.learningMode || 'free',
      customTruck: createDefaultTruckSnapshot(nextIdx % 4)
    },
    nextIdx
  );

  profileStore.profiles.push(newProfile);
  persistStore();
  return newProfile;
}

export function switchProfile(profileId) {
  const next = profileStore.profiles.find((p) => p.id === profileId);
  if (!next) return null;
  const changed = profileStore.activeId !== next.id;
  profileStore.activeId = next.id;
  persistStore();
  if (changed) {
    notifyProfileSwitch(next);
  }
  return next;
}

export function deleteProfile(profileId) {
  if (profileStore.profiles.length <= 1) return false;
  const idx = profileStore.profiles.findIndex((p) => p.id === profileId);
  if (idx === -1) return false;
  const wasActive = profileStore.activeId === profileId;
  profileStore.profiles.splice(idx, 1);
  if (wasActive) {
    profileStore.activeId = profileStore.profiles[0].id;
  }
  persistStore();
  if (wasActive) {
    notifyProfileSwitch(getActiveProfile());
  }
  return true;
}
