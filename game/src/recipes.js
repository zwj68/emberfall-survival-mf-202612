import { ITEM_DEFS, RECIPES } from './constants.js';

export function getItemCount(inventory, itemId) {
  return inventory[itemId] || 0;
}

export function addItem(inventory, itemId, amount = 1) {
  if (!ITEM_DEFS[itemId] || amount <= 0) return 0;
  const current = inventory[itemId] || 0;
  const maxStack = ITEM_DEFS[itemId].stack || 99;
  const nextVal = Math.min(maxStack, current + amount);
  inventory[itemId] = nextVal;
  return nextVal - current;
}

export function consumeItem(inventory, itemId, amount = 1) {
  const current = inventory[itemId] || 0;
  if (current < amount) return false;
  inventory[itemId] = current - amount;
  if (inventory[itemId] <= 0) delete inventory[itemId];
  return true;
}

export function hasCosts(inventory, costs) {
  for (const [id, qty] of Object.entries(costs)) {
    if ((inventory[id] || 0) < qty) return false;
  }
  return true;
}

export function spendCosts(inventory, costs) {
  if (!hasCosts(inventory, costs)) return false;
  for (const [id, qty] of Object.entries(costs)) {
    consumeItem(inventory, id, qty);
  }
  return true;
}

export function isNearStructure(world, kind, maxDist = 130) {
  for (const st of world.structures) {
    if (st.kind !== kind || st.hp <= 0) continue;
    if (kind === 'campfire' && st.fuel <= 0) continue;
    if (Math.hypot(st.x - world.player.x, st.y - world.player.y) <= maxDist) {
      return st;
    }
  }
  return null;
}

export function isUpgradeOwned(player, recipe) {
  if (recipe.output.type !== 'upgrade') return false;
  return (player[recipe.output.key] || 0) >= recipe.output.value;
}

export function canCraftRecipe(world, recipe) {
  if (isUpgradeOwned(world.player, recipe)) return { ok: false, reason: 'Owned' };
  if (recipe.needsForge && !isNearStructure(world, 'workbench', 140)) {
    return { ok: false, reason: 'Needs Forge' };
  }
  if (recipe.needsHearth && !isNearStructure(world, 'campfire', 140)) {
    return { ok: false, reason: 'Needs Lit Hearth' };
  }
  if (!hasCosts(world.inventory, recipe.costs)) {
    return { ok: false, reason: 'Need Mats' };
  }
  return { ok: true, reason: 'Craft' };
}

export function craftRecipe(world, recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, message: 'Unknown recipe' };
  const check = canCraftRecipe(world, recipe);
  if (!check.ok) return { ok: false, message: check.reason };
  if (!spendCosts(world.inventory, recipe.costs)) return { ok: false, message: 'Missing materials' };

  if (recipe.output.type === 'item') {
    addItem(world.inventory, recipe.output.id, recipe.output.qty);
    return { ok: true, message: `Crafted ${recipe.name}` };
  }
  world.player[recipe.output.key] = recipe.output.value;
  return { ok: true, message: `Unlocked ${recipe.name}` };
}

export const HOTBAR_SLOTS = [
  { key: '1', kind: 'weapon', label: 'Weapon' },
  { key: '2', kind: 'item', id: 'berry', label: 'Berry' },
  { key: '3', kind: 'item', id: 'roast_meat', altId: 'ember_stew', label: 'Ration' },
  { key: '4', kind: 'item', id: 'campfire', altId: 'shelter', label: 'Camp' },
  { key: '5', kind: 'item', id: 'wall_wood', altId: 'wall_stone', label: 'Wall' },
  { key: '6', kind: 'item', id: 'torch_post', label: 'Brazier' },
  { key: '7', kind: 'item', id: 'workbench', label: 'Forge' },
  { key: '8', kind: 'item', id: 'sentry', label: 'Sentry' },
  { key: '9', kind: 'item', id: 'flare_bomb', label: 'Flare' },
];

export function resolveSlotItem(world, slotIndex) {
  const slot = HOTBAR_SLOTS[slotIndex];
  if (!slot) return null;
  if (slot.kind === 'weapon') return { kind: 'weapon', id: 'weapon' };
  if (slot.altId && getItemCount(world.inventory, slot.altId) > 0) {
    return { kind: 'item', id: slot.altId, count: getItemCount(world.inventory, slot.altId) };
  }
  const count = getItemCount(world.inventory, slot.id);
  if (count > 0) return { kind: 'item', id: slot.id, count };
  if (slot.altId) return { kind: 'item', id: slot.altId, count: 0 };
  return { kind: 'item', id: slot.id, count: 0 };
}
