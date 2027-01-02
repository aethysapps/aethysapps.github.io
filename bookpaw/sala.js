// The living room: drawing the scene, lamps, the pet moving around and the shop preview.
// Everything above "screen" is pure (runs in Node, see testes/sala.mjs). The pet's position lives only in memory.
import * as A from './arte.js';

export const LASER = { nome: 'Laser', preco: 80 };

/* ---------- size, place and depth of each piece ---------- */
export const TAMANHOS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const PEQUENO = { 'esfera-alada': 0.5, 'relogio-bolso': 0.5, broche: 0.5, 'anel-veludo': 0.5, 'carta-lacrada': 0.5, varinha: 0.75 }; // drawn bigger than they should look
export const tamanho = (c) => c.i === 'pet' ? 1 : c.e || PEQUENO[c.i] || 1;
/** Next size up (1) or down (-1), or 0 when there is none or it would not fit in the room. */
export function outroTamanho(c, dir, s) { if (c.i === 'pet') return 0; const e = TAMANHOS[TAMANHOS.indexOf(tamanho(c)) + dir]; return e && (dir < 0 || e <= 1 || s.height * e <= 130 && s.width * e <= 170) ? e : 0; }
const PRESO = /^(janela|bandeira-|cachecol-)|^(porta-redonda|luzinhas|arco-flores|varal-cordel|polaroides|meia-natal|lanterna-papel|estandarte-dragao|camisa-time|prateleira|pocoes|teia|flamula)$/;
const SOLTO = new Set('cacto globo pilha-livros secreto-pedra secreto-castelo chapeu-bruxo coroa dragao ovo-dragao anfora lira maquina-escrever abobora candelabro corvo balao foguete robo rosa-redoma raposa bule buque bonsai anel-veludo ninho-dragoes expresso barco-papel varinha bola-cristal mandragora livro-monstro caneca elmo busto paraquedas binoculos lupa-grande cachimbo telefone gramofone lua-luminaria cartola radio carta-lacrada ramen katana gato-sorte pilha-manga patins taca bola-basquete tulipas urso bolo vela-aroma navio-garrafa farol concha polvo ampulheta pena-tinteiro candeeiro globo-celeste cofrinho despertador garrafa-cafe presentes globo-neve dinossauro ovo-dino samambaia vulcao microscopio regador girassois cesta moinho violao'.split(' '));
/** Where a piece may go: 'parede' (wall only), 'tapete', 'chao' (floor only) or 'livre' (anywhere, also on top of furniture). */
export function lugar(i) { const o = A.ITENS[i]?.onde || 'chao'; return o === 'parede' ? (A.ITENS[i]?.fixo || PRESO.test(i)) ? o : 'livre' : (SOLTO.has(i) || A.ITENS[i]?.solto || A.ITENS[i]?.exclusivo) ? 'livre' : o; }
/** Highest and lowest base allowed, from the floor line. */
export function limites(i, g, h) { const l = i === 'pet' ? 'chao' : lugar(i), teto = Math.ceil(h) - g.chao + 1, fim = g.H - g.chao - 1; return l === 'parede' ? [teto, Math.max(teto, -9)] : l === 'livre' ? [Math.min(teto, fim), fim] : [2, fim]; }
const APOIO = /^(estante|mesa|criado|lareira|penteadeira|vitrola|cofre|bau|aquario|videogame|prateleira|coluna)|^cha$/;
const natural = (c, y) => { const l = lugar(c.i); return l === 'parede' ? -1000 : l === 'tapete' ? -500 : l === 'livre' && y < 2 ? (A.ITENS[c.i].onde === 'parede' ? -1000 : -900) : y; };
/** Every piece with its box and depth, from back to front. A small object standing on furniture is drawn in front of it. */
export function ordem(comodo, caixa) {
  const l = comodo.map((c, n) => { const b = caixa(c); return { c, b, z: (c.i === 'pet' ? fundura(c) : c.z ?? natural(c, b.base)) + n * 1e-5 }; });
  const apoios = l.filter((p) => APOIO.test(p.c.i));
  for (const [n, p] of l.entries()) if (p.c.z == null && p.c.i !== 'pet' && lugar(p.c.i) === 'livre') { const px = p.b.x + p.b.w / 2, py = p.b.y + p.b.h; for (const a of apoios) if (a !== p && px >= a.b.x && px <= a.b.x + a.b.w && py >= a.b.y - 2 && py < a.b.y + a.b.h - 2) p.z = Math.max(p.z, a.z + 0.25 + n * 1e-5); }
  return l.sort((a, b) => a.z - b.z);
}
/** Depth that puts a piece just past the next one it touches, to the front (1) or to the back (-1); null when there is none. */
export function passar(lista, i, dir) {
  const k = lista.findIndex((p) => p.c.i === i); if (k < 0) return null; const a = lista[k].b;
  for (let j = k + dir; j >= 0 && j < lista.length; j += dir) { const b = lista[j].b; if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) { const fora = lista[j + dir]; return fora ? (lista[j].z + fora.z) / 2 : lista[j].z + dir; } }
  return null;
}

/* ---------- a bigger room: three steps to buy, three that come with the collection ---------- */
export const AMPLIAR = [250, 400, 600], MARCOS = [12, 30, 60], PASSO = 88, INICIAIS = ['estante-carvalho', 'janela', 'sofa-creme', 'luminaria'];
export function ampliacoes(d) { const itens = d.itens.filter((i) => A.ITENS[i] && !INICIAIS.includes(i)).length, compradas = AMPLIAR.filter((_, n) => d.itens.includes(`sala-${n + 1}`)).length, ganhas = MARCOS.filter((m) => itens >= m).length; return { itens, compradas, ganhas, total: compradas + ganhas, extra: (compradas + ganhas) * PASSO, falta: MARCOS.find((m) => itens < m) || 0 }; }

/* ---------- what the pet does with each thing (first match wins) ---------- */
export const USOS = [
  { acao: 'arranhar', ids: ['arranhador'] },
  { acao: 'subir', alto: 14, re: /^sofa-/ },
  { acao: 'subir', alto: 15, re: /^poltrona/ },
  { acao: 'subir', alto: 9, re: /^pufe/ },
  { acao: 'subir', alto: 5, re: /^cama-pet/ },
  { acao: 'subir', alto: 13, ids: ['caixao', 'trono-galhos'] },
  { acao: 'subir', alto: 10, ids: ['rede'] },
  { acao: 'aquecer', ids: ['lareira', 'fogueira'] },
  { acao: 'olhar', ids: ['aquario', 'galinha', 'vitrola', 'gramofone', 'videogame', 'robo'] },
  { acao: 'olhar', re: /^janela/ },
  { acao: 'brincar', ids: ['luva-beisebol', 'moto-floresta', 'patins-neon', 'mini-trirreme'] },
  { acao: 'brincar', ids: ['bola-basquete', 'urso', 'polvo', 'balao', 'barco-papel', 'raposa', 'picape', 'esfera-alada', 'gato-sorte', 'aviao', 'dinossauro', 'carneiro', 'porquinho'] },
  { acao: 'olhar', ids: ['piano-cauda', 'disco-estrela', 'radio', 'violao', 'lira', 'fonte', 'expresso', 'coruja', 'corvo', 'dragao', 'moinho', 'casa-passaro'] },
];
export const usoDe = (i, onde = A.ITENS[i]?.onde) => USOS.find((u) => u.ids?.includes(i) || u.re?.test(i)) || (onde === 'tapete' ? { acao: 'deitar' } : null);

/* ---------- lamps: which pixels change when one is off ('' = not drawn) ---------- */
const t = A.tom, cores = (m) => (cor) => cor in m ? m[cor] : cor;
const vidro = (l, para) => Object.fromEntries(l.map((c) => [c, para]));
const papel = {}; for (const c of ['#c9504a', '#f0cf9a']) Object.assign(papel, { [c]: t(c, -0.32), [t(c, 0.15)]: t(c, -0.32), [t(c, -0.22)]: t(c, -0.46) });
const enfeites = { '#f5d767': '#a8935c' }; for (const c of ['#c9504a', '#f0cf6a', '#8fc4d8', '#e08ab0']) enfeites[c] = enfeites[t(c, 0.5)] = t(c, -0.4);
const chama = vidro(['#f0b84c', '#fbeed8'], '');
export const APAGADA = {
  'luz-crescente': cores({ '#ff95ca': '#896182', '#ffe5ee': '#b296ac', '#88defb': '#678c99' }),
  luminaria: cores({ '#f0cf7e': '#a9987f', [t('#f0cf7e', -0.2)]: '#897a66', [t('#f0cf7e', 0.5)]: '#c3b49a' }),
  lareira: cores(vidro(['#d9573f', '#f0a040', '#fbe6a0'], '')),
  luzinhas: cores({ '#fbe6a0': '#a49a94', '#f0a860': '#837a78' }),
  fogueira: cores(vidro(['#e07a3a', '#f0b84c', '#fbeed8'], '')),
  abobora: cores(vidro(['#f8e08a', '#f0c04c'], '#5a2f22')),
  candelabro: cores(chama),
  'lanterna-papel': cores(papel),
  'velas-flutuantes': (cor) => ['#f18923', '#ffbb35', '#fff2a8'].includes(cor) ? '' : cor,
  'bola-cristal': cores({ '#9a8fd0': '#6d6a80', '#b9aee6': '#837f98', '#e6dffa': '#928ea4', '#f4f0ff': '#b0acbc' }),
  'disco-voador': cores({ '#f0cf6a': '#6d6a78', '#c9504a': '#6d6a78', '#f5ecb0': '', '#e6dc98': '' }),
  'lua-luminaria': cores({ '#f5ecc8': '#b4b0a8', '#dccf9e': '#928d86' }),
  lustre: cores(chama),
  'neon-coracao': cores(vidro(['#ff8fb0', '#c96a86'], '#8a7a84')),
  'vela-aroma': (cor, y) => y < 9 && (cor === '#f0b84c' || cor === '#fffaf0') ? '' : cor,
  aquario: cores({ '#7fc0d0': '#4c7482', '#b9e2e8': '#68919c', '#dff2f6': '#86a8b2', '#dff6f8': '#86a8b2', '#e6d2a0': '#a8997a' }),
  farol: cores(vidro(['#fff3b8', '#f0cf6a'], '#667482')),
  candeeiro: cores({ '#fff0b8': '#5d5a52' }),
  'arvore-natal': cores(enfeites),
  vulcao: (cor, y) => (cor === '#e0602a' || cor === '#f5c04c') ? (y < 9 ? '' : '#5a3a34') : cor,
};
for (const [i, it] of Object.entries(A.ITENS)) if (it.apagar) APAGADA[i] = cores(it.apagar);
export const alternar = (l, i) => l.includes(i) ? l.filter((x) => x !== i) : [...l, i];

/* ---------- pet frames, drawn facing left (same palette letters as arte.js) ---------- */
const pernas = { a: ['...bb...bb..bb...bb.', '...ww...ww..ww...ww.'], b: ['.....bb.bb....bb.bb.', '.....ww.ww....ww.ww.'] };
const anda = (corpo, p = pernas) => ({ anda1: [...corpo, ...p.a], anda2: [...corpo, ...p.b] });
const BARRIGA = ['....ww.ww....ww.ww..', '....bb.bb....bb.bb..', '....bb.bb....bb.bb..', '.b.b.bbbbbbbbbbbb...', '.bbbbbwwwwwwwwwbbb..', 'bbebebwwwwwwwwwwbbb.', 'bbbnbbbwwwwwwwbbb.bb', '.bwwbbbbbbbbbbbb...b'];
export const QUADROS = {
  gato: {
    ...anda(['..b....b............', '..bb..bb............', '..bpbbpb..........b.', '.bbbbbbbb.........bb', '.bbebbebb..........b', '.bbebbebb.........bb', '.wwwnnwwbbdbbdbb.bb.', '..wwwwwbbbdbbdbbbb..', '...wwwbbbbbbbbbbbb..', '...bwwwbbbbbbbbbbb..', '....wwbbbbbbbbbbb...']),
    arranha1: ['......b...b.......', '......bb.bb.......', '......bpbpb.......', 'ww...bbbbbbb......', 'wbbbbbbebbeb......', '.bbbbbbebbeb......', '......bwnnwb......', '......bbwwbbb.....', '.....bbwwwbbb.....', 'wwbbbbbwwwwbbd....', 'wbbbbbbwwwwbbbd...', '......wwwwbbbbb...', '......wwbbbbbbb.bb', '......bbbbbbbbb.b.', '......bb...bbbbbb.', '.....www..wwwbbb..'],
    arranha2: ['ww....b...b.......', 'wbb...bb.bb.......', '.bbb..bpbpb.......', '..bbbbbbbbbb......', '.....bbebbeb......', '.....bbebbeb......', 'ww....bwnnwb......', 'wbbbbbbbwwbbb.....', '.bbbbbbwwwbbb.....', '......bwwwwbbd....', '......bwwwwbbbd...', '......wwwwbbbbb...', '......wwbbbbbbb.bb', '......bbbbbbbbb.b.', '......bb...bbbbbb.', '.....www..wwwbbb..'],
    barriga: BARRIGA,
  },
  cao: {
    ...anda(['...bbbb.............', '..bbbbbb............', '.bbbbbbdd..........b', '.bebbbbddd........bb', 'nnwwbbbddd.......bb.', 'wwwwwbbdd........b..', '.wwrrrrbbbbbbbbbbb..', '...bwwbbbbbbbbbbbb..', '...wwwwbbbbbbbbbbb..', '....wwbbbbbbbbbbbb..']),
    barriga: ['....ww.ww....ww.ww..', '....bb.bb....bb.bb..', '....bb.bb....bb.bb..', '.....bbbbbbbbbbbb...', '.bbbddwwwwwwwwwbbb..', 'bbebddwwwwwwwwwwbbb.', 'nwwbddbwwwwwwwbbb.bb', 'wwwbbbbbbbbbbbbb...b'],
  },
  coelho: anda(['....bb..............', '....bpb.bb..........', '....bpb.bpb.........', '....bpbbpb..........', '...bbbbbbb..........', '..bbbbbbbbb.........', '..bebbbbbbbbbbbb....', '.nbbbbbbbbbbbbbbb...', '.wwbpbbbbbbbbbbbbww.', '..wwwwbbbbbbbbbbbwww', '...wwwbbbbbbbbbbbww.'], { a: ['...bb.......bbbbb...', '..www.......wwwww...'], b: ['..bb..........bbbbb.', '.ww............wwwww'] }),
};
export const especie = (id) => { const m = A.PETS[id]?.m; return m === A.PETS.caramelo.m ? 'cao' : m === A.PETS.coelho.m ? 'coelho' : 'gato'; };
Object.assign(A.PETS.laranja.m, QUADROS.gato); Object.assign(A.PETS.caramelo.m, QUADROS.cao); Object.assign(A.PETS.coelho.m, QUADROS.coelho);

/* ---------- movement ---------- */
const dentro = (v, a, b) => Math.max(a, Math.min(b, v));
/** Where the pet goes to use a piece. m: {x: centre, y: base (from the floor line), w, h, z}; s: {W, H, chao}. */
export function destino(uso, m, esp, s) {
  const mi = 12 - (s.W >> 1), mx = (s.L || s.W) - (s.W >> 1) - 12, my = s.H - s.chao - 1, chao = (x, y) => ({ x: Math.round(dentro(x, mi, mx)), y: Math.round(dentro(y, 2, my)), alto: 0, z: null, virado: false, acao: uso.acao });
  const lado = (folga) => { const dir = m.x + m.w / 2 + folga <= mx ? 1 : -1; return [m.x + dir * (m.w / 2 + folga), dir < 0]; }; // which side has room, and face the piece
  if (uso.acao === 'arranhar' && esp === 'gato') return { ...chao(m.x - 12, m.y + 1), z: m.z + 0.5, virado: true };
  if (uso.acao === 'arranhar' || uso.acao === 'brincar') { const [x, v] = lado(9); return { ...chao(x, Math.max(m.y, 8)), virado: v, acao: 'brincar' }; }
  if (uso.acao === 'subir') return { ...chao(m.x - (m.w > 50 ? 6 : 0), m.y + 1), alto: Math.round(uso.alto * (m.e || 1)), z: m.z + 0.5 };
  if (uso.acao === 'deitar') return { ...chao(m.x, m.y - (m.h >> 1) + 8), acao: esp === 'coelho' ? 'dormir' : 'rolar' };
  if (uso.acao === 'aquecer') { const [x, v] = lado(6); return { ...chao(x, m.y + 13), virado: v }; }
  const [x, v] = lado(2); return { ...chao(x, Math.max(m.y + 12, 14)), virado: v }; // olhar
}
export const DURA = { arranhar: 4200, brincar: 2700, rolar: 2600, olhar: 0, dormir: 0, subir: 0, aquecer: 0, bote: 500 };
export const VELOC = { passeio: 42, corrida: 105 };
export const novoBicho = (x, y) => ({ x, y, alto: 0, z: null, virado: false, fase: 'fim', acao: 'sentar', t: 0, alvo: null, corre: false, de: 0 });
export const mexendo = (p) => !!p && p.fase !== 'fim';
export function mandar(p, alvo, corre = false) {
  const perto = Math.abs(alvo.x - p.x) < 2 && Math.abs(alvo.y - p.y) < 2 && p.alto === alvo.alto;
  Object.assign(p, { alvo, corre, t: 0, de: p.alto, fase: perto ? 'chegou' : p.alto ? 'descer' : 'andar' }); p.z = p.fase === 'descer' ? p.z : null; return p;
}
const comecar = (p) => { p.z = p.alvo.z; if (p.alvo.acao !== 'sentar') p.virado = p.alvo.virado; p.t = 0; p.acao = p.alvo.acao; p.fase = DURA[p.acao] ? 'usar' : 'fim'; };
/** Puts the pet straight where it was going (reduced motion). */
export function teleportar(p) { p.x = p.alvo.x; p.y = p.alvo.y; p.alto = p.alvo.alto; comecar(p); p.fase = 'fim'; if (p.acao === 'rolar') p.acao = 'dormir'; if (p.acao === 'bote') p.acao = 'sentar'; return p; }
export function avancar(p, dt) {
  if (!mexendo(p)) return p; p.t += dt; const a = p.alvo;
  if (p.fase === 'descer') { const k = Math.min(1, p.t / 260); p.alto = p.de * (1 - k) + Math.sin(k * 3.1416) * 4; if (k >= 1) { p.alto = 0; p.z = null; p.t = 0; p.fase = 'andar'; } } else if (p.fase === 'andar') {
    const dx = a.x - p.x, dy = a.y - p.y, l = Math.hypot(dx, dy), v = (p.corre ? VELOC.corrida : VELOC.passeio) * dt / 1000; if (Math.abs(dx) > 1) p.virado = dx > 0;
    if (l <= v) { p.x = a.x; p.y = a.y; p.fase = 'chegou'; p.t = 0; } else { p.x += dx / l * v; p.y += dy / l * v; }
  } else if (p.fase === 'subir') { const k = Math.min(1, p.t / 340); p.alto = p.de + (a.alto - p.de) * k + Math.sin(k * 3.1416) * 7; if (k >= 1) { p.alto = a.alto; comecar(p); } } else if (p.fase === 'usar' && p.t >= DURA[p.acao]) { p.fase = 'fim'; p.t = 0; p.acao = p.acao === 'rolar' ? 'dormir' : 'sentar'; }
  if (p.fase === 'chegou') { if (a.alto !== p.alto) { p.fase = 'subir'; p.de = p.alto; p.t = 0; p.z = a.z; } else comecar(p); }
  return p;
}
/** Frame of the pet for its state: pose, mirrored and extra height. */
export function quadroDe(p, esp) {
  const passo = Math.floor(p.t / (p.corre ? 90 : 160)) % 2 ? 'anda2' : 'anda1', pula = esp === 'coelho' ? Math.abs(Math.sin(p.t / 120)) * 3 : 0;
  if (p.fase === 'andar') return { pose: passo, virado: p.virado, salto: pula };
  if (p.fase === 'subir' || p.fase === 'descer') return { pose: 'anda1', virado: p.virado, salto: 0 };
  if (p.fase === 'usar') {
    if (p.acao === 'arranhar') return { pose: Math.floor(p.t / 200) % 2 ? 'arranha2' : 'arranha1', virado: p.virado, salto: 0 };
    if (p.acao === 'rolar') return { pose: 'barriga', virado: Math.floor(p.t / 520) % 2 === 1, salto: 0 };
    if (p.acao === 'bote') return { pose: 'anda1', virado: p.virado, salto: Math.sin(Math.min(1, p.t / DURA.bote) * 3.1416) * 9 };
    return { pose: passo, virado: p.virado, salto: Math.abs(Math.sin(p.t / 170)) * 5 }; // playing
  }
  return { pose: p.acao === 'dormir' || p.acao === 'subir' || p.acao === 'aquecer' ? 'dormindo' : 'sentado', virado: p.acao === 'olhar' ? false : p.virado && p.acao !== 'sentar', salto: 0 };
}

/* ---------- screen ---------- */
let app = null, bicho = null, laser = false, ponto = null, segurando = false, relogio = 0, ultimo = 0, proximo = 0, cenaAgora = null, vista = null;
const CHAVE = 'bookpaw-luzes', calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let apagadas = []; try { const l = JSON.parse(globalThis.localStorage?.getItem(CHAVE) || '[]'); if (Array.isArray(l)) apagadas = l.filter((i) => APAGADA[i]); } catch { /* nothing kept */ }
export const ligar = (a) => { app = a; };
export const apagada = (i) => apagadas.includes(i);
const CORTINAS = 'bookpaw-cortinas';
let fechadas = [];
try {
  const l = JSON.parse(globalThis.localStorage?.getItem(CORTINAS) || '[]');
  if (Array.isArray(l)) fechadas = l.filter(i => A.ITENS[i]?.cortina);
} catch { /* private */ }
export function esquecerLuzes() { apagadas = []; fechadas = []; try { localStorage.removeItem(CHAVE); localStorage.removeItem(CORTINAS); } catch { /* private */ } }
const memo = new Map();
export function figura(i, hora, quadro, min) {
  if (fechadas.includes(i)) {
    if (!memo.has(i)) memo.set(i, A.ITENS[i].f(hora, 0, min, true));
    return memo.get(i);
  }
  if (!apagada(i)) return A.sprite(i, hora, quadro, min);
  const k = i + '/' + hora; let s = memo.get(k); if (!s) memo.set(k, s = A.comTroca(APAGADA[i], () => A.ITENS[i].f(hora, 0, min))); return s;
}
export const fundura = (c) => bicho ? bicho.z ?? bicho.y + 16 : c.z ?? c.y + 16; // the pet's
/** The pet's box while it is away from its saved place. */
export function caixaPet(c, g) {
  const d = app.d();
  if (vista) { const s = A.pet(d.pet); return { s, w: s.width, h: s.height, x: (g.W >> 1) + dentro(c.x, -(g.W >> 1) + 8, g.L - (g.W >> 1) - 8) - (s.width >> 1), y: g.chao + dentro(c.y, 2, g.H - g.chao - 1) - s.height, base: c.y, virado: false }; }
  if (!bicho) return null;
  const q = quadroDe(bicho, especie(d.pet)), s = A.pet(d.pet, q.pose, q.pose === 'sentado' && app.quadro() % 9 === 4);
  return { s, w: s.width, h: s.height, x: (g.W >> 1) + Math.round(bicho.x) - (s.width >> 1), y: g.chao + Math.round(bicho.y - bicho.alto - q.salto) - s.height, base: bicho.y, virado: q.virado, pose: q.pose };
}

/* Everything is drawn in room units on canvases with twice the pixels, so half sizes stay crisp. */
const camada = {}; // fixed parts kept between animation frames
function papelDe(nome, W, H, k = 2) { let c = camada[nome]; if (!c) c = camada[nome] = A.tela(W * k, H * k); if (c.width !== W * k || c.height !== H * k) { c.width = W * k; c.height = H * k; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; return [c, g]; }
const sombra = (g, b) => { g.fillStyle = '#3a182226'; g.fillRect(b.x + 3, b.y + b.h - 2, b.w - 4, 3); };
/** Measures every piece once per paint: box, depth, books on its shelves and the light it gives. */
function preparar(cena) {
  let livros = cena.livros, n = 0; const vagas = cena.comodo.filter((c) => A.ITENS[c.i]?.estante).length; if (livros.length > vagas * 48) livros = livros.slice(-vagas * 48);
  const pecas = ordem(cena.comodo, cena.caixa).filter((p) => p.c.i !== 'pet'), luz = [];
  for (const p of pecas) {
    const { c, b } = p, it = A.ITENS[c.i], e = tamanho(c); p.s = b.s;
    if (it.estante) { const [cv, g] = papelDe('estante' + n++, b.s.width, b.s.height, 1); g.drawImage(b.s, 0, 0); livros = livros.slice(A.lombadas(g, 0, 0, livros.slice(0, 48))); p.s = cv; }
    if (!apagada(c.i)) { if (it.luz) luz.push([b.x + b.w / 2, b.y + (c.i === 'lareira' ? 46 : it.luz) * e]); if (c.i === 'luzinhas') luz.push([b.x + 24 * e, b.y + 8 * e], [b.x + 68 * e, b.y + 8 * e]); }
  }
  return { pecas, luz, pet: cena.comodo.find((c) => c.i === 'pet') };
}
function desenharPeca(g, p) { if (p.b.base >= 2 && lugar(p.c.i) !== 'tapete') sombra(g, p.b); g.drawImage(p.s, p.b.x, p.b.y, p.b.w, p.b.h); }
function contorno(g, b, cor) { g.strokeStyle = cor; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(b.x - 1.5, b.y - 1.5, b.w + 3, b.h + 3); g.setLineDash([]); }
let fundoFeito = '';
function fixas(q, corte) { // behind and in front of the pet
  const { W, L, H, chao } = q.geo, [, a] = papelDe('atras', L, H), [, f] = papelDe('frente', L, H), k = [W, L, H, chao, q.cena.parede, q.cena.piso].join();
  if (k !== fundoFeito) { const [, g] = papelDe('fundo', L, H, 1); A.fundo(g, L, H, chao, q.cena.parede, q.cena.piso, W >> 1); fundoFeito = k; }
  a.drawImage(camada.fundo, 0, 0); for (const p of q.pecas) desenharPeca(p.z <= corte ? a : f, p);
  q.corte = q.pecas.filter((p) => p.z <= corte).length;
}
function noite(q) {
  const { L, H } = q.geo, h = q.cena.hora; q.escuro = h >= 18 || h < 6; if (!q.escuro) return;
  const [, m] = papelDe('noite', L, H, 1); m.fillStyle = h >= 20 || h < 6 ? '#1c1440' : '#4a2440'; m.globalAlpha = h >= 20 || h < 6 ? 0.34 : 0.16; m.fillRect(0, 0, L, H); m.globalCompositeOperation = 'destination-out';
  for (const [cx, cy] of q.luz) { const x = Math.round(cx), y = Math.round(cy); for (const [r, a] of [[46, 0.3], [34, 0.4], [22, 0.6]]) { m.globalAlpha = a; for (let j = -r; j <= r; j += 2) { const l = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; m.fillRect(x - l, y + j, l * 2, 2); } } }
  m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
}
const letraZ = (g, x, y, l) => { g.fillRect(x, y, l, 1); for (let i = 1; i < l - 1; i++) g.fillRect(x + l - 1 - i, y + i, 1, 1); g.fillRect(x, y + l - 1, l, 1); };
// Brief reactions share the pet's clock. With reduced motion the symbol stays still until cleared.
const SINAIS = {
  notas: ['#ffabbd', ['..aaaa','..a..a','..a..a','..a.aa','.aa.aa','aaa...','aa....']],
  folhas: ['#9ed66e', ['...aaa','..aaaa','.aa.aa','aa.aa.','a.aa..','.aa...']],
  vapor: ['#fff6e7', ['..a.','.aa.','.a..','..a.','..aa','..a.','.a..']],
  bolhas: ['#9beaff', ['.aaa.','aa..a','a...a','a...a','.aaa.']],
  moedas: ['#ffd164', ['.aaa.','aaaaa','aa.aa','aa.aa','aaaaa','.aaa.']],
  afeto: ['#ff7a89', ['.aa.aa.','aaaaaaa','aaaaaaa','.aaaaa.','..aaa..','...a...']],
  cartas: ['#ffe9c6', ['aaaaaaa','a.aaa.a','aa.a.aa','aaa.aaa','aaaaaaa']],
  fogo: ['#ffad44', ['..a..','..aa.','a.aa.','aaaaa','aa.aa','a...a','.aaa.']],
  neve: ['#dafaff', ['a.a.a','.aaa.','aaaaa','.aaa.','a.a.a']],
  pegadas: ['#f1c9a6', ['.a.a.','a...a','..a..','.aaa.','aaaaa']],
  brilho: ['#ffe991', ['...a...','...a...','..aaa..','aaaaaaa','..aaa..','...a...','...a...']],
};
const reacoes = [
  ['notas', /piano|violao|lira|vitrola|gramofone|radio|disco-estrela|violino|telefone|despertador|relogio/],
  ['vapor', /caneca|garrafa-cafe|^cha$|bule|ramen|expresso|cachimbo/],
  ['folhas', /cacto|costela|jardim|flor|buque|bonsai|samambaia|girassois|tulipas|mandacaru|pinheiro|regador|cogumelos|mandragora|arvore|rosa-|floresta|moinho|guirlanda/],
  ['bolhas', /fonte|mar$|onda|anfora|tridente|concha|navio|polvo|caldeirao|pocoes|filtro-barro|ancora|leme|submarino|baleia/],
  ['moedas', /bau|cofre|cofrinho|presentes|taca|coroa|trono|anel-|broche|colar/],
  ['afeto', /urso|boneco|balao|bolo|doces|maca|polaroides|coracoes|casamento|vestido/],
  ['cartas', /livro|carta|selo|mapa|aviso|papel|pena|maquina-escrever|mesa|calendario|prateleira|pilha/],
  ['fogo', /chama|dragao|foguete|espada|machado/],
  ['neve', /neve|gelo|patins|hoquei|natal/],
  ['pegadas', /pegadas|gato|cao|coruja|corvo|raposa|galinha|porquinho|passaro|carneiro|dinossauro|leao/],
];
export function interacao(i) {
  const item = A.ITENS[i];
  if (item?.estante) return 'estante';
  if (item?.cortina) return 'cortina';
  if (APAGADA[i]) return 'luz';
  if (item?.efeito) return item.efeito;
  return reacoes.find(([, re]) => re.test(i))?.[0] || 'brilho';
}
let efeito = null;
function reagir(tipo, x, y) {
  efeito = { tipo, x, y, inicio: performance.now(), fixo: calmo() };
  if (tipo === 'notas') app.som([[392, 0, .22], [494, .13, .22], [587, .26, .3]]);
  if (tipo === 'moedas') app.som([[880, 0], [1175, .08, .18]]);
  compor(); animar();
}
function desenharEfeito(g, geo) {
  if (!efeito) return;
  const { tipo, x, y, inicio, fixo } = efeito, [cor, linhas] = SINAIS[tipo];
  const t = fixo ? .45 : Math.min(1, (performance.now() - inicio) / 1150);
  const centro = dentro(x, geo.cam + 16, geo.cam + geo.W - 16);
  const base = dentro(y, 26, geo.H - 10);
  g.save();
  g.globalAlpha = Math.min(1, 4 * (1 - t));
  for (const i of [-1, 0, 1]) {
    const dx = Math.round(centro - 3 + i * (7 + 10 * t) + 2 * Math.sin(t * 7 + i));
    const dy = Math.round(base - (i ? 15 : 23) * t - 3);
    for (const [a,b,c] of [[0,1,'#492e43'],[1,0,'#492e43'],[0,0,cor]]) {
      g.fillStyle = c;
      linhas.forEach((l,j) => { for (let k = 0; k < l.length; k++) if (l[k] === 'a') g.fillRect(dx + k + a, dy + j + b, 1, 1); });
    }
  }
  g.restore();
}
/** One frame: the kept layers with the pet in between. */
function compor() {
  const q = cenaAgora; if (!q?.cv.isConnected) return; const { W, L, H, chao, cam } = q.geo, g = q.cv.getContext('2d'); g.setTransform(2, 0, 0, 2, -2 * cam, 0); g.imageSmoothingEnabled = false;
  const z = q.pet ? fundura(q.pet) : Infinity; if (q.pecas.filter((p) => p.z <= z).length !== q.corte) fixas(q, z);
  g.drawImage(camada.atras, 0, 0, L, H);
  if (q.pet) {
    const b = q.cena.caixa(q.pet); sombra(g, b);
    if (b.virado) { g.save(); g.translate(b.x + b.s.width, b.y); g.scale(-1, 1); g.drawImage(b.s, 0, 0); g.restore(); } else g.drawImage(b.s, b.x, b.y);
  }
  g.drawImage(camada.frente, 0, 0, L, H);
  if (q.escuro) g.drawImage(camada.noite, 0, 0, L, H);
  desenharEfeito(g, q.geo);
  if (q.cena.edita && q.cena.escolhido) { const p = q.cena.comodo.find((c) => c.i === q.cena.escolhido); if (p) { const b = q.cena.caixa(p); contorno(g, b, '#fffaf0'); contorno(g, { x: b.x - 1, y: b.y - 1, w: b.w + 2, h: b.h + 2 }, '#b0402d'); } }
  if (bicho && bicho.fase === 'fim' && (bicho.acao === 'dormir' || bicho.acao === 'subir' || bicho.acao === 'aquecer') && q.pet) {
    const b = q.cena.caixa(q.pet), f = calmo() ? 1 : app.quadro() % 3, x = b.x + (b.virado ? b.s.width - 8 : 5);
    for (const [cor, dy] of [['#3a2733', 1], ['#fffaf0', 0]]) { g.fillStyle = cor; letraZ(g, x, b.y - 5 + dy, 4); if (f > 0) letraZ(g, x + 5, b.y - 11 + dy, 5); if (f > 1) letraZ(g, x + 11, b.y - 18 + dy, 6); }
  }
  for (const c of q.cena.coracoes) { g.fillStyle = '#d9573f'; const y = c.y - (6 - c.v) * 3; g.fillRect(c.x - 2, y, 2, 2); g.fillRect(c.x + 1, y, 2, 2); g.fillRect(c.x - 2, y + 1, 5, 2); g.fillRect(c.x - 1, y + 3, 3, 1); g.fillRect(c.x, y + 4, 1, 1); }
  if (ponto) { const x = Math.round((W >> 1) + ponto.x), y = Math.round(chao + ponto.y); g.fillStyle = '#ff2a2a55'; g.fillRect(x - 3, y - 1, 7, 3); g.fillRect(x - 1, y - 3, 3, 7); g.fillStyle = '#ff2a2a'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#fff0e8'; g.fillRect(x, y, 1, 1); }
}
const marcar = () => { const s = cenaAgora?.cv.parentNode; if (s) { if (!vista) s.classList.toggle('mira', laser); s.dataset.anim = relogio ? '1' : ''; s.dataset.bicho = bicho ? `${bicho.fase},${bicho.acao},${Math.round(bicho.x)},${Math.round(bicho.y)},${Math.round(bicho.alto)}` : ''; s.dataset.apagadas = apagadas.join(' '); } };
function ajustar(cv, geo) { if (cv.width !== geo.W * 2 || cv.height !== geo.H * 2) { cv.width = geo.W * 2; cv.height = geo.H * 2; } cv.style.width = geo.W * geo.S / geo.k + 'px'; cv.style.height = geo.H * geo.S / geo.k + 'px'; }
/** Slides the view without drawing the pieces again. */
export function rolar(cam) { if (cenaAgora) { cenaAgora.geo.cam = cam; compor(); } }
export function pintar(cv, geo, cena) {
  ajustar(cv, geo);
  if (cena.edita) parar();
  cenaAgora = { cv, geo, cena, ...preparar(cena) }; fixas(cenaAgora, cenaAgora.pet ? fundura(cenaAgora.pet) : Infinity); noite(cenaAgora);
  if (!cena.edita) sozinho();
  compor(); marcar();
}

/* ---------- animation: only while something moves and the room is in sight ---------- */
function parado() { clearTimeout(relogio); relogio = 0; marcar(); }
function animar() {
  if (relogio || document.hidden) return;
  ultimo = performance.now();
  if (mexendo(bicho) || efeito) relogio = setTimeout(passo, efeito?.fixo && !mexendo(bicho) ? Math.max(1, efeito.inicio + 1150 - ultimo) : 90);
  marcar();
}
function passo() {
  relogio = 0; if (document.hidden || !app.naSala() || !cenaAgora?.cv.isConnected) return marcar();
  const agora = performance.now(), dt = Math.min(200, agora - ultimo); ultimo = agora; avancar(bicho, dt);
  if (efeito && agora - efeito.inicio >= 1150) efeito = null;
  // caught the dot: pounce once, then it goes out
  if (ponto && bicho.corre && bicho.fase === 'fim' && !segurando) { if (bicho.acao === 'sentar' && !bicho.bote) bater(); else ponto = null; }
  if (!mexendo(bicho) && !segurando) ponto = null;
  compor(); animar();
}
const bater = () => Object.assign(bicho, { fase: 'usar', acao: 'bote', t: 0, bote: true });
globalThis.document?.addEventListener('visibilitychange', () => { if (!app) return; if (document.hidden) { segurando = false; parado(); } else animar(); });

function acordar() { const c = app.d().comodo.find((x) => x.i === 'pet'), g = app.geo(); if (!c || !g) return null; if (!bicho) { const b = app.caixa(c), x = b.x + (b.s.width >> 1) - (g.W >> 1); bicho = novoBicho(x, b.base); } return bicho; }
const adiar = () => { proximo = Date.now() + 20000 + Math.random() * 40000; };
function ir(alvo, corre) {
  mandar(bicho, alvo, corre); bicho.bote = false; adiar();
  if (calmo()) { teleportar(bicho); app.pintar(); } else { compor(); animar(); marcar(); }
}
function usarPeca(c) {
  const u = usoDe(c.i); if (!u || apagada(c.i) && u.acao === 'aquecer' || !app.d().pet || !acordar()) return false;
  const g = app.geo(), b = app.caixa(c), m = { x: Math.round(b.x + b.w / 2) - (g.W >> 1), y: b.base, w: b.w, h: b.h, e: tamanho(c), z: ordem(app.d().comodo.filter((x) => x.i === 'pet' || A.ITENS[x.i]), app.caixa).find((p) => p.c === c).z };
  ir(destino(u, m, especie(app.d().pet), g)); return true;
}
/** Now and then it goes to use something on its own. */
function sozinho() {
  if (!proximo) return adiar(); if (Date.now() < proximo || laser || mexendo(bicho) || !app.naSala() || document.hidden || !app.d().pet) return; adiar();
  const l = app.d().comodo.filter((c) => c.i !== 'pet' && A.ITENS[c.i] && usoDe(c.i) && !apagada(c.i)); if (l.length) queueMicrotask(() => app.naSala() && usarPeca(l[Math.floor(Math.random() * l.length)]));
}
/** A tap on a piece that is neither the pet nor a bookcase. */
export function tocar(c, x, y) {
  if (!c) return reagir(y >= app.geo().chao ? 'pegadas' : 'brilho', x, y);
  const i = c.i, tipo = interacao(i);
  if (tipo === 'cortina') {
    fechadas = alternar(fechadas, i);
    try { localStorage.setItem(CORTINAS, JSON.stringify(fechadas)); } catch { /* private */ }
    app.pintar();
    if (!fechadas.includes(i)) usarPeca(c);
    return;
  }
  if (tipo === 'luz') {
    apagadas = alternar(apagadas, i);
    try { localStorage.setItem(CHAVE, JSON.stringify(apagadas)); } catch { /* full */ }
    app.pintar();
    if (!apagada(i)) usarPeca(c);
    return;
  }
  const usou = usarPeca(c);
  if (!usou || tipo !== 'brilho' || usoDe(i).acao === 'olhar') {
    const b = app.caixa(c);
    reagir(tipo, b.x + b.w / 2, b.y + Math.min(9, b.h / 2));
  }
}
/** Leaving the room: the pet goes back to its saved place and everything stops. */
export function parar() { bicho = null; efeito = null; ponto = null; segurando = false; laser = false; proximo = 0; parado(); }

/* ---------- laser ---------- */
export const botaoLaser = (d) => d.pet && d.itens.includes('laser') ? `<button class="icb laser" data-a="laser" aria-pressed="${laser}" aria-label="Laser">${A.icone('laser')}</button>` : '';
export function alternaLaser(botao) { laser = !laser; botao.setAttribute('aria-pressed', laser); botao.parentNode.classList.toggle('mira', laser); ponto = null; segurando = false; if (laser) app.avisar('Toque no chão para brincar.'); compor(); }
export const mirando = () => laser;
export const noChao = (y) => { const g = app.geo(); return laser && !!g && y >= g.chao; };
export function mirar(x, y, tipo) {
  if (tipo === 'pointerup' || tipo === 'pointercancel') { segurando = false; if (ponto && !mexendo(bicho)) { if (calmo() || bicho.bote) ponto = null; else { bater(); animar(); } compor(); } return false; }
  if (!laser || tipo === 'pointermove' && !segurando) return false;
  const g = app.geo(); if (tipo === 'pointerdown' && y < g.chao || !acordar()) return false;
  segurando = true; ponto = { x: Math.round(dentro(x - (g.W >> 1), 12 - (g.W >> 1), g.L - (g.W >> 1) - 12)), y: Math.round(dentro(y - g.chao, 2, g.H - g.chao - 2)) };
  ir({ x: ponto.x, y: ponto.y, alto: 0, z: null, virado: bicho.virado, acao: 'sentar' }, true); compor(); return true;
}

/* ---------- shop preview: the real room with the piece in it. Nothing is saved ---------- */
let pisca = 0;
export const tamanhoVisto = (k) => vista?.k === k ? vista.e : 0;
export function tamanhoVer(dir) { if (!vista?.c) return; const e = outroTamanho(vista.c, dir, vista.s); if (e) { vista.e = e; vista.medir(); } }
export function fecharVer() {
  const v = vista; if (!v) return false; vista = null; clearInterval(pisca); pisca = 0; v.obs?.disconnect(); window.removeEventListener('resize', v.medir); v.el.close(); v.el.remove(); return true;
}
export function ver(k) {
  fecharVer();
  const c = app.info(k), falta = c.preco - c.moedas, [tipo, nome] = k.includes(':') ? k.split(':') : ['', k], el = document.createElement('dialog');
  el.id = 'ver'; el.setAttribute('aria-label', `Prévia: ${c.nome}`);
  el.innerHTML = `<div class="ver-sala"><canvas role="img" aria-label="Sua sala com ${c.nome}"></canvas></div><div class="ver-pe"><div><h2>${c.nome}</h2><p class="sub">${tipo === 'parede' ? 'Na parede. ' : tipo === 'piso' ? 'No piso. ' : ''}${falta > 0 ? `Custa ${c.preco}. Faltam ${falta} moedas.` : `Prévia: ainda não é seu.`}</p></div>${tipo ? '' : `<div class="ver-tam"><button class="b" data-a="vertam" data-v="-1">${A.icone('menos')}Menor</button><button class="b" data-a="vertam" data-v="1">${A.icone('mais')}Maior</button></div>`}<div class="ver-bts"><button class="b" data-a="verfecha">${A.icone('volta')}Voltar</button><button class="b acao" data-a="pagar" data-v="${k}" ${falta > 0 ? 'disabled' : ''} aria-label="Comprar por ${c.preco} moedas">Comprar ${c.preco}${A.icone('moeda')}</button></div></div>`;
  document.body.append(el); el.addEventListener('cancel', (e) => { e.preventDefault(); fecharVer(); }); el.showModal();
  const cv = el.querySelector('canvas'), base = A.tela(1, 1); let alvo = null, aceso = true;
  const marca = () => { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); if (alvo && aceso) { contorno(g, alvo, '#fffaf0'); contorno(g, { x: alvo.x - 1, y: alvo.y - 1, w: alvo.w + 2, h: alvo.h + 2 }, '#b0402d'); } };
  const medirVer = () => {
    const geo = app.medir(el.querySelector('.ver-sala')); if (!geo) return;
    app.simular(k, () => {
      const antes = cenaAgora, cena = app.cena(geo); alvo = null;
      const id = tipo === 'pet' ? 'pet' : tipo ? '' : nome, p = cena.comodo.find((x) => x.i === id);
      if (p) { const b = cena.caixa(p); if (!tipo) { vista.c = { ...p }; vista.s = b.s; for (const x of el.querySelectorAll('[data-a=vertam]')) x.disabled = !outroTamanho(p, +x.dataset.v, b.s); } geo.cam = verCaixa(b, geo); alvo = { ...b, x: b.x - geo.cam }; } pintarPrevia(cv, geo, cena);
      base.width = cv.width; base.height = cv.height; base.getContext('2d').drawImage(cv, 0, 0); cenaAgora = antes;
    }, vista.e);
    el.dataset.alvo = alvo ? `${alvo.x},${alvo.y}` : ''; marca();
  };
  vista = { el, k, e: 0, medir: medirVer }; medirVer(); window.addEventListener('resize', medirVer);
  if (!calmo()) pisca = setInterval(() => { if (!document.hidden) { aceso = !aceso; marca(); } }, 550);
}
/** View position that shows the whole box, moving as little as possible. */
export const verCaixa = (b, g) => Math.round(dentro(dentro(g.cam, b.x + b.w + 14 - g.W, b.x - 14), 0, g.L - g.W));
function pintarPrevia(cv, geo, cena) { ajustar(cv, geo); cenaAgora = { cv, geo, cena, ...preparar(cena) }; fixas(cenaAgora, cenaAgora.pet ? fundura(cenaAgora.pet) : Infinity); noite(cenaAgora); composta(cenaAgora); }
function composta(q) { const { L, H, cam } = q.geo, g = q.cv.getContext('2d'); g.setTransform(2, 0, 0, 2, -2 * cam, 0); g.imageSmoothingEnabled = false; g.drawImage(camada.atras, 0, 0, L, H); if (q.pet) { const b = q.cena.caixa(q.pet); sombra(g, b); g.drawImage(b.s, b.x, b.y); } g.drawImage(camada.frente, 0, 0, L, H); if (q.escuro) g.drawImage(camada.noite, 0, 0, L, H); }
