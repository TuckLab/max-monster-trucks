// ============================================================
// BEAT-YOUR-OWN-GHOST 60s STUNT TRACK ENGINE (STRICTLY OPT-IN)
// ============================================================

import { state, truck, customTruck, getTruckSnapshot } from './state.js';
import { getActiveProfile, patchActiveProfile, registerProfileSwitchListener } from './profiles.js';
import { playChimeSound, playPopSound, playGiftOpenSound } from './audio.js';
import { edu, EDU_COLORS, speak } from './edu.js';
import { parentSettings } from './parent-controls.js';
import { recordRewardEvent } from './rewards.js';
import { isStuntModeAvailable } from './family-modes.js';

export const DEFAULT_STUNT_DURATION = 60;
const RECORD_STEP_SEC = 0.2;

let worldHooks = {
  spawnParticles: null,
  spawnConfetti: null,
  addStars: null
};

export function registerStuntWorldHooks(hooks) {
  worldHooks = { ...worldHooks, ...hooks };
}

export const stuntState = {
  status: 'idle', // 'idle' | 'running' | 'finished'
  durationSec: DEFAULT_STUNT_DURATION,
  elapsedSec: 0,
  remainingSec: DEFAULT_STUNT_DURATION,
  startX: 200,
  score: 0,
  flips: 0,
  hoops: 0,
  gates: 0,

  // Airborne flip tracking
  wasAirborne: false,
  airSpinAccum: 0,

  // Active ghost recording (current run) & replay frames (child's own saved personal best!)
  recordingFrames: [],
  recordTimer: 0,
  ghostFrames: [],
  ghostTruckDef: null,
  prevBestScore: 0,

  // Stunt entities placed cleanly along the active run
  hoopEntities: [], // { x, y, r, cleared, glowAnim }
  gateEntities: [], // { x, colorId, colorName, colorHex, cleared, bonus }
  nextStuntSpawnX: 520,

  // Summary snapshot of last finished run
  lastSummary: null,

  // Callbacks injected by main.js
  onHudUpdate: null,
  onRunFinished: null
};

function notifyStuntHud() {
  if (typeof stuntState.onHudUpdate === 'function') {
    stuntState.onHudUpdate();
  }
}

export function getActiveProfileStuntBest() {
  const profile = getActiveProfile();
  return (
    (profile && profile.stuntBest) || {
      bestScore: 0,
      bestFlips: 0,
      bestHoops: 0,
      bestGates: 0,
      truckSnapshot: null,
      frames: []
    }
  );
}

function spawnStuntFeatureAt(x, index) {
  const hAbove = state.H < 360 ? 105 : 138;
  if (index % 2 === 0) {
    // Aerial Stunt Hoop (paired with a friendly launch ramp right before it!)
    stuntState.hoopEntities.push({
      x,
      yOffset: hAbove,
      r: 44,
      cleared: false,
      glowAnim: 0
    });
    // Ensure a jump ramp sits neatly 125px before the hoop so kids can launch right through!
    const hasNearbyRamp = state.obstacles.some((o) => o.type === 'ramp' && Math.abs(o.x - (x - 125)) < 85);
    if (!hasNearbyRamp) {
      state.obstacles.push({
        type: 'ramp',
        x: x - 125,
        w: 110,
        h: 48,
        usedCooldown: 0
      });
    }
  } else {
    // Color Speed Gate
    const col = EDU_COLORS[index % EDU_COLORS.length];
    const isStarBonus = index % 4 === 1;
    stuntState.gateEntities.push({
      x,
      colorId: col.id,
      colorName: col.name,
      colorHex: col.hex,
      cleared: false,
      isStarBonus
    });
  }
}

function ensureStuntEntitiesAhead() {
  let spawnCount = stuntState.hoopEntities.length + stuntState.gateEntities.length;
  while (stuntState.nextStuntSpawnX < state.cameraX + state.W + 520) {
    spawnStuntFeatureAt(stuntState.nextStuntSpawnX, spawnCount);
    spawnCount += 1;
    stuntState.nextStuntSpawnX += 360;
  }
  const cutoff = state.cameraX - 420;
  stuntState.hoopEntities = stuntState.hoopEntities.filter((h) => h.x > cutoff);
  stuntState.gateEntities = stuntState.gateEntities.filter((g) => g.x > cutoff);
}

export function startStuntRun(opts = {}) {
  if (!isStuntModeAvailable() && !opts.force) return false;
  const best = getActiveProfileStuntBest();
  const durationSec = Math.max(5, Number(opts.durationSec) || DEFAULT_STUNT_DURATION);

  stuntState.status = 'running';
  stuntState.durationSec = durationSec;
  stuntState.elapsedSec = 0;
  stuntState.remainingSec = durationSec;
  stuntState.startX = truck.x;
  stuntState.score = 0;
  stuntState.flips = 0;
  stuntState.hoops = 0;
  stuntState.gates = 0;
  stuntState.wasAirborne = false;
  stuntState.airSpinAccum = 0;

  stuntState.recordingFrames = [[0, 0, Math.max(0, state.groundY - truck.y), truck.angle]];
  stuntState.recordTimer = 0;
  stuntState.ghostFrames = Array.isArray(best.frames) ? best.frames.slice() : [];
  stuntState.ghostTruckDef = best.truckSnapshot ? { ...best.truckSnapshot } : { ...customTruck };
  stuntState.prevBestScore = best.bestScore || 0;

  stuntState.hoopEntities = [];
  stuntState.gateEntities = [];
  stuntState.nextStuntSpawnX = truck.x + 280;
  stuntState.lastSummary = null;

  ensureStuntEntitiesAhead();
  playChimeSound();
  speak(
    stuntState.ghostFrames.length > 1
      ? 'Ready, ' + edu.childName + '! Race your own best ghost! Go!'
      : 'Stunt run started! Do flips and jump through hoops, ' + edu.childName + '!',
    { priority: 'high' }
  );
  notifyStuntHud();
  return true;
}

export function cancelStuntRun() {
  stuntState.status = 'idle';
  stuntState.hoopEntities = [];
  stuntState.gateEntities = [];
  stuntState.recordingFrames = [];
  stuntState.airSpinAccum = 0;
  stuntState.wasAirborne = false;
  notifyStuntHud();
}

export function addStuntPoints(pts, x, y, label) {
  if (stuntState.status !== 'running') return;
  stuntState.score += pts;
  if (worldHooks.addStars) {
    worldHooks.addStars(pts, x, y);
  }
  if (label) {
    state.floatingTexts.push({
      x,
      y: y - 18,
      vy: -65,
      text: label,
      life: 1.2,
      color: '#fef08a'
    });
  }
  notifyStuntHud();
}

export function finishStuntRun() {
  if (stuntState.status !== 'running') return null;

  // Record final frame cleanly
  stuntState.recordingFrames.push([
    Number(stuntState.elapsedSec.toFixed(2)),
    Math.round(truck.x - stuntState.startX),
    Math.max(0, Math.round(state.groundY - truck.y)),
    Number(truck.angle.toFixed(3))
  ]);

  const prevBest = getActiveProfileStuntBest();
  const hadGhost = prevBest.frames && prevBest.frames.length > 1;
  const isNewBest = stuntState.score > (prevBest.bestScore || 0) || !hadGhost;

  if (isNewBest) {
    patchActiveProfile({
      stuntBest: {
        bestScore: Math.max(stuntState.score, prevBest.bestScore || 0),
        bestFlips: Math.max(stuntState.flips, prevBest.bestFlips || 0),
        bestHoops: Math.max(stuntState.hoops, prevBest.bestHoops || 0),
        bestGates: Math.max(stuntState.gates, prevBest.bestGates || 0),
        truckSnapshot: getTruckSnapshot(),
        frames: stuntState.recordingFrames.slice(0, 320)
      }
    });
  }

  const summary = {
    childName: edu.childName,
    score: stuntState.score,
    flips: stuntState.flips,
    hoops: stuntState.hoops,
    gates: stuntState.gates,
    prevBestScore: prevBest.bestScore || 0,
    bestScore: Math.max(stuntState.score, prevBest.bestScore || 0),
    isNewBest,
    hadGhost
  };

  stuntState.status = 'finished';
  stuntState.lastSummary = summary;
  stuntState.hoopEntities = [];
  stuntState.gateEntities = [];

  playGiftOpenSound();
  if (worldHooks.spawnConfetti) {
    worldHooks.spawnConfetti(truck.x, truck.y - 100, 42);
  }
  recordRewardEvent('stars', stuntState.score);
  speak(
    isNewBest
      ? 'Amazing stunt run, ' + edu.childName + '! New personal best ghost saved!'
      : 'Awesome stunt run, ' + edu.childName + '! Great driving!',
    { priority: 'high' }
  );

  notifyStuntHud();
  if (typeof stuntState.onRunFinished === 'function') {
    stuntState.onRunFinished(summary);
  }
  return summary;
}

/**
 * Smoothly interpolate the active child's own saved best ghost truck pose at time t.
 * Returns null if no saved ghost exists yet.
 */
export function getGhostTruckPose(elapsedSec = stuntState.elapsedSec) {
  const frames = stuntState.ghostFrames;
  if (!frames || frames.length < 2) return null;

  const t = Math.max(0, elapsedSec);
  const last = frames[frames.length - 1];
  if (t >= last[0]) {
    return {
      x: stuntState.startX + last[1],
      y: state.groundY - last[2],
      angle: last[3],
      finished: true
    };
  }

  // Binary search or fast linear scan for surrounding frames
  let lo = 0;
  let hi = frames.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][0] <= t) lo = mid;
    else hi = mid;
  }

  const a = frames[lo];
  const b = frames[hi];
  const span = Math.max(0.0001, b[0] - a[0]);
  const u = Math.max(0, Math.min(1, (t - a[0]) / span));

  return {
    x: stuntState.startX + a[1] + (b[1] - a[1]) * u,
    y: state.groundY - (a[2] + (b[2] - a[2]) * u),
    angle: a[3] + (b[3] - a[3]) * u,
    finished: false
  };
}

export function updateStuntRun(dt) {
  if (stuntState.status !== 'running') return;

  stuntState.elapsedSec += dt;
  stuntState.remainingSec = Math.max(0, stuntState.durationSec - stuntState.elapsedSec);

  // Sample ghost keyframes cleanly every 0.2s
  stuntState.recordTimer += dt;
  if (stuntState.recordTimer >= RECORD_STEP_SEC) {
    stuntState.recordTimer -= RECORD_STEP_SEC;
    stuntState.recordingFrames.push([
      Number(stuntState.elapsedSec.toFixed(2)),
      Math.round(truck.x - stuntState.startX),
      Math.max(0, Math.round(state.groundY - truck.y)),
      Number(truck.angle.toFixed(3))
    ]);
  }

  // Track flips cleanly in mid-air and celebrate on landing!
  if (!truck.onGround) {
    stuntState.wasAirborne = true;
    stuntState.airSpinAccum += Math.abs(truck.angVel * dt);
  } else if (stuntState.wasAirborne) {
    const landedFlips = Math.floor(stuntState.airSpinAccum / (Math.PI * 1.55));
    if (landedFlips >= 1) {
      stuntState.flips += landedFlips;
      const pts = landedFlips * 25;
      playChimeSound();
      if (worldHooks.spawnParticles) {
        worldHooks.spawnParticles(truck.x, truck.y - 50, 18, {
          colors: ['#fef08a', '#38bdf8', '#f472b6', '#4ade80'],
          minSpd: 90,
          maxSpd: 260,
          life: 0.75,
          shape: 'star'
        });
      }
      addStuntPoints(
        pts,
        truck.x,
        truck.y - 105 * truck.scale,
        landedFlips > 1 ? 'DOUBLE FLIP! 🔥 +' + pts : 'SUPER FLIP! 🔄 +' + pts
      );
      speak(landedFlips > 1 ? 'Double flip!' : 'Super flip!', { priority: 'low', cooldownMs: 1400 });
    }
    stuntState.wasAirborne = false;
    stuntState.airSpinAccum = 0;
  }

  ensureStuntEntitiesAhead();

  // Check Aerial Stunt Hoop passes
  const truckCenterY = truck.y - 44 * truck.scale;
  for (let i = 0; i < stuntState.hoopEntities.length; i++) {
    const h = stuntState.hoopEntities[i];
    if (h.glowAnim > 0) h.glowAnim = Math.max(0, h.glowAnim - dt * 2);
    if (h.cleared) continue;
    const hoopY = Math.max(76, state.groundY - h.yOffset);
    if (Math.abs(truck.x - h.x) < 58 && Math.abs(truckCenterY - hoopY) < h.r + 34) {
      h.cleared = true;
      h.glowAnim = 1.0;
      stuntState.hoops += 1;
      truck.happyTimer = 1.1;
      playChimeSound();
      if (worldHooks.spawnParticles) {
        worldHooks.spawnParticles(h.x, hoopY, 20, {
          colors: ['#facc15', '#fb923c', '#f472b6', '#38bdf8', '#ffffff'],
          minSpd: 100,
          maxSpd: 280,
          life: 0.8,
          shape: 'star'
        });
      }
      addStuntPoints(30, h.x, hoopY - 25, 'HOOP JUMP! 🔥 +30');
      speak('Hoop jump!', { priority: 'low', cooldownMs: 1200 });
    }
  }

  // Check Color Speed Gate passes
  for (let i = 0; i < stuntState.gateEntities.length; i++) {
    const g = stuntState.gateEntities[i];
    if (g.cleared) continue;
    if (Math.abs(truck.x - g.x) < 46) {
      g.cleared = true;
      stuntState.gates += 1;
      const matchesTargetColor =
        edu.learningMode === 'colors' && edu.targetColor && edu.targetColor.id === g.colorId;
      const pts = g.isStarBonus || matchesTargetColor ? 35 : 20;
      playPopSound(3);
      if (worldHooks.spawnParticles) {
        worldHooks.spawnParticles(g.x, state.groundY - 75, 16, {
          colors: [g.colorHex, '#fef08a', '#ffffff'],
          minSpd: 80,
          maxSpd: 240,
          life: 0.75,
          shape: 'star'
        });
      }
      addStuntPoints(pts, g.x, state.groundY - 115, g.colorName.toUpperCase() + ' GATE! 🏁 +' + pts);
    }
  }

  if (stuntState.remainingSec <= 0) {
    finishStuntRun();
  } else {
    notifyStuntHud();
  }
}

// ------------------------------------------------------------
// CANVAS DRAWING FOR STUNT TRACK ENTITIES (START ARCH, HOOPS, GATES)
// ------------------------------------------------------------
export function drawStuntTrackEntities(ctx, now) {
  if (stuntState.status !== 'running') return;
  const { W, cameraX, groundY } = state;

  // 1. Checkered START Banner at startX
  const startSx = stuntState.startX - cameraX;
  if (startSx > -120 && startSx < W + 120) {
    ctx.save();
    ctx.translate(startSx, groundY);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-52, -130, 8, 130);
    ctx.fillRect(44, -130, 8, 130);
    // Checkered banner across top
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-56, -148, 112, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁 START!', 0, -135);
    ctx.restore();
  }

  // 2. Aerial Stunt Hoops
  for (let i = 0; i < stuntState.hoopEntities.length; i++) {
    const h = stuntState.hoopEntities[i];
    const sx = h.x - cameraX;
    if (sx < -100 || sx > W + 100) continue;
    const hy = Math.max(76, groundY - h.yOffset);
    const pulse = Math.sin(now * 6 + i) * 3;

    ctx.save();
    ctx.translate(sx, hy);
    // Support pole down to ground
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h.r);
    ctx.lineTo(0, groundY - hy);
    ctx.stroke();

    // Glowing aerial stunt ring (ellipse for 3D hoop perspective!)
    ctx.lineWidth = h.cleared ? 10 : 8;
    ctx.strokeStyle = h.cleared ? '#4ade80' : '#f97316';
    ctx.beginPath();
    ctx.ellipse(0, 0, h.r * 0.42, h.r + pulse * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, 0, h.r * 0.42, h.r + pulse * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Top star badge
    ctx.font = '18px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.cleared ? '✅' : '🔥', 0, -h.r - 14);
    ctx.restore();
  }

  // 3. Color Speed Gates
  for (let i = 0; i < stuntState.gateEntities.length; i++) {
    const g = stuntState.gateEntities[i];
    const sx = g.x - cameraX;
    if (sx < -100 || sx > W + 100) continue;

    ctx.save();
    ctx.translate(sx, groundY);
    // Left & right gate posts
    ctx.fillStyle = g.colorHex;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-42, -124, 10, 124, 4);
    ctx.roundRect(32, -124, 10, 124, 4);
    ctx.fill();
    ctx.stroke();

    // Top arched color banner
    ctx.fillStyle = g.cleared ? '#4ade80' : g.colorHex;
    ctx.beginPath();
    ctx.roundRect(-48, -142, 96, 26, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.cleared ? '✨ ZOOM!' : (g.isStarBonus ? '⭐ ' : '🏁 ') + g.colorName.toUpperCase(), 0, -129);
    ctx.restore();
  }
}

registerProfileSwitchListener(() => {
  if (stuntState.status !== 'idle') {
    cancelStuntRun();
  }
});
