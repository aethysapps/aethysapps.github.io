// Clássico: batalha naval de verdade. Regras puras (sem DOM): roda no navegador e no Node.
// mar = { n, barcos: [{ tipo, tam, x, y, h (deitado), furos: [bool...] }], tiros: { 'x,y': 'agua' | 'acerto' } }. Navios podem encostar um no outro.
// O capitão só recebe vista(mar): o que qualquer adversário veria do outro lado da mesa. A posição dos meus navios não entra ali.
const Frota = (() => {
  'use strict';
  const TAM = { nau: 5, galeao: 4, fragata: 3, brigue: 3, chalupa: 2 }, k = (x, y) => x + ',' + y;
  // campanha curta: o mar cresce até o tamanho clássico (10x10, cinco navios)
  const CAMPANHA = [
    { cap: 1, n: 7, frota: ['fragata', 'brigue', 'chalupa'] },
    { cap: 1, n: 8, frota: ['galeao', 'fragata', 'chalupa'] },
    { cap: 2, n: 8, frota: ['galeao', 'fragata', 'brigue', 'chalupa'] },
    { cap: 3, n: 9, frota: ['nau', 'galeao', 'fragata', 'chalupa'] },
    { cap: 3, n: 9, frota: ['nau', 'galeao', 'fragata', 'brigue', 'chalupa'] },
    { cap: 4, n: 10, frota: ['nau', 'galeao', 'fragata', 'brigue', 'chalupa'] },
  ];
  const LIVRE = { 8: ['galeao', 'fragata', 'brigue', 'chalupa'], 10: ['nau', 'galeao', 'fragata', 'brigue', 'chalupa'] };
  const casas = (b, x = b.x, y = b.y, h = b.h) => Array.from({ length: b.tam }, (_, i) => (h ? [x + i, y] : [x, y + i]));
  const barco = (tipo) => ({ tipo, tam: TAM[tipo], x: null, y: null, h: true, furos: Array(TAM[tipo]).fill(false) });
  const novoMar = (n, tipos) => ({ n, barcos: tipos.map(barco), tiros: {} });
  function cabe(mar, b, x, y, h) { return casas(b, x, y, h).every(([a, c]) => a >= 0 && c >= 0 && a < mar.n && c < mar.n && !mar.barcos.some((o) => o !== b && o.x != null && casas(o).some(([p, q]) => p === a && q === c))); }
  /** posição válida mais perto de (x, y); null se não houver nenhuma */
  function perto(mar, b, x, y, h, max = 99) { let m = null; for (let a = 0; a < mar.n; a++) for (let c = 0; c < mar.n; c++) if (cabe(mar, b, a, c, h)) { const d = Math.hypot(a - x, c - y); if (d <= max && (!m || d < m.d)) m = { x: a, y: c, d }; } return m; }
  function sortear(mar, rnd = Math.random) {
    for (;;) { for (const b of mar.barcos) b.x = b.y = null; let ok = true;
      for (const b of mar.barcos) { let t = 0; for (; t < 300; t++) { const h = rnd() < 0.5, x = Math.floor(rnd() * mar.n), y = Math.floor(rnd() * mar.n); if (cabe(mar, b, x, y, h)) { Object.assign(b, { x, y, h }); break; } } if (t === 300) { ok = false; break; } }
      if (ok) return mar; }
  }
  const afundou = (b) => b.furos.every(Boolean), restam = (mar) => mar.barcos.filter((b) => !afundou(b)), pronta = (mar) => mar.barcos.every((b) => b.x != null);
  /** null se a casa já levou tiro */
  function atirar(mar, x, y) {
    if (mar.tiros[k(x, y)] || x < 0 || y < 0 || x >= mar.n || y >= mar.n) return null;
    for (const b of mar.barcos) { const i = casas(b).findIndex(([a, c]) => a === x && c === y); if (i < 0) continue; b.furos[i] = true; mar.tiros[k(x, y)] = 'acerto'; return { t: afundou(b) ? 'afundou' : 'acerto', x, y, barco: b, fim: !restam(mar).length }; }
    mar.tiros[k(x, y)] = 'agua'; return { t: 'agua', x, y };
  }
  /** o que se vê do mar do outro: tiros dados, navios já afundados e o tamanho dos que faltam. Nada mais. */
  const vista = (mar) => { const fundo = mar.barcos.filter(afundou); return { n: mar.n, tiros: { ...mar.tiros }, fundo: fundo.flatMap((b) => casas(b).map((c) => k(...c))), restam: restam(mar).map((b) => b.tam).sort((a, b) => b - a) }; };

  /** quantos navios que faltam ainda poderiam passar por cada casa. Com navio ferido, só contam os encaixes que passam pelos acertos */
  function chances(v, feridas) {
    const m = {}, fundo = new Set(v.fundo), fer = new Set(feridas); for (const tam of v.restam) for (const h of [true, false]) for (let y = 0; y < v.n; y++) for (let x = 0; x < v.n; x++) {
      if ((h ? x : y) + tam > v.n) continue; let q = 0, ok = true; const c = []; for (let i = 0; i < tam; i++) { const o = h ? k(x + i, y) : k(x, y + i); if (v.tiros[o] === 'agua' || fundo.has(o)) { ok = false; break; } if (fer.has(o)) q++; else c.push(o); }
      if (!ok || (fer.size && !q)) continue; for (const o of c) m[o] = (m[o] || 0) + (q ? 20 ** q : 1); }
    return m;
  }
  /** capitães: 1 atira a esmo e às vezes larga a presa; 2 varre em xadrez e segue a linha; 3 calcula, com folga; 4 calcula sempre o melhor */
  function decidir(v, nivel, rnd = Math.random) {
    const livres = []; for (let y = 0; y < v.n; y++) for (let x = 0; x < v.n; x++) if (!v.tiros[k(x, y)]) livres.push([x, y]); const um = (q) => q[Math.floor(rnd() * q.length)];
    const fundo = new Set(v.fundo), feridas = Object.keys(v.tiros).filter((c) => v.tiros[c] === 'acerto' && !fundo.has(c)), eFer = new Set(feridas), viz = [];
    for (const c of feridas) { const [x, y] = c.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (livres.some(([p, q]) => p === x + a && q === y + b)) viz.push({ x: x + a, y: y + b, linha: eFer.has(k(x - a, y - b)) }); }
    if (nivel <= 1) { const c = viz.length && rnd() < 0.7 ? um(viz) : null; if (c) return { x: c.x, y: c.y }; const [x, y] = um(livres); return { x, y }; }
    if (nivel === 2) { if (viz.length) { const l = viz.filter((c) => c.linha), c = um(l.length ? l : viz); return { x: c.x, y: c.y }; } const menor = Math.min(...v.restam), x1 = livres.filter(([x, y]) => (x + y) % menor === 0), [x, y] = um(x1.length ? x1 : livres); return { x, y }; }
    const m = chances(v, feridas), o = livres.map(([x, y]) => ({ x, y, p: m[k(x, y)] || 0 })).sort((a, b) => b.p - a.p), corte = nivel === 3 && !feridas.length ? o[0].p * 0.5 : o[0].p, c = um(o.filter((q) => q.p >= corte)); return { x: c.x, y: c.y };
  }
  return { TAM, CAMPANHA, LIVRE, k, casas, novoMar, cabe, perto, sortear, atirar, vista, decidir, afundou, restam, pronta };
})();
if (typeof module !== 'undefined') module.exports = Frota;
