// game.js — Paper Koi & Neon Rain: twin-panel spot-the-difference hunt.
// Left canvas paints the scene with no flags, right canvas with every flag
// set; found differences get gold rings mirrored on BOTH panels.

// Classic scripts (scenes.js, audio.js, then this file) so the game also
// plays straight from file:// with no server and no network.

const $ = (id) => document.getElementById(id);
const canvases = [$('panel-left'), $('panel-right')];
const contexts = canvases.map((c) => c.getContext('2d'));
const params = new URLSearchParams(location.search);
const DEMO = params.get('demo');

const state = {
  scene: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  clicks: 0,
  misses: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  timeTotal: 0,
  playing: false,
  finished: new Set(),
  hint: null,        // {x, y, until} quadrant pulse
  marks: [],         // fading red X marks {panel, x, y, at}
  floaters: [],      // rising "+150" score text {panel, x, y, at, text}
  cursor: { panel: 0, x: W / 2, y: H / 2, visible: false },
  toastTimer: 0,
};

function scene() { return SCENES[state.scene]; }
function remain() { return scene().diffs.length - state.found.size; }

function loadScene(index, keepScore = true) {
  state.scene = (index + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.clicks = 0;
  state.misses = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.hint = null;
  state.marks = [];
  state.floaters = [];
  state.timeTotal = scene().time;
  state.timeLeft = scene().time;
  state.playing = true;
  if (!keepScore) state.score = 0;
  $('complete-card').hidden = true;
  buildSceneSelect();
  updateHud();
}

function buildSceneSelect() {
  const nav = $('scene-select');
  nav.innerHTML = '';
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${i + 1}. ${s.name} · ${s.diffs.length}`;
    if (i === state.scene) b.classList.add('active');
    if (state.finished.has(i)) { b.classList.add('done'); b.textContent += ' ✓'; }
    b.title = s.blurb;
    b.addEventListener('click', () => { playClick(); loadScene(i); toast(s.blurb); });
    nav.appendChild(b);
  });
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const total = scene().diffs.length;
  $('counter-main').textContent = `${state.found.size} of ${total} found`;
  $('counter-sub').textContent = remain() === 1 ? '1 remains' : `${remain()} remain`;
  $('scene-chip').textContent = `Scene ${state.scene + 1} · ${scene().name}`;
  $('score').textContent = state.score.toLocaleString('en-US');
  $('streak').textContent = `×${state.streak}`;
  $('accuracy').textContent = state.clicks === 0
    ? '—' : `${Math.round(((state.clicks - state.misses) / state.clicks) * 100)}%`;
  $('hints-left').textContent = state.hintsLeft;
  $('hint-btn').disabled = state.hintsLeft <= 0 || !state.playing;
  const bar = $('timer-bar');
  bar.style.width = `${Math.max(0, (state.timeLeft / state.timeTotal) * 100)}%`;
  bar.classList.toggle('low', state.timeLeft <= 20);
  $('timer-text').textContent = fmtTime(state.timeLeft);
}

function toast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// --- core guess -------------------------------------------------------------
function guess(panel, x, y) {
  if (!state.playing) return false;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < Math.max(d.r, 30) && dist < bestDist) { best = i; bestDist = dist; }
  });
  state.clicks++;
  if (best >= 0) {
    state.found.add(best);
    state.foundAt.set(best, performance.now());
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.floaters.push({ panel, x: diffs[best].x, y: diffs[best].y - 26, at: performance.now(), text: `+${gained}` });
    playFind(state.streak);
    if (remain() === 0) completeScene();
    else toast(`Found: ${diffs[best].label}. ${remain()} to go!`, 1800);
    updateHud();
    return true;
  }
  // already-found ring? be kind, no penalty
  const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(d.x - x, d.y - y) < Math.max(d.r, 30));
  if (already) { state.clicks--; toast('Already found that one.', 1200); return false; }
  state.misses++;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.marks.push({ panel, x, y, at: performance.now() });
  playMiss();
  const wrap = canvases[panel].parentElement;
  wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
  toast('Not there — minus 5 seconds.', 1400);
  if (state.timeLeft <= 0) timeUp();
  updateHud();
  return false;
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const open = scene().diffs.map((d, i) => [d, i]).filter(([, i]) => !state.found.has(i));
  if (!open.length) return;
  const [d] = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 40);
  // pulse the quadrant only — never pinpoint the difference
  state.hint = {
    x: d.x < W / 2 ? 0 : W / 2,
    y: d.y < H / 2 ? 0 : H / 2,
    until: performance.now() + 2600,
  };
  playHint();
  toast('A hint glimmers in one quadrant…', 2000);
  updateHud();
}

function starsEarned() {
  const acc = state.clicks === 0 ? 1 : (state.clicks - state.misses) / state.clicks;
  let stars = 1;
  if (acc >= 0.75 && state.hintsUsed <= 2) stars++;
  if (acc >= 0.9 && state.hintsUsed === 0 && state.timeLeft > state.timeTotal * 0.25) stars++;
  return stars;
}

function completeScene() {
  state.playing = false;
  state.finished.add(state.scene);
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  const stars = starsEarned();
  $('complete-title').textContent = `${scene().name} complete!`;
  $('complete-stars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  const acc = state.clicks === 0 ? 100 : Math.round(((state.clicks - state.misses) / state.clicks) * 100);
  $('complete-stats').innerHTML =
    `All ${scene().diffs.length} differences found<br>` +
    `Time left ${fmtTime(state.timeLeft)} · Accuracy ${acc}% · Best streak ×${state.bestStreak}<br>` +
    `Time bonus +${bonus} · Score ${state.score.toLocaleString('en-US')}`;
  $('next-btn').textContent = state.scene === SCENES.length - 1 ? 'Play again ↺' : 'Next scene →';
  $('complete-card').hidden = false;
  playFanfare();
  buildSceneSelect();
  updateHud();
}

function timeUp() {
  if (!state.playing) return;
  state.playing = false;
  playTimeUp();
  $('complete-title').textContent = 'The lanterns dimmed…';
  $('complete-stars').textContent = '☆☆☆';
  $('complete-stats').innerHTML =
    `You found ${state.found.size} of ${scene().diffs.length} in ${scene().name}.<br>` +
    `${remain()} still hide in the rain. Score ${state.score.toLocaleString('en-US')}`;
  $('next-btn').textContent = 'Try this scene again ↺';
  $('complete-card').hidden = false;
  updateHud();
}

// --- drawing ----------------------------------------------------------------
function drawRing(ctx, d, now, foundAt) {
  const age = Math.min(1, (now - foundAt) / 380);
  const pop = 1 + Math.sin(age * Math.PI) * 0.45 * (1 - age);
  const r = Math.max(d.r * 0.82, 24) * pop;
  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffd94d';
  ctx.shadowColor = 'rgba(255,190,40,0.95)';
  ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(d.x, d.y, r - 4.5, 0, 7); ctx.stroke();
  // little check badge at the ring's shoulder
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.fillStyle = '#2e9e5b';
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 4.5, by + 0.5); ctx.lineTo(bx - 1.2, by + 4); ctx.lineTo(bx + 5, by - 4);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(panel, now) {
  const ctx = contexts[panel];
  const flags = scene().diffs.map(() => panel === 1);
  scene().paint(ctx, flags);
  // hint quadrant pulse (both panels)
  if (state.hint && now < state.hint.until) {
    const pulse = 0.16 + 0.13 * Math.sin(now / 160);
    ctx.fillStyle = `rgba(63,217,192,${pulse.toFixed(3)})`;
    ctx.fillRect(state.hint.x, state.hint.y, W / 2, H / 2);
    ctx.strokeStyle = 'rgba(63,217,192,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(state.hint.x + 4, state.hint.y + 4, W / 2 - 8, H / 2 - 8);
    ctx.setLineDash([]);
  }
  // found rings mirrored on both panels
  for (const i of state.found) drawRing(ctx, scene().diffs[i], now, state.foundAt.get(i) || 0);
  // fading miss marks on the clicked panel only
  state.marks = state.marks.filter((m) => now - m.at < 700);
  for (const m of state.marks) {
    if (m.panel !== panel) continue;
    const a = 1 - (now - m.at) / 700;
    ctx.strokeStyle = `rgba(255,80,70,${a.toFixed(3)})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11); ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11); ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }
  // rising score floaters
  state.floaters = state.floaters.filter((fl) => now - fl.at < 1100);
  for (const fl of state.floaters) {
    if (fl.panel !== panel) continue;
    const t = (now - fl.at) / 1100;
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(255,217,77,${(1 - t).toFixed(3)})`;
    ctx.strokeStyle = `rgba(40,26,0,${(1 - t).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.strokeText(fl.text, fl.x, fl.y - t * 44);
    ctx.fillText(fl.text, fl.x, fl.y - t * 44);
  }
  // keyboard cursor crosshair
  if (state.cursor.visible && state.cursor.panel === panel) {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 25, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 25, y);
    ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 25);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
  }
}

// --- main loop ---------------------------------------------------------------
let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !DEMO) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; updateHud(); timeUp(); }
    else if (Math.ceil(state.timeLeft) !== Math.ceil(state.timeLeft + dt)) updateHud();
    else {
      // smooth timer bar between second ticks
      $('timer-bar').style.width = `${Math.max(0, (state.timeLeft / state.timeTotal) * 100)}%`;
    }
  }
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}

// --- input -------------------------------------------------------------------
function canvasPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * W,
    y: ((event.clientY - r.top) / r.height) * H,
  };
}
canvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { panel, x: p.x, y: p.y, visible: false };
    guess(panel, p.x, p.y);
  });
  canvas.addEventListener('focus', () => {
    state.cursor.panel = panel;
    state.cursor.visible = true;
  });
});
document.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 26 : 12;
  const c = state.cursor;
  if (event.key === 'Tab') {
    c.panel = 1 - c.panel;
    c.visible = true;
    canvases[c.panel].focus();
    event.preventDefault();
  } else if (event.key.startsWith('Arrow')) {
    c.visible = true;
    if (event.key === 'ArrowLeft') c.x = Math.max(8, c.x - step);
    if (event.key === 'ArrowRight') c.x = Math.min(W - 8, c.x + step);
    if (event.key === 'ArrowUp') c.y = Math.max(8, c.y - step);
    if (event.key === 'ArrowDown') c.y = Math.min(H - 8, c.y + step);
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (document.activeElement === canvases[0] || document.activeElement === canvases[1] || c.visible) {
      guess(c.panel, c.x, c.y);
      event.preventDefault();
    }
  } else if (event.key === 'h' || event.key === 'H') {
    useHint();
  }
});
$('hint-btn').addEventListener('click', useHint);
$('sound-btn').addEventListener('click', () => {
  setMuted(!isMuted());
  $('sound-btn').textContent = isMuted() ? 'Sound off' : 'Sound on';
  $('sound-btn').setAttribute('aria-pressed', String(!isMuted()));
  if (!isMuted()) playClick();
});
$('next-btn').addEventListener('click', () => {
  playClick();
  if (remain() === 0) loadScene(state.scene + 1);
  else loadScene(state.scene);
});

// --- deterministic demo states for screenshots --------------------------------
function applyDemo() {
  const settle = (indices, score, streak, timeLeft) => {
    indices.forEach((i) => { state.found.add(i); state.foundAt.set(i, performance.now() - 5000); });
    state.score = score;
    state.streak = streak;
    state.bestStreak = streak;
    state.clicks = indices.length + 1;
    state.misses = 1;
    state.timeLeft = timeLeft;
    updateHud();
  };
  if (DEMO === 'cover') {
    loadScene(0);
    settle([0, 1, 2, 4], 1450, 4, 64);
  } else if (DEMO === 'tram') {
    loadScene(5);
    settle([2, 4, 7], 980, 3, 83);
  } else if (DEMO === 'hint') {
    loadScene(2);
    settle([3, 8], 720, 2, 71);
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hint = { x: 0, y: H / 2, until: performance.now() + 600000 };
    updateHud();
  } else if (DEMO === 'complete') {
    loadScene(3);
    settle([0, 1, 2, 3, 4, 5, 6, 7, 8], 0, 0, 47);
    state.score = 2100;
    state.clicks = 10;
    state.misses = 1;
    state.hintsUsed = 0;
    state.bestStreak = 6;
    completeScene();
  }
}

const startScene = Number(params.get('scene'));
loadScene(Number.isInteger(startScene) && startScene >= 0 && startScene < SCENES.length ? startScene : 0, false);
if (DEMO) applyDemo();
else toast(`${scene().name}: find ${scene().diffs.length} differences. ${scene().blurb}`, 3200);
requestAnimationFrame(frame);

// exposed for automated play-testing in a real browser
window.paperKoi = { state, guess, useHint, loadScene, SCENES };
