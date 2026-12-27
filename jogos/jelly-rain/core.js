// Jelly Rain — game rules and CPU (no DOM). Runs in the browser and in Node.
// Grid: 6 columns x 13 rows; row 0 is hidden (above the board), rows 1..12 are visible.
(function (root) {
  'use strict';

  // Board size is a menu option (6x12 classic, 8x14, 10x16): call setSize before a match.
  let COLS = 6, ROWS = 13, SPAWN_X = 2;
  const EMPTY = -1, STONE = 9, DEATH_ROW = 1;
  const SIZES = { classico: [6, 12], grande: [8, 14], enorme: [10, 16] };

  // Satellite offset for each rotation: 0 up, 1 right, 2 down, 3 left.
  const ROT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const CHAIN_POWER = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512];
  const COLOR_BONUS = [0, 0, 3, 6, 12, 24];
  const groupBonus = n => (n <= 4 ? 0 : n >= 11 ? 10 : n - 3);

  function chainStepScore(chain, groupSizes, colorCount) {
    let cleared = 0, gb = 0;
    for (const n of groupSizes) { cleared += n; gb += groupBonus(n); }
    let mult = CHAIN_POWER[Math.min(chain - 1, CHAIN_POWER.length - 1)] + COLOR_BONUS[colorCount] + gb;
    mult = Math.max(1, Math.min(999, mult));
    return 10 * cleared * mult;
  }

  // Stones sent by one step of a chain (CP-002; revised twice on 2026-12-20: the classic formula
  // sent too many, the first table too few). Each drop beyond 4 in a group = 1, each extra group in
  // the same step = 1, plus the combo bonus; then scaled by board width, so a combo fills the same
  // number of rows on any board. On 6 columns, groups of 4 in a combo:
  // 2 → 4 stones, 3 → 10, 4 → 20, 5 → 34, 6 → 52 (8 columns: 5, 13, 27, 45, 69).
  const CHAIN_STONES = [0, 0, 4, 6, 10, 14, 18, 24, 30, 36, 44, 52];
  function stepStones(chain, groupSizes) {
    let n = groupSizes.length - 1;
    for (const g of groupSizes) n += Math.max(0, g - 4);
    n += chain < CHAIN_STONES.length ? CHAIN_STONES[chain] : CHAIN_STONES[CHAIN_STONES.length - 1] + 8 * (chain - CHAIN_STONES.length + 1);
    return Math.round(n * COLS / 6);
  }

  // Seeded RNG so both players get the same sequence of pairs.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeSequence(seed, colors) {
    const r = rng(seed), list = [];
    return function get(i) {
      while (list.length <= i) {
        // First two pairs use only 3 colors, so nobody gets a lucky start.
        const n = list.length < 2 ? Math.min(3, colors) : colors;
        list.push([Math.floor(r() * n), Math.floor(r() * n)]);
      }
      return list[i];
    };
  }

  // ---------- grid helpers on Int8Array ----------
  const at = (x, y) => y * COLS + x;
  const newGrid = () => new Int8Array(COLS * ROWS).fill(EMPTY);

  function topEmpty(g, x) { // lowest empty row in column x, or -1 if full
    for (let y = ROWS - 1; y >= 0; y--) if (g[at(x, y)] === EMPTY) return y;
    return -1;
  }

  function gravity(g) {
    for (let x = 0; x < COLS; x++) {
      let w = ROWS - 1;
      for (let y = ROWS - 1; y >= 0; y--) {
        const v = g[at(x, y)];
        if (v !== EMPTY) { if (w !== y) { g[at(x, w)] = v; g[at(x, y)] = EMPTY; } w--; }
      }
    }
  }

  // Groups of 4+ same color in the visible rows. Returns [{cells:[i...], color}]
  let seen = new Uint8Array(COLS * ROWS), stack = new Int16Array(COLS * ROWS);
  function findGroups(g, min) {
    min = min || 4;
    seen.fill(0);
    const out = [];
    for (let y = 1; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = at(x, y), c = g[i];
      if (c === EMPTY || c === STONE || seen[i]) continue;
      let sp = 0; stack[sp++] = i; seen[i] = 1;
      const cells = [];
      while (sp) {
        const j = stack[--sp]; cells.push(j);
        const jx = j % COLS, jy = (j / COLS) | 0;
        if (jx > 0) push(j - 1); if (jx < COLS - 1) push(j + 1);
        if (jy > 1) push(j - COLS); if (jy < ROWS - 1) push(j + COLS);
      }
      if (cells.length >= min) out.push({ cells, color: c });
      function push(k) { if (!seen[k] && g[k] === c) { seen[k] = 1; stack[sp++] = k; } }
    }
    return out;
  }

  // Cells to clear for these groups: the groups plus stones touching them (visible rows only).
  function clearSet(g, groups) {
    const set = new Set();
    for (const gr of groups) for (const i of gr.cells) {
      set.add(i);
      const x = i % COLS, y = (i / COLS) | 0;
      for (const [dx, dy] of ROT) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= COLS || ny < 1 || ny >= ROWS) continue;
        if (g[at(nx, ny)] === STONE) set.add(at(nx, ny));
      }
    }
    return set;
  }

  // Resolve every chain in place. Returns {chains, score, stones}.
  function resolve(g) {
    let chains = 0, score = 0, stones = 0;
    for (;;) {
      const groups = findGroups(g);
      if (!groups.length) break;
      chains++;
      const colors = new Set(groups.map(gr => gr.color)).size;
      const sizes = groups.map(gr => gr.cells.length);
      score += chainStepScore(chains, sizes, colors);
      stones += stepStones(chains, sizes);
      for (const i of clearSet(g, groups)) g[i] = EMPTY;
      gravity(g);
    }
    return { chains, score, stones };
  }

  // Drop a pair as the player would place it. Returns false if it does not fit.
  function placePair(g, x, rot, c0, c1) {
    const [dx, dy] = ROT[rot];
    const x1 = x + dx;
    if (x < 0 || x >= COLS || x1 < 0 || x1 >= COLS) return false;
    // Lower cell first when stacked in one column.
    const order = dy === 1 ? [[x1, c1], [x, c0]] : [[x, c0], [x1, c1]];
    for (const [cx, c] of order) {
      const y = topEmpty(g, cx);
      if (y < 0) continue; // falls off the top: lost, like in the real piece lock
      g[at(cx, y)] = c;
    }
    return true;
  }

  // Can a pair spawning at SPAWN_X reach column x (and x1) without hitting a tall column?
  function reachable(g, x, rot) {
    const x1 = x + ROT[rot][0];
    const lo = Math.min(SPAWN_X, x, x1), hi = Math.max(SPAWN_X, x, x1);
    for (let c = lo; c <= hi; c++) if (g[at(c, 1)] !== EMPTY) return false;
    return true;
  }

  function placements() {
    const out = [];
    for (let rot = 0; rot < 4; rot++) for (let x = 0; x < COLS; x++) {
      const x1 = x + ROT[rot][0];
      if (x1 >= 0 && x1 < COLS) out.push({ x, rot });
    }
    return out;
  }
  let ALL_PLACEMENTS = placements();

  function setSize(cols, visibleRows) {
    COLS = cols; ROWS = visibleRows + 1; SPAWN_X = Math.floor((cols - 1) / 2);
    seen = new Uint8Array(COLS * ROWS); stack = new Int16Array(COLS * ROWS);
    ALL_PLACEMENTS = placements();
  }

  // Stones that land on a board at once: at most 5 rows.
  const maxDrop = () => 5 * COLS;
  // Stones that land on a board: Returns per-column counts.
  function stoneColumns(n, rand) {
    const per = Math.floor(n / COLS), rest = n % COLS;
    const cols = new Array(COLS).fill(per);
    const idx = Array.from({ length: COLS }, (_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    for (let i = 0; i < rest; i++) cols[idx[i]]++;
    return cols;
  }

  // ---------- CPU ----------
  // Five steps, each a little stronger (2026-12-20: the jump from Fácil to Médio was too big).
  // noise/blunder = mistakes; potential = how much it builds for combos; target = smallest combo it
  // fires on purpose; think/step = seconds before the first move and between moves (human feel).
  const LEVELS = {
    facil:   { name: 'Fácil',   think: 0.34, step: 0.24, noise: 70, potential: 0,    target: 1, patience: 0,    lookahead: false, blunder: 0.22, softDrop: false },
    normal:  { name: 'Normal',  think: 0.29, step: 0.20, noise: 55, potential: 0.2,  target: 2, patience: 0.35, lookahead: false, blunder: 0.16, softDrop: false },
    medio:   { name: 'Médio',   think: 0.24, step: 0.16, noise: 40, potential: 0.45, target: 2, patience: 0.65, lookahead: false, blunder: 0.11, softDrop: true },
    dificil: { name: 'Difícil', think: 0.18, step: 0.12, noise: 22, potential: 0.75, target: 3, patience: 0.8,  lookahead: false, blunder: 0.05, softDrop: true },
    mestre:  { name: 'Mestre',  think: 0.10, step: 0.06, noise: 4,  potential: 1.2,  target: 3, patience: 1,    lookahead: true,  blunder: 0.01, softDrop: true },
  };

  // Columns around the entry are getting close to the X.
  const isTall = h => Math.max(h[SPAWN_X - 1], h[SPAWN_X], h[SPAWN_X + 1]) >= ROWS - 5;

  function heights(g) {
    const h = new Array(COLS);
    for (let x = 0; x < COLS; x++) h[x] = ROWS - 1 - topEmpty(g, x);
    return h;
  }

  // Best chain we could trigger by adding 1 or 2 of one color on top of a column.
  function potential(g, colors) {
    let best = 0, bestStones = 0;
    const t = new Int8Array(g.length);
    for (let x = 0; x < COLS; x++) {
      const y = topEmpty(g, x);
      if (y < 2) continue;
      // Only colors that touch the landing spot can start anything.
      const near = new Set();
      for (const [dx, dy] of ROT) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
          const v = g[at(nx, ny)];
          if (v !== EMPTY && v !== STONE) near.add(v);
        }
      }
      for (const c of near) {
        if (c >= colors) continue;
        for (let k = 1; k <= 2; k++) {
          t.set(g);
          t[at(x, y)] = c; if (k === 2) t[at(x, y - 1)] = c;
          const r = resolve(t);
          const val = r.chains - (k - 1) * 0.3;
          if (val > best) { best = val; bestStones = r.stones; }
        }
      }
    }
    return { chains: best, stones: bestStones };
  }

  function evaluate(g, lv, colors) {
    if (g[at(SPAWN_X, DEATH_ROW)] !== EMPTY) return -1e6;
    const h = heights(g);
    let v = 0;
    for (let x = 0; x < COLS; x++) {
      v -= h[x] * h[x] * 0.18;
      const lim = ROWS - 4, d = Math.abs(x - SPAWN_X);
      if (h[x] > lim) v -= (h[x] - lim) * (d === 0 ? 120 : d === 1 ? 60 : 25);
    }
    // Flat-ish valley shape helps building: small penalty for bumps.
    for (let x = 0; x < COLS - 1; x++) v -= Math.abs(h[x] - h[x + 1]) * 0.8;
    // Connections: groups of 2 and 3 are good.
    for (const gr of findGroups(g, 2)) v += gr.cells.length === 2 ? 3 : gr.cells.length === 3 ? 9 : 0;
    // Stones are bad.
    for (let i = COLS; i < g.length; i++) if (g[i] === STONE) v -= 1.5;
    if (lv.potential) {
      const p = potential(g, colors);
      v += lv.potential * (p.chains * p.chains * 9 + p.stones * 0.5);
    }
    return v;
  }

  // ctx: { pending (stones coming at us), danger (opponent close to topping out) }
  function fireValue(res, g, lv, ctx) {
    if (!res.chains) return 0;
    const h = heights(g);
    const tall = isTall(h);
    const target = ctx.eager ? 1 : lv.target;
    const want = res.chains >= target || tall || ctx.pending >= 3 || (ctx.oppTall && res.stones >= 2);
    if (want) return 120 + res.stones * 45 + Math.min(res.stones, ctx.pending) * 15;
    // Firing a small chain wastes what we built, unless we are an easy CPU.
    return target <= 1 ? 40 + res.stones * 30 : res.stones * 10 - 25 * res.chains;
  }

  function choose(...args) {
    const it = chooseSteps(...args);
    let r = it.next();
    while (!r.done) r = it.next();
    return r.value;
  }

  // The same search, pausing after each placement it evaluates, so the screen can spread it over
  // several frames. It works on its own copy of the board.
  function* chooseSteps(grid, pair, next, levelKey, colors, ctx, rand) {
    grid = grid.slice();
    const lv = LEVELS[levelKey];
    rand = rand || Math.random;
    ctx = Object.assign({ pending: 0 }, ctx);
    // Patience: chance of holding small chains to build a bigger one on this piece.
    ctx.eager = rand() >= (lv.patience === undefined ? 1 : lv.patience);
    const scored = [];
    for (const p of ALL_PLACEMENTS) {
      if (!reachable(grid, p.x, p.rot)) continue;
      if (pair[0] === pair[1] && p.rot >= 2) continue; // same as rot-2
      const g = Int8Array.from(grid);
      placePair(g, p.x, p.rot, pair[0], pair[1]);
      const res = resolve(g);
      const fire = fireValue(res, g, lv, ctx);
      const v = fire + evaluate(g, lv, colors) + (lv.noise ? (rand() - 0.5) * lv.noise : 0);
      scored.push({ x: p.x, rot: p.rot, v, g, fire });
      yield;
    }
    if (!scored.length) return { x: SPAWN_X, rot: 0 };
    scored.sort((a, b) => b.v - a.v);
    if (lv.lookahead && next) {
      for (const s of scored.slice(0, 6)) {
        let best = -1e9;
        if (s.v > -1e5) for (const p of ALL_PLACEMENTS) {
          if (!reachable(s.g, p.x, p.rot)) continue;
          const g2 = Int8Array.from(s.g);
          placePair(g2, p.x, p.rot, next[0], next[1]);
          const r2 = resolve(g2);
          const v2 = fireValue(r2, g2, lv, ctx) * 0.9 + evaluate(g2, lv, colors);
          if (v2 > best) best = v2;
          yield;
        }
        s.v = s.fire + best;
      }
      scored.sort((a, b) => b.v - a.v);
    }
    if (lv.blunder && rand() < lv.blunder) {
      const ok = scored.filter(s => s.v > -1e5).slice(0, 5);
      if (ok.length) return ok[Math.floor(rand() * ok.length)];
    }
    return scored[0];
  }

  const api = {
    get COLS() { return COLS; }, get ROWS() { return ROWS; }, get SPAWN_X() { return SPAWN_X; },
    EMPTY, STONE, DEATH_ROW, ROT, LEVELS, SIZES, setSize, maxDrop, isTall,
    chainStepScore, stepStones, rng, makeSequence, at, newGrid, topEmpty, gravity, findGroups, clearSet,
    resolve, placePair, reachable, stoneColumns, choose, chooseSteps, evaluate, potential, heights,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Chuva = api;
})(this);
