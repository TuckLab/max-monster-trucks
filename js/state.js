// ============================================================
// SHARED GAME STATE
// ============================================================

import {
  TRUCKS,
  SCENES,
  TOPPER_STYLES,
  EYE_STYLES,
  HORN_STYLES,
  TRUCK_SIZES
} from './config.js';

const STORAGE_CUSTOM_TRUCK = 'mmt_custom_truck';
const STORAGE_SAVED_SLOTS = 'mmt_saved_trucks';
const STORAGE_SCENE_INDEX = 'mmt_scene_index';
export const SAVED_SLOT_COUNT = 3;

function sanitizeTruckSnapshot(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const fallback = TRUCKS[0];
  const idx = Number.isInteger(raw.truckIndex) && raw.truckIndex >= 0 && raw.truckIndex < TRUCKS.length
    ? raw.truckIndex
    : 0;
  const base = TRUCKS[idx] || fallback;
  const validStyle = TOPPER_STYLES.some((s) => s.id === raw.style) ? raw.style : base.style;
  const validEyes = EYE_STYLES.some((e) => e.id === raw.eyes) ? raw.eyes : 'normal';
  const validHorn = HORN_STYLES.some((h) => h.id === raw.horn) ? raw.horn : 'airhorn';
  const validSize = TRUCK_SIZES.some((sz) => sz.id === raw.size) ? raw.size : 'normal';

  return {
    truckIndex: idx,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 24) : base.name,
    bodyMain: typeof raw.bodyMain === 'string' ? raw.bodyMain : base.bodyMain,
    bodyDark: typeof raw.bodyDark === 'string' ? raw.bodyDark : base.bodyDark,
    accent: typeof raw.accent === 'string' ? raw.accent : base.accent,
    rimColor: typeof raw.rimColor === 'string' ? raw.rimColor : base.rimColor,
    flameColors: Array.isArray(raw.flameColors) && raw.flameColors.length >= 3
      ? raw.flameColors.slice(0, 3)
      : base.flameColors.slice(),
    style: validStyle,
    eyes: validEyes,
    horn: validHorn,
    size: validSize
  };
}

function loadInitialCustomTruck() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_TRUCK);
    if (raw) {
      const parsed = sanitizeTruckSnapshot(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch (e) {}
  return {
    truckIndex: 0,
    name: TRUCKS[0].name,
    bodyMain: TRUCKS[0].bodyMain,
    bodyDark: TRUCKS[0].bodyDark,
    accent: TRUCKS[0].accent,
    rimColor: TRUCKS[0].rimColor,
    flameColors: TRUCKS[0].flameColors.slice(),
    style: TRUCKS[0].style,
    eyes: 'normal',
    horn: 'airhorn',
    size: 'normal'
  };
}

function loadInitialSceneIndex() {
  try {
    const saved = parseInt(localStorage.getItem(STORAGE_SCENE_INDEX) || '0', 10);
    if (Number.isInteger(saved) && saved >= 0 && saved < SCENES.length) {
      return saved;
    }
  } catch (e) {}
  return 0;
}

function loadInitialSavedSlots() {
  const empty = Array.from({ length: SAVED_SLOT_COUNT }, () => null);
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_SLOTS);
    if (!raw) return empty;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return empty;
    return empty.map((_, idx) => sanitizeTruckSnapshot(arr[idx]));
  } catch (e) {
    return empty;
  }
}

const initialTruckData = loadInitialCustomTruck();

export const customTruck = {
  name: initialTruckData.name,
  bodyMain: initialTruckData.bodyMain,
  bodyDark: initialTruckData.bodyDark,
  accent: initialTruckData.accent,
  rimColor: initialTruckData.rimColor,
  flameColors: initialTruckData.flameColors.slice(),
  style: initialTruckData.style,
  eyes: initialTruckData.eyes,
  horn: initialTruckData.horn,
  size: initialTruckData.size
};

export const savedTruckSlots = loadInitialSavedSlots();

export const truck = {
  x: 200,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  angVel: 0,
  wheelRot: 0,
  scale: 1,
  suspBounce: 0,
  suspVel: 0,
  onGround: true,
  turboTimer: 0,
  blastTimer: 0,
  honkTimer: 0,
  blinkTimer: 2.4,
  isBlinking: false,
  happyTimer: 0,
  headlightFlash: 0,
  drivePulse: 0,
  reversePulse: 0,
  // Step 1 additions: Mud & Car Wash + Ice Slide
  mudLevel: 0,       // 0 (sparkling clean) to 1 (super muddy!)
  washTimer: 0,      // > 0 while sparkling clean with soap bubbles
  iceSlideTimer: 0   // > 0 while sliding fast on winter ice
};

export const input = {
  holdingGo: false,
  holdingReverse: false,
  holdingLeft: false,
  holdingRight: false,
  targetX: null
};

let initialBest = 0;
try {
  initialBest = parseInt(localStorage.getItem('max_monster_trucks_best') || '0', 10) || 0;
} catch (e) {}

export const state = {
  W: 800,
  H: 500,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  groundY: 380,

  truckIndex: initialTruckData.truckIndex,
  sceneIndex: loadInitialSceneIndex(),
  stars: 0,
  bestScore: initialBest,
  lastMilestone: 0,
  interacted: false,
  modalOpen: false,

  cameraX: 0,
  screenShake: 0,
  sunSpin: 0,

  obstacles: [],      // car, ramp, mud, carwash, trampoline, gift, ice, snowball, crater, meteor, boulder
  balloons: [],
  particles: [],
  floatingTexts: [],
  clouds: [],
  nightStars: [],
  snowflakes: [],
  winterBuddies: [],  // snowman, yeti, polarbear placed along snowy hills
  santaSleigh: {
    active: false,
    x: -200,
    y: 110,
    vx: 155,
    cooldown: 5,
    tapCooldown: 0
  },

  // Step 2: Space Moon entities
  spacePlanets: [],   // tappable planets in space sky
  comets: [],         // shooting comets streaking across space sky
  spaceBuddies: [],   // alien, robot roadside buddies
  ufo: {
    active: false,
    x: -200,
    y: 110,
    vx: 150,
    cooldown: 4,
    tapCooldown: 0,
    beamTimer: 0
  },

  // Step 2: Dino Jungle entities
  jungleTrees: [],    // tappable palm trees with falling coconuts
  jungleDinos: [],    // tappable bronto, trex, trike roadside dinos

  nextSpawnX: 550,
  nextBuddyX: 320,
  nextSpaceBuddyX: 300,
  nextJungleTreeX: 280,
  nextJungleDinoX: 420,
  obstaclesSinceWash: 0,

  // Hook injected by main.js to sync star/best HUD badges
  onStarsChanged: null
};

export function getCurrentScene() {
  return SCENES[state.sceneIndex] || SCENES[0];
}

export function getTruckSnapshot() {
  return {
    truckIndex: state.truckIndex,
    name: customTruck.name,
    bodyMain: customTruck.bodyMain,
    bodyDark: customTruck.bodyDark,
    accent: customTruck.accent,
    rimColor: customTruck.rimColor,
    flameColors: customTruck.flameColors.slice(),
    style: customTruck.style,
    eyes: customTruck.eyes,
    horn: customTruck.horn,
    size: customTruck.size
  };
}

export function saveCustomTruckState() {
  try {
    localStorage.setItem(STORAGE_CUSTOM_TRUCK, JSON.stringify(getTruckSnapshot()));
  } catch (e) {}
}

export function saveSceneIndex() {
  try {
    localStorage.setItem(STORAGE_SCENE_INDEX, String(state.sceneIndex));
  } catch (e) {}
}

export function saveTruckToSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= SAVED_SLOT_COUNT) return false;
  savedTruckSlots[slotIdx] = getTruckSnapshot();
  try {
    localStorage.setItem(STORAGE_SAVED_SLOTS, JSON.stringify(savedTruckSlots));
  } catch (e) {}
  return true;
}

export function applySavedTruckSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= SAVED_SLOT_COUNT) return false;
  const snap = savedTruckSlots[slotIdx];
  if (!snap) return false;
  state.truckIndex = snap.truckIndex;
  customTruck.name = snap.name;
  customTruck.bodyMain = snap.bodyMain;
  customTruck.bodyDark = snap.bodyDark;
  customTruck.accent = snap.accent;
  customTruck.rimColor = snap.rimColor;
  customTruck.flameColors = snap.flameColors.slice();
  customTruck.style = snap.style;
  customTruck.eyes = snap.eyes;
  customTruck.horn = snap.horn;
  customTruck.size = snap.size;
  saveCustomTruckState();
  return true;
}
