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
      ctx.moveTo(s * 0.24, -s * 0.45);
      ctx.lineTo(s * 0.92, 0);
      ctx.lineTo(s * 0.24, s * 0.45);
      ctx.lineTo(s * 0.42, 0);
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
  } else if (itemId === 'shelter') {
    ctx.fillStyle = '#b88d5e';
    ctx.strokeStyle = '#3b2817';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.68);
    ctx.lineTo(s * 0.72, s * 0.54);
    ctx.lineTo(-s * 0.72, s * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2c2018';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.05);
    ctx.lineTo(s * 0.28, s * 0.54);
    ctx.lineTo(-s * 0.28, s * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(s * 0.42, s * 0.16, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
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

  // Angled ground cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(5, 11, node.radius * 1.1, node.radius * 0.62, 0.15, 0, Math.PI * 2);
  ctx.fill();

  if (node.kind === 'pine') {
    const sway = Math.sin(timeSec * 1.8 + node.id) * 2.2;
    ctx.fillStyle = '#5c3b24';
    ctx.strokeStyle = '#29190d';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-5, -2, 10, 16);
    ctx.strokeRect(-5, -2, 10, 16);

    const layers = [
      { y: -6, r: 24, c: flash ? '#bfe6b0' : '#1f4532', hi: '#2b5e44' },
      { y: -17, r: 19, c: flash ? '#d4f5c6' : '#295b40', hi: '#3a7a56' },
      { y: -27, r: 13, c: flash ? '#e8ffdf' : '#377550', hi: '#4e9669' },
      { y: -35, r: 7, c: flash ? '#ffffff' : '#4a9163', hi: '#a3c9bd' },
    ];
    for (const l of layers) {
      const lx = sway * (l.y / -30);
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.arc(lx, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#12291e';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = l.hi;
      ctx.beginPath();
      ctx.arc(lx - l.r * 0.25, l.y - l.r * 0.25, l.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (node.kind === 'bush') {
    ctx.fillStyle = flash ? '#9cd498' : '#2b593a';
    ctx.strokeStyle = '#16301e';
    ctx.lineWidth = 1.5;
    for (const [cx, cy, r] of [[-6, 1, 11], [6, 2, 10.5], [0, -6, 12]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ef4d82';
    for (const [bx, by] of [[-7, -3], [5, -6], [0, 3], [8, 4], [-3, 5], [1, -9]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd6e6';
      ctx.beginPath();
      ctx.arc(bx - 0.8, by - 0.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4d82';
    }
  } else if (node.kind === 'boulder' || node.kind === 'iron_vein') {
    ctx.fillStyle = flash ? '#ced7e3' : node.kind === 'iron_vein' ? '#495d73' : '#687180';
    ctx.strokeStyle = '#252b36';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 7);
    ctx.lineTo(-15, -14);
    ctx.lineTo(3, -20);
    ctx.lineTo(20, -7);
    ctx.lineTo(17, 12);
    ctx.lineTo(-6, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted highlight facet
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(3, -18);
    ctx.lineTo(13, -6);
    ctx.lineTo(-2, -3);
    ctx.closePath();
    ctx.fill();

    if (node.kind === 'iron_vein') {
      ctx.fillStyle = '#73d4ff';
      ctx.strokeStyle = '#d4f4ff';
      ctx.lineWidth = 0.8;
      for (const [ix, iy, w, h] of [[-8, -9, 7, 4], [4, -2, 8, 5], [-3, 5, 6, 4]]) {
        ctx.fillRect(ix, iy, w, h);
        ctx.strokeRect(ix, iy, w, h);
      }
    }
  } else if (node.kind === 'cinder_geode') {
    const pulse = 0.68 + 0.32 * Math.sin(timeSec * 5 + node.id);
    ctx.fillStyle = `rgba(255, 110, 30, ${0.18 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = flash ? '#ffcf99' : '#331d24';
    ctx.strokeStyle = '#140b0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, 9);
    ctx.lineTo(-12, -16);
    ctx.lineTo(2, -22);
    ctx.lineTo(17, -6);
    ctx.lineTo(14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 126, 38, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(-3, -13);
    ctx.lineTo(6, -3);
    ctx.lineTo(0, 8);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
  }

  if (node.hp < node.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-16, -node.radius - 16, 32, 4);
    ctx.fillStyle = '#e8c476';
    ctx.fillRect(-16, -node.radius - 16, 32 * (node.hp / node.maxHp), 4);
  }
  ctx.restore();
}

export function drawStructure(ctx, st, timeSec) {
  ctx.save();
  ctx.translate(st.x, st.y);
  const flash = st.hitFlash > 0;

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(4, 10, st.radius * 1.1, st.radius * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();

  if (st.kind === 'campfire') {
    if (st.fuel > 0) {
      ctx.strokeStyle = 'rgba(255, 152, 62, 0.2)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, st.warmthRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 110, 32, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.fillStyle = flash ? '#fff' : i % 2 === 0 ? '#788294' : '#616a7a';
      ctx.strokeStyle = '#252a33';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 18, Math.sin(a) * 15, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#4a2b17';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(12, 8);
    ctx.moveTo(12, -8);
    ctx.lineTo(-12, 8);
    ctx.stroke();

    if (st.fuel > 0) {
      const f = 0.85 + 0.15 * Math.sin(timeSec * 14 + st.id);
      ctx.fillStyle = '#ff6214';
      ctx.beginPath();
      ctx.moveTo(0, -28 * f);
      ctx.lineTo(13, 4);
      ctx.lineTo(-13, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd55a';
      ctx.beginPath();
      ctx.moveTo(0, -16 * f);
      ctx.lineTo(7, 4);
      ctx.lineTo(-7, 4);
      ctx.closePath();
      ctx.fill();
    }

    // Wrought-iron roasting spit with sizzling cutlet over the hearth
    ctx.strokeStyle = '#333a45';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(-18, -14);
    ctx.lineTo(18, -14);
    ctx.lineTo(20, 4);
    ctx.stroke();
    ctx.fillStyle = '#cc6b2d';
    ctx.beginPath();
    ctx.ellipse(0, -14, 7, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (st.kind === 'shelter') {
    // 2.5D Pitched Timber & Fur Warden Tent with glowing camp lantern
    ctx.fillStyle = flash ? '#ffe8c2' : '#7a5131';
    ctx.strokeStyle = '#2b1b0f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(29, 10);
    ctx.lineTo(18, 22);
    ctx.lineTo(-22, 22);
    ctx.lineTo(-29, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit roof slope & pelt trim
    ctx.fillStyle = '#b58859';
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(29, 10);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tent dark doorway & warm interior glow
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(11, 22);
    ctx.lineTo(-15, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 166, 62, 0.35)';
    ctx.beginPath();
    ctx.arc(-2, 16, 8, 0, Math.PI * 2);
    ctx.fill();

    // Hanging camp lantern on ridge post
    ctx.fillStyle = '#ffd15c';
    ctx.beginPath();
    ctx.arc(17, 15, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (st.kind === 'torch_post') {
    ctx.fillStyle = flash ? '#fff' : '#4a5260';
    ctx.strokeStyle = '#1f252e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (st.fuel > 0) {
      const f = 0.85 + 0.15 * Math.sin(timeSec * 15 + st.id);
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.arc(0, -4, 9.5 * f, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.arc(0, -4, 4.8 * f, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (st.kind === 'wall_wood') {
    // 2.5D Spiked Timber Palisade
    ctx.fillStyle = flash ? '#e3c09d' : '#704426';
    ctx.strokeStyle = '#29170b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-21, -16, 42, 34, 4);
    ctx.fill();
    ctx.stroke();
    for (const sx of [-13, 0, 13]) {
      ctx.fillStyle = '#996238';
      ctx.beginPath();
      ctx.moveTo(sx - 6, -12);
      ctx.lineTo(sx, -24);
      ctx.lineTo(sx + 6, -12);
      ctx.lineTo(sx + 6, 10);
      ctx.lineTo(sx - 6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#4d2b15';
    ctx.fillRect(-20, 2, 40, 6);
  } else if (st.kind === 'wall_stone') {
    // Chiseled Basalt Bastion with stepped battlements
    ctx.fillStyle = flash ? '#d8e0eb' : '#5b6675';
    ctx.strokeStyle = '#1f252e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-22, -21, 44, 42, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#808c9e';
    ctx.fillRect(-18, -17, 15, 13);
    ctx.fillRect(3, -17, 15, 13);
    ctx.fillRect(-18, 2, 15, 13);
    ctx.fillRect(3, 2, 15, 13);
    ctx.fillStyle = '#a3b1c4';
    ctx.fillRect(-16, -15, 5, 4);
    ctx.fillRect(5, -15, 5, 4);
  } else if (st.kind === 'workbench') {
    // Artisan Forge with glowing furnace coals & horned anvil
    ctx.fillStyle = flash ? '#ffe2b8' : '#7c4d2b';
    ctx.strokeStyle = '#29190d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-25, -18, 50, 36, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#434b57';
    ctx.fillRect(-20, -14, 19, 18);
    ctx.fillStyle = '#ff6b26';
    ctx.beginPath();
    ctx.arc(-10, -5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd25a';
    ctx.beginPath();
    ctx.arc(-10, -5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Anvil horn
    ctx.fillStyle = '#677487';
    ctx.strokeStyle = '#1e242e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -10);
    ctx.lineTo(20, -10);
    ctx.lineTo(24, -4);
    ctx.lineTo(16, -2);
    ctx.lineTo(16, 8);
    ctx.lineTo(4, 8);
    ctx.lineTo(4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (st.kind === 'sentry') {
    ctx.fillStyle = flash ? '#ffe0c4' : '#505b6e';
    ctx.strokeStyle = '#1a2029';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#9aa8bd';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(st.aimAngle || 0);
    ctx.fillStyle = '#d4a34c';
    ctx.strokeStyle = '#33250e';
    ctx.lineWidth = 1.2;
    ctx.fillRect(0, -6, 25, 12);
    ctx.strokeRect(0, -6, 25, 12);
    ctx.restore();

    ctx.fillStyle = st.ammo > 0 ? '#ff7d2e' : '#555';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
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

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(2, 12, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(player.walkPhase) * 3.5;
  const swing = player.attackTimer > 0 ? Math.sin((player.attackTimer / 0.22) * Math.PI) * 1.15 : 0;

  ctx.save();
  ctx.rotate(player.angle + swing * 0.45);

  // Flowing cloak
  ctx.fillStyle = player.hitFlash > 0 ? '#ff9999' : player.cloakTier >= 1 ? '#d4c3ab' : '#395a78';
  ctx.strokeStyle = '#121821';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-6, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (player.cloakTier >= 1) {
    ctx.fillStyle = '#8f6b4b';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Held weapon
  ctx.save();
  ctx.translate(9, 9);
  ctx.rotate(swing * 0.9);
  ctx.strokeStyle = '#784826';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(27, 0);
  ctx.stroke();
  if (player.weaponTier >= 2) {
    ctx.fillStyle = '#ff8a36';
    ctx.strokeStyle = '#fff0cc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(18, -9);
    ctx.lineTo(38, 0);
    ctx.lineTo(18, 9);
    ctx.lineTo(23, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = player.toolTier >= 2 ? '#b7c7d9' : '#d6dce3';
    ctx.beginPath();
    ctx.moveTo(20, -6);
    ctx.lineTo(32, 0);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Glowing brass lantern
  ctx.fillStyle = 'rgba(255, 198, 84, 0.32)';
  ctx.beginPath();
  ctx.arc(5, -12 + stride * 0.25, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(5, -12 + stride * 0.25, 4.8, 0, Math.PI * 2);
  ctx.fill();

  // Hood & Head
  ctx.fillStyle = player.hitFlash > 0 ? '#ffb5b5' : '#e6c69c';
  ctx.strokeStyle = '#141c24';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(2.5, 0, 9.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = player.cloakTier >= 1 ? '#7d5b3d' : '#2a4159';
  ctx.beginPath();
  ctx.arc(-1.5, 0, 10.4, Math.PI * 0.34, Math.PI * 1.66);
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
    ctx.fillStyle = 'rgba(255, 68, 36, 0.18)';
    ctx.strokeStyle = 'rgba(255, 92, 46, 0.95)';
    ctx.lineWidth = 3;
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

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(2, e.radius * 0.62, e.radius * 1.08, e.radius * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.hitFlash > 0;
  ctx.save();
  ctx.rotate(e.angle);

  if (e.kind === 'boar') {
    ctx.fillStyle = flash ? '#d98f70' : spec.color;
    ctx.strokeStyle = '#24160f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4f3124';
    ctx.fillRect(-10, -4, 18, 8);
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.moveTo(16, -7);
    ctx.lineTo(26, -11);
    ctx.lineTo(18, -2);
    ctx.moveTo(16, 7);
    ctx.lineTo(26, 11);
    ctx.lineTo(18, 2);
    ctx.fill();
  } else if (e.kind === 'wolf' || e.kind === 'hound') {
    ctx.fillStyle = flash ? '#b8a090' : spec.color;
    ctx.strokeStyle = '#12131a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(7, -12);
    ctx.lineTo(-18, -7);
    ctx.lineTo(-15, 0);
    ctx.lineTo(-18, 7);
    ctx.lineTo(7, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (e.kind === 'hound') {
      ctx.fillStyle = '#ff6b2b';
      ctx.beginPath();
      ctx.arc(-4, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(12, -4, 2.6, 0, Math.PI * 2);
    ctx.arc(12, 4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'wraith') {
    const bob = Math.sin(timeSec * 5 + e.id) * 4;
    ctx.translate(0, bob);
    ctx.fillStyle = 'rgba(115, 236, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = flash ? '#b8f2ff' : 'rgba(66, 150, 204, 0.92)';
    ctx.strokeStyle = '#9cf5ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-2, -17);
    ctx.lineTo(-20, -8);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-20, 8);
    ctx.lineTo(-2, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Orbiting frost shards
    for (let i = 0; i < 3; i++) {
      const a = timeSec * 3.2 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#d4fcff';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e0ffff';
    ctx.beginPath();
    ctx.arc(7, -4, 2.8, 0, Math.PI * 2);
    ctx.arc(7, 4, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'brute') {
    ctx.fillStyle = flash ? '#998b96' : spec.color;
    ctx.strokeStyle = '#18141c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7d7582';
    ctx.beginPath();
    ctx.arc(11, -15, 9.5, 0, Math.PI * 2);
    ctx.arc(11, 15, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(13, -5.5, 3.2, 0, Math.PI * 2);
    ctx.arc(13, 5.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'colossus') {
    ctx.fillStyle = 'rgba(255, 90, 28, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();

    // Obsidian armor body & horned crown
    ctx.fillStyle = '#241318';
    ctx.strokeStyle = flash ? '#ffe2b8' : '#ff6b2b';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted basalt shoulder plates & horns
    ctx.fillStyle = '#3b2229';
    ctx.beginPath();
    ctx.arc(8, -29, 14, 0, Math.PI * 2);
    ctx.arc(8, 29, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orbiting molten cinder boulders
    for (let i = 0; i < 4; i++) {
      const a = timeSec * 2.1 + (i * Math.PI) / 2;
      ctx.fillStyle = '#ff7b2e';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 44, Math.sin(a) * 44, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing magma fissures & core
    ctx.strokeStyle = '#ff7024';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, -12);
    ctx.lineTo(0, 0);
    ctx.lineTo(-22, 14);
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();

    ctx.fillStyle = '#ff7b29';
    ctx.beginPath();
    ctx.arc(0, 0, 13 + Math.sin(timeSec * 6) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.arc(19, -10, 4.6, 0, Math.PI * 2);
    ctx.arc(19, 10, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (e.hp < e.maxHp && !e.boss) {
    const bw = e.radius * 2.1;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(-bw * 0.5, -e.radius - 14, bw, 5);
    ctx.fillStyle = '#ff4f5e';
    ctx.fillRect(-bw * 0.5, -e.radius - 14, bw * Math.max(0, e.hp / e.maxHp), 5);
  }
  ctx.restore();
}
