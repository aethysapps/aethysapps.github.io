// What is saved, and where the player is in the house. No drawing here.
const PLANTAS = ['geranio', 'geranio2', 'samambaia', 'limoeiro'];
// Fish and plants that stay alive. One day = one finished phase or one day on the calendar. Nothing ever dies; care makes them grow.
const Cuidado = (() => {
  // how many days go by before anything is asked again. Long on purpose, and each plant has its own pace, so the house never nags
  const CADA = { peixes: 5, folhas: 11, geranio: 5, geranio2: 6, samambaia: 7, limoeiro: 8 };
  const planta = (d, id) => (d.plantas[id] ||= { agua: -9, poda: id === 'samambaia' ? -19 : d.dia, vaso: id === 'limoeiro' ? 0 : 1, n: 0 });
  /** what one plant asks for now: 'vaso', 'folhas', 'sede' or null */
  function pede(d, id) { const p = planta(d, id); if (!p.vaso) return 'vaso'; if (d.dia - p.poda >= CADA.folhas) return 'folhas'; if (p.agua >= 0 || id.startsWith('geranio') ? d.dia - p.agua > CADA[id] : false) return 'sede'; return null; }
  function cuidou(d, id, oque) { const p = planta(d, id); if (oque === 'vaso') p.vaso = 1; if (oque === 'folhas') p.poda = d.dia; p.agua = d.dia; if (p.ult !== d.dia) { p.n = Math.min(6, p.n + 1); p.ult = d.dia; } return p; }
  const pedidos = (d) => PLANTAS.filter((id) => pede(d, id));
  const fome = (d) => d.comida < 0 || d.dia - d.comida > CADA.peixes;
  /** first meal of the day counts; the 2nd, 4th and 6th bring a baby fish */
  function comer(d) { if (!fome(d)) return null; d.comida = d.dia; d.refeicoes++; if (d.refeicoes % 2 || d.filhotes.length >= 3) return null; const k = Object.keys(d.peixes); if (!k.length) return null; const e = k[d.filhotes.length % k.length]; d.filhotes.push(e); return e; }
  function calendario(d, h) { if (d.hoje && d.hoje !== h) d.dia++; const mudou = d.hoje !== h; d.hoje = h; return mudou; }
  /** the cat lives in one place at a time and has a reason to be there: its bowl, the cushion in the sun, the warm glass of the garden room.
      It moves when a finished room gives it something new, and otherwise only every five days. */
  const LUGAR_GATO = { cozinha: 'comida', livraria: 'sol', estufa: 'vidro' };
  function gato(d, fase) { const g = d.gato, novo = { cozinha: 'cozinha', sala: 'livraria' }[fase]; if (novo) d.gato = { c: novo, ate: d.dia + 5 }; else if (g && d.dia >= g.ate) { const v = ['cozinha', d.feitas.sala && 'livraria', d.feitas.jardim && 'estufa'].filter(Boolean); d.gato = { c: v[(v.indexOf(g.c) + 1) % v.length], ate: d.dia + 5 }; } return d.gato; }
  function migrar(v, base, ordem) { const o = { ...base, ...v, v: 4, feitas: {}, dia: 1 }; ordem.slice(0, v.passo || 0).forEach((id) => (o.feitas[id] = 1)); for (const k in o.lugares) { const e = o.lugares[k]; if (e.pronto || e.arrumado) for (const t of ['pano', 'chao', 'vidro', 'tapete', 'teias']) e.feito[t] = true; e.parcial = {}; } if (o.feitas.aquario) o.comida = 0; return o; }
  return { CADA, LUGAR_GATO, gato, planta, pede, cuidou, pedidos, fome, comer, calendario, migrar };
})();
const Jogo = (() => {
  'use strict';
  Comum.usarTextos(TEXTOS, 'mh-idioma');
  const vazio = () => ({ v: 4, compras: {}, passo: 0, feitas: {}, dia: 0, hoje: 0, comida: -1, refeicoes: 0, filhotes: [], plantas: {}, lugares: {}, visto: {}, quadros: {}, brinquedos: [], mix: { chuva: 0, fogo: 0, trem: 0, passaros: 0, agua: 0, musica: 0 }, noite: false, gato: null, peixes: {}, pote: null, fichas: { dia: 0, n: 0 }, fim: 0 });
  // version 2 kept flat rooms under mh-1: the pictures, fish and sounds come along. Version 3 (mh-3) comes whole: a room that was done stays done.
  const v2 = Comum.ls.ler('mh-1', null), v3 = Comum.ls.ler('mh-3', null), d = Object.assign(vazio(), Comum.ls.ler('mh-4', v3 ? Cuidado.migrar(v3, vazio(), FASES3) : v2 ? { quadros: v2.quadros || {}, peixes: v2.peixes || {}, brinquedos: v2.brinquedos || [], pote: v2.pote || null } : {})); d.mix = { ...vazio().mix, ...d.mix };
  // Keep artwork and plants already unlocked in earlier saves.
  const anterior = Comum.ls.ler('mh-4', v3);
  if (anterior && !anterior.compras) {
    if (d.pote) d.compras.mudas = 1;
    FASES.forEach((f,i) => { if (f.chega && f.tipo === 'quadro' && (i <= d.passo || d.feitas[f.id])) d.compras[f.id] = 1; });
  }
  const disponivel = (f,i) => !!d.feitas[f.id] || (f.chega && f.tipo === 'quadro' ? !!d.compras[f.id] : i <= d.passo);
  const contar = () => { const i = FASES.findIndex((f) => f.tipo === 'comodo' && !d.feitas[f.id]); d.passo = i < 0 ? FASES.length : i; }; contar();
  const lugar = (id) => (d.lugares[id] ||= { feito: {}, parcial: {}, itens: [], caixa: 0, pronto: false, arrumado: false });
  const n3 = (v) => Math.round((v || 0) * 1000) / 1000;
  function guardar() { Comum.ls.gravar('mh-4', { ...d, lugares: Object.fromEntries(Object.entries(d.lugares).map(([k, e]) => [k, { ...e, itens: e.itens.map((i) => ({ uid: i.uid, id: i.id, x: n3(i.x), z: n3(i.z), y: n3(i.y), r: n3(i.r), pai: i.pai, jan: i.jan || undefined, fora: i.fora, on: i.on })) }])) }); }
  const indiceDe = (id) => FASES.findIndex((f) => f.tipo === 'comodo' && f.c === id);
  /** claw machine tokens: 3 a day plus 1 for each task finished */
  function fichas() { const h = Comum.hoje(); if (d.fichas.dia !== h) { d.fichas = { dia: h, n: Math.max(3, d.fichas.n) }; guardar(); } return d.fichas.n; }
  if (!d.gato && d.feitas.cozinha) Cuidado.gato(d, d.feitas.sala ? 'sala' : 'cozinha');
  if (Cuidado.calendario(d, Comum.hoje())) { Cuidado.gato(d); guardar(); }
  return {
    d, lugar, guardar, vazio, fichas, mudoGeral: false, fase: () => FASES[d.passo] || null, alvo: () => FASES[d.passo]?.c || null, comodoAberto: (id) => { const i = indiceDe(id); return i >= 0 && (i <= d.passo || !!d.feitas[FASES[i].id]); }, tarefas: (id) => FASES[indiceDe(id)]?.tarefas || [],
    /** one phase ends: a day goes by in the house, so fish and plants ask again */
    acabar(f) { d.feitas[f.id] = 1; contar(); d.dia++; if (f.tipo === 'aquario') d.comida = d.dia; if (f.cuidar) for (const id of PLANTAS) Cuidado.planta(d, id).agua = d.dia; Cuidado.gato(d, f.id); guardar(); }, contar,
    aberto: (obj) => { const i = FASES.findIndex((f) => f.obj === obj); return i >= 0 && disponivel(FASES[i],i); },
    mix(n, v) { d.mix[n] = v; Som.misturar(); guardar(); },
    /** jumps to a phase with everything before it done (Bastidores) */
    pular(i) {
      Object.assign(d, vazio(), { passo: i, visto: { arraste: 1 } });
      for (let k = 0; k < i; k++) { const f = FASES[k]; d.feitas[f.id] = 1; d.dia++; Cuidado.gato(d, f.id); if (f.cuidar) for (const id of PLANTAS) d.plantas[id] = { agua: d.dia, poda: d.dia, vaso: 1, n: 2 }; if (f.tipo === 'comodo') { const e = lugar(f.c); for (const q of f.tarefas) e.feito[q] = true; e.pronto = e.arrumado = true; e.caixa = 2; e.povoar = 1; } if (f.tipo === 'quadro') d.quadros[OBJ[f.obj].obra] = { feito: true }; if (f.tipo === 'mesa') d.mix.chuva = 0.5; if (f.tipo === 'aquario') { d.peixes = { neon: 1, guppy: 1, kinguio: 1 }; d.comida = d.dia; d.refeicoes = 1; } if (f.tipo === 'terrario') d.pote = 'pronto'; }
      d.fichas = { dia: Comum.hoje(), n: 5 }; guardar();
    },
    extras: (c) => FASES.filter(disponivel).filter((f) => f.chega && f.c === c).map((f) => f.chega),
  };
})();
