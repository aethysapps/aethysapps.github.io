// Ninety Second Crypt: game rules without any DOM (runs in Node for the tests and the robot).
// Units: 1 = one map cell. Angles in radians. The screen reads J.ev (events) after each passo().
(function (g) {
  'use strict';
  const PI = Math.PI, VOLTA = PI * 2;
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const mistura = (...v) => { let h = 2166136261; for (const n of v) { h = Math.imul(h ^ (n | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return h | 0; };
  const dif = (a, b) => { let d = (a - b) % VOLTA; if (d > PI) d -= VOLTA; if (d < -PI) d += VOLTA; return d; };
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const emb = (v, r) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ANDARES = 10, CHEFES = { 3: 'cov', 6: 'aba', 10: 'rei' }, TEMPO = 90, RAIO = 0.24, VEL = 2.45;
  const CHAO = 0, PAREDE = 1, NICHO = 2, PORTA = 3, COLUNA = 4;

  // dano, cd = seconds between shots, mira = seconds the aim must rest on the target, tol = extra aiming angle
  const ARMAS = {
    besta: { dano: 2.8, cd: 0.72, mira: 0.15, alcance: 13, tol: 0.03, empurra: 0.25 },
    bacamarte: { dano: 6.2, cd: 1.05, mira: 0.09, alcance: 4, tol: 0.1, cone: 0.34, empurra: 1.3 },
    sino: { dano: 3.5, cd: 1.0, mira: 0.05, alcance: 5, tol: 0.35, cone: 1.15, empurra: 0.5, tonteia: 0.9, atravessa: true },
    lanterna: { dano: 0.88, cd: 0.12, mira: 0.05, alcance: 3.9, tol: 0.08, cone: 0.2, empurra: 0, queima: 2 },
    cinzel: { dano: 1.15, cd: 0.235, mira: 0.08, alcance: 8, tol: 0.03, empurra: 0.08 },
    espelho: { dano: 5.6, cd: 1.3, mira: 0.4, alcance: 15, tol: 0.03, empurra: 0.3, atravessa: true, fura: true },
  };
  const INIMIGOS = {
    esq: { vida: 5, vel: 1.45, arma: 0.68, alcance: 1.45, raio: 0.3, alt: 1.12, custo: 1, moedas: 2, desde: 1 },
    mor: { vida: 2, vel: 2.3, arma: 0.5, alcance: 1.7, raio: 0.3, alt: 0.62, z: 0.55, custo: 0.7, moedas: 1, desde: 1, voa: true },
    mon: { vida: 4, vel: 0.95, arma: 0.85, alcance: 7, raio: 0.28, alt: 1.15, custo: 1.2, moedas: 3, desde: 2 },
    urn: { vida: 5, vel: 1.15, arma: 1.0, alcance: 1.35, raio: 0.32, alt: 0.8, custo: 1.1, moedas: 3, desde: 4 },
    cav: { vida: 8, vel: 1.15, arma: 0.85, alcance: 1.55, raio: 0.34, alt: 1.25, custo: 1.9, moedas: 5, desde: 5 },
    esp: { vida: 5, vel: 1.4, arma: 0.62, alcance: 1.5, raio: 0.3, alt: 1.2, z: 0.1, custo: 1.5, moedas: 4, desde: 7, voa: true, parede: true },
    cov: { vida: 130, vel: 1.25, arma: 1, alcance: 2.7, raio: 0.5, alt: 1.46, moedas: 25, chefe: true },
    aba: { vida: 290, vel: 1.0, arma: 0.8, alcance: 9, raio: 0.45, alt: 1.48, moedas: 35, chefe: true },
    rei: { vida: 680, vel: 1.4, arma: 0.8, alcance: 2.7, raio: 0.5, alt: 1.48, moedas: 60, chefe: true },
  };
  const RELIQUIAS = ['espelho-escudo', 'espinhos', 'paciencia', 'botas', 'areia', 'olho', 'ima', 'lasca', 'pavio', 'osso', 'eco', 'sal', 'sombra', 'mao', 'coroa', 'coracao', 'ampulheta', 'moeda'];
  const MALDICOES = ['areia-fina', 'multidao', 'tocha-fraca'];

  // ------------------------------------------------------------------ floors
  function tentar(r, andar) {
    const chefe = !!CHEFES[andar], W = chefe ? 13 : 19, H = chefe ? 21 : 27, m = new Uint8Array(W * H).fill(PAREDE), salas = [];
    const cava = (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && m[y * W + x] !== PORTA) m[y * W + x] = CHAO; };
    const sala = (x, y, w, h, tipo) => { const s = { x, y, w, h, tipo, cx: x + (w >> 1), cy: y + (h >> 1), liga: 0 }; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) cava(i, j); salas.push(s); return s; };
    const hw = chefe ? 9 : 7, hh = chefe ? 9 : 5, hx = chefe ? 2 : 1 + Math.floor(r() * (W - hw - 1));
    const salao = sala(hx, 1, hw, hh, 'fim'), ini = sala(1 + Math.floor(r() * (W - 4)), H - 4, 3, 3, 'inicio');
    const nq = chefe ? 1 : 6 + Math.floor(r() * 2), y0 = hh + 2, y1 = H - 5;
    for (let t = 0; t < 120 && salas.length < nq + 2; t++) {
      const w = 3 + Math.floor(r() * 3), h = Math.min(3 + Math.floor(r() * 3), y1 - y0), x = 1 + Math.floor(r() * (W - w - 1)), y = y0 + Math.floor(r() * (y1 - y0 - h + 1));
      if (salas.every((s) => x + w + 1 <= s.x || s.x + s.w + 1 <= x || y + h + 1 <= s.y || s.y + s.h + 1 <= y)) sala(x, y, w, h, 'sala');
    }
    if (salas.length < nq + 2 - (chefe ? 0 : 1)) return null;
    // corridors: minimum tree over everything but the final hall, a few loops, then one entrance to the hall
    const d = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy);
    const tunel = (a, b) => { let x = a.cx, y = a.cy; const h1 = r() < 0.5, ix = () => { while (x !== b.cx) { cava(x, y); x += Math.sign(b.cx - x); } }, iy = () => { while (y !== b.cy) { cava(x, y); y += Math.sign(b.cy - y); } }; if (h1) { ix(); iy(); } else { iy(); ix(); } cava(x, y); a.liga++; b.liga++; };
    const nos = salas.filter((s) => s !== salao), dentro = [ini], usados = new Set();
    while (dentro.length < nos.length) { let melhor = null; for (const a of dentro) for (const b of nos) if (!dentro.includes(b) && (!melhor || d(a, b) < melhor[2])) melhor = [a, b, d(a, b)]; tunel(melhor[0], melhor[1]); dentro.push(melhor[1]); usados.add(nos.indexOf(melhor[0]) * 99 + nos.indexOf(melhor[1])); }
    const extra = []; for (let i = 0; i < nos.length; i++) for (let j = 0; j < nos.length; j++) if (i < j && !usados.has(i * 99 + j) && !usados.has(j * 99 + i)) extra.push([nos[i], nos[j], d(nos[i], nos[j])]);
    extra.sort((a, b) => a[2] - b[2]).slice(0, chefe ? 0 : 2).forEach(([a, b]) => tunel(a, b));
    const perto = nos.filter((s) => s !== ini || nos.length === 1).sort((a, b) => d(a, salao) - d(b, salao))[0];
    { let x = perto.cx, y = perto.cy; while (x !== salao.cx) { cava(x, y); x += Math.sign(salao.cx - x); } while (y >= hh) { cava(x, y); y--; } perto.liga++; salao.liga++; }
    const porta = chefe ? [salao.cx - 2, salao.cx, salao.cx + 2] : [hx + 1, hx + 3, hx + 5], portas = (andar === ANDARES ? [salao.cx] : porta).map((x) => { m[x] = PORTA; return { x, y: 0 }; });
    // pillars break up the big rooms
    for (const s of salas) if (s.tipo === 'sala' && s.w >= 5 && s.h >= 5 && r() < 0.6) m[s.cy * W + s.cx] = COLUNA;
    if (chefe) for (const [i, j] of [[2, 2], [6, 2], [2, 6], [6, 6]]) m[(1 + j) * W + hx + i] = COLUNA;
    const M = { W, H, m, salas, portas, ini: { x: ini.cx + 0.5, y: ini.cy + 0.5 }, chefe, andar, luzes: [], enfeites: [], bau: [], grupo: [] };
    for (const s of salas) {
      if (s.tipo === 'sala' && s.liga <= 1) M.bau.push({ x: s.cx + 0.5, y: s.cy + (m[s.cy * W + s.cx] ? 1.5 : 0.5) });
      const cantos = emb([[s.x + 0.22, s.y + 0.22], [s.x + s.w - 0.22, s.y + 0.22], [s.x + 0.22, s.y + s.h - 0.22], [s.x + s.w - 0.22, s.y + s.h - 0.22]], r);
      const nl = s.tipo === 'fim' ? (chefe ? 4 : 2) : r() < 0.75 ? 1 : 0;
      (s.tipo === 'fim' && !chefe ? [[s.x + 0.22, s.y + 0.22], [s.x + s.w - 0.22, s.y + 0.22]] : cantos).slice(0, nl).forEach(([x, y]) => { M.luzes.push({ x, y }); });
      if (s.tipo !== 'inicio') cantos.slice(nl, nl + 1).forEach(([x, y]) => { if (!M.luzes.some((l) => l.x === x && l.y === y)) M.enfeites.push({ x, y, tipo: r() < 0.55 ? 'ossos' : 'tumulo' }); });
    }
    for (let i = 0; i < m.length; i++) if (m[i] === PAREDE && r() < 0.17) m[i] = NICHO;
    // enemies: groups in rooms, a few in corridors, guards in the hall
    const tipos = Object.keys(INIMIGOS).filter((k) => !INIMIGOS[k].chefe && INIMIGOS[k].desde <= andar);
    const pes = (k) => { const q = andar - INIMIGOS[k].desde; return q === 0 && andar > 1 ? 2.4 : k === 'mor' ? 0.8 : 1; };
    const escolhe = () => { let s = tipos.reduce((a, k) => a + pes(k), 0) * r(); for (const k of tipos) { s -= pes(k); if (s <= 0) return k; } return tipos[0]; };
    const poe = (s, tipo, guarda) => { for (let t = 0; t < 30; t++) { const x = s.x + 0.5 + Math.floor(r() * s.w), y = s.y + 0.5 + Math.floor(r() * s.h); if (m[(y | 0) * W + (x | 0)] !== CHAO || M.grupo.some((e) => Math.hypot(e.x - x, e.y - y) < 0.9) || Math.hypot(x - M.ini.x, y - M.ini.y) < 4.5) continue; M.grupo.push({ tipo, x, y, guarda }); return true; } return false; };
    if (chefe) { M.grupo.push({ tipo: CHEFES[andar], x: salao.cx + 0.5, y: 3.5, guarda: true }); const s = nos.find((q) => q.tipo === 'sala'); if (s) for (let i = 0; i < 1 + (andar > 3); i++) poe(s, escolhe()); }
    else {
      let verba = 3.5 + andar * 1.7; const qs = emb(salas.filter((s) => s.tipo === 'sala'), r);
      for (let i = 0; verba > 0.5 && i < 40; i++) { const k = escolhe(); if (poe(qs[i % qs.length], k)) verba -= INIMIGOS[k].custo; }
      const ng = andar === 1 ? 2 : 3 + Math.floor(andar / 3); for (let i = 0; i < ng; i++) poe(salao, i === 0 && andar >= 5 ? 'cav' : escolhe(), true);
    }
    return girar(M, Math.floor(r() * 8));
  }
  // random quarter turns and mirrors so "ahead" is not always the same side of the map
  function girar(M, k) {
    const { W, H } = M, mx = k & 1, my = k & 2, tr = k & 4, W2 = tr ? H : W, H2 = tr ? W : H, m = new Uint8Array(W * H);
    const P = (x, y) => { if (mx) x = W - x; if (my) y = H - y; return tr ? [y, x] : [x, y]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [a, b] = P(x + 0.5, y + 0.5); m[(b | 0) * W2 + (a | 0)] = M.m[y * W + x]; }
    const pt = (o) => { [o.x, o.y] = P(o.x, o.y); return o; };
    M.portas = M.portas.map((p) => { const [a, b] = P(p.x + 0.5, p.y + 0.5), [c, e] = P(p.x + 0.5, p.y + 1.5); return { x: a | 0, y: b | 0, nx: Math.round(c - a), ny: Math.round(e - b) }; });
    pt(M.ini); [...M.luzes, ...M.enfeites, ...M.bau, ...M.grupo].forEach(pt);
    M.salas = M.salas.map((s) => { const [a, b] = P(s.x, s.y), [c, e] = P(s.x + s.w, s.y + s.h); return { tipo: s.tipo, liga: s.liga, x: Math.min(a, c), y: Math.min(b, e), w: Math.abs(a - c), h: Math.abs(b - e) }; });
    M.m = m; M.W = W2; M.H = H2; return M;
  }
  /** walking distance from every cell to (x, y); 9999 = unreachable */
  function distancias(M, x, y, saida) {
    const D = saida || new Int16Array(M.W * M.H); D.fill(9999); const fila = [(y | 0) * M.W + (x | 0)]; D[fila[0]] = 0;
    for (let i = 0; i < fila.length; i++) { const c = fila[i]; for (const n of [c - 1, c + 1, c - M.W, c + M.W]) if (n >= 0 && n < D.length && M.m[n] === CHAO && D[n] === 9999) { D[n] = D[c] + 1; fila.push(n); } }
    return D;
  }
  /** list of what is unfair in a floor (empty = good) */
  function validar(M) {
    const f = [], { W, H, m } = M, D = distancias(M, M.ini.x, M.ini.y), sala = (x, y) => M.salas.find((s) => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const c = y * W + x; if (m[c] !== CHAO) continue;
      if (D[c] === 9999) f.push('inalcancavel');
      const n = [c - 1, c + 1, c - W, c + W].filter((i) => m[i] === CHAO).length; if (n < 2 && !sala(x, y)) f.push('beco');
      for (const [a, b] of [[1, 1], [-1, 1]]) if (m[c + a + b * W] === CHAO && m[c + a] !== CHAO && m[c + b * W] !== CHAO) f.push('quina');
    }
    for (const p of M.portas) { const q = D[(p.y + p.ny) * W + p.x + p.nx]; if (q === 9999) f.push('porta'); else if (q < (M.chefe ? 9 : 21) || q > 46) f.push('caminho ' + q); }
    for (const s of M.salas) if (s.tipo === 'sala' && s.liga <= 1 && !M.bau.some((b) => sala(b.x | 0, b.y | 0) === s) && !M.chefe) f.push('sala vazia sem saida');
    for (const e of [...M.grupo, ...M.bau]) if (m[(e.y | 0) * W + (e.x | 0)] !== CHAO) f.push('objeto na parede');
    if (!M.grupo.some((e) => e.guarda)) f.push('sem guarda');
    return f;
  }
  function gerarAndar(sem, andar) { for (let t = 0; t < 4000; t++) { const M = tentar(sorte(mistura(sem, andar, t)), andar); if (M && !validar(M).length) { M.tentativas = t + 1; return M; } } throw new Error('andar impossivel ' + sem + '/' + andar); }

  // ------------------------------------------------------------------ run
  function nova({ semente = 1, diaria = false, juramento = 0, arma = 'besta' } = {}) {
    const max = juramento >= 5 ? 4 : 5;
    const J = { semente, diaria, juramento, arma, nivel: 1, vidaMax: max, vida: max, reliquias: [], andar: 1, pontos: 0, moedas: 0, moedasIma: 0, maldicao: null, renasceu: false, ev: [], sort: sorte(mistura(semente, 777)),
      total: { tempo: 0, mortes: 0, aparos: 0, cravados: 0, tiros: 0, danos: 0 }, armasUsadas: [arma] };
    iniciarAndar(J); return J;
  }
  const guardar = (J) => ({ v: 1, semente: J.semente, diaria: J.diaria, juramento: J.juramento, arma: J.arma, nivel: J.nivel, vidaMax: J.vidaMax, vida: J.vida, reliquias: [...J.reliquias], andar: J.andar, pontos: J.pontos, moedas: J.moedas, moedasIma: J.moedasIma, maldicao: J.maldicao, renasceu: J.renasceu, total: { ...J.total }, armasUsadas: [...J.armasUsadas] });
  function carregar(s) { const J = { ...s, reliquias: [...s.reliquias], total: { ...s.total }, ev: [], sort: sorte(mistura(s.semente, 777, s.andar)) }; iniciarAndar(J); return J; }
  const tem = (J, r) => J.reliquias.includes(r);

  function iniciarAndar(J) {
    const M = gerarAndar(J.semente, J.andar), r = sorte(mistura(J.semente, J.andar, 31)); J.M = M;
    J.sort = sorte(mistura(J.semente, J.andar, 55));
    J.x = M.ini.x; J.y = M.ini.y; J.vx = J.vy = 0; J.fase = 'joga'; J.espera = true; J.tempoMax = TEMPO - (tem(J, 'coracao') ? 20 : 0) - (J.maldicao === 'areia-fina' ? 30 : 0) - (J.juramento >= 2 ? 12 : 0); J.tempo = J.tempoMax; J.treva = 0;
    J.saida = distancias(M, M.portas[M.portas.length >> 1].x + M.portas[0].nx + 0.5, M.portas[M.portas.length >> 1].y + M.portas[0].ny + 0.5);
    J.campo = new Int16Array(M.W * M.H); J.celula = -1;
    J.ang = rumo(J, J.x, J.y); J.semArraste = 9; J.mira = 0; J.alvo = null; J.cd = 0.4; J.escudo = { on: false, t: 0, guarda: 3, quebrado: 0 }; J.inv = 0; J.carga = false; J.nTiro = 0; J.ecos = []; J.pos = 0; J.vel = 0;
    J.proj = []; J.ondas = []; J.itens = M.bau.map((b) => ({ ...b, tipo: 'bau', t: 0 })); J.relogio = 0; J.nid = 1; J.aberta = 0; J.portaT = 0; J.portaPerto = -1;
    const hp = (1 + 0.24 * (J.andar - 1)) * (J.juramento >= 1 ? 1.15 : 1);
    J.inimigos = M.grupo.map((q) => criar(J, q.tipo, q.x, q.y, q.guarda, hp));
    if (J.maldicao === 'multidao') for (const q of M.grupo.filter((e) => !INIMIGOS[e.tipo].chefe && !e.guarda)) { const [x, y] = perto(J, q.x, q.y); J.inimigos.push(criar(J, q.tipo, x, y, false, hp)); }
    J.hp = hp;
    // what waits behind the three doors
    if (J.andar === ANDARES) J.portas = [{ ...M.portas[0], tipo: 'aurora' }];
    else { const outras = Object.keys(ARMAS).filter((a) => a !== J.arma), na = r() < 0.3 ? J.arma : outras[Math.floor(r() * outras.length)], tp = emb(['arma', 'cura', 'risco'], r); J.portas = M.portas.map((p, i) => ({ ...p, tipo: tp[i], arma: tp[i] === 'arma' ? na : null, maldicao: tp[i] === 'risco' ? MALDICOES[Math.floor(r() * 3)] : null })); }
    J.ev.push({ t: 'andar' });
  }
  function perto(J, x, y) { for (let i = 0; i < 20; i++) { const a = J.sort() * VOLTA, X = x + Math.cos(a) * 0.9, Y = y + Math.sin(a) * 0.9; if (!solido(J.M, X, Y)) return [X, Y]; } return [x, y]; }
  function criar(J, tipo, x, y, guarda, hp) { const d = INIMIGOS[tipo], v = d.vida * hp / (d.chefe ? 1 + 0.24 * (J.andar - 1) : 1); return { id: J.nid++, tipo, d, x, y, z: d.z || 0, vida: v, vidaMax: v, est: 'dorme', t: 0, guarda: !!guarda, pisca: 0, queima: 0, fase: J.sort() * VOLTA, visivel: 1, cd: 0.4 + J.sort() * 0.6, vx: 0, vy: 0, padrao: 0, marcado: false, angAnt: null }; }

  // ------------------------------------------------------------------ geometry
  const solido = (M, x, y) => x < 0 || y < 0 || x >= M.W || y >= M.H || M.m[(y | 0) * M.W + (x | 0)] !== CHAO;
  /** distance to the first wall along the angle (DDA) */
  function raio(M, x, y, a, max = 20) {
    const dx = Math.cos(a), dy = Math.sin(a); let cx = x | 0, cy = y | 0; const ex = Math.abs(1 / (dx || 1e-9)), ey = Math.abs(1 / (dy || 1e-9)), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
    let tx = (dx < 0 ? x - cx : cx + 1 - x) * ex, ty = (dy < 0 ? y - cy : cy + 1 - y) * ey, d = 0;
    while (d < max) { if (tx < ty) { d = tx; tx += ex; cx += sx; } else { d = ty; ty += ey; cy += sy; } if (cx < 0 || cy < 0 || cx >= M.W || cy >= M.H || M.m[cy * M.W + cx] !== CHAO) return Math.min(d, max); }
    return max;
  }
  const ve = (M, ax, ay, bx, by) => { const d = Math.hypot(bx - ax, by - ay); return d < 0.05 || raio(M, ax, ay, Math.atan2(by - ay, bx - ax), d + 0.01) >= d - 0.02; };
  function mover(M, o, dx, dy, r) {
    // circle against cells: pushed out of the nearest point, so corners slide instead of catching
    const ax = o.x + dx, ay = o.y + dy; o.x = ax; o.y = ay;
    for (let k = 0; k < 2; k++) for (let j = Math.floor(o.y - r); j <= Math.floor(o.y + r); j++) for (let i = Math.floor(o.x - r); i <= Math.floor(o.x + r); i++) {
      if (!solido(M, i + 0.5, j + 0.5)) continue; const px = lim(o.x, i, i + 1), py = lim(o.y, j, j + 1); let ex = o.x - px, ey = o.y - py; const d = Math.hypot(ex, ey);
      if (d >= r) continue; if (d < 1e-6) { o.x = ax - dx; o.y = ay - dy; return false; } o.x += ex / d * (r - d); o.y += ey / d * (r - d);
    }
    return Math.hypot(o.x - ax, o.y - ay) < Math.hypot(dx, dy) * 0.7;
  }
  /** direction of the way out, looking a few cells ahead so it does not zigzag */
  function rumo(J, x, y) {
    const { M, saida: S } = J; let cx = x | 0, cy = y | 0, bx = x, by = y;
    for (let i = 0; i < 6; i++) { let m = S[cy * M.W + cx], q = null; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = S[(cy + b) * M.W + cx + a]; if (v < m) { m = v; q = [cx + a, cy + b]; } } if (!q) break; if (i > 0 && !ve(M, x, y, q[0] + 0.5, q[1] + 0.5)) break; [cx, cy] = q; bx = cx + 0.5; by = cy + 0.5; }
    if (bx === x && by === y) { const p = J.portas?.[J.portas.length >> 1] || M.portas[M.portas.length >> 1]; return Math.atan2(p.y + 0.5 - y, p.x + 0.5 - x); }
    return Math.atan2(by - y, bx - x);
  }

  // ------------------------------------------------------------------ damage
  function matar(J, e) {
    if (e.est === 'morto') return; e.est = 'morto'; J.total.mortes++; J.pontos += e.d.moedas * 10;
    J.ev.push({ t: 'morte', e, x: e.x, y: e.y });
    for (let i = 0; i < Math.min(8, e.d.moedas); i++) J.itens.push({ tipo: 'moeda', x: e.x + (J.sort() - 0.5) * 0.5, y: e.y + (J.sort() - 0.5) * 0.5, t: 0, val: Math.ceil(e.d.moedas / Math.min(8, e.d.moedas)) });
    if (!e.d.chefe && J.sort() < (J.vida <= 2 ? 0.16 : 0.05)) J.itens.push({ tipo: 'frasco', x: e.x, y: e.y, t: 0 });
    if (tem(J, 'areia')) { J.tempo = Math.min(J.tempoMax, J.tempo + 2); J.ev.push({ t: 'areia' }); }
    if (e.tipo === 'urn') explodir(J, e.x, e.y, 1.75, 5 * J.hp, 1.35);
    if (tem(J, 'osso') && !e.d.chefe) explodir(J, e.x, e.y, 1.7, 3 * J.hp, 0);
    if (e.d.chefe) for (const o of J.inimigos) if (o !== e && o.est !== 'morto') { o.guarda = false; matar(J, o); }
    if (!J.inimigos.some((o) => o.guarda && o.est !== 'morto') && !J.aberta) { J.aberta = 0.01; J.ev.push({ t: 'portas' }); }
  }
  function explodir(J, x, y, r, dano, rJog) {
    J.ev.push({ t: 'explode', x, y, r });
    for (const o of [...J.inimigos]) if (o.est !== 'morto' && Math.hypot(o.x - x, o.y - y) < r && ve(J.M, x, y, o.x, o.y)) ferir(J, o, dano, { area: true, fura: true });
    if (rJog && Math.hypot(J.x - x, J.y - y) < rJog && ve(J.M, x, y, J.x, J.y)) machucar(J, x, y, null, 'explosao');
  }
  function ferir(J, e, dano, op = {}) {
    if (e.est === 'morto' || (e.tipo === 'esp' && e.visivel < 0.5 && !op.area)) return 0;
    if (e.tipo === 'cav' && !op.fura && (e.est === 'anda' || e.est === 'dorme')) { dano *= 0.22; J.ev.push({ t: 'tinido', e }); }
    if (e.est === 'tonto' && e.d.chefe) dano *= 1.5;
    e.vida -= dano; e.pisca = 0.11; if (e.est === 'dorme') acordar(J, e);
    if (op.empurra && !e.d.chefe) { const a = Math.atan2(e.y - J.y, e.x - J.x); e.vx += Math.cos(a) * op.empurra * 4; e.vy += Math.sin(a) * op.empurra * 4; }
    if (op.tonteia && !e.d.chefe) { e.est = 'tonto'; e.t = Math.max(e.t, op.tonteia); }
    J.ev.push({ t: 'acerto', e, dano, critico: op.critico, x: e.x, y: e.y, area: op.area });
    if (e.vida <= 0) matar(J, e); return dano;
  }
  function acordar(J, e) { if (e.est !== 'dorme') return; e.est = 'anda'; e.t = 0; J.ev.push({ t: e.d.chefe ? 'chefe' : 'acorda', e }); }
  /** the player takes a blow coming from (x, y); returns 'nada' | 'aparo' | 'bloqueio' | 'dano' */
  function machucar(J, x, y, e, tipo) {
    if (J.fase !== 'joga' || J.inv > 0) return 'nada'; const a = Math.atan2(y - J.y, x - J.x), S = J.escudo;
    if (S.on && Math.abs(dif(a, J.ang)) < 1.25) {
      const perfeito = S.t < 0.3;
      if (perfeito) { J.total.aparos++; J.pontos += 25; S.guarda = Math.min(3, S.guarda + 1); J.ev.push({ t: 'aparo', x, y, e, tipo }); if (e && tipo === 'golpe') { e.est = 'tonto'; e.t = e.d.chefe ? 1.6 : 1.5; } J.carga = J.carga || 'aparo'; J.inv = 0.15; return 'aparo'; }
      S.guarda--; J.inv = 0.25; J.ev.push({ t: 'bloqueio', x, y, e, tipo }); if (S.guarda <= 0) { S.quebrado = 2.2; S.on = false; S.guarda = 3; J.ev.push({ t: 'quebra' }); } return 'bloqueio';
    }
    J.vida--; J.total.danos++; J.inv = 1.1; J.ev.push({ t: 'dano', a, tipo });
    if (e && e.tipo === 'rei') { J.tempo = Math.max(0, J.tempo - 6); J.ev.push({ t: 'rouba' }); }
    if (tem(J, 'sal')) { J.ev.push({ t: 'sal' }); for (const o of J.inimigos) if (o.est !== 'morto' && Math.hypot(o.x - J.x, o.y - J.y) < 3.2) { const b = Math.atan2(o.y - J.y, o.x - J.x); if (!o.d.chefe) { o.vx += Math.cos(b) * 7; o.vy += Math.sin(b) * 7; o.est = 'tonto'; o.t = 1.3; } ferir(J, o, 1.5, { area: true, fura: true }); } }
    morrer(J); return 'dano';
  }
  function morrer(J) {
    if (J.vida > 0) return;
    if (tem(J, 'moeda') && !J.renasceu) { J.renasceu = true; J.vida = 2; J.inv = 2.5; J.tempo = Math.max(J.tempo, 20); J.ev.push({ t: 'renasce' }); return; }
    J.vida = 0; J.fase = 'morto'; J.ev.push({ t: 'fim' });
  }

  // ------------------------------------------------------------------ player shot
  function multiplicador(J, e, centro) {
    let k = 1 + 0.24 * (J.nivel - 1), critico = false;
    if (centro) { k *= tem(J, 'mao') ? 2.6 : 1.6; critico = true; } else if (tem(J, 'mao')) k *= 0.8;
    if (tem(J, 'pavio') && J.vida === 1) k *= 2;
    if (tem(J, 'sombra') && (e.est === 'dorme' || e.est === 'tonto')) { k *= 2; critico = true; }
    if (tem(J, 'olho') && !e.marcado) { k *= 1.6; critico = true; } e.marcado = true;
    return [k, critico];
  }
  function atirar(J, eco) {
    const A = ARMAS[J.arma], alvo = J.alvo; let k0 = 1; J.nTiro++; if (!eco) J.total.tiros++;
    if (J.carga && J.arma !== 'lanterna') { k0 = J.carga === 'paciencia' ? 3 : 2; J.carga = false; }
    const cand = J.inimigos.filter((e) => e.est !== 'morto').map((e) => { const d = Math.hypot(e.x - J.x, e.y - J.y); return { e, d, er: Math.abs(dif(Math.atan2(e.y - J.y, e.x - J.x), J.ang)), larg: Math.atan2(e.d.raio, Math.max(0.3, d)) }; }).filter((q) => q.d < A.alcance && ve(J.M, J.x, J.y, q.e.x, q.e.y)).sort((a, b) => a.d - b.d);
    let atingidos = cand.filter((q) => q.er < q.larg + (A.cone || A.tol)); if (!A.cone && !A.atravessa) atingidos = atingidos.filter((q) => q.e === alvo).concat(atingidos.filter((q) => q.e !== alvo)).slice(0, 1);
    const centro = !!alvo && !A.cone && J.erro < J.largura * 0.36 + 0.008; J.ev.push({ t: 'tiro', arma: J.arma, alvo, d: alvo ? Math.hypot(alvo.x - J.x, alvo.y - J.y) : A.alcance, eco, forte: k0 > 1 }); if (centro) J.total.cravados++;
    for (const q of atingidos) {
      const [k, critico] = multiplicador(J, q.e, centro && (q.e === alvo || A.atravessa)); let d = A.dano * k * k0; if (J.arma === 'bacamarte') d *= lim(1.25 - q.d * 0.22, 0.4, 1);
      ferir(J, q.e, d, { critico: critico || k0 > 1, empurra: A.empurra, tonteia: A.tonteia, fura: A.fura }); if (A.queima) q.e.queima = A.queima;
      if (tem(J, 'lasca') && !A.cone) { const o = J.inimigos.filter((w) => w !== q.e && w.est !== 'morto' && Math.hypot(w.x - q.e.x, w.y - q.e.y) < 3.2 && ve(J.M, q.e.x, q.e.y, w.x, w.y)).sort((a, b) => Math.hypot(a.x - q.e.x, a.y - q.e.y) - Math.hypot(b.x - q.e.x, b.y - q.e.y))[0]; if (o) { J.ev.push({ t: 'lasca', de: q.e, para: o }); ferir(J, o, d * 0.55, { fura: true }); } }
    }
    for (const e of J.inimigos) if (e.est === 'dorme' && Math.hypot(e.x - J.x, e.y - J.y) < 5 && ve(J.M, J.x, J.y, e.x, e.y)) acordar(J, e);
    if (tem(J, 'eco') && !eco && J.arma !== 'lanterna' && J.nTiro % 3 === 0) J.ecos.push(0.14);
    if (J.arma === 'bacamarte') mover(J.M, J, -Math.cos(J.ang) * 0.12, -Math.sin(J.ang) * 0.12, RAIO);
  }

  // ------------------------------------------------------------------ enemies
  const atacando = (J) => J.inimigos.reduce((n, e) => n + (e.est === 'arma' && !e.d.chefe ? 1 : 0), 0);
  function bola(J, e, a, v = 3.9, extra = {}) { J.proj.push({ x: e.x + Math.cos(a) * 0.4, y: e.y + Math.sin(a) * 0.4, z: 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dono: e, t: 0, ...extra }); }
  function pensar(J, e, dt) {
    const { M } = J, D = e.d, dx = J.x - e.x, dy = J.y - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rapido = (J.juramento >= 4 ? 0.85 : 1) * (1 - 0.022 * (J.andar - 1));
    e.pisca = Math.max(0, e.pisca - dt); e.cd -= dt; e.fase += dt; e.dist = d;
    if (e.queima > 0) { e.queima -= dt; e.vida -= dt * 1.1 * J.hp; if (e.vida <= 0) return matar(J, e); }
    if (tem(J, 'coroa') && d < 1.9 && e.est !== 'dorme') { e.vida -= dt * 1.5 * J.hp; e.queima = Math.max(e.queima, 0.1); if (e.vida <= 0) return matar(J, e); }
    if (Math.abs(e.vx) + Math.abs(e.vy) > 0.05) { if (D.parede) { e.x = lim(e.x + e.vx * dt, 1, M.W - 1); e.y = lim(e.y + e.vy * dt, 1, M.H - 1); } else mover(M, e, e.vx * dt, e.vy * dt, D.raio * 0.8); e.vx *= Math.exp(-7 * dt); e.vy *= Math.exp(-7 * dt); }
    if (e.est === 'dorme') { const lon = D.chefe ? 6.5 : tem(J, 'sombra') ? 3.2 : 6; if (d < lon && !J.espera && ve(M, e.x, e.y, J.x, J.y)) { if ((e.t += dt) > 0.25) acordar(J, e); } return; }
    if (e.est === 'tonto') { e.t -= dt; if (e.t <= 0) { e.est = 'anda'; e.cd = 0.35; } return; }
    if (e.tipo === 'esp') { const c = (e.fase % 3.8) / 3.8, alvo = e.est === 'arma' || c < 0.62 ? 1 : 0.12; e.visivel += (alvo - e.visivel) * Math.min(1, dt * 6); }
    if (e.est === 'golpe') { e.t -= dt; if (e.t <= 0) e.est = 'anda'; return; }
    if (e.est === 'investe') { // straight dash; blocking it leaves the boss open
      e.t -= dt; const livre = mover(M, e, Math.cos(e.a) * 6.4 * dt, Math.sin(e.a) * 6.4 * dt, D.raio * 0.8);
      if (d < 0.95) { const r = machucar(J, e.x, e.y, e, 'golpe'); e.vx = -Math.cos(a) * 9; e.vy = -Math.sin(a) * 9; if (r === 'bloqueio' || r === 'aparo') { e.est = 'tonto'; e.t = r === 'aparo' ? 2.4 : 1.3; } else { e.est = 'golpe'; e.t = 0.8; } } else if (!livre || e.t <= 0) { e.est = livre ? 'golpe' : 'tonto'; e.t = livre ? 0.6 : 1.4; if (!livre) J.ev.push({ t: 'pancada', e }); } return;
    }
    if (e.est === 'arma') { e.t -= dt; if (e.t <= 0) golpear(J, e, d, a); return; }
    // walking
    const vejo = ve(M, e.x, e.y, J.x, J.y) || D.parede, atras = Math.abs(dif(Math.atan2(-dy, -dx), J.ang)) > 1.5;
    let ax = 0, ay = 0, v = D.vel * (1 + 0.025 * (J.andar - 1));
    if (vejo) { ax = dx / (d || 1); ay = dy / (d || 1); } else { const cx = e.x | 0, cy = e.y | 0; let m = J.campo[cy * M.W + cx], q = null; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = J.campo[(cy + j) * M.W + cx + i]; if (w < m) { m = w; q = [cx + i + 0.5, cy + j + 0.5]; } } if (q) { const l = Math.hypot(q[0] - e.x, q[1] - e.y) || 1; ax = (q[0] - e.x) / l; ay = (q[1] - e.y) / l; } }
    if (e.tipo === 'mon') { if (vejo && d < 3) { ax = -ax; ay = -ay; } else if (vejo && d < 5.5) { const s = Math.sin(e.fase * 0.9) > 0 ? 1 : -1, t = ax; ax = -ay * s * 0.6; ay = t * s * 0.6; } }
    else if (e.tipo === 'mor') { const s = Math.sin(e.fase * 5) * 0.9; const t = ax; ax += -ay * s; ay += t * s; if (e.cd > 0 && d < 1.6) { ax = -ax; ay = -ay; } }
    else if (e.tipo === 'aba') { if (d < 4) { ax = -ax; ay = -ay; } else { const s = Math.sin(e.fase * 0.5) > 0 ? 1 : -1, t = ax; ax = -ay * s; ay = t * s; } }
    else if (vejo && d < D.alcance * 0.62) v *= -0.8; else if (d < D.alcance * 0.8) v = 0;
    for (const o of J.inimigos) if (o !== e && o.est !== 'morto') { const ox = e.x - o.x, oy = e.y - o.y, l = Math.hypot(ox, oy); if (l < 0.75 && l > 0.001) { ax += ox / l * (0.75 - l) * 2.4; ay += oy / l * (0.75 - l) * 2.4; } }
    if (v) { if (D.parede) { e.x = lim(e.x + ax * v * dt, 1.2, M.W - 1.2); e.y = lim(e.y + ay * v * dt, 1.2, M.H - 1.2); } else mover(M, e, ax * v * dt, ay * v * dt, D.raio * 0.8); }
    if (J.espera || e.cd > 0 || !vejo) return;
    if (D.chefe) return chefe(J, e, d, a, rapido);
    if (d < D.alcance && (atacando(J) < 2 || e.tipo === 'urn') && (e.tipo !== 'esp' || (e.visivel > 0.8 && ve(M, e.x, e.y, J.x, J.y)))) { e.est = 'arma'; e.a = a; e.tot = e.t = D.arma * rapido * (atras ? 1.35 : 1); J.ev.push({ t: 'prepara', e, atras }); }
  }
  function golpear(J, e, d, a) {
    e.est = 'golpe'; e.t = 0.5; e.cd = 0.7 + J.sort() * 0.5; const D = e.d;
    if (D.chefe) return golpeChefe(J, e, d, a);
    if (e.tipo === 'mon') { bola(J, e, a, 3.6 + J.andar * 0.08); e.cd = 1.5 + J.sort(); J.ev.push({ t: 'bola', e }); return; }
    if (e.tipo === 'urn') { matar(J, e); return; }
    if (e.tipo === 'mor') { e.vx = Math.cos(a) * 7; e.vy = Math.sin(a) * 7; }
    J.ev.push({ t: 'golpe', e }); if (d < D.alcance + 0.35 && ve(J.M, e.x, e.y, J.x, J.y)) machucar(J, e.x, e.y, e, 'golpe');
    if (e.tipo === 'esp' && e.est !== 'tonto') e.fase = 2.4;
  }
  function chefe(J, e, d, a, rapido) {
    const f = e.vida / e.vidaMax, prepara = (nome, t) => { e.golpe = nome; e.est = 'arma'; e.a = a; e.tot = e.t = t * rapido * (f < 0.4 ? 0.82 : 1); J.ev.push({ t: 'prepara', e, golpe: nome }); };
    if (f < 0.55 && !e.chamou) { e.chamou = 1; return prepara('chama', 1); } if (f < 0.25 && e.chamou === 1 && e.tipo !== 'cov') { e.chamou = 2; return prepara('chama', 1); }
    e.padrao++;
    if (e.tipo === 'cov') { if (d < 2.8) return prepara('pancada', 0.95); if (d > 3.4 && e.padrao % 2) return prepara('investe', 0.85); return prepara('terra', 0.8); }
    if (e.tipo === 'aba') return prepara(['leque', 'tripla', 'roda'][e.padrao % 3], 0.8);
    if (d < 2.8) return prepara('foice', 0.68); return prepara(['areia', 'investe', 'leque', 'foice2'][e.padrao % 4] === 'foice2' ? 'investe' : ['areia', 'investe', 'leque'][e.padrao % 3], 0.78);
  }
  function golpeChefe(J, e, d, a) {
    const g = e.golpe; J.ev.push({ t: 'golpe', e, golpe: g }); e.cd = (e.vida < e.vidaMax * 0.4 ? 0.7 : 1.05) + J.sort() * 0.4; e.t = 0.55;
    const alvo = e.a + lim(dif(a, e.a), -0.35, 0.35);
    if (g === 'pancada') { J.ondas.push({ x: e.x, y: e.y, r: 0.3, max: 4, v: 5.2, e }); e.t = 0.9; }
    else if (g === 'investe') { e.est = 'investe'; e.t = 1.1; }
    else if (g === 'terra') for (const k of [-0.24, 0, 0.24]) bola(J, e, alvo + k, 4.2, { tipo: 'terra' });
    else if (g === 'leque') for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) bola(J, e, alvo + k, 3.4);
    else if (g === 'tripla') for (let i = 0; i < 3; i++) bola(J, e, a, 4.8, { atraso: i * 0.32 });
    else if (g === 'roda') for (let i = 0; i < 10; i++) bola(J, e, a + i * VOLTA / 10, 2.9);
    else if (g === 'areia') for (let i = 0; i < 4; i++) bola(J, e, a, 4.4, { atraso: i * 0.24, tipo: 'areia' });
    else if (g === 'foice') { if (d < 3.1) machucar(J, e.x, e.y, e, 'golpe'); if (e.est !== 'tonto' && J.sort() < 0.55 && !e.dupla) { e.dupla = true; e.est = 'arma'; e.golpe = 'foice'; e.tot = e.t = 0.5; } else e.dupla = false; }
    else if (g === 'chama') { const tipo = e.tipo === 'cov' ? 'mor' : e.tipo === 'aba' ? 'mon' : e.chamou === 2 ? 'cav' : 'esq'; for (let i = 0; i < 2; i++) { const [x, y] = perto(J, e.x, e.y), n = criar(J, tipo, x, y, false, J.hp); n.est = 'anda'; n.cd = 1.2; J.inimigos.push(n); J.ev.push({ t: 'surge', e: n }); } }
  }

  // ------------------------------------------------------------------ step
  /** entrada = {toque: finger on the screen, giro: radians dragged since the last step} */
  function passo(J, dt, entrada) {
    J.ev.length = 0; if (J.fase !== 'joga') return J.ev; const { M } = J, S = J.escudo; dt = Math.min(dt, 0.05);
    if (J.espera) { if (!entrada.toque) return J.ev; J.espera = false; J.ev.push({ t: 'comeca' }); }
    J.relogio += dt; J.total.tempo += dt; J.inv = Math.max(0, J.inv - dt); J.cd = Math.max(0, J.cd - dt);
    // sand
    if (!J.aberta || J.tempo > 0) { const q = tem(J, 'ampulheta') && S.on ? 0.2 : 1; const antes = J.tempo; J.tempo = Math.max(0, J.tempo - dt * q); if (antes > 0 && J.tempo === 0) { J.ev.push({ t: 'treva' }); J.treva = 0; } }
    if (J.tempo <= 0) { J.treva += dt; if (J.treva >= 5) { J.treva -= 5; J.vida--; J.total.danos++; J.ev.push({ t: 'dano', tipo: 'treva', a: J.ang }); morrer(J); if (J.fase !== 'joga') return J.ev; } }
    // shield: the finger is up
    S.quebrado = Math.max(0, S.quebrado - dt); const quer = !entrada.toque && S.quebrado <= 0;
    if (quer && !S.on) { S.on = true; S.t = 0; J.ev.push({ t: 'ergue' }); if (tem(J, 'espinhos')) for (const e of J.inimigos) { const a = Math.atan2(e.y - J.y, e.x - J.x); if (e.est !== 'morto' && Math.hypot(e.x - J.x, e.y - J.y) < 1.8 && Math.abs(dif(a, J.ang)) < 0.9 && !(J.cdEspinho > J.relogio)) { J.bateu = true; ferir(J, e, 3 * J.hp, { empurra: 1.4, fura: true }); if (e.est === 'arma' && !e.d.chefe) { e.est = 'tonto'; e.t = 0.6; } } } if (J.bateu) { J.bateu = false; J.cdEspinho = J.relogio + 0.9; J.ev.push({ t: 'espinhos' }); } }
    else if (!quer && S.on) { S.on = false; J.ev.push({ t: 'baixa' }); }
    if (S.on) { S.t += dt; if (tem(J, 'paciencia') && S.t >= 0.9 && !J.carga) { J.carga = 'paciencia'; J.ev.push({ t: 'carga' }); } } else S.guarda = Math.min(3, S.guarda + dt * 0.55);
    // aim: choose the enemy closest to the crosshair
    const A = ARMAS[J.arma]; let alvo = null, nota = 9, erroS = 0, larg = 0, distA = 9; let frente = 99, algum = false;
    for (const e of J.inimigos) { if (e.est === 'morto') continue; const d = Math.hypot(e.x - J.x, e.y - J.y); if (d > 14) continue; const a = Math.atan2(e.y - J.y, e.x - J.x), er = dif(a, J.ang), visto = ve(M, J.x, J.y, e.x, e.y); e.visto = visto; if (!visto) { e.angAnt = null; continue; } if (e.est !== 'dorme' && d < 7) algum = true;
      if (Math.abs(er) < 0.6 && d - (e.d.chefe ? 1 : 0) < frente && e.tipo !== 'mon') frente = d - (e.d.chefe ? 1 : 0); if (e.tipo === 'esp' && e.visivel < 0.5) continue; const w = Math.atan2(e.d.raio, Math.max(0.3, d)), n = Math.max(0, Math.abs(er) - w) + d * 0.012; if (n < nota && Math.abs(er) < w + 0.2 && d < A.alcance + 1.5) { nota = n; alvo = e; erroS = er; larg = w; distA = d; } }
    let giro = entrada.toque ? entrada.giro || 0 : 0; J.semArraste = Math.abs(giro) > 0.0004 ? 0 : J.semArraste + dt;
    if (entrada.toque) {
      if (alvo) { // assist: the drag gets heavier over a body, and the view follows part of the body's own movement
        const dentroZ = Math.abs(erroS) < larg + 0.14; if (dentroZ) { const fuga = giro * erroS < 0; giro *= fuga ? 0.8 : Math.abs(erroS) < larg ? 0.62 : 0.8; const a = Math.atan2(alvo.y - J.y, alvo.x - J.x); if (alvo.angAnt != null) giro += lim(dif(a, alvo.angAnt), -0.06, 0.06) * 0.62; const falta = Math.abs(erroS) - larg * 0.55; if (falta > 0) giro += Math.sign(erroS) * Math.min(falta, (J.semArraste < 0.15 ? 0.85 : 0.6) * dt); }
      }
      J.ang += giro;
    }
    for (const e of J.inimigos) if (e.visto) e.angAnt = Math.atan2(e.y - J.y, e.x - J.x);
    if (alvo) erroS = dif(Math.atan2(alvo.y - J.y, alvo.x - J.x), J.ang);
    J.erro = Math.abs(erroS); J.largura = larg;
    const assenta = alvo && J.erro < larg + A.tol && distA < A.alcance; J.naMira = !!assenta;
    if (assenta && !S.on && entrada.toque) { if (J.alvo !== alvo) J.mira *= 0.4; J.alvo = alvo; if (J.cd <= 0.12) J.mira = Math.min(1, J.mira + dt / (A.mira * (tem(J, 'botas') ? 0.7 : 1))); if (J.mira >= 1 && J.cd <= 0) { atirar(J); J.cd = A.cd; J.mira = J.arma === 'lanterna' ? 0.9 : 0; } }
    else { J.mira = Math.max(0, J.mira - dt * 5); if (J.mira === 0) J.alvo = null; }
    for (let i = J.ecos.length - 1; i >= 0; i--) if ((J.ecos[i] -= dt) <= 0) { J.ecos.splice(i, 1); if (J.fase === 'joga' && J.alvo && J.alvo.est !== 'morto') atirar(J, true); }
    if (J.fase !== 'joga') return J.ev;
    // automatic walk: the body looks for the free side, the camera follows only when the finger rests
    let vAlvo = 0, desvio = 0;
    if (entrada.toque) {
      vAlvo = VEL * (tem(J, 'botas') ? 1.32 : 1) * (tem(J, 'pavio') && J.vida === 1 ? 1.12 : 1);
      const bloqPorta = J.aberta && J.portas.some((p) => Math.hypot(p.x + 0.5 - J.x, p.y + 0.5 - J.y) < 2.2 && Math.abs(dif(Math.atan2(p.y + 0.5 - J.y, p.x + 0.5 - J.x), J.ang)) < 0.5);
      let achou = false; for (const o of [0, 0.22, -0.22, 0.44, -0.44, 0.7, -0.7, 0.98, -0.98, 1.25, -1.25]) if (livre(M, J.x, J.y, J.ang + o) > 1.05) { desvio = o; achou = true; break; }
      if (!achou && !bloqPorta) { const f = raio(M, J.x, J.y, J.ang, 2); vAlvo *= lim((f - 0.42) * 1.6, 0, 1); }
      if (bloqPorta) desvio = 0; vAlvo *= Math.cos(desvio) * 0.35 + 0.65; if (frente < 2.5) vAlvo *= lim((frente - 1.4) / 1.1, 0, 1);
      if (J.semArraste > 0.18 && !alvo && !algum) { // finger resting: the camera turns the corner by itself
        let q = desvio; if (!achou && !bloqPorta) q = dif(rumo(J, J.x, J.y), J.ang); else if (desvio === 0 && !bloqPorta) { const eixo = Math.round(J.ang / (PI / 2)) * (PI / 2), g0 = dif(eixo, J.ang); q = Math.abs(g0) < 0.4 && raio(M, J.x, J.y, eixo, 4) > 1.6 ? g0 * 0.6 : 0; }
        const f = Math.min(1, (J.semArraste - 0.18) * 3); J.velGiro = (J.velGiro || 0) + (lim(q * 3.6, -2.5, 2.5) * f - (J.velGiro || 0)) * Math.min(1, dt * 9); J.ang += J.velGiro * dt;
      } else J.velGiro = 0;
    } else J.velGiro = 0;
    J.vel += (vAlvo - J.vel) * Math.min(1, dt * (vAlvo > J.vel ? 7 : 11));
    if (J.vel > 0.02) { const a = J.ang + desvio, e = raio(M, J.x, J.y, a - PI / 2, 1.2), q = raio(M, J.x, J.y, a + PI / 2, 1.2); let lat = e < 0.95 && q < 0.95 ? (q - e) * 1.6 : e < 0.4 ? 0.7 : q < 0.4 ? -0.7 : 0; lat *= Math.min(1, J.vel); const x0 = J.x, y0 = J.y; mover(M, J, (Math.cos(a) * J.vel - Math.sin(a) * lat) * dt, (Math.sin(a) * J.vel + Math.cos(a) * lat) * dt, RAIO); const an = Math.hypot(J.x - x0, J.y - y0); J.pos += an; J.andou = an / dt; } else J.andou = 0;
    const cel = (J.y | 0) * M.W + (J.x | 0); if (cel !== J.celula) { J.celula = cel; distancias(M, J.x, J.y, J.campo); }
    // enemies, fire, shock waves
    for (const e of [...J.inimigos]) { if (e.est !== 'morto') pensar(J, e, dt); if (J.fase !== 'joga') return J.ev; }
    for (const p of J.proj) {
      if (p.atraso > 0) { p.atraso -= dt; if (p.atraso <= 0) { if (p.dono.est === 'morto') { p.fim = true; continue; } const a = Math.atan2(J.y - p.dono.y, J.x - p.dono.x), v = Math.hypot(p.vx, p.vy); p.x = p.dono.x; p.y = p.dono.y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; J.ev.push({ t: 'bola', e: p.dono }); } continue; }
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 6 || solido(M, p.x, p.y)) { p.fim = true; J.ev.push({ t: 'estoura', x: p.x, y: p.y }); continue; }
      if (p.refletida) { const e = J.inimigos.find((o) => o.est !== 'morto' && Math.hypot(o.x - p.x, o.y - p.y) < o.d.raio + 0.25); if (e) { ferir(J, e, (e.d.chefe ? 6 : 5) * J.hp, { critico: true, fura: true }); p.fim = true; } continue; }
      if (Math.hypot(p.x - J.x, p.y - J.y) < 0.36) {
        const r = machucar(J, p.x - p.vx * 0.2, p.y - p.vy * 0.2, null, 'bola'); if (J.fase !== 'joga') return J.ev;
        if (r === 'aparo' || (r === 'bloqueio' && tem(J, 'espelho-escudo'))) { const o = p.dono.est !== 'morto' ? p.dono : null, a = o ? Math.atan2(o.y - J.y, o.x - J.x) : J.ang; p.vx = Math.cos(a) * 8; p.vy = Math.sin(a) * 8; p.refletida = true; p.t = 0; if (r === 'bloqueio') S.guarda = Math.min(3, S.guarda + 1); J.ev.push({ t: 'reflete' }); } else p.fim = true;
      }
    }
    if (J.proj.some((p) => p.fim)) J.proj = J.proj.filter((p) => !p.fim);
    for (const o of J.ondas) { const antes = o.r; o.r += o.v * dt; const d = Math.hypot(J.x - o.x, J.y - o.y); if (d >= antes && d < o.r && d < o.max) { machucar(J, o.x, o.y, o.e.est !== 'morto' ? o.e : null, 'golpe'); if (J.fase !== 'joga') return J.ev; } } J.ondas = J.ondas.filter((o) => o.r < o.max);
    if (J.inimigos.some((e) => e.est === 'morto')) J.inimigos = J.inimigos.filter((e) => e.est !== 'morto');
    // pickups
    for (const i of J.itens) {
      i.t += dt; const dx = J.x - i.x, dy = J.y - i.y, d = Math.hypot(dx, dy), puxa = i.tipo === 'bau' ? 0 : tem(J, 'ima') ? 30 : i.tipo === 'moeda' && J.aberta ? 8 : 1.6; if (puxa && i.t > 0.45 && d < puxa) { const v = 5 + (1 / (d + 0.2)); i.x += dx / d * Math.min(d, v * dt); i.y += dy / d * Math.min(d, v * dt); }
      if (d > (i.tipo === 'bau' ? 0.85 : 0.4) || i.t < 0.3) continue; i.fim = true;
      if (i.tipo === 'moeda') { J.moedas += i.val; J.pontos += i.val * 5; if (tem(J, 'ima')) { J.moedasIma += i.val; if (J.moedasIma >= 14) { J.moedasIma -= 14; curar(J, 1); } } J.ev.push({ t: 'moeda' }); }
      else if (i.tipo === 'frasco') { curar(J, 1); }
      else { const q = J.sort(), que = J.vida < J.vidaMax && q < 0.45 ? 'cura' : q < 0.62 ? 'areia' : q < 0.8 || J.reliquias.length > 14 ? 'moedas' : 'reliquia'; J.ev.push({ t: 'bau', que, x: i.x, y: i.y }); if (que === 'cura') curar(J, 1); else if (que === 'areia') J.tempo = Math.min(J.tempoMax, J.tempo + 20); else if (que === 'moedas') { J.moedas += 12; J.pontos += 60; } else { const o = emb(RELIQUIAS.filter((x) => !tem(J, x)), J.sort)[0]; ganhar(J, o); J.ev.push({ t: 'achou', r: o }); } }
    }
    if (J.itens.some((i) => i.fim)) J.itens = J.itens.filter((i) => !i.fim);
    // doors
    if (J.aberta) {
      J.aberta = Math.min(1, J.aberta + dt * 1.4); let k = -1; J.portas.forEach((p, i) => { if (Math.hypot(p.x + 0.5 + p.nx * 0.5 - J.x, p.y + 0.5 + p.ny * 0.5 - J.y) < 0.62 && Math.abs(dif(Math.atan2(-p.ny, -p.nx), J.ang)) < 0.75) k = i; });
      if (k !== J.portaPerto) { J.portaPerto = k; J.portaT = 0; } if (k >= 0 && entrada.toque && J.aberta >= 1) { J.portaT += dt; if (J.portaT > 0.4) entrar(J, J.portas[k]); }
    }
    return J.ev;
  }
  /** free distance for the body, not just for a point */
  function livre(M, x, y, a) { const s = Math.sin(a) * 0.23, c = Math.cos(a) * 0.23; return Math.min(raio(M, x, y, a, 3), raio(M, x - s, y + c, a, 3), raio(M, x + s, y - c, a, 3)); }
  function curar(J, n) { const v = J.vida; J.vida = Math.min(J.vidaMax, J.vida + n); J.ev.push({ t: 'cura', n: J.vida - v }); }
  function ganhar(J, r) { J.reliquias.push(r); if (r === 'coracao') { J.vidaMax += 2; J.vida += 2; if (J.tempoMax > 40) { J.tempoMax -= 20; J.tempo = Math.min(J.tempo, J.tempoMax); } } }
  function entrar(J, p) {
    const bonus = Math.round(J.tempo) * 5 + 100; J.pontos += bonus; J.bonus = bonus; J.porta = p; const doRisco = J.maldicao; J.maldicao = null; J.ev.push({ t: 'entra', p });
    if (p.tipo === 'aurora') { J.pontos += 1000 + J.vida * 100; J.fase = 'venceu'; J.ev.push({ t: 'vitoria' }); return; }
    J.armaAntes = J.arma; if (p.tipo === 'arma') { J.nivel++; J.arma = p.arma; if (!J.armasUsadas.includes(p.arma)) J.armasUsadas.push(p.arma); }
    else if (p.tipo === 'cura') { if (J.vida >= J.vidaMax && J.vidaMax < 8) { J.vidaMax++; J.vida++; } else J.vida = Math.min(J.vidaMax, J.vida + (J.juramento >= 3 ? 1 : 2)); }
    else J.maldicao = p.maldicao;
    J.escolhas = doRisco ? 2 : 1; J.fase = 'escolha'; ofertar(J);
  }
  function ofertar(J) { const r = sorte(mistura(J.semente, J.andar, J.escolhas, 99)); J.ofertas = emb(RELIQUIAS.filter((x) => !tem(J, x)), r).slice(0, 3); }
  /** take one of J.ofertas; goes down when there is nothing left to choose */
  function pegar(J, r) { if (J.fase !== 'escolha' || !J.ofertas.includes(r)) return false; ganhar(J, r); J.escolhas--; if (J.escolhas > 0) ofertar(J); else { J.andar++; J.fase = 'desce'; } return true; }

  g.Regras = { ANDARES, CHEFES, TEMPO, ARMAS, INIMIGOS, RELIQUIAS, MALDICOES, CHAO, PAREDE, NICHO, PORTA, COLUNA, sorte, mistura, dif, lim, gerarAndar, validar, distancias, raio, ve, rumo, nova, guardar, carregar, iniciarAndar, passo, pegar, tem };
  if (typeof module !== 'undefined') module.exports = g.Regras;
})(typeof window !== 'undefined' ? window : globalThis);
