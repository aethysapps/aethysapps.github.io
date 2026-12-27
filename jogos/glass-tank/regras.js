// Glass Tank: data and rules. No DOM here; runs in Node for the tests.
(function (raiz) {
  'use strict';
  const DIA = 864e5, VERSAO = 1;
  // Colour stops follow the usual liquid-kit cards. tol = how far outside the range still counts as "near".
  const PARAMS = {
    temp: { u: '°C', casas: 1, passo: 0.5, tol: 1.5, min: 0, max: 45, ini: 25 },
    sal: { u: '', casas: 3, passo: 0.001, tol: 0.002, min: 1, max: 1.05, ini: 1.025 },
    ph: { u: '', casas: 1, passo: 0.1, tol: 0.4, min: 3, max: 11, ini: 7, cores: [[6, '#f2d23c'], [6.4, '#dcd04a'], [6.8, '#a5c24e'], [7.2, '#5fae62'], [7.6, '#2f9a8a'], [8, '#2b82a8'], [8.4, '#3f62a6'], [8.8, '#5a4797']] },
    nh3: { u: 'ppm', casas: 2, passo: 0.05, tol: 0.25, min: 0, max: 50, ini: 0, cores: [[0, '#f4dc4e'], [0.25, '#d3d458'], [0.5, '#aac85a'], [1, '#7db85c'], [2, '#4d9f5e'], [4, '#2b8160'], [8, '#1c5f55']] },
    no2: { u: 'ppm', casas: 2, passo: 0.05, tol: 0.25, min: 0, max: 50, ini: 0, cores: [[0, '#8fd0e6'], [0.25, '#a5a9dc'], [0.5, '#a884cb'], [1, '#9b5fb4'], [2, '#86439a'], [5, '#6b2a77']] },
    no3: { u: 'ppm', casas: 0, passo: 5, tol: 20, min: 0, max: 500, ini: 10, cores: [[0, '#f6dd55'], [5, '#f5bd45'], [10, '#f09a3c'], [20, '#e57335'], [40, '#d44d34'], [80, '#b32f33'], [160, '#8a1f30']] },
    gh: { u: '°dH', casas: 0, passo: 1, tol: 3, min: 0, max: 60, ini: 7 },
    kh: { u: '°dH', casas: 0, passo: 1, tol: 2, min: 0, max: 60, ini: 5 },
    ca: { u: 'ppm', casas: 0, passo: 10, tol: 40, min: 0, max: 1000, ini: 420 },
    mg: { u: 'ppm', casas: 0, passo: 10, tol: 100, min: 0, max: 3000, ini: 1300 },
    po4: { u: 'ppm', casas: 2, passo: 0.01, tol: 0.1, min: 0, max: 20, ini: 0.05 },
  };
  const doce = { base: ['temp', 'ph', 'nh3', 'no2', 'no3'], extra: ['gh', 'kh'], sal: false };
  const mar = { base: ['temp', 'sal', 'ph', 'nh3', 'no2', 'no3'], extra: ['kh', 'ca', 'mg', 'po4'], sal: true };
  // Common reference ranges (sources in NOTAS.md). Every one can be edited per tank.
  const TIPOS = {
    comunitario: { ...doce, f: { temp: [22, 27], ph: [6.5, 7.5], nh3: [0, 0], no2: [0, 0], no3: [0, 30], gh: [4, 12], kh: [3, 8] } },
    plantado: { ...doce, f: { temp: [22, 28], ph: [6, 7.5], nh3: [0, 0], no2: [0, 0], no3: [5, 30], gh: [3, 8], kh: [3, 8] } },
    africano: { ...doce, f: { temp: [23, 27], ph: [7.8, 8.6], nh3: [0, 0], no2: [0, 0], no3: [0, 30], gh: [12, 20], kh: [10, 18] } },
    kinguio: { ...doce, f: { temp: [18, 23], ph: [6.5, 8], nh3: [0, 0], no2: [0, 0], no3: [0, 30], gh: [8, 18], kh: [4, 8] } },
    camarao: { ...doce, f: { temp: [20, 25], ph: [6.5, 7.6], nh3: [0, 0], no2: [0, 0], no3: [0, 20], gh: [6, 10], kh: [2, 6] } },
    marinho: { ...mar, f: { temp: [23, 26], sal: [1.02, 1.025], ph: [8, 8.4], nh3: [0, 0], no2: [0, 0], no3: [0, 30], kh: [8, 12], ca: [350, 450], mg: [1150, 1400], po4: [0, 0.5] } },
    recife: { ...mar, f: { temp: [24, 26], sal: [1.023, 1.026], ph: [8, 8.4], nh3: [0, 0], no2: [0, 0], no3: [0, 10], kh: [8, 12], ca: [380, 450], mg: [1250, 1400], po4: [0, 0.1] } },
  };
  // cm = usual adult length; fx = [highest, lowest] share of the water column; g = swims in a group
  const ESPECIES = {
    betta: { cm: 7, fx: [0.12, 0.6], lat: 'Betta splendens', mole: 1.5, lento: 0.6 },
    guppy: { cm: 4.5, fx: [0.08, 0.5], g: 1, lat: 'Poecilia reticulata', mole: 1.3 },
    'acara-bandeira': { cm: 15, fx: [0.2, 0.7], g: 1, lat: 'Pterophyllum scalare', mole: 0.6, lento: 0.6, alto: 1 },
    kinguio: { cm: 18, fx: [0.25, 0.85], g: 1, lat: 'Carassius auratus', mole: 1.3, lento: 0.75 },
    camarao: { cm: 3, chao: 'anda', lat: 'Neocaridina davidi' },
    caramujo: { cm: 3, chao: 'rasteja', lat: 'Gastropoda' },
    palhaco: { cm: 9, fx: [0.35, 0.85], g: 1, lat: 'Amphiprion ocellaris', mole: 1.1, sal: 1 },
    'palhaco-clark': { cm: 13, fx: [0.35, 0.85], g: 1, lat: 'Amphiprion clarkii', sal: 1 },
    cirurgiao: { cm: 28, fx: [0.15, 0.65], lat: 'Paracanthurus hepatus', mole: 0.7, sal: 1 },
    'tang-amarelo': { cm: 20, fx: [0.2, 0.7], g: 1, lat: 'Zebrasoma flavescens', mole: 0.7, sal: 1 },
    'borboleta-auriga': { cm: 20, fx: [0.2, 0.7], lat: 'Chaetodon auriga', mole: 0.6, sal: 1 },
  };
  const VISUAIS = ['v-prisma', 'v-prata', 'v-listra', 'v-oliva', 'v-laranja', 'v-amarelo', 'v-azul', 'v-roxo', 'v-preto', 'v-barras', 'v-disco'];
  const DECO = { vallisneria: 0, espada: 0, capim: 0, samambaia: 0, vermelha: 0, tronco: 2, pedras: 2, coral: 1, anemona: 1 };
  const DECO_DOCE = ['tronco', 'vallisneria', 'espada', 'vermelha'], DECO_MAR = ['coral', 'anemona', 'pedras'];
  const TIPOS_REG = ['teste', 'troca', 'racao', 'remedio', 'entra', 'sai', 'nota'];

  let cont = 0; const id = () => Date.now().toString(36) + (cont++).toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), eps = 1e-6;
  const faixa = (aq, p) => aq.faixas[p] || TIPOS[aq.tipo].f[p] || null;
  function avaliar(p, v, f) {
    if (v == null || !f) return { nivel: 0, lado: 0 };
    const fora = v < f[0] - eps ? f[0] - v : v > f[1] + eps ? v - f[1] : 0;
    return { nivel: !fora ? 0 : fora <= PARAMS[p].tol + eps ? 1 : 2, lado: !fora ? 0 : v < f[0] ? -1 : 1 };
  }
  const ordenar = (reg) => [...reg].sort((a, b) => b.d - a.d);
  function ultimos(aq) { const r = {}; for (const e of ordenar(aq.reg)) if (e.t === 'teste') for (const p in e.v) if (!r[p]) r[p] = { v: e.v[p], d: e.d }; return r; }
  function serie(aq, p) { return aq.reg.filter((e) => e.t === 'teste' && e.v[p] != null).sort((a, b) => a.d - b.d).map((e) => ({ d: e.d, v: e.v[p], id: e.id })); }
  /** state of the water: nivel 0 in range, 1 near, 2 out; null = never tested */
  function estado(aq) {
    const u = ultimos(aq), t = TIPOS[aq.tipo], itens = []; let nivel = null;
    for (const p of [...t.base, ...t.extra]) if (u[p]) { const a = avaliar(p, u[p].v, faixa(aq, p)); nivel = Math.max(nivel || 0, a.nivel); if (a.nivel) itens.push({ p, ...a }); }
    return { nivel, itens: itens.sort((a, b) => b.nivel - a.nivel) };
  }
  const contar = (aq, b) => Math.max(0, aq.reg.reduce((s, e) => s + (e.b !== b ? 0 : e.t === 'entra' ? e.n : e.t === 'sai' ? -e.n : 0), 0));
  const vivos = (aq) => aq.bichos.map((b) => ({ ...b, n: contar(aq, b.id) })).filter((b) => b.n > 0);
  const dias = (a, b) => { const z = (x) => { const d = new Date(x); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA; }; return z(b) - z(a); };
  /** falta: days left (negative = late) */
  function lembretes(aq, agora) {
    const ult = (t) => aq.reg.reduce((m, e) => (e.t === t ? Math.max(m, e.d) : m), 0) || aq.criado;
    return aq.lemb.filter((l) => l.cada > 0).map((l) => ({ ...l, falta: l.cada - dias(l.t === 'teste' || l.t === 'troca' ? ult(l.t) : l.feito || aq.criado, agora) })).sort((a, b) => a.falta - b.falta);
  }
  const depoisDaTroca = (v, pct, torneira = 0) => v * (1 - pct / 100) + torneira * pct / 100;
  /** litres from cm. forma: ret (c,l,a) | cil (c = diameter, a) */
  const volume = (forma, c, l, a) => (forma === 'cil' ? Math.PI * (c / 2) ** 2 * a : c * l * a) / 1000;
  function cor(p, v) {
    const s = PARAMS[p].cores; if (!s) return null; if (v <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) if (v <= s[i][0]) { const k = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]), h = (c, j) => parseInt(c.slice(1 + j * 2, 3 + j * 2), 16); return '#' + [0, 1, 2].map((j) => Math.round(h(s[i - 1][1], j) * (1 - k) + h(s[i][1], j) * k).toString(16).padStart(2, '0')).join(''); }
    return s[s.length - 1][1];
  }
  const UN = { c: [1, 0], f: [1.8, 32], l: [1, 0], gal: [0.264172, 0], dh: [1, 0], ppm: [17.848, 0], cm: [1, 0], pol: [0.393701, 0] };
  const paraTela = (v, u) => v * UN[u][0] + UN[u][1], daTela = (v, u) => (v - UN[u][1]) / UN[u][0];
  /** accepts "7,2" and "7.2"; null when not a number */
  const numero = (s) => { const x = String(s).trim().replace(',', '.'); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(x) ? parseFloat(x) : null; };

  function novoAquario(o, agora = Date.now()) {
    const s = TIPOS[o.tipo]?.sal;
    return { id: id(), nome: o.nome || 'Tank', tipo: o.tipo || 'comunitario', litros: o.litros || 0, criado: agora, faixas: {}, deco: s ? [...DECO_MAR] : [...DECO_DOCE], bichos: [], reg: [], lemb: [{ id: id(), t: 'troca', cada: 7 }, { id: id(), t: 'teste', cada: 7 }] };
  }
  function exemplo(nome, agora = Date.now()) {
    const a = novoAquario({ nome, tipo: 'comunitario', litros: 120 }, agora - 62 * DIA); a.exemplo = true;
    const p = (sp, n, d) => { const b = { id: id(), sp }; a.bichos.push(b); a.reg.push({ id: id(), t: 'entra', d: agora - d * DIA, b: b.id, n }); return b; };
    p('acara-bandeira', 3, 40); p('guppy', 7, 52); p('betta', 1, 30); p('camarao', 3, 25); p('caramujo', 1, 48);
    const no3 = [38, 30, 34, 22, 26, 18, 24, 15, 20], amo = [0.5, 0.25, 0, 0, 0, 0, 0, 0, 0], ni = [0.5, 0.5, 0.25, 0, 0, 0, 0, 0, 0], ph = [7.4, 7.3, 7.2, 7.2, 7, 7.1, 7, 7, 7.1], te = [24.5, 25, 25, 25.5, 25, 24.5, 25, 25.5, 25];
    no3.forEach((v, i) => { const d = agora - (58 - i * 7) * DIA; a.reg.push({ id: id(), t: 'teste', d, v: { temp: te[i], ph: ph[i], nh3: amo[i], no2: ni[i], no3: v, ...(i % 2 ? {} : { gh: 7, kh: 5 }) } }); if (i < 8) a.reg.push({ id: id(), t: 'troca', d: d + 2 * DIA, pct: i % 2 ? 25 : 30 }); });
    a.reg.push({ id: id(), t: 'racao', d: agora - 5 * 36e5 });
    return a;
  }
  const num = (v, a, b, d) => (typeof v === 'number' && isFinite(v) ? lim(v, a, b) : d), txt = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : '');
  /** makes any stored or pasted tank safe; keeps unknown extra fields out, never throws on a bad record */
  function limparAquario(o) {
    if (!o || typeof o !== 'object') return null; const tipo = TIPOS[o.tipo] ? o.tipo : 'comunitario', a = novoAquario({ nome: txt(o.nome, 40) || 'Tank', tipo, litros: num(o.litros, 0, 1e6, 0) }, num(o.criado, 0, 9e15, Date.now()));
    if (/^[\w-]{1,40}$/.test(o.id)) a.id = o.id; if (o.exemplo) a.exemplo = true; if (o.mexido) a.mexido = true;
    for (const p in o.faixas || {}) if (PARAMS[p] && Array.isArray(o.faixas[p]) && o.faixas[p].every((x) => typeof x === 'number' && isFinite(x)) && o.faixas[p].length === 2) a.faixas[p] = [Math.min(...o.faixas[p]), Math.max(...o.faixas[p])];
    if (Array.isArray(o.deco)) a.deco = o.deco.filter((d) => d in DECO).slice(0, 9);
    const okId = (x) => /^[\w-]{1,40}$/.test(x);
    a.bichos = (Array.isArray(o.bichos) ? o.bichos : []).filter((b) => b && okId(b.id)).map((b) => { const c = { id: b.id, sp: ESPECIES[b.sp] ? b.sp : 'outro' }; if (b.nome) c.nome = txt(b.nome, 40); if (b.nota) c.nota = txt(b.nota, 500); if (c.sp === 'outro') { c.vis = VISUAIS.includes(b.vis) ? b.vis : VISUAIS[1]; c.cm = num(b.cm, 1, 60, 6); c.g = !!b.g; } return c; });
    const tem = new Set(a.bichos.map((b) => b.id));
    a.reg = (Array.isArray(o.reg) ? o.reg : []).map((e) => {
      if (!e || !TIPOS_REG.includes(e.t) || typeof e.d !== 'number' || !isFinite(e.d)) return null; const r = { id: okId(e.id) ? e.id : id(), t: e.t, d: num(e.d, 0, 8e15, 0) }; if (e.tx) r.tx = txt(e.tx, 500);
      if (e.t === 'teste') { r.v = {}; for (const p in e.v || {}) if (PARAMS[p] && typeof e.v[p] === 'number' && isFinite(e.v[p])) r.v[p] = e.v[p]; if (!Object.keys(r.v).length) return null; }
      if (e.t === 'troca') r.pct = num(e.pct, 0, 100, 25);
      if (e.t === 'entra' || e.t === 'sai') { if (!tem.has(e.b)) return null; r.b = e.b; r.n = Math.round(num(e.n, 1, 999, 1)); if (e.perda) r.perda = true; }
      return r;
    }).filter(Boolean);
    if (Array.isArray(o.lemb)) a.lemb = o.lemb.filter((l) => l && typeof l === 'object').map((l) => ({ id: okId(l.id) ? l.id : id(), t: l.t === 'troca' || l.t === 'teste' ? l.t : 'outro', cada: Math.round(num(l.cada, 0, 730, 7)), ...(l.nome ? { nome: txt(l.nome, 40) } : {}), ...(typeof l.feito === 'number' ? { feito: l.feito } : {}) })).slice(0, 30);
    return a;
  }
  /** any older or damaged save -> current shape. Future versions add steps here. */
  function migrar(d) {
    const aq = (Array.isArray(d?.aq) ? d.aq : []).map(limparAquario).filter(Boolean), c = d?.cfg || {};
    return { v: VERSAO, sel: aq.some((a) => a.id === d.sel) ? d.sel : aq[0]?.id, aq, cfg: { temp: c.temp === 'f' ? 'f' : 'c', vol: c.vol === 'gal' ? 'gal' : 'l', dur: c.dur === 'ppm' ? 'ppm' : 'dh', tema: ['claro', 'escuro'].includes(c.tema) ? c.tema : 'auto' } };
  }
  const exportar = (d) => JSON.stringify({ app: 'glass-tank', v: VERSAO, aq: d.aq.filter((a) => !a.exemplo || a.mexido) });
  function importar(s) { let o; try { o = JSON.parse(String(s).trim()); } catch { return null; } if (o?.app !== 'glass-tank' || !Array.isArray(o.aq)) return null; const l = o.aq.map(limparAquario).filter(Boolean); return l.length ? l : null; }
  const R = { DIA, PARAMS, TIPOS, ESPECIES, VISUAIS, DECO, DECO_DOCE, DECO_MAR, id, lim, faixa, avaliar, ordenar, ultimos, serie, estado, contar, vivos, dias, lembretes, depoisDaTroca, volume, cor, paraTela, daTela, numero, novoAquario, exemplo, limparAquario, migrar, exportar, importar };
  if (typeof module !== 'undefined' && module.exports) module.exports = R; else raiz.R = R;
})(typeof window !== 'undefined' ? window : globalThis);
