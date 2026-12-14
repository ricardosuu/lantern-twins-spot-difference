// Lantern Twins — game state, input and the main loop.
//
// Find all 10 differences in each of three scenes. Click either picture (or
// drive the crosshair with the keyboard): a hit rings the spot in green on
// both twins and pays 100 points plus a streak bonus; a miss costs 25 and
// breaks the streak; a hint pulses one hiding place for 60 points.
//
// Demo states for screenshots: ?scene=1&found=3 pre-marks the first three
// differences of scene 1, ?win=1 shows the final settlement screen.

import { SCENES, SCENE_W, SCENE_H } from './scenes.js';
import { VIEW_W, VIEW_H, PANELS, buttonRects, drawFrame } from './render.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  mode: 'menu', // menu | playing | paused | clear | win
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  scoreAtSceneStart: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  sceneMistakes: 0,
  sceneHints: 0,
  sceneStars: 3,
  sceneStarsList: [],
  totalStars: 3,
  rank: '',
  elapsed: 0,
  totalElapsed: 0,
  cross: { x: SCENE_W / 2, y: SCENE_H / 2, side: 0, show: false },
  wrongs: [],
  popups: [],
  hint: null,
  hintedId: null,
  hintCooldownUntil: 0,
  message: null,
  shakeUntil: 0,
  locked: false,
  clearAt: 0,
  muted: false,
  demo: false,
};

const scene = () => SCENES[state.sceneIndex];

function say(text, ms = 2600) {
  state.message = { text, until: performance.now() + ms };
}

function resetScene(index, keepScore) {
  state.sceneIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.elapsed = 0;
  state.sceneMistakes = 0;
  state.sceneHints = 0;
  state.hint = null;
  state.hintedId = null;
  state.hintCooldownUntil = 0;
  state.wrongs = [];
  state.popups = [];
  state.locked = false;
  state.cross = { x: SCENE_W / 2, y: SCENE_H / 2, side: 0, show: false };
  if (!keepScore) state.score = 0;
  state.scoreAtSceneStart = state.score;
}

function startGame() {
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.bestStreak = 0;
  state.totalElapsed = 0;
  state.sceneStarsList = [];
  resetScene(0, false);
  state.mode = 'playing';
  say('Scene 1: Lantern Harbour — 10 differences to find');
}

function restartScene() {
  state.mistakes -= state.sceneMistakes;
  state.hintsUsed -= state.sceneHints;
  state.totalElapsed -= state.elapsed;
  const index = state.sceneIndex;
  state.score = state.scoreAtSceneStart;
  resetScene(index, true);
  state.mode = 'playing';
  say(`${scene().name} — fresh eyes, same twins`);
}

function starsForScene() {
  let stars = 3;
  if (state.sceneMistakes > 2 || state.sceneHints > 1) stars--;
  if (state.sceneMistakes > 5 || state.sceneHints > 3) stars--;
  return Math.max(1, stars);
}

function finishScene(now) {
  const bonus = Math.max(50, 400 - Math.floor(state.elapsed) * 2);
  state.score += bonus;
  state.sceneStars = starsForScene();
  state.sceneStarsList[state.sceneIndex] = state.sceneStars;
  state.locked = true;
  state.clearAt = now + 1100;
  say(`All ${scene().diffs.length} found! Time bonus +${bonus}`, 1100);
  sfx.playClear(state.sceneIndex === SCENES.length - 1);
}

function showClearOrWin() {
  state.locked = false;
  if (state.sceneIndex < SCENES.length - 1) {
    state.mode = 'clear';
    return;
  }
  const total = state.sceneStarsList.reduce((a, b) => a + (b || 0), 0);
  state.totalStars = total >= 8 ? 3 : total >= 6 ? 2 : 1;
  state.rank = state.totalStars === 3
    ? 'Rank: Lantern Master — eagle eyes!'
    : state.totalStars === 2
      ? 'Rank: Sharp-eyed Twin Hunter'
      : 'Rank: Lantern Apprentice — the twins nearly won';
  state.mode = 'win';
}

function guess(side, x, y) {
  if (state.mode !== 'playing' || state.locked) return;
  const now = performance.now();
  const diffs = scene().diffs;
  // nearest unfound difference within its radius wins
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= Math.max(d.r, 30) && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best) {
    state.found.add(best.id);
    state.foundAt.set(best.id, now);
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    let points = 100 + (state.streak - 1) * 20;
    if (state.hintedId === best.id) {
      points = Math.round(points / 2);
      state.hintedId = null;
    }
    state.score += points;
    state.popups.push({ side, x: best.x, y: best.y, text: `+${points}`, colour: '#5ee08a', at: now });
    sfx.playFound(state.streak);
    const remaining = diffs.length - state.found.size;
    if (remaining === 0) finishScene(now);
    else say(`${best.label} — ${remaining} to go`);
    return;
  }
  // tapping an already-found ring is free
  for (const d of diffs) {
    if (state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 30)) {
      say('Already found — keep looking');
      return;
    }
  }
  state.mistakes++;
  state.sceneMistakes++;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.wrongs.push({ side, x, y, at: now });
  state.popups.push({ side, x, y, text: '-25', colour: '#ff7a7a', at: now });
  state.shakeUntil = now + 320;
  sfx.playWrong();
  say('No difference there — the twins match at that spot');
}

function useHint() {
  if (state.mode !== 'playing' || state.locked) return;
  const now = performance.now();
  if (now < state.hintCooldownUntil) {
    say(`Hint lantern is recharging — ${Math.ceil((state.hintCooldownUntil - now) / 1000)}s`);
    return;
  }
  const hidden = scene().diffs.filter((d) => !state.found.has(d.id));
  if (hidden.length === 0) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hint = { id: pick.id, until: now + 2800 };
  state.hintedId = pick.id;
  state.hintCooldownUntil = now + 10000;
  state.hintsUsed++;
  state.sceneHints++;
  state.score = Math.max(0, state.score - 60);
  sfx.playHint();
  say('The hint lantern glows over one hiding place (-60)');
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    sfx.playClick();
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    sfx.playClick();
  }
}

function pressButton(id) {
  if (id === 'start' || id === 'again') { sfx.playClick(); startGame(); }
  else if (id === 'next') {
    sfx.playClick();
    resetScene(state.sceneIndex + 1, true);
    state.mode = 'playing';
    say(`Scene ${state.sceneIndex + 1}: ${scene().name} — 10 differences to find`);
  } else if (id === 'resume' || id === 'pause') togglePause();
  else if (id === 'hint') useHint();
  else if (id === 'restart') { sfx.playClick(); restartScene(); }
  else if (id === 'sound') {
    state.muted = !state.muted;
    sfx.setMuted(state.muted);
    if (!state.muted) sfx.playClick();
  }
}

// ------------------------------------------------------------------- input

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(x, y) {
  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    if (x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H) {
      return { side, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const v = toView(event);
  const hit = panelAt(v.x, v.y);
  if (hit && state.mode === 'playing') {
    state.cross = { ...hit, show: true };
  } else {
    state.cross.show = false;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const v = toView(event);
  for (const b of buttonRects(state)) {
    if (v.x >= b.x && v.x <= b.x + b.w && v.y >= b.y && v.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelAt(v.x, v.y);
  if (hit) {
    state.cross = { ...hit, show: true };
    guess(hit.side, hit.x, hit.y);
  }
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

canvas.addEventListener('keydown', (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (MOVE_KEYS[key]) {
    event.preventDefault();
    if (state.mode !== 'playing') return;
    const step = event.shiftKey ? 4 : 16;
    const [dx, dy] = MOVE_KEYS[key];
    state.cross.x = Math.min(SCENE_W - 6, Math.max(6, state.cross.x + dx * step));
    state.cross.y = Math.min(SCENE_H - 6, Math.max(6, state.cross.y + dy * step));
    state.cross.show = true;
  } else if (key === 'Tab' || key === 'q' || key === 'e') {
    event.preventDefault();
    state.cross.side = 1 - state.cross.side;
    state.cross.show = true;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (state.mode === 'menu') pressButton('start');
    else if (state.mode === 'clear') pressButton('next');
    else if (state.mode === 'win') pressButton('again');
    else if (state.mode === 'paused') pressButton('resume');
    else guess(state.cross.side, state.cross.x, state.cross.y);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'Escape') togglePause();
  else if (key === 'r' && (state.mode === 'playing' || state.mode === 'paused')) restartScene();
  else if (key === 'm') pressButton('sound');
});

// ------------------------------------------------------------- demo states

function applyDemoParams() {
  const params = new URLSearchParams(location.search);
  if (!params.has('scene') && !params.has('win')) return;
  state.demo = true;
  if (params.has('win')) {
    resetScene(SCENES.length - 1, false);
    for (const d of scene().diffs) {
      state.found.add(d.id);
      state.foundAt.set(d.id, 0);
    }
    state.score = 3120;
    state.elapsed = 238;
    state.totalElapsed = 754;
    state.mistakes = 4;
    state.hintsUsed = 2;
    state.bestStreak = 7;
    state.streak = 7;
    state.sceneStarsList = [3, 3, 3];
    showClearOrWin();
    return;
  }
  const index = Math.min(SCENES.length - 1, Math.max(0, (parseInt(params.get('scene'), 10) || 1) - 1));
  const foundCount = Math.min(SCENES[index].diffs.length, Math.max(0, parseInt(params.get('found'), 10) || 0));
  resetScene(index, false);
  const diffs = SCENES[index].diffs;
  for (let i = 0; i < foundCount; i++) {
    state.found.add(diffs[i].id);
    state.foundAt.set(diffs[i].id, 0);
  }
  state.mode = 'playing';
  state.score = [0, 340, 1180, 2140][index] + foundCount * 130;
  state.scoreAtSceneStart = state.score;
  state.elapsed = [83, 146, 64][index];
  state.totalElapsed = state.elapsed + index * 240;
  state.streak = Math.min(foundCount, 4);
  state.bestStreak = Math.max(state.streak, 3);
  state.mistakes = index;
  // park the crosshair somewhere neutral so screenshots show it
  state.cross = [
    { x: 150, y: 430, side: 0, show: true },
    { x: 96, y: 308, side: 0, show: true },
    { x: 92, y: 420, side: 1, show: true },
  ][index];
  if (foundCount > 0 && foundCount < diffs.length) {
    state.message = {
      text: `${diffs[foundCount - 1].label} — ${diffs.length - foundCount} to go`,
      until: Infinity,
    };
  }
}

// -------------------------------------------------------------------- loop

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.mode === 'playing' && !state.demo && !state.locked) {
    state.elapsed += dt;
    state.totalElapsed += dt;
  }
  if (state.locked && now >= state.clearAt) showClearOrWin();
  state.wrongs = state.wrongs.filter((w) => now - w.at < 800);
  state.popups = state.popups.filter((p) => now - p.at < 1400);
  drawFrame(ctx, state, now);
  requestAnimationFrame(frame);
}

applyDemoParams();
canvas.focus();
requestAnimationFrame(frame);
