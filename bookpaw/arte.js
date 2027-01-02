import { REVESTIMENTOS, estampa, ladrilhos } from './sagas.js';
import { montarAmbientes, MATERIAIS } from './ambientes.js';
import { itensSagas } from './objetos.js';
import { reliquias } from './reliquias.js';
// Pixel art drawn by code. Every sprite is a small canvas with an automatic outline in a darker tone of its own colour.
import { itensTema } from './temas.js'; import { itensMais } from './temas2.js';
const H = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const X = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const tom = (c, k) => { const [r, g, b] = H(c); return k < 0 ? X(r * (1 + k) + 30 * -k, g * (1 + k), b * (1 + k) + 22 * -k) : X(r + (255 - r) * k, g + (248 - g) * k, b + (230 - b) * k); };
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let troca = null; // sala.js: repaints a lamp's pixels when it is off, before the outline is made
export function comTroca(cor, f) { troca = cor; try { return f(); } finally { troca = null; } }
function spr(w, h, f, borda = true) {
  const c = tela(w + 2, h + 2), g = c.getContext('2d', { willReadFrequently: true }); g.translate(1, 1);
  const r = (x, y, l, a, cor) => { if (troca) cor = troca(cor, y); if (!cor) return; g.fillStyle = cor; g.fillRect(x, y, l, a); };
  f({ r, p: (x, y, cor) => r(x, y, 1, 1, cor), apaga: (x, y, l = 1, a = 1) => g.clearRect(x, y, l, a),
    // ellipse by rows, without smoothing
    o: (cx, cy, rx, ry, cor) => { for (let y = -ry; y <= ry; y++) { const l = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.4) * (ry + 0.4))))); r(cx - l, cy + y, l * 2 + 1, 1, cor); } },
    m: (x, y, linhas, pal) => linhas.forEach((l, j) => [...l].forEach((ch, i) => pal[ch] && r(x + i, y + j, 1, 1, pal[ch]))) });
  if (!borda) return c;
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data, src = a.slice(), W = c.width;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (src[i + 3]) continue;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const u = x + dx, v = y + dy, j = (v * W + u) * 4; if (u < 0 || v < 0 || u >= W || v >= c.height || !src[j + 3]) continue; a[i] = src[j] * 0.34 + 18; a[i + 1] = src[j + 1] * 0.28 + 8; a[i + 2] = src[j + 2] * 0.34 + 18; a[i + 3] = 255; break; }
  }
  g.putImageData(d, 0, 0); return c;
}

/* ---------- furniture ---------- */
const madeira = { carvalho: '#b8794a', branca: '#e9dfce', nogueira: '#7b4a35', musgo: '#7d9468', cereja: '#96403a' };
export const NICHO = { x: 6, l: 48, y: [15, 34, 53, 72], a: 16 }; // where the books go inside a bookcase sprite
function estante(c, topo) {
  const k = tom(c, 0.28), s = tom(c, -0.25), e = tom(c, -0.52), ee = tom(c, -0.62);
  return spr(60, 96, ({ r, p }) => {
    r(3, 8, 54, 82, c); r(3, 8, 2, 82, k); r(55, 8, 2, 82, s);
    r(1, 6, 58, 4, c); r(1, 6, 58, 1, k); r(1, 10, 58, 1, s);
    if (topo === 'arco') { r(6, 4, 48, 2, c); r(12, 2, 36, 2, c); r(20, 0, 20, 2, c); r(20, 0, 20, 1, k); r(12, 2, 8, 1, k); r(40, 2, 8, 1, k); r(28, 2, 4, 3, s); p(29, 3, k); p(30, 3, k); }
    if (topo === 'onda') for (let i = 0; i < 6; i++) { r(4 + i * 9, 4, 7, 2, c); r(5 + i * 9, 3, 5, 1, k); }
    if (topo === 'reto') { r(0, 4, 60, 2, c); r(0, 4, 60, 1, k); }
    for (const y of NICHO.y) { r(6, y - 1, 48, 17, e); r(6, y - 1, 48, 3, ee); r(6, y - 1, 2, 17, ee); r(5, y + 16, 50, 2, c); r(5, y + 16, 50, 1, k); }
    r(1, 89, 58, 4, c); r(1, 89, 58, 1, k); r(1, 92, 58, 1, s); r(3, 93, 5, 3, s); r(52, 93, 5, 3, s);
  });
}
function sofa(c, alm) {
  const k = tom(c, 0.45), s = tom(c, -0.14), ss = tom(c, -0.28);
  return spr(70, 40, ({ r, p }) => {
    r(8, 2, 26, 22, c); r(36, 2, 26, 22, c); r(10, 0, 22, 2, k); r(38, 0, 22, 2, k); r(8, 2, 26, 2, k); r(36, 2, 26, 2, k); r(34, 3, 2, 20, ss); r(30, 6, 4, 16, s); r(58, 6, 4, 16, s);
    r(8, 21, 54, 9, k); r(8, 27, 54, 3, c); r(8, 30, 54, 5, s); r(34, 21, 1, 9, s); r(12, 32, 46, 1, ss);
    for (const x of [0, 60]) { r(x, 13, 10, 22, c); r(x + 1, 11, 8, 2, k); r(x, 13, 10, 3, k); r(x + 8, 16, 2, 19, s); r(x, 32, 10, 3, s); }
    r(3, 36, 4, 4, '#6d3a2c'); r(63, 36, 4, 4, '#6d3a2c');
    if (alm) { r(13, 9, 14, 13, alm); r(12, 11, 16, 9, alm); r(13, 9, 11, 2, tom(alm, 0.35)); r(12, 11, 2, 6, tom(alm, 0.35)); r(15, 20, 12, 2, tom(alm, -0.25)); p(20, 15, tom(alm, -0.3)); }
  });
}
const poltrona = (c) => { const k = tom(c, 0.35), s = tom(c, -0.18), ss = tom(c, -0.32); return spr(40, 44, ({ r, p }) => { r(6, 3, 28, 26, c); r(9, 0, 22, 3, k); r(6, 3, 28, 2, k); for (const [x, y] of [[13, 9], [20, 9], [27, 9], [16, 15], [24, 15]]) p(x, y, ss); r(30, 5, 4, 20, s); r(7, 23, 26, 9, k); r(7, 29, 26, 3, c); r(7, 32, 26, 6, s); for (const x of [0, 31]) { r(x, 16, 9, 22, c); r(x + 1, 14, 7, 2, k); r(x, 16, 9, 2, k); r(x + 7, 18, 2, 20, s); } r(3, 39, 3, 5, '#6d3a2c'); r(34, 39, 3, 5, '#6d3a2c'); }); };
const folha = (g, x, y, d, c) => { for (let i = 0; i < 7; i++) { const l = [1, 2, 3, 3, 3, 2, 1][i]; g.r(d > 0 ? x + i : x - i, y - Math.round(i * 0.7) - l + 2, 1, l * 2 - 1, i < 3 ? tom(c, -0.15) : c); } g.p(x + d * 3, y - 2, tom(c, 0.35)); g.p(x + d * 4, y - 3, tom(c, 0.35)); };
const vaso = (g, x, y, l, a, c) => { g.r(x, y, l, 3, tom(c, 0.2)); g.r(x + 1, y + 3, l - 2, a - 3, c); g.r(x + l - 4, y + 3, 3, a - 3, tom(c, -0.22)); };
function tapete(c, d, listras) { return spr(listras ? 84 : 74, listras ? 28 : 30, (g) => { if (listras) { for (let y = 0; y < 28; y++) g.r(Math.round((27 - y) / 5), y, 84 - 2 * Math.round((27 - y) / 5), 1, (y >> 2) % 3 === 1 ? d : (y >> 2) % 3 === 2 ? tom(c, 0.3) : c); } else { g.o(36, 14, 36, 14, c); g.o(36, 14, 31, 11, d); g.o(36, 14, 28, 9, c); g.o(36, 14, 15, 5, tom(c, 0.35)); g.o(36, 14, 11, 3, d); } }); }

const J = (w, h, f) => spr(w, h, f);
const moldura = (w, h, f, c = '#b8794a') => spr(w, h, (g) => { g.r(0, 0, w, h, c); g.r(0, 0, w, 1, tom(c, 0.3)); g.r(0, 0, 1, h, tom(c, 0.3)); g.r(0, h - 1, w, 1, tom(c, -0.3)); f(g); });
function janela(tecido, t, fechada) { // t = hour
  const ceu = t >= 6 && t < 8 ? ['#e9b8a0', '#f3d9b1'] : t >= 8 && t < 17 ? ['#8fc4d8', '#bfe0e2'] : t >= 17 && t < 19 ? ['#d98a72', '#efc08a'] : ['#232a52', '#333c6b'], noite = t >= 19 || t < 6;
  return spr(62, 62, (g) => {
    const m = '#9a5f3e'; g.r(9, 5, 44, 52, m); g.r(9, 5, 44, 1, tom(m, 0.3)); g.r(12, 8, 38, 46, ceu[0]); g.r(12, 34, 38, 20, ceu[1]);
    if (noite) { for (const [x, y] of [[16, 28], [28, 15], [35, 24], [45, 31], [43, 12], [20, 38], [37, 41]]) g.p(x, y, '#f5ecd0'); g.o(21, 17, 4, 4, '#f5ecd0'); g.o(23, 15, 3, 3, ceu[0]); }
    else { if (t < 17) { g.r(15, 18, 10, 3, '#f4f7ee'); g.r(18, 16, 5, 2, '#f4f7ee'); g.r(36, 26, 11, 3, '#f4f7ee'); } else g.o(40, 36, 6, 6, '#f8e3a0'); }
    const mo = noite ? '#1d3a3f' : '#6f9a6a'; g.o(20, 56, 12, 8, mo); g.o(42, 57, 13, 7, tom(mo, -0.15)); g.r(9, 54, 44, 3, m); g.r(5, 57, 52, 3, tom(m, 0.15)); g.r(5, 59, 52, 1, tom(m, -0.25));
    g.r(30, 8, 2, 46, m); g.r(12, 30, 38, 2, m); g.r(50, 8, 1, 46, tom(m, -0.25));
    g.r(0, 1, 62, 2, '#6d3a2c'); g.r(0, 0, 2, 4, '#6d3a2c'); g.r(60, 0, 2, 4, '#6d3a2c');
    if (fechada) {
      for (const x of [3, 31]) {
        g.r(x, 2, 28, 57, tecido);
        for (let i = 0; i < 28; i += 7) {
          g.r(x + i, 3, 2, 54, tom(tecido, -0.18)); g.r(x + i + 3, 4, 2, 52, tom(tecido, 0.24));
          g.r(x + i, 57, 7, 2, tom(tecido, -0.26)); g.r(x + i + 2, 58, 4, 2, tecido);
        }
      }
      g.r(30, 3, 1, 56, tom(tecido, -0.36)); return;
    }
    for (const x of [3, 48]) { g.r(x, 2, 11, 57, tecido); for (const i of [2, 6, 9]) g.r(x + i, 4, 1, 54, tom(tecido, -0.14)); g.r(x + 4, 4, 1, 50, tom(tecido, 0.4)); g.r(x, 57, 11, 2, tom(tecido, -0.2)); }
  });
}
const ANIMA = new Set(['lareira', 'luzinhas']);
/** nome, preço, onde: 'parede' | 'chao' | 'tapete'; f(hour, frame) -> sprite */
export const ITENS = {
  'estante-carvalho': { nome: 'Estante de carvalho', preco: 0, estante: 1, f: () => estante(madeira.carvalho, 'arco') },
  'estante-branca': { nome: 'Estante branca', preco: 220, estante: 1, f: () => estante(madeira.branca, 'onda') },
  'estante-nogueira': { nome: 'Estante de nogueira', preco: 220, estante: 1, f: () => estante(madeira.nogueira, 'reto') },
  'estante-musgo': { nome: 'Estante verde', preco: 240, estante: 1, f: () => estante(madeira.musgo, 'arco') },
  'sofa-creme': { nome: 'Sofá creme', preco: 0, f: () => sofa('#e6d6bd', '#5b8fa8') },
  'sofa-rosa': { nome: 'Sofá rosa', preco: 180, f: () => sofa('#d98f92', '#f0dcb4') },
  'sofa-azul': { nome: 'Sofá azul', preco: 180, f: () => sofa('#5f7f9e', '#e0a548') },
  poltrona: { nome: 'Poltrona verde', preco: 150, f: () => poltrona('#6f8f5f') },
  'poltrona-mostarda': { nome: 'Poltrona mostarda', preco: 150, f: () => poltrona('#d3a03e') },
  pufe: { nome: 'Pufe', preco: 60, f: () => J(24, 16, (g) => { const c = '#c96f5a'; g.o(12, 9, 11, 6, c); g.r(1, 7, 23, 4, c); g.o(12, 5, 10, 4, tom(c, 0.25)); g.p(12, 4, tom(c, -0.3)); g.r(3, 13, 19, 2, tom(c, -0.22)); }) },
  'mesa-centro': { nome: 'Mesa de centro', preco: 80, f: () => J(54, 26, (g) => { const c = madeira.cereja; g.r(5, 0, 44, 2, tom(c, 0.25)); g.r(2, 2, 50, 7, c); g.r(0, 4, 54, 5, c); g.r(0, 9, 54, 3, tom(c, -0.3)); for (const [x, d] of [[5, -1], [45, 1]]) { g.r(x, 12, 4, 6, c); g.r(x + d, 18, 3, 5, c); g.r(x + d * 2, 23, 3, 3, tom(c, -0.25)); } g.r(19, 2, 13, 3, '#4f7f86'); g.r(19, 2, 13, 1, '#8fb9b3'); g.r(20, 5, 12, 1, '#f3ead7'); g.r(37, 0, 5, 5, '#f3ead7'); g.r(38, 1, 3, 1, '#6d3a2c'); g.p(42, 2, '#f3ead7'); }) },
  criado: { nome: 'Criado-mudo', preco: 90, f: () => J(32, 36, (g) => { const c = madeira.carvalho; g.r(0, 0, 32, 4, tom(c, 0.2)); g.r(1, 4, 30, 28, c); g.r(28, 4, 3, 28, tom(c, -0.2)); g.r(4, 7, 23, 8, tom(c, 0.12)); g.r(13, 10, 5, 2, '#6d3a2c'); g.r(4, 18, 23, 11, tom(c, -0.55)); g.r(6, 25, 16, 2, '#4f7f86'); g.r(6, 27, 18, 2, '#c96f5a'); g.r(7, 22, 13, 3, '#d3a03e'); g.r(2, 32, 4, 4, tom(c, -0.25)); g.r(26, 32, 4, 4, tom(c, -0.25)); }) },
  luminaria: { nome: 'Luminária de pé', preco: 0, luz: 12, f: () => J(24, 70, (g) => { const c = '#f0cf7e'; for (let y = 0; y < 17; y++) { const l = 5 + Math.round(y * 0.36); g.r(12 - l, y, l * 2, 1, y > 14 ? tom(c, -0.2) : c); g.r(12 - l + 1, y, 2, 1, tom(c, 0.5)); } g.r(11, 17, 2, 48, '#6d3a2c'); g.r(11, 17, 1, 48, '#a56a4a'); g.r(5, 65, 14, 3, '#6d3a2c'); g.r(3, 68, 18, 2, '#54291f'); }) },
  'tapete-redondo': { nome: 'Tapete redondo', preco: 80, onde: 'tapete', f: () => tapete('#c77b6b', '#f0dcb4') },
  'tapete-listrado': { nome: 'Tapete listrado', preco: 80, onde: 'tapete', f: () => tapete('#5b8f8a', '#e9d8b0', 1) },
  costela: { nome: 'Costela-de-adão', preco: 70, f: () => J(34, 50, (g) => { g.r(16, 14, 2, 22, '#4f6f42'); for (const [x, y, d, c] of [[17, 12, 1, '#6f9a58'], [16, 14, -1, '#5f8a4e'], [18, 20, 1, '#5f8a4e'], [15, 22, -1, '#6f9a58'], [18, 29, 1, '#6f9a58'], [15, 31, -1, '#5f8a4e']]) { folha(g, x, y, d, c); folha(g, x + d * 4, y - 3, d, c); } vaso(g, 8, 35, 18, 15, '#c96f4a'); }) },
  cacto: { nome: 'Cacto', preco: 50, f: () => J(20, 30, (g) => { const c = '#6f9a58'; g.r(7, 2, 7, 18, c); g.r(8, 0, 5, 2, c); g.r(8, 2, 1, 17, tom(c, 0.3)); g.r(12, 3, 2, 17, tom(c, -0.2)); g.r(1, 7, 4, 6, c); g.r(1, 11, 7, 3, c); g.r(16, 5, 3, 6, c); g.r(13, 9, 6, 3, c); g.r(9, 0, 3, 1, '#e58f9a'); for (const y of [5, 9, 13]) g.p(10, y, '#f3ead7'); vaso(g, 4, 19, 13, 11, '#d9a05a'); }) },
  lareira: { nome: 'Lareira', preco: 400, luz: 24, f: (t, q) => J(58, 62, (g) => { const c = '#a9604c', e = '#d8c3a5'; g.r(3, 8, 52, 54, c); for (let y = 0; y < 13; y++) for (let x = 0; x < 7; x++) { g.r(3 + x * 8 + (y % 2 ? 4 : 0) - 1, 9 + y * 4, x * 8 + (y % 2 ? 4 : 0) < 52 ? 1 : 0, 3, tom(c, -0.25)); } for (let y = 0; y < 13; y++) g.r(3, 12 + y * 4, 52, 1, tom(c, -0.25)); g.r(0, 3, 58, 6, e); g.r(0, 3, 58, 1, tom(e, 0.4)); g.r(0, 8, 58, 1, tom(e, -0.3)); g.r(13, 24, 32, 38, e); g.r(16, 27, 26, 35, '#2f1d22'); const f = q % 2; g.o(29, 50, 9, 8, '#d9573f'); g.r(24 + f, 36, 4, 10, '#d9573f'); g.r(32 - f, 33 + f * 2, 4, 12, '#d9573f'); g.o(29, 52, 6, 6, '#f0a040'); g.r(28 + f, 41, 3, 8, '#f0a040'); g.o(29, 54, 3, 3, '#fbe6a0'); g.r(18, 57, 22, 3, '#7b4a35'); g.r(20, 55, 18, 2, '#96603f'); g.r(8, 0, 3, 3, '#f3ead7'); g.r(44, -1, 7, 4, '#5b8fa8'); }) },
  vitrola: { nome: 'Vitrola', preco: 200, f: () => J(36, 42, (g) => { const c = madeira.nogueira; g.r(0, 12, 36, 22, c); g.r(0, 12, 36, 2, tom(c, 0.3)); g.r(3, 17, 30, 14, tom(c, -0.3)); for (let i = 0; i < 9; i++) g.r(4 + i * 3, 18, 2, 12, ['#d9573f', '#d3a03e', '#5b8fa8', '#f3ead7', '#6f9a58'][i % 5]); g.r(3, 34, 3, 8, c); g.r(30, 34, 3, 8, c); g.r(2, 7, 32, 5, '#c96f5a'); g.r(2, 7, 32, 1, '#e5a08c'); g.o(14, 5, 9, 2, '#2f2430'); g.o(14, 5, 2, 0, '#e0a548'); g.r(27, 2, 2, 6, '#d8d0c4'); g.r(23, 2, 5, 1, '#d8d0c4'); }) },
  globo: { nome: 'Globo', preco: 120, f: () => J(24, 44, (g) => { g.o(11, 12, 10, 10, '#5b8fa8'); g.r(5, 6, 6, 5, '#8fae6a'); g.r(7, 11, 4, 4, '#8fae6a'); g.r(13, 9, 6, 4, '#8fae6a'); g.r(14, 13, 4, 4, '#8fae6a'); g.r(4, 7, 1, 6, '#a5cbd6'); for (let y = 0; y < 22; y++) g.r(21 + Math.round(-Math.abs(y - 11) / 5), y + 2, 2, 1, '#d3a03e'); g.r(10, 24, 3, 15, '#7b4a35'); g.r(5, 38, 13, 3, '#96603f'); g.r(3, 41, 17, 3, '#7b4a35'); }) },
  arranhador: { nome: 'Arranhador', preco: 110, f: () => J(34, 58, (g) => { const c = '#d9c3a0', s = '#b08a62'; g.r(4, 0, 22, 4, c); g.r(4, 0, 22, 1, tom(c, 0.4)); g.r(4, 4, 22, 2, tom(c, -0.2)); g.r(12, 6, 6, 46, s); for (let y = 7; y < 52; y += 2) g.r(12, y, 6, 1, tom(s, -0.2)); g.r(14, 26, 20, 4, c); g.r(14, 30, 20, 2, tom(c, -0.2)); g.r(30, 32, 1, 6, '#6d3a2c'); g.o(30, 40, 2, 2, '#d9573f'); g.r(0, 52, 34, 4, c); g.r(0, 56, 34, 2, tom(c, -0.25)); }) },
  'pilha-livros': { nome: 'Pilha de livros', preco: 40, f: () => J(24, 22, (g) => { [['#5b8fa8', 1, 22], ['#d3a03e', 3, 19], ['#8a5a86', 0, 21], ['#6f8f5f', 4, 17], ['#c96f5a', 2, 20]].forEach(([c, x, l], i) => { const y = 18 - i * 4; g.r(x, y, l, 4, c); g.r(x, y, l, 1, tom(c, 0.35)); g.r(x + l - 3, y + 1, 3, 2, '#f3ead7'); g.r(x + 3, y + 1, 1, 3, tom(c, -0.3)); }); }) },
  'cama-pet': { nome: 'Caminha', preco: 60, f: () => J(36, 14, (g) => { const c = '#8a6a94'; g.o(18, 7, 17, 6, c); g.o(18, 5, 13, 3, '#efe0c8'); g.r(4, 11, 28, 2, tom(c, -0.22)); }) },
  janela: { nome: 'Janela', preco: 0, onde: 'parede', cortina: true, f: (t, q, m, fechada) => janela('#efe2c4', t, fechada) },
  'janela-azul': { nome: 'Janela de cortina azul', preco: 140, onde: 'parede', cortina: true, f: (t, q, m, fechada) => janela('#7fa6b5', t, fechada) },
  'quadro-gato': { nome: 'Retrato do gato', preco: 60, onde: 'parede', f: () => moldura(24, 28, (g) => { g.r(3, 3, 18, 22, '#5b8f8a'); g.o(12, 17, 5, 5, '#332a3a'); g.r(7, 9, 3, 4, '#332a3a'); g.r(15, 9, 3, 4, '#332a3a'); g.p(10, 16, '#f0cf7e'); g.p(14, 16, '#f0cf7e'); g.r(6, 22, 13, 3, '#332a3a'); }, '#d3a03e') },
  'quadro-mar': { nome: 'Quadro do mar', preco: 60, onde: 'parede', f: () => moldura(36, 24, (g) => { g.r(3, 3, 30, 18, '#f0c9a0'); g.o(24, 11, 4, 4, '#d9573f'); g.r(3, 12, 30, 9, '#4f7f96'); for (const [x, y] of [[6, 14], [15, 16], [24, 14], [10, 19], [22, 18]]) g.r(x, y, 5, 1, '#a5cbd6'); }, '#7b4a35') },
  relogio: { nome: 'Relógio', preco: 90, onde: 'parede', hora: 1, f: (t, q, min = 0) => J(23, 23, (g) => { g.o(11, 11, 11, 11, '#96603f'); g.o(11, 11, 8, 8, '#f6eedb'); for (const [x, y] of [[11, 4], [11, 18], [4, 11], [18, 11]]) g.p(x, y, '#6d3a2c'); const m = (a, l, c) => { for (let i = 0; i <= l; i++) g.p(11 + Math.round(Math.sin(a) * i), 11 - Math.round(Math.cos(a) * i), c); }; m((t % 12 + min / 60) / 12 * 6.283, 4, '#332a3a'); m(min / 60 * 6.283, 6, '#d9573f'); }) },
  luzinhas: { nome: 'Varal de luzes', preco: 110, onde: 'parede', f: (t, q) => J(90, 16, (g) => { for (let x = 0; x < 90; x++) g.p(x, Math.round(2 + 6 * Math.sin((x % 45) / 45 * 3.1416)), '#54413a'); for (let i = 0; i < 9; i++) { const x = 5 + i * 10, y = Math.round(3 + 6 * Math.sin((x % 45) / 45 * 3.1416)), c = (i + q) % 2 ? '#fbe6a0' : '#f0a860'; g.r(x - 1, y, 3, 4, c); g.p(x, y + 4, c); } }) },
  prateleira: { nome: 'Prateleira com plantas', preco: 80, onde: 'parede', f: () => J(44, 26, (g) => { const c = madeira.carvalho; g.r(0, 18, 44, 3, c); g.r(0, 18, 44, 1, tom(c, 0.3)); g.r(5, 21, 2, 4, tom(c, -0.3)); g.r(37, 21, 2, 4, tom(c, -0.3)); vaso(g, 4, 11, 9, 7, '#d8d0c4'); for (const [x, y] of [[3, 6], [6, 3], [10, 5], [8, 8], [12, 8]]) g.r(x, y, 3, 4, '#6f9a58'); g.r(18, 6, 4, 12, '#5b8fa8'); g.r(22, 8, 3, 10, '#d3a03e'); g.r(25, 5, 4, 13, '#8a5a86'); vaso(g, 32, 12, 8, 6, '#c96f4a'); g.r(34, 7, 4, 5, '#8fae6a'); g.r(40, 14, 2, 9, '#8fae6a'); }) },
  mapa: { nome: 'Mapa', preco: 90, onde: 'parede', f: () => moldura(40, 30, (g) => { g.r(3, 3, 34, 24, '#ecd9ae'); g.r(7, 7, 11, 9, '#a9bf86'); g.r(10, 15, 6, 7, '#a9bf86'); g.r(22, 6, 12, 8, '#a9bf86'); g.r(25, 14, 7, 7, '#a9bf86'); for (let i = 0; i < 9; i++) if (i % 3 !== 2) g.p(13 + i * 2, 18 - (i % 5 > 2 ? 1 : 0), '#d9573f'); g.r(30, 17, 3, 1, '#d9573f'); g.r(31, 16, 1, 3, '#d9573f'); }, '#7b4a35') },
};
for (const [k, v] of Object.entries({ ...reliquias({ J, moldura, tom }), ...itensTema({ J, moldura, tom }), ...itensMais({ J, moldura, tom, madeira, estante, sofa, poltrona, tapete, janela }), ...itensSagas({ J, moldura, tom }), ...montarAmbientes({ J, tom }) })) { ITENS[k] = v; if (v.anima) ANIMA.add(k); }
export const PAREDES = {
  creme: { nome: 'Creme', preco: 0, c: '#efe1c6' }, lilas: { nome: 'Lilás listrado', preco: 90, c: '#d9c8dc', p: 'listra' }, salvia: { nome: 'Sálvia', preco: 90, c: '#c3cfae', p: 'folha' }, azul: { nome: 'Azul estrelado', preco: 120, c: '#5d6f95', p: 'estrela' }, rosa: { nome: 'Rosa de bolinha', preco: 90, c: '#eebfb4', p: 'bola' }, tijolo: { nome: 'Tijolinho', preco: 140, c: '#c98a70', p: 'tijolo' },
  castelo: { nome: 'Pedra de castelo', preco: 140, c: '#a7a3ad', p: 'tijolo' }, noite: { nome: 'Noite roxa', preco: 120, c: '#4b4674', p: 'estrela' },
  coracao: { nome: 'Corações', preco: 120, c: '#f0c8cc', p: 'coracao' }, mar: { nome: 'Azul do mar', preco: 120, c: '#8fbccb', p: 'onda' }, neve: { nome: 'Flocos de neve', preco: 120, c: '#a9bdd6', p: 'neve' },
  amarelo: { nome: 'Amarelo listrado', preco: 90, c: '#ecd08a', p: 'listra' }, menta: { nome: 'Menta de bolinha', preco: 90, c: '#b8d8c4', p: 'bola' }, vinho: { nome: 'Vinho de folhas', preco: 120, c: '#8f5560', p: 'folha' }, cinza: { nome: 'Cinza liso', preco: 60, c: '#c4c2c6' },
};
export const PISOS = { tabua: { nome: 'Tábua clara', preco: 0, c: '#d2a679' }, escuro: { nome: 'Tábua escura', preco: 90, c: '#8d5b42' }, xadrez: { nome: 'Xadrez', preco: 120, c: '#e6dcc8', p: 'xadrez' }, carpete: { nome: 'Carpete azul', preco: 90, c: '#8aa5ae', p: 'liso' }, ladrilho: { nome: 'Ladrilho de barro', preco: 120, c: '#c98563', p: 'xadrez' }, tacos: { nome: 'Tacos antigos', preco: 130, c: '#a5683f', p: 'taco' }, grama: { nome: 'Gramado', preco: 120, c: '#86ab69', p: 'grama' }, cinza: { nome: 'Tábua cinza', preco: 90, c: '#a9a4a2' }, rosado: { nome: 'Xadrez rosado', preco: 120, c: '#eed2cc', p: 'xadrez' }, carmim: { nome: 'Carpete carmim', preco: 90, c: '#a85a5e', p: 'liso' } };
for (const [tema, { parede, piso }] of Object.entries(REVESTIMENTOS)) {
  if (parede) PAREDES[tema] = parede;
  if (piso) PISOS[tema] = piso;
}


for (const [id, v] of Object.entries(MATERIAIS)) {
  PAREDES[id] = v.parede;
  PISOS[id] = v.piso;
}

/* ---------- pets ---------- */
const GATO = { sentado: ['..b.......b.....', '..bb.....bb.....', '..bpb...bpb.....', '..bbbdbdbbb.....', '.bbbbdbdbbbb....', '.bbbbbbbbbbb....', '.bbebbbbbebb....', '.bbebbbbbebb..b.', '.bbbwwnwwbbb.bb.', '..bbwwwwwbb..bd.', '...bbbbbbb...bb.', '..bbbwwwbbb..bd.', '..bbwwwwwbb.bb..', '.bbbwwwwwbbbbb..', '.bdbwwwwwbdbb...', '.bbbbwwwbbbb....', '.bbwbbbbbwbb....', '.bwwwbbbwwwb....'],
  dormindo: ['..b...b...............', '..bb.bb....bbbbb......', '..bpbpb..bbdbbdbbb....', '.bbbbbbbbbbdbbdbbdb...', '.bbbbbbbbbbbbbbbbdbb..', '.beebeebbbbbbbbbbbbb..', '.bbwnwbbbbbbbbbbbbbb..', '..bwwwbbbbbbbbbbbbbb..', '..bbbbbbbbbbbdbbbbdb..', '..wwbwwbbbbbbbddbbb...'] };
const CAO = { sentado: ['....bbbbbb......', '..dbbbbbbbbd....', '.ddbbbbbbbbdd...', '.ddbebbbbebdd...', '.ddbebbbbebdd...', '.ddbbbwwbbbdd...', '.ddbbwnnwbbdd...', '..dbbwnnwbbd....', '....bwwwwb......', '....brrrrb....b.', '...bbbwwbbb..bb.', '..bbbwwwwbbb.bb.', '..bbwwwwwwbb.b..', '.bbbwwwwwwbbbb..', '.bbbwwwwwwbbbb..', '.bbbbwwwwbbbb...', '.bbwbbbbbbwbb...', '.bwwwbbbbwwwb...'],
  dormindo: ['......................', '..bbbbb....bbbbbb.....', '.bbbbbbdbbbbbbbbbbb...', '.bbbbbbddbbbbbbbbbbb..', '.beebbbddbbbbbbbbbbb..', 'wwbbbbbddbbbbbbbbbbbb.', 'nwwbbbbdbbbbbbbbbbbbbb', 'wwwbbbbbbbbbbbbbbbb.bb', '.bbbbbbbbbbbbdbbbbb..b', '..wwwbwwwbbbbbwwbbb...'] };
const COELHO = { sentado: ['...bb...bb......', '...bpb.bpb......', '...bpb.bpb......', '...bpb.bpb......', '...bpb.bpb......', '...bbb.bbb......', '..bbbbbbbbb.....', '.bbbbbbbbbbb....', '.bbebbbbbebb....', '.bbebbbbbebb....', '.bpbbwnwbbpb....', '..bbbwwwbbb.....', '...bbbbbbb......', '..bbbwwwbbb.....', '.bbbwwwwwbbb.w..', '.bbbwwwwwbbbww..', '.bbwwbbbwwbb.w..', '.bwwwbbbwwwb....'],
  dormindo: ['......................', '.........bbbbbb.......', '..bbbbbbbbbbbbbbb.....', '.bppppbbbbbbbbbbbb....', '.bbbbbbbbbbbbbbbbbb...', '.bbbbbbbbbbbbbbbbbbw..', '.beebbbbbbbbbbbbbbww..', 'nbbbbpbbbbbbbbbbbbbw..', '.wbbbbbbbbbbbbbbbbb...', '..wwbwwbbbbbwwwwbb....'] };
export const PETS = {
  laranja: { nome: 'Gato laranja', m: GATO, pal: { b: '#e0934a', d: '#b8662f', w: '#fbeed8', p: '#eeb0a0', e: '#3a2b33', n: '#c9605a' } },
  preto: { nome: 'Gato preto', m: GATO, pal: { b: '#453d4d', d: '#332c3a', w: '#f2ebe0', p: '#c98a92', e: '#f0cf6a', n: '#d98a8a' } },
  cinza: { nome: 'Gata cinza', m: GATO, pal: { b: '#9aa0ab', d: '#737986', w: '#eef0ef', p: '#e5b0b0', e: '#35523f', n: '#c97a80' } },
  caramelo: { nome: 'Vira-lata caramelo', m: CAO, pal: { b: '#cf9250', d: '#99602f', w: '#f6e3c2', e: '#33242a', n: '#33242a', r: '#4f8f9a' } },
  coelho: { nome: 'Coelho', m: COELHO, pal: { b: '#d8c4ae', d: '#b59c84', w: '#fbf4e8', p: '#e8a9a4', e: '#4a2f38', n: '#c9707a' } },
  siames: { nome: 'Gata siamesa', m: GATO, pal: { b: '#ecdcc0', d: '#8a6a58', w: '#fbf4e4', p: '#8a6a58', e: '#4f8fb8', n: '#6d4a42' } },
  branco: { nome: 'Gato branco', m: GATO, pal: { b: '#f4efe6', d: '#d8cfc4', w: '#fffaf2', p: '#eeb0b0', e: '#4f8f6a', n: '#d98a8a' } },
  dourado: { nome: 'Cachorro dourado', m: CAO, pal: { b: '#ecc47a', d: '#cf9a4a', w: '#fbf0d8', e: '#33242a', n: '#33242a', r: '#c9504a' } },
  pretinho: { nome: 'Cachorro preto', m: CAO, pal: { b: '#4f4754', d: '#332c3a', w: '#e0b48a', e: '#f4ead8', n: '#1f1a24', r: '#e0b04c' } },
  neve: { nome: 'Coelho branco', m: COELHO, pal: { b: '#f4efe8', d: '#d8cfc8', w: '#ffffff', p: '#f0b0b4', e: '#a83c4a', n: '#d98a92' } },
  grafite: { nome: 'Coelho cinza', m: COELHO, pal: { b: '#8d8a98', d: '#6d6a78', w: '#e6e4ea', p: '#d9a0a4', e: '#2c2333', n: '#c9707a' } },
};
export const PRECO_PET = 200;
export function pet(id, pose = 'sentado', pisca = false) {
  const p = PETS[id] || PETS.laranja, l = p.m[pose], pal = { ...p.pal }; if (pose === 'dormindo') pal.e = tom(p.pal.d, -0.45); if (pisca) pal.e = p.pal.d;
  return spr(Math.max(...l.map((x) => x.length)), l.length, (g) => g.m(0, 0, l, pal));
}

const memo = new Map();
export function sprite(i, hora, quadro, min) { const t = ITENS[i], k = i + (t.onde === 'parede' || t.hora ? hora : '') + (ANIMA.has(i) ? '/' + quadro % 2 : '') + (t.hora ? ':' + min : ''); let s = memo.get(k); if (!s) { if (memo.size > 200) memo.clear(); memo.set(k, s = t.f(hora, quadro, min)); } return s; }

/* ---------- room ---------- */
/** Books as spines, in the order they were finished, across every bookcase that is out. */
export const larg = (b) => b.paginas > 600 ? 5 : b.paginas > 250 ? 4 : 3;
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const CORES = ['#b5533f', '#4f7f86', '#d3a03e', '#6f8f5f', '#8a5a86', '#5d6f95', '#c77b6b', '#7b4a35', '#3f6f5f', '#a04a5a'];
export const corLivro = (b) => b.cor || CORES[hash(b.titulo + b.autor) % CORES.length];
export function lombadas(g, x0, y0, livros) { // returns how many were drawn
  let i = 0;
  for (const ny of NICHO.y) { let x = NICHO.x + 2, fim = NICHO.x + NICHO.l - 1; while (i < livros.length && x + larg(livros[i]) <= fim) { const b = livros[i], h = hash(b.titulo), l = larg(b), a = 11 + h % 4, c = corLivro(b), y = y0 + 1 + ny + NICHO.a - a, X0 = x0 + 1 + x; g.fillStyle = c; g.fillRect(X0, y, l, a); g.fillStyle = tom(c, 0.3); g.fillRect(X0, y, 1, a); g.fillStyle = tom(c, -0.35); g.fillRect(X0 + l - 1, y, 1, a); g.fillStyle = h % 3 ? tom(c, 0.6) : '#e0b55a'; g.fillRect(X0, y + 2 + h % 2, l, 1); if (h % 2) g.fillRect(X0, y + a - 3, l, 1); x += l; i++; } }
  return i;
}
export function fundo(g, W, Hh, chao, parede, piso, cx = W >> 1) {
  const p = PAREDES[parede] || PAREDES.creme, f = PISOS[piso] || PISOS.tabua, r = (x, y, l, a, c) => { g.fillStyle = c; g.fillRect(x, y, l, a); }, k = tom(p.c, 0.3), s = tom(p.c, -0.1);
  r(0, 0, W, chao, p.c);
  for (let x = cx % 16 - 16; x < W; x += 16) for (let y = chao % 16 - 16; y < chao; y += 16) {
    estampa(r, p.p, x, y, k, s);
    if (p.p === 'listra' && !(y >> 4)) r(x, 0, 6, chao, k); if (p.p === 'bola') { r(x + 3, y + 3, 2, 2, k); r(x + 11, y + 11, 2, 2, k); } if (p.p === 'folha') { r(x + 4, y + 4, 1, 5, s); r(x + 2, y + 4, 2, 2, s); r(x + 5, y + 6, 2, 2, s); r(x + 12, y + 12, 1, 4, s); r(x + 13, y + 12, 2, 2, s); }
    if (p.p === 'coracao') { r(x + 3, y + 3, 2, 2, s); r(x + 6, y + 3, 2, 2, s); r(x + 3, y + 5, 5, 1, s); r(x + 4, y + 6, 3, 1, s); r(x + 5, y + 7, 1, 1, s); r(x + 12, y + 12, 2, 2, k); } if (p.p === 'onda') { r(x, y + 5, 4, 1, k); r(x + 4, y + 4, 4, 1, k); r(x + 8, y + 5, 4, 1, k); r(x + 12, y + 6, 4, 1, k); r(x + 4, y + 13, 4, 1, s); r(x + 8, y + 12, 4, 1, s); } if (p.p === 'neve') { r(x + 4, y + 2, 1, 5, k); r(x + 2, y + 4, 5, 1, k); r(x + 12, y + 11, 1, 1, k); r(x + 11, y + 12, 3, 1, k); r(x + 12, y + 13, 1, 1, k); }
    if (p.p === 'estrela') { r(x + 4, y + 3, 1, 3, '#e8d9a0'); r(x + 3, y + 4, 3, 1, '#e8d9a0'); r(x + 12, y + 11, 1, 1, k); } if (p.p === 'tijolo') { r(x, y, 16, 1, s); r(x, y + 8, 16, 1, s); r(x, y, 1, 8, s); r(x + 8, y + 8, 1, 8, s); r(x + 2, y + 2, 4, 1, k); }
  }
  if (!p.p) for (let x = cx % 24 - 24; x < W; x += 24) r(x, 0, 1, chao, s);
  r(0, chao - 7, W, 7, tom(p.c, 0.55)); r(0, chao - 7, W, 1, tom(p.c, -0.18)); r(0, chao - 1, W, 1, tom(f.c, -0.4));
  r(0, chao, W, Hh - chao, f.c); const e = tom(f.c, -0.14), l = tom(f.c, 0.16);
  ladrilhos(r, f.p, W, Hh, chao, cx, l, e);
  if (!f.p) for (let y = chao, j = 0, a = 7; y < Hh; y += a, j++, a = Math.min(16, a + 1)) { r(0, y, W, 1, e); r(0, y + 1, W, 1, l); for (let x = (cx + j * 37) % 58 - 58; x < W; x += 58) r(x, y, 1, a, e); }
  if (f.p === 'xadrez') for (let y = chao, j = 0, a = 7; y < Hh; y += a, j++, a = Math.min(14, a + 1)) for (let x = (cx % 32) - 32 + (j % 2) * 16; x < W; x += 32) r(x, y, 16, a, tom(f.c, -0.4));
  if (f.p === 'liso') for (let y = chao + 4; y < Hh; y += 6) for (let x = (y % 4) * 3; x < W; x += 12) r(x, y, 2, 1, l);
  if (f.p === 'taco') for (let y = chao, j = 0; y < Hh; y += 8, j++) for (let x = (cx % 32) - 32; x < W; x += 32) { const q = j % 2 ? 16 : 0; for (let i = 0; i < 4; i++) { r(x + q, y + i * 2, 16, 1, i % 2 ? e : l); r(x + (q ? 0 : 16) + i * 4, y, 1, 8, e); } }
  if (f.p === 'grama') for (let y = chao + 5; y < Hh; y += 7) for (let x = (y * 5) % 17; x < W; x += 17) { r(x, y, 1, 3, e); r(x + 2, y - 1, 1, 4, e); r(x + 9, y + 2, 1, 2, l); }
  r(0, chao, W, 3, tom(f.c, -0.28));
}

/* ---------- covers ---------- */
const EMBLEMA = { Fantasia: ['....a....', '...aaa...', '....a....', '.a..a..a.', 'aaa.a.aaa', '.a..a..a.', '....a....', '...aaa...', '...aaa...'], Romance: ['.........', '.aa...aa.', 'aaaa.aaaa', 'aaaaaaaaa', 'aaaaaaaaa', '.aaaaaaa.', '..aaaaa..', '...aaa...', '....a....'], Suspense: ['.........', '..aaaaa..', '.a.....a.', 'a..aaa..a', 'a..aaa..a', 'a..aaa..a', '.a.....a.', '..aaaaa..', '.........'], Terror: ['..aaaaa..', '.aaaaaaa.', '.a..a..a.', '.a..a..a.', '.aaaaaaa.', '.aaaaaaa.', '.aaaaaaa.', '.aaaaaaa.', '.a..a..a.'], 'Ficção científica': ['....a....', '...aaa...', '...a.a...', '...aaa...', '...aaa...', '..aaaaa..', '.aaaaaaa.', '.a..a..a.', '....a....'] };
const LOSANGO = ['....a....', '...a.a...', '..a...a..', '.a..a..a.', 'a..aaa..a', '.a..a..a.', '..a...a..', '...a.a...', '....a....'];
export const CW = 32, CH = 48;
export function capaFeita(b) {
  const c = tela(CW, CH), g = c.getContext('2d'), cor = corLivro(b), h = hash(b.titulo), t = tom(cor, 0.62), r = (x, y, l, a, k) => { g.fillStyle = k; g.fillRect(x, y, l, a); };
  r(0, 0, CW, CH, cor); r(0, 0, 3, CH, tom(cor, -0.28)); r(3, 0, 1, CH, tom(cor, 0.18)); r(6, 3, 23, 1, t); r(6, 44, 23, 1, t); r(6, 3, 1, 42, t); r(28, 3, 1, 42, t);
  const ps = b.titulo.split(/\s+/).slice(0, 4); ps.forEach((p, i) => r(9, 7 + i * 3, Math.max(3, Math.min(17, p.length * 2)), 1, t));
  (EMBLEMA[b.genero] || LOSANGO).forEach((l, j) => [...l].forEach((ch, i) => ch === 'a' && r(13 + i, 22 + j, 1, 1, h % 2 ? '#f0cf7e' : t))); r(9, 39, 13, 1, t); return c;
}
/** A photo of a cover turned into a 32x48 pixel one. Throws if the picture cannot be read. */
export function capaDeFoto(img) {
  const c = tela(CW, CH), g = c.getContext('2d', { willReadFrequently: true }), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, r = CW / CH, w = Math.min(iw, ih * r), h = Math.min(ih, iw / r);
  // halve in steps: a single big reduction skips pixels
  let f = tela(Math.max(CW, Math.round(w)), Math.max(CH, Math.round(h))), fg = f.getContext('2d'); fg.drawImage(img, (iw - w) / 2, (ih - h) / 2, w, h, 0, 0, f.width, f.height);
  while (f.width > CW * 2) { const n = tela(f.width >> 1, f.height >> 1); n.getContext('2d').drawImage(f, 0, 0, n.width, n.height); f = n; }
  g.drawImage(f, 0, 0, CW, CH); const d = g.getImageData(0, 0, CW, CH), a = d.data; let m = [0, 0, 0, 0];
  for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]), pe = 8 + (mx - mn) * (mx > 40 ? 1 : 0.2); for (let j = 0; j < 3; j++) { m[j] += a[i + j] * pe; a[i + j] = Math.min(255, Math.round(((a[i + j] - 128) * 1.12 + 128) / 20) * 20); } m[3] += pe; }
  for (let y = 0; y < CH; y++) { const i = y * CW * 4; for (let j = 0; j < 3; j++) { a[i + j] *= 0.6; a[i + 4 + j] = Math.min(255, a[i + 4 + j] * 1.12 + 10); } }
  g.putImageData(d, 0, 0); return { url: c.toDataURL('image/png'), cor: X(m[0] / m[3], m[1] / m[3], m[2] / m[3]) };
}

/* ---------- icons: 12x12 maps to crisp SVG ---------- */
const I = {
  olho: ['............', '............', '....aaaa....', '..aa....aa..', '.a...aa...a.', 'a...aaaa...a', 'a...aaaa...a', '.a...aa...a.', '..aa....aa..', '....aaaa....', '............', '............'],
  laser: ['.........b..', '........bbb.', '.........b..', '.......b....', '............', '.....b......', '............', '...aa.......', '..aaaa......', '.aaaa.......', 'aaaa........', '.aa.........'],
  casa: ['.....aa.....', '....aaaa....', '...aaaaaa...', '..aaaaaaaa..', '.aaaaaaaaaa.', 'aaaaaaaaaaaa', '..aaaaaaaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '............'],
  estante: ['............', 'aaa.aa......', 'a.a.aa.aaa..', 'aaa.aa.a.a..', 'aaa.aa.aaa..', 'aaa.aa.aaaa.', 'aaa.aa..aaa.', 'a.a.aa..aaa.', 'aaa.aa..aaaa', '............', 'aaaaaaaaaaaa', '............'],
  lupa: ['...aaaa.....', '..a....a....', '.a......a...', '.a......a...', '.a......a...', '.a......a...', '..a....a....', '...aaaaaa...', '........aa..', '.........aa.', '..........aa', '............'],
  loja: ['............', '.aaaaaaaaaa.', 'aa.aa.aa.aa.', 'aa.aa.aa.aaa', 'aa.aa.aa.aaa', '.a..a..a..a.', '.aaaaaaaaaa.', '.a...aaaaaa.', '.a...aa..aa.', '.a...aa..aa.', '.aaaaaa..aa.', '............'],
  grafico: ['............', '.........aaa', '.........aaa', '.....aaa.aaa', '.....aaa.aaa', '.....aaa.aaa', '.aaa.aaa.aaa', '.aaa.aaa.aaa', '.aaa.aaa.aaa', '.aaa.aaa.aaa', '............', 'aaaaaaaaaaaa'],
  ajustes: ['.....aa.....', '.aa.aaaa.aa.', '.aaaaaaaaaa.', '..aaaaaaaa..', '.aaaa..aaaa.', 'aaaa....aaaa', 'aaaa....aaaa', '.aaaa..aaaa.', '..aaaaaaaa..', '.aaaaaaaaaa.', '.aa.aaaa.aa.', '.....aa.....'],
  frente: ['............', '.....aa.....', '....aaaa....', '...aaaaaa...', '..aaaaaaaa..', '.....aa.....', '.....aa.....', '.....aa.....', '.....aa.....', '............', '.aaaaaaaaaa.', '............'],
  atras: ['............', '.aaaaaaaaaa.', '............', '.....aa.....', '.....aa.....', '.....aa.....', '.....aa.....', '..aaaaaaaa..', '...aaaaaa...', '....aaaa....', '.....aa.....', '............'],
  menos: ['............', '............', '............', '............', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '............', '............', '............', '............'],
  ampliar: ['aaaaaaaaaaaa', 'a....a.....a', 'a....a.....a', 'a....a..a..a', 'a....a..aa.a', 'a....aaaaaaa', 'a....aaaaaaa', 'a....a..aa.a', 'a....a..a..a', 'a....a.....a', 'a....a.....a', 'aaaaaaaaaaaa'],
  play: ['............', '..aa........', '..aaaa......', '..aaaaaa....', '..aaaaaaaa..', '..aaaaaaaaa.', '..aaaaaaaaa.', '..aaaaaaaa..', '..aaaaaa....', '..aaaa......', '..aa........', '............'],
  pausa: ['............', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '..aaa..aaa..', '............'],
  certo: ['............', '............', '..........aa', '.........aaa', '........aaa.', 'aa.....aaa..', 'aaa...aaa...', '.aaa.aaa....', '..aaaaa.....', '...aaa......', '....a.......', '............'],
  fecha: ['............', '.aa......aa.', '.aaa....aaa.', '..aaa..aaa..', '...aaaaaa...', '....aaaa....', '....aaaa....', '...aaaaaa...', '..aaa..aaa..', '.aaa....aaa.', '.aa......aa.', '............'],
  mais: ['............', '....aaaa....', '....aaaa....', '....aaaa....', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '....aaaa....', '....aaaa....', '....aaaa....', '............'],
  pincel: ['.........aa.', '........aaaa', '.......aaaaa', '......aaaaa.', '.....aaaaa..', '....aaaaa...', '....aaaa....', '..aa.aa.....', '.aaaa.......', '.aaaa.......', 'aaaa........', 'aaa.........'],
  lixo: ['....aaaa....', '.aaaaaaaaaa.', '............', '..aaaaaaaa..', '..a.aa.a.a..', '..a.aa.a.a..', '..a.aa.a.a..', '..a.aa.a.a..', '..a.aa.a.a..', '..aaaaaaaa..', '...aaaaaa...', '............'],
  estrela: ['.....aa.....', '.....aa.....', '....aaaa....', 'aaaaaaaaaaaa', '.aaaaaaaaaa.', '..aaaaaaaa..', '...aaaaaa...', '..aaaaaaaa..', '..aaa..aaa..', '.aaa....aaa.', '.aa......aa.', '............'],
  volta: ['............', '....aa......', '...aaa......', '..aaa.......', '.aaaaaaaaaa.', 'aaaaaaaaaaa.', 'aaaaaaaaaaa.', '.aaaaaaaaaa.', '..aaa.......', '...aaa......', '....aa......', '............'],
  relogio: ['...aaaaaa...', '..a......a..', '.a...aa...a.', 'a....aa....a', 'a....aa....a', 'a....aa....a', 'a....aaaa..a', 'a.....aaa..a', 'a..........a', '.a........a.', '..a......a..', '...aaaaaa...'],
  fogo: ['.....a......', '.....aa.....', '....aaa.....', '...aaaa.a...', '..aaaaaaaa..', '..aaabaaaa..', '.aaabbaaaaa.', '.aaabbbbaaa.', '.aabbbbbbaa.', '.aabbccbbaa.', '..aabccbaa..', '...aaaaaa...'],
  moeda: ['...aaaaaa...', '..accccaaa..', '.accbbbbbaa.', '.acbbccbbba.', 'acbbcbbbbbba', 'acbbcbbbbbba', 'acbbcbbbbbba', 'aabbcbbbbbba', '.abbbccbbba.', '.aabbbbbbaa.', '..aaabbaaa..', '...aaaaaa...'],
  folga: ['....aaaa....', '..aabbaa....', '.aabba......', '.abba.......', 'aabba.......', 'aabba.......', 'aabbba......', '.abbbba...aa', '.aabbbbaaaa.', '..aabbbbaa..', '....aaaa....', '............'],
  trofeu: ['..aaaaaaaa..', 'aaacbbbbaaaa', 'a.acbbbba..a', 'a.acbbbba..a', '.aacbbbbaaa.', '...acbba....', '....abba....', '.....aa.....', '.....aa.....', '....abba....', '...aabbaa...', '...aaaaaa...'],
  coracao: ['............', '..aa....aa..', '.aaaa..aaaa.', 'aabaaaaaaaaa', 'aabaaaaaaaaa', 'aaaaaaaaaaaa', '.aaaaaaaaaa.', '..aaaaaaaa..', '...aaaaaa...', '....aaaa....', '.....aa.....', '............'],
};
const PAL = { laser: ['currentColor', '#e0392f'], fogo: ['#d9573f', '#f0a040', '#fbe6a0'], moeda: ['#a8701f', '#e8b040', '#fbe6a0'], folga: ['#54508a', '#a9a6d6'], trofeu: ['#a8701f', '#e8b040', '#fbe6a0'], coracao: ['#d9573f', '#f6c0b0'] };
export function icone(n, cls = '') {
  const cam = {}; I[n].forEach((l, y) => { for (const m of l.matchAll(/a+|b+|c+/g)) (cam[m[0][0]] ||= []).push(`M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`); });
  return `<svg class="ic ${cls}" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${Object.entries(cam).map(([k, d]) => `<path fill="${PAL[n]?.['abc'.indexOf(k)] || 'currentColor'}" d="${d.join('')}"/>`).join('')}</svg>`;
}
