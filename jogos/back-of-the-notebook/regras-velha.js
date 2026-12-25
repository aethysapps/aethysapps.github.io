// Velha dentro da velha, sem DOM. Casa = tabuleiro*9 + casinha. Onde você joga manda o outro para o tabuleiro de mesmo lugar.
(function (raiz) {
  'use strict';
  const TRIOS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const FASES = [
    { quem: 'theo', simples: true },
    { quem: 'theo' },
    { quem: 'bea' },
    { quem: 'bea', cafe: [4] },
    { quem: 'otto' },
  ];
  const VELHA = 2; // tabuleiro cheio, de ninguém
  function novo({ simples = false, cafe = [] } = {}) { const g = Array(9).fill(-1); for (const c of cafe) g[c] = VELHA; if (simples) for (let i = 1; i < 9; i++) g[i] = VELHA; return { simples, cafe, c: Array(81).fill(-1), g, alvo: simples ? 0 : -1, vez: 0, fim: false, vencedor: -1, trio: null, n: 0 }; }
  const trioDe = (v, o, q) => TRIOS.find((t) => t.every((i) => v[o + i] === q));
  function jogadas(e) {
    if (e.fim) return []; const s = [];
    for (let b = 0; b < 9; b++) if (e.g[b] < 0 && (e.alvo < 0 || e.alvo === b)) for (let i = 0; i < 9; i++) if (e.c[b * 9 + i] < 0) s.push(b * 9 + i);
    return s;
  }
  function jogar(e, k) {
    const b = (k / 9) | 0, i = k % 9; if (e.fim || e.c[k] >= 0 || e.g[b] >= 0 || (e.alvo >= 0 && e.alvo !== b)) return null;
    const quem = e.vez, r = { quem, k, b, i, ganhou: null, cheio: false }; e.c[k] = quem; e.n++;
    const t = trioDe(e.c, b * 9, quem);
    if (t) { e.g[b] = quem; r.ganhou = t; } else if (e.c.slice(b * 9, b * 9 + 9).every((q) => q >= 0)) { e.g[b] = VELHA; r.cheio = true; }
    if (e.simples) { if (e.g[0] >= 0) { e.fim = true; e.vencedor = e.g[0] === VELHA ? -1 : e.g[0]; e.trio = t || null; } }
    else {
      const tt = trioDe(e.g, 0, quem);
      if (tt) { e.fim = true; e.vencedor = quem; e.trio = tt; }
      else if (e.g.every((q) => q >= 0)) { const a = e.g.filter((q) => q === 0).length, d = e.g.filter((q) => q === 1).length; e.fim = true; e.vencedor = a === d ? -1 : a > d ? 0 : 1; }
      e.alvo = e.g[i] < 0 ? i : -1;
    }
    if (!e.fim) e.vez = 1 - quem; r.fim = e.fim; return r;
  }
  const PESO = [3, 2, 3, 2, 4, 2, 3, 2, 3];
  function linhas(v, o, eu) { let s = 0; for (const t of TRIOS) { let a = 0, d = 0, x = 0; for (const i of t) { const q = v[o + i]; if (q === eu) a++; else if (q === 1 - eu) d++; else if (q === VELHA) x++; } if (x) continue; if (a && !d) s += a === 2 ? 5 : 1; else if (d && !a) s -= d === 2 ? 5 : 1; } return s; }
  function nota(e, eu) {
    if (e.fim) return e.vencedor < 0 ? 0 : e.vencedor === eu ? 10000 - e.n : -10000 + e.n;
    if (e.simples) return linhas(e.c, 0, eu);
    let s = linhas(e.g, 0, eu) * 22; for (let b = 0; b < 9; b++) s += e.g[b] === eu ? PESO[b] * 9 : e.g[b] === 1 - eu ? -PESO[b] * 9 : e.g[b] < 0 ? linhas(e.c, b * 9, eu) * PESO[b] * 0.5 : 0;
    return s;
  }
  const copia = (e) => ({ ...e, c: e.c.slice(), g: e.g.slice() });
  function busca(e, prof, a, b, eu) {
    if (e.fim || !prof) return nota(e, eu);
    const max = e.vez === eu; let m = max ? -1e9 : 1e9;
    for (const k of jogadas(e)) { const c = copia(e); jogar(c, k); const v = busca(c, prof - 1, a, b, eu); if (max) { if (v > m) m = v; if (m > a) a = m; } else { if (v < m) m = v; if (m < b) b = m; } if (a >= b) break; }
    return m;
  }
  function computador(e, quem, sorte = Math.random) {
    const J = jogadas(e), eu = e.vez, um = (v) => v[Math.floor(sorte() * v.length)];
    if (quem === 'theo') { const g = J.filter((k) => jogar(copia(e), k).ganhou); return g.length && sorte() < 0.8 ? um(g) : um(J); } // só vê o que fecha agora
    const prof = quem === 'bea' ? 2 : J.length > 12 ? 4 : 5; let m = null;
    for (const k of J) { const c = copia(e); jogar(c, k); const v = busca(c, prof - 1, m ? m.v - 12 : -1e9, 1e9, eu) + sorte() * (quem === 'bea' ? 14 : 2); if (!m || v > m.v) m = { v, k }; }
    return m.k;
  }
  const R = { FASES, VELHA, novo, jogadas, jogar, computador };
  if (typeof module !== 'undefined') module.exports = R; else raiz.Velha = R;
})(this);
