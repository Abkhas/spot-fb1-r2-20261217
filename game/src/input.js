// Pointer and keyboard input for the 1024x640 view.

import { LAYOUT, SCENE, VIEW } from './config.js';

const INNER_PAD = 3;

export function viewToScene(viewX, viewY) {
  const panels = [
    { side: 'left', rect: LAYOUT.leftPanel },
    { side: 'right', rect: LAYOUT.rightPanel },
  ];
  for (const { side, rect } of panels) {
    if (viewX < rect.x || viewX > rect.x + rect.w || viewY < rect.y || viewY > rect.y + rect.h) continue;
    const innerW = rect.w - INNER_PAD * 2;
    const innerH = rect.h - INNER_PAD * 2;
    const scale = innerW / SCENE.width;
    const sx = (viewX - rect.x - INNER_PAD) / scale;
    const sy = (viewY - rect.y - INNER_PAD) / scale;
    if (sx < 0 || sx > SCENE.width || sy < 0 || sy > SCENE.height) continue;
    // Keep the hit area inside the visible inner height.
    if (sy > innerH / scale) continue;
    return { side, sx, sy };
  }
  return null;
}

export function createInput(canvas, handlers = {}) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
    return { x, y };
  }

  function onPointerMove(event) {
    const { x, y } = toView(event);
    if (handlers.onHover) handlers.onHover(viewToScene(x, y));
  }

  function onPointerLeave() {
    if (handlers.onHover) handlers.onHover(null);
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    const { x, y } = toView(event);
    if (handlers.onTap) handlers.onTap(x, y, viewToScene(x, y));
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const handled = ['1', '2', '3', '4', 'c', 'a', 'Escape', 'Enter', 'r', 'm', ' '];
    if (handled.includes(key)) {
      if (handlers.onKey) handlers.onKey(key, event);
      if (key !== 'Escape') event.preventDefault();
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);

  return {
    destroy() {
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
