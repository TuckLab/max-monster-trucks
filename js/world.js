// ============================================================
// SPAWNING WORLD OBJECTS, PARTICLES, CELEBRATIONS & WINTER BUDDIES
// ============================================================

import {
  CAR_COLORS,
  BALLOON_COLORS,
  GIFT_PALETTES,
  GIFT_TOYS_DEFAULT,
  GIFT_TOYS_SNOW
} from './config.js';
import { state, truck, getCurrentScene } from './state.js';
import { playChimeSound, playGiftOpenSound } from './audio.js';

export function addStars(n, worldX, worldY) {
  state.stars += n;

  if (worldX !== undefined && worldY !== undefined) {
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
    try {
      localStorage.setItem('max_monster_trucks_best', String(state.bestScore));
    } catch (e) {}
  }

  if (typeof state.onStarsChanged === 'function') {
    state.onStarsChanged(state.stars, state.bestScore);
  }

  // Big celebration burst every 50 points
  const milestone = Math.floor(state.stars / 50);
  if (milestone > state.lastMilestone) {
    state.lastMilestone = milestone;
    playChimeSound();
    spawnConfetti(truck.x, truck.y - 110, 40);
    state.floatingTexts.push({
      x: truck.x,
      y: truck.y - 135 * truck.scale,
      vy: -55,
      text: 'WAY TO GO MAX! 🎉',
      life: 1.5,
      color: '#fef08a'
    });
  }
}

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
  for (let i = 0; i < 45; i++) {
    state.nightStars.push({
      x: Math.random(),
      y: Math.random() * 0.55,
      r: 1.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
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
}

export function spawnParticles(x, y, count, opts = {}) {
  for (let i = 0; i < count; i++) {
    const minAng = opts.minAng !== undefined ? opts.minAng : 0;
    const maxAng = opts.maxAng !== undefined ? opts.maxAng : Math.PI * 2;
    const ang = minAng + Math.random() * (maxAng - minAng);
    const minSpd = opts.minSpd !== undefined ? opts.minSpd : 60;
    const maxSpd = opts.maxSpd !== undefined ? opts.maxSpd : 220;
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
      vrot: (Math.random() - 0.5) * 8
    });
  }
}

export function spawnConfetti(x, y, count) {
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

export function openGiftBox(o) {
  if (o.opened) return;
  o.opened = true;
  o.openAnim = 0.01;
  const sc = getCurrentScene();
  const toys = sc.isSnow ? GIFT_TOYS_SNOW : GIFT_TOYS_DEFAULT;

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
    gravity: 340,
    shape: 'emoji',
    emojis: toys
  });
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 95,
    vy: -65,
    text: sc.isSnow ? 'HO HO SURPRISE! 🎁' : 'SURPRISE! 🎁',
    life: 1.25,
    color: '#fef08a'
  });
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

export function spawnObstacleAt(x, forcedType) {
  const sc = getCurrentScene();
  let type = forcedType;

  if (!type) {
    // Guarantee a Bubble Car Wash soon when truck is muddy, or periodically for fun!
    const washThreshold = truck.mudLevel >= 0.35 ? 3 : 8;
    if (state.obstaclesSinceWash >= washThreshold) {
      type = 'carwash';
    } else if (sc.isSnow) {
      const snowPool = ['snowball', 'snowball', 'gift', 'gift', 'ice', 'ramp', 'trampoline', 'car'];
      type = snowPool[Math.floor(Math.random() * snowPool.length)];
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

  if (type === 'car') {
    state.obstacles.push({
      type: 'car',
      x,
      w: 84,
      h: 40,
      crushed: false,
      crushAnim: 0,
      color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)]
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
    const pal = GIFT_PALETTES[Math.floor(Math.random() * GIFT_PALETTES.length)];
    state.obstacles.push({
      type: 'gift',
      x,
      w: 62,
      h: 56,
      boxColor: pal.box,
      ribbonColor: pal.ribbon,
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
  }

  // Spawn reachable mid-air AND high sky balloons (perfect for Blast Off!)
  if (type !== 'carwash' && Math.random() < 0.85) {
    const count = Math.random() < 0.55 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      state.balloons.push({
        x: x + i * 50 - 15,
        baseY: state.groundY - 145 - Math.random() * 70,
        y: state.groundY - 165,
        r: 22 + Math.random() * 6,
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        phase: Math.random() * Math.PI * 2,
        points: 5,
        isGolden: false,
        popped: false
      });
    }
    if (Math.random() < 0.65) {
      state.balloons.push({
        x: x + 20,
        baseY: Math.max(95, state.groundY - 255 - Math.random() * 55),
        y: Math.max(95, state.groundY - 265),
        r: 27,
        color: '#facc15',
        phase: Math.random() * Math.PI * 2,
        points: 10,
        isGolden: true,
        popped: false
      });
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

export function ensureWorldAhead() {
  while (state.nextSpawnX < state.cameraX + state.W + 450) {
    spawnObstacleAt(state.nextSpawnX);
    state.nextSpawnX += 290 + Math.random() * 145;
  }
  const cutoff = state.cameraX - 500;
  state.obstacles = state.obstacles.filter((o) => o.x > cutoff);
  state.balloons = state.balloons.filter((b) => !b.popped && b.x > cutoff);

  if (getCurrentScene().isSnow) {
    ensureWinterBuddiesAhead();
  }
}

export function seedWorldForCurrentScene() {
  const sc = getCurrentScene();
  // Replace upcoming far-ahead obstacles so switching to Snowy Mountain immediately shows winter fun!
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
