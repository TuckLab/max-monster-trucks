// ============================================================
// PARENT UI CONTROLLER: ADULT GATE, SLEEPY TRUCK, WELCOME & PRESETS
// ============================================================

import { SCENES } from './config.js';
import { customTruck, getCurrentScene } from './state.js';
import {
  ensureAudio,
  playPopSound,
  playChimeSound,
  playLullabySound,
  setAudioCalmMode,
  isQuietMode,
  setQuietMode,
  isMuted,
  setMuted
} from './audio.js';
import {
  edu,
  LEARNING_MODES,
  setChildName,
  setLearningMode,
  setPhonicsEnabled,
  setLetterCase,
  getWeeklyStats,
  resetWeeklyStats,
  announceCurrentPrompt,
  speak
} from './edu.js';
import { refreshActiveBalloonsForEdu, spawnLearningToyAhead } from './world.js';
import {
  AGE_PRESETS,
  SESSION_OPTIONS,
  parentSettings,
  setCalmMode,
  setHideScore,
  setAgePreset,
  setSessionMinutes,
  triggerSleepyPreview,
  markOnboarded,
  isTruckSleeping,
  formatRemainingTime,
  createAdultGateChallenge
} from './parent-controls.js';
import {
  MAX_PROFILES,
  PROFILE_AVATARS,
  getProfiles,
  getActiveProfile,
  createProfile,
  updateProfile,
  switchProfile,
  deleteProfile
} from './profiles.js';
import {
  PASS_PLAY_OPTIONS,
  familyModes,
  isStuntModeAvailable,
  isPassPlayActive,
  setStuntTrackEnabled,
  enforceAgePresetGuard,
  setPassPlaySec,
  setCoopMode,
  formatTurnClock
} from './family-modes.js';
import { cancelStuntRun } from './stunt-mode.js';
import {
  EXPANSION_PACKS,
  getWeekendWorldInfo,
  getOwnedPackIds,
  isPackOwned,
  hasAllAccess,
  getActiveBillingAdapter,
  purchasePack,
  restorePurchases,
  resetPreviewEntitlements
} from './store.js';

let hooks = {
  onOpenParentSettings: null,
  onSyncModalState: null,
  onSyncParentModal: null,
  onHideWelcome: null,
  onRenderEduHud: null,
  onProfileChanged: null,
  onFamilyModesChanged: null,
  onEntitlementsChanged: null
};

// DOM references
const appEl = document.getElementById('app');
const btnSmash = document.getElementById('btnSmash');
const agePresetGrid = document.getElementById('agePresetGrid');
const calmToggleBtn = document.getElementById('calmToggleBtn');
const hideScoreToggleBtn = document.getElementById('hideScoreToggleBtn');
const quietToggleBtn = document.getElementById('quietToggleBtn');
const phonicsToggleBtn = document.getElementById('phonicsToggleBtn');
const letterCaseBtn = document.getElementById('letterCaseBtn');
const stuntModeToggleBtn = document.getElementById('stuntModeToggleBtn');
const stuntModeSub = document.getElementById('stuntModeSub');
const coopToggleBtn = document.getElementById('coopToggleBtn');
const passPlayRow = document.getElementById('passPlayRow');
const passPlayStatusBadge = document.getElementById('passPlayStatusBadge');
const passPlayHint = document.getElementById('passPlayHint');
const shopStatusBadge = document.getElementById('shopStatusBadge');
const weekendWorldBanner = document.getElementById('weekendWorldBanner');
const parentShopGrid = document.getElementById('parentShopGrid');
const shopFeedbackLine = document.getElementById('shopFeedbackLine');
const restorePurchasesBtn = document.getElementById('restorePurchasesBtn');
const resetDemoShopBtn = document.getElementById('resetDemoShopBtn');
const shopAdapterNote = document.getElementById('shopAdapterNote');
const copyDiagnosticsBtn = document.getElementById('copyDiagnosticsBtn');
const diagnosticsFeedback = document.getElementById('diagnosticsFeedback');
const weeklySnapshotTitle = document.getElementById('weeklySnapshotTitle');
const weeklyStatsGrid = document.getElementById('weeklyStatsGrid');
const resetStatsBtn = document.getElementById('resetStatsBtn');
const sessionTimerRow = document.getElementById('sessionTimerRow');
const timerStatusBadge = document.getElementById('timerStatusBadge');
const previewSleepBtn = document.getElementById('previewSleepBtn');
const copyGenericShareBtn = document.getElementById('copyGenericShareBtn');
const copyShareBtn = document.getElementById('copyShareBtn');
const childNameInput = document.getElementById('childNameInput');
const profileCountLabel = document.getElementById('profileCountLabel');
const profileListEl = document.getElementById('profileList');
const profileAddRow = document.getElementById('profileAddRow');
const newProfileNameInput = document.getElementById('newProfileNameInput');
const addProfileBtn = document.getElementById('addProfileBtn');
const profileAvatarRow = document.getElementById('profileAvatarRow');

// Adult Gate DOM
const adultGateBackdrop = document.getElementById('adultGateBackdrop');
const adultGateCard = adultGateBackdrop ? adultGateBackdrop.querySelector('.gate-card') : null;
const adultGateClose = document.getElementById('adultGateClose');
const adultGateSub = document.getElementById('adultGateSub');
const adultGatePrompt = document.getElementById('adultGatePrompt');
const adultGateProgress = document.getElementById('adultGateProgress');
const adultGateOptions = document.getElementById('adultGateOptions');
const adultGateFeedback = document.getElementById('adultGateFeedback');

// Sleepy Truck Overlay DOM
const sleepOverlay = document.getElementById('sleepOverlay');
const sleepTitle = document.getElementById('sleepTitle');
const sleepSub = document.getElementById('sleepSub');
const sleepParentUnlockBtn = document.getElementById('sleepParentUnlockBtn');

// First-Time Parent Welcome Modal DOM
const welcomeModalBackdrop = document.getElementById('welcomeModalBackdrop');
const welcomeSkipX = document.getElementById('welcomeSkipX');
const welcomeNameInput = document.getElementById('welcomeNameInput');
const welcomeAgeGrid = document.getElementById('welcomeAgeGrid');
const welcomeModeRow = document.getElementById('welcomeModeRow');
const welcomeStartBtn = document.getElementById('welcomeStartBtn');
const welcomeSkipBtn = document.getElementById('welcomeSkipBtn');

// Adult Gate state
let activeChallenge = null;
let gateSeqProgress = [];
let pendingGateCallback = null;

export function isAnyParentFlowModalOpen() {
  return Boolean(
    (adultGateBackdrop && adultGateBackdrop.classList.contains('open')) ||
    (welcomeModalBackdrop && welcomeModalBackdrop.classList.contains('open')) ||
    (sleepOverlay && sleepOverlay.classList.contains('open'))
  );
}

// ------------------------------------------------------------
// APPLY CALM MODE, HIDE SCORE & AGE PRESETS TO DOM + AUDIO
// ------------------------------------------------------------
export function applyParentModesToDOM() {
  setAudioCalmMode(parentSettings.calmMode);

  if (appEl) {
    appEl.classList.toggle('hide-score', parentSettings.hideScore);
    appEl.classList.toggle('age-toddler', parentSettings.agePreset === 'toddler');
    appEl.classList.toggle('coop-mode', familyModes.coopMode);
  }

  // In Little Toddler preset or Co-Op Mode, re-label Smash! to friendly Surprise!
  if (btnSmash) {
    const iconEl = btnSmash.querySelector('.action-icon');
    const labelEl = btnSmash.querySelector('.action-label');
    if (parentSettings.agePreset === 'toddler' || familyModes.coopMode) {
      if (iconEl) iconEl.textContent = '🎁';
      if (labelEl) labelEl.textContent = 'Surprise!';
      btnSmash.setAttribute('aria-label', 'Drop Mystery Surprise');
    } else {
      if (iconEl) iconEl.textContent = '💥';
      if (labelEl) labelEl.textContent = 'Smash!';
      btnSmash.setAttribute('aria-label', 'Drop Crushable Cars');
    }
  }

  syncParentPeaceUI();
  if (typeof hooks.onResize === 'function') {
    requestAnimationFrame(hooks.onResize);
  }
}

export function syncShareButtonLabel(name) {
  if (copyShareBtn && !copyShareBtn.textContent.startsWith('✅')) {
    copyShareBtn.textContent = '✨ Share for ' + name;
  }
}

export function renderWeeklySnapshot() {
  if (!weeklyStatsGrid) return;
  if (weeklySnapshotTitle) {
    weeklySnapshotTitle.textContent = '📊 ' + edu.childName + "'s Learning This Week";
  }
  const st = getWeeklyStats();
  const rows = [
    { label: '🌈 Colors', value: st.colorsMatched },
    { label: '📦 Crates Loaded', value: st.cratesLoaded },
    { label: '🔤 Letters Found', value: st.lettersFound },
    { label: '✨ Name Spelled', value: st.namesSpelled },
    { label: '🌉 Bridges Fixed', value: st.bridgesFixed },
    { label: '🧩 Patterns', value: st.patternsSolved }
  ];
  const totalActivity =
    st.colorsMatched +
    st.cratesLoaded +
    st.countedToTen +
    st.lettersFound +
    st.shapesMatched +
    st.bridgesFixed +
    st.patternsSolved +
    st.missionsDone;

  weeklyStatsGrid.innerHTML = '';
  if (totalActivity === 0) {
    const empty = document.createElement('div');
    empty.className = 'weekly-empty';
    empty.textContent =
      'Play any learning mode (Colors, Count & Cargo, ABCs, Shape Bridges, or Patterns) to see ' +
      edu.childName +
      "'s weekly progress here!";
    weeklyStatsGrid.appendChild(empty);
    return;
  }

  rows.forEach((r) => {
    const chip = document.createElement('div');
    chip.className = 'weekly-chip';
    chip.innerHTML = '<span>' + r.label + '</span><strong>' + r.value + '</strong>';
    weeklyStatsGrid.appendChild(chip);
  });
}

export function renderProfileManagerUI() {
  const profiles = getProfiles();
  const active = getActiveProfile();

  if (profileCountLabel) {
    profileCountLabel.textContent = profiles.length + ' / ' + MAX_PROFILES;
  }
  if (profileAddRow) {
    profileAddRow.classList.toggle('hidden', profiles.length >= MAX_PROFILES);
  }

  if (profileListEl) {
    profileListEl.innerHTML = '';
    profiles.forEach((p) => {
      const isAct = p.id === active.id;
      const card = document.createElement('div');
      card.className = 'profile-item-card' + (isAct ? ' active' : '');
      card.dataset.profileId = p.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const av = document.createElement('span');
      av.className = 'profile-item-avatar';
      av.style.background = p.color;
      av.textContent = p.avatar;

      const meta = document.createElement('div');
      meta.className = 'profile-item-meta';
      const nm = document.createElement('div');
      nm.className = 'profile-item-name';
      nm.textContent = p.name;
      const sub = document.createElement('div');
      sub.className = 'profile-item-sub';
      const stkCount = (p.stickers && p.stickers.unlockedIds && p.stickers.unlockedIds.length) || 6;
      sub.textContent = (isAct ? 'Active · ' : '') + '📒 ' + stkCount;
      meta.appendChild(nm);
      meta.appendChild(sub);

      card.appendChild(av);
      card.appendChild(meta);

      const activate = () => {
        if (p.id === getActiveProfile().id) return;
        ensureAudio();
        switchProfile(p.id);
        playChimeSound();
        applyParentModesToDOM();
        if (typeof hooks.onProfileChanged === 'function') hooks.onProfileChanged();
        if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });

      if (profiles.length > 1) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'profile-delete-btn';
        del.textContent = '✕';
        del.title = 'Remove ' + p.name;
        del.setAttribute('aria-label', 'Remove ' + p.name);
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          ensureAudio();
          deleteProfile(p.id);
          playPopSound(0);
          applyParentModesToDOM();
          if (typeof hooks.onProfileChanged === 'function') hooks.onProfileChanged();
          if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
        });
        card.appendChild(del);
      }

      profileListEl.appendChild(card);
    });
  }

  if (profileAvatarRow && active) {
    profileAvatarRow.innerHTML = '';
    PROFILE_AVATARS.forEach((av) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'profile-avatar-btn' + (active.avatar === av.icon ? ' selected' : '');
      btn.textContent = av.icon;
      btn.title = av.label;
      btn.setAttribute('aria-label', av.label + ' Avatar');
      btn.addEventListener('click', () => {
        ensureAudio();
        updateProfile(active.id, { avatar: av.icon, color: av.color });
        playPopSound(2);
        renderProfileManagerUI();
        if (typeof hooks.onProfileChanged === 'function') hooks.onProfileChanged();
      });
      profileAvatarRow.appendChild(btn);
    });
  }
}

export function syncParentPeaceUI() {
  if (calmToggleBtn) {
    calmToggleBtn.classList.toggle('on', parentSettings.calmMode);
    calmToggleBtn.textContent = parentSettings.calmMode ? 'ON' : 'OFF';
  }
  if (hideScoreToggleBtn) {
    hideScoreToggleBtn.classList.toggle('on', parentSettings.hideScore);
    hideScoreToggleBtn.textContent = parentSettings.hideScore ? 'ON' : 'OFF';
  }
  if (quietToggleBtn) {
    const q = isQuietMode();
    quietToggleBtn.classList.toggle('on', q && !isMuted());
    quietToggleBtn.textContent = q ? 'ON' : 'OFF';
  }
  if (phonicsToggleBtn) {
    phonicsToggleBtn.classList.toggle('on', edu.phonicsEnabled);
    phonicsToggleBtn.textContent = '🗣️ Phonics: ' + (edu.phonicsEnabled ? 'ON' : 'OFF');
  }
  if (letterCaseBtn) {
    letterCaseBtn.classList.toggle('on', edu.letterCase === 'both');
    letterCaseBtn.textContent = '🔤 Letters: ' + (edu.letterCase === 'both' ? 'A a' : 'ABC');
  }
  if (agePresetGrid) {
    agePresetGrid.querySelectorAll('.age-preset-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.preset === parentSettings.agePreset);
    });
  }
  if (sessionTimerRow) {
    sessionTimerRow.querySelectorAll('.timer-pill-btn').forEach((btn) => {
      btn.classList.toggle('selected', Number(btn.dataset.mins) === parentSettings.sessionMinutes);
    });
  }
  if (timerStatusBadge) {
    timerStatusBadge.textContent = formatRemainingTime();
  }
  if (stuntModeToggleBtn) {
    const isToddler = parentSettings.agePreset === 'toddler';
    const stuntOn = isStuntModeAvailable();
    stuntModeToggleBtn.disabled = isToddler;
    stuntModeToggleBtn.classList.toggle('on', stuntOn);
    stuntModeToggleBtn.textContent = stuntOn ? 'ON' : 'OFF';
    if (stuntModeSub) {
      stuntModeSub.textContent = isToddler
        ? 'Off in Little Toddler preset (choose Preschool or Big Kid to enable)'
        : '60s flips, hoops & color gates vs. own local best';
    }
  }
  if (coopToggleBtn) {
    coopToggleBtn.classList.toggle('on', familyModes.coopMode);
    coopToggleBtn.textContent = familyModes.coopMode ? 'ON' : 'OFF';
  }
  if (passPlayRow) {
    const hasSiblings = getProfiles().length >= 2;
    passPlayRow.querySelectorAll('.timer-pill-btn').forEach((btn) => {
      const secs = Number(btn.dataset.secs);
      btn.classList.toggle('selected', secs === familyModes.passPlaySec);
      btn.disabled = !hasSiblings && secs > 0;
    });
    if (passPlayStatusBadge) {
      if (!hasSiblings) passPlayStatusBadge.textContent = 'Add 2+ Kids';
      else if (isPassPlayActive()) passPlayStatusBadge.textContent = formatTurnClock();
      else passPlayStatusBadge.textContent = 'Off';
    }
    if (passPlayHint) {
      passPlayHint.textContent = hasSiblings
        ? 'Automatically swaps sibling profiles with a friendly handoff banner.'
        : 'Add a 2nd Kid Profile above to enable sibling turns!';
    }
  }
  syncShareButtonLabel(edu.childName);
  renderProfileManagerUI();
  renderWeeklySnapshot();
  renderParentShopUI();
}

export function renderParentShopUI() {
  if (!parentShopGrid) return;
  const adapter = getActiveBillingAdapter();
  const allAccess = hasAllAccess() || isPackOwned('pack_all_access');

  if (shopStatusBadge) {
    shopStatusBadge.textContent = allAccess ? '👑 All-Access Active' : 'Forever-Free Core';
    shopStatusBadge.classList.toggle('all-access', allAccess);
  }

  if (weekendWorldBanner) {
    const wk = getWeekendWorldInfo();
    const wkScene = SCENES.find((s) => s.id === wk.sceneId);
    const name = wkScene ? wkScene.icon + ' ' + wkScene.name : 'Bonus World';
    if (allAccess) {
      weekendWorldBanner.textContent = '✨ Thank you! Every world & Track Builder is unlocked forever.';
    } else if (wk.isWeekend) {
      weekendWorldBanner.textContent = '🎁 Free World of the Weekend LIVE: ' + name + ' is open for play!';
    } else {
      weekendWorldBanner.textContent = '🎁 Rotating Free World of the Weekend (Fri–Sun): ' + name;
    }
  }

  parentShopGrid.innerHTML = '';
  EXPANSION_PACKS.forEach((pack) => {
    const owned = isPackOwned(pack.id);
    const row = document.createElement('div');
    row.className = 'shop-pack-row' + (pack.bestValue ? ' best-value' : '') + (owned ? ' owned' : '');
    row.dataset.packId = pack.id;

    const info = document.createElement('div');
    info.className = 'shop-pack-info';

    const title = document.createElement('div');
    title.className = 'shop-pack-title';
    title.innerHTML =
      '<span>' +
      pack.icon +
      ' ' +
      pack.title +
      '</span>' +
      (pack.bestValue ? '<span class="shop-best-tag">Best Value</span>' : '');

    const desc = document.createElement('div');
    desc.className = 'shop-pack-desc';
    desc.textContent = pack.desc;

    info.appendChild(title);
    info.appendChild(desc);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shop-buy-btn' + (owned ? ' owned' : '');
    btn.dataset.packId = pack.id;
    btn.disabled = owned;
    btn.textContent = owned ? '✓ Owned' : pack.priceDisplay;
    btn.setAttribute('aria-label', owned ? pack.title + ' Owned' : 'Unlock ' + pack.title + ' for ' + pack.priceDisplay);

    if (!owned) {
      btn.addEventListener('click', async () => {
        ensureAudio();
        btn.disabled = true;
        const res = await purchasePack(pack.id);
        if (res && res.ok) {
          playChimeSound();
          if (shopFeedbackLine) {
            shopFeedbackLine.textContent = '✅ Unlocked ' + pack.title + '! Ready in your child\'s world picker.';
          }
          renderParentShopUI();
          if (typeof hooks.onEntitlementsChanged === 'function') hooks.onEntitlementsChanged();
        } else {
          btn.disabled = false;
          playPopSound(0);
          if (shopFeedbackLine) {
            shopFeedbackLine.textContent = 'Purchase was not completed — nothing was charged.';
          }
        }
      });
    }

    row.appendChild(info);
    row.appendChild(btn);
    parentShopGrid.appendChild(row);
  });

  if (resetDemoShopBtn) {
    resetDemoShopBtn.classList.toggle('hidden', Boolean(adapter && adapter.isLiveStore));
  }
  if (shopAdapterNote) {
    shopAdapterNote.textContent =
      adapter && adapter.isLiveStore
        ? 'Store billing: ' + adapter.label + ' · One-time purchases with Family Sharing.'
        : 'Web Preview Mode: Tap any pack to test unlock locally (zero real charge). Native StoreKit 2 / Google Play Billing connects automatically.';
  }
}

// ------------------------------------------------------------
// HARDENED ADULT GATE MODAL
// ------------------------------------------------------------
function renderAdultGateChallenge() {
  activeChallenge = createAdultGateChallenge();
  gateSeqProgress = [];
  if (adultGateFeedback) adultGateFeedback.textContent = '';
  if (adultGatePrompt) adultGatePrompt.textContent = activeChallenge.prompt;

  if (adultGateProgress) {
    adultGateProgress.innerHTML = '';
    if (activeChallenge.kind === 'sequence') {
      activeChallenge.targetDigits.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = 'gate-dot';
        dot.dataset.idx = String(idx);
        dot.textContent = '•';
        adultGateProgress.appendChild(dot);
      });
    }
  }

  if (!adultGateOptions) return;
  adultGateOptions.innerHTML = '';
  adultGateOptions.classList.toggle('cols-3', activeChallenge.kind === 'sequence');

  activeChallenge.options.forEach((val) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gate-opt-btn';
    btn.textContent = String(val);
    btn.addEventListener('click', () => handleAdultGateAnswer(val));
    adultGateOptions.appendChild(btn);
  });
}

function failAdultGateAttempt() {
  if (adultGateFeedback) {
    adultGateFeedback.textContent = 'Not quite — try this one, grown-up!';
  }
  if (adultGateCard) {
    adultGateCard.classList.remove('shake');
    void adultGateCard.offsetWidth;
    adultGateCard.classList.add('shake');
  }
  setTimeout(() => {
    if (adultGateBackdrop && adultGateBackdrop.classList.contains('open')) {
      renderAdultGateChallenge();
    }
  }, 420);
}

function passAdultGate() {
  const cb = pendingGateCallback;
  closeAdultGate();
  if (typeof cb === 'function') {
    cb();
  }
}

function handleAdultGateAnswer(val) {
  if (!activeChallenge) return;
  ensureAudio();
  if (activeChallenge.kind === 'math') {
    if (val === activeChallenge.answer) {
      playPopSound(3);
      passAdultGate();
    } else {
      playPopSound(0);
      failAdultGateAttempt();
    }
    return;
  }

  // Sequence mode
  const expected = activeChallenge.targetDigits[gateSeqProgress.length];
  if (val === expected) {
    gateSeqProgress.push(val);
    playPopSound(gateSeqProgress.length);
    if (adultGateProgress) {
      const dot = adultGateProgress.children[gateSeqProgress.length - 1];
      if (dot) {
        dot.classList.add('filled');
        dot.textContent = String(val);
      }
    }
    if (gateSeqProgress.length >= activeChallenge.targetDigits.length) {
      passAdultGate();
    }
  } else {
    playPopSound(0);
    failAdultGateAttempt();
  }
}

export function requestAdultGate(subtitle, onApproved) {
  pendingGateCallback = onApproved;
  if (adultGateSub) {
    adultGateSub.textContent = subtitle || 'Quick check to keep settings toddler-proof:';
  }
  renderAdultGateChallenge();
  if (adultGateBackdrop) {
    adultGateBackdrop.classList.add('open');
  }
  if (typeof hooks.onSyncModalState === 'function') hooks.onSyncModalState();
}

export function closeAdultGate() {
  pendingGateCallback = null;
  activeChallenge = null;
  if (adultGateBackdrop) {
    adultGateBackdrop.classList.remove('open');
  }
  if (typeof hooks.onSyncModalState === 'function') hooks.onSyncModalState();
}

// ------------------------------------------------------------
// SLEEPY TRUCK BEDTIME OVERLAY
// ------------------------------------------------------------
export function syncSleepOverlay() {
  if (!sleepOverlay) return;
  const sleeping = isTruckSleeping();
  sleepOverlay.classList.toggle('open', sleeping);
  if (sleeping) {
    if (sleepTitle) sleepTitle.textContent = 'Night-Night, ' + customTruck.name + '!';
    if (sleepSub) {
      sleepSub.textContent =
        edu.childName + ', ' + customTruck.name + ' is tucked in for a cozy rest. Great job playing today!';
    }
  }
  if (typeof hooks.onSyncModalState === 'function') hooks.onSyncModalState();
}

// ------------------------------------------------------------
// FIRST-TIME PARENT WELCOME CARD
// ------------------------------------------------------------
function buildAgePresetButtons(container, onSelect) {
  if (!container) return;
  container.innerHTML = '';
  AGE_PRESETS.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'age-preset-btn';
    btn.dataset.preset = p.id;
    btn.innerHTML =
      '<span class="age-preset-icon">' + p.icon + '</span>' +
      '<span class="age-preset-title">' + p.label + '</span>' +
      '<span class="age-preset-ages">' + p.ages + '</span>' +
      '<span class="age-preset-desc">' + p.desc + '</span>';
    btn.addEventListener('click', () => onSelect(p.id));
    container.appendChild(btn);
  });
}

function closeWelcomeModal(applyChoices) {
  if (applyChoices && welcomeNameInput) {
    setChildName(welcomeNameInput.value);
  }
  markOnboarded();
  if (welcomeModalBackdrop) {
    welcomeModalBackdrop.classList.remove('open');
  }
  if (typeof hooks.onSyncModalState === 'function') hooks.onSyncModalState();
  applyParentModesToDOM();
  refreshActiveBalloonsForEdu();
  if (applyChoices && edu.learningMode !== 'free') {
    spawnLearningToyAhead();
  }
  if (typeof hooks.onRenderEduHud === 'function') hooks.onRenderEduHud();
  if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
  if (applyChoices) {
    ensureAudio();
    playChimeSound();
    if (edu.learningMode !== 'free') {
      announceCurrentPrompt();
    }
  }
}

function initWelcomeModal() {
  if (!welcomeModalBackdrop || parentSettings.onboarded) return;
  if (welcomeNameInput) welcomeNameInput.value = edu.childName;

  const syncWelcomeUI = () => {
    if (welcomeAgeGrid) {
      welcomeAgeGrid.querySelectorAll('.age-preset-btn').forEach((b) => {
        b.classList.toggle('selected', b.dataset.preset === parentSettings.agePreset);
      });
    }
    if (welcomeModeRow) {
      welcomeModeRow.querySelectorAll('.welcome-mode-pill').forEach((b) => {
        b.classList.toggle('selected', b.dataset.mode === edu.learningMode);
      });
    }
  };

  buildAgePresetButtons(welcomeAgeGrid, (presetId) => {
    ensureAudio();
    setAgePreset(presetId, true);
    applyParentModesToDOM();
    playPopSound(2);
    syncWelcomeUI();
  });

  if (welcomeModeRow) {
    welcomeModeRow.innerHTML = '';
    LEARNING_MODES.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'welcome-mode-pill';
      btn.dataset.mode = m.id;
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        ensureAudio();
        setLearningMode(m.id, false);
        playPopSound(2);
        syncWelcomeUI();
      });
      welcomeModeRow.appendChild(btn);
    });
  }

  syncWelcomeUI();
  welcomeModalBackdrop.classList.add('open');
  if (typeof hooks.onSyncModalState === 'function') hooks.onSyncModalState();

  if (welcomeStartBtn) {
    welcomeStartBtn.addEventListener('click', () => closeWelcomeModal(true));
  }
  if (welcomeSkipBtn) {
    welcomeSkipBtn.addEventListener('click', () => closeWelcomeModal(false));
  }
  if (welcomeSkipX) {
    welcomeSkipX.addEventListener('click', () => closeWelcomeModal(false));
  }
}

// ------------------------------------------------------------
// INITIALIZATION & ZERO-PII TESTER DIAGNOSTICS
// ------------------------------------------------------------
export function buildAnonymousDiagnosticsText() {
  const w = typeof window !== 'undefined' ? window.innerWidth : 0;
  const h = typeof window !== 'undefined' ? window.innerHeight : 0;
  const dpr = typeof window !== 'undefined' ? Math.round((window.devicePixelRatio || 1) * 10) / 10 : 1;
  const orientation = w >= h ? 'landscape' : 'portrait';
  const isStandalone = Boolean(
    typeof window !== 'undefined' &&
      ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true)
  );
  const platform = (typeof navigator !== 'undefined' && (navigator.platform || 'unknown')) || 'unknown';
  const touchPts = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) || 0;
  let voicesCount = 0;
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.getVoices) {
      voicesCount = window.speechSynthesis.getVoices().length;
    }
  } catch (e) {}
  const sc = getCurrentScene();
  const adapter = getActiveBillingAdapter();

  return [
    "Max's Monster Trucks — Tester Diagnostics (Zero Personal Data)",
    'Build: Alpha PWA (sw-v14)',
    'Viewport: ' + w + 'x' + h + ' (dpr ' + dpr + ', ' + orientation + ')',
    'Display: ' + (isStandalone ? 'standalone PWA' : 'browser tab'),
    'Platform: ' + platform + ' | touchPoints=' + touchPts + ' | speechVoices=' + voicesCount,
    'Audio: muted=' + isMuted() + ', quiet=' + isQuietMode() + ', voice=' + Boolean(edu.voiceEnabled),
    'Settings: age=' +
      parentSettings.agePreset +
      ', calm=' +
      parentSettings.calmMode +
      ', hideScore=' +
      parentSettings.hideScore +
      ', mode=' +
      edu.learningMode +
      ', scene=' +
      (sc ? sc.id : 'park') +
      ', profiles=' +
      getProfiles().length,
    'Store: adapter=' + (adapter ? adapter.id : 'web_preview') + ', ownedPacks=' + getOwnedPackIds().length
  ].join('\n');
}

function copyLinkWithFeedback(btnEl, urlStr, defaultLabel) {
  const showDone = (txt) => {
    btnEl.textContent = txt;
    setTimeout(() => {
      btnEl.textContent = defaultLabel();
    }, 1800);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(urlStr)
      .then(() => showDone('✅ Copied!'))
      .catch(() => showDone('✅ Ready!'));
  } else {
    showDone('✅ Ready!');
  }
}

export function initParentControlsUI(callbacks = {}) {
  hooks = { ...hooks, ...callbacks };

  // Build Age Preset grid inside Parent Settings
  buildAgePresetButtons(agePresetGrid, (presetId) => {
    ensureAudio();
    setAgePreset(presetId, true);
    enforceAgePresetGuard(presetId);
    if (presetId === 'toddler') cancelStuntRun();
    applyParentModesToDOM();
    playPopSound(2);
    if (typeof hooks.onFamilyModesChanged === 'function') hooks.onFamilyModesChanged();
    if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
  });

  // Build Pass-and-Play Turn-Taking segmented pills (Off / 30s / 45s / 60s)
  if (passPlayRow) {
    passPlayRow.innerHTML = '';
    PASS_PLAY_OPTIONS.forEach((secs) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'timer-pill-btn';
      btn.dataset.secs = String(secs);
      btn.textContent = secs === 0 ? 'Off' : secs + 's';
      btn.addEventListener('click', () => {
        if (secs > 0 && getProfiles().length < 2) return;
        ensureAudio();
        setPassPlaySec(secs);
        playPopSound(2);
        syncParentPeaceUI();
        if (typeof hooks.onFamilyModesChanged === 'function') hooks.onFamilyModesChanged();
      });
      passPlayRow.appendChild(btn);
    });
  }

  if (stuntModeToggleBtn) {
    stuntModeToggleBtn.addEventListener('click', () => {
      if (parentSettings.agePreset === 'toddler') return;
      ensureAudio();
      const next = setStuntTrackEnabled(!familyModes.stuntTrackEnabled);
      if (!next) cancelStuntRun();
      playPopSound(2);
      syncParentPeaceUI();
      if (typeof hooks.onFamilyModesChanged === 'function') hooks.onFamilyModesChanged();
    });
  }

  if (coopToggleBtn) {
    coopToggleBtn.addEventListener('click', () => {
      ensureAudio();
      setCoopMode(!familyModes.coopMode);
      applyParentModesToDOM();
      playPopSound(2);
      if (typeof hooks.onFamilyModesChanged === 'function') hooks.onFamilyModesChanged();
    });
  }

  // Build Session Timer segmented pills
  if (sessionTimerRow) {
    sessionTimerRow.innerHTML = '';
    SESSION_OPTIONS.forEach((mins) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'timer-pill-btn';
      btn.dataset.mins = String(mins);
      btn.textContent = mins === 0 ? 'Off' : mins + 'm';
      btn.addEventListener('click', () => {
        ensureAudio();
        setSessionMinutes(mins);
        syncSleepOverlay();
        syncParentPeaceUI();
        playPopSound(2);
      });
      sessionTimerRow.appendChild(btn);
    });
  }

  // Calm Mode & Hide Score toggles
  if (calmToggleBtn) {
    calmToggleBtn.addEventListener('click', () => {
      ensureAudio();
      setCalmMode(!parentSettings.calmMode);
      applyParentModesToDOM();
      playPopSound(2);
    });
  }
  if (hideScoreToggleBtn) {
    hideScoreToggleBtn.addEventListener('click', () => {
      ensureAudio();
      setHideScore(!parentSettings.hideScore);
      applyParentModesToDOM();
      playPopSound(2);
    });
  }

  // Quiet / Restaurant Mode toggle
  if (quietToggleBtn) {
    quietToggleBtn.addEventListener('click', () => {
      const nextQuiet = !isQuietMode();
      setQuietMode(nextQuiet);
      if (nextQuiet && isMuted()) {
        setMuted(false);
      }
      ensureAudio();
      playPopSound(2);
      syncParentPeaceUI();
      if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
    });
  }

  // Phonics & Upper/Lowercase toggles
  if (phonicsToggleBtn) {
    phonicsToggleBtn.addEventListener('click', () => {
      ensureAudio();
      setPhonicsEnabled(!edu.phonicsEnabled);
      playPopSound(2);
      syncParentPeaceUI();
    });
  }
  if (letterCaseBtn) {
    letterCaseBtn.addEventListener('click', () => {
      ensureAudio();
      setLetterCase(edu.letterCase === 'both' ? 'upper' : 'both');
      playPopSound(2);
      syncParentPeaceUI();
    });
  }

  // Weekly Learning Snapshot Reset
  if (resetStatsBtn) {
    resetStatsBtn.addEventListener('click', () => {
      ensureAudio();
      resetWeeklyStats();
      playPopSound(1);
      renderWeeklySnapshot();
    });
  }

  // Restore Purchases & Web Preview Reset (strictly inside Adult-Gated Parent Settings)
  if (restorePurchasesBtn) {
    restorePurchasesBtn.addEventListener('click', async () => {
      ensureAudio();
      const res = await restorePurchases();
      playPopSound(2);
      if (shopFeedbackLine) {
        shopFeedbackLine.textContent =
          res && res.ok
            ? res.count > 0
              ? '✅ Restored ' + res.count + ' unlocked pack(s)!'
              : '✓ Checked purchases — Forever-Free Core is active.'
            : 'Could not verify purchases right now.';
      }
      renderParentShopUI();
      if (typeof hooks.onEntitlementsChanged === 'function') hooks.onEntitlementsChanged();
    });
  }

  if (resetDemoShopBtn) {
    resetDemoShopBtn.addEventListener('click', () => {
      ensureAudio();
      if (resetPreviewEntitlements()) {
        playPopSound(1);
        if (shopFeedbackLine) {
          shopFeedbackLine.textContent = '↺ Preview entitlements reset to Forever-Free Core.';
        }
        renderParentShopUI();
        if (typeof hooks.onEntitlementsChanged === 'function') hooks.onEntitlementsChanged();
      }
    });
  }

  // Add Kid Profile (up to 4 siblings)
  const handleAddProfile = () => {
    if (getProfiles().length >= MAX_PROFILES) return;
    ensureAudio();
    const rawName = newProfileNameInput ? newProfileNameInput.value.trim() : '';
    const created = createProfile({ name: rawName || undefined });
    if (!created) return;
    if (newProfileNameInput) newProfileNameInput.value = '';
    switchProfile(created.id);
    playChimeSound();
    applyParentModesToDOM();
    if (typeof hooks.onProfileChanged === 'function') hooks.onProfileChanged();
    if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
    speak('Welcome, ' + created.name + '!');
  };
  if (addProfileBtn) {
    addProfileBtn.addEventListener('click', handleAddProfile);
  }
  if (newProfileNameInput) {
    newProfileNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddProfile();
      }
    });
  }

  // Preview Bedtime routine right from Parent Settings
  if (previewSleepBtn) {
    previewSleepBtn.addEventListener('click', () => {
      ensureAudio();
      if (typeof hooks.onCloseParentForPreview === 'function') {
        hooks.onCloseParentForPreview();
      }
      triggerSleepyPreview();
    });
  }

  // Generic (name-free) Share link button
  if (copyGenericShareBtn) {
    copyGenericShareBtn.addEventListener('click', () => {
      ensureAudio();
      const url = new URL(window.location.href);
      url.searchParams.delete('name');
      url.searchParams.delete('skipWelcome');
      copyLinkWithFeedback(copyGenericShareBtn, url.toString(), () => '🔗 Share App');
      playPopSound(2);
    });
  }

  // Personalized (?name=) Share link button
  if (copyShareBtn) {
    copyShareBtn.addEventListener('click', () => {
      ensureAudio();
      const name = childNameInput ? childNameInput.value.trim() || edu.childName : edu.childName;
      setChildName(name);
      const url = new URL(window.location.href);
      url.searchParams.set('name', edu.childName);
      url.searchParams.delete('skipWelcome');
      copyLinkWithFeedback(copyShareBtn, url.toString(), () => '✨ Share for ' + edu.childName);
      playPopSound(2);
    });
  }

  // Zero-PII Alpha Tester Diagnostics copy button (strictly behind Adult Gate, never auto-uploaded)
  if (copyDiagnosticsBtn) {
    copyDiagnosticsBtn.addEventListener('click', () => {
      ensureAudio();
      const text = buildAnonymousDiagnosticsText();
      const showCopied = (ok) => {
        copyDiagnosticsBtn.textContent = ok ? '✅ Diagnostics Copied!' : '📋 Diagnostics Ready';
        if (diagnosticsFeedback) {
          diagnosticsFeedback.textContent = ok
            ? 'Copied device & settings summary (zero personal data) — paste into any message!'
            : text;
        }
        setTimeout(() => {
          copyDiagnosticsBtn.textContent = '📋 Copy Tester Diagnostics';
        }, 2400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showCopied(true))
          .catch(() => showCopied(false));
      } else {
        showCopied(false);
      }
      playPopSound(2);
    });
  }

  // Adult Gate dismiss
  if (adultGateClose) adultGateClose.addEventListener('click', closeAdultGate);
  if (adultGateBackdrop) {
    adultGateBackdrop.addEventListener('click', (e) => {
      if (e.target === adultGateBackdrop) closeAdultGate();
    });
  }

  // Sleepy Truck parent unlock -> routes through Adult Gate -> wakes & opens Parent Settings
  if (sleepParentUnlockBtn) {
    sleepParentUnlockBtn.addEventListener('click', () => {
      ensureAudio();
      requestAdultGate('Grown-up check to wake the truck or adjust timer:', () => {
        setSessionMinutes(0);
        syncSleepOverlay();
        if (typeof hooks.onOpenParentSettings === 'function') {
          hooks.onOpenParentSettings();
        }
      });
    });
  }

  // Timer lifecycle callbacks
  parentSettings.onSettingsChanged = () => {
    syncParentPeaceUI();
  };
  parentSettings.onWindDownStart = () => {
    speak('Almost bedtime for ' + customTruck.name + '! Two more minutes!');
  };
  parentSettings.onSleepStart = () => {
    playLullabySound();
    syncSleepOverlay();
    speak('Night night, ' + edu.childName + '! Time to rest!');
  };
  parentSettings.onSleepWake = () => {
    syncSleepOverlay();
  };

  // Refresh timer badge once per second while Parent Settings is open
  setInterval(() => {
    if (timerStatusBadge && parentSettings.timerState !== 'off') {
      timerStatusBadge.textContent = formatRemainingTime();
    }
  }, 1000);

  applyParentModesToDOM();
  syncSleepOverlay();
  initWelcomeModal();
}
