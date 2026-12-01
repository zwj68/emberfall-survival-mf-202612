import { BIOME, STRUCTURE_DEFS, TILE_SIZE, VIEW_H, VIEW_W, WORLD_SIZE, WORLD_TILES } from './constants.js';
import { createLightBuffer, renderLightingLayer, updateAndDrawWeather } from './lighting.js';
import { resolveSlotItem } from './recipes.js';
import { drawCreature, drawItemIcon, drawResourceNode, drawStructure, drawSurvivor } from './sprites.js';
import { canPlaceStructureAt, getDayState, getNearestInteractHint } from './survivalSim.js';

const BIOME_COLORS = {
  [BIOME.WATER]: ['#1a4669', '#1e4f75', '#173f5e'],
  [BIOME.TIMBERLAND]: ['#2a4a37', '#2f523d', '#264331'],
  [BIOME.BASALT]: ['#434a57', '#4a5260', '#3d4450'],
  [BIOME.FROST]: ['#748ca1', '#7d96ab', '#6c8398'],
  [BIOME.ASH]: ['#362e33', '#3d343a', '#2f282c'],
};

export function createRenderer() {
  return {
    lightBuf: createLightBuffer(),
  };
}

function tileHash(tx, ty) {
  let n = (tx * 374761393 + ty * 668265263) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function drawTerrain(ctx, world, camLeft, camTop) {
  const minTx = Math.max(0, Math.floor(camLeft / TILE_SIZE) - 1);
  const maxTx = Math.min(WORLD_TILES - 1, Math.ceil((camLeft + VIEW_W) / TILE_SIZE) + 1);
  const minTy = Math.max(0, Math.floor(camTop / TILE_SIZE) - 1);
  const maxTy = Math.min(WORLD_TILES - 1, Math.ceil((camTop + VIEW_H) / TILE_SIZE) + 1);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const biome = world.map.tiles[ty * WORLD_TILES + tx];
      const palette = BIOME_COLORS[biome] || BIOME_COLORS[BIOME.TIMBERLAND];
      const h = tileHash(tx, ty);
      const toneIdx = h < 0.45 ? 0 : h < 0.8 ? 1 : 2;
      const wx = tx * TILE_SIZE;
      const wy = ty * TILE_SIZE;
      ctx.fillStyle = palette[toneIdx];
      ctx.fillRect(wx, wy, TILE_SIZE + 1, TILE_SIZE + 1);

      // Painted terrain micro-patches & biome signatures
      if (biome === BIOME.TIMBERLAND && h > 0.62) {
        ctx.fillStyle = 'rgba(65, 110, 72, 0.24)';
        ctx.beginPath();
        ctx.ellipse(wx + 24, wy + 24, 15, 10, h * 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === BIOME.FROST && h > 0.52) {
        ctx.fillStyle = 'rgba(218, 240, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(wx + 22, wy + 26, 18, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === BIOME.ASH && h > 0.72) {
        // Glowing magma fissure crack
        ctx.strokeStyle = 'rgba(255, 104, 34, 0.34)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + 10, wy + 16);
        ctx.lineTo(wx + 26, wy + 26);
        ctx.lineTo(wx + 38, wy + 20);
        ctx.stroke();
      } else if (biome === BIOME.WATER) {
        const wave = Math.sin(world.elapsedPlaySec * 2.2 + tx + ty) * 3;
        ctx.fillStyle = 'rgba(135, 200, 245, 0.16)';
        ctx.fillRect(wx + 8 + wave, wy + 18, 22, 3);
      }

      // Soft rounded biome feathering & shoreline beaches
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = tx + dx;
        const ny = ty + dy;
        if (nx < 0 || ny < 0 || nx >= WORLD_TILES || ny >= WORLD_TILES) continue;
        const nb = world.map.tiles[ny * WORLD_TILES + nx];
        if (nb === biome) continue;
        if (biome === BIOME.WATER && nb !== BIOME.WATER) {
          // Clean shoreline bank & waterline foam trim without overlapping discs
          ctx.fillStyle = nb === BIOME.FROST ? '#9bb7c7' : '#7b8a7a';
          const rx = dx > 0 ? wx + TILE_SIZE - 5 : wx;
          const ry = dy > 0 ? wy + TILE_SIZE - 5 : wy;
          const rw = dx !== 0 ? 6 : TILE_SIZE + 1;
          const rh = dy !== 0 ? 6 : TILE_SIZE + 1;
          ctx.fillRect(rx, ry, rw, rh);
          ctx.fillStyle = 'rgba(218, 242, 255, 0.42)';
          ctx.fillRect(
            dx > 0 ? wx + TILE_SIZE - 8 : dx < 0 ? wx + 5 : wx + 4,
            dy > 0 ? wy + TILE_SIZE - 8 : dy < 0 ? wy + 5 : wy + 4,
            dx !== 0 ? 2 : TILE_SIZE - 8,
            dy !== 0 ? 2 : TILE_SIZE - 8
          );
        } else if (nb !== BIOME.WATER && biome !== BIOME.WATER) {
          ctx.fillStyle = BIOME_COLORS[nb][0];
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.arc(wx + TILE_SIZE * (0.5 + dx * 0.45), wy + TILE_SIZE * (0.5 + dy * 0.45), 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  for (const dec of world.map.decorations) {
    if (dec.x < camLeft - 20 || dec.x > camLeft + VIEW_W + 20 || dec.y < camTop - 20 || dec.y > camTop + VIEW_H + 20) continue;
    if (dec.biome === BIOME.TIMBERLAND) {
      ctx.fillStyle = 'rgba(20, 42, 26, 0.36)';
      ctx.fillRect(dec.x, dec.y, 3, dec.size * 0.7);
      ctx.fillRect(dec.x + 4, dec.y + 1, 2, dec.size * 0.55);
    } else if (dec.biome === BIOME.FROST) {
      ctx.fillStyle = 'rgba(230, 245, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(dec.x, dec.y, dec.size, dec.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(18, 18, 24, 0.28)';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, dec.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Beaten-earth Sanctuary Clearing + Flagstone Ring
  const cx = WORLD_SIZE * 0.5;
  const cy = WORLD_SIZE * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(116, 92, 66, 0.32)';
  ctx.beginPath();
  ctx.arc(cx, cy, 134, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(218, 188, 134, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(145, 152, 165, 0.45)';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 98, cy + Math.sin(a) * 98, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWallConnectors(ctx, world) {
  const walls = world.structures.filter((s) => s.hp > 0 && (s.kind === 'wall_wood' || s.kind === 'wall_stone'));
  ctx.save();
  for (let i = 0; i < walls.length; i++) {
    for (let j = i + 1; j < walls.length; j++) {
      const a = walls[i];
      const b = walls[j];
      if (a.kind !== b.kind) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) <= 74) {
        ctx.strokeStyle = a.kind === 'wall_stone' ? '#515b69' : '#5e381e';
        ctx.lineWidth = a.kind === 'wall_stone' ? 16 : 13;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPlacementPreview(ctx, world, input) {
  const slot = resolveSlotItem(world, world.player.selectedSlot);
  if (!slot || slot.kind !== 'item' || slot.count <= 0) return;
  const activeId = slot.id;
  const def = STRUCTURE_DEFS[activeId];
  if (!def) return;

  const wx = input.aimWorldX;
  const wy = input.aimWorldY;
  const ok = canPlaceStructureAt(world, activeId, wx, wy);

  ctx.save();
  ctx.translate(wx, wy);
  ctx.strokeStyle = ok ? 'rgba(110, 235, 145, 0.85)' : 'rgba(255, 85, 85, 0.85)';
  ctx.fillStyle = ok ? 'rgba(110, 235, 145, 0.16)' : 'rgba(255, 85, 85, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, def.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const aura = def.range || def.warmthRadius || 0;
  if (aura > 0) {
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = ok ? 'rgba(255, 188, 92, 0.45)' : 'rgba(255, 90, 90, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, aura, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOffscreenThreatChevrons(ctx, world, camLeft, camTop) {
  const cx = camLeft + VIEW_W * 0.5;
  const cy = camTop + VIEW_H * 0.5;
  for (const e of world.enemies) {
    if (e.hp <= 0) continue;
    const sx = e.x - camLeft;
    const sy = e.y - camTop;
    if (sx >= 24 && sx <= VIEW_W - 24 && sy >= 24 && sy <= VIEW_H - 24) continue;
    const dist = Math.hypot(e.x - cx, e.y - cy);
    if (dist > 820 && !e.boss) continue;

    const ang = Math.atan2(e.y - cy, e.x - cx);
    const ex = Math.max(36, Math.min(VIEW_W - 36, VIEW_W * 0.5 + Math.cos(ang) * (VIEW_W * 0.46)));
    const ey = Math.max(76, Math.min(VIEW_H - 96, VIEW_H * 0.5 + Math.sin(ang) * (VIEW_H * 0.44)));

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    ctx.fillStyle = e.boss ? 'rgba(255, 110, 36, 0.95)' : 'rgba(255, 72, 88, 0.88)';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -7.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function renderWorld(ctx, renderer, world, input, dt) {
  const dayState = getDayState(world);
  const camLeft = world.camX - VIEW_W * 0.5 + world.shakeX;
  const camTop = world.camY - VIEW_H * 0.5 + world.shakeY;

  ctx.save();
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(-camLeft, -camTop);

  drawTerrain(ctx, world, camLeft, camTop);
  drawWallConnectors(ctx, world);
  drawPlacementPreview(ctx, world, input);

  const drawables = [];
  for (const node of world.map.nodes) {
    if (node.hp <= 0) continue;
    if (node.x < camLeft - 60 || node.x > camLeft + VIEW_W + 60 || node.y < camTop - 60 || node.y > camTop + VIEW_H + 60) continue;
    drawables.push({ y: node.y, draw: () => drawResourceNode(ctx, node, world.elapsedPlaySec) });
  }
  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    drawables.push({ y: st.y, draw: () => drawStructure(ctx, st, world.elapsedPlaySec) });
  }
  for (const drop of world.drops) {
    drawables.push({
      y: drop.y,
      draw: () => {
        const bob = Math.sin(world.elapsedPlaySec * 4.5 + drop.bobOffset) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 224, 130, 0.25)';
        ctx.beginPath();
        ctx.arc(drop.x, drop.y + bob, 14, 0, Math.PI * 2);
        ctx.fill();
        drawItemIcon(ctx, drop.itemId, drop.x, drop.y + bob, 19, world.player);
        ctx.restore();
      },
    });
  }
  drawables.push({ y: world.player.y, draw: () => drawSurvivor(ctx, world.player, world.elapsedPlaySec) });
  for (const enemy of world.enemies) {
    if (enemy.hp <= 0) continue;
    drawables.push({ y: enemy.y, draw: () => drawCreature(ctx, enemy, world.elapsedPlaySec) });
  }

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  for (const arc of world.swingArcs) {
    const alpha = arc.life / arc.maxLife;
    ctx.save();
    ctx.strokeStyle = arc.color;
    ctx.globalAlpha = alpha * 0.88;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(arc.x, arc.y, arc.reach * 0.88, arc.angle - 1.05, arc.angle + 1.05);
    ctx.stroke();
    ctx.restore();
  }

  // Projectiles with crisp tracer tails
  for (const pr of world.projectiles) {
    const vLen = Math.hypot(pr.vx, pr.vy) || 1;
    const tx = pr.x - (pr.vx / vLen) * 26;
    const ty = pr.y - (pr.vy / vLen) * 26;
    ctx.save();
    const grad = ctx.createLinearGradient(tx, ty, pr.x, pr.y);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, pr.color);
    ctx.strokeStyle = grad;
    ctx.lineWidth = pr.radius * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(pr.x, pr.y);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pt of world.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const hint = getNearestInteractHint(world);
  if (hint && world.floatingTexts.length === 0) {
    ctx.save();
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(hint.label).width + 18;
    ctx.fillStyle = 'rgba(14, 18, 26, 0.88)';
    ctx.strokeStyle = '#c49b56';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(hint.x - w * 0.5, hint.y - 12, w, 24, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe5a3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint.label, hint.x, hint.y);
    ctx.restore();
  }

  for (const ft of world.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife);
    ctx.font = `bold ${Math.round(14 * ft.scale)}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillText(ft.text, ft.x + 1.4, ft.y + 1.4);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  renderLightingLayer(ctx, renderer.lightBuf, world, dayState, camLeft, camTop);
  updateAndDrawWeather(ctx, world, dt, camLeft, camTop);
  drawOffscreenThreatChevrons(ctx, world, camLeft, camTop);

  ctx.restore();
}
