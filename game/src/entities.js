import { BIOME, ENEMY_ARCHETYPES, WORLD_SIZE } from './constants.js';
import { tileAtWorld } from './worldGen.js';

export function createPlayer(spawnX, spawnY) {
  return {
    x: spawnX,
    y: spawnY,
    vx: 0,
    vy: 0,
    radius: 15,
    angle: -0.4,
    hp: 100,
    maxHp: 100,
    hunger: 92,
    maxHunger: 100,
    warmth: 90,
    maxWarmth: 100,
    stamina: 100,
    maxStamina: 100,
    toolTier: 1,
    weaponTier: 1,
    cloakTier: 0,
    rangedUnlocked: 0,
    attackTimer: 0,
    attackCooldown: 0,
    attackArcAngle: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashVx: 0,
    dashVy: 0,
    invulnTimer: 0,
    hitFlash: 0,
    walkPhase: 0,
    selectedSlot: 0,
    kills: 0,
    gatheredTotal: 0,
    builtTotal: 0,
  };
}

export function spawnEnemy(world, kind, x, y) {
  const spec = ENEMY_ARCHETYPES[kind];
  if (!spec) return null;
  const enemy = {
    id: world.nextEntityId++,
    kind,
    name: spec.name,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: spec.radius,
    hp: spec.hp,
    maxHp: spec.hp,
    speed: spec.speed,
    damage: spec.damage,
    aggroRange: spec.aggroRange,
    angle: 0,
    attackCooldown: 0.5,
    windup: 0,
    specialTimer: spec.boss ? 4.5 : 2.2,
    telegraphX: x,
    telegraphY: y,
    telegraphRadius: 0,
    hitFlash: 0,
    chillTimer: 0,
    burnTimer: 0,
    wanderAngle: world.rng.range(0, Math.PI * 2),
    wanderTimer: world.rng.range(1, 3),
    boss: Boolean(spec.boss),
    ranged: Boolean(spec.ranged),
    siege: Boolean(spec.siege),
    nocturnal: Boolean(spec.nocturnal),
    passiveUntilClose: Boolean(spec.passiveUntilClose),
    provoked: false,
  };
  world.enemies.push(enemy);
  return enemy;
}

export function spawnDrop(world, itemId, qty, x, y) {
  const angle = world.rng.range(0, Math.PI * 2);
  const impulse = world.rng.range(45, 95);
  world.drops.push({
    id: world.nextEntityId++,
    itemId,
    qty,
    x,
    y,
    vx: Math.cos(angle) * impulse,
    vy: Math.sin(angle) * impulse,
    age: 0,
    bobOffset: world.rng.range(0, Math.PI * 2),
  });
}

export function spawnProjectile(world, opts) {
  world.projectiles.push({
    id: world.nextEntityId++,
    fromPlayer: Boolean(opts.fromPlayer),
    fromEnemy: Boolean(opts.fromEnemy),
    kind: opts.kind || 'ember_bolt',
    x: opts.x,
    y: opts.y,
    vx: opts.vx,
    vy: opts.vy,
    radius: opts.radius || 6,
    damage: opts.damage || 16,
    life: opts.life || 1.4,
    color: opts.color || '#ff9436',
    burn: Boolean(opts.burn),
    chill: Boolean(opts.chill),
  });
}

export function resolveCircleCollisions(entity, world, ignoreWalls = false) {
  const margin = entity.radius + 16;
  entity.x = Math.max(margin, Math.min(WORLD_SIZE - margin, entity.x));
  entity.y = Math.max(margin, Math.min(WORLD_SIZE - margin, entity.y));

  if (tileAtWorld(world.map, entity.x, entity.y) === BIOME.WATER) {
    entity.x -= entity.vx * 0.02;
    entity.y -= entity.vy * 0.02;
  }

  for (const node of world.map.nodes) {
    if (node.hp <= 0) continue;
    const dx = entity.x - node.x;
    const dy = entity.y - node.y;
    const minDist = entity.radius + node.radius * 0.72;
    const d2 = dx * dx + dy * dy;
    if (d2 < minDist * minDist && d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = minDist - d;
      entity.x += (dx / d) * push;
      entity.y += (dy / d) * push;
    }
  }

  if (!ignoreWalls) {
    for (const st of world.structures) {
      if (st.hp <= 0 || !st.solid) continue;
      const dx = entity.x - st.x;
      const dy = entity.y - st.y;
      const minDist = entity.radius + st.radius * 0.86;
      const d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = minDist - d;
        entity.x += (dx / d) * push;
        entity.y += (dy / d) * push;
      }
    }
  }
}

export function nearestStructureTarget(enemy, world, maxRange) {
  let best = null;
  let bestDist = maxRange;
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    const d = Math.hypot(st.x - enemy.x, st.y - enemy.y);
    if (d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  return best;
}
