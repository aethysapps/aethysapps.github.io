// Snail Derby rules: bets, traps, the race that plays them out, the computer fans and the season. No DOM; also runs in Node (tests).
(function (raiz) {
  'use strict';
  const DT = 1 / 30;                                // step (s); distances are in snail lengths
  const CARACOIS = ['atleta', 'soneca', 'foguete', 'madame', 'vovo', 'nervoso'];
  const PISTAS = ['horta', 'praia', 'chuva', 'noite'];
  const ARMADILHAS = ['casca', 'ventilador', 'travesseiro', 'atalho', 'alface'];
  const COLUNAS = { 3: [0.22, 0.47, 0.72], 4: [0.16, 0.36, 0.56, 0.76] };   // where each stretch keeps its trap (fraction of the track)
  const RITMO = [0, 0.955, 1, 1.045];               // form of the day: 1 tired, 2 fine, 3 on form (the favourite, only one per race)
  const PAGA = [0, 6, 4, 3], PAGA_ULTIMO = 2;       // leaves for the winner by form, and for spotting the last one
  const ADIANTE = 1.2;                              // inside a cell the peel comes first; everything else sits a little ahead, right where the peel throws people
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const suave = (q) => q * q * (3 - 2 * q), lim = (x, a, b) => Math.max(a, Math.min(b, x));

  /** quem: [{k: colour/character 0-5, base: plain clay snail, forma: 1-3, raia?}]; armadilhas: [{tipo, raia, trecho, dir, dono}] (dir: lane the peel throws to, or way the fan blows) */
  class Corrida {
    constructor({ semente = 1, pista = 'horta', quem, L = 26, alvo = 30, cols = 4, armadilhas = [], evento = false, raias = 0, liso = false }) {
      this.r = sorte(semente); this.pista = pista; this.L = L; this.alvo = alvo; this.V = L / alvo; this.evento = evento; this.liso = liso; this.t = 0; this.ev = []; this.ordem = []; this.fim = false; this.toques = []; this.lider = -1; this.trocou = 0; this.marcos = {}; this.apagao = 0; const r = this.r, solto = liso ? 0 : 1;
      this.s = quem.map((q, i) => ({ i, item: q.item, k: q.k, base: !!q.base, id: q.base ? 'base' : CARACOIS[q.k], forma: q.forma || 2, raia: q.raia ?? i, y: q.raia ?? i, p: 0, v: 0, on: 0, est: null, fila: [], chegou: 0, medo: 0, ult: -9, dia: 1 + solto * (r() + r() + r() - 1.5) * 0.036, mania: solto && r() < 0.6 ? alvo * (0.15 + r() * 0.65) : 1e9, trilho: [{ raia: q.raia ?? i, de: 0 }] }));
      this.n = this.s.length; this.raias = raias || this.n; const usados = {};
      this.obj = armadilhas.map((o, k) => { const c = o.raia + '/' + o.trecho, n = usados[c] = (usados[c] || 0) + 1; return { ...o, k, dir: o.dir || (o.tipo === 'casca' ? 1 : -1), x: L * COLUNAS[cols][o.trecho] + (o.tipo === 'casca' ? 0 : ADIANTE) + (n - 1) * 0.85, usado: false, quem: -1 }; });
      this.vao = L * (COLUNAS[cols][1] - COLUNAS[cols][0]);
    }
    e(s, id) { return s.id === id; }
    diz(tipo, a, b) { this.ev.push({ t: this.t, tipo, a, b }); }
    faz(s, ...ests) { s.est = null; s.fila = ests.map(([nome, dur, vel, h]) => ({ nome, dur, vel, h: h || nome, t: 0 })); }
    classe() { return [...this.s].sort((a, b) => (a.chegou && b.chegou ? a.chegou - b.chegou : a.chegou ? -1 : b.chegou ? 1 : b.p - a.p)); }
    livre(s) { return !s.chegou && !['voa', 'tunel', 'cheira'].includes(s.est?.nome) && !['voa', 'tunel'].includes(s.fila[0]?.nome); }
    /** where a peel in this lane throws: out of the track is not possible, so the edge lanes throw inwards */
    alvoDaCasca(raia, dir) { const d = raia + dir; return d < 0 || d >= this.raias ? (this.raias > 1 ? raia - dir : raia) : d; }
    pisou(o, s) {
      if (o.tipo === 'casca' && (o.protegido === s.i || s.item === 'botas' || this.e(s, 'vovo'))) { (o.viu ||= {})[s.i] = 1; this.diz('desviou', s.i, o.k); this.faz(s, ['pulinho', 0.45, 1.1]); return; }
      const combo = this.t - s.ult < 3; o.usado = true; o.t = this.t; o.quem = s.i; o.px = s.p; s.ult = this.t; const lugar = this.classe().indexOf(s); this.toques.push({ t: this.t, k: o.k, quem: s.i, combo, lugar });
      if ((o.tipo === 'ventilador' && o.dir <= 0 && s.item === 'ancora') || (o.tipo === 'travesseiro' && s.item === 'cafe')) { this.diz('desviou', s.i, o.k); this.faz(s, ['pulinho', 0.45, 1.1]); return; }
      if (o.tipo === 'casca') { s.protegido = o.protegido; s.de = s.raia; s.para = this.alvoDaCasca(s.raia, o.dir); this.faz(s, ['voa', 0.8, 1.45]); }
      else if (o.tipo === 'ventilador') { if (this.e(s, 'foguete')) this.faz(s, ['foguete', 1.5, 2.8]); else if (o.dir > 0) this.faz(s, ['empurra', 1.6, 2.25]); else this.faz(s, ['vento', 1.7, -0.5, this.e(s, 'nervoso') ? 'casco' : 0]); }
      else if (o.tipo === 'travesseiro') { if (this.e(s, 'soneca')) this.faz(s, ['sonambulo', 2.6, 1.8]); else this.faz(s, ['dorme', 3, 0], ['descansado', 1, 1.4]); }
      else if (o.tipo === 'atalho') { const d = Math.min(this.vao + 0.5, this.L - 0.5 - s.p); this.faz(s, ['tunel', Math.max(0.6, d / (this.V * 1.65)), 1.65]); }
      else this.faz(s, ['lanche', 1.8, 0]);
      this.diz('pisou', s.i, o.k); if (combo) this.diz('combo', s.i, o.k);
      for (const v of this.s) if (v !== s && this.e(v, 'nervoso') && Math.abs(v.raia - s.raia) === 1 && this.t > v.medo && this.livre(v) && !v.est) { v.medo = this.t + 2.5; this.diz('medo', v.i, s.i); this.faz(v, ['panico', 1.4, 1.75]); }
    }
    pousa(s) {
      s.raia = s.para; s.y = s.raia; s.trilho.push({ raia: s.raia, de: s.p }); this.diz('pousou', s.i); // a casca só atrapalha quem pisou: o vizinho dá um pulinho e segue no mesmo ritmo
      for (const v of this.s) if (v !== s && v.raia === s.raia && Math.abs(v.p - s.p) < 0.85 && this.livre(v) && !v.est) { this.diz('vizinho', v.i, s.i); this.faz(v, ['pulinho', 0.45, 1]); break; }
      const o = this.obj.find((q) => !q.usado && q.raia === s.raia && q.x - s.p > -0.5 && q.x - s.p < 0.8 && !q.viu?.[s.i]); if (o) return this.pisou(o, s);
      if (this.e(s, 'atleta')) this.faz(s, ['flexao', 0.8, 0], ['sprint', 1.7, 1.55]); else this.faz(s, ['tonto', 2.1, 0, { soneca: 'cochila', madame: 'pose', foguete: 'giro' }[s.id]]);
    }
    passo() {
      if (this.fim) return; this.t += DT; const dt = DT, L = this.L, U = this.n - 1, r = this.r, vivos = this.s.filter((s) => !s.chegou), frente = this.classe()[0], media = this.s.reduce((x, s) => x + Math.min(L, s.p), 0) / this.n;
      const falta = Math.max(3, this.alvo - this.t), pelotao = this.liso ? 1 : lim((L - frente.p) / falta / this.V, 0.92, 1.2); // the whole pack paces itself together; it favours nobody
      if (this.apagao > 0) this.apagao -= dt;
      for (const s of this.s) {
        if (s.chegou) { s.v += (0 - s.v) * dt * 1.4; s.p += s.v * dt; continue; }
        if (!this.liso) s.on += (-s.on * 0.4 + (r() - 0.5) * 1.8) * dt * 1.5;
        if (!s.est && s.fila.length) s.est = s.fila.shift();
        if (!s.est && this.t > s.mania && s.p < L * 0.9) { s.mania = 1e9; if (r() < 0.5) { this.diz('embala', s.i); this.faz(s, ['sprint', 1.2, 1.5]); } else { this.diz('distrai', s.i); this.faz(s, ['distrai', 1.1, 0.4]); } s.est = s.fila.shift(); }
        const e = s.est; let m = e ? e.vel : 1 + lim(s.on, -0.25, 0.25), acaba = false; if (e) { e.t += dt; acaba = e.t >= e.dur; }
        const elastico = this.liso ? 1 : 1 + lim((media - s.p) * 0.02, -0.06, 0.08), v = this.V * pelotao * m * (m > 0 ? RITMO[s.forma] * (s.item === 'suco' ? 1.03 : 1) * s.dia * elastico : 1) * Math.min(1, 0.3 + this.t * 0.8);
        s.v += (v - s.v) * Math.min(1, dt * (e?.nome === 'voa' ? 20 : 8)); const antes = s.p; s.p = Math.max(0, s.p + s.v * dt);
        if (e?.nome === 'voa' || e?.nome === 'cheira') s.y = s.de + (s.para - s.de) * suave(Math.min(1, e.t / e.dur));
        if (acaba) { s.est = null; if (e.nome === 'voa') this.pousa(s); else if (e.nome === 'cheira') { s.raia = s.y = s.para; s.trilho.push({ raia: s.raia, de: s.p }); } else if (e.nome === 'tunel') this.diz('saiu', s.i); }
        else if (this.livre(s)) for (const o of this.obj) if (!o.usado && !o.viu?.[s.i] && o.raia === s.raia && ((antes < o.x && s.p >= o.x) || (antes > o.x && s.p <= o.x))) { this.pisou(o, s); break; }
        if (!s.est && !s.fila.length) { const o = this.obj.find((q) => q.tipo === 'alface' && !q.usado && !q.chama && Math.abs(q.raia - s.raia) === 1 && q.x - s.p > 0.9 && q.x - s.p < 1.7); if (o) { o.chama = 1; s.de = s.raia; s.para = o.raia; this.diz('cheirou', s.i, o.k); this.faz(s, ['cheira', 0.9, 0.95]); } }
        if (s.p >= L) { s.chegou = this.t - (s.p - L) / Math.max(0.01, s.v); s.est = null; s.fila = []; s.y = s.raia = Math.round(s.y); }
      }
      this.ordem = this.s.filter((s) => s.chegou).sort((a, b) => a.chegou - b.chegou).map((s) => s.i);
      if (this.liso) { if (!vivos.length) this.fim = true; return; }
      const n = this.classe(), l = n[0], marco = (k, ok, f) => { if (!this.marcos[k] && ok) { this.marcos[k] = 1; f(); } };
      if (l.i !== this.lider && !l.chegou && this.t > 3) { if (this.lider >= 0 && l.p - this.s[this.lider].p > 0.15 && this.t - this.trocou > 2) { this.diz('lider', l.i, this.lider); this.lider = l.i; this.trocou = this.t; } else if (this.lider < 0) this.lider = l.i; }
      marco('foto', l.p > L * 0.5 && l.id === 'madame' && !l.est && this.n > 1, () => { this.diz('fotos', l.i); this.faz(l, ['fotos', 2, 0]); }); if (l.p > L * 0.62) this.marcos.foto = 1;
      if (this.evento) {
        if (this.pista === 'praia') marco('ev', l.p > L * 0.55, () => { const u = n.filter((s) => this.livre(s)).pop(); if (u) { this.diz('onda', u.i); this.faz(u, ['onda', 1.5, 2.4]); } });
        else if (this.pista === 'chuva') marco('ev', l.p > L * 0.5, () => { this.diz('trovao', l.i); for (const s of n) if (this.livre(s) && s.id !== 'vovo') this.faz(s, ['casco', 1.3, 0]); });
        else if (this.pista === 'noite') marco('ev', l.p > L * 0.42, () => { this.diz('apagao', l.i); this.apagao = 2.4; });
      }
      marco('reta', l.p > L * 0.82, () => this.diz('reta', l.i, n[1].i));
      marco('vence', this.ordem.length > 0, () => this.diz(L - n[1].p < 0.5 && !n[1].chegou ? 'venceFoto' : 'vence', n[0].i, n[1].i));
      if (this.ordem.length && (this.ordem.length >= U || this.t > this.s[this.ordem[0]].chegou + 5.5)) { this.ordem = this.classe().map((s) => s.i); this.fim = true; this.diz('ultimo', this.ordem[U]); }
    }
    ate(max = 200) { while (!this.fim && this.t < max) this.passo(); return this.ordem; }
  }
  /** what these traps do to the snail of one lane when nobody else is around: [{t, p, y, h}], from just before the first trap to just after the last effect */
  function previa(cor, raia, armadilhas) {
    const c = new Corrida({ quem: [{ ...cor.quem[raia], forma: 2, raia }], raias: cor.quem.length, L: cor.L, alvo: cor.alvo, cols: cor.cols, armadilhas, liso: true }), q = []; let ini = -1, fim = -1;
    while (!c.fim && c.t < 90) { c.passo(); const s = c.s[0], e = s.est?.h || ''; q.push({ t: c.t, p: s.p, y: s.y, h: e }); if (ini < 0 && c.ev.some((x) => x.tipo === 'pisou' || x.tipo === 'desviou')) ini = q.length; if (e) fim = q.length; }
    return ini < 0 ? null : { quadros: q.slice(Math.max(0, ini - 34), Math.min(q.length, fim + 24)), usadas: c.obj.filter((o) => o.usado).map((o) => o.k) };
  }
  /** p = {primeiro, ultimo}; -> leaves. The winner pays by form, the double race pays twice */
  function pontuar(p, cor, ordem) { const v = cor.vezes || 1, a = ordem[0] === p.primeiro ? PAGA[cor.quem[p.primeiro].forma] * v : 0, b = cor.ultimo && ordem[ordem.length - 1] === p.ultimo ? PAGA_ULTIMO * v : 0; return { a, b, total: a + b }; }
  /** one favourite, one tired snail (two from five on), the rest fine */
  function sortearFormas(quem, r) { const n = quem.length, f = [3, ...(n > 2 ? [1] : []), ...(n > 4 ? [1] : [])]; while (f.length < n) f.push(2); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } return quem.map((q, i) => ({ ...q, forma: f[i] })); }
  /** good or bad news for this character, the rest is bad */
  const ajuda = (q, tipo, dir = -1) => tipo === 'atalho' || (tipo === 'ventilador' && (dir > 0 || (!q.base && q.k === 2))) || (tipo === 'travesseiro' && !q.base && q.k === 1);
  const inutil = (q, tipo) => !q.base && tipo === 'casca' && (q.k === 0 || q.k === 4);
  /** the computer fans: 0 always sabotages the favourite, 1 only cares about the blue snail and protects it, 2 backs a tired one and plants anywhere */
  function rivais(cor, nivel, r) {
    const n = cor.quem.length, todas = cor.quem.map((_, i) => i), um = (v) => v[Math.floor(r() * v.length)], fav = cor.quem.findIndex((q) => q.forma === 3), azul = cor.quem.findIndex((q) => q.k === 1), menos = (...x) => todas.filter((i) => !x.includes(i)), saida = [];
    for (let f = 0; f < 3; f++) {
      const p = { fa: f }, forma = (i) => cor.quem[i].forma; p.primeiro = f === 1 ? azul : f === 0 ? (r() < 0.35 + nivel * 0.6 ? menos(fav).sort((a, b) => forma(b) - forma(a) || r() - 0.5)[0] : um(menos(fav))) : um(menos(fav).filter((i) => forma(i) === Math.min(...menos(fav).map(forma)))); if (f === 0 && n === 2) p.primeiro = fav === 0 ? 1 : 0;
      if (cor.ultimo) p.ultimo = f === 0 && p.primeiro !== fav ? (r() < 0.5 ? fav : menos(p.primeiro).sort((a, b) => forma(a) - forma(b))[0]) : f === 2 ? um(menos(p.primeiro)) : um(menos(p.primeiro));
      p.armadilhas = []; let socorro = false; const usa = cor.planta?.includes(f) === false ? [] : [...cor.mao].sort(() => r() - 0.5).slice(0, cor.maxR || 1), cel = new Set();
      usa.forEach((tipo, q) => {
        let raia, dir = -1; const meu = cor.quem[p.primeiro];
        if (tipo === 'atalho') { raia = f === 2 && r() < 0.5 ? um(todas) : p.primeiro; socorro = true; } else if (f === 1 && !socorro && r() < 0.3 + nivel * 0.75 && (tipo === 'ventilador' || ajuda(meu, tipo))) { raia = p.primeiro; dir = 1; socorro = true; } else if (f === 0) raia = q && r() < 0.6 ? um(menos(p.primeiro)) : fav; else raia = f === 1 ? um([azul - 1, azul + 1].filter((i) => i >= 0 && i < n)) : r() < 0.25 + nivel * 0.2 ? um(menos(p.primeiro)) : um(todas);
        if (raia === undefined || raia < 0) raia = 0; if (f !== 2 && r() < 0.35 + nivel * 0.3 && raia !== p.primeiro && (inutil(cor.quem[raia], tipo) || ajuda(cor.quem[raia], tipo))) raia = um(menos(p.primeiro));
        if (tipo === 'casca') { dir = r() < 0.5 ? 1 : -1; if (raia + dir === p.primeiro) dir = -dir; } let trecho, g = 0; do trecho = Math.floor(r() * cor.cols); while (cel.has(raia + '/' + trecho) && ++g < 20); cel.add(raia + '/' + trecho); p.armadilhas.push({ tipo, raia, trecho, dir, dono: f });
      }); saida.push(p);
    } return saida;
  }
  /** an attentive player: reads form, habits and what the known fans always do. Used only to measure the balance (testes/temporada.mjs) */
  function leitor(cor, r) {
    const n = cor.quem.length, planta = (f) => cor.planta?.includes(f) !== false, a = cor.quem.map((q) => (q.forma - 2) * 1.35 + (!q.base && q.k === 3 && q.forma === 3 ? -1 : 0) + (!q.base && q.k === 5 ? 0.6 : 0)), fav = cor.quem.findIndex((q) => q.forma === 3), azul = cor.quem.findIndex((q) => q.k === 1); if (planta(0)) a[fav] -= inutil(cor.quem[fav], 'casca') ? 0.9 : 2.2; if (planta(1) && cor.mao.some((t) => ajuda(cor.quem[azul], t, 1))) a[azul] += 0.7;
    let melhor = null; for (let i = 0; i < n; i++) {
      const b = [...a], cel = new Set(), arm = [], ops = []; for (const tipo of cor.mao) { if (tipo === 'atalho' || ajuda(cor.quem[i], tipo, 1)) ops.push([2.2, tipo, i, 1]); if (tipo !== 'atalho') ops.push([tipo === 'alface' ? 1.4 : 2.2, tipo, -1, -1]); }
      for (const [g, tipo, raia] of ops.sort((x, y) => y[0] - x[0])) { if (arm.length >= cor.max || arm.some((x) => x.tipo === tipo)) continue; const alvo = raia >= 0 ? raia : b.map((v, j) => [v, j]).filter(([, j]) => j !== i && !ajuda(cor.quem[j], tipo) && !inutil(cor.quem[j], tipo)).sort((x, y) => y[0] - x[0])[0]?.[1]; if (alvo == null) continue; b[alvo] += raia >= 0 ? g : -g; let trecho; do trecho = 1 + Math.floor(r() * (cor.cols - 1)); while (cel.has(alvo + '/' + trecho)); cel.add(alvo + '/' + trecho); arm.push({ tipo, raia: alvo, trecho, dir: tipo === 'casca' ? (alvo + 1 === i ? -1 : 1) : raia >= 0 ? 1 : -1, dono: -1 }); }
      const ex = b.map((v) => Math.exp(v / 1.5)), pr = ex[i] / ex.reduce((x, y) => x + y), val = pr * PAGA[cor.quem[i].forma]; if (!melhor || val > melhor.val) { const u = b.map((v, j) => [v, j]).filter(([, j]) => j !== i).sort((x, y) => x[0] - y[0])[0][1]; melhor = { val, primeiro: i, ultimo: u, armadilhas: arm }; }
    } return melhor;
  }
  /** one silly prize each, no repeats. js: [{pontos, hist:[{primeiro, ultimo, sab, a, b, ordem, pisado}]}] -> [key] */
  function premios(js) {
    const soma = (j, f) => j.hist.reduce((x, h) => x + (f(h) ? 1 : 0), 0), max = Math.max(...js.map((j) => j.pontos)), min = Math.min(...js.map((j) => j.pontos));
    const regras = [
      ['campeao', (j) => (j.pontos === max ? 99 : 0)], ['bumerangue', (j) => 3 * soma(j, (h) => h.sab.raia === h.primeiro && h.sab.tipo !== 'atalho')],
      ['azarado', (j) => 3 * soma(j, (h) => h.ordem.at(-1) === h.primeiro)], ['coveiro', (j) => 2 * soma(j, (h) => h.ordem.at(-1) === h.ultimo)],
      ['vidente', (j) => 2 * soma(j, (h) => h.ordem[0] === h.primeiro)], ['quase', (j) => 2 * soma(j, (h) => h.ordem[1] === h.primeiro)],
      ['fiel', (j) => { const c = {}; j.hist.forEach((h) => { c[h.primeiro] = (c[h.primeiro] || 0) + 1; }); const m = Math.max(...Object.values(c)); return m > 2 ? m : 0; }],
      ['contrario', (j) => 3 * soma(j, (h) => h.ordem[0] === h.ultimo)], ['banana', (j) => soma(j, (h) => h.sab.tipo === 'casca')], ['vento', (j) => soma(j, (h) => h.sab.tipo === 'ventilador')],
      ['ninar', (j) => soma(j, (h) => h.sab.tipo === 'travesseiro')], ['tunel', (j) => soma(j, (h) => h.sab.tipo === 'atalho')], ['jejum', (j) => (j.pontos === min ? 1.5 : 0)],
    ];
    const saida = js.map(() => null), usado = new Set(), pares = [];
    regras.forEach(([k, f]) => js.forEach((j, i) => { const v = f(j); if (v > 0) pares.push([v, k, i]); }));
    pares.sort((a, b) => b[0] - a[0]);
    for (const [, k, i] of pares) if (!saida[i] && (k === 'campeao' || !usado.has(k))) { saida[i] = k; usado.add(k); }
    const resto = ['torcida', 'postura', 'paciencia', 'sofa', 'misterio', 'simpatia', 'cadeira', 'lanchinho', 'silencio', 'palpite', 'cafe', 'mascote']; return saida.map((k) => k || resto.shift());
  }
  // ---- solo season. One new thing per race; b = plain clay snail (0 red, 1 blue, 2 yellow, 4 green), n = character
  const b = (k) => ({ k, base: true }), n = (k) => ({ k });
  // planta: which computer fans may plant (the rest only bet). mao = traps on the table, max = how many you plant
  const TEMPORADA = [
    { pista: 'horta', novo: 'casca', L: 15, alvo: 17, cols: 3, quem: [b(0), b(1)], mao: ['casca'], max: 1, planta: [0] },
    { pista: 'horta', novo: 'tres', L: 20, alvo: 23, cols: 3, quem: [b(0), b(1), b(2)], mao: ['casca'], max: 1, planta: [0, 2] },
    { pista: 'horta', novo: 'ventilador', L: 23, alvo: 26, cols: 4, quem: [b(0), b(1), b(2)], mao: ['casca', 'ventilador'], max: 2, planta: [0, 2] },
    { pista: 'praia', novo: 'ultimo', L: 24, alvo: 27, cols: 4, quem: [b(0), b(1), b(2), b(4)], mao: ['casca', 'ventilador'], max: 2, ultimo: 1 },
    { pista: 'praia', novo: 'travesseiro', L: 25, alvo: 28, cols: 4, quem: [b(0), b(1), b(2), b(4)], mao: ['casca', 'ventilador', 'travesseiro'], max: 2, ultimo: 1 },
    { pista: 'praia', novo: 'n1', L: 25, alvo: 28, cols: 4, quem: [b(0), n(1), b(2), b(4)], mao: ['casca', 'ventilador', 'travesseiro'], max: 2, ultimo: 1 },
    { pista: 'chuva', novo: 'n2', L: 26, alvo: 29, cols: 4, quem: [b(0), n(1), n(2), b(4)], mao: ['casca', 'ventilador', 'travesseiro'], max: 2, ultimo: 1 },
    { pista: 'chuva', novo: 'atalho', L: 26, alvo: 30, cols: 4, quem: [b(0), n(1), n(2), b(4)], mao: ['casca', 'ventilador', 'travesseiro', 'atalho'], max: 2, ultimo: 1 },
    { pista: 'noite', novo: 'n4', L: 27, alvo: 31, cols: 4, quem: [b(0), n(1), n(2), n(4)], mao: ['casca', 'ventilador', 'travesseiro', 'atalho'], max: 2, ultimo: 1 },
    { pista: 'noite', novo: 'final', L: 28, alvo: 32, cols: 4, quem: [b(0), n(1), n(2), n(4), n(5)], mao: ['casca', 'ventilador', 'travesseiro', 'atalho'], max: 2, ultimo: 1, vezes: 2 },
  ];
  const T2 = (pista, novo, quem, x = {}) => ({ pista, novo, L: 28, alvo: 32, cols: 4, quem: quem.map(n), mao: ARMADILHAS, max: 2, ultimo: 1, ...x });
  const SEGUNDA = [T2('horta', 'n0', [0, 1, 2, 4], { mao: ARMADILHAS.slice(0, 4) }), T2('horta', 'alface', [0, 1, 2, 4]), T2('praia', 'n5', [0, 1, 2, 4, 5]), T2('praia', 'onda', [0, 1, 2, 4, 5], { evento: 1 }), T2('chuva', 'n3', [0, 1, 2, 3, 4, 5]), T2('chuva', 'trovao', [0, 1, 2, 3, 4, 5], { evento: 1 }), T2('noite', '', [0, 1, 2, 3, 4, 5], { evento: 1 }), T2('noite', 'final', [0, 1, 2, 3, 4, 5], { evento: 1, vezes: 2 })];
  /** season number (1, 2, 3...) -> races; from the third on nothing is new any more */
  const corridas = (temp) => (temp < 2 ? TEMPORADA : temp === 2 ? SEGUNDA : SEGUNDA.map((c) => ({ ...c, mao: ARMADILHAS, evento: 1, maxR: temp > 3 ? 2 : 1, quem: [0, 1, 2, 3, 4, 5].map(n), novo: c.novo === 'final' ? 'final' : '' })));
  const FESTA = PISTAS.map((pista, i) => ({ pista, novo: '', L: 30, alvo: 34, cols: 4, quem: [0, 1, 2, 3, 4, 5].map(n), mao: ARMADILHAS, max: 1, ultimo: 1, evento: 1, vezes: i === 3 ? 2 : 1 }));
  const nivel = (temp, i) => lim((temp - 1) * 0.4 + i * 0.03, 0, 1);
  const Regras = { DT, CARACOIS, PISTAS, ARMADILHAS, COLUNAS, PAGA, PAGA_ULTIMO, ADIANTE, Corrida, previa, pontuar, sortearFormas, rivais, leitor, ajuda, inutil, premios, corridas, FESTA, nivel, sorte };
  if (typeof module !== 'undefined') module.exports = Regras; else raiz.Regras = Regras;
})(typeof window !== 'undefined' ? window : globalThis);
