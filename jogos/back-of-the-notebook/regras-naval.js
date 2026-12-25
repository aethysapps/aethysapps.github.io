// Batalha naval, sem DOM. Navios não se encostam. Acertou, atira de novo.
(function (raiz) {
  'use strict';
  const FASES = [
    { quem: 'theo', n: 5, frota: [3, 2], pronta: true },
    { quem: 'theo', n: 6, frota: [3, 2, 2, 1] },
    { quem: 'bea', n: 7, frota: [4, 3, 2, 2, 1] },
    { quem: 'bea', n: 8, frota: [4, 3, 3, 2, 1], ilhas: [18, 19, 26, 45, 44] },
    { quem: 'otto', n: 8, frota: [4, 3, 3, 2, 2, 1] },
  ];
  const casas = (n, k, tam, pe) => { const x = k % n, y = (k / n) | 0; if ((pe ? y : x) + tam > n) return null; return Array.from({ length: tam }, (_, i) => k + (pe ? i * n : i)); };
  const volta = (n, k) => { const x = k % n, y = (k / n) | 0, s = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < n && y + b >= 0 && y + b < n) s.push((y + b) * n + x + a); return s; };
  const lado = (n, k) => volta(n, k).filter((j) => j % n === k % n || ((j / n) | 0) === ((k / n) | 0));
  /** o navio cabe ali, sem encostar em outro nem em ilha? */
  function cabe(f, navios, cs, menos = -1) { if (!cs) return false; const ilhas = f.ilhas || [], cheio = new Set(navios.flatMap((v, i) => (i === menos ? [] : v.c))); return cs.every((k) => !ilhas.includes(k) && !cheio.has(k) && volta(f.n, k).every((j) => !cheio.has(j))); }
  function sortear(f, sorte = Math.random) {
    for (;;) {
      const v = []; for (const t of f.frota) { let ok = null; for (let i = 0; i < 80 && !ok; i++) { const pe = sorte() < 0.5, c = casas(f.n, Math.floor(sorte() * f.n * f.n), t, pe); if (cabe(f, v, c)) ok = { c, pe }; } if (!ok) break; v.push(ok); }
      if (v.length === f.frota.length) return v;
    }
  }
  /** mar[q] = mar onde q ATIRA (os navios são do outro) */
  function novo(f, meus, deles) { const mar = (nv) => ({ navios: nv.map((v) => ({ ...v, ac: 0 })), t: Array(f.n * f.n).fill(0) }); const e = { f, n: f.n, mar: [mar(deles), mar(meus)], vez: 0, fim: false, vencedor: -1 }; for (const m of e.mar) for (const i of f.ilhas || []) m.t[i] = 3; return e; }
  // t: 0 nada, 1 água, 2 acerto, 3 ilha, 4 água certa (em volta de navio afundado)
  function jogar(e, k) {
    const q = e.vez, m = e.mar[q]; if (e.fim || m.t[k]) return null;
    const nv = m.navios.find((v) => v.c.includes(k)), r = { quem: q, k, acertou: !!nv, afundou: null, volta: [] };
    if (!nv) { m.t[k] = 1; e.vez = 1 - q; return r; }
    m.t[k] = 2; nv.ac++;
    if (nv.ac === nv.c.length) { r.afundou = nv; for (const c of nv.c) for (const j of volta(e.n, c)) if (!m.t[j]) { m.t[j] = 4; r.volta.push(j); } if (m.navios.every((v) => v.ac === v.c.length)) { e.fim = r.fim = true; e.vencedor = q; } }
    return r;
  }
  /** só olha o que o jogador q já descobriu */
  function computador(e, quem, sorte = Math.random) {
    const m = e.mar[e.vez], n = e.n, um = (v) => v[Math.floor(sorte() * v.length)], livres = m.t.flatMap((t, i) => (t ? [] : [i]));
    const feridos = m.t.flatMap((t, i) => (t === 2 && !m.navios.some((v) => v.ac === v.c.length && v.c.includes(i)) ? [i] : []));
    if (feridos.length && !(quem === 'theo' && sorte() < 0.35)) {
      const pe = feridos.length > 1 && feridos[0] % n === feridos[1] % n, dt = feridos.length > 1 && !pe;
      const c = feridos.flatMap((k) => lado(n, k).filter((j) => !m.t[j] && (!pe || j % n === k % n) && (!dt || ((j / n) | 0) === ((k / n) | 0)))); if (c.length) return quem === 'otto' ? maior(e, m, c, sorte) : um(c);
    }
    if (quem === 'theo') return um(livres);
    if (quem === 'bea') { const x = livres.filter((i) => (i % n + ((i / n) | 0)) % 2 === 0); return um(x.length ? x : livres); }
    return maior(e, m, livres, sorte);
  }
  /** conta em quantas posições possíveis de navio cada casa entra */
  function maior(e, m, cand, sorte) {
    const n = e.n, p = Array(n * n).fill(0), vivos = m.navios.filter((v) => v.ac < v.c.length).map((v) => v.c.length), fer = m.t.flatMap((t, i) => (t === 2 && !m.navios.some((v) => v.ac === v.c.length && v.c.includes(i)) ? [i] : []));
    for (const t of vivos) for (let k = 0; k < n * n; k++) for (const pe of t > 1 ? [false, true] : [false]) { const c = casas(n, k, t, pe); if (!c || c.some((i) => m.t[i] && !fer.includes(i))) continue; const h = c.filter((i) => fer.includes(i)).length; if (fer.length && h < fer.length) continue; for (const i of c) p[i]++; }
    return cand.map((i) => ({ i, v: p[i] + sorte() * 0.9 })).sort((a, b) => b.v - a.v)[0].i;
  }
  const R = { FASES, casas, volta, cabe, sortear, novo, jogar, computador };
  if (typeof module !== 'undefined') module.exports = R; else raiz.Naval = R;
})(this);
