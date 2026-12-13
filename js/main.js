// ============================================================
// MAIN ENTRY POINT: DOM BINDINGS, GARAGE, PARENT GATE & LOOP
// ============================================================

import {
  TRUCKS,
  PAINT_COLORS,
  TOPPER_STYLES,
  RIM_COLORS,
  EYE_STYLES,
  TRUCK_SIZES,
  HORN_STYLES,
  SCENES
} from './config.js';
import { state, truck, customTruck, input, getCurrentScene } from './state.js';
import {
  isSfxEnabled,
  setSfxEnabled,
  isMuted,
  setMuted,
  ensureAudio,
  playEngineRev,
  playPopSound,
  playChimeSound,
  playHonkSound,
  playBoingSound,
  playBubbleWashSound,
  playSleighBellsSound,
  playSantaSound,
  playCloudSound,
  playSunMoonSound,
  playDinoRoarSound,
  playUfoSound,
  playAlienSound,
  playCosmicBounceSound,
  playCoconutSound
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
  refreshActiveBalloonsForEdu,
  summonSantaSleigh,
  summonUfo,
  spawnComet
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
import {
  edu,
  LEARNING_MODES,
  getPossessiveName,
  setChildName,
  setLearningMode,
  setVoiceEnabled,
  setMissionsEnabled,
  getActiveLetterTarget,
  announceCurrentPrompt,
  handleColorHit,
  handleCountingHit,
  handleLetterPop,
  handleShapePop,
  pickNextMission,
  recordMissionEvent,
  speak
} from './edu.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const wrap = document.getElementById('canvas-wrap');

const gameTitleEl = document.getElementById('gameTitle');
const garageTitleEl = document.getElementById('garageTitle');
const eduBarEl = document.getElementById('eduBar');
const parentBtn = document.getElementById('parentBtn');
const parentHintEl = document.getElementById('parentHint');
const parentBackdrop = document.getElementById('parentBackdrop');
const parentClose = document.getElementById('parentClose');
const parentDone = document.getElementById('parentDone');
const childNameInput = document.getElementById('childNameInput');
const copyShareBtn = document.getElementById('copyShareBtn');
const learningModeGrid = document.getElementById('learningModeGrid');
const muteToggleBtn = document.getElementById('muteToggleBtn');
const sfxToggleBtn = document.getElementById('sfxToggleBtn');
const voiceToggleBtn = document.getElementById('voiceToggleBtn');
const missionsToggleBtn = document.getElementById('missionsToggleBtn');

const starCountEl = document.getElementById('starCount');
const starBadgeEl = document.getElementById('starBadge');
const bestCountEl = document.getElementById('bestCount');
const customizeBtn = document.getElementById('customizeBtn');
const garageBackdrop = document.getElementById('garageBackdrop');
const garageClose = document.getElementById('garageClose');
const garageDone = document.getElementById('garageDone');
const presetRow = document.getElementById('presetRow');
const sizeRow = document.getElementById('sizeRow');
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

// ------------------------------------------------------------
// CHILD NAME PERSONALIZATION & EDUCATIONAL HUD
// ------------------------------------------------------------
function applyChildNameToDOM(name) {
  const poss = getPossessiveName(name);
  document.title = poss + ' Monster Trucks';
  if (gameTitleEl) gameTitleEl.textContent = poss + ' Monster Trucks';
  if (welcomeBanner) welcomeBanner.textContent = 'Tap anywhere, ' + name + ' — or press the big buttons!';
  if (garageTitleEl) garageTitleEl.textContent = '🎨 ' + poss + ' Truck Garage';
  if (garageBackdrop) garageBackdrop.setAttribute('aria-label', poss + ' Truck Garage');
  if (customizeBtn) customizeBtn.title = 'Customize ' + poss + ' Truck';
  // Update King [Name] preset button tooltip if built
  const kingBtn = presetRow && presetRow.children[5];
  if (kingBtn) kingBtn.title = 'King ' + name;
}

function renderEduHud() {
  if (!eduBarEl) return;
  const showLearning = edu.learningMode !== 'free';
  const showMission = edu.missionsEnabled && edu.mission;

  if (!showLearning && !showMission) {
    eduBarEl.classList.remove('visible');
    eduBarEl.innerHTML = '';
    return;
  }

  eduBarEl.classList.add('visible');
  eduBarEl.innerHTML = '';

  if (showLearning) {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'edu-pill';
    pill.title = 'Tap to hear prompt';

    if (edu.learningMode === 'colors' && edu.targetColor) {
      const swatch = document.createElement('span');
      swatch.className = 'edu-color-swatch';
      swatch.style.background = edu.targetColor.hex;
      const txt = document.createElement('span');
      txt.textContent = 'Find ' + edu.targetColor.name.toUpperCase() + '!';
      pill.appendChild(swatch);
      pill.appendChild(txt);
    } else if (edu.learningMode === 'counting') {
      pill.textContent = '🔢 Count: ' + edu.countValue + ' / 10';
    } else if (edu.learningMode === 'abcs') {
      if (edu.abcPhase === 'name') {
        const prefix = document.createElement('span');
        prefix.textContent = '🔤 Spell:';
        pill.appendChild(prefix);
        edu.abcNameLetters.forEach((ch, idx) => {
          const tile = document.createElement('span');
          tile.className =
            'name-letter-tile' +
            (idx < edu.abcNameIdx ? ' done' : idx === edu.abcNameIdx ? ' active' : '');
          tile.textContent = ch;
          pill.appendChild(tile);
        });
      } else {
        pill.textContent = '🔤 Find Letter ' + getActiveLetterTarget() + '!';
      }
    } else if (edu.learningMode === 'shapes' && edu.targetShape) {
      pill.textContent = 'Find ' + edu.targetShape.symbol + ' ' + edu.targetShape.name.toUpperCase() + '!';
    }

    pill.addEventListener('click', () => {
      ensureAudio();
      announceCurrentPrompt();
    });
    eduBarEl.appendChild(pill);
  }

  if (showMission) {
    const mp = document.createElement('button');
    mp.type = 'button';
    mp.className = 'edu-pill mission-pill';
    mp.title = 'Tap to hear mission';
    mp.textContent =
      edu.mission.icon + ' ' + edu.mission.label + ' (' + edu.mission.progress + '/' + edu.mission.goal + ')';
    mp.addEventListener('click', () => {
      ensureAudio();
      speak(edu.mission.spokenPrompt);
    });
    eduBarEl.appendChild(mp);
  }
}

edu.onNameUpdate = applyChildNameToDOM;
edu.onHudUpdate = renderEduHud;

// ------------------------------------------------------------
// PARENT GATE (HOLD 1.2s) & PARENT SETTINGS MODAL
// ------------------------------------------------------------
let parentHoldTimer = null;
let parentHintTimeout = null;
let openedByHold = false;

function showParentHint() {
  if (!parentHintEl) return;
  parentHintEl.classList.add('show');
  if (parentHintTimeout) clearTimeout(parentHintTimeout);
  parentHintTimeout = setTimeout(() => {
    parentHintEl.classList.remove('show');
  }, 2000);
}

function updateSoundButtonIcon() {
  if (!soundIcon || !soundBtn) return;
  const mutedNow = isMuted();
  const sfxOn = isSfxEnabled();
  const voiceOn = edu.voiceEnabled;
  if (mutedNow || (!sfxOn && !voiceOn)) {
    soundIcon.textContent = '🔇';
    soundBtn.title = 'Muted — Tap to Unmute';
  } else if (!sfxOn && voiceOn) {
    soundIcon.textContent = '🗣️';
    soundBtn.title = 'Narration Only — Tap to Mute';
  } else {
    soundIcon.textContent = '🔊';
    soundBtn.title = 'Sound On — Tap to Mute';
  }
}

function syncParentModalUI() {
  if (childNameInput) childNameInput.value = edu.childName;
  if (learningModeGrid) {
    learningModeGrid.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.mode === edu.learningMode);
    });
  }
  if (muteToggleBtn) {
    const m = isMuted();
    muteToggleBtn.classList.toggle('muted', m);
    muteToggleBtn.classList.remove('on');
    muteToggleBtn.textContent = m ? 'MUTED' : 'OFF';
  }
  if (sfxToggleBtn) {
    const sfx = isSfxEnabled();
    sfxToggleBtn.classList.toggle('on', sfx && !isMuted());
    sfxToggleBtn.textContent = sfx ? 'ON' : 'OFF';
  }
  if (voiceToggleBtn) {
    voiceToggleBtn.classList.toggle('on', edu.voiceEnabled && !isMuted());
    voiceToggleBtn.textContent = edu.voiceEnabled ? 'ON' : 'OFF';
  }
  if (missionsToggleBtn) {
    missionsToggleBtn.classList.toggle('on', edu.missionsEnabled);
    missionsToggleBtn.textContent = edu.missionsEnabled ? 'ON' : 'OFF';
  }
  updateSoundButtonIcon();
}

function buildParentModalUI() {
  if (!learningModeGrid) return;
  learningModeGrid.innerHTML = '';
  LEARNING_MODES.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mode-btn';
    btn.dataset.mode = m.id;
    const title = document.createElement('span');
    title.textContent = m.label;
    const sub = document.createElement('small');
    sub.textContent = m.desc;
    btn.appendChild(title);
    btn.appendChild(sub);
    btn.addEventListener('click', () => {
      ensureAudio();
      setLearningMode(m.id, false);
      refreshActiveBalloonsForEdu();
      playPopSound(2);
      syncParentModalUI();
    });
    learningModeGrid.appendChild(btn);
  });
  syncParentModalUI();
}

function openParentSettings() {
  hideWelcome();
  ensureAudio();
  syncParentModalUI();
  parentBackdrop.classList.add('open');
  playPopSound(3);
}

function closeParentSettings() {
  if (childNameInput) {
    setChildName(childNameInput.value);
  }
  parentBackdrop.classList.remove('open');
  refreshActiveBalloonsForEdu();
  renderEduHud();
  playChimeSound();
  if (edu.learningMode !== 'free' || edu.missionsEnabled) {
    announceCurrentPrompt();
  }
}

if (parentBtn) {
  const startHold = (e) => {
    e.preventDefault();
    openedByHold = false;
    parentBtn.classList.add('holding');
    parentHoldTimer = setTimeout(() => {
      openedByHold = true;
      parentBtn.classList.remove('holding');
      openParentSettings();
    }, 1200);
  };

  const cancelHold = () => {
    parentBtn.classList.remove('holding');
    if (parentHoldTimer) {
      clearTimeout(parentHoldTimer);
      parentHoldTimer = null;
      if (!openedByHold) {
        showParentHint();
      }
    }
  };

  parentBtn.addEventListener('pointerdown', startHold);
  parentBtn.addEventListener('pointerup', cancelHold);
  parentBtn.addEventListener('pointercancel', cancelHold);
  parentBtn.addEventListener('pointerleave', cancelHold);
}

if (parentClose) parentClose.addEventListener('click', closeParentSettings);
if (parentDone) parentDone.addEventListener('click', closeParentSettings);
if (parentBackdrop) {
  parentBackdrop.addEventListener('click', (e) => {
    if (e.target === parentBackdrop) closeParentSettings();
  });
}

if (childNameInput) {
  childNameInput.addEventListener('input', () => {
    setChildName(childNameInput.value);
  });
}

if (copyShareBtn) {
  copyShareBtn.addEventListener('click', () => {
    const name = childNameInput ? childNameInput.value.trim() || edu.childName : edu.childName;
    setChildName(name);
    const url = new URL(window.location.href);
    url.searchParams.set('name', edu.childName);
    const link = url.toString();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        copyShareBtn.textContent = '✅ Copied!';
        setTimeout(() => {
          copyShareBtn.textContent = '🔗 Share';
        }, 1800);
      }).catch(() => {
        window.history.replaceState({}, '', link);
        copyShareBtn.textContent = '✅ Ready!';
        setTimeout(() => {
          copyShareBtn.textContent = '🔗 Share';
        }, 1800);
      });
    } else {
      window.history.replaceState({}, '', link);
      copyShareBtn.textContent = '✅ Ready!';
      setTimeout(() => {
        copyShareBtn.textContent = '🔗 Share';
      }, 1800);
    }
    playPopSound(2);
  });
}

if (muteToggleBtn) {
  muteToggleBtn.addEventListener('click', () => {
    const nextMuted = !isMuted();
    setMuted(nextMuted);
    if (!nextMuted && isSfxEnabled()) {
      ensureAudio();
      playPopSound(1);
    }
    syncParentModalUI();
  });
}

if (sfxToggleBtn) {
  sfxToggleBtn.addEventListener('click', () => {
    const nextSfx = !isSfxEnabled();
    setSfxEnabled(nextSfx);
    if (nextSfx && isMuted()) {
      setMuted(false);
    }
    if (nextSfx) {
      ensureAudio();
      playPopSound(2);
    }
    syncParentModalUI();
  });
}

if (voiceToggleBtn) {
  voiceToggleBtn.addEventListener('click', () => {
    const nextVoice = !edu.voiceEnabled;
    setVoiceEnabled(nextVoice);
    if (nextVoice && isMuted()) {
      setMuted(false);
    }
    ensureAudio();
    playPopSound(2);
    syncParentModalUI();
    if (nextVoice) {
      speak('Hi ' + edu.childName + '!');
    }
  });
}

if (missionsToggleBtn) {
  missionsToggleBtn.addEventListener('click', () => {
    ensureAudio();
    setMissionsEnabled(!edu.missionsEnabled, false);
    playPopSound(2);
    syncParentModalUI();
  });
}

// ------------------------------------------------------------
// GARAGE & TRUCK SWITCHING
// ------------------------------------------------------------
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

function applyTruckScale() {
  const baseScale = state.W < 480 ? 0.84 : 1.05;
  const sizeDef = TRUCK_SIZES.find((s) => s.id === customTruck.size) || TRUCK_SIZES[1];
  truck.scale = baseScale * sizeDef.mult;
}

function syncGarageSelection() {
  presetRow.querySelectorAll('.swatch-btn').forEach((b, i) => {
    b.classList.toggle('selected', i === state.truckIndex);
  });
  if (sizeRow) {
    sizeRow.querySelectorAll('.swatch-btn').forEach((b) => {
      b.classList.toggle('selected', b.dataset.size === customTruck.size);
    });
  }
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

  if (sizeRow) {
    sizeRow.innerHTML = '';
    TRUCK_SIZES.forEach((sz, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn label-btn';
      btn.dataset.size = sz.id;
      btn.textContent = sz.label;
      btn.addEventListener('click', () => {
        ensureAudio();
        customTruck.size = sz.id;
        applyTruckScale();
        truck.suspVel -= 150;
        playPopSound(idx + 1);
        syncGarageSelection();
      });
      sizeRow.appendChild(btn);
    });
  }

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
  } else if (sc.isSpace) {
    playUfoSound();
  } else if (sc.isJungle) {
    playDinoRoarSound();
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

  if (edu.missionsEnabled) {
    pickNextMission(false);
  }
  speak(sc.name + '!', { priority: 'low' });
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
  applyTruckScale();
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
        gravity: sc.isSpace ? 90 : 160,
        shape: 'star'
      });
      addStars(b.points || 5, b.x, b.y);
      handleColorHit(b.colorId, b.x, b.y);
      handleCountingHit(b.x, b.y);
      handleLetterPop(b.letter, b.x, b.y);
      handleShapePop(b.shapeId, b.x, b.y);
      recordMissionEvent('balloon');
      return;
    }
  }

  // 2a. Check Santa's Sleigh in Snowy Mountain!
  if (sc.isSnow && state.santaSleigh.active) {
    const s = state.santaSleigh;
    const ssx = s.x - state.cameraX;
    if (Math.hypot(sx - (ssx + 15), sy - s.y) < 75 && s.tapCooldown <= 0) {
      s.tapCooldown = 0.6;
      playSantaSound();
      speak('Ho ho ho!');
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
      spawnObstacleAt(Math.max(truck.x + 150, s.x + 40), 'gift');
      recordMissionEvent('buddy');
      return;
    }
  }

  // 2b. Check Flying UFO in Space Moon!
  if (sc.isSpace && state.ufo.active) {
    const u = state.ufo;
    const usx = u.x - state.cameraX;
    if (Math.hypot(sx - usx, sy - u.y) < 68 && u.tapCooldown <= 0) {
      u.tapCooldown = 0.6;
      u.beamTimer = 1.1;
      playUfoSound();
      spawnConfetti(u.x, u.y + 10, 20);
      addStars(15, u.x, u.y + 24);
      state.floatingTexts.push({
        x: u.x,
        y: u.y - 28,
        vy: -55,
        text: 'ZAP! 🛸✨',
        life: 1.2,
        color: '#67e8f9'
      });
      spawnObstacleAt(Math.max(truck.x + 160, u.x + 30), 'gift');
      recordMissionEvent('buddy');
      return;
    }
  }

  // 2c. Check tappable colorful Planets in Space Moon!
  if (sc.isSpace) {
    for (let i = 0; i < state.spacePlanets.length; i++) {
      const p = state.spacePlanets[i];
      const px = state.W * p.xRatio;
      const py = Math.max(76, state.groundY * p.yRatio);
      if (Math.hypot(sx - px, sy - py) < p.r + 24) {
        p.spin = 1.0;
        playChimeSound();
        spawnComet();
        spawnParticles(state.cameraX + px, py, 16, {
          colors: [p.color, '#fef08a', '#ffffff', '#67e8f9'],
          minSpd: 75,
          maxSpd: 210,
          life: 0.75,
          gravity: 30,
          shape: 'star'
        });
        addStars(5, state.cameraX + px, py);
        return;
      }
    }
  }

  // 3. Check sun / moon / Christmas star / Planet Earth in top-right sky
  const sunX = state.W * 0.84;
  const sunY = Math.max(85, state.H * 0.19);
  if (Math.hypot(sx - sunX, sy - sunY) < 55) {
    state.sunSpin = 1.0;
    if (sc.isSnow) {
      playSunMoonSound(false, true);
      summonSantaSleigh();
    } else if (sc.isSpace) {
      playCosmicBounceSound();
      spawnComet();
      spawnComet();
      summonUfo();
    } else {
      playSunMoonSound(sc.isNight, false);
    }
    spawnParticles(state.cameraX + sunX, sunY, 16, {
      colors: sc.isSpace ? ['#38bdf8', '#4ade80', '#fef08a', '#ffffff'] : ['#fef08a', '#facc15', '#ffffff'],
      minSpd: 80,
      maxSpd: 220,
      life: 0.7,
      gravity: 40,
      shape: 'star'
    });
    return;
  }

  // 4. Check clouds (snow in Snowy Mountain, rain otherwise — and rain helps rinse mud!)
  if (!sc.isSpace) {
    for (let i = 0; i < state.clouds.length; i++) {
      const c = state.clouds[i];
      const cx = ((c.x - state.cameraX * 0.18) % (state.W + 240) + (state.W + 240)) % (state.W + 240) - 120;
      if (Math.hypot(sx - cx, sy - c.y) < 55 * c.scale) {
        c.puff = 1.0;
        playCloudSound(sc.isSnow);
        spawnParticles(state.cameraX + cx, c.y + 15, sc.isSnow ? 16 : 12, {
          minAng: Math.PI * 0.2,
          maxAng: Math.PI * 0.8,
          minSpd: sc.isSnow ? 35 : 60,
          maxSpd: sc.isSnow ? 95 : 140,
          minR: 4,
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
  }

  // 5. Check tappable track toys (Gift Boxes, Bubble Car Wash, Trampoline, Moon Crater)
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
    } else if (o.type === 'crater') {
      if (Math.abs(wx - o.x) < 68 && Math.abs(sy - state.groundY) < 34) {
        o.pulseAnim = 1.0;
        playCosmicBounceSound();
        spawnParticles(o.x, state.groundY - 12, 14, {
          minAng: -Math.PI * 0.85,
          maxAng: -Math.PI * 0.15,
          colors: ['#22d3ee', '#a855f7', '#fef08a'],
          gravity: 80,
          shape: 'star'
        });
        return;
      }
    }
  }

  // 6a. Check tappable Winter Buddies in Snowy Mountain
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
        handleCountingHit(b.x, state.groundY - 72);
        recordMissionEvent('buddy');
        return;
      }
    }
  }

  // 6b. Check tappable Space Buddies (Alien & Space Robot) in Space Moon!
  if (sc.isSpace) {
    for (let i = 0; i < state.spaceBuddies.length; i++) {
      const b = state.spaceBuddies[i];
      const bsx = b.x - state.cameraX;
      if (Math.hypot(sx - bsx, sy - (state.groundY - 46)) < 54) {
        b.hopVel = -260;
        b.happyTimer = 1.5;
        playAlienSound();
        const label = b.kind === 'alien' ? 'HI ALIEN! 👽' : 'BEEP BOOP! 🤖';
        spawnParticles(b.x, state.groundY - 52, 16, {
          colors: ['#4ade80', '#22d3ee', '#facc15', '#f472b6'],
          minSpd: 70,
          maxSpd: 210,
          life: 0.85,
          gravity: 80,
          shape: 'star'
        });
        state.floatingTexts.push({
          x: b.x,
          y: state.groundY - 96,
          vy: -55,
          text: label,
          life: 1.1,
          color: '#67e8f9'
        });
        addStars(5, b.x, state.groundY - 72);
        handleCountingHit(b.x, state.groundY - 72);
        recordMissionEvent('buddy');
        return;
      }
    }
  }

  // 6c. Check tappable Jungle Dinosaurs & Palm Trees in Dino Jungle!
  if (sc.isJungle) {
    for (let i = 0; i < state.jungleDinos.length; i++) {
      const d = state.jungleDinos[i];
      const dsx = d.x - state.cameraX;
      if (Math.hypot(sx - dsx, sy - (state.groundY - 54)) < 66) {
        d.hopVel = -330;
        d.happyTimer = 1.4;
        playDinoRoarSound();
        const label =
          d.kind === 'bronto' ? 'ROAR! 🦕' :
          d.kind === 'trex' ? 'CHOMP! 🦖' : 'HI DINO! 🦕';
        spawnParticles(d.x, state.groundY - 58, 16, {
          colors: ['#4ade80', '#facc15', '#f97316', '#ffffff'],
          minSpd: 80,
          maxSpd: 220,
          life: 0.8,
          gravity: 190,
          shape: 'star'
        });
        state.floatingTexts.push({
          x: d.x,
          y: state.groundY - 108,
          vy: -58,
          text: label,
          life: 1.05,
          color: '#fef08a'
        });
        addStars(5, d.x, state.groundY - 82);
        handleCountingHit(d.x, state.groundY - 82);
        recordMissionEvent('buddy');
        return;
      }
    }

    for (let i = 0; i < state.jungleTrees.length; i++) {
      const t = state.jungleTrees[i];
      const tsx = t.x + t.lean - state.cameraX;
      const tsy = state.groundY - t.height;
      if (Math.hypot(sx - tsx, sy - tsy) < 62) {
        t.shake = 1.0;
        playCoconutSound();
        spawnParticles(t.x + t.lean, tsy + 14, 3, {
          minAng: Math.PI * 0.2,
          maxAng: Math.PI * 0.8,
          minSpd: 60,
          maxSpd: 140,
          minR: 22,
          maxR: 28,
          life: 1.15,
          gravity: 420,
          shape: 'emoji',
          emojis: ['🥥', '🥥', '🍌']
        });
        spawnParticles(t.x + t.lean, tsy, 10, {
          colors: ['#22c55e', '#4ade80', '#facc15'],
          minSpd: 60,
          maxSpd: 180,
          life: 0.7,
          gravity: 220,
          shape: 'rect'
        });
        state.floatingTexts.push({
          x: t.x + t.lean,
          y: tsy - 26,
          vy: -55,
          text: 'COCONUT! 🥥',
          life: 1.0,
          color: '#fef08a'
        });
        addStars(5, t.x + t.lean, tsy);
        handleCountingHit(t.x + t.lean, tsy);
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
  const effectivelySilent = isMuted() || (!isSfxEnabled() && !edu.voiceEnabled);
  if (effectivelySilent) {
    setMuted(false);
    if (!isSfxEnabled() && !edu.voiceEnabled) {
      setSfxEnabled(true);
    }
    if (isSfxEnabled()) {
      ensureAudio();
      playPopSound(1);
    }
  } else {
    setMuted(true);
  }
  syncParentModalUI();
});

starBadgeEl.addEventListener('click', () => {
  hideWelcome();
  ensureAudio();
  playChimeSound();
  spawnConfetti(truck.x, truck.y - 90, 26);
});

// Keyboard controls for desktop/laptop testing (ignored when typing in Name input!)
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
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
  buildParentModalUI();
  applyChildNameToDOM(edu.childName);
  renderEduHud();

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
