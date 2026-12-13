// ============================================================
// CANVAS RENDERER (Bright, chunky, adorable cartoon graphics)
// ============================================================

import { state, truck, customTruck, getCurrentScene } from './state.js';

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

function drawWinterBuddy(ctx, buddy, now) {
  const sx = buddy.x - state.cameraX;
  if (sx < -120 || sx > state.W + 120) return;

  const baseY = state.groundY - 4 + buddy.hop;
  const wave = Math.sin(now * (buddy.happyTimer > 0 ? 14 : 3.2) + buddy.wavePhase);

  ctx.save();
  ctx.translate(sx, baseY);

  // Subtle shadow on snow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - buddy.hop, 28, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (buddy.kind === 'snowman') {
    // Bottom, middle, head snowballs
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

    // Waving stick arms
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.lineTo(-30, -56 + wave * 7);
    ctx.moveTo(14, -46);
    ctx.lineTo(30, -56 - wave * 7);
    ctx.stroke();

    // Red scarf
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-13, -58, 26, 6, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(4, -55, 6, 15, 3);
    ctx.fill();

    // Coal buttons & eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -47, 2.5, 0, Math.PI * 2);
    ctx.arc(0, -39, 2.5, 0, Math.PI * 2);
    ctx.arc(-4.5, -71, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5, -71, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Carrot nose
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(13, -66);
    ctx.lineTo(0, -64);
    ctx.closePath();
    ctx.fill();

    // Top hat
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14, -81, 28, 4);
    ctx.fillRect(-9, -95, 18, 15);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, -84, 18, 3);
  } else if (buddy.kind === 'yeti') {
    // Chunky fluffy powder-blue friendly Yeti!
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    // Legs
    ctx.beginPath();
    ctx.roundRect(-18, -16, 13, 18, 6);
    ctx.roundRect(5, -16, 13, 18, 6);
    ctx.fill();
    ctx.stroke();
    // Big fluffy body
    ctx.beginPath();
    ctx.ellipse(0, -40, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Waving arms
    ctx.beginPath();
    ctx.ellipse(-28, -46 + wave * 6, 10, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(28, -46 - wave * 6, 10, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute curved horns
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
    // Friendly face patch
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(0, -49, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes & happy toothy grin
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
    // Adorable Polar Bear wearing a red winter scarf!
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    // Round ears
    ctx.beginPath();
    ctx.arc(-13, -72, 6, 0, Math.PI * 2);
    ctx.arc(13, -72, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(0, -28, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Paws waving
    ctx.beginPath();
    ctx.ellipse(-22, -34 + wave * 5, 8, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(22, -34 - wave * 5, 8, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(0, -58, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cozy red scarf
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-15, -45, 30, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-10, -45, 5, 7);
    ctx.fillRect(5, -45, 5, 7);
    // Snout, eyes, nose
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

  // Golden magic trail glow
  ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-30, 8, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Reins line
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, -4);
  ctx.lineTo(74, -6);
  ctx.stroke();

  // Sleigh runners
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.lineTo(24, 16);
  ctx.quadraticCurveTo(36, 16, 36, 4);
  ctx.stroke();

  // Sleigh body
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

  // Gift bag in back
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(-26, -12, 12, 0, Math.PI * 2);
  ctx.fill();

  // Santa!
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-4, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  // Head & fluffy beard
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(-2, -24, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -19, 7, 0, Math.PI);
  ctx.fill();
  // Santa hat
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

  // Cute Rudolph pulling in front!
  const galloping = Math.sin(now * 14) * 4;
  ctx.save();
  ctx.translate(76, -6 + galloping * 0.5);
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  // Body
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.beginPath();
  ctx.arc(14, -4, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Antlers
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.lineTo(8, -20);
  ctx.moveTo(15, -10);
  ctx.lineTo(18, -20);
  ctx.stroke();
  // Glowing red Rudolph nose!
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

function drawBackground(ctx, now) {
  const sc = getCurrentScene();
  const { W, H, groundY, cameraX } = state;

  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, sc.skyTop);
  grad.addColorStop(1, sc.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, groundY + 10);

  // Twinkling stars in Night Stadium & Snowy Mountain
  if (sc.isNight || sc.isSnow) {
    for (let i = 0; i < state.nightStars.length; i++) {
      const st = state.nightStars[i];
      const baseAlpha = sc.isSnow ? 0.35 : 0.55;
      const alpha = (sc.isSnow ? 0.25 : 0.45) + baseAlpha * Math.sin(now * 2.5 + st.phase);
      ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * groundY, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun, Moon, or Christmas Winter Star (interactive!)
  const sunX = W * 0.84;
  const sunY = Math.max(85, H * 0.19);
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(now * 0.2 + state.sunSpin * Math.PI * 2);
  const sScale = 1 + state.sunSpin * 0.25;
  ctx.scale(sScale, sScale);
  if (sc.isNight) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sc.skyTop;
    ctx.beginPath();
    ctx.arc(12, -8, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (sc.isSnow) {
    // Glowing golden smiling Christmas Star!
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
    // Cute smiling face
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
    // Sun rays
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
    // Cute smiling face on the sun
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

  // Fluffy Clouds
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

  // Santa's Sleigh flying across Snowy Mountain sky (in front of clouds so it's easy to spot & tap!)
  if (sc.isSnow) {
    drawSantaSleigh(ctx, now);
  }

  // Far parallax hills / snowy alpine peaks
  if (sc.isSnow) {
    const peakStep = 180;
    const startPeak = Math.floor((cameraX * 0.2) / peakStep) * peakStep - peakStep;
    for (let px = startPeak; px < cameraX * 0.2 + W + peakStep * 2; px += peakStep) {
      const sx = px - cameraX * 0.2;
      const peakH = 115 + (Math.abs(Math.sin(px * 0.013)) * 55);
      // Mountain triangle
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(sx - 125, groundY);
      ctx.lineTo(sx, groundY - peakH);
      ctx.lineTo(sx + 125, groundY);
      ctx.closePath();
      ctx.fill();
      // White snow cap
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

  // Horizon decor: Festive decorated Pine Trees in Snowy Mountain, Pennants in other scenes
  if (sc.isSnow) {
    const treeSpacing = 175;
    const startTree = Math.floor((cameraX * 0.65) / treeSpacing) * treeSpacing;
    for (let tx = startTree; tx < cameraX * 0.65 + W + treeSpacing; tx += treeSpacing) {
      const sx = tx - cameraX * 0.65;
      const isLit = Math.abs(Math.floor(tx / treeSpacing)) % 2 === 0;
      // Trunk
      ctx.fillStyle = '#78350f';
      ctx.fillRect(sx - 6, groundY - 22, 12, 22);
      // Pine layers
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
      // Snow tips & twinkling ornaments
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
        // Little gold tree topper star
        ctx.fillStyle = '#fde047';
        drawStarShape(ctx, sx, groundY - 92, 5, 7, 3);
        ctx.fill();
      }
    }

    // Interactive Winter Buddies along the snow!
    for (let i = 0; i < state.winterBuddies.length; i++) {
      drawWinterBuddy(ctx, state.winterBuddies[i], now);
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

  // Grass / snow top strip
  ctx.fillStyle = sc.groundTop;
  ctx.fillRect(0, groundY - 4, W, 14);

  // Scrolling ground pebbles / snow mounds
  ctx.fillStyle = sc.dirtDark;
  const dashStep = 70;
  const startDash = Math.floor(cameraX / dashStep) * dashStep;
  for (let dx = startDash; dx < cameraX + W + dashStep; dx += dashStep) {
    const sx = dx - cameraX;
    ctx.beginPath();
    ctx.roundRect(sx, groundY + 24 + ((dx * 17) % 28), 26, 8, 4);
    ctx.fill();
  }
}

function drawCarWashBack(ctx, o, sx) {
  const groundY = state.groundY;
  ctx.save();
  ctx.translate(sx, groundY);

  // Back support pillars
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2, -o.h, 18, o.h, 8);
  ctx.roundRect(o.w / 2 - 18, -o.h, 18, o.h, 8);
  ctx.fill();
  ctx.stroke();

  // Soapy water spray curtain in back
  const sprayGrad = ctx.createLinearGradient(0, -o.h + 30, 0, 0);
  sprayGrad.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
  sprayGrad.addColorStop(1, 'rgba(224, 242, 254, 0.14)');
  ctx.fillStyle = sprayGrad;
  ctx.fillRect(-o.w / 2 + 18, -o.h + 32, o.w - 36, o.h - 32);

  // Hanging pastel cloth car-wash strips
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

  // Spinning foamy brush roller
  ctx.save();
  ctx.translate(0, -o.h + 44);
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = '#9d174d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2 + 20, -11, o.w - 40, 22, 11);
  ctx.fill();
  ctx.stroke();

  // Fluffy foam tufts spinning on roller
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const bx = -o.w / 2 + 32 + i * 17;
    const by = Math.sin((o.spinPhase || 0) + i * 1.4) * 6;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Rainbow Header Roof Sign: "🫧 WASH 🫧"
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
    if (sx < -190 || sx > W + 190) continue;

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
      // Cute mud bubble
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
      // Glossy ice shimmer streaks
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
    } else if (o.type === 'carwash') {
      drawCarWashBack(ctx, o, sx);
    } else if (o.type === 'ramp') {
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.fillStyle = sc.isSnow ? '#ef4444' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(-o.w / 2, 0);
      ctx.lineTo(o.w / 2, -o.h);
      ctx.lineTo(o.w / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = sc.isSnow ? '#991b1b' : '#7c2d12';
      ctx.stroke();

      // Candy-cane stripes in winter or yellow chevrons otherwise
      ctx.strokeStyle = sc.isSnow ? '#ffffff' : '#fef08a';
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
      // Yellow coil springs underneath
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
      // Bright purple/cyan bouncy pad
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-o.w / 2, -30 - bounceOffset, o.w, 14, 7);
      ctx.fill();
      ctx.stroke();
      // Neon cyan bounce stripe + star
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.roundRect(-o.w / 2 + 12, -27 - bounceOffset, o.w - 24, 6, 3);
      ctx.fill();
      ctx.restore();
    } else if (o.type === 'gift') {
      const wobble = o.opened ? 0 : Math.sin(now * 4.5 + (o.wobblePhase || 0)) * 0.08;
      const scaleY = o.opened ? Math.max(0.25, 1 - o.openAnim * 0.72) : 1;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.rotate(wobble);
      ctx.scale(1 + (o.opened ? o.openAnim * 0.25 : 0), scaleY);

      // Present box
      ctx.fillStyle = o.boxColor;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-o.w / 2, -o.h, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();

      // Vertical & horizontal ribbon
      ctx.fillStyle = o.ribbonColor;
      ctx.fillRect(-7, -o.h, 14, o.h);
      ctx.fillRect(-o.w / 2, -o.h / 2 - 6, o.w, 12);

      // Lid & big bow on top (pops off when opened!)
      if (!o.opened) {
        ctx.fillStyle = o.boxColor;
        ctx.beginPath();
        ctx.roundRect(-o.w / 2 - 4, -o.h - 8, o.w + 8, 14, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = o.ribbonColor;
        ctx.fillRect(-7, -o.h - 8, 14, 14);
        // Cute bow loops
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(-12, -o.h - 14, 11, 7, -0.35, 0, Math.PI * 2);
        ctx.ellipse(12, -o.h - 14, 11, 7, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little question mark / sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -o.h - 12, 5, 0, Math.PI * 2);
        ctx.fill();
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
      // Shaded snow dimples
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(-9, -22, 8, 0, Math.PI * 2);
      ctx.arc(12, -36, 6, 0, Math.PI * 2);
      ctx.fill();
      // Highlight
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

function drawBalloons(ctx) {
  const { W, cameraX } = state;
  for (let i = 0; i < state.balloons.length; i++) {
    const b = state.balloons[i];
    if (b.popped) continue;
    const sx = b.x - cameraX;
    if (sx < -60 || sx > W + 60) continue;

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
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(sx - b.r * 0.3, b.y - b.r * 0.32, b.r * 0.22, b.r * 0.34, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    drawStarShape(ctx, sx, b.y + 2, 5, b.r * 0.36, b.r * 0.16);
    ctx.fill();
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

  // Mud splotches on muddy tires!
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

function drawMonsterTruck(ctx, now) {
  const tDef = customTruck;
  const sc = getCurrentScene();
  const sx = truck.x - state.cameraX;
  const sy = truck.y;

  ctx.save();
  ctx.translate(sx, sy);

  // Ground shadow
  const heightAboveGround = Math.max(0, state.groundY - sy);
  const shadowScale = Math.max(0.35, 1 - heightAboveGround / 280);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, state.groundY - sy + 3, 66 * truck.scale * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(truck.scale, truck.scale);
  ctx.rotate(truck.angle);

  const bodyLift = -54 + truck.suspBounce;
  const honkScale = truck.honkTimer > 0 ? 1 + Math.sin(truck.honkTimer * 35) * 0.05 : 1;

  // Headlight glow beam
  if (sc.isNight || truck.headlightFlash > 0) {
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

  // Heavy-duty suspension coil springs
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

  // Exhaust pipe at back
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-72, bodyLift - 12, 18, 12, 4);
  ctx.fill();
  ctx.stroke();

  // Truck Body Group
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

  // Darker lower stripe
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
    // Festive floppy red Santa Hat with bouncing pom-pom!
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
    // Floppy tail drooping back
    ctx.beginPath();
    ctx.moveTo(-8, -86);
    ctx.quadraticCurveTo(-28, -94, -34, -76 + pomBob);
    ctx.quadraticCurveTo(-20, -76, -6, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fluffy white brim & pom-pom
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
    // Cute antlers on cab roof
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    // Left antler
    ctx.beginPath();
    ctx.moveTo(-10, -62);
    ctx.lineTo(-18, -86);
    ctx.moveTo(-14, -74);
    ctx.lineTo(-26, -78);
    ctx.moveTo(-16, -80);
    ctx.lineTo(-8, -86);
    // Right antler
    ctx.moveTo(16, -62);
    ctx.lineTo(24, -86);
    ctx.moveTo(20, -74);
    ctx.lineTo(32, -78);
    ctx.moveTo(22, -80);
    ctx.lineTo(14, -86);
    ctx.stroke();
    // Glowing red Rudolph nose on front!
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
    // Chunky yellow & red front snowplow blade!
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
    // Red warning stripe on plow
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(70, -8, 14, 10, 3);
    ctx.fill();
    // Little roof beacon light
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(-4, -74, 14, 12, 5);
    ctx.fill();
    ctx.stroke();
  } else if (tDef.style === 'siren') {
    // Flashing red & blue emergency siren light bar!
    const flash = Math.floor(now * 8) % 2 === 0;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-18, -68, 40, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Red left dome
    ctx.fillStyle = flash ? '#ef4444' : '#991b1b';
    ctx.beginPath();
    ctx.roundRect(-15, -80, 16, 13, 5);
    ctx.fill();
    ctx.stroke();
    // Blue right dome
    ctx.fillStyle = flash ? '#1d4ed8' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(3, -80, 16, 13, 5);
    ctx.fill();
    ctx.stroke();
    // Active glow halo
    ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(flash ? -7 : 11, -74, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Visible Mud Splatters on the truck body!
  if (truck.mudLevel > 0.08) {
    ctx.fillStyle = 'rgba(120, 53, 15, ' + Math.min(0.9, truck.mudLevel * 0.95).toFixed(2) + ')';
    const splats = [
      [-46, 6, 12, 7],
      [-12, 10, 15, 7],
      [26, 8, 14, 7],
      [-32, -8, 9, 6],
      [46, -4, 10, 6],
      [6, -12, 8, 5]
    ];
    const visibleCount = Math.max(1, Math.ceil(truck.mudLevel * splats.length));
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

  // Eyes (Normal, Cool Shades, or Star Eyes!)
  const eyeY = -40;
  const eyePositions = [2, 22];
  if (tDef.eyes === 'shades') {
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
      if (truck.isBlinking) {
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
      } else if (truck.happyTimer > 0) {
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

  // Front Headlight
  ctx.fillStyle = (sc.isNight || truck.headlightFlash > 0) ? '#fef08a' : '#fde047';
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

  // Squeaky-clean sparkle gleam right after Bubble Wash!
  if (truck.washTimer > 0) {
    const twinkle = 0.65 + 0.35 * Math.sin(now * 16);
    ctx.fillStyle = 'rgba(255, 255, 255, ' + twinkle.toFixed(2) + ')';
    drawStarShape(ctx, -45, -30, 4, 10, 3);
    ctx.fill();
    drawStarShape(ctx, 48, -32, 4, 11, 3.5);
    ctx.fill();
    drawStarShape(ctx, 0, -76, 4, 9, 3);
    ctx.fill();
  }

  ctx.restore(); // end body group

  // Huge Monster Truck Wheels!
  drawWheel(ctx, -42, -28, 30, truck.wheelRot, tDef.rimColor, truck.mudLevel);
  drawWheel(ctx, 42, -28, 30, truck.wheelRot, tDef.rimColor, truck.mudLevel);

  ctx.restore();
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
  ctx.font = '900 22px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < state.floatingTexts.length; i++) {
    const ft = state.floatingTexts[i];
    const sx = ft.x - state.cameraX;
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.3));
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1e293b';
    ctx.strokeText(ft.text, sx, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, ft.y);
  }
  ctx.restore();
}

export function render(ctx, now) {
  ctx.save();
  if (state.screenShake > 0.2) {
    ctx.translate(
      (Math.random() - 0.5) * state.screenShake,
      (Math.random() - 0.5) * state.screenShake
    );
  }
  drawBackground(ctx, now);
  drawObstacles(ctx, now);
  drawBalloons(ctx);
  drawMonsterTruck(ctx, now);
  drawAmbientSnow(ctx);
  drawParticles(ctx);
  drawFloatingTexts(ctx);
  ctx.restore();
}
