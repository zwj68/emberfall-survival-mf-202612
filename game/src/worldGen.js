import { BIOME, TILE_SIZE, WORLD_SIZE, WORLD_TILES } from './constants.js';
import { createRng, fbm2D } from './rng.js';

export function generateWorldMap(seed) {
  const rng = createRng(seed);
  const tiles = new Uint8Array(WORLD_TILES * WORLD_TILES);
  const decorations = [];
  const nodes = [];
  const centerX = WORLD_TILES / 2;
  const centerY = WORLD_TILES / 2;

  for (let ty = 0; ty < WORLD_TILES; ty++) {
    for (let tx = 0; tx < WORLD_TILES; tx++) {
      const dx = (tx - centerX) / (WORLD_TILES * 0.5);
      const dy = (ty - centerY) / (WORLD_TILES * 0.5);
      const dist = Math.hypot(dx, dy);
      const elev = fbm2D(tx * 0.09 + 11.4, ty * 0.09 - 7.1, seed, 3);
      const temp = fbm2D(tx * 0.07 - 3.2, ty * 0.07 + 19.3, seed + 511, 2);

      let biome = BIOME.TIMBERLAND;
      const lakeDist = Math.hypot(tx - (centerX + 8.5), ty - (centerY - 4.5));
      if (dist > 0.94 || (dist > 0.72 && elev < 0.27) || lakeDist < 2.8) {
        biome = BIOME.WATER;
      } else if (dist > 0.16) {
        if (dx > 0.14 && temp < 0.52) biome = BIOME.FROST;
        else if (dy > 0.15 && elev > 0.54) biome = BIOME.BASALT;
        else if (dx < -0.15 && dy < -0.12 && elev > 0.48) biome = BIOME.ASH;
        else if (elev > 0.64) biome = BIOME.BASALT;
        else if (temp < 0.34) biome = BIOME.FROST;
        else if (dist > 0.62 && temp > 0.65) biome = BIOME.ASH;
      }
      tiles[ty * WORLD_TILES + tx] = biome;
    }
  }

  let nextNodeId = 1;
  const occupied = new Set();
  const keyOf = (tx, ty) => `${tx},${ty}`;

  const addNode = (tx, ty, kind, rngLocal) => {
    if (tx <= 2 || ty <= 2 || tx >= WORLD_TILES - 3 || ty >= WORLD_TILES - 3) return;
    if (tiles[ty * WORLD_TILES + tx] === BIOME.WATER) return;
    const k = keyOf(tx, ty);
    if (occupied.has(k)) return;
    occupied.add(k);
    const px = (tx + 0.5) * TILE_SIZE + rngLocal.range(-8, 8);
    const py = (ty + 0.5) * TILE_SIZE + rngLocal.range(-8, 8);
    const specs = {
      pine: { hp: 36, radius: 19, drop: 'wood', qty: 3, bonus: null, color: '#2b593f' },
      bush: { hp: 18, radius: 14, drop: 'berry', qty: 3, bonus: 'wood', color: '#3b6b47' },
      boulder: { hp: 46, radius: 20, drop: 'stone', qty: 3, bonus: null, color: '#6b7482' },
      iron_vein: { hp: 58, radius: 20, drop: 'iron', qty: 2, bonus: 'stone', color: '#4c7b96' },
      cinder_geode: { hp: 62, radius: 19, drop: 'ember', qty: 2, bonus: 'iron', color: '#c44d29' },
    }[kind];
    nodes.push({
      id: nextNodeId++,
      kind,
      x: px,
      y: py,
      hp: specs.hp,
      maxHp: specs.hp,
      radius: specs.radius,
      drop: specs.drop,
      qty: specs.qty,
      bonus: specs.bonus,
      hitFlash: 0,
      shake: 0,
      scale: rngLocal.range(0.92, 1.12),
      respawnAt: 0,
    });
  };

  // Guarantee accessible starter resources just outside the Sanctuary clearing
  const starterRing = [
    [30, 32, 'pine'], [41, 31, 'pine'], [30, 39, 'pine'], [42, 38, 'pine'],
    [32, 40, 'bush'], [39, 31, 'bush'], [41, 40, 'bush'],
    [31, 36, 'boulder'], [41, 35, 'boulder'], [36, 30, 'boulder'],
    [34, 29, 'iron_vein'], [42, 33, 'cinder_geode'],
  ];
  for (const [tx, ty, kind] of starterRing) {
    addNode(tx, ty, kind, rng);
  }

  for (let ty = 2; ty < WORLD_TILES - 2; ty++) {
    for (let tx = 2; tx < WORLD_TILES - 2; tx++) {
      const distTiles = Math.hypot(tx - centerX, ty - centerY);
      if (distTiles < 4.4) continue;
      const biome = tiles[ty * WORLD_TILES + tx];
      if (biome === BIOME.WATER) continue;

      const roll = rng.next();
      if (biome === BIOME.TIMBERLAND) {
        if (roll < 0.085) addNode(tx, ty, 'pine', rng);
        else if (roll < 0.118) addNode(tx, ty, 'bush', rng);
        else if (roll < 0.138) addNode(tx, ty, 'boulder', rng);
        else if (roll < 0.145 && distTiles > 10) addNode(tx, ty, 'iron_vein', rng);
      } else if (biome === BIOME.BASALT) {
        if (roll < 0.082) addNode(tx, ty, 'boulder', rng);
        else if (roll < 0.128) addNode(tx, ty, 'iron_vein', rng);
        else if (roll < 0.146) addNode(tx, ty, 'pine', rng);
        else if (roll < 0.158) addNode(tx, ty, 'cinder_geode', rng);
      } else if (biome === BIOME.FROST) {
        if (roll < 0.055) addNode(tx, ty, 'pine', rng);
        else if (roll < 0.088) addNode(tx, ty, 'boulder', rng);
        else if (roll < 0.115) addNode(tx, ty, 'bush', rng);
        else if (roll < 0.132) addNode(tx, ty, 'cinder_geode', rng);
      } else if (biome === BIOME.ASH) {
        if (roll < 0.058) addNode(tx, ty, 'cinder_geode', rng);
        else if (roll < 0.105) addNode(tx, ty, 'boulder', rng);
        else if (roll < 0.135) addNode(tx, ty, 'iron_vein', rng);
      }

      if (rng.chance(0.16)) {
        decorations.push({
          x: (tx + rng.range(0.15, 0.85)) * TILE_SIZE,
          y: (ty + rng.range(0.15, 0.85)) * TILE_SIZE,
          biome,
          kind: rng.int(0, 2),
          size: rng.range(4, 10),
        });
      }
    }
  }

  return {
    tiles,
    nodes,
    decorations,
    spawnX: WORLD_SIZE * 0.5,
    spawnY: WORLD_SIZE * 0.5 + 36,
  };
}

export function tileAtWorld(worldMap, wx, wy) {
  const tx = Math.floor(wx / TILE_SIZE);
  const ty = Math.floor(wy / TILE_SIZE);
  if (tx < 0 || ty < 0 || tx >= WORLD_TILES || ty >= WORLD_TILES) return BIOME.WATER;
  return worldMap.tiles[ty * WORLD_TILES + tx];
}
