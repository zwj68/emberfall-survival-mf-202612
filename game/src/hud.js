import { BIOME, PALETTE, RECIPES, VIEW_H, VIEW_W, WORLD_SIZE, WORLD_TILES } from './constants.js';
import { canCraftRecipe, getItemCount, HOTBAR_SLOTS, isUpgradeOwned, resolveSlotItem } from './recipes.js';
import { drawItemIcon } from './sprites.js';
import { getDayState } from './survivalSim.js';

function drawPanel(ctx, x, y, w, h, radius = 8, highlight = false) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.strokeStyle = highlight ? '#e6b868' : PALETTE.hudBorder;
  ctx.lineWidth = highlight ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 240, 210, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, Math.max(2, radius - 2));
  ctx.stroke();

  // Brass corner rivets
  ctx.fillStyle = highlight ? '#ffd580' : '#9b7b4c';
  for (const [rx, ry] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVitalCrest(ctx, kind, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'hp') {
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.arc(-2.5, -1.5, 3.2, 0, Math.PI * 2);
    ctx.arc(2.5, -1.5, 3.2, 0, Math.PI * 2);
    ctx.moveTo(-5.5, -0.5);
    ctx.lineTo(0, 5.5);
    ctx.lineTo(5.5, -0.5);
    ctx.fill();
  } else if (kind === 'food') {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(-1, 0, 4.5, 3.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e8cf';
    ctx.fillRect(2.5, -1.5, 3.5, 2);
  } else if (kind === 'warmth') {
    ctx.fillStyle = '#ff8a34';
    ctx.beginPath();
    ctx.moveTo(0, -5.5);
    ctx.lineTo(4.2, 3.8);
    ctx.lineTo(-4.2, 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe078';
    ctx.beginPath();
    ctx.arc(0, 1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7be68a';
    ctx.beginPath();
    ctx.moveTo(1, -5);
    ctx.lineTo(-3, 0.5);
    ctx.lineTo(0.5, 0.5);
    ctx.lineTo(-1, 5);
    ctx.lineTo(3, -0.5);
    ctx.lineTo(-0.5, -0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawVitalBar(ctx, x, y, w, h, label, value, maxVal, fillColor, iconKind) {
  const pct = Math.max(0, Math.min(1, value / maxVal));
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 15, 0.9)';
  ctx.strokeStyle = '#3c3730';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.stroke();

  if (pct > 0) {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, Math.max(4, (w - 4) * pct), h - 4, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(x + 3, y + 2, Math.max(2, (w - 6) * pct), (h - 4) * 0.36);
  }

  if (iconKind && iconKind !== 'boss') {
    drawVitalCrest(ctx, iconKind, x + 12, y + h * 0.5);
  }
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff5e0';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + (iconKind && iconKind !== 'boss' ? 23 : 8), y + h * 0.5 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(value)}/${maxVal}`, x + w - 7, y + h * 0.5 + 0.5);
  ctx.restore();
}

function drawVitalsPanel(ctx, world) {
  const p = world.player;
  drawPanel(ctx, 16, 16, 260, 138, 9);
  drawVitalBar(ctx, 28, 28, 236, 21, 'HEALTH', p.hp, p.maxHp, PALETTE.hpFill, 'hp');
  drawVitalBar(ctx, 28, 54, 236, 21, 'HUNGER', p.hunger, p.maxHunger, PALETTE.hungerFill, 'food');
  const warmColor = p.warmth > 50 ? PALETTE.warmthHot : PALETTE.warmthFill;
  drawVitalBar(ctx, 28, 80, 236, 21, 'WARMTH', p.warmth, p.maxWarmth, warmColor, 'warmth');
  drawVitalBar(ctx, 28, 106, 236, 13, 'STAMINA', p.stamina, p.maxStamina, PALETTE.staminaFill, 'stam');

  ctx.save();
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#e6d8bd';
  const gearBadges = [
    p.weaponTier >= 2 ? 'Ember-Glaive' : p.toolTier >= 2 ? 'Flint Hatchet' : 'Stone Spear',
    p.cloakTier >= 1 ? 'Pelt Cloak' : null,
    p.rangedUnlocked ? 'Bow [R]' : null,
  ].filter(Boolean).join('  •  ');
  ctx.fillText(gearBadges, 28, 138);
  ctx.restore();

  // Compact Base & Trade-off Status Pill right beneath Vitals (hidden when Crafting Drawer opens)
  const hearths = world.structures.filter((s) => s.kind === 'campfire' && s.fuel > 0).length;
  const tents = world.structures.filter((s) => s.kind === 'shelter').length;
  const sentries = world.structures.filter((s) => s.kind === 'sentry').length;
  const walls = world.structures.filter((s) => s.kind === 'wall_wood' || s.kind === 'wall_stone').length;
  drawPanel(ctx, 16, 160, 260, 28, 6);
  ctx.save();
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#f2d399';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Camp: ${hearths} Hearth · ${tents} Tent · ${walls} Wall · ${sentries} Sentry`, 26, 174);
  ctx.restore();
}

function drawDayDial(ctx, world) {
  const day = getDayState(world);
  const w = 316;
  const x = VIEW_W * 0.5 - w * 0.5;
  drawPanel(ctx, x, 16, w, 64, 10);

  ctx.save();
  // Horizon sun/moon arc on left
  const cx = x + 44;
  const cy = 54;
  ctx.fillStyle = day.isNight ? '#192647' : day.phase === 'DUSK' ? '#5e2b32' : '#2e577a';
  ctx.strokeStyle = '#c9a15d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const orbAngle = Math.PI + day.frac * Math.PI;
  const ox = cx + Math.cos(orbAngle) * 19;
  const oy = cy + Math.sin(orbAngle) * 19;
  ctx.fillStyle = day.isNight ? '#d8ecff' : day.phase === 'DUSK' ? '#ff8b3d' : '#ffd866';
  ctx.beginPath();
  ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = day.isNight ? '#9ed4ff' : day.phase === 'DUSK' ? '#ffae66' : '#ffe599';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${day.dayNumber}  •  ${day.phase}`, x + 82, 39);

  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#d4c9b2';
  ctx.fillText(`${day.clockText}  •  ${world.weather}  •  Kills: ${world.player.kills}`, x + 82, 60);

  const boss = world.enemies.find((e) => e.boss && e.hp > 0);
  if (boss) {
    const bw = 390;
    const bx = VIEW_W * 0.5 - bw * 0.5;
    drawPanel(ctx, bx, 86, bw, 38, 7, true);
    drawVitalBar(ctx, bx + 10, 95, bw - 20, 20, 'BOSS: CINDER COLOSSUS', boss.hp, boss.maxHp, '#ff5e2b', 'boss');
  } else if (world.toastTimer > 0 && world.toastText) {
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(world.toastText).width + 30;
    const tx = VIEW_W * 0.5 - tw * 0.5;
    drawPanel(ctx, tx, 86, tw, 30, 6);
    ctx.fillStyle = '#ffe5a3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(world.toastText, VIEW_W * 0.5, 101);
  }
  ctx.restore();
}

function drawMinimap(ctx, world, uiState, hitboxes) {
  const size = 132;
  const x = VIEW_W - size - 16;
  const y = 16;
  drawPanel(ctx, x - 6, y - 6, size + 12, size + 36, 9);

  const scale = size / WORLD_SIZE;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, size, size);
  ctx.clip();

  const step = 3;
  const cell = (size / WORLD_TILES) * step;
  for (let ty = 0; ty < WORLD_TILES; ty += step) {
    for (let tx = 0; tx < WORLD_TILES; tx += step) {
      const b = world.map.tiles[ty * WORLD_TILES + tx];
      ctx.fillStyle = b === BIOME.WATER ? '#1c4666' : b === BIOME.FROST ? '#6e8499' : b === BIOME.BASALT ? '#484f5c' : b === BIOME.ASH ? '#3b3035' : '#2d4d38';
      ctx.fillRect(x + (tx / WORLD_TILES) * size, y + (ty / WORLD_TILES) * size, cell + 1, cell + 1);
    }
  }

  for (const st of world.structures) {
    if (st.hp <= 0) continue;
    ctx.fillStyle = st.kind === 'campfire' ? '#ff9d3b' : st.kind === 'sentry' ? '#ff5733' : st.kind === 'shelter' ? '#ffe08a' : '#cfd6e0';
    ctx.fillRect(x + st.x * scale - 2, y + st.y * scale - 2, 4, 4);
  }
  for (const e of world.enemies) {
    if (e.hp <= 0) continue;
    ctx.fillStyle = e.boss ? '#ff7300' : e.nocturnal ? '#ff3b5c' : '#e6a25c';
    ctx.beginPath();
    ctx.arc(x + e.x * scale, y + e.y * scale, e.boss ? 3.8 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + world.player.x * scale, y + world.player.y * scale, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const btnW = 62;
  const btnH = 22;
  const craftBtn = { x: x - 2, y: y + size + 4, w: btnW + 6, h: btnH, action: 'toggle_craft' };
  const muteBtn = { x: x + btnW + 8, y: y + size + 4, w: btnW - 4, h: btnH, action: 'toggle_mute' };
  hitboxes.push(craftBtn, muteBtn);

  ctx.save();
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = uiState.craftOpen ? '#594224' : '#1e2533';
  ctx.strokeStyle = '#9b7b4c';
  ctx.beginPath();
  ctx.roundRect(craftBtn.x, craftBtn.y, craftBtn.w, craftBtn.h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe5a3';
  ctx.fillText('[C] Craft', craftBtn.x + craftBtn.w * 0.5, craftBtn.y + craftBtn.h * 0.5);

  ctx.fillStyle = '#1e2533';
  ctx.beginPath();
  ctx.roundRect(muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d4ccb8';
  ctx.fillText(uiState.muted ? 'Muted' : 'Audio', muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5);
  ctx.restore();
}

function drawHotbarAndSatchel(ctx, world, hitboxes) {
  const mats = [
    ['wood', 'Wood'],
    ['stone', 'Stone'],
    ['iron', 'Iron'],
    ['ember', 'Ember'],
    ['pelt', 'Pelt'],
    ['raw_meat', 'Meat'],
  ];
  const cellW = 98;
  const matW = mats.length * cellW + 18;
  const matX = VIEW_W * 0.5 - matW * 0.5;
  const matY = VIEW_H - 114;
  drawPanel(ctx, matX, matY, matW, 34, 7);

  ctx.save();
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < mats.length; i++) {
    const [id, label] = mats[i];
    const cx = matX + 24 + i * cellW;
    const cy = matY + 17;
    drawItemIcon(ctx, id, cx, cy, 19, world.player);
    ctx.fillStyle = '#d4c9b2';
    ctx.textAlign = 'left';
    ctx.fillText(`${label}: ${getItemCount(world.inventory, id)}`, cx + 14, cy + 0.5);
  }
  ctx.restore();

  const slotSize = 52;
  const gap = 7;
  const totalW = HOTBAR_SLOTS.length * (slotSize + gap) - gap + 20;
  const startX = VIEW_W * 0.5 - totalW * 0.5 + 10;
  const startY = VIEW_H - 72;
  drawPanel(ctx, startX - 10, startY - 6, totalW, slotSize + 14, 9);

  for (let i = 0; i < HOTBAR_SLOTS.length; i++) {
    const sx = startX + i * (slotSize + gap);
    const sy = startY;
    const active = world.player.selectedSlot === i;
    hitboxes.push({ x: sx, y: sy, w: slotSize, h: slotSize, action: 'select_slot', slotIndex: i });

    ctx.save();
    ctx.fillStyle = active ? 'rgba(186, 130, 56, 0.34)' : 'rgba(20, 25, 35, 0.9)';
    ctx.strokeStyle = active ? '#ffd070' : '#4a4339';
    ctx.lineWidth = active ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(sx, sy, slotSize, slotSize, 6);
    ctx.fill();
    ctx.stroke();

    const resolved = resolveSlotItem(world, i);
    if (resolved && resolved.kind === 'weapon') {
      drawItemIcon(ctx, 'weapon', sx + slotSize * 0.5, sy + slotSize * 0.46, 30, world.player);
    } else if (resolved) {
      ctx.globalAlpha = resolved.count > 0 ? 1 : 0.32;
      drawItemIcon(ctx, resolved.id, sx + slotSize * 0.5, sy + slotSize * 0.46, 28, world.player);
      ctx.globalAlpha = 1;
      if (resolved.count > 0) {
        ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#fff5d6';
        ctx.textAlign = 'right';
        ctx.fillText(`${resolved.count}`, sx + slotSize - 5, sy + slotSize - 6);
      }
    }

    ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = active ? '#ffe299' : '#9c9384';
    ctx.textAlign = 'left';
    ctx.fillText(HOTBAR_SLOTS[i].key, sx + 5, sy + 11);
    ctx.restore();
  }

  ctx.save();
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(235, 224, 200, 0.78)';
  ctx.textAlign = 'center';
  ctx.fillText('WASD Move  |  L-Click Harvest/Strike  |  R-Click / E Build or Eat  |  F Interact  |  Q Quick Eat  |  Space Dash  |  C Craft', VIEW_W * 0.5, VIEW_H - 8);
  ctx.restore();
}

function drawCraftingPanel(ctx, world, hitboxes) {
  const px = 16;
  const py = 194;
  const pw = 656;
  const ph = 394;
  drawPanel(ctx, px, py, pw, ph, 10, true);

  ctx.save();
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffd584';
  ctx.textAlign = 'left';
  ctx.fillText('SURVIVAL WORKSHOP & HEARTH TRADE-OFFS', px + 14, py + 24);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText('Trade Wood between Hearth Heat & Walls  •  Cook Meat to prevent Raw HP loss  •  Click green cards to craft', px + 14, py + 41);

  const leftList = RECIPES.filter((r) => r.category === 'Camp' || (r.category === 'Defense' && r.id !== 'flare_bomb'));
  const rightList = RECIPES.filter((r) => r.category === 'Food' || r.category === 'Gear' || r.id === 'flare_bomb');
  const colW = 310;
  const rowH = 44;

  const drawColumn = (list, startX, headerLabel) => {
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#c9a66b';
    ctx.textAlign = 'left';
    ctx.fillText(headerLabel, startX, py + 62);

    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const ry = py + 70 + i * rowH;
      const status = canCraftRecipe(world, r);
      const owned = isUpgradeOwned(world.player, r);
      hitboxes.push({ x: startX, y: ry, w: colW, h: rowH - 4, action: 'craft_recipe', recipeId: r.id });

      ctx.fillStyle = status.ok ? 'rgba(66, 112, 62, 0.36)' : owned ? 'rgba(65, 68, 82, 0.4)' : 'rgba(24, 28, 40, 0.72)';
      ctx.strokeStyle = status.ok ? '#7be088' : '#3d3a34';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(startX, ry, colW, rowH - 4, 6);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(startX + 1, ry + 1, colW - 2, rowH - 6, 5);
      ctx.clip();

      const iconId = r.output.type === 'item' ? r.output.id : r.id;
      drawItemIcon(ctx, iconId, startX + 20, ry + 20, 22, world.player);

      ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = status.ok ? '#f4f7e8' : owned ? '#90b898' : '#c9c0b1';
      ctx.textAlign = 'left';
      ctx.fillText(r.name, startX + 38, ry + 14);

      const costText = Object.entries(r.costs).map(([k, v]) => `${v} ${k.replace('raw_meat', 'meat')}`).join(' · ');
      ctx.font = '10px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#c9c0af';
      ctx.fillText(`${costText}  —  ${r.desc}`, startX + 38, ry + 31, colW - 46);

      ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = status.ok ? '#99f5a6' : owned ? '#99c4a2' : '#9c9282';
      ctx.textAlign = 'right';
      ctx.fillText(`[${status.reason}]`, startX + colW - 8, ry + 14);
      ctx.restore();
    }
  };

  drawColumn(leftList, px + 12, 'CAMP & FORTIFICATIONS');
  drawColumn(rightList, px + 334, 'PROVISIONS & FORGE GEAR');
  ctx.restore();
}

export function renderHud(ctx, world, uiState) {
  const hitboxes = [];
  drawVitalsPanel(ctx, world);
  drawDayDial(ctx, world);
  drawMinimap(ctx, world, uiState, hitboxes);
  drawHotbarAndSatchel(ctx, world, hitboxes);

  if (uiState.craftOpen && !uiState.showTitle && !world.gameOver) {
    drawCraftingPanel(ctx, world, hitboxes);
  }

  if (uiState.showTitle) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 9, 14, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const bw = 540;
    const bh = 310;
    const bx = VIEW_W * 0.5 - bw * 0.5;
    const by = VIEW_H * 0.5 - bh * 0.5;
    drawPanel(ctx, bx, by, bw, bh, 14, true);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9d42';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('EMBERFALL', VIEW_W * 0.5, by + 64);

    ctx.fillStyle = '#e0d3bc';
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('ASH & FROST — WILDERNESS SURVIVAL', VIEW_W * 0.5, by + 92);

    ctx.fillStyle = '#b5ab99';
    ctx.font = '14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Gather Timber, Basalt, Iron & Embers across 4 procedural biomes.', VIEW_W * 0.5, by + 132);
    ctx.fillText('Light Stone Hearths, pitch Warden Tents, forge Sentries & survive Bosses.', VIEW_W * 0.5, by + 156);
    ctx.fillText('WASD Move • Click Gather/Attack • Right-Click/E Place • C Craft • Space Dash', VIEW_W * 0.5, by + 186);

    const playBtn = { x: VIEW_W * 0.5 - 115, y: by + 224, w: 230, h: 48, action: 'start_game' };
    hitboxes.push(playBtn);
    ctx.fillStyle = '#c45b24';
    ctx.strokeStyle = '#ffd584';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(playBtn.x, playBtn.y, playBtn.w, playBtn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('ENTER THE HOLLOWS', VIEW_W * 0.5, playBtn.y + 30);
    ctx.restore();
  }

  if (world.gameOver) {
    const day = getDayState(world);
    ctx.save();
    ctx.fillStyle = 'rgba(10, 6, 8, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const bw = 460;
    const bh = 250;
    const bx = VIEW_W * 0.5 - bw * 0.5;
    const by = VIEW_H * 0.5 - bh * 0.5;
    drawPanel(ctx, bx, by, bw, bh, 12, true);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('THE HEARTH WENT COLD', VIEW_W * 0.5, by + 58);

    ctx.fillStyle = '#e8dcc5';
    ctx.font = '15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Survived ${day.dayNumber} Days  •  Threats Felled: ${world.player.kills}`, VIEW_W * 0.5, by + 105);
    ctx.fillText(`Resources Gathered: ${world.player.gatheredTotal}  •  Built: ${world.player.builtTotal}`, VIEW_W * 0.5, by + 132);

    const retryBtn = { x: VIEW_W * 0.5 - 105, y: by + 166, w: 210, h: 44, action: 'restart_game' };
    hitboxes.push(retryBtn);
    ctx.fillStyle = '#b5462b';
    ctx.strokeStyle = '#ffd080';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(retryBtn.x, retryBtn.y, retryBtn.w, retryBtn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff4e0';
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('IGNITE NEW RUN', VIEW_W * 0.5, retryBtn.y + 28);
    ctx.restore();
  }

  return hitboxes;
}
