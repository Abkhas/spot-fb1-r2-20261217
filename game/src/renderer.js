// Canvas renderer for the 1024x640 view. All screens share one canvas.

import { VIEW } from './config.js';
import {
  drawAtlasScreen,
  drawBellScreen,
  drawCodexScreen,
  drawHuntView,
} from './paint-hud.js';

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d', { alpha: false });

  function render(state, time) {
    ctx.save();
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (state.mode === 'codex') {
      drawCodexScreen(ctx, state, time);
    } else if (state.mode === 'atlas') {
      drawAtlasScreen(ctx, state, time);
    } else if (state.mode === 'bell') {
      drawBellScreen(ctx, state, time);
    } else {
      drawHuntView(ctx, state, time);
    }
    ctx.restore();
  }

  return { render, ctx };
}
