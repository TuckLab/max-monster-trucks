// ============================================================
// TRUCK ACTIONS & PHYSICS / WORLD SIMULATION
// ============================================================

import { BALLOON_COLORS, HORN_STYLES } from './config.js';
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
  playSleighBellsSound
} from './audio.js';
import {
  addStars,
  spawnParticles,
  spawnConfetti,
  spawnSoapBubbles,
  openGiftBox,
  spawnObstacleAt,
  ensureWorldAhead,
  summonSantaSleigh
} from './world.js';

export function triggerDriveBurst() {
  ensureAudio();
  const sc = getCurrentScene();
  truck.drivePulse = 0.55;
  truck.vx = Math.max(truck.vx, 340);
  truck.suspVel -= 120;
  playEngineRev(false);
  spawnParticles(truck.x - 52 * truck.scale, truck.y - 10, 6, {
    minAng: Math.PI * 0.7,
    maxAng: Math.PI * 1.15,
    minSpd: 70,
    maxSpd: 160,
    colors: sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] : ['#d97706', '#92400e', '#fde68a'],
    life: 0.5,
    gravity: 300
  });
}

export function triggerJump(mega, isTrampoline = false) {
  ensureAudio();
  const boost = isTrampoline ? 760 : (mega ? 650 : 540);
  truck.vy = -boost;
  truck.onGround = false;
  truck.vx = Math.max(truck.vx, isTrampoline ? 360 : (mega ? 390 : 250));
  truck.angVel = isTrampoline ? -7.2 : (mega ? -6.4 : -5.4);
  truck.happyTimer = isTrampoline ? 1.4 : 1.1;

  if (isTrampoline) {
    playBoingSound();
  } else {
    playJumpSound();
  }

  spawnParticles(truck.x, state.groundY - 8, isTrampoline ? 20 : 14, {
    minAng: -Math.PI,
    maxAng: 0,
    minSpd: 90,
    maxSpd: 280,
    colors: isTrampoline ? ['#c084fc', '#38bdf8', '#facc15', '#ffffff'] : ['#38bdf8', '#facc15', '#ffffff'],
    life: 0.65,
    gravity: 260,
    shape: 'star'
  });
}

export function triggerBlastOff() {
  ensureAudio();
  truck.vy = -820;
  truck.onGround = false;
  truck.vx = Math.max(truck.vx, 340);
  truck.angVel = -7.8;
  truck.blastTimer = 0.85;
  truck.happyTimer = 1.6;
  state.screenShake = 8;
  playBlastOffSound();

  state.floatingTexts.push({
    x: truck.x,
    y: truck.y - 100 * truck.scale,
    vy: -75,
    text: 'BLAST OFF! 🚀',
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
    gravity: 160,
    shape: 'star'
  });
}

export function triggerHonk() {
  ensureAudio();
  const hornDef = HORN_STYLES.find((h) => h.id === customTruck.horn) || HORN_STYLES[0];
  truck.honkTimer = 0.55;
  truck.headlightFlash = 0.65;
  truck.suspVel -= 190;
  truck.happyTimer = 0.8;
  playHonkSound(state.truckIndex, hornDef.id);

  // In Snowy Mountain, honking also makes nearby winter buddies jump happily!
  if (getCurrentScene().isSnow) {
    state.winterBuddies.forEach((b) => {
      if (Math.abs(b.x - truck.x) < 420) {
        b.hopVel = -240;
        b.happyTimer = 1.1;
      }
    });
    if (!state.santaSleigh.active && Math.random() < 0.45) {
      summonSantaSleigh();
    }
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
  ensureAudio();
  truck.turboTimer = 1.45;
  truck.vx = Math.max(truck.vx, 560);
  truck.suspVel -= 160;
  truck.happyTimer = 1.3;
  state.screenShake = 6;
  playEngineRev(true);
  spawnConfetti(truck.x - 40 * truck.scale, truck.y - 50 * truck.scale, 16);
}

export function triggerSmashDrop() {
  ensureAudio();
  const sc = getCurrentScene();
  const dropX = truck.x + 175;
  // In Snowy Mountain, drop snowballs or surprise presents for festive fun!
  let dropType = 'car';
  if (sc.isSnow) {
    dropType = Math.random() < 0.5 ? 'gift' : 'snowball';
  } else if (Math.random() < 0.28) {
    dropType = 'gift';
  }

  spawnObstacleAt(dropX, dropType);
  state.balloons.push({
    x: dropX,
    baseY: state.groundY - 145,
    y: state.groundY - 145,
    r: 25,
    color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
    phase: Math.random() * Math.PI * 2,
    points: 5,
    isGolden: false,
    popped: false
  });
  truck.vx = Math.max(truck.vx, 360);
  truck.drivePulse = 0.6;
  playPopSound(1);
  spawnParticles(dropX, state.groundY - 30, 12, {
    minAng: -Math.PI,
    maxAng: 0,
    minSpd: 80,
    maxSpd: 200,
    colors: ['#c084fc', '#facc15', '#ffffff'],
    life: 0.55,
    gravity: 220,
    shape: 'star'
  });
}

export function update(dt) {
  const now = performance.now() / 1000;
  const sc = getCurrentScene();

  // Horizontal drive
  if (input.holdingGo || input.holdingRight) {
    truck.vx += 720 * dt;
  } else if (input.holdingLeft) {
    truck.vx -= 680 * dt;
  } else if (truck.drivePulse > 0) {
    truck.drivePulse -= dt;
    truck.vx += 320 * dt;
  }

  if (truck.turboTimer > 0) {
    truck.turboTimer -= dt;
    truck.vx = Math.max(truck.vx, 540);
    spawnParticles(truck.x - 58 * truck.scale, truck.y - 46 * truck.scale, 2, {
      minAng: Math.PI * 0.85,
      maxAng: Math.PI * 1.15,
      minSpd: 140,
      maxSpd: 260,
      minR: 6,
      maxR: 13,
      colors: customTruck.flameColors,
      life: 0.32,
      gravity: -40
    });
  }

  if (truck.iceSlideTimer > 0) {
    truck.iceSlideTimer -= dt;
    truck.vx = Math.max(truck.vx, 500);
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
  const maxSpd = truck.turboTimer > 0 ? 640 : (truck.iceSlideTimer > 0 ? 580 : 420);
  if (truck.vx > maxSpd) truck.vx = maxSpd;
  if (truck.vx < -280) truck.vx = -280;

  if (
    !input.holdingGo &&
    !input.holdingRight &&
    !input.holdingLeft &&
    truck.drivePulse <= 0 &&
    truck.turboTimer <= 0 &&
    truck.iceSlideTimer <= 0
  ) {
    const drag = sc.isSnow ? 0.34 : 0.18; // slightly glidey on snow!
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
      colors: sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] : ['#b45309', '#d97706', '#fde68a'],
      life: 0.42,
      gravity: 340
    });
  }

  // Vertical gravity & landing
  if (!truck.onGround) {
    truck.vy += 1280 * dt;
    truck.y += truck.vy * dt;
    truck.angle += truck.angVel * dt;

    if (truck.y >= state.groundY) {
      truck.y = state.groundY;
      const impact = Math.min(1, Math.abs(truck.vy) / 600);
      truck.vy = 0;
      truck.onGround = true;
      truck.angVel = 0;
      truck.angle = 0;
      truck.suspVel += 260 * impact;
      state.screenShake = Math.max(state.screenShake, 5 * impact);
      if (impact > 0.35) {
        playCrushSound();
        spawnParticles(truck.x, state.groundY - 4, 10, {
          minAng: -Math.PI,
          maxAng: 0,
          minSpd: 60,
          maxSpd: 180,
          colors: sc.isSnow ? ['#ffffff', '#bae6fd', '#facc15'] : ['#d97706', '#facc15', '#ffffff'],
          life: 0.45,
          gravity: 320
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
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 22);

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
          text: 'BOING! 🤸',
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
          text: wasMuddy ? 'SQUEAKY CLEAN! ✨🫧' : 'BUBBLE WASH! 🫧✨',
          life: 1.3,
          color: '#bae6fd'
        });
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
      }
    }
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
        gravity: 160,
        shape: 'star'
      });
      addStars(b.points || 5, b.x, b.y);
    }
  }

  // Update clouds
  for (let i = 0; i < state.clouds.length; i++) {
    const c = state.clouds[i];
    c.x += c.speed * dt;
    if (c.puff > 0) c.puff = Math.max(0, c.puff - dt * 2.5);
  }

  // Update Winter-specific elements (snowflakes, winter buddies, Santa sleigh)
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

    // Winter buddies bounce physics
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

    // Santa's Sleigh!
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
