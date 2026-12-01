export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TILE_SIZE = 48;
export const WORLD_TILES = 72;
export const WORLD_SIZE = TILE_SIZE * WORLD_TILES;
export const STEP_DT = 1 / 60;

export const DAY_DURATION_SEC = 110;
export const PHASE_BOUNDS = {
  DAWN_END: 0.12,
  DAY_END: 0.56,
  DUSK_END: 0.70,
};

export const BIOME = {
  WATER: 0,
  TIMBERLAND: 1,
  BASALT: 2,
  FROST: 3,
  ASH: 4,
};

export const WEATHER = {
  CLEAR: 'CLEAR',
  ASHFALL: 'ASHFALL',
  DRIZZLE: 'DRIZZLE',
  BLIZZARD: 'BLIZZARD',
};

export const PALETTE = {
  bgVoid: '#090d14',
  hudPanel: 'rgba(14, 18, 26, 0.88)',
  hudPanelSolid: '#121722',
  hudBorder: '#9b7b4c',
  hudBorderDim: '#4a4339',
  textMain: '#f2e8d5',
  textMuted: '#a69d8d',
  hpFill: '#d94848',
  hpGlow: '#ff7066',
  hungerFill: '#e0983b',
  warmthFill: '#3ba6e0',
  warmthHot: '#ff9642',
  staminaFill: '#6fcf7c',
  emberAccent: '#ff7b2e',
  danger: '#ff4757',
  safe: '#6be38f',
};

export const ITEM_DEFS = {
  wood: { id: 'wood', name: 'Timber', kind: 'mat', stack: 99, color: '#9c663b' },
  stone: { id: 'stone', name: 'Basalt', kind: 'mat', stack: 99, color: '#8a929e' },
  iron: { id: 'iron', name: 'Bog Iron', kind: 'mat', stack: 99, color: '#6ba8c9' },
  ember: { id: 'ember', name: 'Ember Shard', kind: 'mat', stack: 99, color: '#ff782b' },
  pelt: { id: 'pelt', name: 'Beast Pelt', kind: 'mat', stack: 99, color: '#b88565' },
  berry: { id: 'berry', name: 'Frostberry', kind: 'food', hunger: 14, hp: 2, warmth: 0, color: '#d44c79' },
  raw_meat: { id: 'raw_meat', name: 'Raw Haunch', kind: 'food', hunger: 16, hp: -6, warmth: 0, color: '#c44545' },
  roast_meat: { id: 'roast_meat', name: 'Seared Cutlet', kind: 'food', hunger: 40, hp: 14, warmth: 12, color: '#e68c40' },
  ember_stew: { id: 'ember_stew', name: 'Ember Stew', kind: 'food', hunger: 55, hp: 24, warmth: 34, color: '#ffad33' },
  flare_bomb: { id: 'flare_bomb', name: 'Flare Charge', kind: 'active', radius: 170, damage: 44, color: '#ffcf4d' },
  campfire: { id: 'campfire', name: 'Stone Hearth', kind: 'build', structure: 'campfire', color: '#ff8a33' },
  wall_wood: { id: 'wall_wood', name: 'Palisade', kind: 'build', structure: 'wall_wood', color: '#8c5832' },
  wall_stone: { id: 'wall_stone', name: 'Bastion Wall', kind: 'build', structure: 'wall_stone', color: '#798494' },
  workbench: { id: 'workbench', name: 'Artisan Forge', kind: 'build', structure: 'workbench', color: '#c48341' },
  sentry: { id: 'sentry', name: 'Ember Sentry', kind: 'build', structure: 'sentry', color: '#ff6f2c' },
  torch_post: { id: 'torch_post', name: 'Brazier Post', kind: 'build', structure: 'torch_post', color: '#f5b547' },
};

export const STRUCTURE_DEFS = {
  campfire: {
    id: 'campfire', name: 'Stone Hearth', maxHp: 180, radius: 22,
    lightRadius: 265, warmthRadius: 215, maxFuel: 100, solid: true,
  },
  torch_post: {
    id: 'torch_post', name: 'Brazier Post', maxHp: 90, radius: 14,
    lightRadius: 175, warmthRadius: 130, maxFuel: 100, solid: true,
  },
  wall_wood: {
    id: 'wall_wood', name: 'Timber Palisade', maxHp: 150, radius: 21,
    lightRadius: 0, warmthRadius: 0, solid: true,
  },
  wall_stone: {
    id: 'wall_stone', name: 'Basalt Bastion', maxHp: 340, radius: 22,
    lightRadius: 0, warmthRadius: 0, solid: true,
  },
  workbench: {
    id: 'workbench', name: 'Artisan Forge', maxHp: 210, radius: 22,
    lightRadius: 95, warmthRadius: 65, solid: true,
  },
  sentry: {
    id: 'sentry', name: 'Ember Sentry', maxHp: 200, radius: 19,
    lightRadius: 155, warmthRadius: 85, range: 295, fireRate: 0.72, damage: 22, solid: true,
  },
};

export const RECIPES = [
  {
    id: 'campfire', name: 'Stone Hearth', category: 'Camp',
    costs: { wood: 4, stone: 3 }, output: { type: 'item', id: 'campfire', qty: 1 },
    needsForge: false, desc: 'Warmth aura, night refuge & cooking station',
  },
  {
    id: 'wall_wood', name: 'Timber Palisade', category: 'Defense',
    costs: { wood: 3 }, output: { type: 'item', id: 'wall_wood', qty: 2 },
    needsForge: false, desc: 'Blocks wolves and brutes (2x walls)',
  },
  {
    id: 'torch_post', name: 'Brazier Post', category: 'Camp',
    costs: { wood: 2, ember: 1 }, output: { type: 'item', id: 'torch_post', qty: 1 },
    needsForge: false, desc: 'Extends light & warmth perimeter',
  },
  {
    id: 'workbench', name: 'Artisan Forge', category: 'Camp',
    costs: { wood: 5, stone: 4 }, output: { type: 'item', id: 'workbench', qty: 1 },
    needsForge: false, desc: 'Unlocks Iron weapons, Bastions & Sentries',
  },
  {
    id: 'roast_meat', name: 'Seared Cutlet', category: 'Food',
    costs: { raw_meat: 1, wood: 1 }, output: { type: 'item', id: 'roast_meat', qty: 1 },
    needsHearth: true, desc: '+40 Food, +14 HP, +12 Warmth',
  },
  {
    id: 'ember_stew', name: 'Ember Stew', category: 'Food',
    costs: { berry: 2, raw_meat: 1, ember: 1 }, output: { type: 'item', id: 'ember_stew', qty: 1 },
    needsHearth: true, desc: '+55 Food, +24 HP, +34 Warmth',
  },
  {
    id: 'stone_axe', name: 'Flint Hatchet', category: 'Gear',
    costs: { wood: 3, stone: 3 }, output: { type: 'upgrade', key: 'toolTier', value: 2 },
    needsForge: false, desc: '2x harvest speed & +6 melee damage',
  },
  {
    id: 'pelt_cloak', name: 'Frostpelt Cloak', category: 'Gear',
    costs: { pelt: 2, wood: 2 }, output: { type: 'upgrade', key: 'cloakTier', value: 1 },
    needsForge: false, desc: 'Cuts night & blizzard cold drain by 50%',
  },
  {
    id: 'wall_stone', name: 'Basalt Bastion', category: 'Defense',
    costs: { stone: 4, iron: 1 }, output: { type: 'item', id: 'wall_stone', qty: 2 },
    needsForge: true, desc: 'High-HP stone wall (2x walls)',
  },
  {
    id: 'iron_glaive', name: 'Iron Ember-Glaive', category: 'Gear',
    costs: { wood: 3, iron: 4, ember: 2 }, output: { type: 'upgrade', key: 'weaponTier', value: 2 },
    needsForge: true, desc: 'Wide cleave arc (34 dmg) & ignites wraiths',
  },
  {
    id: 'recurve_bow', name: 'Ashwood Bow', category: 'Gear',
    costs: { wood: 4, pelt: 1, iron: 2 }, output: { type: 'upgrade', key: 'rangedUnlocked', value: 1 },
    needsForge: true, desc: 'Press [R] or Shift+Click to shoot ranged bolts',
  },
  {
    id: 'sentry', name: 'Ember Sentry', category: 'Defense',
    costs: { stone: 4, iron: 3, ember: 2 }, output: { type: 'item', id: 'sentry', qty: 1 },
    needsForge: true, desc: 'Auto-fires molten bolts at nocturnal threats',
  },
  {
    id: 'flare_bomb', name: 'Flare Charge', category: 'Defense',
    costs: { ember: 2, stone: 1 }, output: { type: 'item', id: 'flare_bomb', qty: 2 },
    needsForge: false, desc: 'Use active slot to burst AoE light & stun',
  },
];

export const ENEMY_ARCHETYPES = {
  boar: {
    id: 'boar', name: 'Bramble Boar', hp: 52, speed: 92, damage: 11,
    radius: 17, aggroRange: 170, nocturnal: false, passiveUntilClose: true,
    drops: [{ id: 'raw_meat', min: 1, max: 2 }, { id: 'pelt', min: 1, max: 1 }],
    color: '#7e5340', accent: '#d9c4a7',
  },
  wolf: {
    id: 'wolf', name: 'Timber Stalker', hp: 46, speed: 132, damage: 12,
    radius: 15, aggroRange: 270, nocturnal: false,
    drops: [{ id: 'raw_meat', min: 1, max: 1 }, { id: 'pelt', min: 1, max: 1 }],
    color: '#646e7a', accent: '#f5b942',
  },
  hound: {
    id: 'hound', name: 'Shadow Hound', hp: 62, speed: 156, damage: 15,
    radius: 15, aggroRange: 620, nocturnal: true,
    drops: [{ id: 'ember', min: 1, max: 1 }, { id: 'raw_meat', min: 1, max: 1 }],
    color: '#2c2538', accent: '#ff7a2e',
  },
  wraith: {
    id: 'wraith', name: 'Frost Wraith', hp: 58, speed: 108, damage: 13,
    radius: 16, aggroRange: 660, nocturnal: true, ranged: true,
    drops: [{ id: 'ember', min: 1, max: 2 }],
    color: '#4696bf', accent: '#99f3ff',
  },
  brute: {
    id: 'brute', name: 'Stoneback Brute', hp: 145, speed: 84, damage: 22,
    radius: 23, aggroRange: 680, nocturnal: true, siege: true,
    drops: [{ id: 'stone', min: 2, max: 3 }, { id: 'iron', min: 1, max: 2 }],
    color: '#574e59', accent: '#ff5252',
  },
  colossus: {
    id: 'colossus', name: 'Cinder Colossus', hp: 520, speed: 76, damage: 30,
    radius: 34, aggroRange: 950, nocturnal: true, boss: true, siege: true,
    drops: [{ id: 'ember', min: 5, max: 7 }, { id: 'iron', min: 4, max: 5 }],
    color: '#3a1f24', accent: '#ff6624',
  },
};
