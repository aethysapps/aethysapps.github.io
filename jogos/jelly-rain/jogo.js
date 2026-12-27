// Jelly Rain — screen, input, animation and sound. Rules live in core.js.
{
const C = window.Chuva;
const $ = id => document.getElementById(id);
const cv = $('tela');
let ctx = cv.getContext('2d'); // swapped while a rules figure is drawn (onStage)
let COLS = C.COLS, ROWS = C.ROWS;
const STONE = C.STONE;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;

// Hand-drawn look (fallback and 'desenho' style): body, dark edge, light
const COLORS = [
  ['#ff5a6e', '#b8213d', '#ffc2ca'],
  ['#ffc93a', '#c98400', '#fff1b0'],
  ['#38d488', '#0f8a4e', '#b9f6d6'],
  ['#4d9dff', '#1c59c9', '#c4e0ff'],
  ['#b67cff', '#7036cf', '#e7d2ff'],
];
const VISUAIS = ['gelatina', 'guache', 'desenho'];

// ---------- settings ----------
const settings = { level: 'medio', colors: 4, sound: true, visual: 'gelatina', size: 'grande' };
try { Object.assign(settings, JSON.parse(localStorage.getItem('chuva:cfg') || '{}')); } catch (e) {}
if (!VISUAIS.includes(settings.visual)) settings.visual = 'gelatina';
if (!C.LEVELS[settings.level]) settings.level = 'medio';
if (!C.SIZES[settings.size]) settings.size = 'grande';
function applySize() { const [c, r] = C.SIZES[settings.size]; C.setSize(c, r); COLS = C.COLS; ROWS = C.ROWS; }
const save = () => { try { localStorage.setItem('chuva:cfg', JSON.stringify(settings)); } catch (e) {} };

// ---------- sound ----------
let ac = null;
function audio() {
  if (!settings.sound) return null;
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { ac = null; }
  return ac;
}
function tone(f, dur, type, vol, f2, delay) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (delay || 0);
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(dur, vol, freq, delay) {
  const a = audio(); if (!a) return;
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = a.currentTime + (delay || 0);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.05);
}
const sfx = {
  move: () => tone(520, 0.03, 'square', 0.02),
  rot: () => tone(880, 0.05, 'triangle', 0.045, 1100),
  land: () => { tone(200, 0.08, 'sine', 0.12, 90); },
  drop: () => { noise(0.12, 0.12, 1800); tone(240, 0.1, 'sine', 0.12, 80); },
  pop: n => {
    const b = 392 * Math.pow(2, Math.min(n - 1, 10) * 2 / 12);
    tone(b * 0.5, 0.12, 'sine', 0.14, b * 1.2);
    tone(b, 0.16, 'triangle', 0.1, null, 0.06); tone(b * 1.5, 0.2, 'sine', 0.07, null, 0.1);
  },
  send: () => { tone(300, 0.25, 'sawtooth', 0.035, 1400); noise(0.3, 0.06, 3000); },
  stones: n => { noise(0.3, 0.2 + Math.min(n, 30) / 60, 380); for (let i = 0; i < Math.min(4, 1 + n / 6); i++) tone(110 - i * 12, 0.16, 'square', 0.05, 50, i * 0.06); },
  thunder: () => { noise(0.15, 0.35, 2500); noise(1.8, 0.55, 260, 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.11)),
  draw: () => [440, 440].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.2)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, null, i * 0.16)),
};

// ---------- art ----------
const IMG = {};
window.ouvir=(n)=>{const active=settings.sound;try{settings.sound=true;sfx[n](3)}finally{settings.sound=active}};
function loadStyle(name) {
  if (name === 'desenho' || IMG[name]) return;
  const st = IMG[name] = { gotas: [], pedra: null, cometa: null, ready: false };
  const files = [0, 1, 2, 3, 4].map(i => ['gota-' + i + '.png', im => { st.gotas[i] = im; }])
    .concat([['pedra.png', im => { st.pedra = im; }], ['cometa.png', im => { st.cometa = im; }]]);
  let n = 0;
  for (const [f, set] of files) {
    const im = new Image();
    im.onload = () => { set(im); if (++n === files.length) { st.ready = true; sprites = new Map(); } };
    im.onerror = () => { ++n; };
    const src = 'img/' + name + '/' + f;
    im.src = (window.IMAGENS && window.IMAGENS[src]) || src; // the Android app inlines the images
  }
}
const art = () => { const st = IMG[settings.visual]; return st && st.ready ? st : null; };
function colorOf(c) {
  if (c === STONE) return '#8f96a6';
  const a = window.ARTE && window.ARTE[settings.visual];
  return a && art() ? a.cores[c] : COLORS[c][0];
}
function applyVisual() {
  document.body.dataset.visual = settings.visual;
  loadStyle(settings.visual);
  sprites = new Map();
}

// Sprites pre-rendered per size, so each frame is only drawImage.
let dpr = 1, sprites = new Map();
function sprite(c, s) {
  const st = art();
  const key = (st ? settings.visual : 'd') + c + '|' + Math.round(s * 4);
  let sp = sprites.get(key);
  if (sp) return sp;
  const px = Math.max(4, Math.ceil(s * dpr));
  sp = document.createElement('canvas'); sp.width = sp.height = px;
  const g = sp.getContext('2d');
  if (st) {
    g.imageSmoothingQuality = 'high';
    const im = c === STONE ? st.pedra : c === 'cometa' ? st.cometa : st.gotas[c];
    if (im) g.drawImage(im, 0, 0, px, px);
    if (im && c === 'cometa') cutBlack(g, px);
  } else {
    g.scale(px / s, px / s);
    if (c === STONE) drawStone(g, s); else if (c !== 'cometa') drawDrop(g, s, c);
  }
  sprites.set(key, sp);
  return sp;
}

// The comet art has a black background: turn darkness into transparency, or a black square shows up
// wherever the canvas itself is transparent.
function cutBlack(g, px) {
  try {
    const im = g.getImageData(0, 0, px, px), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const m = Math.max(d[i], d[i + 1], d[i + 2]);
      if (!m) { d[i + 3] = 0; continue; }
      for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * 255 / m;
      d[i + 3] = d[i + 3] * m / 255;
    }
    g.putImageData(im, 0, 0);
  } catch (e) {} // file:// pages cannot read pixels; the app and the site can
}

function drawDrop(g, s, c) {
  const [body, dark, light] = COLORS[c];
  const r = s * 0.46, cx = s / 2, cy = s / 2;
  const gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.05);
  gr.addColorStop(0, light); gr.addColorStop(0.45, body); gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(cx, cy + s * 0.01, r, r * 0.96, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(1, s * 0.03); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.ellipse(cx - r * 0.42, cy - r * 0.5, r * 0.2, r * 0.12, -0.6, 0, TAU); g.fill();
  const ex = r * 0.34, ey = cy - r * 0.02, er = r * 0.17;
  g.strokeStyle = '#1a1020'; g.lineWidth = Math.max(1, s * 0.045); g.lineCap = 'round';
  const eye = (x, pupilDy) => {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, er, er * 1.15, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a1020'; g.beginPath(); g.arc(x + er * 0.15, ey + (pupilDy || 0) * er, er * 0.55, 0, TAU); g.fill();
  };
  const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const L = cx - ex, R = cx + ex;
  if (c === 0) {
    eye(L, 0.2); eye(R, 0.2);
    line(L - er, ey - er * 1.5, L + er, ey - er * 0.9); line(R + er, ey - er * 1.5, R - er, ey - er * 0.9);
  } else if (c === 1) {
    g.beginPath(); g.arc(L, ey + er * 0.3, er * 0.8, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(R, ey + er * 0.3, er * 0.8, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(cx, cy + r * 0.25, r * 0.22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  } else if (c === 2) {
    eye(L, -0.1); eye(R, -0.1);
    g.fillStyle = '#1a1020'; g.beginPath(); g.ellipse(cx, cy + r * 0.38, r * 0.09, r * 0.12, 0, 0, TAU); g.fill();
  } else if (c === 3) {
    line(L - er, ey + er * 0.2, L + er, ey + er * 0.2); line(R - er, ey + er * 0.2, R + er, ey + er * 0.2);
    g.beginPath(); g.arc(cx, cy + r * 0.32, r * 0.1, 0, Math.PI); g.stroke();
  } else {
    eye(L, 0);
    g.beginPath(); g.arc(R, ey + er * 0.5, er * 0.8, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(cx, cy + r * 0.22, r * 0.2, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
  }
}

function drawStone(g, s) {
  const cx = s / 2, cy = s / 2, r = s * 0.45;
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + 0.2, k = 0.86 + ((i * 37) % 11) / 70;
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * 0.95]);
  }
  const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  gr.addColorStop(0, '#b9bfcc'); gr.addColorStop(1, '#5d6474');
  g.fillStyle = gr; g.beginPath();
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = Math.max(1, s * 0.035); g.stroke();
  g.strokeStyle = 'rgba(40,44,55,.55)'; g.lineWidth = Math.max(1, s * 0.03);
  g.beginPath(); g.moveTo(cx - r * 0.2, cy - r * 0.5); g.lineTo(cx, cy - r * 0.1); g.lineTo(cx - r * 0.15, cy + r * 0.3); g.stroke();
  g.beginPath(); g.moveTo(cx + r * 0.25, cy + r * 0.15); g.lineTo(cx + r * 0.55, cy + r * 0.25); g.stroke();
}

// ---------- player ----------
let uid = 1;
const newCell = (c, off, v) => ({ c, off: off || 0, v: v || 0, k: 0, kv: 0, id: uid++ });
const bounce = (c, amt) => { c.k = amt; c.kv = 0; };

class Player {
  constructor(game, idx, ctrl) {
    this.game = game; this.idx = idx; this.ctrl = ctrl; // ctrl: {type:'human'|'cpu', level, name}
    this.grid = new Array(COLS * ROWS).fill(null);
    this.seqI = 0; this.piece = null; this.state = 'wait'; this.t = 0;
    this.chain = 0; this.chainScore = 0; this.chainSent = 0; this.pending = 0;
    this.score = 0; this.sent = 0; this.maxChain = 0;
    this.fallAcc = 0; this.lockT = 0; this.lockN = 0; this.soft = false; this.dir = 0; this.das = 0;
    this.popping = null; this.after = null; this.shake = 0; this.label = null; this.ai = null;
    this.qT = 1; this.bump = 0; this.dead = false; this.winT = -1;
  }
  get opp() { return this.game.players[1 - this.idx]; }
  blocked(x, y) {
    if (x < 0 || x >= COLS || y >= ROWS) return true;
    return y >= 0 && !!this.grid[y * COLS + x];
  }
  fits(x, y, rot) { const [dx, dy] = C.ROT[rot]; return !this.blocked(x, y) && !this.blocked(x + dx, y + dy); }
  simGrid() { const g = C.newGrid(); this.grid.forEach((c, i) => { if (c) g[i] = c.c; }); return g; }
  danger() {
    const g = this.grid, at = C.at;
    const x = C.SPAWN_X;
    return !!(g[at(x, 2)] || g[at(x, 3)] || g[at(x - 1, 2)] || g[at(x + 1, 2)]);
  }

  spawn() {
    if (this.game.script) return this.game.script.next(this); // lessons and rules figures
    if (this.grid[C.at(C.SPAWN_X, C.DEATH_ROW)]) return this.die();
    this.piece = { x: C.SPAWN_X, y: 1, rot: 0, c: this.game.seq(this.seqI++), vx: C.SPAWN_X, vy: -0.6, va: 0 };
    this.fallAcc = 0; this.lockT = 0; this.lockN = 0; this.state = 'fall'; this.qT = 0;
    if (this.ctrl.type === 'cpu') { this.soft = false; this.think(); }
  }
  // Lessons and figures: a prepared board and one chosen pair.
  setBoard(rows) {
    this.grid.fill(null);
    rows.forEach((row, k) => [...row].forEach((ch, x) => {
      if (ch !== '.') this.grid[C.at(x, ROWS - rows.length + k)] = newCell(ch === 'P' ? STONE : +ch);
    }));
    this.chain = 0; this.chainScore = 0; this.maxChain = 0; this.pending = 0; this.sent = 0; this.label = null;
  }
  givePiece(c) {
    this.piece = { x: C.SPAWN_X, y: 1, rot: 0, c, vx: C.SPAWN_X, vy: -0.6, va: 0 };
    this.fallAcc = 0; this.lockT = 0; this.lockN = 0; this.soft = false; this.state = 'fall';
  }
  touch() { if (this.lockT > 0 && this.lockN < 10) { this.lockT = 0; this.lockN++; } }
  move(dx) {
    const p = this.piece;
    if (!p || this.state !== 'fall' || !this.fits(p.x + dx, p.y, p.rot)) return false;
    p.x += dx; this.touch();
    if (this.ctrl.type === 'human') sfx.move();
    return true;
  }
  rotate(d) {
    const p = this.piece;
    if (!p || this.state !== 'fall') return false;
    const tryRot = nr => {
      const [dx, dy] = C.ROT[nr];
      for (const [kx, ky] of [[0, 0], [-dx, -dy]]) {
        if (this.fits(p.x + kx, p.y + ky, nr)) { p.x += kx; p.y += ky; p.rot = nr; return true; }
      }
      return false;
    };
    // In a one-column well, a blocked turn becomes a flip.
    const ok = tryRot((p.rot + d + 4) % 4) || tryRot((p.rot + 2) % 4);
    if (ok) { this.touch(); p.spin = d; if (this.ctrl.type === 'human') sfx.rot(); }
    return ok;
  }
  hardDrop() {
    const p = this.piece;
    if (!p || this.state !== 'fall') return;
    const y0 = p.y;
    while (this.fits(p.x, p.y + 1, p.rot)) { p.y++; this.score += 2; }
    if (p.y > y0) this.game.streak(this, p, y0);
    if (this.game.loud) sfx.drop();
    this.lock(true);
  }
  lock(hard) {
    const p = this.piece; this.piece = null;
    const [dx, dy] = C.ROT[p.rot];
    const put = (x, y, c) => {
      if (y < 0 || this.grid[C.at(x, y)]) return;
      const cell = this.grid[C.at(x, y)] = newCell(c);
      bounce(cell, hard ? 0.3 : 0.16);
    };
    put(p.x, p.y, p.c[0]); put(p.x + dx, p.y + dy, p.c[1]);
    if (this.game.loud && !hard) sfx.land();
    this.startGravity('check');
  }
  startGravity(next) {
    const G = this.grid;
    for (let x = 0; x < COLS; x++) {
      let w = ROWS - 1;
      for (let y = ROWS - 1; y >= 0; y--) {
        const c = G[C.at(x, y)];
        if (!c) continue;
        if (w !== y) { G[C.at(x, w)] = c; G[C.at(x, y)] = null; c.off -= (w - y); }
        w--;
      }
    }
    this.state = 'gravity'; this.after = next;
  }
  check() {
    const g = this.simGrid(), groups = C.findGroups(g);
    if (!groups.length) {
      this.chain = 0; this.chainScore = 0; this.chainSent = 0;
      if (this.pending > 0 && this.opp.chain === 0) this.dropStones();
      else this.spawn();
      return;
    }
    this.chain++;
    this.maxChain = Math.max(this.maxChain, this.chain);
    const colors = new Set(groups.map(gr => gr.color)).size;
    const sizes = groups.map(gr => gr.cells.length);
    const pts = C.chainStepScore(this.chain, sizes, colors);
    this.chainScore += pts; this.score += pts;
    const n = C.stepStones(this.chain, sizes);
    this.popping = [...C.clearSet(g, groups)];
    this.state = 'pop'; this.t = 0.42;
    let sx = 0, sy = 0, k = 0;
    for (const gr of groups) for (const i of gr.cells) { sx += i % COLS; sy += (i / COLS) | 0; k++; }
    const cx = sx / k + 0.5, cy = sy / k + 0.5;
    if (this.chain >= 2 || n > 0) {
      this.label = { text: this.chain >= 2 ? t('combo', { n: this.chain }) : t('grupo', { n: Math.max(...groups.map(gr => gr.cells.length)) }),
        sub: n > 0 ? (n === 1 ? t('pedra1') : t('pedrasN', { n })) : '', t: 1.4, life: 1.4, x: cx, y: cy, chain: this.chain };
    }
    if (this.game.loud) sfx.pop(this.chain);
    if (n > 0) this.attack(n, cx, cy);
  }
  attack(n, cx, cy) {
    const from = this.game.boardPoint(this, cx, cy);
    const cancel = Math.min(n, this.pending);
    this.pending -= cancel; n -= cancel;
    if (cancel) this.game.shot(from, this, cancel);
    if (n > 0) {
      this.sent += n; this.opp.pending += n;
      this.game.shot(from, this.opp, n);
      if (this.game.loud) sfx.send();
      if (n >= 12) this.game.lightning(n);
    }
  }
  dropStones() {
    const n = Math.min(C.maxDrop(), this.pending); this.pending -= n;
    C.stoneColumns(n, Math.random).forEach((k, x) => {
      let y = ROWS - 1;
      while (y >= 0 && this.grid[C.at(x, y)]) y--;
      for (let j = 0; j < k && y >= 0; j++, y--) {
        const c = this.grid[C.at(x, y)] = newCell(STONE, -1.2 - j * 1.05 - y - Math.random() * 0.5, 3);
        c.spin = (Math.random() - 0.5) * 6;
      }
    });
    this.stoneDrop = n;
    if (this.game.loud) sfx.stones(n);
    this.state = 'gravity'; this.after = 'spawn';
  }
  die() {
    this.dead = true; this.state = 'dead'; this.piece = null;
    const L = this.game.layout[this.idx];
    if (L) this.grid.forEach((c, i) => {
      if (!c || i < COLS) return;
      const x = i % COLS, y = (i / COLS) | 0;
      this.game.parts.push({ kind: 'debris', c: c.c, x: L.bx + (x + 0.5) * L.s, y: L.by + (y - 0.5) * L.s, s: L.s,
        vx: (x - (COLS - 1) / 2) * L.s * (0.6 + Math.random()), vy: -L.s * (2 + Math.random() * 5), g: L.s * 40,
        rot: 0, vr: (Math.random() - 0.5) * 9, t: -((ROWS - y) * 0.03), life: 2.2 });
    });
    this.grid.fill(null);
  }

  // ---- CPU ----
  think() {
    const h = C.heights(this.opp.simGrid());
    const it = C.chooseSteps(this.simGrid(), this.piece.c, this.game.seq(this.seqI), this.ctrl.level, this.game.colors,
      { pending: this.pending, oppTall: C.isTall(h) });
    const lv = C.LEVELS[this.ctrl.level];
    this.ai = { it, x: 0, rot: 0, t: lv.think, step: lv.step, soft: lv.softDrop, stuck: 0 };
    this.pensar();
  }
  // Runs the search while this frame's time for the CPU lasts (at least one placement).
  pensar() {
    const a = this.ai;
    let custo = 0;
    do {
      const t0 = performance.now();
      const r = a.it.next();
      custo = performance.now() - t0;
      this.game.cpuMs -= custo;
      if (r.done) { a.x = r.value.x; a.rot = r.value.rot; a.it = null; return; }
    } while (this.game.cpuMs > custo);
  }
  updateAI(dt) {
    const a = this.ai, p = this.piece;
    if (!a || !p) return;
    if (a.it) this.pensar();
    a.t -= dt;
    if (a.t > 0 || a.it) return;
    a.t = a.step;
    if (p.rot !== a.rot && a.stuck < 3) {
      if (!this.rotate(((a.rot - p.rot + 4) % 4) === 3 ? -1 : 1)) a.stuck++;
      return;
    }
    if (p.x !== a.x && a.stuck < 6) {
      if (this.move(Math.sign(a.x - p.x))) return;
      a.stuck += 3;
    }
    if (a.soft) this.soft = true;
  }

  // ---- frame ----
  update(dt) {
    for (const c of this.grid) {
      if (!c || (!c.k && !c.kv)) continue;
      // Damped spring: drops squash when they land and wobble back.
      c.kv += (-320 * c.k - 15 * c.kv) * dt; c.k += c.kv * dt;
      if (Math.abs(c.k) < 0.002 && Math.abs(c.kv) < 0.05) { c.k = 0; c.kv = 0; }
    }
    if (this.shake > 0) this.shake -= dt;
    if (this.bump > 0) this.bump = Math.max(0, this.bump - dt * 3);
    if (this.qT < 1) this.qT = Math.min(1, this.qT + dt * 4);
    if (this.label && (this.label.t -= dt) <= 0) this.label = null;
    if (this.winT >= 0) this.winT += dt;
    if (this.state === 'dead' || this.game.state !== 'play') return;
    if (this.state === 'fall') {
      if (this.ctrl.type === 'cpu') this.updateAI(dt);
      // Still calculating after its thinking time: the piece waits, as the whole game used to.
      if (!(this.ai && this.ai.it && this.ai.t <= 0)) this.updateFall(dt);
    }
    else if (this.state === 'gravity') this.updateGravity(dt);
    else if (this.state === 'pop' && (this.t -= dt) <= 0) {
      const L = this.game.layout[this.idx];
      for (const i of this.popping) {
        const c = this.grid[i];
        if (!c) continue;
        if (L) this.game.burst(L, i % COLS, (i / COLS) | 0, c.c);
        this.grid[i] = null;
      }
      this.popping = null;
      this.startGravity('check');
    }
  }
  updateFall(dt) {
    const p = this.piece;
    if (this.dir) {
      this.das -= dt;
      while (this.das <= 0) { this.move(this.dir); this.das += 0.05; }
    }
    if (this.fits(p.x, p.y + 1, p.rot)) {
      this.lockT = 0;
      this.fallAcc += (this.soft ? 22 : this.game.speed()) * dt;
      while (this.fallAcc >= 1) {
        if (!this.fits(p.x, p.y + 1, p.rot)) { this.fallAcc = 0; break; }
        p.y++; this.fallAcc -= 1;
        if (this.soft) this.score++;
      }
    } else {
      this.fallAcc = 0;
      this.lockT += dt;
      if (this.lockT >= (this.soft ? 0.08 : 0.45)) this.lock();
    }
  }
  updateGravity(dt) {
    let moving = false, landed = 0;
    const L = this.game.layout[this.idx];
    for (let i = 0; i < this.grid.length; i++) {
      const c = this.grid[i];
      if (!c || c.off >= 0) continue;
      c.v = Math.min(c.v + 90 * dt, 26);
      c.off += c.v * dt;
      if (c.off >= 0) {
        bounce(c, Math.min(0.3, 0.06 + c.v * 0.009));
        if (c.c === STONE && L && c.v > 8) this.game.dust(L, i % COLS, (i / COLS) | 0);
        c.off = 0; c.v = 0; c.spin = 0; landed++;
      } else moving = true;
    }
    if (landed && this.stoneDrop) { this.shake = Math.min(0.45, 0.12 + this.stoneDrop * 0.012); this.stoneDrop = 0; }
    if (!moving) { const n = this.after; this.after = null; this[n](); }
  }
}

// ---------- game ----------
// Time per frame for the CPU to think (ms). The video tools set Infinity to keep frames repeatable.
const CPU_FATIA = window.CPU_FATIA || 8;
class Game {
  constructor(mode, script) {
    this.mode = mode; // 'cpu' | 'duo' | 'demo' | 'treino' | 'fig'
    this.script = script || null; // { next(player) }: decides what comes after each piece
    if (mode === 'treino') { C.setSize(...C.SIZES.classico); COLS = C.COLS; ROWS = C.ROWS; }
    else if (mode !== 'fig') applySize();
    this.loud = mode !== 'demo' && mode !== 'fig';
    this.colors = settings.colors;
    this.seq = C.makeSequence((Math.random() * 2 ** 31) | 0, this.colors);
    const ctrls = mode === 'cpu'
      ? [{ type: 'human', name: 'voce' }, { type: 'cpu', level: settings.level, name: 'celular' }]
      : mode === 'treino' || mode === 'fig'
        ? [{ type: mode === 'fig' ? 'cpu' : 'human', name: 'voce' }, { type: 'cpu', level: 'facil', name: 'celular' }]
      : mode === 'duo'
        ? [{ type: 'human', name: 'jogador1' }, { type: 'human', name: 'jogador2' }]
        : [{ type: 'cpu', level: 'dificil', name: '' }, { type: 'cpu', level: 'medio', name: '' }];
    this.players = ctrls.map((c, i) => new Player(this, i, c));
    this.time = 0; this.state = 'count'; this.count = mode === 'demo' || script ? 0.01 : 3; this.goT = 0;
    this.shots = []; this.parts = []; this.flash = 0; this.bolt = null; this.layout = [];
    this.paused = false;
    this.cpuMs = CPU_FATIA;
  }
  speed() { return this.mode === 'treino' ? 0.6 : this.mode === 'fig' ? 4 : Math.min(0.9 + 0.22 * Math.floor(this.time / 20), 7); }
  update(dt) {
    if (this.paused) return;
    this.cpuMs = CPU_FATIA;
    if (this.state === 'count') {
      const before = Math.ceil(this.count);
      this.count -= dt;
      if (this.loud && Math.ceil(this.count) !== before && this.count > 0) tone(660, 0.1, 'triangle', 0.08);
      if (this.count <= 0) {
        this.state = 'play'; this.goT = this.mode === 'demo' || this.script ? 0 : 0.7;
        if (this.loud && !this.script) tone(990, 0.25, 'triangle', 0.1);
        (this.script ? this.players.slice(0, 1) : this.players).forEach(p => p.spawn());
      }
    } else {
      if (this.state === 'play') this.time += dt;
      if (this.espera > 0 && (this.espera -= dt) <= 0) this.script.next(this.players[0]);
      this.players.forEach(p => p.update(dt));
      // Only after both boards had their frame: two losses in the same frame are a draw.
      if (this.state === 'play' && this.players.some(p => p.dead)) this.finish();
    }
    if (this.goT > 0) this.goT -= dt;
    for (const s of this.shots) {
      s.t += dt;
      if (!s.hit && s.t >= s.dur) { s.hit = true; s.to.bump = 1; }
      else if (!s.hit && !CALM) this.trail(s);
    }
    this.shots = this.shots.filter(s => s.t < s.dur + 0.3);
    for (const q of this.parts) {
      q.t += dt;
      if (q.t < 0) continue;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt;
      if (q.vr) q.rot += q.vr * dt;
      if (q.drag) { q.vx *= 1 - q.drag * dt; q.vy *= 1 - q.drag * dt; }
    }
    this.parts = this.parts.filter(q => q.t < q.life);
    if (this.parts.length > 700) this.parts.splice(0, this.parts.length - 700);
    if (this.flash > 0) this.flash -= dt;
  }
  finish() {
    const empate = this.players.every(p => p.dead);
    this.state = 'end'; this.winner = empate ? -1 : this.players[0].dead ? 1 : 0;
    (empate ? this.players : [this.players[this.winner]]).forEach(p => { p.winT = 0; });
    if (this.mode === 'demo') { setTimeout(() => { if (game === this) startDemo(); }, 3000); return; }
    if (empate) sfx.draw();
    else {
      if (this.mode === 'cpu') (this.winner === 0 ? sfx.win : sfx.lose)(); else sfx.win();
      this.confetti(this.players[this.winner]);
      wins[this.winner]++;
    }
    setTimeout(() => { if (game === this) showEnd(this); }, 1800);
  }
  boardPoint(p, cx, cy) { const L = this.layout[p.idx]; return L ? [L.bx + cx * L.s, L.by + (cy - 1) * L.s] : [0, 0]; }
  pendingPoint(p) { const L = this.layout[p.idx]; return L ? [L.bx + 1.2 * L.s, L.py + L.ph / 2] : [W * 0.95, -20]; } // no board: the stones leave the screen
  shot(from, target, n) { this.shots.push({ from, to: target, n, t: 0, dur: 0.55 }); }
  lightning(n) {
    if (CALM) return;
    this.flash = 0.7;
    const pts = [];
    let x = W * (0.2 + Math.random() * 0.6), y = 0;
    while (y < H * 0.75) { pts.push([x, y]); x += (Math.random() - 0.5) * W * 0.12; y += H * (0.04 + Math.random() * 0.06); }
    this.bolt = pts;
    if (this.loud) sfx.thunder();
  }
  burst(L, x, y, c) {
    const px = L.bx + (x + 0.5) * L.s, py = L.by + (y - 0.5) * L.s, k = L.s / 32;
    if (c === STONE) {
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * TAU, v = (50 + Math.random() * 120) * k;
        this.parts.push({ kind: 'chunk', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * k, g: 700 * k, t: 0,
          life: 0.7, r: L.s * (0.1 + Math.random() * 0.1), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
      }
      this.dustAt(px, py, L.s, 4);
      return;
    }
    const col = colorOf(c);
    this.parts.push({ kind: 'ring', x: px, y: py, vx: 0, vy: 0, g: 0, t: 0, life: 0.4, r: L.s * 0.3, r1: L.s * 0.95, col });
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * TAU, v = (80 + Math.random() * 170) * k;
      this.parts.push({ kind: 'drop', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 110 * k, g: 650 * k, t: 0,
        life: 0.55 + Math.random() * 0.35, r: L.s * (0.06 + Math.random() * 0.09), col });
    }
  }
  dust(L, x, y) { this.dustAt(L.bx + (x + 0.5) * L.s, L.by + (y - 0.05) * L.s, L.s, 2); }
  dustAt(px, py, s, n) {
    if (CALM) return;
    for (let i = 0; i < n; i++) {
      this.parts.push({ kind: 'dust', x: px + (Math.random() - 0.5) * s * 0.6, y: py, vx: (Math.random() - 0.5) * s * 3, vy: -s * Math.random(),
        g: 0, drag: 3, t: 0, life: 0.5, r: s * 0.15, r1: s * 0.45 });
    }
  }
  trail(s) {
    const [x, y] = shotPos(s, this);
    for (let i = 0; i < 2; i++) {
      this.parts.push({ kind: 'spark', x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, g: 0, t: 0, life: 0.35, r: 3 + Math.random() * 4 + Math.min(s.n, 30) * 0.15 });
    }
  }
  streak(p, pc, y0) {
    const L = this.layout[p.idx]; if (!L || CALM) return;
    const [dx] = C.ROT[pc.rot];
    for (const x of dx ? [pc.x, pc.x + dx] : [pc.x]) {
      this.parts.push({ kind: 'streak', x: L.bx + (x + 0.5) * L.s, y: L.by + (y0 - 1) * L.s, y1: L.by + (pc.y) * L.s,
        vx: 0, vy: 0, g: 0, t: 0, life: 0.25, r: L.s * 0.42, col: colorOf(pc.c[x === pc.x ? 0 : 1]) });
    }
  }
  confetti(p) {
    const L = this.layout[p.idx]; if (!L || CALM) return;
    for (let i = 0; i < 26; i++) {
      this.parts.push({ kind: 'debris', c: i % this.colors, x: L.bx + Math.random() * COLS * L.s, y: L.by - L.s * (1 + Math.random() * 6),
        s: L.s * 0.6, vx: (Math.random() - 0.5) * L.s * 2, vy: L.s * 2, g: L.s * 14, rot: 0, vr: (Math.random() - 0.5) * 6,
        t: -Math.random() * 0.8, life: 2.6 });
    }
  }
}

// ---------- layout ----------
let W = 0, H = 0;
function resize() {
  const r = cv.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  W = r.width; H = r.height;
  const deitado = document.body.classList.contains('toque') && innerWidth > innerHeight * 1.3 && innerWidth >= 640;
  if (document.body.classList.contains('deitado') !== deitado) { document.body.classList.toggle('deitado', deitado); requestAnimationFrame(resize); }
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  sprites = new Map();
  computeLayout();
}
function padSide() {
  if (!document.body.classList.contains('deitado') || !$('pads').classList.contains('on')) return 0;
  const d = document.querySelector('#pads .pad > div');
  return d ? d.getBoundingClientRect().width + 16 : 0;
}
// Picks the arrangement that gives the player's board the most room.
//  lado: boards side by side, next-pieces panels between them (opponent may be smaller);
//  coluna: phone upright vs CPU: big board, with the next panel and a mini opponent in a column;
//  topo: two people on an upright phone: next pieces go in the stone bar above each board.
function computeLayout() {
  if (!game) return;
  const side = padSide();
  const Wp = W - 2 * side - 16, Hp = H - 10, CW = COLS, HB = ROWS - 1 + 0.95;
  const lado = r => ({ kind: 'lado', r, s: Math.min(Hp / HB, Wp / ((CW + 1.5) * (1 + r) + 0.4)) });
  const opts = [lado(1)];
  if (game.mode === 'cpu') opts.push(lado(0.6), { kind: 'coluna', r: 2.16 / CW, s: Math.min(Hp / HB, Wp / (CW + 2.45)) });
  if (game.mode === 'duo') opts.push({ kind: 'topo', r: 1, s: Math.min(Hp / (HB + 0.1), Wp / (2 * CW + 0.4)) });
  let best = opts.reduce((a, b) => (b.s > a.s ? b : a));
  if (opts[0].s >= best.s * 0.93) best = opts[0]; // both boards full size is worth a little
  if (game.mode === 'treino') {
    const st = Math.max(6, Math.min(Hp / HB, Wp / (CW + 0.4))), tp = (H - HB * st) / 2;
    game.layout = [{ s: st, bx: (W - CW * st) / 2, py: tp, ph: 0.85 * st, by: tp + 0.95 * st, next: { mode: 'none' }, score: false }];
    return;
  }
  const s = Math.max(6, best.s), r = best.r, s2 = s * r;
  const B = (bx, top, sc, next, score) => ({ s: sc, bx, py: top, ph: 0.85 * sc, by: top + 0.95 * sc, next, score });
  let L0, L1;
  if (best.kind === 'lado') {
    const total = s * ((CW + 1.5) * (1 + r) + 0.4), x0 = (W - total) / 2, top = (H - HB * s) / 2;
    L0 = B(x0, top, s, { mode: 'side', x: x0 + (CW + 0.15) * s, w: 1.35 * s }, true);
    const x1 = x0 + (CW + 1.9) * s;
    L1 = B(x1 + 1.5 * s2, top, s2, { mode: 'side', x: x1, w: 1.35 * s2 }, true);
  } else if (best.kind === 'coluna') {
    const total = (CW + 2.45) * s, x0 = (W - total) / 2, top = (H - HB * s) / 2, cx = x0 + (CW + 0.25) * s, cw = 2.2 * s;
    L0 = B(x0, top, s, { mode: 'side', x: cx + (cw - 1.35 * s) / 2, w: 1.35 * s }, true);
    L1 = B(cx + (cw - CW * s2) / 2, top + 5.85 * s, s2, { mode: 'none' }, false);
  } else {
    const x0 = (W - (2 * CW + 0.4) * s) / 2, top = (H - (HB + 0.1) * s) / 2;
    L0 = B(x0, top, s, { mode: 'top' }, false);
    L1 = B(x0 + (CW + 0.4) * s, top, s, { mode: 'top' }, false);
    L0.by = L1.by = top + 1.05 * s;
  }
  game.layout = [L0, L1];
}

// ---------- drawing ----------
const rain = Array.from({ length: CALM ? 20 : 90 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: i % 3 === 0 ? 1 : 0.5 }));
function drawRain(dt) {
  for (const z of [0.5, 1]) {
    ctx.strokeStyle = z === 1 ? 'rgba(200,220,255,.2)' : 'rgba(190,210,255,.1)';
    ctx.lineWidth = z === 1 ? 1.6 : 1;
    ctx.beginPath();
    for (const d of rain) {
      if (d.z !== z) continue;
      d.y += (0.6 + z * 0.7) * dt; d.x -= (0.6 + z * 0.7) * dt * 0.18;
      if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.2; }
      if (d.x < -0.05) d.x += 1.1;
      const x = d.x * W, y = d.y * H, l = (0.025 + z * 0.02) * H;
      ctx.moveTo(x, y); ctx.lineTo(x - l * 0.18, y + l);
    }
    ctx.stroke();
  }
}

function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
const ease = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// One drop or stone. k > 0 squashes (anchored at the bottom), k < 0 stretches.
function blob(c, x, y, s, k, o) {
  const sp = sprite(c, s);
  const sx = 1 + k * 0.7, sy = 1 - k;
  const scale = (o && o.scale) || 1;
  const w = s * sx * scale, h = s * sy * scale;
  const cx = x + s / 2, by = y + s + (scale - 1) * s / 2;
  if (o && o.rot) {
    ctx.save(); ctx.translate(cx, y + s / 2); ctx.rotate(o.rot);
    ctx.drawImage(sp, -w / 2, -h / 2, w, h); ctx.restore();
  } else ctx.drawImage(sp, cx - w / 2, by - h, w, h);
  if (o && o.flash > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.flash;
    ctx.drawImage(sp, cx - w / 2, by - h, w, h); ctx.restore();
  }
}

function bridge(x0, y0, x1, y1, w, col) {
  const horiz = y0 === y1;
  const g = horiz ? ctx.createLinearGradient(0, y0 - w / 2, 0, y0 + w / 2) : ctx.createLinearGradient(x0 - w / 2, 0, x0 + w / 2, 0);
  g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(0.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
  ctx.fillStyle = col;
  if (horiz) ctx.fillRect(x0, y0 - w / 2, x1 - x0, w); else ctx.fillRect(x0 - w / 2, y0, w, y1 - y0);
  ctx.fillStyle = g;
  if (horiz) ctx.fillRect(x0, y0 - w / 2, x1 - x0, w); else ctx.fillRect(x0 - w / 2, y0, w, y1 - y0);
}

function text(str, x, y, size, fill, align, stroke) {
  ctx.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (stroke !== false) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.2); ctx.strokeStyle = 'rgba(16,10,30,.9)'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

function drawPlayer(p, L, now, dt) {
  const s = L.s;
  ctx.save();
  if (p.shake > 0 && !CALM) ctx.translate((Math.random() - 0.5) * s * p.shake * 1.4, (Math.random() - 0.5) * s * p.shake);

  drawPending(p, L, now);

  // board: dark glass over the painted sky
  const bw = COLS * s, bh = (ROWS - 1) * s, danger = p.game.mode !== 'fig' && p.danger() && p.state !== 'dead';
  ctx.save();
  if (danger) { ctx.shadowColor = `rgba(255,70,60,${0.5 + 0.4 * Math.sin(now / 140)})`; ctx.shadowBlur = s * 0.8; }
  else { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = s * 0.6; }
  const gr = ctx.createLinearGradient(0, L.by, 0, L.by + bh);
  gr.addColorStop(0, 'rgba(14,20,36,.78)'); gr.addColorStop(1, 'rgba(6,10,20,.9)');
  ctx.fillStyle = gr; rr(L.bx - 4, L.by - 4, bw + 8, bh + 8, s * 0.32); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = danger ? 'rgba(255,120,110,.55)' : 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.5; rr(L.bx - 4, L.by - 4, bw + 8, bh + 8, s * 0.32); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 1; x < COLS; x++) { ctx.moveTo(L.bx + x * s, L.by + 4); ctx.lineTo(L.bx + x * s, L.by + bh - 4); }
  ctx.stroke();
  // the X
  const xx = L.bx + (C.SPAWN_X + 0.5) * s, xy = L.by + 0.5 * s, xr = s * (danger ? 0.24 + 0.04 * Math.sin(now / 90) : 0.2);
  if (p.game.mode !== 'fig') {
  ctx.strokeStyle = danger ? 'rgba(255,90,80,.95)' : 'rgba(255,120,110,.45)'; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(xx - xr, xy - xr); ctx.lineTo(xx + xr, xy + xr); ctx.moveTo(xx + xr, xy - xr); ctx.lineTo(xx - xr, xy + xr); ctx.stroke();
  }

  ctx.save();
  ctx.beginPath(); ctx.rect(L.bx - 4, L.by - 2, bw + 8, bh + 6); ctx.clip();
  const popSet = p.popping ? new Set(p.popping) : null;
  const popK = popSet ? 1 - p.t / 0.42 : 0;
  // bridges between touching drops of the same color
  for (let y = 1; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = p.grid[C.at(x, y)];
    if (!c || c.c === STONE || c.off !== 0 || c.k > 0.05) continue;
    const cx = L.bx + (x + 0.5) * s, cy = L.by + (y - 0.5) * s, col = colorOf(c.c);
    const r2 = x + 1 < COLS ? p.grid[C.at(x + 1, y)] : null, d2 = y + 1 < ROWS ? p.grid[C.at(x, y + 1)] : null;
    const bw2 = s * (art() ? 0.36 : 0.5);
    if (r2 && r2.c === c.c && r2.off === 0) bridge(cx, cy, cx + s, cy, bw2, col);
    if (d2 && d2.c === c.c && d2.off === 0) bridge(cx, cy, cx, cy + s, bw2, col);
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const i = C.at(x, y), c = p.grid[i];
    if (!c) continue;
    const yy = y + c.off;
    if (y === 0 && c.off === 0) continue; // hidden row
    let k = c.k, o = null;
    if (c.off < 0) k -= Math.min(0.14, c.v * 0.006); // stretch while falling
    else if (!CALM) k += 0.012 * Math.sin(now / 520 + c.id); // breathing
    if (popSet && popSet.has(i)) {
      o = { scale: 1 + 0.18 * Math.sin(popK * Math.PI * 2.5) * (c.c === STONE ? 0.3 : 1), flash: 0.55 * (0.5 + 0.5 * Math.sin(popK * 40)) };
      if (c.c === STONE) o.rot = Math.sin(popK * 50) * 0.12;
    } else if (c.c === STONE && c.off < 0) o = { rot: c.spin * c.off * 0.1 };
    blob(c.c, L.bx + x * s, L.by + (yy - 1) * s, s, k, o);
  }
  const pc = p.piece;
  // lesson: where the pair should go
  const alvo = p.game.script && p.game.script.alvo;
  if (alvo && pc) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 + 0.35 * Math.sin(now / 200)})`; ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.setLineDash([s * 0.2, s * 0.14]);
    for (const [ax, ay] of alvo) { rr(L.bx + (ax + 0.06) * s, L.by + (ay - 0.94) * s, s * 0.88, s * 0.88, s * 0.3); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  // landing hints for people
  if (pc && p.ctrl.type === 'human') {
    const [dx, dy] = C.ROT[pc.rot];
    const cells = [[pc.x, pc.c[0]], [pc.x + dx, pc.c[1]]];
    const tops = {}, g = p.simGrid();
    for (const [cx, c] of dy === 1 ? [cells[1], cells[0]] : cells) {
      const y = tops[cx] !== undefined ? tops[cx] : C.topEmpty(g, cx);
      tops[cx] = y - 1;
      if (y < 1) continue;
      ctx.globalAlpha = 0.28;
      ctx.drawImage(sprite(c, s * 0.5), L.bx + (cx + 0.25) * s, L.by + (y - 0.75) * s, s * 0.5, s * 0.5);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  // falling pair: slides and swings around the pivot
  if (pc) {
    const off = p.fits(pc.x, pc.y + 1, pc.rot) ? Math.min(p.fallAcc, 0.95) : 0;
    const ty = pc.y + off, ta = pc.rot * Math.PI / 2;
    const f = Math.min(1, dt * 26);
    pc.vx += (pc.x - pc.vx) * f;
    pc.vy += (ty - pc.vy) * Math.min(1, dt * 30);
    if (Math.abs(ty - pc.vy) > 2) pc.vy = ty - Math.sign(ty - pc.vy) * 2;
    let da = ta - pc.va; da = Math.atan2(Math.sin(da), Math.cos(da));
    pc.va += da * Math.min(1, dt * 24);
    const sx = pc.vx + Math.sin(pc.va), sy = pc.vy - Math.cos(pc.va);
    const glow = 0.5 + 0.3 * Math.sin(now / 110);
    ctx.save();
    ctx.shadowColor = `rgba(255,255,255,${glow * 0.7})`; ctx.shadowBlur = s * 0.35;
    blob(pc.c[1], L.bx + sx * s, L.by + (sy - 1) * s, s, 0);
    blob(pc.c[0], L.bx + pc.vx * s, L.by + (pc.vy - 1) * s, s, 0);
    ctx.restore();
    ctx.strokeStyle = `rgba(255,255,255,${glow})`; ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath(); ctx.arc(L.bx + (pc.vx + 0.5) * s, L.by + (pc.vy - 0.5) * s, s * 0.52, 0, TAU); ctx.stroke();
  }

  drawNext(p, L);

  // combo label
  if (p.label) {
    const lb = p.label, age = lb.life - lb.t, a = Math.min(1, lb.t * 3);
    const sc = age < 0.3 ? back(age / 0.3) : 1;
    const lx = Math.min(Math.max(L.bx + lb.x * s, L.bx + (COLS / 2 - 0.8) * s), L.bx + (COLS / 2 + 0.8) * s);
    const ly = Math.max(L.by + 1.2 * s, Math.min(L.by + (ROWS - 2.4) * s, L.by + (lb.y - 1) * s) - age * s * 0.9);
    const hue = ['#fff6d8', '#ffe27a', '#ffc16b', '#ff8f6b', '#ff7fc8', '#b9a4ff', '#8fe9ff'][Math.min(lb.chain, 7) - 1] || '#fff6d8';
    ctx.globalAlpha = a;
    text(lb.text, lx, ly, s * (0.72 + Math.min(lb.chain, 7) * 0.06) * sc, hue);
    if (lb.sub) text(lb.sub, lx, ly + s * 0.8, s * 0.48 * sc, '#ffd7c2');
    ctx.globalAlpha = 1;
  }
  if (p.winT >= 0 && p.game.mode !== 'demo') {
    const sc = p.winT < 0.4 ? back(p.winT / 0.4) : 1;
    text(t(p.game.winner < 0 ? 'empateTab' : 'venceuTab'), L.bx + COLS / 2 * s, L.by + 5 * s, s * 1.1 * sc, '#ffe27a');
  }
  ctx.restore();
}

// Next pairs, sliding up when one is taken.
function drawNext(p, L) {
  const N = L.next;
  if (N.mode === 'none') return;
  const s = L.s, n1 = p.game.seq(p.seqI), n2 = p.game.seq(p.seqI + 1), e = ease(p.qT);
  if (N.mode === 'top') {
    const big = s * 0.43, small = s * 0.32, xa = L.bx + (COLS - 0.5) * s, xb = L.bx + (COLS - 1.05) * s;
    const ya = L.py + 0.06 * s, yb = L.py + 0.2 * s;
    const z = small + (big - small) * e, x = xb + (xa - xb) * e, y = yb + (ya - yb) * e;
    blob(n1[1], x, y, z, 0); blob(n1[0], x, y + z, z, 0);
    ctx.globalAlpha = e; blob(n2[1], xb, yb, small, 0); blob(n2[0], xb, yb + small, small, 0); ctx.globalAlpha = 1;
    return;
  }
  const h = 3.45 * s;
  ctx.fillStyle = 'rgba(8,12,24,.6)'; rr(N.x, L.by, N.w, h, s * 0.26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.stroke();
  const big = s * 0.8, small = s * 0.56;
  const y1 = L.by + 0.2 * s, y2 = L.by + 2.1 * s;
  const z = small + (big - small) * e, ya = y2 + (y1 - y2) * e;
  blob(n1[1], N.x + (N.w - z) / 2, ya, z, 0); blob(n1[0], N.x + (N.w - z) / 2, ya + z, z, 0);
  ctx.globalAlpha = e;
  blob(n2[1], N.x + (N.w - small) / 2, y2 + (1 - e) * s, small, 0); blob(n2[0], N.x + (N.w - small) / 2, y2 + (1 - e) * s + small, small, 0);
  ctx.globalAlpha = 1;
  if (L.score && s >= 18) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 5;
    text(t('pontos'), N.x + N.w / 2, L.by + h + 0.38 * s, Math.max(12, s * 0.28), '#aab6cc', 'center', false);
    text(String(p.score), N.x + N.w / 2, L.by + h + 0.8 * s, Math.max(13, s * 0.36), '#f4f6fb', 'center', false);
    ctx.restore();
  }
}

// Incoming stones: a small pebble for each single stone, a bigger stone marked 5, a glowing rock
// marked 25 and a meteor marked 100, then the total written at the end.
const ICONS = [[100, 'cometa'], [25, 'rocha'], [5, 'pedra'], [1, 'pedrinha']];
function drawPending(p, L, now) {
  if (!p.pending) return;
  let n = p.pending;
  const s = L.s, list = [];
  for (const [v, k] of ICONS) while (n >= v && list.length < 8) { list.push([k, v]); n -= v; }
  let x = L.bx + 0.05 * s;
  const cy = L.py + L.ph / 2, bump = 1 + p.bump * 0.35;
  const maxX = L.bx + (L.next.mode === 'top' ? COLS - 1.2 : COLS) * s - 1.1 * s; // room for the total
  const st = art();
  for (let i = 0; i < list.length; i++) {
    const [k, v] = list[i];
    const z = { pedrinha: 0.42, pedra: 0.74, rocha: 0.9, cometa: 0.95 }[k] * bump;
    if (x + z * s > maxX) break;
    const wob = p.pending >= 5 && !CALM ? Math.sin(now / 90 + i) * s * 0.04 : 0;
    const cx = x + z * s / 2, y = cy + wob;
    if (k === 'cometa' || k === 'rocha') {
      const g = ctx.createRadialGradient(cx, cy, s * 0.05, cx, cy, s * 0.55);
      g.addColorStop(0, k === 'cometa' ? 'rgba(255,240,190,.95)' : 'rgba(255,110,80,.65)'); g.addColorStop(1, 'rgba(255,80,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, s * 0.55, 0, TAU); ctx.fill();
    }
    if (k === 'cometa' && st && st.cometa) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(sprite('cometa', s * z), cx - s * z / 2, y - s * z / 2, s * z, s * z); ctx.restore();
    } else ctx.drawImage(sprite(STONE, s * z), cx - s * z / 2, y - s * z / 2, s * z, s * z);
    if (v > 1) text(String(v), cx, y + s * 0.02, s * z * (v >= 100 ? 0.4 : 0.5), k === 'pedra' ? '#ffffff' : '#ffe2a8');
    x += (z + 0.1) * s;
  }
  text(String(p.pending), x + 0.1 * s, cy, s * 0.5, '#ffd7c2', 'left');
}

function shotPos(sh, g) {
  const k = ease(Math.min(1, sh.t / sh.dur));
  const [x0, y0] = sh.from, [x1, y1] = g.pendingPoint(sh.to);
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - H * 0.18;
  return [(1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * mx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * my + k * k * y1];
}
function drawShots(g) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const sh of g.shots) {
    const [x, y] = shotPos(sh, g);
    const after = Math.max(0, sh.t - sh.dur);
    const r = 10 + Math.min(sh.n, 30) * 0.7 + after * 140;
    const a = sh.hit ? Math.max(0, 1 - after * 3.5) : 1;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,250,220,${a})`); gr.addColorStop(0.35, `rgba(255,170,90,${a * 0.8})`); gr.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    const st = art();
    if (!sh.hit && st && st.cometa) { const z = r * 1.3; ctx.drawImage(sprite('cometa', z), x - z / 2, y - z / 2, z, z); }
  }
  ctx.restore();
}

function drawParts(g) {
  for (const q of g.parts) {
    if (q.t < 0) continue;
    const life = q.t / q.life, a = Math.max(0, 1 - life);
    if (q.kind === 'drop') {
      ctx.globalAlpha = a; ctx.fillStyle = q.col;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(q.x - q.r * 0.3, q.y - q.r * 0.3, q.r * 0.35, 0, TAU); ctx.fill();
    } else if (q.kind === 'ring') {
      ctx.globalAlpha = a * 0.9; ctx.strokeStyle = q.col; ctx.lineWidth = 3 * a + 1;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r + (q.r1 - q.r) * ease(life), 0, TAU); ctx.stroke();
    } else if (q.kind === 'chunk') {
      ctx.globalAlpha = a; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
      ctx.fillStyle = '#8d93a2'; ctx.beginPath(); ctx.moveTo(-q.r, -q.r * 0.6); ctx.lineTo(q.r * 0.8, -q.r); ctx.lineTo(q.r, q.r * 0.7); ctx.lineTo(-q.r * 0.5, q.r); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-q.r * 0.5, -q.r * 0.6, q.r * 0.6, q.r * 0.3);
      ctx.restore();
    } else if (q.kind === 'dust') {
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#c7ccd8';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r + (q.r1 - q.r) * life, 0, TAU); ctx.fill();
    } else if (q.kind === 'spark') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = life < 0.4 ? '#ffe9b0' : '#ff8a4c'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 - life * 0.6), 0, TAU); ctx.fill();
      ctx.restore();
    } else if (q.kind === 'streak') {
      const gr = ctx.createLinearGradient(0, q.y, 0, q.y1);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, q.col);
      ctx.globalAlpha = a * 0.6; ctx.fillStyle = gr; ctx.fillRect(q.x - q.r * (1 - life * 0.5), q.y, q.r * 2 * (1 - life * 0.5), q.y1 - q.y);
    } else if (q.kind === 'debris') {
      ctx.globalAlpha = Math.min(1, (1 - life) * 3);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
      ctx.drawImage(sprite(q.c, q.s), -q.s / 2, -q.s / 2, q.s, q.s); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function drawSky(g) {
  if (g.flash > 0) {
    const f = g.flash;
    const a = f > 0.6 ? 0.55 : f > 0.5 ? 0.08 : f > 0.42 ? 0.4 : f * 0.3;
    ctx.fillStyle = `rgba(225,235,255,${a})`; ctx.fillRect(0, 0, W, H);
    if (g.bolt && f > 0.3) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(220,235,255,${Math.min(1, f * 1.4)})`; ctx.lineJoin = 'round';
      for (const [lw, al] of [[10, 0.15], [4, 0.5], [1.8, 1]]) {
        ctx.lineWidth = lw; ctx.globalAlpha = al; ctx.beginPath();
        g.bolt.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function draw(g, dt, now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (!g || g.mode !== 'fig') drawRain(dt);
  if (!g) return;
  drawSky(g);
  g.players.forEach((p, i) => g.layout[i] && drawPlayer(p, g.layout[i], now, dt));
  drawParts(g);
  drawShots(g);
  if (g.mode !== 'demo' && !g.script && (g.state === 'count' || g.goT > 0)) {
    const go = g.state !== 'count', f = go ? 1 - g.goT / 0.7 : 1 - (g.count % 1);
    const sc = f < 0.35 ? back(f / 0.35) : 1;
    ctx.globalAlpha = go ? Math.max(0, 1 - f * 1.2) + 0.2 : 1;
    text(go ? t('ja') : String(Math.ceil(g.count)), W / 2, H / 2, Math.min(W, H) * 0.2 * sc, '#fff6d8');
    ctx.globalAlpha = 1;
  }
}

// ---------- input ----------
const KEYS = {
  cpu: { ArrowLeft: [0, 'left'], ArrowRight: [0, 'right'], ArrowDown: [0, 'down'], ArrowUp: [0, 'cw'], KeyX: [0, 'cw'], KeyZ: [0, 'ccw'],
    KeyA: [0, 'left'], KeyD: [0, 'right'], KeyS: [0, 'down'], KeyW: [0, 'cw'], KeyQ: [0, 'ccw'], KeyE: [0, 'cw'], Space: [0, 'drop'] },
  duo: { KeyA: [0, 'left'], KeyD: [0, 'right'], KeyS: [0, 'down'], KeyW: [0, 'cw'], KeyQ: [0, 'ccw'], KeyE: [0, 'cw'], Space: [0, 'drop'],
    ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowDown: [1, 'down'], ArrowUp: [1, 'cw'], Period: [1, 'ccw'], Slash: [1, 'ccw'],
    IntlRo: [1, 'ccw'], ShiftRight: [1, 'ccw'], Numpad0: [1, 'ccw'], Enter: [1, 'drop'], NumpadEnter: [1, 'drop'] },
};
KEYS.treino = KEYS.cpu;
function press(pi, a) {
  const p = game && game.players[pi];
  if (!p || p.ctrl.type !== 'human' || game.paused) return;
  if (a === 'left' || a === 'right') { const d = a === 'left' ? -1 : 1; p.move(d); p.dir = d; p.das = 0.16; }
  else if (a === 'down') p.soft = true;
  else if (a === 'cw') p.rotate(1);
  else if (a === 'ccw') p.rotate(-1);
  else if (a === 'drop') p.hardDrop();
}
function release(pi, a) {
  const p = game && game.players[pi];
  if (!p) return;
  if ((a === 'left' && p.dir === -1) || (a === 'right' && p.dir === 1)) p.dir = 0;
  if (a === 'down') p.soft = false;
}
addEventListener('keydown', e => {
  audio();
  if (!game || game.mode === 'demo' || game.state === 'end') return; // at the end, keys belong to the result buttons
  if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); e.preventDefault(); return; }
  const m = KEYS[game.mode][e.code];
  if (!m) return;
  e.preventDefault();
  if (!e.repeat) press(m[0], m[1]);
});
addEventListener('keyup', e => {
  if (!game || game.mode === 'demo') return;
  const m = KEYS[game.mode][e.code];
  if (m) release(m[0], m[1]);
});

// Leaving the window loses the key-up: let go of everything, or the piece keeps sliding.
addEventListener('blur', () => { if (game) game.players.forEach(p => { if (p.ctrl.type === 'human') { p.dir = 0; p.soft = false; } }); });

const SVG = {
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>',
  ccw: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>', cw: '<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/>',
};
const LABEL = { left: 'esquerda', right: 'direita', down: 'acelerar', cw: 'girar', ccw: 'girarContra' };
function buildPads() {
  const box = $('pads');
  const humans = game ? game.players.filter(p => p.ctrl.type === 'human') : [];
  box.classList.toggle('on', humans.length > 0 && game.mode !== 'demo');
  box.classList.toggle('duo', humans.length > 1);
  const btn = (pi, a) => `<button type="button" data-p="${pi}" data-a="${a}" aria-label="${t(LABEL[a])}"><svg viewBox="0 0 24 24">${SVG[a]}</svg></button>`;
  box.innerHTML = humans.map(p => `<div class="pad"><div>${btn(p.idx, 'left')}${btn(p.idx, 'down')}${btn(p.idx, 'right')}</div><div>${btn(p.idx, 'ccw')}${btn(p.idx, 'cw')}</div></div>`).join('');
}
const held = new Map();
$('pads').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault(); audio();
  document.body.classList.add('toque');
  held.set(e.pointerId, b); b.classList.add('on');
  press(+b.dataset.p, b.dataset.a);
});
const up = e => {
  const b = held.get(e.pointerId); if (!b) return;
  held.delete(e.pointerId); b.classList.remove('on');
  release(+b.dataset.p, b.dataset.a);
};
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('pads').addEventListener(t, up, true));
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
addEventListener('touchstart', () => document.body.classList.add('toque'), { passive: true, once: true });

// Touch gestures on the board (buttons still work): drag sideways = move one column per cell
// dragged, tap = turn, drag down = faster, quick flick down = drop, quick flick up = turn back.
// With two people, each one uses their own half of the screen.
const touches = new Map();
cv.addEventListener('pointerdown', e => {
  if (!game || game.mode === 'demo' || game.paused || game.state === 'end') return;
  const humans = game.players.filter(p => p.ctrl.type === 'human');
  if (!humans.length) return;
  const x = e.clientX - cv.getBoundingClientRect().left;
  const p = humans.length > 1 ? game.players[x < W / 2 ? 0 : 1] : humans[0];
  const L = game.layout[p.idx];
  if (!L) return;
  e.preventDefault(); audio();
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  const now = performance.now();
  touches.set(e.pointerId, { p, x0: e.clientX, y0: e.clientY, col: 0, cell: L.s, t0: now, moved: false, soft: false, ly: e.clientY, lt: now, vy: 0 });
});
cv.addEventListener('pointermove', e => {
  const t = touches.get(e.pointerId);
  if (!t) return;
  const dx = e.clientX - t.x0, dy = e.clientY - t.y0, now = performance.now();
  const step = t.cell * 0.85;
  const cols = Math.trunc(dx / step);
  while (t.col < cols) { t.p.move(1); t.col++; }
  while (t.col > cols) { t.p.move(-1); t.col--; }
  if (Math.abs(dx) > t.cell * 0.35 || Math.abs(dy) > t.cell * 0.35) t.moved = true;
  if (!t.soft && dy > t.cell * 0.9 && dy > Math.abs(dx) * 1.2) { t.soft = true; t.p.soft = true; }
  if (t.soft && dy < t.cell * 0.4) { t.soft = false; t.p.soft = false; }
  const dt = now - t.lt;
  if (dt > 0) { t.vy = 0.6 * t.vy + 0.4 * (e.clientY - t.ly) / dt; t.ly = e.clientY; t.lt = now; }
});
function touchEnd(e) {
  const t = touches.get(e.pointerId);
  if (!t) return;
  touches.delete(e.pointerId);
  if (t.soft) t.p.soft = false;
  if (e.type === 'pointercancel') return;
  const dx = e.clientX - t.x0, dy = e.clientY - t.y0, dur = performance.now() - t.t0;
  if (!t.moved && dur < 350) t.p.rotate(1);
  else if (dy > t.cell * 1.5 && t.vy > 1.1 && Math.abs(dy) > Math.abs(dx)) t.p.hardDrop();
  else if (dy < -t.cell * 1.2 && dur < 400 && Math.abs(dy) > Math.abs(dx) * 1.5) t.p.rotate(-1);
}
cv.addEventListener('pointerup', touchEnd);
cv.addEventListener('pointercancel', touchEnd);

// ---------- screens ----------
let game = null, wins = [0, 0], lastMode = 'cpu';
const screens = ['menu', 'ajuda', 'pausa', 'fim', 'boas', 'fimTreino'];
function show(id) {
  if (window.ReactNativeWebView && id !== 'fim') window.ReactNativeWebView.postMessage('saiuDoFim');
  figuras(id === 'ajuda');
  screens.forEach(s => $(s).classList.toggle('on', s === id)); }
function scoreLine() {
  const pl = $('placar');
  if (!game || game.mode === 'demo') { pl.textContent = ''; return; }
  if (game.mode === 'treino') { pl.textContent = t('treino'); return; }
  const [a, b] = game.players.map(p => t(p.ctrl.name));
  const lv = game.mode === 'cpu' ? ' (' + t('lv_' + game.players[1].ctrl.level) + ')' : '';
  pl.innerHTML = `${a} <b>${wins[0]} × ${wins[1]}</b> ${b}${lv}`;
}
function start(mode) {
  if (mode !== lastMode) wins = [0, 0];
  lastMode = mode;
  game = new Game(mode);
  computeLayout(); buildPads(); scoreLine();
  $('bPausa').hidden = false;
  $('licao').hidden = true;
  document.body.classList.add('jogando');
  show(null);
  resize();
}
function startDemo() {
  game = new Game('demo');
  document.body.classList.remove('jogando');
  $('licao').hidden = true;
  computeLayout(); buildPads(); scoreLine();
  $('bPausa').hidden = true;
}
function togglePause() {
  // Not while the loser's drops are still falling, nor over "training complete" (nothing to go back to).
  if (!game || game.mode === 'demo' || game.state === 'end' || $('fimTreino').classList.contains('on')) return;
  game.paused = !game.paused;
  show(game.paused ? 'pausa' : null);
}
function showEnd(g) {
  const [a, b] = g.players;
  $('fimT').textContent = g.winner < 0 ? t('empate') : g.mode === 'cpu' ? (g.winner === 0 ? t('voceVenceu') : t('celularVenceu')) : t('jogadorVenceu', { n: g.winner + 1 });
  $('fimS').innerHTML = `<span></span><span>${t(a.ctrl.name)}</span><span>${t(b.ctrl.name)}</span>` +
    `<span>${t('maiorCombo')}</span><b>${a.maxChain}</b><b>${b.maxChain}</b>` +
    `<span>${t('pedrasEnviadas')}</span><b>${a.sent}</b><b>${b.sent}</b>` +
    `<span>${t('pontosTit')}</span><b>${a.score}</b><b>${b.score}</b>`;
  scoreLine();
  $('bPausa').hidden = true;
  show('fim');
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('fim'); // the app counts matches (D-096)
  $('bRev').focus();
}
function seg(id, key, conv, after) {
  const box = $(id);
  const paint = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(conv(b.dataset.v) === settings[key])));
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    settings[key] = conv(b.dataset.v); save(); paint(); if (after) after();
  });
  paint();
  return paint;
}
const paintNivel = seg('nivel', 'level', v => v);
seg('cores', 'colors', v => +v);
seg('visual', 'visual', v => v, applyVisual);
seg('tamanho', 'size', v => v, () => { if (game && game.mode === 'demo') { startDemo(); resize(); } });
$('bCpu').onclick = () => { audio(); start('cpu'); };
$('bDuo').onclick = () => { audio(); start('duo'); };
$('bAjuda').onclick = () => show('ajuda');
$('bTreino').onclick = $('bBoas').onclick = () => { audio(); startTreino(); };
$('bPularBoas').onclick = () => { treinoVisto(); show('menu'); };
$('bPularLicao').onclick = () => { treinoVisto(); show('menu'); startDemo(); };
$('bFacil').onclick = () => { audio(); settings.level = 'facil'; save(); paintNivel(); start('cpu'); };
$('bFimMenu').onclick = () => { show('menu'); startDemo(); };
$('bAjudaOk').onclick = () => show(game && game.mode !== 'demo' ? (game.paused ? 'pausa' : null) : 'menu');
$('bPausa').onclick = togglePause;
$('bVolta').onclick = togglePause;
$('bSair').onclick = () => { show('menu'); startDemo(); };
$('bRev').onclick = () => start(lastMode);
$('bMenu').onclick = () => { show('menu'); startDemo(); };
const paintSound = () => {
  const b = $('bSom'), txt = t(settings.sound ? 'somLigado' : 'somDesligado');
  b.classList.toggle('mudo', !settings.sound); b.setAttribute('aria-label', txt); b.title = txt;
};
$('bSom').onclick = () => { settings.sound = !settings.sound; save(); paintSound(); };
paintSound();
// language: menu select; texts on canvas are read every frame, the rest is repainted here
const selIdioma = $('idioma');
selIdioma.innerHTML = IDIOMAS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
selIdioma.value = lingua();
selIdioma.onchange = () => {
  mudarLingua(selIdioma.value); paintSound(); scoreLine(); desenharBarra();
  if (game && game.mode !== 'demo') buildPads();
};
aplicarTextos();
// The Android app (WebView) calls these: pause when the app leaves the screen, and the back button.
window.chuvaPausar = () => { if (game && game.mode !== 'demo' && !game.paused && game.state !== 'end') togglePause(); };
window.chuvaVoltar = () => {
  if ($('boas').classList.contains('on')) { $('bPularBoas').click(); return true; }
  if ($('ajuda').classList.contains('on')) { $('bAjudaOk').click(); return true; }
  if ($('fimTreino').classList.contains('on')) { $('bFimMenu').click(); return true; }
  if (game && game.mode !== 'demo' && game.state !== 'end') { togglePause(); return true; }
  if (!$('menu').classList.contains('on')) { show('menu'); startDemo(); return true; }
  return false;
};
addEventListener('keydown', e => {
  if (!$('fim').classList.contains('on') || (e.code !== 'Enter' && e.code !== 'Space')) return;
  // A key still held from the match must not skip the result; a focused button (Menu) acts by itself.
  if (e.repeat) e.preventDefault();
  else if (!(e.target.closest && e.target.closest('button'))) { e.preventDefault(); start(lastMode); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && game && game.mode !== 'demo' && !game.paused && game.state !== 'end') togglePause(); });

const ro = new ResizeObserver(resize);
ro.observe(cv);

// ---------- lessons (CP-012) ----------
// Four short lessons on the real board: each one prepares the grid, gives one pair and checks what
// happened after everything settled. A miss puts the same board back. Colors: 0 red, 1 yellow,
// 2 green, 3 blue; P = stone. alvo = cells where the pair should land (column, row counted from the bottom).
const LICOES = [
  { grid: ['....00'], par: [0, 0], alvo: [[3, 0], [3, 1]], ok: p => p.maxChain >= 1 },
  { grid: ['333111'], par: [3, 1], alvo: [[2, 1], [3, 1]], ok: p => p.grid.every(c => !c) },
  { grid: ['.000..', '0222..'], par: [2, 1], alvo: [[4, 0], [4, 1]], ok: p => p.maxChain >= 2 },
  { grid: ['..111.', 'P.3331'], par: [3, 2], alvo: [[1, 0], [1, 1]], vem: 4, ok: p => p.maxChain >= 2 },
];
let primeiraVez = false;
try { primeiraVez = !localStorage.getItem('chuva:treino-visto') && !localStorage.getItem('chuva:cfg'); } catch (e) {}
function treinoVisto() { try { localStorage.setItem('chuva:treino-visto', '1'); } catch (e) {} }
function startTreino() {
  const roteiro = {
    i: 0, fase: 'nova', alvo: null,
    next(p) {
      const g = p.game;
      if (this.fase === 'jogando') { // the pair landed and everything settled
        const ok = LICOES[this.i].ok(p);
        this.fase = ok ? 'bom' : 'quase';
        if (ok) { this.i++; sfx.win(); } else tone(260, 0.2, 'sine', 0.1, 180);
        this.alvo = null; p.state = 'wait'; g.espera = ok ? 1.3 : 1.1;
        desenharBarra();
        return;
      }
      if (this.i >= LICOES.length) { p.state = 'wait'; treinoVisto(); $('licao').hidden = true; $('bPausa').hidden = true; show('fimTreino'); return; }
      const l = LICOES[this.i];
      p.setBoard(l.grid); p.pending = l.vem || 0; p.givePiece(l.par);
      this.alvo = l.alvo.map(([x, y]) => [x, ROWS - 1 - y]);
      this.fase = 'jogando';
      desenharBarra();
    },
  };
  game = new Game('treino', roteiro);
  show(null);
  document.body.classList.add('jogando');
  $('licao').hidden = false; $('bPausa').hidden = false;
  computeLayout(); buildPads(); scoreLine(); desenharBarra(); resize();
}
function desenharBarra() {
  if (!game || game.mode !== 'treino') return;
  const { i, fase } = game.script, feito = fase === 'bom';
  const n = Math.min(feito ? i - 1 : i, LICOES.length - 1);
  $('licaoN').textContent = `${n + 1}/${LICOES.length}`;
  const modo = document.body.classList.contains('toque') ? 't' : 'k';
  $('licaoT').textContent = feito ? t('bom') : fase === 'quase' ? t('quase') : t('l' + (n + 1)) + (n < 2 ? ' ' + t('l' + (n + 1) + modo) : '');
  $('licao').dataset.fase = fase;
}

// ---------- rules figures ----------
// Small looping boards in "How to play", played by the same engine and art as the match, so they
// follow the chosen look and need no image or GIF files.
const FIGURAS = {
  fig1: { grid: ['000...'], par: [0, 1], x: 3 },
  fig2: { grid: ['.000..', '0222..'], par: [2, 1], x: 4 },
  fig3: { grid: ['.PP...', 'P333..'], par: [3, 1], x: 4 },
};
let figs = [];
// Runs fn with the drawing globals pointing at one figure, then puts the match back.
function onStage(f, fn) {
  const antes = [ctx, W, H, C.COLS, C.ROWS - 1];
  ctx = f.ctx; W = f.w; H = f.h; C.setSize(6, 5); COLS = C.COLS; ROWS = C.ROWS;
  try { fn(); } finally {
    [ctx, W, H] = antes; C.setSize(antes[3], antes[4]); COLS = C.COLS; ROWS = C.ROWS;
  }
}
function figuras(on) {
  figs = [];
  if (!on) return;
  requestAnimationFrame(() => {
    if (!$('ajuda').classList.contains('on')) return;
    for (const id in FIGURAS) {
      const el = $(id), r = el.getBoundingClientRect(), d = FIGURAS[id];
      el.width = Math.round(r.width * dpr); el.height = Math.round(r.height * dpr);
      const f = { ctx: el.getContext('2d'), w: r.width, h: r.height };
      onStage(f, () => {
        const roteiro = {
          next(p) {
            if (this.jogou) { this.jogou = false; p.state = 'wait'; p.game.espera = 1.2; return; }
            p.setBoard(d.grid); p.givePiece(d.par);
            p.ai = { x: d.x, rot: 0, t: 0.5, step: 0.22, soft: false, stuck: 0 };
            this.jogou = true;
          },
        };
        f.g = new Game('fig', roteiro);
        const s = Math.min((r.width - 10) / 6, (r.height - 10) / 5);
        f.g.layout = [{ s, bx: (r.width - 6 * s) / 2, py: 0, ph: 0, by: (r.height - 5 * s) / 2, next: { mode: 'none' }, score: false }];
      });
      figs.push(f);
    }
    // stones on their way: one of each kind, drawn once
    const el = $('fig4'), r = el.getBoundingClientRect(), s = Math.min(r.width / 6, r.height / 1.1);
    el.width = Math.round(r.width * dpr); el.height = Math.round(r.height * dpr);
    const antes = ctx; ctx = el.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPending({ pending: 131, bump: 0 }, { s, bx: (r.width - 4.7 * s) / 2, py: 0, ph: r.height, next: { mode: 'none' } }, 0);
    ctx = antes;
  });
}

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (game) game.update(dt);
  draw(game, game && game.paused ? 0 : dt, now);
  for (const f of figs) onStage(f, () => { f.g.update(dt); draw(f.g, dt, now); });
  requestAnimationFrame(frame);
}
applyVisual();
startDemo();
if (primeiraVez) show('boas');
resize();
requestAnimationFrame(frame);
if (window.claude && window.claude.hot) window.claude.hot.snapshot(() => settings);
}
