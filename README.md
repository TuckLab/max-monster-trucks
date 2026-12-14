# Max's Monster Trucks

**Play live now:** https://tucklab.github.io/max-monster-trucks/  
**Parent Privacy Policy:** https://tucklab.github.io/max-monster-trucks/privacy.html  
**Launch Roadmap:** [`ROADMAP.md`](./ROADMAP.md) · **Tester Guide:** [`docs/PLAYTEST_GUIDE.md`](./docs/PLAYTEST_GUIDE.md)

A child-safe, 100% ad-free, offline-capable Progressive Web App (PWA) monster truck sandbox and Montessori-inspired early-learning play studio designed for toddlers and preschoolers (ages 2–7).

---

## Built for Toddlers & Peace-of-Mind Parents

- **Zero Ads · Zero Tracking · 100% On-Device:** Zero third-party scripts, zero analytics SDKs, zero external network calls during play. All profiles, custom trucks, stickers, and settings stay strictly in on-device `localStorage`.
- **Parent Peace-of-Mind Suite (Behind a COPPA-Grade Adult Gate):**
  - **Calm / Gentle Mode** (no screen shake, softer visuals/audio) & **Quiet / Restaurant Mode** (ultra-soft chimes only, voice off).
  - **Sleepy Truck Bedtime Timer** (5 / 10 / 15 / 20 min) that fades the sky to dusk and peacefully tucks the truck into sleep.
  - **Age Presets** (2–3 Toddler, 3–5 Preschool, 5–7 Big Kid) & **Hide Score Counter** for pure toybox play.
- **Embodied Zero-Fail Early Learning (6 Modes):** Colors, Counting, ABCs & Phonics, Shapes, Patterns, and Name Spelling — with interactive Montessori set-pieces (Cargo Loading Crane, Fix-the-Bridge Shape Puzzle, Phonics Mystery Crate, Pattern Barrels) and a local Weekly Learning Snapshot.
- **Replayability & Family Modes:**
  - Up to **4 isolated sibling profiles** with one-tap avatar switching.
  - **Interactive 4-Diorama Sticker Book** & play-earned Garage surprises (toppers, horns, turbo trails).
  - **Optional Big-Kid & Family Modes:** Beat-Your-Own-Ghost 60s Stunt Track, Pass-and-Play Turn-Taking, and Parent + Toddler Co-Op Mode.
- **9 Interactive Worlds + Track Builder Workshop:**
  - **Forever-Free Core (4 Worlds):** Sunny Park, Sunset Dirt, Night Stadium, Snowy Mountain — plus a rotating **Free World of the Weekend** (Fri–Sun).
  - **Optional One-Time Expansion Packs (Strictly Adult-Gated, Zero Padlocks in Toddler View, Zero Subscriptions):** Space & Dino Pack, Town & Farm Heroes Pack (Construction Zone, Fire & Rescue Town, Farm & Harvest), Track Builder Workshop, and the All-Access Forever Bundle.

---

## Local Development & Verification

Zero build step, zero npm dependencies — pure vanilla HTML, CSS, and ES Modules.

```bash
# Serve locally
python3 -m http.server 8080

# Run the automated 13-check Kids Category & COPPA compliance audit + store unit tests
node scripts/kids-compliance-audit.mjs
```

The compliance audit enforces:
1. JavaScript syntax checks (`node --check`) across all `js/*.js` modules and `sw.js`.
2. Zero external HTTP(S) URLs, CDNs, analytics, or ad SDKs across all app files.
3. Strict Adult-Gating of all anchor links and commerce UI inside `#parentBackdrop`.
4. 100% offline Service Worker (`sw.js`) precache coverage and valid `manifest.json` metadata.
5. Full unit test coverage for `js/store.js` entitlements, weekend world rotation, and pluggable StoreKit 2 / Google Play Billing adapters.
