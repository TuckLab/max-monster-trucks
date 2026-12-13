// ============================================================
// TRUCK ACTIONS & PHYSICS / WORLD SIMULATION
// ============================================================

import { HORN_STYLES, TRAIL_STYLES } from './config.js';
import { state, truck, customTruck, input, getCurrentScene } from './state.js';
import {
  ensureAudio,
  playEngineRev,
  playBlastOffSound,
  playJumpSound,
  playBoingSound,
  playHonkSound,
  playCrushSound,
  playPopSound,
  playSplashSound,
  playBubbleWashSound,
  playIceSlideSound,
  playSleighBellsSound,
  playUfoSound,
  playCosmicBounceSound,
  playDinoRoarSound
} from './audio.js';
import {
  addStars,
  spawnParticles,
  spawnConfetti,
  spawnSoapBubbles,
  openGiftBox,
  spawnObstacleAt,
  ensureWorldAhead,
  summonSantaSleigh,
  summonUfo,
  spawnComet,
  getBalloonSkyBounds
} from './world.js';
import {
  pickBalloonEduProps,
  handleColorHit,
  handleCountingHit,
  handleLetterPop,
  handleShapePop,
  recordMissionEvent,
  speakVocab,
  tickEduIdle
} from './edu.js';
import {
  parentSettings,
  tickSessionTimer,
  isTruckSleeping
} from './parent-controls.js';
import {
  updateLearningToys,
  tryAdvanceNearbyCrane
} from './learning-toys.js';
import { recordRewardEvent } from './rewards.js';
import { familyModes, tickPassPlayTurn } from './family-modes.js';
import { stuntState, updateStuntRun } from './stunt-mode.js';
import { updateExtraWorldEntities, wakeExtraBuddiesOnHonk } from './extra-worlds.js';

export function triggerDriveBurst() {
  if (isTruckSleeping()) return;
  if (tryAdvanceNearbyCrane()) return;
  ensureAudio();
  const sc = getCurrentScene();
  truck.reversePulse = 0;
  truck.drivePulse = 0.55;
  const burstSpeed = parentSettings.calmMode ? 260 : 340;
  truck.vx = Math.max(truck.vx, burstSpeed);
  truck.suspVel -= parentSettings.calmMode ? 85 : 120;
  playEngineRev(false);
  spawnParticles(truck.x - 52 * truck.scale, truck.y - 10, 6, {
    minAng: Math.PI * 0.7,
    maxAng: Math.PI * 1.15,
    minSpd: 70,
    maxSpd: 160,
    colors:
      sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] :
      sc.isSpace ? ['#c4b5fd', '#a78bfa', '#38bdf8'] :
      ['#d97706', '#92400e', '#fde68a'],
    life: 0.5,
    gravity: sc.isSpace ? 120 : 300
  });
}

export function triggerReverseBurst() {
  if (isTruckSleeping()) return;
  ensureAudio();
  const sc = getCurrentScene();
  truck.drivePulse = 0;
  truck.turboTimer = 0;
  truck.iceSlideTimer = 0;
  truck.reversePulse = 0.45;
  truck.vx = Math.min(truck.vx, parentSettings.calmMode ? -190 : -240);
  truck.suspVel -= parentSettings.calmMode ? 75 : 100;
  playEngineRev(false);
  speakVocab('Back up!');
  spawnParticles(truck.x + 48 * truck.scale, truck.y - 10, 5, {
    minAng: -Math.PI * 0.15,
    maxAng: Math.PI * 0.3,
    minSpd: 60,
    maxSpd: 140,
    colors:
      sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] :
      sc.isSpace ? ['#c4b5fd', '#a78bfa', '#38bdf8'] :
      ['#d97706', '#92400e', '#fde68a'],
    life: 0.45,
    gravity: sc.isSpace ? 120 : 300
  });
}

export function triggerJump(mega, isTrampoline = false, isCosmic = false) {
  if (isTruckSleeping()) return;
  ensureAudio();
  const sc = getCurrentScene();
  // Low-gravity Space Moon gets gentler impulse so arcs soar smoothly in slow-mo!
  const gravFactor = sc.isSpace ? 0.72 : 1.0;
  const calmBoost = parentSettings.calmMode ? 0.88 : (parentSettings.agePreset === 'bigkid' ? 1.06 : 1.0);
  const spinScale = parentSettings.calmMode ? 0.55 : (parentSettings.agePreset === 'bigkid' ? 1.18 : 1.0);
  const baseBoost = isCosmic ? 660 : (isTrampoline ? 760 : (mega ? 650 : 540));
  truck.vy = -baseBoost * gravFactor * calmBoost;
  truck.onGround = false;
  const jumpVx = isTrampoline || isCosmic ? 350 : (mega ? 390 : 250);
  truck.vx = Math.max(truck.vx, parentSettings.calmMode ? jumpVx * 0.75 : jumpVx);
  truck.angVel = (isTrampoline ? -6.8 : (mega ? -5.8 : -4.8)) * (sc.isSpace ? 0.7 : 1) * spinScale;
  truck.happyTimer = isTrampoline || isCosmic ? 1.5 : 1.1;

  if (isCosmic) {
    playCosmicBounceSound();
  } else if (isTrampoline) {
    playBoingSound();
  } else {
    playJumpSound();
  }

  recordMissionEvent('jump');
  speakVocab(isTrampoline ? 'Boing! Up high!' : 'Jump up!');

  spawnParticles(truck.x, state.groundY - 8, isTrampoline || isCosmic ? 20 : 14, {
    minAng: -Math.PI,
    maxAng: 0,
    minSpd: 90,
    maxSpd: 280,
    colors:
      isCosmic ? ['#22d3ee', '#a855f7', '#fef08a', '#ffffff'] :
      isTrampoline ? ['#c084fc', '#38bdf8', '#facc15', '#ffffff'] :
      ['#38bdf8', '#facc15', '#ffffff'],
    life: 0.65,
    gravity: sc.isSpace ? 110 : 260,
    shape: 'star'
  });
}

export function triggerBlastOff() {
  if (isTruckSleeping()) return;
  ensureAudio();
  const sc = getCurrentScene();
  const calmScale = parentSettings.calmMode ? 0.85 : (parentSettings.agePreset === 'bigkid' ? 1.05 : 1.0);
  const spinScale = parentSettings.calmMode ? 0.52 : (parentSettings.agePreset === 'bigkid' ? 1.2 : 1.0);
  truck.vy = (sc.isSpace ? -590 : -820) * calmScale;
  truck.onGround = false;
  truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 260 : 340);
  truck.angVel = (sc.isSpace ? -5.4 : -7.8) * spinScale;
  truck.blastTimer = 0.85;
  truck.happyTimer = 1.6;
  if (!parentSettings.calmMode) {
    state.screenShake = 8;
  }
  playBlastOffSound();
  recordMissionEvent('jump');
  recordRewardEvent('blast', 1);
  speakVocab('Blast off!');

  state.floatingTexts.push({
    x: truck.x,
    y: truck.y - 100 * truck.scale,
    vy: -75,
    text: sc.isSpace ? 'TO THE STARS! 🚀🪐' : 'BLAST OFF! 🚀',
    life: 1.1,
    color: '#f472b6'
  });

  spawnParticles(truck.x, truck.y - 8, 24, {
    minAng: Math.PI * 0.1,
    maxAng: Math.PI * 0.9,
    minSpd: 140,
    maxSpd: 360,
    minR: 6,
    maxR: 14,
    colors: ['#fef08a', '#fb923c', '#f472b6', '#a855f7', '#38bdf8'],
    life: 0.75,
    gravity: sc.isSpace ? 80 : 160,
    shape: 'star'
  });
}

export function triggerHonk() {
  if (isTruckSleeping()) return;
  ensureAudio();
  const sc = getCurrentScene();
  const hornDef = HORN_STYLES.find((h) => h.id === customTruck.horn) || HORN_STYLES[0];
  truck.honkTimer = 0.55;
  truck.headlightFlash = 0.65;
  truck.suspVel -= parentSettings.calmMode ? 130 : 190;
  truck.happyTimer = 0.8;
  playHonkSound(state.truckIndex, hornDef.id);
  recordRewardEvent('honk', 1);

  // Honking wakes up nearby world buddies in Winter, Space, and Jungle!
  if (sc.isSnow) {
    state.winterBuddies.forEach((b) => {
      if (Math.abs(b.x - truck.x) < 420) {
        b.hopVel = -240;
        b.happyTimer = 1.1;
      }
    });
    if (!state.santaSleigh.active && Math.random() < 0.45) {
      summonSantaSleigh();
    }
  } else if (sc.isSpace) {
    state.spaceBuddies.forEach((b) => {
      if (Math.abs(b.x - truck.x) < 440) {
        b.hopVel = -230;
        b.happyTimer = 1.2;
      }
    });
    if (!state.ufo.active && Math.random() < 0.45) {
      summonUfo();
    }
  } else if (sc.isJungle) {
    state.jungleDinos.forEach((d) => {
      if (Math.abs(d.x - truck.x) < 440) {
        d.hopVel = -240;
        d.happyTimer = 1.2;
      }
    });
  } else if (sc.isConstruction || sc.isFireTown || sc.isFarm) {
    wakeExtraBuddiesOnHonk();
  }

  state.floatingTexts.push({
    x: truck.x + 52 * truck.scale,
    y: truck.y - 82 * truck.scale,
    vy: -65,
    text: hornDef.callout,
    life: 0.9,
    color: hornDef.color
  });
  spawnParticles(truck.x + 48 * truck.scale, truck.y - 60 * truck.scale, 10, {
    minAng: -Math.PI * 0.6,
    maxAng: Math.PI * 0.15,
    minSpd: 90,
    maxSpd: 220,
    colors: ['#facc15', '#fb923c', '#ffffff'],
    life: 0.6,
    gravity: 60,
    shape: 'star'
  });
}

export function triggerTurbo() {
  if (isTruckSleeping()) return;
  ensureAudio();
  truck.reversePulse = 0;
  truck.turboTimer = 1.45;
  truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 420 : 560);
  truck.suspVel -= parentSettings.calmMode ? 110 : 160;
  truck.happyTimer = 1.3;
  if (!parentSettings.calmMode) {
    state.screenShake = 6;
  }
  playEngineRev(true);
  speakVocab('Go fast!');
  spawnConfetti(truck.x - 40 * truck.scale, truck.y - 50 * truck.scale, 16);
}

export function triggerSmashDrop() {
  if (isTruckSleeping()) return;
  ensureAudio();
  const sc = getCurrentScene();
  const dropX = truck.x + 175;
  let dropType = 'car';
  if (parentSettings.agePreset === 'toddler') {
    // Little Toddler "Surprise!" button favors mystery gifts and bouncy toys
    dropType = Math.random() < 0.7 ? 'gift' : (Math.random() < 0.5 ? 'trampoline' : 'car');
  } else if (sc.isSnow) {
    dropType = Math.random() < 0.5 ? 'gift' : 'snowball';
  } else if (sc.isSpace) {
    dropType = Math.random() < 0.45 ? 'gift' : 'meteor';
  } else if (sc.isJungle) {
    dropType = Math.random() < 0.45 ? 'gift' : 'boulder';
  } else if (sc.isConstruction) {
    dropType = Math.random() < 0.35 ? 'gift' : 'bricktower';
  } else if (sc.isFireTown) {
    dropType = Math.random() < 0.5 ? 'campfire' : 'hydrant';
  } else if (sc.isFarm) {
    dropType = Math.random() < 0.35 ? 'gift' : 'harvest';
  } else if (Math.random() < 0.28) {
    dropType = 'gift';
  }

  spawnObstacleAt(dropX, dropType);
  const eduProps = pickBalloonEduProps(true);
  const { minY, maxY } = getBalloonSkyBounds();
  const balloonY = minY + (maxY - minY) * 0.55;
  state.balloons.push({
    x: dropX,
    baseY: balloonY,
    y: balloonY,
    r: 25,
    color: eduProps.colorHex,
    colorId: eduProps.colorId,
    letter: eduProps.letter,
    shapeId: eduProps.shapeId,
    phase: Math.random() * Math.PI * 2,
    points: 5,
    isGolden: false,
    popped: false
  });
  truck.reversePulse = 0;
  truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 260 : 360);
  truck.drivePulse = 0.6;
  playPopSound(1);
  spawnParticles(dropX, state.groundY - 30, 12, {
    minAng: -Math.PI,
    maxAng: 0,
    minSpd: 80,
    maxSpd: 200,
    colors: ['#c084fc', '#facc15', '#ffffff'],
    life: 0.55,
    gravity: sc.isSpace ? 110 : 220,
    shape: 'star'
  });
}

export function update(dt) {
  const now = performance.now() / 1000;
  const sc = getCurrentScene();
  const worldGravity = sc.gravity || 1280;
  const sleeping = isTruckSleeping();

  tickSessionTimer(dt, state.modalOpen || !state.interacted);
  tickPassPlayTurn(dt, state.modalOpen || !state.interacted || sleeping || stuntState.status === 'running');

  if (!state.modalOpen && !sleeping) {
    tickEduIdle(dt);
  }

  // Horizontal drive (gently coasts to rest if truck is sleeping!)
  if (sleeping) {
    input.holdingGo = false;
    input.holdingReverse = false;
    input.holdingRight = false;
    input.holdingLeft = false;
    truck.drivePulse = 0;
    truck.reversePulse = 0;
    truck.turboTimer = 0;
    truck.iceSlideTimer = 0;
    truck.vx *= Math.pow(0.08, dt);
    if (Math.abs(truck.vx) < 4) truck.vx = 0;
  } else if (input.holdingGo || input.holdingRight) {
    truck.reversePulse = 0;
    truck.vx += (parentSettings.calmMode ? 520 : 720) * dt;
  } else if (input.holdingReverse || input.holdingLeft) {
    truck.drivePulse = 0;
    truck.vx -= (parentSettings.calmMode ? 480 : 680) * dt;
  } else if (truck.drivePulse > 0) {
    truck.drivePulse -= dt;
    truck.vx += (parentSettings.calmMode ? 220 : 320) * dt;
  } else if (truck.reversePulse > 0) {
    truck.reversePulse -= dt;
    truck.vx -= (parentSettings.calmMode ? 190 : 260) * dt;
  } else if (familyModes.coopMode && familyModes.coopAutoCruise && !state.modalOpen) {
    const cruiseTarget = parentSettings.calmMode ? 200 : 255;
    truck.vx += (cruiseTarget - truck.vx) * Math.min(1, dt * 4.5);
  }

  if (truck.turboTimer > 0) {
    truck.turboTimer -= dt;
    truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 400 : 540);
    const trailDef = TRAIL_STYLES.find((t) => t.id === customTruck.trail) || TRAIL_STYLES[0];
    if (trailDef.id === 'bubbles') {
      spawnSoapBubbles(truck.x - 58 * truck.scale, truck.y - 46 * truck.scale, 2);
    } else {
      spawnParticles(truck.x - 58 * truck.scale, truck.y - 46 * truck.scale, 2, {
        minAng: Math.PI * 0.85,
        maxAng: Math.PI * 1.15,
        minSpd: 140,
        maxSpd: 260,
        minR: 6,
        maxR: 13,
        colors: trailDef.colors || customTruck.flameColors,
        life: 0.36,
        gravity: -40,
        shape: trailDef.shape || 'circle'
      });
    }
  }

  if (truck.iceSlideTimer > 0) {
    truck.iceSlideTimer -= dt;
    truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 360 : 500);
    if (truck.onGround && Math.random() < 0.6) {
      spawnParticles(truck.x - 20 * truck.scale, state.groundY - 4, 2, {
        minAng: -Math.PI * 0.9,
        maxAng: -Math.PI * 0.3,
        minSpd: 60,
        maxSpd: 150,
        minR: 3,
        maxR: 7,
        colors: ['#e0f2fe', '#7dd3fc', '#ffffff'],
        life: 0.45,
        gravity: 260,
        shape: 'star'
      });
    }
  }

  if (truck.blastTimer > 0) {
    truck.blastTimer -= dt;
    spawnParticles(truck.x, truck.y - 12 * truck.scale, 3, {
      minAng: Math.PI * 0.3,
      maxAng: Math.PI * 0.7,
      minSpd: 140,
      maxSpd: 280,
      minR: 6,
      maxR: 13,
      colors: ['#fef08a', '#fb923c', '#f472b6', '#38bdf8', '#a855f7'],
      life: 0.38,
      gravity: 120
    });
  }

  if (truck.washTimer > 0) {
    truck.washTimer -= dt;
    if (Math.random() < 0.45) {
      spawnSoapBubbles(truck.x, truck.y - 46 * truck.scale, 1);
    }
  }

  // Friction & speed clamp
  const calmSpdCap = parentSettings.calmMode ? 310 : 420;
  const calmTurboCap = parentSettings.calmMode ? 440 : 640;
  const maxSpd = truck.turboTimer > 0 ? calmTurboCap : (truck.iceSlideTimer > 0 ? (parentSettings.calmMode ? 400 : 580) : calmSpdCap);
  if (truck.vx > maxSpd) truck.vx = maxSpd;
  if (truck.vx < -280) truck.vx = -280;

  if (
    !sleeping &&
    !input.holdingGo &&
    !input.holdingReverse &&
    !input.holdingRight &&
    !input.holdingLeft &&
    truck.drivePulse <= 0 &&
    truck.reversePulse <= 0 &&
    truck.turboTimer <= 0 &&
    truck.iceSlideTimer <= 0 &&
    !(familyModes.coopMode && familyModes.coopAutoCruise)
  ) {
    const drag = sc.isSnow ? 0.34 : (sc.isSpace ? 0.4 : 0.18);
    truck.vx *= Math.pow(drag, dt);
    if (Math.abs(truck.vx) < 4) truck.vx = 0;
  }

  truck.x += truck.vx * dt;
  if (truck.x < 90) {
    truck.x = 90;
    truck.vx = Math.max(0, truck.vx);
  }

  // Wheel spin
  truck.wheelRot += (truck.vx * dt) / (26 * truck.scale);

  // Ground puffs when driving fast
  if (truck.onGround && Math.abs(truck.vx) > 120 && Math.random() < 0.35) {
    spawnParticles(truck.x - 36 * truck.scale * Math.sign(truck.vx || 1), state.groundY - 4, 1, {
      minAng: -Math.PI * 0.85,
      maxAng: -Math.PI * 0.25,
      minSpd: 40,
      maxSpd: 110,
      minR: 3,
      maxR: 7,
      colors:
        sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] :
        sc.isSpace ? ['#c4b5fd', '#94a3b8', '#38bdf8'] :
        ['#b45309', '#d97706', '#fde68a'],
      life: 0.42,
      gravity: sc.isSpace ? 130 : 340
    });
  }

  // Vertical gravity & landing (low-gravity floaty jumps in Space Moon!)
  if (!truck.onGround) {
    truck.vy += worldGravity * dt;
    truck.y += truck.vy * dt;
    truck.angle += truck.angVel * dt;

    // Gentle ceiling cushion in low-gravity space so the truck stays happily in frame!
    const minY = 92;
    if (truck.y < minY) {
      truck.y = minY;
      if (truck.vy < 0) truck.vy *= -0.25;
    }

    if (truck.y >= state.groundY) {
      truck.y = state.groundY;
      const impact = Math.min(1, Math.abs(truck.vy) / 600);
      truck.vy = 0;
      truck.onGround = true;
      truck.angVel = 0;
      truck.angle = 0;
      truck.suspVel += 260 * impact;
      if (!parentSettings.calmMode) {
        state.screenShake = Math.max(state.screenShake, 5 * impact);
      }
      if (impact > 0.35) {
        playCrushSound();
        spawnParticles(truck.x, state.groundY - 4, 10, {
          minAng: -Math.PI,
          maxAng: 0,
          minSpd: 60,
          maxSpd: 180,
          colors:
            sc.isSnow ? ['#ffffff', '#bae6fd', '#facc15'] :
            sc.isSpace ? ['#c4b5fd', '#38bdf8', '#fef08a'] :
            ['#d97706', '#facc15', '#ffffff'],
          life: 0.45,
          gravity: sc.isSpace ? 140 : 320
        });
      }
    }
  } else {
    truck.y = state.groundY;
    const targetTilt = Math.max(-0.14, Math.min(0.1, -truck.vx * 0.00022));
    truck.angle += (targetTilt - truck.angle) * Math.min(1, dt * 10);
  }

  // Bouncy coil suspension physics
  const suspK = 140;
  const suspDamp = 9;
  const suspAcc = -suspK * truck.suspBounce - suspDamp * truck.suspVel;
  truck.suspVel += suspAcc * dt;
  truck.suspBounce += truck.suspVel * dt;
  if (truck.onGround && Math.abs(truck.vx) > 25) {
    truck.suspBounce += Math.sin(now * 28) * 0.4;
  }

  // Timers
  if (truck.honkTimer > 0) truck.honkTimer -= dt;
  if (truck.headlightFlash > 0) truck.headlightFlash -= dt;
  if (truck.happyTimer > 0) truck.happyTimer -= dt;
  if (state.sunSpin > 0) state.sunSpin = Math.max(0, state.sunSpin - dt * 1.4);
  if (parentSettings.calmMode || sleeping) {
    state.screenShake = 0;
  } else if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 22);
  }

  // Eye blinking
  truck.blinkTimer -= dt;
  if (truck.blinkTimer <= 0) {
    if (truck.isBlinking) {
      truck.isBlinking = false;
      truck.blinkTimer = 2.0 + Math.random() * 2.5;
    } else {
      truck.isBlinking = true;
      truck.blinkTimer = 0.14;
    }
  }

  // Camera smoothly leads ahead of the truck
  const desiredCam = Math.max(0, truck.x - state.W * 0.32);
  state.cameraX += (desiredCam - state.cameraX) * Math.min(1, dt * 7);

  ensureWorldAhead();

  // Collisions with obstacles & toys
  const truckHalfW = 52 * truck.scale;
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (o.usedCooldown > 0) o.usedCooldown -= dt;
    if (o.splashCooldown > 0) o.splashCooldown -= dt;
    if (o.slideCooldown > 0) o.slideCooldown -= dt;
    if (o.bounceAnim > 0) o.bounceAnim = Math.max(0, o.bounceAnim - dt * 3.5);
    if (o.pulseAnim > 0) o.pulseAnim = Math.max(0, o.pulseAnim - dt * 2.5);
    if (o.type === 'carwash') {
      o.spinPhase = (o.spinPhase || 0) + dt * 6;
    }

    const dist = Math.abs(truck.x - o.x);

    if (o.type === 'car') {
      if (o.crushed && o.crushAnim < 1) {
        o.crushAnim = Math.min(1, o.crushAnim + dt * 7);
      }
      if (!o.crushed && dist < truckHalfW + o.w * 0.35 && truck.y > state.groundY - 58) {
        o.crushed = true;
        truck.suspVel -= 200;
        truck.happyTimer = 0.9;
        state.screenShake = 7;
        playCrushSound();
        addStars(10, o.x, state.groundY - 55);
        spawnParticles(o.x, state.groundY - 22, 16, {
          minAng: -Math.PI,
          maxAng: 0,
          minSpd: 110,
          maxSpd: 290,
          colors: [o.color, '#facc15', '#ffffff', '#94a3b8'],
          life: 0.75,
          gravity: 420,
          shape: 'rect'
        });
        handleColorHit(o.colorId, o.x, state.groundY - 52);
        handleCountingHit(o.x, state.groundY - 52);
        recordMissionEvent('car');
        speakVocab('Smash!');
      }
    } else if (o.type === 'snowball') {
      if (o.crushed && o.crushAnim < 1) {
        o.crushAnim = Math.min(1, o.crushAnim + dt * 6);
      }
      if (!o.crushed && dist < truckHalfW + o.w * 0.4 && truck.y > state.groundY - 70) {
        o.crushed = true;
        truck.suspVel -= 170;
        truck.happyTimer = 1.0;
        state.screenShake = 6;
        playSplashSound();
        addStars(10, o.x, state.groundY - 62);
        spawnParticles(o.x, state.groundY - 30, 26, {
          minAng: -Math.PI,
          maxAng: 0.15,
          minSpd: 100,
          maxSpd: 310,
          minR: 5,
          maxR: 13,
          colors: ['#ffffff', '#e0f2fe', '#bae6fd'],
          life: 0.85,
          gravity: 260,
          shape: 'circle'
        });
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 88,
          vy: -65,
          text: 'POOF! ⛄',
          life: 1.0,
          color: '#e0f2fe'
        });
        handleCountingHit(o.x, state.groundY - 62);
        recordMissionEvent('snowball');
        speakVocab('Snowball poof!');
      }
    } else if (o.type === 'meteor') {
      if (o.crushed && o.crushAnim < 1) {
        o.crushAnim = Math.min(1, o.crushAnim + dt * 6);
      }
      if (!o.crushed && dist < truckHalfW + o.w * 0.4 && truck.y > state.groundY - 68) {
        o.crushed = true;
        truck.suspVel -= 190;
        truck.happyTimer = 1.1;
        state.screenShake = 7;
        playCrushSound();
        addStars(10, o.x, state.groundY - 62);
        spawnParticles(o.x, state.groundY - 28, 24, {
          minAng: -Math.PI,
          maxAng: 0.1,
          minSpd: 90,
          maxSpd: 290,
          minR: 5,
          maxR: 12,
          colors: [o.color, '#fef08a', '#38bdf8', '#ffffff'],
          life: 0.9,
          gravity: 150,
          shape: 'star'
        });
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 88,
          vy: -62,
          text: 'STARDUST! ✨',
          life: 1.05,
          color: '#f5d0fe'
        });
        handleCountingHit(o.x, state.groundY - 62);
        recordMissionEvent('meteor');
        speakVocab('Stardust!');
      }
    } else if (o.type === 'boulder') {
      if (o.crushed && o.crushAnim < 1) {
        o.crushAnim = Math.min(1, o.crushAnim + dt * 6.5);
      }
      if (!o.crushed && dist < truckHalfW + o.w * 0.4 && truck.y > state.groundY - 66) {
        o.crushed = true;
        truck.suspVel -= 200;
        truck.happyTimer = 1.0;
        state.screenShake = 7;
        playCrushSound();
        addStars(10, o.x, state.groundY - 58);
        spawnParticles(o.x, state.groundY - 26, 20, {
          minAng: -Math.PI,
          maxAng: 0,
          minSpd: 100,
          maxSpd: 280,
          minR: 5,
          maxR: 11,
          colors: ['#94a3b8', '#64748b', '#4ade80', '#facc15'],
          life: 0.78,
          gravity: 390,
          shape: 'rect'
        });
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 86,
          vy: -62,
          text: 'CRUNCH! 🪨',
          life: 1.0,
          color: '#bbf7d0'
        });
        handleCountingHit(o.x, state.groundY - 58);
        recordMissionEvent('boulder');
        speakVocab('Big crunch!');
      }
    } else if (o.type === 'crater') {
      if (o.usedCooldown <= 0 && dist < 58 && truck.y > state.groundY - 38) {
        o.usedCooldown = 0.85;
        o.pulseAnim = 1.0;
        triggerJump(true, false, true);
        addStars(10, o.x, state.groundY - 72);
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 100,
          vy: -68,
          text: 'MOON BOUNCE! 🌙',
          life: 1.15,
          color: '#67e8f9'
        });
        recordMissionEvent('crater');
      }
    } else if (o.type === 'ramp') {
      if (o.usedCooldown <= 0 && dist < 44 && truck.onGround && truck.vx > 90) {
        o.usedCooldown = 0.8;
        triggerJump(true);
        addStars(5, o.x, state.groundY - 60);
      }
    } else if (o.type === 'trampoline') {
      if (o.usedCooldown <= 0 && dist < 56 && truck.y > state.groundY - 40) {
        o.usedCooldown = 0.7;
        o.bounceAnim = 1.0;
        triggerJump(true, true);
        addStars(10, o.x, state.groundY - 75);
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 102,
          vy: -70,
          text: sc.isJungle ? 'BOINGY SHROOM! 🍄' : 'BOING! 🤸',
          life: 1.05,
          color: '#e879f9'
        });
      }
    } else if (o.type === 'gift') {
      if (o.opened && o.openAnim < 1) {
        o.openAnim = Math.min(1, o.openAnim + dt * 5);
      }
      if (!o.opened && dist < truckHalfW + o.w * 0.42 && truck.y > state.groundY - 75) {
        truck.suspVel -= 180;
        truck.happyTimer = 1.2;
        state.screenShake = 6;
        openGiftBox(o);
      }
    } else if (o.type === 'mud') {
      if (o.splashCooldown <= 0 && dist < o.w * 0.45 && truck.onGround && Math.abs(truck.vx) > 50) {
        o.splashCooldown = 0.34;
        const wasClean = truck.mudLevel < 0.1;
        truck.mudLevel = Math.min(1, truck.mudLevel + 0.35);
        playSplashSound();
        truck.suspVel -= 95;
        spawnParticles(truck.x, state.groundY - 6, 16, {
          minAng: -Math.PI * 0.95,
          maxAng: -Math.PI * 0.05,
          minSpd: 100,
          maxSpd: 280,
          minR: 4,
          maxR: 9,
          colors: ['#78350f', '#92400e', '#451a03', '#b45309'],
          life: 0.65,
          gravity: 480
        });
        if (wasClean) {
          state.floatingTexts.push({
            x: truck.x,
            y: truck.y - 105 * truck.scale,
            vy: -60,
            text: 'MUDDY! 🤎',
            life: 1.0,
            color: '#fde68a'
          });
          speakVocab('Muddy splash!');
        }
      }
    } else if (o.type === 'carwash') {
      if (o.usedCooldown <= 0 && dist < o.w * 0.44 && truck.y > state.groundY - 90) {
        o.usedCooldown = 1.4;
        const wasMuddy = truck.mudLevel > 0.05;
        truck.mudLevel = 0;
        truck.washTimer = 1.7;
        truck.happyTimer = 1.5;
        truck.suspVel -= 150;
        playBubbleWashSound();
        spawnSoapBubbles(truck.x, truck.y - 50 * truck.scale, 28);
        spawnParticles(o.x, state.groundY - 75, 16, {
          colors: ['#fef08a', '#38bdf8', '#f472b6', '#ffffff'],
          minSpd: 90,
          maxSpd: 240,
          life: 0.85,
          gravity: 90,
          shape: 'star'
        });
        addStars(wasMuddy ? 15 : 10, o.x, state.groundY - 95);
        state.floatingTexts.push({
          x: o.x,
          y: state.groundY - 128,
          vy: -60,
          text:
            sc.isJungle
              ? (wasMuddy ? 'WATERFALL CLEAN! 🌊✨' : 'WATERFALL SPLASH! 🌊🫧')
              : sc.isFarm
                ? (wasMuddy ? 'TRACTOR CLEAN! 🚜✨' : 'TRACTOR WASH! 🚜🫧')
                : (wasMuddy ? 'SQUEAKY CLEAN! ✨🫧' : 'BUBBLE WASH! 🫧✨'),
          life: 1.3,
          color: '#bae6fd'
        });
        recordMissionEvent('carwash');
        speakVocab('Squeaky clean!');
      }
    } else if (o.type === 'ice') {
      if (o.slideCooldown <= 0 && dist < o.w * 0.45 && truck.onGround && Math.abs(truck.vx) > 50) {
        o.slideCooldown = 0.9;
        truck.iceSlideTimer = 1.0;
        truck.vx = Math.max(truck.vx, 520);
        truck.happyTimer = 1.1;
        playIceSlideSound();
        addStars(5, o.x, state.groundY - 58);
        state.floatingTexts.push({
          x: truck.x,
          y: truck.y - 102 * truck.scale,
          vy: -62,
          text: 'WHEEE! ❄️',
          life: 1.0,
          color: '#7dd3fc'
        });
        speakVocab('Slippery ice goes fast!');
      }
    }
  }

  // Update Montessori learning set-pieces (Cargo Cranes, Shape Bridges, Phonics Crates, Patterns)
  updateLearningToys(dt);

  // Update Block 6 new world obstacles, buddies & custom track finish arch
  updateExtraWorldEntities(dt);

  // Update active Beat-Your-Own-Ghost Stunt Run (when opt-in stunt run is active!)
  if (!state.modalOpen && !sleeping) {
    updateStuntRun(dt);
  }

  // Update balloons & truck-to-balloon pop!
  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    if (b.popped) continue;
    b.y = b.baseY + Math.sin(now * 2.4 + b.phase) * 14;
    const dx = truck.x - b.x;
    const dy = (truck.y - 52 * truck.scale) - b.y;
    if (dx * dx + dy * dy < (b.r + 68 * truck.scale) * (b.r + 68 * truck.scale)) {
      b.popped = true;
      playPopSound(Math.floor(Math.random() * 4));
      spawnParticles(b.x, b.y, b.isGolden ? 24 : 16, {
        colors: [b.color, '#ffffff', '#facc15', '#f472b6'],
        minSpd: 90,
        maxSpd: 280,
        life: 0.75,
        gravity: sc.isSpace ? 90 : 160,
        shape: 'star'
      });
      addStars(b.points || 5, b.x, b.y);
      handleColorHit(b.colorId, b.x, b.y);
      handleCountingHit(b.x, b.y);
      handleLetterPop(b.letter, b.x, b.y);
      handleShapePop(b.shapeId, b.x, b.y);
      recordMissionEvent('balloon');
    }
  }

  // Update clouds
  for (let i = 0; i < state.clouds.length; i++) {
    const c = state.clouds[i];
    c.x += c.speed * dt;
    if (c.puff > 0) c.puff = Math.max(0, c.puff - dt * 2.5);
  }

  // Winter-specific updates
  if (sc.isSnow) {
    for (let i = 0; i < state.snowflakes.length; i++) {
      const sf = state.snowflakes[i];
      sf.y += sf.vy * dt;
      sf.x += (sf.drift + Math.sin(now * 2 + sf.phase) * 18) * dt;
      if (sf.y > state.groundY + 12) {
        sf.y = -8;
        sf.x = Math.random() * (state.W + 100);
      }
      if (sf.x < -20) sf.x = state.W + 20;
      if (sf.x > state.W + 30) sf.x = -15;
    }

    for (let i = 0; i < state.winterBuddies.length; i++) {
      const b = state.winterBuddies[i];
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

    const s = state.santaSleigh;
    if (s.tapCooldown > 0) s.tapCooldown -= dt;
    if (s.active) {
      s.x += (s.vx + Math.max(0, truck.vx * 0.45)) * dt;
      s.y = Math.max(78, state.H * 0.19) + Math.sin(now * 3.1) * 16;
      if (Math.random() < 0.35) {
        spawnParticles(s.x - 40, s.y + 8, 1, {
          minSpd: 10,
          maxSpd: 45,
          minR: 3,
          maxR: 6,
          colors: ['#fef08a', '#facc15', '#ffffff'],
          life: 0.65,
          gravity: 30,
          shape: 'star'
        });
      }
      if (s.x > state.cameraX + state.W + 240) {
        s.active = false;
        s.cooldown = 12 + Math.random() * 8;
      }
    } else {
      s.cooldown -= dt;
      if (s.cooldown <= 0) {
        summonSantaSleigh();
        playSleighBellsSound();
      }
    }
  }

  // Space Moon-specific updates
  if (sc.isSpace) {
    for (let i = 0; i < state.spacePlanets.length; i++) {
      const p = state.spacePlanets[i];
      if (p.spin > 0) p.spin = Math.max(0, p.spin - dt * 1.5);
    }

    // Shooting comets
    if (Math.random() < dt * 0.25) {
      spawnComet();
    }
    for (let i = state.comets.length - 1; i >= 0; i--) {
      const cm = state.comets[i];
      cm.life -= dt;
      cm.x += cm.vx * dt;
      cm.y += cm.vy * dt;
      if (cm.life <= 0) state.comets.splice(i, 1);
    }

    // Space buddies bounce physics (low gravity!)
    for (let i = 0; i < state.spaceBuddies.length; i++) {
      const b = state.spaceBuddies[i];
      if (b.happyTimer > 0) b.happyTimer = Math.max(0, b.happyTimer - dt);
      if (b.hop < 0 || b.hopVel !== 0) {
        b.hopVel += 420 * dt;
        b.hop += b.hopVel * dt;
        if (b.hop >= 0) {
          b.hop = 0;
          b.hopVel = 0;
        }
      }
    }

    // Flying UFO!
    const u = state.ufo;
    if (u.tapCooldown > 0) u.tapCooldown -= dt;
    if (u.beamTimer > 0) u.beamTimer = Math.max(0, u.beamTimer - dt);
    if (u.active) {
      u.x += (u.vx + Math.max(0, truck.vx * 0.4)) * dt;
      u.y = Math.max(82, state.H * 0.22) + Math.sin(now * 3.8) * 18;
      if (u.x > state.cameraX + state.W + 220) {
        u.active = false;
        u.cooldown = 10 + Math.random() * 8;
      }
    } else {
      u.cooldown -= dt;
      if (u.cooldown <= 0) {
        summonUfo();
        playUfoSound();
      }
    }
  }

  // Dino Jungle-specific updates
  if (sc.isJungle) {
    for (let i = 0; i < state.jungleTrees.length; i++) {
      const t = state.jungleTrees[i];
      if (t.shake > 0) t.shake = Math.max(0, t.shake - dt * 2.8);
    }
    for (let i = 0; i < state.jungleDinos.length; i++) {
      const d = state.jungleDinos[i];
      if (d.happyTimer > 0) d.happyTimer = Math.max(0, d.happyTimer - dt);
      if (d.hop < 0 || d.hopVel !== 0) {
        d.hopVel += 780 * dt;
        d.hop += d.hopVel * dt;
        if (d.hop >= 0) {
          d.hop = 0;
          d.hopVel = 0;
        }
      }
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vrot * dt;
  }

  // Update floating texts
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dt;
  }
}
