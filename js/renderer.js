// ============================================================
// CANVAS RENDERER (Bright, chunky, adorable cartoon graphics)
// ============================================================

import { TRUCK_SIZES } from './config.js';
import { state, truck, customTruck, getCurrentScene } from './state.js';
import { edu, getActiveLetterTarget, getTargetHintAlpha, formatLetterDisplay } from './edu.js';
import { getTwilightBlend, isTruckSleeping, parentSettings } from './parent-controls.js';
import { drawLearningToy } from './learning-toys.js';
import { stuntState, getGhostTruckPose, drawStuntTrackEntities } from './stunt-mode.js';
import { drawExtraWorldBackdrop, drawExtraBuddies, drawExtraObstacle } from './extra-worlds.js';

function drawStarShape(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

// ------------------------------------------------------------
// WINTER BUDDIES & SANTA SLEIGH
// ------------------------------------------------------------
function drawWinterBuddy(ctx, buddy, now) {
  const sx = buddy.x - state.cameraX;
  if (sx < -120 || sx > state.W + 120) return;

  const baseY = state.groundY - 4 + buddy.hop;
  const wave = Math.sin(now * (buddy.happyTimer > 0 ? 14 : 3.2) + buddy.wavePhase);

  ctx.save();
  ctx.translate(sx, baseY);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - buddy.hop, 28, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (buddy.kind === 'snowman') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -45, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -68, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.lineTo(-30, -56 + wave * 7);
    ctx.moveTo(14, -46);
    ctx.lineTo(30, -56 - wave * 7);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-13, -58, 26, 6, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(4, -55, 6, 15, 3);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -47, 2.5, 0, Math.PI * 2);
    ctx.arc(0, -39, 2.5, 0, Math.PI * 2);
    ctx.arc(-4.5, -71, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5, -71, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(13, -66);
    ctx.lineTo(0, -64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14, -81, 28, 4);
    ctx.fillRect(-9, -95, 18, 15);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, -84, 18, 3);
  } else if (buddy.kind === 'yeti') {
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-18, -16, 13, 18, 6);
    ctx.roundRect(5, -16, 13, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -40, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-28, -46 + wave * 6, 10, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(28, -46 - wave * 6, 10, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-14, -66);
    ctx.quadraticCurveTo(-24, -78, -16, -82);
    ctx.quadraticCurveTo(-10, -76, -8, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -66);
    ctx.quadraticCurveTo(24, -78, 16, -82);
    ctx.quadraticCurveTo(10, -76, 8, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(0, -49, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-6, -52, 2.8, 0, Math.PI * 2);
    ctx.arc(6, -52, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -47, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-13, -72, 6, 0, Math.PI * 2);
    ctx.arc(13, -72, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -28, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-22, -34 + wave * 5, 8, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(22, -34 - wave * 5, 8, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -58, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-15, -45, 30, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-10, -45, 5, 7);
    ctx.fillRect(5, -45, 5, 7);
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(0, -54, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-6, -61, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -61, 2.5, 0, Math.PI * 2);
    ctx.ellipse(0, -55, 3.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSantaSleigh(ctx, now) {
  const s = state.santaSleigh;
  if (!s.active) return;
  const sx = s.x - state.cameraX;
  const sy = s.y;
  if (sx < -220 || sx > state.W + 220) return;

  ctx.save();
  ctx.translate(sx, sy);

  ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-30, 8, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, -4);
  ctx.lineTo(74, -6);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.lineTo(24, 16);
  ctx.quadraticCurveTo(36, 16, 36, 4);
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-36, 10);
  ctx.lineTo(-42, -12);
  ctx.lineTo(-10, -4);
  ctx.lineTo(24, -10);
  ctx.lineTo(26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(-26, -12, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-4, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(-2, -24, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -19, 7, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-10, -28);
  ctx.lineTo(-2, -39);
  ctx.lineTo(6, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-10, -36, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const galloping = Math.sin(now * 14) * 4;
  ctx.save();
  ctx.translate(76, -6 + galloping * 0.5);
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(14, -4, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.lineTo(8, -20);
  ctx.moveTo(15, -10);
  ctx.lineTo(18, -20);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(22, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.beginPath();
  ctx.arc(22, -4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ------------------------------------------------------------
// SPACE MOON: PLANETS, COMETS, UFO & SPACE BUDDIES
// ------------------------------------------------------------
function drawSpacePlanetsAndComets(ctx, now) {
  const { W, groundY } = state;

  // Shooting Comets!
  for (let i = 0; i < state.comets.length; i++) {
    const cm = state.comets[i];
    const alpha = Math.max(0, Math.min(1, cm.life / cm.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    const tailGrad = ctx.createLinearGradient(cm.x, cm.y, cm.x - cm.vx * 0.25, cm.y - cm.vy * 0.25);
    tailGrad.addColorStop(0, '#fef08a');
    tailGrad.addColorStop(0.4, '#38bdf8');
    tailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.strokeStyle = tailGrad;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cm.x, cm.y);
    ctx.lineTo(cm.x - cm.vx * 0.25, cm.y - cm.vy * 0.25);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    drawStarShape(ctx, cm.x, cm.y, 5, 9, 4);
    ctx.fill();
    ctx.restore();
  }

  // Tappable colorful planets!
  for (let i = 0; i < state.spacePlanets.length; i++) {
    const p = state.spacePlanets[i];
    const px = W * p.xRatio;
    const py = Math.max(76, groundY * p.yRatio);
    const sScale = 1 + p.spin * 0.28;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.spin * Math.PI * 2 + Math.sin(now + i) * 0.06);
    ctx.scale(sScale, sScale);

    // Back ring half
    if (p.hasRing) {
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.75, p.r * 0.45, -0.25, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Planet body
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();

    // Cute stripe band
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.stripe;
    ctx.fillRect(-p.r, -p.r * 0.25, p.r * 2, p.r * 0.35);
    ctx.restore();

    // Cute tiny happy eyes on the planet
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-p.r * 0.28, -p.r * 0.1, 2.5, 0, Math.PI * 2);
    ctx.arc(p.r * 0.28, -p.r * 0.1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Front ring half
    if (p.hasRing) {
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.75, p.r * 0.45, -0.25, 0, Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawUfo(ctx, now) {
  const u = state.ufo;
  if (!u.active) return;
  const sx = u.x - state.cameraX;
  const sy = u.y;
  if (sx < -180 || sx > state.W + 180) return;

  ctx.save();
  ctx.translate(sx, sy);

  // Rainbow Tractor Beam when tapped!
  if (u.beamTimer > 0) {
    const beamGrad = ctx.createLinearGradient(0, 12, 0, 180);
    beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0.72)');
    beamGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.45)');
    beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(18, 12);
    ctx.lineTo(64, 180);
    ctx.lineTo(-64, 180);
    ctx.closePath();
    ctx.fill();
  }

  // Cute alien peeking inside glass dome
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(0, -14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-4, -15, 2.4, 0, Math.PI * 2);
  ctx.arc(4, -15, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Translucent glass dome
  ctx.fillStyle = 'rgba(186, 230, 253, 0.5)';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -6, 22, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Chrome saucer body
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 2, 44, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing blinking UFO disco lights
  const colors = ['#facc15', '#ec4899', '#22d3ee', '#4ade80'];
  const offset = Math.floor(now * 8);
  [-28, -10, 10, 28].forEach((lx, idx) => {
    ctx.fillStyle = colors[(idx + offset) % colors.length];
    ctx.beginPath();
    ctx.arc(lx, 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawSpaceBuddy(ctx, buddy, now) {
  const sx = buddy.x - state.cameraX;
  if (sx < -120 || sx > state.W + 120) return;

  const baseY = state.groundY - 4 + buddy.hop;
  const wave = Math.sin(now * (buddy.happyTimer > 0 ? 15 : 3.5) + buddy.wavePhase);

  ctx.save();
  ctx.translate(sx, baseY);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - buddy.hop, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (buddy.kind === 'alien') {
    // Cute bouncing lime-green 3-eyed space alien!
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.5;
    // Bouncy antennas
    ctx.beginPath();
    ctx.moveTo(-10, -66);
    ctx.lineTo(-18, -82 + wave * 3);
    ctx.moveTo(10, -66);
    ctx.lineTo(18, -82 - wave * 3);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-18, -82 + wave * 3, 4.5, 0, Math.PI * 2);
    ctx.arc(18, -82 - wave * 3, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.roundRect(-16, -42, 32, 36, 12);
    ctx.fill();
    ctx.stroke();

    // Waving alien arms
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -30);
    ctx.lineTo(-30, -40 + wave * 7);
    ctx.moveTo(16, -30);
    ctx.lineTo(30, -40 - wave * 7);
    ctx.stroke();

    // Space belt
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-16, -20, 32, 6);

    // Big oval head
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -56, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3 cute expressive eyes!
    [-9, 0, 9].forEach((ex, idx) => {
      const ey = idx === 1 ? -61 : -56;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    // Smile
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -50, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    // Adorable Friendly Space Robot!
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    // Antenna
    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.lineTo(0, -84);
    ctx.stroke();
    ctx.fillStyle = Math.floor(now * 5) % 2 === 0 ? '#f43f5e' : '#facc15';
    ctx.beginPath();
    ctx.arc(0, -86, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-13, -16, 9, 16);
    ctx.fillRect(4, -16, 9, 16);

    // Body
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(-20, -48, 40, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Chest buttons
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-8, -32, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(2, -32, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(12, -32, 4, 0, Math.PI * 2);
    ctx.fill();

    // Waving robot arms
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -38);
    ctx.lineTo(-32, -48 + wave * 8);
    ctx.moveTo(20, -38);
    ctx.lineTo(32, -48 - wave * 8);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-17, -72, 34, 24, 7);
    ctx.fill();
    ctx.stroke();

    // Glowing visor screen
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-12, -67, 24, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(-5, -60, 3, 0, Math.PI * 2);
    ctx.arc(5, -60, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ------------------------------------------------------------
// DINO JUNGLE: PALM TREES & FRIENDLY DINOSAURS
// ------------------------------------------------------------
function drawJunglePalmTree(ctx, tree, now) {
  const sx = tree.x - state.cameraX;
  if (sx < -140 || sx > state.W + 140) return;

  const baseY = state.groundY;
  const sway = Math.sin(now * 2.2 + tree.phase) * 5 + Math.sin(tree.shake * 28) * 14 * tree.shake;
  const topX = tree.lean + sway;
  const topY = -tree.height;

  ctx.save();
  ctx.translate(sx, baseY);

  // Curved palm trunk
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(tree.lean * 0.4, -tree.height * 0.5, topX, topY);
  ctx.stroke();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(tree.lean * 0.4, -tree.height * 0.5, topX, topY);
  ctx.stroke();

  // Lush swaying palm fronds
  ctx.save();
  ctx.translate(topX, topY);
  const frondAngles = [-2.55, -2.05, -1.5, -0.85, -0.35, 0.25];
  frondAngles.forEach((ang, idx) => {
    ctx.save();
    ctx.rotate(ang + Math.sin(now * 3 + idx + tree.phase) * 0.08);
    ctx.fillStyle = idx % 2 === 0 ? '#16a34a' : '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -18, 54, 4);
    ctx.quadraticCurveTo(24, -2, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 3 cute brown coconuts nestled under fronds!
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  [[-8, 6], [8, 6], [0, 12]].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();

  ctx.restore();
}

function drawJungleDino(ctx, dino, now) {
  const sx = dino.x - state.cameraX;
  if (sx < -150 || sx > state.W + 150) return;

  const baseY = state.groundY - 4 + dino.hop;
  const bob = Math.sin(now * (dino.happyTimer > 0 ? 12 : 2.6) + dino.phase) * 4;

  ctx.save();
  ctx.translate(sx, baseY);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - dino.hop, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (dino.kind === 'bronto') {
    // Tall friendly Brontosaurus!
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 3;
    // Tail
    ctx.beginPath();
    ctx.moveTo(-24, -28);
    ctx.quadraticCurveTo(-56, -18, -64, -36 + bob);
    ctx.quadraticCurveTo(-48, -10, -18, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Legs
    ctx.beginPath();
    ctx.roundRect(-24, -24, 14, 24, 6);
    ctx.roundRect(10, -24, 14, 24, 6);
    ctx.fill();
    ctx.stroke();
    // Chunky body
    ctx.beginPath();
    ctx.ellipse(0, -32, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute spots on back
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(-8, -36, 7, 0, Math.PI * 2);
    ctx.arc(8, -30, 5, 0, Math.PI * 2);
    ctx.fill();
    // Long cheerful neck & head!
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(14, -40);
    ctx.quadraticCurveTo(22, -78, 30, -98 + bob);
    ctx.lineTo(44, -96 + bob);
    ctx.quadraticCurveTo(38, -64, 30, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.ellipse(42, -98 + bob, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute eye & smile
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(46, -101 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(47, -101 + bob, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(46, -94 + bob, 6, 0.05 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (dino.kind === 'trex') {
    // Cute smiling lime T-Rex with orange spikes!
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = '#3f6212';
    ctx.lineWidth = 3;
    // Orange spikes
    ctx.fillStyle = '#f97316';
    [[-14, -56], [-18, -42], [-20, -28]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.moveTo(px, py - 6);
      ctx.lineTo(px - 10, py);
      ctx.lineTo(px, py + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Tail & body
    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.lineTo(-50, -32 + bob);
    ctx.lineTo(-16, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-14, -20, 13, 20, 5);
    ctx.roundRect(4, -20, 13, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -38, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Big goofy head
    ctx.beginPath();
    ctx.roundRect(-10, -82 + bob * 0.6, 40, 28, 12);
    ctx.fill();
    ctx.stroke();
    // Tiny waving T-Rex arms
    ctx.strokeStyle = '#3f6212';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, -42);
    ctx.lineTo(28, -46 + bob);
    ctx.stroke();
    // Eye & big grin
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(14, -71 + bob * 0.6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(15.5, -71 + bob * 0.6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f6212';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, -63 + bob * 0.6, 8, 0.1 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Cute purple Triceratops with yellow horns!
    ctx.fillStyle = '#a855f7';
    ctx.strokeStyle = '#581c87';
    ctx.lineWidth = 3;
    // Legs
    ctx.beginPath();
    ctx.roundRect(-24, -20, 12, 20, 5);
    ctx.roundRect(8, -20, 12, 20, 5);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(-4, -30, 28, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Frill
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.ellipse(18, -44 + bob * 0.5, 13, 20, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.ellipse(28, -36 + bob * 0.5, 18, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Yellow horns!
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(28, -46 + bob * 0.5);
    ctx.lineTo(44, -56 + bob * 0.5);
    ctx.lineTo(34, -40 + bob * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32, -39 + bob * 0.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(33, -39 + bob * 0.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ------------------------------------------------------------
// BACKGROUND
// ------------------------------------------------------------
function drawBackground(ctx, now) {
  const sc = getCurrentScene();
  const { W, H, groundY, cameraX } = state;

  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, sc.skyTop);
  grad.addColorStop(1, sc.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, groundY + 10);

  // Gentle dusk -> starry twilight wind-down for Sleepy Truck timer
  const twilight = getTwilightBlend();
  if (twilight > 0.01) {
    ctx.save();
    const duskGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    duskGrad.addColorStop(0, 'rgba(15, 23, 42, ' + (twilight * 0.72).toFixed(2) + ')');
    duskGrad.addColorStop(0.65, 'rgba(67, 56, 202, ' + (twilight * 0.45).toFixed(2) + ')');
    duskGrad.addColorStop(1, 'rgba(249, 115, 22, ' + (Math.sin(twilight * Math.PI) * 0.32 + twilight * 0.14).toFixed(2) + ')');
    ctx.fillStyle = duskGrad;
    ctx.fillRect(0, 0, W, groundY + 10);
    ctx.restore();
  }

  // Twinkling stars in Night Stadium, Snowy Mountain, Space Moon, or Sleepy Twilight
  if (sc.isNight || sc.isSnow || sc.isSpace || twilight > 0.12) {
    const twilightStarMult = (sc.isNight || sc.isSpace) ? 1 : Math.max(sc.isSnow ? 0.6 : 0, twilight);
    for (let i = 0; i < state.nightStars.length; i++) {
      const st = state.nightStars[i];
      const baseAlpha = sc.isSnow ? 0.35 : 0.55;
      const alpha = ((sc.isSnow ? 0.25 : 0.45) + baseAlpha * Math.sin(now * 2.5 + st.phase)) * twilightStarMult;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = sc.isSpace ? (st.color || '#ffffff') : '#fef9c3';
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * groundY, st.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Space planets & shooting comets!
  if (sc.isSpace) {
    drawSpacePlanetsAndComets(ctx, now);
  }

  // Sun, Moon, Christmas Star, or Smiling Earth (interactive top-right sky!)
  const sunX = W * 0.84;
  const sunY = Math.max(85, H * 0.19);
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(now * 0.2 + state.sunSpin * Math.PI * 2);
  const sScale = 1 + state.sunSpin * 0.25;
  ctx.scale(sScale, sScale);
  if (sc.isSpace) {
    // Smiling Glowing Planet Earth!
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Green continents clipped inside Earth
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-14, -12, 16, 11, 0.3, 0, Math.PI * 2);
    ctx.ellipse(16, 10, 15, 12, -0.4, 0, Math.PI * 2);
    ctx.ellipse(-8, 18, 12, 8, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Cute smiling face on Earth
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-9, -4, 3.2, 0, Math.PI * 2);
    ctx.arc(9, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 2, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (sc.isNight) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sc.skyTop;
    ctx.beginPath();
    ctx.arc(12, -8, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (sc.isSnow) {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    drawStarShape(ctx, 0, 0, 5, 40, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(-7, -3, 3, 0, Math.PI * 2);
    ctx.arc(7, -3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 3, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    for (let i = 0; i < 10; i++) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.beginPath();
      ctx.moveTo(-7, -36);
      ctx.lineTo(0, -52);
      ctx.lineTo(7, -36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(-10, -5, 3.5, 0, Math.PI * 2);
    ctx.arc(10, -5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // Fluffy Clouds (not in outer space!)
  if (!sc.isSpace) {
    for (let i = 0; i < state.clouds.length; i++) {
      const c = state.clouds[i];
      const cx = ((c.x - cameraX * 0.18) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const scC = c.scale * (1 + c.puff * 0.25);
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.scale(scC, scC);
      ctx.fillStyle = sc.isNight ? 'rgba(148,163,184,0.28)' : 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.arc(24, -6, 28, 0, Math.PI * 2);
      ctx.arc(50, 2, 22, 0, Math.PI * 2);
      ctx.arc(-22, 4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Santa's Sleigh in Snowy Mountain, Flying UFO in Space Moon (drawn above clouds!)
  if (sc.isSnow) {
    drawSantaSleigh(ctx, now);
  } else if (sc.isSpace) {
    drawUfo(ctx, now);
  }

  // Far parallax hills / snowy alpine peaks
  if (sc.isSnow) {
    const peakStep = 180;
    const startPeak = Math.floor((cameraX * 0.2) / peakStep) * peakStep - peakStep;
    for (let px = startPeak; px < cameraX * 0.2 + W + peakStep * 2; px += peakStep) {
      const sx = px - cameraX * 0.2;
      const peakH = 115 + Math.abs(Math.sin(px * 0.013)) * 55;
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(sx - 125, groundY);
      ctx.lineTo(sx, groundY - peakH);
      ctx.lineTo(sx + 125, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(sx - 44, groundY - peakH * 0.65);
      ctx.lineTo(sx, groundY - peakH);
      ctx.lineTo(sx + 44, groundY - peakH * 0.65);
      ctx.lineTo(sx + 18, groundY - peakH * 0.56);
      ctx.lineTo(sx, groundY - peakH * 0.66);
      ctx.lineTo(sx - 18, groundY - peakH * 0.56);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = sc.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= W + 40; x += 40) {
      const wx = x + cameraX * 0.22;
      const h = Math.sin(wx * 0.0045) * 34 + Math.cos(wx * 0.009) * 18 + 68;
      ctx.lineTo(x, groundY - h);
    }
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Near parallax hills
  ctx.fillStyle = sc.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= W + 30; x += 30) {
    const wx = x + cameraX * 0.45;
    const h = Math.sin(wx * 0.007 + 1.5) * 24 + 36;
    ctx.lineTo(x, groundY - h);
  }
  ctx.lineTo(W, groundY);
  ctx.closePath();
  ctx.fill();

  // World-specific horizon scenery & interactive roadside buddies!
  if (sc.isSnow) {
    const treeSpacing = 175;
    const startTree = Math.floor((cameraX * 0.65) / treeSpacing) * treeSpacing;
    for (let tx = startTree; tx < cameraX * 0.65 + W + treeSpacing; tx += treeSpacing) {
      const sx = tx - cameraX * 0.65;
      const isLit = Math.abs(Math.floor(tx / treeSpacing)) % 2 === 0;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(sx - 6, groundY - 22, 12, 22);
      ctx.fillStyle = '#15803d';
      [
        [groundY - 16, 34, 34],
        [groundY - 40, 27, 32],
        [groundY - 62, 19, 28]
      ].forEach(([base, halfW, h]) => {
        ctx.beginPath();
        ctx.moveTo(sx - halfW, base);
        ctx.lineTo(sx, base - h);
        ctx.lineTo(sx + halfW, base);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(sx - 9, groundY - 76);
      ctx.lineTo(sx, groundY - 90);
      ctx.lineTo(sx + 9, groundY - 76);
      ctx.closePath();
      ctx.fill();
      if (isLit) {
        const blink = Math.sin(now * 5 + tx) > 0;
        const bulbColors = ['#ef4444', '#facc15', '#38bdf8', '#f472b6'];
        [
          [-12, -30], [10, -28], [-6, -50], [8, -48], [0, -68]
        ].forEach(([ox, oy], idx) => {
          ctx.fillStyle = bulbColors[(idx + (blink ? 1 : 0)) % bulbColors.length];
          ctx.beginPath();
          ctx.arc(sx + ox, groundY + oy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#fde047';
        drawStarShape(ctx, sx, groundY - 92, 5, 7, 3);
        ctx.fill();
      }
    }

    for (let i = 0; i < state.winterBuddies.length; i++) {
      drawWinterBuddy(ctx, state.winterBuddies[i], now);
    }
  } else if (sc.isSpace) {
    // Glowing moon crystal spires & cosmic flags along the moon horizon
    const spireStep = 230;
    const startSpire = Math.floor((cameraX * 0.65) / spireStep) * spireStep;
    for (let sxPos = startSpire; sxPos < cameraX * 0.65 + W + spireStep; sxPos += spireStep) {
      const sx = sxPos - cameraX * 0.65;
      const crystalColor = ['#22d3ee', '#a855f7', '#f472b6'][Math.abs(Math.floor(sxPos / spireStep)) % 3];
      ctx.fillStyle = crystalColor;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(sx - 14, groundY);
      ctx.lineTo(sx - 5, groundY - 46);
      ctx.lineTo(sx + 6, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx + 2, groundY);
      ctx.lineTo(sx + 13, groundY - 32);
      ctx.lineTo(sx + 22, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < state.spaceBuddies.length; i++) {
      drawSpaceBuddy(ctx, state.spaceBuddies[i], now);
    }
  } else if (sc.isJungle) {
    // Tappable swaying Palm Trees + Friendly Jungle Dinosaurs!
    for (let i = 0; i < state.jungleTrees.length; i++) {
      drawJunglePalmTree(ctx, state.jungleTrees[i], now);
    }
    for (let i = 0; i < state.jungleDinos.length; i++) {
      drawJungleDino(ctx, state.jungleDinos[i], now);
    }
  } else {
    const flagSpacing = 220;
    const startFlag = Math.floor((cameraX * 0.7) / flagSpacing) * flagSpacing;
    for (let fx = startFlag; fx < cameraX * 0.7 + W + flagSpacing; fx += flagSpacing) {
      const sx = fx - cameraX * 0.7;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.lineTo(sx, groundY - 64);
      ctx.stroke();

      const wave = Math.sin(now * 5 + fx) * 4;
      ctx.fillStyle = ['#ef4444', '#facc15', '#38bdf8', '#a855f7'][Math.abs(Math.floor(fx / flagSpacing)) % 4];
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 64);
      ctx.lineTo(sx + 34, groundY - 54 + wave);
      ctx.lineTo(sx, groundY - 42);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Ground & track
  ctx.fillStyle = sc.dirtMain;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Grass / snow / moon-crust top strip
  ctx.fillStyle = sc.groundTop;
  ctx.fillRect(0, groundY - 4, W, 14);

  // Scrolling ground pebbles / moon craters
  ctx.fillStyle = sc.dirtDark;
  const dashStep = 70;
  const startDash = Math.floor(cameraX / dashStep) * dashStep;
  for (let dx = startDash; dx < cameraX + W + dashStep; dx += dashStep) {
    const sx = dx - cameraX;
    if (sc.isSpace) {
      ctx.beginPath();
      ctx.ellipse(sx + 12, groundY + 28 + ((dx * 17) % 26), 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(sx, groundY + 24 + ((dx * 17) % 28), 26, 8, 4);
      ctx.fill();
    }
  }

  // Block 6 themed horizon buildings/landmarks & roadside buddies (Construction, Fire Town, Farm)
  drawExtraWorldBackdrop(ctx, now);
  drawExtraBuddies(ctx, now);
}

// ------------------------------------------------------------
// OBSTACLES & TRACK TOYS
// ------------------------------------------------------------
function drawCarWashBack(ctx, o, sx) {
  const groundY = state.groundY;
  const sc = getCurrentScene();
  ctx.save();
  ctx.translate(sx, groundY);

  if (sc.isJungle) {
    // Lush Jungle Waterfall Bubble Wash!
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-o.w / 2, -o.h, 22, o.h, 10);
    ctx.roundRect(o.w / 2 - 22, -o.h, 22, o.h, 10);
    ctx.fill();
    ctx.stroke();

    // Cascading turquoise waterfall curtain
    const wfGrad = ctx.createLinearGradient(0, -o.h + 26, 0, 0);
    wfGrad.addColorStop(0, 'rgba(34, 211, 238, 0.78)');
    wfGrad.addColorStop(1, 'rgba(186, 230, 253, 0.25)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(-o.w / 2 + 22, -o.h + 28, o.w - 44, o.h - 28);

    // Animated water foam streaks
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 5; i++) {
      const xPos = -o.w / 2 + 34 + i * 20;
      const yOff = ((o.spinPhase || 0) * 18 + i * 25) % (o.h - 42);
      ctx.beginPath();
      ctx.roundRect(xPos, -o.h + 32 + yOff, 6, 18, 3);
      ctx.fill();
    }

    // Lush leafy jungle roof sign
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-o.w / 2 - 8, -o.h - 14, o.w + 16, 40, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 17px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#064e3b';
    ctx.strokeText('🌊 WASH 🫧', 0, -o.h + 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('🌊 WASH 🫧', 0, -o.h + 12);

    ctx.restore();
    return;
  }

  // Standard Rainbow Bubble Car Wash arch
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2, -o.h, 18, o.h, 8);
  ctx.roundRect(o.w / 2 - 18, -o.h, 18, o.h, 8);
  ctx.fill();
  ctx.stroke();

  const sprayGrad = ctx.createLinearGradient(0, -o.h + 30, 0, 0);
  sprayGrad.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
  sprayGrad.addColorStop(1, 'rgba(224, 242, 254, 0.14)');
  ctx.fillStyle = sprayGrad;
  ctx.fillRect(-o.w / 2 + 18, -o.h + 32, o.w - 36, o.h - 32);

  const stripColors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#a855f7'];
  for (let i = 0; i < 7; i++) {
    const xPos = -o.w / 2 + 28 + i * 16;
    const sway = Math.sin((o.spinPhase || 0) * 1.1 + i) * 5;
    ctx.fillStyle = stripColors[i % stripColors.length];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(xPos - 5, -o.h + 36);
    ctx.lineTo(xPos + 5, -o.h + 36);
    ctx.lineTo(xPos + 5 + sway, -34);
    ctx.lineTo(xPos - 5 + sway, -34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(0, -o.h + 44);
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = '#9d174d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 + 20, -11, o.w - 40, 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const bx = -o.w / 2 + 32 + i * 17;
    const by = Math.sin((o.spinPhase || 0) + i * 1.4) * 6;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const roofGrad = ctx.createLinearGradient(-o.w / 2, 0, o.w / 2, 0);
  roofGrad.addColorStop(0, '#38bdf8');
  roofGrad.addColorStop(0.5, '#f472b6');
  roofGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 - 6, -o.h - 14, o.w + 12, 38, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 18px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1e293b';
  ctx.strokeText('🫧 WASH 🫧', 0, -o.h + 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('🫧 WASH 🫧', 0, -o.h + 12);

  ctx.restore();
}

function drawObstacles(ctx, now) {
  const sc = getCurrentScene();
  const { W, groundY, cameraX } = state;

  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    const sx = o.x - cameraX;
    if (sx < -220 || sx > W + 220) continue;

    if (
      o.type === 'crane' ||
      o.type === 'bridge' ||
      o.type === 'lettercrate' ||
      o.type === 'patternbarrels'
    ) {
      drawLearningToy(ctx, o, sx, now);
      continue;
    }

    if (drawExtraObstacle(ctx, o, sx, groundY, now)) {
      continue;
    }

    if (o.type === 'mud') {
      ctx.save();
      ctx.translate(sx, groundY + 4);
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(0, 0, o.w * 0.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(-12, -2, o.w * 0.32, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const mb = Math.abs(Math.sin(now * 3 + o.x)) * 4;
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(18, -3, 2.5 + mb, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (o.type === 'ice') {
      ctx.save();
      ctx.translate(sx, groundY + 3);
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, o.w * 0.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-42, -2);
      ctx.lineTo(-14, -2);
      ctx.moveTo(8, 2);
      ctx.lineTo(44, 2);
      ctx.stroke();
      ctx.restore();
    } else if (o.type === 'crater') {
      // Glowing Neon Moon Bounce Crater!
      const glowPulse = 0.65 + 0.35 * Math.sin(now * 6 + o.x) + (o.pulseAnim || 0) * 0.5;
      ctx.save();
      ctx.translate(sx, groundY + 3);
      ctx.fillStyle = '#312e81';
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, o.w * 0.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(34, 211, 238, ' + Math.min(1, glowPulse * 0.75).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(0, -1, o.w * 0.36, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Upward floating neon energy ring
      const ringY = -12 - ((now * 36 + o.x) % 26);
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, ringY, o.w * 0.28, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (o.type === 'meteor') {
      const squishY = 1 - (o.crushAnim || 0) * 0.78;
      const stretchX = 1 + (o.crushAnim || 0) * 0.4;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.scale(stretchX, squishY);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-30, -34);
      ctx.lineTo(-8, -56);
      ctx.lineTo(22, -48);
      ctx.lineTo(36, -18);
      ctx.lineTo(28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing space crystals embedded inside meteor
      ctx.fillStyle = o.color || '#a855f7';
      drawStarShape(ctx, -4, -32, 4, 12, 5);
      ctx.fill();
      drawStarShape(ctx, 16, -20, 4, 8, 3.5);
      ctx.fill();
      ctx.restore();
    } else if (o.type === 'boulder') {
      const squishY = 1 - (o.crushAnim || 0) * 0.76;
      const stretchX = 1 + (o.crushAnim || 0) * 0.35;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.scale(stretchX, squishY);
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(-38, -42, -4, -52);
      ctx.quadraticCurveTo(36, -48, 36, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lush green jungle moss cap on top of boulder
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(-4, -44, 22, 8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (o.type === 'carwash') {
      drawCarWashBack(ctx, o, sx);
    } else if (o.type === 'ramp') {
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.fillStyle =
        sc.isSnow ? '#ef4444' :
        sc.isSpace ? '#a855f7' :
        sc.isJungle ? '#b45309' :
        '#f97316';
      ctx.beginPath();
      ctx.moveTo(-o.w / 2, 0);
      ctx.lineTo(o.w / 2, -o.h);
      ctx.lineTo(o.w / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle =
        sc.isSnow ? '#991b1b' :
        sc.isSpace ? '#38bdf8' :
        sc.isJungle ? '#451a03' :
        '#7c2d12';
      ctx.stroke();

      ctx.strokeStyle =
        sc.isSnow ? '#ffffff' :
        sc.isSpace ? '#22d3ee' :
        sc.isJungle ? '#84cc16' :
        '#fef08a';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(14, -20);
      ctx.moveTo(16, -18);
      ctx.lineTo(38, -30);
      ctx.stroke();
      ctx.restore();
    } else if (o.type === 'trampoline') {
      const bounceOffset = Math.sin((o.bounceAnim || 0) * Math.PI * 3) * 10 * (o.bounceAnim || 0);
      ctx.save();
      ctx.translate(sx, groundY);
      if (sc.isJungle) {
        // Giant Bouncy Spotted Jungle Mushroom!
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-22, -24 - bounceOffset * 0.5, 44, 24 + bounceOffset * 0.5, 8);
        ctx.fill();
        ctx.stroke();
        // Big red mushroom cap
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.ellipse(0, -24 - bounceOffset, o.w * 0.52, 18, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute white spots
        ctx.fillStyle = '#ffffff';
        [[-26, -30], [0, -35], [26, -29]].forEach(([mx, my]) => {
          ctx.beginPath();
          ctx.arc(mx, my - bounceOffset, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        [-32, 0, 32].forEach((cx) => {
          ctx.beginPath();
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx - 7, -6 - bounceOffset * 0.3);
          ctx.lineTo(cx + 7, -13 - bounceOffset * 0.6);
          ctx.lineTo(cx, -20 - bounceOffset);
          ctx.stroke();
        });
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-o.w / 2, -30 - bounceOffset, o.w, 14, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.roundRect(-o.w / 2 + 12, -27 - bounceOffset, o.w - 24, 6, 3);
        ctx.fill();
      }
      ctx.restore();
    } else if (o.type === 'gift') {
      const wobble = o.opened ? 0 : Math.sin(now * 4.5 + (o.wobblePhase || 0)) * 0.08;
      const scaleY = o.opened ? Math.max(0.25, 1 - o.openAnim * 0.72) : 1;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.rotate(wobble);
      ctx.scale(1 + (o.opened ? o.openAnim * 0.25 : 0), scaleY);

      if (sc.isJungle) {
        // Speckled Mystery Dino Egg in a cute nest!
        ctx.fillStyle = '#fef9c3';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -32, 26, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Colorful egg spots
        ctx.fillStyle = o.boxColor;
        ctx.beginPath();
        ctx.arc(-10, -36, 7, 0, Math.PI * 2);
        ctx.arc(10, -24, 6, 0, Math.PI * 2);
        ctx.arc(4, -46, 5, 0, Math.PI * 2);
        ctx.fill();
        // Twig nest base
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.ellipse(0, -5, 32, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Present box (or glowing Space Mystery Pod!)
        ctx.fillStyle = o.boxColor;
        ctx.strokeStyle = sc.isSpace ? '#fef08a' : '#1e293b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-o.w / 2, -o.h, o.w, o.h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = o.ribbonColor;
        ctx.fillRect(-7, -o.h, 14, o.h);
        ctx.fillRect(-o.w / 2, -o.h / 2 - 6, o.w, 12);

        if (!o.opened) {
          ctx.fillStyle = o.boxColor;
          ctx.beginPath();
          ctx.roundRect(-o.w / 2 - 4, -o.h - 8, o.w + 8, 14, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = o.ribbonColor;
          ctx.fillRect(-7, -o.h - 8, 14, 14);
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(-12, -o.h - 14, 11, 7, -0.35, 0, Math.PI * 2);
          ctx.ellipse(12, -o.h - 14, 11, 7, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, -o.h - 12, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (o.type === 'snowball') {
      const squishY = 1 - (o.crushAnim || 0) * 0.78;
      const stretchX = 1 + (o.crushAnim || 0) * 0.4;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.scale(stretchX, squishY);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -30, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(-9, -22, 8, 0, Math.PI * 2);
      ctx.arc(12, -36, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-10, -42, 9, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (o.type === 'car') {
      const squishY = 1 - o.crushAnim * 0.68;
      const stretchX = 1 + o.crushAnim * 0.25;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.scale(stretchX, squishY);

      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.roundRect(-42, -26, 84, 20, 8);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(-24, -44, 46, 22, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(-18, -40, 15, 13, 3);
      ctx.roundRect(2, -40, 15, 13, 3);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-24, -6, 10, 0, Math.PI * 2);
      ctx.arc(24, -6, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-24, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(24, -6, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}

function drawBalloonShapeIcon(ctx, sx, sy, shapeId, r) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 2;
  if (shapeId === 'circle') {
    ctx.beginPath();
    ctx.arc(sx, sy + 1, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'square') {
    const s = r * 0.68;
    ctx.beginPath();
    ctx.roundRect(sx - s / 2, sy - s / 2 + 1, s, s, 3);
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'triangle') {
    const s = r * 0.45;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s);
    ctx.lineTo(sx + s, sy + s * 0.85);
    ctx.lineTo(sx - s, sy + s * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'diamond') {
    const s = r * 0.48;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s);
    ctx.lineTo(sx + s * 0.85, sy);
    ctx.lineTo(sx, sy + s);
    ctx.lineTo(sx - s * 0.85, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === 'heart') {
    const s = r * 0.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy + s * 0.9);
    ctx.bezierCurveTo(sx - s * 1.4, sy + s * 0.1, sx - s * 1.1, sy - s * 0.95, sx, sy - s * 0.3);
    ctx.bezierCurveTo(sx + s * 1.1, sy - s * 0.95, sx + s * 1.4, sy + s * 0.1, sx, sy + s * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    drawStarShape(ctx, sx, sy + 2, 5, r * 0.44, r * 0.2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawBalloons(ctx, now) {
  const { W, cameraX } = state;
  const activeLetter = edu.learningMode === 'abcs' ? getActiveLetterTarget() : null;
  const hintAlpha = getTargetHintAlpha();

  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    if (b.popped) continue;
    const sx = b.x - cameraX;
    if (sx < -60 || sx > W + 60) continue;

    // Gentle glowing highlight ring fades in only after hesitation (6.5s) as scaffolding!
    const isTarget =
      (edu.learningMode === 'colors' && b.colorId === edu.targetColor?.id) ||
      (edu.learningMode === 'patterns' && b.colorId === edu.targetPattern?.answer?.id) ||
      (edu.learningMode === 'abcs' && b.letter === activeLetter) ||
      (edu.learningMode === 'shapes' && b.shapeId === edu.targetShape?.id);

    if (isTarget && hintAlpha > 0.01) {
      const pulse = 3 + Math.sin((now || 0) * 7 + b.phase) * 2.5;
      ctx.save();
      ctx.globalAlpha = hintAlpha;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(sx, b.y, b.r * 0.9 + pulse + 4, b.r + pulse + 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, b.y + b.r);
    ctx.quadraticCurveTo(sx - 6, b.y + b.r + 18, sx + 4, b.y + b.r + 34);
    ctx.stroke();

    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(sx, b.y, b.r * 0.9, b.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(sx - b.r * 0.3, b.y - b.r * 0.32, b.r * 0.22, b.r * 0.34, -0.4, 0, Math.PI * 2);
    ctx.fill();

    if (edu.learningMode === 'abcs' && b.letter) {
      const displayTxt = formatLetterDisplay(b.letter);
      const fontMult = displayTxt.length > 1 ? 0.78 : 1.15;
      ctx.save();
      ctx.font = '900 ' + Math.round(b.r * fontMult) + 'px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0f172a';
      ctx.strokeText(displayTxt, sx, b.y + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(displayTxt, sx, b.y + 2);
      ctx.restore();
    } else if (edu.learningMode === 'shapes' && b.shapeId) {
      drawBalloonShapeIcon(ctx, sx, b.y, b.shapeId, b.r);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      drawStarShape(ctx, sx, b.y + 2, 5, b.r * 0.36, b.r * 0.16);
      ctx.fill();
    }
  }
}

function drawWheel(ctx, wx, wy, radius, rot, rimColor, mudLevel) {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(rot);

  const knobs = 12;
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < knobs; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / knobs);
    ctx.beginPath();
    ctx.roundRect(-5, -radius - 4, 10, 8, 3);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  if (rimColor === 'rainbow') {
    const rColors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ec4899'];
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = rColors[s];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius * 0.48, (s * Math.PI) / 3, ((s + 1) * Math.PI) / 3);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = rimColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  drawStarShape(ctx, 0, 0, 5, radius * 0.36, radius * 0.16);
  ctx.fill();

  if (mudLevel > 0.1) {
    ctx.fillStyle = 'rgba(120, 53, 15, ' + Math.min(0.88, mudLevel * 0.9).toFixed(2) + ')';
    const spots = [
      [14, -14, 7], [-16, 10, 8], [10, 16, 6], [-12, -16, 6]
    ];
    const count = Math.ceil(mudLevel * spots.length);
    for (let i = 0; i < count; i++) {
      const [mx, my, mr] = spots[i];
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawMonsterTruck(ctx, now, previewOpts = null) {
  const tDef = (previewOpts && previewOpts.truckDef) || customTruck;
  const sc = getCurrentScene();
  const isPreview = Boolean(previewOpts);
  const sx = isPreview ? previewOpts.sx : truck.x - state.cameraX;
  const sy = isPreview ? previewOpts.sy : truck.y;
  const groundY = isPreview && previewOpts.groundY !== undefined ? previewOpts.groundY : (isPreview ? previewOpts.sy : state.groundY);
  const scale = isPreview ? previewOpts.scale : truck.scale;
  const angle = isPreview ? (previewOpts.angle || 0) : truck.angle;
  const suspBounce = isPreview ? (previewOpts.suspBounce || 0) : truck.suspBounce;
  const honkTimer = isPreview ? (previewOpts.honkTimer || 0) : truck.honkTimer;
  const headlightFlash = isPreview ? (previewOpts.headlightFlash || 0) : truck.headlightFlash;
  const mudLevel = isPreview ? 0 : truck.mudLevel;
  const washTimer = isPreview ? 0 : truck.washTimer;
  const wheelRot = isPreview ? (previewOpts.wheelRot || 0) : truck.wheelRot;
  const isBlinking = isPreview ? Boolean(previewOpts.isBlinking) : truck.isBlinking;
  const happyTimer = isPreview ? (previewOpts.happyTimer || 0) : truck.happyTimer;

  ctx.save();
  ctx.translate(sx, sy);

  const heightAboveGround = Math.max(0, groundY - sy);
  const shadowScale = Math.max(0.35, 1 - heightAboveGround / 280);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, groundY - sy + 3, 66 * scale * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(scale, scale);
  ctx.rotate(angle);

  const bodyLift = -54 + suspBounce;
  const honkScale = honkTimer > 0 ? 1 + Math.sin(honkTimer * 35) * 0.05 : 1;

  if (!(!isPreview && isTruckSleeping()) && ((!isPreview && sc.isNight) || headlightFlash > 0)) {
    ctx.save();
    ctx.translate(68, bodyLift - 4);
    const beamGrad = ctx.createLinearGradient(0, 0, 190, 0);
    beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(190, -52);
    ctx.lineTo(190, 44);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  [-42, 42].forEach((ax) => {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, -28);
    ctx.lineTo(ax, bodyLift + 14);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const topY = bodyLift + 16;
    const botY = -28;
    for (let s = 0; s <= 4; s++) {
      const yy = topY + ((botY - topY) * s) / 4;
      const xx = ax + (s % 2 === 0 ? -7 : 7);
      if (s === 0) ctx.moveTo(ax, topY);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  });

  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-72, bodyLift - 12, 18, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(0, bodyLift);
  ctx.scale(honkScale, honkScale);

  // Main lower pickup body
  ctx.fillStyle = tDef.bodyMain;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-64, -22, 132, 38, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tDef.bodyDark;
  ctx.beginPath();
  ctx.roundRect(-62, 2, 128, 12, 6);
  ctx.fill();

  // Truck Cab
  ctx.fillStyle = tDef.bodyMain;
  ctx.beginPath();
  ctx.moveTo(-30, -22);
  ctx.lineTo(-22, -56);
  ctx.quadraticCurveTo(-18, -62, -10, -62);
  ctx.lineTo(24, -62);
  ctx.quadraticCurveTo(34, -62, 38, -50);
  ctx.lineTo(48, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Topper & personality decorations!
  if (tDef.style === 'flame') {
    ctx.fillStyle = tDef.accent;
    ctx.beginPath();
    ctx.moveTo(60, -14);
    ctx.lineTo(12, -14);
    ctx.lineTo(26, -6);
    ctx.lineTo(4, -2);
    ctx.lineTo(24, 6);
    ctx.lineTo(60, 6);
    ctx.closePath();
    ctx.fill();
  } else if (tDef.style === 'dino') {
    ctx.fillStyle = tDef.accent;
    [[-16, -62], [2, -62], [20, -62], [-46, -22], [-34, -22]].forEach(([sxP, syP]) => {
      ctx.beginPath();
      ctx.moveTo(sxP - 7, syP);
      ctx.lineTo(sxP, syP - 14);
      ctx.lineTo(sxP + 7, syP);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (tDef.style === 'shark') {
    ctx.fillStyle = tDef.bodyDark;
    ctx.beginPath();
    ctx.moveTo(-6, -62);
    ctx.quadraticCurveTo(6, -90, 20, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(42, 4);
    ctx.lineTo(47, -5);
    ctx.lineTo(52, 4);
    ctx.lineTo(57, -5);
    ctx.lineTo(62, 4);
    ctx.closePath();
    ctx.fill();
  } else if (tDef.style === 'star') {
    ctx.fillStyle = tDef.accent;
    drawStarShape(ctx, 2, -4, 5, 16, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    drawStarShape(ctx, -36, -6, 5, 9, 4);
    ctx.fill();
  } else if (tDef.style === 'rocket') {
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-22, -80, 44, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(20, -80);
    ctx.lineTo(36, -71);
    ctx.lineTo(20, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tDef.accent;
    ctx.fillRect(-10, -76, 16, 10);
  } else if (tDef.style === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -62);
    ctx.lineTo(-20, -84);
    ctx.lineTo(-6, -72);
    ctx.lineTo(4, -88);
    ctx.lineTo(14, -72);
    ctx.lineTo(26, -84);
    ctx.lineTo(22, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(4, -70, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (tDef.style === 'santa') {
    const pomBob = Math.sin(now * 9) * 3;
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -62);
    ctx.quadraticCurveTo(2, -104, 24, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -86);
    ctx.quadraticCurveTo(-28, -94, -34, -76 + pomBob);
    ctx.quadraticCurveTo(-20, -76, -6, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-26, -69, 54, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-35, -75 + pomBob, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'reindeer') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -62);
    ctx.lineTo(-18, -86);
    ctx.moveTo(-14, -74);
    ctx.lineTo(-26, -78);
    ctx.moveTo(-16, -80);
    ctx.lineTo(-8, -86);
    ctx.moveTo(16, -62);
    ctx.lineTo(24, -86);
    ctx.moveTo(20, -74);
    ctx.lineTo(32, -78);
    ctx.moveTo(22, -80);
    ctx.lineTo(14, -86);
    ctx.stroke();
    const glow = 0.55 + 0.35 * Math.sin(now * 8);
    ctx.fillStyle = 'rgba(239, 68, 68, ' + glow.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(74, -4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(73, -4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'plow') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(68, -22);
    ctx.quadraticCurveTo(96, -12, 86, 18);
    ctx.lineTo(66, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(70, -8, 14, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(-4, -74, 14, 12, 5);
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'siren') {
    const flash = Math.floor(now * 8) % 2 === 0;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-18, -68, 40, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#ef4444' : '#991b1b';
    ctx.beginPath();
    ctx.roundRect(-15, -80, 16, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#1d4ed8' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(3, -80, 16, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(flash ? -7 : 11, -74, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (tDef.style === 'astronaut') {
    // Glowing Space Astronaut Bubble Dome + little antenna!
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -92);
    ctx.lineTo(4, -104);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(4, -106, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(6, -54, 38, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();
    // Glossy dome highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(6, -54, 30, Math.PI * 1.2, Math.PI * 1.48);
    ctx.stroke();
  } else if (tDef.style === 'jungle') {
    // Chunky Jungle Safari Explorer Hat + Tropical Leaf!
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    // Hat brim
    ctx.beginPath();
    ctx.ellipse(4, -63, 36, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hat crown
    ctx.beginPath();
    ctx.arc(4, -64, 22, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Green explorer ribbon band
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-17, -70, 42, 6);
    // Cute jungle leaf tucked into band
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-18, -78, 12, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'dumpbed') {
    // Yellow Construction Hard-Hat Cab + Mini Dump Bed filled with blocks!
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    // Hard hat on cab roof
    ctx.beginPath();
    ctx.arc(8, -62, 18, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-14, -64, 44, 5);
    ctx.strokeRect(-14, -64, 44, 5);
    // Angled yellow dump hopper on back bed
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-64, -22);
    ctx.lineTo(-70, -50);
    ctx.lineTo(-28, -50);
    ctx.lineTo(-30, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little colorful toy bricks peeking out of hopper
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-62, -58, 14, 9);
    ctx.strokeRect(-62, -58, 14, 9);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-46, -57, 13, 8);
    ctx.strokeRect(-46, -57, 13, 8);
  } else if (tDef.style === 'unicorn') {
    // Magical Spiraled Gold Unicorn Horn + Pastel Mane!
    const maneColors = ['#f472b6', '#c084fc', '#38bdf8'];
    maneColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-16 + i * 11, -67 - (i === 1 ? 3 : 0), 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Spiraled golden unicorn horn tilting joyfully forward
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, -64);
    ctx.lineTo(28, -96);
    ctx.lineTo(24, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute pink ear beside the horn
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = '#9d174d';
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(4, -81);
    ctx.lineTo(12, -65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'rainbow') {
    // Cheerful Roof Rainbow Arch + Fluffy White Clouds!
    const arcs = [
      { r: 28, color: '#ef4444' },
      { r: 23, color: '#f97316' },
      { r: 18, color: '#facc15' },
      { r: 13, color: '#22c55e' },
      { r: 8, color: '#38bdf8' }
    ];
    ctx.lineCap = 'round';
    arcs.forEach((arc) => {
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(4, -64, arc.r, Math.PI, 0);
      ctx.stroke();
    });
    // Fluffy white mini clouds anchoring both ends
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    [-22, 30].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, -64, 7, 0, Math.PI * 2);
      ctx.arc(cx - 6, -63, 5, 0, Math.PI * 2);
      ctx.arc(cx + 6, -63, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (tDef.style === 'trophy') {
    // Shiny Golden Champion Cup Topper!
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.5;
    // Cup handles
    ctx.beginPath();
    ctx.arc(-8, -81, 8, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, -81, 8, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Pedestal base + stem
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-9, -68, 26, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, -75, 8, 8);
    // Cup bowl
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-10, -93);
    ctx.lineTo(18, -93);
    ctx.lineTo(13, -73);
    ctx.lineTo(-5, -73);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little star emblem on cup
    ctx.fillStyle = '#ffffff';
    drawStarShape(ctx, 4, -84, 5, 5.5, 2.5);
    ctx.fill();
  }

  // Visible Mud Splatters on the truck body
  if (mudLevel > 0.08) {
    ctx.fillStyle = 'rgba(120, 53, 15, ' + Math.min(0.9, mudLevel * 0.95).toFixed(2) + ')';
    const splats = [
      [-46, 6, 12, 7],
      [-12, 10, 15, 7],
      [26, 8, 14, 7],
      [-32, -8, 9, 6],
      [46, -4, 10, 6],
      [6, -12, 8, 5]
    ];
    const visibleCount = Math.max(1, Math.ceil(mudLevel * splats.length));
    for (let i = 0; i < visibleCount; i++) {
      const [mx, my, rx, ry] = splats[i];
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Big friendly windshield with expressive blinking eyes!
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-16, -54, 50, 28, 8);
  ctx.fill();
  ctx.stroke();

  const eyeY = -40;
  const eyePositions = [2, 22];
  const sleepingNow = !isPreview && isTruckSleeping();

  if (sleepingNow) {
    eyePositions.forEach((ex) => {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, eyeY - 1, 6.5, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    });
  } else if (tDef.eyes === 'shades') {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-8, eyeY - 8, 19, 15, 4);
    ctx.roundRect(13, eyeY - 8, 19, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, eyeY - 2);
    ctx.lineTo(13, eyeY - 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, eyeY - 4);
    ctx.lineTo(2, eyeY + 2);
    ctx.moveTo(17, eyeY - 4);
    ctx.lineTo(23, eyeY + 2);
    ctx.stroke();
  } else {
    eyePositions.forEach((ex) => {
      if (isBlinking) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(ex - 6, eyeY);
        ctx.lineTo(ex + 6, eyeY);
        ctx.stroke();
      } else if (tDef.eyes === 'stars') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.8;
        drawStarShape(ctx, ex, eyeY, 5, 9, 4);
        ctx.fill();
        ctx.stroke();
      } else if (happyTimer > 0) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, eyeY + 3, 7, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, eyeY, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex + 2.5, eyeY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 4, eyeY - 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // Front Headlight (dimmed gently while sleeping!)
  ctx.fillStyle = sleepingNow ? '#94a3b8' : ((!isPreview && sc.isNight) || headlightFlash > 0 ? '#fef08a' : '#fde047');
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(60, -14, 11, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Chrome Front Bumper
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(58, 4, 16, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Squeaky-clean sparkle gleam right after Bubble Wash
  if (washTimer > 0) {
    const twinkle = 0.65 + 0.35 * Math.sin(now * 16);
    ctx.fillStyle = 'rgba(255, 255, 255, ' + twinkle.toFixed(2) + ')';
    drawStarShape(ctx, -45, -30, 4, 10, 3);
    ctx.fill();
    drawStarShape(ctx, 48, -32, 4, 11, 3.5);
    ctx.fill();
    drawStarShape(ctx, 0, -76, 4, 9, 3);
    ctx.fill();
  }

  // Gentle floating Zzz sleep bubbles when tucked in for bedtime!
  if (sleepingNow) {
    ctx.save();
    ctx.textAlign = 'center';
    ['z', 'Z', 'z'].forEach((ch, idx) => {
      const phase = ((now * 0.45 + idx * 0.33) % 1);
      const zx = 34 + idx * 14 + Math.sin(now * 2 + idx) * 5;
      const zy = -72 - phase * 42;
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.9;
      ctx.font = '900 ' + (14 + idx * 3) + 'px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.strokeText(ch, zx, zy);
      ctx.fillText(ch, zx, zy);
    });
    ctx.restore();
  }

  ctx.restore(); // end body group

  // Huge Monster Truck Wheels!
  drawWheel(ctx, -42, -28, 30, wheelRot, tDef.rimColor, mudLevel);
  drawWheel(ctx, 42, -28, 30, wheelRot, tDef.rimColor, mudLevel);

  ctx.restore();
}

export function renderTruckPreview(previewCtx, w, h, now, opts = {}) {
  const sc = getCurrentScene();
  previewCtx.save();
  previewCtx.clearRect(0, 0, w, h);

  // Mini themed sky & ground backdrop matching the active world!
  const skyGrad = previewCtx.createLinearGradient(0, 0, 0, h * 0.78);
  skyGrad.addColorStop(0, sc.skyTop);
  skyGrad.addColorStop(1, sc.skyBottom);
  previewCtx.fillStyle = skyGrad;
  previewCtx.fillRect(0, 0, w, h);

  const groundY = Math.round(h * 0.84);
  previewCtx.fillStyle = sc.groundTop;
  previewCtx.fillRect(0, groundY - 4, w, 10);
  previewCtx.fillStyle = sc.dirtMain;
  previewCtx.fillRect(0, groundY + 4, w, h - groundY);

  const sizeDef = TRUCK_SIZES.find((s) => s.id === customTruck.size) || TRUCK_SIZES[1];
  const basePreviewScale = Math.min(0.76, (h / 138) * 0.68);
  // Keep Mini/Normal/Mega visibly distinct while always fitting comfortably inside the stage!
  const sizeFactor = sizeDef.id === 'mini' ? 0.78 : (sizeDef.id === 'mega' ? 1.15 : 0.96);
  const scale = basePreviewScale * sizeFactor;
  const idleBob = Math.sin(now * 4.5) * 1.6;
  const bounce = (opts.bounce || 0) + idleBob;

  drawMonsterTruck(previewCtx, now, {
    sx: w * 0.5,
    sy: groundY,
    scale,
    suspBounce: bounce,
    wheelRot: now * 1.4,
    isBlinking: truck.isBlinking,
    happyTimer: opts.happyTimer || 0,
    honkTimer: opts.honkTimer || 0,
    headlightFlash: opts.headlightFlash || 0
  });

  previewCtx.restore();
}

function drawAmbientSnow(ctx) {
  if (!getCurrentScene().isSnow) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  for (let i = 0; i < state.snowflakes.length; i++) {
    const sf = state.snowflakes[i];
    ctx.beginPath();
    ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx) {
  const { W, cameraX } = state;
  for (let i = 0; i < state.particles.length; i++) {
    const p = state.particles[i];
    const sx = p.x - cameraX;
    if (sx < -60 || sx > W + 60) continue;
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, p.y);
    ctx.rotate(p.rot);

    if (p.shape === 'rect') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
    } else if (p.shape === 'star') {
      ctx.fillStyle = p.color;
      drawStarShape(ctx, 0, 0, 5, p.r, p.r * 0.45);
      ctx.fill();
    } else if (p.shape === 'bubble') {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(-p.r * 0.32, -p.r * 0.32, p.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'emoji' && p.emoji) {
      ctx.font = Math.round(p.r) + 'px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.emoji, 0, 0);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloatingTexts(ctx) {
  ctx.save();
  const baseFontSize = state.W < 430 ? 18 : 22;
  ctx.font = '900 ' + baseFontSize + 'px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const margin = 14;
  for (let i = 0; i < state.floatingTexts.length; i++) {
    const ft = state.floatingTexts[i];
    const measuredW = ctx.measureText(ft.text).width;
    const halfW = Math.min(state.W * 0.46, measuredW * 0.5);
    const rawSx = ft.x - state.cameraX;
    const sx = Math.max(halfW + margin, Math.min(state.W - halfW - margin, rawSx));
    const sy = Math.max(66, ft.y);
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.3));
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1e293b';
    ctx.strokeText(ft.text, sx, sy);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, sy);
  }
  ctx.restore();
}

function drawGhostTruck(ctx, now) {
  if (stuntState.status !== 'running') return;
  const pose = getGhostTruckPose();
  if (!pose) return;
  const sx = pose.x - state.cameraX;
  if (sx < -160 || sx > state.W + 160) return;

  ctx.save();
  ctx.globalAlpha = 0.42;
  drawMonsterTruck(ctx, now, {
    sx,
    sy: pose.y,
    groundY: state.groundY,
    scale: truck.scale,
    angle: pose.angle,
    wheelRot: (pose.x - stuntState.startX) / (26 * Math.max(0.5, truck.scale)),
    truckDef: stuntState.ghostTruckDef || customTruck
  });
  ctx.restore();

  // Crisp glowing "👻 BEST" pill floating above the child's own ghost truck
  ctx.save();
  const labelY = Math.max(66, pose.y - 104 * truck.scale);
  ctx.font = '900 11.5px ui-rounded, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(sx - 34, labelY - 11, 68, 22, 11);
  ctx.fill();
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText('👻 BEST', sx, labelY);
  ctx.restore();
}

export function render(ctx, now) {
  ctx.save();
  if (!parentSettings.calmMode && !isTruckSleeping() && state.screenShake > 0.2) {
    ctx.translate(
      (Math.random() - 0.5) * state.screenShake,
      (Math.random() - 0.5) * state.screenShake
    );
  }
  drawBackground(ctx, now);
  drawObstacles(ctx, now);
  drawStuntTrackEntities(ctx, now);
  drawBalloons(ctx, now);
  drawGhostTruck(ctx, now);
  drawMonsterTruck(ctx, now);
  drawAmbientSnow(ctx);
  drawParticles(ctx);
  drawFloatingTexts(ctx);
  ctx.restore();
}
