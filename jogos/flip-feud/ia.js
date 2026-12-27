// The computer's head: an imperfect memory. It only knows what was turned face up in front of everybody.
// Each sighting leaves a trace with a strength; traces fade every turn, the head holds few of them, a weak trace
// may point to the card next door, and cards that move are followed only sometimes.
(function (raiz) {
  'use strict';
  const NIVEIS = {
    facil:  { grava: 0.60, some: 0.78, cabe: 4, segue: 0.30, vizinho: 0.40, esperto: 0.15 },
    morno:  { grava: 0.72, some: 0.84, cabe: 5, segue: 0.42, vizinho: 0.32, esperto: 0.35 }, // Journey only
    medio:  { grava: 0.80, some: 0.88, cabe: 6, segue: 0.55, vizinho: 0.25, esperto: 0.50 },
    quente: { grava: 0.87, some: 0.91, cabe: 7, segue: 0.70, vizinho: 0.18, esperto: 0.70 }, // Journey only
    dificil:{ grava: 0.89, some: 0.92, cabe: 7, segue: 0.72, vizinho: 0.16, esperto: 0.75 },
  };
  function criar(nivel, rnd = Math.random, eu = 1) {
    const P = typeof nivel === 'string' ? NIVEIS[nivel] : nivel; let mem = new Map(), bombas = new Map(), lembra = null, visto = -1;
    const cortar = () => { while (mem.size > P.cabe) { let p = null, m = 9; for (const [k, v] of mem) if (v.f < m) { m = v.f; p = k; } mem.delete(p); } };
    function ver(pos, chave, id, peso = 1, falso = false) {
      const k = falso && rnd() > P.esperto * 0.6 + 0.4 ? id : chave, a = mem.get(pos); // may miss the moustache
      mem.set(pos, { chave: k, f: Math.min(1, (a && a.chave === k ? a.f * 0.6 : 0) + P.grava * peso * (0.8 + 0.4 * rnd())) }); cortar(); lembra = null;
    }
    function mover(mapa, facilDeSeguir) {
      const m = new Map(mapa), novo = new Map(), nb = new Map(), s = facilDeSeguir ? Math.min(1, P.segue + 0.3) : P.segue;
      for (const [p, v] of mem) { if (!m.has(p)) novo.set(p, v); else if (rnd() < s) novo.set(m.get(p), { ...v, f: v.f * 0.92 }); else if (rnd() < 0.5) novo.set(p, { ...v, f: v.f * 0.6 }); }
      for (const [p, v] of bombas) nb.set(m.get(p) ?? p, v); mem = novo; bombas = nb; lembra = null;
    }
    /** feed the events everybody saw */
    function assistir(evs, e) {
      const sombra = e.regra === 'sombra' ? 0.8 : 1;
      for (const v of evs) {
        if (v.t === 'vira') ver(v.pos, v.chave, v.id, sombra, v.falso);
        else if (v.t === 'espiada') v.cartas.forEach((c) => ver(c.pos, c.chave, c.id, 0.75 * sombra, c.falso));
        else if (v.t === 'relance') { if (v.lado === eu) v.cartas.forEach((c) => ver(c.pos, c.chave, c.id, sombra, c.falso)); }
        else if (v.t === 'par') v.pos.forEach((p) => { mem.delete(p); bombas.delete(p); });
        else if (v.t === 'bum') bombas.delete(v.pos);
        else if (v.t === 'armou') { if (v.dono !== eu && rnd() < 0.35 + P.esperto * 0.65) bombas.set(v.pos, 1); }
        else if (v.t === 'fogos') v.pos.forEach((p) => { if (rnd() < 0.2 + P.esperto * 0.7) bombas.set(p, 1); });
        else if (v.t === 'mover') mover(v.mapa, v.modo === 'carrossel' || v.modo === 'ponta' || v.modo === 'troca');
        else if (v.t === 'mesa') { mem = new Map(); bombas = new Map(); assistir(v.extra || [], e); }
        else if (v.t === 'vez') { for (const [p, m] of mem) { m.f *= P.some; if (m.f < 0.08) mem.delete(p); } lembra = null; }
      }
    }
    // what comes to mind this turn (drawn once, so it does not "remember" by insisting)
    function lembrar(e) {
      if (lembra && visto === e.trocas) return lembra; lembra = new Map(); visto = e.trocas;
      for (const [p, m] of mem) {
        if (rnd() > Math.min(1, m.f * 1.15)) continue; let q = p;
        if (m.f < 0.5 && rnd() < P.vizinho) { const viz = [p - e.cols, p + e.cols, p % e.cols ? p - 1 : -1, p % e.cols < e.cols - 1 ? p + 1 : -1].filter((x) => x >= 0 && R(e, x)); if (viz.length) q = viz[Math.floor(rnd() * viz.length)]; }
        if (R(e, q) && !lembra.has(q)) lembra.set(q, { chave: m.chave, f: m.f });
      }
      return lembra;
    }
    const R = (e, pos) => { const c = e.cartas.find((x) => x.pos === pos); return c && c.estado === 'baixo'; };
    const sortear = (v) => v[Math.floor(rnd() * v.length)];
    /** next card to flip: {pos, duvida 0..1} */
    function jogar(e, Regras) {
      const pode = Regras.viraveis(e).map((c) => c.pos), sei = lembrar(e), livre = (p) => pode.includes(p) && !bombas.has(p), falta = e.grupo;
      const abertas = e.abertas.map((c) => c.chave);
      for (const ch of abertas) { const p = [...sei].filter(([q, m]) => m.chave === ch && pode.includes(q)).sort((a, b) => b[1].f - a[1].f)[0]; if (p && (abertas.length + 1 <= Regras.limite(e))) return { pos: p[0], duvida: 1 - p[1].f }; }
      const grupos = {}; for (const [p, m] of sei) if (pode.includes(p)) (grupos[m.chave] ||= []).push(p);
      const resta = Regras.limite(e) - e.viradas;
      if (resta >= falta) {
        const inteiros = Object.entries(grupos).filter(([, v]) => v.length >= falta);
        if (inteiros.length) { // the clever ones pick the most useful pair
          const valor = ([k, v]) => (k === 'falso' ? 5 : Regras.cartaDe(e, k).dano + (Regras.comum(e, k) ? 0 : 1.5)) - (v.some((p) => bombas.has(p)) ? 4 : 0);
          const g = rnd() < P.esperto ? inteiros.sort((a, b) => valor(b) - valor(a))[0] : sortear(inteiros); return { pos: g[1][0], duvida: 1 - (sei.get(g[1][0])?.f ?? 0.5) };
        }
        if (falta === 3 || Regras.limite(e) === 4) { const dois = Object.values(grupos).find((v) => v.length === 2 && falta === 3); if (dois) return { pos: dois[0], duvida: 0.5 }; }
      }
      // a known bomb is dodged most of the time, never for ever: something has to give when only bombed cards are left
      const coragem = rnd() < 0.25, naoSei = pode.filter((p) => !sei.has(p) && (coragem || !bombas.has(p))), livres = pode.filter(livre);
      return { pos: sortear(naoSei.length ? naoSei : livres.length ? livres : pode), duvida: 0.75 };
    }
    function mirar(e, Regras) {
      const pode = e.cartas.filter((c) => Regras.podeEscolher(e, c.pos)).map((c) => c.pos), sei = lembrar(e), tipo = e.alvo.tipo, bom = rnd() < P.esperto;
      if (tipo === 'espiar') { if (!bom) return sortear(pode); const n = {}; pode.forEach((p) => { const l = Math.floor(p / e.cols); n[l] = (n[l] || 0) + (mem.has(p) ? 0 : 1); }); return pode.sort((a, b) => n[Math.floor(b / e.cols)] - n[Math.floor(a / e.cols)])[0]; }
      if (tipo === 'lanterna') { const novas = pode.filter((p) => !mem.has(p)); return sortear(novas.length ? novas : pode); }
      const conhecidas = pode.filter((p) => sei.has(p)); if (!bom || !conhecidas.length) return sortear(pode);
      const temPar = (p) => [...sei].filter(([, m]) => m.chave === sei.get(p).chave).length > 1;
      const v = conhecidas.filter((p) => (tipo === 'gelo' ? temPar(p) : !temPar(p))); return sortear(v.length ? v : conhecidas);
    }
    /** which power to fire now, or -1 */
    function usar(e, Regras) {
      const L = e.lados[e.vez], R2 = e.lados[1 - e.vez]; if (!L.ativos.length) return -1;
      const sei = lembrar(e), n = {}; for (const [p, m] of sei) if (R(e, p)) n[m.chave] = (n[m.chave] || 0) + 1; const sabePar = Object.values(n).some((x) => x >= e.grupo);
      return L.ativos.findIndex((a, k) => {
        if (Regras.falta(e, k)) return false;
        switch (a.id) {
          case 'bis': return !R2.espelho && (Regras.cartaDe(e, L.ultimo).dano >= 3 || rnd() > P.esperto * 0.8);
          case 'varinha': return e.viradas < Regras.limite(e) && !e.abertas.some((c) => [...sei].some(([p, m]) => m.chave === c.chave && R(e, p)));
          case 'lanterna': return !e.viradas && !sabePar;
          case 'cadeado': return !e.viradas && !sabePar && sei.size > 1;
          case 'rede': return !e.viradas && !sabePar;
          default: return !e.viradas;
        }
      });
    }
    const exportar = () => ({ mem: [...mem], bombas: [...bombas] });
    const importar = (o) => { if (!o) return; mem = new Map(o.mem); bombas = new Map(o.bombas); lembra = null; };
    return { assistir, jogar, mirar, usar, exportar, importar, get tamanho() { return mem.size; } };
  }
  const IA = { NIVEIS, criar }; if (typeof module !== 'undefined' && module.exports) module.exports = IA; else raiz.IA = IA;
})(this);
