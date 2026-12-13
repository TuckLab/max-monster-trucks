// ============================================================
// SPAWNING WORLD OBJECTS, PARTICLES, CELEBRATIONS & WORLD BUDDIES
// ============================================================

import {
  GIFT_PALETTES,
  GIFT_TOYS_DEFAULT,
  GIFT_TOYS_SNOW,
  GIFT_TOYS_SPACE,
  GIFT_TOYS_JUNGLE,
  GIFT_TOYS_CONSTRUCTION,
  GIFT_TOYS_FIRE,
  GIFT_TOYS_FARM
} from './config.js';
import { state, truck, getCurrentScene } from './state.js';
import { playChimeSound, playGiftOpenSound } from './audio.js';
import {
  edu,
  speak,
  pickBalloonEduProps,
  pickObstacleColor,
  handleColorHit,
  handleCountingHit,
  recordMissionEvent
} from './edu.js';
import { parentSettings } from './parent-controls.js';
import {
  registerLearningToyHooks,
  createLearningToyForMode
} from './learning-toys.js';
import { registerStuntWorldHooks } from './stunt-mode.js';
import {
  registerExtraWorldHooks,
  createExtraObstacle,
  ensureExtraBuddiesAhead
} from './extra-worlds.js';
import { patchActiveProfile } from './profiles.js';
import { recordRewardEvent } from './rewards.js';

let obstaclesSinceEduToy = 0;

export function addStars(n, worldX, worldY) {
  state.stars += n;

  if (!parentSettings.hideScore && worldX !== undefined && worldY !== undefined) {
    state.floatingTexts.push({
      x: worldX,
      y: worldY,
      vy: -75,
      text: '+' + n + ' ⭐',
      life: 1.0,
      color: '#facc15'
    });
  }

  if (state.stars > state.bestScore) {
    state.bestScore = state.stars;
    patchActiveProfile({ bestScore: state.bestScore });
  }
  recordRewardEvent('stars', state.stars);

  if (typeof state.onStarsChanged === 'function') {
    state.onStarsChanged(state.stars, state.bestScore);
  }

  // Big celebration burst every 50 points (quietly skipped when Hide Score is enabled)
  const milestone = Math.floor(state.stars / 50);
  if (!parentSettings.hideScore && milestone > state.lastMilestone) {
    state.lastMilestone = milestone;
    playChimeSound();
    spawnConfetti(truck.x, truck.y - 110, 40);
    state.floatingTexts.push({
      x: truck.x,
      y: truck.y - 135 * truck.scale,
      vy: -55,
      text: 'WAY TO GO ' + edu.childName.toUpperCase() + '! 🎉',
      life: 1.5,
      color: '#fef08a'
    });
    speak('Way to go, ' + edu.childName + '!', { priority: 'low' });
  } else if (milestone > state.lastMilestone) {
    state.lastMilestone = milestone;
  }
}

edu.onCelebration = (x, y, text, bonusStars) => {
  spawnConfetti(x, y, 36);
  if (bonusStars) {
    addStars(bonusStars, x, y + 18);
  }
  state.floatingTexts.push({
    x,
    y: y - 16,
    vy: -56,
    text,
    life: 1.45,
    color: '#fef08a'
  });
};

export function initSky() {
  state.clouds = [];
  for (let i = 0; i < 7; i++) {
    state.clouds.push({
      x: Math.random() * 1400,
      y: 48 + Math.random() * 110,
      scale: 0.7 + Math.random() * 0.65,
      speed: 8 + Math.random() * 12,
      puff: 0
    });
  }

  state.nightStars = [];
  for (let i = 0; i < 55; i++) {
    state.nightStars.push({
      x: Math.random(),
      y: Math.random() * 0.6,
      r: 1.2 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      color: ['#ffffff', '#fef08a', '#bae6fd', '#f5d0fe'][i % 4]
    });
  }

  state.snowflakes = [];
  for (let i = 0; i < 65; i++) {
    state.snowflakes.push({
      x: Math.random() * 1200,
      y: Math.random() * 520,
      r: 2 + Math.random() * 3.5,
      vy: 28 + Math.random() * 44,
      drift: (Math.random() - 0.5) * 24,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Tappable colorful planets in Space Moon sky!
  state.spacePlanets = [
    {
      name: 'Saturn',
      xRatio: 0.22,
      yRatio: 0.24,
      r: 28,
      color: '#fb923c',
      stripe: '#fdba74',
      hasRing: true,
      ringColor: '#fde047',
      spin: 0
    },
    {
      name: 'Neptune',
      xRatio: 0.52,
      yRatio: 0.17,
      r: 22,
      color: '#38bdf8',
      stripe: '#7dd3fc',
      hasRing: false,
      ringColor: null,
      spin: 0
    },
    {
      name: 'Cosmic Berry',
      xRatio: 0.68,
      yRatio: 0.31,
      r: 18,
      color: '#ec4899',
      stripe: '#f9a8d4',
      hasRing: true,
      ringColor: '#67e8f9',
      spin: 0
    }
  ];
}

export function spawnParticles(x, y, count, opts = {}) {
  const actualCount = parentSettings.calmMode ? Math.max(2, Math.round(count * 0.5)) : count;
  const spdScale = parentSettings.calmMode ? 0.68 : 1;
  for (let i = 0; i < actualCount; i++) {
    const minAng = opts.minAng !== undefined ? opts.minAng : 0;
    const maxAng = opts.maxAng !== undefined ? opts.maxAng : Math.PI * 2;
    const ang = minAng + Math.random() * (maxAng - minAng);
    const minSpd = (opts.minSpd !== undefined ? opts.minSpd : 60) * spdScale;
    const maxSpd = (opts.maxSpd !== undefined ? opts.maxSpd : 220) * spdScale;
    const spd = minSpd + Math.random() * (maxSpd - minSpd);
    const colors = opts.colors || ['#facc15', '#ffffff'];
    const baseLife = opts.life || 0.7;
    const emojis = opts.emojis || null;

    state.particles.push({
      x: x + (Math.random() - 0.5) * (opts.spread || 12),
      y: y + (Math.random() - 0.5) * (opts.spread || 12),
      vx: Math.cos(ang) * spd + (opts.biasVx || 0),
      vy: Math.sin(ang) * spd + (opts.biasVy || 0),
      r: (opts.minR || 4) + Math.random() * ((opts.maxR || 10) - (opts.minR || 4)),
      color: colors[Math.floor(Math.random() * colors.length)],
      life: baseLife * (0.75 + Math.random() * 0.5),
      maxLife: baseLife,
      gravity: opts.gravity !== undefined ? opts.gravity : 420,
      shape: opts.shape || 'circle',
      emoji: emojis ? emojis[Math.floor(Math.random() * emojis.length)] : null,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * (parentSettings.calmMode ? 3.2 : 8)
    });
  }
}

export function spawnConfetti(x, y, count) {
  if (parentSettings.calmMode) {
    // Gentle floating pastel sparkles instead of rapid confetti blasts
    spawnParticles(x, y, Math.max(8, Math.round(count * 0.65)), {
      minAng: -Math.PI * 0.9,
      maxAng: -Math.PI * 0.1,
      minSpd: 65,
      maxSpd: 165,
      minR: 5,
      maxR: 9,
      colors: ['#fef08a', '#bae6fd', '#fbcfe8', '#bbf7d0', '#ddd6fe'],
      life: 1.35,
      gravity: 95,
      shape: 'star'
    });
    return;
  }
  spawnParticles(x, y, count, {
    minAng: -Math.PI,
    maxAng: 0,
    minSpd: 120,
    maxSpd: 360,
    minR: 6,
    maxR: 11,
    colors: ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ec4899'],
    life: 1.25,
    gravity: 260,
    shape: 'rect'
  });
}

registerLearningToyHooks({ spawnParticles, spawnConfetti, addStars });
registerStuntWorldHooks({ spawnParticles, spawnConfetti, addStars });

export function spawnSoapBubbles(x, y, count) {
  spawnParticles(x, y, count, {
    minAng: -Math.PI * 0.95,
    maxAng: -Math.PI * 0.05,
    minSpd: 50,
    maxSpd: 180,
    minR: 7,
    maxR: 16,
    colors: ['#e0f2fe', '#bae6fd', '#f5d0fe', '#fef08a', '#ffffff'],
    life: 1.15,
    gravity: -55,
    shape: 'bubble',
    spread: 55
  });
}

registerExtraWorldHooks({ spawnParticles, spawnConfetti, spawnSoapBubbles, addStars });

export function openGiftBox(o) {
  if (o.opened) return;
  o.opened = true;
  o.openAnim = 0.01;
  const sc = getCurrentScene();
  const toys =
    sc.isSnow ? GIFT_TOYS_SNOW :
    sc.isSpace ? GIFT_TOYS_SPACE :
    sc.isJungle ? GIFT_TOYS_JUNGLE :
    sc.isConstruction ? GIFT_TOYS_CONSTRUCTION :
    sc.isFireTown ? GIFT_TOYS_FIRE :
    sc.isFarm ? GIFT_TOYS_FARM :
    GIFT_TOYS_DEFAULT;

  const callout =
    sc.isSnow ? 'HO HO SURPRISE! 🎁' :
    sc.isSpace ? 'SPACE TREASURE! 🛸' :
    sc.isJungle ? 'BABY DINO HATCH! 🥚' :
    sc.isConstruction ? 'TOOLBOX SURPRISE! 🧰' :
    sc.isFireTown ? 'RESCUE GEAR! 🚒' :
    sc.isFarm ? 'FARM HARVEST! 🚜' :
    'SURPRISE! 🎁';

  playGiftOpenSound();
  addStars(15, o.x, state.groundY - 65);
  spawnConfetti(o.x, state.groundY - 35, 24);
  spawnParticles(o.x, state.groundY - 36, 7, {
    minAng: -Math.PI * 0.88,
    maxAng: -Math.PI * 0.12,
    minSpd: 170,
    maxSpd: 340,
    minR: 24,
    maxR: 32,
    life: 1.35,
    gravity: sc.isSpace ? 190 : 340,
    shape: 'emoji',
    emojis: toys
  });
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 95,
    vy: -65,
    text: callout,
    life: 1.25,
    color: '#fef08a'
  });

  handleColorHit(o.colorId, o.x, state.groundY - 55);
  handleCountingHit(o.x, state.groundY - 55);
  recordMissionEvent('gift');
}

export function summonSantaSleigh(forceNow = false) {
  const s = state.santaSleigh;
  if (s.active && !forceNow) return;
  s.active = true;
  s.x = state.cameraX - 180;
  s.y = Math.max(82, state.H * 0.21);
  s.vx = 180;
  s.tapCooldown = 0;
}

export function summonUfo(forceNow = false) {
  const u = state.ufo;
  if (u.active && !forceNow) return;
  u.active = true;
  u.x = state.cameraX - 160;
  u.y = Math.max(86, state.H * 0.22);
  u.vx = 165;
  u.tapCooldown = 0;
  u.beamTimer = 0;
}

export function spawnComet() {
  state.comets.push({
    x: state.W * (0.65 + Math.random() * 0.35),
    y: 25 + Math.random() * (state.groundY * 0.25),
    vx: -(380 + Math.random() * 180),
    vy: 110 + Math.random() * 80,
    life: 1.2,
    maxLife: 1.2
  });
}

export function getBalloonSkyBounds(groundY = state.groundY, H = state.H) {
  const topSafe = H < 360 ? 52 : 84;
  const maxY = Math.max(topSafe + 24, groundY - 64);
  return { minY: topSafe, maxY };
}

export function clampBalloonsToViewport(prevGroundY, prevH) {
  const oldBounds = getBalloonSkyBounds(prevGroundY || state.groundY, prevH || state.H);
  const newBounds = getBalloonSkyBounds(state.groundY, state.H);
  const oldSpan = Math.max(1, oldBounds.maxY - oldBounds.minY);
  const newSpan = Math.max(1, newBounds.maxY - newBounds.minY);

  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    const ratio = Math.max(0, Math.min(1, (b.baseY - oldBounds.minY) / oldSpan));
    b.baseY = newBounds.minY + ratio * newSpan;
    b.y = Math.max(newBounds.minY - 8, Math.min(newBounds.maxY + 8, b.baseY));
  }
}

export function spawnLearningToyAhead() {
  const isToyMode =
    edu.learningMode === 'counting' ||
    edu.learningMode === 'shapes' ||
    edu.learningMode === 'abcs' ||
    edu.learningMode === 'patterns';
  if (!isToyMode) return null;

  // Clear stale unfinished learning set-pieces from previous modes right ahead of the truck
  const aheadDist = Math.min(230, Math.max(175, Math.round((state.W || 420) * 0.46)));
  const targetX = truck.x + aheadDist;
  state.obstacles = state.obstacles.filter(
    (o) =>
      !(
        (o.type === 'crane' || o.type === 'bridge' || o.type === 'lettercrate' || o.type === 'patternbarrels') &&
        o.x > truck.x - 40
      ) && Math.abs(o.x - targetX) > 135
  );
  // Clear balloons directly over the set-piece choice zone so tappable blocks are unobstructed
  state.balloons = state.balloons.filter((b) => Math.abs(b.x - targetX) > 120);

  const toy = createLearningToyForMode(targetX);
  if (toy) {
    state.obstacles.push(toy);
    obstaclesSinceEduToy = 0;
    state.nextSpawnX = Math.max(state.nextSpawnX, targetX + 340);
  }
  return toy;
}

export function spawnObstacleAt(x, forcedType) {
  const sc = getCurrentScene();
  let type = forcedType;

  // Periodically weave embodied learning set-pieces into active learning modes!
  const hasEduToyMode =
    edu.learningMode === 'counting' ||
    edu.learningMode === 'shapes' ||
    edu.learningMode === 'abcs' ||
    edu.learningMode === 'patterns';

  if (!type && hasEduToyMode && obstaclesSinceEduToy >= 2) {
    const toy = createLearningToyForMode(x);
    if (toy) {
      obstaclesSinceEduToy = 0;
      state.obstaclesSinceWash += 1;
      state.obstacles.push(toy);
      return;
    }
  }

  if (!type) {
    const washThreshold = truck.mudLevel >= 0.35 ? 3 : 8;
    if (state.obstaclesSinceWash >= washThreshold) {
      type = 'carwash';
    } else if (sc.isSnow) {
      const snowPool = ['snowball', 'snowball', 'gift', 'gift', 'ice', 'ramp', 'trampoline', 'car'];
      type = snowPool[Math.floor(Math.random() * snowPool.length)];
    } else if (sc.isSpace) {
      const spacePool = ['meteor', 'meteor', 'crater', 'crater', 'gift', 'ramp', 'trampoline'];
      type = spacePool[Math.floor(Math.random() * spacePool.length)];
    } else if (sc.isJungle) {
      const junglePool = ['boulder', 'boulder', 'mud', 'mud', 'gift', 'ramp', 'trampoline'];
      type = junglePool[Math.floor(Math.random() * junglePool.length)];
    } else if (sc.isConstruction) {
      const constPool = ['bricktower', 'bricktower', 'mud', 'gift', 'ramp', 'trampoline'];
      type = constPool[Math.floor(Math.random() * constPool.length)];
    } else if (sc.isFireTown) {
      const firePool = ['campfire', 'campfire', 'hydrant', 'hydrant', 'gift', 'ramp', 'trampoline'];
      type = firePool[Math.floor(Math.random() * firePool.length)];
    } else if (sc.isFarm) {
      const farmPool = ['harvest', 'harvest', 'mud', 'mud', 'gift', 'ramp', 'trampoline'];
      type = farmPool[Math.floor(Math.random() * farmPool.length)];
    } else {
      const pool = ['car', 'car', 'ramp', 'mud', 'mud', 'trampoline', 'gift'];
      type = pool[Math.floor(Math.random() * pool.length)];
    }
  }

  if (type === 'carwash') {
    state.obstaclesSinceWash = 0;
  } else {
    state.obstaclesSinceWash += 1;
  }
  obstaclesSinceEduToy += 1;

  const extraOb = createExtraObstacle(type, x);
  if (extraOb) {
    state.obstacles.push(extraOb);
  } else if (type === 'car') {
    const col = pickObstacleColor();
    state.obstacles.push({
      type: 'car',
      x,
      w: 84,
      h: 40,
      crushed: false,
      crushAnim: 0,
      color: col.hex,
      colorId: col.id
    });
  } else if (type === 'ramp') {
    state.obstacles.push({
      type: 'ramp',
      x,
      w: 110,
      h: 48,
      usedCooldown: 0
    });
  } else if (type === 'mud') {
    state.obstacles.push({
      type: 'mud',
      x,
      w: 136,
      h: 18,
      splashCooldown: 0
    });
  } else if (type === 'carwash') {
    state.obstacles.push({
      type: 'carwash',
      x,
      w: 150,
      h: 145,
      usedCooldown: 0,
      spinPhase: 0
    });
  } else if (type === 'trampoline') {
    state.obstacles.push({
      type: 'trampoline',
      x,
      w: 112,
      h: 28,
      usedCooldown: 0,
      bounceAnim: 0
    });
  } else if (type === 'gift') {
    const col = pickObstacleColor();
    const pal = GIFT_PALETTES[Math.floor(Math.random() * GIFT_PALETTES.length)];
    state.obstacles.push({
      type: 'gift',
      x,
      w: 62,
      h: 56,
      boxColor: col.hex,
      colorId: col.id,
      ribbonColor: col.id === 'yellow' ? '#ef4444' : pal.ribbon,
      opened: false,
      openAnim: 0,
      wobblePhase: Math.random() * Math.PI * 2
    });
  } else if (type === 'ice') {
    state.obstacles.push({
      type: 'ice',
      x,
      w: 165,
      h: 16,
      slideCooldown: 0
    });
  } else if (type === 'snowball') {
    state.obstacles.push({
      type: 'snowball',
      x,
      w: 68,
      h: 64,
      crushed: false,
      crushAnim: 0
    });
  } else if (type === 'crater') {
    state.obstacles.push({
      type: 'crater',
      x,
      w: 132,
      h: 22,
      usedCooldown: 0,
      pulseAnim: 0
    });
  } else if (type === 'meteor') {
    state.obstacles.push({
      type: 'meteor',
      x,
      w: 72,
      h: 60,
      crushed: false,
      crushAnim: 0,
      color: ['#a855f7', '#ec4899', '#38bdf8'][Math.floor(Math.random() * 3)]
    });
  } else if (type === 'boulder') {
    state.obstacles.push({
      type: 'boulder',
      x,
      w: 74,
      h: 56,
      crushed: false,
      crushAnim: 0
    });
  }

  // Spawn reachable mid-air AND high sky balloons cleanly inside the visible sky band!
  if (type !== 'carwash' && Math.random() < 0.85) {
    const { minY, maxY } = getBalloonSkyBounds();
    const span = maxY - minY;
    const count = Math.random() < 0.55 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const eduProps = pickBalloonEduProps(i === 0);
      const midY = minY + span * (0.45 + Math.random() * 0.42);
      state.balloons.push({
        x: x + i * 50 - 15,
        baseY: midY,
        y: midY,
        r: 23 + Math.random() * 6,
        color: eduProps.colorHex,
        colorId: eduProps.colorId,
        letter: eduProps.letter,
        shapeId: eduProps.shapeId,
        phase: Math.random() * Math.PI * 2,
        points: 5,
        isGolden: false,
        popped: false
      });
    }
    if (Math.random() < 0.65) {
      const eduProps = pickBalloonEduProps(false);
      const highY = minY + span * (0.08 + Math.random() * 0.28);
      state.balloons.push({
        x: x + 20,
        baseY: highY,
        y: highY,
        r: 27,
        color: edu.learningMode === 'colors' || edu.learningMode === 'patterns' ? eduProps.colorHex : '#facc15',
        colorId: edu.learningMode === 'colors' || edu.learningMode === 'patterns' ? eduProps.colorId : 'yellow',
        letter: eduProps.letter,
        shapeId: eduProps.shapeId,
        phase: Math.random() * Math.PI * 2,
        points: 10,
        isGolden: true,
        popped: false
      });
    }
  }
}

export function refreshActiveBalloonsForEdu() {
  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    if (b.popped) continue;
    const props = pickBalloonEduProps(i % 2 === 0);
    b.letter = props.letter;
    b.shapeId = props.shapeId;
    if (edu.learningMode === 'colors' || !b.isGolden) {
      b.color = props.colorHex;
      b.colorId = props.colorId;
    }
  }
}

export function ensureWinterBuddiesAhead() {
  const buddyKinds = ['snowman', 'yeti', 'polarbear'];
  while (state.nextBuddyX < state.cameraX + state.W + 500) {
    const kind = buddyKinds[Math.floor(Math.random() * buddyKinds.length)];
    state.winterBuddies.push({
      kind,
      x: state.nextBuddyX,
      hop: 0,
      hopVel: 0,
      wavePhase: Math.random() * Math.PI * 2,
      happyTimer: 0
    });
    state.nextBuddyX += 340 + Math.random() * 220;
  }
  const cutoff = state.cameraX - 450;
  state.winterBuddies = state.winterBuddies.filter((b) => b.x > cutoff);
}

export function ensureSpaceBuddiesAhead() {
  const kinds = ['alien', 'robot'];
  while (state.nextSpaceBuddyX < state.cameraX + state.W + 500) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    state.spaceBuddies.push({
      kind,
      x: state.nextSpaceBuddyX,
      hop: 0,
      hopVel: 0,
      wavePhase: Math.random() * Math.PI * 2,
      happyTimer: 0
    });
    state.nextSpaceBuddyX += 330 + Math.random() * 210;
  }
  const cutoff = state.cameraX - 450;
  state.spaceBuddies = state.spaceBuddies.filter((b) => b.x > cutoff);
}

export function ensureJungleAhead() {
  while (state.nextJungleTreeX < state.cameraX + state.W + 500) {
    state.jungleTrees.push({
      x: state.nextJungleTreeX,
      height: 118 + Math.random() * 42,
      lean: (Math.random() - 0.5) * 28,
      shake: 0,
      phase: Math.random() * Math.PI * 2
    });
    state.nextJungleTreeX += 260 + Math.random() * 190;
  }
  const dinoKinds = ['bronto', 'trex', 'trike'];
  while (state.nextJungleDinoX < state.cameraX + state.W + 550) {
    state.jungleDinos.push({
      kind: dinoKinds[Math.floor(Math.random() * dinoKinds.length)],
      x: state.nextJungleDinoX,
      hop: 0,
      hopVel: 0,
      happyTimer: 0,
      phase: Math.random() * Math.PI * 2
    });
    state.nextJungleDinoX += 380 + Math.random() * 240;
  }
  const cutoff = state.cameraX - 480;
  state.jungleTrees = state.jungleTrees.filter((t) => t.x > cutoff);
  state.jungleDinos = state.jungleDinos.filter((d) => d.x > cutoff);
}

export function ensureWorldAhead() {
  while (state.nextSpawnX < state.cameraX + state.W + 450) {
    spawnObstacleAt(state.nextSpawnX);
    state.nextSpawnX += 290 + Math.random() * 145;
  }
  const cutoff = state.cameraX - 500;
  state.obstacles = state.obstacles.filter((o) => o.x > cutoff);
  state.balloons = state.balloons.filter((b) => !b.popped && b.x > cutoff);

  const sc = getCurrentScene();
  if (sc.isSnow) {
    ensureWinterBuddiesAhead();
  } else if (sc.isSpace) {
    ensureSpaceBuddiesAhead();
  } else if (sc.isJungle) {
    ensureJungleAhead();
  } else if (sc.isConstruction || sc.isFireTown || sc.isFarm) {
    ensureExtraBuddiesAhead();
  }
}

export function seedWorldForCurrentScene() {
  const sc = getCurrentScene();
  const aheadCutoff = truck.x + 160;
  state.obstacles = state.obstacles.filter((o) => o.x <= aheadCutoff);
  state.nextSpawnX = Math.max(truck.x + 260, aheadCutoff + 100);

  if (sc.isSnow) {
    state.winterBuddies = [];
    state.nextBuddyX = Math.max(220, truck.x + 140);
    ensureWinterBuddiesAhead();
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'ice');
    state.nextSpawnX += 300;
    spawnObstacleAt(state.nextSpawnX, 'snowball');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'trampoline');
    state.nextSpawnX += 310;
    summonSantaSleigh(true);
  } else if (sc.isSpace) {
    state.spaceBuddies = [];
    state.nextSpaceBuddyX = Math.max(220, truck.x + 130);
    ensureSpaceBuddiesAhead();
    spawnObstacleAt(state.nextSpawnX, 'crater');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'meteor');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 300;
    spawnObstacleAt(state.nextSpawnX, 'trampoline');
    state.nextSpawnX += 310;
    summonUfo(true);
    spawnComet();
  } else if (sc.isJungle) {
    state.jungleTrees = [];
    state.jungleDinos = [];
    state.nextJungleTreeX = Math.max(200, truck.x + 110);
    state.nextJungleDinoX = Math.max(280, truck.x + 230);
    ensureJungleAhead();
    spawnObstacleAt(state.nextSpawnX, 'boulder');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'mud');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'carwash');
    state.nextSpawnX += 320;
  } else if (sc.isConstruction) {
    state.extraBuddies = [];
    state.nextExtraBuddyX = Math.max(220, truck.x + 160);
    ensureExtraBuddiesAhead();
    spawnObstacleAt(state.nextSpawnX, 'bricktower');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'ramp');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'bricktower');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'carwash');
    state.nextSpawnX += 310;
  } else if (sc.isFireTown) {
    state.extraBuddies = [];
    state.nextExtraBuddyX = Math.max(220, truck.x + 160);
    ensureExtraBuddiesAhead();
    spawnObstacleAt(state.nextSpawnX, 'campfire');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'hydrant');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'campfire');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'trampoline');
    state.nextSpawnX += 310;
  } else if (sc.isFarm) {
    state.extraBuddies = [];
    state.nextExtraBuddyX = Math.max(220, truck.x + 160);
    ensureExtraBuddiesAhead();
    spawnObstacleAt(state.nextSpawnX, 'harvest');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'mud');
    state.nextSpawnX += 270;
    spawnObstacleAt(state.nextSpawnX, 'harvest');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'carwash');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 310;
  } else {
    spawnObstacleAt(state.nextSpawnX, 'car');
    state.nextSpawnX += 280;
    spawnObstacleAt(state.nextSpawnX, 'trampoline');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'mud');
    state.nextSpawnX += 290;
    spawnObstacleAt(state.nextSpawnX, 'gift');
    state.nextSpawnX += 300;
    spawnObstacleAt(state.nextSpawnX, 'carwash');
    state.nextSpawnX += 320;
  }
}
