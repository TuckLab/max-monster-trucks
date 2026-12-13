// ============================================================
// PARENT UI CONTROLLER: ADULT GATE, SLEEPY TRUCK, WELCOME & PRESETS
// ============================================================

import { customTruck } from './state.js';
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

let hooks = {
  onOpenParentSettings: null,
  onSyncModalState: null,
  onSyncParentModal: null,
  onHideWelcome: null,
  onRenderEduHud: null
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
const weeklySnapshotTitle = document.getElementById('weeklySnapshotTitle');
const weeklyStatsGrid = document.getElementById('weeklyStatsGrid');
const resetStatsBtn = document.getElementById('resetStatsBtn');
const sessionTimerRow = document.getElementById('sessionTimerRow');
const timerStatusBadge = document.getElementById('timerStatusBadge');
const previewSleepBtn = document.getElementById('previewSleepBtn');
const copyGenericShareBtn = document.getElementById('copyGenericShareBtn');
const copyShareBtn = document.getElementById('copyShareBtn');
const childNameInput = document.getElementById('childNameInput');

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
  }

  // In Little Toddler preset, re-label Smash! to friendly Surprise!
  if (btnSmash) {
    const iconEl = btnSmash.querySelector('.action-icon');
    const labelEl = btnSmash.querySelector('.action-label');
    if (parentSettings.agePreset === 'toddler') {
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
  syncShareButtonLabel(edu.childName);
  renderWeeklySnapshot();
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
// INITIALIZATION
// ------------------------------------------------------------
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
    applyParentModesToDOM();
    playPopSound(2);
    if (typeof hooks.onSyncParentModal === 'function') hooks.onSyncParentModal();
  });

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
