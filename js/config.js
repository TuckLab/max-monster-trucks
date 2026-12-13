// ============================================================
// TRUCK, CUSTOMIZER, HORN & WORLD SCENE DEFINITIONS
// ============================================================

export const TRUCKS = [
  {
    name: 'Blaze',
    bodyMain: '#ef4444',
    bodyDark: '#b91c1c',
    bodyLight: '#fca5a5',
    accent: '#facc15',
    rimColor: '#fbbf24',
    flameColors: ['#fde047', '#fb923c', '#ef4444'],
    style: 'flame'
  },
  {
    name: 'Chomp',
    bodyMain: '#10b981',
    bodyDark: '#047857',
    bodyLight: '#6ee7b7',
    accent: '#f97316',
    rimColor: '#a3e635',
    flameColors: ['#bef264', '#34d399', '#10b981'],
    style: 'dino'
  },
  {
    name: 'Splash',
    bodyMain: '#0ea5e9',
    bodyDark: '#0369a1',
    bodyLight: '#7dd3fc',
    accent: '#f43f5e',
    rimColor: '#38bdf8',
    flameColors: ['#bae6fd', '#38bdf8', '#818cf8'],
    style: 'shark'
  },
  {
    name: 'Sparkle',
    bodyMain: '#f59e0b',
    bodyDark: '#b45309',
    bodyLight: '#fde68a',
    accent: '#a855f7',
    rimColor: '#f472b6',
    flameColors: ['#fde047', '#f472b6', '#a855f7'],
    style: 'star'
  },
  {
    name: 'Astro',
    bodyMain: '#8b5cf6',
    bodyDark: '#5b21b6',
    bodyLight: '#ddd6fe',
    accent: '#22d3ee',
    rimColor: 'rainbow',
    flameColors: ['#22d3ee', '#a855f7', '#f472b6'],
    style: 'rocket'
  },
  {
    name: 'King Max',
    bodyMain: '#ec4899',
    bodyDark: '#9d174d',
    bodyLight: '#fbcfe8',
    accent: '#facc15',
    rimColor: '#fde047',
    flameColors: ['#fef08a', '#f472b6', '#fb7185'],
    style: 'crown'
  }
];

export const PAINT_COLORS = [
  { main: '#ef4444', dark: '#b91c1c', accent: '#facc15' },
  { main: '#10b981', dark: '#047857', accent: '#f97316' },
  { main: '#0ea5e9', dark: '#0369a1', accent: '#f43f5e' },
  { main: '#f59e0b', dark: '#b45309', accent: '#a855f7' },
  { main: '#8b5cf6', dark: '#5b21b6', accent: '#22d3ee' },
  { main: '#ec4899', dark: '#9d174d', accent: '#facc15' }
];

export const TOPPER_STYLES = [
  { id: 'flame', icon: '🔥', label: 'Flames' },
  { id: 'dino', icon: '🦖', label: 'Dino Spikes' },
  { id: 'shark', icon: '🦈', label: 'Shark Fin' },
  { id: 'star', icon: '⭐', label: 'Super Star' },
  { id: 'rocket', icon: '🚀', label: 'Rocket Jet' },
  { id: 'crown', icon: '👑', label: 'Royal Crown' },
  { id: 'santa', icon: '🎅', label: 'Santa Hat' },
  { id: 'reindeer', icon: '🦌', label: 'Reindeer Antlers' },
  { id: 'plow', icon: '❄️', label: 'Snowplow' },
  { id: 'siren', icon: '🚨', label: 'Siren Light' },
  { id: 'astronaut', icon: '🛸', label: 'Space Dome' },
  { id: 'jungle', icon: '🌴', label: 'Safari Hat' },
  { id: 'dumpbed', icon: '🚜', label: 'Dump Bed' },
  { id: 'unicorn', icon: '🦄', label: 'Unicorn Horn', rewardId: 'garage_topper_unicorn' },
  { id: 'rainbow', icon: '🌈', label: 'Rainbow Arch', rewardId: 'garage_topper_rainbow' },
  { id: 'trophy', icon: '🏆', label: 'Golden Trophy', rewardId: 'garage_topper_trophy' }
];

export const RIM_COLORS = [
  { id: '#fbbf24', bg: '#fbbf24', icon: '', label: 'Gold Rims' },
  { id: '#a3e635', bg: '#a3e635', icon: '', label: 'Lime Rims' },
  { id: '#38bdf8', bg: '#38bdf8', icon: '', label: 'Sky Blue Rims' },
  { id: '#f472b6', bg: '#f472b6', icon: '', label: 'Pink Rims' },
  { id: '#f8fafc', bg: '#f8fafc', icon: '', label: 'Snow White Rims' },
  { id: 'rainbow', bg: 'conic-gradient(#ef4444, #facc15, #22c55e, #38bdf8, #a855f7, #ef4444)', icon: '🌈', label: 'Rainbow Rims' }
];

export const EYE_STYLES = [
  { id: 'normal', label: '👀 Cute' },
  { id: 'shades', label: '😎 Cool' },
  { id: 'stars', label: '🤩 Star' }
];

export const TRUCK_SIZES = [
  { id: 'mini', label: '🐣 Mini', mult: 0.72 },
  { id: 'normal', label: '🚚 Normal', mult: 1.0 },
  { id: 'mega', label: '🦖 Mega', mult: 1.32 }
];

export const HORN_STYLES = [
  { id: 'airhorn', label: '📯 Horn', callout: 'BEEP BEEP! 🎵', color: '#fef08a' },
  { id: 'sleigh', label: '🔔 Jingle', callout: 'JINGLE BELLS! 🔔', color: '#fde047' },
  { id: 'dino', label: '🦖 Roar', callout: 'RAWR! 🦖', color: '#86efac' },
  { id: 'duck', label: '🦆 Quack', callout: 'QUACK QUACK! 🦆', color: '#fef08a' },
  { id: 'boing', label: '🤪 Boing', callout: 'BOING! 🤪', color: '#f472b6' },
  { id: 'siren', label: '🚨 Siren', callout: 'WEE-OO! 🚨', color: '#7dd3fc' },
  { id: 'train', label: '🚂 Choo', callout: 'CHOO CHOO! 🚂', color: '#fed7aa', rewardId: 'garage_horn_train' },
  { id: 'laser', label: '🛸 Zap', callout: 'ZAP ZAP! 🛸', color: '#c4b5fd', rewardId: 'garage_horn_laser' }
];

export const TRAIL_STYLES = [
  { id: 'classic', label: '🔥 Flames', colors: null, shape: 'circle' },
  { id: 'bubbles', label: '🫧 Bubbles', colors: ['#e0f2fe', '#bae6fd', '#f0f9ff', '#ffffff'], shape: 'circle' },
  {
    id: 'rainbow',
    label: '🌈 Rainbow',
    colors: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'],
    shape: 'circle',
    rewardId: 'garage_trail_rainbow'
  },
  {
    id: 'sparkles',
    label: '✨ Starlight',
    colors: ['#fef08a', '#f472b6', '#38bdf8', '#c084fc', '#ffffff'],
    shape: 'star',
    rewardId: 'garage_trail_sparkles'
  }
];

export const SCENES = [
  {
    id: 'park',
    name: 'Sunny Park',
    icon: '☀️',
    skyTop: '#38bdf8',
    skyBottom: '#bae6fd',
    hillFar: '#4ade80',
    hillNear: '#22c55e',
    groundTop: '#84cc16',
    dirtMain: '#b45309',
    dirtDark: '#78350f',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    gravity: 1280
  },
  {
    id: 'sunset',
    name: 'Sunset Dirt',
    icon: '🌅',
    skyTop: '#f97316',
    skyBottom: '#fde047',
    hillFar: '#fb7185',
    hillNear: '#e11d48',
    groundTop: '#d97706',
    dirtMain: '#92400e',
    dirtDark: '#451a03',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    gravity: 1280
  },
  {
    id: 'night',
    name: 'Night Stadium',
    icon: '🌙',
    skyTop: '#0f172a',
    skyBottom: '#312e81',
    hillFar: '#1e1b4b',
    hillNear: '#334155',
    groundTop: '#475569',
    dirtMain: '#57534e',
    dirtDark: '#292524',
    isNight: true,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    gravity: 1280
  },
  {
    id: 'snow',
    name: 'Snowy Mountain',
    icon: '❄️',
    skyTop: '#0c4a6e',
    skyBottom: '#7dd3fc',
    hillFar: '#bae6fd',
    hillNear: '#e0f2fe',
    groundTop: '#f8fafc',
    dirtMain: '#cbd5e1',
    dirtDark: '#94a3b8',
    isNight: false,
    isSnow: true,
    isSpace: false,
    isJungle: false,
    gravity: 1280
  },
  {
    id: 'space',
    name: 'Space Moon',
    icon: '🪐',
    skyTop: '#020617',
    skyBottom: '#2e1065',
    hillFar: '#4c1d95',
    hillNear: '#6d28d9',
    groundTop: '#c4b5fd',
    dirtMain: '#64748b',
    dirtDark: '#475569',
    isNight: true,
    isSnow: false,
    isSpace: true,
    isJungle: false,
    gravity: 610
  },
  {
    id: 'jungle',
    name: 'Dino Jungle',
    icon: '🌴',
    skyTop: '#0284c7',
    skyBottom: '#a7f3d0',
    hillFar: '#15803d',
    hillNear: '#16a34a',
    groundTop: '#65a30d',
    dirtMain: '#92400e',
    dirtDark: '#713f12',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: true,
    gravity: 1280
  },
  {
    id: 'construction',
    name: 'Construction Zone',
    icon: '🏗️',
    skyTop: '#0284c7',
    skyBottom: '#fef08a',
    hillFar: '#d97706',
    hillNear: '#b45309',
    groundTop: '#f59e0b',
    dirtMain: '#92400e',
    dirtDark: '#78350f',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    isConstruction: true,
    gravity: 1280
  },
  {
    id: 'firetown',
    name: 'Fire & Rescue Town',
    icon: '🚒',
    skyTop: '#2563eb',
    skyBottom: '#bae6fd',
    hillFar: '#60a5fa',
    hillNear: '#34d399',
    groundTop: '#94a3b8',
    dirtMain: '#475569',
    dirtDark: '#334155',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    isFireTown: true,
    gravity: 1280
  },
  {
    id: 'farm',
    name: 'Farm & Harvest',
    icon: '🚜',
    skyTop: '#38bdf8',
    skyBottom: '#fef9c3',
    hillFar: '#84cc16',
    hillNear: '#65a30d',
    groundTop: '#a3e635',
    dirtMain: '#a16207',
    dirtDark: '#713f12',
    isNight: false,
    isSnow: false,
    isSpace: false,
    isJungle: false,
    isFarm: true,
    gravity: 1280
  }
];

export const CAR_COLORS = ['#ec4899', '#8b5cf6', '#06b6d4', '#f97316', '#eab308', '#3b82f6'];
export const BALLOON_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899'];

export const GIFT_PALETTES = [
  { box: '#ef4444', ribbon: '#facc15' },
  { box: '#16a34a', ribbon: '#ef4444' },
  { box: '#3b82f6', ribbon: '#fef08a' },
  { box: '#a855f7', ribbon: '#38bdf8' },
  { box: '#ec4899', ribbon: '#fde047' }
];

export const GIFT_TOYS_DEFAULT = ['🦆', '🦖', '🎈', '⭐', '🍭', '🧸', '🚂', '🚀'];
export const GIFT_TOYS_SNOW = ['⛄', '🎄', '🦌', '🍪', '🎁', '⭐', '🧸', '🔔'];
export const GIFT_TOYS_SPACE = ['👽', '🛸', '🚀', '🪐', '⭐', '☄️', '🤖', '🌙'];
export const GIFT_TOYS_JUNGLE = ['🦖', '🦕', '🥥', '🍌', '🦜', '🐒', '🦋', '🌺'];
export const GIFT_TOYS_CONSTRUCTION = ['🧱', '🏗️', '🚧', '🔨', '🦺', '🚜', '⭐', '🪛'];
export const GIFT_TOYS_FIRE = ['🚒', '🐱', '🧯', '💦', '🍡', '🚨', '⭐', '⛑️'];
export const GIFT_TOYS_FARM = ['🍎', '🌽', '🐄', '🐷', '🐓', '🍓', '🌻', '🚜'];

export const BUILDER_PIECES = [
  { id: 'ramp', icon: '📐', label: 'Ramp', color: '#f97316' },
  { id: 'trampoline', icon: '🤸', label: 'Boing Pad', color: '#a855f7' },
  { id: 'car', icon: '🚗', label: 'Crush Car', color: '#ec4899' },
  { id: 'bricktower', icon: '🧱', label: 'Brick Tower', color: '#ef4444' },
  { id: 'mud', icon: '🤎', label: 'Mud Pit', color: '#92400e' },
  { id: 'carwash', icon: '🫧', label: 'Bubble Wash', color: '#0ea5e9' },
  { id: 'gift', icon: '🎁', label: 'Gift Box', color: '#eab308' },
  { id: 'campfire', icon: '🔥', label: 'Campfire', color: '#fb923c' },
  { id: 'harvest', icon: '🍎', label: 'Farm Crate', color: '#16a34a' },
  { id: 'bridge', icon: '🌉', label: 'Shape Bridge', color: '#3b82f6' }
];
