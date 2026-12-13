// ============================================================
// EMBODIED LEARNING SET-PIECES (CRANES, SHAPE BRIDGES, PHONICS CRATES, PATTERNS)
// ============================================================

import { state, truck } from './state.js';
import { playPopSound, playChimeSound, playGiftOpenSound } from './audio.js';
import {
  edu,
  EDU_SHAPES,
  getActiveLetterTarget,
  getPhonicsInfo,
  formatLetterDisplay,
  pickNextTargetShape,
  handleLetterPop,
  handlePatternColorHit,
  celebrateBonus,
  recordLearningStat,
  scheduleFollowUpSpeech,
  speak
} from './edu.js';
import { parentSettings } from './parent-controls.js';

const NUMBER_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const CHOICE_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899'];

// Callbacks injected by world.js to avoid circular imports
let worldHooks = {
  spawnParticles: null,
  spawnConfetti: null,
  addStars: null
};

export function registerLearningToyHooks(hooks) {
  worldHooks = { ...worldHooks, ...hooks };
}

function getChoiceFloatY() {
  const topSafe = state.H < 360 ? 64 : 112;
  return Math.max(topSafe, state.groundY - (state.H < 360 ? 128 : 178));
}

function getChoiceGroupCenterX(sx, spacing) {
  const halfSpan = spacing + 38;
  if (state.W <= halfSpan * 2) return state.W * 0.5;
  return Math.max(halfSpan, Math.min(state.W - halfSpan, sx));
}

export function getShapeChoicesForTarget(targetShape) {
  const distractors = EDU_SHAPES.filter((s) => s.id !== targetShape.id).sort(() => Math.random() - 0.5);
  const picks = [targetShape, distractors[0], distractors[1]].sort(() => Math.random() - 0.5);
  return picks.map((sh, idx) => ({
    id: sh.id,
    name: sh.name,
    symbol: sh.symbol,
    color: CHOICE_COLORS[(idx * 2 + 1) % CHOICE_COLORS.length],
    wiggle: 0
  }));
}

export function createLearningToyForMode(x) {
  if (edu.learningMode === 'counting') {
    const minG = parentSettings.agePreset === 'bigkid' ? 4 : 2;
    const maxG = parentSettings.agePreset === 'toddler' ? 4 : (parentSettings.agePreset === 'bigkid' ? 7 : 5);
    const goal = minG + Math.floor(Math.random() * (maxG - minG + 1));
    return {
      type: 'crane',
      x,
      w: 150,
      h: 155,
      goal,
      loaded: 0,
      completed: false,
      announced: false,
      dropAnim: 0,
      gateAnim: 0,
      crates: [] // visual crates stacked on loading pad
    };
  }

  if (edu.learningMode === 'shapes' && edu.targetShape) {
    const target = edu.targetShape;
    return {
      type: 'bridge',
      x,
      w: 170,
      h: 72,
      shapeId: target.id,
      shapeName: target.name,
      shapeSymbol: target.symbol,
      choices: getShapeChoicesForTarget(target),
      completed: false,
      announced: false,
      snapAnim: 0
    };
  }

  if (edu.learningMode === 'abcs') {
    const letter = getActiveLetterTarget();
    const ph = getPhonicsInfo(letter);
    return {
      type: 'lettercrate',
      x,
      w: 74,
      h: 66,
      letter,
      emoji: ph.emoji,
      word: ph.word,
      opened: false,
      openAnim: 0
    };
  }

  if (edu.learningMode === 'patterns' && edu.targetPattern) {
    const pat = edu.targetPattern;
    return {
      type: 'patternbarrels',
      x,
      w: 175,
      h: 70,
      sequence: pat.sequence.map((c) => ({ ...c })),
      answer: { ...pat.answer },
      choices: pat.choices.map((c) => ({ ...c, wiggle: 0 })),
      completed: false,
      announced: false,
      snapAnim: 0
    };
  }

  return null;
}

// ------------------------------------------------------------
// INTERACTION ACTIONS (Zero-Fail!)
// ------------------------------------------------------------
export function dropCraneCrate(o) {
  if (!o || o.type !== 'crane' || o.completed) return false;
  o.loaded += 1;
  o.dropAnim = 1.0;
  o.crates.push({
    num: o.loaded,
    color: CHOICE_COLORS[(o.loaded - 1) % CHOICE_COLORS.length]
  });

  const word = NUMBER_WORDS[o.loaded] || String(o.loaded);
  playPopSound(Math.min(3, (o.loaded - 1) % 4));
  truck.suspVel -= 130;
  truck.happyTimer = 0.7;

  state.floatingTexts.push({
    x: o.x,
    y: state.groundY - 115,
    vy: -65,
    text: o.loaded + '!',
    life: 1.0,
    color: '#fef08a'
  });

  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 56, 10, {
      minAng: -Math.PI,
      maxAng: 0,
      minSpd: 70,
      maxSpd: 180,
      colors: ['#facc15', '#38bdf8', '#4ade80', '#ffffff'],
      life: 0.65,
      shape: 'star'
    });
  }

  if (o.loaded >= o.goal) {
    o.completed = true;
    recordLearningStat('cratesLoaded', o.goal);
    recordLearningStat('countedToTen', 1);
    playChimeSound();
    celebrateBonus(
      o.x,
      state.groundY - 110,
      o.goal + ' CRATES LOADED! 🎉',
      20,
      word + '! ' + o.goal + ' crates loaded! Way to go, ' + edu.childName + '!'
    );
    // Joyful roll-out through the open crane gate!
    truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 240 : 320);
    truck.drivePulse = 0.7;
  } else {
    speak(word + '!');
  }
  return true;
}

export function openLetterCrate(o) {
  if (!o || o.type !== 'lettercrate' || o.opened) return false;
  o.opened = true;
  o.openAnim = 0.01;
  const ph = getPhonicsInfo(o.letter);

  playGiftOpenSound();
  truck.suspVel -= 170;
  truck.happyTimer = 1.1;

  if (worldHooks.addStars) {
    worldHooks.addStars(15, o.x, state.groundY - 65);
  }
  if (worldHooks.spawnConfetti) {
    worldHooks.spawnConfetti(o.x, state.groundY - 40, 20);
  }
  if (worldHooks.spawnParticles) {
    worldHooks.spawnParticles(o.x, state.groundY - 42, 6, {
      minAng: -Math.PI * 0.88,
      maxAng: -Math.PI * 0.12,
      minSpd: 155,
      maxSpd: 310,
      minR: 24,
      maxR: 32,
      life: 1.35,
      gravity: 320,
      shape: 'emoji',
      emojis: [ph.emoji, '⭐', ph.emoji]
    });
  }

  // Sync crate letter to current active target if child arrived slightly later so it always rewards!
  const targetL = getActiveLetterTarget();
  const effectiveLetter = o.letter === targetL ? o.letter : targetL;
  o.letter = effectiveLetter;
  handleLetterPop(effectiveLetter, o.x, state.groundY - 60);
  return true;
}

export function handleBridgeChoiceTap(o, choice) {
  if (!o || o.type !== 'bridge' || o.completed || !choice) return false;
  if (choice.id === o.shapeId) {
    o.completed = true;
    o.snapAnim = 1.0;
    recordLearningStat('bridgesFixed', 1);
    recordLearningStat('shapesMatched', 1);
    playChimeSound();
    celebrateBonus(
      o.x,
      state.groundY - 80,
      o.shapeSymbol + ' BRIDGE FIXED! 🎉',
      25,
      'Yay! ' + o.shapeName + '! You fixed the bridge, ' + edu.childName + '!'
    );
    pickNextTargetShape(false);
    scheduleFollowUpSpeech('Now find the ' + edu.targetShape.name + '!', 1000);
    // Joyful launch across the newly repaired bridge!
    truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 250 : 350);
    truck.drivePulse = 0.8;
    truck.happyTimer = 1.4;
    return true;
  }

  // Zero-fail gentle naming on wrong shape choice
  choice.wiggle = 1.0;
  playPopSound(0);
  speak("That's a " + choice.name + "! Let's find the " + o.shapeName + '!');
  return true;
}

export function handlePatternChoiceTap(o, choice) {
  if (!o || o.type !== 'patternbarrels' || o.completed || !choice) return false;
  if (choice.id === o.answer.id) {
    o.completed = true;
    o.snapAnim = 1.0;
    if (worldHooks.spawnParticles) {
      worldHooks.spawnParticles(o.x + 56, state.groundY - 40, 18, {
        minAng: -Math.PI,
        maxAng: 0,
        minSpd: 100,
        maxSpd: 260,
        colors: [choice.hex, '#fef08a', '#ffffff'],
        life: 0.85,
        shape: 'star'
      });
    }
    handlePatternColorHit(choice.id, o.x + 40, state.groundY - 68);
    truck.vx = Math.max(truck.vx, parentSettings.calmMode ? 250 : 340);
    truck.drivePulse = 0.75;
    truck.happyTimer = 1.3;
    return true;
  }

  choice.wiggle = 1.0;
  playPopSound(0);
  const seq = o.sequence;
  speak("That's " + choice.name + '! ' + seq[0].name + ', ' + seq[1].name + ', ' + seq[2].name + '...');
  return true;
}

// Allow tapping Go! at an active crane to drop a crate (zero frustration for young toddlers!)
export function tryAdvanceNearbyCrane() {
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (o.type === 'crane' && !o.completed && Math.abs(truck.x - o.x) < 150) {
      return dropCraneCrate(o);
    }
  }
  return false;
}

// ------------------------------------------------------------
// SIMULATION UPDATE (Called each frame from physics.js)
// ------------------------------------------------------------
export function updateLearningToys(dt) {
  const truckHalfW = 52 * truck.scale;

  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];

    if (o.type === 'crane') {
      if (o.dropAnim > 0) o.dropAnim = Math.max(0, o.dropAnim - dt * 3.4);
      if (o.completed && o.gateAnim < 1) o.gateAnim = Math.min(1, o.gateAnim + dt * 3.5);

      const dx = o.x - truck.x;
      if (!o.completed && dx < 220 && dx > -40 && !o.announced) {
        o.announced = true;
        speak('Load ' + o.goal + ' crates, ' + edu.childName + '! Tap the crane!');
      }
      // Gentle pause at the crane pad until crates are loaded (child can still reverse or tap crane/Go!)
      if (!o.completed && dx > -10 && dx < 85 && truck.vx > 0 && truck.onGround) {
        truck.vx *= Math.pow(0.02, dt);
        if (Math.abs(truck.vx) < 12) truck.vx = 0;
        truck.drivePulse = 0;
        truck.turboTimer = 0;
      }
    } else if (o.type === 'bridge') {
      if (o.snapAnim > 0) o.snapAnim = Math.max(0, o.snapAnim - dt * 2.6);
      for (let c = 0; c < o.choices.length; c++) {
        if (o.choices[c].wiggle > 0) {
          o.choices[c].wiggle = Math.max(0, o.choices[c].wiggle - dt * 3.5);
        }
      }

      const dx = o.x - truck.x;
      if (!o.completed && dx < 240 && dx > -20 && !o.announced) {
        o.announced = true;
        speak('Fix the bridge, ' + edu.childName + '! Tap the ' + o.shapeName + '!');
      }
      // Gentle stop just before the gap until fixed (unless jumping high over!)
      if (!o.completed && dx > 55 && dx < 125 && truck.vx > 0 && truck.onGround) {
        truck.vx *= Math.pow(0.015, dt);
        if (Math.abs(truck.vx) < 12) truck.vx = 0;
        truck.drivePulse = 0;
        truck.turboTimer = 0;
      }
    } else if (o.type === 'lettercrate') {
      if (o.opened && o.openAnim < 1) o.openAnim = Math.min(1, o.openAnim + dt * 5);
      const dist = Math.abs(truck.x - o.x);
      if (!o.opened && dist < truckHalfW + o.w * 0.42 && truck.y > state.groundY - 76) {
        openLetterCrate(o);
      }
    } else if (o.type === 'patternbarrels') {
      if (o.snapAnim > 0) o.snapAnim = Math.max(0, o.snapAnim - dt * 2.6);
      for (let c = 0; c < o.choices.length; c++) {
        if (o.choices[c].wiggle > 0) {
          o.choices[c].wiggle = Math.max(0, o.choices[c].wiggle - dt * 3.5);
        }
      }

      const dx = o.x - truck.x;
      if (!o.completed && dx < 245 && dx > -20 && !o.announced) {
        o.announced = true;
        const seq = o.sequence;
        speak(seq[0].name + ', ' + seq[1].name + ', ' + seq[2].name + '! Tap what comes next!');
      }
      if (!o.completed && dx > 45 && dx < 120 && truck.vx > 0 && truck.onGround) {
        truck.vx *= Math.pow(0.015, dt);
        if (Math.abs(truck.vx) < 12) truck.vx = 0;
        truck.drivePulse = 0;
        truck.turboTimer = 0;
      }
    }
  }
}

// ------------------------------------------------------------
// CANVAS TAP HANDLING (Called from main.js before general canvas taps)
// ------------------------------------------------------------
export function handleLearningToyPointer(sx, sy, wx) {
  const choiceY = getChoiceFloatY();

  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];

    // 1. Bridge shape choice bubbles (generous 42px radius touch target!)
    if (o.type === 'bridge' && !o.completed) {
      const osx = o.x - state.cameraX;
      if (osx > -140 && osx < state.W + 140) {
        const groupX = getChoiceGroupCenterX(osx, 74);
        for (let c = 0; c < o.choices.length; c++) {
          const cx = groupX + (c - 1) * 74;
          if (Math.hypot(sx - cx, sy - choiceY) <= 42) {
            return handleBridgeChoiceTap(o, o.choices[c]);
          }
        }
      }
    }

    // 2. Pattern choice barrels
    if (o.type === 'patternbarrels' && !o.completed) {
      const osx = o.x - state.cameraX;
      if (osx > -140 && osx < state.W + 140) {
        const groupX = getChoiceGroupCenterX(osx, 70);
        for (let c = 0; c < o.choices.length; c++) {
          const cx = groupX + (c - 1) * 70;
          if (Math.hypot(sx - cx, sy - choiceY) <= 40) {
            return handlePatternChoiceTap(o, o.choices[c]);
          }
        }
      }
    }

    // 3. Cargo Loading Crane (tap crane arm, sign, or hook!)
    if (o.type === 'crane' && !o.completed) {
      if (Math.abs(wx - o.x) < 92 && sy > state.groundY - 190 && sy < state.groundY + 12) {
        return dropCraneCrate(o);
      }
    }

    // 4. Phonics Letter Crate
    if (o.type === 'lettercrate' && !o.opened) {
      if (Math.abs(wx - o.x) < 52 && Math.abs(sy - (state.groundY - 34)) < 52) {
        return openLetterCrate(o);
      }
    }
  }
  return false;
}

// ------------------------------------------------------------
// CANVAS RENDERING FOR EMBODIED LEARNING SET-PIECES
// ------------------------------------------------------------
function drawShapeGlyph(ctx, x, y, shapeId, r, fill, stroke) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  if (shapeId === 'circle') {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'square') {
    const s = r * 1.4;
    ctx.beginPath();
    ctx.roundRect(x - s / 2, y - s / 2, s, s, 4);
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.85);
    ctx.lineTo(x + r * 0.85, y + r * 0.72);
    ctx.lineTo(x - r * 0.85, y + r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.9);
    ctx.lineTo(x + r * 0.75, y);
    ctx.lineTo(x, y + r * 0.9);
    ctx.lineTo(x - r * 0.75, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'heart') {
    const s = r * 0.75;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.88);
    ctx.bezierCurveTo(x - s * 1.35, y + s * 0.1, x - s * 1.05, y - s * 0.95, x, y - s * 0.28);
    ctx.bezierCurveTo(x + s * 1.05, y - s * 0.95, x + s * 1.35, y + s * 0.1, x, y + s * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // 5-point Star
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / 5;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.9);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(x + Math.cos(rot) * r * 0.9, y + Math.sin(rot) * r * 0.9);
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * r * 0.42, y + Math.sin(rot) * r * 0.42);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLearningToy(ctx, o, sx, now) {
  const { groundY } = state;

  if (o.type === 'crane') {
    ctx.save();
    ctx.translate(sx, groundY);

    // Tall yellow crane tower on right side of loading pad
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(42, -155, 22, 155, 6);
    ctx.fill();
    ctx.stroke();

    // Horizontal boom extending left over loading pad
    ctx.beginPath();
    ctx.roundRect(-52, -158, 118, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Striped safety sign showing target number + subitizing dots!
    ctx.fillStyle = o.completed ? '#22c55e' : '#0284c7';
    ctx.beginPath();
    ctx.roundRect(-48, -196, 96, 36, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.loaded + '/' + o.goal, -38, -178);

    // Visual subitizing dots on the crane sign
    const dotSpacing = Math.min(11, 44 / Math.max(1, o.goal));
    for (let d = 0; d < o.goal; d++) {
      ctx.beginPath();
      ctx.arc(4 + d * dotSpacing, -178, 4, 0, Math.PI * 2);
      ctx.fillStyle = d < o.loaded ? '#fef08a' : 'rgba(255,255,255,0.35)';
      ctx.fill();
    }

    // Swinging magnet cable + glowing tap target
    const swing = Math.sin(now * 3.2) * (o.completed ? 2 : 7);
    const cableLen = 34 + o.dropAnim * 48;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -140);
    ctx.lineTo(-12 + swing, -140 + cableLen);
    ctx.stroke();

    // Crane hook magnet
    ctx.fillStyle = o.completed ? '#22c55e' : '#ef4444';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-26 + swing, -140 + cableLen, 28, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Gentle pulse ring on crane magnet when waiting for tap
    if (!o.completed) {
      const pulse = 3 + Math.sin(now * 6) * 3;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-12 + swing, -132 + cableLen, 22 + pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stacked loaded crates on the loading pad!
    o.crates.forEach((cr, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = -42 + col * 28;
      const cy = -24 - row * 24;
      ctx.fillStyle = cr.color;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, 24, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(cr.num), cx + 12, cy + 13);
    });

    // Crossing gate arm on right (swings up when all crates loaded!)
    ctx.save();
    ctx.translate(46, -42);
    ctx.rotate(-o.gateAnim * Math.PI * 0.48);
    ctx.fillStyle = o.completed ? '#4ade80' : '#ef4444';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-4, -5, 58, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    return;
  }

  if (o.type === 'bridge') {
    ctx.save();
    ctx.translate(sx, groundY);

    // Friendly blue river water beneath the bridge gap
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(-72, 0, 144, 22, 8);
    ctx.fill();
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-54, 10);
    ctx.quadraticCurveTo(-26, 4 + Math.sin(now * 4) * 3, 0, 10);
    ctx.quadraticCurveTo(26, 16 - Math.sin(now * 4) * 3, 54, 10);
    ctx.stroke();

    // Left & right bridge piers
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-84, -14, 44, 22, 6);
    ctx.roundRect(40, -14, 44, 22, 6);
    ctx.fill();
    ctx.stroke();

    // Bridge center deck (open cutout vs snapped solid!)
    if (o.completed) {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 22, 7);
      ctx.fill();
      ctx.stroke();
      drawShapeGlyph(ctx, 0, -5, o.shapeId, 11, '#fef08a', '#1e293b');
    } else {
      // Dashed missing shape slot in the middle of the bridge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(-38, -28, 76, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      drawShapeGlyph(ctx, 0, -10, o.shapeId, 14, 'rgba(254, 240, 138, 0.3)', '#fef08a');
    }
    ctx.restore();

    // Floating chunky tappable shape block choices above the bridge!
    if (!o.completed) {
      const choiceY = getChoiceFloatY();
      const groupX = getChoiceGroupCenterX(sx, 74);
      o.choices.forEach((ch, idx) => {
        const cx = groupX + (idx - 1) * 74 + Math.sin(ch.wiggle * 26) * ch.wiggle * 9;
        const bob = Math.sin(now * 3.4 + idx * 1.3) * 5;
        const cy = choiceY + bob;

        ctx.save();
        ctx.fillStyle = ch.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(cx - 30, cy - 30, 60, 60, 18);
        ctx.fill();
        ctx.stroke();

        drawShapeGlyph(ctx, cx, cy, ch.id, 19, '#ffffff', '#1e293b');
        ctx.restore();
      });
    }
    return;
  }

  if (o.type === 'lettercrate') {
    ctx.save();
    ctx.translate(sx, groundY);
    if (o.opened) {
      const a = Math.max(0, 1 - o.openAnim);
      ctx.globalAlpha = a;
      ctx.scale(1 + o.openAnim * 0.4, 1 - o.openAnim * 0.6);
    }
    const wob = o.opened ? 0 : Math.sin(now * 4 + o.x * 0.01) * 0.04;
    ctx.rotate(wob);

    // Bright wooden Alphabet Crate
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-34, -64, 68, 64, 12);
    ctx.fill();
    ctx.stroke();

    // Inner bright panel
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-25, -55, 50, 46, 8);
    ctx.fill();

    // Bold letter display (A or A a!)
    const txt = formatLetterDisplay(o.letter);
    ctx.font = '900 ' + (txt.length > 1 ? 22 : 30) + 'px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e293b';
    ctx.strokeText(txt, 0, -32);
    ctx.fillStyle = '#ef4444';
    ctx.fillText(txt, 0, -32);

    // Cute phonics emoji peek badge at corner
    ctx.font = '18px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText(o.emoji, 24, -56);

    ctx.restore();
    return;
  }

  if (o.type === 'patternbarrels') {
    ctx.save();
    ctx.translate(sx, groundY);

    // Roadside pattern shelf
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-84, -14, 168, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Draw the 3 sequence barrels (A, B, A)
    o.sequence.forEach((col, idx) => {
      const bx = -64 + idx * 42;
      ctx.fillStyle = col.hex;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx - 15, -54, 30, 40, 8);
      ctx.fill();
      ctx.stroke();
      // White stripe across barrel
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(bx - 12, -38, 24, 7);
    });

    // 4th slot: dashed '?' or completed matching barrel!
    const bx4 = -64 + 3 * 42;
    if (o.completed) {
      ctx.fillStyle = o.answer.hex;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(bx4 - 15, -54, 30, 40, 8);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.roundRect(bx4 - 16, -55, 32, 42, 8);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', bx4, -34);
    }
    ctx.restore();

    // Floating tappable choice barrels above!
    if (!o.completed) {
      const choiceY = getChoiceFloatY();
      const groupX = getChoiceGroupCenterX(sx, 70);
      o.choices.forEach((ch, idx) => {
        const cx = groupX + (idx - 1) * 70 + Math.sin(ch.wiggle * 26) * ch.wiggle * 9;
        const bob = Math.sin(now * 3.2 + idx * 1.4) * 5;
        const cy = choiceY + bob;

        ctx.save();
        ctx.fillStyle = ch.hex;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.arc(cx - 8, cy - 8, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  }
}
