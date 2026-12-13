// ============================================================
// BLOCK 6 NEW INTERACTIVE WORLDS: CONSTRUCTION, FIRE TOWN & FARM
// ============================================================

import { state, truck, getCurrentScene } from './state.js';
import {
  playPopSound,
  playChimeSound,
  playCrushSound,
  playSplashSound,
  playBubbleWashSound,
  playGiftOpenSound,
  playCowMooSound,
  playPigOinkSound,
  playRoosterSound,
  playMeowSound,
  playConstructionBeepSound,
  playSirenSound
} from './audio.js';
import {
  edu,
  EDU_COLORS,
  handleColorHit,
  handleCountingHit,
  recordMissionEvent,
  speak,
  speakVocab
} from './edu.js';
import { parentSettings } from './parent-controls.js';

const HARVEST_ITEMS = [
  { emoji: '🍎', name: 'Red Apples', colorId: 'red', colorHex: '#ef4444' },
  { emoji: '🍌', name: 'Yellow Bananas', colorId: 'yellow', colorHex: '#facc15' },
  { emoji: '🥦', name: 'Green Broccoli', colorId: 'green', colorHex: '#10b981' },
  { emoji: '🎃', name: 'Orange Pumpkins', colorId: 'orange', colorHex: '#f97316' },
  { emoji: '🍇', name: 'Purple Grapes', colorId: 'purple', colorHex: '#a855f7' }
];

const BRICK_COLORS = ['#ef4444', '#f97316', '#facc15', '#3b82f6', '#10b981'];

let worldHooks = {
  spawnParticles: null,
  spawnConfetti: null,
  spawnSoapBubbles: null,
  addStars: null
};

export function registerExtraWorldHooks(hooks) {
  worldHooks = { ...worldHooks, ...hooks };
}

export function createExtraObstacle(type, x) {
  if (type === 'bricktower') {
    const count = 3 + Math.floor(Math.random() * 3); // 3..5 numbered bricks
    return {
      type: 'bricktower',
      x,
      w: 64,
      h: count * 22 + 8,
      bricks: count,
      smashed: false,
      smashAnim: 0
    };
  }
  if (type === 'campfire') {
    return {
      type: 'campfire',
      x,
      w: 76,
      h: 54,
      extinguished: false,
      splashAnim: 0
    };
  }
  if (type === 'hydrant') {
    const col = EDU_COLORS[Math.floor(Math.random() * 4)];
    return {
      type: 'hydrant',
      x,
      w: 52,
      h: 58,
      colorId: col.id,
      colorName: col.name,
      colorHex: col.hex,
      sprayCooldown: 0,
      sprayAnim: 0
    };
  }
  if (type === 'harvest') {
    const item = HARVEST_ITEMS[Math.floor(Math.random() * HARVEST_ITEMS.length)];
    const count = 2 + Math.floor(Math.random() * 4); // 2..5
    return {
      type: 'harvest',
      x,
      w: 74,
      h: 56,
      emoji: item.emoji,
      name: item.name,
      colorId: item.colorId,
      colorHex: item.colorHex,
      count,
      collected: false,
      openAnim: 0
    };
  }
  if (type === 'customfinish') {
    return {
      type: 'customfinish',
      x,
      w: 110,
      h: 155,
      crossed: false,
      celebrateAnim: 0
    };
  }
  return null;
}

export function ensureExtraBuddiesAhead() {
  const sc = getCurrentScene();
  let kinds = null;
  if (sc.isConstruction) kinds = ['craneBuddy', 'diggerBuddy'];
  else if (sc.isFireTown) kinds = ['kitten', 'firepup'];
  else if (sc.isFarm) kinds = ['cow', 'pig', 'rooster'];
  if (!kinds) return;

  if (!Array.isArray(state.extraBuddies)) state.extraBuddies = [];
  if (state.nextExtraBuddyX === undefined) state.nextExtraBuddyX = Math.max(240, truck.x + 150);

  while (state.nextExtraBuddyX < state.cameraX + state.W + 520) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    state.extraBuddies.push({
      kind,
      x: state.nextExtraBuddyX,
      hop: 0,
      hopVel: 0,
      happyTimer: 0,
      phase: Math.random() * Math.PI * 2
    });
    state.nextExtraBuddyX += 340 + Math.random() * 210;
  }

  const cutoff = state.cameraX - 460;
  state.extraBuddies = state.extraBuddies.filter((b) => b.x > cutoff);
}

export function wakeExtraBuddiesOnHonk() {
  if (!Array.isArray(state.extraBuddies)) return;
  state.extraBuddies.forEach((b) => {
    if (Math.abs(b.x - truck.x) < 440) {
      b.hopVel = -240;
      b.happyTimer = 1.2;
    }
  });
}

function triggerBrickTowerSmash(o) {
  if (!o || o.smashed) return;
  o.smashed = true;
  o.smashAnim = 0.01;
  truck.suspVel -= parentSettings.calmMode ? 130 : 210;
  truck.happyTimer = 1.0;
  if (!parentSettings.calmMode) state.screenShake = Math.max(state.screenShake, 7);
  playCrushSound();
  playConstructionBeepSound();

  if (worldHooks.addStars) worldHooks.addStars(15, o.x, state.groundY - 70);
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 48, o.bricks * 5, {
      minAng: -Math.PI * 0.95,
      maxAng: -Math.PI * 0.05,
      minSpd: 130,
      maxSpd: 320,
      minR: 7,
      maxR: 13,
      colors: BRICK_COLORS,
      life: 0.95,
      gravity: 480,
      shape: 'rect'
    });
  }
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 102,
    vy: -65,
    text: o.bricks + ' BRICKS! CRASH! 🧱',
    life: 1.2,
    color: '#fde047'
  });
  handleCountingHit(o.x, state.groundY - 60);
  recordMissionEvent('bricktower');
  speakVocab(o.bricks + ' bricks! Crash!');
}

function triggerCampfireSplash(o) {
  if (!o || o.extinguished) return;
  o.extinguished = true;
  o.splashAnim = 1.0;
  truck.happyTimer = 1.2;
  truck.suspVel -= 140;
  playSplashSound();
  playChimeSound();

  if (worldHooks.addStars) worldHooks.addStars(15, o.x, state.groundY - 68);
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 36, 20, {
      minAng: -Math.PI * 0.9,
      maxAng: -Math.PI * 0.1,
      minSpd: 110,
      maxSpd: 260,
      minR: 5,
      maxR: 10,
      colors: ['#38bdf8', '#7dd3fc', '#bae6fd', '#ffffff'],
      life: 0.85,
      gravity: 340
    });
    worldHooks.spawnParticles(o.x, state.groundY - 45, 4, {
      minAng: -Math.PI * 0.85,
      maxAng: -Math.PI * 0.15,
      minSpd: 120,
      maxSpd: 240,
      minR: 22,
      maxR: 28,
      life: 1.25,
      gravity: 260,
      shape: 'emoji',
      emojis: ['🍡', '💦', '⭐']
    });
  }
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 96,
    vy: -62,
    text: 'SPLASH! FIRE OUT! 💦🍡',
    life: 1.25,
    color: '#bae6fd'
  });
  recordMissionEvent('campfire');
  speakVocab('Splash! Fire out! Marshmallow safe!');
}

function triggerHydrantSpray(o) {
  if (!o || o.sprayCooldown > 0) return;
  o.sprayCooldown = 1.1;
  o.sprayAnim = 1.0;
  truck.mudLevel = 0;
  truck.washTimer = 1.2;
  truck.happyTimer = 1.0;
  playBubbleWashSound();
  if (worldHooks.addStars) worldHooks.addStars(10, o.x, state.groundY - 82);
  if (worldHooks.spawnSoapBubbles) worldHooks.spawnSoapBubbles(o.x, state.groundY - 64, 16);
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 58, 16, {
      minAng: -Math.PI * 0.72,
      maxAng: -Math.PI * 0.28,
      minSpd: 180,
      maxSpd: 340,
      colors: ['#38bdf8', '#bae6fd', o.colorHex, '#ffffff'],
      life: 0.85,
      gravity: 400
    });
  }
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 108,
    vy: -62,
    text: o.colorName.toUpperCase() + ' HYDRANT! 💦',
    life: 1.1,
    color: '#7dd3fc'
  });
  handleColorHit(o.colorId, o.x, state.groundY - 70);
  recordMissionEvent('hydrant');
}

function triggerHarvestCollect(o) {
  if (!o || o.collected) return;
  o.collected = true;
  o.openAnim = 0.01;
  truck.happyTimer = 1.1;
  truck.suspVel -= 140;
  playGiftOpenSound();
  if (worldHooks.addStars) worldHooks.addStars(15, o.x, state.groundY - 68);
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 40, Math.min(6, o.count + 2), {
      minAng: -Math.PI * 0.88,
      maxAng: -Math.PI * 0.12,
      minSpd: 140,
      maxSpd: 290,
      minR: 22,
      maxR: 30,
      life: 1.3,
      gravity: 310,
      shape: 'emoji',
      emojis: [o.emoji, o.emoji, '⭐']
    });
  }
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 98,
    vy: -62,
    text: o.count + ' ' + o.name.toUpperCase() + '! ' + o.emoji,
    life: 1.25,
    color: '#fef08a'
  });
  handleColorHit(o.colorId, o.x, state.groundY - 65);
  handleCountingHit(o.x, state.groundY - 65);
  recordMissionEvent('harvest');
  speakVocab(o.count + ' ' + o.name + '!');
}

function triggerCustomTrackFinish(o) {
  if (!o || o.crossed) return;
  o.crossed = true;
  o.celebrateAnim = 1.0;
  truck.happyTimer = 1.8;
  playGiftOpenSound();
  playChimeSound();
  if (worldHooks.addStars) worldHooks.addStars(40, o.x, state.groundY - 120);
  if (worldHooks.spawnConfetti) worldHooks.spawnConfetti(o.x, state.groundY - 95, 50);
  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 145,
    vy: -55,
    text: 'CUSTOM TRACK FINISHED! 🏆🏁',
    life: 1.8,
    color: '#fef08a'
  });
  speak('Hooray! You drove your custom track, ' + edu.childName + '!', { priority: 'high' });
}

function triggerBuddyCheer(b) {
  b.hopVel = -290;
  b.happyTimer = 1.3;
  if (worldHooks.addStars) worldHooks.addStars(10, b.x, state.groundY - 82);
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(b.x, state.groundY - 60, 14, {
      colors: ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'],
      minSpd: 75,
      maxSpd: 210,
      life: 0.8,
      shape: 'star'
    });
  }

  let label = 'HI FRIEND! 👋';
  let spoken = 'Hi friend!';
  if (b.kind === 'cow') {
    playCowMooSound();
    label = 'MOOO! 🐄';
    spoken = 'Moo! Friendly cow!';
  } else if (b.kind === 'pig') {
    playPigOinkSound();
    label = 'OINK OINK! 🐷';
    spoken = 'Oink oink! Silly pig!';
  } else if (b.kind === 'rooster') {
    playRoosterSound();
    label = 'COCK-A-DOODLE-DOO! 🐓';
    spoken = 'Cock a doodle doo! Rooster!';
  } else if (b.kind === 'kitten') {
    playMeowSound();
    label = 'MEOW! RESCUED! 🐱💕';
    spoken = 'Meow! Kitten rescued!';
  } else if (b.kind === 'firepup') {
    playSirenSound();
    label = 'WOOF! HERO PUP! 🚒';
    spoken = 'Woof! Fire pup!';
  } else if (b.kind === 'craneBuddy') {
    playConstructionBeepSound();
    label = 'BEEP BEEP! BUILD! 🏗️';
    spoken = 'Beep beep! Crane buddy!';
  } else if (b.kind === 'diggerBuddy') {
    playConstructionBeepSound();
    label = 'DIG DIG! 🦺';
    spoken = 'Scoop and dig!';
  }

  state.floatingTexts.push({
    x: b.x,
    y: state.groundY - 98,
    vy: -60,
    text: label,
    life: 1.2,
    color: '#fef08a'
  });
  recordMissionEvent('buddy');
  speak(spoken, { priority: 'low', cooldownMs: 900 });
}

export function updateExtraWorldEntities(dt) {
  const truckHalfW = 54 * truck.scale;

  // Update new world obstacles
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    const dist = Math.abs(truck.x - o.x);

    if (o.type === 'bricktower') {
      if (o.smashed && o.smashAnim < 1) o.smashAnim = Math.min(1, o.smashAnim + dt * 5);
      if (!o.smashed && dist < truckHalfW + o.w * 0.45 && truck.y > state.groundY - o.h - 24) {
        triggerBrickTowerSmash(o);
      }
    } else if (o.type === 'campfire') {
      if (o.splashAnim > 0) o.splashAnim = Math.max(0, o.splashAnim - dt * 2.5);
      if (!o.extinguished && dist < truckHalfW + o.w * 0.48 && truck.y > state.groundY - 82) {
        triggerCampfireSplash(o);
      }
    } else if (o.type === 'hydrant') {
      if (o.sprayCooldown > 0) o.sprayCooldown = Math.max(0, o.sprayCooldown - dt);
      if (o.sprayAnim > 0) o.sprayAnim = Math.max(0, o.sprayAnim - dt * 2);
      if (o.sprayCooldown <= 0 && dist < truckHalfW + o.w * 0.4 && truck.y > state.groundY - 76) {
        triggerHydrantSpray(o);
      }
    } else if (o.type === 'harvest') {
      if (o.collected && o.openAnim < 1) o.openAnim = Math.min(1, o.openAnim + dt * 5);
      if (!o.collected && dist < truckHalfW + o.w * 0.42 && truck.y > state.groundY - 76) {
        triggerHarvestCollect(o);
      }
    } else if (o.type === 'customfinish') {
      if (o.celebrateAnim > 0) o.celebrateAnim = Math.max(0, o.celebrateAnim - dt * 1.4);
      if (!o.crossed && truck.x >= o.x - 16) {
        triggerCustomTrackFinish(o);
      }
    }
  }

  // Update extra roadside buddies hop physics
  if (Array.isArray(state.extraBuddies)) {
    for (let i = 0; i < state.extraBuddies.length; i++) {
      const b = state.extraBuddies[i];
      if (b.happyTimer > 0) b.happyTimer = Math.max(0, b.happyTimer - dt);
      if (b.hop < 0 || b.hopVel !== 0) {
        b.hopVel += 820 * dt;
        b.hop += b.hopVel * dt;
        if (b.hop >= 0) {
          b.hop = 0;
          b.hopVel = 0;
        }
      }
    }
  }
}

export function handleExtraWorldPointer(sx, sy, wx) {
  // 1. Direct tap on interactive extra world obstacles
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (o.type === 'bricktower' && !o.smashed) {
      if (Math.abs(wx - o.x) < 48 && sy > state.groundY - o.h - 24 && sy < state.groundY + 12) {
        triggerBrickTowerSmash(o);
        return true;
      }
    } else if (o.type === 'campfire' && !o.extinguished) {
      if (Math.abs(wx - o.x) < 52 && Math.abs(sy - (state.groundY - 30)) < 48) {
        triggerCampfireSplash(o);
        return true;
      }
    } else if (o.type === 'hydrant') {
      if (Math.abs(wx - o.x) < 42 && Math.abs(sy - (state.groundY - 30)) < 48) {
        triggerHydrantSpray(o);
        return true;
      }
    } else if (o.type === 'harvest' && !o.collected) {
      if (Math.abs(wx - o.x) < 50 && Math.abs(sy - (state.groundY - 30)) < 48) {
        triggerHarvestCollect(o);
        return true;
      }
    }
  }

  // 2. Direct tap on Construction, Fire Town & Farm buddies!
  if (Array.isArray(state.extraBuddies)) {
    for (let i = 0; i < state.extraBuddies.length; i++) {
      const b = state.extraBuddies[i];
      if (Math.abs(wx - b.x) < 48 && Math.abs(sy - (state.groundY - 44)) < 54) {
        triggerBuddyCheer(b);
        return true;
      }
    }
  }
  return false;
}

// ------------------------------------------------------------
// RENDERING: HORIZON SILHOUETTES, BUDDIES & OBSTACLES
// ------------------------------------------------------------
export function drawExtraWorldBackdrop(ctx, now) {
  const sc = getCurrentScene();
  const { W, cameraX, groundY } = state;

  if (sc.isConstruction) {
    // Distant golden steel cranes & building girders
    ctx.save();
    const span = 340;
    const offset = -((cameraX * 0.25) % span);
    for (let x = offset - span; x < W + span; x += span) {
      // Steel crane tower
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 90, groundY - 22);
      ctx.lineTo(x + 90, groundY - 150);
      ctx.lineTo(x + 190, groundY - 150);
      ctx.moveTo(x + 90, groundY - 150);
      ctx.lineTo(x + 56, groundY - 140);
      ctx.stroke();
      // Gently swinging distant crane hook
      const sw = Math.sin(now * 1.8 + x) * 6;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 172, groundY - 150);
      ctx.lineTo(x + 172 + sw, groundY - 116);
      ctx.stroke();

      // Safety cones along roadside
      const cx = x + 230;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 22);
      ctx.lineTo(cx - 10, groundY - 2);
      ctx.lineTo(cx + 10, groundY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 5, groundY - 12, 10, 4);
    }
    ctx.restore();
    return;
  }

  if (sc.isFireTown) {
    // Cute Firehouse & Town Shops along parallax horizon
    ctx.save();
    const span = 360;
    const offset = -((cameraX * 0.28) % span);
    for (let x = offset - span; x < W + span; x += span) {
      // Friendly Red Fire Station
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(x + 50, groundY - 94, 86, 78, 8);
      ctx.fill();
      // Garage bay arch
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.roundRect(x + 68, groundY - 56, 50, 40, [14, 14, 0, 0]);
      ctx.fill();
      // Fire bell tower
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x + 80, groundY - 118, 26, 26);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(x + 93, groundY - 104, 6, 0, Math.PI * 2);
      ctx.fill();

      // Pastel town bakery next door
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(x + 165, groundY - 78, 66, 62, 6);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x + 178, groundY - 64, 16, 16);
      ctx.fillRect(x + 202, groundY - 64, 16, 16);
    }
    ctx.restore();
    return;
  }

  if (sc.isFarm) {
    // Iconic Red Barn + Spinning Windmill + White Wooden Fence!
    ctx.save();
    const span = 380;
    const offset = -((cameraX * 0.26) % span);
    for (let x = offset - span; x < W + span; x += span) {
      // Classic Red Barn
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(x + 56, groundY - 18);
      ctx.lineTo(x + 56, groundY - 76);
      ctx.lineTo(x + 98, groundY - 108);
      ctx.lineTo(x + 140, groundY - 76);
      ctx.lineTo(x + 140, groundY - 18);
      ctx.closePath();
      ctx.fill();
      // White barn door X
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 82, groundY - 56, 32, 36);
      ctx.beginPath();
      ctx.moveTo(x + 82, groundY - 56);
      ctx.lineTo(x + 114, groundY - 20);
      ctx.moveTo(x + 114, groundY - 56);
      ctx.lineTo(x + 82, groundY - 20);
      ctx.stroke();

      // Spinning Farmhouse Windmill
      const wx = x + 225;
      const wy = groundY - 110;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx - 14, groundY - 18);
      ctx.lineTo(wx, wy);
      ctx.lineTo(wx + 14, groundY - 18);
      ctx.stroke();

      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(now * 1.1);
      ctx.fillStyle = '#fef08a';
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI * 0.5);
        ctx.fillRect(-3, 2, 6, 26);
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

export function drawExtraBuddies(ctx, now) {
  if (!Array.isArray(state.extraBuddies) || state.extraBuddies.length === 0) return;
  const sc = getCurrentScene();
  if (!sc.isConstruction && !sc.isFireTown && !sc.isFarm) return;

  for (let i = 0; i < state.extraBuddies.length; i++) {
    const b = state.extraBuddies[i];
    const sx = b.x - state.cameraX;
    if (sx < -100 || sx > state.W + 100) continue;

    const by = state.groundY - 6 + b.hop;
    const bob = Math.sin(now * (b.happyTimer > 0 ? 12 : 3.4) + b.phase) * 3;
    ctx.save();
    ctx.translate(sx, by);

    // Friendly ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 4 - b.hop, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful circular illustrated buddy emblem + custom silhouette
    const bgMap = {
      cow: '#fef9c3',
      pig: '#fbcfe8',
      rooster: '#fed7aa',
      kitten: '#fde68a',
      firepup: '#fecaca',
      craneBuddy: '#fef08a',
      diggerBuddy: '#fed7aa'
    };
    const emojiMap = {
      cow: '🐄',
      pig: '🐷',
      rooster: '🐓',
      kitten: '🐱',
      firepup: '🐶',
      craneBuddy: '🏗️',
      diggerBuddy: '👷'
    };

    // Cute wooden/badge stand
    ctx.fillStyle = bgMap[b.kind] || '#ffffff';
    ctx.strokeStyle = b.happyTimer > 0 ? '#facc15' : '#1e293b';
    ctx.lineWidth = b.happyTimer > 0 ? 4 : 3;
    ctx.beginPath();
    ctx.arc(0, -34 + bob, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emojiMap[b.kind] || '⭐', 0, -32 + bob);

    if (b.kind === 'firepup') {
      // Red mini fire helmet on Fire Pup!
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -56 + bob, 11, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawExtraObstacle(ctx, o, sx, groundY, now) {
  if (o.type === 'bricktower') {
    ctx.save();
    ctx.translate(sx, groundY);
    if (o.smashed) {
      const a = Math.max(0, 1 - o.smashAnim);
      ctx.globalAlpha = a;
      ctx.scale(1 + o.smashAnim * 0.5, 1 - o.smashAnim * 0.75);
    }
    for (let idx = 0; idx < o.bricks; idx++) {
      const bw = 58 - idx * 3;
      const by = -22 - idx * 22;
      ctx.fillStyle = BRICK_COLORS[idx % BRICK_COLORS.length];
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, by, bw, 20, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), 0, by + 10);
    }
    ctx.restore();
    return true;
  }

  if (o.type === 'campfire') {
    ctx.save();
    ctx.translate(sx, groundY);
    // Crossed wooden logs
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-30, -14, 60, 14, 6);
    ctx.fill();
    ctx.stroke();

    if (!o.extinguished) {
      const fl = Math.sin(now * 14) * 4;
      // Silly warm cartoon flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.quadraticCurveTo(-12, -52 + fl, 0, -58 - fl);
      ctx.quadraticCurveTo(16, -50 - fl, 22, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-11, -12);
      ctx.quadraticCurveTo(0, -40 - fl, 11, -12);
      ctx.closePath();
      ctx.fill();

      // Cute roasting marshmallow stick!
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(32, -40);
      ctx.lineTo(10, -28);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(4, -34, 12, 11, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      // Safe bubbly water puddle & happy sparkle!
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, -6, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🍡✨', 0, -26);
    }
    ctx.restore();
    return true;
  }

  if (o.type === 'hydrant') {
    ctx.save();
    ctx.translate(sx, groundY);
    // Colorful fire hydrant
    ctx.fillStyle = o.colorHex;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-16, -46, 32, 46, 8);
    ctx.fill();
    ctx.stroke();
    // Side nozzles
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-24, -34, 10, 10, 3);
    ctx.roundRect(14, -34, 10, 10, 3);
    ctx.fill();
    ctx.stroke();
    // Dome cap
    ctx.fillStyle = o.colorHex;
    ctx.beginPath();
    ctx.arc(0, -46, 15, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    if (o.sprayAnim > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.lineTo(0, -110 - o.sprayAnim * 25);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (o.type === 'harvest') {
    ctx.save();
    ctx.translate(sx, groundY);
    if (o.collected) {
      const a = Math.max(0, 1 - o.openAnim);
      ctx.globalAlpha = a;
      ctx.scale(1 + o.openAnim * 0.35, 1 - o.openAnim * 0.65);
    }
    // Wooden farm crate
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-34, -46, 68, 46, 8);
    ctx.fill();
    ctx.stroke();
    // Color tag strip
    ctx.fillStyle = o.colorHex;
    ctx.fillRect(-30, -28, 60, 12);

    // Emoji produce peeking over top
    ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.emoji, -14, -50);
    ctx.fillText(o.emoji, 14, -50);

    // Bold numeral count badge
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.font = '900 18px ui-rounded, system-ui, sans-serif';
    ctx.strokeText(String(o.count), 0, -21);
    ctx.fillText(String(o.count), 0, -21);
    ctx.restore();
    return true;
  }

  if (o.type === 'customfinish') {
    ctx.save();
    ctx.translate(sx, groundY);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-52, -146, 9, 146);
    ctx.fillRect(43, -146, 9, 146);
    ctx.fillStyle = o.crossed ? '#22c55e' : '#0f172a';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-62, -162, 124, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.crossed ? '🏆 YAY! 🏁' : '🏁 FINISH!', 0, -145);
    ctx.restore();
    return true;
  }

  return false;
}
