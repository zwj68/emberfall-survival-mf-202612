import { BIOME, STRUCTURE_DEFS, TILE_SIZE, VIEW_H, VIEW_W, WORLD_SIZE, WORLD_TILES } from './constants.js';
import { createLightBuffer, renderLightingLayer, updateAndDrawWeather } from './lighting.js';
import { resolveSlotItem } from './recipes.js';
import { drawCreature, drawItemIcon, drawResourceNode, drawStructure, drawSurvivor } from './sprites.js';
import { canPlaceStructureAt, getDayState, getNearestInteractHint } from './survivalSim.js';

const BIOME_COLORS = {
  [BIOME.WATER]: ['#1b4668', '#204f73', '#1d496b'],
  [BIOME.TIMBERLAND]: ['#2d4c39', '#31523d', '#294634'],
  [BIOME.BASALT]: ['#444b57', '#4a525f', '#3f4652'],
  [BIOME.FROST]: ['#768ea3', '#7d95aa', '#6f879c'],
  [BIOME.ASH]: ['#372f33', '#3e353a', '#312a2e'],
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

      // Soft organic biome feathering at neighbor edges
      if (tx > 0) {
        const leftB = world.map.tiles[ty * WORLD_TILES + (tx - 1)];
        if (leftB !== biome && leftB !== BIOME.WATER && biome !== BIOME.WATER) {
          ctx.fillStyle = BIOME_COLORS[leftB][0];
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          ctx.arc(wx + 2, wy + TILE_SIZE * 0.5, 18, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      if (ty > 0) {
        const upB = world.map.tiles[(ty - 1) * WORLD_TILES + tx];
        if (upB !== biome && upB !== BIOME.WATER && biome !== BIOME.WATER) {
          ctx.fillStyle = BIOME_COLORS[upB][0];
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          ctx.arc(wx + TILE_SIZE * 0.5, wy + 2, 18, 0, Math.PI);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      if (biome === BIOME.WATER) {
        const up = ty > 0 ? world.map.tiles[(ty - 1) * WORLD_TILES + tx] : BIOME.WATER;
        if (up !== BIOME.WATER) {
          ctx.fillStyle = 'rgba(186, 228, 252, 0.3)';
          ctx.fillRect(wx, wy, TILE_SIZE + 1, 5);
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
      ctx.fillStyle = 'rgba(230, 245, 255, 0.28)';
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

  // Beaten-earth Sanctuary Camp Clearing + Ancient Rune Stones
  const cx = WORLD_SIZE * 0.5;
  const cy = WORLD_SIZE * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(116, 92, 66, 0.26)';
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(218, 188, 134, 0.26)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(145, 152, 165, 0.38)';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94, 6.5, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = e.boss ? 'rgba(255, 110, 36, 0.95)' : 'rgba(255, 72, 88, 0.85)';
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-7, -7);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 7);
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
        ctx.fillStyle = 'rgba(255, 224, 130, 0.22)';
        ctx.beginPath();
        ctx.arc(drop.x, drop.y + bob, 13, 0, Math.PI * 2);
        ctx.fill();
        drawItemIcon(ctx, drop.itemId, drop.x, drop.y + bob, 18, world.player);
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
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(arc.x, arc.y, arc.reach * 0.86, arc.angle - 1.0, arc.angle + 1.0);
    ctx.stroke();
    ctx.restore();
  }

  for (const pr of world.projectiles) {
    ctx.save();
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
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
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillText(ft.text, ft.x + 1.2, ft.y + 1.2);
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
