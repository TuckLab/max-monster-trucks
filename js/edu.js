// ============================================================
// EDUCATIONAL ENGINE, PHONICS, PATTERNS, MINI-MISSIONS & WEEKLY STATS
// ============================================================

import { TRUCKS } from './config.js';
import { state, truck, customTruck, getCurrentScene } from './state.js';
import { playChimeSound } from './audio.js';
import {
  isVoiceEnabled,
  setVoiceEnabledState,
  speakText,
  scheduleVoiceFollowUp,
  cancelQueuedVoice
} from './voice.js';
import {
  getActiveProfile,
  patchActiveProfile,
  registerProfileSwitchListener,
  getCurrentWeekKey,
  createEmptyWeeklyStats
} from './profiles.js';
import { recordRewardEvent } from './rewards.js';

export const LEARNING_MODES = [
  { id: 'free', label: '🎮 Free Play', desc: 'Classic sandbox play' },
  { id: 'colors', label: '🌈 Colors', desc: 'Find matching colors' },
  { id: 'counting', label: '🔢 Count & Cargo', desc: 'Load crates & count 1–10' },
  { id: 'abcs', label: '🔤 ABCs & Phonics', desc: 'Name speller + letter sounds' },
  { id: 'shapes', label: '⭐ Shape Bridges', desc: 'Fix bridges & match shapes' },
  { id: 'patterns', label: '🧩 Patterns', desc: 'Finish color sequences' }
];

export const EDU_COLORS = [
  { id: 'red', name: 'Red', hex: '#ef4444', dot: '🔴' },
  { id: 'blue', name: 'Blue', hex: '#3b82f6', dot: '🔵' },
  { id: 'yellow', name: 'Yellow', hex: '#facc15', dot: '🟡' },
  { id: 'green', name: 'Green', hex: '#10b981', dot: '🟢' },
  { id: 'purple', name: 'Purple', hex: '#a855f7', dot: '🟣' },
  { id: 'orange', name: 'Orange', hex: '#f97316', dot: '🟠' }
];

export const EDU_SHAPES = [
  { id: 'circle', name: 'Circle', symbol: '●' },
  { id: 'star', name: 'Star', symbol: '★' },
  { id: 'square', name: 'Square', symbol: '■' },
  { id: 'triangle', name: 'Triangle', symbol: '▲' },
  { id: 'heart', name: 'Heart', symbol: '♥' },
  { id: 'diamond', name: 'Diamond', symbol: '◆' }
];

export const PHONICS_MAP = {
  A: { sound: 'ah', word: 'Apple', emoji: '🍎' },
  B: { sound: 'buh', word: 'Balloon', emoji: '🎈' },
  C: { sound: 'kuh', word: 'Car', emoji: '🚗' },
  D: { sound: 'duh', word: 'Dino', emoji: '🦖' },
  E: { sound: 'eh', word: 'Egg', emoji: '🥚' },
  F: { sound: 'fff', word: 'Fire', emoji: '🔥' },
  G: { sound: 'guh', word: 'Gift', emoji: '🎁' },
  H: { sound: 'huh', word: 'Horn', emoji: '📯' },
  I: { sound: 'ih', word: 'Ice', emoji: '❄️' },
  J: { sound: 'juh', word: 'Jump', emoji: '🤸' },
  K: { sound: 'kuh', word: 'King', emoji: '👑' },
  L: { sound: 'lll', word: 'Lion', emoji: '🦁' },
  M: { sound: 'mmm', word: 'Monster', emoji: '🚚' },
  N: { sound: 'nnn', word: 'Night', emoji: '🌙' },
  O: { sound: 'ah', word: 'Octopus', emoji: '🐙' },
  P: { sound: 'puh', word: 'Planet', emoji: '🪐' },
  Q: { sound: 'kwuh', word: 'Quack', emoji: '🦆' },
  R: { sound: 'rrr', word: 'Rocket', emoji: '🚀' },
  S: { sound: 'sss', word: 'Star', emoji: '⭐' },
  T: { sound: 'tuh', word: 'Truck', emoji: '🛻' },
  U: { sound: 'uh', word: 'Up', emoji: '⬆️' },
  V: { sound: 'vvv', word: 'Volcano', emoji: '🌋' },
  W: { sound: 'wuh', word: 'Wash', emoji: '🫧' },
  X: { sound: 'ks', word: 'X-Ray', emoji: '✨' },
  Y: { sound: 'yuh', word: 'Yeti', emoji: '🐾' },
  Z: { sound: 'zzz', word: 'Zebra', emoji: '🦓' }
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBER_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export function sanitizeChildName(raw) {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9 '\-]/g, '')
    .trim()
    .slice(0, 16);
  return cleaned || 'Max';
}

export function getPossessiveName(name) {
  const n = sanitizeChildName(name);
  return n.endsWith('s') || n.endsWith('S') ? n + "'" : n + "'s";
}

// ------------------------------------------------------------
// LOCAL-ONLY PARENT WEEKLY LEARNING SNAPSHOT (PER PROFILE)
// ------------------------------------------------------------
function getProfileWeeklyStats() {
  const profile = getActiveProfile();
  const currentWeek = getCurrentWeekKey();
  if (!profile.weeklyStats || profile.weeklyStats.weekKey !== currentWeek) {
    profile.weeklyStats = createEmptyWeeklyStats();
    patchActiveProfile({ weeklyStats: profile.weeklyStats });
  }
  return profile.weeklyStats;
}

export function recordLearningStat(statKey, delta = 1) {
  const stats = getProfileWeeklyStats();
  if (typeof stats[statKey] === 'number') {
    stats[statKey] += delta;
    patchActiveProfile({ weeklyStats: stats });
  }
  // Feed joyful learning milestones directly into Stickers & Garage Surprises!
  if (statKey === 'colorsMatched') recordRewardEvent('colorMatch', delta);
  else if (statKey === 'cratesLoaded') recordRewardEvent('craneLoaded', 1);
  else if (statKey === 'lettersFound') recordRewardEvent('letterFound', delta);
  else if (statKey === 'namesSpelled') recordRewardEvent('nameSpelled', delta);
  else if (statKey === 'bridgesFixed') recordRewardEvent('bridgeFixed', delta);
  else if (statKey === 'patternsSolved') recordRewardEvent('patternSolved', delta);
  else if (statKey === 'missionsDone') recordRewardEvent('missionDone', delta);
}

export function getWeeklyStats() {
  return { ...getProfileWeeklyStats() };
}

export function resetWeeklyStats() {
  patchActiveProfile({ weeklyStats: createEmptyWeeklyStats() });
}

// ------------------------------------------------------------
// SHARED EDU STATE
// ------------------------------------------------------------
export const TARGET_HINT_DELAY = 6.5;

const initialProfile = getActiveProfile();

export const edu = {
  childName: initialProfile.name,
  learningMode: initialProfile.learningMode,
  voiceEnabled: isVoiceEnabled(),
  missionsEnabled: Boolean(initialProfile.missionsEnabled),
  phonicsEnabled: initialProfile.phonicsEnabled !== false,
  letterCase: initialProfile.letterCase === 'both' ? 'both' : 'upper',

  // Colors mode
  targetColor: EDU_COLORS[0],

  // Counting mode (0..10)
  countValue: 0,

  // ABCs / Name Speller mode
  abcPhase: 'name', // 'name' -> 'alphabet' -> 'name'
  abcNameLetters: ['M', 'A', 'X'],
  abcNameIdx: 0,
  abcAlphaIdx: 0,

  // Shapes mode
  targetShape: EDU_SHAPES[1], // Star

  // Patterns mode (ABAB or AAB sequence)
  targetPattern: null,

  // Delayed hint scaffolding timer (seconds since current target became active)
  targetIdleTime: 0,

  // Active Mini-Mission
  mission: null,

  // Hooks injected by world/main to avoid circular deps
  onCelebration: null,
  onHudUpdate: null,
  onNameUpdate: null
};

export function cancelScheduledPrompt() {
  cancelQueuedVoice();
}

export function resetTargetIdle() {
  edu.targetIdleTime = 0;
}

export function tickEduIdle(dt) {
  if (
    edu.learningMode === 'colors' ||
    edu.learningMode === 'abcs' ||
    edu.learningMode === 'shapes' ||
    edu.learningMode === 'patterns'
  ) {
    edu.targetIdleTime += dt;
  } else {
    edu.targetIdleTime = 0;
  }
}

export function getTargetHintAlpha() {
  if (edu.targetIdleTime < TARGET_HINT_DELAY) return 0;
  return Math.min(1, (edu.targetIdleTime - TARGET_HINT_DELAY) / 1.0);
}

export function getPhonicsInfo(letter) {
  const ch = String(letter || 'A').toUpperCase().slice(0, 1);
  return PHONICS_MAP[ch] || { sound: ch.toLowerCase(), word: ch, emoji: '⭐' };
}

export function formatLetterDisplay(letter) {
  const up = String(letter || 'A').toUpperCase().slice(0, 1);
  if (edu.letterCase === 'both') {
    return up + ' ' + up.toLowerCase();
  }
  return up;
}

function rebuildNameLetters() {
  const letters = edu.childName
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('');
  edu.abcNameLetters = letters.length > 0 ? letters : ['M', 'A', 'X'];
  edu.abcNameIdx = 0;
  edu.abcPhase = 'name';
}
rebuildNameLetters();

// Sync King [Name] preset right away
TRUCKS[5].name = 'King ' + edu.childName;
if (state.truckIndex === 5) {
  customTruck.name = TRUCKS[5].name;
}

// ------------------------------------------------------------
// FRIENDLY VOICE BRIDGE (Delegates to js/voice.js queue!)
// ------------------------------------------------------------
export function speak(text, opts = {}) {
  edu.voiceEnabled = isVoiceEnabled();
  speakText(text, opts);
}

export function scheduleFollowUpSpeech(text, delayMs = 950) {
  edu.voiceEnabled = isVoiceEnabled();
  scheduleVoiceFollowUp(text, delayMs);
}

export function speakVocab(text) {
  // Gentle cause-and-effect science & action vocabulary during Free Play
  if (edu.learningMode !== 'free') return;
  speak(text, { priority: 'low' });
}

export function speakGarageVocab(text) {
  // Friendly comparative & color vocabulary while customizing in Garage
  speak(text, { priority: 'low', cooldownMs: 900 });
}

// ------------------------------------------------------------
// SETTINGS MANAGEMENT (PER ACTIVE PROFILE)
// ------------------------------------------------------------
export function setChildName(rawName) {
  const safe = sanitizeChildName(rawName);
  edu.childName = safe;
  patchActiveProfile({ name: safe });
  TRUCKS[5].name = 'King ' + safe;
  if (state.truckIndex === 5) {
    customTruck.name = TRUCKS[5].name;
  }
  rebuildNameLetters();
  if (typeof edu.onNameUpdate === 'function') edu.onNameUpdate(safe);
  notifyHud();
}

export function setPhonicsEnabled(enabled) {
  edu.phonicsEnabled = Boolean(enabled);
  patchActiveProfile({ phonicsEnabled: edu.phonicsEnabled });
  notifyHud();
}

export function setLetterCase(caseMode) {
  edu.letterCase = caseMode === 'both' ? 'both' : 'upper';
  patchActiveProfile({ letterCase: edu.letterCase });
  notifyHud();
}

export function setLearningMode(modeId, announce = true) {
  if (!LEARNING_MODES.some((m) => m.id === modeId)) modeId = 'free';
  cancelScheduledPrompt();
  resetTargetIdle();
  edu.learningMode = modeId;
  patchActiveProfile({ learningMode: modeId });

  if (modeId === 'colors') {
    pickNextTargetColor(false);
  } else if (modeId === 'counting') {
    edu.countValue = 0;
  } else if (modeId === 'abcs') {
    rebuildNameLetters();
  } else if (modeId === 'shapes') {
    pickNextTargetShape(false);
  } else if (modeId === 'patterns') {
    pickNextPattern(false);
  }

  notifyHud();
  if (announce && modeId !== 'free') {
    announceCurrentPrompt();
  }
}

export function setVoiceEnabled(enabled) {
  setVoiceEnabledState(enabled);
  edu.voiceEnabled = isVoiceEnabled();
}

export function setMissionsEnabled(enabled, announce = true) {
  edu.missionsEnabled = Boolean(enabled);
  patchActiveProfile({ missionsEnabled: edu.missionsEnabled });
  if (edu.missionsEnabled) {
    pickNextMission(false);
    if (announce && edu.mission) {
      speak(edu.mission.spokenPrompt);
    }
  } else {
    edu.mission = null;
  }
  notifyHud();
}

registerProfileSwitchListener((profile) => {
  if (!profile) return;
  cancelScheduledPrompt();
  resetTargetIdle();
  edu.childName = sanitizeChildName(profile.name);
  edu.learningMode = LEARNING_MODES.some((m) => m.id === profile.learningMode) ? profile.learningMode : 'free';
  edu.missionsEnabled = Boolean(profile.missionsEnabled);
  edu.phonicsEnabled = profile.phonicsEnabled !== false;
  edu.letterCase = profile.letterCase === 'both' ? 'both' : 'upper';

  TRUCKS[5].name = 'King ' + edu.childName;
  if (state.truckIndex === 5) {
    customTruck.name = TRUCKS[5].name;
  }
  rebuildNameLetters();
  edu.countValue = 0;
  if (edu.learningMode === 'colors') pickNextTargetColor(false);
  else if (edu.learningMode === 'shapes') pickNextTargetShape(false);
  else if (edu.learningMode === 'patterns') pickNextPattern(false);

  if (edu.missionsEnabled) pickNextMission(false);
  else edu.mission = null;

  if (typeof edu.onNameUpdate === 'function') edu.onNameUpdate(edu.childName);
  notifyHud();
});

export function notifyHud() {
  if (typeof edu.onHudUpdate === 'function') {
    edu.onHudUpdate();
  }
}

// ------------------------------------------------------------
// TARGET GENERATORS FOR LEARNING MODES
// ------------------------------------------------------------
export function getActiveLetterTarget() {
  if (edu.abcPhase === 'name') {
    return edu.abcNameLetters[edu.abcNameIdx] || 'M';
  }
  return ALPHABET[edu.abcAlphaIdx % ALPHABET.length];
}

export function pickNextTargetColor(announce = true) {
  const prev = edu.targetColor ? edu.targetColor.id : null;
  const choices = EDU_COLORS.filter((c) => c.id !== prev);
  edu.targetColor = choices[Math.floor(Math.random() * choices.length)];
  resetTargetIdle();
  notifyHud();
  if (announce) {
    speak('Find ' + edu.targetColor.name + '!');
  }
}

export function pickNextTargetShape(announce = true) {
  const prev = edu.targetShape ? edu.targetShape.id : null;
  const choices = EDU_SHAPES.filter((s) => s.id !== prev);
  edu.targetShape = choices[Math.floor(Math.random() * choices.length)];
  resetTargetIdle();
  notifyHud();
  if (announce) {
    speak('Find the ' + edu.targetShape.name + '!');
  }
}

export function pickNextPattern(announce = true) {
  const shuffled = EDU_COLORS.slice().sort(() => Math.random() - 0.5);
  const colA = shuffled[0];
  const colB = shuffled[1];
  const colC = shuffled[2];
  // Clear ABAB pattern for toddlers & preschoolers: A, B, A, -> ? (B)
  const sequence = [colA, colB, colA];
  const answer = colB;
  const choices = [colB, colA, colC].sort(() => Math.random() - 0.5);

  edu.targetPattern = { sequence, answer, choices };
  resetTargetIdle();
  notifyHud();
  if (announce) {
    speak(colA.name + ', ' + colB.name + ', ' + colA.name + '! What comes next?');
  }
}

// Initialize a default pattern cleanly
pickNextPattern(false);

export function pickBalloonEduProps(ensureTarget) {
  const props = {
    colorId: null,
    colorHex: null,
    letter: null,
    shapeId: null
  };

  if (edu.learningMode === 'colors') {
    const pick =
      ensureTarget || Math.random() < 0.48
        ? edu.targetColor
        : EDU_COLORS[Math.floor(Math.random() * EDU_COLORS.length)];
    props.colorId = pick.id;
    props.colorHex = pick.hex;
  } else if (edu.learningMode === 'patterns' && edu.targetPattern) {
    const pick =
      ensureTarget || Math.random() < 0.52
        ? edu.targetPattern.answer
        : edu.targetPattern.choices[Math.floor(Math.random() * edu.targetPattern.choices.length)];
    props.colorId = pick.id;
    props.colorHex = pick.hex;
  } else if (edu.learningMode === 'abcs') {
    const target = getActiveLetterTarget();
    props.letter =
      ensureTarget || Math.random() < 0.55
        ? target
        : ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    const col = EDU_COLORS[Math.floor(Math.random() * EDU_COLORS.length)];
    props.colorId = col.id;
    props.colorHex = col.hex;
  } else if (edu.learningMode === 'shapes') {
    const pick =
      ensureTarget || Math.random() < 0.52
        ? edu.targetShape
        : EDU_SHAPES[Math.floor(Math.random() * EDU_SHAPES.length)];
    props.shapeId = pick.id;
    const col = EDU_COLORS[Math.floor(Math.random() * EDU_COLORS.length)];
    props.colorId = col.id;
    props.colorHex = col.hex;
  } else {
    const col = EDU_COLORS[Math.floor(Math.random() * EDU_COLORS.length)];
    props.colorId = col.id;
    props.colorHex = col.hex;
  }

  return props;
}

export function pickObstacleColor() {
  if (edu.learningMode === 'colors' && Math.random() < 0.52) {
    return edu.targetColor;
  }
  if (edu.learningMode === 'patterns' && edu.targetPattern && Math.random() < 0.55) {
    return edu.targetPattern.answer;
  }
  return EDU_COLORS[Math.floor(Math.random() * EDU_COLORS.length)];
}

export function buildLetterPrompt(letter, isFollowUp = false) {
  const ph = getPhonicsInfo(letter);
  const lead = isFollowUp ? 'Now find ' : 'Find ';
  if (edu.phonicsEnabled) {
    return lead + 'the letter ' + letter + ', ' + ph.sound + ' like ' + ph.word + '!';
  }
  return lead + 'the letter ' + letter + '!';
}

export function announceCurrentPrompt() {
  cancelScheduledPrompt();
  if (edu.learningMode === 'colors' && edu.targetColor) {
    speak('Find ' + edu.targetColor.name + ', ' + edu.childName + '!');
  } else if (edu.learningMode === 'counting') {
    speak("Let's count and load cargo, " + edu.childName + '!');
  } else if (edu.learningMode === 'abcs') {
    const letter = getActiveLetterTarget();
    if (edu.abcPhase === 'name') {
      speak("Let's spell " + edu.childName + '! ' + buildLetterPrompt(letter, false));
    } else {
      speak(buildLetterPrompt(letter, false));
    }
  } else if (edu.learningMode === 'shapes' && edu.targetShape) {
    speak('Find the ' + edu.targetShape.name + ', ' + edu.childName + '!');
  } else if (edu.learningMode === 'patterns' && edu.targetPattern) {
    const seq = edu.targetPattern.sequence;
    speak(seq[0].name + ', ' + seq[1].name + ', ' + seq[2].name + '! What comes next, ' + edu.childName + '?');
  } else if (edu.missionsEnabled && edu.mission) {
    speak(edu.mission.spokenPrompt);
  }
}

// ------------------------------------------------------------
// LEARNING EVENT HANDLERS (100% Zero-Fail!)
// ------------------------------------------------------------
export function celebrateBonus(x, y, text, bonusStars, spoken) {
  if (typeof edu.onCelebration === 'function') {
    edu.onCelebration(x, y, text, bonusStars);
  }
  if (spoken) speak(spoken);
}

export function handleColorHit(colorId, x, y) {
  if (edu.learningMode === 'patterns') {
    handlePatternColorHit(colorId, x, y);
    return;
  }
  if (edu.learningMode !== 'colors' || !colorId) return;
  const col = EDU_COLORS.find((c) => c.id === colorId);
  if (!col) return;

  if (col.id === edu.targetColor.id) {
    cancelScheduledPrompt();
    recordLearningStat('colorsMatched', 1);
    playChimeSound();
    celebrateBonus(
      x,
      y - 26,
      col.dot + ' ' + col.name.toUpperCase() + '! YAY!',
      15,
      'Yay! ' + col.name + '! Way to go, ' + edu.childName + '!'
    );
    pickNextTargetColor(false);
    scheduleFollowUpSpeech('Now find ' + edu.targetColor.name + '!', 900);
  } else {
    // Still positive & educational — gently name the color they popped!
    speak(col.name + '!', { priority: 'low' });
  }
}

export function handlePatternColorHit(colorId, x, y) {
  if (edu.learningMode !== 'patterns' || !colorId || !edu.targetPattern) return;
  const col = EDU_COLORS.find((c) => c.id === colorId);
  if (!col) return;

  if (col.id === edu.targetPattern.answer.id) {
    cancelScheduledPrompt();
    recordLearningStat('patternsSolved', 1);
    playChimeSound();
    celebrateBonus(
      x,
      y - 26,
      col.dot + ' ' + col.name.toUpperCase() + '! PATTERN! 🎉',
      20,
      'Yes! ' + col.name + ' completes the pattern! Awesome, ' + edu.childName + '!'
    );
    pickNextPattern(false);
    const seq = edu.targetPattern.sequence;
    scheduleFollowUpSpeech(seq[0].name + ', ' + seq[1].name + ', ' + seq[2].name + '! What comes next?', 1100);
  } else {
    const seq = edu.targetPattern.sequence;
    speak('That is ' + col.name + '! ' + seq[0].name + ', ' + seq[1].name + ', ' + seq[2].name + '...', {
      priority: 'low'
    });
  }
}

export function handleCountingHit(x, y) {
  if (edu.learningMode !== 'counting') return;
  edu.countValue += 1;
  const n = edu.countValue;
  const word = NUMBER_WORDS[n] || String(n);

  state.floatingTexts.push({
    x,
    y: y - 34,
    vy: -78,
    text: n + '!',
    life: 1.15,
    color: '#fef08a'
  });

  if (n >= 10) {
    cancelScheduledPrompt();
    recordLearningStat('countedToTen', 1);
    playChimeSound();
    celebrateBonus(
      truck.x,
      truck.y - 125 * truck.scale,
      '10! WAY TO GO ' + edu.childName.toUpperCase() + '! 🎉',
      25,
      'Ten! Amazing counting, ' + edu.childName + '!'
    );
    edu.countValue = 0;
  } else {
    speak(word + '!');
  }
  notifyHud();
}

export function handleLetterPop(letter, x, y) {
  if (edu.learningMode !== 'abcs' || !letter) return;
  const target = getActiveLetterTarget();
  const ph = getPhonicsInfo(letter);

  if (letter === target) {
    cancelScheduledPrompt();
    resetTargetIdle();
    recordLearningStat('lettersFound', 1);
    playChimeSound();
    const phonicsLine = edu.phonicsEnabled
      ? letter + ' says ' + ph.sound + '! ' + letter + ' is for ' + ph.word + '!'
      : letter + '!';

    if (edu.abcPhase === 'name') {
      edu.abcNameIdx += 1;
      if (edu.abcNameIdx >= edu.abcNameLetters.length) {
        recordLearningStat('namesSpelled', 1);
        celebrateBonus(
          truck.x,
          truck.y - 125 * truck.scale,
          'YOU SPELLED ' + edu.childName.toUpperCase() + '! 🎉',
          25,
          phonicsLine + ' You spelled ' + edu.childName + '! Hooray!'
        );
        edu.abcPhase = 'alphabet';
        edu.abcAlphaIdx = 0;
        scheduleFollowUpSpeech(buildLetterPrompt(getActiveLetterTarget(), true), 1150);
      } else {
        const nextL = edu.abcNameLetters[edu.abcNameIdx];
        celebrateBonus(
          x,
          y - 26,
          formatLetterDisplay(letter) + ' ' + ph.emoji + ' ⭐',
          10,
          phonicsLine
        );
        scheduleFollowUpSpeech('Next find ' + nextL + '!', 900);
      }
    } else {
      edu.abcAlphaIdx += 1;
      if (edu.abcAlphaIdx >= ALPHABET.length) {
        edu.abcPhase = 'name';
        edu.abcNameIdx = 0;
      }
      celebrateBonus(
        x,
        y - 26,
        formatLetterDisplay(letter) + ' ' + ph.emoji + ' YAY!',
        10,
        phonicsLine + ' Awesome!'
      );
      const nextFollowUp =
        edu.abcPhase === 'name'
          ? "Let's spell " + edu.childName + '! ' + buildLetterPrompt(getActiveLetterTarget(), false)
          : buildLetterPrompt(getActiveLetterTarget(), true);
      scheduleFollowUpSpeech(nextFollowUp, 950);
    }
    notifyHud();
  } else {
    const gentle = edu.phonicsEnabled ? letter + ', ' + ph.sound + '!' : letter + '!';
    speak(gentle, { priority: 'low' });
  }
}

export function handleShapePop(shapeId, x, y) {
  if (edu.learningMode !== 'shapes' || !shapeId) return;
  const sh = EDU_SHAPES.find((s) => s.id === shapeId);
  if (!sh) return;

  if (sh.id === edu.targetShape.id) {
    cancelScheduledPrompt();
    recordLearningStat('shapesMatched', 1);
    playChimeSound();
    celebrateBonus(
      x,
      y - 26,
      sh.symbol + ' ' + sh.name.toUpperCase() + '! YAY!',
      15,
      'Yay! ' + sh.name + '! Great job, ' + edu.childName + '!'
    );
    pickNextTargetShape(false);
    scheduleFollowUpSpeech('Now find the ' + edu.targetShape.name + '!', 900);
  } else {
    speak(sh.name + '!', { priority: 'low' });
  }
}

// ------------------------------------------------------------
// SCENE-AWARE MINI-MISSIONS
// ------------------------------------------------------------
function getMissionsForCurrentScene() {
  const sc = getCurrentScene();
  if (sc.isSnow) {
    return [
      { id: 'snow_balls', event: 'snowball', goal: 3, icon: '⛄', label: 'Smash 3 Snowballs', spokenPrompt: 'Smash three snowballs!' },
      { id: 'snow_gifts', event: 'gift', goal: 2, icon: '🎁', label: 'Open 2 Presents', spokenPrompt: 'Open two Christmas presents!' },
      { id: 'snow_buddies', event: 'buddy', goal: 2, icon: '🐻‍❄️', label: 'Tap 2 Snow Friends', spokenPrompt: 'Tap two snow friends!' },
      { id: 'snow_balloons', event: 'balloon', goal: 5, icon: '🎈', label: 'Pop 5 Balloons', spokenPrompt: 'Pop five balloons!' }
    ];
  }
  if (sc.isSpace) {
    return [
      { id: 'space_meteors', event: 'meteor', goal: 3, icon: '☄️', label: 'Smash 3 Meteors', spokenPrompt: 'Smash three space meteors!' },
      { id: 'space_craters', event: 'crater', goal: 2, icon: '🌙', label: 'Bounce 2 Craters', spokenPrompt: 'Bounce on two moon craters!' },
      { id: 'space_buddies', event: 'buddy', goal: 2, icon: '👽', label: 'Tap 2 Space Friends', spokenPrompt: 'Tap two space friends!' },
      { id: 'space_balloons', event: 'balloon', goal: 5, icon: '🎈', label: 'Pop 5 Balloons', spokenPrompt: 'Pop five balloons!' }
    ];
  }
  if (sc.isJungle) {
    return [
      { id: 'jungle_boulders', event: 'boulder', goal: 3, icon: '🪨', label: 'Smash 3 Boulders', spokenPrompt: 'Smash three jungle boulders!' },
      { id: 'jungle_eggs', event: 'gift', goal: 2, icon: '🥚', label: 'Hatch 2 Dino Eggs', spokenPrompt: 'Hatch two dino eggs!' },
      { id: 'jungle_dinos', event: 'buddy', goal: 2, icon: '🦖', label: 'Tap 2 Dinosaurs', spokenPrompt: 'Tap two friendly dinosaurs!' },
      { id: 'jungle_wash', event: 'carwash', goal: 1, icon: '🌊', label: 'Visit Waterfall Wash', spokenPrompt: 'Drive through the waterfall wash!' }
    ];
  }
  if (sc.isConstruction) {
    return [
      { id: 'const_bricks', event: 'bricktower', goal: 3, icon: '🧱', label: 'Smash 3 Brick Towers', spokenPrompt: 'Smash three brick towers!' },
      { id: 'const_buddies', event: 'buddy', goal: 2, icon: '🏗️', label: 'Wave at 2 Builders', spokenPrompt: 'Tap two construction buddies!' },
      { id: 'const_gifts', event: 'gift', goal: 2, icon: '🧰', label: 'Open 2 Toolboxes', spokenPrompt: 'Open two mystery toolboxes!' }
    ];
  }
  if (sc.isFireTown) {
    return [
      { id: 'fire_camps', event: 'campfire', goal: 3, icon: '💦', label: 'Splash 3 Campfires', spokenPrompt: 'Splash out three marshmallow campfires!' },
      { id: 'fire_hydrants', event: 'hydrant', goal: 2, icon: '🧯', label: 'Spray 2 Hydrants', spokenPrompt: 'Spray two fire hydrants!' },
      { id: 'fire_buddies', event: 'buddy', goal: 2, icon: '🐱', label: 'Rescue 2 Kittens', spokenPrompt: 'Tap two rescue friends!' }
    ];
  }
  if (sc.isFarm) {
    return [
      { id: 'farm_harvest', event: 'harvest', goal: 3, icon: '🍎', label: 'Collect 3 Crates', spokenPrompt: 'Collect three harvest crates!' },
      { id: 'farm_animals', event: 'buddy', goal: 2, icon: '🐄', label: 'Say Hi to 2 Animals', spokenPrompt: 'Tap two farm animals!' },
      { id: 'farm_wash', event: 'carwash', goal: 1, icon: '🚜', label: 'Visit Tractor Wash', spokenPrompt: 'Drive through the tractor wash!' }
    ];
  }
  return [
    { id: 'park_cars', event: 'car', goal: 3, icon: '🚗', label: 'Smash 3 Cars', spokenPrompt: 'Smash three cars!' },
    { id: 'park_balloons', event: 'balloon', goal: 5, icon: '🎈', label: 'Pop 5 Balloons', spokenPrompt: 'Pop five balloons!' },
    { id: 'park_gifts', event: 'gift', goal: 2, icon: '🎁', label: 'Open 2 Gifts', spokenPrompt: 'Open two mystery gifts!' },
    { id: 'park_jumps', event: 'jump', goal: 3, icon: '⬆️', label: 'Jump 3 Times', spokenPrompt: 'Jump three times!' },
    { id: 'park_wash', event: 'carwash', goal: 1, icon: '🫧', label: 'Visit Bubble Wash', spokenPrompt: 'Drive through the bubble wash!' }
  ];
}

export function pickNextMission(announce = false) {
  if (!edu.missionsEnabled) {
    edu.mission = null;
    notifyHud();
    return;
  }
  const pool = getMissionsForCurrentScene();
  const prevId = edu.mission ? edu.mission.id : null;
  const filtered = pool.filter((m) => m.id !== prevId);
  const chosen = (filtered.length ? filtered : pool)[Math.floor(Math.random() * (filtered.length || pool.length))];
  edu.mission = { ...chosen, progress: 0 };
  notifyHud();
  if (announce) {
    speak(edu.mission.spokenPrompt);
  }
}

export function recordMissionEvent(eventType) {
  // Always reward joyful play milestones with stickers & Garage surprises (even when Mini-Missions are OFF!)
  if (eventType === 'balloon') recordRewardEvent('balloon', 1);
  else if (eventType === 'car' || eventType === 'snowball' || eventType === 'meteor' || eventType === 'boulder') {
    recordRewardEvent('crush', 1);
  } else if (eventType === 'gift') recordRewardEvent('gift', 1);
  else if (eventType === 'carwash') recordRewardEvent('wash', 1);

  if (!edu.missionsEnabled || !edu.mission) return;
  if (edu.mission.event !== eventType) return;

  edu.mission.progress += 1;
  if (edu.mission.progress >= edu.mission.goal) {
    cancelScheduledPrompt();
    recordLearningStat('missionsDone', 1);
    playChimeSound();
    celebrateBonus(
      truck.x,
      truck.y - 135 * truck.scale,
      'MISSION COMPLETE! 🏆🎉',
      25,
      'Mission complete! Amazing job, ' + edu.childName + '!'
    );
    pickNextMission(false);
    if (edu.mission) {
      scheduleFollowUpSpeech('Next goal! ' + edu.mission.spokenPrompt, 1100);
    }
  } else {
    notifyHud();
  }
}

// Initialize a mission if enabled from saved state
if (edu.missionsEnabled) {
  pickNextMission(false);
}
