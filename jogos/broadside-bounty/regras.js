// Broadside Bounty, rodada 4: regras da Caçada, puras (sem DOM): roda no navegador e no Node.
// Um lance = uma ação minha. A bala leva o lance inteiro para cair, e enquanto isso os navios andam: mira-se na frente do rastro.
// O navio tem partes (uma por casa: popa, meio, proa). Cada parte quebra uma vez; acertar de novo a quebrada não conta. Afunda quando todas quebram.
// O inimigo avisa um lance antes: para, abre as portinholas, aparece e marca as casas onde a bala vai cair. No lance seguinte atira, se ainda flutuar.
const Regras = (() => {
  'use strict';
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // leste, sul (para mim), oeste, norte (horizonte). y = 0 é o fundo do mar
  const TIPOS = { // tam = casas = partes que precisam quebrar
    chalupa: { tam: 2, reto: 0.62 }, fragata: { tam: 3, reto: 0.6 }, dupla: { tam: 3, reto: 0.6, balas: 2 },
    galeao: { tam: 4, reto: 0.7, balas: 2 }, veloz: { tam: 2, reto: 0.7, passos: 2 },
    tesouro: { tam: 2, foge: true, mudo: true }, brulote: { tam: 1, desce: true, mudo: true, claro: true },
    fantasma: { tam: 3, reto: 0.55, semRastro: true, luz: true }, assombro: { tam: 4, reto: 0.6, balas: 2, semRastro: true, luz: true },
  };
  const FERR = { banda: 4, luneta: 5, corrente: 5 }; // lances para recarregar
  // f = navios atiram; so os campos citados existem na fase. par = lances para 3 e 2 moedas (medidos com o robô)
  const N = (tipo, o = {}) => ({ tipo, ...o });
  const FASES = [
    { id: 'espuma', n: 5, l: 5, nv: [N('fragata', { x: 0, y: 1, d: 0, visto: true, recarga: 1 })], fogo: 3, semente: 11, guia: true },
    { id: 'curva', n: 5, l: 5, nv: [N('chalupa')], fogo: 3 },
    { id: 'fumaca', n: 5, l: 5, nv: [N('fragata')], fogo: 2 },
    { id: 'comprido', n: 6, l: 5, nv: [N('fragata'), N('chalupa')], fogo: 4 },
    { id: 'raspao', n: 6, l: 6, nv: [N('chalupa'), N('chalupa')], fogo: 3, perto: true },
    { id: 'chefe1', n: 6, l: 6, nv: [N('fragata'), N('chalupa')], fogo: 3, perto: true, chefe: 1 },
    { id: 'pedras', n: 6, l: 6, nv: [N('fragata'), N('chalupa')], fogo: 4, perto: true, pedras: 4 },
    { id: 'barril', n: 6, l: 6, nv: [N('galeao')], fogo: 2, perto: true, barril: 5 },
    { id: 'banda', n: 6, l: 6, nv: [N('fragata'), N('fragata')], fogo: 3, perto: true, ferr: ['banda'] },
    { id: 'fuga', n: 6, l: 6, nv: [N('tesouro')], perto: true, ferr: ['banda'] },
    { id: 'escolta', n: 6, l: 6, nv: [N('tesouro'), N('chalupa')], fogo: 4, perto: true, ferr: ['banda'], pedras: 2 },
    { id: 'chefe2', n: 6, l: 6, nv: [N('dupla'), N('dupla')], fogo: 3, perto: true, ferr: ['banda'], barril: 6, chefe: 2 },
    { id: 'nevoa', n: 6, l: 6, nv: [N('chalupa'), N('chalupa')], fogo: 2, perto: true, ferr: ['banda'], nevoa: 2 },
    { id: 'gaivotas', n: 6, l: 6, nv: [N('fragata'), N('chalupa')], fogo: 2, perto: true, ferr: ['banda'], nevoa: 4, gaivotas: true },
    { id: 'luneta', n: 6, l: 6, nv: [N('chalupa'), N('fragata'), N('chalupa')], fogo: 3, perto: true, ferr: ['banda', 'luneta'], nevoa: 3, gaivotas: true },
    { id: 'brulote', n: 6, l: 6, nv: [N('dupla'), N('chalupa')], fogo: 3, perto: true, ferr: ['banda', 'luneta'], brulote: 5 },
    { id: 'aperto', n: 6, l: 6, nv: [N('fragata'), N('dupla')], fogo: 2, perto: true, ferr: ['banda', 'luneta'], nevoa: 2, gaivotas: true, pedras: 2, barril: 6 },
    { id: 'chefe3', n: 7, l: 6, nv: [N('assombro'), N('fantasma')], fogo: 3, perto: true, ferr: ['banda', 'luneta'], barril: 6, chefe: 3 },
    { id: 'veloz', n: 7, l: 6, nv: [N('veloz'), N('chalupa')], fogo: 2, perto: true, ferr: ['banda', 'luneta'] },
    { id: 'corrente', n: 7, l: 6, nv: [N('veloz'), N('veloz')], fogo: 3, perto: true, ferr: ['banda', 'luneta', 'corrente'] },
    { id: 'vento', n: 7, l: 6, nv: [N('chalupa'), N('fragata'), N('chalupa')], fogo: 2, perto: true, ferr: ['banda', 'luneta', 'corrente'], vento: true, barril: 6 },
    { id: 'comboio', n: 7, l: 7, nv: [N('tesouro'), N('veloz')], fogo: 2, perto: true, ferr: ['banda', 'luneta', 'corrente'], barril: 6 },
    { id: 'esquadra', n: 7, l: 7, nv: [N('chalupa'), N('fragata'), N('galeao')], fogo: 3, perto: true, ferr: ['banda', 'luneta', 'corrente'], pedras: 3, barril: 5 },
    { id: 'chefe4', n: 7, l: 7, nv: [N('galeao'), N('dupla')], fogo: 2, perto: true, ferr: ['banda', 'luneta', 'corrente'], brulote: 7, barril: 5, chefe: 4 },
  ];
  const PAR = [[4,7],[3,6],[5,8],[7,14],[7,12],[9,14],[7,14],[7,15],[9,13],[3,6],[6,8],[10,16],[7,9],[11,13],[10,13],[6,10],[13,16],[11,16],[11,13],[13,15],[14,17],[7,10],[16,19],[14,19]]; // medido por testes/simular.cjs

  function sorteio(e) { let x = (e.s = (e.s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), 1 | x); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
  const k = (x, y) => x + ',' + y, inteiro = (e, n) => Math.floor(sorteio(e) * n);
  const casas = (s, x = s.x, y = s.y, d = s.d) => Array.from({ length: s.tam }, (_, i) => [x + D[d][0] * i, y + D[d][1] * i]); // [popa ... proa]
  const dentro = (e, x, y) => x >= 0 && y >= 0 && x < e.n && y < e.l;
  const vivos = (e) => e.navios.filter((s) => s.vida > 0 && !s.fugiu);
  const batem = (cs, x, y) => cs.some(([a, b]) => a === x && b === y);
  /** casas livres para s: dentro do mar, sem pedra, sem outro navio (nem onde ele está, nem por onde já decidiu passar) */
  function livre(e, s, cs) { return cs.every(([x, y]) => dentro(e, x, y) && !e.pedras.includes(k(x, y)) && !vivos(e).some((o) => o !== s && (batem(casas(o), x, y) || (o.plano || []).some((q) => batem(casas(o, q.x, q.y, q.d), x, y))))); }

  /** Para onde um navio pode velejar num lance: reto uma casa, ou uma curva de 90 graus. Na curva a popa vai parar onde estava a proa
   *  (arco de verdade, raio = metade do que sobra do navio). Por isso a casa da proa está sempre ocupada no lance seguinte. */
  function opcoes(e, s, fundo = true) {
    const T = TIPOS[s.tipo], [dx, dy] = D[s.d], v = [], px = s.x + dx * (s.tam - 1), py = s.y + dy * (s.tam - 1);
    const poe = (x, y, d, p, giro) => { if (p > 0 && livre(e, s, casas(s, x, y, d))) v.push({ x, y, d, p, giro }); };
    const reto = s.sempreReto ? 1 : T.reto ?? 0.6, vira = s.sempreReto ? 0.0001 : (1 - reto) / 2;
    if (T.foge) { poe(s.x + dx, s.y + dy, s.d, s.d === 3 ? 0.7 : s.d === 1 ? 0.03 : 0.4, 0); for (const g of [1, 3]) { const d = (s.d + g) % 4; poe(px, py, d, d === 3 ? 0.6 : d === 1 ? 0.02 : 0.15, g); } }
    else { poe(s.x + dx, s.y + dy, s.d, reto, 0); poe(px, py, (s.d + 1) % 4, vira, 1); poe(px, py, (s.d + 3) % 4, vira, 3); }
    if (fundo) { const bom = aguaBoa(e, s.tam); for (const o of v) if (!(T.foge && o.d === 3) && !bom.has(`${o.x},${o.y},${o.d}`)) o.p *= 0.0001; }
    const t = v.reduce((a, o) => a + o.p, 0); v.forEach((o) => { o.p /= t; }); return v;
  }
  /** posições de onde sempre dá para continuar velejando (sem beco entre pedras). Guardado por mar e tamanho */
  const guarda = new Map();
  function aguaBoa(e, tam) {
    const c = `${e.n}x${e.l}:${tam}:${e.pedras.join(';')}`; if (guarda.has(c)) return guarda.get(c); if (guarda.size > 60) guarda.clear();
    const vazio = { n: e.n, l: e.l, pedras: e.pedras, navios: [] }, est = new Map();
    for (let x = 0; x < e.n; x++) for (let y = 0; y < e.l; y++) for (let d = 0; d < 4; d++) { const s = { tipo: 'chalupa', tam, x, y, d }; if (livre(vazio, s, casas(s))) est.set(`${x},${y},${d}`, opcoes(vazio, s, false).map((o) => `${o.x},${o.y},${o.d}`)); }
    for (let mudou = true; mudou;) { mudou = false; for (const [q, v] of est) if (!v.some((o) => est.has(o))) { est.delete(q); mudou = true; } }
    const r = new Set(est.keys()); guarda.set(c, r); return r;
  }
  const escolher = (e, s) => { const v = opcoes(e, s); if (!v.length) return null; let r = sorteio(e); for (const o of v) if ((r -= o.p) <= 0) return o; return v[v.length - 1]; };
  /** cada navio decide agora o que fará no próximo lance: é o caminho pontilhado que a tela mostra quando ele está à vista */
  function planejar(e) {
    for (const s of e.navios) s.plano = [];
    for (const s of vivos(e)) {
      const T = TIPOS[s.tipo]; if (s.para > 0) continue;
      if (T.desce) { if (s.y + 1 >= e.l || livre(e, s, [[s.x, s.y + 1]])) s.plano = [{ x: s.x, y: s.y + 1, d: 1, giro: 0 }]; continue; }
      const q = { ...s, plano: [] }, passos = [], ec = { ...e, navios: e.navios.filter((o) => o !== s) };
      for (let p = 0; p < (T.passos || 1); p++) {
        if (T.foge && q.d === 3 && q.y - q.tam + 1 <= 0) { passos.push({ x: q.x, y: q.y - q.tam - 1, d: 3, giro: 0, sai: true }); break; }
        ec.s = e.s; const o = escolher(ec, q); e.s = ec.s; if (!o) break; passos.push({ x: o.x, y: o.y, d: o.d, giro: o.giro }); q.x = o.x; q.y = o.y; q.d = o.d;
      }
      if (passos.length) s.preso = 0;
      else if ((s.preso = (s.preso || 0) + 1) > 1) { const [dx, dy] = D[s.d]; if (livre(e, s, casas(s, s.x - dx, s.y - dy))) passos.push({ x: s.x - dx, y: s.y - dy, d: s.d, giro: 0, re: true }); else { const [px, py] = casas(s).pop(); passos.push({ x: px, y: py, d: (s.d + 2) % 4, giro: 2, volta: true }); } } // cara a cara com outro navio: recua uma casa; sem água atrás, dá meia-volta no lugar
      s.plano = passos;
    }
  }

  function novo(cfg, semente = 1, casco = 3) {
    const e = { cfg, n: cfg.n, l: cfg.l, s: semente | 0, turno: 0, eu: { x: cfg.n >> 1, casco, max: 3 }, navios: [], rastros: [], balas: [], pedras: [], nevoa: [], zonas: [], barril: null, carga: {}, fim: null, tiros: 0, acertos: 0, danos: 0 };
    for (const f of cfg.ferr || []) e.carga[f] = 0;
    for (let vez = 0; vez < 40 && cfg.pedras; vez++) { // sorteia de novo se as pedras não deixarem água para todos velejarem
      e.pedras = []; for (let i = 0, t = 0; i < cfg.pedras && t < 200; t++) { const x = inteiro(e, e.n), y = 1 + inteiro(e, e.l - 2); if (e.pedras.some((p) => { const [a, b] = p.split(',').map(Number); return Math.abs(a - x) + Math.abs(b - y) < 2; })) continue; e.pedras.push(k(x, y)); i++; }
      if (cfg.nv.every((c) => aguaBoa(e, TIPOS[c.tipo].tam).size >= 24)) break; if (vez === 39) e.pedras = [];
    }
    if (cfg.nevoa) { const m = cfg.nevoa; for (let i = 0; i < m; i++) { const x = inteiro(e, e.n - 1), y = inteiro(e, e.l - 1); for (const [a, b] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) if (!e.nevoa.includes(k(a, b)) && !e.pedras.includes(k(a, b))) e.nevoa.push(k(a, b)); } }
    cfg.nv.forEach((c, i) => {
      const T = TIPOS[c.tipo], s = { id: i, tipo: c.tipo, tam: T.tam, partes: Array(T.tam).fill(true), vida: T.tam, max: T.tam, armado: false, visto: !!c.visto, para: 0, plano: [], recarga: c.recarga || (cfg.fogo || 0) + i * 2 - 1, sempreReto: c.sempreReto };
      if (c.x != null) Object.assign(s, { x: c.x, y: c.y, d: c.d });
      else for (let t = 0; t < 400; t++) { Object.assign(s, { d: T.foge ? [0, 2][inteiro(e, 2)] : inteiro(e, 4), x: inteiro(e, e.n), y: T.foge ? e.l - 1 : inteiro(e, e.l) }); if (livre(e, s, casas(s)) && aguaBoa(e, s.tam).has(`${s.x},${s.y},${s.d}`)) break; }
      e.navios.push(s);
    });
    planejar(e); andar(e, []); planejar(e); zonear(e); return e;
  }

  /** todos os navios andam um passo; deixa espuma nas casas que ficaram vazias */
  function andar(e, ev) {
    const dura = e.cfg.vento ? 1 : 3;
    e.rastros.forEach((r) => r.i++); e.rastros = e.rastros.filter((r) => r.i < dura);
    for (const s of vivos(e)) {
      const T = TIPOS[s.tipo]; s.de = { x: s.x, y: s.y, d: s.d };
      const plano = s.plano; s.plano = []; s.rota = [];
      if (s.para > 0) { s.para--; ev.push({ t: 'parado', id: s.id }); continue; }
      if (T.desce) { if (!plano.length) { s.preso = (s.preso || 0) + 1; if (s.preso > 2) { s.fugiu = true; ev.push({ t: 'apaga', id: s.id }); } continue; } s.preso = 0; s.rota = plano; s.y++; if (s.y >= e.l) { s.fugiu = true; ev.push({ t: 'brulote', x: s.x, id: s.id, pega: e.eu.x === s.x }); if (e.eu.x === s.x) ferir(e, 1); } continue; }
      if (!plano.length) ev.push({ t: 'parado', id: s.id });
      s.rota = plano;
      for (const o of plano) {
        if (o.sai) { s.fugiu = true; ev.push({ t: 'fugiu', id: s.id }); break; }
        const antes = casas(s), d = s.d; s.x = o.x; s.y = o.y; s.d = o.d; const agora = casas(s).map((c) => k(...c));
        if (!T.semRastro) { e.rastros = e.rastros.filter((r) => !agora.includes(k(r.x, r.y))); for (const [x, y] of antes) if (!agora.includes(k(x, y))) { e.rastros = e.rastros.filter((r) => r.x !== x || r.y !== y); e.rastros.push({ x, y, i: 0, d: o.re ? (d + 2) % 4 : d, id: s.id, some: e.nevoa.includes(k(x, y)) }); } }
        ev.push({ t: 'andou', id: s.id, giro: o.giro });
      }
    }
  }
  /** gaivotas sobre quem está na névoa, luz verde em volta do fantasma: bloco 2x2 que contém uma casa do navio */
  function zonear(e) {
    e.zonas = [];
    for (const s of vivos(e)) {
      const T = TIPOS[s.tipo], cs = casas(s), c = cs[cs.length >> 1];
      const g = e.cfg.gaivotas && !T.claro && cs.some(([x, y]) => e.nevoa.includes(k(x, y)));
      if (T.luz || g) e.zonas.push({ q: T.luz ? 'luz' : 'gaivota', x: Math.max(0, Math.min(e.n - 2, c[0] - inteiro(e, 2))), y: Math.max(0, Math.min(e.l - 2, c[1] - inteiro(e, 2))) });
    }
  }
  function ferir(e, q) { e.eu.casco -= q; e.danos += q; if (e.eu.casco <= 0) { e.eu.casco = 0; e.fim = 'perdeu'; } }
  function bater(e, x, y, ev, corrente) {
    e.tiros++; const s = vivos(e).find((o) => batem(casas(o), x, y));
    if (s) {
      const i = casas(s).findIndex(([a, b]) => a === x && b === y); s.visto = true; if (corrente) s.para = Math.max(s.para, 2);
      if (!s.partes[i]) { ev.push({ t: 'repetida', x, y, id: s.id, parte: i, corrente }); return true; } // já quebrada: mostra o navio, mas não conta
      s.partes[i] = false; s.vida--; e.acertos++; ev.push({ t: 'acerto', x, y, id: s.id, parte: i, corrente, afundou: s.vida <= 0 }); return true;
    }
    const pedra = e.pedras.includes(k(x, y)), perto = !pedra && e.cfg.perto && vivos(e).some((o) => casas(o).some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1));
    ev.push({ t: 'agua', x, y, perto, pedra }); return false;
  }
  const alvosBanda = (e, x, y) => [x - 1, x, x + 1].filter((a) => a >= 0 && a < e.n).map((a) => [a, y]);
  const podeAndar = (e, x) => !!e.cfg.fogo && x >= 0 && x < e.n && Math.abs(x - e.eu.x) === 1;

  /** a = {t:'tiro'|'banda'|'corrente'|'luneta', x, y} ou {t:'andar', x}. Devolve a lista de acontecimentos, em ordem. */
  function jogar(e, a) {
    const ev = []; if (e.fim) return ev;
    if (a.t === 'andar' && !podeAndar(e, a.x)) return ev;
    if (FERR[a.t] && !(e.carga[a.t] === 0)) return ev;
    if (a.t === 'luneta') { // não gasta o lance
      e.carga.luneta = FERR.luneta; const vis = vivos(e).filter((s) => casas(s).some(([x, y]) => Math.abs(x - a.x) <= 1 && Math.abs(y - a.y) <= 1)); vis.forEach((s) => { s.visto = true; }); ev.push({ t: 'luneta', x: a.x, y: a.y, ids: vis.map((s) => s.id) }); return ev;
    }
    e.turno++; for (const f in e.carga) if (e.carga[f] > 0) e.carga[f]--;
    if (FERR[a.t]) e.carga[a.t] = FERR[a.t];
    vivos(e).forEach((s) => { s.visto = false; });
    if (a.t === 'andar') { e.eu.x = a.x; ev.push({ t: 'manobra', x: a.x }); if (e.barril && e.barril.x === a.x) { e.barril = null; if (e.eu.casco < e.eu.max) e.eu.casco++; for (const f in e.carga) e.carga[f] = 0; ev.push({ t: 'barril', x: a.x }); } }
    andar(e, ev);
    if (e.fim !== 'perdeu') {
      if (a.t === 'tiro' || a.t === 'corrente') bater(e, a.x, a.y, ev, a.t === 'corrente');
      if (a.t === 'banda') for (const [x, y] of alvosBanda(e, a.x, a.y)) bater(e, x, y, ev);
    }
    e.balas = []; const atirou = new Set();
    for (const s of e.navios) if (s.armado) { // quem avisou no lance passado atira agora; quem afundou antes disso se cala
      s.armado = false; const xs = s.alvos; s.alvos = null; if (s.vida <= 0) { ev.push({ t: 'calou', id: s.id }); continue; } if (e.fim) continue;
      const m = casas(s)[s.tam >> 1]; atirou.add(s.id); s.recarga = e.cfg.fogo + inteiro(e, 2) - 1; ev.push({ t: 'fogo', id: s.id, x: m[0], y: m[1], alvos: xs });
      for (const x of xs) { const pega = x === e.eu.x; ev.push({ t: 'cai', x, pega, id: s.id }); if (pega) ferir(e, 1); }
    }
    const alvo = vivos(e).filter((s) => !TIPOS[s.tipo].desce), escapou = e.navios.some((s) => s.fugiu && TIPOS[s.tipo].foge);
    if (!e.fim) { if (escapou) e.fim = 'fugiu'; else if (!alvo.length) e.fim = 'venceu'; }
    if (e.fim) { ev.push({ t: 'fim', r: e.fim }); return ev; }
    if (e.cfg.brulote && e.turno % e.cfg.brulote === 2) { const x = Math.max(0, Math.min(e.n - 1, e.eu.x + inteiro(e, 3) - 1)), s = { id: e.navios.length, tipo: 'brulote', tam: 1, partes: [true], vida: 1, max: 1, x, y: 0, d: 1, visto: true, para: 0, plano: [] }; if (livre(e, s, [[x, 0]]) && !e.pedras.some((p) => +p.split(',')[0] === x)) { e.navios.push(s); ev.push({ t: 'nasce', id: s.id }); } }
    if (e.barril && --e.barril.i <= 0) { e.barril = null; ev.push({ t: 'somebarril' }); }
    if (e.cfg.barril && !e.barril && e.turno % e.cfg.barril === 1) { const o = [...Array(e.n).keys()].filter((x) => Math.abs(x - e.eu.x) > 0 && Math.abs(x - e.eu.x) < 4), x = o[inteiro(e, o.length)]; e.barril = { x, i: 5 }; ev.push({ t: 'poebarril', x }); }
    if (e.cfg.fogo) for (const s of alvo) if (!TIPOS[s.tipo].mudo && !atirou.has(s.id) && s.para <= 0 && --s.recarga <= 0) armar(e, s, ev);
    planejar(e); zonear(e); return ev;
  }
  /** um navio por vez se arma, e só quando sobra casa para onde fugir */
  function armar(e, s, ev) {
    const x0 = e.eu.x, xs = [x0]; if (TIPOS[s.tipo].balas === 2) { const o = [x0 - 1, x0 + 1].filter((x) => x >= 0 && x < e.n); xs.push(o.length === 2 ? o[inteiro(e, 2)] : x0 + (x0 ? -2 : 2)); }
    const brasa = (x) => e.navios.some((o) => o.tipo === 'brulote' && o.vida > 0 && !o.fugiu && o.x === x && o.y >= e.l - 1);
    if (e.balas.length || ![x0 - 1, x0 + 1].some((x) => podeAndar(e, x) && !xs.includes(x) && !brasa(x))) { s.recarga = 1; return; }
    s.armado = true; s.alvos = xs; s.para = 1; s.visto = true; e.balas = xs.map((x) => ({ x, id: s.id })); ev.push({ t: 'arma', id: s.id, alvos: xs });
  }
  /** em quantos lances este navio atira (1 = no próximo; null = nunca) */
  const falta = (e, s) => (!e.cfg.fogo || TIPOS[s.tipo].mudo || s.vida <= 0 || s.fugiu ? null : s.armado ? 1 : Math.max(1, s.recarga) + 1 + (s.para > 1 ? s.para - 1 : 0));
  const moedas = (i, e) => (e.fim !== 'venceu' ? 0 : e.turno <= PAR[i][0] ? 3 : e.turno <= PAR[i][1] ? 2 : 1);

  /** mar sem fim: o i-ésimo mar (0, 1, 2...) */
  function marSemFim(i, semente) {
    const e = { s: (semente * 7919 + i * 104729) | 0 }, um = (v) => v[inteiro(e, v.length)], pts = 2 + i; const nv = [], custo = { chalupa: 2, fragata: 3, veloz: 4, dupla: 5, fantasma: 5, galeao: 6 }; let sobra = pts;
    while (nv.length < 3) { const o = Object.keys(custo).filter((q) => custo[q] <= sobra && !(q === 'fantasma' && nv.some((s) => s.tipo === q))); if (!o.length) break; const q = um(i > 3 ? o.slice(-3) : o); nv.push(N(q)); sobra -= custo[q]; }
    const g = Math.min(7, 5 + Math.floor((i + 1) / 2)); return { id: 'fim', n: g, l: Math.min(7, 5 + Math.floor(i / 2)), nv, fogo: Math.max(2, 4 - Math.floor(i / 3)), perto: true, pedras: i % 3 === 1 ? 3 : 0, nevoa: i % 4 === 2 ? 3 : 0, gaivotas: true, barril: i > 1 ? 7 : 0, brulote: i % 5 === 4 ? 6 : 0, vento: i > 5 && i % 4 === 3, ferr: ['banda', 'luneta', 'corrente'].slice(0, Math.min(3, i)) };
  }
  return { D, TIPOS, planejar, FERR, FASES, PAR, casas, vivos, opcoes, novo, jogar, moedas, marSemFim, podeAndar, alvosBanda, falta, k };
})();
if (typeof module !== 'undefined') module.exports = Regras;
