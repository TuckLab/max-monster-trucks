// ============================================================
// SHARED GAME STATE
// ============================================================

import { TRUCKS, SCENES } from './config.js';

export const customTruck = {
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
  // Step 1 additions: Mud & Car Wash + Ice Slide
  mudLevel: 0,       // 0 (sparkling clean) to 1 (super muddy!)
  washTimer: 0,      // > 0 while sparkling clean with soap bubbles
  iceSlideTimer: 0   // > 0 while sliding fast on winter ice
};

export const input = {
  holdingGo: false,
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

  truckIndex: 0,
  sceneIndex: 0,
  stars: 0,
  bestScore: initialBest,
  lastMilestone: 0,
  interacted: false,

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
