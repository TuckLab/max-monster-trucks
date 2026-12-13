// ============================================================
// SHARED GAME STATE
// ============================================================

import {
  TRUCKS,
  SCENES
} from './config.js';
import {
  SAVED_SLOT_COUNT,
  getActiveProfile,
  patchActiveProfile,
  registerProfileSwitchListener,
  createDefaultTruckSnapshot
} from './profiles.js';

export { SAVED_SLOT_COUNT };

const initialProfile = getActiveProfile();
const initialTruckData = initialProfile.customTruck || createDefaultTruckSnapshot(0);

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
  size: initialTruckData.size,
  trail: initialTruckData.trail || 'classic'
};

export const savedTruckSlots = initialProfile.savedTruckSlots.map((s) => (s ? { ...s, flameColors: s.flameColors.slice() } : null));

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

export const state = {
  W: 800,
  H: 500,
  dpr: Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2),
  groundY: 380,

  truckIndex: initialTruckData.truckIndex,
  sceneIndex: initialProfile.sceneIndex || 0,
  stars: 0,
  bestScore: initialProfile.bestScore || 0,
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

  // Block 6: Construction, Fire Town & Farm buddies
  extraBuddies: [],
  nextExtraBuddyX: 300,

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
    size: customTruck.size,
    trail: customTruck.trail || 'classic'
  };
}

function applyTruckSnapshotToActive(snap) {
  if (!snap) return;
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
  customTruck.trail = snap.trail || 'classic';
}

export function saveCustomTruckState() {
  patchActiveProfile({ customTruck: getTruckSnapshot() });
}

export function saveSceneIndex() {
  patchActiveProfile({ sceneIndex: state.sceneIndex });
}

export function saveTruckToSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= SAVED_SLOT_COUNT) return false;
  savedTruckSlots[slotIdx] = getTruckSnapshot();
  patchActiveProfile({
    savedTruckSlots: savedTruckSlots.map((s) => (s ? { ...s, flameColors: s.flameColors.slice() } : null))
  });
  return true;
}

export function applySavedTruckSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= SAVED_SLOT_COUNT) return false;
  const snap = savedTruckSlots[slotIdx];
  if (!snap) return false;
  applyTruckSnapshotToActive(snap);
  saveCustomTruckState();
  return true;
}

registerProfileSwitchListener((profile) => {
  if (!profile) return;
  applyTruckSnapshotToActive(profile.customTruck || createDefaultTruckSnapshot(0));
  for (let i = 0; i < SAVED_SLOT_COUNT; i++) {
    const s = profile.savedTruckSlots && profile.savedTruckSlots[i];
    savedTruckSlots[i] = s ? { ...s, flameColors: s.flameColors.slice() } : null;
  }
  state.sceneIndex = Number.isInteger(profile.sceneIndex) ? profile.sceneIndex : 0;
  state.bestScore = profile.bestScore || 0;
  state.stars = 0;
  state.lastMilestone = 0;
  if (typeof state.onStarsChanged === 'function') {
    state.onStarsChanged(state.stars, state.bestScore);
  }
});
