// Futebol de papel, sem DOM. Pontos (x 0..w, y 0..h); gol de cima em y=-1, gol de baixo em y=h+1.
// O jogador 0 chuta para cima. Parou num ponto já usado ou na borda: joga de novo.
(function (raiz) {
  'use strict';
  const DIR = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const FASES = [
    { quem: 'theo', w: 4, h: 4 },
    { quem: 'theo', w: 6, h: 6 },
    { quem: 'bea', w: 6, h: 8 },
    { quem: 'bea', w: 8, h: 8, muros: [[[2, 2], [3, 2]], [[5, 2], [6, 2]], [[2, 6], [3, 6]], [[5, 6], [6, 6]]] },
    { quem: 'theo', w: 8, h: 10, muros: [[[4, 2], [4, 3]], [[4, 7], [4, 8]], [[1, 5], [2, 5]], [[6, 5], [7, 5]]] },
    { quem: 'otto', w: 8, h: 10 },
  ];
  const kp = (x, y) => (y + 1) * 16 + x, ke = (a, b, c, d) => { const p = kp(a, b), q = kp(c, d); return p < q ? p * 512 + q : q * 512 + p; };
  function novo({ w, h, muros = [] }) {
    const e = { w, h, muros, linhas: new Set(), usados: new Set(), x: w / 2, y: h / 2, vez: 0, fim: false, vencedor: -1, motivo: '' };
    e.usados.add(kp(e.x, e.y));
    for (const [a, b] of muros) { e.linhas.add(ke(a[0], a[1], b[0], b[1])); e.usados.add(kp(...a)); e.usados.add(kp(...b)); }
    return e;
  }
  const naBorda = (e, x, y) => x === 0 || x === e.w || ((y === 0 || y === e.h) && x !== e.w / 2);
  const quica = (e, x, y) => naBorda(e, x, y) || e.usados.has(kp(x, y));
  function pode(e, x, y, nx, ny) {
    const m = e.w / 2;
    if (ny < 0 || ny > e.h) { if (Math.abs(nx - m) > 1 || Math.abs(x - m) > 1 || (x !== m && nx !== m)) return false; } // só pela boca do gol
    else {
      if (nx < 0 || nx > e.w) return false;
      if (x === nx && (x === 0 || x === e.w)) return false; // não anda em cima da borda
      if (y === ny && (y === 0 || y === e.h) && !(Math.abs(x - m) <= 1 && Math.abs(nx - m) <= 1)) return false;
    }
    return !e.linhas.has(ke(x, y, nx, ny));
  }
  const saidas = (e, x = e.x, y = e.y) => DIR.map(([a, b]) => [x + a, y + b]).filter(([nx, ny]) => pode(e, x, y, nx, ny));
  function jogar(e, nx, ny) {
    if (e.fim || Math.max(Math.abs(nx - e.x), Math.abs(ny - e.y)) !== 1 || !pode(e, e.x, e.y, nx, ny)) return null;
    const quem = e.vez, de = [e.x, e.y]; e.linhas.add(ke(e.x, e.y, nx, ny));
    const q = ny < 0 || ny > e.h ? false : quica(e, nx, ny);
    e.x = nx; e.y = ny; e.usados.add(kp(nx, ny));
    if (ny < 0 || ny > e.h) { e.fim = true; e.vencedor = ny < 0 ? 0 : 1; e.motivo = 'gol'; }
    else { if (!q) e.vez = 1 - quem; if (!saidas(e).length) { e.fim = true; e.vencedor = 1 - e.vez; e.motivo = 'preso'; } }
    return { quem, de, para: [nx, ny], quicou: q, fim: e.fim };
  }
  const copia = (e) => ({ ...e, linhas: new Set(e.linhas), usados: new Set(e.usados) });
  /** quantas paradas faltam da bola até o gol (0 = dá para marcar nesta vez) */
  function falta(e, alvo) {
    const d = new Map([[kp(e.x, e.y), 0]]); let frente = [[e.x, e.y]], custo = 0;
    while (frente.length) {
      const prox = [];
      for (let i = 0; i < frente.length; i++) {
        const [x, y] = frente[i]; if (d.get(kp(x, y)) < custo) continue;
        for (const [nx, ny] of saidas(e, x, y)) {
          if (ny < 0 || ny > e.h) { if ((ny < 0 ? 0 : 1) === alvo) return custo; continue; }
          const c = custo + (quica(e, nx, ny) ? 0 : 1), k = kp(nx, ny); if (d.has(k) && d.get(k) <= c) continue;
          d.set(k, c); (c === custo ? frente : prox).push([nx, ny]);
        }
      }
      frente = prox; custo++;
    }
    return 30;
  }
  /** vezes completas possíveis (sequências com ricochete) */
  function vezes(e, limite) {
    const quem = e.vez, sai = new Map(); let nos = 0;
    const desce = (s, cam) => {
      const op = saidas(s); op.sort((a, b) => (quem ? b[1] - a[1] : a[1] - b[1]));
      for (const [x, y] of op) {
        if (nos++ > limite) return; const c = copia(s); jogar(c, x, y); const v = [...cam, [x, y]];
        if (c.fim || c.vez !== quem) { const k = c.fim ? 'f' + c.vencedor : kp(x, y) + ':' + (c.linhas.size > 40 ? c.linhas.size : [...c.linhas].sort().join()); if (!sai.has(k)) sai.set(k, { e: c, cam: v }); }
        else if (v.length < 14) desce(c, v);
      }
    };
    desce(e, []); return [...sai.values()];
  }
  /** nota da posição para "eu", com o outro na vez */
  function nota(e, eu) {
    if (e.fim) return e.vencedor === eu ? 1000 : -1000;
    const dele = falta(e, 1 - eu), meu = falta(e, eu), alto = eu ? e.y : e.h - e.y;
    if (dele === 0) return -500 - (30 - meu);
    return (Math.min(dele, 12) - Math.min(meu, 12)) * 10 + alto * 2 - Math.abs(e.x - e.w / 2) * 0.5 + (saidas(e).length < 3 ? -4 : 0);
  }
  /** devolve a vez inteira: lista de pontos */
  function computador(e, quem, sorte = Math.random) {
    const eu = e.vez, op = vezes(e, quem === 'theo' ? 60 : 900);
    if (!op.length) return [saidas(e)[0]];
    if (quem === 'theo') { // chuta sempre para a frente e não olha o contra-ataque
      const gol = op.find((o) => o.e.fim && o.e.vencedor === eu); if (gol) return gol.cam;
      const v = op.filter((o) => !o.e.fim); return (v.length ? v : op).map((o) => ({ o, n: (eu ? o.e.y : e.h - o.e.y) + sorte() * 3.5 })).sort((a, b) => b.n - a.n)[0].o.cam;
    }
    const v = op.map((o) => ({ o, n: nota(o.e, eu) + sorte() * (quem === 'bea' ? 9 : 1) })).sort((a, b) => b.n - a.n);
    if (quem === 'bea' || v[0].o.e.fim) return v[0].o.cam;
    let m = null;
    for (const { o, n } of v.slice(0, 14)) {
      let pior = n; if (!o.e.fim && n > -400) { pior = 1e9; for (const r of vezes(o.e, 220)) pior = Math.min(pior, -nota(r.e, 1 - eu)); }
      if (!m || pior + n * 0.1 > m.n) m = { n: pior + n * 0.1, cam: o.cam };
    }
    return m.cam;
  }
  const R = { FASES, novo, saidas, quica, naBorda, jogar, falta, computador };
  if (typeof module !== 'undefined') module.exports = R; else raiz.Futebol = R;
})(this);
