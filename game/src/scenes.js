// Lantern Twins — three hand-drawn canvas scenes.
//
// Every scene is painted twice: once plain (the left picture) and once with
// a set of difference ids switched on (the right picture). A difference is a
// small, local change — an element appears or vanishes, changes colour, or
// moves — and each one carries the centre and radius used both for click
// testing and for the ring drawn once it is found. Scene space is 604x560.

export const SCENE_W = 604;
export const SCENE_H = 560;

// ---------------------------------------------------------------- helpers

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x0, y0, x1, y1, colour, width = 3, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

function ring(ctx, x, y, r, colour, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Deterministic pseudo-random from a seed, so both pictures sparkle alike.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function stars(ctx, seed, count, maxY, colour = '#fff6d8') {
  const next = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = next() * SCENE_W;
    const y = next() * maxY;
    const r = 0.8 + next() * 1.9;
    ctx.globalAlpha = 0.35 + next() * 0.65;
    circ(ctx, x, y, r, colour);
    if (r > 2.2) {
      line(ctx, x - r * 3, y, x + r * 3, y, colour, 1);
      line(ctx, x, y - r * 3, x, y + r * 3, colour, 1);
    }
  }
  ctx.globalAlpha = 1;
}

function cloud(ctx, x, y, s, colour) {
  ell(ctx, x, y, 46 * s, 17 * s, colour);
  ell(ctx, x - 30 * s, y + 5 * s, 32 * s, 13 * s, colour);
  ell(ctx, x + 32 * s, y + 5 * s, 34 * s, 14 * s, colour);
  ell(ctx, x + 2 * s, y - 11 * s, 30 * s, 16 * s, colour);
}

// A hanging paper lantern with ribs and a tassel.
function lantern(ctx, x, y, r, body, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3.1);
    g.addColorStop(0, 'rgba(255,196,96,0.42)');
    g.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ell(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = 'rgba(90,30,20,0.35)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r * 1.45 + 1.5, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#7a3b2e');
  rr(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#7a3b2e');
  line(ctx, x, y + r + 4, x, y + r + 13, '#e8b34b', 2.4);
  circ(ctx, x, y + r + 16, 3, '#e8b34b');
}

// A sitting cat silhouette, tail curled round its feet.
function cat(ctx, x, y, s, fur, collar = null) {
  ell(ctx, x, y, 17 * s, 13 * s, fur); // haunches
  ell(ctx, x - 2 * s, y - 13 * s, 11.5 * s, 15 * s, fur); // chest
  circ(ctx, x - 2 * s, y - 32 * s, 10.5 * s, fur); // head
  poly(ctx, [[x - 11 * s, y - 38 * s], [x - 9 * s, y - 50 * s], [x - 2 * s, y - 41 * s]], fur);
  poly(ctx, [[x + 7 * s, y - 38 * s], [x + 5 * s, y - 50 * s], [x - 2 * s, y - 41 * s]], fur);
  ctx.beginPath(); // tail
  ctx.arc(x + 13 * s, y + 3 * s, 13 * s, -0.4, 2.2);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 5.5 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  circ(ctx, x - 6 * s, y - 33 * s, 1.7 * s, '#ffe9a8'); // eyes
  circ(ctx, x + 2 * s, y - 33 * s, 1.7 * s, '#ffe9a8');
  if (collar) {
    ctx.beginPath();
    ctx.arc(x - 2 * s, y - 24 * s, 8 * s, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = collar;
    ctx.lineWidth = 3.4 * s;
    ctx.stroke();
    circ(ctx, x - 2 * s, y - 15.5 * s, 2.6 * s, '#ffd166');
  }
}

function gull(ctx, x, y, s, colour = '#2c2440') {
  ctx.beginPath();
  ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.12, Math.PI * 1.88);
  ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function litWindow(ctx, x, y, w, h, lit, frame = '#3a2b4d') {
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 3, frame);
  rr(ctx, x, y, w, h, 2, lit ? '#ffd98a' : '#241c3d');
  if (lit) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 1.7);
    g.addColorStop(0, 'rgba(255,205,110,0.35)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w, y - h, w * 3, h * 3);
  }
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2.4);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2.4);
}

// ------------------------------------------------------- scene 1: harbour

function paintHarbour(ctx, alt, t) {
  const has = (id) => alt.has(id);
  // dusk sky
  ctx.fillStyle = grad(ctx, 0, 0, 0, 380, [
    [0, '#241a4e'], [0.42, '#5b2a63'], [0.72, '#c65d4e'], [1, '#f2a65a'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 380);
  stars(ctx, 1103, 90, 210);
  cloud(ctx, 120, 92, 0.9, 'rgba(70,44,96,0.75)');
  cloud(ctx, 330, 56, 0.7, 'rgba(84,50,104,0.7)');
  cloud(ctx, 470, 150, 0.62, 'rgba(120,62,92,0.55)');

  // shooting star (difference: gone on the right)
  if (!has('shooting-star')) {
    const g = ctx.createLinearGradient(118, 92, 196, 44);
    g.addColorStop(0, 'rgba(255,246,216,0)');
    g.addColorStop(1, 'rgba(255,246,216,0.95)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(118, 92);
    ctx.lineTo(196, 44);
    ctx.stroke();
    circ(ctx, 198, 43, 4, '#fff6d8');
  }

  // moon (difference: crescent on the left, full on the right)
  const mx = 516, my = 74;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 86);
  halo.addColorStop(0, 'rgba(255,236,180,0.5)');
  halo.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  circ(ctx, mx, my, 31, '#f7e7bd');
  if (!has('moon')) {
    circ(ctx, mx + 17, my - 9, 27, '#3a2560'); // the bite that makes it a crescent
  } else {
    circ(ctx, mx - 10, my + 6, 6, '#e3cd96');
    circ(ctx, mx + 9, my - 11, 4.5, '#e3cd96');
    circ(ctx, mx + 13, my + 13, 3.6, '#e3cd96');
  }

  // gulls (difference: the middle gull is missing on the right)
  gull(ctx, 330, 128, 1);
  if (!has('gull')) gull(ctx, 404, 102, 1.25);
  gull(ctx, 452, 140, 0.8);

  // far headland
  poly(ctx, [[0, 330], [150, 288], [300, 322], [460, 296], [604, 330], [604, 392], [0, 392]], '#3d2a58');
  poly(ctx, [[0, 356], [190, 326], [390, 352], [604, 334], [604, 396], [0, 396]], '#2e2049');

  // lighthouse on its rock (difference: the beam is off on the right)
  poly(ctx, [[18, 392], [58, 338], [128, 338], [168, 392]], '#241a3d');
  poly(ctx, [[40, 392], [72, 352], [118, 352], [146, 392]], '#31234f');
  if (!has('beam')) {
    const g = ctx.createLinearGradient(96, 138, 430, 210);
    g.addColorStop(0, 'rgba(255,232,160,0.55)');
    g.addColorStop(1, 'rgba(255,232,160,0)');
    poly(ctx, [[96, 128], [438, 176], [438, 252], [96, 152]], g);
  }
  poly(ctx, [[74, 342], [84, 168], [112, 168], [122, 342]], '#f3ead8'); // tower
  poly(ctx, [[79, 282], [117, 282], [120, 326], [76, 326]], '#c84b4b');
  poly(ctx, [[82, 214], [114, 214], [116, 254], [80, 254]], '#c84b4b');
  rr(ctx, 88, 296, 18, 30, 8, '#3a2b4d'); // door
  litWindow(ctx, 91, 232, 13, 17, true);
  rr(ctx, 78, 156, 40, 12, 3, '#3a2b4d'); // gallery
  rr(ctx, 84, 126, 28, 32, 4, has('beam') ? '#4a3a63' : '#ffe9a8'); // lamp room
  line(ctx, 98, 126, 98, 158, '#3a2b4d', 3);
  poly(ctx, [[78, 128], [98, 104], [118, 128]], '#8c3a4a');
  circ(ctx, 98, 100, 4, '#e8b34b');

  // harbour houses
  const houses = [
    { x: 196, w: 74, h: 96, wall: '#6b4470', roof: '#402a52' },
    { x: 278, w: 86, h: 116, wall: '#7d4a5e', roof: '#472b4e' },
    { x: 372, w: 78, h: 100, wall: '#5d4a7d', roof: '#372a56' },
    { x: 458, w: 92, h: 84, wall: '#71455f', roof: '#402a52' },
  ];
  for (const hse of houses) {
    const top = 372 - hse.h;
    rr(ctx, hse.x, top, hse.w, hse.h, 3, hse.wall);
    poly(ctx, [[hse.x - 8, top + 4], [hse.x + hse.w / 2, top - 34], [hse.x + hse.w + 8, top + 4]], hse.roof);
    rr(ctx, hse.x + hse.w - 22, top - 30, 12, 26, 2, '#4a3559'); // chimney
  }
  // chimney smoke curls
  ctx.strokeStyle = 'rgba(240,230,245,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(332, 218);
  ctx.bezierCurveTo(322, 196, 344, 186, 336, 164);
  ctx.stroke();
  litWindow(ctx, 214, 292, 18, 24, true);
  litWindow(ctx, 240, 292, 18, 24, false);
  litWindow(ctx, 296, 282, 19, 25, true);
  litWindow(ctx, 328, 282, 19, 25, true);
  litWindow(ctx, 296, 324, 19, 25, false);
  litWindow(ctx, 390, 296, 18, 24, true);
  // difference: this window is dark on the right
  litWindow(ctx, 420, 296, 18, 24, !has('window'));
  litWindow(ctx, 476, 312, 18, 24, true);
  litWindow(ctx, 508, 312, 18, 24, true);
  rr(ctx, 312, 330, 24, 42, 10, '#35254d'); // doors
  rr(ctx, 492, 332, 24, 40, 10, '#35254d');

  // string of lanterns over the quay (difference: one lantern changes colour)
  line(ctx, 176, 238, 176, 372, '#2c2044', 5);
  line(ctx, 470, 226, 470, 372, '#2c2044', 5);
  ctx.beginPath();
  ctx.moveTo(176, 240);
  ctx.quadraticCurveTo(323, 292, 470, 228);
  ctx.strokeStyle = '#241a3d';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const stringCols = ['#ff9e57', '#ffd166', '#ef6f8b', '#ffd166', '#7fd1c0', '#ffd166', '#ff9e57'];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = (1 - u) * (1 - u) * 176 + 2 * (1 - u) * u * 323 + u * u * 470;
    const y = (1 - u) * (1 - u) * 240 + 2 * (1 - u) * u * 292 + u * u * 228;
    const colour = i === 3 && has('lantern') ? '#9b7ede' : stringCols[i];
    line(ctx, x, y, x, y + 9, '#241a3d', 2);
    lantern(ctx, x, y + 24, 13, colour);
  }

  // sea
  ctx.fillStyle = grad(ctx, 0, 372, 0, 560, [
    [0, '#7a4468'], [0.25, '#4a3468'], [1, '#1d2a52'],
  ]);
  ctx.fillRect(0, 372, SCENE_W, 188);
  // moon glitter path
  const next = rng(777);
  for (let i = 0; i < 46; i++) {
    const y = 380 + next() * 128;
    const spread = 14 + (y - 380) * 0.55;
    const x = 516 + (next() - 0.5) * 2 * spread;
    ctx.globalAlpha = 0.25 + next() * 0.55;
    rr(ctx, x - 7 - next() * 9, y, 14 + next() * 18, 2.6, 1.3, '#ffe3a1');
  }
  ctx.globalAlpha = 1;
  // gentle wave strokes (same phase in both pictures)
  ctx.strokeStyle = 'rgba(190,215,255,0.28)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) {
    const y = 402 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 14) {
      const yy = y + Math.sin(x / 46 + row * 1.7 + t * 0.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // fishing boat (differences: sail colour, mast flag)
  const bx = 300, by = 472;
  ell(ctx, bx, by + 34, 96, 10, 'rgba(10,14,36,0.4)'); // reflection shadow
  line(ctx, bx, by - 118, bx, by + 6, '#4a3226', 5); // mast
  const sail = has('sail') ? '#3fa7a0' : '#f6ead2';
  poly(ctx, [[bx + 6, by - 112], [bx + 6, by - 16], [bx + 74, by - 16]], sail);
  poly(ctx, [[bx - 6, by - 104], [bx - 6, by - 16], [bx - 56, by - 16]], has('sail') ? '#2f8a84' : '#e8d9ba');
  if (has('sail')) { // stripes on the teal sail
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 6, by - 112); ctx.lineTo(bx + 6, by - 16); ctx.lineTo(bx + 74, by - 16);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 4; i++) rr(ctx, bx, by - 100 + i * 24, 84, 9, 4, '#f6ead2');
    ctx.restore();
  }
  line(ctx, bx, by - 118, bx + 74, by - 16, 'rgba(40,28,50,0.7)', 1.8);
  line(ctx, bx, by - 118, bx - 56, by - 16, 'rgba(40,28,50,0.7)', 1.8);
  if (!has('flag')) { // red pennant at the masthead
    poly(ctx, [[bx, by - 120], [bx + 34, by - 112], [bx, by - 103]], '#e4572e');
  }
  poly(ctx, [[bx - 88, by - 8], [bx + 92, by - 8], [bx + 66, by + 30], [bx - 58, by + 30]], '#8c4a3a'); // hull
  poly(ctx, [[bx - 88, by - 8], [bx + 92, by - 8], [bx + 84, by + 6], [bx - 78, by + 6]], '#a85a44');
  rr(ctx, bx - 34, by - 34, 52, 28, 4, '#6b4470'); // cabin
  litWindow(ctx, bx - 24, by - 28, 14, 16, true);
  litWindow(ctx, bx - 2, by - 28, 14, 16, true);
  lantern(ctx, bx + 58, by - 26, 10, '#ffb45e');
  line(ctx, bx + 58, by - 46, bx + 58, by - 36, '#241a3d', 2);

  // small rowing boat, far right
  poly(ctx, [[468, 428], [540, 428], [524, 448], [482, 448]], '#4a5a8a');
  line(ctx, 504, 428, 504, 392, '#4a3226', 4);
  poly(ctx, [[508, 394], [508, 424], [534, 424]], '#d9c9a8');

  // buoy (difference: red-and-white on the left, green on the right)
  const buoyMain = has('buoy') ? '#3fae6a' : '#d94f4f';
  poly(ctx, [[536, 486], [552, 452], [568, 486]], buoyMain);
  rr(ctx, 540, 468, 24, 8, 3, '#f6ead2');
  circ(ctx, 552, 448, 5, '#ffd166');
  ell(ctx, 552, 492, 30, 6, 'rgba(190,215,255,0.3)');

  // pier in the foreground
  ctx.fillStyle = '#3a2a44';
  ctx.fillRect(0, 512, SCENE_W, 48);
  ctx.fillStyle = '#4a3757';
  ctx.fillRect(0, 512, SCENE_W, 9);
  for (let x = 8; x < SCENE_W; x += 44) line(ctx, x, 514, x, 558, 'rgba(20,14,34,0.55)', 3);
  for (const px of [36, 150, 420, 566]) rr(ctx, px, 492, 13, 34, 3, '#2c2044'); // posts
  // crates and a coiled rope
  rr(ctx, 56, 472, 44, 40, 3, '#7a5a3d');
  rr(ctx, 66, 440, 36, 34, 3, '#8c6a48');
  line(ctx, 56, 472, 100, 512, 'rgba(60,40,24,0.6)', 3);
  line(ctx, 100, 472, 56, 512, 'rgba(60,40,24,0.6)', 3);
  ring(ctx, 150, 500, 15, '#c9a86a', 5);
  ring(ctx, 150, 500, 8, '#b08d52', 4);
  lantern(ctx, 36, 466, 12, '#ff9e57');
  lantern(ctx, 572, 466, 12, '#ffd166');
  // difference: the pier cat is gone on the right
  if (!has('cat')) cat(ctx, 478, 506, 1.05, '#241a33', '#e4572e');
}

// ------------------------------------------------------- scene 2: garden

function flower(ctx, x, y, s, petal, centre = '#ffd166') {
  line(ctx, x, y + 16 * s, x, y + 2 * s, '#3e7d4e', 2.6 * s);
  ell(ctx, x - 6 * s, y + 11 * s, 6 * s, 3 * s, '#4c945e', -0.6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ell(ctx, x + Math.cos(a) * 6.5 * s, y + Math.sin(a) * 6.5 * s, 5.4 * s, 4 * s, petal, a);
  }
  circ(ctx, x, y, 4.2 * s, centre);
}

function butterfly(ctx, x, y, s, wing, spot) {
  ell(ctx, x - 13 * s, y - 8 * s, 14 * s, 9 * s, wing, -0.55);
  ell(ctx, x + 13 * s, y - 8 * s, 14 * s, 9 * s, wing, 0.55);
  ell(ctx, x - 11 * s, y + 8 * s, 11 * s, 7.5 * s, wing, 0.5);
  ell(ctx, x + 11 * s, y + 8 * s, 11 * s, 7.5 * s, wing, -0.5);
  circ(ctx, x - 15 * s, y - 10 * s, 3.4 * s, spot);
  circ(ctx, x + 15 * s, y - 10 * s, 3.4 * s, spot);
  ell(ctx, x, y, 3.6 * s, 13 * s, '#3a2b4d');
  circ(ctx, x, y - 14 * s, 4.4 * s, '#3a2b4d');
  ctx.beginPath();
  ctx.arc(x - 7 * s, y - 20 * s, 7 * s, Math.PI * 0.9, Math.PI * 1.75);
  ctx.arc(x + 7 * s, y - 20 * s, 7 * s, Math.PI * 1.25, Math.PI * 2.1);
  ctx.strokeStyle = '#3a2b4d';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
}

function paintGarden(ctx, alt, t) {
  const has = (id) => alt.has(id);
  // morning sky
  ctx.fillStyle = grad(ctx, 0, 0, 0, 360, [
    [0, '#7ec8e3'], [0.6, '#bfe6ef'], [1, '#fdf3d0'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 380);

  // sun (difference: it wears sunglasses on the right)
  const sx = 84, sy = 80;
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 110);
  glow.addColorStop(0, 'rgba(255,224,130,0.75)');
  glow.addColorStop(1, 'rgba(255,224,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 115, sy - 115, 230, 230);
  ctx.strokeStyle = '#f7b733';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    line(ctx, sx + Math.cos(a) * 46, sy + Math.sin(a) * 46, sx + Math.cos(a) * 60, sy + Math.sin(a) * 60, '#f7b733', 5);
  }
  circ(ctx, sx, sy, 40, '#ffd93d');
  circ(ctx, sx, sy, 34, '#ffe66d');
  if (has('sun')) {
    rr(ctx, sx - 30, sy - 14, 26, 18, 8, '#2c2440');
    rr(ctx, sx + 4, sy - 14, 26, 18, 8, '#2c2440');
    line(ctx, sx - 4, sy - 8, sx + 4, sy - 8, '#2c2440', 4);
    line(ctx, sx - 30, sy - 10, sx - 40, sy - 16, '#2c2440', 4);
    line(ctx, sx + 30, sy - 10, sx + 40, sy - 16, '#2c2440', 4);
    ctx.beginPath();
    ctx.arc(sx, sy + 8, 13, 0.3, Math.PI - 0.3);
    ctx.strokeStyle = '#b87718';
    ctx.lineWidth = 3.4;
    ctx.stroke();
  } else {
    circ(ctx, sx - 12, sy - 6, 4, '#8a5a12');
    circ(ctx, sx + 12, sy - 6, 4, '#8a5a12');
    ctx.beginPath();
    ctx.arc(sx, sy + 4, 14, 0.35, Math.PI - 0.35);
    ctx.strokeStyle = '#b87718';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ell(ctx, sx - 21, sy + 8, 6, 4, 'rgba(244,140,110,0.7)');
    ell(ctx, sx + 21, sy + 8, 6, 4, 'rgba(244,140,110,0.7)');
  }
  cloud(ctx, 252, 74, 0.95, 'rgba(255,255,255,0.92)');
  cloud(ctx, 452, 52, 0.75, 'rgba(255,255,255,0.88)');
  cloud(ctx, 548, 118, 0.6, 'rgba(255,255,255,0.8)');
  gull(ctx, 330, 128, 0.8, '#5a7a94');
  gull(ctx, 376, 106, 0.62, '#5a7a94');

  // butterfly (difference: orange on the left, blue on the right)
  butterfly(ctx, 448, 150, 1.15, has('butterfly') ? '#5b8def' : '#f59e42', has('butterfly') ? '#dbeafe' : '#fff3d6');
  butterfly(ctx, 150, 196, 0.72, '#ef6f8b', '#ffe3ec');

  // rolling hills and meadow
  poly(ctx, [[0, 330], [170, 286], [360, 322], [604, 292], [604, 560], [0, 560]], '#8fce7a');
  poly(ctx, [[0, 392], [220, 356], [440, 388], [604, 362], [604, 560], [0, 560]], '#6fb95e');
  ctx.fillStyle = grad(ctx, 0, 430, 0, 560, [[0, '#5da653'], [1, '#41763c']]);
  ctx.fillRect(0, 440, SCENE_W, 120);
  // meadow speckles
  const next = rng(4242);
  for (let i = 0; i < 130; i++) {
    const x = next() * SCENE_W;
    const y = 356 + next() * 196;
    ctx.globalAlpha = 0.3 + next() * 0.5;
    circ(ctx, x, y, 1.6 + next() * 2, ['#fff6d8', '#ffd6e8', '#cdeac0'][i % 3]);
  }
  ctx.globalAlpha = 1;

  // cottage
  const cx = 158, cy = 252, cw = 204, ch = 168;
  rr(ctx, cx + 150, cy - 74, 26, 62, 3, '#a9715a'); // chimney
  rr(ctx, cx + 144, cy - 82, 38, 12, 3, '#8c5a46');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx + 163, cy - 92);
  ctx.bezierCurveTo(cx + 150, cy - 116, cx + 178, cy - 124, cx + 168, cy - 148);
  ctx.stroke();
  rr(ctx, cx, cy, cw, ch, 6, '#fdf0d5'); // walls
  for (let i = 0; i < 5; i++) line(ctx, cx + 6, cy + 30 + i * 32, cx + cw - 6, cy + 30 + i * 32, 'rgba(190,150,110,0.35)', 2.4);
  poly(ctx, [[cx - 26, cy + 8], [cx + cw / 2, cy - 88], [cx + cw + 26, cy + 8]], '#b5542f'); // roof
  poly(ctx, [[cx - 26, cy + 8], [cx + cw / 2, cy - 88], [cx + cw / 2, cy + 8]], '#c9633a');
  for (let i = 0; i < 4; i++) {
    line(ctx, cx - 8 + i * 8, cy - 2 - i * 2, cx + cw / 2 - 30 + i * 16, cy - 66 + i * 4, 'rgba(120,52,30,0.4)', 3);
    line(ctx, cx + cw + 8 - i * 8, cy - 2 - i * 2, cx + cw / 2 + 30 - i * 16, cy - 66 + i * 4, 'rgba(120,52,30,0.4)', 3);
  }
  circ(ctx, cx + cw / 2, cy - 34, 21, '#8c5a46'); // round attic window
  circ(ctx, cx + cw / 2, cy - 34, 16, '#bfe6ef');
  line(ctx, cx + cw / 2 - 16, cy - 34, cx + cw / 2 + 16, cy - 34, '#8c5a46', 3.4);
  line(ctx, cx + cw / 2, cy - 50, cx + cw / 2, cy - 18, '#8c5a46', 3.4);
  // door (difference: teal on the left, red on the right)
  const doorCol = has('door') ? '#c0392b' : '#1f8a8c';
  rr(ctx, cx + 34, cy + 62, 58, 106, 26, doorCol);
  rr(ctx, cx + 41, cy + 70, 44, 92, 20, has('door') ? '#a93226' : '#17787a');
  circ(ctx, cx + 63, cy + 94, 13, '#fdf0d5');
  circ(ctx, cx + 63, cy + 94, 9.5, '#bfe6ef');
  circ(ctx, cx + 82, cy + 124, 4.6, '#ffd166');
  rr(ctx, cx + 26, cy + 164, 74, 10, 3, '#cbb59a'); // step
  // window with flower box (difference: pink blooms vs yellow)
  const wx = cx + 122, wy = cy + 52;
  rr(ctx, wx - 5, wy - 5, 62, 72, 4, '#8c5a46');
  rr(ctx, wx, wy, 52, 62, 3, '#bfe6ef');
  poly(ctx, [[wx + 6, wy + 56], [wx + 30, wy + 6], [wx + 42, wy + 6], [wx + 20, wy + 56]], 'rgba(255,255,255,0.45)');
  line(ctx, wx + 26, wy, wx + 26, wy + 62, '#8c5a46', 4);
  line(ctx, wx, wy + 31, wx + 52, wy + 31, '#8c5a46', 4);
  rr(ctx, wx - 8, wy + 64, 68, 17, 4, '#a9715a');
  const bloom = has('flowerbox') ? '#ffd93d' : '#ef6f8b';
  for (let i = 0; i < 5; i++) {
    flower(ctx, wx + 2 + i * 13, wy + 60, 0.82, bloom, has('flowerbox') ? '#e4572e' : '#ffd166');
  }
  // climbing roses by the door
  for (let i = 0; i < 6; i++) {
    const x = cx + 16 + (i % 2) * 12;
    const y = cy + 66 + i * 17;
    ell(ctx, x, y, 9, 6, '#4c945e', i);
    circ(ctx, x + 5, y - 4, 4.6, '#e4577a');
  }

  // apple tree (difference: red apples vs golden apples)
  const tx = 502;
  poly(ctx, [[tx - 13, 432], [tx - 5, 322], [tx + 7, 322], [tx + 16, 432]], '#7a5230');
  line(ctx, tx, 348, tx - 52, 296, '#7a5230', 11);
  line(ctx, tx + 2, 340, tx + 56, 292, '#7a5230', 11);
  line(ctx, tx, 330, tx - 8, 272, '#7a5230', 9);
  circ(ctx, tx - 58, 268, 52, '#4c945e');
  circ(ctx, tx + 58, 262, 54, '#55a468');
  circ(ctx, tx, 222, 66, '#5fb573');
  circ(ctx, tx - 34, 300, 44, '#55a468');
  circ(ctx, tx + 40, 302, 46, '#4c945e');
  circ(ctx, tx - 14, 196, 34, '#6fc483');
  const appleCol = has('apples') ? '#f7b733' : '#e23b3b';
  const appleSpots = [[-66, 250], [-30, 214], [16, 196], [58, 232], [76, 282], [30, 268], [-8, 244], [-48, 298], [44, 316], [-78, 292]];
  for (const [dx, dy] of appleSpots) {
    circ(ctx, tx + dx, dy, 8.5, appleCol);
    circ(ctx, tx + dx - 2.6, dy - 2.6, 2.6, 'rgba(255,255,255,0.65)');
    line(ctx, tx + dx, dy - 8, tx + dx + 3, dy - 13, '#5a3d22', 2.2);
    ell(ctx, tx + dx + 7, dy - 11, 5.5, 3, '#3e7d4e', -0.5);
  }
  // swing hanging from a branch
  line(ctx, tx - 52, 296, tx - 66, 392, '#8c6a48', 3);
  line(ctx, tx - 30, 306, tx - 38, 392, '#8c6a48', 3);
  rr(ctx, tx - 76, 390, 52, 9, 3, '#a9715a');

  // picket fence
  for (let x = 6; x < SCENE_W; x += 34) {
    if (x > 196 && x < 330) continue; // gap for the path
    poly(ctx, [[x, 424], [x + 8, 408], [x + 16, 424], [x + 16, 462], [x, 462]], '#fdf6e3');
    circ(ctx, x + 8, 440, 2.2, '#cbb59a');
  }
  rr(ctx, 0, 430, 202, 7, 3, '#f3e5c3');
  rr(ctx, 330, 430, 274, 7, 3, '#f3e5c3');
  rr(ctx, 0, 450, 202, 7, 3, '#f3e5c3');
  rr(ctx, 330, 450, 274, 7, 3, '#f3e5c3');

  // stepping-stone path
  const stones = [[262, 442, 30], [252, 478, 38], [266, 518, 48]];
  for (const [x, y, w] of stones) {
    ell(ctx, x, y, w, w * 0.34, '#d9c9a8');
    ell(ctx, x - w * 0.3, y - 3, w * 0.4, w * 0.16, '#e9dcbc');
  }

  // sunflower (difference: in full bloom vs still a bud)
  const fx = 356;
  line(ctx, fx, 512, fx, 446, '#3e7d4e', 6);
  ell(ctx, fx - 17, 486, 17, 8, '#4c945e', -0.55);
  ell(ctx, fx + 17, 466, 17, 8, '#55a468', 0.55);
  if (has('sunflower')) {
    ell(ctx, fx, 436, 15, 21, '#5da653');
    poly(ctx, [[fx - 15, 448], [fx, 414], [fx + 15, 448]], '#4c945e');
    circ(ctx, fx, 424, 5, '#ffd93d');
  } else {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ell(ctx, fx + Math.cos(a) * 24, 434 + Math.sin(a) * 24, 13, 6.5, '#f7b733', a);
    }
    circ(ctx, fx, 434, 19, '#7a5230');
    const seeds = rng(99);
    for (let i = 0; i < 26; i++) {
      const a = seeds() * Math.PI * 2;
      const d = seeds() * 14;
      circ(ctx, fx + Math.cos(a) * d, 434 + Math.sin(a) * d, 1.9, '#5a3d22');
    }
  }
  flower(ctx, 322, 500, 1, '#ef6f8b');
  flower(ctx, 398, 516, 0.9, '#9b7ede');
  flower(ctx, 180, 522, 1, '#f59e42');
  flower(ctx, 214, 500, 0.85, '#5b8def');
  flower(ctx, 70, 516, 0.9, '#ef6f8b');
  flower(ctx, 452, 528, 0.95, '#ffd93d', '#e4572e');

  // mushrooms (difference: the big toadstool is gone on the right)
  if (!has('mushroom')) {
    rr(ctx, 50, 452, 15, 26, 6, '#fdf0d5');
    ctx.beginPath();
    ctx.arc(57, 454, 27, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#d94f4f';
    ctx.fill();
    circ(ctx, 44, 440, 4.6, '#fff6d8');
    circ(ctx, 62, 432, 5.4, '#fff6d8');
    circ(ctx, 72, 446, 3.8, '#fff6d8');
  }
  rr(ctx, 92, 470, 10, 17, 4, '#fdf0d5');
  ctx.beginPath();
  ctx.arc(97, 472, 17, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#e8833a';
  ctx.fill();
  circ(ctx, 92, 462, 3.2, '#fff6d8');
  circ(ctx, 104, 466, 2.6, '#fff6d8');

  // cat on the grass (difference: ginger vs black)
  ell(ctx, 128, 540, 34, 8, 'rgba(30,60,30,0.35)');
  cat(ctx, 128, 524, 1.25, has('cat') ? '#2c2440' : '#e8833a', '#1f8a8c');

  // watering can (difference: green vs purple)
  const canCol = has('can') ? '#8b5fbf' : '#3fae6a';
  const canDark = has('can') ? '#6f47a3' : '#2f8a54';
  ell(ctx, 402, 530, 34, 7, 'rgba(30,60,30,0.3)');
  rr(ctx, 378, 484, 50, 42, 8, canCol);
  ell(ctx, 403, 484, 25, 8, canDark);
  poly(ctx, [[380, 494], [344, 466], [356, 456], [384, 480]], canCol); // spout
  ell(ctx, 348, 460, 13, 8, canDark, -0.7); // rose head
  ctx.beginPath();
  ctx.arc(432, 504, 17, -1.2, 1.2);
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(403, 480, 21, Math.PI, 0);
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 6;
  ctx.stroke();
  circ(ctx, 403, 505, 9, 'rgba(255,255,255,0.85)');
  flower(ctx, 403, 505, 0.55, '#ef6f8b');

  // fountain (difference: the water is off on the right)
  const ux = 516, uy = 500;
  ell(ctx, ux, uy + 38, 62, 13, 'rgba(30,60,30,0.3)');
  ell(ctx, ux, uy + 26, 58, 17, '#9db8c4');
  ell(ctx, ux, uy + 20, 58, 17, '#c3d8e2');
  ell(ctx, ux, uy + 19, 48, 13, '#7ec8e3');
  rr(ctx, ux - 8, uy - 34, 16, 56, 5, '#a9c2cf');
  ell(ctx, ux, uy - 36, 34, 10, '#c3d8e2');
  ell(ctx, ux, uy - 38, 27, 8, '#7ec8e3');
  rr(ctx, ux - 4, uy - 66, 8, 30, 3, '#a9c2cf');
  circ(ctx, ux, uy - 72, 9, '#c3d8e2');
  if (!has('fountain')) {
    ctx.strokeStyle = 'rgba(150,215,245,0.9)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const dx of [-40, -22, 22, 40]) {
      ctx.beginPath();
      ctx.moveTo(ux, uy - 74);
      ctx.quadraticCurveTo(ux + dx, uy - 78, ux + dx * 1.15, uy - 36);
      ctx.stroke();
    }
    for (const dx of [-52, 52]) {
      ctx.beginPath();
      ctx.moveTo(ux + dx * 0.55, uy - 36);
      ctx.quadraticCurveTo(ux + dx, uy - 30, ux + dx, uy + 16);
      ctx.stroke();
    }
    const drops = rng(31);
    for (let i = 0; i < 22; i++) {
      circ(ctx, ux - 50 + drops() * 100, uy - 30 + drops() * 46, 1.8 + drops() * 1.8, 'rgba(190,232,252,0.9)');
    }
  }
  // a robin on the fountain rim
  ell(ctx, ux - 44, uy + 6, 11, 9, '#7a6a5a', -0.3);
  circ(ctx, ux - 52, uy - 3, 7, '#8a7a68');
  ell(ctx, ux - 50, uy + 3, 6, 7, '#e4572e');
  poly(ctx, [[ux - 58, uy - 4], [ux - 67, uy - 1], [ux - 58, uy + 1]], '#f7b733');
  circ(ctx, ux - 54, uy - 5, 1.8, '#2c2440');
  poly(ctx, [[ux - 34, uy + 10], [ux - 20, uy + 20], [ux - 36, uy + 16]], '#6a5a4c');
}

// --------------------------------------------------- scene 3: night market

function stall(ctx, x, y, w, awningA, awningB, counter, goods) {
  // posts
  line(ctx, x + 8, y + 54, x + 8, y + 218, '#4a3226', 7);
  line(ctx, x + w - 8, y + 54, x + w - 8, y + 218, '#4a3226', 7);
  // striped awning with a scalloped edge
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + (i * (w + 16)) / stripes;
    const sw = (w + 16) / stripes;
    poly(ctx, [[sx, y + 58], [sx + sw * 0.1, y + 6], [sx + sw * 0.9, y + 6], [sx + sw, y + 58]],
      i % 2 === 0 ? awningA : awningB);
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y + 58, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.fill();
  }
  // back curtain
  rr(ctx, x + 12, y + 66, w - 24, 96, 4, 'rgba(38,26,58,0.85)');
  // counter
  rr(ctx, x - 2, y + 162, w + 4, 58, 5, counter);
  rr(ctx, x - 6, y + 154, w + 12, 14, 5, '#8c6a48');
  for (let i = 0; i < 4; i++) line(ctx, x + 18 + i * ((w - 30) / 3), y + 172, x + 18 + i * ((w - 30) / 3), y + 212, 'rgba(40,24,18,0.35)', 3);
  goods(x, y, w);
}

function bowl(ctx, x, y, s, soup, bowlCol = '#f6ead2') {
  ctx.beginPath();
  ctx.arc(x, y, 17 * s, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = bowlCol;
  ctx.fill();
  ell(ctx, x, y, 17 * s, 5.5 * s, soup);
  circ(ctx, x - 6 * s, y - 1 * s, 3 * s, '#7fd1c0');
  circ(ctx, x + 5 * s, y + 1 * s, 2.6 * s, '#e4572e');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  for (const dx of [-7, 5]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 10 * s);
    ctx.bezierCurveTo(x + (dx - 5) * s, y - 20 * s, x + (dx + 5) * s, y - 26 * s, x + dx * s, y - 36 * s);
    ctx.stroke();
  }
}

function jar(ctx, x, y, s, body, lid) {
  rr(ctx, x - 11 * s, y - 26 * s, 22 * s, 28 * s, 7 * s, body);
  rr(ctx, x - 8 * s, y - 33 * s, 16 * s, 8 * s, 3 * s, lid);
  ell(ctx, x - 4 * s, y - 14 * s, 3.4 * s, 8 * s, 'rgba(255,255,255,0.4)');
}

function paintMarket(ctx, alt, t) {
  const has = (id) => alt.has(id);
  // night sky over rooftops
  ctx.fillStyle = grad(ctx, 0, 0, 0, 330, [
    [0, '#171233'], [0.55, '#33204f'], [1, '#5b2a4e'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 360);
  stars(ctx, 2027, 80, 180);
  // moon (difference: crescent vs full)
  const mx = 76, my = 68;
  const halo = ctx.createRadialGradient(mx, my, 6, mx, my, 76);
  halo.addColorStop(0, 'rgba(255,236,180,0.45)');
  halo.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 80, my - 80, 160, 160);
  circ(ctx, mx, my, 27, '#f7e7bd');
  if (!has('moon')) circ(ctx, mx + 15, my - 8, 23, '#241a47');
  else {
    circ(ctx, mx - 8, my + 5, 5, '#e3cd96');
    circ(ctx, mx + 9, my - 9, 4, '#e3cd96');
  }
  cloud(ctx, 470, 56, 0.7, 'rgba(52,36,84,0.8)');
  cloud(ctx, 210, 44, 0.55, 'rgba(52,36,84,0.7)');

  // background buildings with lit windows
  const blocks = [
    { x: -10, w: 130, top: 128, col: '#2c1f4a' },
    { x: 128, w: 150, top: 102, col: '#352357' },
    { x: 286, w: 140, top: 138, col: '#2c1f4a' },
    { x: 434, w: 180, top: 112, col: '#38265c' },
  ];
  const winRng = rng(5150);
  for (const b of blocks) {
    ctx.fillStyle = b.col;
    ctx.fillRect(b.x, b.top, b.w, 300 - b.top);
    poly(ctx, [[b.x - 6, b.top + 4], [b.x + b.w / 2, b.top - 30], [b.x + b.w + 6, b.top + 4]], '#211740');
    for (let wy = b.top + 26; wy < 286; wy += 42) {
      for (let wx = b.x + 18; wx < b.x + b.w - 24; wx += 40) {
        litWindow(ctx, wx, wy, 17, 23, winRng() > 0.42, '#1c1436');
      }
    }
  }

  // strings of festoon bulbs (difference: one bulb is out on the right)
  const strings = [
    { x0: 8, y0: 150, x1: 300, y1: 128, sag: 52, n: 9 },
    { x0: 300, y0: 128, x1: 596, y1: 156, sag: 48, n: 9 },
  ];
  const bulbCols = ['#ffd166', '#ff9e57', '#ef6f8b', '#7fd1c0'];
  let bulbIndex = 0;
  for (const s of strings) {
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1);
    ctx.strokeStyle = '#191233';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < s.n; i++) {
      const u = (i + 0.5) / s.n;
      const x = (1 - u) * (1 - u) * s.x0 + 2 * (1 - u) * u * ((s.x0 + s.x1) / 2) + u * u * s.x1;
      const y = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * (Math.max(s.y0, s.y1) + s.sag) + u * u * s.y1;
      const out = has('bulb') && bulbIndex === 4;
      line(ctx, x, y, x, y + 7, '#191233', 2.2);
      if (out) {
        circ(ctx, x, y + 13, 6, '#4a4460');
      } else {
        const col = bulbCols[bulbIndex % 4];
        const g = ctx.createRadialGradient(x, y + 13, 1, x, y + 13, 20);
        g.addColorStop(0, 'rgba(255,214,130,0.55)');
        g.addColorStop(1, 'rgba(255,214,130,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y + 13, 20, 0, Math.PI * 2);
        ctx.fill();
        circ(ctx, x, y + 13, 6, col);
        circ(ctx, x - 2, y + 11, 2, 'rgba(255,255,255,0.85)');
      }
      bulbIndex++;
    }
  }

  // the big hanging sign (difference: NOODLES in red vs TEA HOUSE in teal)
  line(ctx, 252, 60, 252, 92, '#191233', 3);
  line(ctx, 352, 60, 352, 92, '#191233', 3);
  const signCol = has('sign') ? '#17787a' : '#c0392b';
  rr(ctx, 216, 90, 172, 58, 12, signCol);
  rr(ctx, 224, 98, 156, 42, 9, has('sign') ? '#1f8a8c' : '#d94f4f');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(224, 98, 156, 42, 9);
  ctx.stroke();
  ctx.fillStyle = '#fff6d8';
  ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(has('sign') ? 'TEA HOUSE' : 'NOODLES', 302, 120);
  lantern(ctx, 202, 118, 15, '#ff9e57');
  lantern(ctx, 402, 118, 15, '#ef6f8b');

  // street
  ctx.fillStyle = grad(ctx, 0, 452, 0, 560, [[0, '#3a2a52'], [1, '#211740']]);
  ctx.fillRect(0, 452, SCENE_W, 108);
  const shine = rng(808);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.1 + shine() * 0.3;
    rr(ctx, shine() * SCENE_W, 462 + shine() * 88, 18 + shine() * 44, 3.4, 1.7,
      ['#ffd166', '#ff9e57', '#ef6f8b', '#7fd1c0'][i % 4]);
  }
  ctx.globalAlpha = 1;

  // left stall — skewers (difference: red awning vs blue awning)
  stall(ctx, 30, 236, 182, has('awning') ? '#3a6fd8' : '#d94f4f', '#fdf0d5', '#6b4470', (x, y, w) => {
    // grill with skewers
    rr(ctx, x + 16, y + 128, 96, 28, 5, '#2c2440');
    for (let i = 0; i < 5; i++) {
      const gx = x + 28 + i * 19;
      line(ctx, gx, y + 132, gx + 8, y + 96, '#c9a86a', 2.6);
      for (let j = 0; j < 3; j++) {
        circ(ctx, gx + 3 + j * 2.4, y + 120 - j * 9, 6, ['#e4572e', '#f7b733', '#7fd1c0'][j]);
      }
    }
    jar(ctx, x + 140, y + 152, 1, '#ef6f8b', '#c0392b');
    jar(ctx, x + 164, y + 152, 0.85, '#ffd166', '#b87718');
    lantern(ctx, x + 24, y + 92, 11, '#ffd166');
    lantern(ctx, x + w - 24, y + 92, 11, '#ff9e57');
  });

  // centre stall — the noodle bar, vendor behind the counter
  stall(ctx, 226, 246, 170, '#1f8a8c', '#fdf0d5', '#7d4a3a', (x, y, w) => {
    // vendor (difference: tall chef hat vs red cap)
    const vx = x + w / 2, vy = y + 118;
    rr(ctx, vx - 27, vy + 6, 54, 52, 14, '#fdf0d5'); // jacket
    poly(ctx, [[vx - 27, vy + 14], [vx, vy + 34], [vx + 27, vy + 14], [vx + 27, vy + 58], [vx - 27, vy + 58]], '#e4572e'); // apron
    circ(ctx, vx, vy - 16, 21, '#f2c49b'); // face
    circ(ctx, vx - 7, vy - 18, 2.6, '#2c2440');
    circ(ctx, vx + 7, vy - 18, 2.6, '#2c2440');
    ctx.beginPath();
    ctx.arc(vx, vy - 8, 8, 0.3, Math.PI - 0.3);
    ctx.strokeStyle = '#8c4a3a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ell(ctx, vx - 14, vy - 9, 4.6, 3.2, 'rgba(244,140,110,0.65)');
    ell(ctx, vx + 14, vy - 9, 4.6, 3.2, 'rgba(244,140,110,0.65)');
    if (has('hat')) {
      ctx.beginPath();
      ctx.arc(vx, vy - 32, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#c0392b';
      ctx.fill();
      rr(ctx, vx - 24, vy - 36, 48, 8, 4, '#a93226');
      ell(ctx, vx + 26, vy - 30, 14, 4.6, '#a93226');
    } else {
      rr(ctx, vx - 17, vy - 58, 34, 26, 8, '#ffffff');
      circ(ctx, vx - 13, vy - 58, 12, '#ffffff');
      circ(ctx, vx + 13, vy - 58, 12, '#ffffff');
      circ(ctx, vx, vy - 66, 14, '#ffffff');
      rr(ctx, vx - 19, vy - 38, 38, 9, 3, '#e8e0cc');
    }
    // arms to the big pot
    line(ctx, vx - 24, vy + 22, vx - 52, vy + 44, '#f2c49b', 10);
    line(ctx, vx + 24, vy + 22, vx + 52, vy + 44, '#f2c49b', 10);
    // steaming pot
    rr(ctx, vx - 66, vy + 38, 44, 30, 6, '#5a6a7a');
    ell(ctx, vx - 44, vy + 38, 22, 6, '#8aa2b2');
    ell(ctx, vx - 44, vy + 37, 17, 4.6, '#f2a65a');
    bowl(ctx, vx + 48, vy + 52, 1.05, '#f2a65a');
    bowl(ctx, vx + 12, vy + 56, 0.9, '#d94f4f', '#bfe6ef');
    lantern(ctx, x + 22, y + 92, 11, '#ef6f8b');
    lantern(ctx, x + w - 22, y + 92, 11, '#7fd1c0');
  });
  // stools in front of the noodle bar
  for (const sx2 of [262, 312, 362]) {
    ell(ctx, sx2, 478, 19, 7, '#c0392b');
    line(ctx, sx2 - 12, 482, sx2 - 15, 504, '#4a3226', 5);
    line(ctx, sx2 + 12, 482, sx2 + 15, 504, '#4a3226', 5);
  }

  // right stall — sweets, under a paper umbrella
  stall(ctx, 410, 240, 168, '#9b5fbf', '#fdf0d5', '#4a5a8a', (x, y, w) => {
    // candy jars and lollipops
    jar(ctx, x + 34, y + 150, 1.15, '#ef6f8b', '#c0392b');
    jar(ctx, x + 68, y + 150, 1, '#7fd1c0', '#17787a');
    jar(ctx, x + 100, y + 150, 1.1, '#ffd166', '#b87718');
    for (let i = 0; i < 3; i++) {
      const lx = x + 128 + i * 17;
      line(ctx, lx, y + 150, lx, y + 108, '#fdf0d5', 3);
      circ(ctx, lx, y + 98, 11, ['#ef6f8b', '#5b8def', '#f59e42'][i]);
      ctx.beginPath();
      ctx.arc(lx, y + 98, 6.5, 0.4, 4.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    lantern(ctx, x + 22, y + 92, 11, '#ffd166');
  });
  // paper umbrella over the sweets stall (difference: pink vs teal)
  const umb = has('umbrella') ? '#2fb3a6' : '#ef6f8b';
  line(ctx, 494, 330, 494, 238, '#4a3226', 5);
  ctx.beginPath();
  ctx.moveTo(416, 252);
  ctx.quadraticCurveTo(494, 178, 572, 252);
  ctx.quadraticCurveTo(533, 234, 494, 252);
  ctx.quadraticCurveTo(455, 234, 416, 252);
  ctx.closePath();
  ctx.fillStyle = umb;
  ctx.fill();
  for (const dx of [-52, -26, 0, 26, 52]) {
    ctx.beginPath();
    ctx.moveTo(494, 206);
    ctx.quadraticCurveTo(494 + dx * 0.7, 228, 494 + dx * 1.45, 250);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  circ(ctx, 494, 202, 5, '#ffd166');

  // big lantern on a pole, far right (difference: orange vs purple)
  line(ctx, 578, 452, 578, 196, '#2c2044', 6);
  line(ctx, 578, 196, 540, 196, '#2c2044', 5);
  line(ctx, 540, 196, 540, 214, '#191233', 2.6);
  lantern(ctx, 540, 248, 27, has('lantern') ? '#9b7ede' : '#ff9e57');

  // bicycle in the foreground (difference: gone on the right)
  if (!has('bicycle')) {
    const by = 516;
    ring(ctx, 78, by, 27, '#d9e2ec', 4.4);
    ring(ctx, 168, by, 27, '#d9e2ec', 4.4);
    circ(ctx, 78, by, 4.6, '#8aa2b2');
    circ(ctx, 168, by, 4.6, '#8aa2b2');
    for (const wx of [78, 168]) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        line(ctx, wx, by, wx + Math.cos(a) * 25, by + Math.sin(a) * 25, 'rgba(217,226,236,0.55)', 1.6);
      }
    }
    line(ctx, 78, by, 118, by - 34, '#e4572e', 5.4); // frame
    line(ctx, 118, by - 34, 156, by - 38, '#e4572e', 5.4);
    line(ctx, 156, by - 38, 168, by, '#e4572e', 5.4);
    line(ctx, 118, by - 34, 122, by, '#e4572e', 5);
    line(ctx, 122, by, 168, by, '#e4572e', 5);
    line(ctx, 122, by, 78, by, '#e4572e', 5);
    line(ctx, 112, by - 34, 108, by - 48, '#4a3226', 4.6); // seat post
    ell(ctx, 106, by - 50, 13, 4.6, '#6b4470');
    line(ctx, 156, by - 38, 162, by - 54, '#4a3226', 4.6); // handlebar stem
    ctx.beginPath();
    ctx.arc(166, by - 56, 9, Math.PI * 0.9, Math.PI * 2.1);
    ctx.strokeStyle = '#d9e2ec';
    ctx.lineWidth = 4;
    ctx.stroke();
    // basket with baguettes
    poly(ctx, [[170, by - 44], [202, by - 44], [196, by - 16], [176, by - 16]], '#c9a86a');
    for (let i = 0; i < 3; i++) line(ctx, 176 + i * 8, by - 42, 172 + i * 9, by - 16, 'rgba(120,84,40,0.6)', 2.4);
    ell(ctx, 182, by - 54, 6, 17, '#e8b34b', -0.35);
    ell(ctx, 194, by - 52, 6, 16, '#f2c46b', 0.3);
    circ(ctx, 122, by, 8, '#8aa2b2'); // pedals hub
  }

  // crates, bottom right (difference: three stacked vs two; cat on top)
  const crate = (x, y, s, col) => {
    rr(ctx, x, y, 56 * s, 42 * s, 3, col);
    line(ctx, x, y, x + 56 * s, y + 42 * s, 'rgba(60,40,24,0.55)', 3);
    line(ctx, x + 56 * s, y, x, y + 42 * s, 'rgba(60,40,24,0.55)', 3);
    rr(ctx, x, y, 56 * s, 8 * s, 3, 'rgba(255,240,210,0.25)');
  };
  crate(462, 500, 1, '#8c6a48');
  crate(522, 500, 1, '#7a5a3d');
  if (!has('crates')) crate(492, 456, 1, '#96754e');
  // oranges in the right crate
  for (const [ox, oy] of [[534, 494], [550, 490], [566, 494], [542, 482], [558, 482]]) {
    circ(ctx, ox, oy, 8, '#f59e42');
    ell(ctx, ox + 4, oy - 8, 5, 2.8, '#4c945e', -0.5);
  }
  // difference: the cat sitting on the crates is gone on the right
  if (!has('cat')) cat(ctx, 492, 448, 1.02, '#241a33', '#ffd166');

  // menu board by the noodle bar
  rr(ctx, 404, 452, 44, 62, 4, '#2c2440');
  rr(ctx, 409, 457, 34, 52, 3, '#fdf0d5');
  ctx.fillStyle = '#c0392b';
  ctx.font = '900 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', 426, 472);
  for (let i = 0; i < 3; i++) {
    rr(ctx, 415, 482 + i * 10, 22, 3.4, 1.7, '#8c7a5a');
  }
  line(ctx, 410, 514, 404, 534, '#4a3226', 4);
  line(ctx, 442, 514, 448, 534, '#4a3226', 4);
}

// ---------------------------------------------------------------- registry

export const SCENES = [
  {
    id: 'harbour',
    name: 'Lantern Harbour',
    subtitle: 'Dusk over the fishing boats',
    paint: paintHarbour,
    diffs: [
      { id: 'moon', x: 516, y: 74, r: 44, label: 'The moon changed its phase' },
      { id: 'shooting-star', x: 162, y: 66, r: 42, label: 'The shooting star vanished' },
      { id: 'beam', x: 98, y: 140, r: 40, label: 'The lighthouse beam went out' },
      { id: 'gull', x: 404, y: 102, r: 36, label: 'A seagull flew away' },
      { id: 'lantern', x: 323, y: 282, r: 34, label: 'A quay lantern changed colour' },
      { id: 'window', x: 429, y: 308, r: 32, label: 'A cottage window went dark' },
      { id: 'flag', x: 316, y: 362, r: 34, label: 'The mast pennant is missing' },
      { id: 'sail', x: 330, y: 424, r: 54, label: 'The big sail turned teal' },
      { id: 'buoy', x: 552, y: 468, r: 36, label: 'The buoy turned green' },
      { id: 'cat', x: 478, y: 492, r: 40, label: 'The pier cat slipped away' },
    ],
  },
  {
    id: 'garden',
    name: 'Foxglove Garden',
    subtitle: 'Morning at the cottage',
    paint: paintGarden,
    diffs: [
      { id: 'sun', x: 84, y: 80, r: 52, label: 'The sun put on sunglasses' },
      { id: 'butterfly', x: 448, y: 150, r: 40, label: 'The butterfly turned blue' },
      { id: 'apples', x: 502, y: 252, r: 62, label: 'The apples turned to gold' },
      { id: 'door', x: 221, y: 366, r: 46, label: 'The cottage door turned red' },
      { id: 'flowerbox', x: 306, y: 366, r: 38, label: 'The window-box blooms changed' },
      { id: 'sunflower', x: 356, y: 434, r: 42, label: 'The sunflower closed into a bud' },
      { id: 'mushroom', x: 57, y: 448, r: 38, label: 'The big toadstool vanished' },
      { id: 'cat', x: 128, y: 506, r: 44, label: 'The garden cat turned black' },
      { id: 'can', x: 398, y: 494, r: 48, label: 'The watering can turned purple' },
      { id: 'fountain', x: 516, y: 462, r: 56, label: 'The fountain ran dry' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    subtitle: 'Lanterns, noodles and sweets',
    paint: paintMarket,
    diffs: [
      { id: 'moon', x: 76, y: 68, r: 40, label: 'The moon changed its phase' },
      { id: 'sign', x: 302, y: 119, r: 58, label: 'The big sign changed its name' },
      { id: 'bulb', x: 162, y: 188, r: 34, label: 'A festoon bulb went out' },
      { id: 'awning', x: 121, y: 266, r: 58, label: 'The skewer awning turned blue' },
      { id: 'umbrella', x: 494, y: 228, r: 54, label: 'The paper umbrella turned teal' },
      { id: 'lantern', x: 540, y: 248, r: 44, label: 'The big lantern turned purple' },
      { id: 'hat', x: 311, y: 322, r: 42, label: 'The chef swapped his hat for a cap' },
      { id: 'bicycle', x: 126, y: 496, r: 62, label: 'The bicycle was wheeled away' },
      { id: 'crates', x: 528, y: 480, r: 40, label: 'A crate went missing' },
      { id: 'cat', x: 490, y: 432, r: 36, label: 'The market cat slipped away' },
    ],
  },
];
