// Sky-side difference families: sun, cloud, kite, birds, distant isle,
// lantern string and sky boat. Each draw function paints either the base
// feature (mutated=false) or one of its 11 named variants.

import { REGIONS } from './atlas-regions.js';
import {
  circle,
  cloudShape,
  curve,
  ellipse,
  glow,
  heart,
  line,
  mix,
  polygon,
  rgba,
  star,
} from './paint-utils.js';

function sunRays(ctx, x, y, r, color, count = 12, start = 0, length = 16, width = 5) {
  for (let i = 0; i < count; i += 1) {
    const angle = start + (i * Math.PI * 2) / count;
    line(
      ctx,
      x + Math.cos(angle) * (r + 5),
      y + Math.sin(angle) * (r + 5),
      x + Math.cos(angle) * (r + 5 + length),
      y + Math.sin(angle) * (r + 5 + length),
      color,
      width,
    );
  }
}

function sunDisc(ctx, x, y, r, fill, rim, core = null) {
  circle(ctx, x, y, r, fill, rim, 4);
  if (core) circle(ctx, x, y, r * 0.56, core);
  circle(ctx, x - r * 0.28, y - r * 0.3, r * 0.2, rgba('#ffffff', 0.55));
}

export function drawSun(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const rayColor = v === 9 ? '#0e6670' : '#f08a2e';
  const discColor = v === 9 ? '#2bb3a6' : '#ffd35a';
  const rimColor = v === 0 ? '#b85c38' : v === 9 ? '#0e6670' : '#f08a2e';
  const coreColor = v === 4 ? '#d94b2b' : v === 9 ? '#8fe8dc' : '#fff0a0';

  if (v === 10) {
    sunRays(ctx, x, y, 24, rayColor, 10, 0.2, 12, 4);
    sunDisc(ctx, x, y, 24, discColor, rimColor, coreColor);
    sunRays(ctx, x + 42, y - 18, 13, '#f08a2e', 8, 0.4, 8, 3);
    sunDisc(ctx, x + 42, y - 18, 13, '#ffd35a', '#f08a2e', '#fff0a0');
    return;
  }

  if (v === 1) {
    circle(ctx, x, y, 39, null, rgba('#fff1a8', 0.9), 3.5);
    circle(ctx, x, y, 45, null, rgba('#f5b83d', 0.45), 2);
  }
  if (v === 7) {
    ellipse(ctx, x, y, 43, 14, null, '#fff1a8', 4, -0.35);
  }

  sunRays(ctx, x, y, 27, rayColor, 12, 0.1, 15, 5);
  if (v === 3) {
    line(ctx, x + 26, y - 20, x + 62, y - 48, '#f08a2e', 6);
    line(ctx, x + 26, y - 20, x + 62, y - 48, '#ffe07a', 2.5);
  }
  sunDisc(ctx, x, y, 27, discColor, rimColor, coreColor);

  if (v === 2) {
    circle(ctx, x + 15, y - 12, 21, '#ffcf8a', rgba('#c96a3a', 0.65), 2);
    circle(ctx, x + 13, y - 10, 17, rgba('#ffd99c', 0.92));
  }
  if (v === 5) {
    for (let i = -2; i <= 2; i += 1) {
      const px = x + i * 9;
      const h = 16 - Math.abs(i) * 3;
      polygon(ctx, [[px - 5, y - 22], [px, y - 22 - h], [px + 5, y - 22]], '#fff4c2', '#f0b45a', 1.5);
    }
  }
  if (v === 6) {
    line(ctx, x, y - 27, x, y + 27, '#7a3a2a', 4);
    line(ctx, x + 2, y - 25, x + 2, y + 25, rgba('#fff1a8', 0.55), 1.5);
  }
  if (v === 8) {
    circle(ctx, x - 9, y - 5, 3.4, '#6b3525');
    circle(ctx, x + 9, y - 5, 3.4, '#6b3525');
    ctx.beginPath();
    ctx.arc(x, y + 2, 12, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.strokeStyle = '#6b3525';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  if (v === 7) {
    // Front half of the orbit ring passes over the disc.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, 43, 14, -0.35, 0.05, Math.PI - 0.05);
    ctx.strokeStyle = '#fff1a8';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
}

function cloudBase(ctx, x, y, scale, color, shadow, puffs = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const list = puffs === 2
    ? [[-6, -4, 22], [20, 2, 18]]
    : [[-24, 4, 16], [-4, -8, 22], [20, 0, 18]];
  ellipse(ctx, 0, 12, 38, 10, shadow);
  for (const [dx, dy, r] of list) circle(ctx, dx, dy + 3, r, shadow);
  for (const [dx, dy, r] of list) circle(ctx, dx, dy, r, color);
  ctx.restore();
}

export function drawCloud(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const color = v === 8 ? '#bfe6ff' : '#fff8ea';
  const shadow = v === 8 ? '#8cc7ee' : v === 2 ? '#ff9db0' : '#f3c9a8';

  if (v === 0) {
    cloudBase(ctx, x, y, 1, color, shadow, 3);
    circle(ctx, x + 38, y - 5, 15, color);
    circle(ctx, x + 38, y - 1, 15, shadow);
    circle(ctx, x + 38, y - 5, 14, color);
    return;
  }
  if (v === 1) {
    cloudBase(ctx, x + 8, y, 1, color, shadow, 2);
    return;
  }
  if (v === 9) {
    cloudBase(ctx, x, y + 6, 0.9, color, shadow, 3);
    cloudBase(ctx, x + 8, y - 32, 0.55, color, shadow, 3);
    return;
  }
  cloudBase(ctx, x, y, 1, color, shadow, 3);

  if (v === 2) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y + 9, 33, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9db0';
    ctx.fill();
    ctx.restore();
  }
  if (v === 3) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 24; i += 1) {
      const angle = i * 0.42;
      const radius = 2 + i * 0.55;
      const px = x - 2 + Math.cos(angle) * radius;
      const py = y - 4 + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#e89a4a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
  if (v === 4) {
    for (let i = 0; i < 3; i += 1) {
      const dx = x - 18 + i * 18;
      ctx.beginPath();
      ctx.moveTo(dx, y + 24);
      ctx.quadraticCurveTo(dx - 6, y + 34, dx, y + 40);
      ctx.quadraticCurveTo(dx + 6, y + 34, dx, y + 24);
      ctx.fillStyle = '#39b6d8';
      ctx.fill();
    }
  }
  if (v === 5) {
    polygon(ctx, [[x + 2, y + 22], [x + 16, y + 40], [x + 7, y + 40], [x + 15, y + 56], [x - 6, y + 34], [x + 3, y + 34]], '#ffd35a', '#c9861c', 2);
  }
  if (v === 6) {
    polygon(ctx, [[x - 22, y - 18], [x - 16, y - 34], [x - 8, y - 20], [x, y - 38], [x + 8, y - 20], [x + 16, y - 34], [x + 22, y - 18]], '#fff0a0', '#e0a03d', 2);
  }
  if (v === 7) {
    heart(ctx, x, y - 3, 13, '#ff7b9c', '#c93d62', 2);
  }
  if (v === 10) {
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 2);
    ctx.bezierCurveTo(x + 54, y + 2, x + 58, y + 24, x + 42, y + 24);
    ctx.bezierCurveTo(x + 34, y + 24, x + 34, y + 13, x + 43, y + 13);
    ctx.strokeStyle = '#fff8ea';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function kiteBow(ctx, x, y, color = '#ffe36e') {
  polygon(ctx, [[x - 8, y - 5], [x, y], [x - 8, y + 5]], color);
  polygon(ctx, [[x + 8, y - 5], [x, y], [x + 8, y + 5]], color);
  circle(ctx, x, y, 2.5, '#f26b4e');
}

function kiteTail(ctx, x, y, endX, endY, bows = 2, color = '#ffe36e') {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + (endX - x) * 0.2 + 12, y + (endY - y) * 0.55, endX, endY);
  ctx.strokeStyle = '#b86b16';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  for (let i = 1; i <= bows; i += 1) {
    const t = i / (bows + 1);
    const bx = x + (endX - x) * t + 10 * Math.sin(t * Math.PI);
    const by = y + (endY - y) * t;
    kiteBow(ctx, bx, by, color);
  }
}

function kiteSail(ctx, x, y, fill, shape = 'diamond', pattern = null) {
  ctx.save();
  if (shape === 'round') {
    circle(ctx, x, y, 23, fill, '#8f3f37', 2.5);
  } else if (shape === 'box') {
    polygon(ctx, [[x, y - 28], [x + 20, y - 8], [x, y + 12], [x - 20, y - 8]], fill, '#8f3f37', 2.5);
    polygon(ctx, [[x, y - 28], [x + 30, y - 20], [x + 20, y - 8]], mix(fill, '#ffffff', 0.25), '#8f3f37', 2.5);
    polygon(ctx, [[x + 20, y - 8], [x + 30, y - 20], [x + 10, y + 2], [x, y + 12]], mix(fill, '#000000', 0.12), '#8f3f37', 2.5);
    line(ctx, x, y - 28, x, y + 12, '#fff1c9', 2);
    line(ctx, x - 20, y - 8, x + 20, y - 8, '#fff1c9', 2);
    ctx.restore();
    return;
  } else {
    polygon(ctx, [[x, y - 30], [x + 22, y], [x, y + 32], [x - 22, y]], fill, '#8f3f37', 2.5);
  }

  ctx.save();
  ctx.beginPath();
  if (shape === 'round') ctx.arc(x, y, 22, 0, Math.PI * 2);
  else {
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x + 22, y);
    ctx.lineTo(x, y + 32);
    ctx.lineTo(x - 22, y);
    ctx.closePath();
  }
  ctx.clip();
  if (pattern === 'stripes') {
    for (let i = -2; i <= 2; i += 1) {
      line(ctx, x - 30 + i * 12, y - 34, x + 30 + i * 12, y + 34, '#fff1c9', 5);
    }
  }
  if (pattern === 'dots') {
    for (const [dx, dy] of [[-10, -10], [8, -12], [-6, 8], [10, 10], [0, 0]]) {
      circle(ctx, x + dx, y + dy, 3.2, '#fff1c9');
    }
  }
  ctx.restore();
  if (pattern === 'star') star(ctx, x, y, 11, 5, '#ffe36e', '#b86b16', 1.5);
  line(ctx, x, y - 30, x, y + 32, '#fff1c9', 2);
  line(ctx, x - 22, y, x + 22, y, '#fff1c9', 2);
  ctx.restore();
}

export function drawKite(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const fill = v === 3 ? '#2bb3a6' : '#f26b4e';
  const shape = v === 4 ? 'round' : v === 10 ? 'box' : 'diamond';
  const pattern = v === 2 ? 'stripes' : v === 9 ? 'dots' : v === 6 ? 'star' : null;

  // String down toward the island.
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 8);
  ctx.quadraticCurveTo(x - 26, y + 44, x - 44, y + 78);
  ctx.strokeStyle = rgba('#fff8e4', 0.85);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (v === 10) {
    kiteSail(ctx, x, y, fill, 'box');
    kiteTail(ctx, x, y + 12, x + 14, y + 58, 2);
    return;
  }
  kiteSail(ctx, x, y, fill, shape, pattern);

  if (v === 0) kiteTail(ctx, x, y + 32, x + 22, y + 72, 3);
  else if (v === 1) kiteTail(ctx, x, y + 32, x + 12, y + 48, 1);
  else if (v === 5) {
    kiteTail(ctx, x, y + 32, x + 20, y + 66, 2);
    ctx.beginPath();
    ctx.moveTo(x, y + 32);
    ctx.quadraticCurveTo(x - 16, y + 52, x - 26, y + 70);
    ctx.strokeStyle = '#b86b16';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    kiteBow(ctx, x - 16, y + 54);
  } else if (v === 7) kiteTail(ctx, x, y + 32, x + 30, y + 102, 4);
  else kiteTail(ctx, x, y + 32, x + 18, y + 66, 2);

  if (v === 8) {
    line(ctx, x, y - 30, x, y - 48, '#b86b16', 2.4);
    polygon(ctx, [[x, y - 48], [x + 18, y - 43], [x, y - 38]], '#ffe36e', '#b86b16', 1.5);
  }
}

function drawBird(ctx, x, y, scale, color, wingLift = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-13, -2 * wingLift);
  ctx.quadraticCurveTo(-6, -9 * wingLift, 0, 0);
  ctx.quadraticCurveTo(6, -9 * wingLift, 13, -2 * wingLift);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, 0, 1, 2.2, color);
  ctx.restore();
}

function drawOwl(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 0, 12, 15, color);
  circle(ctx, -5, -3, 5, '#fff8e4');
  circle(ctx, 5, -3, 5, '#fff8e4');
  circle(ctx, -5, -3, 2.2, '#351d2b');
  circle(ctx, 5, -3, 2.2, '#351d2b');
  polygon(ctx, [[-10, -13], [-7, -22], [-2, -14]], color);
  polygon(ctx, [[10, -13], [7, -22], [2, -14]], color);
  polygon(ctx, [[-3, 3], [3, 3], [0, 8]], '#f5b83d');
  ctx.restore();
}

export function drawBirds(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const color = v === 2 ? '#f5b83d' : v === 5 ? '#1f9c98' : '#4b2440';

  if (v === 0) {
    drawBird(ctx, x - 20, y + 4, 1, color);
    drawBird(ctx, x, y - 6, 1, color);
    drawBird(ctx, x + 20, y + 6, 1, color);
    drawBird(ctx, x + 36, y - 8, 0.85, color);
    return;
  }
  if (v === 1) {
    drawBird(ctx, x - 12, y + 2, 1, color);
    drawBird(ctx, x + 12, y - 4, 1, color);
    return;
  }
  if (v === 3) {
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      drawBird(ctx, x + Math.cos(angle) * 22, y + Math.sin(angle) * 18, 0.8, color);
    }
    return;
  }
  if (v === 4) {
    drawBird(ctx, x, y - 2, 2.1, color);
    drawBird(ctx, x - 32, y + 10, 0.75, color);
    drawBird(ctx, x + 32, y + 8, 0.75, color);
    return;
  }
  if (v === 6) {
    for (let i = -2; i <= 2; i += 1) {
      drawBird(ctx, x + i * 17, y - Math.abs(i) * 11 + 8, 0.85, color);
    }
    return;
  }
  if (v === 7) {
    for (let i = 0; i < 6; i += 1) {
      circle(ctx, x - 44 + i * 9, y + 18 - i * 3, 2.2, rgba(color, 0.65));
    }
    drawBird(ctx, x - 12, y + 2, 1, color);
    drawBird(ctx, x + 8, y - 6, 1, color);
    drawBird(ctx, x + 28, y + 4, 0.9, color);
    return;
  }
  if (v === 8) {
    drawOwl(ctx, x, y - 2, 1.15, '#7a4a2a');
    drawBird(ctx, x - 34, y + 8, 0.85, color);
    drawBird(ctx, x + 34, y + 6, 0.85, color);
    return;
  }
  if (v === 9) {
    for (const [dx, dy, s] of [[-32, 6, 0.8], [-16, -6, 0.9], [0, 4, 1], [16, -8, 0.9], [32, 4, 0.8]]) {
      drawBird(ctx, x + dx, y + dy, s, color);
    }
    return;
  }
  if (v === 10) {
    const heartPoints = [
      [-22, 4], [-12, -12], [0, -4], [12, -12], [22, 4], [10, 18], [0, 24], [-10, 18],
    ];
    for (const [dx, dy] of heartPoints) drawBird(ctx, x + dx, y + dy, 0.72, color);
    return;
  }

  drawBird(ctx, x - 18, y + 4, 1, color);
  drawBird(ctx, x, y - 6, 1, color);
  drawBird(ctx, x + 18, y + 6, 1, color);
}

function tinyTree(ctx, x, y, scale, color = '#3f9d58') {
  line(ctx, x, y, x, y - 12 * scale, '#8a4f2f', 3 * scale);
  circle(ctx, x - 5 * scale, y - 14 * scale, 8 * scale, color);
  circle(ctx, x + 5 * scale, y - 13 * scale, 8 * scale, color);
  circle(ctx, x, y - 20 * scale, 8 * scale, mix(color, '#ffffff', 0.18));
}

export function drawDistant(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const rock = '#b9665b';
  const rockDark = '#8a4555';
  const grass = '#75ca64';

  if (v === 4) {
    ellipse(ctx, x, y + 6, 30, 20, null, rock, 11);
    ellipse(ctx, x, y + 6, 30, 20, null, rockDark, 2);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 30, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = grass;
    ctx.fill();
    ctx.restore();
    tinyTree(ctx, x - 8, y - 8, 0.65);
    return;
  }
  if (v === 5) {
    polygon(ctx, [[x - 26, y + 4], [x - 6, y - 2], [x - 4, y + 18], [x - 18, y + 26]], rockDark);
    polygon(ctx, [[x - 26, y + 4], [x - 6, y - 2], [x - 12, y + 6]], grass);
    tinyTree(ctx, x - 16, y + 2, 0.55);
    polygon(ctx, [[x + 8, y + 12], [x + 26, y + 8], [x + 24, y + 24], [x + 12, y + 30]], rockDark);
    polygon(ctx, [[x + 8, y + 12], [x + 26, y + 8], [x + 16, y + 14]], grass);
    tinyTree(ctx, x + 17, y + 10, 0.5);
    return;
  }
  if (v === 8) {
    polygon(ctx, [[x - 30, y], [x - 4, y - 4], [x - 8, y + 18], [x - 22, y + 24]], rock, rockDark, 1.5);
    polygon(ctx, [[x - 30, y], [x - 4, y - 4], [x - 14, y + 4]], grass);
    polygon(ctx, [[x + 6, y - 2], [x + 30, y + 2], [x + 24, y + 22], [x + 10, y + 18]], rock, rockDark, 1.5);
    polygon(ctx, [[x + 6, y - 2], [x + 30, y + 2], [x + 18, y + 4]], grass);
    tinyTree(ctx, x - 17, y + 2, 0.5);
    tinyTree(ctx, x + 18, y + 4, 0.5);
    return;
  }

  // Base floating rock.
  if (v === 1) {
    polygon(ctx, [[x - 16, y + 2], [x - 8, y - 38], [x + 8, y - 38], [x + 16, y + 2], [x + 6, y + 24], [x - 6, y + 24]], rock, rockDark, 1.8);
    polygon(ctx, [[x - 16, y + 2], [x - 8, y - 38], [x + 8, y - 38], [x + 16, y + 2], [x + 4, y - 4], [x - 4, y - 4]], mix(rock, '#ffffff', 0.18));
  } else {
    polygon(ctx, [[x - 28, y], [x - 8, y - 4], [x + 26, y], [x + 18, y + 18], [x + 2, y + 28], [x - 14, y + 20]], rock, rockDark, 1.8);
    polygon(ctx, [[x - 28, y], [x - 8, y - 4], [x + 26, y], [x + 8, y + 5], [x - 14, y + 6]], grass);
  }

  if (v === 2) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 2);
    ctx.quadraticCurveTo(x + 22, y + 22, x + 14, y + 42);
    ctx.quadraticCurveTo(x + 8, y + 22, x + 12, y + 2);
    ctx.fillStyle = '#63d4e8';
    ctx.fill();
    line(ctx, x + 13, y + 8, x + 13, y + 34, rgba('#ffffff', 0.8), 2);
  }
  if (v === 3) {
    polygon(ctx, [[x - 12, y - 4], [x - 12, y - 18], [x + 10, y - 18], [x + 10, y - 4]], '#fff1d0', '#a55a3a', 1.5);
    polygon(ctx, [[x - 16, y - 18], [x - 1, y - 30], [x + 14, y - 18]], '#e8523f', '#a52f2a', 1.5);
    circle(ctx, x - 1, y - 10, 3, '#f5b83d');
  }
  if (v === 6) {
    line(ctx, x - 4, y - 4, x - 4, y - 34, '#8a4f2f', 2.6);
    polygon(ctx, [[x - 4, y - 34], [x + 18, y - 28], [x - 4, y - 22]], '#ffe36e', '#b86b16', 1.5);
  }
  if (v === 7) {
    polygon(ctx, [[x - 8, y - 4], [x, y - 28], [x + 8, y - 4], [x + 4, y + 2], [x - 4, y + 2]], '#ff8ec4', '#b23a78', 1.8);
    polygon(ctx, [[x - 4, y - 6], [x, y - 22], [x + 4, y - 6]], rgba('#ffffff', 0.55));
  }
  if (v === 9) {
    line(ctx, x, y - 2, x, y - 18, '#8a4f2f', 4);
    circle(ctx, x - 14, y - 22, 17, '#3f9d58');
    circle(ctx, x + 12, y - 24, 18, '#4fb366');
    circle(ctx, x, y - 34, 16, '#72c873');
    circle(ctx, x - 8, y - 26, 4, '#ffd45c');
    circle(ctx, x + 10, y - 22, 4, '#ff7d6e');
  } else if (v === 0) {
    tinyTree(ctx, x - 10, y - 2, 0.8);
    tinyTree(ctx, x + 10, y, 0.7);
  } else if (v !== 1 && v !== 2 && v !== 3 && v !== 6 && v !== 7) {
    tinyTree(ctx, x, y - 2, 0.8);
  }
  if (v === 10) {
    line(ctx, x + 2, y + 24, x + 2, y + 36, '#6b4a2a', 1.8);
    glow(ctx, x + 2, y + 42, 16, '#ffe36e', 0.7);
    polygon(ctx, [[x - 5, y + 36], [x + 9, y + 36], [x + 7, y + 48], [x - 3, y + 48]], '#ffd35a', '#b86b16', 1.5);
  }
}

function paintLantern(ctx, x, y, color = '#ffd35a', style = 'lantern', halo = false) {
  if (halo) {
    circle(ctx, x, y, 17, null, rgba('#fff1a8', 0.85), 2.5);
    glow(ctx, x, y, 24, color, 0.35);
  }
  if (style === 'star') {
    star(ctx, x, y, 10, 4.5, color, '#b86b16', 1.5);
    return;
  }
  if (style === 'crescent') {
    circle(ctx, x, y, 9, color, '#b86b16', 1.5);
    circle(ctx, x + 4, y - 2, 7, 'rgba(255, 213, 138, 0.95)');
    return;
  }
  line(ctx, x, y - 12, x, y - 7, '#8a4f2f', 1.8);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#b86b16';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, 7, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  line(ctx, x - 5, y - 10, x + 5, y - 10, '#b86b16', 2.2);
  line(ctx, x - 5, y + 10, x + 5, y + 10, '#b86b16', 2.2);
  circle(ctx, x, y, 2.4, '#fff8d0');
}

function lanternRope(ctx, x, y, half, sag, lanterns, options = {}) {
  ctx.beginPath();
  ctx.moveTo(x - half, y - 14);
  ctx.quadraticCurveTo(x, y - 14 + sag, x + half, y - 14);
  ctx.strokeStyle = '#8a4f2f';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  for (const item of lanterns) {
    const t = (item.dx + half) / (half * 2);
    const ropeY = (1 - t) * (1 - t) * (y - 14) + 2 * (1 - t) * t * (y - 14 + sag) + t * t * (y - 14);
    const ly = ropeY + 15 + (item.dy || 0);
    if (options.bunting) {
      polygon(ctx, [[x + item.dx - 7, ropeY], [x + item.dx + 7, ropeY], [x + item.dx, ropeY + 14]], item.color);
    } else if (options.bell && item.bell) {
      line(ctx, x + item.dx, ropeY, x + item.dx, ropeY + 8, '#8a4f2f', 2);
      polygon(ctx, [[x + item.dx - 9, ropeY + 22], [x + item.dx - 6, ropeY + 8], [x + item.dx + 6, ropeY + 8], [x + item.dx + 9, ropeY + 22]], '#f5b83d', '#b86b16', 1.8);
      circle(ctx, x + item.dx, ropeY + 24, 3.2, '#b86b16');
    } else {
      paintLantern(ctx, x + item.dx, ly, item.color, options.style || 'lantern', options.halo);
    }
  }
}

export function drawLantern(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  if (v === 0) {
    lanternRope(ctx, x, y, 58, 10, [-42, -14, 14, 42].map((dx) => ({ dx, color: '#ffd35a' })));
    return;
  }
  if (v === 1) {
    lanternRope(ctx, x, y, 46, 8, [-20, 20].map((dx) => ({ dx, color: '#ffd35a' })));
    return;
  }
  if (v === 2) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#2bb3a6' })));
    return;
  }
  if (v === 3) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ff8fae' })));
    return;
  }
  if (v === 4) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ffe36e' })), { style: 'star' });
    return;
  }
  if (v === 5) {
    lanternRope(ctx, x, y, 58, 10, [-42, -21, 0, 21, 42].map((dx, i) => ({ dx, color: ['#f26b4e', '#ffd35a', '#2bb3a6', '#ff8fae', '#7f7be8'][i] })), { bunting: true });
    return;
  }
  if (v === 6) {
    lanternRope(ctx, x, y, 82, 12, [-58, 0, 58].map((dx) => ({ dx, color: '#ffd35a' })));
    return;
  }
  if (v === 7) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ffd35a' })), { halo: true });
    return;
  }
  if (v === 8) {
    lanternRope(ctx, x, y, 54, 10, [{ dx: -30, color: '#ffd35a' }, { dx: 0, bell: true }, { dx: 30, color: '#ffd35a' }], { bell: true });
    return;
  }
  if (v === 9) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ffd35a' })));
    lanternRope(ctx, x, y + 34, 46, 8, [-24, 0, 24].map((dx) => ({ dx, color: '#ff8fae' })));
    return;
  }
  if (v === 10) {
    lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ffe36e' })), { style: 'crescent' });
    return;
  }
  lanternRope(ctx, x, y, 54, 10, [-30, 0, 30].map((dx) => ({ dx, color: '#ffd35a' })));
}

function boatBase(ctx, x, y, scale, hull, sail, options = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Cloud wake.
  cloudShape(ctx, -6, 22, 0.5, rgba('#fff8e4', 0.8));
  // Hull.
  ctx.beginPath();
  ctx.moveTo(-30, 4);
  ctx.quadraticCurveTo(-24, 24, 0, 24);
  ctx.quadraticCurveTo(24, 24, 30, 4);
  ctx.closePath();
  ctx.fillStyle = hull;
  ctx.strokeStyle = '#7a3a2a';
  ctx.lineWidth = 2.2;
  ctx.fill();
  ctx.stroke();
  line(ctx, -26, 10, 26, 10, rgba('#fff1c9', 0.55), 2);
  // Mast.
  line(ctx, 0, 4, 0, -42, '#8a4f2f', 3);
  if (!options.noSail) {
    if (options.twinSail) {
      polygon(ctx, [[-4, -38], [-32, -6], [-4, -6]], mix(sail, '#ffffff', 0.25), '#8f3f37', 2);
    }
    polygon(ctx, [[4, -40], [32, -6], [4, -6]], sail, '#8f3f37', 2);
    if (options.striped) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(4, -40);
      ctx.lineTo(32, -6);
      ctx.lineTo(4, -6);
      ctx.closePath();
      ctx.clip();
      for (let i = 0; i < 4; i += 1) line(ctx, 0, -34 + i * 9, 34, -34 + i * 9, '#fff1c9', 4);
      ctx.restore();
    }
  }
  if (options.flag) {
    polygon(ctx, [[0, -42], [16, -37], [0, -31]], '#ffe36e', '#b86b16', 1.5);
  }
  if (options.lantern) {
    glow(ctx, 24, 2, 14, '#ffe36e', 0.7);
    paintLantern(ctx, 24, 0, '#ffd35a');
  }
  if (options.balloon) {
    line(ctx, 0, -42, 0, -60, '#8a4f2f', 1.6);
    ellipse(ctx, 0, -74, 18, 22, '#ff8fae', '#b23a78', 2);
    polygon(ctx, [[-5, -54], [5, -54], [0, -48]], '#b23a78');
    line(ctx, -8, -70, 8, -70, rgba('#ffffff', 0.55), 2);
  }
  if (options.oars) {
    line(ctx, -20, 8, -42, 22, '#8a4f2f', 3);
    line(ctx, 20, 8, 42, 22, '#8a4f2f', 3);
    ellipse(ctx, -44, 24, 6, 3, '#ffe8b5', '#8a4f2f', 1.5, 0.4);
    ellipse(ctx, 44, 24, 6, 3, '#ffe8b5', '#8a4f2f', 1.5, -0.4);
  }
  ctx.restore();
}

export function drawBoat(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  if (v === 0) return boatBase(ctx, x, y, 1, '#a85c3a', '#f26b4e');
  if (v === 1) return boatBase(ctx, x, y, 1, '#a85c3a', '#2bb3a6');
  if (v === 2) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { twinSail: true });
  if (v === 3) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { noSail: true });
  if (v === 4) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { flag: true });
  if (v === 5) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { lantern: true });
  if (v === 6) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { balloon: true });
  if (v === 7) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { oars: true });
  if (v === 8) return boatBase(ctx, x, y, 1, '#f5b83d', '#fff1c9');
  if (v === 9) return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9', { striped: true });
  if (v === 10) return boatBase(ctx, x, y, 1.35, '#a85c3a', '#fff1c9');
  return boatBase(ctx, x, y, 1, '#a85c3a', '#fff1c9');
}

export function drawSkyProp(ctx, diff, mutated, plate) {
  const region = REGIONS[plate.regionIndex];
  const { family, x, y, variantIndex } = diff;
  if (family === 'sun') drawSun(ctx, x, y, variantIndex, mutated);
  else if (family === 'cloud') drawCloud(ctx, x, y, variantIndex, mutated);
  else if (family === 'kite') drawKite(ctx, x, y, variantIndex, mutated);
  else if (family === 'birds') drawBirds(ctx, x, y, variantIndex, mutated);
  else if (family === 'distant') drawDistant(ctx, x, y, variantIndex, mutated);
  else if (family === 'lantern') drawLantern(ctx, x, y, variantIndex, mutated);
  else if (family === 'boat') drawBoat(ctx, x, y, variantIndex, mutated);
  else return false;
  return true;
}
