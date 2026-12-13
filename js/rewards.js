// ============================================================
// PLAY-EARNED REWARDS ENGINE (STICKERS & GARAGE SURPRISES)
// ============================================================

import { getActiveProfile, saveProfilesNow, STARTER_STICKER_IDS } from './profiles.js';

export const STICKER_CATALOG = [
  // 6 Generous Starter Stickers (open right away so the Sticker Book is instantly fun!)
  { id: 'stk_blaze', emoji: '🔥', name: 'Blaze Flame', category: 'trucks', sound: 'horn', starter: true, hint: 'Ready to stick!' },
  { id: 'stk_chomp', emoji: '🦖', name: 'Chomp Dino', category: 'buddies', sound: 'dino', starter: true, hint: 'Ready to stick!' },
  { id: 'stk_star', emoji: '⭐', name: 'Gold Star', category: 'badges', sound: 'chime', starter: true, hint: 'Ready to stick!' },
  { id: 'stk_balloon', emoji: '🎈', name: 'Party Balloon', category: 'fun', sound: 'boing', starter: true, hint: 'Ready to stick!' },
  { id: 'stk_rainbow', emoji: '🌈', name: 'Rainbow', category: 'nature', sound: 'chime', starter: true, hint: 'Ready to stick!' },
  { id: 'stk_sun', emoji: '☀️', name: 'Happy Sun', category: 'nature', sound: 'pop', starter: true, hint: 'Ready to stick!' },

  // World Discovery Stickers
  { id: 'stk_snowman', emoji: '⛄', name: 'Snow Buddy', category: 'buddies', sound: 'sleigh', hint: 'Visit Snowy Mountain!' },
  { id: 'stk_ufo', emoji: '🛸', name: 'Silly UFO', category: 'space', sound: 'laser', hint: 'Visit Space Moon!' },
  { id: 'stk_bronto', emoji: '🦕', name: 'Bronto Friend', category: 'buddies', sound: 'dino', hint: 'Visit Dino Jungle!' },
  { id: 'stk_sunset', emoji: '🌅', name: 'Sunset Rider', category: 'nature', sound: 'chime', hint: 'Visit Sunset Dirt!' },
  { id: 'stk_moon', emoji: '🌙', name: 'Stadium Moon', category: 'space', sound: 'chime', hint: 'Visit Night Stadium!' },
  { id: 'stk_construction', emoji: '🏗️', name: 'Crane Buddy', category: 'trucks', sound: 'train', hint: 'Visit Construction Zone!' },
  { id: 'stk_firetown', emoji: '🚒', name: 'Fire Pup', category: 'buddies', sound: 'horn', hint: 'Visit Fire & Rescue Town!' },
  { id: 'stk_farm', emoji: '🐄', name: 'Farm Cow', category: 'buddies', sound: 'pop', hint: 'Visit Farm & Harvest!' },

  // Joyful Play Stickers
  { id: 'stk_smash', emoji: '💥', name: 'Smash Boom', category: 'fun', sound: 'boing', hint: 'Crush 3 obstacles!' },
  { id: 'stk_gift', emoji: '🎁', name: 'Mystery Toy', category: 'fun', sound: 'gift', hint: 'Open 2 gift boxes!' },
  { id: 'stk_wash', emoji: '🫧', name: 'Bubble Suds', category: 'fun', sound: 'wash', hint: 'Zoom through a Car Wash!' },
  { id: 'stk_rocket', emoji: '🚀', name: 'Blast Rocket', category: 'space', sound: 'laser', hint: 'Press Blast Off!' },
  { id: 'stk_horn', emoji: '📯', name: 'Super Horn', category: 'trucks', sound: 'horn', hint: 'Honk the horn 5 times!' },
  { id: 'stk_trophy', emoji: '🏆', name: 'Star Trophy', category: 'badges', sound: 'chime', hint: 'Collect 100 stars!' },

  // Early-Learning Milestone Stickers
  { id: 'stk_colors', emoji: '🎨', name: 'Color Artist', category: 'badges', sound: 'pop', hint: 'Match 3 colors!' },
  { id: 'stk_crane', emoji: '📦', name: 'Cargo Boss', category: 'trucks', sound: 'train', hint: 'Load a Cargo Crane!' },
  { id: 'stk_abc', emoji: '🔤', name: 'Letter Hero', category: 'badges', sound: 'chime', hint: 'Find 3 letters!' },
  { id: 'stk_bridge', emoji: '🌉', name: 'Bridge Builder', category: 'badges', sound: 'chime', hint: 'Fix a Shape Bridge!' },
  { id: 'stk_pattern', emoji: '🧩', name: 'Pattern Pro', category: 'badges', sound: 'chime', hint: 'Finish a Color Pattern!' },
  { id: 'stk_crown', emoji: '👑', name: 'Spelling Star', category: 'badges', sound: 'chime', hint: 'Spell your name in ABCs!' },
  { id: 'stk_mission', emoji: '🎯', name: 'Mission Champ', category: 'badges', sound: 'gift', hint: 'Finish a Mini-Mission!' }
];

export const GARAGE_SURPRISES = [
  {
    id: 'garage_topper_unicorn',
    kind: 'topper',
    itemId: 'unicorn',
    icon: '🦄',
    name: 'Unicorn Horn',
    hint: 'Pop 5 balloons or score 40 stars to unwrap!'
  },
  {
    id: 'garage_topper_rainbow',
    kind: 'topper',
    itemId: 'rainbow',
    icon: '🌈',
    name: 'Rainbow Arch',
    hint: 'Solve any learning puzzle to unwrap!'
  },
  {
    id: 'garage_topper_trophy',
    kind: 'topper',
    itemId: 'trophy',
    icon: '🏆',
    name: 'Golden Trophy',
    hint: 'Crush 5 obstacles or open 2 gifts to unwrap!'
  },
  {
    id: 'garage_horn_train',
    kind: 'horn',
    itemId: 'train',
    icon: '🚂',
    name: 'Choo-Choo Horn',
    hint: 'Honk 4 times or load a crane to unwrap!'
  },
  {
    id: 'garage_horn_laser',
    kind: 'horn',
    itemId: 'laser',
    icon: '🛸',
    name: 'Space Zap Horn',
    hint: 'Visit Space Moon or press Blast Off to unwrap!'
  },
  {
    id: 'garage_trail_rainbow',
    kind: 'trail',
    itemId: 'rainbow',
    icon: '🌈',
    name: 'Rainbow Turbo Trail',
    hint: 'Solve 1 learning puzzle or score 50 stars to unwrap!'
  },
  {
    id: 'garage_trail_sparkles',
    kind: 'trail',
    itemId: 'sparkles',
    icon: '✨',
    name: 'Starlight Turbo Trail',
    hint: 'Open 2 gifts or visit Night/Space to unwrap!'
  }
];

let onRewardUnlockedCallback = null;

export function setRewardUnlockedListener(fn) {
  onRewardUnlockedCallback = typeof fn === 'function' ? fn : null;
}

export function getStickerById(id) {
  return STICKER_CATALOG.find((s) => s.id === id) || null;
}

export function getGarageSurpriseById(rewardId) {
  return GARAGE_SURPRISES.find((g) => g.id === rewardId) || null;
}

export function isStickerUnlocked(stickerId) {
  if (STARTER_STICKER_IDS.includes(stickerId)) return true;
  const profile = getActiveProfile();
  return Boolean(profile && profile.stickers && profile.stickers.unlockedIds.includes(stickerId));
}

export function isGarageSurpriseUnlocked(rewardId) {
  if (!rewardId) return true;
  const profile = getActiveProfile();
  return Boolean(profile && profile.unlocks && profile.unlocks.garageIds.includes(rewardId));
}

export function getUnreadStickerCount() {
  const profile = getActiveProfile();
  return (profile && profile.stickers && profile.stickers.unreadCount) || 0;
}

export function clearUnreadStickers() {
  const profile = getActiveProfile();
  if (!profile || !profile.stickers) return;
  if (profile.stickers.unreadCount > 0) {
    profile.stickers.unreadCount = 0;
    saveProfilesNow();
  }
}

function awardSticker(stickerId, newlyAwarded) {
  const profile = getActiveProfile();
  if (!profile || !profile.stickers) return false;
  if (profile.stickers.unlockedIds.includes(stickerId)) return false;
  const def = getStickerById(stickerId);
  if (!def) return false;
  profile.stickers.unlockedIds.push(stickerId);
  profile.stickers.unreadCount = (profile.stickers.unreadCount || 0) + 1;
  newlyAwarded.push({
    kind: 'sticker',
    id: def.id,
    icon: def.emoji,
    title: 'New Sticker!',
    subtitle: def.name
  });
  return true;
}

function awardGarageSurprise(rewardId, newlyAwarded) {
  const profile = getActiveProfile();
  if (!profile || !profile.unlocks) return false;
  if (profile.unlocks.garageIds.includes(rewardId)) return false;
  const def = getGarageSurpriseById(rewardId);
  if (!def) return false;
  profile.unlocks.garageIds.push(rewardId);
  newlyAwarded.push({
    kind: 'garage',
    id: def.id,
    icon: def.icon,
    title: 'Garage Surprise!',
    subtitle: def.name
  });
  return true;
}

function evaluateMilestones(profile) {
  const m = profile.unlocks.milestones;
  const newlyAwarded = [];

  // World discoveries
  if (m.worldsVisited.includes('snow')) awardSticker('stk_snowman', newlyAwarded);
  if (m.worldsVisited.includes('space')) {
    awardSticker('stk_ufo', newlyAwarded);
    awardGarageSurprise('garage_horn_laser', newlyAwarded);
    awardGarageSurprise('garage_trail_sparkles', newlyAwarded);
  }
  if (m.worldsVisited.includes('jungle')) awardSticker('stk_bronto', newlyAwarded);
  if (m.worldsVisited.includes('sunset')) awardSticker('stk_sunset', newlyAwarded);
  if (m.worldsVisited.includes('night')) {
    awardSticker('stk_moon', newlyAwarded);
    awardGarageSurprise('garage_trail_sparkles', newlyAwarded);
  }
  if (m.worldsVisited.includes('construction')) awardSticker('stk_construction', newlyAwarded);
  if (m.worldsVisited.includes('firetown')) awardSticker('stk_firetown', newlyAwarded);
  if (m.worldsVisited.includes('farm')) awardSticker('stk_farm', newlyAwarded);

  // Play milestones
  if (m.carsCrushed >= 3) awardSticker('stk_smash', newlyAwarded);
  if (m.carsCrushed >= 5 || m.giftsOpened >= 2) awardGarageSurprise('garage_topper_trophy', newlyAwarded);
  if (m.giftsOpened >= 2) {
    awardSticker('stk_gift', newlyAwarded);
    awardGarageSurprise('garage_trail_sparkles', newlyAwarded);
  }
  if (m.washes >= 1) awardSticker('stk_wash', newlyAwarded);
  if (m.blasts >= 1) {
    awardSticker('stk_rocket', newlyAwarded);
    awardGarageSurprise('garage_horn_laser', newlyAwarded);
  }
  if (m.honks >= 4 || m.cranesLoaded >= 1) awardGarageSurprise('garage_horn_train', newlyAwarded);
  if (m.honks >= 5) awardSticker('stk_horn', newlyAwarded);
  if (m.balloonsPopped >= 5 || m.maxStars >= 40) awardGarageSurprise('garage_topper_unicorn', newlyAwarded);
  if (m.maxStars >= 50 || m.learningSolved >= 1) awardGarageSurprise('garage_trail_rainbow', newlyAwarded);
  if (m.maxStars >= 100) awardSticker('stk_trophy', newlyAwarded);

  // Early-learning milestones
  if (m.learningSolved >= 1) awardGarageSurprise('garage_topper_rainbow', newlyAwarded);
  if (m.colorsMatched >= 3) awardSticker('stk_colors', newlyAwarded);
  if (m.cranesLoaded >= 1) awardSticker('stk_crane', newlyAwarded);
  if (m.lettersFound >= 3) awardSticker('stk_abc', newlyAwarded);
  if (m.bridgesFixed >= 1) awardSticker('stk_bridge', newlyAwarded);
  if (m.patternsSolved >= 1) awardSticker('stk_pattern', newlyAwarded);
  if (m.namesSpelled >= 1) awardSticker('stk_crown', newlyAwarded);
  if (m.missionsDone >= 1) awardSticker('stk_mission', newlyAwarded);

  return newlyAwarded;
}

/**
 * Record joyful play or learning events for the active kid profile and award any newly unlocked stickers or Garage surprises.
 */
export function recordRewardEvent(eventType, payload = 1) {
  const profile = getActiveProfile();
  if (!profile || !profile.unlocks) return [];
  const m = profile.unlocks.milestones;

  switch (eventType) {
    case 'worldVisit':
      if (typeof payload === 'string' && !m.worldsVisited.includes(payload)) {
        m.worldsVisited.push(payload);
      }
      break;
    case 'stars':
      m.maxStars = Math.max(m.maxStars || 0, Number(payload) || 0);
      break;
    case 'balloon':
      m.balloonsPopped += Number(payload) || 1;
      break;
    case 'crush':
      m.carsCrushed += Number(payload) || 1;
      break;
    case 'gift':
      m.giftsOpened += Number(payload) || 1;
      break;
    case 'wash':
      m.washes += Number(payload) || 1;
      break;
    case 'blast':
      m.blasts += Number(payload) || 1;
      break;
    case 'honk':
      m.honks += Number(payload) || 1;
      break;
    case 'colorMatch':
      m.colorsMatched += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'craneLoaded':
      m.cranesLoaded += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'letterFound':
      m.lettersFound += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'nameSpelled':
      m.namesSpelled += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'bridgeFixed':
      m.bridgesFixed += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'patternSolved':
      m.patternsSolved += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    case 'missionDone':
      m.missionsDone += Number(payload) || 1;
      m.learningSolved += 1;
      break;
    default:
      break;
  }

  const newlyAwarded = evaluateMilestones(profile);
  saveProfilesNow();

  if (newlyAwarded.length > 0 && onRewardUnlockedCallback) {
    // Emit the primary newly unlocked reward cleanly (prefer stickers or first unlock)
    onRewardUnlockedCallback(newlyAwarded);
  }
  return newlyAwarded;
}
