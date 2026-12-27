// O computador: imagina jogadas, roda cada uma na mesma física do jogo e fica com a melhor. Geradores, para a tela dividir por quadros.
const IA = (() => {
  'use strict';
  const M = typeof Motor !== 'undefined' ? Motor : require('./motor.js'), R = typeof Regras !== 'undefined' ? Regras : require('./regras.js'); const { W, H, RD, RB, G0, G1, lim, hip } = M;
  // mao: tremor (rad); forca: erro de força; sims: ideias testadas; gol: reflexo do goleiro dele; finta: quantas vezes muda de canto
  const NIVEIS = [null,
    { mao: 0.090, forca: 0.20, sims: 14, pos: 0.3, prego: [20, 2, 0.24, 0.18], gol: { vmax: 26, reacao: 0.42, erro: 3, ronda: 5 }, finta: 0 },
    { mao: 0.065, forca: 0.15, sims: 20, pos: 0.4, prego: [28, 2, 0.17, 0.14], gol: { vmax: 34, reacao: 0.36, erro: 2.5, ronda: 5 }, finta: 0 },
    { mao: 0.050, forca: 0.12, sims: 28, pos: 0.6, prego: [36, 3, 0.12, 0.10], gol: { vmax: 40, reacao: 0.31, erro: 2, ronda: 5 }, finta: 1 },
    { mao: 0.038, forca: 0.10, sims: 38, pos: 0.7, prego: [48, 3, 0.09, 0.08], gol: { vmax: 46, reacao: 0.27, erro: 1.5, ronda: 5 }, finta: 1 },
    { mao: 0.030, forca: 0.08, sims: 50, pos: 0.8, prego: [56, 4, 0.07, 0.07], gol: { vmax: 52, reacao: 0.24, erro: 1.2, ronda: 5 }, finta: 1 },
    { mao: 0.022, forca: 0.06, sims: 66, pos: 1.0, prego: [72, 4, 0.045, 0.05], gol: { vmax: 58, reacao: 0.21, erro: 1, ronda: 5 }, finta: 2 },
    { mao: 0.015, forca: 0.045, sims: 84, pos: 1.2, prego: [90, 5, 0.028, 0.03], gol: { vmax: 64, reacao: 0.18, erro: 0.6, ronda: 5 }, finta: 2 },
  ];
  const gauss = (r) => (r() + r() + r() + r() - 2) * 1.73;
  function livre(w, x0, y0, x1, y1, rr, menos) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1; for (const o of w.discos) { if (o === menos) continue; const k = ((o.x - x0) * dx + (o.y - y0) * dy) / l; if (k <= 0 || k >= 1) continue; const a = o.x - x0 - dx * k, b = o.y - y0 - dy * k, q = rr + o.r; if (a * a + b * b < q * q) return false; } return true; }
  /** petel do botão d que manda a bola na direção (ux,uy) com velocidade vb */
  function mirar(w, d, ux, uy, vb) {
    const b = w.bola, R0 = RB + RD, gx = b.x - ux * R0, gy = b.y - uy * R0; if (gx < RD - 1 || gx > W - RD + 1 || gy < RD - 1 || gy > H - RD + 1) return null;
    let dx = gx - d.x, dy = gy - d.y; const l = hip(dx, dy); if (l < 0.3) { dx = ux; dy = uy; } else { dx /= l; dy /= l; }
    const c = dx * ux + dy * uy; if (c < 0.4 || !livre(w, d.x, d.y, gx, gy, RD - 0.3, d)) return null;
    const mb = 0.2, vc = vb * 1.4 / c * (d.m + mb) / (d.m * 1.78), at = w.s.at * M.MATERIAIS[d.mat].liso * M.G, v0 = Math.sqrt(vc * vc + 2 * at * l); if (v0 > 330) return null;
    return { i: d.k, ang: Math.atan2(dy, dx), f: Math.max(0.05, M.forcaPara(d, v0)), c };
  }
  /** o atrito entre botão e bola puxa a direção: ensaia só a batida e corrige a mira */
  function acertar(w, d, ux, uy, vb) {
    let j = mirar(w, d, ux, uy, vb), a = Math.atan2(uy, ux), alvo = a; if (!j) return null;
    for (let k = 0; k < 2; k++) {
      const c = M.clonar(w); c.gols = [null, null]; c.discos = [c.discos[d.k]]; c.tocou = []; const o = c.discos[0]; M.lancar(c, o, j.ang, j.f); let n = 0; M.ate(c, 2.5, () => !(c.tocou.length && ++n > 6)); if (!c.tocou.length) break;
      const real = Math.atan2(c.bola.vy, c.bola.vx); let e = alvo - real; e = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.abs(e) < 0.01 || Math.abs(e) > 0.8) break; a += e; const q = mirar(w, d, Math.cos(a), Math.sin(a), vb); if (!q) break; j = q;
    }
    return j;
  }
  /** quanto vale a bola parada ali para o time t */
  function vale(w, t) {
    const b = w.bola, gy = R.golY(t), D = Math.abs(b.y - gy), perto = lim(1 - (D - 12) / 118, 0, 1), ang = lim(1.2 - Math.abs(b.x - 50) / Math.max(18, D), 0.1, 1); let chega = 0;
    for (const gx of [40, 50, 60]) { const l = hip(gx - b.x, gy - b.y) || 1, ux = (gx - b.x) / l, uy = (gy - b.y) / l; if (!livre(w, b.x, b.y, gx, gy, RB)) continue; for (const d of w.discos) if (d.time === t && mirar(w, d, ux, uy, 140)) { chega++; break; } }
    return perto * 0.3 + perto * perto * ang * chega / 3;
  }
  function nota(P, c, t, n) {
    if (c.gol !== null) return c.gol === t ? 10 : -10; if (P.cfg.faltas && c.primeiro === 1 - t) return -2.5;
    if (c.ult < 0) return -1.4; const meta = R.naMeta(c.bola); if (meta >= 0) return meta === t ? 0.2 : -0.5;
    return c.ult === t && P.toques > 1 ? 0.4 + 2 * vale(c, t) : -0.4 - 1.8 * n.pos * vale(c, 1 - t);
  }
  /** devolve {i, ang, f}. yield a cada simulação */
  function* botao(P, nivel, r = Math.random) {
    const n = NIVEIS[nivel], w = P.w, t = P.vez, b = w.bola, gy = R.golY(t), v = [], s = t ? 1 : -1;
    for (const d of w.discos) if (d.time === t) {
      const alvo = (x, y, vb, pri) => { const l = hip(x - b.x, y - b.y) || 1, u = [(x - b.x) / l, (y - b.y) / l], j = mirar(w, d, u[0], u[1], vb); if (j) { j.u = u; j.vb = vb; j.d = d; j.pri = pri * j.c + r() * 0.35; v.push(j); } };
      const rola = (dist) => Math.sqrt(2 * w.s.roda * M.G * dist), D = Math.abs(gy - b.y);
      for (const gx of [G0 + 3, G0 + 7, 50, G1 - 7, G1 - 3]) if (D < 105) { const l = hip(gx - b.x, gy - b.y), ok = livre(w, b.x, b.y, gx, gy, RB, d) ? 1.6 : 0.3; alvo(gx, gy, Math.max(150, rola(l * 1.5)), ok + (D < 60 ? 0.6 : 0)); if (D < 80) alvo(gx, gy, 235, ok + 0.3); }
      for (const o of w.discos) if (o.time === t && o !== d) { const y = o.y + s * 9, l = hip(o.x - b.x, y - b.y); alvo(o.x, y, rola(l) + 4, 0.9 + (s * (y - b.y) > 0 ? 0.4 : -0.2)); }
      for (const dx of [-22, 0, 22]) alvo(b.x + dx, b.y + s * 30, rola(34), 0.8);
    }
    // bola na parede ou tudo tampado: bate direto nela, em vários pontos
    const canto = b.x < 9 || b.x > W - 9 || b.y < 9 || b.y > H - 9;
    if (canto || v.length < 6) for (const d of w.discos) if (d.time === t) { const l = hip(b.x - d.x, b.y - d.y), a = Math.atan2(b.y - d.y, b.x - d.x), vis = livre(w, d.x, d.y, b.x, b.y, RD, d); for (const q of [-0.7, -0.35, 0, 0.35, 0.7]) v.push({ i: d.k, ang: a + Math.asin(lim(q * 6.9 / l, -0.9, 0.9)), f: lim(M.forcaPara(d, Math.sqrt(2 * w.s.at * M.G * l) + 40 + r() * 90), 0.1, 1), c: 0.7, pri: (vis ? 1.1 : 0.1) - l / 200 + r() * 0.3 }); }
    v.sort((a, c) => c.pri - a.pri); let melhor = v[0], topo = -99;
    for (let j of v.slice(0, n.sims)) {
      if (j.u) j = acertar(w, j.d, j.u[0], j.u[1], j.vb) || j;
      const c = M.clonar(w); c.tocou = []; M.lancar(c, c.discos[j.i], j.ang, j.f); M.ate(c, 6); let q = nota(P, c, t, n);
      if (q > 5 && n.sims > 30) { const e = M.clonar(w); M.lancar(e, e.discos[j.i], j.ang + n.mao * 0.7, j.f); M.ate(e, 6); q = 0.6 * q + 0.4 * nota(P, e, t, n); yield; }
      q += r() * 0.1; if (q > topo) { topo = q; melhor = j; } yield;
    }
    return { i: melhor.i, ang: melhor.ang + gauss(r) * n.mao * 0.5, f: lim(melhor.f * (1 + gauss(r) * n.forca * 0.6), 0.05, 1) };
  }
  function* prego(P, nivel, r = Math.random) {
    const [na, nf, ea, ef] = NIVEIS[nivel].prego, w = P.w, t = P.vez, gy = R.golY(t), F = [0.62, 0.4, 0.8, 0.28, 0.95].slice(0, nf), v = [];
    const roda = (o, a, f, e) => { const c = M.clonar(o); M.lancar(c, c.discos[0], a, f, e || 0); return M.ate(c, 5); }, torce = nivel > 3 && !P.saindo && P.cfg.efeito;
    for (let i = 0; i < na; i++) for (const f of F) { const ang = (i + r() * 0.5) / na * 6.2832, e = torce && r() < 0.4 ? (r() < 0.5 ? -0.8 : 0.8) : 0, c = roda(w, ang, f, e), d = c.discos[0]; v.push({ i: 0, ang, f, ef: e, c, q: (c.gol !== null ? (c.gol === t ? 1000 : -1000) : -hip(d.x - 50, d.y - gy)) + r() * 3 }); if (i % 2) yield; }
    v.sort((a, b) => b.q - a.q); let m = v[0];
    if (nivel > 3 && m.q < 900) { let topo = -1e9; for (const j of v.slice(0, nivel + 2)) { const d = j.c.discos[0], o = 1 - t, base = Math.atan2(R.golY(o) - d.y, 50 - d.x); M.frear(j.c); let n = 0; for (let a = -3; a <= 3; a++) if (roda(j.c, base + a * 0.2, 0.7).gol === o) n++; yield; const q = j.q - n * 16; if (q > topo) { topo = q; m = j; } } }
    return { i: 0, ef: m.ef, ang: m.ang + gauss(r) * ea * 0.5, f: lim(m.f + gauss(r) * ef * 0.5, 0.1, 1) };
  }
  /** onde o computador prega: na frente do próprio gol, com alguma variação */
  function pregar(w, r = Math.random) { for (let k = 0; k < 80; k++) { const x = 18 + r() * 64, y = 14 + r() * 40; if (R.podePregar(w, x, y)) return { x, y }; } return null; }
  /** cobrança: canto certo no fim, com fintas antes. devolve [{x, dura}], força */
  function cobrar(nivel, r = Math.random, jeito) { const n = NIVEIS[nivel], c = [], q = r() < 0.5 ? -1 : 1, fim = 50 + q * (9 + r() * 6); let s = r() < 0.5 ? q : -q; for (let i = 0; i < n.finta; i++) { c.push({ x: 50 + s * 11, dura: 0.45 + r() * 0.4 }); s = -s; } c.push({ x: fim, dura: 0.75 - nivel * 0.045 + r() * 0.3 }); return { passos: c, f: 0.5 + nivel * 0.03 + r() * 0.06, erro: gauss(r) * n.mao * 0.4, ...(jeito && r() < 0.65 ? (jeito === 'curva' || jeito === 'tudo' && r() < 0.5 ? { ef: r() < 0.5 ? -1 : 1 } : { cava: true, f: 0.62 }) : {}) }; }
  /** para a bola torta (ou por cima) cruzar a linha do gol em x: ensaia sem goleiro e devolve o ângulo */
  function compensar(w, x, f, ef, cava) { const gy = w.bola.y < 69 ? 0 : H, s = gy ? 1 : -1; let m = null; for (let e = -0.62; e <= 0.63; e += 0.04) { const c = M.clonar(w); c.gols = [null, null]; const d = c.discos[0], a = s * Math.PI / 2 + e; d.x = c.bola.x - Math.cos(a) * R.PD; d.y = c.bola.y - Math.sin(a) * R.PD; M.lancar(c, d, a, f, ef, cava); let bx = null; M.ate(c, 1.5, () => { if (s * (c.bola.y - gy) > -2) { bx = c.bola.x; return false; } }); if (bx !== null && (!m || Math.abs(bx - x) < m.q)) m = { q: Math.abs(bx - x), a }; } return m ? m.a : null; }
  const tudo = (g) => { let x; do x = g.next(); while (!x.done); return x.value; };
  return { NIVEIS, botao, prego, pregar, cobrar, mirar, tudo, acertar, compensar };
})();
if (typeof module !== 'undefined') module.exports = IA;
