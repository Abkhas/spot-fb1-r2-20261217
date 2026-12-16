// Shared canvas path and color helpers for the painted scene.

export function hexToRgb(hex) {
  let value = String(hex).replace('#', '');
  if (value.length === 3) value = value.split('').map((c) => c + c).join('');
  const number = parseInt(value, 16);
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
}

export function rgba(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const to = (v) => Math.round(v).toString(16).padStart(2, '0');
  return `#${to(a.r + (b.r - a.r) * t)}${to(a.g + (b.g - a.g) * t)}${to(a.b + (b.b - a.b) * t)}`;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 0) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth || 1;
    ctx.stroke();
  }
}

export function circle(ctx, x, y, r, fill = null, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill = null, stroke = null, lineWidth = 1, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function polygon(ctx, points, fill = null, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function starPath(ctx, x, y, outer, inner, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function star(ctx, x, y, outer, inner, fill, stroke = null, lineWidth = 1, points = 5, rotation = -Math.PI / 2) {
  starPath(ctx, x, y, outer, inner, points, rotation);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function heartPath(ctx, x, y, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.95, y - s * 0.35, x - s * 0.45, y - s * 0.95, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.95, y - s * 0.35, x, y + s * 0.35);
  ctx.closePath();
}

export function heart(ctx, x, y, size, fill, stroke = null, lineWidth = 1) {
  heartPath(ctx, x, y, size);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function leaf(ctx, x, y, rx, ry, rotation, fill, stroke = null, lineWidth = 1) {
  ellipse(ctx, x, y, rx, ry, fill, stroke, lineWidth, rotation);
}

export function glow(ctx, x, y, r, color, alpha = 0.4) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, rgba(color, alpha));
  gradient.addColorStop(0.55, rgba(color, alpha * 0.45));
  gradient.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function cloudShape(ctx, x, y, scale, fill, shadow = null) {
  const puffs = [
    [-28, 4, 18],
    [-10, -8, 22],
    [14, -6, 20],
    [30, 6, 15],
    [4, 8, 20],
  ];
  if (shadow) {
    for (const [dx, dy, r] of puffs) {
      circle(ctx, x + dx * scale, y + (dy + 4) * scale, r * scale, shadow);
    }
  }
  for (const [dx, dy, r] of puffs) {
    circle(ctx, x + dx * scale, y + dy * scale, r * scale, fill);
  }
}

export function flower(ctx, x, y, r, petal, center = '#ffe36e') {
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5;
    circle(ctx, x + Math.cos(angle) * r * 0.8, y + Math.sin(angle) * r * 0.8, r * 0.62, petal);
  }
  circle(ctx, x, y, r * 0.48, center);
}

export function bush(ctx, x, y, scale, fill, light = null) {
  circle(ctx, x - 10 * scale, y, 12 * scale, fill);
  circle(ctx, x + 2 * scale, y - 5 * scale, 14 * scale, fill);
  circle(ctx, x + 14 * scale, y, 11 * scale, fill);
  if (light) {
    circle(ctx, x - 3 * scale, y - 8 * scale, 5 * scale, light);
    circle(ctx, x + 10 * scale, y - 4 * scale, 4 * scale, light);
  }
}
