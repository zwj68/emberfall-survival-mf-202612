import { VIEW_H, VIEW_W } from './constants.js';

export function createInput(canvas, viewTransform) {
  const keys = new Set();
  const state = {
    mouseViewX: VIEW_W * 0.5 + 80,
    mouseViewY: VIEW_H * 0.5,
    primaryHeld: false,
    leftClickQueued: false,
    rightClickQueued: false,
    dashQueued: false,
    interactQueued: false,
    quickEatQueued: false,
    rangedQueued: false,
    craftToggleQueued: false,
    muteToggleQueued: false,
    confirmQueued: false,
    slotQueued: null,
  };

  function clientToView(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: VIEW_W * 0.5, y: VIEW_H * 0.5 };
    const t = viewTransform();
    const vx = (clientX - rect.left - t.offsetX) / t.scale;
    const vy = (clientY - rect.top - t.offsetY) / t.scale;
    return {
      x: Math.max(0, Math.min(VIEW_W, vx)),
      y: Math.max(0, Math.min(VIEW_H, vy)),
    };
  }

  window.addEventListener('keydown', (ev) => {
    const code = ev.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
      ev.preventDefault();
    }
    if (!keys.has(code)) {
      if (code === 'Space') state.dashQueued = true;
      else if (code === 'KeyE') state.rightClickQueued = true;
      else if (code === 'KeyF') state.interactQueued = true;
      else if (code === 'KeyQ') state.quickEatQueued = true;
      else if (code === 'KeyR') state.rangedQueued = true;
      else if (code === 'KeyC' || code === 'Tab') state.craftToggleQueued = true;
      else if (code === 'KeyM') state.muteToggleQueued = true;
      else if (code === 'Enter') state.confirmQueued = true;
      else if (code.startsWith('Digit')) {
        const idx = Number(code.slice(5)) - 1;
        if (idx >= 0 && idx <= 8) state.slotQueued = idx;
      }
    }
    keys.add(code);
  });

  window.addEventListener('keyup', (ev) => {
    keys.delete(ev.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    state.primaryHeld = false;
  });

  canvas.addEventListener('pointermove', (ev) => {
    const pt = clientToView(ev.clientX, ev.clientY);
    state.mouseViewX = pt.x;
    state.mouseViewY = pt.y;
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const pt = clientToView(ev.clientX, ev.clientY);
    state.mouseViewX = pt.x;
    state.mouseViewY = pt.y;
    if (ev.button === 0) {
      state.primaryHeld = true;
      state.leftClickQueued = true;
    } else if (ev.button === 2) {
      state.rightClickQueued = true;
    }
  });

  window.addEventListener('pointerup', (ev) => {
    if (ev.button === 0) state.primaryHeld = false;
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  return {
    sampleFrame(world) {
      const moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      const camLeft = world.camX - VIEW_W * 0.5;
      const camTop = world.camY - VIEW_H * 0.5;
      const frame = {
        moveX,
        moveY,
        sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
        aimViewX: state.mouseViewX,
        aimViewY: state.mouseViewY,
        aimWorldX: camLeft + state.mouseViewX,
        aimWorldY: camTop + state.mouseViewY,
        primaryHeld: state.primaryHeld,
        leftClicked: state.leftClickQueued,
        secondaryPressed: state.rightClickQueued,
        dashPressed: state.dashQueued,
        interactPressed: state.interactQueued,
        quickEatPressed: state.quickEatQueued,
        rangedPressed: state.rangedQueued,
        craftTogglePressed: state.craftToggleQueued,
        muteTogglePressed: state.muteToggleQueued,
        confirmPressed: state.confirmQueued,
        slotSelect: state.slotQueued,
      };
      state.leftClickQueued = false;
      state.rightClickQueued = false;
      state.dashQueued = false;
      state.interactQueued = false;
      state.quickEatQueued = false;
      state.rangedQueued = false;
      state.craftToggleQueued = false;
      state.muteToggleQueued = false;
      state.confirmQueued = false;
      state.slotQueued = null;
      return frame;
    },
  };
}
