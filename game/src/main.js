import { AudioEngine } from './audio.js';
import { STEP_DT, VIEW_H, VIEW_W } from './constants.js';
import { renderHud } from './hud.js';
import { createInput } from './input.js';
import { craftRecipe } from './recipes.js';
import { createRenderer, renderWorld } from './renderer.js';
import { buildScenarioState } from './scenarios.js';
import { createWorld, getDayState, pushToast, stepWorld } from './survivalSim.js';

const canvas = document.getElementById('emberfall');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const viewLayout = { scale: 1, offsetX: 0, offsetY: 0, dpr: 1, cssW: VIEW_W, cssH: VIEW_H };

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = Math.max(320, window.innerWidth || VIEW_W);
  const cssH = Math.max(240, window.innerHeight || VIEW_H);
  const scale = Math.min(cssW / VIEW_W, cssH / VIEW_H);
  const offsetX = (cssW - VIEW_W * scale) * 0.5;
  const offsetY = (cssH - VIEW_H * scale) * 0.5;

  viewLayout.scale = scale;
  viewLayout.offsetX = offsetX;
  viewLayout.offsetY = offsetY;
  viewLayout.dpr = dpr;
  viewLayout.cssW = cssW;
  viewLayout.cssH = cssH;

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const audio = new AudioEngine();
const renderer = createRenderer();
const input = createInput(canvas, () => viewLayout);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedVal = Number(params.get('seed')) || 42;

let world;
let uiState;

if (shotName) {
  const scenario = buildScenarioState(shotName, seedVal);
  world = scenario.world;
  uiState = scenario.uiState;
} else {
  world = createWorld(seedVal);
  uiState = { showTitle: true, craftOpen: false, muted: false };
}

let hitboxes = [];

function handleHitboxClick(x, y) {
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const hb = hitboxes[i];
    if (x >= hb.x && x <= hb.x + hb.w && y >= hb.y && y <= hb.y + hb.h) {
      if (hb.action === 'start_game') {
        uiState.showTitle = false;
        audio.unlock();
        audio.craft();
      } else if (hb.action === 'restart_game') {
        world = createWorld(seedVal + Math.floor(Math.random() * 1000));
        uiState.showTitle = false;
        uiState.craftOpen = false;
      } else if (hb.action === 'toggle_craft') {
        uiState.craftOpen = !uiState.craftOpen;
      } else if (hb.action === 'toggle_mute') {
        uiState.muted = audio.toggleMute();
      } else if (hb.action === 'select_slot') {
        world.player.selectedSlot = hb.slotIndex;
      } else if (hb.action === 'craft_recipe') {
        const res = craftRecipe(world, hb.recipeId);
        pushToast(world, res.message, 2.2);
        if (res.ok) audio.craft();
      }
      return true;
    }
  }
  return false;
}

function updateAccessibleStatus() {
  const day = getDayState(world);
  const p = world.player;
  statusEl.textContent = `Day ${day.dayNumber} ${day.phase}. Health ${Math.ceil(p.hp)}, Hunger ${Math.ceil(p.hunger)}, Warmth ${Math.ceil(p.warmth)}, Kills ${p.kills}.`;
}

function drawFrame(renderInput, dt) {
  ctx.setTransform(viewLayout.dpr, 0, 0, viewLayout.dpr, 0, 0);
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, viewLayout.cssW, viewLayout.cssH);

  ctx.save();
  ctx.translate(viewLayout.offsetX, viewLayout.offsetY);
  ctx.scale(viewLayout.scale, viewLayout.scale);
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, VIEW_H);
  ctx.clip();

  renderWorld(ctx, renderer, world, renderInput, dt);
  hitboxes = renderHud(ctx, world, uiState);
  ctx.restore();
}

let lastTime = performance.now();
let accumulator = 0;
let statusTimer = 0;

function tickFrame(now) {
  const rawDt = Math.min(0.08, (now - lastTime) / 1000);
  lastTime = now;

  const frameInput = input.sampleFrame(world);
  if (frameInput.leftClicked || frameInput.confirmPressed || frameInput.dashPressed) {
    audio.unlock();
  }
  if (frameInput.muteTogglePressed) uiState.muted = audio.toggleMute();
  if (frameInput.craftTogglePressed && !uiState.showTitle && !world.gameOver) {
    uiState.craftOpen = !uiState.craftOpen;
  }

  if (uiState.showTitle) {
    if (frameInput.confirmPressed) {
      uiState.showTitle = false;
      audio.craft();
    } else if (frameInput.leftClicked) {
      handleHitboxClick(frameInput.aimViewX, frameInput.aimViewY);
    }
  } else if (world.gameOver) {
    if (frameInput.confirmPressed) {
      world = createWorld(seedVal + 1);
      uiState.craftOpen = false;
    } else if (frameInput.leftClicked) {
      handleHitboxClick(frameInput.aimViewX, frameInput.aimViewY);
    }
  } else {
    let uiConsumed = false;
    if (frameInput.leftClicked) {
      uiConsumed = handleHitboxClick(frameInput.aimViewX, frameInput.aimViewY);
    }
    const simInput = uiConsumed
      ? { ...frameInput, primaryHeld: false }
      : frameInput;

    accumulator += rawDt;
    while (accumulator >= STEP_DT) {
      stepWorld(world, simInput, STEP_DT, audio);
      accumulator -= STEP_DT;
    }
  }

  drawFrame(frameInput, rawDt);

  statusTimer += rawDt;
  if (statusTimer >= 0.4) {
    statusTimer = 0;
    updateAccessibleStatus();
  }

  requestAnimationFrame(tickFrame);
}

updateAccessibleStatus();
if (shotName) {
  drawFrame({ aimWorldX: world.player.x + 85, aimWorldY: world.player.y }, 0.016);
} else {
  requestAnimationFrame(tickFrame);
}
