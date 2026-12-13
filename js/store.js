// ============================================================
// ETHICAL ENTITLEMENTS, EXPANSION CATALOG & PLUGGABLE BILLING
// ============================================================
// Design invariants:
// - Forever-Free Core: 4 full worlds, base Garage, Name Personalization,
//   all 6 Learning Modes, Calm Mode, Sleepy Timer, 4 Sibling Profiles, Sticker Book.
// - Rotating "Free World of the Weekend" (Fri-Sun) previews expansion worlds!
// - Zero subscriptions, zero ads, zero locked padlocks in toddler-facing UI.
// - Expansion Shelf lives STRICTLY behind the COPPA-grade Adult Gate.

const STORAGE_ENTITLEMENTS_KEY = 'mmt_entitlements_v1';

export const FREE_CORE_SCENE_IDS = ['park', 'sunset', 'night', 'snow'];
export const WEEKEND_ROTATION_SCENE_IDS = ['space', 'jungle', 'construction', 'firetown', 'farm'];

export const EXPANSION_PACKS = [
  {
    id: 'pack_cosmic_dino',
    sku: 'com.tucklab.mmt.cosmic_dino',
    icon: '🪐🦖',
    title: 'Space & Dino Pack',
    priceDisplay: '$1.99',
    desc: 'Unlocks Space Moon (low gravity & UFOs) + Dino Jungle (waterfalls & dinos)',
    scenes: ['space', 'jungle'],
    features: [],
    unlocksAll: false,
    bestValue: false
  },
  {
    id: 'pack_town_heroes',
    sku: 'com.tucklab.mmt.town_heroes',
    icon: '🏗️🚒🚜',
    title: 'Town & Farm Heroes Pack',
    priceDisplay: '$2.99',
    desc: 'Unlocks Construction Zone, Fire & Rescue Town, and Farm & Harvest worlds',
    scenes: ['construction', 'firetown', 'farm'],
    features: [],
    unlocksAll: false,
    bestValue: false
  },
  {
    id: 'pack_track_builder',
    sku: 'com.tucklab.mmt.track_builder',
    icon: '🛠️',
    title: 'Track Builder Workshop',
    priceDisplay: '$2.99',
    desc: 'Drag-and-drop course editor with 3 saved custom tracks per kid & Drive My Track',
    scenes: [],
    features: ['track_builder'],
    unlocksAll: false,
    bestValue: false
  },
  {
    id: 'pack_all_access',
    sku: 'com.tucklab.mmt.all_access_forever',
    icon: '👑',
    title: 'All-Access Forever Bundle',
    priceDisplay: '$9.99',
    desc: 'Every world, Track Builder & all future packs forever. One-time purchase · Family Sharing · Zero subscriptions!',
    scenes: ['space', 'jungle', 'construction', 'firetown', 'farm'],
    features: ['track_builder'],
    unlocksAll: true,
    bestValue: true
  }
];

function loadEntitlements() {
  try {
    const raw = localStorage.getItem(STORAGE_ENTITLEMENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.ownedIds)) {
        const validIds = new Set(EXPANSION_PACKS.map((p) => p.id));
        return {
          ownedIds: Array.from(new Set(parsed.ownedIds.filter((id) => validIds.has(id)))),
          updatedAt: parsed.updatedAt || null
        };
      }
    }
  } catch (e) {}
  return { ownedIds: [], updatedAt: null };
}

let entitlements = loadEntitlements();
const listeners = [];

function persistEntitlements() {
  try {
    localStorage.setItem(STORAGE_ENTITLEMENTS_KEY, JSON.stringify(entitlements));
  } catch (e) {}
}

function notifyEntitlementsChanged() {
  listeners.forEach((fn) => {
    try {
      fn(getOwnedPackIds());
    } catch (e) {}
  });
}

export function registerEntitlementListener(fn) {
  if (typeof fn === 'function' && !listeners.includes(fn)) {
    listeners.push(fn);
  }
}

// ------------------------------------------------------------
// ROTATING "FREE WORLD OF THE WEEKEND" (FRI-SUN)
// ------------------------------------------------------------
export function getWeekendWorldInfo(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const day = d.getDay(); // 0=Sun, 5=Fri, 6=Sat
  const isWeekend = day === 5 || day === 6 || day === 0;
  // Anchor rotation by ISO-like week number so Fri/Sat/Sun all feature the SAME world!
  const localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysSinceMonday = (day + 6) % 7;
  const mondayMs = localMidnight.getTime() - daysSinceMonday * 86400000;
  const weekNum = Math.max(0, Math.floor(mondayMs / (7 * 86400000)));
  const sceneId = WEEKEND_ROTATION_SCENE_IDS[weekNum % WEEKEND_ROTATION_SCENE_IDS.length];
  return {
    sceneId,
    isWeekend,
    weekNum
  };
}

// ------------------------------------------------------------
// ENTITLEMENT QUERIES (USED BY WORLD PICKER, HUD & PARENT SHOP)
// ------------------------------------------------------------
export function getOwnedPackIds() {
  return entitlements.ownedIds.slice();
}

export function hasAllAccess() {
  return entitlements.ownedIds.includes('pack_all_access');
}

export function isPackOwned(packId) {
  if (hasAllAccess()) return true;
  if (entitlements.ownedIds.includes(packId)) return true;
  // If all individual packs are owned, treat All-Access as fulfilled cleanly
  if (packId === 'pack_all_access') {
    const individualIds = EXPANSION_PACKS.filter((p) => !p.unlocksAll).map((p) => p.id);
    return individualIds.every((id) => entitlements.ownedIds.includes(id));
  }
  return false;
}

export function isScenePermanentlyOwned(sceneId) {
  if (FREE_CORE_SCENE_IDS.includes(sceneId)) return true;
  if (hasAllAccess()) return true;
  return EXPANSION_PACKS.some((p) => entitlements.ownedIds.includes(p.id) && p.scenes.includes(sceneId));
}

export function isSceneWeekendBonus(sceneId, date = new Date()) {
  if (isScenePermanentlyOwned(sceneId)) return false;
  const wk = getWeekendWorldInfo(date);
  return wk.isWeekend && wk.sceneId === sceneId;
}

export function isSceneUnlocked(sceneId, date = new Date()) {
  if (isScenePermanentlyOwned(sceneId)) return true;
  return isSceneWeekendBonus(sceneId, date);
}

export function isFeatureUnlocked(featureId) {
  if (hasAllAccess()) return true;
  return EXPANSION_PACKS.some((p) => entitlements.ownedIds.includes(p.id) && p.features.includes(featureId));
}

// ------------------------------------------------------------
// PLUGGABLE BILLING ADAPTER (WEB PREVIEW / STOREKIT 2 / PLAY BILLING)
// ------------------------------------------------------------
const webPreviewAdapter = {
  id: 'web_preview',
  label: 'Web PWA Preview (Local Unlock)',
  isLiveStore: false,
  async purchase(pack) {
    return { ok: true, packId: pack.id, mode: 'web_preview' };
  },
  async restore() {
    return { ok: true, ownedIds: getOwnedPackIds(), mode: 'web_preview' };
  }
};

function detectNativeAdapter() {
  try {
    if (typeof window === 'undefined') return null;
    if (window.MMTNativeBilling && typeof window.MMTNativeBilling.purchase === 'function') {
      return window.MMTNativeBilling;
    }
    const capIap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppPurchase;
    if (capIap && typeof capIap.purchase === 'function') {
      return {
        id: 'capacitor_iap',
        label: 'App Store / Google Play Billing',
        isLiveStore: true,
        async purchase(pack) {
          const res = await capIap.purchase({ productId: pack.sku });
          return { ok: Boolean(res && res.verified), packId: pack.id, receipt: res && res.receipt };
        },
        async restore() {
          const res = await capIap.restorePurchases();
          const skus = Array.isArray(res && res.productIds) ? res.productIds : [];
          const ownedIds = EXPANSION_PACKS.filter((p) => skus.includes(p.sku)).map((p) => p.id);
          return { ok: true, ownedIds };
        }
      };
    }
  } catch (e) {}
  return null;
}

let activeBillingAdapter = detectNativeAdapter() || webPreviewAdapter;

export function registerBillingAdapter(adapter) {
  if (adapter && typeof adapter.purchase === 'function' && typeof adapter.restore === 'function') {
    activeBillingAdapter = adapter;
    return true;
  }
  return false;
}

export function getActiveBillingAdapter() {
  return activeBillingAdapter;
}

export async function purchasePack(packId) {
  const pack = EXPANSION_PACKS.find((p) => p.id === packId);
  if (!pack) return { ok: false, reason: 'unknown_pack' };
  if (isPackOwned(packId)) return { ok: true, packId, alreadyOwned: true };

  try {
    const res = await activeBillingAdapter.purchase(pack);
    if (res && res.ok) {
      if (!entitlements.ownedIds.includes(pack.id)) {
        entitlements.ownedIds.push(pack.id);
      }
      entitlements.updatedAt = new Date().toISOString();
      persistEntitlements();
      notifyEntitlementsChanged();
      return { ok: true, packId: pack.id, mode: activeBillingAdapter.id };
    }
    return { ok: false, reason: (res && res.reason) || 'cancelled' };
  } catch (err) {
    return { ok: false, reason: 'billing_error', error: String(err) };
  }
}

export async function restorePurchases() {
  try {
    const res = await activeBillingAdapter.restore();
    if (res && res.ok && Array.isArray(res.ownedIds)) {
      const validIds = new Set(EXPANSION_PACKS.map((p) => p.id));
      const merged = new Set(entitlements.ownedIds);
      res.ownedIds.forEach((id) => {
        if (validIds.has(id)) merged.add(id);
      });
      entitlements.ownedIds = Array.from(merged);
      entitlements.updatedAt = new Date().toISOString();
      persistEntitlements();
      notifyEntitlementsChanged();
      return { ok: true, ownedIds: getOwnedPackIds(), count: entitlements.ownedIds.length };
    }
    return { ok: false, ownedIds: getOwnedPackIds() };
  } catch (err) {
    return { ok: false, reason: 'restore_error', error: String(err) };
  }
}

export function resetPreviewEntitlements() {
  // Strictly disabled in live native stores so real purchases can never be wiped locally!
  if (activeBillingAdapter && activeBillingAdapter.isLiveStore) return false;
  entitlements = { ownedIds: [], updatedAt: null };
  persistEntitlements();
  notifyEntitlementsChanged();
  return true;
}
