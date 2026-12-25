// Regras da Corrida, sem DOM (roda no Node). Unidade = 1 quadradinho do papel.
// Pista = linha central fechada + meia largura. Cada carro guarda o progresso "s" ao longo dela e só
// enxerga o trecho perto do próprio progresso: cruzamentos (oito) e retas encostadas não viram atalho.
(function (raiz) {
  'use strict';
  const PASSO = 0.5, JANELA = 4;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const comprimento = (v, fechado) => { let L = 0; for (let i = 1; i < v.length; i++) L += dist(v[i - 1], v[i]); return fechado ? L + dist(v[v.length - 1], v[0]) : L; };

  function reamostrar(v, passo, fechado) {
    const c = fechado ? [...v, v[0]] : v, L = comprimento(c, false), n = Math.max(3, Math.round(L / passo)), d = L / n, sai = [];
    let i = 1, acum = 0;
    for (let k = 0; k < (fechado ? n : n + 1); k++) {
      const alvo = k * d;
      while (i < c.length - 1 && acum + dist(c[i - 1], c[i]) < alvo) { acum += dist(c[i - 1], c[i]); i++; }
      const seg = dist(c[i - 1], c[i]) || 1, t = Math.min(1, Math.max(0, (alvo - acum) / seg));
      sai.push([c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t]);
    }
    return sai;
  }
  function suavizar(v, raio, vezes) {
    const n = v.length;
    for (let r = 0; r < vezes; r++) v = v.map((_, i) => { let x = 0, y = 0, p = 0; for (let k = -raio; k <= raio; k++) { const q = v[(i + k + n) % n], w = raio + 1 - Math.abs(k); x += q[0] * w; y += q[1] * w; p += w; } return [x / p, y / p]; });
    return v;
  }
  /** menor e maior extensão do traço nos eixos principais: detecta "risco" em vez de volta */
  function extensao(v) {
    const n = v.length, mx = v.reduce((a, p) => a + p[0], 0) / n, my = v.reduce((a, p) => a + p[1], 0) / n;
    let xx = 0, yy = 0, xy = 0; for (const [x, y] of v) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); }
    const ang = 0.5 * Math.atan2(2 * xy, xx - yy), c = Math.cos(ang), s = Math.sin(ang);
    const faixa = (f) => { let a = Infinity, b = -Infinity; for (const p of v) { const q = f(p); a = Math.min(a, q); b = Math.max(b, q); } return b - a; };
    const e1 = faixa(([x, y]) => x * c + y * s), e2 = faixa(([x, y]) => -x * s + y * c);
    return { menor: Math.min(e1, e2), maior: Math.max(e1, e2) };
  }
  /** encaixa o traço dentro das margens; aumenta desenho pequeno */
  function encaixar(v, w, h, margem) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of v) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    const bw = Math.max(0.1, c - a), bh = Math.max(0.1, d - b), cabe = Math.min((w - 2 * margem) / bw, (h - 2 * margem) / bh);
    let k = 1; if (cabe < 1) k = cabe; else if (cabe > 1.45) k = Math.min(cabe * 0.85, 3);
    const cx = (a + c) / 2, cy = (b + d) / 2, nw = bw * k / 2, nh = bh * k / 2;
    const ox = Math.min(w - margem - nw, Math.max(margem + nw, cx)), oy = Math.min(h - margem - nh, Math.max(margem + nh, cy));
    return v.map(([x, y]) => [(x - cx) * k + ox, (y - cy) * k + oy]);
  }
  /** corta a sobra quando o dedo passa do ponto de partida */
  function fechar(v) {
    const n = v.length; let melhor = null;
    for (let i = 0; i < n * 0.2; i++) for (let j = Math.floor(n * 0.7); j < n; j++) { const d = dist(v[i], v[j]) + (i + n - j) * 0.02; if (!melhor || d < melhor.d) melhor = { d, i, j }; }
    return melhor && dist(v[melhor.i], v[melhor.j]) < 2.5 ? v.slice(melhor.i, melhor.j + 1) : v;
  }

  // ---- geometria da pista
  function montar(pts, w, h, meia, largada = 0, voltas = 1) {
    const n = pts.length, p = [...pts.slice(largada), ...pts.slice(0, largada)];
    const L = comprimento(p, true);
    return { w, h, pts: p, n, L, ds: L / n, meia, voltas };
  }
  /** índice onde a reta é mais longa: ali fica a largada */
  function melhorLargada(v) {
    const n = v.length, ang = (i) => { const a = v[(i - 2 + n) % n], b = v[(i + 2) % n]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const curva = v.map((_, i) => Math.abs(Math.atan2(Math.sin(ang((i + 1) % n) - ang(i)), Math.cos(ang((i + 1) % n) - ang(i)))));
    let melhor = 0, val = Infinity;
    for (let i = 0; i < n; i++) {
      let soma = 0; for (let k = -6; k <= 12; k++) soma += curva[(i + k + n) % n] * (k < 0 ? 0.6 : 1);
      for (let j = 0; j < n; j++) { const sep = Math.min(Math.abs(i - j), n - Math.abs(i - j)); if (sep > 16 && dist(v[i], v[j]) < 4) { soma += 3; break; } }
      if (soma < val) { val = soma; melhor = i; }
    }
    return melhor;
  }
  /** ponto da pista mais próximo de (x,y) dentro de s ± janela (laço quente do planejador) */
  function projetar(pista, x, y, s, janela = JANELA) {
    const g = pista.g || (pista.g = preparaSegs(pista)), n = pista.n, ds = pista.ds, i0 = pista.aberta ? Math.max(0, Math.min(n - 2, Math.floor((s - janela) / ds))) : Math.floor((s - janela) / ds), i1 = pista.aberta ? Math.max(i0 + 1, Math.min(n - 1, Math.ceil((s + janela) / ds))) : Math.ceil((s + janela) / ds);
    let d2 = Infinity, sm = s, j = i0 % n; if (j < 0) j += n;
    for (let i = i0; i < i1; i++) {
      const k = j * 5, ex = x - g[k], ey = y - g[k + 1], dx = g[k + 2], dy = g[k + 3];
      let t = (ex * dx + ey * dy) * g[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const fx = ex - dx * t, fy = ey - dy * t, e = fx * fx + fy * fy;
      if (e < d2) { d2 = e; sm = (i + t) * ds; }
      if (++j === n) j = 0;
    }
    return { d: Math.sqrt(d2), s: sm };
  }
  function preparaSegs({ pts, n }) {
    const g = new Float64Array(n * 5);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1]; g.set([a[0], a[1], dx, dy, 1 / (dx * dx + dy * dy || 1)], i * 5); }
    return g;
  }
  function ponto(pista, s) {
    const { pts, n, ds } = pista, i = pista.aberta ? Math.max(0, Math.min(n - 2, Math.floor(s / ds))) : Math.floor(s / ds), t = s / ds - i, a = pts[((i % n) + n) % n], b = pts[(((i + 1) % n) + n) % n];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  /** dois pontos de grade para largar, um de cada lado, logo depois da linha */
  function largadas(pista) {
    const s0 = pista.aberta ? 1.6 : 0.3, c = ponto(pista, s0), nx = -Math.sin(c.ang), ny = Math.cos(c.ang), cand = [];
    for (let x = Math.floor(c.x) - 3; x <= c.x + 4; x++) for (let y = Math.floor(c.y) - 3; y <= c.y + 4; y++) {
      const p = projetar(pista, x, y, s0, 3); if (p.d > pista.meia - 0.35) continue;
      cand.push({ x, y, s: p.s, lado: (x - c.x) * nx + (y - c.y) * ny, custo: Math.abs(p.s - s0) });
    }
    const pega = (sinal, menos) => cand.filter((q) => !menos || q.x !== menos.x || q.y !== menos.y).sort((a, b) => a.custo + Math.abs(a.lado - sinal) * 0.6 - (b.custo + Math.abs(b.lado - sinal) * 0.6))[0];
    const a = pega(-1), b = pega(1, a) || a;
    return [a, b].map((q) => ({ x: q.x, y: q.y, vx: 0, vy: 0, s: q.s }));
  }

  /** uma jogada: vetor anterior ±1. Devolve o carro novo e o que aconteceu. */
  function mover(pista, c, ax, ay) {
    const vx = c.vx + ax, vy = c.vy + ay, x = c.x + vx, y = c.y + vy, meta = pista.meta ?? pista.L * pista.voltas;
    const comp = Math.hypot(vx, vy), passo = comp ? 0.34 / comp : 1;
    let s = c.s, bx = c.x, by = c.y, t = 0, ant = 0;
    while (t < 1) {
      ant = t; t = Math.min(1, t + passo);
      const px = c.x + vx * t, py = c.y + vy * t, p = projetar(pista, px, py, s);
      if (p.d > pista.meia) {
        const q = recolocar(pista, bx, by, s) || { x: c.x, y: c.y, s: c.s };
        return { carro: { x: q.x, y: q.y, vx: 0, vy: 0, s: q.s }, bateu: true, onde: [px, py], fim: false };
      }
      if (p.s >= meta && s < meta) return { carro: { x, y, vx, vy, s: p.s }, bateu: false, fim: true, frac: ant + (t - ant) * (meta - s) / (p.s - s || 1) };
      s = p.s; bx = px; by = py;
      // longe da borda dá para pular adiante sem risco de cruzá-la
      const folga = pista.meia - p.d; if (folga > 0.34 && t < 1) t = Math.min(1 - passo, t + Math.min(folga - 0.34, 1) / comp);
    }
    return { carro: { x, y, vx, vy, s }, bateu: false, fim: false };
  }
  function recolocar(pista, px, py, s) {
    let melhor = null;
    for (let x = Math.round(px) - 2; x <= px + 2; x++) for (let y = Math.round(py) - 2; y <= py + 2; y++) {
      const p = projetar(pista, x, y, s); if (p.d > pista.meia - 0.15) continue;
      const d = (x - px) ** 2 + (y - py) ** 2; if (!melhor || d < melhor.d) melhor = { d, x, y, s: p.s };
    }
    return melhor;
  }
  const ACEL = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  const PARADO = [[0, 0]];
  const naMancha = (pista, x, y) => (pista.manchas || []).some((m) => Math.hypot(m.x - x, m.y - y) < m.r);
  /** o que o carro pode mudar agora: em cima de um borrão ele escorrega reto */
  const acoes = (pista, c) => (naMancha(pista, c.x, c.y) && (c.vx || c.vy) ? PARADO : pista.acel || ACEL);

  /**
   * Caminho sem batidas com poucas jogadas (null se não houver). Busca em feixe: a cada jogada guarda
   * os estados mais adiantados, mas variando a velocidade, para sobrar quem freou antes da curva.
   */
  function planejar(pista, carro, vmax = 7, largura = 180) {
    const chave = (c) => ((c.x + 8) * 128 + c.y + 8) * 1024 + (c.vx + 16) * 32 + c.vy + 16 + Math.floor(c.s / 12 + 8) * 134217728;
    const vistos = new Set([chave(carro)]); let frente = [{ c: carro }];
    for (let prof = 0; prof < 500 && frente.length; prof++) {
      const prox = []; let fim = null;
      for (const no of frente) for (const [ax, ay] of acoes(pista, no.c)) {
        const vx = no.c.vx + ax, vy = no.c.vy + ay;
        if (Math.abs(vx) > vmax || Math.abs(vy) > vmax || (!vx && !vy)) continue;
        const r = mover(pista, no.c, ax, ay); if (r.bateu) continue;
        if (r.fim) { if (!fim || r.frac < fim.frac) fim = { no, a: [ax, ay], frac: r.frac }; continue; }
        const k = chave(r.carro); if (vistos.has(k)) continue; vistos.add(k);
        prox.push({ c: r.carro, pai: no, a: [ax, ay] });
      }
      if (fim) { const acoes = [fim.a]; for (let n = fim.no; n.pai; n = n.pai) acoes.unshift(n.a); return { acoes, jogadas: acoes.length, tempo: acoes.length - 1 + fim.frac }; }
      prox.sort((a, b) => b.c.s - a.c.s);
      const porVel = new Map(); frente = [];
      for (const p of prox) {
        const k = (p.c.vx + 16) * 32 + p.c.vy + 16, q = porVel.get(k) || 0; if (q >= 14) continue;
        porVel.set(k, q + 1); frente.push(p); if (frente.length >= largura) break;
      }
    }
    return null;
  }

  /**
   * Traço livre -> pista jogável. Sempre devolve pista, a não ser que o traço seja curto demais
   * ou um risco sem volta. Se o computador não conseguir completar, alarga e alisa.
   */
  function preparar(traco, w, h, opc = {}) {
    let v = traco.filter((p, i) => Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!i || dist(p, traco[i - 1]) > 0.05));
    if (v.length < 3 || comprimento(v, false) < 9) return { ok: false, motivo: 'curta' };
    v = reamostrar(v, PASSO, false);
    const e = extensao(v);
    if (e.maior < 5) return { ok: false, motivo: 'curta' };
    if (e.menor < 2.5 || e.menor < e.maior * 0.12) return { ok: false, motivo: 'risco' };
    const base = fechar(v);
    const tentativas = [[opc.meia || 2, 3, 3], [2.3, 4, 4], [2.6, 5, 5], [3, 6, 8]];
    for (const [meia, raio, vezes] of tentativas) {
      let p = encaixar(base, w, h, meia + 0.8);
      p = reamostrar(suavizar(reamostrar(p, PASSO, true), raio, vezes), PASSO, true);
      p = encaixar(p, w, h, meia + 0.8); p = reamostrar(p, PASSO, true);
      if (comprimento(p, true) < 30) { // volta minúscula mesmo depois de ampliar
        const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
        p = reamostrar(encaixar(p.map(([x, y]) => [cx + (x - cx) * 2, cy + (y - cy) * 2]), w, h, meia + 0.8), PASSO, true);
      }
      const pista = montar(p, w, h, meia, melhorLargada(p), opc.voltas || 1);
      const plano = planejar(pista, largadas(pista)[0], 7, 120) || planejar(pista, largadas(pista)[0], 3, 220);
      if (plano) return { ok: true, pista, par: plano.jogadas };
    }
    return { ok: false, motivo: 'confusa' };
  }
  /** muda a largada para perto de (x,y) ou inverte o sentido */
  function remontar(pista, { perto, inverter } = {}) {
    let p = pista.pts.slice(), largada = 0;
    if (inverter) p = [p[0], ...p.slice(1).reverse()];
    if (perto) { let m = Infinity; p.forEach((q, i) => { const d = dist(q, perto); if (d < m) { m = d; largada = i; } }); }
    return montar(p, pista.w, pista.h, pista.meia, largada, pista.voltas);
  }

  // ---- pistas prontas (pontos de controle num papel 28 x 36)
  function curva(c, por = 14) {
    const n = c.length, sai = [];
    for (let i = 0; i < n; i++) {
      const p0 = c[(i - 1 + n) % n], p1 = c[i], p2 = c[(i + 1) % n], p3 = c[(i + 2) % n];
      for (let k = 0; k < por; k++) {
        const t = k / por, f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
        sai.push([f(0), f(1)]);
      }
    }
    return sai;
  }
  const PRONTAS = [
    { id: 'patio', c: [[5, 10], [14, 4], [23, 10], [23, 26], [14, 32], [5, 26]] },
    { id: 'feijao', c: [[6, 6], [18, 4], [23, 11], [16, 18], [23, 26], [17, 32], [6, 30], [4, 18]] },
    { id: 'triangulo', c: [[4, 6], [14, 4], [24, 7], [21, 17], [15, 30], [11, 31], [7, 19]] },
    { id: 'oito', c: [[14, 18], [22, 11], [20, 4], [9, 4], [6, 11], [14, 18], [22, 25], [20, 32], [9, 32], [6, 25]] },
    { id: 'serpente', c: [[4, 5], [23, 4], [24, 11], [10, 13], [10, 19], [23, 20], [24, 30], [14, 32], [4, 30]] },
    { id: 'grampo', c: [[4, 4], [11, 4], [12, 20], [17, 21], [17, 5], [24, 5], [24, 31], [15, 32], [4, 29]] },
  ].map((p) => ({ id: p.id, traco: curva(p.c), meia: p.id === 'patio' ? 2.3 : 2 }));

  /** trecho com começo e fim, sem volta */
  function aberta(c, w, h, meia, acel) {
    const n = c.length, P = (i) => c[Math.max(0, Math.min(n - 1, i))], v = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 14; k++) { const t = k / 14, [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = (j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); v.push([f(0), f(1)]); }
    v.push(c[n - 1]); const pts = reamostrar(v, PASSO, false), L = comprimento(pts, false);
    return { w, h, pts, n: pts.length, L, ds: L / (pts.length - 1), meia, voltas: 1, aberta: true, meta: L - 3.5, acel };
  }
  /** borrão a "s" da largada, deslocado do meio da pista */
  function manchar(pista, lista) { pista.manchas = lista.map(([f, lado, r]) => { const p = ponto(pista, f * pista.L); return { x: p.x - Math.sin(p.ang) * lado, y: p.y + Math.cos(p.ang) * lado, r }; }); return pista; }
  const RETO = [[0, -1], [0, 0], [0, 1]];
  const FASES = [
    { quem: 'theo', monta: () => aberta([[5, 27], [5, 18], [5, 10], [5, 1]], 10, 28, 2.3, RETO) },
    { quem: 'theo', monta: () => aberta([[4, 27], [4, 19], [6, 13], [12, 11], [15, 7], [15, 1]], 19, 28, 2.4) },
    { quem: 'theo', monta: () => { const t = curva([[4, 7], [9, 3.5], [14, 7], [14, 17], [9, 20.5], [4, 17]]); return preparar([...t, t[0]], 18, 24, { meia: 2.2 }).pista; } },
    { quem: 'bea', monta: () => pronta('feijao').pista },
    { quem: 'bea', monta: () => manchar(pronta('triangulo').pista, [[0.2, 0.8, 1.2], [0.47, -0.9, 1.2], [0.75, 0.6, 1.2]]) },
    { quem: 'theo', monta: () => pronta('oito').pista },
    { quem: 'bea', monta: () => manchar(pronta('serpente').pista, [[0.12, -0.8, 1.2], [0.3, 0.8, 1.2], [0.52, -0.8, 1.2], [0.72, 0.9, 1.2], [0.87, -0.7, 1.1]]) },
    { quem: 'otto', monta: () => pronta('grampo').pista },
  ];
  /** joga pelo rival. mem guarda o plano entre as jogadas */
  function computador(pista, carro, quem, mem, sorte = Math.random) {
    if (quem === 'theo' && Math.hypot(carro.vx, carro.vy) >= 2 && (mem.espera = (mem.espera ?? 5) - 1) < 0 && sorte() < 0.35) {
      const ruins = acoes(pista, carro).filter((a) => mover(pista, carro, a[0], a[1]).bateu);
      if (ruins.length) { mem.plano = null; mem.espera = 9; return ruins[Math.floor(sorte() * ruins.length)]; }
    }
    if (quem !== 'theo' && Math.hypot(carro.vx, carro.vy) >= 2 && sorte() < (quem === 'bea' ? 0.17 : 0.06)) { // freia por precaução
      const v = (a) => Math.hypot(carro.vx + a[0], carro.vy + a[1]), boas = acoes(pista, carro).filter((a) => v(a) >= 1 && v(a) < Math.hypot(carro.vx, carro.vy) - 0.4 && !mover(pista, carro, a[0], a[1]).bateu);
      if (boas.length) { mem.plano = null; return boas[Math.floor(sorte() * boas.length)]; }
    }
    if (!mem.plano || !mem.plano.length) {
      const [v, l] = { theo: [2, 90], bea: [3, 60], otto: [5, 60] }[quem];
      mem.plano = (planejar(pista, carro, Math.max(v, Math.abs(carro.vx), Math.abs(carro.vy)), l) || planejar(pista, carro) || { acoes: [[0, 0]] }).acoes.slice();
    }
    return mem.plano.shift();
  }
  function pronta(id) { const d = PRONTAS.find((p) => p.id === id); return preparar([...d.traco, d.traco[0]], 28, 36, { meia: d.meia }); }
  /** pista do dia: mesma data = mesma pista em qualquer aparelho */
  function doDia(data, sorte) {
    const r = sorte(data), n = 7 + Math.floor(r() * 3), c = [];
    for (let i = 0; i < n; i++) { const a = (i + (r() - 0.5) * 0.5) / n * Math.PI * 2, raio = 0.45 + r() * 0.55; c.push([14 + Math.cos(a) * 11 * raio, 18 + Math.sin(a) * 15 * raio]); }
    const t = curva(c); return preparar([...t, t[0]], 28, 36);
  }

  const R = { FASES, acoes, naMancha, aberta, manchar, computador, PASSO, ACEL, dist, comprimento, reamostrar, suavizar, preparar, remontar, montar, projetar, ponto, largadas, mover, planejar, PRONTAS, pronta, doDia };
  if (typeof module !== 'undefined') module.exports = R; else raiz.Corrida = R;
})(this);
