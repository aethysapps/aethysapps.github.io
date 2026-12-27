// Button League: physics, rules and penalty logic. No DOM; runs in the page and in Node.
// World units: pitch 100 wide x 138 long. Team 0 attacks y = 0, team 1 attacks y = 138.
const Regras = (() => {
  'use strict';
  const LARG = 100, COMP = 138, MX = 4.5, MY = 9.5;          // pitch and run-off up to the wooden rail
  const RB = 4.7, RD = 1.9, G0 = 33, G1 = 67, POSTE = 0.9; // button, ball, goal mouth
  const GW = 7.7, GH = 1.9, ALT_BOTAO = 2.1, ALT_GOL = 9.6, ALT_GOLEIRO = 6.4;
  const DT0 = 1 / 240, VMAX = 232, GRAV = 270;
  const MB = 1, MD = 0.2;                                      // masses
  const AT_BOTAO = 165;                                        // sliding friction, formica
  const BOLAS = { bola: { a: 34, k: 1.0 }, dado: { a: 78, k: 0.75 } };
  const CURVA_B = 0.052, CURVA_D = 0.06, W0 = 17;
  const N = 7;
  const FORMACOES = {
    '3-2-2': [[0.2, 0.2], [0.5, 0.17], [0.8, 0.2], [0.32, 0.32], [0.68, 0.32], [0.22, 0.45], [0.78, 0.45]],
    '2-3-2': [[0.3, 0.18], [0.7, 0.18], [0.14, 0.32], [0.5, 0.31], [0.86, 0.32], [0.3, 0.45], [0.7, 0.45]],
    '2-2-3': [[0.3, 0.18], [0.7, 0.18], [0.3, 0.32], [0.7, 0.32], [0.12, 0.45], [0.5, 0.4], [0.88, 0.45]],
    '4-2-1': [[0.12, 0.23], [0.37, 0.17], [0.63, 0.17], [0.88, 0.23], [0.3, 0.36], [0.7, 0.36], [0.5, 0.43]],
    '3-3-1': [[0.2, 0.2], [0.5, 0.16], [0.8, 0.2], [0.16, 0.36], [0.5, 0.32], [0.84, 0.36], [0.5, 0.44]],
    '1-3-3': [[0.5, 0.17], [0.16, 0.27], [0.5, 0.31], [0.84, 0.27], [0.16, 0.45], [0.5, 0.42], [0.84, 0.45]],
  };
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(6.2831853 * r());
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const golDe = (t) => (t === 0 ? 0 : COMP);                   // goal line that team t attacks
  const frente = (t) => (t === 0 ? -1 : 1);

  // ---- state
  function disco(t, n, r, m) { return { t, n, r, m, x: 0, y: 0, vx: 0, vy: 0, w: 0, a: 0, z: 0, vz: 0 }; }
  /** cfg: {formacoes:[a,b], lances, bola:'bola'|'dado', avisar, tabela, comeca} */
  function nova(cfg = {}) {
    const S = {
      d: [disco(-1, 0, RD, MD)], gk: [null, null], bola: cfg.bola || 'bola', avisar: cfg.avisar !== false, tabela: !!cfg.tabela,
      form: cfg.formacoes || ['3-2-2', '3-2-2'], vez: cfg.comeca || 0, saiu: cfg.comeca || 0, toques: 3, lances: 0, limite: cfg.lances || 40, tempo: 1, placar: [0, 0], aviso: false, fim: false, L: null, dt: DT0,
    };
    for (let t = 0; t < 2; t++) { for (let i = 0; i < N; i++) S.d.push(disco(t, i, RB, MB)); S.gk[t] = { x: 50, y: t === 0 ? COMP - 4.2 : 4.2 }; }
    saida(S, S.vez); return S;
  }
  const copiar = (S) => ({ ...S, d: S.d.map((o) => ({ ...o })), gk: S.gk.map((o) => ({ ...o })), placar: [...S.placar], L: S.L ? { ...S.L } : null });
  const parado = (S) => { for (const o of S.d) if (o.vx || o.vy || o.vz || o.z) return false; return true; };

  // ---- physics
  /** flick: {i: disc index, ang, f: 0..1, ef: -1..1 (where the pick presses the edge), cav: chip} */
  function aplicar(S, j) {
    const o = S.d[j.i], v = VMAX * Math.pow(lim(j.f, 0.02, 1), 0.75);
    o.vx = Math.cos(j.ang) * v; o.vy = Math.sin(j.ang) * v; o.w = -(j.ef || 0) * W0 * (0.45 + 0.55 * j.f);
    S.L = { i: j.i, t: o.t, cav: !!j.cav, bola: false, falta: null, ult: -1, ultT: -1, fora: null, gol: -1, tempo: 0, aviso: S.aviso, trave: false };
    return S;
  }
  function encosta(S, a, b, ia, ib, ev) {
    let nx = b.x - a.x, ny = b.y - a.y; const rr = a.r + b.r, d2 = nx * nx + ny * ny; if (d2 >= rr * rr) return;
    let d = Math.sqrt(d2); if (d < 1e-6) { nx = 0; ny = 1; d = 1; } else { nx /= d; ny /= d; }
    const L = S.L;
    if (ia === 0 && a.z > 0) { // ball in the air
      if (a.z >= ALT_BOTAO) return;
      if (a.vz < 0 && a.z > ALT_BOTAO - 0.9 && d < rr - 0.7) { a.z = ALT_BOTAO; a.vz = Math.max(-a.vz * 0.45, 24); a.vx -= nx * 16; a.vy -= ny * 16; toca(S, b, ib); ev && ev('cima', a.x, a.y, 30); return; }
    }
    const ma = 1 / a.m, mb = 1 / b.m, som = ma + mb, pen = (rr - d) / som;
    a.x -= nx * pen * ma; a.y -= ny * pen * ma; b.x += nx * pen * mb; b.y += ny * pen * mb;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn >= 0) return;
    const comBola = ia === 0, e = -vn < 5 ? 0 : comBola ? 0.62 : 0.86, jn = -(1 + e) * vn / som;
    a.vx -= jn * nx * ma; a.vy -= jn * ny * ma; b.vx += jn * nx * mb; b.vy += jn * ny * mb;
    const tx = -ny, ty = nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - b.w * b.r - a.w * a.r, mu = comBola ? 0.34 : 0.16;
    const jt = lim(-vt / (3 * som), -mu * jn, mu * jn);
    a.vx -= jt * tx * ma; a.vy -= jt * ty * ma; b.vx += jt * tx * mb; b.vy += jt * ty * mb;
    a.w -= 2 * jt * ma / a.r; b.w -= 2 * jt * mb / b.r;
    if (comBola) {
      if (L) {
        if (L.cav && ib === L.i && !L.bola) { const vb = Math.sqrt(a.vx * a.vx + a.vy * a.vy); a.vz = lim(vb * 0.42, 22, 55); a.z = 0.05; const c = vb > 170 ? 119 / vb : 0.7; a.vx *= c; a.vy *= c; a.w *= 0.4; }
        toca(S, b, ib);
      }
    } else if (L && !L.bola && !L.falta) {
      const o = ia === L.i ? b : ib === L.i ? a : null; if (o && o.t !== L.t) L.falta = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
    ev && ev(comBola ? 'bola' : 'botao', a.x + nx * a.r, a.y + ny * a.r, -vn);
  }
  function toca(S, b, ib) { const L = S.L; if (!L || L.fora || L.gol >= 0) return; L.bola = true; L.ult = ib; L.ultT = b.t; }
  /** circle against a solid axis-aligned box; true when it hit */
  function caixa(o, x0, y0, x1, y1, e) {
    const cx = lim(o.x, x0, x1), cy = lim(o.y, y0, y1); let nx = o.x - cx, ny = o.y - cy, d2 = nx * nx + ny * ny; if (d2 >= o.r * o.r) return 0;
    let d = Math.sqrt(d2);
    if (d < 1e-6) { const l = o.x - x0, r = x1 - o.x, a = o.y - y0, b = y1 - o.y, m = Math.min(l, r, a, b); nx = m === l ? -1 : m === r ? 1 : 0; ny = nx ? 0 : m === a ? -1 : 1; o.x += nx * (m + o.r); o.y += ny * (m + o.r); } else { nx /= d; ny /= d; o.x = cx + nx * o.r; o.y = cy + ny * o.r; }
    const vn = o.vx * nx + o.vy * ny; if (vn >= 0) return 0;
    const k = -vn < 5 ? 1 : 1 + e; o.vx -= k * vn * nx; o.vy -= k * vn * ny;
    const tx = -ny, ty = nx, vt = o.vx * tx + o.vy * ty + 0; o.vx -= vt * 0.12 * tx; o.vy -= vt * 0.12 * ty; o.w *= 0.7; return -vn;
  }
  const dentroGol = (x) => x > G0 && x < G1;
  function passo(S, ev) {
    const d = S.d, L = S.L, tb = BOLAS[S.bola], DT = S.dt; let algum = false, ult = 0;
    for (let i = 0; i < d.length; i++) {
      const o = d[i], v2 = o.vx * o.vx + o.vy * o.vy; if (!v2 && !o.vz && !o.z) continue; algum = true; ult = i;
      const v = Math.sqrt(v2), noAr = o.z > 0;
      if (!noAr) {
        const dv = (i === 0 ? tb.a + tb.k * v : AT_BOTAO) * DT;
        if (v <= dv) { o.vx = 0; o.vy = 0; o.w = 0; }
        else {
          const g = (i === 0 ? CURVA_D : CURVA_B) * o.w * DT, k = 1 - dv / v, x = o.vx;
          o.vx = (o.vx - o.vy * g) * k; o.vy = (o.vy + x * g) * k; o.w *= i === 0 ? S.dt > DT0 ? 0.98903 : 0.9945 : S.dt > DT0 ? 0.99162 : 0.9958;
        }
      } else { o.vz -= GRAV * DT; o.z += o.vz * DT; if (o.z <= 0) { o.z = 0; if (o.vz < -26) { o.vz *= -0.42; o.z = 0.01; ev && ev('quica', o.x, o.y, o.vz * 2); } else o.vz = 0; } }
      o.x += o.vx * DT; o.y += o.vy * DT; o.a += o.w * DT;
    }
    if (!algum) return false;
    if (L) L.tempo += DT;
    for (let i = 0; i < d.length; i++) {
      const a = d[i], ma = a.vx || a.vy || a.z;
      if (!ma && i >= ult) continue;
      for (let j = i + 1; j < d.length; j++) { const b = d[j]; if (!ma && !b.vx && !b.vy) continue; const dx = b.x - a.x, rr = a.r + b.r; if (dx > rr || dx < -rr) continue; const dy = b.y - a.y; if (dy > rr || dy < -rr) continue; encosta(S, a, b, i, j, ev); }
    }
    for (let i = 0; i < d.length; i++) {
      const o = d[i]; if (!o.vx && !o.vy && !o.z) continue;
      if (i === 0) { bolaNaBorda(S, o, L, ev); continue; }
      let h = 0; const r = o.r;
      if (o.x < r - MX) { o.x = r - MX; if (o.vx < 0) { h = -o.vx; o.vx *= -0.62; o.vy *= 0.94; } } else if (o.x > LARG + MX - r) { o.x = LARG + MX - r; if (o.vx > 0) { h = o.vx; o.vx *= -0.62; o.vy *= 0.94; } }
      if (o.y < r - MY) { o.y = r - MY; if (o.vy < 0) { h = -o.vy; o.vy *= -0.62; o.vx *= 0.94; } } else if (o.y > COMP + MY - r) { o.y = COMP + MY - r; if (o.vy > 0) { h = o.vy; o.vy *= -0.62; o.vx *= 0.94; } }
      if (o.y < r + 0.1) h = caixa(o, G0 - POSTE, -MY - 9, G1 + POSTE, 0, 0.4) || h; else if (o.y > COMP - r - 0.1) h = caixa(o, G0 - POSTE, COMP, G1 + POSTE, COMP + MY + 9, 0.4) || h;
      for (const g of S.gk) if (Math.abs(o.y - g.y) < r + GH && Math.abs(o.x - g.x) < r + GW) h = caixa(o, g.x - GW, g.y - GH, g.x + GW, g.y + GH, 0.45) || h;
      if (h > 6) ev && ev('madeira', o.x, o.y, h);
    }
    return !(L && L.tempo > 9 && parar(S));
  }
  function parar(S) { for (const o of S.d) { o.vx = o.vy = o.vz = o.z = o.w = 0; } return true; }
  function bolaNaBorda(S, o, L, ev) {
    const r = o.r;
    if (L && L.gol >= 0) { // inside the net
      const y0 = L.gol === 0 ? -MY + r : COMP + 0.4, y1 = L.gol === 0 ? -0.4 : COMP + MY - r;
      if (o.x < G0 + r) { o.x = G0 + r; o.vx *= -0.2; o.vy *= 0.5; } if (o.x > G1 - r) { o.x = G1 - r; o.vx *= -0.2; o.vy *= 0.5; }
      if (o.y < y0) { o.y = y0; o.vy *= -0.15; o.vx *= 0.4; } if (o.y > y1) { o.y = y1; o.vy *= -0.15; o.vx *= 0.4; }
      return;
    }
    let h = 0;
    for (let t = 0; t < 2; t++) {
      const g = S.gk[t]; if (o.z > ALT_GOLEIRO || Math.abs(o.y - g.y) > r + GH || Math.abs(o.x - g.x) > r + GW) continue;
      const b = caixa(o, g.x - GW, g.y - GH, g.x + GW, g.y + GH, 0.38); if (b) { ev && ev('goleiro', o.x, o.y, b); if (L && !L.fora) { L.ult = 100 + t; L.ultT = t; L.bola = true; } }
    }
    if (o.z < ALT_GOL) for (const py of [0, COMP]) if (Math.abs(o.y - py) < 4) for (const px of [G0, G1]) {
      const nx0 = o.x - px, ny0 = o.y - py, d2 = nx0 * nx0 + ny0 * ny0, rr = r + POSTE; if (d2 >= rr * rr || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = nx0 / d, ny = ny0 / d; o.x = px + nx * rr; o.y = py + ny * rr; const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= 1.7 * vn * nx; o.vy -= 1.7 * vn * ny; if (L) L.trave = true; ev && ev('trave', px, py, -vn); }
    }
    const naBoca = dentroGol(o.x) && o.z < ALT_GOL;
    if (L && !L.fora && (o.y < -r || o.y > COMP + r)) {
      if (naBoca) { L.gol = o.y < 0 ? 0 : 1; o.z = 0; o.vz = 0; ev && ev('rede', o.x, o.y, Math.abs(o.vy)); return; }
      if (!S.tabela || o.z > 0) L.fora = { l: 'fundo', x: o.x, y: o.y < 0 ? 0 : COMP };
    }
    if (S.tabela && o.z < 4) { // boards on the line: the ball stays in play
      if (o.x < r) { o.x = r; if (o.vx < 0) { h = -o.vx; o.vx *= -0.68; } } else if (o.x > LARG - r) { o.x = LARG - r; if (o.vx > 0) { h = o.vx; o.vx *= -0.68; } }
      if (!naBoca && !(L && L.fora)) { if (o.y < r) { o.y = r; if (o.vy < 0) { h = -o.vy; o.vy *= -0.68; } } else if (o.y > COMP - r) { o.y = COMP - r; if (o.vy > 0) { h = o.vy; o.vy *= -0.68; } } }
    } else {
      if (L && !L.fora && (o.x < -r || o.x > LARG + r)) L.fora = { l: 'lado', x: o.x < 0 ? 0 : LARG, y: lim(o.y, 4, COMP - 4) };
      if (o.x < r - MX) { o.x = r - MX; if (o.vx < 0) { h = -o.vx; o.vx *= -0.4; } } else if (o.x > LARG + MX - r) { o.x = LARG + MX - r; if (o.vx > 0) { h = o.vx; o.vx *= -0.4; } }
      if (o.y < r - MY) { o.y = r - MY; if (o.vy < 0) { h = -o.vy; o.vy *= -0.4; } } else if (o.y > COMP + MY - r) { o.y = COMP + MY - r; if (o.vy > 0) { h = o.vy; o.vy *= -0.4; } }
      if (L && L.fora) { if (o.y < r) caixa(o, G0 - POSTE, -MY - 9, G1 + POSTE, -1.2, 0.2); else if (o.y > COMP - r) caixa(o, G0 - POSTE, COMP + 1.2, G1 + POSTE, COMP + MY + 9, 0.2); }
    }
    if (h > 5) ev && ev('madeira', o.x, o.y, h * 0.5);
  }
  const rolar = (S) => { let n = 0; while (passo(S) && n++ < 2400); return S; };

  // ---- placing pieces by hand (restarts)
  function separar(S, fixos = []) {
    const d = S.d;
    for (let k = 0; k < 60; k++) {
      let mexeu = false;
      for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) {
        const a = d[i], b = d[j], rr = a.r + b.r + 0.15; let dx = b.x - a.x, dy = b.y - a.y; const q = dx * dx + dy * dy; if (q >= rr * rr) continue;
        let m = Math.sqrt(q); if (m < 1e-4) { dx = 1; dy = 0; m = 1; } const fa = i === 0 || fixos.includes(i), fb = fixos.includes(j), p = rr - m; if (fa && fb) continue; mexeu = true;
        const pa = fa ? 0 : fb ? 1 : 0.5; a.x -= dx / m * p * pa; a.y -= dy / m * p * pa; b.x += dx / m * p * (1 - pa); b.y += dy / m * p * (1 - pa);
      }
      for (let i = 1; i < d.length; i++) {
        const o = d[i], x = o.x, y = o.y; o.x = lim(o.x, o.r - MX, LARG + MX - o.r); o.y = lim(o.y, o.r - MY, COMP + MY - o.r);
        caixa(o, G0 - POSTE, -MY - 9, G1 + POSTE, 0, 0); caixa(o, G0 - POSTE, COMP, G1 + POSTE, COMP + MY + 9, 0);
        for (const g of S.gk) caixa(o, g.x - GW, g.y - GH, g.x + GW, g.y + GH, 0); o.vx = o.vy = 0; if (Math.abs(x - o.x) + Math.abs(y - o.y) > 1e-3) mexeu = true;
      }
      if (!mexeu) break;
    }
  }
  function limparBola(S) { const b = S.d[0]; b.vx = b.vy = b.w = b.z = b.vz = 0; }
  /** puts the ball at x,y, opponents at least `raio` away, and one button of team t right behind it, looking at (ox, oy) */
  function cobranca(S, t, x, y, ox, oy, raio = 13, quem = -1) {
    const b = S.d[0]; limparBola(S); b.x = x; b.y = y;
    let q = quem; if (q < 0) { let m = 1e9; for (let i = 1; i < S.d.length; i++) { const o = S.d[i]; if (o.t !== t) continue; const v = Math.hypot(o.x - x, o.y - y); if (v < m) { m = v; q = i; } } }
    for (let i = 1; i < S.d.length; i++) { const o = S.d[i], dx = o.x - x, dy = o.y - y, m = Math.hypot(dx, dy) || 1, min = o.t === t ? 8 : raio; if (i !== q && m < min) { o.x = x + dx / m * min; o.y = y + dy / m * min; } }
    const base = Math.atan2(y - oy, x - ox), dist = RB + RD + 3; let ang = base;
    for (let k = 0; k < 24; k++) { const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13, px = x + Math.cos(a) * dist, py = y + Math.sin(a) * dist; if (px > RB - MX && px < LARG + MX - RB && py > RB - MY && py < COMP + MY - RB && !(px > G0 - RB && px < G1 + RB && (py < RB || py > COMP - RB))) { ang = a; break; } }
    const o = S.d[q]; o.x = x + Math.cos(ang) * dist; o.y = y + Math.sin(ang) * dist; separar(S, [q]); return q;
  }
  function formar(S, t, avanco = 1) {
    const f = FORMACOES[S.form[t]] || FORMACOES['3-2-2'];
    for (let i = 0; i < N; i++) { const o = S.d[1 + t * N + i], [fx, fy] = f[i], y = fy * avanco * COMP; o.x = t === 0 ? fx * LARG : (1 - fx) * LARG; o.y = t === 0 ? COMP - y : y; o.vx = o.vy = o.w = 0; }
    S.gk[t].x = 50; S.gk[t].y = t === 0 ? COMP - 4.2 : 4.2;
  }
  function saida(S, t) { formar(S, 0); formar(S, 1); S.vez = t; S.toques = 3; S.aviso = false; cobranca(S, t, 50, COMP / 2, 50, COMP / 2 + frente(t) * 30, 17, 1 + t * N + maisCentral(S, t)); }
  function maisCentral(S, t) { let q = 0, m = 1e9; for (let i = 0; i < N; i++) { const o = S.d[1 + t * N + i], v = Math.hypot(o.x - 50, o.y - COMP / 2); if (v < m) { m = v; q = i; } } return q; }
  function tiroDeMeta(S, t, lado) { formar(S, t, 1.42); formar(S, 1 - t, 1.12); S.vez = t; S.toques = 3; S.aviso = false; const y = t === 0 ? COMP - 15 : 15; cobranca(S, t, lado, y, 50, COMP / 2, 22); }
  const dono = (S, t) => { S.vez = t; S.toques = 3; S.aviso = false; };

  /** call when everything stopped. Returns {tipo, t (team that benefits / scored), quem} and prepares the next touch */
  function resolver(S) {
    const L = S.L, t = L.t, o = 1 - t; let r; parar(S); S.L = null; S.lances++;
    const marcou = L.gol >= 0 ? L.gol : -1, voltar = () => { const g = S.gk; for (let k = 0; k < 2; k++) { g[k].x = 50; g[k].y = k === 0 ? COMP - 4.2 : 4.2; } separar(S); };
    if (marcou >= 0) {
      const contra = marcou !== t, vale = contra || !S.avisar || L.aviso;
      if (vale) { S.placar[marcou]++; r = { tipo: 'gol', t: marcou, quem: autor(L, S, marcou), contra: L.ultT !== marcou && L.ult < 100 && contra }; saida(S, 1 - marcou); }
      else { r = { tipo: 'naovale', t: o }; tiroDeMeta(S, o, 40); }
    } else if (L.falta) {
      const f = L.falta, area = f.x > 21 && f.x < 79 && (t === 0 ? f.y > COMP - 25 : f.y < 25);
      dono(S, o); voltar();
      if (area) { r = { tipo: 'penalti', t: o }; armarPenalti(S, o, false); S.toques = 1; }
      else { r = { tipo: 'falta', t: o }; const alvo = golDe(o); cobranca(S, o, lim(f.x, 5, LARG - 5), lim(f.y, 12, COMP - 12), 50, alvo, 17); }
    } else if (L.fora) {
      const u = L.ultT < 0 ? t : L.ultT, p = 1 - u;
      if (L.fora.l === 'lado') { r = { tipo: 'lateral', t: p }; dono(S, p); voltar(); const x = L.fora.x ? LARG - 3.2 : 3.2; cobranca(S, p, x, lim(L.fora.y, 8, COMP - 8), 50, lim(L.fora.y + frente(p) * 34, 10, COMP - 10), 14); }
      else {
        const defende = L.fora.y === 0 ? 1 : 0;
        if (p === defende) { r = { tipo: 'meta', t: p }; tiroDeMeta(S, p, L.fora.x < 50 ? 36 : 64); if (L.aviso) r.chute = true; }
        else { r = { tipo: 'escanteio', t: p }; dono(S, p); voltar(); cobranca(S, p, L.fora.x < 50 ? 3 : LARG - 3, defende === 1 ? 3 : COMP - 3, 50, defende === 1 ? 22 : COMP - 22, 18); }
      }
    } else if (L.ult >= 100) { const p = L.ultT; r = { tipo: 'defesa', t: p }; dono(S, p); voltar(); const b = S.d[0]; cobranca(S, p, lim(b.x, 28, 72), p === 0 ? COMP - 16 : 16, 50, COMP / 2, 17); }
    else if (L.ultT === o) { r = { tipo: 'cortou', t: o, quem: L.ult }; dono(S, o); if (L.aviso) voltar(); }
    else if (L.aviso) { r = { tipo: 'chutefora', t: o }; dono(S, o); voltar(); }
    else { S.toques--; if (S.toques > 0) r = { tipo: L.bola ? (L.ult !== L.i ? 'passe' : 'toque') : 'semBola', t, quem: L.ult > 0 ? L.ult : L.i }; else { r = { tipo: 'acabou', t: o }; dono(S, o); } }
    { // ball asleep in the goal area of the side to play: the keeper hands it out
      const p = S.vez, b = S.d[0], fundo = p === 0 ? COMP - b.y : b.y; if (['cortou', 'chutefora', 'acabou', 'passe', 'toque', 'semBola'].includes(r.tipo) && fundo < 11 && b.x > 28 && b.x < 72) { voltar(); cobranca(S, p, lim(b.x, 30, 70), p === 0 ? COMP - 16 : 16, 50, COMP / 2, 17); r.repos = true; }
    }
    r.trave = L.trave; r.de = t; r.i = L.i; r.cav = L.cav;
    const trocou = r.t !== t || r.tipo === 'gol', meio = Math.ceil(S.limite / 2);
    if (trocou && S.tempo === 1 && S.lances >= meio) { S.tempo = 2; S.lances = Math.max(S.lances, meio); r.intervalo = true; saida(S, 1 - S.saiu); }
    else if (trocou && S.lances >= S.limite) { r.apito = true; S.fim = true; }
    return r;
  }
  function autor(L, S, t) { if (L.ult > 0 && L.ult < 100 && S.d[L.ult].t === t) return L.ult; return S.d[L.i].t === t ? L.i : -1; }
  const minuto = (S) => { const m = Math.ceil(S.limite / 2); return S.tempo === 1 ? Math.min(45, Math.round(S.lances / m * 45)) : Math.min(90, 45 + Math.round((S.lances - m) / (S.limite - m) * 45)); };

  // ---- announcing the shot
  const podeAvisar = (S) => { const y = S.d[0].y; return S.vez === 0 ? y < COMP * 0.44 : y > COMP * 0.56; };
  /** keeper stays inside the small area in front of his own goal */
  function porGoleiro(S, t, x, y) { const g = S.gk[t]; g.x = lim(x, G0 + 2.4, G1 - 2.4); const f = lim(t === 0 ? COMP - y : y, 2.6, 8.4); g.y = t === 0 ? COMP - f : f;
    const b = S.d[0]; if (Math.abs(b.x - g.x) < GW + RD + 0.1 && Math.abs(b.y - g.y) < GH + RD + 0.1) { g.y = t === 0 ? COMP - 2.6 : 2.6; if (Math.abs(b.y - g.y) < GH + RD + 0.1) g.x = b.x + (b.x < 50 ? 1 : -1) * (GW + RD + 0.3); } }

  // ---- penalties
  /** ball on the spot, one kicker, everybody else out of the way */
  function armarPenalti(S, t, disputa = true, quem = 0) {
    const y = t === 0 ? 27 : COMP - 27, q = 1 + t * N + quem; let k = 0;
    if (disputa) { for (let i = 1; i < S.d.length; i++) if (i !== q) { const o = S.d[i], c = k++; o.x = 10 + (c % 7) * 13.3; o.y = t === 0 ? 78 + Math.floor(c / 7) * 14 : COMP - 78 - Math.floor(c / 7) * 14; o.vx = o.vy = o.w = 0; } }
    else for (let i = 1; i < S.d.length; i++) { const o = S.d[i], f = t === 0 ? o.y : COMP - o.y; if (i !== q && f < 44 && o.x > 14 && o.x < 86) { o.y = t === 0 ? 44 + (i % 3) * 3 : COMP - 44 - (i % 3) * 3; } }
    dono(S, t); S.toques = 1; S.aviso = true; for (let g = 0; g < 2; g++) { S.gk[g].x = 50; S.gk[g].y = g === 0 ? COMP - 4.2 : 4.2; }
    cobranca(S, t, 50, y, 50, golDe(t), 14, q); return q;
  }
  /** shoot-out bookkeeping: P = {g:[[1,0,..],[..]], vez}; returns winner or -1 */
  function vencedorPenaltis(P, serie = 5) {
    const [a, b] = P.g, sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0);
    if (a.length <= serie && b.length <= serie) { if (sa > sb + serie - b.length) return 0; if (sb > sa + serie - a.length) return 1; return a.length === serie && b.length === serie && sa !== sb ? (sa > sb ? 0 : 1) : -1; }
    return a.length === b.length && sa !== sb ? (sa > sb ? 0 : 1) : -1;
  }
  return { LARG, COMP, MX, MY, RB, RD, G0, G1, GW, GH, POSTE, DT: DT0, VMAX, N, MB, MD, AT_BOTAO, BOLAS, ALT_GOL, ALT_GOLEIRO, FORMACOES, sorte, gauss, lim, golDe, frente, nova, copiar, parado, aplicar, passo, rolar, parar, separar, cobranca, formar, saida, resolver, minuto, podeAvisar, porGoleiro, armarPenalti, vencedorPenaltis, tiroDeMeta };
})();
if (typeof module !== 'undefined') module.exports = Regras;
