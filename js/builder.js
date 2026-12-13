// ============================================================
// TRACK BUILDER WORKSHOP (DRAG/TAP COURSE EDITOR + 3 SAVED TRACKS)
// ============================================================

import { BUILDER_PIECES, SCENES } from './config.js';
import {
  CUSTOM_TRACK_SLOTS,
  BUILDER_BAY_COUNT,
  getActiveProfile,
  saveProfilesNow
} from './profiles.js';
import { state, truck, getCurrentScene } from './state.js';
import { ensureAudio, playPopSound, playChimeSound, playGiftOpenSound } from './audio.js';
import { edu, getPossessiveName, speak } from './edu.js';
import { createLearningToyForMode } from './learning-toys.js';

// Active working draft (in-memory, savable into 3 slots per kid profile!)
let draftItems = [
  { uid: 'init_0', type: 'ramp', bay: 0 },
  { uid: 'init_2', type: 'bricktower', bay: 2 },
  { uid: 'init_4', type: 'trampoline', bay: 4 },
  { uid: 'init_6', type: 'gift', bay: 6 }
];
let draftSceneIndex = 0;

export function getBuilderPieceDef(typeId) {
  return BUILDER_PIECES.find((p) => p.id === typeId) || BUILDER_PIECES[0];
}

export function getDraftItems() {
  return draftItems.slice().sort((a, b) => a.bay - b.bay);
}

export function getSavedTracks() {
  const profile = getActiveProfile();
  if (!profile.customTracks || !Array.isArray(profile.customTracks)) {
    profile.customTracks = Array.from({ length: CUSTOM_TRACK_SLOTS }, () => null);
  }
  return profile.customTracks;
}

export function addPieceToDraft(typeId, preferredBay = null) {
  if (!BUILDER_PIECES.some((p) => p.id === typeId)) return null;

  let targetBay = preferredBay;
  if (!Number.isInteger(targetBay) || targetBay < 0 || targetBay >= BUILDER_BAY_COUNT) {
    // Pick first open bay 0..7
    const occupied = new Set(draftItems.map((it) => it.bay));
    targetBay = -1;
    for (let b = 0; b < BUILDER_BAY_COUNT; b++) {
      if (!occupied.has(b)) {
        targetBay = b;
        break;
      }
    }
    if (targetBay === -1) return null; // all 8 bays full
  } else {
    // Replace existing piece in that specific bay
    draftItems = draftItems.filter((it) => it.bay !== targetBay);
  }

  const item = {
    uid: 'bp_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
    type: typeId,
    bay: targetBay
  };
  draftItems.push(item);
  return item;
}

export function moveDraftPiece(uid, targetBay) {
  if (!Number.isInteger(targetBay) || targetBay < 0 || targetBay >= BUILDER_BAY_COUNT) return false;
  const piece = draftItems.find((it) => it.uid === uid);
  if (!piece) return false;
  if (piece.bay === targetBay) return true;

  const existing = draftItems.find((it) => it.bay === targetBay);
  const oldBay = piece.bay;
  piece.bay = targetBay;
  if (existing) {
    existing.bay = oldBay; // smooth swap!
  }
  return true;
}

export function removeDraftPiece(uid) {
  const idx = draftItems.findIndex((it) => it.uid === uid);
  if (idx === -1) return false;
  draftItems.splice(idx, 1);
  return true;
}

export function clearDraftTrack() {
  draftItems = [];
}

export function randomizeDraftTrack() {
  draftItems = [];
  const pool = BUILDER_PIECES.map((p) => p.id);
  const count = 5 + Math.floor(Math.random() * 3); // 5..7 pieces
  for (let i = 0; i < count; i++) {
    const type = pool[Math.floor(Math.random() * pool.length)];
    addPieceToDraft(type, i);
  }
  return getDraftItems();
}

export function saveDraftToSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= CUSTOM_TRACK_SLOTS) return false;
  if (draftItems.length === 0) return false;
  const tracks = getSavedTracks();
  tracks[slotIdx] = {
    name: 'Track #' + (slotIdx + 1),
    sceneIndex: state.sceneIndex || 0,
    items: getDraftItems().map((it) => ({ uid: it.uid, type: it.type, bay: it.bay }))
  };
  saveProfilesNow();
  return true;
}

export function loadTrackFromSlot(slotIdx) {
  if (slotIdx < 0 || slotIdx >= CUSTOM_TRACK_SLOTS) return false;
  const tracks = getSavedTracks();
  const snap = tracks[slotIdx];
  if (!snap || !Array.isArray(snap.items)) return false;
  draftItems = snap.items.map((it) => ({ uid: it.uid, type: it.type, bay: it.bay }));
  draftSceneIndex = Number.isInteger(snap.sceneIndex) ? snap.sceneIndex : 0;
  return true;
}

/**
 * Spawns the child's custom track layout cleanly ahead of the truck followed by a celebratory Finish Arch!
 */
export function launchCustomTrack(spawnObstacleFn) {
  const ordered = getDraftItems();
  if (ordered.length === 0) {
    randomizeDraftTrack();
  }
  const finalItems = getDraftItems();

  // Clear existing obstacles ahead so the child's exact custom track plays cleanly!
  const clearCutoff = truck.x + 120;
  state.obstacles = state.obstacles.filter((o) => o.x <= clearCutoff);

  let cursorX = truck.x + 240;
  finalItems.forEach((it) => {
    if (it.type === 'bridge') {
      // Spawn a fun zero-fail Shape Bridge right in the custom track!
      const prevMode = edu.learningMode;
      edu.learningMode = 'shapes';
      const br = createLearningToyForMode(cursorX);
      edu.learningMode = prevMode;
      if (br) state.obstacles.push(br);
    } else if (typeof spawnObstacleFn === 'function') {
      spawnObstacleFn(cursorX, it.type);
    }
    cursorX += 260;
  });

  // Celebratory Checkered Finish Arch at the end of the custom track!
  if (typeof spawnObstacleFn === 'function') {
    spawnObstacleFn(cursorX + 40, 'customfinish');
  }
  state.nextSpawnX = cursorX + 360;

  // Give a fun rolling start!
  truck.vx = Math.max(truck.vx, 220);
  truck.happyTimer = 1.2;
  return finalItems.length;
}

// ------------------------------------------------------------
// INTERACTIVE TRACK BUILDER WORKSHOP MODAL CONTROLLER
// ------------------------------------------------------------
export function createTrackBuilderController({ onSyncModalState, onDriveCustomTrack }) {
  const backdrop = document.getElementById('builderBackdrop');
  const closeBtn = document.getElementById('builderClose');
  const titleEl = document.getElementById('builderTitle');
  const slotsRow = document.getElementById('builderSlotsRow');
  const canvas = document.getElementById('builderCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const paletteEl = document.getElementById('builderPalette');
  const hintEl = document.getElementById('builderHintLine');
  const randomBtn = document.getElementById('builderRandomBtn');
  const removeBtn = document.getElementById('builderRemoveBtn');
  const clearBtn = document.getElementById('builderClearBtn');
  const driveBtn = document.getElementById('builderDriveBtn');

  let selectedBay = 0;
  let draggingUid = null;
  let dragPointerX = 0;
  let dragPointerY = 0;
  let rafId = null;

  function isOpen() {
    return Boolean(backdrop && backdrop.classList.contains('open'));
  }

  function setHint(msg) {
    if (hintEl) hintEl.textContent = msg;
  }

  function getBayGeometry(w, h) {
    const padL = 42;
    const padR = 42;
    const usableW = Math.max(120, w - padL - padR);
    const bayW = usableW / BUILDER_BAY_COUNT;
    const groundY = h * 0.72;
    return { padL, padR, usableW, bayW, groundY };
  }

  function updateToolbarState() {
    const hasPieceInSelected = draftItems.some((it) => it.bay === selectedBay);
    if (removeBtn) removeBtn.disabled = !hasPieceInSelected;
    if (clearBtn) clearBtn.disabled = draftItems.length === 0;
    if (driveBtn) {
      driveBtn.textContent =
        draftItems.length > 0
          ? 'Drive My Track! (' + draftItems.length + ') 🏁'
          : 'Drive Surprise Track! 🏁';
    }
  }

  function renderSlotsUI() {
    if (!slotsRow) return;
    const tracks = getSavedTracks();
    slotsRow.innerHTML = '';

    for (let i = 0; i < CUSTOM_TRACK_SLOTS; i++) {
      const snap = tracks[i];
      const card = document.createElement('div');
      card.className = 'saved-slot-card' + (snap ? ' filled' : '');

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'saved-slot-load';

      if (snap) {
        const icon = getBuilderPieceDef(snap.items[0] && snap.items[0].type).icon;
        loadBtn.textContent = icon + ' Track #' + (i + 1) + ' (' + snap.items.length + ')';
        loadBtn.title = 'Load Saved Track #' + (i + 1);
        loadBtn.addEventListener('click', () => {
          ensureAudio();
          if (loadTrackFromSlot(i)) {
            playChimeSound();
            setHint('Loaded Track #' + (i + 1) + '! Tap pieces or drag to customize.');
            updateToolbarState();
          }
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'saved-slot-save';
        saveBtn.textContent = '💾';
        saveBtn.title = 'Save Current Track to Slot #' + (i + 1);
        saveBtn.setAttribute('aria-label', 'Save Track to Slot ' + (i + 1));
        saveBtn.addEventListener('click', () => {
          ensureAudio();
          if (saveDraftToSlot(i)) {
            playPopSound(3);
            setHint('Saved your custom track to Slot #' + (i + 1) + '!');
            renderSlotsUI();
          }
        });

        card.appendChild(loadBtn);
        card.appendChild(saveBtn);
      } else {
        loadBtn.textContent = '➕ Save #' + (i + 1);
        loadBtn.title = 'Save Current Track to Slot #' + (i + 1);
        loadBtn.addEventListener('click', () => {
          ensureAudio();
          if (saveDraftToSlot(i)) {
            playChimeSound();
            setHint('Saved your custom track to Slot #' + (i + 1) + '!');
            renderSlotsUI();
          } else {
            playPopSound(0);
            setHint('Add at least 1 track piece before saving!');
          }
        });
        card.appendChild(loadBtn);
      }

      slotsRow.appendChild(card);
    }
  }

  function renderPaletteUI() {
    if (!paletteEl) return;
    paletteEl.innerHTML = '';
    BUILDER_PIECES.forEach((piece) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'builder-piece-btn';
      btn.dataset.piece = piece.id;
      btn.innerHTML =
        '<span class="builder-piece-icon">' +
        piece.icon +
        '</span><span class="builder-piece-label">' +
        piece.label +
        '</span>';
      btn.setAttribute('aria-label', 'Add ' + piece.label);
      btn.addEventListener('click', () => {
        ensureAudio();
        const occupied = draftItems.some((it) => it.bay === selectedBay);
        const target = occupied ? null : selectedBay;
        const placed = addPieceToDraft(piece.id, target);
        if (placed) {
          selectedBay = placed.bay;
          playPopSound(2);
          setHint('Placed ' + piece.label + ' in Bay ' + (placed.bay + 1) + '! Drag left or right to move.');
        } else {
          // If all 8 bays full, replace currently selected bay cleanly!
          const replaced = addPieceToDraft(piece.id, selectedBay);
          if (replaced) {
            playPopSound(2);
            setHint('Swapped Bay ' + (selectedBay + 1) + ' to ' + piece.label + '!');
          }
        }
        updateToolbarState();
      });
      paletteEl.appendChild(btn);
    });
  }

  function drawBuilderFrame() {
    if (!isOpen() || !canvas || !ctx) {
      rafId = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.floor(rect.width * dpr);
      const th = Math.floor(rect.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      const sc = getCurrentScene();
      const { padL, bayW, groundY } = getBayGeometry(w, h);

      // Themed sky & dirt track matching active world!
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, sc.skyTop);
      sky.addColorStop(1, sc.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = sc.groundTop;
      ctx.fillRect(0, groundY, w, 10);
      ctx.fillStyle = sc.dirtMain;
      ctx.fillRect(0, groundY + 10, w, h - groundY - 10);

      // Start truck badge on left & Finish flag on right
      ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚚', 22, groundY - 16);
      ctx.fillText('🏁', w - 21, groundY - 18);

      // Draw 8 buildable bays cleanly!
      for (let b = 0; b < BUILDER_BAY_COUNT; b++) {
        const bx = padL + b * bayW;
        const cx = bx + bayW * 0.5;
        const isSel = b === selectedBay;
        const item = draftItems.find((it) => it.bay === b);

        ctx.save();
        ctx.fillStyle = isSel ? 'rgba(254, 240, 138, 0.36)' : 'rgba(15, 23, 42, 0.2)';
        ctx.strokeStyle = isSel ? '#fef08a' : 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = isSel ? 3 : 1.5;
        ctx.setLineDash(item ? [] : [4, 3]);
        ctx.beginPath();
        ctx.roundRect(bx + 3, groundY - 58, bayW - 6, 54, 10);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        // Bay number below road edge
        ctx.fillStyle = isSel ? '#fef08a' : 'rgba(255, 255, 255, 0.85)';
        ctx.font = '900 10.5px ui-rounded, system-ui, sans-serif';
        ctx.fillText(String(b + 1), cx, groundY + 22);

        if (item && item.uid !== draggingUid) {
          const def = getBuilderPieceDef(item.type);
          ctx.fillStyle = def.color;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, groundY - 31, Math.min(20, bayW * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = Math.min(22, Math.round(bayW * 0.5)) + 'px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
          ctx.fillText(def.icon, cx, groundY - 30);
        }
        ctx.restore();
      }

      // Draw lifted piece currently being dragged!
      if (draggingUid) {
        const dragged = draftItems.find((it) => it.uid === draggingUid);
        if (dragged) {
          const def = getBuilderPieceDef(dragged.type);
          ctx.save();
          ctx.fillStyle = def.color;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(dragPointerX, dragPointerY, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.shadowColor = 'transparent';
          ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
          ctx.fillText(def.icon, dragPointerX, dragPointerY + 1);
          ctx.restore();
        }
      }
    }

    rafId = requestAnimationFrame(drawBuilderFrame);
  }

  if (canvas) {
    const getBayFromEvent = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const { padL, bayW } = getBayGeometry(rect.width, rect.height);
      const rawBay = Math.floor((px - padL) / bayW);
      const bay = Math.max(0, Math.min(BUILDER_BAY_COUNT - 1, rawBay));
      return { px, py, bay };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const { px, py, bay } = getBayFromEvent(e);
      selectedBay = bay;
      const item = draftItems.find((it) => it.bay === bay);
      if (item) {
        draggingUid = item.uid;
        dragPointerX = px;
        dragPointerY = py;
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      ensureAudio();
      playPopSound(1);
      updateToolbarState();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!draggingUid) return;
      e.preventDefault();
      const { px, py, bay } = getBayFromEvent(e);
      dragPointerX = px;
      dragPointerY = py;
      selectedBay = bay;
    });

    const endDrag = (e) => {
      if (!draggingUid) return;
      const { bay } = getBayFromEvent(e);
      const uid = draggingUid;
      draggingUid = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {}
      moveDraftPiece(uid, bay);
      selectedBay = bay;
      ensureAudio();
      playPopSound(2);
      updateToolbarState();
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      ensureAudio();
      randomizeDraftTrack();
      playGiftOpenSound();
      setHint('🎲 Built a surprise track! Tap Drive My Track to zoom!');
      updateToolbarState();
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      const item = draftItems.find((it) => it.bay === selectedBay);
      if (!item) return;
      ensureAudio();
      removeDraftPiece(item.uid);
      playPopSound(0);
      updateToolbarState();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      ensureAudio();
      clearDraftTrack();
      playPopSound(0);
      setHint('Track cleared! Tap any toy piece below to build your course.');
      updateToolbarState();
    });
  }

  function open() {
    if (!backdrop) return;
    if (titleEl) {
      titleEl.textContent = '🛠️ ' + getPossessiveName(edu.childName) + ' Track Builder';
    }
    renderSlotsUI();
    renderPaletteUI();
    updateToolbarState();
    setHint('Tap a piece below to add it, or drag pieces between bays 1–8!');
    backdrop.classList.add('open');
    if (typeof onSyncModalState === 'function') onSyncModalState();
    ensureAudio();
    playPopSound(2);
    if (!rafId) rafId = requestAnimationFrame(drawBuilderFrame);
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
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
  }

  if (driveBtn) {
    driveBtn.addEventListener('click', () => {
      close();
      if (typeof onDriveCustomTrack === 'function') {
        onDriveCustomTrack();
      }
    });
  }

  function refresh() {
    if (isOpen()) {
      renderSlotsUI();
      updateToolbarState();
    }
  }

  return { open, close, isOpen, refresh };
}
