// ============================================================
// INTERACTIVE STICKER BOOK & DIORAMA CANVAS (PER PROFILE)
// ============================================================

import { getActiveProfile, saveProfilesNow } from './profiles.js';
import {
  STICKER_CATALOG,
  getStickerById,
  isStickerUnlocked,
  clearUnreadStickers
} from './rewards.js';
import {
  ensureAudio,
  playPopSound,
  playChimeSound,
  playBoingSound,
  playDinoRoarSound,
  playSleighBellsSound,
  playBubbleWashSound,
  playGiftOpenSound,
  playHonkSound
} from './audio.js';
import { edu, getPossessiveName, speak } from './edu.js';

export const DIORAMA_SCENES = [
  { id: 'park', icon: '☀️', label: 'Park' },
  { id: 'snow', icon: '❄️', label: 'Snow' },
  { id: 'space', icon: '🪐', label: 'Space' },
  { id: 'jungle', icon: '🌴', label: 'Jungle' }
];

// ------------------------------------------------------------
// PURE DATA API (Persisted Per Kid Profile, Unit-Testable)
// ------------------------------------------------------------
function ensureSceneArray(sceneId) {
  const profile = getActiveProfile();
  if (!profile.stickers) {
    profile.stickers = { unlockedIds: [], unreadCount: 0, scenes: { park: [], snow: [], space: [], jungle: [] } };
  }
  if (!profile.stickers.scenes) {
    profile.stickers.scenes = { park: [], snow: [], space: [], jungle: [] };
  }
  const key = DIORAMA_SCENES.some((s) => s.id === sceneId) ? sceneId : 'park';
  if (!Array.isArray(profile.stickers.scenes[key])) {
    profile.stickers.scenes[key] = [];
  }
  return profile.stickers.scenes[key];
}

export function getPlacedStickers(sceneId = 'park') {
  return ensureSceneArray(sceneId);
}

export function addStickerToScene(sceneId, stickerId, xRatio, yRatio) {
  if (!isStickerUnlocked(stickerId)) return null;
  const arr = ensureSceneArray(sceneId);
  if (arr.length >= 40) return null;

  // Stagger default placement slightly so repeated taps stay distinct & easy to grab
  const idx = arr.length;
  const defaultX = 0.24 + ((idx * 17) % 54) / 100;
  const defaultY = 0.34 + ((idx * 23) % 44) / 100;

  const item = {
    uid: 'stk_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
    stickerId,
    xRatio: Math.max(0.08, Math.min(0.92, xRatio !== undefined ? xRatio : defaultX)),
    yRatio: Math.max(0.14, Math.min(0.86, yRatio !== undefined ? yRatio : defaultY)),
    scale: 1.0,
    flipX: false
  };
  arr.push(item);
  saveProfilesNow();
  return item;
}

export function moveStickerInScene(sceneId, uid, xRatio, yRatio) {
  const arr = ensureSceneArray(sceneId);
  const item = arr.find((s) => s.uid === uid);
  if (!item) return null;
  item.xRatio = Math.max(0.06, Math.min(0.94, xRatio));
  item.yRatio = Math.max(0.1, Math.min(0.9, yRatio));
  saveProfilesNow();
  return item;
}

export function updatePlacedSticker(sceneId, uid, patch) {
  const arr = ensureSceneArray(sceneId);
  const item = arr.find((s) => s.uid === uid);
  if (!item || !patch) return null;
  if (patch.scale !== undefined) {
    item.scale = Math.max(0.65, Math.min(1.85, Number(patch.scale) || 1));
  }
  if (patch.flipX !== undefined) {
    item.flipX = Boolean(patch.flipX);
  }
  saveProfilesNow();
  return item;
}

export function removePlacedSticker(sceneId, uid) {
  const arr = ensureSceneArray(sceneId);
  const idx = arr.findIndex((s) => s.uid === uid);
  if (idx === -1) return false;
  arr.splice(idx, 1);
  saveProfilesNow();
  return true;
}

export function clearStickerScene(sceneId) {
  const profile = getActiveProfile();
  if (!profile || !profile.stickers || !profile.stickers.scenes) return;
  const key = DIORAMA_SCENES.some((s) => s.id === sceneId) ? sceneId : 'park';
  profile.stickers.scenes[key] = [];
  saveProfilesNow();
}

// ------------------------------------------------------------
// PLAYFUL STICKER SOUND DISPATCHER
// ------------------------------------------------------------
function playStickerSound(soundType) {
  ensureAudio();
  switch (soundType) {
    case 'dino':
      playDinoRoarSound();
      break;
    case 'boing':
      playBoingSound();
      break;
    case 'sleigh':
      playSleighBellsSound();
      break;
    case 'wash':
      playBubbleWashSound();
      break;
    case 'gift':
      playGiftOpenSound();
      break;
    case 'horn':
      playHonkSound(0, 'airhorn');
      break;
    case 'train':
      playHonkSound(0, 'train');
      break;
    case 'laser':
      playHonkSound(0, 'laser');
      break;
    case 'chime':
      playChimeSound();
      break;
    case 'pop':
    default:
      playPopSound(2);
      break;
  }
}

// ------------------------------------------------------------
// DIORAMA CANVAS SCENE RENDERER
// ------------------------------------------------------------
function drawDioramaBackground(ctx, w, h, sceneId, now) {
  const groundY = h * 0.72;

  if (sceneId === 'snow') {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0c4a6e');
    sky.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Snowy alpine peaks
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w * 0.18, h * 0.28);
    ctx.lineTo(w * 0.38, groundY);
    ctx.lineTo(w * 0.62, h * 0.22);
    ctx.lineTo(w * 0.85, groundY);
    ctx.lineTo(w, h * 0.35);
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.28);
    ctx.lineTo(w * 0.12, h * 0.43);
    ctx.lineTo(w * 0.24, h * 0.43);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.62, h * 0.22);
    ctx.lineTo(w * 0.55, h * 0.39);
    ctx.lineTo(w * 0.69, h * 0.39);
    ctx.closePath();
    ctx.fill();

    // Pine trees
    [0.12, 0.33, 0.78, 0.9].forEach((xr) => {
      const tx = w * xr;
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(tx, groundY - 46);
      ctx.lineTo(tx - 16, groundY - 8);
      ctx.lineTo(tx + 16, groundY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 3, groundY - 8, 6, 10);
    });

    // Snow ground
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, groundY + 14, w, h - groundY - 14);

    // Gently drifting snow sparkles
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 59 + now * 16) % (w + 16)) - 8;
      const sy = ((i * 41 + now * 22) % groundY);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (sceneId === 'space') {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#020617');
    sky.addColorStop(1, '#3b0764');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 67 + 19) % 100) * 0.01 * w;
      const sy = ((i * 43 + 11) % 66) * 0.01 * h;
      const tw = 0.55 + 0.45 * Math.sin(now * 3 + i);
      ctx.fillStyle = 'rgba(254, 240, 138, ' + tw.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ringed planet in upper sky
    const px = w * 0.8;
    const py = h * 0.24;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(px, py, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(px, py, 34, 9, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    // Purple moon ridge & cratered surface
    ctx.fillStyle = '#6d28d9';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(w * 0.25, groundY - 38, w * 0.52, groundY);
    ctx.quadraticCurveTo(w * 0.78, groundY - 34, w, groundY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(0, groundY, w, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, groundY + 12, w, h - groundY - 12);

    // Moon craters
    ctx.fillStyle = '#475569';
    [0.2, 0.52, 0.8].forEach((xr) => {
      ctx.beginPath();
      ctx.ellipse(w * xr, groundY + 26, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }

  if (sceneId === 'jungle') {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(1, '#a7f3d0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant friendly volcano hill
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(w * 0.22, groundY - 56, w * 0.45, groundY);
    ctx.quadraticCurveTo(w * 0.75, groundY - 70, w, groundY);
    ctx.closePath();
    ctx.fill();

    // Palm tree silhouettes on left & right edges
    [
      { x: w * 0.1, dir: 1 },
      { x: w * 0.9, dir: -1 }
    ].forEach((palm) => {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(palm.x, groundY);
      ctx.quadraticCurveTo(palm.x + palm.dir * 12, groundY - 40, palm.x + palm.dir * 6, groundY - 76);
      ctx.stroke();

      const topX = palm.x + palm.dir * 6;
      const topY = groundY - 76;
      ctx.fillStyle = '#16a34a';
      [-0.9, -0.35, 0.25, 0.85].forEach((ang) => {
        ctx.beginPath();
        ctx.ellipse(topX + Math.cos(ang) * 16, topY + Math.sin(ang) * 8, 20, 6, ang, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Jungle grass + trail
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, groundY, w, 14);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, groundY + 14, w, h - groundY - 14);
    return;
  }

  // Default: Sunny Park
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Smiling sun in upper-right
  const sunX = w * 0.86;
  const sunY = h * 0.2;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy clouds
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [
    { x: w * 0.2, y: h * 0.2 },
    { x: w * 0.56, y: h * 0.16 }
  ].forEach((cl) => {
    ctx.beginPath();
    ctx.arc(cl.x, cl.y, 15, 0, Math.PI * 2);
    ctx.arc(cl.x - 14, cl.y + 4, 11, 0, Math.PI * 2);
    ctx.arc(cl.x + 15, cl.y + 4, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rolling green hills
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(w * 0.25, groundY - 52, w * 0.55, groundY);
  ctx.quadraticCurveTo(w * 0.82, groundY - 46, w, groundY);
  ctx.closePath();
  ctx.fill();

  // Grass & dirt monster-truck track
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(0, groundY, w, 14);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, groundY + 14, w, h - groundY - 14);
  ctx.fillStyle = '#78350f';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.roundRect(w * (0.06 + i * 0.17), groundY + 28, 22, 6, 3);
    ctx.fill();
  }
}

// ------------------------------------------------------------
// INTERACTIVE STICKER BOOK MODAL CONTROLLER
// ------------------------------------------------------------
export function createStickerBookController({ onSyncModalState, onSyncStickerBadge }) {
  const backdrop = document.getElementById('stickerBackdrop');
  const closeBtn = document.getElementById('stickerClose');
  const doneBtn = document.getElementById('stickerDone');
  const titleEl = document.getElementById('stickerTitle');
  const countEl = document.getElementById('stickerCountBadge');
  const sceneTabsEl = document.getElementById('stickerSceneTabs');
  const canvas = document.getElementById('stickerCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const actionBar = document.getElementById('stickerActionBar');
  const btnSmaller = document.getElementById('stickerSmallerBtn');
  const btnBigger = document.getElementById('stickerBiggerBtn');
  const btnFlip = document.getElementById('stickerFlipBtn');
  const btnDelete = document.getElementById('stickerDeleteBtn');
  const btnClear = document.getElementById('stickerClearBtn');
  const trayEl = document.getElementById('stickerTray');
  const hintLineEl = document.getElementById('stickerHintLine');

  let activeSceneId = 'park';
  let selectedUid = null;
  let draggingUid = null;
  let dragStartPx = null;
  let dragMoved = false;
  let bounceMap = new Map();
  let sparkles = [];
  let rafId = null;
  let lastTs = 0;

  function isOpen() {
    return Boolean(backdrop && backdrop.classList.contains('open'));
  }

  function spawnDioramaSparkles(px, py, count = 12) {
    const colors = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      sparkles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 3 + Math.random() * 3.5,
        life: 0.65,
        maxLife: 0.65,
        color: colors[i % colors.length]
      });
    }
  }

  function updateActionBar() {
    const placed = getPlacedStickers(activeSceneId);
    const hasSelected = Boolean(selectedUid && placed.some((s) => s.uid === selectedUid));
    if (!hasSelected) selectedUid = null;

    if (btnSmaller) btnSmaller.disabled = !hasSelected;
    if (btnBigger) btnBigger.disabled = !hasSelected;
    if (btnFlip) btnFlip.disabled = !hasSelected;
    if (btnDelete) btnDelete.disabled = !hasSelected;
    if (btnClear) btnClear.disabled = placed.length === 0;
    if (actionBar) actionBar.classList.toggle('has-selection', hasSelected);
  }

  function setHintMessage(text) {
    if (hintLineEl) {
      hintLineEl.textContent = text;
    }
  }

  function renderSceneTabs() {
    if (!sceneTabsEl) return;
    sceneTabsEl.innerHTML = '';
    DIORAMA_SCENES.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-scene-tab' + (sc.id === activeSceneId ? ' active' : '');
      btn.dataset.scene = sc.id;
      btn.textContent = sc.icon + ' ' + sc.label;
      btn.addEventListener('click', () => {
        activeSceneId = sc.id;
        selectedUid = null;
        ensureAudio();
        playPopSound(1);
        renderSceneTabs();
        updateActionBar();
      });
      sceneTabsEl.appendChild(btn);
    });
  }

  function renderTray() {
    if (!trayEl) return;
    const profile = getActiveProfile();
    const unlockedCount = STICKER_CATALOG.filter((s) => isStickerUnlocked(s.id)).length;
    if (titleEl) {
      titleEl.textContent = '📒 ' + getPossessiveName(profile.name) + ' Sticker Book';
    }
    if (countEl) {
      countEl.textContent = unlockedCount + '/' + STICKER_CATALOG.length + ' ⭐';
    }

    trayEl.innerHTML = '';
    // Sort unlocked stickers first so toddlers always see bright, immediately usable stickers up front!
    const sorted = [
      ...STICKER_CATALOG.filter((s) => isStickerUnlocked(s.id)),
      ...STICKER_CATALOG.filter((s) => !isStickerUnlocked(s.id))
    ];

    sorted.forEach((stk) => {
      const unlocked = isStickerUnlocked(stk.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-tray-btn' + (unlocked ? ' unlocked' : ' mystery');
      btn.dataset.stickerId = stk.id;

      if (unlocked) {
        btn.innerHTML =
          '<span class="sticker-tray-emoji">' +
          stk.emoji +
          '</span><span class="sticker-tray-name">' +
          stk.name +
          '</span>';
        btn.setAttribute('aria-label', 'Add ' + stk.name + ' sticker');
        btn.addEventListener('click', () => {
          const item = addStickerToScene(activeSceneId, stk.id);
          if (!item) return;
          selectedUid = item.uid;
          bounceMap.set(item.uid, 1.0);
          playStickerSound(stk.sound);
          speak(stk.name + '!', { priority: 'low', cooldownMs: 700 });
          setHintMessage('✨ Drag ' + stk.name + ' anywhere on the picture — or tap to make a sound!');
          if (canvas) {
            const rect = canvas.getBoundingClientRect();
            spawnDioramaSparkles(item.xRatio * rect.width, item.yRatio * rect.height, 14);
          }
          updateActionBar();
        });
      } else {
        btn.innerHTML = '<span class="sticker-tray-emoji">🎁</span><span class="sticker-tray-name">Surprise</span>';
        btn.setAttribute('aria-label', 'Mystery Sticker: ' + stk.hint);
        btn.addEventListener('click', () => {
          ensureAudio();
          playPopSound(0);
          setHintMessage('🎁 Mystery Sticker: ' + stk.hint);
          speak('Keep playing! ' + stk.hint, { priority: 'low', cooldownMs: 1200 });
        });
      }
      trayEl.appendChild(btn);
    });
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      px: e.clientX - rect.left,
      py: e.clientY - rect.top,
      w: rect.width || 1,
      h: rect.height || 1
    };
  }

  function hitTestPlacedSticker(px, py, w, h) {
    const placed = getPlacedStickers(activeSceneId);
    // Iterate top-most first
    for (let i = placed.length - 1; i >= 0; i--) {
      const st = placed[i];
      const sx = st.xRatio * w;
      const sy = st.yRatio * h;
      const hitR = 26 * st.scale + 10;
      if (Math.hypot(px - sx, py - sy) <= hitR) {
        return st;
      }
    }
    return null;
  }

  function drawFrame(ts) {
    if (!isOpen() || !canvas || !ctx) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const now = ts / 1000;

    const rect = canvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawDioramaBackground(ctx, rect.width, rect.height, activeSceneId, now);

      const placed = getPlacedStickers(activeSceneId);
      if (placed.length === 0) {
        const emptyMsg = 'Tap any sticker below to place it! ✨';
        ctx.save();
        ctx.font = '800 12.5px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
        const pillW = Math.min(rect.width - 20, Math.ceil(ctx.measureText(emptyMsg).width) + 28);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
        ctx.beginPath();
        ctx.roundRect(rect.width * 0.5 - pillW * 0.5, rect.height * 0.42 - 18, pillW, 36, 18);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emptyMsg, rect.width * 0.5, rect.height * 0.42);
        ctx.restore();
      }

      placed.forEach((item) => {
        const def = getStickerById(item.stickerId);
        if (!def) return;
        const sx = item.xRatio * rect.width;
        const sy = item.yRatio * rect.height;
        const bVal = bounceMap.get(item.uid) || 0;
        if (bVal > 0) {
          const nextB = Math.max(0, bVal - dt * 3.2);
          if (nextB <= 0) bounceMap.delete(item.uid);
          else bounceMap.set(item.uid, nextB);
        }

        const isDragging = draggingUid === item.uid;
        const isSelected = selectedUid === item.uid;
        const bounceBoost = bVal > 0 ? Math.sin(bVal * Math.PI * 3) * 0.2 * bVal : 0;
        const drawScale = item.scale * (isDragging ? 1.14 : 1) * (1 + bounceBoost);
        const radius = 24 * drawScale;

        ctx.save();
        ctx.translate(sx, sy);

        // Selection halo
        if (isSelected) {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, radius + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // White glossy vinyl sticker backing circle so every sticker pops crisply off any sky!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.shadowColor = isDragging ? 'rgba(15, 23, 42, 0.38)' : 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = isDragging ? 14 : 6;
        ctx.shadowOffsetY = isDragging ? 6 : 3;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';

        if (item.flipX) ctx.scale(-1, 1);
        ctx.font = Math.round(32 * drawScale) + 'px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.emoji, 0, 2);
        ctx.restore();
      });

      // Sparkle particles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  // Bind touch/pointer drag & tap on diorama canvas
  if (canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const { px, py, w, h } = getCanvasCoords(e);
      const hit = hitTestPlacedSticker(px, py, w, h);
      if (hit) {
        selectedUid = hit.uid;
        draggingUid = hit.uid;
        dragStartPx = { px, py };
        dragMoved = false;
        // Bring grabbed sticker cleanly to the front layer
        const arr = getPlacedStickers(activeSceneId);
        const idx = arr.findIndex((s) => s.uid === hit.uid);
        if (idx >= 0 && idx < arr.length - 1) {
          arr.splice(idx, 1);
          arr.push(hit);
          saveProfilesNow();
        }
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (err) {}
        updateActionBar();
      } else {
        selectedUid = null;
        draggingUid = null;
        updateActionBar();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!draggingUid) return;
      e.preventDefault();
      const { px, py, w, h } = getCanvasCoords(e);
      if (dragStartPx && Math.hypot(px - dragStartPx.px, py - dragStartPx.py) > 6) {
        dragMoved = true;
      }
      moveStickerInScene(activeSceneId, draggingUid, px / w, py / h);
    });

    const endDrag = (e) => {
      if (!draggingUid) return;
      const uid = draggingUid;
      draggingUid = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {}

      const placed = getPlacedStickers(activeSceneId);
      const item = placed.find((s) => s.uid === uid);
      if (item) {
        const def = getStickerById(item.stickerId);
        if (!dragMoved && def) {
          bounceMap.set(uid, 1.0);
          playStickerSound(def.sound);
          speak(def.name + '!', { priority: 'low', cooldownMs: 700 });
          const rect = canvas.getBoundingClientRect();
          spawnDioramaSparkles(item.xRatio * rect.width, item.yRatio * rect.height, 10);
        } else {
          ensureAudio();
          playPopSound(1);
        }
      }
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  // Selected sticker toolbar buttons
  if (btnSmaller) {
    btnSmaller.addEventListener('click', () => {
      if (!selectedUid) return;
      const item = getPlacedStickers(activeSceneId).find((s) => s.uid === selectedUid);
      if (!item) return;
      updatePlacedSticker(activeSceneId, selectedUid, { scale: item.scale - 0.2 });
      bounceMap.set(selectedUid, 0.7);
      ensureAudio();
      playPopSound(0);
    });
  }
  if (btnBigger) {
    btnBigger.addEventListener('click', () => {
      if (!selectedUid) return;
      const item = getPlacedStickers(activeSceneId).find((s) => s.uid === selectedUid);
      if (!item) return;
      updatePlacedSticker(activeSceneId, selectedUid, { scale: item.scale + 0.2 });
      bounceMap.set(selectedUid, 0.7);
      ensureAudio();
      playPopSound(3);
    });
  }
  if (btnFlip) {
    btnFlip.addEventListener('click', () => {
      if (!selectedUid) return;
      const item = getPlacedStickers(activeSceneId).find((s) => s.uid === selectedUid);
      if (!item) return;
      updatePlacedSticker(activeSceneId, selectedUid, { flipX: !item.flipX });
      bounceMap.set(selectedUid, 0.8);
      ensureAudio();
      playPopSound(2);
    });
  }
  if (btnDelete) {
    btnDelete.addEventListener('click', () => {
      if (!selectedUid) return;
      removePlacedSticker(activeSceneId, selectedUid);
      selectedUid = null;
      ensureAudio();
      playPopSound(0);
      updateActionBar();
    });
  }
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      clearStickerScene(activeSceneId);
      selectedUid = null;
      ensureAudio();
      playPopSound(1);
      setHintMessage('Scene cleared! Tap any sticker below to decorate again.');
      updateActionBar();
    });
  }

  function open(preferredSceneId) {
    if (!backdrop) return;
    if (preferredSceneId && DIORAMA_SCENES.some((s) => s.id === preferredSceneId)) {
      activeSceneId = preferredSceneId;
    }
    selectedUid = null;
    clearUnreadStickers();
    if (typeof onSyncStickerBadge === 'function') onSyncStickerBadge();
    renderSceneTabs();
    renderTray();
    updateActionBar();
    setHintMessage('Tap a sticker to place it, drag to move, or tap placed stickers for silly sounds!');
    backdrop.classList.add('open');
    if (typeof onSyncModalState === 'function') onSyncModalState();
    ensureAudio();
    playPopSound(2);
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(drawFrame);
  }

  function close() {
    if (!backdrop) return;
    backdrop.classList.remove('open');
    draggingUid = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (typeof onSyncModalState === 'function') onSyncModalState();
    ensureAudio();
    playPopSound(1);
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (doneBtn) doneBtn.addEventListener('click', close);
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
  }

  function refresh() {
    if (isOpen()) {
      selectedUid = null;
      renderSceneTabs();
      renderTray();
      updateActionBar();
    }
  }

  return { open, close, isOpen, refresh };
}
