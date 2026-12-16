// Island-side difference families: main isle falls, hero tree, fruit basket,
// cottage, rope bridge, crate stack and signpost.

import { REGIONS } from './atlas-regions.js';
import {
  circle,
  curve,
  ellipse,
  flower,
  glow,
  heart,
  heartPath,
  line,
  mix,
  polygon,
  rgba,
  star,
} from './paint-utils.js';

function waterfall(ctx, x, topY, bottomY, width, colorA = '#b8f3ff', colorB = '#4fc3df') {
  const gradient = ctx.createLinearGradient(0, topY, 0, bottomY);
  gradient.addColorStop(0, colorA);
  gradient.addColorStop(0.45, colorB);
  gradient.addColorStop(1, '#2f9fc4');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - width / 2, topY);
  ctx.quadraticCurveTo(x - width * 0.62, (topY + bottomY) / 2, x - width * 0.42, bottomY);
  ctx.lineTo(x + width * 0.42, bottomY);
  ctx.quadraticCurveTo(x + width * 0.62, (topY + bottomY) / 2, x + width / 2, topY);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  const streaks = Math.max(2, Math.round(width / 9));
  for (let i = 0; i < streaks; i += 1) {
    const sx = x - width * 0.28 + (i * width * 0.56) / Math.max(1, streaks - 1);
    line(ctx, sx, topY + 8, sx + 1.5, bottomY - 8, rgba('#ffffff', 0.72), 2.2);
  }
  ctx.restore();
}

function pool(ctx, x, y, rx, ry, color = '#63d4e8') {
  ellipse(ctx, x, y, rx, ry, color, '#2f9fc4', 2);
  ellipse(ctx, x - rx * 0.2, y - ry * 0.2, rx * 0.5, ry * 0.35, rgba('#ffffff', 0.45));
}

function drawMainIsle(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const grass = '#75ca64';
  const rock = '#b9665b';
  const rockDark = '#8a4555';

  if (v === 9) {
    // Stone arch under the isle.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 48, y + 8);
    ctx.lineTo(x - 48, y + 30);
    ctx.quadraticCurveTo(x - 40, y + 66, x - 16, y + 66);
    ctx.lineTo(x + 16, y + 66);
    ctx.quadraticCurveTo(x + 40, y + 66, x + 48, y + 30);
    ctx.lineTo(x + 48, y + 8);
    ctx.closePath();
    ctx.fillStyle = rock;
    ctx.fill();
    ctx.strokeStyle = rockDark;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 30);
    ctx.quadraticCurveTo(x, y + 8, x + 24, y + 30);
    ctx.lineTo(x + 24, y + 60);
    ctx.lineTo(x - 24, y + 60);
    ctx.closePath();
    ctx.fillStyle = rgba('#3a1d2a', 0.55);
    ctx.fill();
    ctx.restore();
  } else {
    polygon(ctx, [[x - 54, y - 2], [x - 40, y + 22], [x - 14, y + 32], [x + 12, y + 34], [x + 40, y + 24], [x + 54, y - 2]], rock, rockDark, 2.2);
    polygon(ctx, [[x - 54, y - 2], [x - 30, y - 8], [x, y - 10], [x + 30, y - 8], [x + 54, y - 2], [x + 34, y + 10], [x, y + 14], [x - 34, y + 10]], grass, '#2f7d49', 2);
    polygon(ctx, [[x - 34, y + 10], [x - 14, y + 32], [x + 12, y + 34], [x + 34, y + 10], [x + 10, y + 18], [x - 12, y + 18]], rgba('#f2b27e', 0.35));
  }

  if (v === 4) {
    for (const [dx, len] of [[-36, 44], [-22, 58], [-4, 50], [14, 62], [32, 46]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y + 20);
      ctx.quadraticCurveTo(x + dx + 8, y + 20 + len * 0.5, x + dx + 2, y + 20 + len);
      ctx.strokeStyle = '#8a4f2f';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      circle(ctx, x + dx + 2, y + 20 + len, 3, '#b9665b');
    }
  }
  if (v === 5) {
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 8);
    ctx.lineTo(x - 18, y + 18);
    ctx.lineTo(x - 8, y + 12);
    ctx.lineTo(x + 6, y + 26);
    ctx.lineTo(x + 18, y + 18);
    ctx.lineTo(x + 30, y + 28);
    ctx.strokeStyle = '#ffd35a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  if (v === 6) {
    polygon(ctx, [[x + 56, y + 8], [x + 78, y + 4], [x + 74, y + 22], [x + 60, y + 28]], rock, rockDark, 1.8);
    ellipse(ctx, x + 67, y + 7, 13, 4, grass);
  }

  if (v === 2) {
    // Dry channel and a few pebbles.
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 12);
    ctx.quadraticCurveTo(x - 4, y + 70, x - 12, y + 122);
    ctx.strokeStyle = rgba('#6b3540', 0.55);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();
    circle(ctx, x - 2, y + 126, 5, '#b9665b');
    circle(ctx, x + 10, y + 132, 4, '#d98d61');
  } else if (v === 0) {
    waterfall(ctx, x - 8, y + 8, y + 132, 44);
    pool(ctx, x - 8, y + 132, 38, 12);
  } else if (v === 1) {
    waterfall(ctx, x - 22, y + 8, y + 126, 18);
    waterfall(ctx, x + 14, y + 8, y + 132, 18);
    pool(ctx, x - 4, y + 132, 42, 12);
  } else if (v === 3) {
    waterfall(ctx, x - 8, y + 8, y + 132, 24);
    pool(ctx, x - 8, y + 132, 34, 11);
    const bands = ['#ff6b6b', '#ffb84d', '#ffe66d', '#7bd88f', '#5db7de', '#a78bfa'];
    bands.forEach((color, index) => {
      ctx.beginPath();
      ctx.arc(x - 8, y + 132, 46 - index * 5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = rgba(color, 0.85);
      ctx.lineWidth = 4.5;
      ctx.stroke();
    });
  } else if (v === 7) {
    waterfall(ctx, x - 8, y + 8, y + 118, 22);
    pool(ctx, x - 8, y + 124, 38, 14, '#63d4e8');
    for (const [dx, dy] of [[-24, -2], [4, 2], [18, -4]]) {
      ellipse(ctx, x + dx, y + 124 + dy, 8, 4, '#4fae62', '#2f7d49', 1.2);
    }
    flower(ctx, x - 8, y + 120, 4, '#ff9db0');
  } else if (v === 8) {
    waterfall(ctx, x - 8, y + 8, y + 132, 24, '#ffd0dc', '#ff7b9c');
    pool(ctx, x - 8, y + 132, 34, 11, '#ff9db0');
  } else if (v === 10) {
    waterfall(ctx, x - 8, y + 8, y + 132, 24);
    pool(ctx, x - 8, y + 132, 34, 11);
    for (const [dx, dy] of [[-14, 44], [4, 76], [-2, 106]]) {
      glow(ctx, x + dx, y + dy, 14, '#ffe36e', 0.65);
      polygon(ctx, [[x + dx - 5, y + dy - 6], [x + dx + 5, y + dy - 6], [x + dx + 4, y + dy + 6], [x + dx - 4, y + dy + 6]], '#ffd35a', '#b86b16', 1.4);
    }
  } else {
    waterfall(ctx, x - 8, y + 8, y + 132, 24);
    pool(ctx, x - 8, y + 132, 34, 11);
  }
}

function fruit(ctx, x, y, r, color, highlight = '#fff1c9') {
  circle(ctx, x, y, r, color, '#7a2d2d', 1.6);
  circle(ctx, x - r * 0.3, y - r * 0.32, r * 0.28, rgba(highlight, 0.65));
  line(ctx, x, y - r, x + 2, y - r - 4, '#6b4426', 1.6);
}

function treeCanopy(ctx, x, y, scale, colors, fruitColor, fruitCount, options = {}) {
  const [dark, mid, light] = colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (options.heart) {
    heartPath(ctx, 0, -6, 46);
    ctx.fillStyle = mid;
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    heartPath(ctx, -4, -10, 30);
    ctx.fillStyle = light;
    ctx.fill();
  } else {
    circle(ctx, -24, 4, 24, dark);
    circle(ctx, 24, 4, 24, dark);
    circle(ctx, 0, -6, 38, mid, dark, 2.5);
    circle(ctx, -25, 2, 22, mid);
    circle(ctx, 25, 2, 22, mid);
    circle(ctx, -10, -18, 18, light);
    circle(ctx, 12, -14, 16, light);
  }
  if (options.blossom) {
    for (const [dx, dy] of [[-22, -6], [-4, -24], [18, -12], [26, 8], [-10, 14], [6, 6]]) {
      flower(ctx, dx, dy, 5.5, '#ffb3c7', '#ffe36e');
    }
  }
  if (fruitCount > 0) {
    const spots = [
      [-24, -4], [-8, -22], [12, -16], [26, 2], [-12, 12], [8, 14],
      [-30, 12], [30, -8], [0, -34], [-18, 22], [20, 20], [0, 0],
    ];
    for (let i = 0; i < Math.min(fruitCount, spots.length); i += 1) {
      fruit(ctx, spots[i][0], spots[i][1], 5.2, fruitColor);
    }
  }
  if (options.lanterns) {
    for (const [dx, dy] of [[-20, 10], [10, 16], [26, -2]]) {
      glow(ctx, dx, dy, 14, '#ffe36e', 0.7);
      line(ctx, dx, dy - 12, dx, dy - 5, '#8a4f2f', 1.5);
      polygon(ctx, [[dx - 5, dy - 5], [dx + 5, dy - 5], [dx + 4, dy + 6], [dx - 4, dy + 6]], '#ffd35a', '#b86b16', 1.4);
    }
  }
  if (options.swirl) {
    ctx.beginPath();
    for (let i = 0; i <= 28; i += 1) {
      const angle = i * 0.45;
      const radius = 2 + i * 0.7;
      const px = Math.cos(angle) * radius;
      const py = -6 + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = rgba('#fff1c9', 0.8);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const trunk = '#8a4f2f';
  const trunkDark = '#5f3324';
  const green = ['#2f7d49', '#3f9d58', '#8fd6a8'];
  const autumn = ['#b84a2a', '#e07a2e', '#ffc45c'];
  const pink = ['#c93d62', '#ff8fae', '#ffd0dc'];

  if (v === 6) {
    // Tall tree.
    line(ctx, x, y + 46, x, y - 6, trunkDark, 16);
    line(ctx, x, y + 46, x, y - 6, trunk, 11);
    line(ctx, x - 14, y + 48, x - 4, y + 38, trunk, 6);
    line(ctx, x + 14, y + 48, x + 4, y + 38, trunk, 6);
    treeCanopy(ctx, x, y - 24, 1.05, green, '#e8453c', 6);
    return;
  }
  if (v === 7) {
    // Twin trunk.
    line(ctx, x - 8, y + 48, x - 12, y + 2, trunkDark, 12);
    line(ctx, x + 8, y + 48, x + 12, y + 2, trunkDark, 12);
    line(ctx, x - 8, y + 48, x - 12, y + 2, trunk, 8);
    line(ctx, x + 8, y + 48, x + 12, y + 2, trunk, 8);
    treeCanopy(ctx, x, y - 4, 1.05, green, '#e8453c', 8);
    return;
  }

  // Trunk and roots.
  line(ctx, x, y + 46, x, y + 6, trunkDark, 15);
  line(ctx, x, y + 46, x, y + 6, trunk, 10);
  line(ctx, x - 14, y + 48, x - 3, y + 38, trunk, 6);
  line(ctx, x + 14, y + 48, x + 3, y + 38, trunk, 6);
  line(ctx, x - 6, y + 28, x - 12, y + 22, trunkDark, 2);

  if (v === 2) {
    treeCanopy(ctx, x, y - 4, 1, green, '#e8453c', 0);
  } else if (v === 4) {
    treeCanopy(ctx, x, y - 4, 1, pink, '#e8453c', 0, { blossom: true });
  } else if (v === 5) {
    treeCanopy(ctx, x, y - 4, 1, autumn, '#b84a2a', 6);
  } else if (v === 8) {
    treeCanopy(ctx, x, y - 4, 1, green, '#e8453c', 4, { lanterns: true });
  } else if (v === 9) {
    treeCanopy(ctx, x, y - 6, 1, green, '#e8453c', 6, { heart: true });
  } else if (v === 10) {
    treeCanopy(ctx, x, y - 4, 1, green, '#e8453c', 6, { swirl: true });
  } else if (v === 0) {
    treeCanopy(ctx, x, y - 4, 1, green, '#ffd35a', 6);
  } else if (v === 1) {
    treeCanopy(ctx, x, y - 4, 1, green, '#3f8fe0', 6);
  } else if (v === 3) {
    treeCanopy(ctx, x, y - 4, 1, green, '#e8453c', 12);
  } else {
    treeCanopy(ctx, x, y - 4, 1, green, '#e8453c', 6);
  }
}

function drawBasket(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;

  const basketBody = (bx, by, scale = 1, color = '#d9a05b', edge = '#8a4f2f') => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);
    // Handle.
    ctx.beginPath();
    ctx.arc(0, -10, 24, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Body.
    polygon(ctx, [[-26, -12], [26, -12], [20, 18], [-20, 18]], color, edge, 2.2);
    for (let i = -2; i <= 2; i += 1) {
      line(ctx, i * 9, -10, i * 7, 16, rgba(edge, 0.55), 1.6);
    }
    line(ctx, -24, -2, 24, -2, rgba(edge, 0.55), 1.6);
    line(ctx, -22, 8, 22, 8, rgba(edge, 0.55), 1.6);
    line(ctx, -28, -12, 28, -12, edge, 4);
    line(ctx, -28, -12, 28, -12, mix(color, '#ffffff', 0.25), 2);
    ctx.restore();
  };

  if (v === 8) {
    basketBody(x, y + 10, 0.9);
    basketBody(x, y - 12, 0.86);
    fruit(ctx, x - 14, y - 30, 8, '#e8453c');
    fruit(ctx, x + 2, y - 34, 8, '#e8453c');
    fruit(ctx, x + 16, y - 28, 8, '#e8453c');
    return;
  }
  if (v === 10) {
    basketBody(x, y);
    polygon(ctx, [[-28, -14], [10, -16], [24, -8], [14, 6], [0, -2], [-14, 8], [-28, 0]], '#2bb3a6', '#0e6670', 2);
    line(ctx, -18, -8, -6, 0, rgba('#ffffff', 0.5), 2);
    return;
  }

  basketBody(x, y);

  if (v === 2) {
    circle(ctx, x, y - 28, 20, '#ff9d7a', '#c9523d', 2.2);
    circle(ctx, x - 7, y - 35, 6, rgba('#ffffff', 0.55));
    ellipse(ctx, x + 12, y - 44, 9, 4, '#4fae62', '#2f7d49', 1.4, -0.5);
    line(ctx, x, y - 46, x + 2, y - 52, '#6b4426', 2);
    return;
  }
  if (v === 3) {
    circle(ctx, x, y - 28, 20, '#4fae62', '#2f7d49', 2.2);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(x, y - 28, 16, Math.PI * (0.15 + i * 0.25), Math.PI * (0.85 + i * 0.25));
      ctx.strokeStyle = '#1f6b45';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    return;
  }
  if (v === 7) {
    for (const [dx, dy, color] of [[-16, -26, '#ff8fae'], [0, -34, '#ffe36e'], [16, -26, '#ffb56b'], [-6, -18, '#ffffff'], [10, -16, '#ff8fae']]) {
      flower(ctx, x + dx, y + dy, 6, color);
    }
    return;
  }
  if (v === 9) {
    star(ctx, x, y - 30, 15, 6.5, '#ffd35a', '#b86b16', 2);
    fruit(ctx, x - 16, y - 20, 7, '#e8453c');
    fruit(ctx, x + 16, y - 20, 7, '#e8453c');
    return;
  }

  const fruitColor = v === 4 ? '#3f8fe0' : v === 5 ? '#ffd35a' : '#e8453c';
  if (v === 1) {
    fruit(ctx, x - 10, y - 22, 9, fruitColor);
    fruit(ctx, x + 10, y - 20, 9, fruitColor);
  } else if (v === 0) {
    fruit(ctx, x - 16, y - 20, 8.5, fruitColor);
    fruit(ctx, x, y - 27, 8.5, fruitColor);
    fruit(ctx, x + 16, y - 20, 8.5, fruitColor);
    fruit(ctx, x, y - 40, 8.5, fruitColor);
  } else {
    fruit(ctx, x - 14, y - 20, 9, fruitColor);
    fruit(ctx, x, y - 27, 9, fruitColor);
    fruit(ctx, x + 14, y - 20, 9, fruitColor);
  }
  if (v === 6) {
    fruit(ctx, x + 34, y + 14, 8, '#e8453c');
    fruit(ctx, x + 46, y + 4, 8, '#e8453c');
  }
}

function drawCottage(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const roofColor = v === 0 ? '#4f9fe0' : '#e8523f';
  const roofDark = v === 0 ? '#2d6aa8' : '#a52f2a';
  const wall = '#fff1d0';
  const wallEdge = '#b9794a';
  const doorColor = v === 6 ? '#e8453c' : '#8a4f2f';
  const twoStory = v === 9;
  const bodyTop = twoStory ? y - 44 : y - 22;
  const roofBase = bodyTop;
  const roofPeak = twoStory ? y - 78 : y - 50;
  const bodyBottom = y + 28;

  // Body.
  polygon(ctx, [[x - 38, bodyTop], [x + 38, bodyTop], [x + 38, bodyBottom], [x - 38, bodyBottom]], wall, wallEdge, 2.2);
  if (twoStory) {
    line(ctx, x - 38, y - 6, x + 38, y - 6, rgba(wallEdge, 0.55), 2);
    // Upper window.
    ctx.fillStyle = '#bfe6ff';
    ctx.fillRect(x - 10, y - 32, 20, 16);
    ctx.strokeStyle = wallEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 10, y - 32, 20, 16);
    line(ctx, x, y - 32, x, y - 16, wallEdge, 1.5);
    line(ctx, x - 10, y - 24, x + 10, y - 24, wallEdge, 1.5);
  }

  // Roof.
  polygon(ctx, [[x - 46, roofBase], [x, roofPeak], [x + 46, roofBase]], roofColor, roofDark, 2.4);
  line(ctx, x - 40, roofBase - 3, x, roofPeak + 4, rgba('#ffffff', 0.25), 2);
  // Chimney.
  const chimneyTop = v === 1 ? y - 78 : roofPeak + 2;
  ctx.fillStyle = '#b9665b';
  ctx.strokeStyle = '#7a3a3a';
  ctx.lineWidth = 1.8;
  ctx.fillRect(x + 20, chimneyTop, 11, roofBase - chimneyTop + 2);
  ctx.strokeRect(x + 20, chimneyTop, 11, roofBase - chimneyTop + 2);
  ctx.fillStyle = '#8a4555';
  ctx.fillRect(x + 18, chimneyTop - 3, 15, 5);

  if (v === 2) {
    for (const [dx, dy, r] of [[28, -16, 7], [36, -28, 9], [48, -38, 11]]) {
      circle(ctx, x + dx, y + dy, r, rgba('#fff8ea', 0.85), rgba('#d9b8a0', 0.6), 1.5);
    }
  }

  // Door.
  if (v === 3) {
    circle(ctx, x - 12, y + 2, 12, doorColor, '#5f3324', 2);
    ctx.fillStyle = doorColor;
    ctx.fillRect(x - 24, y + 2, 24, 26);
    ctx.strokeStyle = '#5f3324';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 24, y + 2, 24, 26);
    circle(ctx, x - 6, y + 16, 2.2, '#ffd35a');
  } else {
    ctx.fillStyle = doorColor;
    ctx.fillRect(x - 22, y + 2, 20, 26);
    ctx.strokeStyle = '#5f3324';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 22, y + 2, 20, 26);
    circle(ctx, x - 6, y + 16, 2.2, '#ffd35a');
  }

  // Windows.
  const drawWindow = (wx, wy) => {
    ctx.fillStyle = '#bfe6ff';
    ctx.fillRect(wx, wy, 18, 18);
    ctx.strokeStyle = wallEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, 18, 18);
    line(ctx, wx + 9, wy, wx + 9, wy + 18, wallEdge, 1.6);
    line(ctx, wx, wy + 9, wx + 18, wy + 9, wallEdge, 1.6);
  };
  if (v !== 5) {
    drawWindow(x + 10, y - 4);
    if (v === 4) drawWindow(x - 34, y - 4);
  }
  if (v === 7) {
    ctx.fillStyle = '#b86b16';
    ctx.fillRect(x + 7, y + 15, 24, 6);
    for (let i = 0; i < 3; i += 1) flower(ctx, x + 12 + i * 8, y + 13, 3.6, ['#ff8fae', '#ffe36e', '#ffb56b'][i]);
  }
  if (v === 8) {
    // Windmill blades on the roof.
    const cx = x, cy = roofPeak + 4;
    circle(ctx, cx, cy, 5, '#ffe36e', '#b86b16', 1.5);
    for (let i = 0; i < 4; i += 1) {
      const angle = i * Math.PI / 2 + 0.35;
      const ex = cx + Math.cos(angle) * 26;
      const ey = cy + Math.sin(angle) * 26;
      line(ctx, cx, cy, ex, ey, '#8a4f2f', 3);
      polygon(ctx, [
        [cx + Math.cos(angle) * 10, cy + Math.sin(angle) * 10],
        [ex, ey],
        [ex + Math.cos(angle + 1.2) * 9, ey + Math.sin(angle + 1.2) * 9],
      ], '#fff1c9', '#b9794a', 1.5);
    }
  }
  if (v === 10) {
    line(ctx, x - 30, y - 2, x - 30, y + 8, '#8a4f2f', 2);
    glow(ctx, x - 30, y + 14, 14, '#ffe36e', 0.7);
    polygon(ctx, [[x - 35, y + 8], [x - 25, y + 8], [x - 26, y + 19], [x - 34, y + 19]], '#ffd35a', '#b86b16', 1.5);
  }
}

function bridgeY(y, t, sag) {
  const u = 2 * t - 1;
  return y - 12 + sag * (1 - u * u);
}

function drawBridge(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const ropeColor = v === 1 ? '#e8453c' : v === 10 ? '#1f9c98' : '#d9a05b';
  const ropeDark = v === 1 ? '#a52f2a' : v === 10 ? '#0e6670' : '#8a4f2f';
  const sag = v === 8 ? 42 : 24;
  const half = 48;

  if (v === 9) {
    // Stone arch bridge.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 50, y + 12);
    ctx.quadraticCurveTo(x, y - 44, x + 50, y + 12);
    ctx.lineTo(x + 50, y + 24);
    ctx.quadraticCurveTo(x, y - 22, x - 50, y + 24);
    ctx.closePath();
    ctx.fillStyle = '#d9b28a';
    ctx.fill();
    ctx.strokeStyle = '#8a5a4a';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    for (let i = -2; i <= 2; i += 1) {
      line(ctx, x + i * 16, y - 12 + Math.abs(i) * 7, x + i * 16, y + 18 + Math.abs(i) * 2, rgba('#8a5a4a', 0.55), 1.8);
    }
    return;
  }

  // Posts.
  for (const px of [x - half, x + half]) {
    line(ctx, px, y - 22, px, y + 18, '#7a3a2a', 6);
    line(ctx, px, y - 22, px, y + 18, '#c98a4a', 3.5);
    circle(ctx, px, y - 24, 4.5, '#ffd35a', '#b86b16', 1.5);
    if (v === 7) {
      glow(ctx, px, y - 34, 15, '#ffe36e', 0.7);
      line(ctx, px, y - 22, px, y - 34, '#8a4f2f', 2);
      polygon(ctx, [[px - 6, y - 34], [px + 6, y - 34], [px + 5, y - 22], [px - 5, y - 22]], '#ffd35a', '#b86b16', 1.5);
    }
  }

  // Ropes.
  for (const offset of [-10, 8]) {
    if (v === 3 && offset === -10) {
      // Snapped rope dangling from the left post.
      ctx.beginPath();
      ctx.moveTo(x - half, y - 12);
      ctx.quadraticCurveTo(x - half + 14, y + 4, x - half + 8, y + 30);
      ctx.strokeStyle = ropeColor;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.stroke();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(x - half, y + offset - 6);
    ctx.quadraticCurveTo(x, y + offset - 6 + sag, x + half, y + offset - 6);
    ctx.strokeStyle = ropeDark;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = ropeColor;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Planks.
  const plankCount = v === 2 ? 10 : 7;
  const plankWidth = v === 6 ? 22 : 14;
  for (let i = 0; i < plankCount; i += 1) {
    const t = (i + 0.5) / plankCount;
    if (v === 0 && i === Math.floor(plankCount / 2)) continue;
    const py = bridgeY(y, t, sag) + 2;
    const px = x - half + t * half * 2;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((t - 0.5) * 0.55);
    ctx.fillStyle = '#d9a05b';
    ctx.strokeStyle = '#8a4f2f';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-plankWidth / 2, -4, plankWidth, 8);
    ctx.strokeRect(-plankWidth / 2, -4, plankWidth, 8);
    ctx.restore();
  }

  if (v === 4) {
    for (let i = 0; i < 5; i += 1) {
      const t = (i + 0.5) / 5;
      const px = x - half + t * half * 2;
      const py = bridgeY(y, t, sag) - 12;
      flower(ctx, px, py, 4.5, ['#ff8fae', '#ffe36e', '#ffffff'][i % 3]);
    }
  }
  if (v === 5) {
    for (let i = 0; i < 5; i += 1) {
      const t = (i + 0.5) / 5;
      const px = x - half + t * half * 2;
      const py = bridgeY(y, t, sag) - 14;
      polygon(ctx, [[px, py], [px + 10, py + 3], [px, py + 9]], ['#f26b4e', '#ffd35a', '#2bb3a6', '#ff8fae', '#7f7be8'][i]);
    }
  }
}

function crate(ctx, x, y, w, h, color = '#d9a05b', edge = '#8a4f2f', open = false) {
  ctx.fillStyle = color;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.2;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.strokeRect(x - w / 2, y - h, w, h);
  line(ctx, x - w / 2, y - h, x + w / 2, y, rgba(edge, 0.6), 2);
  line(ctx, x + w / 2, y - h, x - w / 2, y, rgba(edge, 0.6), 2);
  line(ctx, x - w / 2 + 4, y - h + 4, x + w / 2 - 4, y - h + 4, rgba('#ffffff', 0.3), 2);
  if (open) {
    polygon(ctx, [[x - w / 2, y - h], [x - w / 2 - 9, y - h - 8], [x - w / 2 + 2, y - h - 3]], color, edge, 1.8);
    polygon(ctx, [[x + w / 2, y - h], [x + w / 2 + 9, y - h - 8], [x + w / 2 - 2, y - h - 3]], color, edge, 1.8);
  }
}

function barrel(ctx, x, y, w, h, color = '#c98a4a', edge = '#7a3a2a') {
  ctx.fillStyle = color;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h);
  ctx.quadraticCurveTo(x - w / 2 - 4, y - h / 2, x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.quadraticCurveTo(x + w / 2 + 4, y - h / 2, x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (const t of [0.2, 0.5, 0.8]) {
    line(ctx, x - w / 2 - 1, y - h * t, x + w / 2 + 1, y - h * t, '#7a3a2a', 3);
  }
}

function drawCrateStack(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const color = v === 3 ? '#5b9fe0' : v === 4 ? '#e8523f' : '#d9a05b';
  const edge = v === 3 ? '#2d5f9a' : v === 4 ? '#a52f2a' : '#8a4f2f';

  if (v === 6) {
    barrel(ctx, x - 14, y + 14, 34, 38);
    barrel(ctx, x + 18, y + 14, 34, 38);
    barrel(ctx, x + 2, y - 24, 32, 36, '#d9a05b');
    return;
  }
  if (v === 1) {
    crate(ctx, x, y + 14, 50, 40, color, edge);
    return;
  }
  if (v === 2) {
    crate(ctx, x, y + 14, 50, 40, color, edge);
    crate(ctx, x, y - 24, 42, 34, color, edge, true);
    for (const [dx, dy] of [[-10, -28], [2, -32], [12, -26]]) {
      circle(ctx, x + dx, y + dy, 7, '#e8453c', '#7a2d2d', 1.5);
    }
    return;
  }
  if (v === 8) {
    crate(ctx, x, y + 14, 48, 34, color, edge);
    crate(ctx, x, y - 18, 42, 30, color, edge);
    crate(ctx, x, y - 46, 36, 26, color, edge);
    return;
  }

  // Base two crates.
  crate(ctx, x, y + 14, 50, 40, color, edge);
  if (v === 0) {
    crate(ctx, x, y - 24, 42, 34, color, edge);
    crate(ctx, x, y - 54, 34, 26, color, edge);
  } else {
    crate(ctx, x, y - 24, 42, 34, color, edge);
  }
  if (v === 5) {
    star(ctx, x, y - 6, 13, 5.5, '#ffd35a', '#b86b16', 1.8);
  }
  if (v === 7) {
    for (const [dx, dy] of [[34, 10], [42, 0], [28, 2], [46, 12]]) {
      circle(ctx, x + dx, y + dy, 7, '#e8453c', '#7a2d2d', 1.5);
      circle(ctx, x + dx - 2, y + dy - 2, 2, rgba('#ffffff', 0.5));
    }
  }
  if (v === 9) {
    polygon(ctx, [[x - 28, y - 44], [x + 28, y - 44], [x + 34, y - 4], [x + 22, y + 14], [x + 8, y - 4], [x - 4, y + 12], [x - 16, y - 2], [x - 28, y + 10]], '#2bb3a6', '#0e6670', 2.2);
    line(ctx, x - 18, y - 36, x - 12, y - 8, rgba('#ffffff', 0.45), 2.4);
  }
  if (v === 10) {
    glow(ctx, x, y - 62, 16, '#ffe36e', 0.7);
    line(ctx, x, y - 54, x, y - 62, '#8a4f2f', 2);
    polygon(ctx, [[x - 7, y - 62], [x + 7, y - 62], [x + 6, y - 48], [x - 6, y - 48]], '#ffd35a', '#b86b16', 1.6);
  }
}

function arrowBoard(ctx, x, y, direction, fill, edge, width = 44, height = 20) {
  const dir = direction === 'left' ? -1 : 1;
  const tip = x + dir * (width / 2 + 12);
  const back = x - dir * (width / 2);
  polygon(ctx, [
    [back, y - height / 2],
    [x + dir * width / 2, y - height / 2],
    [tip, y],
    [x + dir * width / 2, y + height / 2],
    [back, y + height / 2],
  ], fill, edge, 2.2);
  line(ctx, x - 10, y - 3, x + 10, y - 3, rgba(edge, 0.55), 2);
  line(ctx, x - 10, y + 4, x + 4, y + 4, rgba(edge, 0.55), 2);
}

function drawSign(ctx, x, y, variantIndex, mutated) {
  const v = mutated ? variantIndex : -1;
  const postTop = v === 10 ? y - 68 : y - 34;
  const boardY = v === 10 ? y - 52 : y - 20;
  const fill = v === 2 ? '#e8523f' : v === 3 ? '#2bb3a6' : '#e8b06a';
  const edge = v === 2 ? '#a52f2a' : v === 3 ? '#0e6670' : '#8a4f2f';

  // Post.
  line(ctx, x, postTop, x, y + 38, '#7a3a2a', 8);
  line(ctx, x, postTop, x, y + 38, '#c98a4a', 5);
  ellipse(ctx, x, y + 38, 12, 4, rgba('#6b4426', 0.35));

  if (v === 1) {
    circle(ctx, x + 4, boardY, 19, fill, edge, 2.4);
    line(ctx, x - 4, boardY - 4, x + 12, boardY - 4, rgba(edge, 0.55), 2);
    line(ctx, x - 4, boardY + 4, x + 8, boardY + 4, rgba(edge, 0.55), 2);
    return;
  }
  if (v === 4) {
    // Weather vane.
    line(ctx, x, postTop, x, postTop - 22, '#8a4f2f', 3);
    line(ctx, x - 20, postTop - 16, x + 20, postTop - 16, '#8a4f2f', 3);
    polygon(ctx, [[x + 20, postTop - 16], [x + 10, postTop - 22], [x + 10, postTop - 10]], '#e8523f');
    polygon(ctx, [[x - 20, postTop - 16], [x - 10, postTop - 22], [x - 10, postTop - 10]], '#e8b06a', '#8a4f2f', 1.5);
    circle(ctx, x, postTop - 16, 4, '#ffd35a', '#b86b16', 1.5);
    arrowBoard(ctx, x + 2, boardY, 'right', fill, edge);
    return;
  }
  if (v === 5) {
    arrowBoard(ctx, x + 4, boardY - 8, 'right', fill, edge);
    arrowBoard(ctx, x - 2, boardY + 16, 'left', fill, edge);
    return;
  }
  if (v === 6) {
    arrowBoard(ctx, x + 2, boardY, 'right', fill, edge);
    line(ctx, x, postTop, x, postTop - 26, '#8a4f2f', 3);
    polygon(ctx, [[x, postTop - 26], [x + 28, postTop - 19], [x, postTop - 12]], '#ffe36e', '#b86b16', 1.8);
    return;
  }
  if (v === 7) {
    arrowBoard(ctx, x + 2, boardY, 'right', fill, edge);
    line(ctx, x + 26, boardY, x + 38, boardY + 4, '#8a4f2f', 2.4);
    glow(ctx, x + 38, boardY + 14, 14, '#ffe36e', 0.7);
    polygon(ctx, [[x + 33, boardY + 8], [x + 43, boardY + 8], [x + 42, boardY + 20], [x + 34, boardY + 20]], '#ffd35a', '#b86b16', 1.5);
    return;
  }
  if (v === 8) {
    heart(ctx, x + 4, boardY, 23, fill, edge, 2.4);
    return;
  }
  if (v === 9) {
    star(ctx, x + 4, boardY, 22, 9.5, fill, edge, 2.4);
    return;
  }
  arrowBoard(ctx, x + 2, boardY, v === 0 ? 'left' : 'right', fill, edge);
}

export function drawOrchardProp(ctx, diff, mutated, plate) {
  const { family, x, y, variantIndex } = diff;
  if (family === 'mainisle') drawMainIsle(ctx, x, y, variantIndex, mutated);
  else if (family === 'tree') drawTree(ctx, x, y, variantIndex, mutated);
  else if (family === 'fruit') drawBasket(ctx, x, y, variantIndex, mutated);
  else if (family === 'cottage') drawCottage(ctx, x, y, variantIndex, mutated);
  else if (family === 'bridge') drawBridge(ctx, x, y, variantIndex, mutated);
  else if (family === 'crate') drawCrateStack(ctx, x, y, variantIndex, mutated);
  else if (family === 'sign') drawSign(ctx, x, y, variantIndex, mutated);
  else return false;
  return true;
}
