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
  const targetCount = world.weather === WEATHER.BLIZZARD ? 150 : world.weather === WEATHER.DRIZZLE ? 100 : world.weather === WEATHER.ASHFALL ? 75 : 22;

  while (world.weatherParticles.length < targetCount) {
    world.weatherParticles.push({
      x: world.rng.range(0, VIEW_W),
      y: world.rng.range(0, VIEW_H),
      vx: world.weather === WEATHER.BLIZZARD ? -290 : world.weather === WEATHER.DRIZZLE ? -90 : -32,
      vy: world.weather === WEATHER.BLIZZARD ? 175 : world.weather === WEATHER.DRIZZLE ? 420 : 40,
      size: world.weather === WEATHER.BLIZZARD ? world.rng.range(2.2, 5.0) : world.rng.range(1.6, 3.2),
      alpha: world.rng.range(0.38, 0.88),
      phase: world.rng.range(0, Math.PI * 2),
    });
  }
  if (world.weatherParticles.length > targetCount) {
    world.weatherParticles.length = targetCount;
  }

  ctx.save();
  for (const wp of world.weatherParticles) {
    const wobble = Math.sin(world.elapsedPlaySec * 2.4 + wp.phase) * 26;
    wp.x += (wp.vx + wobble) * dt;
    wp.y += wp.vy * dt;
    if (wp.x < -20) wp.x += VIEW_W + 40;
    if (wp.x > VIEW_W + 20) wp.x -= VIEW_W + 40;
    if (wp.y > VIEW_H + 20) wp.y -= VIEW_H + 40;

    if (world.weather === WEATHER.BLIZZARD) {
      ctx.strokeStyle = `rgba(220, 242, 255, ${wp.alpha * 0.82})`;
      ctx.lineWidth = wp.size * 0.65;
      ctx.beginPath();
      ctx.moveTo(wp.x, wp.y);
      ctx.lineTo(wp.x + 18, wp.y - 10);
      ctx.stroke();
    } else if (world.weather === WEATHER.DRIZZLE) {
      ctx.strokeStyle = `rgba(155, 200, 235, ${wp.alpha * 0.55})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wp.x, wp.y);
      ctx.lineTo(wp.x + 4, wp.y - 16);
      ctx.stroke();
    } else if (world.weather === WEATHER.ASHFALL) {
      const ember = wp.phase > 4.0;
      ctx.fillStyle = ember
        ? `rgba(255, 138, 52, ${wp.alpha * 0.9})`
        : `rgba(195, 188, 182, ${wp.alpha * 0.45})`;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, ember ? wp.size * 0.95 : wp.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(235, 245, 195, ${wp.alpha * 0.36})`;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (world.weather === WEATHER.BLIZZARD) {
    // Wind gust ribbons across blizzard
    ctx.strokeStyle = 'rgba(200, 232, 255, 0.14)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 250 - world.elapsedPlaySec * 140) % (VIEW_W + 300)) + VIEW_W * 0.1;
      const ry = 130 + i * 95;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx - 75, ry + 18, rx - 150, ry + 6);
      ctx.stroke();
    }
  }

  if (world.player.warmth < 48 || world.weather === WEATHER.BLIZZARD) {
    const coldFrac = Math.max(0, 1 - world.player.warmth / 58);
    const alpha = world.weather === WEATHER.BLIZZARD ? Math.max(0.18, coldFrac * 0.44) : coldFrac * 0.36;
    if (alpha > 0.02) {
      const grad = ctx.createRadialGradient(VIEW_W * 0.5, VIEW_H * 0.5, VIEW_H * 0.32, VIEW_W * 0.5, VIEW_H * 0.5, VIEW_W * 0.65);
      grad.addColorStop(0, 'rgba(130, 210, 255, 0)');
      grad.addColorStop(1, `rgba(115, 205, 255, ${alpha.toFixed(3)})`);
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

  let ambientColor = `rgba(9, 15, 32, ${darkness.toFixed(3)})`;
  if (dayState.phase === 'DUSK') {
    ambientColor = `rgba(46, 22, 36, ${(darkness * 0.78).toFixed(3)})`;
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
    grad.addColorStop(0.58, 'rgba(0,0,0,0.8)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const p = world.player;
  punchLight(p.x, p.y, (p.weaponTier >= 2 ? 195 : 160) + flicker * 0.45);

  for (const st of world.structures) {
    if (st.hp <= 0 || st.lightRadius <= 0) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel <= 0) continue;
    const fuelFactor = st.maxFuel > 0 ? 0.55 + 0.45 * (st.fuel / st.maxFuel) : 1;
    punchLight(st.x, st.y, st.lightRadius * fuelFactor + flicker);
  }

  for (const pr of world.projectiles) {
    punchLight(pr.x, pr.y, pr.burn || pr.kind === 'ember_bolt' ? 90 : 70);
  }
  for (const e of world.enemies) {
    if (e.hp <= 0) continue;
    if (e.boss) punchLight(e.x, e.y, 155 + flicker);
    else if (e.kind === 'wraith') punchLight(e.x, e.y, 75);
  }
  for (const node of world.map.nodes) {
    if (node.hp > 0 && node.kind === 'cinder_geode') punchLight(node.x, node.y, 74);
  }

  ctx.restore();

  mainCtx.save();
  mainCtx.drawImage(canvas, 0, 0, VIEW_W, VIEW_H);

  mainCtx.globalCompositeOperation = 'lighter';
  const drawWarmGlow = (wx, wy, radius, alpha, inner = 'rgba(255, 160, 68, ', outer = 'rgba(255, 86, 22, ') => {
    const sx = wx - camLeft;
    const sy = wy - camTop;
    if (sx < -radius || sy < -radius || sx > VIEW_W + radius || sy > VIEW_H + radius) return;
    const grad = mainCtx.createRadialGradient(sx, sy, 4, sx, sy, radius);
    grad.addColorStop(0, `${inner}${alpha})`);
    grad.addColorStop(0.45, `${outer}${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 70, 10, 0)');
    mainCtx.fillStyle = grad;
    mainCtx.beginPath();
    mainCtx.arc(sx, sy, radius, 0, Math.PI * 2);
    mainCtx.fill();
  };

  drawWarmGlow(p.x, p.y, 100, 0.14 * darkness + 0.05);
  for (const st of world.structures) {
    if (st.hp <= 0 || st.lightRadius <= 0) continue;
    if ((st.kind === 'campfire' || st.kind === 'torch_post') && st.fuel <= 0) continue;
    drawWarmGlow(st.x, st.y, st.lightRadius * 0.88 + flicker, 0.24 * darkness + 0.08);
  }
  for (const pr of world.projectiles) {
    if (pr.kind === 'frost_orb') drawWarmGlow(pr.x, pr.y, 44, 0.35, 'rgba(115, 236, 255, ', 'rgba(60, 175, 235, ');
    else drawWarmGlow(pr.x, pr.y, 48, 0.36);
  }
  mainCtx.restore();
}
