#!/usr/bin/env node
// ============================================================
// KIDS CATEGORY & COPPA COMPLIANCE AUDIT + STORE UNIT TESTS
// ============================================================
// Run with: node scripts/kids-compliance-audit.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let checksPassed = 0;

function pass(label) {
  checksPassed += 1;
  console.log(`  ✅ ${label}`);
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function listFiles(relDir, ext = null) {
  const dir = path.join(ROOT, relDir);
  return fs
    .readdirSync(dir)
    .filter((name) => !ext || name.endsWith(ext))
    .sort()
    .map((name) => path.posix.join(relDir, name));
}

// ------------------------------------------------------------
// 1. JAVASCRIPT SYNTAX CHECK (ALL js/*.js + sw.js)
// ------------------------------------------------------------
console.log('\n1. Checking JavaScript syntax...');
const jsFiles = [...listFiles('js', '.js'), 'sw.js'];
for (const rel of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
}
pass(`All ${jsFiles.length} JS modules and sw.js pass node --check`);

// ------------------------------------------------------------
// 2. ZERO THIRD-PARTY URLs, CDNs, ANALYTICS OR AD SDKs
// ------------------------------------------------------------
console.log('\n2. Auditing for third-party URLs, trackers, analytics, and ad SDKs...');
const filesToAudit = [
  'index.html',
  'privacy.html',
  'manifest.json',
  'sw.js',
  ...listFiles('css', '.css'),
  ...listFiles('js', '.js')
];

const FORBIDDEN_PATTERNS = [
  { name: 'External HTTP(S) URL', regex: /https?:\/\/[^\s"'<>)]+/gi },
  { name: 'Google Tag Manager / Analytics', regex: /googletagmanager|google-analytics|gtag\s*\(/gi },
  { name: 'DoubleClick / AdSense / AdMob', regex: /doubleclick|googlesyndication|admob|adsense/gi },
  { name: 'Meta / Analytics Trackers', regex: /\bfbq\s*\(|mixpanel|amplitude|segment\.io|sentry\.io|hotjar/gi },
  { name: 'External CDN Host', regex: /cdn\.jsdelivr|unpkg\.com|cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic/gi }
];

const violations = [];
for (const rel of filesToAudit) {
  const content = readText(rel);
  for (const { name, regex } of FORBIDDEN_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(content)) !== null) {
      // Allow strictly standard inline SVG XML namespace if ever used
      if (m[0] === 'http://www.w3.org/2000/svg') continue;
      violations.push(`${rel}: matched ${name} (${m[0]})`);
    }
  }
}
assert.equal(violations.length, 0, `Forbidden third-party references found:\n${violations.join('\n')}`);
pass(`Zero third-party URLs, CDNs, analytics, or ad SDKs across ${filesToAudit.length} app files`);

// ------------------------------------------------------------
// 3. STRICT ADULT-GATING OF ALL LINKS & COMMERCE IN index.html
// ------------------------------------------------------------
console.log('\n3. Verifying COPPA Adult Gate & zero-padlock toddler HTML boundaries...');
const indexHtml = readText('index.html');
const parentStart = indexHtml.indexOf('id="parentBackdrop"');
assert.ok(parentStart !== -1, 'index.html must contain #parentBackdrop');
const adultGateStart = indexHtml.indexOf('id="adultGateBackdrop"');
assert.ok(adultGateStart > parentStart, '#adultGateBackdrop must appear after #parentBackdrop');

const parentSectionHtml = indexHtml.slice(parentStart, adultGateStart);
const outsideParentHtml = indexHtml.slice(0, parentStart) + indexHtml.slice(adultGateStart);

// Every <a> anchor in index.html must live strictly inside #parentBackdrop
const allAnchors = [...indexHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)];
assert.ok(allAnchors.length >= 1, 'Expected at least 1 adult-gated privacy link in index.html');
for (const m of allAnchors) {
  const idx = m.index;
  assert.ok(
    idx > parentStart && idx < adultGateStart,
    `Anchor tag "${m[0]}" found outside Adult-Gated #parentBackdrop!`
  );
  assert.ok(
    !m[1].startsWith('http://') && !m[1].startsWith('https://'),
    `Anchor href "${m[1]}" must stay local/offline-capable`
  );
}
pass(`All ${allAnchors.length} anchor link(s) in index.html are strictly inside #parentBackdrop`);

// #parentShopCard must live strictly inside #parentBackdrop
assert.ok(parentSectionHtml.includes('id="parentShopCard"'), '#parentShopCard must reside inside #parentBackdrop');
assert.ok(!outsideParentHtml.includes('id="parentShopCard"'), '#parentShopCard must not appear outside #parentBackdrop');
assert.ok(!outsideParentHtml.includes('$'), 'No currency/price signs may appear in toddler-facing HTML outside #parentBackdrop');
pass('Expansion Shelf (#parentShopCard) & pricing are strictly Adult-Gated (zero toddler-facing upsells)');

// Verify privacy.html exists and links back safely
const privacyHtml = readText('privacy.html');
assert.ok(privacyHtml.includes('COPPA'), 'privacy.html must address COPPA compliance');
assert.ok(privacyHtml.includes('localStorage'), 'privacy.html must disclose localStorage usage');
assert.ok(privacyHtml.includes('./index.html'), 'privacy.html must provide local back link to ./index.html');
pass('Standalone privacy.html is complete, offline-ready, and self-contained');

// ------------------------------------------------------------
// 4. MANIFEST & SERVICE WORKER 100% PRECACHE COVERAGE
// ------------------------------------------------------------
console.log('\n4. Checking manifest.json and sw.js offline precache coverage...');
const manifest = JSON.parse(readText('manifest.json'));
assert.equal(manifest.display, 'standalone', 'manifest display must be standalone');
assert.ok(Array.isArray(manifest.categories) && manifest.categories.includes('kids') && manifest.categories.includes('education'), 'manifest categories must include kids & education');
assert.ok(typeof manifest.description === 'string' && manifest.description.length > 20, 'manifest must include description');
for (const icon of manifest.icons || []) {
  const iconDiskPath = path.join(ROOT, icon.src.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(iconDiskPath), `Manifest icon missing on disk: ${icon.src}`);
}
pass('manifest.json passes Kids/PWA metadata & icon checks');

const swSource = readText('sw.js');
const precacheMatch = swSource.match(/const\s+PRECACHE_URLS\s*=\s*\[([\s\S]*?)\];/);
assert.ok(precacheMatch, 'sw.js must define PRECACHE_URLS array');
const precacheEntries = [...precacheMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
const precacheSet = new Set(precacheEntries);

const requiredAssets = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './css/styles.css',
  ...listFiles('js', '.js').map((f) => './' + f),
  ...listFiles('icons', '.png').map((f) => './' + f)
];

for (const asset of requiredAssets) {
  assert.ok(precacheSet.has(asset), `Missing required asset in sw.js PRECACHE_URLS: ${asset}`);
}
for (const entry of precacheEntries) {
  if (entry === './') continue;
  const diskPath = path.join(ROOT, entry.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(diskPath), `PRECACHE_URLS references non-existent file: ${entry}`);
}
pass(`sw.js precaches 100% of ${requiredAssets.length} required offline assets with zero dead paths`);

// ------------------------------------------------------------
// 5. ESM UNIT TESTS FOR js/store.js & SCENES ALIGNMENT
// ------------------------------------------------------------
console.log('\n5. Running js/store.js entitlement, weekend rotation & billing adapter unit tests...');

// Lightweight in-memory localStorage shim for Node ESM tests
const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k),
  clear: () => memStorage.clear()
};

const configMod = await import(pathToFileURL(path.join(ROOT, 'js/config.js')).href);
const storeMod = await import(pathToFileURL(path.join(ROOT, 'js/store.js')).href);

const { SCENES } = configMod;
const {
  FREE_CORE_SCENE_IDS,
  WEEKEND_ROTATION_SCENE_IDS,
  EXPANSION_PACKS,
  getWeekendWorldInfo,
  getOwnedPackIds,
  hasAllAccess,
  isPackOwned,
  isScenePermanentlyOwned,
  isSceneWeekendBonus,
  isSceneUnlocked,
  isFeatureUnlocked,
  registerEntitlementListener,
  registerBillingAdapter,
  getActiveBillingAdapter,
  purchasePack,
  restorePurchases,
  resetPreviewEntitlements
} = storeMod;

// 5a. Verify every SCENES entry is cleanly categorized as either Free Core or Weekend Rotation Expansion
const allSceneIds = SCENES.map((s) => s.id);
assert.deepEqual(FREE_CORE_SCENE_IDS, ['park', 'sunset', 'night', 'snow']);
assert.equal(FREE_CORE_SCENE_IDS.length + WEEKEND_ROTATION_SCENE_IDS.length, allSceneIds.length);
for (const id of allSceneIds) {
  assert.ok(
    FREE_CORE_SCENE_IDS.includes(id) || WEEKEND_ROTATION_SCENE_IDS.includes(id),
    `Scene "${id}" missing from FREE_CORE_SCENE_IDS / WEEKEND_ROTATION_SCENE_IDS`
  );
}
pass(`All ${allSceneIds.length} scenes cleanly partitioned: 4 Forever-Free Core + 5 Expansion Worlds`);

// 5b. Default Free Core state on a weekday (Wednesday Dec 16, 2026)
const wednesday = new Date(2026, 11, 16, 12, 0, 0);
assert.equal(hasAllAccess(), false);
assert.deepEqual(getOwnedPackIds(), []);
for (const id of FREE_CORE_SCENE_IDS) {
  assert.equal(isScenePermanentlyOwned(id), true);
  assert.equal(isSceneUnlocked(id, wednesday), true);
  assert.equal(isSceneWeekendBonus(id, wednesday), false);
}
for (const id of WEEKEND_ROTATION_SCENE_IDS) {
  assert.equal(isScenePermanentlyOwned(id), false);
  assert.equal(isSceneUnlocked(id, wednesday), false);
  assert.equal(isSceneWeekendBonus(id, wednesday), false);
}
assert.equal(isFeatureUnlocked('track_builder'), false);
pass('Default weekday state unlocks exact 4 Forever-Free Core worlds and locks Track Builder');

// 5c. Rotating "Free World of the Weekend" (Fri Dec 11 - Sun Dec 13, 2026)
const friday = new Date(2026, 11, 11, 10, 0, 0);
const saturday = new Date(2026, 11, 12, 14, 0, 0);
const sunday = new Date(2026, 11, 13, 18, 0, 0);
const monday = new Date(2026, 11, 14, 9, 0, 0);

const friInfo = getWeekendWorldInfo(friday);
const satInfo = getWeekendWorldInfo(saturday);
const sunInfo = getWeekendWorldInfo(sunday);
const monInfo = getWeekendWorldInfo(monday);

assert.equal(friInfo.isWeekend, true);
assert.equal(satInfo.isWeekend, true);
assert.equal(sunInfo.isWeekend, true);
assert.equal(monInfo.isWeekend, false);
assert.equal(friInfo.sceneId, satInfo.sceneId, 'Fri & Sat must share the same Weekend World');
assert.equal(satInfo.sceneId, sunInfo.sceneId, 'Sat & Sun must share the same Weekend World');

// Check unlock behavior on Sunday
assert.equal(isSceneWeekendBonus(sunInfo.sceneId, sunday), true);
assert.equal(isSceneUnlocked(sunInfo.sceneId, sunday), true);
for (const id of WEEKEND_ROTATION_SCENE_IDS) {
  if (id !== sunInfo.sceneId) {
    assert.equal(isSceneUnlocked(id, sunday), false);
  }
}

// Check 5 consecutive Sundays cover all 5 expansion worlds
const rotatedSet = new Set();
for (let w = 0; w < 5; w++) {
  const d = new Date(2026, 11, 13 + w * 7, 12, 0, 0);
  rotatedSet.add(getWeekendWorldInfo(d).sceneId);
}
assert.equal(rotatedSet.size, WEEKEND_ROTATION_SCENE_IDS.length, '5 consecutive weeks must rotate through all 5 expansion worlds');
pass(`Weekend rotation verified (Sun Dec 13 = "${sunInfo.sceneId}", full 5-world cycle covered)`);

// 5d. Individual pack purchase, listener callback & localStorage persistence
let listenerCalls = 0;
registerEntitlementListener(() => {
  listenerCalls += 1;
});

const p1 = await purchasePack('pack_track_builder');
assert.equal(p1.ok, true);
assert.equal(isFeatureUnlocked('track_builder'), true);
assert.equal(isPackOwned('pack_track_builder'), true);
assert.equal(isPackOwned('pack_cosmic_dino'), false);
assert.equal(listenerCalls, 1);

const p2 = await purchasePack('pack_cosmic_dino');
assert.equal(p2.ok, true);
assert.equal(isSceneUnlocked('space', wednesday), true);
assert.equal(isSceneUnlocked('jungle', wednesday), true);
assert.equal(isSceneUnlocked('construction', wednesday), false);

// Buying the 3rd individual pack fulfills All-Access automatically
const p3 = await purchasePack('pack_town_heroes');
assert.equal(p3.ok, true);
assert.equal(isPackOwned('pack_all_access'), true);
pass('Individual pack unlocks, listener firing & 3-pack All-Access fulfillment verified');

// 5e. Reset Preview in Web Preview mode + All-Access Forever Bundle purchase
assert.equal(getActiveBillingAdapter().id, 'web_preview');
assert.equal(resetPreviewEntitlements(), true);
assert.deepEqual(getOwnedPackIds(), []);
assert.equal(isFeatureUnlocked('track_builder'), false);

const allRes = await purchasePack('pack_all_access');
assert.equal(allRes.ok, true);
assert.equal(hasAllAccess(), true);
for (const id of allSceneIds) {
  assert.equal(isScenePermanentlyOwned(id), true);
  assert.equal(isSceneUnlocked(id, wednesday), true);
  assert.equal(isSceneWeekendBonus(id, sunday), false);
}
assert.equal(isFeatureUnlocked('track_builder'), true);
pass('Reset Preview & All-Access Forever Bundle unlock all 9 worlds + Track Builder');

// 5f. Pluggable Native Billing Adapter (StoreKit 2 / Google Play Billing)
assert.equal(resetPreviewEntitlements(), true);
let nativePurchaseCalledWith = null;
registerBillingAdapter({
  id: 'mock_storekit2',
  label: 'Mock StoreKit 2',
  isLiveStore: true,
  async purchase(pack) {
    nativePurchaseCalledWith = pack.sku;
    if (pack.id === 'pack_cosmic_dino') {
      return { ok: false, reason: 'user_cancelled' };
    }
    return { ok: true, packId: pack.id };
  },
  async restore() {
    return { ok: true, ownedIds: ['pack_town_heroes'] };
  }
});

const cancelled = await purchasePack('pack_cosmic_dino');
assert.equal(cancelled.ok, false);
assert.equal(nativePurchaseCalledWith, 'com.tucklab.mmt.cosmic_dino');
assert.equal(isPackOwned('pack_cosmic_dino'), false);

const restored = await restorePurchases();
assert.equal(restored.ok, true);
assert.equal(isPackOwned('pack_town_heroes'), true);
assert.equal(isSceneUnlocked('firetown', wednesday), true);

// Reset Preview MUST be blocked in live store mode so real purchases can never be wiped!
assert.equal(resetPreviewEntitlements(), false);
assert.equal(isPackOwned('pack_town_heroes'), true);
pass('Pluggable native billing adapter: purchase, cancellation, restore & live-store wipe guard verified');

console.log(`\n🎉 ALL ${checksPassed} KIDS CATEGORY COMPLIANCE & STORE CHECKS PASSED!\n`);
