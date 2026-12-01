import { DAY_DURATION_SEC, STEP_DT, WEATHER } from './constants.js';
import { spawnDrop, spawnEnemy, spawnProjectile } from './entities.js';
import { addItem, craftRecipe } from './recipes.js';
import { addFloatingText, createWorld, damageEnemy, placeStructure, pushToast, spawnBurst, stepWorld } from './survivalSim.js';

function emptyInput(world, aimX, aimY) {
  return {
    moveX: 0,
    moveY: 0,
    sprint: false,
    aimViewX: 640,
    aimViewY: 360,
    aimWorldX: aimX ?? world.player.x + 60,
    aimWorldY: aimY ?? world.player.y,
    primaryHeld: false,
    leftClicked: false,
    secondaryPressed: false,
    dashPressed: false,
    interactPressed: false,
    quickEatPressed: false,
    rangedPressed: false,
    craftTogglePressed: false,
    muteTogglePressed: false,
    confirmPressed: false,
    slotSelect: null,
  };
}

function advanceForageAndBuild(world, steps) {
  for (let i = 0; i < steps; i++) {
    const p = world.player;
    let target = null;
    let bestD = Infinity;
    for (const n of world.map.nodes) {
      if (n.hp <= 0) continue;
      const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < bestD) {
        bestD = d;
        target = n;
      }
    }
    const inp = emptyInput(world, target ? target.x : p.x + 50, target ? target.y : p.y);
    if (target) {
      if (bestD > 46) {
        inp.moveX = target.x - p.x;
        inp.moveY = target.y - p.y;
      } else {
        inp.primaryHeld = true;
      }
    }
    stepWorld(world, inp, STEP_DT, null);
  }
}

export function buildScenarioState(shotName, seed = 42) {
  const world = createWorld(seed);
  const uiState = { showTitle: false, craftOpen: false, muted: false };
  const cx = world.map.spawnX;
  const cy = world.map.spawnY - 24;

  // Run genuine harvesting simulation ticks
  advanceForageAndBuild(world, 240);

  world.player.x = cx - 64;
  world.player.y = cy + 28;
  world.camX = cx;
  world.camY = cy;

  addItem(world.inventory, 'wood', 12);
  addItem(world.inventory, 'stone', 10);
  addItem(world.inventory, 'iron', 6);
  addItem(world.inventory, 'ember', 4);
  addItem(world.inventory, 'pelt', 3);
  addItem(world.inventory, 'raw_meat', 2);

  placeStructure(world, 'campfire', cx, cy, null);
  placeStructure(world, 'workbench', cx - 84, cy - 42, null);
  placeStructure(world, 'wall_wood', cx - 122, cy - 4, null);
  placeStructure(world, 'wall_wood', cx - 122, cy + 40, null);
  placeStructure(world, 'wall_stone', cx + 104, cy - 30, null);
  placeStructure(world, 'wall_stone', cx + 104, cy + 16, null);
  placeStructure(world, 'torch_post', cx + 52, cy - 82, null);
  placeStructure(world, 'sentry', cx + 68, cy + 66, null);

  craftRecipe(world, 'stone_axe');
  craftRecipe(world, 'roast_meat');
  craftRecipe(world, 'wall_wood');
  craftRecipe(world, 'flare_bomb');

  // Clear initial construction popups so combat & gather feedback shines cleanly
  world.floatingTexts = [];

  // Genuine combat warm-up against early wolves
  const warmUpWolf = spawnEnemy(world, 'wolf', cx + 52, cy - 10);
  if (warmUpWolf) damageEnemy(world, warmUpWolf, 60, cx, cy, true, null);
  const warmUpWolf2 = spawnEnemy(world, 'boar', cx - 40, cy + 52);
  if (warmUpWolf2) damageEnemy(world, warmUpWolf2, 70, cx, cy, false, null);
  world.enemies = world.enemies.filter((e) => e.hp > 0);
  world.floatingTexts = [];
  world.drops = [];

  if (shotName === 'cover') {
    world.timeSec = DAY_DURATION_SEC * 1.56; // Golden dusk transition
    world.weather = WEATHER.ASHFALL;
    world.player.weaponTier = 2;
    world.player.cloakTier = 1;
    world.player.hp = 88;
    world.player.hunger = 76;
    world.player.warmth = 84;
    world.player.kills = 4;
    world.player.selectedSlot = 0;

    world.player.x = cx + 68;
    world.player.y = cy - 42;

    const wolf = spawnEnemy(world, 'wolf', cx + 128, cy - 48);
    const boar = spawnEnemy(world, 'boar', cx - 168, cy + 78);
    const hound = spawnEnemy(world, 'hound', cx + 245, cy + 105);
    if (wolf) { wolf.hp = 24; wolf.provoked = true; }
    if (boar) boar.hp = 42;
    if (hound) hound.provoked = true;

    spawnDrop(world, 'iron', 2, cx - 34, cy + 64);
    spawnDrop(world, 'wood', 3, cx + 18, cy + 78);

    for (let i = 0; i < 16; i++) {
      const inp = emptyInput(world, cx + 128, cy - 48);
      inp.primaryHeld = i === 12;
      stepWorld(world, inp, STEP_DT, null);
    }
    if (wolf) wolf.hitFlash = 0;
    addFloatingText(world, cx + 18, cy + 54, '+2 Timber', '#b8f28f', 1.0);
    pushToast(world, 'Dusk falls — defend the Stone Hearth!', 4.0);
  } else if (shotName === 'night') {
    world.timeSec = DAY_DURATION_SEC * 1.84;
    world.weather = WEATHER.BLIZZARD;
    world.player.weaponTier = 2;
    world.player.cloakTier = 1;
    world.player.hp = 74;
    world.player.hunger = 64;
    world.player.warmth = 42;
    world.player.kills = 9;
    world.player.selectedSlot = 8;

    world.player.x = cx - 44;
    world.player.y = cy + 44;

    const wraith1 = spawnEnemy(world, 'wraith', cx + 168, cy - 68);
    const wraith2 = spawnEnemy(world, 'wraith', cx - 182, cy - 84);
    const hound = spawnEnemy(world, 'hound', cx + 140, cy + 92);
    const brute = spawnEnemy(world, 'brute', cx - 168, cy + 46);
    if (wraith1) wraith1.provoked = true;
    if (wraith2) wraith2.provoked = true;
    if (hound) { hound.provoked = true; hound.hp = 38; }
    if (brute) brute.provoked = true;

    spawnProjectile(world, {
      fromEnemy: true, kind: 'frost_orb',
      x: cx + 110, y: cy - 44, vx: -190, vy: 80, radius: 7, damage: 13, life: 1.0, color: '#73ecff', chill: true,
    });
    spawnProjectile(world, {
      fromPlayer: true, kind: 'ember_bolt',
      x: cx + 92, y: cy + 38, vx: 320, vy: -140, radius: 6, damage: 22, life: 0.9, color: '#ff7d36', burn: true,
    });

    for (let i = 0; i < 18; i++) {
      const inp = emptyInput(world, cx - 155, cy + 42);
      inp.primaryHeld = i === 13;
      stepWorld(world, inp, STEP_DT, null);
    }
    pushToast(world, 'Blizzard Night 2 — Sentries & Hearth hold the perimeter!', 4.0);
  } else if (shotName === 'craft') {
    world.timeSec = DAY_DURATION_SEC * 2.08;
    world.weather = WEATHER.CLEAR;
    world.player.x = cx - 48;
    world.player.y = cy - 18;
    world.player.hp = 96;
    world.player.hunger = 82;
    world.player.warmth = 94;
    world.player.kills = 7;
    world.player.selectedSlot = 4;
    uiState.craftOpen = true;

    addItem(world.inventory, 'wood', 6);
    addItem(world.inventory, 'iron', 5);
    addItem(world.inventory, 'ember', 3);
    spawnDrop(world, 'pelt', 1, cx + 62, cy + 20);
    spawnDrop(world, 'iron', 2, cx + 30, cy + 54);

    spawnEnemy(world, 'boar', cx + 250, cy - 95);
    spawnEnemy(world, 'wolf', cx + 305, cy + 125);

    for (let i = 0; i < 10; i++) {
      stepWorld(world, emptyInput(world, cx + 110, cy + 12), STEP_DT, null);
    }
    world.camX = cx - 125;
    world.camY = cy;
    world.toastTimer = 0;
  } else if (shotName === 'boss') {
    world.timeSec = DAY_DURATION_SEC * 2.86;
    world.weather = WEATHER.ASHFALL;
    world.bossSpawnedNight = 3;
    world.player.weaponTier = 2;
    world.player.rangedUnlocked = 1;
    world.player.cloakTier = 1;
    world.player.hp = 68;
    world.player.hunger = 71;
    world.player.warmth = 79;
    world.player.kills = 16;
    world.player.selectedSlot = 0;

    placeStructure(world, 'sentry', cx - 68, cy + 68, null);
    placeStructure(world, 'wall_stone', cx + 104, cy + 62, null);
    world.floatingTexts = [];

    world.player.x = cx - 48;
    world.player.y = cy + 22;

    const boss = spawnEnemy(world, 'colossus', cx + 190, cy + 6);
    if (boss) {
      boss.hp = 365;
      boss.windup = 0.52;
      boss.telegraphX = cx + 88;
      boss.telegraphY = cy + 18;
      boss.telegraphRadius = 105;
    }
    spawnEnemy(world, 'hound', cx + 235, cy - 115);
    spawnEnemy(world, 'wraith', cx - 196, cy - 86);

    for (let i = 0; i < 10; i++) {
      const inp = emptyInput(world, cx + 190, cy + 6);
      inp.primaryHeld = i === 6;
      stepWorld(world, inp, STEP_DT, null);
    }
    if (boss) boss.hitFlash = 0;
    spawnBurst(world, cx + 150, cy + 10, '#ff8036', 14, 140, 3.8);
    addFloatingText(world, cx + 190, cy - 40, '-34', '#ff9f43', 1.2);
  }

  return { world, uiState };
}
