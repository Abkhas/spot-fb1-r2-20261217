// Scene-space overlays: found rings, wrong taps, hint pulse, UV reveal and
// rival-steal flashes.

import { PALETTE } from './config.js';
import { circle, line, rgba } from './paint-utils.js';

function ring(ctx, x, y, r, color, width, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  circle(ctx, x, y, r, null, color, width);
  ctx.restore();
}

export function drawFoundRings(ctx, plate, foundSet, time, side) {
  for (const diff of plate.diffs) {
    if (!foundSet.has(diff.kindId)) continue;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4 + diff.slotIndex);
    const radius = 27 + pulse * 3;
    ring(ctx, diff.x, diff.y, radius + 3, rgba('#351d2b', 0.35), 7);
    ring(ctx, diff.x, diff.y, radius, PALETTE.ring, 4.5);
    ring(ctx, diff.x, diff.y, radius - 7, rgba('#ffffff', 0.9), 1.8);
    // Small check badge.
    const bx = diff.x + 20;
    const by = diff.y - 20;
    circle(ctx, bx, by, 10, '#39b97a', '#ffffff', 2);
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by);
    ctx.lineTo(bx - 1, by + 3.5);
    ctx.lineTo(bx + 5, by - 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function drawWrongMarks(ctx, marks, time) {
  for (const mark of marks) {
    const age = time - mark.time;
    if (age < 0 || age > 0.8) continue;
    const alpha = 1 - age / 0.8;
    const r = 12 + age * 10;
    ctx.save();
    ctx.globalAlpha = alpha;
    circle(ctx, mark.x, mark.y, r, rgba('#e24b4b', 0.16), '#e24b4b', 3.5);
    line(ctx, mark.x - 8, mark.y - 8, mark.x + 8, mark.y + 8, '#e24b4b', 4);
    line(ctx, mark.x + 8, mark.y - 8, mark.x - 8, mark.y + 8, '#e24b4b', 4);
    ctx.restore();
  }
}

export function drawHintPulse(ctx, diff, time) {
  if (!diff) return;
  const pulse = 0.5 + 0.5 * Math.sin(time * 7);
  ring(ctx, diff.x, diff.y, 32 + pulse * 8, rgba('#ffe36e', 0.45), 8);
  ring(ctx, diff.x, diff.y, 28 + pulse * 5, '#ffe36e', 4);
  // Four sparkle ticks.
  for (let i = 0; i < 4; i += 1) {
    const angle = time * 2 + (i * Math.PI) / 2;
    const sx = diff.x + Math.cos(angle) * 38;
    const sy = diff.y + Math.sin(angle) * 38;
    circle(ctx, sx, sy, 3, '#fff8cf');
  }
}

export function drawUvReveal(ctx, plate, foundSet, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(92, 40, 140, 0.20)';
  ctx.fillRect(0, 0, 720, 480);
  // Soft violet scan lines.
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = '#e2b8ff';
  ctx.lineWidth = 1.5;
  for (let y = 12 + ((time * 26) % 24); y < 480; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(720, y);
    ctx.stroke();
  }
  ctx.restore();

  for (const diff of plate.diffs) {
    if (foundSet.has(diff.kindId)) continue;
    const pulse = 0.5 + 0.5 * Math.sin(time * 5 + diff.slotIndex);
    ring(ctx, diff.x, diff.y, 30 + pulse * 4, rgba('#c98cff', 0.35), 9);
    ring(ctx, diff.x, diff.y, 25 + pulse * 3, '#e6c8ff', 3.5);
    circle(ctx, diff.x, diff.y, 4, '#ffffff');
  }
}

export function drawStealFlash(ctx, flash, time) {
  if (!flash) return;
  const age = time - flash.time;
  if (age < 0 || age > 1.1) return;
  const alpha = 1 - age / 1.1;
  const r = 30 + age * 26;
  ctx.save();
  ctx.globalAlpha = alpha;
  ring(ctx, flash.x, flash.y, r, '#ff5a4d', 5);
  ring(ctx, flash.x, flash.y, r + 8, rgba('#ff5a4d', 0.45), 3);
  ctx.restore();
}

export function drawHoverRing(ctx, hover, time) {
  if (!hover) return;
  const pulse = 0.5 + 0.5 * Math.sin(time * 8);
  ring(ctx, hover.x, hover.y, 22 + pulse * 2, rgba('#ffffff', 0.8), 2.5);
}
