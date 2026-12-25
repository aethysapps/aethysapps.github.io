// Pontinhos, sem DOM. Linhas numeradas: primeiro as deitadas (w por fileira), depois as em pé (w+1 por fileira).
(function (raiz) {
  'use strict';
  const FASES = [
    { quem: 'theo', w: 2, h: 2 },
    { quem: 'theo', w: 3, h: 3 },
    { quem: 'bea', w: 3, h: 4 },
    { quem: 'bea', w: 4, h: 4, estrelas: [5, 10] },
    { quem: 'theo', w: 5, h: 5, fora: [0, 4, 20, 24], estrelas: [12] },
    { quem: 'bea', w: 5, h: 5, fora: [12], estrelas: [0, 4, 20, 24] },
    { quem: 'otto', w: 4, h: 5 },
  ];
  function novo({ w, h, fora = [], estrelas = [] }) {
    const nd = w * (h + 1), n = nd + (w + 1) * h, caixas = [];
    for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; caixas.push(fora.includes(i) ? null : { x, y, v: estrelas.includes(i) ? 3 : 1, l: [y * w + x, (y + 1) * w + x, nd + y * (w + 1) + x, nd + y * (w + 1) + x + 1] }); }
    const vizinhas = Array.from({ length: n }, () => []);
    caixas.forEach((c, i) => c && c.l.forEach((l) => vizinhas[l].push(i)));
    return { w, h, nd, n, caixas, vizinhas, feita: vizinhas.map((v) => (v.length ? 0 : 2)), dono: caixas.map(() => -1), pontos: [0, 0], vez: 0, fim: false };
  }
  /** pontas da linha, em unidades de caixa */
  const pontas = (e, l) => { if (l < e.nd) { const x = l % e.w, y = (l / e.w) | 0; return [[x, y], [x + 1, y]]; } const k = l - e.nd, x = k % (e.w + 1), y = (k / (e.w + 1)) | 0; return [[x, y], [x, y + 1]]; };
  const lados = (e, i) => e.caixas[i].l.reduce((a, l) => a + (e.feita[l] ? 1 : 0), 0);
  const livres = (e) => { const v = []; for (let l = 0; l < e.n; l++) if (!e.feita[l]) v.push(l); return v; };
  function jogar(e, l) {
    if (e.fim || e.feita[l]) return null;
    e.feita[l] = 1; const quem = e.vez, fechou = [];
    for (const i of e.vizinhas[l]) if (lados(e, i) === 4) { e.dono[i] = quem; e.pontos[quem] += e.caixas[i].v; fechou.push(i); }
    if (!fechou.length) e.vez = 1 - quem;
    e.fim = !e.feita.includes(0);
    return { quem, fechou, fim: e.fim };
  }
  const vencedor = (e) => (e.pontos[0] === e.pontos[1] ? -1 : e.pontos[0] > e.pontos[1] ? 0 : 1);
  const copia = (e) => ({ ...e, feita: e.feita.slice(), dono: e.dono.slice(), pontos: e.pontos.slice() });
  /** quanto o outro leva de graça se eu riscar l */
  function entrega(e, l) {
    const c = copia(e); jogar(c, l); let soma = 0;
    for (;;) { const i = c.caixas.findIndex((q, k) => q && c.dono[k] < 0 && lados(c, k) === 3); if (i < 0) return soma; soma += c.caixas[i].v; c.vez = 1; jogar(c, c.caixas[i].l.find((x) => !c.feita[x])); }
  }
  /** fim de jogo resolvido até a última linha (até 17 linhas livres) */
  function resolver(e) {
    const L = livres(e), n = L.length, pos = new Map(L.map((l, i) => [l, i])), memo = new Map();
    const cx = e.caixas.flatMap((c, i) => (c && e.dono[i] < 0 ? [{ v: c.v, m: c.l.reduce((a, l) => (pos.has(l) ? a | (1 << pos.get(l)) : a), 0) }] : []));
    const porLinha = L.map((_, i) => cx.filter((c) => c.m & (1 << i)));
    const val = (m) => { // m = linhas que faltam; devolve saldo de quem joga
      if (!m) return 0; const g = memo.get(m); if (g !== undefined) return g;
      let b = -1e9; for (let i = 0; i < n; i++) if (m & (1 << i)) { const r = m & ~(1 << i); let s = 0; for (const c of porLinha[i]) if (!(c.m & r)) s += c.v; b = Math.max(b, s ? s + val(r) : -val(r)); }
      memo.set(m, b); return b;
    };
    const cheio = n === 31 ? 0x7fffffff : (1 << n) - 1; let melhor = null;
    for (let i = 0; i < n; i++) { const r = cheio & ~(1 << i); let s = 0; for (const c of porLinha[i]) if (!(c.m & r)) s += c.v; const v = s ? s + val(r) : -val(r); if (!melhor || v > melhor.v) melhor = { v, l: L[i] }; }
    return melhor;
  }
  function computador(e, quem, sorte = Math.random) {
    const L = livres(e), um = (v) => v[Math.floor(sorte() * v.length)];
    const fecha = L.filter((l) => e.vizinhas[l].some((i) => lados(e, i) === 3));
    if (quem === 'theo') return fecha.length && sorte() < 0.85 ? um(fecha) : um(L);
    if (quem === 'otto' && L.length <= 17) return resolver(e).l;
    if (fecha.length) return um(fecha);
    const calmas = L.filter((l) => e.vizinhas[l].every((i) => lados(e, i) < 2));
    if (calmas.length) return um(calmas);
    let m = null; for (const l of L) { const v = entrega(e, l); if (!m || v < m.v) m = { v, l }; } return m.l;
  }
  const R = { FASES, novo, pontas, lados, livres, jogar, vencedor, computador, resolver };
  if (typeof module !== 'undefined') module.exports = R; else raiz.Pontinhos = R;
})(this);
