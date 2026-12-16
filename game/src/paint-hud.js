// HUD and full-screen views: header, hunt panels, riddle strip, priced decision
// deck, keeper log, footer scale strip, codex, atlas and final bell.

import { FAMILIES, KINDS, KIND_COUNT, codexProgress } from './kinds.js';
import { REGIONS, REGION_COUNT, regionPlateLabel } from './atlas-regions.js';
import {
  FONT,
  FONT_DISPLAY,
  LAYOUT,
  PALETTE,
  SCENE,
  SCORING,
  TIMING,
  VIEW,
} from './config.js';
import {
  circle,
  ellipse,
  fillRoundRect,
  leaf,
  line,
  mix,
  polygon,
  rgba,
  roundRectPath,
  star,
} from './paint-utils.js';
import { drawSky } from './paint-sky.js';
import { drawLand } from './paint-land.js';
import { drawSkyProp } from './paint-skyprops.js';
import { drawOrchardProp } from './paint-orchard.js';
import {
  drawFoundRings,
  drawHintPulse,
  drawHoverRing,
  drawStealFlash,
  drawUvReveal,
  drawWrongMarks,
} from './paint-overlays.js';
import { diffMap } from './plate.js';
import {
  KEEPER_NAME,
  RIVAL_NAME,
  pendingCarryOffer,
  regionProgress,
} from './game-state.js';

const SCALE = LAYOUT.leftPanel.w / SCENE.width; // 0.675

export function formatNumber(value) {
  return Math.round(value).toLocaleString('en-US');
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines) {
    const consumed = lines.join(' ').split(/\s+/).length;
    if (consumed < words.length) lines[maxLines - 1] = fitText(ctx, `${lines[maxLines - 1]}…`, maxWidth);
  }
  return lines;
}

// Wrap small labels, breaking long hyphenated words at the hyphen so the
// full kind name stays readable inside a narrow codex column.
function wrapHyphen(ctx, text, maxWidth, maxLines = 3) {
  const atoms = [];
  for (const word of String(text).split(/\s+/)) {
    if (ctx.measureText(word).width <= maxWidth) {
      atoms.push({ text: word, glue: false });
      continue;
    }
    const parts = word.split('-');
    parts.forEach((part, index) => {
      const piece = index < parts.length - 1 ? `${part}-` : part;
      let rest = piece;
      while (rest.length > 1 && ctx.measureText(rest).width > maxWidth) {
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut -= 1;
        atoms.push({ text: rest.slice(0, cut), glue: index > 0 || rest !== piece });
        rest = rest.slice(cut);
      }
      if (rest) atoms.push({ text: rest, glue: index > 0 });
    });
  }
  const lines = [];
  let current = '';
  for (const atom of atoms) {
    const joiner = !current ? '' : atom.glue ? '' : ' ';
    const candidate = `${current}${joiner}${atom.text}`;
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = atom.text;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  return lines;
}

function panelPath(ctx, x, y, w, h, r = 14) {
  roundRectPath(ctx, x, y, w, h, r);
}

function drawSunBurst(ctx, cx, cy, radius, color, alpha = 0.16) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const spread = 0.07;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle - spread) * radius, cy + Math.sin(angle - spread) * radius);
    ctx.lineTo(cx + Math.cos(angle + spread) * radius, cy + Math.sin(angle + spread) * radius);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHeader(ctx, state, time) {
  const h = LAYOUT.header;
  const cover = state.mode === 'cover';
  const gradient = ctx.createLinearGradient(0, 0, VIEW.width, h.h);
  gradient.addColorStop(0, '#fff2bf');
  gradient.addColorStop(0.42, '#ffd07a');
  gradient.addColorStop(0.78, '#ffab72');
  gradient.addColorStop(1, '#ff8f77');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, h.w, h.h);

  // Painted sunrise rings and rays in the header.
  drawSunBurst(ctx, 520, 48, 190, '#fff7d0', 0.34);
  ctx.save();
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = i % 2 ? '#fff6d8' : '#f26b4e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(520, 48, 48 + i * 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Tiny floating fruit dots.
  const dots = [[360, 18, 4, '#f26b4e'], [398, 68, 3, '#f5b83d'], [648, 20, 4, '#1f9c98'], [676, 70, 3, '#e85b7a'], [900, 18, 3, '#fff6dc'], [980, 74, 4, '#f5b83d']];
  for (const [x, y, r, color] of dots) {
    circle(ctx, x, y, r, rgba(color, 0.8));
  }

  // Left title block.
  fillRoundRect(ctx, 14, 8, 320, 18, 9, rgba('#fffaf0', 0.88), rgba(PALETTE.ink, 0.35), 1);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 10px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPOT THE DIFFERENCE · 11 WINGS · 2,880 PLATES', 24, 17.5);

  ctx.font = `700 ${cover ? 22 : 20}px ${FONT_DISPLAY}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(fitText(ctx, 'THE SUNRISE ORCHARD ATLAS', 420), 15, 43);
  ctx.fillStyle = rgba(PALETTE.ink, 0.82);
  ctx.font = `700 11.5px ${FONT}`;
  const regionLabel = regionPlateLabel(state.plateIndex);
  const sub = `LIVE HUNT · ${state.plate.regionName.toUpperCase()} · ${regionLabel} · PLATE ${formatNumber(state.plate.number)} / 2,880`;
  ctx.fillText(fitText(ctx, sub, 410), 16, 69);
  ctx.fillStyle = PALETTE.coralDeep;
  ctx.font = `700 10.5px ${FONT}`;
  ctx.fillText(`${KEEPER_NAME}  ·  RIVAL ${RIVAL_NAME}`, 16, 84);

  // Giant counter block.
  ctx.textAlign = 'center';
  ctx.font = `800 10px ${FONT}`;
  ctx.fillStyle = PALETTE.plum;
  ctx.fillText('PROVEN DIFFERENCES IN THE ATLAS', 516, 12);
  ctx.save();
  ctx.font = `800 ${cover ? 50 : 44}px ${FONT_DISPLAY}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = rgba('#fff8df', 0.95);
  ctx.strokeText('40,320', 516, 47);
  ctx.fillStyle = PALETTE.coralDeep;
  ctx.fillText('40,320', 516, 47);
  ctx.restore();
  ctx.font = `700 8.5px ${FONT}`;
  ctx.fillStyle = PALETTE.plum;
  ctx.fillText(fitText(ctx, '2,880 PLATES · 154 KINDS · 0 FILLERS', 186), 516, 78);

  // Four live stat tiles.
  const tiles = [
    {
      label: 'TIME',
      value: `${Math.ceil(state.timeLeft)}s`,
      sub: `VANE ${Math.max(0, Math.ceil(state.rivalTimer))}s`,
      color: state.timeLeft <= 20 ? PALETTE.coralDeep : PALETTE.ink,
      subColor: PALETTE.coralDeep,
    },
    {
      label: 'STREAK',
      value: `x${state.streak}`,
      sub: `+${state.streak * SCORING.streakBonus} BONUS`,
      color: PALETTE.goldDeep,
      subColor: PALETTE.goldDeep,
    },
    {
      label: 'CARRY',
      value: formatNumber(state.carry),
      sub: state.carry > 0 ? 'AT RISK' : 'EMPTY',
      color: state.carry > 0 ? PALETTE.coralDeep : PALETTE.muted,
      subColor: state.carry > 0 ? PALETTE.coralDeep : PALETTE.muted,
    },
    {
      label: 'BANKED',
      value: formatNumber(state.banked),
      sub: 'SAFE',
      color: PALETTE.tealDeep,
      subColor: PALETTE.tealDeep,
    },
  ];
  const tileW = 94;
  const gap = 6;
  const startX = 614;
  tiles.forEach((tile, index) => {
    const x = startX + index * (tileW + gap);
    const y = 8;
    const w = tileW;
    const hh = 76;
    fillRoundRect(ctx, x + 2, y + 3, w, hh, 10, rgba(PALETTE.ink, 0.16));
    fillRoundRect(ctx, x, y, w, hh, 10, rgba('#fffaf0', 0.93), PALETTE.ink, 2.2);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `800 9.5px ${FONT}`;
    ctx.fillText(tile.label, x + w / 2, y + 14);
    ctx.fillStyle = tile.color;
    ctx.font = `800 21px ${FONT_DISPLAY}`;
    ctx.fillText(fitText(ctx, tile.value, w - 8), x + w / 2, y + 38);
    ctx.fillStyle = tile.subColor;
    ctx.font = `800 9px ${FONT}`;
    ctx.fillText(fitText(ctx, tile.sub, w - 8), x + w / 2, y + 58);
  });

  // Header bottom rule.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, h.h - 4, h.w, 4);
  ctx.fillStyle = rgba(PALETTE.gold, 0.9);
  ctx.fillRect(0, h.h - 6, h.w, 2);
}

function drawScenePanel(ctx, state, side, panel, time) {
  const { x, y, w, h } = panel;
  // Drop shadow.
  fillRoundRect(ctx, x + 4, y + 5, w, h, 15, rgba(PALETTE.ink, 0.22));
  fillRoundRect(ctx, x, y, w, h, 15, PALETTE.ink);
  fillRoundRect(ctx, x + 3, y + 3, w - 6, h - 6, 12, '#fff6dc');

  ctx.save();
  panelPath(ctx, x + 3, y + 3, w - 6, h - 6, 12);
  ctx.clip();
  ctx.translate(x + 3, y + 3);
  const innerScale = (w - 6) / SCENE.width;
  ctx.scale(innerScale, innerScale);

  const plate = state.plate;
  const diffs = diffMap(plate);
  drawSky(ctx, plate, diffs);
  for (const diff of plate.diffs) {
    const mutated = diff.mutationSide === side;
    drawSkyProp(ctx, diff, mutated, plate);
  }
  drawLand(ctx, plate);
  for (const diff of plate.diffs) {
    const mutated = diff.mutationSide === side;
    drawOrchardProp(ctx, diff, mutated, plate);
  }

  if (state.uvTime > 0) drawUvReveal(ctx, plate, state.found, time);
  drawFoundRings(ctx, plate, state.found, time, side);

  if (state.hintKindId && state.hintTime > 0) {
    const hintDiff = plate.diffs.find((diff) => diff.kindId === state.hintKindId);
    if (hintDiff) drawHintPulse(ctx, hintDiff, time);
  }
  if (state.stealFlash) drawStealFlash(ctx, state.stealFlash, state.elapsed);
  const marks = state.wrongMarks.filter((mark) => mark.side === side);
  drawWrongMarks(ctx, marks, state.elapsed);
  if (state.hover && state.hover.side === side) drawHoverRing(ctx, state.hover, time);
  ctx.restore();

  // Panel labels.
  const foundCount = state.found.size;
  const stolenCount = state.stolen.size;
  const label = side === 'left' ? 'LEFT PLATE' : 'RIGHT PLATE';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  fillRoundRect(ctx, x + 10, y + 9, 92, 22, 11, rgba('#fffaf0', 0.93), rgba(PALETTE.ink, 0.55), 1.5);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 10.5px ${FONT}`;
  ctx.fillText(label, x + 20, y + 20.5);
  fillRoundRect(ctx, x + w - 118, y + 9, 108, 22, 11, rgba(PALETTE.plum, 0.9), rgba(PALETTE.gold, 0.8), 1.5);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${foundCount}/14 FOUND${stolenCount ? ` · ${stolenCount} STOLEN` : ''}`, x + w - 64, y + 20.5);

  // Bottom inner tag for the mutation hint.
  fillRoundRect(ctx, x + 10, y + h - 31, 154, 21, 10, rgba(PALETTE.ink, 0.72));
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 9.5px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('SPOT 14 CHANGES · TAP A DIFF', x + 20, y + h - 20.5);
}

function drawPanelDivider(ctx, time) {
  const cx = 512;
  const cy = 258;
  circle(ctx, cx, cy, 17, PALETTE.ink);
  circle(ctx, cx, cy, 13.5, PALETTE.gold);
  circle(ctx, cx, cy, 10.5, PALETTE.cream);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 1.2) * 0.08);
  ctx.fillStyle = PALETTE.coralDeep;
  ctx.font = `800 15px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('≠', 0, 1);
  ctx.restore();
  ctx.save();
  ctx.translate(cx, cy - 44);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 8.5px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('SPOT', 0, 0);
  ctx.fillText('IT', 0, 11);
  ctx.restore();
}

function drawRiddleStrip(ctx, state) {
  const r = LAYOUT.riddle;
  fillRoundRect(ctx, r.x, r.y, r.w, r.h, 8, PALETTE.plum, rgba(PALETTE.gold, 0.85), 1.6);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const riddle = state.plate.riddle;
  const foundTarget = state.found.has(riddle.targetKindId);
  const stolenTarget = state.stolen.has(riddle.targetKindId);
  const tag = foundTarget ? 'RIDDLE SOLVED' : stolenTarget ? 'RIDDLE STOLEN' : 'RIDDLE';
  fillRoundRect(ctx, r.x + 6, r.y + 3, 86, 14, 7, foundTarget ? PALETTE.good : stolenTarget ? PALETTE.bad : PALETTE.gold);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 9px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(tag, r.x + 49, r.y + 10.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 10.5px ${FONT}`;
  const full = `${riddle.text} ${riddle.bridge}`;
  ctx.fillText(fitText(ctx, full, 600), r.x + 100, r.y + 10.5);

  // Rival pressure pill on the right.
  const rivalText = `${RIVAL_NAME} STEALS IN ${Math.max(0, Math.ceil(state.rivalTimer))}s`;
  const pillW = 236;
  fillRoundRect(ctx, r.x + r.w - pillW - 6, r.y + 2, pillW, 16, 8, PALETTE.coralDeep, rgba('#fff6dc', 0.8), 1);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 9.5px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(rivalText, r.x + r.w - pillW / 2 - 6, r.y + 10.5);
}

function drawOptionButton(ctx, x, y, w, h, opts) {
  const { number, title, price, sub, fillA, fillB, accent, highlight } = opts;
  if (highlight) {
    ctx.save();
    ctx.shadowColor = rgba(accent, 0.55);
    ctx.shadowBlur = 12;
    fillRoundRect(ctx, x, y, w, h, 12, rgba('#fffaf0', 0.5), accent, 3);
    ctx.restore();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, fillA);
  grad.addColorStop(1, fillB);
  fillRoundRect(ctx, x + 2, y + 3, w, h, 12, rgba(PALETTE.ink, 0.17));
  fillRoundRect(ctx, x, y, w, h, 12, grad, PALETTE.ink, 2.4);
  // Number badge.
  circle(ctx, x + 22, y + h / 2, 16, PALETTE.ink);
  circle(ctx, x + 22, y + h / 2, 13, PALETTE.cream);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 17px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), x + 22, y + h / 2 + 1);
  // Text.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 13px ${FONT}`;
  ctx.fillText(title, x + 43, y + 17);
  ctx.fillStyle = accent;
  ctx.font = `800 13.5px ${FONT}`;
  ctx.fillText(price, x + 43, y + 34);
  ctx.fillStyle = rgba(PALETTE.ink, 0.78);
  ctx.font = `700 8.5px ${FONT}`;
  ctx.fillText(fitText(ctx, sub, w - 49), x + 43, y + 50);
}

function drawDecisionDeck(ctx, state, time) {
  const d = LAYOUT.decision;
  fillRoundRect(ctx, d.x + 4, d.y + 5, d.w, d.h, 15, rgba(PALETTE.ink, 0.2));
  fillRoundRect(ctx, d.x, d.y, d.w, d.h, 15, '#fff7e2', PALETTE.ink, 3);
  fillRoundRect(ctx, d.x + 6, d.y + 6, d.w - 12, 24, 8, rgba(PALETTE.gold, 0.34));

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.coralDeep;
  ctx.font = `800 10px ${FONT}`;
  ctx.fillText('PRICED DECISION · CHOOSE 1 OR 2 AFTER EVERY FIND', d.x + 14, d.y + 18.5);

  const pendingName = state.pending
    ? state.plate.diffs.find((diff) => diff.kindId === state.pending.kindId)?.kindName
    : null;
  ctx.textAlign = 'right';
  ctx.fillStyle = state.pending ? PALETTE.tealDeep : PALETTE.muted;
  ctx.font = `800 10px ${FONT}`;
  ctx.fillText(
    fitText(ctx, state.pending ? `PENDING: ${pendingName}` : 'NO PENDING FIND · TAP A DIFFERENCE', 250),
    d.x + d.w - 14,
    d.y + 18.5,
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 19px ${FONT_DISPLAY}`;
  ctx.fillText('BANK +100 SAFE  or  CARRY +100 + 25×STREAK', d.x + 14, d.y + 44);

  ctx.fillStyle = PALETTE.coralDeep;
  ctx.font = `800 11px ${FONT}`;
  ctx.fillText(
    `LOSS: if ${RIVAL_NAME} steals before you BANK, the whole CARRY pot (${formatNumber(state.carry)}) is lost.`,
    d.x + 14,
    d.y + 64,
  );

  const offer = pendingCarryOffer(state);
  const btnY = d.y + 78;
  const btnH = 54;
  const btnW = 140;
  const gap = 6;
  const startX = d.x + 12;
  const hasPending = Boolean(state.pending);
  drawOptionButton(ctx, startX, btnY, btnW, btnH, {
    number: 1,
    title: 'BANK',
    price: '+100 SAFE',
    sub: 'secures carry pot',
    fillA: '#fff3c2',
    fillB: '#ffd978',
    accent: PALETTE.tealDeep,
    highlight: hasPending,
  });
  drawOptionButton(ctx, startX + (btnW + gap), btnY, btnW, btnH, {
    number: 2,
    title: 'CARRY',
    price: `+${offer}`,
    sub: `streak x${state.streak} → x${state.streak + 1}`,
    fillA: '#ffd3b8',
    fillB: '#ff9c7d',
    accent: PALETTE.coralDeep,
    highlight: hasPending,
  });
  drawOptionButton(ctx, startX + (btnW + gap) * 2, btnY, btnW, btnH, {
    number: 3,
    title: 'UV LAMP',
    price: '-10s',
    sub: state.uvTime > 0 ? `glowing ${state.uvTime.toFixed(1)}s` : 'ring all unfound',
    fillA: '#ead6ff',
    fillB: '#c79bf2',
    accent: PALETTE.plum,
    highlight: false,
  });
  drawOptionButton(ctx, startX + (btnW + gap) * 3, btnY, btnW, btnH, {
    number: 4,
    title: 'HINT',
    price: '-15s',
    sub: state.hintTime > 0 ? `pulsing ${state.hintTime.toFixed(1)}s` : 'pulse riddle target',
    fillA: '#c9f2e8',
    fillB: '#8fd9c8',
    accent: PALETTE.tealDeep,
    highlight: false,
  });

  // Small live timer bar under the deck.
  const barW = d.w - 24;
  const barX = d.x + 12;
  const barY = d.y + d.h - 7;
  fillRoundRect(ctx, barX, barY, barW, 4, 2, rgba(PALETTE.ink, 0.15));
  const ratio = Math.max(0, Math.min(1, state.timeLeft / TIMING.startSeconds));
  fillRoundRect(ctx, barX, barY, Math.max(4, barW * ratio), 4, 2, ratio < 0.22 ? PALETTE.bad : PALETTE.coral);
}

function drawKeeperLog(ctx, state) {
  const k = LAYOUT.keeper;
  fillRoundRect(ctx, k.x + 4, k.y + 5, k.w, k.h, 15, rgba(PALETTE.ink, 0.2));
  fillRoundRect(ctx, k.x, k.y, k.w, k.h, 15, '#fffaf0', PALETTE.ink, 3);
  // Ruled paper lines.
  ctx.save();
  ctx.strokeStyle = rgba(PALETTE.teal, 0.14);
  ctx.lineWidth = 1;
  for (let y = k.y + 34; y < k.y + k.h - 8; y += 23) {
    ctx.beginPath();
    ctx.moveTo(k.x + 12, y);
    ctx.lineTo(k.x + k.w - 12, y);
    ctx.stroke();
  }
  ctx.restore();

  // Keeper emblem.
  circle(ctx, k.x + 24, k.y + 19, 12, PALETTE.teal);
  circle(ctx, k.x + 24, k.y + 19, 9, PALETTE.cream);
  leaf(ctx, k.x + 24, k.y + 19, 5, 8, -0.6, PALETTE.leaf, PALETTE.leafDeep, 1.2);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 12px ${FONT}`;
  ctx.fillText('KEEPER LOG · JUNIPER QUINCE', k.x + 42, k.y + 19);
  fillRoundRect(ctx, k.x + k.w - 58, k.y + 9, 48, 18, 9, PALETTE.good);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `800 9px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('LIVE', k.x + k.w - 34, k.y + 18.5);

  const entries = state.keeperLog.slice(-4);
  let y = k.y + 42;
  for (const entry of entries) {
    const isRival = entry.who === RIVAL_NAME;
    const isKeeper = entry.who === KEEPER_NAME;
    const who = isRival ? 'VANE' : isKeeper ? 'KEEPER' : entry.who;
    ctx.textAlign = 'left';
    ctx.fillStyle = isRival ? PALETTE.coralDeep : isKeeper ? PALETTE.tealDeep : PALETTE.plum;
    ctx.font = `800 9px ${FONT}`;
    ctx.fillText(who, k.x + 12, y);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 10px ${FONT}`;
    const lines = wrapText(ctx, entry.text, k.w - 76, 1);
    ctx.fillText(fitText(ctx, lines[0] || '', k.w - 76), k.x + 62, y);
    y += 23;
  }
}

function drawFooter(ctx, state) {
  const f = LAYOUT.footer;
  ctx.fillStyle = PALETTE.plumDeep;
  ctx.fillRect(f.x, f.y, f.w, f.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(f.x, f.y, f.w, 2);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const startX = 12;
  const gap = 3;
  const chipW = (f.w - startX * 2 - gap * (REGION_COUNT - 1)) / REGION_COUNT;
  REGIONS.forEach((region, index) => {
    const x = startX + index * (chipW + gap);
    const y = f.y + 5;
    const progress = regionProgress(state, index);
    fillRoundRect(ctx, x, y, chipW, 25, 5, rgba(region.color, 0.24), rgba(region.color, 0.7), 1);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `800 8px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(region.short, x + 4, y + 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = progress.complete ? PALETTE.gold : rgba(PALETTE.cream, 0.86);
    ctx.font = `700 7.5px ${FONT}`;
    ctx.fillText(`${progress.cleared}/${region.plates}`, x + chipW - 4, y + 8);
    fillRoundRect(ctx, x + 4, y + 16, chipW - 8, 4, 2, rgba(PALETTE.cream, 0.18));
    fillRoundRect(ctx, x + 4, y + 16, Math.max(2, (chipW - 8) * progress.ratio), 4, 2, progress.complete ? PALETTE.gold : region.color);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 9.5px ${FONT}`;
  ctx.fillText('ATLAS SCALE · 11 WINGS · 2,880 PLATES · 40,320 DIFFERENCES · 154 KINDS · 0 FILLERS', 14, f.y + 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `800 9px ${FONT}`;
  ctx.fillText('2,880 UNIQUE PLATES · 52px MIN SPACING · 14 DIFFS PER PLATE', f.w - 14, f.y + 38);
}

export function drawHuntView(ctx, state, time) {
  // Full background under everything.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#ffd58a');
  bg.addColorStop(0.55, '#ffe8b8');
  bg.addColorStop(1, '#fff2cf');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Subtle painted rays behind panels.
  drawSunBurst(ctx, 512, 250, 520, '#fff8dc', 0.2);

  drawHeader(ctx, state, time);
  drawScenePanel(ctx, state, 'left', LAYOUT.leftPanel, time);
  drawScenePanel(ctx, state, 'right', LAYOUT.rightPanel, time);
  drawPanelDivider(ctx, time);
  drawRiddleStrip(ctx, state);
  drawDecisionDeck(ctx, state, time);
  drawKeeperLog(ctx, state);
  drawFooter(ctx, state);
}

function drawTopBar(ctx, title, subtitle, rightText) {
  const gradient = ctx.createLinearGradient(0, 0, VIEW.width, 64);
  gradient.addColorStop(0, '#fff2bf');
  gradient.addColorStop(0.5, '#ffd07a');
  gradient.addColorStop(1, '#ff9b78');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, 64);
  drawSunBurst(ctx, 512, 30, 130, '#fff7d0', 0.32);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 60, VIEW.width, 4);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `800 26px ${FONT_DISPLAY}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(title, 20, 26);
  ctx.font = `700 11.5px ${FONT}`;
  ctx.fillStyle = rgba(PALETTE.ink, 0.82);
  ctx.fillText(subtitle, 22, 48);
  if (rightText) {
    ctx.textAlign = 'right';
    ctx.font = `800 13px ${FONT}`;
    ctx.fillStyle = PALETTE.coralDeep;
    ctx.fillText(rightText, VIEW.width - 20, 34);
  }
}

export function drawCodexScreen(ctx, state, time) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#ffe3a3');
  bg.addColorStop(0.5, '#fff0cf');
  bg.addColorStop(1, '#ffe7c2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawSunBurst(ctx, 512, 250, 520, '#fff8dc', 0.22);
  const progress = codexProgress(state.codexSeen);
  drawTopBar(
    ctx,
    'CODEX · 154 KINDS',
    'Every named difference in the atlas. Seen kinds glow; unseen kinds wait in the mist.',
    `SEEN ${progress.seen} / ${progress.total}`,
  );

  // 14 family columns x 11 variants.
  const left = 18;
  const top = 76;
  const colGap = 3;
  const colW = (VIEW.width - left * 2 - colGap * (FAMILIES.length - 1)) / FAMILIES.length;
  const rowH = 42;
  FAMILIES.forEach((family, fi) => {
    const x = left + fi * (colW + colGap);
    fillRoundRect(ctx, x, top, colW, 40, 7, PALETTE.ink);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `800 7.5px ${FONT}`;
    const headerLines = wrapText(ctx, family.name.toUpperCase(), colW - 6, 2);
    if (headerLines.length === 1) {
      ctx.fillText(headerLines[0], x + colW / 2, top + 13);
    } else {
      ctx.fillText(headerLines[0], x + colW / 2, top + 9);
      ctx.fillText(headerLines[1], x + colW / 2, top + 19);
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 7.5px ${FONT}`;
    ctx.fillText(`${family.kinds.filter((kind) => state.codexSeen.has(kind.id)).length}/11`, x + colW / 2, top + 31);

    family.kinds.forEach((kind, vi) => {
      const y = top + 44 + vi * (rowH + 2);
      const seen = state.codexSeen.has(kind.id);
      const region = REGIONS[fi % REGION_COUNT];
      fillRoundRect(
        ctx,
        x,
        y,
        colW,
        rowH,
        6,
        seen ? mix('#fffaf0', region.light, 0.55) : rgba('#fffaf0', 0.52),
        seen ? region.dark : rgba(PALETTE.ink, 0.2),
        seen ? 1.8 : 1,
      );
      if (seen) {
        fillRoundRect(ctx, x + 3, y + 4, 4, rowH - 8, 2, region.color);
        circle(ctx, x + colW - 9, y + 9, 3.2, PALETTE.good);
      } else {
        circle(ctx, x + colW - 9, y + 9, 3.2, rgba(PALETTE.muted, 0.4));
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = seen ? PALETTE.ink : rgba(PALETTE.inkSoft, 0.72);
      ctx.font = `700 7px ${FONT}`;
      const lines = wrapHyphen(ctx, kind.name, colW - 15, 3);
      lines.forEach((line, li) => ctx.fillText(line, x + 9, y + 9 + li * 10));
      ctx.fillStyle = seen ? region.dark : rgba(PALETTE.muted, 0.7);
      ctx.font = `700 6.5px ${FONT}`;
      ctx.fillText(`#${String(kind.index + 1).padStart(3, '0')}`, x + 9, y + 37);
    });
  });

  // Footer strip.
  ctx.fillStyle = PALETTE.plumDeep;
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 34);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 10px ${FONT}`;
  ctx.fillText(`CODEX PROGRESS ${progress.seen}/${progress.total} · 14 FAMILIES × 11 VARIANTS · EVERY KIND APPEARS ON REAL PLATES`, 18, VIEW.height - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`BANKED ${formatNumber(state.banked)} · TIME ${Math.ceil(state.timeLeft)}s · C TO CLOSE`, VIEW.width - 18, VIEW.height - 16);
}

export function drawAtlasScreen(ctx, state, time) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#ffe3a3');
  bg.addColorStop(0.5, '#fff0cf');
  bg.addColorStop(1, '#ffe7c2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawSunBurst(ctx, 512, 250, 520, '#fff8dc', 0.22);
  const totalCleared = state.atlasCleared.reduce((sum, value) => sum + value, 0);
  const wingsComplete = state.atlasCleared.filter((value, index) => value >= REGIONS[index].plates).length;
  drawTopBar(
    ctx,
    'ATLAS MAP · 11 WINGS',
    'Climb the sunrise atlas. Each wing completes when all of its plates are cleared.',
    `${formatNumber(totalCleared)} / 2,880 PLATES · ${wingsComplete}/11 WINGS COMPLETE`,
  );

  const cols = 4;
  const rows = 3;
  const marginX = 18;
  const gapX = 10;
  const gapY = 10;
  const top = 76;
  const cardW = (VIEW.width - marginX * 2 - gapX * (cols - 1)) / cols;
  const cardH = (VIEW.height - top - 42 - gapY * (rows - 1)) / rows;
  REGIONS.forEach((region, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = marginX + col * (cardW + gapX);
    const y = top + row * (cardH + gapY);
    const progress = regionProgress(state, index);
    const grad = ctx.createLinearGradient(x, y, x + cardW, y + cardH);
    grad.addColorStop(0, mix(region.light, '#fffaf0', 0.35));
    grad.addColorStop(0.6, mix(region.color, '#ffd98a', 0.35));
    grad.addColorStop(1, mix(region.dark, region.color, 0.45));
    fillRoundRect(ctx, x + 3, y + 4, cardW, cardH, 13, rgba(PALETTE.ink, 0.22));
    fillRoundRect(ctx, x, y, cardW, cardH, 13, grad, PALETTE.ink, 2.8);

    // Mini painted landmark inside each card.
    ctx.save();
    roundRectPath(ctx, x + 4, y + 4, cardW - 8, cardH - 8, 10);
    ctx.clip();
    ctx.globalAlpha = 0.5;
    circle(ctx, x + cardW - 44, y + 34, 24, '#fff6c8');
    circle(ctx, x + cardW - 44, y + 34, 16, '#fffbe8');
    polygon(ctx, [[x + 10, y + cardH - 16], [x + 10, y + cardH - 46], [x + 62, y + cardH - 58], [x + 112, y + cardH - 42], [x + 112, y + cardH - 16]], rgba(region.dark, 0.55));
    polygon(ctx, [[x + 10, y + cardH - 46], [x + 62, y + cardH - 58], [x + 112, y + cardH - 42], [x + 62, y + cardH - 34]], rgba(region.light, 0.9));
    circle(ctx, x + 42, y + cardH - 54, 12, region.dark);
    circle(ctx, x + 34, y + cardH - 60, 11, region.color);
    circle(ctx, x + 52, y + cardH - 62, 10, mix(region.color, '#ffffff', 0.2));
    ctx.restore();

    // Header ribbon.
    fillRoundRect(ctx, x + 8, y + 8, cardW - 16, 24, 7, rgba(PALETTE.ink, 0.86));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `800 10.5px ${FONT}`;
    ctx.fillText(fitText(ctx, `${String(index + 1).padStart(2, '0')} · ${region.name.toUpperCase()}`, cardW - 90), x + 16, y + 20);
    ctx.textAlign = 'right';
    ctx.fillStyle = progress.complete ? PALETTE.gold : PALETTE.cream;
    ctx.font = `800 9.5px ${FONT}`;
    ctx.fillText(`${progress.cleared}/${region.plates}`, x + cardW - 16, y + 20);

    // Completion badge.
    if (progress.complete) {
      fillRoundRect(ctx, x + cardW - 92, y + 38, 82, 20, 10, PALETTE.gold, PALETTE.ink, 1.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `800 9px ${FONT}`;
      ctx.fillText('WING COMPLETE', x + cardW - 51, y + 48.5);
    } else {
      fillRoundRect(ctx, x + cardW - 78, y + 38, 68, 20, 10, rgba('#fffaf0', 0.86), rgba(PALETTE.ink, 0.4), 1.2);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `800 9px ${FONT}`;
      ctx.fillText(`${Math.round(progress.ratio * 100)}% CLEARED`, x + cardW - 44, y + 48.5);
    }

    // Blurb and progress bar at bottom.
    ctx.textAlign = 'left';
    ctx.fillStyle = rgba(PALETTE.ink, 0.9);
    ctx.font = `700 9px ${FONT}`;
    const blurbLines = wrapText(ctx, region.blurb, cardW - 24, 2);
    ctx.fillText(blurbLines[0] || '', x + 12, y + cardH - 46);
    if (blurbLines[1]) ctx.fillText(blurbLines[1], x + 12, y + cardH - 35);
    fillRoundRect(ctx, x + 12, y + cardH - 24, cardW - 24, 8, 4, rgba(PALETTE.ink, 0.26));
    fillRoundRect(ctx, x + 12, y + cardH - 24, Math.max(4, (cardW - 24) * progress.ratio), 8, 4, progress.complete ? PALETTE.gold : region.light);
  });

  // Last slot: legend card.
  const legendX = marginX + 3 * (cardW + gapX);
  const legendY = top + 2 * (cardH + gapY);
  fillRoundRect(ctx, legendX, legendY, cardW, cardH, 13, rgba('#fffaf0', 0.88), PALETTE.ink, 2.8);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 12px ${FONT}`;
  ctx.fillText('HOW THE ATLAS CLIMBS', legendX + 14, legendY + 22);
  ctx.font = `700 8.5px ${FONT}`;
  const notes = [
    '11 wings · 2,880 plates · 14 diffs each.',
    '10 wings hold 262 plates; Aurora holds 260.',
    'Clear a plate to fill its wing progress bar.',
    'Codex tracks all 154 named kinds.',
    'Rival MARMALADE VANE steals every 18s.',
  ];
  notes.forEach((note, i) => {
    ctx.fillStyle = i === 4 ? PALETTE.coralDeep : PALETTE.inkSoft;
    ctx.fillText(fitText(ctx, `• ${note}`, cardW - 28), legendX + 14, legendY + 44 + i * 17);
  });

  ctx.fillStyle = PALETTE.plumDeep;
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 34);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 10px ${FONT}`;
  ctx.fillText(`ATLAS PROGRESS ${formatNumber(totalCleared)}/2,880 · ${wingsComplete}/11 WINGS COMPLETE · 0 FILLERS`, 18, VIEW.height - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`BANKED ${formatNumber(state.banked)} · TIME ${Math.ceil(state.timeLeft)}s · A TO CLOSE`, VIEW.width - 18, VIEW.height - 16);
}

export function drawBellScreen(ctx, state, time) {
  // Keep the hunt visible behind a bright final-bell card.
  drawHuntView(ctx, state, time);
  ctx.fillStyle = 'rgba(44, 22, 40, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 640;
  const h = 360;
  const x = (VIEW.width - w) / 2;
  const y = 132;
  fillRoundRect(ctx, x + 6, y + 8, w, h, 22, rgba('#000000', 0.3));
  fillRoundRect(ctx, x, y, w, h, 22, '#fff7e2', PALETTE.ink, 4);
  fillRoundRect(ctx, x + 10, y + 10, w - 20, 54, 14, PALETTE.gold);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 30px ${FONT_DISPLAY}`;
  ctx.fillText('FINAL BELL', x + w / 2, y + 38);
  ctx.font = `800 13px ${FONT}`;
  ctx.fillStyle = PALETTE.coralDeep;
  ctx.fillText('THE SUNRISE ORCHARD ATLAS CLOSES ITS LEDGER', x + w / 2, y + 84);

  const progress = codexProgress(state.codexSeen);
  const totalCleared = state.atlasCleared.reduce((sum, value) => sum + value, 0);
  const stats = [
    ['RUN BANKED', formatNumber(state.banked)],
    ['PLATES CLEARED', formatNumber(state.platesClearedThisRun)],
    ['DIFFS FOUND', formatNumber(state.totalFound)],
    ['RIVAL STEALS', formatNumber(state.rivalSteals)],
    ['CODEX SEEN', `${progress.seen}/${progress.total}`],
    ['ATLAS CLEARED', `${formatNumber(totalCleared)}/2,880`],
  ];
  stats.forEach(([label, value], index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const sx = x + 34 + col * 194;
    const sy = y + 112 + row * 72;
    fillRoundRect(ctx, sx, sy, 180, 60, 12, rgba('#fffaf0', 0.9), rgba(PALETTE.ink, 0.25), 1.8);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `800 9.5px ${FONT}`;
    ctx.fillText(label, sx + 90, sy + 15);
    ctx.fillStyle = index === 0 ? PALETTE.tealDeep : PALETTE.ink;
    ctx.font = `800 21px ${FONT_DISPLAY}`;
    ctx.fillText(value, sx + 90, sy + 40);
  });
  fillRoundRect(ctx, x + 150, y + 274, 340, 48, 14, PALETTE.coral, PALETTE.ink, 2.5);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 16px ${FONT}`;
  ctx.fillText('PRESS ENTER OR TAP TO START A FRESH RUN', x + w / 2, y + 298);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = `700 10px ${FONT}`;
  ctx.fillText('KEEPER JUNIPER QUINCE HAS CLOSED THE BOOK. CARRY POT IS LOST AT THE BELL.', x + w / 2, y + 342);
}
