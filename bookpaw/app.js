import * as Versao from './atualizacao.js';
import { criar as criarSugestoes } from './sugestoes.js';
import { agruparCapa, arteDaCapa } from './variantes.js';
import * as D from './dados.js'; import * as A from './arte.js'; import { LISTAS, CONTADOS, CAPAS_OL } from './catalogo.js'; import * as C from './conta.js'; import * as T from './temas.js'; import * as Etq from './tags.js'; import * as Op from './opinioes.js'; import { BOOKTOK } from './booktok.js';
import * as Sala from './sala.js';
const $ = (s, r = document) => r.querySelector(s), esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), ic = A.icone;
const cat = D.catalogo, calmo = matchMedia('(prefers-reduced-motion: reduce)'), CHAVE = 'bookpaw';
const tela = $('#tela'), folha = $('#folha'), leitura = $('#leitura');
let d = ler(), aba = 'casa', edita = false, filtro = { estado: 'lido', ano: '' }, loja = 'temas', colecao = '', ql = '', q = '', genero = '', mes = D.dia().slice(0, 7), achados = { q: '', lista: [], estado: '' }, sel = { semana: 6, mes: new Date().getMonth(), dia: '' };

function ler() { let t = null; try { t = localStorage.getItem(CHAVE); return t ? D.limpar(JSON.parse(t)) : D.novo(); } catch { if (t) try { localStorage.setItem(CHAVE + '-ruim', t); } catch { /* full */ } return D.novo(); } }
let antes = D.retrato(d);
function salvar() { if (d.livros.some(b => b.estado === 'lido' && !antes.lidos.has(b.id))) setTimeout(reverHistorico); D.carimbar(d, antes); antes = D.retrato(d); C.sujar(); return gravar(); }
function reverHistorico() {
  const novos = D.recompensar(d);
  if (novos.length && salvar()) { const i = novos.filter(x => x.item); avisar(i.length === 1 ? `Item secreto: ${A.ITENS[i[0].item].nome}! Está em Loja, Meus itens.` : i.length ? `${i.length} itens secretos novos em Loja, Meus itens.` : 'Novas conquistas em Números.'); if (i.length) plim(); if (aba !== 'casa' && !folha.open) refaz(); }
}
function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(d)); return true; } catch { avisar('O aparelho não deixou guardar. Faça um backup em Ajustes.'); return false; } }
let tAviso; function avisar(t) { const a = $('#aviso'); a.textContent = t; (folha.open ? folha : leitura.open ? leitura : document.body).append(a); a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => { a.classList.remove('on'); document.body.append(a); }, 3200); }
const n1 = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 }), tempo = (s) => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? `${h}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`; };
const dataPt = (k) => k ? k.split('-').reverse().join('/') : '', livro = (i) => d.livros.find((b) => b.id === i), moeda = (v) => `<span class="preco px">${ic('moeda', 'p')}${n1(v)}</span>`;
let ctx; function som(notas) { if (!d.ajustes.som) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); notas.forEach(([f, t, l = 0.09], i) => { const o = ctx.createOscillator(), g = ctx.createGain(), x = ctx.currentTime + t; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.035, x); g.gain.exponentialRampToValueAtTime(0.0008, x + l); o.connect(g).connect(ctx.destination); o.start(x); o.stop(x + l + 0.02); }); } catch { /* no audio */ } }
const plim = () => som([[988, 0], [1319, 0.08, 0.22]]), miau = () => som([[520, 0, 0.07], [700, 0.06, 0.09], [610, 0.14, 0.14]]);

/* ---------- theme ---------- */
const escuro = matchMedia('(prefers-color-scheme: dark)');
function tema() { const e = d.ajustes.tema === 'escuro' || (d.ajustes.tema === 'auto' && escuro.matches); document.documentElement.dataset.tema = e ? 'escuro' : 'claro'; cor(e ? '#241b26' : '#f6ecd8'); }
function cor(c) { $('meta[name=theme-color]').content = c; window.Casca?.cor?.(c); } escuro.addEventListener('change', tema);

/* ---------- covers ---------- */
const fotos = new Map(); let fila = Promise.resolve();
const carregar = (u) => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => { i.src = ''; no(Error('tempo')); }, 15000); i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); no(Error('capa')); }; i.src = u; });
/** Four covers at a time, last asked first: what is on screen now goes ahead of what was scrolled past. */
const esperaCapa = []; let baixando = 0;
async function capaRemota(c) {
  for (const tamanho of ['M', 'S']) {
    try {
      const img = await carregar(`https://covers.openlibrary.org/b/id/${c}-${tamanho}.jpg?default=false`);
      if (img.width >= 16 && img.height >= 20) return A.capaDeFoto(img);
    } catch { if (!navigator.onLine) break; }
  }
  throw Error('Capa indisponível');
}
function proximaCapa() {
  while (baixando < 4 && esperaCapa.length) {
    const [c, ok, no] = esperaCapa.pop();
    baixando++;
    capaRemota(c).then(ok, no).finally(() => { baixando--; proximaCapa(); });
  }
}
function baixar(c) {
  // Os IDs da Open Library e os ISBNs de 13 dígitos das capas locais não se sobrepõem.
  if (c >= 1e12 || CAPAS_OL.has(c)) return import('./capas-br.js').then(({ CAPAS }) => {
    if (!CAPAS[c]) throw Error('Capa indisponível');
    return CAPAS[c];
  });
  if (!fotos.has(c)) { const p = new Promise((ok, no) => esperaCapa.push([c, ok, no])); fotos.set(c, p); p.catch(() => fotos.delete(c)); queueMicrotask(proximaCapa); } return fotos.get(c); }
const pend = new Map(); let np = 0;
const olho = new IntersectionObserver(es => es.forEach(async ({ target: canvas, isIntersecting }) => {
  if (!isIntersecting) return;
  olho.unobserve(canvas);
  const b = pend.get(canvas.dataset.c);
  pend.delete(canvas.dataset.c);
  if (!b || !canvas.isConnected) return;
  const g = canvas.getContext('2d');
  g.drawImage(A.capaFeita(b), 0, 0);
  if (!b.capa && !b.img) return;
  try {
    const img = await carregar(b.img || (await baixar(b.capa)).url);
    if (!canvas.isConnected) return;
    g.drawImage(img, 0, 0);
    agruparCapa(canvas, true);
  } catch {
    if (canvas.closest('.versao-capa')) {
      const aviso = document.createElement('span');
      aviso.className = 'sub sem-foto';
      aviso.textContent = navigator.onLine ? 'Capa indisponível' : 'Sem rede';
      canvas.replaceWith(aviso);
    }
  }
}));
const capa = (b, cls = '') => { const k = 'c' + np++; pend.set(k, b); return `<canvas class="capa ${cls}" width="32" height="48" data-c="${k}" aria-hidden="true"></canvas>`; };
const ligarCapas = (r) => r.querySelectorAll('canvas[data-c]').forEach((c) => olho.observe(c));
/** Keeps the pixel cover of the books in the library, so the shelf works offline. */
let guardando = false; async function guardarCapas() { if (guardando) return; guardando = true; try { for (const b of d.livros.filter((x) => x.capa && !x.img)) { try { const idCapa = b.capa, r = await baixar(idCapa); if (idCapa !== b.capa || !d.livros.includes(b) || b.img) continue; b.img = r.url; b.cor = r.cor; if (!salvar()) { b.img = ''; break; } } catch { if (!navigator.onLine) break; } } } finally { guardando = false; } }

/* ---------- room ---------- */
const PADRAO = { 'estante-carvalho': [53, 6], janela: [-40, -28], 'sofa-creme': [-22, 46], luminaria: [-77, 20], 'mesa-centro': [-18, 76], criado: [55, 46], lareira: [-38, 5], poltrona: [56, 62], 'poltrona-mostarda': [56, 62], 'sofa-rosa': [-22, 46], 'sofa-azul': [-22, 46], 'tapete-redondo': [-18, 74], 'tapete-listrado': [-18, 74], relogio: [7, -60], luzinhas: [-36, -86], costela: [14, 14], cacto: [18, 12], 'quadro-gato': [8, -28], 'quadro-mar': [6, -30], mapa: [5, -26], prateleira: [3, -24], 'janela-azul': [-40, -28], arranhador: [68, 74], vitrola: [64, 40], globo: [14, 16], pufe: [30, 70], 'pilha-livros': [22, 30], 'cama-pet': [34, 74] };
const conhece = (c) => c.i === 'pet' || !!A.ITENS[c.i]; // another device may already have a newer version, with furniture this one can't draw
const onde = (i) => A.ITENS[i]?.onde || 'chao';
/** Puts a new piece in the room: at its usual place or, when that is taken, where it covers the least. Always in sight. */
function por(i, e = 0) {
  const p = PADRAO[i] || [[-52, 0, 52][d.comodo.length % 3], onde(i) === 'parede' ? -46 : 40], c = { i, x: p[0] + (geo?.cam || 0), y: p[1], ...(e ? { e } : {}) }; d.comodo = d.comodo.filter((x) => x.i !== i);
  if (geo && conhece(c) && onde(i) !== 'tapete') {
    const outros = d.comodo.filter((x) => conhece(x) && onde(x.i) !== 'tapete' || x.i === 'pet').map((x) => caixa(x)), cobre = (b) => outros.reduce((n, o) => n + Math.max(0, Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x)) * Math.max(0, Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y)), 0);
    let b = caixa(c), menor = cobre(b); if (menor > b.w * b.h * 0.08) { const m = geo.W >> 1, ys = onde(i) === 'parede' ? [c.y, -24, -70, -90] : [c.y, 16, 60, 80]; for (const y of ys) for (let x = 20 - m; x <= m - 20; x += 12) { const t = { ...c, x: x + geo.cam, y }, tb = caixa(t); if (tb.x < geo.cam || tb.x + tb.w > geo.cam + geo.W) continue; const n = cobre(tb) * 1.02 + 1; if (n < menor) { menor = n; c.x = t.x; c.y = tb.base; } } }
  }
  d.comodo.push(c); if (!geo || !conhece(c) || onde(i) === 'tapete') return; for (let n = 0; n < 40; n++) { const z = Sala.passar(Sala.ordem(d.comodo.filter(conhece), (x) => caixa(x)), i, 1); if (z === null) break; c.z = z; }
}
function arrumar() { if (!d.comodo) { d.comodo = []; d.itens.filter((i) => A.ITENS[i]).forEach((i) => por(i)); } d.comodo = d.comodo.filter((c) => c.i === 'pet' || d.itens.includes(c.i)); if (d.pet && !d.comodo.some((c) => c.i === 'pet')) d.comodo.push({ i: 'pet', x: -6, y: 33 }); }
let cam = 0, geo = null, quadro = 0, pega = null, coracoes = [], escolhido = '';
function medir(s = $('.sala')) { if (!s) return null; const r = s.getBoundingClientRect(), k = devicePixelRatio || 1, w = Math.round(r.width * k), h = Math.round(r.height * k); if (w < 20 || h < 20) return null; const S = Math.max(1, Math.floor(Math.min(w / 176, h / 172))), W = Math.ceil(w / S), Hh = Math.ceil(h / S), chao = Math.max(Math.min(94, Hh - 50), Math.round(Hh * 0.55)); const L = W + Sala.ampliacoes(d).extra; return { S, k, W, L, H: Hh, chao, w, h, cam: Math.max(0, Math.min(L - W, cam)) }; }
function caixa(c, g = geo, t = new Date()) {
  if (c.i === 'pet' && !edita) { const b = Sala.caixaPet(c, g); if (b) return b; } // away from its saved place
  const s = c.i === 'pet' ? A.pet(d.pet, posePet(), quadro % 9 === 4) : Sala.figura(c.i, t.getHours(), quadro, t.getMinutes()), e = Sala.tamanho(c), w = Math.round(s.width * e * 2) / 2, h = Math.round(s.height * e * 2) / 2, m = g.W >> 1, [a, b] = Sala.limites(c.i, g, h);
  const x = Math.max(8 - m, Math.min(g.L - m - 8, c.x)), y = Math.max(a, Math.min(b, c.y));
  return { s, w, h, x: m + x - (w >> 1), y: g.chao + y - h, base: y };
}
function posePet() { const h = new Date().getHours(); return pega?.i === 'pet' ? 'sentado' : h >= 23 || h < 6 || Math.floor(Date.now() / 240000) % 3 === 2 ? 'dormindo' : 'sentado'; }
const naEstante = () => { const l = d.livros.filter((b) => b.estado === 'lido' || b.estado === 'lendo'); return l.sort((a, b) => (a.fim || (a.estado === 'lendo' ? '9' : '0')).localeCompare(b.fim || (b.estado === 'lendo' ? '9' : '0')) || a.criado - b.criado) && (d.ordem === 'data' ? l : D.ordenar(l, d.ordem)); };
const cena = (g, t = new Date()) => ({ comodo: d.comodo.filter(conhece), parede: d.parede, piso: d.piso, livros: naEstante(), hora: t.getHours(), edita, escolhido, coracoes, caixa: (c) => caixa(c, g, t) });
function pintar() { const cv = $('.sala canvas'); geo = medir(); if (!cv || !geo) return; cam = geo.cam; if (edita) { const b = $('.bandeja'); b.style.top = $('.sala').getBoundingClientRect().bottom + 'px'; } coracoes = coracoes.filter((c) => c.v-- > 0); Sala.pintar(cv, geo, cena(geo)); setas(); }
let quadroPedido = 0; const logo = () => { quadroPedido ||= requestAnimationFrame(() => { quadroPedido = 0; pintar(); }); }; // at most one drawing per frame while dragging
/* A room wider than the screen slides sideways. */
function setas() { const e = $('.desliza.esq'), f = $('.desliza.dir'); if (e && geo) { e.hidden = geo.cam <= 0; f.hidden = geo.cam >= geo.L - geo.W; } }
function rolar(x) { if (!geo) return; cam = geo.cam = Math.max(0, Math.min(geo.L - geo.W, Math.round(x))); Sala.rolar(cam); setas(); }
let indo = 0; function rolarAte(x) { cancelAnimationFrame(indo); if (!geo) return; const a = cam, b = Math.max(0, Math.min(geo.L - geo.W, Math.round(x))); if (calmo.matches) return rolar(b); const t0 = performance.now(), f = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 260)); rolar(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) indo = requestAnimationFrame(f); }; indo = requestAnimationFrame(f); }
const focar = (i) => { const c = d.comodo.find((x) => x.i === i); if (c && geo) rolarAte(Sala.verCaixa(caixa(c), geo)); };
/* Tools for the selected piece. */
const pecas = () => Sala.ordem(d.comodo.filter(conhece), (c) => caixa(c));
function ferramentas() {
  const f = $('#ferr'); if (!f) return; const c = d.comodo.find((x) => x.i === escolhido); f.hidden = !c; $('#dica').hidden = !!c; $('.bandeja').querySelectorAll('.obj[data-a=por]').forEach((b) => { b.setAttribute('aria-pressed', d.comodo.some((x) => x.i === b.dataset.v)); b.classList.toggle('sel', b.dataset.v === escolhido); });
  if (!c || !geo) return; const l = pecas(), s = caixa(c).s, pode = { frente: Sala.passar(l, c.i, 1) !== null, tras: Sala.passar(l, c.i, -1) !== null, menor: Sala.outroTamanho(c, -1, s), maior: Sala.outroTamanho(c, 1, s), tiraitem: c.i !== 'pet' }; for (const b of f.children) b.disabled = !pode[b.dataset.a];
}
const escolher = (i) => { escolhido = i; ferramentas(); };
function camadaDe(dir) { const c = d.comodo.find((x) => x.i === escolhido), z = c && Sala.passar(pecas(), c.i, dir); if (z == null) return; c.z = z; salvar(); pintar(); ferramentas(); }
function tamanhoDe(dir) { const c = d.comodo.find((x) => x.i === escolhido), e = c && Sala.outroTamanho(c, dir, caixa(c).s); if (!e) return; c.e = e; c.y = caixa(c).base; salvar(); pintar(); ferramentas(); }
/** Draws as if `k` had just been bought, then puts everything back. Nothing is saved. */
function simular(k, f, e = 0) {
  const antesD = [d.comodo, d.pet, d.parede, d.piso], antesE = [edita, escolhido];
  d.comodo = d.comodo.slice(); edita = false; escolhido = ''; if (k.startsWith('pet:')) d.pet = k.slice(4); else if (k.includes(':')) { const [t, x] = k.split(':'); d[t] = x; } else por(k, e);
  if (d.pet && !d.comodo.some((c) => c.i === 'pet')) d.comodo.push({ i: 'pet', x: -6, y: 33 });
  try { f(); } finally { [d.comodo, d.pet, d.parede, d.piso] = antesD; [edita, escolhido] = antesE; }
}
Sala.ligar({ d: () => d, geo: () => geo, caixa: (c) => caixa(c), quadro: () => quadro, pintar: () => pintar(), naSala: () => aba === 'casa' && !edita && !leitura.open && !!$('.sala'), avisar: (t) => avisar(t), medir: (s) => medir(s), cena, simular, som, info: (k) => ({ ...compra(k), moedas: d.moedas }) });
setInterval(() => { if (document.hidden) return; if (!calmo.matches) quadro++; if (leitura.open) relogio(); else if (aba === 'casa' && (!calmo.matches || Date.now() % 30000 < 600)) pintar(); }, 550);
new ResizeObserver(() => { if (aba === 'casa') pintar(); }).observe(tela);
const ponto = (e) => { const r = $('.sala canvas').getBoundingClientRect(); return [(e.clientX - r.left) * geo.k / geo.S + geo.cam, (e.clientY - r.top) * geo.k / geo.S]; };
function embaixo(x, y) { return pecas().reverse().find(({ c, b }) => { const f = c.i === 'pet' ? 4 : Math.max(1, (22 - Math.min(b.w, b.h)) / 2); return x >= b.x - f && x < b.x + b.w + f && y >= b.y - f && y < b.y + b.h + f; })?.c; }
let puxa = null, puxou = false, borda = 0; // sliding the view; a slide is not a tap
tela.addEventListener('pointerdown', (e) => {
  if (!e.target.matches('.sala canvas') || !geo) return; const [x, y] = ponto(e), c = embaixo(x, y); cancelAnimationFrame(indo); puxou = false; puxa = null;
  if (edita) {
    escolher(c?.i || '');
    if (c) { const dono = caixa(c), pt = d.comodo.find((p) => p.i === 'pet'), pb = pt && caixa(pt), leva = pt && c !== pt && Sala.lugar(c.i) === 'chao' && pb.x + 8 > dono.x && pb.x + 8 < dono.x + dono.w && pt.y < c.y && pt.y > c.y - dono.h + 8 ? [pt, pt.x - c.x, pt.y - c.y] : null; pega = { i: c.i, c, dx: x - c.x, dy: y - dono.base, leva, e, x0: e.clientX, y0: e.clientY, andou: false }; } pintar();
  }
  if (!pega && geo.L > geo.W && !(Sala.mirando() && Sala.noChao(y))) puxa = { x: e.clientX, cam };
  if (pega || puxa) try { e.target.setPointerCapture(e.pointerId); } catch { /* gone */ }
});
function levar() { const [x, y] = ponto(pega.e), c = pega.c, m = geo.W >> 1; c.x = Math.round(Math.max(8 - m, Math.min(geo.L - m - 8, x - pega.dx))); c.y = Math.round(y - pega.dy); c.y = caixa(c).base; if (pega.leva) { const [p, px, py] = pega.leva; p.x = c.x + px; p.y = c.y + py; } logo(); }
tela.addEventListener('pointermove', (e) => {
  if (!geo) return; if (puxa) { const dx = e.clientX - puxa.x; if (!puxou && Math.abs(dx) < 8) return; puxou = true; return rolar(puxa.cam - dx * geo.k / geo.S); }
  if (!pega) return; if (!pega.andou && Math.hypot(e.clientX - pega.x0, e.clientY - pega.y0) < 4) return; pega.andou = true; pega.e = e; levar();
  const dir = () => { const v = ponto(pega.e)[0] - geo.cam; return v < 14 ? -1 : v > geo.W - 14 ? 1 : 0; }; // held at the edge: the view follows
  if (dir() && geo.L > geo.W && !borda) borda = setInterval(() => { const k = pega && dir(); if (!k) { clearInterval(borda); borda = 0; return; } rolar(cam + k * 4); levar(); }, 40);
});
const mira = (e) => { if (!edita && geo && e.target.matches('.sala canvas') && Sala.mirar(...ponto(e), e.type) && e.type === 'pointerdown') try { e.target.setPointerCapture(e.pointerId); } catch { /* gone */ } };
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) tela.addEventListener(t, mira);
const soltar = () => { puxa = null; if (pega) { const a = pega.andou; pega = null; if (a) { salvar(); pintar(); } ferramentas(); } }; tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
tela.addEventListener('keydown', (e) => { if (!edita || !e.target.matches('.sala canvas') || !escolhido) return; const v = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key], c = d.comodo.find((x) => x.i === escolhido); if (!v || !c) return; e.preventDefault(); const m = geo.W >> 1; c.x = Math.max(8 - m, Math.min(geo.L - m - 8, c.x + v[0])); c.y = caixa(c).base + v[1]; c.y = caixa(c).base; salvar(); pintar(); rolar(Sala.verCaixa(caixa(c), geo)); ferramentas(); });
tela.addEventListener('click', (e) => { if (!e.target.matches('.sala canvas') || edita || !geo || puxou) return; const c = embaixo(...ponto(e)); if (c?.i !== 'pet' && Sala.noChao(ponto(e)[1])) return; if (c?.i === 'pet') { const b = caixa(c); coracoes.push({ x: b.x + 9, y: b.y, v: 6 }, { x: b.x + 2, y: b.y + 5, v: 5 }); miau(); window.Casca?.vibrar?.(20, 60); pintar(); } else if (A.ITENS[c?.i]?.estante) ir('estante'); else Sala.tocar(c, ...ponto(e)); });

/* ---------- screens ---------- */
const ABAS = [['casa', 'casa', 'Início'], ['estante', 'estante', 'Estante'], ['livros', 'lupa', 'Livros'], ['loja', 'loja', 'Loja'], ['numeros', 'grafico', 'Números']];
function ir(a) { Sala.fecharVer(); Sala.parar(); aba = a; edita = false; escolhido = ''; desenhar(); tela.scrollTop = 0; }
function desenhar() { for (const k of pend.keys()) if (!folha.querySelector(`[data-c="${k}"]`)) pend.delete(k); $('#abas').innerHTML = ABAS.map(([k, i, n]) => `<button data-a="ir" data-v="${k}" ${aba === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join(''); tela.innerHTML = { casa, estante, livros, loja: lojaTela, numeros }[aba](); figuras(tela); ligarCapas(tela); document.body.classList.toggle('edita', edita); if (aba === 'casa') pintar(); if (edita) ferramentas(); }
function figuras(r) { r.querySelectorAll('[data-fig]').forEach((e) => { const k = e.dataset.fig, teto = e.closest('.bandeja') ? [60, 52] : [84, 66], c = k.startsWith('pet:') ? A.pet(k.slice(4)) : A.ITENS[k].f(21, 0, 10), n = A.tela(c.width, c.height); n.getContext('2d').drawImage(c, 0, 0); const z = Math.min(A.ITENS[k]?.miniatura || 3, Math.max(1, Math.floor(Math.min(teto[0] / c.width, teto[1] / c.height) * 2) / 2)); n.style.width = c.width * z + 'px'; n.setAttribute('aria-hidden', 'true'); e.append(n); }); r.querySelectorAll('[data-fundo]').forEach((c) => { const [t, k] = c.dataset.fundo.split(':'); A.fundo(c.getContext('2d'), c.width, c.height, t === 'parede' ? 44 : 0, t === 'parede' ? k : 'creme', t === 'piso' ? k : 'tabua'); }); }
const atual = () => livro(d.timer?.livro) || d.livros.filter((b) => b.estado === 'lendo').sort((a, b) => ultima(b) - ultima(a))[0], ultima = (b) => Math.max(b.aberto || 0, b.criado || 0, ...d.sessoes.filter((s) => s.livro === b.id).map((s) => s.t));
function casa() {
  const o = D.ofensiva(d), b = atual(), m = D.porDia(d)[D.dia()], feito = Math.floor((m?.seg || 0) / 60);
  const topo = edita ? `<div class="topo"><div class="abinhas">${[['itens', 'Itens'], ['parede', 'Parede'], ['piso', 'Piso']].map(([k, n]) => `<button class="chip" data-a="decora" data-v="${k}" aria-pressed="${decora === k}">${n}</button>`).join('')}</div><button class="b acao" data-a="pronto">${ic('certo')}Pronto</button></div>` : '';
  return `<div class="casa">${topo || `<div class="topo"><div class="conta"><button class="placar px ${o.leu ? '' : 'apagado'}" data-a="ofensiva" aria-label="${o.n} ${o.n === 1 ? 'dia seguido' : 'dias seguidos'}">${ic('fogo')}${o.n}</button><span class="sub">${feito >= d.metas.minutos ? 'meta feita' : `${feito} de ${d.metas.minutos} min`}</span></div><div class="conta"><button class="placar px" data-a="ir" data-v="loja" aria-label="${d.moedas} moedas">${ic('moeda')}${n1(d.moedas)}</button><button class="icb" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div></div>`}
  <div class="sala ${edita ? 'edita' : ''}"><canvas ${edita ? 'tabindex="0"' : ''} role="img" aria-label="Seu cômodo, com ${naEstante().length} livros na estante${d.nomePet ? ' e ' + esc(d.nomePet) : ''}"></canvas><button class="icb desliza esq" data-a="rola" data-v="-1" aria-label="Ver à esquerda" hidden>${ic('volta')}</button><button class="icb desliza dir" data-a="rola" data-v="1" aria-label="Ver à direita" hidden>${ic('volta')}</button>${edita ? '' : `<button class="icb" data-a="decorar" aria-label="Decorar">${ic('pincel')}</button>${Sala.botaoLaser(d)}`}</div>${edita ? bandeja() : ''}${b ? `<div class="agora"><button data-a="livro" data-v="${b.id}" aria-label="Ver ${esc(b.titulo)}">${capa(b)}</button><button class="t" data-a="trocar"><h2>${esc(b.titulo)}</h2><span class="sub" style="font-family:Atkinson">${D.onde(b) || esc(b.autor)}</span>${b.paginas || b.modo === 'pct' ? `<div class="prog"><i style="width:${D.pct(b)}%"></i></div>` : ''}</button><button class="b acao" data-a="ler" data-v="${b.id}">${ic('play')}${d.timer ? 'Voltar' : b.formato === 'A' ? 'Timer' : 'Ler'}</button></div>` : `<div class="agora"><div class="vazio"><h2>Nenhum livro aberto</h2><span class="sub">Escolha o que você está lendo.</span></div><button class="b acao" data-a="ir" data-v="livros">${ic('mais')}Livro</button></div>`}</div>`;
}
/** Below the room, over the space of the book and the tabs, so the room keeps the size it has outside. */
let decora = 'itens';
function bandeja() {
  const bt = (k, i, n) => `<button data-a="${k}">${ic(i)}${n}</button>`, L = decora === 'parede' ? A.PAREDES : A.PISOS;
  const l = decora === 'itens' ? d.itens.filter((i) => A.ITENS[i]).reverse().map((i) => `<button class="obj" data-a="por" data-v="${i}" aria-label="${A.ITENS[i].nome}" data-fig="${i}"></button>`) : Object.keys(L).filter((k) => !L[k].preco || d.itens.includes(`${decora}:${k}`)).map((k) => `<button class="obj cor" data-a="${decora}" data-v="${k}" aria-pressed="${d[decora] === k}" aria-label="${L[k].nome}"><canvas width="64" height="56" data-fundo="${decora}:${k}"></canvas></button>`);
  return `<div class="bandeja"><div id="ferr" class="ferr" hidden>${bt('tras', 'atras', 'Trás')}${bt('frente', 'frente', 'Frente')}${bt('menor', 'menos', 'Menor')}${bt('maior', 'mais', 'Maior')}${bt('tiraitem', 'fecha', 'Tirar')}</div><p id="dica" class="sub">${decora === 'itens' ? 'Toque num item para colocar. Na sala, arraste.' : 'Toque para trocar.'}</p><div class="chips">${l.join('')}</div></div>`;
}
const naTela = () => D.ordenar(d.livros.filter((b) => b.estado === filtro.estado && (filtro.estado !== 'lido' || !filtro.ano || b.fim.startsWith(filtro.ano))), d.ordem);
function estante() {
  const anos = [...new Set(d.livros.filter((b) => b.estado === 'lido' && b.fim).map((b) => b.fim.slice(0, 4)))].sort().reverse(), l = naTela();
  const vazio = { lido: 'Os livros que você terminar ficam aqui.', lendo: 'Nenhum livro aberto.', quero: 'Guarde aqui o que quer ler depois.', parado: 'Nenhum livro parado.' }[filtro.estado];
  return `<div class="pag"><div class="topo"><h1>Estante</h1><button class="b" data-a="importar">Importar</button></div><div class="chips">${Object.entries({ lido: 'Lidos', lendo: 'Lendo', quero: 'Quero ler', parado: 'Parei' }).map(([k, n]) => `<button class="chip" data-a="filtro" data-v="${k}" aria-pressed="${filtro.estado === k}">${n} ${d.livros.filter((b) => b.estado === k).length}</button>`).join('')}</div>
  ${filtro.estado === 'lido' && anos.length ? `<div class="chips">${['', ...anos].map((a) => `<button class="chip" data-a="ano" data-v="${a}" aria-pressed="${filtro.ano === a}">${a || 'Todos'}</button>`).join('')}</div>` : ''}
  ${l.length > 1 ? `<label class="ordem"><span class="sub">Ordem</span><select id="ordem">${Object.entries(D.ORDENS).map(([k, n]) => `<option value="${k}" ${d.ordem === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${d.ordem === 'minha' ? '<p class="sub">Segure um livro e arraste.</p>' : ''}` : ''}
  <div class="prateleiras ${d.ordem === 'minha' ? 'solta' : ''}">${l.map((b) => `<button data-a="livro" data-v="${b.id}" aria-label="${esc(b.titulo)}, ${esc(b.autor)}">${capa(b)}</button>`).join('')}</div>${l.length ? '' : `<p class="sub">${vazio}</p>`}</div>`;
}
/* Moving books by hand: hold and drag, or Shift and the arrows. */
let leva = null, levou = false;
tela.addEventListener('change', (e) => { if (e.target.id === 'ordem') { d.ordem = e.target.value; salvar(); refaz(); $('#ordem')?.focus(); } });
function pegarLivro() { if (!leva) return; leva.on = levou = true; leva.el.classList.add('levado'); window.Casca?.vibrar?.(20, 60); }
function largarLivro(vale) {
  const v = leva; leva = null; if (!v) return; clearTimeout(v.t); clearInterval(v.r); if (!v.on) return; v.el.classList.remove('levado'); v.el.style.transform = ''; const alvo = v.alvo; $('.prateleiras .aqui, .prateleiras .depois')?.classList.remove('aqui', 'depois');
  if (!vale || !alvo) return; const l = naTela(), b = livro(v.el.dataset.v), j = l.indexOf(livro(alvo.el.dataset.v)) + (alvo.depois ? 1 : 0); if (l[j] === b) return; D.mover(l, b, l[j]); salvar(); refaz();
}
function arrastarLivro() {
  const v = leva; if (!v?.on) return; v.el.style.transform = `translate(${v.x - v.x0}px, ${v.y - v.y0 + tela.scrollTop - v.rolou}px)`; $('.prateleiras .aqui, .prateleiras .depois')?.classList.remove('aqui', 'depois');
  const e = document.elementsFromPoint(v.x, v.y).map((n) => n.closest?.('.prateleiras button')).find((n) => n && n !== v.el); v.alvo = null; if (e) { const r = e.getBoundingClientRect(), depois = v.x > r.x + r.width / 2; v.alvo = { el: e, depois }; e.classList.add(depois ? 'depois' : 'aqui'); }
}
tela.addEventListener('pointerdown', (e) => {
  levou = false; const el = e.target.closest('.prateleiras.solta button'); if (!el || e.button) return; leva = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, rolou: tela.scrollTop, mouse: e.pointerType === 'mouse', on: false, alvo: null };
  if (!leva.mouse) leva.t = setTimeout(pegarLivro, 260); leva.r = setInterval(() => { if (!leva?.on) return; const r = tela.getBoundingClientRect(), k = leva.y < r.top + 60 ? -10 : leva.y > r.bottom - 60 ? 10 : 0; if (k) { tela.scrollTop += k; arrastarLivro(); } }, 30);
});
addEventListener('pointermove', (e) => { if (!leva || e.pointerId !== leva.id) return; leva.x = e.clientX; leva.y = e.clientY; if (!leva.on) { if (Math.hypot(leva.x - leva.x0, leva.y - leva.y0) < 8) return; if (!leva.mouse) return largarLivro(false); pegarLivro(); } arrastarLivro(); });
addEventListener('pointerup', () => largarLivro(true)); addEventListener('pointercancel', () => largarLivro(false));
tela.addEventListener('touchmove', (e) => { if (leva?.on && e.cancelable) e.preventDefault(); }, { passive: false }); tela.addEventListener('contextmenu', (e) => { if (e.target.closest('.prateleiras.solta')) e.preventDefault(); });
tela.addEventListener('click', (e) => { if (levou) { levou = false; e.stopPropagation(); e.preventDefault(); } }, true);
tela.addEventListener('keydown', (e) => { const el = e.target.closest('.prateleiras.solta button'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!el || !k || !e.shiftKey) return; e.preventDefault(); const l = naTela(), b = livro(el.dataset.v), i = l.indexOf(b) + k; if (i < 0 || i >= l.length) return; D.mover(l, b, l[k > 0 ? i + 1 : i]); salvar(); refaz(); tela.querySelector(`.prateleiras [data-v="${b.id}"]`).focus(); });
const pop = (b) => D.popularidade(cat, b, LISTAS.brasil, CONTADOS), lugar = (n) => n1(n) + 'º';
/** Short, for a search result: overall and the best of the other two. */
const popCurta = (b) => { const p = pop(b); if (!p) return ''; const br = p.brasil && (!p.genero || p.brasil < p.genero), x = [p.geral && `${lugar(p.geral)} no geral`, br ? `${lugar(p.brasil)} no Brasil` : p.genero && `${lugar(p.genero)} em ${p.nome}`].filter(Boolean); return `<span class="por">${x.join(' · ')}</span>`; };
const popTabela = (b) => { const p = pop(b); return p ? `<div><p class="sub">Popularidade entre os ${n1(cat.length)} livros</p><div class="pop">${[[p.geral, 'no geral'], [p.genero, `em ${p.nome}`], [p.brasil, 'no Brasil']].filter((x) => x[0]).map(([n, r]) => `<span><b>${lugar(n)}</b>${r}</span>`).join('')}</div></div>` : ''; };
const linha = (b, a, v, extra = '') => `<button class="linha" data-a="${a}" data-v="${v}">${capa(b)}<span><h3>${esc(b.titulo)}</h3><span class="sub">${[esc(b.autor), b.formato === 'A' ? 'Audiolivro' : b.paginas ? `${b.paginas} p.` : ''].filter(Boolean).join(' · ')}</span>${extra}</span>${D.achar(d, b) ? ic('certo') : ic('mais')}</button>`;
let tok = null; const doTok = () => { if (!tok) { const m = new Map(BOOKTOK.map((k) => [k, null])); for (const b of cat) { const k = `${b.titulo}|${b.autor}`; if (m.has(k) && !m.get(k)) m.set(k, b); } tok = [...m.values()].filter(Boolean); } return tok; };
let mostra = [], top = 'voce', quantos = 10;
const TOPS = { voce: ['Para você'], alta: ['Em alta', 'Mais guardados e lidos nos últimos seis meses, na Open Library.'], booktok: ['BookTok', 'Os mais citados em rankings do BookTok, de 2021 a 2026.'], mundo: ['Mais lidos', 'Livros com mais leitores no mundo, na Open Library.'], brasil: ['No Brasil', 'Livros com mais edições brasileiras registradas na Open Library.'], nota: ['Bem avaliados', 'Melhores notas dos leitores da Open Library.'], nobel: ['Nobel', 'Autores que ganharam o Nobel de Literatura.'], booker: ['Booker', 'Vencedores do Booker Prize.'], pulitzer: ['Pulitzer', 'Vencedores do Pulitzer de ficção.'] };
function livros() { return `<div class="pag"><h1>Livros</h1><label class="busca">${ic('lupa')}<input type="search" id="q" value="${esc(q)}" placeholder="Título, autor ou ISBN" aria-label="Buscar livro" autocomplete="off" enterkeyhint="search"></label><div id="res" class="pag" style="padding:0;width:100%">${resultado()}</div></div>`; }
function resultado() {
  mostra = []; const L = (l, f) => `<div class="lista">${l.map((x) => { const b = x.livro || x; mostra.push(b); return linha(b, 'previa', mostra.length - 1, f ? f(x) : ''); }).join('')}</div>`;
  if (q.trim()) {
    const loc = achados.q === q.trim() && achados.edicao ? [achados.edicao] : D.buscar(cat, q);
    const ks = new Set(loc.map(D.chave)), rede = achados.q === q.trim() ? achados.lista.filter((b) => !ks.has(D.chave(b))) : [];
    return `${loc.length ? L(loc, popCurta) : ''}${rede.length ? `<h2>Na Open Library</h2>${L(rede, popCurta)}` : ''}${achados.estado && achados.q === q.trim() ? `<p class="sub" role="status">${achados.estado}</p>` : ''}<button class="b" data-a="criar">${ic('mais')}Criar este livro</button>`;
  }
  const dela = (b) => !genero || b.genero === genero, voce = top === 'voce'; let l, vazio = '';
  if (voce) { l = D.sugerir(d, cat, 50, dela); if (!l.length) { vazio = d.livros.some((b) => b.estado !== 'quero') ? '' : 'Marque um livro como lido e as sugestões aparecem aqui. Por enquanto, estes são os mais lidos.'; l = cat.filter((b) => dela(b) && b.n < 2).slice(0, 50); } }
  else l = (top === 'mundo' ? cat : top === 'booktok' ? doTok() : LISTAS[top].map((i) => cat[i])).filter(dela).slice(0, 100);
  const chip = (a, v, n, on) => `<button class="chip" data-a="${a}" data-v="${v}" aria-pressed="${on}">${n}</button>`;
  return `<div class="chips" data-rola="top">${Object.entries(TOPS).map(([k, x]) => chip('top', k, x[0], top === k)).join('')}</div><div class="chips" data-rola="genero">${D.GENEROS.map((x) => chip('genero', x, x, genero === x)).join('')}</div><p class="sub">${vazio || (voce ? 'Pelo gênero, pelo tema e pela nota do que você leu.' : TOPS[top][1])}</p>${l.length ? L(l.slice(0, quantos), (x) => `<span class="por">${x.por ? `${x.serie ? 'Continua' : 'Porque você leu'} ${esc(x.por.titulo)}` : voce ? '' : `${l.indexOf(x) + 1}º`}</span>`) : '<p class="ficha">Nenhum livro desse gênero nesta lista.</p>'}${l.length > quantos ? `<button class="b" data-a="vermais">${ic('mais')}Ver mais</button>` : ''}`;
}
/** Someone who read a book of that world pays half in its collection. */
const leuTema = (c) => T.COLECOES[c] && T.casa(T.COLECOES[c], d.livros, D.norm);
function metade(k, preco, descontos) {
  const tema = T.colecaoDe(k);
  if (!tema) return preco;
  if (!descontos) return leuTema(tema) ? preco / 2 : preco;
  if (!descontos.has(tema)) descontos.set(tema, !!leuTema(tema));
  return descontos.get(tema) ? preco / 2 : preco;
}
function temasTela(bt) {
  const c = T.COLECOES[colecao];
  if (!c) return `<div class="grade temas">${Object.entries(T.COLECOES).map(([k, v]) => [k, v, leuTema(k)]).sort((a, b) => !!b[2] - !!a[2]).map(([k, v, l]) => { const n = [...v.itens, ...v.fundos], m = n.filter((x) => d.itens.includes(x)).length; return `<button class="item" data-a="colecao" data-v="${k}"><span class="fig"><span data-fig="${v.itens[0]}"></span></span><span>${v.nome}</span><span class="por px">${l ? 'Metade do preço' : m ? `${m} de ${n.length}` : `${n.length} itens`}</span></button>`; }).join('')}</div>`;
  const l = leuTema(colecao); return `<div class="topo"><h2>${c.nome}</h2><button class="b" data-a="colecao" data-v="">${ic('volta')}Temas</button></div>${l ? `<p class="sub">Metade do preço, porque você leu ${esc(l.titulo)}.</p>` : ''}${cartoes(bt, [...c.itens, ...c.fundos])}`;
}
const nomesLoja = () => ({ laser: Sala.LASER.nome, ampliar: 'Ampliar a sala', ...Object.fromEntries(Object.entries(A.ITENS).filter(([, t]) => !t.exclusivo).map(([k, t]) => [k, t.nome])), ...Object.fromEntries([['parede', A.PAREDES], ['piso', A.PISOS]].flatMap(([t, l]) => Object.entries(l).map(([k, v]) => [`${t}:${k}`, v.nome]))), ...Object.fromEntries(Object.entries(A.PETS).map(([k, t]) => ['pet:' + k, t.nome])) });
const figura = (k) => k === 'folga' || k === 'laser' || k === 'ampliar' ? ic(k, 'g') : /^(parede|piso):/.test(k) ? `<canvas class="amostra" width="64" height="56" data-fundo="${k}"></canvas>` : `<span data-fig="${k}"></span>`;
function achadosLoja(bt) {
  const l = Etq.buscarItens(ql, nomesLoja(), T.COLECOES, T.colecaoDe, D.norm);
  return l.length ? `<p class="sub" role="status">${l.length} ${l.length === 1 ? 'item' : 'itens'}</p>${cartoes(bt, l)}` : '<p class="ficha">Nenhum item para essa busca. Tente o nome do livro, da saga ou do objeto.</p>';
}
const etiquetas = (k) => { const l = Etq.tagsDe(k, T.colecaoDe(k)); return l.length ? `<div><p class="sub" style="margin-bottom:6px">Combina com</p><div class="chips quebra">${l.map((x) => `<button class="chip" data-a="tag" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''; };
/** Furniture, wallpaper, floors and pets not owned yet can be seen in the room before buying. */
const temPrevia = (k, tem) => !tem && k !== 'folga' && k !== 'laser' && k !== 'ampliar';
const comOlho = (k, nome, tem, h) => temPrevia(k, tem) ? `<div class="cartao">${h}<button class="ver" data-a="ver" data-v="${k}" aria-label="Ver ${nome} na sala">${ic('olho')}Ver</button></div>` : h;
function pintaLoja() { const r = $('#loja'); if (!r) return; const n = document.createElement('div'); n.innerHTML = lojaTela(); r.innerHTML = n.querySelector('#loja').innerHTML; figuras(r); }
const existe = (k) => { const [t, x] = k.split(':'); return !!(t === 'parede' ? A.PAREDES[x] : t === 'piso' ? A.PISOS[x] : t === 'pet' ? A.PETS[x] : A.ITENS[k] || k === 'laser'); };
function cartoes(bt, l) {
  // One bookshelf scan per theme, scoped to this render so the next purchase always gets a fresh price.
  const descontos = new Map();
  return `<div class="grade">${l.map(k => {
    const c = compra(k, descontos);
    return bt(k, c.nome, c.preco, c.tem, figura(k));
  }).join('')}</div>`;
}
function desejosTela(bt) {
  const l = d.desejos.filter((k) => existe(k) && !compra(k).tem).reverse(), soma = l.reduce((n, k) => n + compra(k).preco, 0), f = soma - d.moedas;
  return l.length ? `<p class="sub">${n1(l.length)} ${l.length === 1 ? 'item' : 'itens'}, ${n1(soma)} moedas. ${f > 0 ? `Faltam ${n1(f)}.` : 'Você já pode comprar tudo.'}</p>${cartoes(bt, l)}` : '<p class="ficha">Nenhum desejo ainda. Abra um item da loja e toque em Quero este.</p>';
}
/** Everything the person owns, by kind, newest first. */
function meusTela(bt) {
  const l = [...d.itens].reverse().filter(existe), g = [['Secretos', l.filter((k) => A.ITENS[k]?.exclusivo)], ['Móveis e objetos', l.filter((k) => A.ITENS[k] && !A.ITENS[k].exclusivo && onde(k) === 'chao')], ['Parede', l.filter((k) => A.ITENS[k] && !A.ITENS[k].exclusivo && onde(k) === 'parede')], ['Tapetes', l.filter((k) => onde(k) === 'tapete')], ['Papel e piso', l.filter((k) => k.includes(':'))], ['Bichos', [...d.pets.filter((k) => A.PETS[k]).map((k) => 'pet:' + k), ...l.filter((k) => k === 'laser')]]].filter((x) => x[1].length), n = g.reduce((t, x) => t + x[1].length, 0);
  return `<p class="sub">${n1(n)} ${n === 1 ? 'item' : 'itens'} na sua coleção.</p>${g.map(([t, x]) => `<h2>${t} · ${x.length}</h2>${cartoes(bt, x)}`).join('')}`;
}
let revestimento = '';
function lojaTela() {
  const L = { temas: 'Temas', desejos: 'Desejos', meus: 'Meus itens', moveis: 'Móveis', parede: 'Objetos de parede', tapete: 'Tapetes', fundo: 'Pisos e papéis', pets: 'Bichos', extra: 'Folga' }, tipo = { moveis: 'chao', parede: 'parede', tapete: 'tapete' }[loja]; let it;
  const bt = (k, nome, preco, tem, fig) => comOlho(k, nome, tem, `<button class="item" data-a="comprar" data-v="${k}"><span class="fig">${fig}</span><span>${nome}</span>${tem ? '<span class="por px">É seu</span>' : moeda(preco)}${!tem && d.desejos.includes(k) ? ic('coracao', 'quer') : ''}</button>`);
  if (tipo) it = Object.keys(A.ITENS).filter(k => !A.ITENS[k].exclusivo && onde(k) === tipo);
  else if (loja === 'pets') it = [...Object.keys(A.PETS).map(k => 'pet:' + k), 'laser'];
  else if (loja === 'extra') it = ['folga'];
  else it = [];
  const fundos = () => {
    const opcoes = [['', 'Tudo'], ['piso', 'Pisos'], ['parede', 'Papéis de parede']];
    const filtros = opcoes.map(([k, n]) => `<button class="chip" data-a="revestimento" data-v="${k}" aria-pressed="${revestimento === k}">${n}</button>`).join('');
    return `<div class="chips">${filtros}</div>`
      + (revestimento ? '' : `<div class="ampliacao">${cartoes(bt, ['ampliar'])}</div>`)
      + (revestimento === 'parede' ? '' : '<h2>Pisos</h2>' + cartoes(bt, Object.keys(A.PISOS).map(k => 'piso:' + k)))
      + (revestimento === 'piso' ? '' : '<h2>Papéis de parede</h2>' + cartoes(bt, Object.keys(A.PAREDES).map(k => 'parede:' + k)));
  };
  return `<div class="pag"><div class="topo"><h1>Loja</h1><span class="placar px">${ic('moeda')}${n1(d.moedas)}</span></div><label class="busca">${ic('lupa')}<input type="search" id="ql" value="${esc(ql)}" placeholder="Item, livro ou saga" aria-label="Buscar na loja" autocomplete="off" enterkeyhint="search"></label><div id="loja" class="pag" style="padding:0;width:100%">${ql.trim() ? achadosLoja(bt) : `<div class="chips">${Object.entries(L).map(([k, n]) => `<button class="chip" data-a="loja" data-v="${k}" aria-pressed="${loja === k}">${n}</button>`).join('')}</div>${loja === 'temas' ? temasTela(bt) : loja === 'desejos' ? desejosTela(bt) : loja === 'meus' ? meusTela(bt) : loja === 'fundo' ? fundos() : cartoes(bt, it)}${loja === 'extra' ? `<p class="sub">A folga cobre sozinha um dia sem ler e salva a ofensiva. Você tem ${d.folgas} de 3.</p>` : '<p class="sub">Cada minuto lido vale 1 moeda.</p>'}`}</div></div>`;
}
const SEM = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], MESL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
function colunas(vals, rot, nomes, s, a, alvo) { const mx = Math.max(1, alvo || 0, ...vals); return `<div class="graf">${alvo ? `<div class="alvo" style="bottom:calc(22px + (100% - 22px) * ${alvo / mx})"></div>` : ''}${vals.map((v, i) => `<button data-a="${a}" data-v="${i}" aria-pressed="${s === i}" aria-label="${nomes[i]}"><span class="col" style="height:${v ? Math.max(3, v / mx * 100) : 0}%"></span>${rot[i]}</button>`).join('')}</div>`; }
function numeros() {
  const r = D.resumo(d), pd = D.porDia(d), hoje = D.dia(), ano = hoje.slice(0, 4), dias = [...Array(7)].map((_, i) => D.somaDia(hoje, i - 6)), min = dias.map((k) => Math.round((pd[k]?.seg || 0) / 60)), ds = dias.map((k) => new Date(k + 'T12:00').getDay());
  const lidosAno = d.livros.filter((b) => b.estado === 'lido' && b.fim.startsWith(ano)), pm = MES.map((_, i) => lidosAno.filter((b) => +b.fim.slice(5, 7) === i + 1).length), ng = {}; d.livros.filter((b) => b.estado === 'lido').forEach((b) => { ng[b.genero] = (ng[b.genero] || 0) + 1; }); const gs = Object.entries(ng).sort((a, b) => b[1] - a[1]), top = gs.slice(0, 6), resto = gs.slice(6).reduce((a, x) => a + x[1], 0); if (resto) top.push(['Demais', resto]);
  const [a, m] = mes.split('-').map(Number), n = new Date(a, m, 0).getDate(), ini = new Date(a, m - 1, 1).getDay(), dk = sel.dia.startsWith(mes) ? sel.dia : '', x = pd[dk], f = (t, v, s = '') => `<div class="ficha"><b>${v}</b><span class="sub">${t}${s}</span></div>`, su = (l) => l.reduce((p, c) => p + c, 0);
  return `<div class="pag"><div class="topo"><h1>Números</h1><button class="b" data-a="metas">Metas</button></div>
  <button class="b largo" data-a="conquistas">${ic('trofeu')} Conquistas · ${totalGanho()} de ${D.CONQUISTAS.length}${ic('volta','p seta')}</button>
  <section class="ficha"><h2>${su(min) ? tempo(su(min) * 60) : '0 min'} em 7 dias</h2><p class="sub">${['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][ds[sel.semana]]}: ${min[sel.semana]} min, ${pd[dias[sel.semana]]?.pag || 0} páginas. Meta: ${d.metas.minutos} min</p>${colunas(min, ds.map((i) => SEM[i]), dias.map((k, i) => `${dataPt(k)}: ${min[i]} minutos`), sel.semana, 'semana', d.metas.minutos)}</section>
  <div class="fatos">${f('lendo, no total', tempo(r.seg))}${f(r.livros === 1 ? 'livro lido' : 'livros lidos', n1(r.livros))}${f('páginas viradas', n1(r.paginas))}${f('páginas por hora', r.ritmo ? n1(r.ritmo) : '–')}${f('maior ofensiva', r.melhor + (r.melhor === 1 ? ' dia' : ' dias'))}${f(r.sessoes === 1 ? 'leitura' : 'leituras', n1(r.sessoes), r.sessoes ? `, ${tempo(r.seg / r.sessoes)} em média` : '')}</div>
  <section class="ficha"><h2>${lidosAno.length} de ${d.metas.livros} livros em ${ano}</h2><div class="prog"><i style="width:${Math.min(100, lidosAno.length / d.metas.livros * 100)}%"></i></div><p class="sub" style="margin-top:10px">${MESL[sel.mes]}: ${pm[sel.mes]} ${pm[sel.mes] === 1 ? 'livro' : 'livros'}</p>${colunas(pm, MES.map((x) => x[0].toUpperCase()), pm.map((v, i) => `${MESL[i]}: ${v} livros`), sel.mes, 'mesbarra')}</section>
  <section class="ficha"><div class="topo"><button class="icb" data-a="mes" data-v="-1" aria-label="Mês anterior">${ic('volta')}</button><h2>${MESL[m - 1]} ${a}</h2><button class="icb" data-a="mes" data-v="1" aria-label="Próximo mês" ${mes >= hoje.slice(0, 7) ? 'disabled style="visibility:hidden"' : ''}><span style="transform:scaleX(-1)">${ic('volta')}</span></button></div><p class="sub">${dk ? `${dataPt(dk)}: ${x ? `${tempo(x.seg)}, ${x.pag} páginas` : d.diasFolga.includes(dk) ? 'dia de folga' : 'sem leitura'}` : 'Cor mais forte, mais tempo lido.'}</p><div class="cal">${SEM.map((s) => `<span>${s}</span>`).join('')}${'<i></i>'.repeat(ini)}${[...Array(n)].map((_, i) => { const k = `${mes}-${String(i + 1).padStart(2, '0')}`, s = pd[k]?.seg || 0, nv = !pd[k] ? 0 : s >= d.metas.minutos * 60 ? 3 : s >= d.metas.minutos * 30 ? 2 : 1; return `<button data-a="dia" data-v="${k}" data-n="${nv}" class="${k === hoje ? 'hoje' : ''} ${d.diasFolga.includes(k) ? 'fg' : ''}" aria-label="${i + 1}: ${tempo(s)}">${i + 1}</button>`; }).join('')}</div></section>
  ${top.length ? `<section class="ficha"><h2>Gêneros lidos</h2><div style="margin-top:8px">${top.map(([g, v]) => `<div class="hb"><span>${g}</span><i style="width:${v / top[0][1] * 100}%"></i><b>${v}</b></div>`).join('')}</div></section>` : ''}
  </div>`;
}

const totalGanho = () => D.CONQUISTAS.filter(c => d.conquistas[c.id]).length;
const faixa = (n, alvo) => `<span class="prog"><i style="width:${Math.min(100, n / alvo * 100)}%"></i></span>`;
const descobertos = () => D.segredos.regras.filter(r => d.itens.includes(r.item));
const vitrine = r => `<article class="ficha presente">
  <span data-fig="${r.item}"></span><div><h3>${A.ITENS[r.item].nome}</h3>
  <p class="sub">${r.livros.length === 1 ? esc(r.livros[0].titulo) : r.grupo + ' · ' + r.livros.length + ' livros'}</p></div>
  <button class="b largo" data-a="usar" data-v="${r.item}">Usar no cômodo</button></article>`;

function conquistas() {
  const r = D.resumo(d), itens = descobertos();
  const grupos = D.GRUPOS.map(({ nome, icone, lista, dica }) => {
    const feitas = lista.filter(c => d.conquistas[c.id]).length, proxima = lista.find(c => !d.conquistas[c.id]);
    const horas = icone === 'relogio';
    const valor = c => horas ? r.seg / 3600 : c.valor(r);
    const progresso = c => horas ? tempo(r.seg) : `${n1(Math.min(c.alvo, valor(c)))} de ${n1(c.alvo)}`;
    return `<details class="ficha grupo">
      <summary>${ic(icone, 'g')}<span><span class="titulo-grupo px">${nome} <span>${feitas}/${lista.length}</span></span>
        ${proxima ? `<span class="sub">${proxima.texto}${horas || proxima.alvo > 1 ? ' · ' + progresso(proxima) : ''}</span>${faixa(valor(proxima), proxima.alvo)}` : '<span class="por">Grupo completo</span>'}
      </span>${ic('volta','p')}</summary>
      ${dica ? `<p class="sub dica">${dica}</p>` : ''}
      ${lista.map(c => {
        const data = d.conquistas[c.id];
        return `<div class="conq"><span>${ic(data ? 'certo' : 'trofeu')}</span>
          <div><h3>${c.nome}</h3><p class="sub">${c.texto}</p>
          ${data ? `<span class="por">Ganha em ${esc(dataPt(String(data)))}</span>` : horas || c.alvo > 1 ? `<span class="sub">${progresso(c)}</span>` : ''}</div>
          ${moeda(c.moedas)}</div>`;
      }).join('')}</details>`;
  }).join('');
  abrir(`${cab('Conquistas', totalGanho() + ' de ' + D.CONQUISTAS.length + ' concluídas')}
    ${itens.length ? `<details class="ficha grupo"><summary>${ic('coracao','g')}<span class="px">Descobertas · ${itens.length}</span>${ic('volta','p')}</summary>
      <div class="acoes">${itens.map(vitrine).join('')}</div></details>` : ''}${grupos}`);
}

function painelRecompensas() {
  const lista = D.segredos.progresso(d);
  const grupos = new Map();
  for (const r of lista) {
    if (!grupos.has(r.grupo)) grupos.set(r.grupo, []);
    grupos.get(r.grupo).push(r);
  }
  abrir(`${cab('Recompensas secretas', lista.length + ' itens exclusivos · ' + lista.filter(r => r.tem).length + ' na sua conta')}
    <label class="busca">${ic('lupa')}<input type="search" id="busca-premio" autocomplete="off" placeholder="Item, livro, saga ou autor" aria-label="Buscar recompensa secreta"></label>
    <p class="sub" id="resumo-premio" role="status">Cada livro lido conta uma vez, inclusive os marcados com “Já li”. Vale qualquer ordem. A prévia não libera itens.</p>
    ${[...grupos].map(([nome, regras]) => `<details class="ficha grupo" ${nome === 'Harry Potter' ? 'open' : ''}>
      <summary>${ic('trofeu')}<span class="px">${nome}</span>${ic('volta','p')}</summary>
      ${regras.map(r => `<div class="presente"><span data-fig="${r.item}"></span>
        <div><h3>${A.ITENS[r.item].nome}</h3><p class="sub">${r.livros.length === 1 ? 'Terminar este livro' : 'Terminar os ' + r.livros.length + ' livros'}</p>
        <span class="por">${r.tem ? 'Já ganhou' : r.feitos.length + ' de ' + r.livros.length}</span></div>
        <ul class="volumes">${r.livros.map(b => `<li>${r.feitos.includes(b) ? '<b>✓ </b>' : ''}${esc(b.titulo)} · ${esc(b.autor)}</li>`).join('')}</ul>
        </div>`).join('')}</details>`).join('')}`);
  const campo = $('#busca-premio'), resumo = $('#resumo-premio'), dica = resumo.textContent;
  const secoes = [...folha.querySelectorAll('details')].map(secao => {
    const nome = $('summary', secao).textContent;
    const cartoes = [...secao.querySelectorAll('.presente')].map(el => {
      const item = $('[data-fig]', el).dataset.fig;
      const livros = lista.find(r => r.item === item).livros;
      const termos = D.norm([nome, A.ITENS[item].nome, ...livros.flatMap(b => [b.titulo, b.original, b.autor])].join(' '));
      return { el, termos };
    });
    return { secao, cartoes, aberta: secao.open };
  });
  campo.addEventListener('input', () => {
    const palavras = D.norm(campo.value).split(' ').filter(Boolean);
    let total = 0;
    for (const grupo of secoes) {
      const { secao, cartoes } = grupo;
      let n = 0;
      for (const { el, termos } of cartoes) {
        el.hidden = !palavras.every(p => termos.includes(p));
        if (!el.hidden) n++;
      }
      total += n;
      secao.hidden = !n;
      secao.open = palavras.length ? !!n : grupo.aberta;
    }
    resumo.textContent = !palavras.length ? dica : !total ? 'Nenhuma recompensa encontrada.' : total === 1 ? '1 item' : total + ' itens';
  });
}

// A permissão vem do perfil autenticado, nunca do apelido ou do backup local.
async function mostrarPainel(botao, abrirAgora = false) {
  const sessao = C.conta.sessao;
  if (!C.dentro()) return;
  try {
    const perfil = await C.pede('GET', '/perfil');
    if (C.conta.sessao !== sessao || !botao.isConnected || !folha.open || !perfil.modera) return;
    if (abrirAgora) return painelRecompensas();
    botao.insertAdjacentHTML('afterend', '<button class="b largo" data-a="caixaPedidos">Pedidos recebidos</button><button class="b largo" data-a="segredos">Recompensas secretas</button>');
  } catch {
    if (abrirAgora) avisar('Conecte-se para conferir a permissão da conta.');
  }
}

/* ---------- sheets ---------- */
function abrir(html, fixa = false) { const av = $('#aviso'), on = av.classList.contains('on'); document.body.append(av); folha.innerHTML = html; if (on) folha.append(av); // the notice may be inside the sheet being replaced
  folha.dataset.fixa = fixa ? 1 : ''; folha.tabIndex = -1; if (!folha.open) folha.showModal(); folha.focus({ preventScroll: true }); folha.scrollTop = 0; figuras(folha); ligarCapas(folha); }
const fechar = () => { if (folha.open) folha.close(); }; const cab = (t, sub = '', antes = '') => `<div class="cab">${antes}<div><h2>${t}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${`<button class="icb" data-a="fechar" aria-label="Fechar">${ic('fecha')}</button>`}</div>`;
folha.addEventListener('cancel', (e) => { if (folha.dataset.fixa) e.preventDefault(); }); leitura.addEventListener('cancel', (e) => { e.preventDefault(); sairLeitura(); }); folha.addEventListener('click', (e) => { if (e.target === folha && !folha.dataset.fixa) { const r = folha.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) fechar(); } });
const estrelas = (n) => `<div class="estrelas" role="group" aria-label="Sua nota">${[1, 2, 3, 4, 5].map((i) => `<button type="button" class="${i <= n ? 'on' : ''}" data-a="nota" data-v="${i}" aria-label="${i} de 5" aria-pressed="${i === n}">${ic('estrela')}</button>`).join('')}</div>`;
let aberto = null, previaDe = null;
const fichaEdicao = b => b.nomeEdicao ? `<br>${esc(b.nomeEdicao)}` : b.formato === 'A' ? `<br>Audiolivro${b.duracao ? ' · ' + tempo(b.duracao * 60) : ''}${b.narrador ? '<br>Narração de ' + esc(b.narrador) : ''}` : '';
function verLivro(b) {
  aberto = b; previaDe = null; const s = d.sessoes.filter((x) => x.livro === b.id), f = b.estado === 'lendo' ? D.falta(d, b) : 0, seg = s.reduce((a, x) => a + x.seg, 0);
  abrir(`${cab(esc(b.titulo), `${esc(b.autor)}${b.autor ? '<br>' : ''}${esc(b.genero)}${fichaEdicao(b)}${seg ? `<br>${tempo(seg)} de leitura` : ''}${f ? `<br>faltam uns ${tempo(f * 60)}` : ''}`, capa(b, 'g'))}
  <div class="chips quebra">${Object.entries(D.ESTADOS).map(([k, n]) => `<button class="chip" data-a="estado" data-v="${k}" aria-pressed="${b.estado === k}">${n}</button>`).join('')}</div>${b.estado === 'lido' ? estrelas(b.nota) : ''}
  ${b.estado === 'lendo' ? `<button class="b acao largo" data-a="ler" data-v="${b.id}">${ic('play')}${b.formato === 'A' ? 'Cronometrar escuta' : 'Ler agora'}</button><button class="b largo" data-a="manual" data-v="${b.id}">Registrar sem timer</button>` : ''}
  <div class="dois">${b.formato === 'A' ? `<label class="campo">Duração (min)<input inputmode="numeric" maxlength="5" data-campo="duracao" placeholder="Opcional" value="${b.duracao || ''}"></label>` : `<label class="campo">Páginas<input inputmode="numeric" data-campo="paginas" value="${b.paginas || ''}"></label>`}${b.estado === 'lido' ? `<label class="campo">Terminado em<input type="date" data-campo="fim" max="${D.dia()}" value="${b.fim}"></label>` : b.modo === 'pct' ? `<label class="campo">${b.formato === 'A' ? 'Ouvi' : 'Lido'} até (%)<input inputmode="numeric" maxlength="3" data-campo="pct" value="${b.pct || ''}"></label>` : `<label class="campo">Página atual<input inputmode="numeric" data-campo="pagina" value="${b.pagina || ''}"></label>`}</div>${b.estado === 'lido' ? '' : modos(b)}${btEdicao(b)}<label class="campo">Gênero<select data-campo="genero">${D.GENEROS.map((g) => `<option ${g === b.genero ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
  <div class="dois"><button class="b" data-a="foto">Foto da capa</button><button class="b" data-a="tirar">${ic('lixo')}Tirar</button></div>`);
}
let edic = null, lista = []; // the editions file is big: only read when someone asks for it
const btEdicao = (b) => { const l = [`data-a="edicoes">${ic('estante')}Trocar edição`, C.ligada && Op.temChave(b) ? `data-a="oplivro">${ic('estrela')}Opiniões` : ''].filter(Boolean); return l.length === 2 ? `<div class="dois">${l.map((x) => `<button class="b" ${x}</button>`).join('')}</div>` : l.map((x) => `<button class="b largo" ${x}</button>`).join(''); };
async function edicoes(filtro = '') {
  const b = previaDe || aberto, i = D.posicao(cat, b);
  try { await carregarEdicoes(); } catch { return avisar('Não consegui abrir as edições.'); }
  if (!folha.open || (previaDe || aberto) !== b) return;
  lista = D.lerEdicoes(edic[i]);
  const nome = { br: 'Brasil', pt: 'Português', en: 'Inglês' }, formato = { B: 'Impresso', E: 'E-book', A: 'Audiolivro' };
  const atual = D.edicaoAtual(b, lista);
  const grupos = [['', 'Todas'], ['br', 'Brasil'], ['en', 'Inglês'], ['adulto', 'Edição adulta'], ['A', 'Áudio'], ['E', 'E-book'], ['pt', 'Outras em português']];
  const inclui = (e, k) => !k || e.de === k || e.formato === k || (k === 'adulto' && e.colecao.startsWith('Edição adulta'));
  const filtros = grupos.filter(([k]) => lista.some(e => inclui(e, k)));
  const semFoto = [];
  const opcoes = lista.map((e, j) => {
    if (!inclui(e, filtro)) return '';
    const ficha = [nome[e.de], formato[e.formato], esc(e.editora), e.ano || ''].filter(Boolean).join(' · ');
    const paginas = e.formato === 'A' ? (e.duracao ? tempo(e.duracao * 60) : 'Audiolivro') : e.paginas ? n1(e.paginas) + ' páginas' : 'Manter páginas atuais';
    const botao = `<button class="linha" data-ficha="${esc([ficha,paginas,e.isbn,e.narrador,e.colecao].join('|'))}" data-a="edicao" data-v="${j}" ${j === atual ? 'aria-current="true"' : ''}>
      ${e.capa ? capa({ ...b, img: '', cor: '', capa: e.capa }) : ''}<span><h3>${paginas}</h3>
      ${e.colecao ? `<span class="por">${esc(e.colecao)}</span><br>` : ''}<span class="sub">${ficha}</span>
      ${e.narrador ? `<br><span class="sub">Narração de ${esc(e.narrador)}</span>` : ''}
      ${e.isbn ? `<br><span class="sub">ISBN ${esc(e.isbn)}</span>` : ''}</span>
      ${j === atual ? ic('certo') : ''}</button>`;
    if (!e.capa) { semFoto.push(botao); return ''; }
    return `<div class="versao-capa" data-arte="${arteDaCapa(e.capa)}">${botao}</div>`;
  }).join('');
  abrir(`${cab('Qual é a sua edição?', esc(cat[i]?.titulo || b.titulo))}
    ${filtros.length > 1 ? `<div class="chips quebra" role="group" aria-label="Filtrar edições">${filtros.map(([k,n]) => `<button class="chip" data-a="filtrarEdicoes" data-v="${k}" aria-pressed="${k === filtro}">${n}</button>`).join('')}</div>` : ''}
    ${lista.length ? `<div class="lista edicoes">${opcoes}</div>` : '<p class="ficha">Não achei outras edições deste livro.</p>'}
    ${semFoto.length ? `<details class="sem-capa" ${opcoes ? '' : 'open'}><summary>Sem capa cadastrada (${semFoto.length})</summary>${semFoto.join('')}</details>` : ''}
    ${!filtro || filtro === 'A' ? `<button class="b largo" data-a="formatoLivre">${b.formato === 'A' ? 'Voltar ao texto' : lista.some(e => e.formato === 'A') ? 'Cadastrar outro áudio' : 'Usar como audiolivro'}</button>
    <p class="sub">Na estante, você pode ajustar as páginas ou a duração e usar uma foto da capa. Ouça no seu app de áudio e registre o progresso aqui.</p>` : ''}
    <button class="b largo" data-a="voltaLivro">${ic('volta')}Voltar</button>`);
  for (const canvas of folha.querySelectorAll('.versao-capa canvas')) {
    agruparCapa(canvas);
    if (!canvas.isConnected) { olho.unobserve(canvas); pend.delete(canvas.dataset.c); }
  }
}
function escolherEdicao(e) {
  if (previaDe) return previa(D.trocarEdicao({ ...previaDe }, e));
  D.trocarEdicao(aberto, e);
  salvar();
  guardarCapas().then(() => { if (aba !== 'numeros') desenhar(); });
  desenhar();
  verLivro(aberto);
}
function previa(b) { const j = D.achar(d, b); if (j) return verLivro(j); previaDe = b; aberto = null; abrir(`${cab(esc(b.titulo), `${esc(b.autor)}<br>${esc(b.genero || '')}${fichaEdicao(b)}${b.ano ? ` · ${b.ano}` : ''}${b.paginas ? ` · ${b.paginas} páginas` : ''}${b.serie ? `<br>${esc(b.serie)}, livro ${b.n}` : ''}`, capa(b, 'g'))}${popTabela(b)}<div class="acoes"><button class="b acao largo" data-a="guardar" data-v="lendo">${b.formato === 'A' ? 'Estou ouvindo' : 'Estou lendo'}</button><div class="dois"><button class="b" data-a="guardar" data-v="quero">Quero ler</button><button class="b" data-a="guardar" data-v="lido">Já li</button></div>${btEdicao(b)}</div>`); }
function criar() { const isbn = /^[\dxX\s-]{10,17}$/.test(q.trim()); abrir(`${cab('Criar livro')}<form id="novo" class="acoes" style="gap:12px"><label class="campo">Título<input name="titulo" required maxlength="200" value="${isbn ? '' : esc(q.trim())}"></label><label class="campo">Autor<input name="autor" maxlength="120"></label><div class="dois"><label class="campo">Páginas<input name="paginas" inputmode="numeric" maxlength="5"></label><label class="campo">Gênero<select name="genero">${D.GENEROS.map((g) => `<option ${g === 'Outro' ? 'selected' : ''}>${g}</option>`).join('')}</select></label></div><button class="b acao largo">Continuar</button></form>`); }

/* ---------- reading ---------- */
function lerAgora(i) { const b = livro(i); if (!b) return; if (d.timer && d.timer.livro !== i) return avisar('Finalize a leitura aberta primeiro.'); if (!d.timer) { D.comecar(d, i); if (b.estado !== 'lido') b.estado = 'lendo'; b.comecou ||= D.dia(); salvar(); } fechar(); telaLeitura(); }
function telaLeitura() { const b = livro(d.timer.livro), p = !d.timer.desde; leitura.innerHTML = `<div class="topo"><button class="icb" data-a="minimizar" aria-label="Voltar ao início">${ic('volta')}</button><button class="b solto" style="color:inherit;background:none;box-shadow:none" data-a="descartar">Descartar</button></div><canvas width="146" height="84" aria-hidden="true"></canvas><div class="rel" role="timer"></div><div><h2>${esc(b.titulo)}</h2><p class="sub">${p ? 'pausado' : b.modo === 'pct' ? (b.pct ? `você parou em ${b.pct}%` : esc(b.autor)) : b.pagina ? `você parou na página ${b.pagina}` : esc(b.autor)}</p></div><div class="acoes"><button class="b" data-a="pausa">${ic(p ? 'play' : 'pausa')}${p ? 'Continuar' : 'Pausar'}</button><button class="b acao" data-a="finalizar">${ic('certo')}Finalizar</button></div>`; if (!leitura.open) { leitura.showModal(); } $('[data-a=pausa]', leitura).focus({ preventScroll: true }); cor('#2c2333'); relogio(); }
function relogio() {
  if (!d.timer) return; const s = D.segundos(d), h = Math.floor(s / 3600), e = $('.rel', leitura); if (!e) return; e.textContent = (h ? h + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : String(Math.floor(s / 60)).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0');
  const c = $('canvas', leitura), g = c.getContext('2d'), p = !d.timer.desde, t = (i, x, y) => { const k = A.sprite(i, 21, quadro, 0); g.drawImage(k, x, y - k.height); }; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 146, 84); g.translate(8, 0); for (const [r, a] of [[44, '#f0cf7e14'], [32, '#f0cf7e1c'], [20, '#f0cf7e2a']]) { if (p) break; g.fillStyle = a; for (let j = -r; j <= r; j += 2) { const l = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; g.fillRect(94 - l, 24 + j, l * 2, 2); } }
  t('tapete-redondo', 22, 84); t('poltrona', 32, 72); t('luminaria', 82, 78); const k = A.pet(d.pet || 'laranja', p ? 'sentado' : 'dormindo', quadro % 9 === 4), y = p ? 66 : 65; g.drawImage(k, p ? 44 : 41, y - k.height + (!p && quadro % 6 > 2 ? 1 : 0)); if (!p) { g.fillStyle = '#cbb7c6'; const q2 = quadro % 6; for (const [o, x, yy] of [[0, 66, 44], [2, 71, 36]]) if (q2 >= o) { g.fillRect(x, yy, 4, 1); g.fillRect(x + 2, yy + 1, 1, 1); g.fillRect(x + 1, yy + 2, 1, 1); g.fillRect(x, yy + 3, 4, 1); } }
}
const sairLeitura = () => { if (leitura.open) leitura.close(); tema(); desenhar(); };
let fim = null;
const modos = (b) => b.formato === 'A' ? `<p class="sub">${b.duracao ? 'Deixe a porcentagem em branco para avançar pelos minutos em velocidade normal. Se ouviu em outra velocidade, informe onde parou.' : 'Registre os minutos e a porcentagem ou preencha a duração para calcular o progresso.'}</p>` : `<div class="chips" role="group" aria-label="Acompanhar por">${[['', 'Por página'], ['pct', 'Por porcentagem']].map(([k, n]) => `<button type="button" class="chip" data-a="modo" data-v="${k}" aria-pressed="${b.modo === k}">${n}</button>`).join('')}</div>`;
function rotuloFim(b) { const p = b.modo === 'pct', i = $('#fim').elements.pag; $('#rpag').textContent = p ? 'Parei em (%)' : 'Parei na página'; i.placeholder = p ? b.pct : b.pagina || 0; i.maxLength = p ? 3 : 5; i.value = ''; }
function telaFim(b, seg, manual) { fim = { livro: b.id, manual, nota: b.nota, seg, min0: Math.round(seg / 60) }; const longo = seg > 4 * 3600; abrir(`${cab(b.formato === 'A' ? 'Registrar escuta' : manual ? 'Registrar leitura' : 'Como foi?', esc(b.titulo))}${longo ? `<p class="alerta">O timer ficou ${tempo(seg)} ligado. Confira os minutos.</p>` : ''}<form id="fim" class="acoes" style="gap:12px"><div class="dois"><label class="campo">Minutos<input name="min" inputmode="numeric" maxlength="4" value="${manual ? '' : Math.round(seg / 60)}"></label><label class="campo"><span id="rpag"></span><input name="pag" inputmode="numeric" maxlength="5"></label></div>${modos(b)}${manual ? `<label class="campo">Dia<input type="date" name="dia" max="${D.dia()}" value="${D.dia()}" required></label>` : ''}<label class="marca"><input type="checkbox" name="fim" data-a="acabou"> Terminei o livro</label><div id="notaf" hidden>${estrelas(b.nota)}</div><button class="b acao largo">Guardar</button></form>`); rotuloFim(b); }
function ganhos(g, b) {
  const t = g.reduce((a, x) => a + x.moedas, 0), o = D.ofensiva(d);
  const itens = g.filter(x => x.item).map(x => D.segredos.regras.find(r => r.item === x.item));
  if (!t && !itens.length) { avisar('Leitura guardada.'); return; }
  plim(); window.Casca?.vibrar?.(40, 90);
  abrir(`${itens.length ? `<h2>${itens.length === 1 ? 'Você descobriu um item secreto!' : 'Você descobriu itens secretos!'}</h2>${itens.map(vitrine).join('')}` : ''}
    <div style="display:grid;justify-items:center;gap:8px;text-align:center">
    ${itens.length ? '' : `<span data-fig="pet:${d.pet || 'laranja'}"></span>`}
    ${t ? `<h1 style="display:flex;gap:8px;align-items:center">${ic('moeda', 'g')}+${n1(t)}</h1>` : ''}
    <p class="sub">${o.leu ? `${o.n} ${o.n === 1 ? 'dia' : 'dias seguidos'} de leitura` : esc(b.titulo)}</p></div>
    <div class="lista-ganhos">${g.filter(x => !x.item).map(x => `<div class="ganho"><span>${x.conquista ? 'Conquista · ' : ''}${esc(x.texto)}${x.folga ? ' e 1 folga' : ''}</span>${moeda(x.moedas)}</div>`).join('')}</div>
    <div class="fim-ganhos"><button class="b acao largo" data-a="fechar">Certo</button></div>`);
}

/* ---------- import, export ---------- */
/* ---------- account ---------- */
const G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const botaoG = (u) => `<a class="google" ${u ? `href="${esc(u)}"` : 'aria-disabled="true"'}>${G}<span>${u ? 'Fazer login com o Google' : 'Preparando...'}</span></a>`;
let nPedido = 0; async function prepararBotao() { const n = ++nPedido, l = $('#google'); if (!l) return; l.innerHTML = botaoG(''); try { const u = await C.preparar(); if (n === nPedido && l.isConnected) { l.innerHTML = botaoG(u); setTimeout(() => n === nPedido && l.isConnected && prepararBotao(), 12 * 60000); } } catch (e) { if (n === nPedido && l.isConnected) l.innerHTML = `<p class="sub">${e.message === 'limite' ? 'Muitas tentativas. Espere um minuto.' : 'Sem conexão agora.'}</p><button type="button" class="b largo" data-a="prepara">Tentar de novo</button>`; } }
const hora = (t) => { const x = new Date(t), h = `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; return D.dia(t) === D.dia() ? `hoje às ${h}` : `${dataPt(D.dia(t))} às ${h}`; };
const estadoConta = () => `${C.conta.em ? `Última sincronização ${hora(C.conta.em)}.` : 'Conta ainda não sincronizada.'}${C.conta.sujo ? ' Há mudanças por enviar.' : ''}`;
function telaConta() {
  const novato = !d.inicio; if (novato && $('#inicio')) { const f = $('#inicio'); come = { ...come, nome: f.nome.value, min: f.min.value }; }
  if (!C.dentro()) { abrir(`${novato ? '<h2>Entrar</h2>' : cab('Entrar')}<p class="sub">Seus livros, leituras, moedas e cômodo iguais em todos os aparelhos. É opcional.</p><div id="google"></div><p class="sub">Guardamos o primeiro nome e o código da sua conta Google, não o e-mail. <a href="privacidade.html">Privacidade</a>.</p>${novato ? '<button class="b largo" data-a="comeco">Voltar</button>' : ''}`, novato); prepararBotao(); return; }
  abrir(`${cab(C.conta.nome ? 'Conta de ' + esc(C.conta.nome) : 'Sua conta')}<p class="sub" id="emdia">${estadoConta()}</p>${Versao.bloco(true)}<button class="b largo" data-a="comunidade">Comunidade</button><div class="dois"><button class="b" data-a="sair">Sair</button><button class="b" data-a="excluir">Excluir conta</button></div><p class="sub">Saindo, os livros continuam neste aparelho.</p>`);
  mostrarPainel(folha.querySelector('[data-a=comunidade]'));
}
/** Puts the joined data on screen, keeping the objects that open sheets point to. */
function aplicar(n) {
  const velhos = new Map(d.livros.map((b) => [b.id, b])); n.livros = n.livros.map((b) => { const v = velhos.get(b.id); if (!v) return b; for (const k in v) if (!(k in b)) delete v[k]; return Object.assign(v, b); });
  n.ajustes = d.ajustes; d = n; arrumar(); const gravou = gravar(); antes = D.retrato(d); reverHistorico(); if (!d.timer && leitura.open) leitura.close(); if (d.inicio && folha.dataset.fixa) { folha.dataset.fixa = ''; fechar(); ir('casa'); }
  const f = document.activeElement; if (!folha.open && !(f && f.matches('input,select,textarea'))) refaz(); guardarCapas(); return gravou;
}
C.ligar({ dados: () => d, aplicar, pode: () => !pega && !edita, saiu: () => avisar('Sua sessão terminou. Entre de novo em Ajustes.'), mudou: () => { const e = $('#emdia'); if (e) e.textContent = estadoConta(); } });
let chegou = null; async function entrando() {
  const p = C.ligada && C.chegada(); if (!p) return false;
  if (p.get('entrar-erro')) { avisar(p.get('entrar-erro') === 'cancelado' ? 'Login cancelado.' : 'O Google não confirmou o login. Tente de novo.'); return false; }
  avisar('Entrando...');
  try { const r = await C.trocar(p.get('entrar')); if (C.deOutro(r) && (d.livros.length || d.sessoes.length)) { chegou = r; abrir(`<h2>Trocar de conta?</h2><p class="sub">Os livros deste aparelho são de outra conta. Eles saem daqui e entram os da conta nova.</p><div class="dois"><button class="b" data-a="contanao">Cancelar</button><button class="b acao" data-a="contasim">Trocar</button></div>`, true); return true; } await assumir(r); return true; }
  catch (e) { avisar(e.message === 'rede' ? 'Sem conexão. Tente entrar de novo.' : e.message === 'aparelho' ? 'Entre de novo por aqui: o pedido foi feito em outro lugar.' : 'O login venceu. Tente de novo.'); return false; }
}
async function assumir(r) { C.assumir(r); try { const res = await C.sincronizar(); if (res.estado !== 'ok') { avisar('Sincronização pendente. Confira em Ajustes.'); return; } } catch { avisar('Você entrou. Os livros chegam quando houver conexão.'); return; } if (d.inicio) { if (folha.open) fechar(); avisar(`Tudo certo${C.conta.nome ? ', ' + C.conta.nome : ''}. Livros atualizados.`); ir('casa'); } else boasVindas(); }
const zerar = () => { const a = d.ajustes; d = D.novo(); d.ajustes = a; antes = D.retrato(d); arrumar(); gravar(); };
window.entrou = () => entrando();

let imp = [];
function importar() { abrir(`${cab('Importar livros')}<p class="sub">Cole uma lista, um livro por linha, como “Torto arado - Itamar Vieira Junior”, ou escolha um arquivo.</p><textarea id="colar" rows="5" aria-label="Lista de livros" placeholder="Título - Autor"></textarea><div class="dois"><button class="b" data-a="arquivo">Arquivo</button><button class="b acao" data-a="lerlista">Conferir</button></div><details><summary style="min-height:48px;display:flex;align-items:center" class="px">Skoob</summary><p class="sub">O Skoob não oferece conexão com outros apps. Copie os títulos da sua estante e cole aqui, ou use um arquivo CSV com colunas de título e autor.</p></details><details><summary style="min-height:48px;display:flex;align-items:center" class="px">Kindle</summary><p class="sub">A Amazon não libera o progresso de leitura. Ligue o Kindle no computador por cabo e escolha o arquivo documents/My Clippings.txt: entram os livros em que você fez algum destaque.</p></details><details><summary style="min-height:48px;display:flex;align-items:center" class="px">Goodreads</summary><p class="sub">No site, em My Books, abra Import and export e toque em Export Library. Escolha aqui o arquivo CSV.</p></details>`); }
function conferirLista(txt) { const r = D.lerImportacao(txt); imp = r.livros.slice(0, 2000).map((e) => D.casar(cat, e)).map((e) => ({ e, tem: !!D.achar(d, e) })); const novos = imp.filter((x) => !x.tem).length; if (!imp.length) return avisar('Não achei nenhum livro nesse texto.'); abrir(`${cab(`${novos} ${novos === 1 ? 'livro novo' : 'livros novos'}`, imp.length > novos ? `${imp.length - novos} já ${imp.length - novos === 1 ? 'está' : 'estão'} na estante` : '')}${r.tipo === 'csv' ? '' : `<label class="campo">Guardar como<select id="como">${Object.entries(D.ESTADOS).map(([k, n]) => `<option value="${k}" ${k === (r.tipo === 'kindle' ? 'lendo' : 'lido') ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}<div class="lista" style="max-height:44dvh;overflow:auto">${imp.map((x, i) => x.tem ? '' : `<label class="marca"><input type="checkbox" checked data-i="${i}"><span><b>${esc(x.e.titulo)}</b><br><span class="sub">${esc(x.e.autor) || 'sem autor'}</span></span></label>`).join('')}</div>${novos ? '<button class="b acao largo" data-a="trazer">Guardar na estante</button>' : ''}`); }
function pedir(aceita, f) { const i = document.createElement('input'); i.type = 'file'; if (aceita) i.accept = aceita; i.style.display = 'none'; i.onchange = () => { const a = i.files[0]; i.remove(); if (a) f(a); }; document.body.append(i); i.click(); }
async function texto(a) { if (a.size > 30e6) throw Error('grande'); const b = await a.arrayBuffer(), u = new Uint8Array(b); if (u[0] === 255 && u[1] === 254) return new TextDecoder('utf-16le').decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } }
async function entregar(nome, tipo, txt) { if (window.Casca?.salvar) return window.Casca.salvar(nome, tipo, txt); const a = new File([txt], nome, { type: tipo }); if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [a] })) { try { await navigator.share({ files: [a] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const l = document.createElement('a'); l.href = URL.createObjectURL(a); l.download = nome; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 30000); }
function ajustes() { const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone; abrir(`${cab('Ajustes')}${ios ? '<p class="alerta">Para usar como app e não perder os dados: toque em Compartilhar e depois em Adicionar à Tela de Início.</p>' : ''}${C.ligada ? `<button class="b largo" data-a="conta">${C.dentro() ? `Conta${C.conta.nome ? ' de ' + esc(C.conta.nome) : ''}` : 'Entrar com Google'}</button><button class="b largo" data-a="sugestoes">Sugestões e bugs</button>` : ''}${Versao.bloco()}<div class="campo">Tema<div class="chips">${[['auto', 'Do aparelho'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, n]) => `<button class="chip" data-a="tema" data-v="${k}" aria-pressed="${d.ajustes.tema === k}">${n}</button>`).join('')}</div></div><label class="marca"><input type="checkbox" data-a="som" ${d.ajustes.som ? 'checked' : ''}> Sons</label><label class="campo">Nome do bicho<input data-campo="nomePet" maxlength="20" value="${esc(d.nomePet)}"></label><button class="b largo" data-a="metas">Metas</button><button class="b largo" data-a="importar">Importar livros</button><div class="dois"><button class="b" data-a="backup">Fazer backup</button><button class="b" data-a="restaurar">Restaurar</button></div><p class="sub">${d.backup ? `Último backup: ${dataPt(D.dia(d.backup))}.` : C.dentro() ? 'Seus livros estão na sua conta.' : 'Tudo fica só neste aparelho.'}${C.dentro() ? '' : ' Para trocar de celular, leve o arquivo do backup.'}</p><div class="dois"><button class="b" data-a="csv">Lista em CSV</button><button class="b" data-a="apagar">Apagar tudo</button></div><p class="sub">Catálogo e capas de <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a> e <a href="https://bau.kafka.com.br/" target="_blank" rel="noopener">BAU</a>. <a href="privacidade.html">Privacidade</a>.</p>`); }
const metas = () => abrir(`${cab('Metas')}<form id="metas" class="acoes" style="gap:12px"><div class="dois"><label class="campo">Minutos por dia<input name="minutos" inputmode="numeric" maxlength="3" value="${d.metas.minutos}"></label><label class="campo">Livros no ano<input name="livros" inputmode="numeric" maxlength="3" value="${d.metas.livros}"></label></div><p class="sub">Meta do dia: 15 moedas. Meta do ano: 300.</p><button class="b acao largo">Guardar</button></form>`);
const confirma = (t, sub, a, b) => abrir(`${cab(t, sub)}<div class="dois"><button class="b" data-a="fechar">Cancelar</button><button class="b acao" data-a="${a}">${b}</button></div>`);
let come = { pet: 'laranja', min: 20 };
const boasVindas = () => abrir(`<h1>Quem vai ler com você?</h1><div class="grade" style="grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px">${Object.entries(A.PETS).slice(0, 6).map(([k, p]) => `<button class="chip" style="white-space:normal;padding:8px 4px;display:grid;justify-items:center;gap:4px" data-a="escolhepet" data-v="${k}" aria-pressed="${come.pet === k}"><span data-fig="pet:${k}"></span>${p.nome}</button>`).join('')}</div><form id="inicio" class="acoes" style="gap:12px"><div class="dois"><label class="campo">Nome<input name="nome" maxlength="20" autocomplete="off" value="${esc(come.nome || '')}"></label><label class="campo">Minutos por dia<input name="min" inputmode="numeric" maxlength="3" value="${come.min}"></label></div><button class="b acao largo">Começar</button></form>${C.ligada && !C.dentro() ? '<button class="b largo" data-a="conta">Já tenho conta</button>' : ''}`, true);

/* ---------- online search ---------- */
let tBusca, pedido;
const limpaISBN = (s) => s.replace(/[\s-]/g, '').toUpperCase();
async function carregarEdicoes() {
  edic ||= (await import('./edicoes.js')).EDICOES.split('\n');
  return edic;
}
async function buscarRede() {
  const t = q.trim(); if (t.length < 3) return; pedido?.abort(); const c = pedido = new AbortController(), isbn = /^(\d{9}[\dX]|\d{13})$/.test(limpaISBN(t)) ? limpaISBN(t) : ''; achados = { q: t, lista: [], estado: 'Buscando na Open Library…' }; pintaRes(); const fimT = setTimeout(() => c.abort(), 15000), J = (u) => fetch(u, { signal: c.signal }).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); });
  try {
    if (isbn) {
      const linhas = await carregarEdicoes().catch(() => null);
      if (pedido !== c) return;
      const edicao = linhas && D.buscarIsbn(cat, linhas, isbn);
      if (edicao) { achados = { q: t, lista: [], edicao }; return; }
    }
    const p = [J(`https://openlibrary.org/search.json?${isbn ? 'isbn=' + isbn : 'q=' + encodeURIComponent(t)}&lang=pt&limit=15&fields=key,title,author_name,cover_i,number_of_pages_median,first_publish_year,subject,editions,editions.key,editions.title,editions.language,editions.cover_i`).then((r) => r.docs.filter((x) => x.title).map((x) => { const e = x.editions?.docs?.[0]; return { ...x, pt: e?.language?.includes('por') && e.title ? e : null }; }).map((x) => ({ titulo: (x.pt?.title || x.title).trim(), autor: x.author_name?.[0] || '', paginas: x.number_of_pages_median || 0, ano: x.first_publish_year || 0, capa: x.pt?.cover_i || x.cover_i || 0, genero: generoDe(x.subject), temas: [] })))]; if (isbn) p.unshift(J(`https://brasilapi.com.br/api/isbn/v1/${isbn}`).then((x) => [{ titulo: x.title, autor: x.authors?.[0] || '', paginas: x.page_count || 0, ano: x.year || 0, genero: generoDe(x.subjects), temas: [], capa: 0 }]));
    const r = await Promise.allSettled(p); if (pedido !== c) return; const ok = r.filter((x) => x.status === 'fulfilled').flatMap((x) => x.value), v = new Map(); for (const b of ok) { const k = D.chave(b), a = v.get(k); if (!a) v.set(k, b); else { a.capa ||= b.capa; a.paginas ||= b.paginas; } } const falhou = r.every((x) => x.status === 'rejected');
    achados = { q: t, lista: [...v.values()], estado: falhou ? 'A busca na internet não respondeu. Você pode criar o livro.' : ok.length ? '' : 'Nada na Open Library.' };
  } finally { clearTimeout(fimT); if (pedido === c) pintaRes(); }
}
function generoDe(s = []) { const t = D.norm((s || []).slice(0, 25).join(' ')); return [['Quadrinhos', /comic|graphic novel|quadrinho|manga/], ['Literatura brasileira', /brazilian|brasileir/], ['Ficção científica', /science fiction|ficcao cientifica|dystop/], ['Fantasia', /fantasy|magic|fantasia/], ['Terror', /horror|ghost|terror/], ['Suspense', /thriller|mystery|detective|suspense|crime/], ['Romance', /love stor|romance|man woman/], ['Infantojuvenil', /juvenile|children|infant/], ['Poesia', /poetry|poesia/], ['Biografia', /biograph|memoir/], ['Autoajuda', /self help|autoajuda|success/], ['Histórico', /historical fiction/], ['Não ficção', /history|science|philosophy|psychology|politic/], ['Contemporâneo', /fiction|ficcao|romance/]].find(([, r]) => r.test(t))?.[0] || 'Outro'; }
function pintaRes() { const r = $('#res'); if (aba !== 'livros' || !r) return; const x = {}; r.querySelectorAll('[data-rola]').forEach((e) => { x[e.dataset.rola] = e.scrollLeft; }); r.innerHTML = resultado(); r.querySelectorAll('[data-rola]').forEach((e) => { e.scrollLeft = x[e.dataset.rola] || 0; }); ligarCapas(r); }
tela.addEventListener('input', (e) => { if (e.target.id === 'ql') { ql = e.target.value; return pintaLoja(); } if (e.target.id !== 'q') return; q = e.target.value; pintaRes(); clearTimeout(tBusca); tBusca = setTimeout(buscarRede, 800); }); tela.addEventListener('keydown', (e) => { if (e.target.id === 'q' && e.key === 'Enter') { clearTimeout(tBusca); buscarRede(); e.target.blur(); } });

/* ---------- actions ---------- */
const num = (v, mx = 99999) => { const n = parseInt(String(v).replace(/\D/g, '')); return Number.isFinite(n) ? Math.min(mx, n) : null; };
function compra(k, descontos) {
  if (k === 'laser') return { ...Sala.LASER, tem: d.itens.includes(k) };
  if (k === 'ampliar') { const { compradas: n } = Sala.ampliacoes(d); return { nome: 'Ampliar a sala', preco: Sala.AMPLIAR[n] || 0, tem: n >= Sala.AMPLIAR.length }; }
  let nome, preco, tem; if (k === 'folga') { nome = 'Dia de folga'; preco = 90; tem = d.folgas >= 3; } else if (k.startsWith('pet:')) { nome = A.PETS[k.slice(4)].nome; preco = A.PRECO_PET; tem = d.pets.includes(k.slice(4)); } else if (k.includes(':')) { const [t, x] = k.split(':'), v = (t === 'parede' ? A.PAREDES : A.PISOS)[x]; nome = v.nome; preco = metade(k, v.preco, descontos); tem = !preco || d.itens.includes(k); } else { nome = A.ITENS[k].nome; preco = metade(k, A.ITENS[k].preco, descontos); tem = d.itens.includes(k); } return { nome, preco, tem };
}
function usar(k, e = 0) { if (A.ITENS[k]?.exclusivo && !d.itens.includes(k)) return; if (k.startsWith('pet:')) d.pet = k.slice(4); else if (k.includes(':')) { const [t, x] = k.split(':'); d[t] = x; } else if (k !== 'folga' && k !== 'laser' && k !== 'ampliar' && !d.comodo.some((c) => c.i === k)) por(k, e); // the laser is a toy, never furniture
  arrumar(); salvar(); }
/** After buying or choosing something: to the room and, when it has a place there, straight to arranging it. */
function colocar(i) { Sala.parar(); edita = true; escolhido = i; decora = 'itens'; desenhar(); if (i) focar(i); }
function naSala(k) { ir('casa'); const i = k.startsWith('pet:') ? 'pet' : k; if (i === 'pet' || A.ITENS[i]) colocar(i); }
const espaco = () => { const a = Sala.ampliacoes(d); return `<p>A sala cresce para a direita. Deslize para ver o resto.</p><p class="sub">Compradas: ${a.compradas} de ${Sala.AMPLIAR.length}. ${a.falta ? `Com ${a.falta} itens na coleção, ela cresce de graça. Você tem ${a.itens}.` : 'Você já ganhou todas as de coleção.'}</p>`; };
const AC = {
  ver: (k) => Sala.ver(k), verfecha: () => Sala.fecharVer(), laser: (_, e) => Sala.alternaLaser(e),
  conquistas, segredos: (_, botao) => mostrarPainel(botao, true),
  edicoes: () => edicoes(), filtrarEdicoes: (v) => edicoes(v),
  formatoLivre: () => {
    const b = previaDe || aberto;
    if (b.formato !== 'A') return escolherEdicao({ formato: 'A' });
    const original = cat[D.posicao(cat, b)];
    escolherEdicao({ formato: '', capa: original?.capa || 0 });
  },
  voltaLivro: () => previaDe ? previa(previaDe) : verLivro(aberto), edicao: (v) => escolherEdicao(lista[v]),
  ir: (v) => ir(v), fechar, filtro: (v) => { filtro.estado = v; desenhar(); }, ano: (v) => { filtro.ano = v; desenhar(); }, colecao: (v) => { colecao = v; desenhar(); tela.scrollTop = 0; }, loja: (v) => { loja = v; colecao = ''; const x = $('.chips').scrollLeft; desenhar(); tela.scrollTop = 0; $('.chips').scrollLeft = x; }, genero: (v) => { genero = genero === v ? '' : v; quantos = 10; pintaRes(); }, top: (v) => { top = v; quantos = 10; pintaRes(); }, vermais: () => { quantos += 10; pintaRes(); }, ajustes, metas, importar, criar,
  decorar: () => colocar(''), decora: (v) => { decora = v; desenhar(); }, rola: (v) => rolarAte(cam + v * geo.W * 0.6), frente: () => camadaDe(1), tras: () => camadaDe(-1), maior: () => tamanhoDe(1), menor: () => tamanhoDe(-1), tiraitem: () => { if (!escolhido || escolhido === 'pet') return; d.comodo = d.comodo.filter((c) => c.i !== escolhido); salvar(); escolher(''); pintar(); }, vertam: (v) => Sala.tamanhoVer(+v), pronto: () => { edita = false; salvar(); desenhar(); }, por: (v) => { if (!d.itens.includes(v)) return; if (!d.comodo.some((c) => c.i === v)) { por(v); salvar(); } escolhido = v; pintar(); ferramentas(); focar(v); }, parede: (v, e) => fundoDe('parede', v, e), piso: (v, e) => fundoDe('piso', v, e),
  livro: (v) => { const b = livro(v); if (b) verLivro(b); }, previa: (v) => previa(mostra[v]), trocar: () => { const l = d.livros.filter((b) => b.estado === 'lendo'); if (d.timer) return telaLeitura(); if (l.length < 2) return verLivro(atual()); abrir(`${cab('Qual livro agora?')}<div class="lista">${l.map((b) => `<button class="linha" data-a="vira" data-v="${b.id}">${capa(b)}<span><h3>${esc(b.titulo)}</h3><span class="sub">${esc(b.autor)}</span></span></button>`).join('')}</div>`); }, vira: (v) => { livro(v).aberto = Date.now(); salvar(); fechar(); desenhar(); },
  guardar: (v) => { const b = D.porLivro(d, { ...previaDe, estado: v }); if (v === 'lendo') b.comecou = D.dia(); salvar(); guardarCapas(); if (v === 'lido') { desenhar(); return verLivro(b); } fechar(); if (v === 'lendo') ir('casa'); else { desenhar(); avisar('Guardado em Quero ler.'); } },
  estado: (v) => { const b = aberto; if (b.estado === v) return; if (v === 'lido' && b.estado === 'lendo') { const g = D.registrar(d, { livro: b.id, terminou: true }); salvar(); desenhar(); return ganhos(g, b); } b.estado = v; if (v === 'lido') { b.fim = D.dia(); b.pagina = b.paginas; b.pct = 100; } else { b.fim = ''; if (v === 'lendo') { b.aberto = Date.now(); if (b.paginas && b.pagina >= b.paginas) b.pagina = 0; if (b.pct >= 100) D.porPct(b, 0); } } salvar(); desenhar(); verLivro(b); },
  modo: (v) => { const f = $('#fim'), b = f ? livro(fim.livro) : aberto; if (b.modo === v) return; D.mudarModo(d, b, v); salvar(); desenhar(); if (!f) return verLivro(b); rotuloFim(b); f.querySelectorAll('[data-a=modo]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === v)); },
  nota: (v, e) => { const n = +v, f = e.closest('form'); if (f) fim.nota = n; else { aberto.nota = aberto.nota === n ? 0 : n; salvar(); } const at = f ? n : aberto.nota; e.parentNode.querySelectorAll('button').forEach((x, i) => { x.classList.toggle('on', i < at); x.setAttribute('aria-pressed', i + 1 === at); }); },
  tirar: () => confirma('Tirar da estante?', `${esc(aberto.titulo)}. O tempo lido continua nos números.`, 'tirarsim', 'Tirar'), tirarsim: () => { if (d.timer?.livro === aberto.id) return avisar('Finalize a leitura aberta primeiro.'); d.livros = d.livros.filter((b) => b !== aberto); salvar(); fechar(); desenhar(); },
  foto: () => pedir('image/*', async (a) => { const u = URL.createObjectURL(a); try { const r = A.capaDeFoto(await carregar(u)); aberto.img = r.url; aberto.cor = r.cor; salvar(); desenhar(); verLivro(aberto); } catch { avisar('Não consegui abrir essa imagem.'); } finally { URL.revokeObjectURL(u); } }),
  ler: (v) => lerAgora(v), manual: (v) => telaFim(livro(v), 0, true), minimizar: sairLeitura, pausa: () => { if (d.timer.desde) D.pausar(d); else D.continuar(d); salvar(); telaLeitura(); }, finalizar: () => { D.pausar(d); salvar(); const b = livro(d.timer.livro), s = D.segundos(d); telaLeitura(); telaFim(b, s, false); }, descartar: () => { D.pausar(d); salvar(); telaLeitura(); confirma('Descartar esta leitura?', `${tempo(D.segundos(d))} não serão guardados.`, 'descartasim', 'Descartar'); }, descartasim: () => { d.timer = null; salvar(); fechar(); sairLeitura(); }, acabou: (v, e) => { $('#notaf').hidden = !e.checked; },
  ofensiva: () => { const o = D.ofensiva(d), f = 7 - o.n % 7; abrir(`${cab(`${o.n} ${o.n === 1 ? 'dia' : 'dias'} de ofensiva`, o.leu ? 'Hoje já conta.' : 'Leia hoje para continuar.')}<p>${o.n && o.n % 7 === 0 && o.leu ? 'Semana fechada.' : `Faltam ${f} ${f === 1 ? 'dia' : 'dias'} para ganhar 70 moedas e uma folga.`}</p><p style="display:flex;gap:8px;align-items:center">${ic('folga')}${d.folgas} ${d.folgas === 1 ? 'folga guardada' : 'folgas guardadas'}</p><p class="sub">A folga cobre sozinha um dia sem ler.</p><button class="b largo" data-a="conquistas">Ver conquistas</button>`); },
  desejo: (k) => { d.desejos = d.desejos.includes(k) ? d.desejos.filter((x) => x !== k) : [...d.desejos, k]; salvar(); if (aba === 'loja') pintaLoja(); AC.comprar(k); },
  comprar: (k) => { if (A.ITENS[k]?.exclusivo && !d.itens.includes(k)) return; const c = compra(k), fig = k === 'folga' || k === 'laser' || k === 'ampliar' ? ic(k, 'g') : /^(parede|piso):/.test(k) ? `<canvas class="amostra" style="width:128px;height:112px" width="64" height="56" data-fundo="${k}"></canvas>` : `<span data-fig="${k}"></span>`, f = c.preco - d.moedas; abrir(`${cab(c.nome)}<div style="display:grid;place-items:center;min-height:90px">${fig}</div>${k === 'ampliar' ? espaco() : ''}${c.tem ? (k === 'ampliar' ? '' : k === 'folga' ? '<p>Você já tem 3 folgas guardadas.</p>' : `<button class="b acao largo" data-a="usar" data-v="${k}">${k.startsWith('pet:') ? 'Chamar' : k === 'laser' ? 'Brincar na sala' : 'Usar no cômodo'}</button>`) : f > 0 ? `<p>Custa ${n1(c.preco)}. Faltam ${n1(f)} moedas, ou ${n1(f)} minutos de leitura.</p>` : `<button class="b acao largo" data-a="pagar" data-v="${k}">Comprar por ${n1(c.preco)}${ic('moeda')}</button>`}${temPrevia(k, c.tem) ? `<button class="b largo" data-a="ver" data-v="${k}">${ic('olho')}Ver na sala</button>` : ''}${!c.tem && k !== 'folga' && k !== 'ampliar' ? `<button class="b largo" data-a="desejo" data-v="${k}" aria-pressed="${d.desejos.includes(k)}">${ic('coracao')}${d.desejos.includes(k) ? 'Tirar dos desejos' : 'Quero este'}</button>` : ''}${etiquetas(k)}`); },
  revestimento: (v) => { revestimento = v; const x = $('#loja .chips').scrollLeft; pintaLoja(); $('#loja .chips').scrollLeft = x; },
  tag: (v) => { ql = v; fechar(); if (aba === 'loja') desenhar(); else ir('loja'); tela.scrollTop = 0; },
  pagar: (k) => { if (A.ITENS[k]?.exclusivo) return; const c = compra(k), e = Sala.tamanhoVisto(k), antesS = Sala.ampliacoes(d).total; if (c.tem || d.moedas < c.preco) return; d.moedas -= c.preco; d.desejos = d.desejos.filter((x) => x !== k); if (k === 'folga') d.folgas++; else if (k.startsWith('pet:')) d.pets.push(k.slice(4)); else d.itens.push(k === 'ampliar' ? `sala-${Sala.ampliacoes(d).compradas + 1}` : k); usar(k, e); plim(); fechar(); if (k === 'folga') return desenhar(); naSala(k); if (k === 'ampliar') rolarAte(1e4); else if (Sala.ampliacoes(d).total > antesS) avisar('Sua coleção cresceu e a sala também! Deslize para o lado.'); }, usar: (k) => { usar(k); fechar(); naSala(k); },
  semana: (v) => { sel.semana = +v; refaz(); }, mesbarra: (v) => { sel.mes = +v; refaz(); }, dia: (v) => { sel.dia = v; refaz(); }, mes: (v) => { const [a, m] = mes.split('-').map(Number), x = new Date(a, m - 1 + +v, 1, 12); mes = D.dia(x.getTime()).slice(0, 7); refaz(); },
  tema: (v) => { d.ajustes.tema = v; salvar(); tema(); ajustes(); }, som: (v, e) => { d.ajustes.som = e.checked; salvar(); if (e.checked) plim(); },
  arquivo: () => pedir('', async (a) => { try { conferirLista(await texto(a)); } catch { avisar('Não consegui ler esse arquivo.'); } }), lerlista: () => { const t = $('#colar').value; if (t.trim()) conferirLista(t); else avisar('Cole a lista primeiro.'); },
  trazer: () => { const como = $('#como')?.value, es = [...folha.querySelectorAll('input[data-i]:checked')].map((x) => imp[x.dataset.i].e); for (const e of es) D.porLivro(d, { ...e, estado: como || e.estado, fim: e.fim || '' }); salvar(); guardarCapas(); fechar(); filtro = { estado: como || 'lido', ano: '' }; ir('estante'); avisar(`${es.length} ${es.length === 1 ? 'livro guardado' : 'livros guardados'}.`); },
  conta: telaConta, comeco: () => boasVindas(), prepara: prepararBotao, sincroniza: (_, e) => Versao.verificar(e, C),
  reabrirBookpaw: () => {
    if (d.timer || edita || pega) return avisar('Termine a leitura ou a edição da sala antes de reabrir.');
    if (gravar()) location.reload();
  },
  sair: async () => { try { if (C.conta.sujo) await C.sincronizar(); } catch { /* stays on this device */ } await C.sair(); fechar(); avisar('Você saiu. Os livros continuam aqui.'); },
  excluir: () => confirma('Excluir a conta?', 'A cópia na conta é apagada e os outros aparelhos deixam de receber mudanças. Os livros deste aparelho ficam.', 'excluirsim', 'Excluir'), excluirsim: async (v, e) => { e.disabled = true; try { await C.excluir(); fechar(); avisar('Conta excluída.'); } catch { e.disabled = false; avisar('Não consegui excluir agora. Tente de novo.'); } },
  contasim: async () => { const r = chegou; chegou = null; folha.dataset.fixa = ''; fechar(); zerar(); await assumir(r); }, contanao: () => { C.largar(chegou); chegou = null; folha.dataset.fixa = ''; fechar(); },
  backup: async () => { eBackup = true; if (!window.Casca?.salvar) { d.backup = Date.now(); salvar(); } await entregar(`bookpaw-${D.dia()}.json`, 'application/json', JSON.stringify({ app: 'bookpaw', dados: d })); }, csv: () => { eBackup = false; return entregar(`livros-${D.dia()}.csv`, 'text/csv', '\ufeff' + D.paraCSV(d)); },
  restaurar: () => pedir('', async (a) => { try { novoD = D.restaurar(await texto(a)); confirma('Trocar pelos dados do arquivo?', `No arquivo: livros ${novoD.livros.length}, leituras ${novoD.sessoes.length}. Aqui, e será trocado: livros ${d.livros.length}, leituras ${d.sessoes.length}.`, 'restaurasim', 'Trocar'); } catch { avisar('Esse arquivo não é um backup do Bookpaw.'); } }), restaurasim: () => { novoD.sinc = d.sinc; for (const s of novoD.sessoes) if (d.sinc.fora[s.id]) s.id = D.id(); d = novoD; arrumar(); salvar(); reverHistorico(); tema(); fechar(); ir('casa'); avisar('Backup restaurado.'); },
  apagar: () => confirma('Apagar tudo?', `Livros, leituras, moedas e cômodo somem deste aparelho. ${C.dentro() ? 'A cópia da sua conta continua: entre de novo para trazer tudo.' : 'Não dá para desfazer.'}`, 'apagasim', 'Apagar'), apagasim: () => { if (C.dentro()) C.sair(); C.esquecer(); d = D.novo(); antes = D.retrato(d); localStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE + '-ruim'); Sala.esquecerLuzes(); tema(); ir('casa'); boasVindas(); },
  escolhepet: (v) => { const f = $('#inicio'); come = { pet: v, nome: f.nome.value, min: f.min.value }; boasVindas(); },
};
const sugestoes = criarSugestoes({ $, esc, abrir, cab, avisar, C, folha, telaConta });
Object.assign(AC, sugestoes.acoes);
const opin = Op.criar({ $, esc, ic, abrir, cab, avisar, C, dataPt, n1, dados: () => d, salvou: () => { salvar(); desenhar(); } }); Object.assign(AC, opin.acoes, { oplivro: () => opin.abrirLivro(previaDe || aberto) });
folha.addEventListener('input', opin.digitou);
let novoD; const refaz = () => { const y = tela.scrollTop; desenhar(); tela.scrollTop = y; }, fundoDe = (t, v, e) => { d[t] = v; salvar(); pintar(); const s = e.parentNode.scrollLeft; e.parentNode.querySelectorAll(`[data-a=${t}]`).forEach((x) => x.setAttribute('aria-pressed', x === e)); e.parentNode.scrollLeft = s; };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) AC[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('change', (e) => { const c = e.target.dataset.campo; if (!c) return; const v = e.target.value; if (c === 'nomePet') d.nomePet = v.trim(); else if (c === 'genero') aberto.genero = v; else if (c === 'fim') aberto.fim = v > D.dia() ? D.dia() : v; else if (c === 'pct') { D.porPct(aberto, num(v) || 0); e.target.value = aberto.pct || ''; } else { aberto[c] = num(v) || 0; if (c === 'duracao') delete aberto.segOuvidos; if (c === 'paginas' && aberto.modo === 'pct') D.porPct(aberto, aberto.pct); if (aberto.paginas && aberto.pagina > aberto.paginas) aberto.pagina = aberto.paginas; if (aberto.estado === 'lido') aberto.pagina = aberto.paginas; } salvar(); desenhar(); });
document.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, v = (k) => f.elements[k]?.value ?? '';
  if (f.id === 'sugestao') return sugestoes.enviar(f);
  if (['apelido', 'opiniao', 'resposta'].includes(f.id)) return opin.enviar(f);
  if (f.id === 'inicio') { d.pet = come.pet; d.pets = [...new Set([...d.pets, come.pet])]; d.nomePet = v('nome').trim(); d.metas.minutos = num(v('min'), 600) || 20; d.inicio = D.dia(); arrumar(); salvar(); folha.dataset.fixa = ''; fechar(); navigator.storage?.persist?.().catch(() => {}); ir('casa'); }
  if (f.id === 'metas') { d.metas = { minutos: num(v('minutos'), 600) || 20, livros: num(v('livros'), 999) || 12 }; salvar(); fechar(); desenhar(); }
  if (f.id === 'novo') { const t = v('titulo').trim(); if (t) previa({ titulo: t, autor: v('autor').trim(), paginas: num(v('paginas')) || 0, genero: v('genero'), temas: [] }); }
  if (f.id === 'fim') { const b = livro(fim.livro), m = num(v('min'), 1440) || 0, acabou = f.elements.fim.checked, pg = v('pag').trim() ? num(v('pag')) : null; if (!m && pg === null && !acabou && !(fim.seg >= 1)) return avisar(b.modo === 'pct' ? 'Diga os minutos ou a porcentagem.' : 'Diga os minutos ou a página.'); if (b.modo === 'pct' && pg > 100) return avisar('A porcentagem vai até 100.'); const k = fim.manual ? v('dia') : ''; if (k && k > D.dia()) return avisar('Esse dia ainda não chegou.'); const g = D.registrar(d, { livro: b.id, seg: !fim.manual && m === fim.min0 ? fim.seg : m * 60, pagina: b.modo === 'pct' ? null : pg, pct: pg, terminou: acabou, nota: fim.nota, t: k && k !== D.dia() ? new Date(k + 'T12:00').getTime() : Date.now() }); if (!fim.manual) d.timer = null; salvar(); fechar(); if (leitura.open) leitura.close(); tema(); ir('casa'); ganhos(g, b); }
});
window.addEventListener('storage', (e) => { if (e.key === CHAVE && e.newValue) { d = ler(); antes = D.retrato(d); arrumar(); if (!d.timer && leitura.open) leitura.close(); desenhar(); } });
/** With an account, hears the other devices first: a day read there must not cost a day off here. */
async function voltouAqui() { if (C.dentro()) await Promise.race([C.sincronizar().catch(() => {}), new Promise((r) => setTimeout(r, 6000))]); if (!d.inicio || document.hidden) return; const n = D.usarFolgas(d); if (n) { salvar(); avisar(n === 1 ? 'Uma folga salvou sua ofensiva.' : `${n} folgas salvaram sua ofensiva.`); } if (aba === 'casa' && !edita) desenhar(); if (leitura.open) relogio(); opin.vigiar(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) voltouAqui(); else if (C.conta.sujo) C.sincronizar().catch(() => {}); });
window.voltar = () => { if (Sala.fecharVer()) return true; if (folha.open) { if (folha.dataset.fixa) return false; fechar(); return true; } if (leitura.open) { sairLeitura(); return true; } if (edita) { AC.pronto(); return true; } if (aba !== 'casa') { ir('casa'); return true; } return false; };
let eBackup = false; window.salvou = (ok) => { if (ok && eBackup) { d.backup = Date.now(); salvar(); } avisar(ok ? 'Arquivo guardado.' : 'Não consegui guardar o arquivo.'); }; window.retomar = voltouAqui; window.pausar = () => {};

arrumar(); reverHistorico(); tema(); desenhar(); if (!d.inicio) boasVindas(); else { voltouAqui(); if (d.timer) telaLeitura(); guardarCapas(); }
entrando().then((e) => { if (!e && location.hash === '#conta' && C.ligada) telaConta(); });
if (!window.Casca && 'serviceWorker' in navigator && location.protocol === 'https:') {
  // A new version only takes over out of sight and with nothing open: never during a reading. The saved data is not touched.
  const sw = navigator.serviceWorker; let nova = false, reg = null, vez = Date.now(); const troca = () => { if (nova && document.hidden && !d.timer && !folha.open && !leitura.open && !edita) location.reload(); };
  if (sw.controller) sw.addEventListener('controllerchange', () => { nova = true; troca(); }); sw.register('sw.js').then((r) => { reg = r; }).catch(() => {});
  document.addEventListener('visibilitychange', () => { troca(); if (!document.hidden && reg && Date.now() - vez > 36e5) { vez = Date.now(); reg.update().catch(() => {}); } });
}
