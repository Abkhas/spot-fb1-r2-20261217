// Bright sunrise sky, layered horizon hills, cloud sea and far floating islets.

import { REGIONS } from './atlas-regions.js';
import { SCENE } from './config.js';
import {
  circle,
  cloudShape,
  ellipse,
  glow,
  mix,
  polygon,
  rgba,
} from './paint-utils.js';

function farIslet(ctx, x, y, scale, color, light, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 20, 38, 10, rgba(dark, 0.18));
  polygon(ctx, [[-34, 0], [30, -2], [22, 20], [4, 34], [-16, 24]], dark);
  polygon(ctx, [[-34, 0], [-6, -5], [30, -2], [8, 6], [-18, 8]], light);
  polygon(ctx, [[-4, 4], [8, 3], [6, 20], [0, 30], [-8, 20]], rgba(color, 0.9));
  circle(ctx, -12, -8, 10, color);
  circle(ctx, -2, -12, 11, mix(color, '#ffffff', 0.22));
  circle(ctx, 10, -6, 8, color);
  ctx.fillStyle = rgba('#ffffff', 0.55);
  ctx.beginPath();
  ctx.moveTo(14, 7);
  ctx.quadraticCurveTo(20, 20, 15, 34);
  ctx.quadraticCurveTo(11, 20, 14, 7);
  ctx.fill();
  ctx.restore();
}

export function drawSky(ctx, plate, diffs) {
  const region = REGIONS[plate.regionIndex];
  const sun = diffs.sun;
  const top = mix('#ff9278', region.color, 0.14);
  const mid = mix('#ffc56e', region.light, 0.22);
  const low = mix('#ffe9a8', region.light, 0.38);

  const gradient = ctx.createLinearGradient(0, 0, 0, SCENE.height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.34, mid);
  gradient.addColorStop(0.62, low);
  gradient.addColorStop(1, '#ffd99c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);

  // Broad sunrise glow behind the sun medallion.
  glow(ctx, sun.x, sun.y, 230, region.color, 0.12);
  glow(ctx, sun.x, sun.y, 150, '#fff3b0', 0.55);

  // Long soft sunrise bands.
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 5; i += 1) {
    const y = 64 + i * 34;
    ctx.fillStyle = i % 2 === 0 ? '#fff7cf' : region.light;
    ctx.beginPath();
    ctx.ellipse(360, y, 430 - i * 34, 10 + i * 3, -0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Far ridge, mid ridge and near ridge.
  const far = [];
  for (let x = -20; x <= 740; x += 40) {
    const h = 236 - 22 * Math.sin((x + plate.seed % 97) * 0.011) - 12 * Math.cos(x * 0.027 + plate.index);
    far.push([x, h]);
  }
  far.push([740, 340], [-20, 340]);
  polygon(ctx, far, rgba(mix(region.dark, '#9c4b5e', 0.35), 0.28));

  const midRidge = [];
  for (let x = -20; x <= 740; x += 36) {
    const h = 268 - 18 * Math.sin(x * 0.016 + plate.index * 0.7) - 9 * Math.cos(x * 0.04);
    midRidge.push([x, h]);
  }
  midRidge.push([740, 360], [-20, 360]);
  polygon(ctx, midRidge, rgba(region.color, 0.32));

  const nearRidge = [];
  for (let x = -20; x <= 740; x += 30) {
    const h = 296 - 12 * Math.sin(x * 0.021 + plate.seed * 0.001) - 6 * Math.cos(x * 0.05);
    nearRidge.push([x, h]);
  }
  nearRidge.push([740, 380], [-20, 380]);
  polygon(ctx, nearRidge, rgba(mix(region.color, '#ffd28a', 0.35), 0.5));

  // Cloud sea behind the main island.
  const cloudSea = [
    [40, 318, 1.2, 0.72], [140, 328, 1.0, 0.62], [250, 322, 1.3, 0.7],
    [390, 330, 1.1, 0.62], [520, 322, 1.25, 0.68], [650, 328, 1.05, 0.7],
  ];
  for (const [x, y, scale, alpha] of cloudSea) {
    cloudShape(ctx, x, y, scale, rgba('#fff8e4', alpha), rgba(region.dark, 0.1));
  }

  // Far floating islets on both sides.
  farIslet(ctx, 58, 238, 0.72, region.color, region.light, region.dark);
  farIslet(ctx, 668, 214, 0.62, mix(region.color, '#ffb36b', 0.35), region.light, region.dark);
  farIslet(ctx, 708, 300, 0.46, region.color, region.light, region.dark);

  // Tiny warm sparkles, kept away from the diff anchors.
  const sparkles = [
    [210, 44, 2.2], [268, 112, 1.6], [410, 54, 2.0], [560, 36, 2.4],
    [684, 132, 1.8], [42, 142, 1.9], [382, 206, 1.7], [696, 176, 1.5],
  ];
  for (const [x, y, r] of sparkles) {
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#fff8cf';
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.2);
    ctx.lineTo(x + r * 0.7, y - r * 0.7);
    ctx.lineTo(x + r * 2.2, y);
    ctx.lineTo(x + r * 0.7, y + r * 0.7);
    ctx.lineTo(x, y + r * 2.2);
    ctx.lineTo(x - r * 0.7, y + r * 0.7);
    ctx.lineTo(x - r * 2.2, y);
    ctx.lineTo(x - r * 0.7, y - r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // A faint rainbow ribbon in the upper right for region flavor.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 6;
  const ribbonColors = ['#ff6b6b', '#ffb84d', '#ffe66d', '#7bd88f', '#5db7de', '#a78bfa'];
  ribbonColors.forEach((color, index) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(610, 210, 150 - index * 6, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  });
  ctx.restore();

  // Soft corner vignette in warm gold, never dark.
  const vignette = ctx.createRadialGradient(360, 230, 160, 360, 230, 470);
  vignette.addColorStop(0, 'rgba(255, 246, 210, 0)');
  vignette.addColorStop(1, 'rgba(255, 214, 140, 0.22)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);
}
