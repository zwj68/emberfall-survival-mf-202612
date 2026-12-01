import { VIEW_H, VIEW_W, WEATHER } from './constants.js';

export function createLightBuffer() {
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(VIEW_W / 2);
  canvas.height = Math.floor(VIEW_H / 2);
  return {
    canvas,
    ctx: canvas.getContext('2d'),
    scale: 0.5,
  };
}

export function updateAndDrawWeather(ctx, world, dt, camLeft, camTop) {
  const targetCount = world.weather === WEATHER.BLIZZARD ? 130 : world.weather === WEATHER.DRIZZLE ? 95 : world.weather === WEATHER.ASHFALL ? 65 : 18;

  while (world.weatherParticles.length < targetCount) {
    world.weatherParticles.push({
      x: world.rng.range(0, VIEW_W),
      y: world.rng.range(0, VIEW_H),
      vx: world.weather === WEATHER.BLIZZARD ? -260 : world.weather === WEATHER.DRIZZLE ? -90 : -28,
      vy: world.weather === WEATHER.BLIZZARD ? 165 : world.weather === WEATHER.DRIZZLE ? 410 : 38,
      size: world.weather === WEATHER.BLIZZARD ? world.rng.range(2, 4.5) : world.rng.range(1.5, 3),
      alpha: world.rng.range(0.35, 0.85),
      phase: world.rng.range(0, Math.PI * 2),
    });
  }
  if (world.weatherParticles.length > targetCount) {
    world.weatherParticles.length = targetCount;
  }

  ctx.save();
  for (const wp of world.weatherParticles) {
    const wobble = Math.sin(world.elapsedPlaySec * 2.4 + wp.phase) * 24;
    wp.x += (wp.vx + wobble) * dt;
    wp.y += wp.vy * dt;
    if (wp.x < -20) wp.x += VIEW_W + 40;
    if (wp.x > VIEW_W + 20) wp.x -= VIEW_W + 40;
    if (wp.y > VIEW_H + 20) wp.y -= VIEW_H + 40;

    if (world.weather === WEATHER.BLIZZARD) {
      ctx.strokeStyle = `rgba(220, 240, 255, ${wp.alpha * 0.78})`;
      ctx.lineWidth = wp.size * 0.65;
      ctx.beginPath();
      ctx.moveTo(wp.x, wp.y);
      ctx.lineTo(wp.x + 14, wp.y - 8);
      ctx.stroke();
    } else if (world.weather === WEATHER.DRIZZLE) {
      ctx.strokeStyle = `rgba(155, 200, 235, ${wp.alpha * 0.55})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wp.x, wp.y);
      ctx.lineTo(wp.x + 4, wp.y - 16);
      ctx.stroke();
    } else if (world.weather === WEATHER.ASHFALL) {
      const ember = wp.phase > 4.2;
      ctx.fillStyle = ember
        ? `rgba(255, 130, 50, ${wp.alpha * 0.85})`
        : `rgba(195, 188, 182, ${wp.alpha * 0.45})`;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, ember ? wp.size * 0.9 : wp.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(235, 240, 210, ${wp.alpha * 0.28})`;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Blizzard frost vignette when player gets cold
  if (world.player.warmth < 42 || world.weather === WEATHER.BLIZZARD) {
    const coldFrac = Math.max(0, 1 - world.player.warmth / 55);
    const alpha = world.weather === WEATHER.BLIZZARD ? Math.max(0.16, coldFrac * 0.42) : coldFrac * 0.36;
    if (alpha > 0.02) {
      const grad = ctx.createRadialGradient(VIEW_W * 0.5, VIEW_H * 0.5, VIEW_H * 0.32, VIEW_W * 0.5, VIEW_H * 0.5, VIEW_W * 0.65);
      grad.addColorStop(0, 'rgba(130, 210, 255, 0)');
      grad.addColorStop(1, `rgba(120, 205, 255, ${alpha.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
  ctx.restore();
}

export function renderLightingLayer(mainCtx, lightBuf, world, dayState, camLeft, camTop) {
  const { ctx, canvas, scale } = lightBuf;
  const darkness = dayState.darkness;
  if (darkness <= 0.03) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let ambientColor = `rgba(10, 16, 34, ${darkness.toFixed(3)})`;
  if (dayState.phase === 'DUSK') {
    ambientColor = `rgba(40, 20, 38, ${darkness.toFixed(3)})`;
  } else if (dayState.phase === 'DAWN') {
    ambientColor = `rgba(38, 26, 48, ${darkness.toFixed(3)})`;
  }
  ctx.fillStyle = ambientColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.globalCompositeOperation = 'destination-out';
  const flicker = Math.sin(world.elapsedPlaySec * 11.3) * 5 + Math.cos(world.elapsedPlaySec * 17.7) * 3;

  const punchLight = (wx, wy, radius) => {
    const sx = (wx - camLeft) * scale;
    const sy = (wy - camTop) * scale;
    const r = radius * scale;
    if (sx < -r || sy < -r || sx > canvas.width + r || sy > canvas.height + r) return;
    const grad = ctx.createRadialGradient(sx, sy, r * 0.12, sx, sy, r);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.58, 'rgba(0,0,0,0.78)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  // Player lantern
  const p = world.player;
  punchLight(p.x, p.y, (p.weaponTier >= 2 ? 185 : 155) + flicker * 0.45);

  // Structures light
  for (const st of world.structures) {
    if (st.hp <= 0 || st.lightRadius <= 0) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel <= 0) continue;
    const fuelFactor = st.maxFuel > 0 ? 0.55 + 0.45 * (st.fuel / st.maxFuel) : 1;
    punchLight(st.x, st.y, st.lightRadius * fuelFactor + flicker);
  }

  // Projectiles & ember nodes
  for (const pr of world.projectiles) {
    if (pr.burn || pr.kind === 'ember_bolt') punchLight(pr.x, pr.y, 75);
  }
  for (const e of world.enemies) {
    if (e.boss && e.hp > 0) punchLight(e.x, e.y, 130 + flicker);
  }
  for (const node of world.map.nodes) {
    if (node.hp > 0 && node.kind === 'cinder_geode') punchLight(node.x, node.y, 68);
  }

  ctx.restore();

  // Blit lightmask onto main canvas
  mainCtx.save();
  mainCtx.drawImage(canvas, 0, 0, VIEW_W, VIEW_H);

  // Warm additive glow pools around lit fires
  mainCtx.globalCompositeOperation = 'lighter';
  const drawWarmGlow = (wx, wy, radius, alpha) => {
    const sx = wx - camLeft;
    const sy = wy - camTop;
    if (sx < -radius || sy < -radius || sx > VIEW_W + radius || sy > VIEW_H + radius) return;
    const grad = mainCtx.createRadialGradient(sx, sy, 4, sx, sy, radius);
    grad.addColorStop(0, `rgba(255, 155, 65, ${alpha})`);
    grad.addColorStop(0.45, `rgba(255, 96, 30, ${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 70, 10, 0)');
    mainCtx.fillStyle = grad;
    mainCtx.beginPath();
    mainCtx.arc(sx, sy, radius, 0, Math.PI * 2);
    mainCtx.fill();
  };

  drawWarmGlow(p.x, p.y, 95, 0.12 * darkness + 0.05);
  for (const st of world.structures) {
    if (st.hp <= 0 || st.lightRadius <= 0) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel <= 0) continue;
    drawWarmGlow(st.x, st.y, st.lightRadius * 0.85 + flicker, 0.22 * darkness + 0.08);
  }
  mainCtx.restore();
}
