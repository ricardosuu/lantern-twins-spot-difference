// Lantern Twins — all drawing outside the scene paintings themselves:
// the HUD with its big Remaining counter, the twin picture frames, found
// rings mirrored on both pictures, hint pulses, the crosshair, popups and
// the menu / pause / clear / win overlays.

import { SCENES, SCENE_W, SCENE_H } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 24, y: 118, label: 'ORIGINAL' },
  { x: 652, y: 118, label: 'THE TWIN' },
];

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
const INK = '#f6ecd9';
const GOLD = '#ffd166';
const GREEN = '#5ee08a';

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, size, colour = INK, align = 'left', weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Clickable rectangles, shared by drawing and input. Overlay buttons come
// first so they win over the bottom bar.
export function buttonRects(state) {
  const buttons = [];
  if (state.mode === 'menu') {
    buttons.push({ id: 'start', x: 490, y: 596, w: 300, h: 64, label: 'Start hunting' });
  } else if (state.mode === 'clear') {
    buttons.push({ id: 'next', x: 490, y: 540, w: 300, h: 64, label: 'Next scene' });
  } else if (state.mode === 'win') {
    buttons.push({ id: 'again', x: 490, y: 612, w: 300, h: 64, label: 'Play again' });
  } else if (state.mode === 'paused') {
    buttons.push({ id: 'resume', x: 490, y: 452, w: 300, h: 60, label: 'Keep hunting' });
  }
  if (state.mode === 'playing' || state.mode === 'paused') {
    buttons.push({ id: 'hint', x: 24, y: 706, w: 168, h: 52, label: 'Hint  (H)' });
    buttons.push({ id: 'pause', x: 204, y: 706, w: 168, h: 52, label: state.mode === 'paused' ? 'Resume (P)' : 'Pause  (P)' });
    buttons.push({ id: 'restart', x: 384, y: 706, w: 168, h: 52, label: 'Restart  (R)' });
    buttons.push({ id: 'sound', x: 1088, y: 706, w: 168, h: 52, label: state.muted ? 'Sound: off' : 'Sound: on' });
  }
  return buttons;
}

function drawButton(ctx, b, primary, dimmed) {
  ctx.save();
  if (dimmed) ctx.globalAlpha = 0.45;
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (primary) {
    g.addColorStop(0, '#ffb45e');
    g.addColorStop(1, '#e4572e');
  } else {
    g.addColorStop(0, '#3d2f63');
    g.addColorStop(1, '#2a2050');
  }
  rr(ctx, b.x, b.y, b.w, b.h, 16, g);
  ctx.strokeStyle = primary ? '#ffe3a1' : 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 16);
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, primary ? 27 : 21,
    primary ? '#fff8e6' : INK, 'center', 900);
  ctx.restore();
}

function miniLantern(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,196,96,0.5)');
  g.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,20,0.4)';
  ctx.lineWidth = 1.3;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r * 1.4 + 1.4, r * 0.97, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#7a3b2e');
  rr(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#7a3b2e');
}

function drawHud(ctx, state) {
  const scene = SCENES[state.sceneIndex];
  const total = scene.diffs.length;
  const found = state.found.size;
  const remaining = total - found;

  miniLantern(ctx, 52, 52, 21, '#ff9e57');
  text(ctx, 'Lantern Twins', 88, 42, 34, INK, 'left', 900);
  text(ctx, `Scene ${state.sceneIndex + 1} of ${SCENES.length} · ${scene.name}`, 90, 76, 19, '#cdbfe8', 'left', 700);

  // The big remaining counter, dead centre.
  const pillW = 372, pillX = (VIEW_W - pillW) / 2;
  const g = ctx.createLinearGradient(pillX, 14, pillX, 104);
  g.addColorStop(0, '#4a3577');
  g.addColorStop(1, '#2e2154');
  rr(ctx, pillX, 14, pillW, 90, 20, g);
  ctx.strokeStyle = 'rgba(255,209,102,0.8)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(pillX, 14, pillW, 90, 20);
  ctx.stroke();
  text(ctx, 'REMAINING', VIEW_W / 2 - 52, 40, 21, '#cdbfe8', 'center', 900);
  text(ctx, String(remaining), VIEW_W / 2 + 88, 52, 58, remaining === 0 ? GREEN : GOLD, 'center', 900);
  text(ctx, `Found ${found} / ${total}`, VIEW_W / 2 - 52, 76, 22, INK, 'center', 800);
  // progress dots
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(VIEW_W / 2 - ((total - 1) * 17) / 2 + i * 17, 96, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < found ? GREEN : 'rgba(246,236,217,0.28)';
    ctx.fill();
  }

  // score / time / streak, top right
  const stats = [
    ['SCORE', String(state.score)],
    ['TIME', fmtTime(state.elapsed)],
    ['STREAK', state.streak > 1 ? `x${state.streak}` : '—'],
  ];
  stats.forEach(([label, value], i) => {
    const x = 896 + i * 122;
    text(ctx, label, x, 34, 16, '#cdbfe8', 'center', 900);
    text(ctx, value, x, 68, 33, i === 2 && state.streak > 1 ? '#ff9e57' : INK, 'center', 900);
  });
}

function drawPanel(ctx, state, side, now) {
  const scene = SCENES[state.sceneIndex];
  const p = PANELS[side];
  ctx.save();
  // frame shadow + gold edge
  rr(ctx, p.x - 5, p.y - 5, SCENE_W + 10, SCENE_H + 10, 18, 'rgba(0,0,0,0.45)');
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, SCENE_W, SCENE_H, 14);
  ctx.clip();
  ctx.translate(p.x, p.y);
  const alt = side === 1 ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  scene.paint(ctx, alt, now / 1000);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, SCENE_W, SCENE_H, 14);
  ctx.stroke();
  // label tag on the bottom edge
  const label = p.label;
  ctx.font = `900 16px ${FONT}`;
  const w = ctx.measureText(label).width + 30;
  rr(ctx, p.x + (SCENE_W - w) / 2, p.y + SCENE_H - 15, w, 30, 15, '#2e2154');
  ctx.strokeStyle = 'rgba(255,209,102,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(p.x + (SCENE_W - w) / 2, p.y + SCENE_H - 15, w, 30, 15);
  ctx.stroke();
  text(ctx, label, p.x + SCENE_W / 2, p.y + SCENE_H + 1, 16, GOLD, 'center', 900);
}

function markerRadius(d) {
  return Math.min(Math.max(d.r * 0.82, 27), 44);
}

function drawMarkers(ctx, state, now) {
  const scene = SCENES[state.sceneIndex];
  for (const side of [0, 1]) {
    const p = PANELS[side];
    for (const d of scene.diffs) {
      if (!state.found.has(d.id)) continue;
      const x = p.x + d.x, y = p.y + d.y;
      let r = markerRadius(d);
      // a little pop when first found
      const age = state.foundAt.get(d.id);
      if (age !== undefined && now - age < 450) {
        const k = (now - age) / 450;
        r *= 1.45 - 0.45 * (1 - Math.pow(1 - k, 3));
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,40,24,0.55)';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#2fbf5a';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      // check badge
      const bx = x + r * 0.72, by = y - r * 0.72;
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#2fbf5a';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 6.5, by + 0.5);
      ctx.lineTo(bx - 1.5, by + 5.5);
      ctx.lineTo(bx + 7, by - 5.5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // hint pulse rings
    if (state.hint && now < state.hint.until) {
      const d = scene.diffs.find((it) => it.id === state.hint.id);
      if (d) {
        const x = p.x + d.x, y = p.y + d.y;
        for (let i = 0; i < 3; i++) {
          const phase = ((now / 620) + i / 3) % 1;
          ctx.beginPath();
          ctx.arc(x, y, 16 + phase * 52, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,209,102,${(1 - phase) * 0.9})`;
          ctx.lineWidth = 4.5 - phase * 2.4;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fillStyle = GOLD;
        ctx.fill();
        ctx.strokeStyle = '#7a4a12';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }

    // wrong-tap red crosses
    for (const w of state.wrongs) {
      const age = now - w.at;
      if (age > 750) continue;
      const alpha = 1 - age / 750;
      const x = p.x + w.x, y = p.y + w.y;
      ctx.save();
      ctx.globalAlpha = (w.side === side ? 1 : 0.45) * alpha;
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const s = 15 + age / 60;
      ctx.beginPath();
      ctx.moveTo(x - s, y - s);
      ctx.lineTo(x + s, y + s);
      ctx.moveTo(x + s, y - s);
      ctx.lineTo(x - s, y + s);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawCrosshair(ctx, state) {
  const c = state.cross;
  if (!c.show || state.mode !== 'playing') return;
  const p = PANELS[c.side];
  const x = p.x + c.x, y = p.y + c.y;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 26, y + dy * 26);
    ctx.lineTo(x + dx * 38, y + dy * 38);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.restore();
}

function drawBottomBar(ctx, state) {
  for (const b of buttonRects(state)) {
    if (b.y < 700) continue;
    const dimmed = b.id === 'hint' && state.hintCooldownUntil > performance.now();
    drawButton(ctx, b, false, dimmed);
  }
  if (state.mode === 'playing' || state.mode === 'paused') {
    // centred in the free stretch between the Restart and Sound buttons
    text(ctx, 'Click either picture where they differ',
      820, 720, 20, '#cdbfe8', 'center', 700);
    const scene = SCENES[state.sceneIndex];
    text(ctx, `${scene.subtitle} — ${scene.diffs.length} hiding in plain sight`,
      820, 748, 17, 'rgba(205,191,232,0.75)', 'center', 600);
  }
}

function drawPopups(ctx, state, now) {
  for (const pop of state.popups) {
    const age = now - pop.at;
    if (age > 1300) continue;
    const p = PANELS[pop.side];
    const x = p.x + pop.x;
    const y = p.y + pop.y - 34 - age / 22;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 1300);
    text(ctx, pop.text, x, y, 27, pop.colour, 'center', 900);
    ctx.restore();
  }
  if (state.message && now < state.message.until) {
    const msg = state.message.text;
    ctx.font = `800 23px ${FONT}`;
    const w = ctx.measureText(msg).width + 48;
    rr(ctx, (VIEW_W - w) / 2, 624, w, 46, 23, 'rgba(24,17,48,0.92)');
    ctx.strokeStyle = 'rgba(255,209,102,0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect((VIEW_W - w) / 2, 624, w, 46, 23);
    ctx.stroke();
    text(ctx, msg, VIEW_W / 2, 648, 23, INK, 'center', 800);
  }
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(14,10,34,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#372a63');
  g.addColorStop(1, '#241a47');
  rr(ctx, x, y, w, h, 26, g);
  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.stroke();
  return { x, y, w, h };
}

function drawMenu(ctx, state) {
  const card = overlayCard(ctx, 780, 640);
  miniLantern(ctx, VIEW_W / 2 - 322, card.y + 86, 26, '#ff9e57');
  miniLantern(ctx, VIEW_W / 2 + 322, card.y + 86, 26, '#ef6f8b');
  text(ctx, 'Lantern Twins', VIEW_W / 2, card.y + 92, 64, INK, 'center', 900);
  text(ctx, 'Two pictures, almost the same. Almost.', VIEW_W / 2, card.y + 142, 25, GOLD, 'center', 800);
  const lines = [
    'Each scene hides 10 differences between the twins.',
    'Click either picture where they differ — found spots ring in green.',
    'Wrong taps cost 25 points and break your streak. Hints cost 60.',
    'Keyboard: arrows or WASD move the crosshair, Enter marks,',
    'H hint · P pause · R restart. Clear all three scenes!',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, VIEW_W / 2, card.y + 196 + i * 34, 22, '#e6dcf5', 'center', 600);
  });
  SCENES.forEach((scene, i) => {
    const x = VIEW_W / 2 - 300 + i * 212;
    rr(ctx, x, card.y + 382, 196, 92, 16, 'rgba(20,14,44,0.65)');
    ctx.strokeStyle = 'rgba(255,209,102,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, card.y + 382, 196, 92, 16);
    ctx.stroke();
    text(ctx, `Scene ${i + 1}`, x + 98, card.y + 408, 17, '#cdbfe8', 'center', 900);
    text(ctx, scene.name, x + 98, card.y + 436, 21, INK, 'center', 900);
    text(ctx, `${scene.diffs.length} differences`, x + 98, card.y + 460, 16, GOLD, 'center', 700);
  });
  for (const b of buttonRects(state)) drawButton(ctx, b, true, false);
}

function starsRow(ctx, cx, cy, earned) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 92;
    const r = i === 1 ? 40 : 32;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rad = k % 2 === 0 ? r : r * 0.46;
      const px = x + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? GOLD : 'rgba(246,236,217,0.18)';
    ctx.fill();
    ctx.strokeStyle = i < earned ? '#b87718' : 'rgba(246,236,217,0.35)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawClear(ctx, state) {
  const scene = SCENES[state.sceneIndex];
  const card = overlayCard(ctx, 700, 470);
  text(ctx, 'Scene clear!', VIEW_W / 2, card.y + 72, 52, INK, 'center', 900);
  text(ctx, `${scene.name} — every difference found`, VIEW_W / 2, card.y + 118, 24, GOLD, 'center', 800);
  starsRow(ctx, VIEW_W / 2, card.y + 196, state.sceneStars);
  text(ctx, `Score ${state.score}    Time ${fmtTime(state.elapsed)}    Mistakes ${state.mistakes}`,
    VIEW_W / 2, card.y + 282, 25, INK, 'center', 800);
  text(ctx, `Best streak x${Math.max(1, state.bestStreak)} · Hints used ${state.hintsUsed}`,
    VIEW_W / 2, card.y + 322, 21, '#cdbfe8', 'center', 700);
  for (const b of buttonRects(state)) if (b.y < 700) drawButton(ctx, b, true, false);
}

function drawWin(ctx, state) {
  const card = overlayCard(ctx, 760, 560);
  miniLantern(ctx, VIEW_W / 2 - 326, card.y + 76, 24, '#ff9e57');
  miniLantern(ctx, VIEW_W / 2 + 326, card.y + 76, 24, '#7fd1c0');
  text(ctx, 'All twins matched!', VIEW_W / 2, card.y + 84, 54, INK, 'center', 900);
  text(ctx, 'Harbour, garden and night market — 30 differences, all found.',
    VIEW_W / 2, card.y + 132, 23, GOLD, 'center', 800);
  starsRow(ctx, VIEW_W / 2, card.y + 216, state.totalStars);
  text(ctx, `Final score  ${state.score}`, VIEW_W / 2, card.y + 300, 38, INK, 'center', 900);
  text(ctx, `Total time ${fmtTime(state.totalElapsed)} · Mistakes ${state.mistakes} · Hints ${state.hintsUsed} · Best streak x${Math.max(1, state.bestStreak)}`,
    VIEW_W / 2, card.y + 350, 22, '#e6dcf5', 'center', 700);
  text(ctx, state.rank, VIEW_W / 2, card.y + 400, 26, GOLD, 'center', 900);
  for (const b of buttonRects(state)) if (b.y < 700) drawButton(ctx, b, true, false);
}

function drawPaused(ctx, state) {
  const card = overlayCard(ctx, 560, 330);
  text(ctx, 'Paused', VIEW_W / 2, card.y + 84, 52, INK, 'center', 900);
  text(ctx, 'The twins are holding still for you.', VIEW_W / 2, card.y + 136, 23, '#cdbfe8', 'center', 700);
  for (const b of buttonRects(state)) if (b.y < 700) drawButton(ctx, b, true, false);
}

export function drawFrame(ctx, state, now) {
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 16) * 7 * k, Math.cos(now / 21) * 4 * k);
  }
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241a4e');
  g.addColorStop(0.55, '#1b1440');
  g.addColorStop(1, '#141b38');
  ctx.fillStyle = g;
  ctx.fillRect(-16, -16, VIEW_W + 32, VIEW_H + 32);
  drawHud(ctx, state);
  drawPanel(ctx, state, 0, now);
  drawPanel(ctx, state, 1, now);
  drawMarkers(ctx, state, now);
  drawCrosshair(ctx, state);
  drawBottomBar(ctx, state);
  drawPopups(ctx, state, now);
  if (state.mode === 'menu') drawMenu(ctx, state);
  else if (state.mode === 'clear') drawClear(ctx, state);
  else if (state.mode === 'win') drawWin(ctx, state);
  else if (state.mode === 'paused') drawPaused(ctx, state);
  ctx.restore();
}
