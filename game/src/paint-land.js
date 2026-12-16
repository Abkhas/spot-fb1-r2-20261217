// Floating island landmasses, rock undersides, grass, paths, flowers and mist.

import { REGIONS } from './atlas-regions.js';
import {
  bush,
  circle,
  cloudShape,
  ellipse,
  flower,
  line,
  mix,
  polygon,
  rgba,
} from './paint-utils.js';

function drawFlowerPatch(ctx, x, y, count, colors, seed = 1) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i * 2.399 + seed) % (Math.PI * 2);
    const radius = 6 + ((i * 7 + seed * 3) % 22);
    const fx = x + Math.cos(angle) * radius * 1.5;
    const fy = y + Math.sin(angle) * radius * 0.55;
    flower(ctx, fx, fy, 2.4 + (i % 3) * 0.4, colors[i % colors.length]);
  }
}

function drawFence(ctx, x1, y1, x2, y2, posts = 6, color = '#fff1c9', edge = '#b9794a') {
  for (let i = 0; i <= posts; i += 1) {
    const t = i / posts;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    line(ctx, x, y, x, y - 13, edge, 4);
    line(ctx, x, y, x, y - 13, color, 2.4);
  }
  line(ctx, x1, y1 - 9, x2, y2 - 9, edge, 3.2);
  line(ctx, x1, y1 - 9, x2, y2 - 9, color, 1.8);
  line(ctx, x1, y1 - 4, x2, y2 - 4, edge, 2.2);
  line(ctx, x1, y1 - 4, x2, y2 - 4, color, 1.2);
}

function drawPath(ctx, points, width, fill = '#ffe8b5', edge = 'rgba(165, 96, 62, 0.45)') {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = edge;
  ctx.lineWidth = width + 4;
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawRock(ctx, topPoints, bottomPoints, region) {
  const rock = [...topPoints, ...bottomPoints];
  const gradient = ctx.createLinearGradient(0, 320, 0, 480);
  gradient.addColorStop(0, '#d98d61');
  gradient.addColorStop(0.55, '#b9665b');
  gradient.addColorStop(1, mix(region.dark, '#6e3548', 0.45));
  polygon(ctx, rock, gradient, rgba('#7b3a45', 0.55), 2.2);

  // Faceted planes on the underside.
  const facets = [
    [[70, 400], [150, 430], [120, 466], [66, 444]],
    [[190, 410], [280, 438], [250, 472], [176, 452]],
    [[310, 420], [380, 430], [356, 466], [292, 460]],
    [[530, 404], [610, 420], [580, 462], [520, 446]],
    [[636, 404], [694, 392], [676, 436], [628, 446]],
  ];
  for (const facet of facets) {
    polygon(ctx, facet, rgba('#f2b27e', 0.28));
  }
  for (const [x1, y1, x2, y2] of [
    [110, 386, 142, 448], [238, 380, 252, 462], [340, 376, 350, 458],
    [560, 378, 576, 454], [654, 374, 664, 438],
  ]) {
    line(ctx, x1, y1, x2, y2, rgba('#7b3a45', 0.35), 2.4);
  }
}

function drawGrassTop(ctx, topPoints, lowerPoints, region, highlight = true) {
  const grass = [...topPoints, ...lowerPoints.slice().reverse()];
  const gradient = ctx.createLinearGradient(0, 290, 0, 440);
  gradient.addColorStop(0, '#a9e27c');
  gradient.addColorStop(0.45, '#75ca64');
  gradient.addColorStop(1, '#3e9b54');
  polygon(ctx, grass, gradient, rgba('#2f7d49', 0.55), 2);

  if (highlight) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    topPoints.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = rgba('#d6f58d', 0.85);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Soft orchard rows on the grass.
  for (let i = 0; i < 5; i += 1) {
    const y = 360 + i * 13;
    ctx.save();
    ctx.strokeStyle = rgba(i % 2 === 0 ? '#c6ef8a' : region.color, 0.16);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(250 + i * 12, y, 150 - i * 8, 7, -0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawStream(ctx, region) {
  const x = 452;
  const gradient = ctx.createLinearGradient(0, 322, 0, 480);
  gradient.addColorStop(0, '#b8f3ff');
  gradient.addColorStop(0.4, '#63d4e8');
  gradient.addColorStop(1, mix(region.color, '#2c8fb5', 0.45));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 22, 322);
  ctx.quadraticCurveTo(x - 32, 382, x - 20, 438);
  ctx.quadraticCurveTo(x - 12, 470, x - 24, 486);
  ctx.lineTo(x + 26, 486);
  ctx.quadraticCurveTo(x + 12, 462, x + 20, 430);
  ctx.quadraticCurveTo(x + 30, 378, x + 20, 322);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();

  // White water streaks.
  for (let i = 0; i < 7; i += 1) {
    const sx = x - 14 + (i % 3) * 12;
    const sy = 340 + i * 18;
    line(ctx, sx, sy, sx + 2, sy + 16, rgba('#ffffff', 0.7), 2.2);
  }
  ctx.restore();

  // Mist where the stream leaves the island.
  cloudShape(ctx, x - 6, 462, 0.72, rgba('#fff8e4', 0.8), rgba(region.dark, 0.08));
  cloudShape(ctx, x + 18, 476, 0.55, rgba('#ffffff', 0.7));
}

function drawDanglingRoots(ctx, region) {
  const roots = [
    [86, 446, 70, 470], [154, 452, 140, 478], [274, 458, 260, 480],
    [380, 450, 394, 476], [548, 446, 534, 474], [608, 452, 620, 478],
  ];
  for (const [x1, y1, x2, y2] of roots) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 8, (y1 + y2) / 2, x2, y2);
    ctx.strokeStyle = rgba(mix(region.dark, '#5a2d36', 0.4), 0.7);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();
    circle(ctx, x2, y2, 2.6, rgba(region.color, 0.75));
  }
}

export function drawLand(ctx, plate) {
  const region = REGIONS[plate.regionIndex];
  const flowerColors = [region.color, '#fff3a8', '#ff8e9e', '#ffffff'];

  // Main left landmass.
  const mainTop = [
    [8, 364], [54, 346], [108, 338], [166, 328], [224, 316], [284, 304],
    [342, 300], [396, 306], [424, 326],
  ];
  const mainLower = [
    [424, 392], [388, 404], [342, 396], [292, 408], [238, 398], [184, 410],
    [130, 398], [78, 408], [28, 392], [8, 382],
  ];
  const mainBottom = [
    [424, 432], [398, 452], [356, 462], [312, 454], [264, 468], [214, 456],
    [166, 470], [114, 454], [62, 466], [22, 444], [8, 410],
  ];
  drawRock(ctx, mainTop, mainBottom, region);
  drawGrassTop(ctx, mainTop, mainLower, region);

  // Right landmass.
  const rightTop = [
    [486, 354], [520, 340], [566, 332], [616, 332], [664, 344], [704, 366],
  ];
  const rightLower = [
    [704, 392], [676, 404], [632, 398], [588, 410], [544, 400], [506, 408], [486, 398],
  ];
  const rightBottom = [
    [704, 418], [684, 446], [646, 462], [606, 454], [566, 470], [526, 454], [498, 458], [486, 432],
  ];
  drawRock(ctx, rightTop, rightBottom, region);
  drawGrassTop(ctx, rightTop, rightLower, region, false);

  // Stream and bridge gap.
  drawStream(ctx, region);

  // Winding paths.
  drawPath(ctx, [[80, 364], [130, 372], [180, 366], [232, 352], [300, 348], [360, 354], [408, 374]], 13);
  drawPath(ctx, [[486, 378], [530, 370], [566, 364], [610, 370], [640, 390]], 12);
  drawPath(ctx, [[232, 352], [214, 382], [196, 404], [170, 422]], 9);
  drawPath(ctx, [[566, 364], [582, 394], [594, 420]], 9);

  // Fences along the back edge.
  drawFence(ctx, 96, 346, 152, 337, 5);
  drawFence(ctx, 596, 337, 658, 349, 5);
  drawFence(ctx, 20, 372, 54, 360, 3);

  // Flower patches and bushes.
  drawFlowerPatch(ctx, 106, 386, 10, flowerColors, plate.index + 1);
  drawFlowerPatch(ctx, 286, 382, 12, flowerColors, plate.index + 3);
  drawFlowerPatch(ctx, 380, 408, 8, flowerColors, plate.index + 5);
  drawFlowerPatch(ctx, 548, 386, 10, flowerColors, plate.index + 7);
  drawFlowerPatch(ctx, 668, 394, 9, flowerColors, plate.index + 9);
  drawFlowerPatch(ctx, 46, 414, 7, flowerColors, plate.index + 11);

  bush(ctx, 184, 340, 0.85, '#3f9d58', '#8fd6a8');
  bush(ctx, 404, 334, 0.75, '#2f8a56', '#7ecb8e');
  bush(ctx, 510, 348, 0.7, '#3f9d58', '#8fd6a8');
  bush(ctx, 680, 372, 0.8, '#2f8a56', '#7ecb8e');
  bush(ctx, 34, 392, 0.7, '#3f9d58', '#8fd6a8');

  // A few small orchard trees in the back, away from the hero tree.
  const miniTrees = [
    [66, 350, 0.72], [154, 342, 0.62], [294, 328, 0.58], [402, 336, 0.55],
    [524, 350, 0.58], [648, 354, 0.62], [692, 382, 0.55],
  ];
  for (const [x, y, scale] of miniTrees) {
    line(ctx, x, y, x, y + 12 * scale, '#8a4f2f', 4 * scale);
    circle(ctx, x - 8 * scale, y - 6 * scale, 11 * scale, '#3d9b57');
    circle(ctx, x + 7 * scale, y - 8 * scale, 12 * scale, '#4fb366');
    circle(ctx, x, y - 15 * scale, 10 * scale, '#72c873');
    circle(ctx, x - 4 * scale, y - 12 * scale, 3 * scale, '#ffd45c');
    circle(ctx, x + 8 * scale, y - 6 * scale, 3 * scale, '#ff7d6e');
  }

  // Hanging roots and bottom cloud wisps.
  drawDanglingRoots(ctx, region);
  cloudShape(ctx, 62, 466, 0.9, rgba('#fff8e4', 0.78), rgba(region.dark, 0.08));
  cloudShape(ctx, 206, 478, 0.8, rgba('#ffffff', 0.72));
  cloudShape(ctx, 342, 482, 0.95, rgba('#fff8e4', 0.75), rgba(region.dark, 0.06));
  cloudShape(ctx, 566, 480, 0.85, rgba('#ffffff', 0.72));
  cloudShape(ctx, 676, 468, 0.7, rgba('#fff8e4', 0.72));

  // Region pennants on the back fence.
  for (let i = 0; i < 4; i += 1) {
    const x = 104 + i * 14;
    const y = 334 - (i % 2) * 2;
    polygon(ctx, [[x, y], [x + 10, y + 3], [x, y + 8]], rgba(region.color, 0.95));
  }
  for (let i = 0; i < 4; i += 1) {
    const x = 602 + i * 14;
    const y = 326 + i * 2;
    polygon(ctx, [[x, y], [x + 10, y + 3], [x, y + 8]], rgba(i % 2 === 0 ? region.light : region.color, 0.95));
  }
}
