// Sky Cutter: the kites, the wall and the trading stall. No DOM (runs in Node).
(function (g) {
  'use strict';
  // de: who loses it (caught in the air). So na banca: receita (what the stall asks for it). What each one can do: HABIL in regras.js.
  const PIPAS = [
    { id: 'eu' },
    { id: 'turma', vale: 1, morro: 0 },
    { id: 'ouro', vale: 2, morro: 0 },
    { id: 'bento', vale: 2, morro: 1 },
    { id: 'nina', vale: 3, morro: 3 },
    { id: 'tadeu', vale: 3, morro: 4 },
    { id: 'olga', vale: 4, morro: 5 },
    { id: 'duda', vale: 4, morro: 6 },
    { id: 'rei', vale: 8, morro: 9 },
    { id: 'borboleta', receita: { turma: 5, ouro: 3 }, morro: 0 },
    { id: 'peixe', receita: { bento: 3, ouro: 3 }, morro: 1 },
    { id: 'carrapeta', receita: { nina: 3 }, morro: 3 },
    { id: 'caixa', receita: { tadeu: 3, bento: 2 }, morro: 4 },
    { id: 'dragao', receita: { olga: 3, turma: 5 }, morro: 5 },
    { id: 'caravela', receita: { duda: 3, olga: 2 }, morro: 6 },
  ];
  const POR = Object.fromEntries(PIPAS.map((p) => [p.id, p])), CAPTURA = PIPAS.filter((p) => p.vale).map((p) => p.id), RARAS = PIPAS.filter((p) => p.receita).map((p) => p.id);
  const especial = (id) => id !== 'eu', RABO = { olga: 26, dragao: 28, carrapeta: 7 };
  // every kite steers like the plain one; what changes is the trick (hab) and the tail
  const voo = (id) => ({ pipa: id, nr: RABO[id] || 13 });

  // ---- what the player owns: { tem: {id: n}, vistas: {id: 1}, equip, total, ofertas, sabe }
  const novo = () => ({ tem: { eu: 1 }, vistas: { eu: 1 }, equip: 'eu', total: 0, ofertas: [], sabe: {} });
  // anything read from the phone goes through here; people coming from version 3 get one kite of each rival they already beat
  function abrir(cru, feitos = {}) {
    const e = novo(), obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (!obj(cru)) { for (const p of PIPAS) if (p.vale && feitos[p.morro]) juntar(e, p.id); e.total = Object.values(e.tem).reduce((a, b) => a + b, 0) - 1; return e; }
    for (const p of PIPAS) { const n = obj(cru.tem) ? Math.floor(+cru.tem[p.id]) : 0; if (p.id !== 'eu' && n > 0) e.tem[p.id] = p.receita ? 1 : Math.min(999, n); if (e.tem[p.id] || (obj(cru.vistas) && cru.vistas[p.id])) e.vistas[p.id] = 1; if (obj(cru.sabe) && cru.sabe[p.id]) e.sabe[p.id] = 1; }
    e.total = Math.max(0, Math.floor(+cru.total) || 0); if (e.tem[cru.equip]) e.equip = cru.equip;
    if (Array.isArray(cru.ofertas)) e.ofertas = cru.ofertas.filter((o) => obj(o) && obj(o.da) && obj(o.leva) && Object.entries({ ...o.da, ...o.leva }).every(([k, n]) => POR[k] && k !== 'eu' && n > 0) && Object.keys(o.da).every((k) => POR[k].vale));
    return e;
  }
  function juntar(e, id, n = 1) { e.tem[id] = POR[id].receita || id === 'eu' ? 1 : (e.tem[id] || 0) + n; e.vistas[id] = 1; }
  function capturar(e, id) { const nova = !e.vistas[id]; juntar(e, id); e.total++; return nova; }
  const falta = (e, o) => Object.entries(o.da).reduce((s, [k, n]) => s + Math.max(0, n - (e.tem[k] || 0)), 0);
  const acaba = (e, o) => Object.keys(o.da).filter((k) => (e.tem[k] || 0) === o.da[k]); // kinds that would leave the wall
  const pode = (e, o) => !o.feita && !falta(e, o) && !Object.keys(o.leva).some((k) => POR[k].receita && e.tem[k]);
  function trocar(e, o) {
    if (!pode(e, o)) return false; for (const k in o.da) { e.tem[k] -= o.da[k]; if (!e.tem[k]) delete e.tem[k]; } for (const k in o.leva) juntar(e, k, o.leva[k]);
    if (!e.tem[e.equip]) e.equip = 'eu'; o.feita = 1; return true;
  }
  const equipar = (e, id) => (e.tem[id] ? ((e.equip = id), true) : false);

  // ---- the stall. Shelf: every rare kite, always there at a fixed price. Swaps: three that change after each match.
  const prateleira = () => RARAS.map((id) => ({ da: { ...POR[id].receita }, leva: { [id]: 1 }, rara: id }));
  function sortear(e, aberto, sorte = Math.random) { // aberto(i): is hill i open?
    const um = (v) => v[Math.floor(sorte() * v.length)], conhece = CAPTURA.filter((k) => aberto(POR[k].morro)), of = [], chaves = new Set();
    const por = (o) => { const a = Object.keys(o.da)[0], b = Object.keys(o.leva)[0], c = a + b; if (chaves.has(b)) return; chaves.add(c); chaves.add(b); of.push(o); };
    // 1: bargain, one kite off the price of a rare one still missing
    const raras = RARAS.filter((id) => !e.tem[id] && aberto(POR[id].morro)); if (raras.length) { const id = um(raras), da = { ...POR[id].receita }, k = Object.keys(da).sort((a, b) => da[b] * 10 + POR[b].vale - da[a] * 10 - POR[a].vale)[0]; da[k]--; por({ da, leva: { [id]: 1 }, menos: 1 }); }
    // 2 and 3: swaps between caught kites. The first starts from something the player has plenty of.
    const muito = conhece.filter((k) => (e.tem[k] || 0) >= 2).sort((a, b) => e.tem[b] - e.tem[a]);
    for (let v = 0; v < 40 && of.length < 3; v++) {
      const a = v < 12 && muito.length && of.length < 2 ? muito[Math.min(muito.length - 1, Math.floor(sorte() * 2))] : um(conhece), b = um(conhece); if (a === b) continue;
      const va = POR[a].vale, vb = POR[b].vale; if (vb >= va) { const n = Math.max(2, Math.ceil(vb / va) + (sorte() < 0.35 ? 1 : 0)); if (n <= 5) por({ da: { [a]: n }, leva: { [b]: 1 } }); } else { const n = Math.floor(va / vb); if (n >= 2) por({ da: { [a]: 1 }, leva: { [b]: Math.min(4, n) } }); }
    }
    return (e.ofertas = of);
  }
  const daParaTrocar = (e) => [...prateleira(), ...e.ofertas].some((o) => pode(e, o));
  const api = { PIPAS, POR, CAPTURA, RARAS, especial, voo, novo, abrir, capturar, falta, acaba, pode, trocar, equipar, prateleira, sortear, daParaTrocar };
  g.Colecao = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
