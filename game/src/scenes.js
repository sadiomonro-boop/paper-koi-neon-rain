// scenes.js — six hand-built procedural paintings for Paper Koi & Neon Rain.
// Every scene paints through ONE pipeline: paint(ctx, flags). The left panel
// passes all-false flags, the right panel all-true, so the only pixels that
// differ are the planted differences listed in scene.diffs (x, y, radius).

const W = 560;
const H = 420;

// Deterministic pseudo-random stream so both panels (and every screenshot)
// render byte-identical decoration: stars, rain, windows, fireflies.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function stars(ctx, seed, n, ymax = 190) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * ymax, r = 0.7 + rnd() * 1.6;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    ctx.fillStyle = rnd() > 0.8 ? '#ffe9b0' : '#dfe8ff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function lantern(ctx, x, y, r, body, cap = '#7a2d20') {
  glow(ctx, x, y, r * 2.6, 'rgba(255,190,80,0.30)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.86);
  circle(ctx, 0, 0, r, body);
  ctx.strokeStyle = 'rgba(90,30,10,0.55)'; ctx.lineWidth = 1.4;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, r * Math.abs(k)), r, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
  rect(ctx, x - r * 0.42, y - r * 0.98, r * 0.84, 5, cap);
  rect(ctx, x - r * 0.42, y + r * 0.86 - 4, r * 0.84, 5, cap);
  line(ctx, x, y + r * 0.86 + 1, x, y + r * 0.86 + 13, '#e8b34b', 2.4);
  circle(ctx, x, y + r * 0.86 + 16, 3.2, '#e8b34b');
}
function lanternString(ctx, x1, y1, x2, y2, sag, n, colors, seed) {
  const rnd = seeded(seed);
  ctx.strokeStyle = 'rgba(20,16,40,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    lantern(ctx, x, y + 15, 9 + rnd() * 3.5, colors[i % colors.length]);
  }
}
function windows(ctx, x, y, cols, rows, dx, dy, seed, litRatio = 0.62) {
  const rnd = seeded(seed);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = rnd() < litRatio;
    rrect(ctx, x + c * dx, y + r * dy, 15, 20, 2, lit ? (rnd() > 0.4 ? '#ffd98a' : '#ffb35c') : '#232c52');
    if (lit) { ctx.globalAlpha = 0.25; rrect(ctx, x + c * dx - 3, y + r * dy - 3, 21, 26, 4, '#ffcf7a'); ctx.globalAlpha = 1; }
    line(ctx, x + c * dx + 7.5, y + r * dy, x + c * dx + 7.5, y + r * dy + 20, 'rgba(60,40,20,0.6)', 1.4);
  }
}
function koi(ctx, x, y, s, body, patch, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 10.5, -0.12, 0, 7); ctx.fill();
  tri(ctx, -24, 0, -40, -11, -38, 10, body);
  circle(ctx, 7, -3.5, 6.5, patch); circle(ctx, -9, 3.5, 5, patch);
  circle(ctx, 19, -3, 2.1, '#1c1c2e');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(2, 0, 34, 15, -0.12, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}
function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y); ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y); ctx.stroke();
}
function pine(ctx, x, y, s, dark = '#173a34', light = '#1f5246') {
  rect(ctx, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#4a3220');
  tri(ctx, x - 24 * s, y - 10 * s, x + 24 * s, y - 10 * s, x, y - 52 * s, dark);
  tri(ctx, x - 19 * s, y - 34 * s, x + 19 * s, y - 34 * s, x, y - 72 * s, light);
  tri(ctx, x - 13 * s, y - 56 * s, x + 13 * s, y - 56 * s, x, y - 90 * s, dark);
}
function person(ctx, x, y, coat, skin = '#f2c49b') {
  circle(ctx, x, y - 26, 7, skin);
  rrect(ctx, x - 8, y - 20, 16, 26, 6, coat);
  line(ctx, x - 4, y + 6, x - 6, y + 20, '#2a2f4a', 5);
  line(ctx, x + 4, y + 6, x + 7, y + 20, '#2a2f4a', 5);
}
function rainStreaks(ctx, seed, n) {
  const rnd = seeded(seed);
  ctx.strokeStyle = 'rgba(190,215,255,0.35)'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * H;
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
}

/* ---------------- Scene 1 · Lantern Canal ---------------- */
function paintCanal(ctx, f) {
  sky(ctx, '#141b42', '#27306b', '#3a2c5e');
  stars(ctx, 11, 90);
  // moon (diff 0: a bite appears)
  glow(ctx, 472, 58, 74, 'rgba(255,240,190,0.35)');
  circle(ctx, 472, 58, 30, '#f7e8b8');
  circle(ctx, 461, 48, 6, '#e8d49a'); circle(ctx, 482, 70, 4.5, '#e8d49a');
  if (f[0]) circle(ctx, 492, 46, 24, '#1a2150');
  // far rooftops
  ctx.fillStyle = '#1d2450';
  ctx.beginPath(); ctx.moveTo(0, 196);
  for (const [x, y] of [[60, 168], [130, 184], [205, 158], [290, 180], [365, 160], [445, 182], [520, 166], [560, 178]])
    ctx.lineTo(x, y);
  ctx.lineTo(560, 196); ctx.closePath(); ctx.fill();
  // canal water
  const wg = ctx.createLinearGradient(0, 292, 0, H);
  wg.addColorStop(0, '#1d3a63'); wg.addColorStop(1, '#10264a');
  ctx.fillStyle = wg; ctx.fillRect(0, 292, W, H - 292);
  const rnd = seeded(77);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 302 + rnd() * 108, w = 12 + rnd() * 42;
    ctx.globalAlpha = 0.16 + rnd() * 0.3;
    rrect(ctx, x, y, w, 3, 2, rnd() > 0.5 ? '#7fd4ff' : '#ffcf7a');
  }
  ctx.globalAlpha = 1;
  // moon reflection (diff 7: gold turns teal)
  for (let i = 0; i < 6; i++)
    rrect(ctx, 438 + (i % 2) * 16 - i * 2, 312 + i * 16, 52 - i * 5, 4.5, 2,
      f[7] ? 'rgba(63,217,192,0.75)' : 'rgba(247,232,184,0.75)');
  // left inn + right tea house
  rect(ctx, 14, 150, 128, 146, '#33264f');
  tri(ctx, 4, 152, 152, 152, 78, 108, '#1c1738');
  rect(ctx, 418, 158, 130, 138, '#2c2a55');
  tri(ctx, 408, 160, 558, 160, 483, 118, '#191436');
  windows(ctx, 30, 196, 4, 3, 28, 34, 5);
  windows(ctx, 434, 200, 4, 3, 28, 34, 9);
  // lit window that goes dark (diff 6) — drawn over the grid
  rrect(ctx, 66, 252, 15, 20, 2, f[6] ? '#232c52' : '#ffd98a');
  line(ctx, 73.5, 252, 73.5, 272, 'rgba(60,40,20,0.6)', 1.4);
  // hanging sign (diff 3: glyph swaps)
  line(ctx, 168, 128, 168, 148, '#0f0f26', 3);
  rrect(ctx, 146, 148, 44, 56, 5, '#7a2d20');
  rrect(ctx, 151, 153, 34, 46, 4, '#f2dfae');
  if (f[3]) tri(ctx, 168, 162, 182, 188, 154, 188, '#b03a2e');
  else { circle(ctx, 168, 176, 12, '#b03a2e'); circle(ctx, 168, 176, 5.5, '#f2dfae'); }
  // arched bridge
  ctx.strokeStyle = '#5a3d63'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(280, 352, 168, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.strokeStyle = '#8a5f7d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(280, 352, 178, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1.14 + i * 0.072);
    const x = 280 + Math.cos(a) * 178, y = 352 + Math.sin(a) * 178;
    line(ctx, x, y, x, y - 15, '#c9a0b8', 3);
  }
  // figure with umbrella on the bridge (diff 4: umbrella colour)
  person(ctx, 392, 218, '#2e7d8c');
  ctx.fillStyle = f[4] ? '#3fd9c0' : '#ff6b5e';
  ctx.beginPath(); ctx.arc(392, 192, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.6;
  for (const dx of [-22, -11, 0, 11, 22]) line(ctx, 392, 192, 392 + dx * 1.45, 192 - Math.sqrt(34 * 34 - (dx * 1.45) ** 2) * 0.98, 'rgba(0,0,0,0.22)', 1.5);
  line(ctx, 392, 192, 392, 216, '#3a2a1a', 3);
  person(ctx, 196, 196, '#c94f6d');
  person(ctx, 300, 182, '#e8b34b');
  // boat with flag (diff 5: flag vanishes)
  ctx.fillStyle = '#6b4226';
  ctx.beginPath(); ctx.moveTo(196, 322); ctx.lineTo(316, 322); ctx.lineTo(296, 344); ctx.lineTo(216, 344); ctx.closePath(); ctx.fill();
  rect(ctx, 196, 316, 120, 7, '#8a5a33');
  line(ctx, 250, 316, 250, 272, '#4a3220', 4);
  if (!f[5]) tri(ctx, 250, 272, 282, 282, 250, 294, '#ffcf5c');
  lantern(ctx, 222, 300, 11, '#ff8a5c'); lantern(ctx, 292, 300, 11, '#ffd166');
  person(ctx, 268, 306, '#37507a');
  // koi (diff 2: the white koi is gone)
  koi(ctx, 118, 378, 1, '#ff8a5c', '#fff3e0');
  koi(ctx, 452, 392, 0.85, '#f2f2f2', '#ff6b5e', -1);
  if (!f[2]) koi(ctx, 330, 356, 0.95, '#fff6e8', '#e84f3d');
  koi(ctx, 210, 402, 0.7, '#ffd166', '#ff8a5c', -1);
  // lantern strings + hero lantern (diff 1: colour swap)
  lanternString(ctx, 20, 96, 270, 70, 44, 6, ['#ff6b5e', '#ffd166', '#ff8fab', '#3fd9c0'], 31);
  lanternString(ctx, 300, 66, 545, 92, 40, 6, ['#ffd166', '#ff8a5c', '#8be04e', '#ff6b5e'], 47);
  lantern(ctx, 96, 118, 25, f[1] ? '#3fd9c0' : '#ff5a4e');
  lantern(ctx, 500, 138, 19, '#ffd166');
  rainStreaks(ctx, 99, 60);
}

/* ---------------- Scene 2 · Rainy Bakery Row ---------------- */
function paintBakery(ctx, f) {
  sky(ctx, '#2b3358', '#4a4a72', '#6b5a72');
  circle(ctx, 84, 62, 26, '#f2e3c2'); glow(ctx, 84, 62, 66, 'rgba(255,240,200,0.3)');
  // row houses
  const houses = [[8, '#5e4460'], [128, '#6b4a4a'], [248, '#4a5a6b'], [368, '#5e5a44'], [472, '#54486b']];
  houses.forEach(([x, c], i) => {
    rect(ctx, x, 118 + (i % 2) * 12, 112, 196, c);
    tri(ctx, x - 6, 120 + (i % 2) * 12, x + 118, 120 + (i % 2) * 12, x + 56, 76 + (i % 2) * 12, '#2e2a44');
    windows(ctx, x + 16, 140 + (i % 2) * 12, 3, 2, 32, 40, 20 + i);
  });
  // chimney + smoke (diff 0: smoke puffs vanish)
  rect(ctx, 300, 62, 20, 44, '#4a3a3a');
  if (!f[0]) {
    ctx.globalAlpha = 0.75;
    circle(ctx, 312, 48, 11, '#cfd6ea'); circle(ctx, 326, 32, 15, '#dfe5f2'); circle(ctx, 346, 18, 19, '#e8edf8');
    ctx.globalAlpha = 1;
  }
  // bakery shopfront centre
  rect(ctx, 196, 224, 176, 92, '#7a4a3a');
  rrect(ctx, 210, 240, 148, 62, 6, '#ffe9bd');
  glow(ctx, 284, 272, 90, 'rgba(255,200,110,0.35)');
  // cakes in window; diff 1: pink cake becomes blue; diff 2: top cake missing
  const cake = (x, y, c1, c2) => {
    rrect(ctx, x - 17, y, 34, 16, 3, c1); rrect(ctx, x - 13, y - 11, 26, 12, 3, c2);
    circle(ctx, x, y - 15, 4, '#e84f3d');
  };
  cake(238, 282, '#f7c8d8', f[1] ? '#7ab8e8' : '#ff8fab');
  cake(284, 282, '#f2dfae', '#c98a4b');
  cake(330, 282, '#cdeac0', '#8be04e');
  if (!f[2]) cake(284, 252, '#fff3e0', '#ff6b5e');
  // striped awning (diff 3: stripes flip colour)
  for (let i = 0; i < 8; i++)
    rect(ctx, 192 + i * 23, 216, 23, 18, (i % 2 === 0) !== f[3] ? '#c94f6d' : '#f2e3c2');
  // sign
  rrect(ctx, 226, 188, 116, 26, 8, '#33264f');
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText('MOON BAKERY', 284, 207);
  // street + puddles (diff 4: puddle reflection colour)
  rect(ctx, 0, 316, W, H - 316, '#33304e');
  for (let i = 0; i < 7; i++) rrect(ctx, 24 + i * 78, 336 + (i % 3) * 24, 52, 7, 4, 'rgba(150,190,240,0.35)');
  ctx.globalAlpha = 0.8;
  rrect(ctx, 436, 356, 74, 10, 5, f[4] ? 'rgba(255,107,94,0.8)' : 'rgba(127,212,255,0.8)');
  ctx.globalAlpha = 1;
  // cat on the step (diff 5: cat tail / whole cat gone)
  if (!f[5]) {
    ctx.fillStyle = '#2b2b3d';
    ctx.beginPath(); ctx.ellipse(150, 330, 20, 11, 0, 0, 7); ctx.fill();
    circle(ctx, 168, 320, 9.5, '#2b2b3d');
    tri(ctx, 161, 314, 164, 303, 168, 313, '#2b2b3d');
    tri(ctx, 170, 313, 175, 303, 177, 314, '#2b2b3d');
    ctx.strokeStyle = '#2b2b3d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(132, 328); ctx.quadraticCurveTo(118, 312, 128, 300); ctx.stroke();
    circle(ctx, 165, 319, 1.8, '#ffd166'); circle(ctx, 172, 319, 1.8, '#ffd166');
  }
  // bicycle (diff 6: front wheel colour / basket)
  const wheel = (x, c) => { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, 356, 21, 0, 7); ctx.stroke(); circle(ctx, x, 356, 3.5, '#dfe8ff'); };
  wheel(452, '#dfe8ff'); wheel(508, f[6] ? '#ff6b5e' : '#dfe8ff');
  line(ctx, 452, 356, 478, 326, '#3fd9c0', 4); line(ctx, 478, 326, 508, 356, '#3fd9c0', 4);
  line(ctx, 452, 356, 486, 354, '#3fd9c0', 4); line(ctx, 486, 354, 478, 326, '#3fd9c0', 4);
  line(ctx, 470, 322, 488, 322, '#2b2b3d', 5); line(ctx, 504, 322, 514, 318, '#2b2b3d', 4);
  // lamp posts (diff 7: right lamp unlit)
  for (const [x, lit] of [[52, true], [512, !f[7]]]) {
    line(ctx, x, 330, x, 238, '#1c1c30', 5);
    if (lit) glow(ctx, x, 228, 46, 'rgba(255,210,110,0.5)');
    circle(ctx, x, 228, 10, lit ? '#ffd98a' : '#4a5178');
    tri(ctx, x - 14, 220, x + 14, 220, x, 206, '#1c1c30');
  }
  person(ctx, 108, 306, '#c94f6d');
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(108, 278, 26, Math.PI, 0); ctx.closePath(); ctx.fill();
  lanternString(ctx, 30, 150, 530, 138, 34, 8, ['#ffd166', '#ff8fab', '#3fd9c0'], 61);
  rainStreaks(ctx, 123, 110);
}

/* ---------------- Scene 3 · Rooftop Garden ---------------- */
function paintRooftop(ctx, f) {
  sky(ctx, '#7ec8e3', '#bfe6f2', '#f7e8c8');
  circle(ctx, 492, 58, 30, '#ffd94d'); glow(ctx, 492, 58, 80, 'rgba(255,217,77,0.45)');
  // clouds (diff 0: small cloud vanishes)
  const cloud = (x, y, s) => {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    circle(ctx, x, y, 20 * s, 'rgba(255,255,255,0.92)');
    circle(ctx, x + 24 * s, y + 4 * s, 15 * s, 'rgba(255,255,255,0.92)');
    circle(ctx, x - 24 * s, y + 5 * s, 14 * s, 'rgba(255,255,255,0.92)');
  };
  cloud(110, 56, 1); cloud(320, 40, 0.8);
  if (!f[0]) cloud(430, 104, 0.62);
  bird(ctx, 200, 84, 1, '#3a4a6b'); bird(ctx, 238, 66, 0.8, '#3a4a6b');
  if (!f[1]) bird(ctx, 160, 112, 0.9, '#3a4a6b'); // diff 1: bird gone
  // skyline behind
  const rnd = seeded(7);
  for (let i = 0; i < 9; i++) {
    const x = i * 64 - 6, h = 70 + rnd() * 80;
    rect(ctx, x, 300 - h, 56, h, ['#8aa3c2', '#7a93b8', '#99b0cc'][i % 3]);
    windows(ctx, x + 9, 312 - h, 2, Math.floor(h / 34), 24, 32, 40 + i, 0.25);
  }
  // roof deck
  rect(ctx, 0, 300, W, H - 300, '#b0714f');
  for (let i = 0; i < 8; i++) line(ctx, 0, 314 + i * 14, W, 314 + i * 14, 'rgba(90,50,30,0.35)', 2);
  rect(ctx, 0, 292, W, 12, '#8a5a3d');
  // greenhouse (diff 2: roof pane colour)
  rect(ctx, 36, 196, 150, 100, 'rgba(190,235,240,0.75)');
  tri(ctx, 28, 198, 194, 198, 111, 150, f[2] ? 'rgba(255,190,160,0.85)' : 'rgba(160,225,235,0.85)');
  ctx.strokeStyle = '#3f6b5a'; ctx.lineWidth = 4;
  ctx.strokeRect(36, 196, 150, 100);
  line(ctx, 111, 150, 111, 296, '#3f6b5a', 3); line(ctx, 36, 246, 186, 246, '#3f6b5a', 3);
  for (let i = 0; i < 4; i++) { // tomato plants inside
    const x = 58 + i * 36;
    line(ctx, x, 292, x, 238, '#2e7d4f', 4);
    circle(ctx, x - 7, 256, 7, '#3f9e5f'); circle(ctx, x + 8, 246, 7, '#3f9e5f');
    circle(ctx, x, 266, 5.5, '#e84f3d'); circle(ctx, x + 6, 280, 5, '#e84f3d');
  }
  // sunflowers (diff 3: middle head colour)
  const sunflower = (x, y, head) => {
    line(ctx, x, y + 74, x, y, '#2e7d4f', 5);
    circle(ctx, x - 12, y + 40, 9, '#3f9e5f'); circle(ctx, x + 12, y + 54, 9, '#3f9e5f');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 7.5, head);
    }
    circle(ctx, x, y, 11, '#6b4226');
  };
  sunflower(246, 226, '#ffd94d');
  sunflower(300, 208, f[3] ? '#ff8fab' : '#ffd94d');
  sunflower(352, 230, '#ffd94d');
  // pots row (diff 4: one pot colour, diff 5: watering can gone)
  const pot = (x, c, flower) => {
    tri(ctx, x - 17, 352, x + 17, 352, x + 12, 384, c);
    tri(ctx, x - 17, 352, x + 12, 384, x - 12, 384, c);
    circle(ctx, x - 8, 340, 9, '#3f9e5f'); circle(ctx, x + 8, 338, 9, '#2e7d4f'); circle(ctx, x, 330, 10, '#3f9e5f');
    circle(ctx, x, 332, 5, flower); circle(ctx, x - 10, 342, 4, flower); circle(ctx, x + 10, 344, 4, flower);
  };
  pot(66, '#c96f4a', '#ff6b5e'); pot(130, f[4] ? '#3f7d8c' : '#c96f4a', '#ffd166');
  pot(196, '#c96f4a', '#ff8fab'); pot(430, '#c96f4a', '#ff6b5e'); pot(492, '#c96f4a', '#8be04e');
  if (!f[5]) {
    rrect(ctx, 250, 356, 34, 26, 6, '#3fd9c0');
    line(ctx, 284, 362, 306, 348, '#2aa893', 6);
    ctx.strokeStyle = '#2aa893'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(262, 356, 13, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < 5; i++) circle(ctx, 310 + i * 5, 356 + i * 6, 2.2, '#7fd4ff');
  }
  // string lights (diff 6: one bulb dark) + bench + cat (diff 7: cushion colour)
  lanternString(ctx, 16, 128, 548, 118, 46, 9, ['#ffd166', '#ff8fab', '#3fd9c0', '#ff8a5c'], 83);
  if (f[6]) circle(ctx, 282, 158, 10, '#5a6480');
  rect(ctx, 372, 330, 96, 10, '#8a5a3d'); rect(ctx, 372, 306, 96, 8, '#8a5a3d');
  line(ctx, 380, 340, 380, 366, '#6b4226', 6); line(ctx, 460, 340, 460, 366, '#6b4226', 6);
  rrect(ctx, 392, 316, 34, 15, 5, f[7] ? '#3fd9c0' : '#ff6b5e');
  ctx.fillStyle = '#e8a34b';
  ctx.beginPath(); ctx.ellipse(444, 322, 17, 8.5, 0, 0, 7); ctx.fill();
  circle(ctx, 459, 315, 8, '#e8a34b');
  tri(ctx, 453, 310, 455, 301, 459, 309, '#e8a34b'); tri(ctx, 461, 309, 465, 301, 467, 310, '#e8a34b');
  // butterfly (diff 8: wings swap)
  const bx = 478, by = 196;
  ctx.fillStyle = f[8] ? '#7ab8e8' : '#c98ae8';
  ctx.beginPath(); ctx.ellipse(bx - 11, by, 12, 8, -0.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bx + 11, by, 12, 8, 0.6, 0, 7); ctx.fill();
  line(ctx, bx, by - 8, bx, by + 9, '#2b2b3d', 4);
}

/* ---------------- Scene 4 · Harbor at Dawn ---------------- */
function paintHarbor(ctx, f) {
  sky(ctx, '#f2a56b', '#f7c98a', '#fbe3b8');
  circle(ctx, 150, 196, 40, '#fff0c8'); glow(ctx, 150, 196, 110, 'rgba(255,220,150,0.55)');
  cloudBand(ctx, 90, 70); cloudBand(ctx, 380, 52); cloudBand(ctx, 238, 118); cloudBand(ctx, 500, 96);
  // distant headland silhouettes on the horizon
  ctx.fillStyle = 'rgba(122,74,94,0.55)';
  ctx.beginPath(); ctx.moveTo(0, 238); ctx.quadraticCurveTo(90, 196, 210, 232);
  ctx.quadraticCurveTo(300, 252, 420, 236); ctx.lineTo(420, 238); ctx.closePath(); ctx.fill();
  function cloudBand(x, y) {
    ctx.fillStyle = 'rgba(255,240,225,0.85)';
    circle(ctx, x, y, 22, 'rgba(255,240,225,0.85)');
    circle(ctx, x + 30, y + 5, 16, 'rgba(255,240,225,0.85)');
    circle(ctx, x - 30, y + 6, 15, 'rgba(255,240,225,0.85)');
  }
  bird(ctx, 300, 74, 1.1, '#5a4a5e'); bird(ctx, 346, 96, 0.9, '#5a4a5e'); bird(ctx, 258, 102, 0.8, '#5a4a5e');
  if (!f[0]) bird(ctx, 420, 128, 1, '#5a4a5e'); // diff 0: gull gone
  // sea
  const sg = ctx.createLinearGradient(0, 238, 0, H);
  sg.addColorStop(0, '#3f8cae'); sg.addColorStop(1, '#1f5a7d');
  ctx.fillStyle = sg; ctx.fillRect(0, 238, W, H - 238);
  const rnd = seeded(19);
  for (let i = 0; i < 52; i++) {
    ctx.globalAlpha = 0.2 + rnd() * 0.35;
    rrect(ctx, rnd() * W, 248 + rnd() * 156, 14 + rnd() * 44, 3.5, 2, rnd() > 0.45 ? '#ffe9b0' : '#bfe6f2');
  }
  ctx.globalAlpha = 1;
  // lighthouse on rocks (diff 1: stripe colour, diff 2: lamp lit/unlit)
  ctx.fillStyle = '#5a5a6e';
  ctx.beginPath(); ctx.moveTo(428, 330); ctx.lineTo(560, 330); ctx.lineTo(560, 420); ctx.lineTo(470, 420); ctx.closePath(); ctx.fill();
  circle(ctx, 470, 352, 26, '#6b6b82'); circle(ctx, 528, 378, 32, '#4f4f63');
  tri(ctx, 488, 318, 526, 318, 518, 168, '#f2f2f2');
  tri(ctx, 488, 318, 507, 318, 507, 168, '#e4e4ee');
  rect(ctx, 493, 262, 28, 22, f[1] ? '#3f7d8c' : '#e84f3d');
  rect(ctx, 497, 214, 21, 20, f[1] ? '#3f7d8c' : '#e84f3d');
  rect(ctx, 496, 140, 24, 28, '#2b2b3d');
  circle(ctx, 508, 154, 8.5, f[2] ? '#5a6480' : '#ffe98a');
  if (!f[2]) glow(ctx, 508, 154, 52, 'rgba(255,233,138,0.6)');
  tri(ctx, 490, 142, 526, 142, 508, 116, '#e84f3d');
  rrect(ctx, 500, 292, 15, 26, 6, '#4a3220');
  // sailboats (diff 3: sail colour, diff 4: small boat flag)
  const boat = (x, y, s, hull, sail, flag) => {
    ctx.fillStyle = hull;
    ctx.beginPath(); ctx.moveTo(x - 44 * s, y); ctx.lineTo(x + 44 * s, y);
    ctx.lineTo(x + 30 * s, y + 17 * s); ctx.lineTo(x - 30 * s, y + 17 * s); ctx.closePath(); ctx.fill();
    line(ctx, x, y, x, y - 74 * s, '#4a3220', 4 * s);
    tri(ctx, x + 4 * s, y - 70 * s, x + 4 * s, y - 8 * s, x + 38 * s, y - 8 * s, sail);
    tri(ctx, x - 4 * s, y - 62 * s, x - 4 * s, y - 8 * s, x - 30 * s, y - 8 * s, '#ffffff');
    if (flag) tri(ctx, x, y - 74 * s, x + 20 * s, y - 68 * s, x, y - 61 * s, '#ffd166');
  };
  boat(150, 300, 1, '#8a4a3a', f[3] ? '#7ab8e8' : '#ff8fab', true);
  boat(330, 330, 0.78, '#37507a', '#fff3e0', !f[4]);
  boat(66, 356, 0.6, '#2e7d6b', '#ffd166', true);
  // buoy (diff 5: buoy colour)
  tri(ctx, 248, 384, 276, 384, 262, 344, f[5] ? '#ffd166' : '#e84f3d');
  rect(ctx, 254, 362, 16, 8, '#ffffff'); circle(ctx, 262, 340, 5, '#ffe98a');
  // dock, crates, barrels (diff 6: crate stack loses one, diff 7: barrel colour)
  rect(ctx, 0, 368, 210, 14, '#7a5636');
  for (let i = 0; i < 6; i++) line(ctx, 16 + i * 36, 382, 16 + i * 36, 406, '#5e4226', 7);
  const crate = (x, y) => {
    rect(ctx, x, y, 36, 36, '#c99a5e');
    ctx.strokeStyle = '#8a6535'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, 32, 32);
    line(ctx, x + 2, y + 2, x + 34, y + 34, '#8a6535', 2.4);
  };
  crate(28, 332); crate(66, 332);
  if (!f[6]) crate(47, 296);
  const barrel = (x, c) => {
    rrect(ctx, x, 330, 28, 40, 8, c);
    line(ctx, x, 342, x + 28, 342, 'rgba(0,0,0,0.3)', 3);
    line(ctx, x, 358, x + 28, 358, 'rgba(0,0,0,0.3)', 3);
  };
  barrel(120, '#8a5a33'); barrel(152, f[7] ? '#3f7d8c' : '#8a5a33');
  // fisherman + fish (diff 8: fish gone)
  person(ctx, 196, 330, '#e8b34b');
  line(ctx, 202, 316, 248, 292, '#4a3220', 3);
  line(ctx, 248, 292, 248, 336, 'rgba(255,255,255,0.7)', 1.4);
  if (!f[8]) { koi(ctx, 248, 344, 0.55, '#bfe6f2', '#3f8cae'); }
}

/* ---------------- Scene 5 · Observatory Hill ---------------- */
function paintObservatory(ctx, f) {
  sky(ctx, '#0d1433', '#1d2757', '#33255e');
  stars(ctx, 23, 150, 300);
  // milky way band
  const rnd = seeded(55);
  for (let i = 0; i < 90; i++) {
    const t = rnd(), x = 60 + t * 440 + (rnd() - 0.5) * 54, y = 210 - t * 180 + (rnd() - 0.5) * 40;
    ctx.globalAlpha = 0.14 + rnd() * 0.4; circle(ctx, x, y, 1 + rnd() * 2.4, '#cdd8ff');
  }
  ctx.globalAlpha = 1;
  // comet (diff 0: comet gone)
  if (!f[0]) {
    const cg = ctx.createLinearGradient(96, 66, 196, 118);
    cg.addColorStop(0, 'rgba(160,230,255,0.95)'); cg.addColorStop(1, 'rgba(160,230,255,0)');
    ctx.strokeStyle = cg; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(96, 66); ctx.lineTo(196, 118); ctx.stroke();
    circle(ctx, 92, 64, 7, '#eafcff'); glow(ctx, 92, 64, 34, 'rgba(160,230,255,0.6)');
  }
  // planet (diff 1: ring vanishes)
  circle(ctx, 478, 74, 21, '#e8a34b'); circle(ctx, 470, 66, 6, '#d18a35'); circle(ctx, 486, 82, 4.5, '#d18a35');
  if (!f[1]) {
    ctx.strokeStyle = '#f2dfae'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(478, 74, 38, 11, -0.32, 0, 7); ctx.stroke();
  }
  // hills
  ctx.fillStyle = '#1c2b4a';
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(180, 238, 380, 292);
  ctx.quadraticCurveTo(480, 318, 560, 296); ctx.lineTo(560, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#16233d';
  ctx.beginPath(); ctx.moveTo(0, 348); ctx.quadraticCurveTo(240, 306, 560, 352);
  ctx.lineTo(560, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
  // observatory dome (diff 2: slit open/closed, diff 3: door light)
  rect(ctx, 330, 252, 132, 84, '#3a4066');
  ctx.fillStyle = '#c8d2ea';
  ctx.beginPath(); ctx.arc(396, 252, 66, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,100,140,0.6)'; ctx.lineWidth = 2.4;
  for (const a of [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45])
    line(ctx, 396, 252, 396 + Math.cos(Math.PI + a) * 66, 252 + Math.sin(Math.PI + a) * 66, 'rgba(90,100,140,0.5)', 2);
  if (f[2]) { ctx.fillStyle = '#141b38'; ctx.beginPath(); ctx.moveTo(396, 252); ctx.lineTo(372, 196); ctx.lineTo(396, 186); ctx.closePath(); ctx.fill(); }
  else line(ctx, 396, 188, 396, 252, '#8a96bc', 5);
  rrect(ctx, 382, 292, 28, 44, 10, '#232a4a');
  circle(ctx, 396, 282, 6, f[3] ? '#4a5178' : '#ffd98a');
  if (!f[3]) glow(ctx, 396, 282, 30, 'rgba(255,217,138,0.55)');
  windows(ctx, 344, 272, 1, 2, 0, 34, 71, 0.9); windows(ctx, 432, 272, 1, 2, 0, 34, 72, 0.9);
  // telescope on tripod (diff 4: tube colour)
  ctx.save(); ctx.translate(196, 300); ctx.rotate(-0.62);
  rrect(ctx, -52, -11, 104, 22, 9, f[4] ? '#c94f6d' : '#d8b25c');
  rrect(ctx, 40, -14, 20, 28, 6, '#8a96bc'); rrect(ctx, -64, -7, 14, 14, 4, '#5a6480');
  ctx.restore();
  line(ctx, 196, 306, 168, 356, '#8a96bc', 5); line(ctx, 196, 306, 224, 356, '#8a96bc', 5);
  line(ctx, 196, 306, 196, 358, '#6b759c', 5);
  person(ctx, 150, 330, '#3fd9c0');
  // tents (diff 5: tent colour, diff 6: campfire flame size/colour)
  const tent = (x, y, c) => {
    tri(ctx, x - 42, y, x + 42, y, x, y - 52, c);
    tri(ctx, x - 15, y, x + 15, y, x, y - 34, '#1c1c30');
    line(ctx, x, y - 52, x, y - 64, '#c8d2ea', 3);
    tri(ctx, x, y - 64, x + 16, y - 59, x, y - 54, '#ff6b5e');
  };
  tent(84, 384, f[5] ? '#3f7d8c' : '#e8843d');
  tent(492, 396, '#7a5aa8');
  // campfire
  line(ctx, 252, 388, 286, 376, '#6b4226', 6); line(ctx, 286, 388, 252, 376, '#8a5a33', 6);
  glow(ctx, 269, 366, 44, 'rgba(255,160,70,0.5)');
  tri(ctx, 254, 380, 284, 380, 269, f[6] ? 352 : 336, '#ff8a3d');
  tri(ctx, 261, 380, 277, 380, 269, f[6] ? 362 : 350, '#ffd94d');
  // pines + fireflies (diff 7: extra pine gone, diff 8: firefly cluster colour)
  pine(ctx, 36, 330, 1); pine(ctx, 300, 322, 0.85);
  if (!f[7]) pine(ctx, 540, 344, 1.05);
  pine(ctx, 128, 318, 0.7);
  const fr = seeded(88);
  for (let i = 0; i < 26; i++) {
    const x = 20 + fr() * 520, y = 300 + fr() * 100;
    glow(ctx, x, y, 9, f[8] && x > 380 ? 'rgba(127,212,255,0.8)' : 'rgba(220,255,150,0.7)');
    circle(ctx, x, y, 1.9, '#f4ffb8');
  }
  // moon sliver (diff 9: sliver flips)
  circle(ctx, 286, 58, 17, '#f7e8b8');
  circle(ctx, f[9] ? 276 : 296, 52, 15, '#141c44');
}

/* ---------------- Scene 6 · Tram Street Festival ---------------- */
function paintTram(ctx, f) {
  sky(ctx, '#2a2a5e', '#5e3a6e', '#a85a6e');
  stars(ctx, 37, 50, 130);
  circle(ctx, 64, 52, 22, '#f7e8b8'); glow(ctx, 64, 52, 58, 'rgba(255,240,190,0.4)');
  // clock tower (diff 0: clock hands move)
  rect(ctx, 462, 92, 56, 220, '#4a3a63');
  tri(ctx, 454, 94, 526, 94, 490, 44, '#2e2450');
  circle(ctx, 490, 128, 21, '#f2e3c2');
  ctx.strokeStyle = '#2b2b3d'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(490, 128); ctx.lineTo(490, 114); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(490, 128);
  ctx.lineTo(f[0] ? 476 : 503, f[0] ? 138 : 134); ctx.stroke();
  windows(ctx, 476, 176, 1, 3, 0, 40, 91, 0.85);
  // buildings
  const blocks = [[6, '#5e4468'], [116, '#6e4a52'], [226, '#4a5570'], [336, '#63506b']];
  blocks.forEach(([x, c], i) => {
    rect(ctx, x, 128 + (i % 2) * 14, 104, 190, c);
    windows(ctx, x + 14, 148 + (i % 2) * 14, 3, 3, 30, 42, 100 + i);
  });
  // bunting (diff 1: a pennant row colour shifts)
  const bunting = (y, sag, colors, seed) => {
    ctx.strokeStyle = 'rgba(20,16,40,0.75)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-6, y); ctx.quadraticCurveTo(280, y + sag, 566, y - 8); ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16;
      const x = -6 + t * 572;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag) + t * t * (y - 8);
      tri(ctx, x - 11, yy, x + 11, yy + 1, x, yy + 24, colors[i % colors.length]);
    }
    void seed;
  };
  bunting(104, 52, ['#ff6b5e', '#ffd166', '#3fd9c0', '#ff8fab'], 1);
  bunting(150, 44, f[1] ? ['#7ab8e8', '#c98ae8', '#8be04e', '#ffd166'] : ['#ffd166', '#3fd9c0', '#ff6b5e', '#8be04e'], 2);
  // street + tracks
  rect(ctx, 0, 318, W, H - 318, '#33304e');
  line(ctx, 0, 382, W, 382, '#8a96bc', 4); line(ctx, 0, 398, W, 398, '#8a96bc', 4);
  for (let i = 0; i < 14; i++) rect(ctx, 8 + i * 40, 384, 22, 12, '#4a3a30');
  // tram (diff 2: body colour, diff 3: headlight, diff 4: roof sign glyph)
  rrect(ctx, 128, 238, 264, 104, 16, f[2] ? '#3f7d8c' : '#c94f4f');
  rrect(ctx, 128, 238, 264, 26, 12, '#f2e3c2');
  for (let i = 0; i < 5; i++) {
    rrect(ctx, 142 + i * 50, 272, 38, 40, 5, '#ffe9bd');
    if (i % 2 === 0) { circle(ctx, 161 + i * 50, 292, 8, '#8a5a4a'); rrect(ctx, 152 + i * 50, 300, 18, 12, 4, ['#37507a', '#2e7d6b', '#7a5aa8'][i / 2]); }
  }
  rrect(ctx, 218, 206, 84, 30, 8, '#33264f');
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 19px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(f[4] ? '★ 12' : '♥ 12', 260, 228);
  line(ctx, 230, 238, 262, 196, '#1c1c30', 4); line(ctx, 262, 196, 294, 238, '#1c1c30', 4);
  circle(ctx, 404, 322, 11, f[3] ? '#5a6480' : '#ffe98a');
  if (!f[3]) glow(ctx, 404, 322, 40, 'rgba(255,233,138,0.65)');
  circle(ctx, 176, 352, 17, '#1c1c30'); circle(ctx, 176, 352, 7, '#8a96bc');
  circle(ctx, 344, 352, 17, '#1c1c30'); circle(ctx, 344, 352, 7, '#8a96bc');
  rect(ctx, 128, 330, 264, 10, '#7a2d20');
  // market stalls (diff 5: left canopy stripes, diff 6: right stall lantern gone)
  const stall = (x, c1, c2) => {
    rect(ctx, x, 300, 92, 44, '#7a5636');
    for (let i = 0; i < 5; i++) rect(ctx, x - 6 + i * 21, 272, 21, 20, i % 2 ? c1 : c2);
    tri(ctx, x - 6, 272, x + 98, 272, x + 46, 248, c1);
    for (let i = 0; i < 6; i++) circle(ctx, x + 12 + i * 14, 314 + (i % 2) * 12, 6.5,
      ['#ff6b5e', '#ffd166', '#8be04e', '#ff8fab'][i % 4]);
  };
  stall(14, f[5] ? '#3fd9c0' : '#c94f6d', '#f2e3c2');
  stall(452, '#37507a', '#f2e3c2');
  if (!f[6]) lantern(ctx, 498, 232, 15, '#ff8a5c');
  // balloons (diff 7: one balloon colour, diff 8: balloon bunch loses one)
  const balloon = (x, y, c) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 15, 19, 0, 0, 7); ctx.fill();
    circle(ctx, x - 5, y - 7, 4.5, 'rgba(255,255,255,0.55)');
    ctx.strokeStyle = 'rgba(240,240,255,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y + 19); ctx.quadraticCurveTo(x + 5, y + 42, x - 2, y + 62); ctx.stroke();
  };
  balloon(84, 196, f[7] ? '#8be04e' : '#ff6b5e');
  balloon(116, 178, '#ffd166');
  if (!f[8]) balloon(100, 160, '#3fd9c0');
  person(ctx, 100, 300, '#7a5aa8');
  // confetti + crowd (diff 9: confetti burst colour / extra hat)
  const rnd = seeded(141);
  for (let i = 0; i < 70; i++) {
    ctx.save(); ctx.translate(rnd() * W, 120 + rnd() * 220); ctx.rotate(rnd() * 3);
    rect(ctx, -3, -1.5, 6, 3, ['#ff6b5e', '#ffd166', '#3fd9c0', '#ff8fab', '#7ab8e8'][i % 5]);
    ctx.restore();
  }
  person(ctx, 428, 316, '#2e7d6b');
  if (!f[9]) { rect(ctx, 416, 282, 24, 6, '#ffd166'); rect(ctx, 421, 268, 14, 15, '#ffd166'); }
  person(ctx, 44, 368, '#c94f6d');
}

const SCENES = [
  {
    name: 'Lantern Canal', time: 100, paint: paintCanal,
    blurb: 'Paper koi drift under the festival lanterns.',
    diffs: [
      { x: 472, y: 58, r: 38, label: 'the moon takes a bite' },
      { x: 96, y: 118, r: 34, label: 'the big lantern changes colour' },
      { x: 330, y: 356, r: 38, label: 'a white koi slips away' },
      { x: 168, y: 176, r: 34, label: 'the inn sign glyph swaps' },
      { x: 392, y: 200, r: 40, label: 'the umbrella changes colour' },
      { x: 264, y: 282, r: 34, label: 'the boat flag vanishes' },
      { x: 73, y: 262, r: 26, label: 'a lit window goes dark' },
      { x: 452, y: 356, r: 40, label: 'the moon reflection turns teal' },
    ],
  },
  {
    name: 'Rainy Bakery Row', time: 105, paint: paintBakery,
    blurb: 'Warm cakes, wet streets, one unbothered cat.',
    diffs: [
      { x: 322, y: 34, r: 40, label: 'the chimney smoke clears' },
      { x: 238, y: 272, r: 30, label: 'the pink cake turns blue' },
      { x: 284, y: 246, r: 30, label: 'the top cake is gone' },
      { x: 284, y: 225, r: 44, label: 'the awning stripes flip' },
      { x: 472, y: 360, r: 42, label: 'the puddle glows coral' },
      { x: 152, y: 318, r: 36, label: 'the cat has wandered off' },
      { x: 508, y: 356, r: 32, label: 'a bicycle wheel turns red' },
      { x: 512, y: 228, r: 32, label: 'the street lamp goes out' },
    ],
  },
  {
    name: 'Rooftop Garden', time: 110, paint: paintRooftop,
    blurb: 'Sunflowers above the city, tea on the bench.',
    diffs: [
      { x: 430, y: 104, r: 42, label: 'a small cloud drifts away' },
      { x: 160, y: 112, r: 30, label: 'a bird is missing' },
      { x: 111, y: 176, r: 46, label: 'the greenhouse roof warms' },
      { x: 300, y: 208, r: 36, label: 'a sunflower blushes pink' },
      { x: 130, y: 356, r: 34, label: 'a flower pot changes colour' },
      { x: 276, y: 364, r: 40, label: 'the watering can is gone' },
      { x: 282, y: 158, r: 28, label: 'a string bulb goes dark' },
      { x: 409, y: 323, r: 30, label: 'the bench cushion swaps' },
      { x: 478, y: 196, r: 32, label: 'the butterfly wings change' },
    ],
  },
  {
    name: 'Harbor at Dawn', time: 115, paint: paintHarbor,
    blurb: 'First light, gulls, and boats heading out.',
    diffs: [
      { x: 420, y: 128, r: 30, label: 'a gull is missing' },
      { x: 507, y: 242, r: 40, label: 'the lighthouse stripes change' },
      { x: 508, y: 154, r: 30, label: 'the lighthouse lamp goes out' },
      { x: 168, y: 262, r: 44, label: 'the big sail turns blue' },
      { x: 338, y: 282, r: 32, label: 'a boat flag vanishes' },
      { x: 262, y: 364, r: 34, label: 'the buoy turns yellow' },
      { x: 65, y: 312, r: 36, label: 'a crate is missing' },
      { x: 166, y: 350, r: 32, label: 'a barrel changes colour' },
      { x: 248, y: 344, r: 34, label: 'the fish got away' },
    ],
  },
  {
    name: 'Observatory Hill', time: 120, paint: paintObservatory,
    blurb: 'Comets, campfires, and a very patient telescope.',
    diffs: [
      { x: 130, y: 90, r: 52, label: 'the comet has passed' },
      { x: 478, y: 74, r: 44, label: 'the planet loses its ring' },
      { x: 388, y: 218, r: 40, label: 'the dome slit opens' },
      { x: 396, y: 282, r: 28, label: 'the door light goes out' },
      { x: 196, y: 288, r: 52, label: 'the telescope turns pink' },
      { x: 84, y: 356, r: 48, label: 'the tent changes colour' },
      { x: 269, y: 362, r: 36, label: 'the campfire shrinks' },
      { x: 540, y: 300, r: 46, label: 'a pine tree is missing' },
      { x: 470, y: 350, r: 52, label: 'the fireflies glow blue' },
      { x: 286, y: 58, r: 32, label: 'the moon sliver flips' },
    ],
  },
  {
    name: 'Tram Street Festival', time: 125, paint: paintTram,
    blurb: 'Bunting, balloons, and the number 12 tram.',
    diffs: [
      { x: 490, y: 128, r: 34, label: 'the clock hands move' },
      { x: 280, y: 182, r: 58, label: 'the bunting palette shifts' },
      { x: 260, y: 292, r: 66, label: 'the tram changes colour' },
      { x: 404, y: 322, r: 30, label: 'the headlight goes out' },
      { x: 260, y: 221, r: 40, label: 'the route sign glyph swaps' },
      { x: 60, y: 280, r: 48, label: 'the stall canopy changes' },
      { x: 498, y: 232, r: 32, label: 'the stall lantern is gone' },
      { x: 84, y: 196, r: 34, label: 'a balloon turns green' },
      { x: 100, y: 160, r: 34, label: 'a balloon floats away' },
      { x: 428, y: 282, r: 32, label: 'the party hat vanishes' },
    ],
  },
];
