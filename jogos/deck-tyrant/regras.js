// Deck Tyrant rules. No DOM: runs in the page and in Node. The state is plain JSON, so it can be saved at any moment.
// Card = 0..51. value = card % 13 + 1 (ace 1 ... king 13); suit = floor(card / 13): 0 spades, 1 hearts, 2 diamonds, 3 clubs.
const Regras = (() => {
  'use strict';
  const valor = (c) => (c % 13) + 1, naipe = (c) => Math.floor(c / 13), carta = (v, s) => s * 13 + v - 1;
  const BONUS = [0, 0, 5, 12, 22, 34, 46, 58, 70, 80, 90, 100, 110, 120];
  const MAO = [0, 7, 6, 5, 5], VIDA = 30, SINO = 12;

  // tr: tricks active in each phase. trava n = n locked suits; fome; furto = steal every n turns; mentira = one lie per block of n;
  // memoria = how many numbers are remembered; relogio = bell damage; segredo; silencio = every n turns; carga = charge every n turns
  // virada: what happens when phase 2 and phase 3 start (passar = pass hands, cegas = blind turn, rouba = steals a card)
  const CHEFES = [
    { id: 'porteiro', golpe: [6, 8, 9], tr: [{ trava: 1 }, { trava: 1, carga: 4 }, { trava: 2, carga: 4 }], virada: [null, null] },
    { id: 'sapo', golpe: [10, 12, 14], tr: [{ fome: 1 }, { fome: 2 }, { fome: 2, carga: 5 }], virada: [null, 'rouba'] },
    { id: 'pega', golpe: [6, 7, 8], tr: [{ furto: 3 }, { furto: 2 }, { furto: 2, carga: 5 }], virada: ['rouba', 'rouba'] },
    { id: 'bobo', golpe: [7, 9, 10], tr: [{ mentira: 3 }, { mentira: 3 }, { mentira: 2 }], virada: ['passar', 'passar'] },
    { id: 'arquivista', golpe: [7, 9, 10], tr: [{ memoria: 3 }, { memoria: 4, silencio: 3 }, { memoria: 5, silencio: 2, carga: 5 }], virada: [null, 'cegas'] },
    { id: 'relojoeiro', golpe: [8, 10, 12], tr: [{ relogio: 26 }, { relogio: 30 }, { relogio: 34 }], virada: ['passar', null] },
    { id: 'esfinge', golpe: [9, 12, 14], tr: [{ segredo: 1 }, { segredo: 1 }, { segredo: 1, carga: 4 }], virada: ['cegas', 'cegas'] },
    { id: 'tirano', golpe: [11, 11, 13], tr: [{ trava: 1, carga: 4 }, { furto: 3, memoria: 3 }, { mentira: 2, trava: 1 }], virada: ['passar', 'cegas'] },
  ];
  const TEMPO = [30, 24, 18]; // seconds per turn against the clockmaker, by phase (the page keeps the time)
  const RELIQUIAS = ['dedal', 'vela', 'pedra', 'hera', 'laranja', 'agulha', 'moeda', 'escada', 'caneca', 'coroa', 'ampulheta', 'ouvido', 'osso', 'dado', 'prego', 'espelho'];
  // Boss health by [boss][players-1], for a table holding one relic per boss before this one. Written by testes/afinar.mjs.
  const PV = {porteiro: [258,243,227,232],sapo: [212,215,202,222],pega: [299,330,289,302],bobo: [400,349,338,351],arquivista: [276,276,261,253],relojoeiro: [322,304,287,287],esfinge: [312,335,304,307],tirano: [392,354,328,330]};
  const DIFIC = { leve: 0.78, justo: 1, cruel: 1.16 };

  // --- seeded random kept inside the state
  function acaso(e) { e.sem = (e.sem + 0x6d2b79f5) | 0; let x = Math.imul(e.sem ^ (e.sem >>> 15), 1 | e.sem); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
  const ate = (e, n) => Math.floor(acaso(e) * n);
  function mistura(e, v) { for (let i = v.length - 1; i > 0; i--) { const j = ate(e, i + 1); [v[i], v[j]] = [v[j], v[i]]; } return v; }

  function nova({ chefe = 0, n = 1, reliquias = [], virtual = true, dificuldade = 'justo', extra = 0, semente = 1, emprestimo = null, pv = null }) {
    const c = CHEFES[chefe], tab = PV[c.id], base = pv || (tab ? tab[n - 1] : 150);
    const total = Math.round(base * DIFIC[dificuldade] * (emprestimo ? 0.86 : 1));
    const vida = VIDA + extra + (reliquias.includes('vela') ? 8 : 0);
    const e = { chefe, n, rel: [...reliquias], virtual, emprestimo, pv: total, pvMax: total, vida, vidaMax: vida, escudo: reliquias.includes('dedal') ? 8 : 0,
      fase: 0, turno: 0, vez: 0, sem: semente | 0, monte: [], descarte: [], maos: [], tam: [], qMonte: 0, tesouro: [], qTesouro: 0, fora: [],
      memoria: [], hora: 0, segredo: 0, pistas: [], bloco: [], carga: 0, turnoFase: 0, folga: reliquias.includes('ampulheta'), osso: reliquias.includes('osso'), cegas: false, int: null, fim: null, maior: 0, somaDano: 0 };
    if (virtual) { e.monte = mistura(e, [...Array(52).keys()]); for (let j = 0; j < n; j++) { e.maos.push(e.monte.splice(0, MAO[n])); e.tam.push(MAO[n]); } }
    else { for (let j = 0; j < n; j++) { e.maos.push([]); e.tam.push(MAO[n]); } }
    e.qMonte = 52 - n * MAO[n];
    e.segredo = 1 + ate(e, 13);
    intencao(e, []);
    return e;
  }
  const truques = (e) => { const t = { ...CHEFES[e.chefe].tr[e.fase] }; if (e.emprestimo && e.fase > 0) Object.assign(t, e.emprestimo); return t; };
  const tem = (e, r) => e.rel.includes(r);

  function intencao(e, ev) {
    const t = truques(e), base = CHEFES[e.chefe].golpe[e.fase] + Math.floor(e.turno / 6);
    const i = { golpe: Math.max(2, Math.round(base * (0.75 + acaso(e) * 0.5))), trava: [], pedido: null, cegas: e.cegas, silencio: false, falaram: 0, furto: false, carregando: false, pesado: false, quebra: 0 };
    e.cegas = false; e.mente = false; e.real = 0;
    if (e.carga === 2) { i.golpe = Math.round(base * 2.1); i.pesado = true; e.carga = 0; }
    else if (t.carga && e.turnoFase % t.carga === t.carga - 1 && !i.cegas) { i.carregando = true; i.golpe = 0; i.quebra = 18; e.carga = 1; }
    if (t.trava && !(e.chefe === 0 && e.turno < 2)) i.trava = mistura(e, [0, 1, 2, 3]).slice(0, t.trava).sort();
    if (t.fome) i.pedido = ['vermelha', 'preta', 'figura', 'miuda', 'par', 'impar'][ate(e, 6)];
    if (t.furto && e.turnoFase % t.furto === t.furto - 1) i.furto = true;
    if (t.silencio && e.n > 1 && e.turnoFase % t.silencio === t.silencio - 1) i.silencio = true;
    if (t.mentira && !i.carregando && !i.pesado) {
      if (!e.bloco.length) e.bloco = mistura(e, [1, ...Array(t.mentira - 1).fill(0)]);
      e.mente = !!e.bloco.shift(); e.real = i.golpe; i.duvidavel = true;
      const pos = [0.5, 1, 1.5][ate(e, 3)]; i.golpe = Math.max(2, Math.round(base * pos)); e.real = e.mente ? Math.round(base * 2) : i.golpe;
    }
    if (t.relogio) i.sino = t.relogio + Math.floor(e.turno / 6);
    e.int = i;
    ev.push({ t: 'intencao' });
  }
  // how many turns of the current block are left and whether the lie is still in there: public information
  const blocoPublico = (e) => { const t = truques(e); if (!t.mentira || !e.int.duvidavel) return null; const resta = e.bloco.length + 1; return { resta, total: t.mentira, falta: e.mente || e.bloco.includes(1) ? 1 : 0 }; };

  /** kind of play: null when it is not allowed */
  function tipo(cartas) {
    if (!cartas.length || new Set(cartas).size !== cartas.length) return null; if (cartas.length === 1) return 'uma';
    if (cartas.every((c) => valor(c) === valor(cartas[0]))) return 'grupo';
    const o = [...cartas].sort((a, b) => a - b); return o.every((c, i) => naipe(c) === naipe(o[0]) && c === o[0] + i) ? 'sequencia' : null;
  }
  const atende = (p, cartas) => cartas.some((c) => { const v = valor(c), s = naipe(c); return { vermelha: s === 1 || s === 2, preta: s === 0 || s === 3, figura: v > 10, miuda: v < 6, par: v % 2 === 0 && v < 11, impar: v % 2 === 1 && v < 11 }[p]; });
  const calor = (e, cartas) => { const d = Math.min(...cartas.map((c) => Math.abs(valor(c) - e.segredo))); return d === 0 ? 3 : d <= 2 ? 2 : d <= 4 ? 1 : 0; };
  const MULT = [0.5, 1, 1.5, 3];

  /** what these cards do with what is public now (same numbers the page shows on the button) */
  function prever(e, cartas) {
    const k = tipo(cartas), t = truques(e); if (!k) return null;
    let dano = 0, escudo = 0, cura = 0, compra = 1, presas = 0; const combo = cartas.length > 1;
    for (const c of cartas) {
      const s = naipe(c), v0 = valor(c), v = v0 + (tem(e, 'caneca') && v0 < 5 ? 4 : 0) + (tem(e, 'coroa') && v0 > 10 ? 3 : 0);
      if (!combo && e.int.trava.includes(s)) { presas++; continue; }
      if (t.memoria && e.memoria.includes(v0)) { presas++; continue; }
      dano += s === 0 ? v * 2 + (tem(e, 'pedra') ? 3 : 0) : v + (s === 2 && tem(e, 'agulha') ? 4 : 0);
      if (s === 1) cura += Math.ceil(v / 2) + (tem(e, 'laranja') ? 2 : 0);
      if (s === 2) compra++;
      if (s === 3) escudo += v + (tem(e, 'hera') ? 2 : 0);
    }
    if (combo && presas < cartas.length) dano += BONUS[cartas.length] + (k === 'grupo' && tem(e, 'moeda') ? 6 : 0) + (k === 'sequencia' && tem(e, 'escada') ? 6 : 0);
    const serve = e.int.pedido ? atende(e.int.pedido, cartas) : false;
    const toca = t.relogio ? e.hora + cartas.length >= SINO : false;
    return { tipo: k, dano, escudo, cura, compra, presas, serve, toca };
  }

  function comprar(e, j, q, ev) {
    q = Math.min(q, 10 - e.tam[j]); if (q <= 0) return; let faltou = false; const novas = [];
    for (let i = 0; i < q; i++) {
      if (e.qMonte <= 0) {
        faltou = true; e.fora = [];
        if (e.virtual) { e.monte = mistura(e, e.descarte); e.descarte = []; e.qMonte = e.monte.length; } else e.qMonte = 52 - e.tam.reduce((a, b) => a + b, 0) - e.qTesouro;
        if (e.qMonte <= 0) break;
      }
      e.qMonte--; e.tam[j]++; if (e.virtual) { const c = e.monte.pop(); e.maos[j].push(c); novas.push(c); }
    }
    ev.push({ t: 'compra', j, q, novas, embaralhou: faltou });
  }
  function perder(e, j, como, ev) { // como: 'alta' = highest goes to the hoard; 'cega' = random one is discarded
    if (!e.tam[j]) return; let c = null;
    if (e.virtual) { const m = e.maos[j]; let i = ate(e, m.length); if (como === 'alta') m.forEach((x, k) => { if (valor(x) > valor(m[i])) i = k; }); [c] = m.splice(i, 1); (como === 'alta' ? e.tesouro : e.descarte).push(c); }
    e.tam[j]--; if (como === 'alta') e.qTesouro++;
    ev.push({ t: 'perde', j, como, c });
  }
  function ferir(e, d) { d = Math.min(d, e.pv); e.pv -= d; e.somaDano += d; if (d > e.maior) e.maior = d; return d; }

  /** acao: {cartas:[...]} | {respirar:true}; duvido:true may go with either. Returns the list of events in order. */
  function agir(e, acao) {
    if (e.fim) return []; const ev = [], j = e.vez, i = e.int, t = truques(e); let anula = false, compra, golpe = i.golpe, faseAntes = e.fase;
    if (i.duvidavel) {
      if (acao.duvido) { if (e.mente) { const d = ferir(e, 8); ev.push({ t: 'pego', v: d }); anula = true; } else { golpe = Math.round(golpe * 1.5); ev.push({ t: 'verdade' }); } }
      else if (e.mente) { golpe = e.real; ev.mentiu = true; }
    }
    if (acao.respirar) {
      compra = 3 + (tem(e, 'dado') ? 1 : 0); const es = 4 + (tem(e, 'ouvido') ? 3 : 0); e.escudo += es; ev.push({ t: 'respira' }, { t: 'escudo', v: es });
      if (t.fome && i.pedido) { /* nothing was served */ }
    } else {
      const cs = acao.cartas, p = prever(e, cs); if (!p) return []; let mult = 1, q = -1;
      if (e.virtual) { e.maos[j] = e.maos[j].filter((c) => !cs.includes(c)); e.descarte.push(...cs); }
      e.tam[j] = Math.max(0, e.tam[j] - cs.length); e.fora.push(...cs);
      if (t.segredo) { q = calor(e, cs); mult = MULT[q]; e.pistas.push({ v: cs.map(valor), q }); }
      ev.push({ t: 'joga', j, cartas: cs, tipo: p.tipo, presas: p.presas });
      const d = ferir(e, Math.round(p.dano * mult)); ev.push({ t: 'dano', v: d, q, forte: d >= 18 });
      if (q === 3) { anula = true; e.segredo = 1 + ate(e, 13); e.pistas = []; ev.push({ t: 'decifrou' }); }
      if (p.escudo) { e.escudo += p.escudo; ev.push({ t: 'escudo', v: p.escudo }); }
      if (p.cura && e.vida < e.vidaMax) { const c = Math.min(p.cura, e.vidaMax - e.vida); e.vida += c; ev.push({ t: 'cura', v: c }); }
      compra = p.compra;
      if (t.memoria) { for (const v of new Set(cs.map(valor))) { e.memoria = e.memoria.filter((x) => x !== v); e.memoria.push(v); } while (e.memoria.length > t.memoria) e.memoria.shift(); }
      if (i.pedido) { if (p.serve) { golpe = Math.floor(golpe / 2); ev.push({ t: 'servido' }); } }
      if (i.carregando && d >= i.quebra) { e.carga = 0; ev.push({ t: 'quebra' }); }
      if (e.qTesouro && d >= 18) { const n = e.qTesouro; e.tam[j] += n; if (e.virtual) e.maos[j].push(...e.tesouro); ev.push({ t: 'devolve', j, q: n, cartas: e.tesouro }); e.tesouro = []; e.qTesouro = 0; }
      if (t.relogio) e.hora += cs.length;
    }
    if (e.pv <= 0) { e.fim = 'vitoria'; ev.push({ t: 'fim', venceu: true }); return ev; }
    comprar(e, j, compra, ev);
    const f = e.pv <= e.pvMax / 3 ? 2 : e.pv <= (e.pvMax * 2) / 3 ? 1 : 0;
    if (f > e.fase) { // a broken seal always cancels the blow
      e.fase = f; e.turnoFase = -1; e.carga = 0; e.bloco = []; e.hora = 0; e.pistas = []; e.segredo = 1 + ate(e, 13); if (!truques(e).memoria) e.memoria = [];
      ev.push({ t: 'fase', f }); anula = true;
      const v = CHEFES[e.chefe].virada[f - 1];
      if (v === 'passar') {
        if (e.n > 1) { e.maos.unshift(e.maos.pop()); e.tam.unshift(e.tam.pop()); ev.push({ t: 'passar' }); }
        else { const q = e.tam[0]; if (e.virtual) { e.descarte.push(...e.maos[0]); e.maos[0] = []; } e.tam[0] = 0; ev.push({ t: 'renovar', q }); comprar(e, 0, Math.max(q, 5), ev); }
      } else if (v === 'cegas') e.cegas = true; else if (v === 'rouba') perder(e, j, 'alta', ev);
    }
    if (!anula) {
      if (t.relogio && e.hora >= SINO) { golpe = i.sino; e.hora = 0; ev.push({ t: 'sino' }); }
      golpe += i.falaram * 5; if (e.qTesouro) golpe += e.qTesouro;
      if (i.carregando && e.carga === 1) { e.carga = 2; ev.push({ t: 'carregou' }); }
      if (golpe > 0 && !i.carregando) {
        if (e.folga) { e.folga = false; golpe = 0; ev.push({ t: 'folga' }); }
        else {
          const b = Math.min(e.escudo, golpe), d = golpe - b; e.escudo -= b; e.vida = Math.max(0, e.vida - d);
          ev.push({ t: 'golpe', v: golpe, bloq: b, d, mentiu: ev.mentiu });
          if (e.vida <= 0 && e.osso) { e.osso = false; e.vida = 6; ev.push({ t: 'osso' }); }
          const volta = (d && tem(e, 'prego') ? 4 : 0) + (!d && tem(e, 'espelho') ? 6 : 0); if (volta && e.vida > 0) { ev.push({ t: 'volta', v: ferir(e, Math.min(volta, e.pv - 1)) }); }
        }
      }
      if (e.vida <= 0) { e.fim = 'derrota'; ev.push({ t: 'fim', venceu: false }); return ev; }
      if (i.pedido && t.fome > 1 && !ev.some((x) => x.t === 'servido')) perder(e, j, 'cega', ev);
      if (i.furto) perder(e, j, 'alta', ev);
    } else ev.push({ t: 'anula', fase: e.fase !== faseAntes });
    e.vez = (e.vez + 1) % e.n; e.turno++; e.turnoFase++;
    if (e.vez !== j) ev.push({ t: 'vez', j: e.vez });
    intencao(e, ev); return ev;
  }
  /** clockmaker: time ran out. He strikes at once and the turn goes on. */
  function tempoEsgotado(e) { if (e.fim) return []; const v = e.int.golpe, b = Math.min(e.escudo, v), d = v - b, ev = []; e.escudo -= b; e.vida = Math.max(0, e.vida - d); ev.push({ t: 'golpe', v, bloq: b, d }); if (e.vida <= 0 && e.osso) { e.osso = false; e.vida = 6; ev.push({ t: 'osso' }); } if (e.vida <= 0) { e.fim = 'derrota'; ev.push({ t: 'fim', venceu: false }); } return ev; }

  function jogadas(mao) { // every legal play of a hand
    const r = mao.map((c) => [c]), porV = {}; for (const c of mao) (porV[valor(c)] ||= []).push(c);
    for (const g of Object.values(porV)) for (let m = 1; m < 1 << g.length; m++) { const x = g.filter((_, i) => m >> i & 1); if (x.length > 1) r.push(x); }
    const o = [...mao].sort((a, b) => a - b); for (let a = 0; a < o.length; a++) { const x = [o[a]]; for (let b = a + 1; b < o.length && o[b] === o[b - 1] + 1 && naipe(o[b]) === naipe(o[a]); b++) { x.push(o[b]); r.push([...x]); } }
    return r;
  }
  /** a sensible (not perfect) player; uses only public information. Also drives the hint. */
  function robo(e) {
    const m = e.maos[e.vez], i = e.int, t = truques(e), bl = blocoPublico(e); let duvido = false, esperado = i.golpe;
    if (bl) { const p = bl.falta / bl.resta; duvido = p >= 0.5; const base = CHEFES[e.chefe].golpe[e.fase]; esperado = duvido ? (1 - p) * i.golpe * 1.5 : (1 - p) * i.golpe + p * base * 2; }
    esperado += e.qTesouro + i.falaram * 5; if (e.folga) esperado = 0;
    const cand = t.segredo ? [...Array(13).keys()].map((x) => x + 1).filter((s) => e.pistas.every((p) => { const d = Math.min(...p.v.map((v) => Math.abs(v - s))); return (d === 0 ? 3 : d <= 2 ? 2 : d <= 4 ? 1 : 0) === p.q; })) : null;
    const nota = (cs) => {
      let dano, es, cu, co, g = esperado, n = 0;
      if (!cs) { dano = 0; es = 4 + (tem(e, 'ouvido') ? 3 : 0); cu = 0; co = 3 + (tem(e, 'dado') ? 1 : 0); }
      else {
        const p = prever(e, cs); ({ dano, escudo: es, cura: cu, compra: co } = p); n = cs.length; if (p.serve) g /= 2; if (p.toca) g = i.sino;
        if (cand && cand.length) { let s = 0, ex = 0; for (const k of cand) { const d = Math.min(...cs.map((c) => Math.abs(valor(c) - k))); s += MULT[d === 0 ? 3 : d <= 2 ? 2 : d <= 4 ? 1 : 0]; if (!d) ex++; } dano *= s / cand.length; g *= 1 - ex / cand.length; }
      }
      if (dano >= e.pv) return 1e4; const lim = e.fase === 0 ? (e.pvMax * 2) / 3 : e.fase === 1 ? e.pvMax / 3 : -1; if (e.pv - dano <= lim) g = 0;
      const esc = e.escudo + es, toma = Math.max(0, g - esc), sobra = Math.max(0, esc - g), v = Math.min(e.vidaMax, e.vida + cu) - toma, q = Math.min(10, e.tam[e.vez] - n + co);
      let s = dano + v * (v < 12 ? 2.2 : 1.3) + Math.min(sobra, 25) * 0.9 + q * 3.2 - (q < 3 ? 6 : 0); if (v <= 0) s -= 500;
      if (cs && i.carregando && dano >= i.quebra) s += 14; if (cs && e.qTesouro && dano >= 18) s += 4 * e.qTesouro; if (i.pedido && t.fome > 1 && cs && !prever(e, cs).serve) s -= 4; if (t.relogio && cs) s -= n * 1.2;
      return s;
    };
    if (i.cegas) return m.length ? { cartas: [m[ate(e, m.length)]], duvido } : { respirar: true, duvido };
    let melhor = null, ns = nota(null); for (const cs of jogadas(m)) { const s = nota(cs); if (s > ns) { ns = s; melhor = cs; } }
    return melhor ? { cartas: melhor, duvido } : { respirar: true, duvido };
  }
  return { CHEFES, RELIQUIAS, PV, DIFIC, BONUS, MAO, VIDA, SINO, TEMPO, MULT, valor, naipe, carta, nova, agir, prever, tipo, atende, truques, blocoPublico, jogadas, robo, tempoEsgotado };
})();
if (typeof module !== 'undefined') module.exports = Regras;
