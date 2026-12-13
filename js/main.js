// ============================================================
// MAIN ENTRY POINT: DOM BINDINGS, GARAGE, INPUT & GAME LOOP
// ============================================================

import {
  TRUCKS,
  PAINT_COLORS,
  TOPPER_STYLES,
  RIM_COLORS,
  EYE_STYLES,
  HORN_STYLES,
  SCENES
} from './config.js';
import { state, truck, customTruck, input, getCurrentScene } from './state.js';
import {
  isSoundEnabled,
  setSoundEnabled,
  ensureAudio,
  playEngineRev,
  playPopSound,
  playChimeSound,
  playHonkSound,
  playBoingSound,
  playBubbleWashSound,
  playSleighBellsSound,
  playDinoRoarSound
} from './audio.js';
import {
  addStars,
  initSky,
  spawnParticles,
  spawnConfetti,
  spawnSoapBubbles,
  openGiftBox,
  spawnObstacleAt,
  seedWorldForCurrentScene,
  summonSantaSleigh
} from './world.js';
import {
  triggerDriveBurst,
  triggerJump,
  triggerBlastOff,
  triggerHonk,
  triggerTurbo,
  triggerSmashDrop,
  update
} from './physics.js';
import { render } from './renderer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const wrap = document.getElementById('canvas-wrap');

const starCountEl = document.getElementById('starCount');
const starBadgeEl = document.getElementById('starBadge');
const bestCountEl = document.getElementById('bestCount');
const customizeBtn = document.getElementById('customizeBtn');
const garageBackdrop = document.getElementById('garageBackdrop');
const garageClose = document.getElementById('garageClose');
const garageDone = document.getElementById('garageDone');
const presetRow = document.getElementById('presetRow');
const colorRow = document.getElementById('colorRow');
const styleRow = document.getElementById('styleRow');
const hornRow = document.getElementById('hornRow');
const rimRow = document.getElementById('rimRow');
const eyesRow = document.getElementById('eyesRow');
const sceneBtn = document.getElementById('sceneBtn');
const sceneIcon = document.getElementById('sceneIcon');
const soundBtn = document.getElementById('soundBtn');
const soundIcon = document.getElementById('soundIcon');
const welcomeBanner = document.getElementById('welcome-banner');

const btnGo = document.getElementById('btnGo');
const btnJump = document.getElementById('btnJump');
const btnBlast = document.getElementById('btnBlast');
const btnHonk = document.getElementById('btnHonk');
const btnTurbo = document.getElementById('btnTurbo');
const btnSmash = document.getElementById('btnSmash');
const truckBtns = Array.from(document.querySelectorAll('.truck-btn[data-truck]'));

bestCountEl.textContent = String(state.bestScore);

state.onStarsChanged = (stars, best) => {
  starCountEl.textContent = String(stars);
  bestCountEl.textContent = String(best);
  starBadgeEl.classList.remove('pop');
  void starBadgeEl.offsetWidth;
  starBadgeEl.classList.add('pop');
};

function hideWelcome() {
  if (!state.interacted) {
    state.interacted = true;
    welcomeBanner.classList.add('hidden');
  }
}

function applyPresetToCustom(idx) {
  const p = TRUCKS[idx];
  customTruck.name = p.name;
  customTruck.bodyMain = p.bodyMain;
  customTruck.bodyDark = p.bodyDark;
  customTruck.accent = p.accent;
  customTruck.rimColor = p.rimColor;
  customTruck.flameColors = p.flameColors.slice();
  customTruck.style = p.style;
}

function switchTruck(idx) {
  hideWelcome();
  ensureAudio();
  state.truckIndex = idx;
  applyPresetToCustom(idx);
  truckBtns.forEach((btn, i) => btn.classList.toggle('active', i === idx));
  syncGarageSelection();
  truck.suspVel -= 220;
  truck.happyTimer = 1.0;
  playChimeSound();
  spawnConfetti(truck.x, truck.y - 55 * truck.scale, 20);
  state.floatingTexts.push({
    x: truck.x,
    y: truck.y - 105 * truck.scale,
    vy: -55,
    text: customTruck.name + '!',
    life: 1.0,
    color: '#ffffff'
  });
}

function openGarage() {
  hideWelcome();
  ensureAudio();
  syncGarageSelection();
  garageBackdrop.classList.add('open');
  playPopSound(2);
}

function closeGarage() {
  garageBackdrop.classList.remove('open');
  truck.suspVel -= 180;
  truck.happyTimer = 1.0;
  playChimeSound();
  spawnConfetti(truck.x, truck.y - 60 * truck.scale, 22);
}

function syncGarageSelection() {
  presetRow.querySelectorAll('.swatch-btn').forEach((b, i) => {
    b.classList.toggle('selected', i === state.truckIndex);
  });
  colorRow.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('selected', b.dataset.color === customTruck.bodyMain);
  });
  styleRow.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('selected', b.dataset.style === customTruck.style);
  });
  hornRow.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('selected', b.dataset.horn === customTruck.horn);
  });
  rimRow.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('selected', b.dataset.rim === customTruck.rimColor);
  });
  eyesRow.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('selected', b.dataset.eyes === customTruck.eyes);
  });
}

function buildGarageUI() {
  const presetIcons = ['🔥', '🦖', '🦈', '⭐', '🚀', '👑'];
  presetRow.innerHTML = '';
  TRUCKS.forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.style.background = t.bodyMain;
    btn.textContent = presetIcons[idx] || '🚚';
    btn.title = t.name;
    btn.addEventListener('click', () => {
      switchTruck(idx);
    });
    presetRow.appendChild(btn);
  });

  colorRow.innerHTML = '';
  PAINT_COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.dataset.color = c.main;
    btn.style.background = c.main;
    btn.setAttribute('aria-label', 'Paint ' + c.main);
    btn.addEventListener('click', () => {
      ensureAudio();
      customTruck.bodyMain = c.main;
      customTruck.bodyDark = c.dark;
      customTruck.accent = c.accent;
      playPopSound(1);
      syncGarageSelection();
    });
    colorRow.appendChild(btn);
  });

  styleRow.innerHTML = '';
  TOPPER_STYLES.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.dataset.style = s.id;
    btn.textContent = s.icon;
    btn.title = s.label;
    btn.setAttribute('aria-label', s.label);
    btn.addEventListener('click', () => {
      ensureAudio();
      customTruck.style = s.id;
      playPopSound(2);
      syncGarageSelection();
    });
    styleRow.appendChild(btn);
  });

  hornRow.innerHTML = '';
  HORN_STYLES.forEach((h) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn label-btn';
    btn.dataset.horn = h.id;
    btn.textContent = h.label;
    btn.setAttribute('aria-label', h.label);
    btn.addEventListener('click', () => {
      ensureAudio();
      customTruck.horn = h.id;
      playHonkSound(state.truckIndex, h.id);
      syncGarageSelection();
    });
    hornRow.appendChild(btn);
  });

  rimRow.innerHTML = '';
  RIM_COLORS.forEach((r) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.dataset.rim = r.id;
    btn.style.background = r.bg;
    btn.textContent = r.icon;
    btn.addEventListener('click', () => {
      ensureAudio();
      customTruck.rimColor = r.id;
      playPopSound(3);
      syncGarageSelection();
    });
    rimRow.appendChild(btn);
  });

  eyesRow.innerHTML = '';
  EYE_STYLES.forEach((ey) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn label-btn';
    btn.dataset.eyes = ey.id;
    btn.textContent = ey.label;
    btn.addEventListener('click', () => {
      ensureAudio();
      customTruck.eyes = ey.id;
      playPopSound(2);
      syncGarageSelection();
    });
    eyesRow.appendChild(btn);
  });

  syncGarageSelection();
}

function cycleScene() {
  hideWelcome();
  ensureAudio();
  state.sceneIndex = (state.sceneIndex + 1) % SCENES.length;
  const sc = getCurrentScene();
  sceneIcon.textContent = sc.icon;
  sceneBtn.title = 'World: ' + sc.name;
  seedWorldForCurrentScene();

  if (sc.isSnow) {
    playSleighBellsSound();
  } else {
    playPopSound(2);
  }
  spawnConfetti(truck.x, truck.y - 90, 20);
  state.floatingTexts.push({
    x: truck.x,
    y: truck.y - 125 * truck.scale,
    vy: -55,
    text: sc.icon + ' ' + sc.name.toUpperCase() + '!',
    life: 1.25,
    color: '#ffffff'
  });
}

function resize() {
  const rect = wrap.getBoundingClientRect();
  state.W = Math.max(320, rect.width);
  state.H = Math.max(240, rect.height);
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(state.W * state.dpr);
  canvas.height = Math.floor(state.H * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

  state.groundY = Math.floor(state.H * 0.79);
  truck.scale = state.W < 480 ? 0.86 : 1.05;
  if (truck.onGround) {
    truck.y = state.groundY;
  }
}

window.addEventListener('resize', resize);

// Canvas tap/touch interactions!
function handleCanvasPointer(clientX, clientY) {
  hideWelcome();
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const wx = sx + state.cameraX;
  const sc = getCurrentScene();

  // 1. Check balloons
  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    if (b.popped) continue;
    const dx = wx - b.x;
    const dy = sy - b.y;
    if (dx * dx + dy * dy <= (b.r + 26) * (b.r + 26)) {
      b.popped = true;
      playPopSound(Math.floor(Math.random() * 4));
      spawnParticles(b.x, b.y, 16, {
        colors: [b.color, '#ffffff', '#facc15'],
        minSpd: 90,
        maxSpd: 260,
        life: 0.65,
        gravity: 160,
        shape: 'star'
      });
      addStars(b.points || 5, b.x, b.y);
      return;
    }
  }

  // 2. Check Santa's Sleigh in Snowy Mountain!
  if (sc.isSnow && state.santaSleigh.active) {
    const s = state.santaSleigh;
    const ssx = s.x - state.cameraX;
    if (Math.hypot(sx - (ssx + 15), sy - s.y) < 75 && s.tapCooldown <= 0) {
      s.tapCooldown = 0.6;
      playSleighBellsSound();
      spawnConfetti(s.x, s.y + 10, 22);
      addStars(15, s.x, s.y + 20);
      state.floatingTexts.push({
        x: s.x,
        y: s.y - 22,
        vy: -55,
        text: 'HO HO HO! 🎅',
        life: 1.2,
        color: '#fef08a'
      });
      // Santa drops a surprise Gift Box onto the snowy track!
      spawnObstacleAt(Math.max(truck.x + 150, s.x + 40), 'gift');
      return;
    }
  }

  // 3. Check sun / moon / Christmas star in top-right sky
  const sunX = state.W * 0.84;
  const sunY = Math.max(85, state.H * 0.19);
  if (Math.hypot(sx - sunX, sy - sunY) < 55) {
    state.sunSpin = 1.0;
    if (sc.isSnow) {
      playSleighBellsSound();
      summonSantaSleigh();
    } else {
      playChimeSound();
    }
    spawnParticles(state.cameraX + sunX, sunY, 16, {
      colors: ['#fef08a', '#facc15', '#ffffff'],
      minSpd: 80,
      maxSpd: 220,
      life: 0.7,
      gravity: 40,
      shape: 'star'
    });
    return;
  }

  // 4. Check clouds (snow in Snowy Mountain, rain otherwise — and rain helps rinse mud!)
  for (let i = 0; i < state.clouds.length; i++) {
    const c = state.clouds[i];
    const cx = ((c.x - state.cameraX * 0.18) % (state.W + 240) + (state.W + 240)) % (state.W + 240) - 120;
    if (Math.hypot(sx - cx, sy - c.y) < 55 * c.scale) {
      c.puff = 1.0;
      playPopSound(3);
      spawnParticles(state.cameraX + cx, c.y + 15, sc.isSnow ? 16 : 12, {
        minAng: Math.PI * 0.2,
        maxAng: Math.PI * 0.8,
        minSpd: sc.isSnow ? 35 : 60,
        maxSpd: sc.isSnow ? 95 : 140,
        minR: sc.isSnow ? 4 : 4,
        maxR: sc.isSnow ? 8 : 7,
        colors: sc.isSnow ? ['#ffffff', '#e0f2fe', '#bae6fd'] : ['#bae6fd', '#38bdf8', '#facc15'],
        life: sc.isSnow ? 1.1 : 0.75,
        gravity: sc.isSnow ? 95 : 220,
        shape: 'circle'
      });
      if (!sc.isSnow && truck.mudLevel > 0) {
        truck.mudLevel = Math.max(0, truck.mudLevel - 0.25);
        spawnSoapBubbles(truck.x, truck.y - 55 * truck.scale, 5);
      }
      return;
    }
  }

  // 5. Check tappable track toys (Gift Boxes, Bubble Car Wash, Trampoline)
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (o.type === 'gift' && !o.opened) {
      if (Math.abs(wx - o.x) < 48 && Math.abs(sy - (state.groundY - 30)) < 50) {
        openGiftBox(o);
        return;
      }
    } else if (o.type === 'carwash') {
      if (Math.abs(wx - o.x) < o.w * 0.52 && sy > state.groundY - o.h - 20 && sy < state.groundY + 10) {
        playBubbleWashSound();
        spawnSoapBubbles(o.x, state.groundY - 80, 22);
        return;
      }
    } else if (o.type === 'trampoline') {
      if (Math.abs(wx - o.x) < 62 && Math.abs(sy - (state.groundY - 18)) < 36) {
        o.bounceAnim = 1.0;
        playBoingSound();
        spawnParticles(o.x, state.groundY - 28, 10, {
          minAng: -Math.PI,
          maxAng: 0,
          colors: ['#c084fc', '#22d3ee', '#facc15'],
          shape: 'star'
        });
        return;
      }
    }
  }

  // 6. Check tappable Winter Buddies (Snowman, Yeti, Polar Bear) in Snowy Mountain!
  if (sc.isSnow) {
    for (let i = 0; i < state.winterBuddies.length; i++) {
      const b = state.winterBuddies[i];
      const bsx = b.x - state.cameraX;
      if (Math.hypot(sx - bsx, sy - (state.groundY - 46)) < 54) {
        b.hopVel = -340;
        b.happyTimer = 1.3;
        if (b.kind === 'yeti') {
          playDinoRoarSound();
        } else {
          playChimeSound();
        }
        const label =
          b.kind === 'yeti' ? 'HI YETI! 🐾' :
          b.kind === 'snowman' ? 'BRRR! ⛄' : 'HI BEAR! 🐻‍❄️';
        spawnParticles(b.x, state.groundY - 52, 16, {
          colors: ['#ffffff', '#bae6fd', '#facc15'],
          minSpd: 70,
          maxSpd: 210,
          life: 0.8,
          gravity: 160,
          shape: 'star'
        });
        state.floatingTexts.push({
          x: b.x,
          y: state.groundY - 96,
          vy: -58,
          text: label,
          life: 1.0,
          color: '#fef08a'
        });
        addStars(5, b.x, state.groundY - 72);
        return;
      }
    }
  }

  // 7. Check tapping directly on the truck
  const tx = truck.x - state.cameraX;
  const ty = truck.y - 45 * truck.scale;
  if (Math.hypot(sx - tx, sy - ty) < 80 * truck.scale) {
    triggerHonk();
    if (truck.onGround) {
      truck.vy = -340;
      truck.onGround = false;
    }
    return;
  }

  // 8. Tapping high in the sky makes the truck jump!
  if (sy < state.groundY - 120) {
    triggerJump(false);
    return;
  }

  // 9. Tapping left/right on the track drives the truck!
  if (sx < tx - 40) {
    truck.vx = -260;
    truck.suspVel -= 90;
    playEngineRev(false);
  } else {
    triggerDriveBurst();
  }
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleCanvasPointer(e.clientX, e.clientY);
});

function bindHoldButton(el, onDown, onUp) {
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.classList.add('pressed');
    hideWelcome();
    onDown();
  });
  const release = () => {
    el.classList.remove('pressed');
    if (onUp) onUp();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}

bindHoldButton(
  btnGo,
  () => {
    input.holdingGo = true;
    triggerDriveBurst();
  },
  () => {
    input.holdingGo = false;
  }
);

bindHoldButton(btnJump, () => triggerJump(false));
bindHoldButton(btnBlast, () => triggerBlastOff());
bindHoldButton(btnHonk, () => triggerHonk());
bindHoldButton(btnTurbo, () => triggerTurbo());
bindHoldButton(btnSmash, () => triggerSmashDrop());

customizeBtn.addEventListener('click', openGarage);
garageClose.addEventListener('click', closeGarage);
garageDone.addEventListener('click', closeGarage);
garageBackdrop.addEventListener('click', (e) => {
  if (e.target === garageBackdrop) closeGarage();
});

truckBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => switchTruck(idx));
});

sceneBtn.addEventListener('click', cycleScene);

soundBtn.addEventListener('click', () => {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  soundIcon.textContent = next ? '🔊' : '🔇';
  if (next) playPopSound(1);
});

starBadgeEl.addEventListener('click', () => {
  hideWelcome();
  ensureAudio();
  playChimeSound();
  spawnConfetti(truck.x, truck.y - 90, 26);
});

// Keyboard controls for desktop/laptop testing
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    hideWelcome();
    input.holdingRight = true;
    triggerDriveBurst();
  } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    hideWelcome();
    input.holdingLeft = true;
  } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    hideWelcome();
    triggerJump(false);
  } else if (e.code === 'KeyH') {
    hideWelcome();
    triggerHonk();
  } else if (e.code === 'KeyF' || e.code === 'ShiftLeft') {
    hideWelcome();
    triggerTurbo();
  } else if (e.code === 'KeyB') {
    hideWelcome();
    triggerBlastOff();
  } else if (e.code === 'KeyS') {
    hideWelcome();
    triggerSmashDrop();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.holdingRight = false;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.holdingLeft = false;
});

// Main animation loop
let lastTime = 0;
let rafId = null;

function loop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = Math.min(0.05, (ts - lastTime) / 1000);
  lastTime = ts;
  update(dt);
  render(ctx, ts / 1000);
  rafId = requestAnimationFrame(loop);
}

function init() {
  resize();
  initSky();
  buildGarageUI();
  // Seed exciting immediate toys right in view: Car -> Mud -> Gift Box -> Trampoline -> Bubble Wash!
  spawnObstacleAt(420, 'car');
  spawnObstacleAt(690, 'mud');
  spawnObstacleAt(960, 'gift');
  spawnObstacleAt(1240, 'trampoline');
  spawnObstacleAt(1540, 'carwash');
  state.nextSpawnX = 1850;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
