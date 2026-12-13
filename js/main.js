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
  TRAIL_STYLES,
  SCENES
} from './config.js';
import {
  state,
  truck,
  customTruck,
  savedTruckSlots,
  SAVED_SLOT_COUNT,
  input,
  getCurrentScene,
  saveCustomTruckState,
  saveSceneIndex,
  saveTruckToSlot,
  applySavedTruckSlot
} from './state.js';
import {
  isSfxEnabled,
  setSfxEnabled,
  isMuted,
  setMuted,
  isQuietMode,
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
  playCoconutSound,
  playConstructionBeepSound,
  playSirenSound,
  playCowMooSound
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
  spawnComet,
  clampBalloonsToViewport,
  spawnLearningToyAhead
} from './world.js';
import {
  triggerDriveBurst,
  triggerReverseBurst,
  triggerJump,
  triggerBlastOff,
  triggerHonk,
  triggerTurbo,
  triggerSmashDrop,
  update
} from './physics.js';
import { render, renderTruckPreview } from './renderer.js';
import {
  edu,
  LEARNING_MODES,
  getPossessiveName,
  setChildName,
  setLearningMode,
  setVoiceEnabled,
  setMissionsEnabled,
  getActiveLetterTarget,
  getPhonicsInfo,
  formatLetterDisplay,
  announceCurrentPrompt,
  handleColorHit,
  handleCountingHit,
  handleLetterPop,
  handleShapePop,
  pickNextMission,
  recordMissionEvent,
  speak,
  speakVocab,
  speakGarageVocab
} from './edu.js';
import { handleLearningToyPointer } from './learning-toys.js';
import { isTruckSleeping } from './parent-controls.js';
import {
  initParentControlsUI,
  requestAdultGate,
  isAnyParentFlowModalOpen,
  syncParentPeaceUI,
  syncShareButtonLabel,
  renderProfileManagerUI
} from './parent-ui.js';
import { getProfiles, getActiveProfile, switchProfile } from './profiles.js';
import {
  isGarageSurpriseUnlocked,
  getGarageSurpriseById,
  getUnreadStickerCount,
  setRewardUnlockedListener,
  recordRewardEvent
} from './rewards.js';
import { createStickerBookController } from './stickers.js';
import {
  familyModes,
  isStuntModeAvailable,
  isPassPlayActive,
  setCoopAutoCruise,
  triggerTurnHandoff,
  confirmTurnHandoff,
  formatTurnClock
} from './family-modes.js';
import {
  stuntState,
  startStuntRun,
  finishStuntRun,
  cancelStuntRun,
  getActiveProfileStuntBest
} from './stunt-mode.js';
import { handleExtraWorldPointer } from './extra-worlds.js';
import { createTrackBuilderController, launchCustomTrack } from './builder.js';
import {
  isSceneUnlocked,
  isSceneWeekendBonus,
  isFeatureUnlocked,
  registerEntitlementListener
} from './store.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const wrap = document.getElementById('canvas-wrap');

const gameTitleEl = document.getElementById('gameTitle');
const garageTitleEl = document.getElementById('garageTitle');
const eduBarEl = document.getElementById('eduBar');
const stuntHudBar = document.getElementById('stuntHudBar');
const passPlayBar = document.getElementById('passPlayBar');
const coopBackBtn = document.getElementById('coopBackBtn');
const coopAutoBtn = document.getElementById('coopAutoBtn');
const coopGoBtn = document.getElementById('coopGoBtn');
const coopJumpBtn = document.getElementById('coopJumpBtn');

const stuntFinishBackdrop = document.getElementById('stuntFinishBackdrop');
const stuntFinishClose = document.getElementById('stuntFinishClose');
const stuntBestBanner = document.getElementById('stuntBestBanner');
const stuntStatsGrid = document.getElementById('stuntStatsGrid');
const stuntReplayBtn = document.getElementById('stuntReplayBtn');
const stuntDoneBtn = document.getElementById('stuntDoneBtn');

const turnHandoffBackdrop = document.getElementById('turnHandoffBackdrop');
const turnFromAvatar = document.getElementById('turnFromAvatar');
const turnFromName = document.getElementById('turnFromName');
const turnNextAvatar = document.getElementById('turnNextAvatar');
const turnNextName = document.getElementById('turnNextName');
const turnHandoffTitle = document.getElementById('turnHandoffTitle');
const turnHandoffSub = document.getElementById('turnHandoffSub');
const turnReadyBtn = document.getElementById('turnReadyBtn');

const parentBtn = document.getElementById('parentBtn');
const parentHintEl = document.getElementById('parentHint');
const parentBackdrop = document.getElementById('parentBackdrop');
const parentClose = document.getElementById('parentClose');
const parentDone = document.getElementById('parentDone');
const childNameInput = document.getElementById('childNameInput');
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
const garagePreviewWrap = document.getElementById('garagePreviewWrap');
const garagePreviewCanvas = document.getElementById('garagePreviewCanvas');
const garagePreviewCtx = garagePreviewCanvas ? garagePreviewCanvas.getContext('2d') : null;
const garagePreviewName = document.getElementById('garagePreviewName');
const garageSurpriseNote = document.getElementById('garageSurpriseNote');
const savedSlotsRow = document.getElementById('savedSlotsRow');
const presetRow = document.getElementById('presetRow');
const sizeRow = document.getElementById('sizeRow');
const colorRow = document.getElementById('colorRow');
const styleRow = document.getElementById('styleRow');
const hornRow = document.getElementById('hornRow');
const trailRow = document.getElementById('trailRow');
const rimRow = document.getElementById('rimRow');
const eyesRow = document.getElementById('eyesRow');

const worldBackdrop = document.getElementById('worldBackdrop');
const worldClose = document.getElementById('worldClose');
const worldGrid = document.getElementById('worldGrid');
const worldOpenBuilderBtn = document.getElementById('worldOpenBuilderBtn');

const stickerBookBtn = document.getElementById('stickerBookBtn');
const trackBuilderBtn = document.getElementById('trackBuilderBtn');
const stickerBadgeDot = document.getElementById('stickerBadgeDot');
const profileQuickBtn = document.getElementById('profileQuickBtn');
const profileQuickAvatar = document.getElementById('profileQuickAvatar');
const profileQuickName = document.getElementById('profileQuickName');
const profilePickerBackdrop = document.getElementById('profilePickerBackdrop');
const profilePickerClose = document.getElementById('profilePickerClose');
const profilePickerGrid = document.getElementById('profilePickerGrid');

const rewardToast = document.getElementById('rewardToast');
const rewardToastIcon = document.getElementById('rewardToastIcon');
const rewardToastTitle = document.getElementById('rewardToastTitle');
const rewardToastSub = document.getElementById('rewardToastSub');

const sceneBtn = document.getElementById('sceneBtn');
const sceneIcon = document.getElementById('sceneIcon');
const soundBtn = document.getElementById('soundBtn');
const soundIcon = document.getElementById('soundIcon');
const welcomeBanner = document.getElementById('welcome-banner');

const btnBack = document.getElementById('btnBack');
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

function syncStickerBadgeUI() {
  if (!stickerBadgeDot) return;
  const count = getUnreadStickerCount();
  if (count > 0) {
    stickerBadgeDot.textContent = count > 9 ? '9+' : String(count);
    stickerBadgeDot.classList.remove('hidden');
  } else {
    stickerBadgeDot.classList.add('hidden');
  }
}

const stickerBook = createStickerBookController({
  onSyncModalState: () => syncModalOpenState(),
  onSyncStickerBadge: syncStickerBadgeUI
});

const trackBuilder = createTrackBuilderController({
  onSyncModalState: () => syncModalOpenState(),
  onDriveCustomTrack: () => {
    hideWelcome();
    ensureAudio();
    launchCustomTrack(spawnObstacleAt);
    playChimeSound();
    spawnConfetti(truck.x, truck.y - 85, 28);
    state.floatingTexts.push({
      x: truck.x,
      y: truck.y - 115 * truck.scale,
      vy: -58,
      text: 'MY CUSTOM TRACK! 🛠️🏁',
      life: 1.4,
      color: '#fef08a'
    });
    speak("Let's drive your custom track, " + edu.childName + '!', { priority: 'high' });
  }
});

if (trackBuilderBtn) {
  trackBuilderBtn.addEventListener('click', () => {
    if (!isFeatureUnlocked('track_builder')) return;
    hideWelcome();
    trackBuilder.open();
  });
}
if (worldOpenBuilderBtn) {
  worldOpenBuilderBtn.addEventListener('click', () => {
    if (!isFeatureUnlocked('track_builder')) return;
    closeWorldPicker();
    trackBuilder.open();
  });
}

function syncModalOpenState() {
  state.modalOpen = Boolean(
    (garageBackdrop && garageBackdrop.classList.contains('open')) ||
    (parentBackdrop && parentBackdrop.classList.contains('open')) ||
    (worldBackdrop && worldBackdrop.classList.contains('open')) ||
    (profilePickerBackdrop && profilePickerBackdrop.classList.contains('open')) ||
    (stuntFinishBackdrop && stuntFinishBackdrop.classList.contains('open')) ||
    (turnHandoffBackdrop && turnHandoffBackdrop.classList.contains('open')) ||
    stickerBook.isOpen() ||
    trackBuilder.isOpen() ||
    isAnyParentFlowModalOpen()
  );
}

let rewardToastTimer = null;
let lastToastKind = 'sticker';

function showRewardToast(rewards) {
  if (!rewards || !rewards.length) return;
  const primary = rewards.find((r) => r.kind === 'sticker') || rewards[0];
  lastToastKind = primary.kind;
  syncStickerBadgeUI();
  if (garageBackdrop && garageBackdrop.classList.contains('open')) {
    buildGarageUI();
  }
  if (!rewardToast) return;
  if (rewardToastIcon) rewardToastIcon.textContent = primary.icon;
  if (rewardToastTitle) rewardToastTitle.textContent = primary.title;
  if (rewardToastSub) rewardToastSub.textContent = primary.subtitle + ' — Tap!';
  rewardToast.classList.add('show');
  if (rewardToastTimer) clearTimeout(rewardToastTimer);
  rewardToastTimer = setTimeout(() => {
    rewardToast.classList.remove('show');
  }, 3800);
}

setRewardUnlockedListener(showRewardToast);

if (rewardToast) {
  rewardToast.addEventListener('click', () => {
    rewardToast.classList.remove('show');
    if (lastToastKind === 'garage') {
      openGarage();
    } else {
      const sc = getCurrentScene();
      const dioramaId = sc.isSnow ? 'snow' : sc.isSpace ? 'space' : sc.isJungle ? 'jungle' : 'park';
      stickerBook.open(dioramaId);
    }
  });
}

if (stickerBookBtn) {
  stickerBookBtn.addEventListener('click', () => {
    hideWelcome();
    const sc = getCurrentScene();
    const dioramaId = sc.isSnow ? 'snow' : sc.isSpace ? 'space' : sc.isJungle ? 'jungle' : 'park';
    stickerBook.open(dioramaId);
  });
}

function syncProfileQuickUI() {
  if (!profileQuickBtn) return;
  const profiles = getProfiles();
  const active = getActiveProfile();
  if (profiles.length <= 1) {
    profileQuickBtn.classList.add('hidden');
    return;
  }
  profileQuickBtn.classList.remove('hidden');
  profileQuickBtn.style.borderColor = active.color;
  if (profileQuickAvatar) profileQuickAvatar.textContent = active.avatar;
  if (profileQuickName) profileQuickName.textContent = active.name;
}

function closeProfilePicker() {
  if (profilePickerBackdrop) profilePickerBackdrop.classList.remove('open');
  syncModalOpenState();
}

function openProfilePicker() {
  hideWelcome();
  ensureAudio();
  if (!profilePickerGrid || !profilePickerBackdrop) return;
  const profiles = getProfiles();
  const active = getActiveProfile();
  profilePickerGrid.innerHTML = '';
  profiles.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'profile-big-tile' + (p.id === active.id ? ' active' : '');
    btn.dataset.profileId = p.id;
    const stkCount = (p.stickers && p.stickers.unlockedIds && p.stickers.unlockedIds.length) || 6;
    btn.innerHTML =
      '<span class="profile-big-circle" style="background:' +
      p.color +
      '">' +
      p.avatar +
      '</span><span class="profile-big-name">' +
      p.name +
      '</span><span class="profile-big-stickers">📒 ' +
      stkCount +
      ' stickers</span>';
    btn.addEventListener('click', () => {
      const changed = p.id !== getActiveProfile().id;
      if (changed) {
        switchProfile(p.id);
        syncEverythingForActiveProfile();
      }
      closeProfilePicker();
      playChimeSound();
      spawnConfetti(truck.x, truck.y - 80, 26);
      speak('Hi ' + edu.childName + "! Let's drive!");
    });
    profilePickerGrid.appendChild(btn);
  });
  profilePickerBackdrop.classList.add('open');
  syncModalOpenState();
  playPopSound(2);
}

if (profileQuickBtn) profileQuickBtn.addEventListener('click', openProfilePicker);
if (profilePickerClose) profilePickerClose.addEventListener('click', closeProfilePicker);
if (profilePickerBackdrop) {
  profilePickerBackdrop.addEventListener('click', (e) => {
    if (e.target === profilePickerBackdrop) closeProfilePicker();
  });
}

function syncEverythingForActiveProfile() {
  applyChildNameToDOM(edu.childName);
  applyTruckScale();
  syncTopTruckButtons();
  syncEntitlementGatedUI({ skipReseed: true });
  seedWorldForCurrentScene();
  refreshActiveBalloonsForEdu();
  if (edu.learningMode !== 'free') {
    spawnLearningToyAhead();
  }
  buildGarageUI();
  renderSavedSlotsUI();
  syncGarageSelection();
  renderEduHud();
  syncStickerBadgeUI();
  syncProfileQuickUI();
  syncFamilyModesUI();
  stickerBook.refresh();
  trackBuilder.refresh();
  starCountEl.textContent = String(state.stars);
  bestCountEl.textContent = String(state.bestScore);
}

// ------------------------------------------------------------
// BLOCK 5: GHOST STUNT TRACK, PASS-AND-PLAY & CO-OP UI
// ------------------------------------------------------------
let lastStuntHudKey = '';
let lastPassHudKey = '';

function renderStuntHud(force = false) {
  if (!stuntHudBar) return;
  if (!isStuntModeAvailable()) {
    if (!stuntHudBar.classList.contains('hidden')) {
      stuntHudBar.classList.add('hidden');
      stuntHudBar.innerHTML = '';
      lastStuntHudKey = '';
    }
    return;
  }

  stuntHudBar.classList.remove('hidden');

  if (stuntState.status === 'running') {
    const secs = Math.ceil(stuntState.remainingSec);
    const key = 'run|' + secs + '|' + stuntState.score + '|' + stuntState.flips + '|' + stuntState.hoops + '|' + stuntState.gates;
    if (!force && key === lastStuntHudKey) return;
    lastStuntHudKey = key;

    const ghostTag = stuntState.ghostFrames.length > 1 ? '<span>👻</span>' : '';
    stuntHudBar.innerHTML =
      '<div class="stunt-live-pill">' +
      ghostTag +
      '<span>⏱️ ' + secs + 's</span>' +
      '<span>🏆 ' + stuntState.score + '</span>' +
      '<span>🔄 ' + stuntState.flips + '</span>' +
      '<span>🔥 ' + stuntState.hoops + '</span>' +
      '<button type="button" id="stuntFinishNowBtn" class="stunt-finish-now-btn">🏁 Finish</button>' +
      '</div>';

    const finishBtn = document.getElementById('stuntFinishNowBtn');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        ensureAudio();
        finishStuntRun();
      });
    }
    return;
  }

  const best = getActiveProfileStuntBest();
  const hasGhost = best.frames && best.frames.length > 1;
  const key = 'idle|' + best.bestScore + '|' + (hasGhost ? 1 : 0);
  if (!force && key === lastStuntHudKey) return;
  lastStuntHudKey = key;

  stuntHudBar.innerHTML =
    '<button type="button" id="stuntStartBtn" class="stunt-start-btn">' +
    (hasGhost ? '👻 Race My Ghost! (Best: ' + best.bestScore + ')' : '🏁 Start 60s Stunt Run!') +
    '</button>';

  const startBtn = document.getElementById('stuntStartBtn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      hideWelcome();
      ensureAudio();
      startStuntRun();
    });
  }
}

function renderPassPlayHud(force = false) {
  if (!passPlayBar) return;
  if (!isPassPlayActive() || familyModes.handoffPending) {
    if (!passPlayBar.classList.contains('hidden')) {
      passPlayBar.classList.add('hidden');
      passPlayBar.innerHTML = '';
      lastPassHudKey = '';
    }
    return;
  }

  const active = getActiveProfile();
  const clock = formatTurnClock();
  const key = active.id + '|' + active.name + '|' + clock;
  if (!force && key === lastPassHudKey) return;
  lastPassHudKey = key;

  passPlayBar.classList.remove('hidden');
  passPlayBar.innerHTML =
    '<div class="pass-play-pill">' +
    '<span>🤝 ' + active.avatar + ' ' + active.name + ' · ' + clock + '</span>' +
    '<button type="button" id="passSwapNowBtn" class="pass-swap-btn">🔄 Next</button>' +
    '</div>';

  const swapBtn = document.getElementById('passSwapNowBtn');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      hideWelcome();
      ensureAudio();
      if (stuntState.status === 'running') cancelStuntRun();
      triggerTurnHandoff();
    });
  }
}

function syncCoopBarUI() {
  if (coopAutoBtn) {
    coopAutoBtn.classList.toggle('on', familyModes.coopAutoCruise);
    coopAutoBtn.textContent = familyModes.coopAutoCruise ? '🚗 Cruise' : '🚗 Auto';
  }
}

function syncFamilyModesUI() {
  renderStuntHud(true);
  renderPassPlayHud(true);
  syncCoopBarUI();
  requestAnimationFrame(resize);
}

function closeStuntSummary() {
  if (stuntFinishBackdrop) stuntFinishBackdrop.classList.remove('open');
  stuntState.status = 'idle';
  renderStuntHud(true);
  syncModalOpenState();
}

function openStuntSummary(summary) {
  if (!stuntFinishBackdrop || !summary) return;
  if (stuntBestBanner) {
    stuntBestBanner.textContent = summary.isNewBest
      ? '🎉 New Personal Best Ghost Saved!'
      : '🌟 Awesome Stunt Run, ' + summary.childName + '! Best: ' + summary.bestScore;
  }
  if (stuntStatsGrid) {
    stuntStatsGrid.innerHTML =
      '<div class="stunt-stat-card"><div class="stunt-stat-val">' + summary.score + '</div><div class="stunt-stat-lbl">🏆 Stunt Score</div></div>' +
      '<div class="stunt-stat-card"><div class="stunt-stat-val">' + summary.flips + '</div><div class="stunt-stat-lbl">🔄 Flips</div></div>' +
      '<div class="stunt-stat-card"><div class="stunt-stat-val">' + summary.hoops + '</div><div class="stunt-stat-lbl">🔥 Hoops</div></div>' +
      '<div class="stunt-stat-card"><div class="stunt-stat-val">' + summary.gates + '</div><div class="stunt-stat-lbl">🌈 Color Gates</div></div>';
  }
  stuntFinishBackdrop.classList.add('open');
  syncModalOpenState();
}

if (stuntFinishClose) stuntFinishClose.addEventListener('click', closeStuntSummary);
if (stuntDoneBtn) stuntDoneBtn.addEventListener('click', closeStuntSummary);
if (stuntReplayBtn) {
  stuntReplayBtn.addEventListener('click', () => {
    closeStuntSummary();
    ensureAudio();
    startStuntRun();
  });
}

function openTurnHandoff(fromProf, nextProf) {
  if (!turnHandoffBackdrop || !fromProf || !nextProf) return;
  if (turnFromAvatar) {
    turnFromAvatar.textContent = fromProf.avatar;
    turnFromAvatar.style.background = fromProf.color;
  }
  if (turnFromName) turnFromName.textContent = fromProf.name;
  if (turnNextAvatar) {
    turnNextAvatar.textContent = nextProf.avatar;
    turnNextAvatar.style.background = nextProf.color;
  }
  if (turnNextName) turnNextName.textContent = nextProf.name;
  if (turnHandoffTitle) turnHandoffTitle.textContent = 'Awesome drive, ' + fromProf.name + '!';
  if (turnHandoffSub) turnHandoffSub.textContent = "Now it's " + nextProf.name + "'s turn! Hand over the phone! 🤝";
  if (turnReadyBtn) turnReadyBtn.textContent = 'Ready, ' + nextProf.name + "! Let's Drive! 🏁";

  turnHandoffBackdrop.classList.add('open');
  renderPassPlayHud(true);
  syncModalOpenState();
  playChimeSound();
  speak('Great job, ' + fromProf.name + '! Hand the phone to ' + nextProf.name + '!', { priority: 'high' });
}

if (turnReadyBtn) {
  turnReadyBtn.addEventListener('click', () => {
    ensureAudio();
    if (turnHandoffBackdrop) turnHandoffBackdrop.classList.remove('open');
    const switched = confirmTurnHandoff();
    syncEverythingForActiveProfile();
    syncModalOpenState();
    playChimeSound();
    spawnConfetti(truck.x, truck.y - 80, 28);
    if (switched) {
      speak("It's " + switched.name + "'s turn! Let's go!", { priority: 'high' });
    }
  });
}

stuntState.onHudUpdate = () => renderStuntHud(false);
stuntState.onRunFinished = (summary) => openStuntSummary(summary);

familyModes.onChanged = () => syncFamilyModesUI();
familyModes.onTurnWarn = (nextProf) => {
  speak('Almost ' + nextProf.name + "'s turn!", { priority: 'low' });
};
familyModes.onTurnHandoff = (fromProf, nextProf) => openTurnHandoff(fromProf, nextProf);

// Smooth periodic Pass-and-Play clock label refresh
setInterval(() => {
  if (isPassPlayActive() && !familyModes.handoffPending) {
    renderPassPlayHud(false);
  }
}, 250);

// ------------------------------------------------------------
// CHILD NAME PERSONALIZATION & VISUAL-FIRST PRE-READER HUD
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
  if (garagePreviewName && state.truckIndex === 5) {
    garagePreviewName.textContent = customTruck.name;
  }
  syncShareButtonLabel(name);
}

function createShapeSvgMarkup(shapeId) {
  const common = 'fill="#38bdf8" stroke="#0f172a" stroke-width="2"';
  if (shapeId === 'circle') {
    return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" ' + common + '/></svg>';
  }
  if (shapeId === 'square') {
    return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5" ' + common + '/></svg>';
  }
  if (shapeId === 'triangle') {
    return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,3 21,20 3,20" ' + common + '/></svg>';
  }
  if (shapeId === 'diamond') {
    return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2.5 21,12 12,21.5 3,12" ' + common + '/></svg>';
  }
  if (shapeId === 'heart') {
    return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C7 16 3.5 13 3.5 8.8 3.5 6 5.7 4 8.3 4c1.6 0 3 .9 3.7 2.2C12.7 4.9 14.1 4 15.7 4c2.6 0 4.8 2 4.8 4.8 0 4.2-3.5 7.2-8.5 11.7z" fill="#f43f5e" stroke="#0f172a" stroke-width="2"/></svg>';
  }
  return '<svg class="edu-shape-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2.5 14.9,8.5 21.5,9.4 16.7,14 17.9,20.5 12,17.4 6.1,20.5 7.3,14 2.5,9.4 9.1,8.5" fill="#facc15" stroke="#0f172a" stroke-width="1.8"/></svg>';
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
      txt.textContent = edu.targetColor.name.toUpperCase();
      pill.appendChild(swatch);
      pill.appendChild(txt);
    } else if (edu.learningMode === 'counting') {
      const numTxt = document.createElement('span');
      numTxt.textContent = '🔢 ' + edu.countValue + '/10';
      const dots = document.createElement('span');
      dots.className = 'edu-count-dots';
      const filledInFive = edu.countValue === 0 ? 0 : ((edu.countValue - 1) % 5) + 1;
      for (let i = 0; i < 5; i++) {
        const dot = document.createElement('span');
        dot.className = 'edu-count-dot' + (i < filledInFive ? ' filled' : '');
        dots.appendChild(dot);
      }
      pill.appendChild(numTxt);
      pill.appendChild(dots);
    } else if (edu.learningMode === 'abcs') {
      const targetL = getActiveLetterTarget();
      const ph = getPhonicsInfo(targetL);
      if (edu.abcPhase === 'name') {
        const icon = document.createElement('span');
        icon.className = 'edu-phonics-badge';
        icon.textContent = ph.emoji;
        pill.appendChild(icon);
        edu.abcNameLetters.forEach((ch, idx) => {
          const tile = document.createElement('span');
          tile.className =
            'name-letter-tile' +
            (idx < edu.abcNameIdx ? ' done' : idx === edu.abcNameIdx ? ' active' : '');
          tile.textContent = idx === edu.abcNameIdx ? formatLetterDisplay(ch) : ch;
          pill.appendChild(tile);
        });
      } else {
        const icon = document.createElement('span');
        icon.className = 'edu-phonics-badge';
        icon.textContent = ph.emoji;
        const tile = document.createElement('span');
        tile.className = 'name-letter-tile active';
        tile.textContent = formatLetterDisplay(targetL);
        const word = document.createElement('span');
        word.textContent = edu.phonicsEnabled ? ph.word : 'Letter';
        pill.appendChild(icon);
        pill.appendChild(tile);
        pill.appendChild(word);
      }
    } else if (edu.learningMode === 'shapes' && edu.targetShape) {
      const shapeWrap = document.createElement('span');
      shapeWrap.innerHTML = createShapeSvgMarkup(edu.targetShape.id);
      const txt = document.createElement('span');
      txt.textContent = edu.targetShape.name.toUpperCase();
      pill.appendChild(shapeWrap);
      pill.appendChild(txt);
    } else if (edu.learningMode === 'patterns' && edu.targetPattern) {
      const seqWrap = document.createElement('span');
      seqWrap.className = 'edu-pattern-dots';
      edu.targetPattern.sequence.forEach((col) => {
        const d = document.createElement('span');
        d.className = 'edu-pattern-dot';
        d.style.background = col.hex;
        seqWrap.appendChild(d);
      });
      const q = document.createElement('span');
      q.className = 'edu-pattern-q';
      q.textContent = '?';
      seqWrap.appendChild(q);
      pill.appendChild(seqWrap);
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
  } else if (isQuietMode()) {
    soundIcon.textContent = '🤫';
    soundBtn.title = 'Quiet Mode (Soft Chimes) — Tap to Mute';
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
  syncParentPeaceUI();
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
  syncModalOpenState();
  playPopSound(3);
}

function closeParentSettings() {
  if (childNameInput) {
    setChildName(childNameInput.value);
  }
  parentBackdrop.classList.remove('open');
  syncModalOpenState();
  refreshActiveBalloonsForEdu();
  if (edu.learningMode !== 'free') {
    spawnLearningToyAhead();
  }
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
      requestAdultGate('Quick check to open Parent Settings:', openParentSettings);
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
    renderProfileManagerUI();
    syncProfileQuickUI();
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
// GARAGE, LIVE PREVIEW, SAVED SLOTS & TRUCK SWITCHING
// ------------------------------------------------------------
const garagePreviewState = {
  bounce: 0,
  bounceVel: 0,
  happyTimer: 0,
  honkTimer: 0,
  headlightFlash: 0
};

function nudgeGaragePreview(honk = false) {
  garagePreviewState.bounceVel = -165;
  garagePreviewState.happyTimer = 0.85;
  if (honk) {
    garagePreviewState.honkTimer = 0.5;
    garagePreviewState.headlightFlash = 0.6;
  }
}

function stepAndRenderGaragePreview(dt, now) {
  if (!garagePreviewCanvas || !garagePreviewCtx || !garageBackdrop.classList.contains('open')) return;
  const rect = garagePreviewCanvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.floor(rect.width * dpr);
  const targetH = Math.floor(rect.height * dpr);
  if (garagePreviewCanvas.width !== targetW || garagePreviewCanvas.height !== targetH) {
    garagePreviewCanvas.width = targetW;
    garagePreviewCanvas.height = targetH;
  }
  garagePreviewCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Spring suspension bounce for live preview delight
  const acc = -150 * garagePreviewState.bounce - 10 * garagePreviewState.bounceVel;
  garagePreviewState.bounceVel += acc * dt;
  garagePreviewState.bounce += garagePreviewState.bounceVel * dt;
  if (garagePreviewState.happyTimer > 0) garagePreviewState.happyTimer = Math.max(0, garagePreviewState.happyTimer - dt);
  if (garagePreviewState.honkTimer > 0) garagePreviewState.honkTimer = Math.max(0, garagePreviewState.honkTimer - dt);
  if (garagePreviewState.headlightFlash > 0) garagePreviewState.headlightFlash = Math.max(0, garagePreviewState.headlightFlash - dt);

  renderTruckPreview(garagePreviewCtx, rect.width, rect.height, now, garagePreviewState);
}

function hideWelcome() {
  if (!state.interacted) {
    state.interacted = true;
    if (welcomeBanner) welcomeBanner.classList.add('hidden');
    if (gameTitleEl) gameTitleEl.classList.add('hidden');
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

function syncTopTruckButtons() {
  truckBtns.forEach((btn, i) => btn.classList.toggle('active', i === state.truckIndex));
}

function switchTruck(idx) {
  hideWelcome();
  ensureAudio();
  state.truckIndex = idx;
  applyPresetToCustom(idx);
  saveCustomTruckState();
  syncTopTruckButtons();
  syncGarageSelection();
  nudgeGaragePreview(false);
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

function showGarageSurpriseHint(rewardId) {
  const def = getGarageSurpriseById(rewardId);
  if (!def) return;
  if (garageSurpriseNote) {
    garageSurpriseNote.textContent = '🎁 ' + def.name + ': ' + def.hint;
    garageSurpriseNote.classList.remove('hidden');
  }
  playPopSound(0);
  speak('Surprise! ' + def.hint, { priority: 'low', cooldownMs: 1100 });
}

function hideGarageSurpriseHint() {
  if (garageSurpriseNote) garageSurpriseNote.classList.add('hidden');
}

function openGarage() {
  hideWelcome();
  ensureAudio();
  hideGarageSurpriseHint();
  buildGarageUI();
  garageBackdrop.classList.add('open');
  syncModalOpenState();
  nudgeGaragePreview(false);
  playPopSound(2);
}

function closeGarage() {
  garageBackdrop.classList.remove('open');
  syncModalOpenState();
  saveCustomTruckState();
  truck.suspVel -= 180;
  truck.happyTimer = 1.0;
  playChimeSound();
  spawnConfetti(truck.x, truck.y - 60 * truck.scale, 22);
}

function applyTruckScale() {
  const widthScale = state.W < 480 ? 0.84 : 1.05;
  const heightCap = state.H < 340 ? Math.max(0.68, state.H / 345) : 1.05;
  const baseScale = Math.min(widthScale, heightCap);
  const sizeDef = TRUCK_SIZES.find((s) => s.id === customTruck.size) || TRUCK_SIZES[1];
  truck.scale = baseScale * sizeDef.mult;
}

function getTopperIcon(styleId) {
  const found = TOPPER_STYLES.find((s) => s.id === styleId);
  return found ? found.icon : '🚚';
}

function renderSavedSlotsUI() {
  if (!savedSlotsRow) return;
  savedSlotsRow.innerHTML = '';

  for (let i = 0; i < SAVED_SLOT_COUNT; i++) {
    const snap = savedTruckSlots[i];
    const card = document.createElement('div');
    card.className = 'saved-slot-card' + (snap ? ' filled' : '');

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'saved-slot-load';

    if (snap) {
      const dot = document.createElement('span');
      dot.className = 'saved-slot-dot';
      dot.style.background = snap.bodyMain;
      dot.textContent = getTopperIcon(snap.style);
      const label = document.createElement('span');
      label.textContent = '#' + (i + 1);
      loadBtn.appendChild(dot);
      loadBtn.appendChild(label);
      loadBtn.title = 'Load Saved Truck #' + (i + 1);
      loadBtn.setAttribute('aria-label', 'Load Saved Truck ' + (i + 1));
      loadBtn.addEventListener('click', () => {
        ensureAudio();
        if (applySavedTruckSlot(i)) {
          applyTruckScale();
          syncTopTruckButtons();
          syncGarageSelection();
          nudgeGaragePreview(true);
          playChimeSound();
        }
      });

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'saved-slot-save';
      saveBtn.textContent = '💾';
      saveBtn.title = 'Overwrite Slot #' + (i + 1);
      saveBtn.setAttribute('aria-label', 'Save Current Truck to Slot ' + (i + 1));
      saveBtn.addEventListener('click', () => {
        ensureAudio();
        saveTruckToSlot(i);
        nudgeGaragePreview(false);
        playPopSound(3);
        renderSavedSlotsUI();
      });

      card.appendChild(loadBtn);
      card.appendChild(saveBtn);
    } else {
      loadBtn.textContent = '➕ Save #' + (i + 1);
      loadBtn.title = 'Save Current Truck to Slot #' + (i + 1);
      loadBtn.setAttribute('aria-label', 'Save Current Truck to Slot ' + (i + 1));
      loadBtn.addEventListener('click', () => {
        ensureAudio();
        saveTruckToSlot(i);
        nudgeGaragePreview(false);
        playChimeSound();
        renderSavedSlotsUI();
      });
      card.appendChild(loadBtn);
    }

    savedSlotsRow.appendChild(card);
  }
}

function syncGarageSelection() {
  if (garagePreviewName) {
    garagePreviewName.textContent = customTruck.name;
  }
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
  if (trailRow) {
    trailRow.querySelectorAll('.swatch-btn').forEach((b) => {
      b.classList.toggle('selected', b.dataset.trail === (customTruck.trail || 'classic'));
    });
  }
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
    btn.setAttribute('aria-label', t.name);
    btn.addEventListener('click', () => {
      hideGarageSurpriseHint();
      switchTruck(idx);
    });
    presetRow.appendChild(btn);
  });

  if (sizeRow) {
    const sizeVocab = {
      mini: 'Mini truck! So small!',
      normal: 'Normal size truck!',
      mega: 'Mega truck! So big!'
    };
    sizeRow.innerHTML = '';
    TRUCK_SIZES.forEach((sz, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn label-btn';
      btn.dataset.size = sz.id;
      btn.textContent = sz.label;
      btn.addEventListener('click', () => {
        ensureAudio();
        hideGarageSurpriseHint();
        customTruck.size = sz.id;
        applyTruckScale();
        saveCustomTruckState();
        truck.suspVel -= 150;
        nudgeGaragePreview(false);
        playPopSound(idx + 1);
        speakGarageVocab(sizeVocab[sz.id] || sz.label);
        syncGarageSelection();
      });
      sizeRow.appendChild(btn);
    });
  }

  colorRow.innerHTML = '';
  const paintNames = ['Red', 'Green', 'Blue', 'Orange', 'Purple', 'Pink'];
  PAINT_COLORS.forEach((c, idx) => {
    const paintName = paintNames[idx] || 'Bright';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.dataset.color = c.main;
    btn.style.background = c.main;
    btn.setAttribute('aria-label', paintName + ' Paint');
    btn.addEventListener('click', () => {
      ensureAudio();
      hideGarageSurpriseHint();
      customTruck.bodyMain = c.main;
      customTruck.bodyDark = c.dark;
      customTruck.accent = c.accent;
      saveCustomTruckState();
      nudgeGaragePreview(false);
      playPopSound(1);
      speakGarageVocab(paintName + ' paint!');
      syncGarageSelection();
    });
    colorRow.appendChild(btn);
  });

  styleRow.innerHTML = '';
  TOPPER_STYLES.forEach((s) => {
    const unlocked = !s.rewardId || isGarageSurpriseUnlocked(s.rewardId);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (unlocked ? '' : ' mystery-swatch');
    btn.dataset.style = s.id;
    btn.textContent = unlocked ? s.icon : '🎁';
    btn.title = unlocked ? s.label : 'Play Surprise Topper';
    btn.setAttribute('aria-label', unlocked ? s.label : 'Play Surprise Topper');
    btn.addEventListener('click', () => {
      ensureAudio();
      if (!unlocked) {
        showGarageSurpriseHint(s.rewardId);
        return;
      }
      hideGarageSurpriseHint();
      customTruck.style = s.id;
      saveCustomTruckState();
      nudgeGaragePreview(false);
      playPopSound(2);
      speakGarageVocab(s.label + '!');
      syncGarageSelection();
    });
    styleRow.appendChild(btn);
  });

  hornRow.innerHTML = '';
  HORN_STYLES.forEach((h) => {
    const unlocked = !h.rewardId || isGarageSurpriseUnlocked(h.rewardId);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn label-btn' + (unlocked ? '' : ' mystery-swatch');
    btn.dataset.horn = h.id;
    btn.textContent = unlocked ? h.label : '🎁 Surprise';
    btn.setAttribute('aria-label', unlocked ? h.label : 'Play Surprise Horn');
    btn.addEventListener('click', () => {
      ensureAudio();
      if (!unlocked) {
        showGarageSurpriseHint(h.rewardId);
        return;
      }
      hideGarageSurpriseHint();
      customTruck.horn = h.id;
      saveCustomTruckState();
      nudgeGaragePreview(true);
      playHonkSound(state.truckIndex, h.id);
      syncGarageSelection();
    });
    hornRow.appendChild(btn);
  });

  if (trailRow) {
    trailRow.innerHTML = '';
    TRAIL_STYLES.forEach((tr) => {
      const unlocked = !tr.rewardId || isGarageSurpriseUnlocked(tr.rewardId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn label-btn' + (unlocked ? '' : ' mystery-swatch');
      btn.dataset.trail = tr.id;
      btn.textContent = unlocked ? tr.label : '🎁 Surprise';
      btn.setAttribute('aria-label', unlocked ? tr.label : 'Play Surprise Trail');
      btn.addEventListener('click', () => {
        ensureAudio();
        if (!unlocked) {
          showGarageSurpriseHint(tr.rewardId);
          return;
        }
        hideGarageSurpriseHint();
        customTruck.trail = tr.id;
        saveCustomTruckState();
        nudgeGaragePreview(false);
        playPopSound(3);
        speakGarageVocab(tr.label.replace(/^[^\w]+/, '') + ' trail!');
        syncGarageSelection();
      });
      trailRow.appendChild(btn);
    });
  }

  rimRow.innerHTML = '';
  RIM_COLORS.forEach((r) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (r.id === '#f8fafc' ? ' light-swatch' : '');
    btn.dataset.rim = r.id;
    btn.style.background = r.bg;
    btn.textContent = r.icon;
    btn.title = r.label || r.id;
    btn.setAttribute('aria-label', r.label || 'Wheel Rims');
    btn.addEventListener('click', () => {
      ensureAudio();
      hideGarageSurpriseHint();
      customTruck.rimColor = r.id;
      saveCustomTruckState();
      nudgeGaragePreview(false);
      playPopSound(3);
      speakGarageVocab(r.label || 'Cool wheels!');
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
      hideGarageSurpriseHint();
      customTruck.eyes = ey.id;
      saveCustomTruckState();
      nudgeGaragePreview(false);
      playPopSound(2);
      speakGarageVocab(ey.id === 'shades' ? 'Cool sunglasses!' : ey.id === 'stars' ? 'Star eyes!' : 'Cute eyes!');
      syncGarageSelection();
    });
    eyesRow.appendChild(btn);
  });

  renderSavedSlotsUI();
  syncGarageSelection();
}

// ------------------------------------------------------------
// VISUAL WORLD PICKER MODAL & ZERO-PADLOCK ENTITLEMENTS
// ------------------------------------------------------------
function syncSceneButtonUI() {
  const sc = getCurrentScene();
  if (sceneIcon) sceneIcon.textContent = sc.icon;
  if (sceneBtn) sceneBtn.title = 'World: ' + sc.name;
  if (worldGrid) {
    worldGrid.querySelectorAll('.world-tile').forEach((tile) => {
      tile.classList.toggle('selected', Number(tile.dataset.sceneIdx) === state.sceneIndex);
    });
  }
}

function buildWorldPickerUI() {
  if (!worldGrid) return;
  worldGrid.innerHTML = '';
  SCENES.forEach((sc, idx) => {
    // Zero-padlock toddler UX: simply omit unowned expansion worlds rather than teasing with locks/prices!
    if (!isSceneUnlocked(sc.id)) return;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'world-tile';
    tile.dataset.sceneIdx = String(idx);
    tile.dataset.sceneId = sc.id;
    tile.style.background = 'linear-gradient(180deg, ' + sc.skyTop + ' 0%, ' + sc.skyBottom + ' 76%)';
    tile.setAttribute('aria-label', 'Play in ' + sc.name);

    const ground = document.createElement('span');
    ground.className = 'world-tile-ground';
    ground.style.background = sc.dirtMain;
    ground.style.borderTop = '5px solid ' + sc.groundTop;

    const icon = document.createElement('span');
    icon.className = 'world-tile-icon';
    icon.textContent = sc.icon;

    const name = document.createElement('span');
    name.className = 'world-tile-name';
    name.textContent = sc.name;

    tile.appendChild(ground);
    tile.appendChild(icon);
    tile.appendChild(name);

    if (isSceneWeekendBonus(sc.id)) {
      const wkBadge = document.createElement('span');
      wkBadge.className = 'world-tile-weekend-badge';
      wkBadge.textContent = '🎁 Weekend Free!';
      tile.appendChild(wkBadge);
    }

    tile.addEventListener('click', () => {
      selectScene(idx);
      closeWorldPicker();
    });
    worldGrid.appendChild(tile);
  });
  syncSceneButtonUI();
}

function syncEntitlementGatedUI({ skipReseed = false } = {}) {
  const builderUnlocked = isFeatureUnlocked('track_builder');
  if (trackBuilderBtn) {
    trackBuilderBtn.classList.toggle('hidden', !builderUnlocked);
  }
  if (worldOpenBuilderBtn) {
    worldOpenBuilderBtn.classList.toggle('hidden', !builderUnlocked);
  }
  if (!builderUnlocked && trackBuilder.isOpen()) {
    trackBuilder.close();
  }

  // Gracefully return to Sunny Park if active world is no longer entitled (e.g., weekend ended or preview reset)
  const curScene = getCurrentScene();
  if (!isSceneUnlocked(curScene.id)) {
    state.sceneIndex = 0;
    saveSceneIndex();
    if (!skipReseed) {
      seedWorldForCurrentScene();
    }
  }

  buildWorldPickerUI();
}

registerEntitlementListener(() => syncEntitlementGatedUI());

function openWorldPicker() {
  hideWelcome();
  ensureAudio();
  buildWorldPickerUI();
  if (worldBackdrop) worldBackdrop.classList.add('open');
  syncModalOpenState();
  playPopSound(2);
}

function closeWorldPicker() {
  if (worldBackdrop) worldBackdrop.classList.remove('open');
  syncModalOpenState();
}

function selectScene(idx) {
  hideWelcome();
  ensureAudio();
  const normalized = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  if (!isSceneUnlocked(SCENES[normalized].id)) return;
  state.sceneIndex = normalized;
  saveSceneIndex();
  const sc = getCurrentScene();
  syncSceneButtonUI();
  seedWorldForCurrentScene();
  recordRewardEvent('worldVisit', sc.id);

  if (sc.isSnow) {
    playSleighBellsSound();
  } else if (sc.isSpace) {
    playUfoSound();
  } else if (sc.isJungle) {
    playDinoRoarSound();
  } else if (sc.isConstruction) {
    playConstructionBeepSound();
  } else if (sc.isFireTown) {
    playSirenSound();
  } else if (sc.isFarm) {
    playCowMooSound();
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
  const prevGroundY = state.groundY;
  const prevH = state.H;
  const rect = wrap.getBoundingClientRect();
  state.W = Math.max(320, rect.width);
  state.H = Math.max(200, rect.height);
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(state.W * state.dpr);
  canvas.height = Math.floor(state.H * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

  state.groundY = Math.floor(state.H * 0.79);
  applyTruckScale();
  if (truck.onGround) {
    truck.y = state.groundY;
  }
  clampBalloonsToViewport(prevGroundY, prevH);
  if (state.santaSleigh.active) {
    state.santaSleigh.y = Math.max(58, Math.min(state.groundY - 90, state.H * 0.21));
  }
  if (state.ufo.active) {
    state.ufo.y = Math.max(58, Math.min(state.groundY - 90, state.H * 0.22));
  }
}

window.addEventListener('resize', resize);

// Canvas tap/touch interactions!
function handleCanvasPointer(clientX, clientY) {
  if (isTruckSleeping()) return;
  hideWelcome();
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const wx = sx + state.cameraX;
  const sc = getCurrentScene();

  // 0. Check interactive Montessori learning set-pieces (Shape Bridges, Cranes, Pattern Barrels, Phonics Crates)
  if (handleLearningToyPointer(sx, sy, wx)) {
    return;
  }

  // 0b. Check Construction, Fire Town & Farm interactive buddies & set-pieces!
  if (handleExtraWorldPointer(sx, sy, wx)) {
    return;
  }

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
          speakVocab('Rain washes the mud clean!');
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

if (btnBack) {
  bindHoldButton(
    btnBack,
    () => {
      input.holdingReverse = true;
      triggerReverseBurst();
    },
    () => {
      input.holdingReverse = false;
    }
  );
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

// Parent + Toddler Co-Op Grown-Up Driver Bar controls
if (coopBackBtn) {
  bindHoldButton(
    coopBackBtn,
    () => {
      setCoopAutoCruise(false);
      input.holdingReverse = true;
      triggerReverseBurst();
    },
    () => {
      input.holdingReverse = false;
    }
  );
}
if (coopGoBtn) {
  bindHoldButton(
    coopGoBtn,
    () => {
      input.holdingGo = true;
      triggerDriveBurst();
    },
    () => {
      input.holdingGo = false;
    }
  );
}
if (coopJumpBtn) {
  bindHoldButton(coopJumpBtn, () => triggerJump(false));
}
if (coopAutoBtn) {
  coopAutoBtn.addEventListener('click', () => {
    hideWelcome();
    ensureAudio();
    setCoopAutoCruise(!familyModes.coopAutoCruise);
    playPopSound(familyModes.coopAutoCruise ? 3 : 1);
    syncCoopBarUI();
  });
}

customizeBtn.addEventListener('click', openGarage);
garageClose.addEventListener('click', closeGarage);
garageDone.addEventListener('click', closeGarage);
garageBackdrop.addEventListener('click', (e) => {
  if (e.target === garageBackdrop) closeGarage();
});
if (garagePreviewWrap) {
  garagePreviewWrap.addEventListener('click', () => {
    ensureAudio();
    playHonkSound(state.truckIndex, customTruck.horn);
    nudgeGaragePreview(true);
  });
}

if (worldClose) worldClose.addEventListener('click', closeWorldPicker);
if (worldBackdrop) {
  worldBackdrop.addEventListener('click', (e) => {
    if (e.target === worldBackdrop) closeWorldPicker();
  });
}

truckBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => switchTruck(idx));
});

sceneBtn.addEventListener('click', openWorldPicker);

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
    triggerReverseBurst();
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
  const nowSec = ts / 1000;
  update(dt);
  render(ctx, nowSec);
  stepAndRenderGaragePreview(dt, nowSec);
  rafId = requestAnimationFrame(loop);
}

function init() {
  resize();
  initSky();
  buildGarageUI();
  syncEntitlementGatedUI({ skipReseed: true });
  buildParentModalUI();
  initParentControlsUI({
    onOpenParentSettings: openParentSettings,
    onCloseParentForPreview: () => {
      parentBackdrop.classList.remove('open');
      syncModalOpenState();
    },
    onSyncModalState: syncModalOpenState,
    onSyncParentModal: syncParentModalUI,
    onHideWelcome: hideWelcome,
    onRenderEduHud: renderEduHud,
    onProfileChanged: syncEverythingForActiveProfile,
    onFamilyModesChanged: syncFamilyModesUI,
    onEntitlementsChanged: () => syncEntitlementGatedUI(),
    onResize: resize
  });
  syncTopTruckButtons();
  syncSceneButtonUI();
  applyChildNameToDOM(edu.childName);
  renderEduHud();
  syncStickerBadgeUI();
  syncProfileQuickUI();
  syncFamilyModesUI();

  const sc = getCurrentScene();
  if (sc.isSnow || sc.isSpace || sc.isJungle || sc.isConstruction || sc.isFireTown || sc.isFarm) {
    seedWorldForCurrentScene();
  } else {
    // Seed exciting immediate toys right in view: Car -> Mud -> Gift Box -> Trampoline -> Bubble Wash!
    spawnObstacleAt(420, 'car');
    spawnObstacleAt(690, 'mud');
    spawnObstacleAt(960, 'gift');
    spawnObstacleAt(1240, 'trampoline');
    spawnObstacleAt(1540, 'carwash');
    state.nextSpawnX = 1850;
  }
  if (edu.learningMode !== 'free') {
    spawnLearningToyAhead();
  }
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
