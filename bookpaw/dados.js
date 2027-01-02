// Rules and data, without screen. Everything here runs in Node too (testes/regras.mjs).
export const dia = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const somaDia = (k, n) => { const [a, m, d] = k.split('-').map(Number); return dia(new Date(a, m - 1, d + n, 12).getTime()); };
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const GENEROS = ['Fantasia', 'Romance', 'Suspense', 'Terror', 'Ficção científica', 'Histórico', 'Contemporâneo', 'Clássico', 'Literatura brasileira', 'Infantojuvenil', 'Quadrinhos', 'Poesia', 'Biografia', 'Não ficção', 'Autoajuda', 'Outro'];
export const ESTADOS = { lendo: 'Lendo', quero: 'Quero ler', lido: 'Lido', parado: 'Parei' };

export function lerCatalogo(txt) {
  return txt.split('\n').map((l) => {
    const [titulo, autor, original, ano, paginas, genero, temas, serie, capa, cor] = l.split('|'), [s, n] = (serie || '').split('#');
    return { titulo, autor, original, ano: +ano || 0, paginas: +paginas || 0, genero, temas: temas ? temas.split(',').filter((t) => t !== 'adulto') : [], adulto: /(^|,)adulto(,|$)/.test(temas), serie: s || '', n: +n || 0, capa: +capa || 0, cor: cor ? '#' + cor : '', get busca() { const v = norm(`${titulo} ${autor} ${original} ${s || ''}`); Object.defineProperty(this, 'busca', { value: v }); return v; } };
  });
}
export const chave = (b) => norm(String(b.titulo).split(':')[0]) + '|' + norm(b.autor).split(' ').pop();
/** Catalogue by key and theme frequency, worked out once: with 10 thousand books it is too much for each tap. */
const indices = new WeakMap(), CONHECIDOS = 3000;
function indice(cat) {
  let x = indices.get(cat); if (x) return x; x = { k: new Map(), freq: {}, l: [] };
  cat.forEach((c, i) => { const k = chave(c); if (!x.k.has(k)) x.k.set(k, c); for (const t of c.temas) x.freq[t] = (x.freq[t] || 0) + 1; if (i < CONHECIDOS || c.original || c.genero === 'Literatura brasileira') x.l.push({ c, k, a: norm(c.autor) }); });
  indices.set(cat, x); return x;
}
export function buscar(cat, q, max = 30) {
  const ps = norm(q).split(' ').filter(Boolean); if (!ps.length) return [];
  const t = norm(q);
  return cat.filter((b) => ps.every((p) => b.busca.includes(p)))
    .map((b) => [b, (norm(b.titulo).startsWith(t) ? 0 : norm(b.original).startsWith(t) ? 1 : 2) + b.n / 100]).sort((a, b) => a[1] - b[1]).slice(0, max).map((x) => x[0]);
}

const INICIAIS = 60;
export const novo = () => ({
  v: 1, livros: [], sessoes: [], timer: null, moedas: INICIAIS, folgas: 1, diasFolga: [], premios: {}, conquistas: {},
  metas: { minutos: 20, livros: 12 }, itens: ['estante-carvalho', 'janela', 'sofa-creme', 'luminaria'], comodo: null, parede: 'creme', piso: 'tabua',
  pets: [], pet: '', nomePet: '', inicio: '', ajustes: { tema: 'auto', som: true, pct: false }, backup: 0, sinc: { dev: Math.random().toString(36).slice(2, 12), livros: {}, fora: {}, alias: {}, perfil: {}, cart: {} },
});
let cont = 0;
export const id = () => Date.now().toString(36) + (cont++ % 1296).toString(36).padStart(2, '0');

export function porLivro(d, e) {
  const b = { id: id(), titulo: e.titulo.trim(), autor: (e.autor || '').trim(), paginas: +e.paginas || 0, genero: e.genero || 'Outro', temas: e.temas || [], serie: e.serie || '', n: e.n || 0, capa: e.capa || 0, img: e.img || '', cor: e.cor || '', estado: e.estado || 'quero', pagina: 0, modo: d.ajustes.pct ? 'pct' : '', pct: 0, nota: e.nota || 0, criado: Date.now(), fim: '' };
  if (b.estado === 'lido') { b.pagina = b.paginas; b.pct = 100; b.fim = e.fim === undefined ? dia() : e.fim; }
  d.livros.push(b); return b;
}
/* ---- progress: by page, or by percentage (b.modo === 'pct'). With a known number of pages both move together. ---- */
export const pct = (b) => b.modo === 'pct' ? b.pct || 0 : b.paginas ? Math.min(100, Math.floor(b.pagina / b.paginas * 100)) : 0;
export const onde = (b) => b.modo === 'pct' ? `${pct(b)}%` : b.paginas ? `página ${b.pagina} de ${b.paginas}` : b.pagina ? `página ${b.pagina}` : '';
export function porPct(b, v) { b.pct = Math.max(0, Math.min(100, Math.round(+v) || 0)); if (b.paginas) b.pagina = Math.round(b.paginas * b.pct / 100); }
export function mudarModo(d, b, modo) { if (modo === 'pct' && b.modo !== 'pct') b.pct = pct(b); b.modo = modo; d.ajustes.pct = modo === 'pct'; }
export const achar = (d, e) => { const k = chave(e); return d.livros.find((b) => chave(b) === k); };

/* ---- timer: only timestamps are kept, so it survives a closed app ---- */
export const comecar = (d, livro, t = Date.now()) => { d.timer = { livro, inicio: t, desde: t, soma: 0 }; };
export const segundos = (d, t = Date.now()) => d.timer ? Math.max(0, Math.round((d.timer.soma + (d.timer.desde ? t - d.timer.desde : 0)) / 1000)) : 0;
export const pausar = (d, t = Date.now()) => { if (d.timer?.desde) { d.timer.soma += Math.max(0, t - d.timer.desde); d.timer.desde = 0; } };
export const continuar = (d, t = Date.now()) => { if (d.timer && !d.timer.desde) d.timer.desde = t; };

/* ---- reading log ---- */
export const MINIMO = 60; // seconds that make a day count
export function porDia(d) { const m = {}; for (const s of d.sessoes) { const x = m[s.dia] ||= { seg: 0, pag: 0, pc: 0 }; x.seg += s.seg; x.pag += s.pag; x.pc += s.pc || 0; } return m; }
const contou = (x) => !!x && (x.seg >= MINIMO || x.pag > 0 || x.pc > 0);
export function ofensiva(d, hoje = dia()) {
  const m = porDia(d), f = new Set(d.diasFolga), leu = contou(m[hoje]); let n = leu ? 1 : 0, k = somaDia(hoje, -1);
  while (contou(m[k]) || f.has(k)) { if (contou(m[k])) n++; k = somaDia(k, -1); }
  return { n, leu };
}
export function melhorOfensiva(d) {
  const m = porDia(d), f = new Set(d.diasFolga), ks = [...new Set([...Object.keys(m).filter((k) => contou(m[k])), ...f])].sort(); let max = 0, n = 0, ant = '';
  for (const k of ks) { if (ant && somaDia(ant, 1) !== k) n = 0; if (!f.has(k) || contou(m[k])) n++; max = Math.max(max, n); ant = k; }
  return max;
}
/** Missed days are covered by days off, but only when there are enough for the whole gap. */
export function usarFolgas(d, hoje = dia()) {
  const m = porDia(d), f = new Set(d.diasFolga), falta = []; let k = somaDia(hoje, -1);
  while (!contou(m[k]) && !f.has(k) && falta.length <= d.folgas) { falta.push(k); k = somaDia(k, -1); }
  if (!falta.length || falta.length > d.folgas) return 0;
  d.folgas -= falta.length; d.diasFolga.push(...falta); return falta.length;
}
const premio = (d, k, moedas, texto, out) => { if (d.premios[k]) return; d.premios[k] = 1; d.moedas += moedas; out.push({ moedas, texto }); };

export function registrar(d, { livro, seg = 0, pagina = null, pct: ate = null, terminou = false, nota = 0, t = Date.now() }) {
  const b = d.livros.find((x) => x.id === livro), ganhos = [], k = dia(t); if (!b) return ganhos;
  let pag = 0, pc = 0;
  if (b.modo === 'pct') { const a = b.pct || 0, pg = b.pagina; if (terminou) ate = 100; if (ate !== null && !Number.isNaN(+ate)) { porPct(b, ate); pc = Math.max(0, b.pct - a); pag = Math.max(0, b.pagina - pg); } pagina = null; }
  if (terminou && b.paginas && b.modo !== 'pct') pagina = b.paginas;
  if (pagina !== null && !Number.isNaN(+pagina)) { const p = Math.max(0, b.paginas ? Math.min(+pagina, b.paginas) : +pagina); pag = Math.max(0, p - b.pagina); b.pagina = p; }
  seg = Math.round(seg);
  if (b.estado !== 'lido') { b.estado = 'lendo'; b.comecou ||= k; }
  if (seg > 0 || pag > 0 || pc > 0) {
    d.sessoes.push({ id: id(), livro, dia: k, t, seg, pag, ...(pc ? { pc } : {}) });
    // one coin a minute; pages without a clock count half a minute each, and 1% of a book of unknown size counts one minute
    const m = Math.min(240, seg >= 30 ? Math.round(seg / 60) : Math.round(b.paginas ? pag / 2 : pag / 2 + pc)); if (m > 0) { d.moedas += m; ganhos.push({ moedas: m, texto: 'Leitura' }); }
  }
  if (terminou) { b.estado = 'lido'; b.fim = k; if (nota) b.nota = nota; premio(d, 'livro:' + b.id, 50 + Math.min(100, Math.round(b.paginas / 10)), 'Livro terminado', ganhos); }
  return ganhos.concat(conferir(d, k));
}
/** Prizes that depend on totals: daily goal, weekly streak, year goal, achievements. */
export function conferir(d, k = dia()) {
  const g = [], m = porDia(d)[k], o = ofensiva(d, k);
  if (m && m.seg >= d.metas.minutos * 60) premio(d, 'meta:' + k, 15, 'Meta do dia', g);
  if (o.leu && o.n > 0 && o.n % 7 === 0) { const n = g.length; premio(d, 'semana:' + k, 70, `${o.n} dias seguidos`, g); if (g.length > n && d.folgas < 3) { d.folgas++; g.at(-1).folga = 1; } }
  const a = k.slice(0, 4); if (d.livros.filter((b) => b.estado === 'lido' && b.fim.startsWith(a)).length >= d.metas.livros) premio(d, 'ano:' + a, 300, 'Meta do ano', g);
  const r = resumo(d);
  for (const c of CONQUISTAS) if (!d.conquistas[c.id] && c.valor(r) >= c.alvo) { d.conquistas[c.id] = k; d.moedas += c.moedas; g.push({ moedas: c.moedas, texto: c.nome, conquista: c.id }); }
  return g;
}

export const CONQUISTAS = [
  { id: 'primeira', nome: 'Primeira página', texto: 'Registrar uma leitura', alvo: 1, moedas: 20, valor: (r) => r.sessoes },
  { id: 'livro1', nome: 'Ponto final', texto: 'Terminar um livro', alvo: 1, moedas: 40, valor: (r) => r.contados },
  { id: 'livro5', nome: 'Prateleira cheia', texto: 'Terminar 5 livros', alvo: 5, moedas: 80, valor: (r) => r.contados },
  { id: 'livro12', nome: 'Um por mês', texto: 'Terminar 12 livros', alvo: 12, moedas: 150, valor: (r) => r.contados },
  { id: 'livro30', nome: 'Rato de biblioteca', texto: 'Terminar 30 livros', alvo: 30, moedas: 300, valor: (r) => r.contados },
  { id: 'dias3', nome: 'Pegando gosto', texto: '3 dias seguidos', alvo: 3, moedas: 30, valor: (r) => r.melhor },
  { id: 'dias30', nome: 'Mês inteiro', texto: '30 dias seguidos', alvo: 30, moedas: 200, valor: (r) => r.melhor },
  { id: 'dias100', nome: 'Centenário', texto: '100 dias seguidos', alvo: 100, moedas: 500, valor: (r) => r.melhor },
  { id: 'hora1', nome: 'Só mais um capítulo', texto: 'Ler 1 hora de uma vez', alvo: 60, moedas: 40, valor: (r) => r.maior },
  { id: 'horas10', nome: 'Dez horas', texto: 'Somar 10 horas', alvo: 10, moedas: 60, valor: (r) => r.horas },
  { id: 'horas50', nome: 'Cinquenta horas', texto: 'Somar 50 horas', alvo: 50, moedas: 200, valor: (r) => r.horas },
  { id: 'pag1000', nome: 'Mil páginas', texto: 'Virar 1.000 páginas', alvo: 1000, moedas: 60, valor: (r) => r.paginas },
  { id: 'coruja', nome: 'Coruja', texto: 'Ler depois das 23h', alvo: 1, moedas: 30, valor: (r) => r.noite },
  { id: 'madruga', nome: 'Antes do café', texto: 'Ler antes das 7h', alvo: 1, moedas: 30, valor: (r) => r.cedo },
  { id: 'generos5', nome: 'De tudo um pouco', texto: 'Ler 5 gêneros', alvo: 5, moedas: 80, valor: (r) => r.generos },
  { id: 'tijolo', nome: 'Tijolo', texto: 'Terminar um livro de 600 páginas', alvo: 1, moedas: 80, valor: (r) => r.tijolo },
];
export function resumo(d) {
  const r = { sessoes: d.sessoes.length, seg: 0, paginas: 0, maior: 0, noite: 0, cedo: 0 }; let sp = 0, pp = 0;
  for (const s of d.sessoes) { const h = new Date(s.t).getHours(); r.seg += s.seg; r.paginas += s.pag; r.maior = Math.max(r.maior, Math.floor(s.seg / 60)); if (s.seg && s.pag) { sp += s.seg; pp += s.pag; } if (s.seg) { if (h >= 23 || h < 4) r.noite = 1; else if (h < 7) r.cedo = 1; } }
  const lidos = d.livros.filter((b) => b.estado === 'lido');
  // Imported books are in the shelf and in the totals, but only books finished here give prizes.
  const aqui = lidos.filter((b) => d.premios['livro:' + b.id]);
  r.livros = lidos.length; r.contados = aqui.length; r.generos = new Set(aqui.map((b) => b.genero).filter((g) => g !== 'Outro')).size; r.tijolo = aqui.some((b) => b.paginas >= 600) ? 1 : 0;
  r.horas = Math.floor(r.seg / 3600); r.melhor = melhorOfensiva(d); r.ritmo = sp >= 300 ? pp / (sp / 3600) : 0; return r;
}
/** Minutes left in a book at this reader's own pace (0 = unknown). */
export function falta(d, b) {
  if (b.modo === 'pct' && !b.paginas) { let s = 0, p = 0; for (const x of d.sessoes) if (x.livro === b.id && x.seg && x.pc) { s += x.seg; p += x.pc; } return p >= 2 && s >= 300 && b.pct < 100 ? Math.round((100 - b.pct) * s / p / 60) : 0; }
  let s = 0, p = 0; for (const x of d.sessoes) if (x.livro === b.id && x.seg && x.pag) { s += x.seg; p += x.pag; }
  const r = p >= 5 && s >= 300 ? p / s : resumo(d).ritmo / 3600; return r && b.paginas > b.pagina ? Math.round((b.paginas - b.pagina) / r / 60) : 0;
}

/** Line of this book in the catalogue, or -1. */
export const posicao = (cat, b) => { const c = indice(cat).k.get(chave(b)); return c ? cat.indexOf(c) : -1; };
export const lerEdicoes = (l) => l ? l.split('|').map((e) => { const [de, editora, ano, paginas, capa] = e.split('~'); return { de, editora, ano: +ano || 0, paginas: +paginas || 0, capa: +capa || 0 }; }) : [];
/** Pages and cover of another edition. The place in the book is kept; what was read stays read. */
export function trocarEdicao(b, e) {
  const antes = b.paginas; if (e.capa && e.capa !== b.capa) { b.capa = e.capa; b.img = ''; b.cor = ''; } b.paginas = e.paginas; if (!b.estado) return b;
  if (b.estado === 'lido') b.pagina = b.paginas; else if (b.modo === 'pct') b.pagina = Math.round(b.paginas * (b.pct || 0) / 100); else if (antes && b.pagina) b.pagina = Math.min(b.paginas, Math.round(b.pagina * b.paginas / antes)); return b;
}
/** Position of a book by readers: overall and inside its genre, and by editions in Brazil. null when it isn't in the catalogue or nobody was counted. */
const posicoes = new WeakMap();
export function popularidade(cat, b, brasil = [], contados = cat.length) {
  let p = posicoes.get(cat); if (!p) { p = new Map(); const g = {}; cat.forEach((c, i) => { if (i < contados) p.set(c, { geral: i + 1, genero: (g[c.genero] = (g[c.genero] || 0) + 1), brasil: 0 }); }); brasil.forEach((i, j) => { const x = p.get(cat[i]) || { geral: 0, genero: 0 }; x.brasil = j + 1; p.set(cat[i], x); }); posicoes.set(cat, p); }
  const c = indice(cat).k.get(chave(b)), x = c && p.get(c); return x ? { ...x, nome: c.genero } : null;
}
/* ---- suggestions: what the reader finished, weighted by the rating ---- */
export function sugerir(d, cat, max = 12, serve = () => true) {
  const tem = new Set(d.livros.map(chave)), { k: idx, freq, l: conhecidos } = indice(cat), base = [];
  for (const b of d.livros) {
    if (b.estado === 'quero') continue;
    const c = idx.get(chave(b)) || b, peso = b.estado === 'parado' ? -0.6 : b.nota ? [0, -1, -0.5, 0.5, 1.2, 1.7][b.nota] : b.estado === 'lido' ? 1 : 0.8;
    base.push({ b, c, peso, a: norm(c.autor) });
  }
  if (!base.some((x) => x.peso > 0)) return [];
  const raro = (t) => 1 / Math.log2(2 + (freq[t] || 1) / 4), lst = [];
  for (const { c, k, a: ac } of conhecidos) {
    if (tem.has(k) || !serve(c)) continue;
    let seq = null; if (c.serie && c.n > 1) { seq = base.find((x) => x.c.serie === c.serie && x.c.n === c.n - 1 && x.b.estado === 'lido' && x.peso > 0); if (!seq) continue; }
    let s = 0, melhor = null; const pr = c.temas.map((t) => [t, 1.3 * raro(t)]);
    for (const x of base) {
      const v = (x.c.genero === c.genero ? 1 : 0) + pr.reduce((a, [t, r]) => a + (x.c.temas?.includes(t) ? r : 0), 0) + (x.a === ac ? 1.6 : 0);
      if (!v) continue; s += v * x.peso; if (x.peso > 0 && (!melhor || v * x.peso > melhor.v)) melhor = { v: v * x.peso, b: x.b };
    }
    s = s / Math.sqrt(base.length) + (melhor ? melhor.v : 0);
    if (seq) { s += 6; melhor = { v: 9, b: seq.b }; }
    if (melhor && s > 0.8) lst.push({ livro: c, s, por: melhor.b, serie: !!seq });
  }
  lst.sort((a, b) => b.s - a.s || a.livro.titulo.localeCompare(b.livro.titulo)); const aut = {}, out = [];
  for (const x of lst) { const a = norm(x.livro.autor); if ((aut[a] = (aut[a] || 0) + 1) > 2) continue; out.push(x); if (out.length >= max) break; }
  return out;
}

/* ---- import ---- */
export function lerCSV(txt) {
  txt = txt.replace(/^\ufeff/, ''); const l1 = txt.split('\n')[0], sep = [',', ';', '\t'].sort((a, b) => l1.split(b).length - l1.split(a).length)[0], rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < txt.length; i++) { const x = txt[i]; if (q) { if (x === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c); rows.push(r); r = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); rows.push(r); } return rows.filter((x) => x.some((y) => y.trim()));
}
const COL = { titulo: ['title', 'titulo', 'livro', 'book', 'nome', 'book title'], autor: ['author', 'autor', 'authors', 'autores'], paginas: ['number of pages', 'paginas', 'pages', 'num paginas'], nota: ['my rating', 'nota', 'rating', 'avaliacao', 'minha nota', 'star rating'], estado: ['exclusive shelf', 'estado', 'status', 'read status', 'estante', 'situacao', 'shelf'], fim: ['date read', 'last date read', 'data de leitura', 'terminado em', 'data fim', 'fim', 'data'] };
const estadoDe = (s) => { s = norm(s); return !s ? 'lido' : /^(currently|lendo|relendo|reading)/.test(s) ? 'lendo' : /(to read|quero|want|vou ler|desej)/.test(s) ? 'quero' : /(did not finish|abandon|dnf|parei|parado)/.test(s) ? 'parado' : 'lido'; };
export function dataDe(s) {
  let m = /(\d{4})[/-](\d{1,2})[/-](\d{1,2})/.exec(s || ''); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = /(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s || ''); return m && +m[2] <= 12 ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}
/** Kindle clippings, CSV (Goodreads, StoryGraph, calibre, ours) or one book a line. */
export function lerImportacao(txt) {
  txt = String(txt).replace(/^\ufeff/, '').replace(/\r/g, ''); const out = [], visto = new Set();
  const por = (e, origem) => { e.titulo = e.titulo.replace(/\s+/g, ' ').trim(); if (e.titulo.length < 2) return; const k = chave(e); if (visto.has(k)) return; visto.add(k); out.push({ paginas: 0, nota: 0, fim: '', ...e, origem }); };
  if (/^={10}\s*$/m.test(txt)) { // My Clippings.txt: first line of each block is "Title (Author)"
    for (const bl of txt.split(/^={10}\s*$/m)) { const l = bl.split('\n').map((x) => x.replace(/[\ufeff\u200b]/g, '').trim()).find(Boolean); if (!l) continue; const m = /^(.*)\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/.exec(l); let a = m ? m[2].split(';')[0].trim() : ''; if (/^[^,]+,[^,]+$/.test(a)) a = a.split(',').reverse().map((x) => x.trim()).join(' '); por({ titulo: m ? m[1] : l, autor: a, estado: 'lendo' }, 'kindle'); }
    return { tipo: 'kindle', livros: out };
  }
  const rows = lerCSV(txt), cab = (rows[0] || []).map(norm), ix = {}; for (const k in COL) { ix[k] = -1; for (const n of COL[k]) if (ix[k] < 0) ix[k] = cab.indexOf(n); }
  if (ix.titulo >= 0 && cab.length > 1) {
    for (const r of rows.slice(1)) { const v = (k) => ix[k] < 0 ? '' : (r[ix[k]] || '').trim(), e = estadoDe(v('estado')); por({ titulo: v('titulo').replace(/\s*\([^)]*#\d[^)]*\)\s*$/, ''), autor: v('autor').split(/;|,(?=.*,)/)[0], paginas: parseInt(v('paginas')) || 0, nota: Math.min(5, Math.round(parseFloat(v('nota').replace(',', '.'))) || 0), estado: e, fim: e === 'lido' ? dataDe(v('fim')) : '' }, 'csv'); }
    return { tipo: 'csv', livros: out };
  }
  for (let l of txt.split('\n')) { l = l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim(); if (!l || l.length > 160) continue; const m = /^(.+?)\s*(?:\s[-–—|]\s|\t|;|\s+por\s+)\s*([^-–—|\t;]+)$/.exec(l); por({ titulo: m ? m[1] : l, autor: m ? m[2].trim() : '', estado: 'lido' }, 'lista'); }
  return { tipo: 'lista', livros: out };
}
/** Fills an imported line with what the catalogue knows. */
export function casar(cat, e) {
  const t = norm(e.titulo.split(':')[0]), a = norm(e.autor).split(' ').pop();
  const c = cat.find((c) => (norm(c.titulo.split(':')[0]) === t || (c.original && norm(c.original.split(':')[0]) === t)) && (!a || norm(c.autor).includes(a)));
  return c ? { ...c, ...Object.fromEntries(Object.entries(e).filter(([k, v]) => v && k !== 'titulo' && k !== 'autor')), achou: true } : e;
}
const aspas = (s) => /[",\n]/.test(s = String(s ?? '')) ? `"${s.replace(/"/g, '""')}"` : s;
export const paraCSV = (d) => ['Title,Author,Number of Pages,My Rating,Exclusive Shelf,Date Read', ...d.livros.map((b) => [b.titulo, b.autor, b.paginas || '', b.nota || '', { lido: 'read', lendo: 'currently-reading', quero: 'to-read', parado: 'did-not-finish' }[b.estado], b.fim.replace(/-/g, '/')].map(aspas).join(','))].join('\n');

/** A backup file is somebody's input: keep only what has the right shape. */
export function restaurar(txt) {
  const x = JSON.parse(txt); if (!x || x.app !== 'bookpaw' || !Array.isArray(x.dados?.livros) || !Array.isArray(x.dados?.sessoes)) throw new Error('formato');
  return limpar(x.dados);
}
export function limpar(x) {
  const b = novo(), d = { ...b, ...x }, s = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '', num = (v) => Number.isFinite(+v) ? Math.max(0, +v) : 0, lista = (v) => Array.isArray(v) ? v.filter((i) => typeof i === 'string') : [], obj = (v, p) => v && typeof v === 'object' && !Array.isArray(v) ? v : p;
  d.livros = (Array.isArray(d.livros) ? d.livros : []).filter((l) => l && s(l.id) && s(l.titulo)).map((l) => ({ ...l, id: s(l.id, 40).replace(/[^\w-]/g, ''), titulo: s(l.titulo), autor: s(l.autor), genero: GENEROS.includes(l.genero) ? l.genero : 'Outro', temas: lista(l.temas), serie: s(l.serie), n: num(l.n), paginas: num(l.paginas), pagina: num(l.pagina), modo: l.modo === 'pct' ? 'pct' : '', pct: Math.min(100, Math.round(num(l.pct))), nota: Math.min(5, num(l.nota)), capa: num(l.capa), img: /^data:image\/(png|webp|jpeg);base64,[\w+/=]+$/.test(l.img) ? l.img : '', cor: /^#[0-9a-f]{6}$/i.test(l.cor) ? l.cor : '', estado: ESTADOS[l.estado] ? l.estado : 'quero', fim: s(l.fim, 10) }));
  const ids = new Set(d.livros.map((l) => l.id));
  d.sessoes = (Array.isArray(d.sessoes) ? d.sessoes : []).filter((e) => e && /^\d{4}-\d\d-\d\d$/.test(e.dia)).map((e) => ({ id: s(e.id, 40), livro: s(e.livro, 40), dia: e.dia, t: num(e.t), seg: num(e.seg), pag: num(e.pag), ...(num(e.pc) ? { pc: num(e.pc) } : {}) }));
  d.timer = d.timer && ids.has(d.timer.livro) ? { livro: d.timer.livro, inicio: num(d.timer.inicio), desde: num(d.timer.desde), soma: num(d.timer.soma) } : null;
  d.moedas = num(d.moedas); d.folgas = Math.min(3, num(d.folgas)); d.diasFolga = lista(d.diasFolga); d.itens = lista(d.itens); d.pets = lista(d.pets); d.pet = s(d.pet); d.nomePet = s(d.nomePet, 20);
  d.premios = obj(d.premios, {}); d.conquistas = obj(d.conquistas, {}); const m = obj(d.metas, b.metas); d.metas = { minutos: Math.min(600, num(m.minutos)) || 20, livros: Math.min(999, num(m.livros)) || 12 };
  d.ajustes = { tema: ['auto', 'claro', 'escuro'].includes(d.ajustes?.tema) ? d.ajustes.tema : 'auto', som: d.ajustes?.som !== false, pct: d.ajustes?.pct === true };
  const z = obj(x.sinc, {}), nums = (o) => Object.fromEntries(Object.entries(obj(o, {})).filter(([k, v]) => k !== '__proto__' && Number.isFinite(v)));
  d.sinc = { dev: s(z.dev, 20) || b.sinc.dev, livros: nums(z.livros), fora: nums(z.fora), alias: Object.fromEntries(Object.entries(obj(z.alias, {})).filter(([k, v]) => k !== '__proto__' && typeof v === 'string')), perfil: nums(z.perfil), cart: Object.fromEntries(Object.entries(obj(z.cart, {})).filter(([k, v]) => k !== '__proto__' && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite))) };
  if (!Object.keys(d.sinc.cart).length && d.moedas !== INICIAIS) d.sinc.cart[d.sinc.dev] = [d.moedas - INICIAIS, 1]; // saves from before the account existed
  d.comodo = Array.isArray(d.comodo) ? d.comodo.filter((c) => c && s(c.i)).map((c) => ({ i: s(c.i, 40), x: Math.round(+c.x) || 0, y: Math.round(+c.y) || 0 })) : null;
  return d;
}

/* ---- account: joining what two devices did (the server only keeps the text) ----
 * d.sinc: when each book and room setting last changed here, what was removed (fora), books that turned out to be
 * the same one (alias) and coins per device (cart: [balance, changes]), so that nothing earned or spent is lost. */
const PERFIL = ['metas', 'comodo', 'parede', 'piso', 'pet', 'nomePet', 'folgas'];
const copia = (x) => JSON.parse(JSON.stringify(x)); // old WebViews have no structuredClone
const semCapa = ({ img, cor, ...b }) => JSON.stringify(b);
export const retrato = (d) => ({ livros: new Map(d.livros.map((b) => [b.id, { t: semCapa(b), img: b.img, cor: b.cor }])), sessoes: d.sessoes.map((s) => s.id), moedas: d.moedas, perfil: Object.fromEntries(PERFIL.map((k) => [k, JSON.stringify(d[k])])) });
/** Call at every save, with the portrait of the previous one. A cover that just finished downloading is not a change. */
export function carimbar(d, antes, t = Date.now()) {
  const z = d.sinc, ids = new Set(d.livros.map((b) => b.id)), ss = new Set(d.sessoes.map((s) => s.id));
  for (const b of d.livros) { const a = antes.livros.get(b.id); if (!a || a.t !== semCapa(b) || (a.img && (a.img !== b.img || a.cor !== b.cor))) { z.livros[b.id] = t; delete z.fora[b.id]; } }
  for (const i of antes.livros.keys()) if (!ids.has(i)) { z.fora[i] = t; delete z.livros[i]; }
  for (const i of antes.sessoes) if (!ss.has(i)) z.fora[i] = t;
  for (const k of PERFIL) if (antes.perfil[k] !== JSON.stringify(d[k])) z.perfil[k] = t;
  if (d.moedas !== antes.moedas) { const c = z.cart[z.dev] || [0, 0]; z.cart[z.dev] = [c[0] + d.moedas - antes.moedas, c[1] + 1]; }
}
/** What goes to the account: the running clock, theme and sound belong to each device. */
export function paraConta(d, max = 1_400_000) {
  const { timer, ajustes, backup, ...x } = d, c = copia(x); delete c.sinc.dev;
  if (JSON.stringify(c).length > max) for (const b of c.livros) if (b.capa) b.img = ''; // downloaded again on the other side
  return c;
}
const tamanho = (d) => d.sessoes.length * 3 + d.livros.length + d.itens.length;
/** Joins the account's copy (b) into this device (a). `primeira`: just signed in, so the richer room stays. */
export function juntar(a, b, primeira = false, t = Date.now()) {
  a = copia(a); b = limpar(b);
  if (primeira) { const [fica, sai] = tamanho(a) > tamanho(b) ? [a, b] : [b, a]; for (const k of PERFIL) { sai.sinc.perfil[k] = 0; if (fica === a) a.sinc.perfil[k] = t; else fica.sinc.perfil[k] ||= 1; } }
  const r = a, za = a.sinc, zb = b.sinc, max = (x, y) => { const o = { ...x }; for (const k in y) o[k] = Math.max(o[k] || 0, y[k]); return o; };
  const fora = max(za.fora, zb.fora), alias = { ...zb.alias, ...za.alias }, quando = {}, m = new Map();
  for (const [d, z] of [[a, za], [b, zb]]) for (const l of d.livros) {
    const q = z.livros[l.id] || 0, x = m.get(l.id), lado = d === a ? 1 : 2;
    if (!x) { m.set(l.id, { l, q, lado }); continue; }
    const vence = q > x.q || (q === x.q && semCapa(l) > semCapa(x.l)), g = vence ? l : x.l, p = vence ? x.l : l;
    if (!g.img && p.img && g.capa === p.capa) { g.img = p.img; g.cor = p.cor; }
    m.set(l.id, { l: g, q: Math.max(q, x.q), lado: 3 });
  }
  for (const [i, x] of m) if (fora[i] >= x.q && fora[i]) { if (a.timer?.livro === i) x.q = t; else m.delete(i); }
  // The same book added on both devices: the older record stays.
  const so = [...m.values()]; for (const x of so.filter((v) => v.lado === 1)) { const y = so.find((v) => v.lado === 2 && chave(v.l) === chave(x.l)); if (!y) continue; y.lado = 3;
    const [v, f] = x.l.criado < y.l.criado || (x.l.criado === y.l.criado && x.l.id < y.l.id) ? [x, y] : [y, x], novoL = x.q > y.q || (x.q === y.q && x.l.pagina >= y.l.pagina) ? x.l : y.l, velho = novoL === x.l ? y.l : x.l;
    m.delete(f.l.id); alias[f.l.id] = v.l.id; fora[f.l.id] = Math.max(fora[f.l.id] || 0, x.q, y.q, 1);
    v.l = { ...novoL, id: v.l.id, nota: novoL.nota || velho.nota, img: novoL.img || velho.img, cor: novoL.cor || velho.cor, comecou: [novoL.comecou, velho.comecou].filter(Boolean).sort()[0] }; v.q = Math.max(x.q, y.q); }
  const certo = (i) => { for (let n = 0; alias[i] && !m.has(i) && n < 9; n++) i = alias[i]; return i; };
  r.livros = [...m.values()].map((x) => { quando[x.l.id] = x.q; return x.l; }).sort((x, y) => x.criado - y.criado || (x.id < y.id ? -1 : 1));
  for (const i in quando) if (fora[i]) delete fora[i];
  const ss = new Map(); for (const s of [...a.sessoes, ...b.sessoes]) if (!fora[s.id]) ss.set(s.id, { ...s, livro: certo(s.livro) });
  r.sessoes = [...ss.values()].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1));
  const une = (x, y) => [...new Set([...x, ...y])]; for (const k of ['itens', 'pets', 'diasFolga']) r[k] = une(b[k], a[k]);
  r.premios = {}; for (const k of Object.keys({ ...a.premios, ...b.premios })) r.premios[k.startsWith('livro:') ? 'livro:' + certo(k.slice(6)) : k] = 1;
  r.conquistas = { ...a.conquistas }; for (const k in b.conquistas) if (!r.conquistas[k] || b.conquistas[k] < r.conquistas[k]) r.conquistas[k] = b.conquistas[k];
  r.inicio = [a.inicio, b.inicio].filter(Boolean).sort()[0] || '';
  const perfil = max(za.perfil, zb.perfil); for (const k of PERFIL) if ((zb.perfil[k] || 0) > (za.perfil[k] || 0)) r[k] = b[k];
  const cart = { ...za.cart }; for (const k in zb.cart) if (!cart[k] || zb.cart[k][1] > cart[k][1]) cart[k] = zb.cart[k];
  r.moedas = Math.max(0, INICIAIS + Object.values(cart).reduce((n, c) => n + c[0], 0));
  if (r.timer) r.timer.livro = certo(r.timer.livro);
  r.sinc = { dev: za.dev, livros: quando, fora, alias, perfil, cart }; return r;
}
