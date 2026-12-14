# Max's Monster Trucks — Launch Roadmap & Project Tracker

**Live Alpha PWA:** https://tucklab.github.io/max-monster-trucks/  
**Privacy Policy:** https://tucklab.github.io/max-monster-trucks/privacy.html  
**Compliance Audit Command:** `node scripts/kids-compliance-audit.mjs`

---

## Current Status

| Field | Status |
| :--- | :--- |
| **Core Build (Blocks 1–7)** | ✅ Complete & pushed to `main` |
| **Active Phase** | **Phase 1 → Phase 2 (Alpha Readiness & Friends/Family Playtest)** |
| **Distribution Strategy** | Web PWA-first for Alpha validation → Capacitor wrapper for iOS App Store (Kids Category) & Google Play (Families) |
| **Metrics Policy** | Zero in-app child telemetry (COPPA / Kids Category strict). First-party Store analytics + cookieless parent landing page + adult-gated copy-diagnostics helper |

---

## Completed Build Foundation (Blocks 1–7)

- [x] **Block 1 (`16da526`):** Foundation polish — pre-reader speech, delayed hint, live garage preview, visual world picker, reverse control, mobile layout fixes
- [x] **Block 2 (`a3fbdbf`):** Parent Peace-of-Mind Suite — COPPA Adult Gate, Calm Mode, Hide Score, Sleepy Truck Bedtime Timer, Welcome Card, Age Presets, Privacy Promise
- [x] **Block 3 (`1ca9cb4`):** Embodied Early-Learning Engine — Cargo Crane, Shape Bridge, Phonics Mystery Crate, Pattern Barrels, Warm Voice Queue, Quiet/Restaurant Mode, Weekly Learning Snapshot
- [x] **Block 4 (`86fd4e7`):** Up to 4 Sibling Profiles, Play-Earned Rewards, Interactive 4-Diorama Sticker Book, play-earned Garage Surprises
- [x] **Block 5 (`a03968e`):** Optional Beat-Your-Own-Ghost 60s Stunt Track, Pass-and-Play Sibling Turns, Parent + Toddler Co-Op Mode
- [x] **Block 6 (`7c71e30`):** 3 New Interactive Worlds (Construction Zone, Fire & Rescue Town, Farm & Harvest), Dump Bed topper, 8-Bay Track Builder Workshop
- [x] **Block 7 (`2f42605`):** Ethical Monetization Architecture (`js/store.js`), Zero-Padlock Toddler UX, Rotating Free World of the Weekend, Standalone `privacy.html`, automated Kids Category compliance audit

---

## Post-Build Launch Phases

### Phase 1: Alpha Readiness & Guardrails *(Active)*
*Exit Gate: CI green, tracking live, diagnostics helper verified, and 1 iPhone + 1 Android manual smoke check passed.*
- [x] Check in living `ROADMAP.md`, `README.md`, and `docs/PLAYTEST_GUIDE.md`
- [x] Add automated GitHub Actions compliance workflow (`.github/workflows/compliance.yml`)
- [x] Add zero-tracking Adult-Gated **Copy Tester Diagnostics** helper inside Parent Settings
- [x] Set up GitHub Milestones, Labels, and Starter Issues on `TuckLab/max-monster-trucks`
- [ ] Run manual real-device smoke test on physical iPhone (Safari + Add to Home Screen) and Android phone (Chrome + Install PWA + Airplane Mode)

### Phase 2: Friends & Family Alpha Playtest *(Next)*
*Exit Gate: 5–10 families tested across ages 2–6; ≥80% parent guilt-free trust score; all observations logged as GitHub Issues.*
- [ ] Share live PWA link + `docs/PLAYTEST_GUIDE.md` with 5–10 families (ages 2–3, 3–5, and 5–7)
- [ ] Run at least 3 silent over-the-shoulder observation sessions (no parent coaching for first 3 minutes)
- [ ] Validate iOS silent-switch audio, `speechSynthesis` clarity, Adult Gate strength vs. 4–6 year olds, and Sleepy Timer wind-down effectiveness
- [ ] Collect willingness-to-pay feedback on the \$1.99 / \$2.99 / \$9.99 Expansion Shelf

### Phase 3: Real-Device Polish & Parent Landing Page
*Exit Gate: All P0/P1 real-device playtest issues fixed; parent-facing landing page & visual assets ready.*
- [ ] Fix all P0/P1 real-hardware bugs (audio/voice fallbacks, safe-area/notch spacing, hitbox/touch tuning)
- [ ] Tune pacing for Calm Mode, Sleepy Truck Timer, and Learning Toys based on real child attention spans
- [ ] Publish a dedicated parent-facing landing page (with screenshots, 15s gameplay preview, install guide, and cookieless visit stats — strictly separate from the child's gameplay view)

### Phase 4: Native Packaging & Store Billing (Capacitor)
*Exit Gate: Native iOS & Android builds running with live sandbox StoreKit 2 / Google Play Billing + Restore Purchases.*
- [ ] Register Apple Developer Account (\$99/yr) & Google Play Console (\$25 one-time) + custom support email (`support@...`)
- [ ] Wrap web app in **Capacitor** (keeping this HTML/CSS/JS codebase as the single source of truth)
- [ ] Wire Capacitor IAP plugin into `js/store.js` (`registerBillingAdapter` / `window.Capacitor.Plugins.InAppPurchase`) for all 4 SKUs + Family Sharing + Restore Purchases
- [ ] Verify sandbox purchases, cancellations, offline entitlement persistence, and Restore Purchases on physical iOS & Android devices

### Phase 5: Closed Beta & Store Compliance Review
*Exit Gate: Pass Apple App Store Kids Category & Google Play Families Policy review with zero rejections.*
- [ ] Run **TestFlight (iOS)** and **Google Play Closed Testing** (minimum 12 testers × 14 continuous days for Google Play personal accounts)
- [ ] Produce App Store / Play Store screenshots, 15–30s App Preview video, and Kids Category reviewer notes
- [ ] Complete Apple App Privacy ("Data Not Collected"), Google Play Data Safety ("No data collected or shared"), and Age Rating (4+ / Everyone) declarations
- [ ] Submit for production Store Review

### Phase 6: Public Launch & Calm Growth Cadence
*Exit Gate: Live on App Store + Google Play; weekly first-party store metrics cadence established.*
- [ ] Public launch + organic parent/community sharing (emphasizing zero ads, zero subscriptions, Calm Mode, and Sleepy Timer)
- [ ] Weekly review of first-party App Store Connect & Google Play Console metrics (installs, crash-free rate, pack conversion, refund rate, reviews)
- [ ] Quarterly calm content drops (e.g., Ocean Submarine world, bilingual voice pack) — included free for All-Access Forever owners

---

## Key Architectural Decisions Log

| Date | Decision | Rationale |
| :--- | :--- | :--- |
| 2026-12-13 | **Web PWA-first for Alpha → Capacitor for iOS & Android Stores** | Testing on the live GitHub Pages PWA costs \$0 and allows instant 60-second bug fixes during family playtesting before paying Apple/Google fees or waiting on 24–48h store reviews. Once validated, Capacitor wraps the exact same codebase to unlock 1-tap StoreKit 2 / Google Play Billing, Family Sharing, and Kids Category organic search. |
| 2026-12-13 | **Repo `ROADMAP.md` + GitHub Milestones/Issues + Actions CI** | Keeps product state versioned alongside the code so nothing is lost between sessions. GitHub Milestones provide visual progress bars and clean issue triage for real-device bugs, while CI enforces the 13-point Kids Category compliance audit on every commit. |
| 2026-12-13 | **Zero-Tracking Adult-Gated Copy Diagnostics + Playtest Guide** | Preserves 100% zero-third-party-URL / zero-telemetry compliance for COPPA & Apple Kids Category while still giving parents a 1-tap way to share device/viewport/settings context (zero child PII) via text or email during Alpha. |

---

## Playtest Findings Log

*(Log key themes here after each playtest wave and link corresponding GitHub Issues.)*

| Date | Family / Device | Child Age | Highlights / Friction | Issue Link |
| :--- | :--- | :--- | :--- | :--- |
| _TBD_ | _e.g. iPhone 15 Safari PWA_ | _3 yrs_ | _First Alpha session pending_ | — |
