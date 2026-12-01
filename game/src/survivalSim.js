import {
  BIOME,
  DAY_DURATION_SEC,
  ENEMY_ARCHETYPES,
  ITEM_DEFS,
  PHASE_BOUNDS,
  STRUCTURE_DEFS,
  WEATHER,
  WORLD_SIZE,
} from './constants.js';
import {
  createPlayer,
  nearestStructureTarget,
  resolveCircleCollisions,
  spawnDrop,
  spawnEnemy,
  spawnProjectile,
} from './entities.js';
import { addItem, consumeItem, getItemCount, HOTBAR_SLOTS, resolveSlotItem } from './recipes.js';
import { createRng } from './rng.js';
import { generateWorldMap, tileAtWorld } from './worldGen.js';

export function createWorld(seed = 1337) {
  const rng = createRng(seed);
  const map = generateWorldMap(seed);
  const player = createPlayer(map.spawnX, map.spawnY);

  const world = {
    seed,
    rng,
    map,
    player,
    inventory: {
      wood: 4,
      stone: 2,
      berry: 3,
    },
    structures: [],
    enemies: [],
    drops: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    swingArcs: [],
    weatherParticles: [],
    timeSec: DAY_DURATION_SEC * 0.22,
    elapsedPlaySec: 0,
    weather: WEATHER.CLEAR,
    weatherTimer: 32,
    hitStop: 0,
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,
    camX: map.spawnX,
    camY: map.spawnY,
    nextEntityId: 100,
    lastPhase: 'DAY',
    spawnTimer: 2.5,
    bossSpawnedNight: 0,
    gameOver: false,
    victoryDay: 0,
    toastText: 'Gather Timber & Stone [Left Click] — Build Hearth before Dusk!',
    toastTimer: 6.5,
    lastHint: '',
  };

  // Seed initial wildlife in outer perimeter
  for (let i = 0; i < 7; i++) {
    const ang = rng.range(0, Math.PI * 2);
    const dist = rng.range(360, 880);
    const wx = map.spawnX + Math.cos(ang) * dist;
    const wy = map.spawnY + Math.sin(ang) * dist;
    if (tileAtWorld(map, wx, wy) !== BIOME.WATER) {
      spawnEnemy(world, i < 5 ? 'boar' : 'wolf', wx, wy);
    }
  }

  return world;
}

export function getDayState(world) {
  const dayNumber = Math.floor(world.timeSec / DAY_DURATION_SEC) + 1;
  const frac = (world.timeSec % DAY_DURATION_SEC) / DAY_DURATION_SEC;

  let phase = 'NIGHT';
  let darkness = 0.85;
  if (frac < PHASE_BOUNDS.DAWN_END) {
    phase = 'DAWN';
    const t = frac / PHASE_BOUNDS.DAWN_END;
    darkness = 0.68 * (1 - t) + 0.06 * t;
  } else if (frac < PHASE_BOUNDS.DAY_END) {
    phase = 'DAY';
    darkness = 0.04;
  } else if (frac < PHASE_BOUNDS.DUSK_END) {
    phase = 'DUSK';
    const t = (frac - PHASE_BOUNDS.DAY_END) / (PHASE_BOUNDS.DUSK_END - PHASE_BOUNDS.DAY_END);
    darkness = 0.04 + 0.78 * t;
  } else {
    phase = 'NIGHT';
    darkness = 0.84;
  }

  if (world.weather === WEATHER.BLIZZARD) darkness = Math.min(0.9, darkness + 0.12);
  else if (world.weather === WEATHER.ASHFALL) darkness = Math.min(0.88, darkness + 0.08);

  const hourFloat = (frac * 24 + 5) % 24;
  const hh = Math.floor(hourFloat);
  const mm = Math.floor((hourFloat - hh) * 60);
  const clockText = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  return {
    dayNumber,
    frac,
    phase,
    darkness,
    isNight: phase === 'NIGHT',
    isDuskOrNight: phase === 'DUSK' || phase === 'NIGHT',
    clockText,
  };
}

export function pushToast(world, text, duration = 3.2) {
  world.toastText = text;
  world.toastTimer = duration;
}

export function addFloatingText(world, x, y, text, color = '#fff2d6', scale = 1) {
  world.floatingTexts.push({
    x,
    y,
    vy: -36,
    text,
    color,
    life: 0.95,
    maxLife: 0.95,
    scale,
  });
}

export function spawnBurst(world, x, y, color, count = 8, speed = 110, size = 3.5) {
  for (let i = 0; i < count; i++) {
    const ang = world.rng.range(0, Math.PI * 2);
    const spd = world.rng.range(speed * 0.4, speed * 1.15);
    world.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color,
      size: world.rng.range(size * 0.6, size * 1.25),
      life: world.rng.range(0.25, 0.55),
      maxLife: 0.55,
    });
  }
}

export function canPlaceStructureAt(world, kind, wx, wy) {
  const def = STRUCTURE_DEFS[kind];
  if (!def) return false;
  if (Math.hypot(wx - world.player.x, wy - world.player.y) > 155) return false;
  if (wx < 50 || wy < 50 || wx > WORLD_SIZE - 50 || wy > WORLD_SIZE - 50) return false;
  if (tileAtWorld(world.map, wx, wy) === BIOME.WATER) return false;

  for (const node of world.map.nodes) {
    if (node.hp <= 0) continue;
    if (Math.hypot(wx - node.x, wy - node.y) < def.radius + node.radius * 0.7) return false;
  }
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    if (Math.hypot(wx - st.x, wy - st.y) < def.radius + st.radius * 0.9) return false;
  }
  if (Math.hypot(wx - world.player.x, wy - world.player.y) < def.radius + world.player.radius + 2) {
    return false;
  }
  return true;
}

export function placeStructure(world, kind, wx, wy, audio = null) {
  const def = STRUCTURE_DEFS[kind];
  if (!def || !canPlaceStructureAt(world, kind, wx, wy)) return false;
  const st = {
    id: world.nextEntityId++,
    kind,
    name: def.name,
    x: wx,
    y: wy,
    hp: def.maxHp,
    maxHp: def.maxHp,
    radius: def.radius,
    lightRadius: def.lightRadius || 0,
    warmthRadius: def.warmthRadius || 0,
    fuel: def.maxFuel || 0,
    maxFuel: def.maxFuel || 0,
    solid: Boolean(def.solid),
    cooldown: 0,
    aimAngle: 0,
    ammo: kind === 'sentry' ? 28 : 0,
    hitFlash: 0,
  };
  world.structures.push(st);
  world.player.builtTotal += 1;
  spawnBurst(world, wx, wy, '#f2c179', 10, 85, 3);
  addFloatingText(world, wx, wy - 18, `Built ${def.name}`, '#ffd670', 1.05);
  if (audio) audio.build();
  return true;
}

function consumeFoodItem(world, itemId, audio) {
  const def = ITEM_DEFS[itemId];
  if (!def || def.kind !== 'food') return false;
  if (!consumeItem(world.inventory, itemId, 1)) return false;
  const p = world.player;
  p.hunger = Math.min(p.maxHunger, p.hunger + (def.hunger || 0));
  p.hp = Math.max(1, Math.min(p.maxHp, p.hp + (def.hp || 0)));
  p.warmth = Math.min(p.maxWarmth, p.warmth + (def.warmth || 0));
  addFloatingText(world, p.x, p.y - 24, `+${def.hunger} Food`, '#ffd466', 1.05);
  if (def.hp > 0) addFloatingText(world, p.x + 14, p.y - 40, `+${def.hp} HP`, '#7cf29c', 0.95);
  if (def.hp < 0) addFloatingText(world, p.x + 12, p.y - 40, `${def.hp} Raw!`, '#ff6b6b', 0.95);
  spawnBurst(world, p.x, p.y, '#ffbe55', 7, 60, 2.5);
  if (audio) audio.pickup();
  return true;
}

export function triggerFlareCharge(world, tx, ty, audio) {
  if (!consumeItem(world.inventory, 'flare_bomb', 1)) return false;
  const ang = Math.atan2(ty - world.player.y, tx - world.player.x);
  const dist = Math.min(180, Math.hypot(tx - world.player.x, ty - world.player.y));
  const fx = world.player.x + Math.cos(ang) * dist;
  const fy = world.player.y + Math.sin(ang) * dist;

  world.shakeMag = Math.max(world.shakeMag, 9);
  spawnBurst(world, fx, fy, '#ffdf5e', 26, 210, 4.5);
  spawnBurst(world, fx, fy, '#ff6d2e', 18, 150, 3.8);
  addFloatingText(world, fx, fy - 24, 'FLARE BURST!', '#ffe066', 1.2);
  world.player.warmth = Math.min(world.player.maxWarmth, world.player.warmth + 18);

  for (const enemy of world.enemies) {
    if (enemy.hp <= 0) continue;
    if (Math.hypot(enemy.x - fx, enemy.y - fy) <= 170 + enemy.radius) {
      damageEnemy(world, enemy, 46, fx, fy, true, audio);
      enemy.chillTimer = Math.max(enemy.chillTimer, 1.5);
    }
  }
  if (audio) audio.hitEnemy();
  return true;
}

export function damageEnemy(world, enemy, amount, fromX, fromY, ignite = false, audio = null) {
  const finalDmg = Math.round(amount * (enemy.kind === 'wraith' && ignite ? 1.35 : 1));
  enemy.hp -= finalDmg;
  enemy.hitFlash = 0.16;
  enemy.provoked = true;
  if (ignite) enemy.burnTimer = Math.max(enemy.burnTimer, 3.0);

  const ang = Math.atan2(enemy.y - fromY, enemy.x - fromX);
  const knock = enemy.boss ? 28 : 115;
  enemy.vx += Math.cos(ang) * knock;
  enemy.vy += Math.sin(ang) * knock;

  addFloatingText(world, enemy.x, enemy.y - enemy.radius - 8, `-${finalDmg}`, ignite ? '#ff9f43' : '#fff0d1', enemy.boss ? 1.15 : 1);
  spawnBurst(world, enemy.x, enemy.y, ignite ? '#ff7d36' : '#ff595e', 7, 110, 3);
  world.hitStop = Math.max(world.hitStop, enemy.boss ? 0.025 : 0.032);
  world.shakeMag = Math.max(world.shakeMag, enemy.boss ? 5 : 3.5);
  if (audio) audio.hitEnemy();

  if (enemy.hp <= 0) {
    world.player.kills += 1;
    const spec = ENEMY_ARCHETYPES[enemy.kind];
    for (const drop of spec.drops) {
      const qty = world.rng.int(drop.min, drop.max);
      spawnDrop(world, drop.id, qty, enemy.x, enemy.y);
    }
    spawnBurst(world, enemy.x, enemy.y, spec.accent, enemy.boss ? 28 : 14, 150, 4);
    if (enemy.boss) {
      pushToast(world, 'Cinder Colossus felled! Rich Ember & Iron dropped!', 5.0);
    }
  }
}

function performMeleeAction(world, audio) {
  const p = world.player;
  if (p.attackCooldown > 0) return;

  const baseDmg = p.weaponTier >= 2 ? 34 : p.toolTier >= 2 ? 22 : 16;
  const reach = p.weaponTier >= 2 ? 72 : 58;
  const harvestPower = p.toolTier >= 2 ? 18 : 10;

  p.attackTimer = 0.22;
  p.attackCooldown = p.weaponTier >= 2 ? 0.34 : 0.38;
  p.attackArcAngle = p.angle;
  world.swingArcs.push({
    x: p.x,
    y: p.y,
    angle: p.angle,
    reach,
    life: 0.16,
    maxLife: 0.16,
    color: p.weaponTier >= 2 ? '#ff9442' : '#d8e3f0',
  });

  let hitSomething = false;
  for (const enemy of world.enemies) {
    if (enemy.hp <= 0) continue;
    const dx = enemy.x - p.x;
    const dy = enemy.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= reach + enemy.radius) {
      const diff = Math.atan2(Math.sin(Math.atan2(dy, dx) - p.angle), Math.cos(Math.atan2(dy, dx) - p.angle));
      if (Math.abs(diff) <= 1.25 || dist < enemy.radius + 18) {
        damageEnemy(world, enemy, baseDmg, p.x, p.y, p.weaponTier >= 2, audio);
        hitSomething = true;
      }
    }
  }

  for (const node of world.map.nodes) {
    if (node.hp <= 0) continue;
    const dx = node.x - p.x;
    const dy = node.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= reach + node.radius * 0.8) {
      const diff = Math.atan2(Math.sin(Math.atan2(dy, dx) - p.angle), Math.cos(Math.atan2(dy, dx) - p.angle));
      if (Math.abs(diff) <= 1.15) {
        node.hp -= harvestPower;
        node.hitFlash = 0.14;
        node.shake = 0.18;
        hitSomething = true;
        spawnBurst(world, node.x, node.y, node.kind === 'pine' ? '#6da35c' : '#a9b4c2', 6, 85, 2.8);
        if (audio) {
          if (node.kind === 'pine' || node.kind === 'bush') audio.chop();
          else audio.mine();
        }
        if (node.hp <= 0) {
          node.respawnAt = world.elapsedPlaySec + 75;
          spawnDrop(world, node.drop, node.qty, node.x, node.y);
          if (node.bonus && world.rng.chance(0.55)) {
            spawnDrop(world, node.bonus, 1, node.x + 8, node.y - 6);
          }
          world.hitStop = Math.max(world.hitStop, 0.025);
          world.shakeMag = Math.max(world.shakeMag, 2.5);
        }
        break;
      }
    }
  }

  if (!hitSomething && audio) audio.chop();
}

function performRangedShot(world, audio) {
  const p = world.player;
  if (!p.rangedUnlocked || p.attackCooldown > 0) return false;
  if (!consumeItem(world.inventory, 'wood', 1)) {
    pushToast(world, 'Need 1 Timber per Ashwood Arrow!', 2.0);
    return false;
  }
  p.attackCooldown = 0.36;
  const speed = 560;
  spawnProjectile(world, {
    fromPlayer: true,
    kind: 'arrow',
    x: p.x + Math.cos(p.angle) * 18,
    y: p.y + Math.sin(p.angle) * 18,
    vx: Math.cos(p.angle) * speed,
    vy: Math.sin(p.angle) * speed,
    radius: 5,
    damage: 26,
    life: 1.1,
    color: '#ffe38f',
    burn: p.weaponTier >= 2,
  });
  if (audio) audio.shoot();
  return true;
}

export function performContextInteract(world, audio) {
  const p = world.player;
  let nearest = null;
  let minDist = 115;
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    const d = Math.hypot(st.x - p.x, st.y - p.y);
    if (d < minDist) {
      minDist = d;
      nearest = st;
    }
  }
  if (!nearest) return false;

  if ((nearest.kind === 'campfire' || nearest.kind === 'torch_post') && nearest.fuel < 90 && getItemCount(world.inventory, 'wood') > 0) {
    consumeItem(world.inventory, 'wood', 1);
    nearest.fuel = Math.min(100, nearest.fuel + 45);
    addFloatingText(world, nearest.x, nearest.y - 24, '+45% Fuel', '#ffae42', 1.0);
    spawnBurst(world, nearest.x, nearest.y, '#ff9436', 9, 70, 3);
    if (audio) audio.build();
    return true;
  }

  if (nearest.kind === 'campfire' && nearest.fuel > 0 && getItemCount(world.inventory, 'raw_meat') > 0 && getItemCount(world.inventory, 'wood') > 0) {
    consumeItem(world.inventory, 'raw_meat', 1);
    consumeItem(world.inventory, 'wood', 1);
    addItem(world.inventory, 'roast_meat', 1);
    addFloatingText(world, nearest.x, nearest.y - 28, '+1 Seared Cutlet', '#ffd166', 1.05);
    spawnBurst(world, nearest.x, nearest.y, '#ffc15e', 8, 65, 2.5);
    if (audio) audio.craft();
    return true;
  }

  if (nearest.kind === 'sentry' && nearest.ammo < 24 && getItemCount(world.inventory, 'ember') > 0) {
    consumeItem(world.inventory, 'ember', 1);
    nearest.ammo += 18;
    addFloatingText(world, nearest.x, nearest.y - 24, '+18 Sentry Bolts', '#ff8c42', 1.0);
    if (audio) audio.craft();
    return true;
  }

  if (nearest.kind === 'shelter' && p.hunger >= 8 && (p.hp < p.maxHp || p.warmth < p.maxWarmth)) {
    p.hunger = Math.max(0, p.hunger - 4);
    p.hp = Math.min(p.maxHp, p.hp + 16);
    p.warmth = Math.min(p.maxWarmth, p.warmth + 25);
    addFloatingText(world, p.x, p.y - 24, 'Rested +16 HP', '#9bf2aa', 1.0);
    spawnBurst(world, nearest.x, nearest.y, '#ffd584', 8, 60, 2.5);
    if (audio) audio.craft();
    return true;
  }

  if (nearest.hp < nearest.maxHp && (getItemCount(world.inventory, 'wood') > 0 || getItemCount(world.inventory, 'stone') > 0)) {
    if (nearest.kind === 'wall_stone' && getItemCount(world.inventory, 'stone') > 0) consumeItem(world.inventory, 'stone', 1);
    else if (getItemCount(world.inventory, 'wood') > 0) consumeItem(world.inventory, 'wood', 1);
    else return false;
    nearest.hp = Math.min(nearest.maxHp, nearest.hp + 75);
    addFloatingText(world, nearest.x, nearest.y - 20, 'Repaired!', '#7cf29c', 0.95);
    if (audio) audio.build();
    return true;
  }
  return false;
}

export function getNearestInteractHint(world) {
  const p = world.player;
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    if (Math.hypot(st.x - p.x, st.y - p.y) > 115) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel < 80 && getItemCount(world.inventory, 'wood') > 0) {
      return { x: st.x, y: st.y - 36, label: '[F] Refuel Hearth (-1 Timber)' };
    }
    if (st.kind === 'campfire' && st.fuel > 0 && getItemCount(world.inventory, 'raw_meat') > 0 && getItemCount(world.inventory, 'wood') > 0) {
      return { x: st.x, y: st.y - 36, label: '[F] Roast Cutlet' };
    }
    if (st.kind === 'sentry' && st.ammo < 20 && getItemCount(world.inventory, 'ember') > 0) {
      return { x: st.x, y: st.y - 36, label: '[F] Load Ember (+18 Bolts)' };
    }
    if (st.kind === 'shelter' && p.hunger >= 8 && (p.hp < p.maxHp - 4 || p.warmth < 80)) {
      return { x: st.x, y: st.y - 38, label: '[F] Rest (-4 Food -> +16 HP)' };
    }
    if (st.hp < st.maxHp * 0.9 && getItemCount(world.inventory, 'wood') > 0) {
      return { x: st.x, y: st.y - 36, label: '[F] Repair Structure' };
    }
  }
  return null;
}

function updateStructures(world, dt, dayState, audio) {
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    if (st.hitFlash > 0) st.hitFlash = Math.max(0, st.hitFlash - dt);

    if (st.kind === 'campfire' || st.kind === 'torch_post') {
      const rainMult = world.weather === WEATHER.DRIZZLE ? 1.35 : 1.0;
      st.fuel = Math.max(0, st.fuel - 0.72 * rainMult * dt);
    }

    if (st.kind === 'sentry') {
      st.cooldown = Math.max(0, st.cooldown - dt);
      let target = null;
      let bestDist = STRUCTURE_DEFS.sentry.range;
      for (const e of world.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - st.x, e.y - st.y);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
      if (target) {
        st.aimAngle = Math.atan2(target.y - st.y, target.x - st.x);
        if (st.cooldown <= 0 && st.ammo > 0) {
          st.ammo -= 1;
          st.cooldown = STRUCTURE_DEFS.sentry.fireRate;
          const spd = 470;
          spawnProjectile(world, {
            fromPlayer: true,
            kind: 'ember_bolt',
            x: st.x + Math.cos(st.aimAngle) * 18,
            y: st.y + Math.sin(st.aimAngle) * 18,
            vx: Math.cos(st.aimAngle) * spd,
            vy: Math.sin(st.aimAngle) * spd,
            radius: 6,
            damage: STRUCTURE_DEFS.sentry.damage,
            life: 0.9,
            color: '#ff7d36',
            burn: true,
          });
          spawnBurst(world, st.x + Math.cos(st.aimAngle) * 18, st.y + Math.sin(st.aimAngle) * 18, '#ffae42', 4, 70, 2.2);
          if (audio) audio.shoot();
        }
      }
    }
  }
  world.structures = world.structures.filter((s) => s.hp > 0);
}

function updateEnemies(world, dt, dayState, audio) {
  const p = world.player;

  // Wave & wildlife spawning
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    const cap = dayState.isNight ? 8 + dayState.dayNumber * 3 : 7;
    if (world.enemies.length < cap) {
      const ang = world.rng.range(0, Math.PI * 2);
      const dist = world.rng.range(430, 740);
      const sx = p.x + Math.cos(ang) * dist;
      const sy = p.y + Math.sin(ang) * dist;
      if (sx > 80 && sy > 80 && sx < WORLD_SIZE - 80 && sy < WORLD_SIZE - 80 && tileAtWorld(world.map, sx, sy) !== BIOME.WATER) {
        let kind = 'boar';
        if (dayState.isNight) {
          const r = world.rng.next();
          if (dayState.dayNumber >= 2 && r < 0.24) kind = 'brute';
          else if (r < 0.60) kind = 'hound';
          else kind = 'wraith';
        } else if (dayState.phase === 'DUSK') {
          kind = world.rng.chance(0.7) ? 'wolf' : 'boar';
        } else {
          kind = world.rng.chance(0.68) ? 'boar' : 'wolf';
        }
        spawnEnemy(world, kind, sx, sy);
      }
    }
    world.spawnTimer = dayState.isNight ? Math.max(2.0, 4.6 - dayState.dayNumber * 0.45) : 6.5;
  }

  if (dayState.isNight && dayState.dayNumber >= 3 && world.bossSpawnedNight < dayState.dayNumber) {
    const alreadyBoss = world.enemies.some((e) => e.boss && e.hp > 0);
    if (!alreadyBoss) {
      world.bossSpawnedNight = dayState.dayNumber;
      const ang = world.rng.range(-0.6, 0.6);
      const bx = p.x + Math.cos(ang) * 440;
      const by = p.y + Math.sin(ang) * 440;
      spawnEnemy(world, 'colossus', Math.max(120, Math.min(WORLD_SIZE - 120, bx)), Math.max(120, Math.min(WORLD_SIZE - 120, by)));
      pushToast(world, 'THE CINDER COLOSSUS AWAKENS!', 5.0);
      if (audio) audio.bossRoar();
    }
  }

  for (const e of world.enemies) {
    if (e.hp <= 0) continue;
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
    if (e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);
    if (e.attackCooldown > 0) e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    if (e.burnTimer > 0) {
      e.burnTimer = Math.max(0, e.burnTimer - dt);
      e.hp -= 5.5 * dt;
      if (world.rng.chance(0.25)) spawnBurst(world, e.x, e.y, '#ff7d36', 1, 35, 2.2);
      if (e.hp <= 0) {
        damageEnemy(world, e, 1, p.x, p.y, true, null);
        continue;
      }
    }

    // Despawn unprovoked nocturnal threats at dawn
    if (e.nocturnal && !e.boss && dayState.phase === 'DAY' && Math.hypot(e.x - p.x, e.y - p.y) > 480) {
      e.hp = 0;
      continue;
    }

    const distToPlayer = Math.hypot(p.x - e.x, p.y - e.y);
    const aggro = e.provoked || (e.passiveUntilClose ? distToPlayer < 125 : distToPlayer < e.aggroRange);

    if (e.boss && e.windup > 0) {
      e.windup -= dt;
      e.vx *= 0.85;
      e.vy *= 0.85;
      if (e.windup <= 0) {
        world.shakeMag = Math.max(world.shakeMag, 10);
        spawnBurst(world, e.telegraphX, e.telegraphY, '#ff6224', 24, 190, 4.5);
        if (Math.hypot(p.x - e.telegraphX, p.y - e.telegraphY) <= e.telegraphRadius + p.radius) {
          hurtPlayer(world, e.damage, e.telegraphX, e.telegraphY, audio);
        }
        for (const st of world.structures) {
          if (Math.hypot(st.x - e.telegraphX, st.y - e.telegraphY) <= e.telegraphRadius + st.radius) {
            st.hp -= e.damage * 1.4;
            st.hitFlash = 0.2;
          }
        }
        e.telegraphRadius = 0;
      }
      continue;
    }

    let targetX = p.x;
    let targetY = p.y;
    let targetStruct = null;

    if (e.siege || e.ranged === false) {
      const blocking = nearestStructureTarget(e, world, e.siege ? 210 : 72);
      if (blocking && (e.siege || Math.hypot(blocking.x - e.x, blocking.y - e.y) < distToPlayer * 0.85)) {
        targetStruct = blocking;
        targetX = blocking.x;
        targetY = blocking.y;
      }
    }

    const slowMult = e.chillTimer > 0 ? 0.52 : 1.0;
    if (aggro) {
      const ang = Math.atan2(targetY - e.y, targetX - e.x);
      e.angle = ang;
      const desiredRange = e.ranged ? 210 : e.radius + (targetStruct ? targetStruct.radius : p.radius) + 8;
      const distTarget = Math.hypot(targetX - e.x, targetY - e.y);

      if (e.boss) {
        e.specialTimer -= dt;
        if (e.specialTimer <= 0 && distToPlayer < 190) {
          e.windup = 1.05;
          e.telegraphX = p.x;
          e.telegraphY = p.y;
          e.telegraphRadius = 105;
          e.specialTimer = 5.2;
          continue;
        }
      }

      if (distTarget > desiredRange) {
        e.vx += (Math.cos(ang) * e.speed * slowMult - e.vx) * Math.min(1, dt * 8);
        e.vy += (Math.sin(ang) * e.speed * slowMult - e.vy) * Math.min(1, dt * 8);
      } else {
        e.vx *= 0.8;
        e.vy *= 0.8;
        if (e.attackCooldown <= 0) {
          if (e.ranged && !targetStruct) {
            e.attackCooldown = 1.85;
            const spd = 300;
            spawnProjectile(world, {
              fromEnemy: true,
              kind: 'frost_orb',
              x: e.x + Math.cos(ang) * 16,
              y: e.y + Math.sin(ang) * 16,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              radius: 7,
              damage: e.damage,
              life: 1.8,
              color: '#73ecff',
              chill: true,
            });
          } else if (targetStruct) {
            e.attackCooldown = 1.1;
            targetStruct.hp -= e.damage * (e.siege ? 1.5 : 1.0);
            targetStruct.hitFlash = 0.16;
            spawnBurst(world, targetStruct.x, targetStruct.y, '#c9a675', 5, 70, 2.5);
          } else if (distToPlayer <= e.radius + p.radius + 14) {
            e.attackCooldown = 1.05;
            hurtPlayer(world, e.damage, e.x, e.y, audio);
          }
        }
      }
    } else {
      e.wanderTimer -= dt;
      if (e.wanderTimer <= 0) {
        e.wanderTimer = world.rng.range(1.6, 3.8);
        e.wanderAngle += world.rng.range(-1.4, 1.4);
      }
      e.angle = e.wanderAngle;
      e.vx += (Math.cos(e.wanderAngle) * e.speed * 0.34 - e.vx) * Math.min(1, dt * 5);
      e.vy += (Math.sin(e.wanderAngle) * e.speed * 0.34 - e.vy) * Math.min(1, dt * 5);
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;
    resolveCircleCollisions(e, world, e.ranged);
  }

  world.enemies = world.enemies.filter((e) => e.hp > 0);
}

export function hurtPlayer(world, damage, fromX, fromY, audio) {
  const p = world.player;
  if (p.invulnTimer > 0 || world.gameOver) return;
  p.hp = Math.max(0, p.hp - damage);
  p.invulnTimer = 0.45;
  p.hitFlash = 0.25;
  const ang = Math.atan2(p.y - fromY, p.x - fromX);
  p.vx += Math.cos(ang) * 185;
  p.vy += Math.sin(ang) * 185;
  world.shakeMag = Math.max(world.shakeMag, 8);
  addFloatingText(world, p.x, p.y - 24, `-${Math.round(damage)}`, '#ff4757', 1.15);
  spawnBurst(world, p.x, p.y, '#ff4757', 10, 130, 3);
  if (audio) audio.hitPlayer();
  if (p.hp <= 0) {
    world.gameOver = true;
    pushToast(world, 'The Hearth went cold...', 8.0);
  }
}

export function stepWorld(world, input, dt, audio = null) {
  if (world.gameOver) return;

  if (world.toastTimer > 0) world.toastTimer = Math.max(0, world.toastTimer - dt);
  if (world.hitStop > 0) {
    world.hitStop = Math.max(0, world.hitStop - dt);
    return;
  }

  world.timeSec += dt;
  world.elapsedPlaySec += dt;

  const dayState = getDayState(world);
  if (dayState.phase !== world.lastPhase) {
    world.lastPhase = dayState.phase;
    if (dayState.phase === 'DUSK') {
      pushToast(world, 'Dusk falls — light a Hearth & fortify camp!', 4.2);
      if (audio) audio.duskHorn();
    } else if (dayState.phase === 'NIGHT') {
      pushToast(world, `Night ${dayState.dayNumber} — Shadows & Frost Wraiths stalk!`, 4.2);
    } else if (dayState.phase === 'DAWN') {
      pushToast(world, `Day ${dayState.dayNumber} Dawn — Forage Iron & Timber!`, 3.6);
    }
  }

  // Weather state transitions
  world.weatherTimer -= dt;
  if (world.weatherTimer <= 0) {
    world.weatherTimer = world.rng.range(24, 42);
    if (dayState.isNight) {
      world.weather = world.rng.pick([WEATHER.BLIZZARD, WEATHER.ASHFALL, WEATHER.CLEAR]);
    } else {
      world.weather = world.rng.pick([WEATHER.CLEAR, WEATHER.DRIZZLE, WEATHER.ASHFALL]);
    }
  }

  const p = world.player;
  if (p.attackTimer > 0) p.attackTimer = Math.max(0, p.attackTimer - dt);
  if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);

  p.angle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);

  // Dash roll
  if (input.dashPressed && p.dashCooldown <= 0 && p.stamina >= 22) {
    p.stamina -= 22;
    p.dashTimer = 0.16;
    p.dashCooldown = 0.65;
    p.invulnTimer = 0.22;
    const dx = input.moveX || Math.cos(p.angle);
    const dy = input.moveY || Math.sin(p.angle);
    const norm = Math.hypot(dx, dy) || 1;
    p.dashVx = (dx / norm) * 490;
    p.dashVy = (dy / norm) * 490;
    spawnBurst(world, p.x, p.y, '#c7d2e0', 7, 90, 3);
  }

  // Movement & stamina
  const sprinting = input.sprint && (input.moveX !== 0 || input.moveY !== 0) && p.stamina > 3;
  const speed = sprinting ? 242 : 178;
  if (p.dashTimer > 0) {
    p.vx = p.dashVx;
    p.vy = p.dashVy;
  } else {
    const mLen = Math.hypot(input.moveX, input.moveY);
    const tx = mLen > 0 ? (input.moveX / mLen) * speed : 0;
    const ty = mLen > 0 ? (input.moveY / mLen) * speed : 0;
    p.vx += (tx - p.vx) * Math.min(1, dt * 13);
    p.vy += (ty - p.vy) * Math.min(1, dt * 13);
    if (sprinting) p.stamina = Math.max(0, p.stamina - 16 * dt);
    else p.stamina = Math.min(p.maxStamina, p.stamina + (p.hunger > 15 ? 21 : 9) * dt);
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (Math.hypot(p.vx, p.vy) > 15) p.walkPhase += dt * 11;
  resolveCircleCollisions(p, world, false);

  // Actions
  if (input.slotSelect !== null && input.slotSelect >= 0 && input.slotSelect < HOTBAR_SLOTS.length) {
    p.selectedSlot = input.slotSelect;
  }
  if (input.rangedPressed) performRangedShot(world, audio);
  if (input.primaryHeld) performMeleeAction(world, audio);
  if (input.interactPressed) performContextInteract(world, audio);

  if (input.quickEatPressed) {
    if (!consumeFoodItem(world, 'ember_stew', audio) &&
        !consumeFoodItem(world, 'roast_meat', audio) &&
        !consumeFoodItem(world, 'berry', audio)) {
      pushToast(world, 'No safe food! Forage Berries or roast Meat.', 2.0);
    }
  }

  if (input.secondaryPressed) {
    const active = resolveSlotItem(world, p.selectedSlot);
    if (active && active.kind === 'item' && active.count > 0) {
      const def = ITEM_DEFS[active.id];
      if (def.kind === 'food') consumeFoodItem(world, active.id, audio);
      else if (active.id === 'flare_bomb') triggerFlareCharge(world, input.aimWorldX, input.aimWorldY, audio);
      else if (def.kind === 'build') {
        if (placeStructure(world, def.structure, input.aimWorldX, input.aimWorldY, audio)) {
          consumeItem(world.inventory, active.id, 1);
        } else {
          pushToast(world, 'Move closer or pick clear ground to build!', 1.8);
        }
      }
    }
  }

  // Hunger, Warmth, & Health triage
  let sheltered = false;
  let warmingRate = 0;
  for (const st of world.structures) {
    if (st.hp <= 0 || st.warmthRadius <= 0) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel <= 0) continue;
    const dist = Math.hypot(st.x - p.x, st.y - p.y);
    if (dist <= st.warmthRadius) {
      if (st.kind === 'shelter') sheltered = true;
      warmingRate += st.kind === 'campfire' ? 16 : st.kind === 'shelter' ? 6 : 9;
    }
  }

  const hungerDrain = (sprinting ? 1.15 : 0.65) * (sheltered ? 0.7 : 1.0);
  p.hunger = Math.max(0, p.hunger - hungerDrain * dt);

  let ambientDrain = dayState.phase === 'DAY' ? -0.35 : dayState.phase === 'DAWN' ? 0.55 : dayState.phase === 'DUSK' ? 1.55 : 3.2;
  if (world.weather === WEATHER.BLIZZARD) ambientDrain += sheltered ? 0.7 : 2.9;
  else if (world.weather === WEATHER.DRIZZLE) ambientDrain += sheltered ? 0.2 : 0.9;
  if (tileAtWorld(world.map, p.x, p.y) === BIOME.FROST) ambientDrain += 1.0;
  if (p.cloakTier >= 1 && ambientDrain > 0) ambientDrain *= 0.5;

  p.warmth = Math.max(0, Math.min(p.maxWarmth, p.warmth + (warmingRate - ambientDrain) * dt));

  if (p.warmth <= 0) {
    p.hp = Math.max(0, p.hp - 3.8 * dt);
    if (p.hp <= 0) world.gameOver = true;
  } else if (p.hunger <= 0) {
    p.hp = Math.max(0, p.hp - 2.4 * dt);
    if (p.hp <= 0) world.gameOver = true;
  } else if (p.hunger >= 58 && p.warmth >= 48 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + 1.9 * dt);
  }

  // Resource respawns & hit flash
  for (const node of world.map.nodes) {
    if (node.hitFlash > 0) node.hitFlash = Math.max(0, node.hitFlash - dt);
    if (node.shake > 0) node.shake = Math.max(0, node.shake - dt);
    if (node.hp <= 0 && world.elapsedPlaySec >= node.respawnAt) {
      if (Math.hypot(node.x - p.x, node.y - p.y) > 420) {
        node.hp = node.maxHp;
      }
    }
  }

  // Drops magnet pickup
  for (const drop of world.drops) {
    drop.age += dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vx *= 0.88;
    drop.vy *= 0.88;
    const d = Math.hypot(p.x - drop.x, p.y - drop.y);
    if (d < 85 && drop.age > 0.16) {
      const ang = Math.atan2(p.y - drop.y, p.x - drop.x);
      drop.x += Math.cos(ang) * 290 * dt;
      drop.y += Math.sin(ang) * 290 * dt;
    }
    if (d < 22 && drop.age > 0.16) {
      const added = addItem(world.inventory, drop.itemId, drop.qty);
      if (added > 0) {
        p.gatheredTotal += added;
        const name = ITEM_DEFS[drop.itemId].name;
        addFloatingText(world, p.x, p.y - 26, `+${added} ${name}`, '#b8f28f', 0.96);
        if (audio) audio.pickup();
      }
      drop.qty = 0;
    }
  }
  world.drops = world.drops.filter((d) => d.qty > 0);

  // Projectiles
  for (const proj of world.projectiles) {
    proj.life -= dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    if (proj.fromPlayer) {
      for (const e of world.enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - proj.x, e.y - proj.y) <= e.radius + proj.radius) {
          damageEnemy(world, e, proj.damage, proj.x, proj.y, proj.burn, audio);
          proj.life = 0;
          break;
        }
      }
    } else if (proj.fromEnemy) {
      if (Math.hypot(p.x - proj.x, p.y - proj.y) <= p.radius + proj.radius) {
        hurtPlayer(world, proj.damage, proj.x, proj.y, audio);
        if (proj.chill) p.warmth = Math.max(0, p.warmth - 9);
        proj.life = 0;
      } else {
        for (const st of world.structures) {
          if (st.hp > 0 && Math.hypot(st.x - proj.x, st.y - proj.y) <= st.radius + proj.radius) {
            st.hp -= proj.damage * 0.7;
            st.hitFlash = 0.14;
            proj.life = 0;
            break;
          }
        }
      }
    }
  }
  world.projectiles = world.projectiles.filter((pr) => pr.life > 0);

  updateStructures(world, dt, dayState, audio);
  updateEnemies(world, dt, dayState, audio);

  // Visual particles & texts
  for (const pt of world.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.92;
    pt.vy *= 0.92;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);

  for (const ft of world.floatingTexts) {
    ft.life -= dt;
    ft.y += ft.vy * dt;
  }
  world.floatingTexts = world.floatingTexts.filter((ft) => ft.life > 0);

  for (const arc of world.swingArcs) arc.life -= dt;
  world.swingArcs = world.swingArcs.filter((a) => a.life > 0);

  // Camera look-ahead toward mouse aim so incoming threats appear clearly
  const leadX = Math.max(-75, Math.min(75, (input.aimWorldX - p.x) * 0.16));
  const leadY = Math.max(-55, Math.min(55, (input.aimWorldY - p.y) * 0.16));
  world.camX += (p.x + leadX - world.camX) * Math.min(1, dt * 8);
  world.camY += (p.y + leadY - world.camY) * Math.min(1, dt * 8);

  if (world.shakeMag > 0.1) {
    world.shakeMag *= Math.pow(0.04, dt);
    world.shakeX = world.rng.range(-world.shakeMag, world.shakeMag);
    world.shakeY = world.rng.range(-world.shakeMag, world.shakeMag);
  } else {
    world.shakeMag = 0;
    world.shakeX = 0;
    world.shakeY = 0;
  }
}
