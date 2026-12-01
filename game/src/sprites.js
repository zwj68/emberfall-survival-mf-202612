import { ENEMY_ARCHETYPES, ITEM_DEFS } from './constants.js';

export function drawItemIcon(ctx, itemId, cx, cy, size, player = null) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);

  if (itemId === 'weapon' || itemId === 'iron_glaive' || itemId === 'stone_axe') {
    const tier = itemId === 'iron_glaive' ? 2 : itemId === 'stone_axe' ? 1 : (player?.weaponTier || 1);
    const tool = itemId === 'stone_axe' ? 2 : (player?.toolTier || 1);
    ctx.rotate(-0.68);
    ctx.strokeStyle = '#7b4d2b';
    ctx.lineWidth = Math.max(2, s * 0.24);
    ctx.beginPath();
    ctx.moveTo(-s * 0.74, 0);
    ctx.lineTo(s * 0.48, 0);
    ctx.stroke();

    if (tier >= 2) {
      ctx.fillStyle = '#ff8a34';
      ctx.strokeStyle = '#fff0d6';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(s * 0.24, -s * 0.42);
      ctx.lineTo(s * 0.9, 0);
      ctx.lineTo(s * 0.24, s * 0.42);
      ctx.lineTo(s * 0.4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (tool >= 2) {
      ctx.fillStyle = '#a8b7c9';
      ctx.strokeStyle = '#2d3748';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(s * 0.22, -s * 0.52);
      ctx.lineTo(s * 0.76, -s * 0.2);
      ctx.lineTo(s * 0.48, s * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#cfd8e3';
      ctx.beginPath();
      ctx.moveTo(s * 0.32, -s * 0.22);
      ctx.lineTo(s * 0.84, 0);
      ctx.lineTo(s * 0.32, s * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  } else if (itemId === 'pelt_cloak') {
    ctx.fillStyle = '#d9cbb8';
    ctx.strokeStyle = '#5c4534';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.55);
    ctx.lineTo(s * 0.42, -s * 0.55);
    ctx.lineTo(s * 0.68, s * 0.62);
    ctx.lineTo(0, s * 0.45);
    ctx.lineTo(-s * 0.68, s * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9c7150';
    ctx.fillRect(-s * 0.4, -s * 0.55, s * 0.8, s * 0.24);
  } else if (itemId === 'recurve_bow') {
    ctx.strokeStyle = '#a66b3c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-s * 0.12, 0, s * 0.65, -1.15, 1.15);
    ctx.stroke();
    ctx.strokeStyle = '#e8dfc8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, -s * 0.58);
    ctx.lineTo(s * 0.14, s * 0.58);
    ctx.stroke();
  } else if (itemId === 'wood') {
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = i === 0 ? '#a86e3e' : '#7f4f2a';
      ctx.strokeStyle = '#3d2412';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-s * 0.65, i * s * 0.34 - s * 0.16, s * 1.3, s * 0.34, 3);
      ctx.fill();
      ctx.stroke();
    }
  } else if (itemId === 'stone') {
    ctx.fillStyle = '#8b94a3';
    ctx.strokeStyle = '#3b424d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, s * 0.32);
    ctx.lineTo(-s * 0.38, -s * 0.46);
    ctx.lineTo(s * 0.22, -s * 0.56);
    ctx.lineTo(s * 0.66, s * 0.15);
    ctx.lineTo(s * 0.2, s * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'iron') {
    ctx.fillStyle = '#6db2d9';
    ctx.strokeStyle = '#244861';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.68, s * 0.35);
    ctx.lineTo(-s * 0.42, -s * 0.35);
    ctx.lineTo(s * 0.62, -s * 0.35);
    ctx.lineTo(s * 0.44, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'ember') {
    ctx.fillStyle = '#ff7224';
    ctx.strokeStyle = '#ffd580';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.lineTo(s * 0.52, -s * 0.1);
    ctx.lineTo(s * 0.28, s * 0.66);
    ctx.lineTo(-s * 0.34, s * 0.58);
    ctx.lineTo(-s * 0.54, -s * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'pelt') {
    ctx.fillStyle = '#bd8964';
    ctx.strokeStyle = '#5c3c27';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.65, s * 0.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'berry') {
    ctx.fillStyle = '#4f8f53';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.42, s * 0.34, s * 0.16, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e64c82';
    ctx.beginPath();
    ctx.arc(-s * 0.26, s * 0.12, s * 0.3, 0, Math.PI * 2);
    ctx.arc(s * 0.26, s * 0.18, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd1e1';
    ctx.beginPath();
    ctx.arc(-s * 0.34, 0, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'raw_meat' || itemId === 'roast_meat') {
    ctx.fillStyle = '#f2e8cf';
    ctx.fillRect(s * 0.18, -s * 0.16, s * 0.55, s * 0.26);
    ctx.fillStyle = itemId === 'roast_meat' ? '#d47434' : '#c9454b';
    ctx.strokeStyle = '#4d1f1b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-s * 0.12, 0, s * 0.54, s * 0.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'ember_stew') {
    ctx.fillStyle = '#474f5e';
    ctx.beginPath();
    ctx.arc(0, s * 0.12, s * 0.62, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#ff9c38';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.12, s * 0.56, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'campfire') {
    ctx.fillStyle = '#767f8f';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.46, Math.sin(a) * s * 0.34 + s * 0.2, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff6d24';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.66);
    ctx.lineTo(s * 0.38, s * 0.24);
    ctx.lineTo(-s * 0.38, s * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd659';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36);
    ctx.lineTo(s * 0.18, s * 0.22);
    ctx.lineTo(-s * 0.18, s * 0.22);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'wall_wood' || itemId === 'wall_stone') {
    const col = itemId === 'wall_stone' ? '#8692a6' : '#965d35';
    ctx.fillStyle = col;
    ctx.strokeStyle = '#252930';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-s * 0.66, -s * 0.46, s * 1.32, s * 0.92, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(-s * 0.52, -s * 0.3, s * 0.44, s * 0.24);
    ctx.fillRect(s * 0.08, s * 0.04, s * 0.44, s * 0.24);
  } else if (itemId === 'workbench') {
    ctx.fillStyle = '#995c34';
    ctx.fillRect(-s * 0.65, -s * 0.15, s * 1.3, s * 0.58);
    ctx.fillStyle = '#5f6b7a';
    ctx.fillRect(-s * 0.42, -s * 0.52, s * 0.84, s * 0.38);
  } else if (itemId === 'sentry') {
    ctx.fillStyle = '#5c6678';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7b2e';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d1a85c';
    ctx.fillRect(0, -s * 0.14, s * 0.72, s * 0.28);
  } else if (itemId === 'torch_post') {
    ctx.fillStyle = '#545b66';
    ctx.fillRect(-s * 0.14, -s * 0.1, s * 0.28, s * 0.72);
    ctx.fillStyle = '#ff9d3b';
    ctx.beginPath();
    ctx.arc(0, -s * 0.28, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'flare_bomb') {
    ctx.fillStyle = '#e06c2c';
    ctx.beginPath();
    ctx.arc(0, s * 0.08, s * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe570';
    ctx.beginPath();
    ctx.arc(s * 0.24, -s * 0.45, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = ITEM_DEFS[itemId]?.color || '#ccc';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawResourceNode(ctx, node, timeSec) {
  if (node.hp <= 0) return;
  const shakeX = node.shake > 0 ? Math.sin(timeSec * 65) * 3 : 0;
  const x = node.x + shakeX;
  const y = node.y;
  const flash = node.hitFlash > 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(node.scale, node.scale);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 10, node.radius * 0.95, node.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  if (node.kind === 'pine') {
    const sway = Math.sin(timeSec * 1.8 + node.id) * 2.2;
    ctx.fillStyle = '#5c3b24';
    ctx.fillRect(-5, 0, 10, 14);
    const layers = [
      { y: -4, r: 22, c: flash ? '#bfe6b0' : '#244d38' },
      { y: -15, r: 17, c: flash ? '#d4f5c6' : '#2e6347' },
      { y: -25, r: 11, c: flash ? '#e8ffdf' : '#3d7d57' },
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.arc(sway * (l.y / -25), l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#173325';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (node.kind === 'bush') {
    ctx.fillStyle = flash ? '#9cd498' : '#316140';
    ctx.beginPath();
    ctx.arc(-5, 0, 11, 0, Math.PI * 2);
    ctx.arc(6, 1, 10, 0, Math.PI * 2);
    ctx.arc(0, -6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4d82';
    for (const [bx, by] of [[-6, -3], [5, -5], [0, 3], [7, 4], [-3, 5]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (node.kind === 'boulder' || node.kind === 'iron_vein') {
    ctx.fillStyle = flash ? '#ced7e3' : node.kind === 'iron_vein' ? '#4f6278' : '#6f7785';
    ctx.strokeStyle = '#2b323d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-14, -13);
    ctx.lineTo(3, -18);
    ctx.lineTo(18, -6);
    ctx.lineTo(15, 11);
    ctx.lineTo(-6, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (node.kind === 'iron_vein') {
      ctx.fillStyle = '#74d1ff';
      ctx.fillRect(-7, -8, 6, 4);
      ctx.fillRect(4, -2, 7, 5);
      ctx.fillRect(-3, 4, 5, 4);
    }
  } else if (node.kind === 'cinder_geode') {
    ctx.fillStyle = flash ? '#ffcf99' : '#3a2429';
    ctx.strokeStyle = '#1b1014';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(-11, -15);
    ctx.lineTo(2, -19);
    ctx.lineTo(16, -5);
    ctx.lineTo(13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 5 + node.id);
    ctx.fillStyle = `rgba(255, 118, 36, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(4, -3);
    ctx.lineTo(0, 7);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  }

  if (node.hp < node.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-16, -node.radius - 14, 32, 4);
    ctx.fillStyle = '#e8c476';
    ctx.fillRect(-16, -node.radius - 14, 32 * (node.hp / node.maxHp), 4);
  }
  ctx.restore();
}

export function drawStructure(ctx, st, timeSec) {
  ctx.save();
  ctx.translate(st.x, st.y);
  const flash = st.hitFlash > 0;

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(2, 8, st.radius * 1.05, st.radius * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  if (st.kind === 'campfire') {
    if (st.fuel > 0) {
      ctx.strokeStyle = 'rgba(255, 152, 62, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, st.warmthRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = flash ? '#fff' : '#7b8494';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16, Math.sin(a) * 13, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#4a2b17';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-11, -7);
    ctx.lineTo(11, 7);
    ctx.moveTo(11, -7);
    ctx.lineTo(-11, 7);
    ctx.stroke();

    if (st.fuel > 0) {
      const f = 0.84 + 0.16 * Math.sin(timeSec * 14 + st.id);
      ctx.fillStyle = '#ff6a1a';
      ctx.beginPath();
      ctx.moveTo(0, -24 * f);
      ctx.lineTo(11, 4);
      ctx.lineTo(-11, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd55a';
      ctx.beginPath();
      ctx.moveTo(0, -14 * f);
      ctx.lineTo(6, 4);
      ctx.lineTo(-6, 4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (st.kind === 'torch_post') {
    ctx.fillStyle = flash ? '#fff' : '#4a5260';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    if (st.fuel > 0) {
      const f = 0.85 + 0.15 * Math.sin(timeSec * 15 + st.id);
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.arc(0, -3, 9 * f, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.arc(0, -3, 4.5 * f, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (st.kind === 'wall_wood') {
    ctx.fillStyle = flash ? '#e3c09d' : '#7b4c2b';
    ctx.strokeStyle = '#331d0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-20, -18, 40, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a36b41';
    for (const sx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(sx, -6, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#57331a';
    ctx.fillRect(-18, 3, 36, 6);
  } else if (st.kind === 'wall_stone') {
    ctx.fillStyle = flash ? '#d8e0eb' : '#657080';
    ctx.strokeStyle = '#262d38';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-21, -20, 42, 40, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b97a8';
    ctx.fillRect(-16, -15, 14, 12);
    ctx.fillRect(2, -15, 14, 12);
    ctx.fillRect(-16, 2, 14, 12);
    ctx.fillRect(2, 2, 14, 12);
  } else if (st.kind === 'workbench') {
    ctx.fillStyle = flash ? '#ffe2b8' : '#8f5932';
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -17, 44, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6b26';
    ctx.beginPath();
    ctx.arc(-10, -4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#536073';
    ctx.fillRect(2, -9, 14, 15);
  } else if (st.kind === 'sentry') {
    ctx.fillStyle = flash ? '#ffe0c4' : '#566173';
    ctx.strokeStyle = '#1f2630';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(st.aimAngle || 0);
    ctx.fillStyle = '#d4a34c';
    ctx.fillRect(0, -5, 23, 10);
    ctx.restore();
    ctx.fillStyle = st.ammo > 0 ? '#ff7d2e' : '#555';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (st.hp < st.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(-18, -st.radius - 12, 36, 4);
    ctx.fillStyle = '#6be38f';
    ctx.fillRect(-18, -st.radius - 12, 36 * Math.max(0, st.hp / st.maxHp), 4);
  }
  ctx.restore();
}

export function drawSurvivor(ctx, player, timeSec) {
  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(player.walkPhase) * 3.2;
  const swing = player.attackTimer > 0 ? Math.sin((player.attackTimer / 0.22) * Math.PI) * 1.15 : 0;

  ctx.save();
  ctx.rotate(player.angle + swing * 0.45);

  ctx.fillStyle = player.hitFlash > 0 ? '#ff9999' : player.cloakTier >= 1 ? '#d9cbb8' : '#3d5d7a';
  ctx.strokeStyle = '#141c24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-5, 0, 14.5, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Held Weapon
  ctx.save();
  ctx.translate(8, 8);
  ctx.rotate(swing * 0.9);
  ctx.strokeStyle = '#784826';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();
  if (player.weaponTier >= 2) {
    ctx.fillStyle = '#ff8a36';
    ctx.strokeStyle = '#fff0cc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, -8);
    ctx.lineTo(34, 0);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = player.toolTier >= 2 ? '#b7c7d9' : '#d6dce3';
    ctx.beginPath();
    ctx.moveTo(18, -5);
    ctx.lineTo(29, 0);
    ctx.lineTo(18, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Waist Lantern
  ctx.fillStyle = '#ffbe4f';
  ctx.beginPath();
  ctx.arc(4, -10 + stride * 0.25, 4.8, 0, Math.PI * 2);
  ctx.fill();

  // Hood / Head
  ctx.fillStyle = player.hitFlash > 0 ? '#ffb5b5' : '#e6c69c';
  ctx.strokeStyle = '#141c24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2, 0, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = player.cloakTier >= 1 ? '#8c6949' : '#2e455c';
  ctx.beginPath();
  ctx.arc(-1.5, 0, 9.6, Math.PI * 0.35, Math.PI * 1.65);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function drawCreature(ctx, e, timeSec) {
  const spec = ENEMY_ARCHETYPES[e.kind];
  if (!spec) return;
  ctx.save();

  if (e.boss && e.windup > 0 && e.telegraphRadius > 0) {
    const pct = 1 - e.windup / 1.05;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 68, 36, 0.16)';
    ctx.strokeStyle = 'rgba(255, 92, 46, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(e.telegraphX, e.telegraphY, e.telegraphRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(e.telegraphX, e.telegraphY, e.telegraphRadius * pct, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.translate(e.x, e.y);

  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.6, e.radius * 0.95, e.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.hitFlash > 0;
  ctx.save();
  ctx.rotate(e.angle);

  if (e.kind === 'boar') {
    ctx.fillStyle = flash ? '#d98f70' : spec.color;
    ctx.strokeStyle = '#291a13';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, -9);
    ctx.lineTo(15, -2);
    ctx.moveTo(14, 6);
    ctx.lineTo(22, 9);
    ctx.lineTo(15, 2);
    ctx.fill();
  } else if (e.kind === 'wolf' || e.kind === 'hound') {
    ctx.fillStyle = flash ? '#b8a090' : spec.color;
    ctx.strokeStyle = '#12131a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(4, -10);
    ctx.lineTo(-16, -6);
    ctx.lineTo(-13, 0);
    ctx.lineTo(-16, 6);
    ctx.lineTo(4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(9, -3.5, 2.3, 0, Math.PI * 2);
    ctx.arc(9, 3.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'wraith') {
    const bob = Math.sin(timeSec * 5 + e.id) * 3.5;
    ctx.translate(0, bob);
    ctx.fillStyle = flash ? '#9ae8ff' : 'rgba(72, 155, 204, 0.88)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-2, -14);
    ctx.lineTo(-17, -6);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-17, 6);
    ctx.lineTo(-2, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c4fbff';
    ctx.beginPath();
    ctx.arc(5, -3.5, 2.5, 0, Math.PI * 2);
    ctx.arc(5, 3.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'brute') {
    ctx.fillStyle = flash ? '#998b96' : spec.color;
    ctx.strokeStyle = '#1c181f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#877f8a';
    ctx.beginPath();
    ctx.arc(10, -13, 8, 0, Math.PI * 2);
    ctx.arc(10, 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(11, -5, 2.8, 0, Math.PI * 2);
    ctx.arc(11, 5, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'colossus') {
    // Obsidian armor plates & molten magma cracks
    ctx.fillStyle = '#241419';
    ctx.strokeStyle = flash ? '#ffe2b8' : '#ff6b2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted basalt shoulders & horns
    ctx.fillStyle = '#3b242a';
    ctx.beginPath();
    ctx.arc(6, -24, 12, 0, Math.PI * 2);
    ctx.arc(6, 24, 12, 0, Math.PI * 2);
    ctx.fill();

    // Glowing magma fissures & core
    ctx.strokeStyle = '#ff6a24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.lineTo(0, 0);
    ctx.lineTo(-18, 12);
    ctx.moveTo(0, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();

    ctx.fillStyle = '#ff7226';
    ctx.beginPath();
    ctx.arc(0, 0, 11 + Math.sin(timeSec * 6) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.arc(16, -9, 4.2, 0, Math.PI * 2);
    ctx.arc(16, 9, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (e.hp < e.maxHp && !e.boss) {
    const bw = e.radius * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(-bw * 0.5, -e.radius - 13, bw, 4.5);
    ctx.fillStyle = '#ff4f5e';
    ctx.fillRect(-bw * 0.5, -e.radius - 13, bw * Math.max(0, e.hp / e.maxHp), 4.5);
  }
  ctx.restore();
}
