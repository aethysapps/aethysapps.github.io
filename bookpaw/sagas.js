// One collection per series, so a book also finds its own floor and wallpaper.
const serie = (nome, re, ...itens) => ({ nome, re, itens, temas: [], fundos: [] });
export const SAGAS = {
  acotar: serie('Corte das estrelas', /acotar|corte de (espinhos|nevoa|asas|gelo|chamas)|court of (thorns|mist|wings|frost|silver)/, 'cidade-estrelas', 'anel-noite', 'tintas-corte', 'tapete-picos'),
  tog: serie('Reino de vidro', /trono de vidro|throne of glass|coroa da meia noite|herdeira do fogo|rainha das sombras|imperio de tempestades|torre do alvorecer|reino de cinzas|lamina da assassina/, 'palacio-vidro', 'espada-chama', 'flor-reino', 'tapete-fogo'),
  crescente: serie('Cidade da Lua Crescente', /cidade da lua|crescent city|casa de (terra e sangue|ceu e sopro|chama e sombra)|house of (earth|sky|flame)/, 'cidade-lua', 'luz-crescente', 'disco-estrela', 'tapete-lua'),
  vilao: serie('Escritório do vilão', /(?:assistente|aprendiz|cumplice|aliada) do vilao|assistant to the villain|hannah nicole maehrer/, 'mesa-vilao', 'caneca-vilao', 'aviso-vilao', 'selo-vilao', 'tapete-selo'),
  crepusculo: serie('Floresta de Forks', /crepusculo|twilight|lua nova|sol da meia noite|stephenie meyer/, 'piano-cauda', 'quadro-floresta', 'maca-rubi', 'picape', 'tapete-clareira'),
};

const material = (nome, c, p, preco = 120) => ({ nome, c, p, preco });
const par = (parede, piso) => ({ parede, piso });
export const REVESTIMENTOS = {
  magia: { piso: material('Lajes do salão', '#998c85', 'laje') },
  fadas: { piso: material('Mosaico de ametista', '#8672a2', 'joia') },
  dragoes: par(material('Escamas de jade', '#486861', 'escama'), material('Basalto', '#635867', 'laje')),
  mitos: par(material('Ondas do Olimpo', '#479ba6', 'onda'), material('Mármore grego', '#eadcc4', 'greca')),
  arena: par(material('Flechas da arena', '#977050', 'flecha'), material('Relva seca', '#b19760', 'grama')),
  misterio: { piso: material('Xadrez de café', '#caa283', 'xadrez') },
  terror: par(material('Morcegos', '#675275', 'morcego'), material('Assoalho sombrio', '#63424e')),
  espaco: par(material('Constelações', '#233957', 'estrela'), material('Placas orbitais', '#648197', 'metal')),
  principe: par(material('Luas de papel', '#6578a8', 'lua'), material('Areia dourada', '#e8ba74', 'areia')),
  sertao: { parede: material('Sol do sertão', '#e8a26c', 'sol') },
  baile: par(material('Flor de seda', '#dad0b3', 'flor'), material('Parquê de baile', '#c99363', 'taco')),
  clube: par(material('Cerejeiras', '#e6afbb', 'flor'), material('Tatame de palha', '#d6c286', 'tatame')),
  gelo: par(material('Listras do time', '#7797b8', 'listra'), material('Pista de gelo', '#c8e4ef', 'metal')),
  amor: { piso: material('Veludo de morango', '#cf848e', 'liso') },
  mar: { piso: material('Areia de conchas', '#dec7a0', 'areia') },
  biblioteca: { parede: material('Livros dourados', '#64423b', 'livro') },
  habitos: par(material('Pauta de caderno', '#d0ded8', 'pauta'), material('Bambu', '#d2b188', 'tatame')),
  natal: { piso: material('Xadrez de inverno', '#9e4942', 'tecido') },
  dino: par(material('Samambaias', '#699268', 'folha'), material('Pedra vulcânica', '#8c7661', 'laje')),
  fazenda: { parede: material('Margaridas', '#b1c88d', 'flor') },
  acotar: par(material('Chuva de estrelas', '#34365f', 'picos'), material('Safira e ouro', '#445786', 'joia')),
  tog: par(material('Pinheiros do norte', '#83a3a0', 'pinheiro'), material('Vidro de esmeralda', '#63958c', 'joia')),
  crescente: par(material('Luas de neon', '#683b72', 'lua'), material('Avenida ao luar', '#5c507d', 'metal')),
  vilao: par(material('Cartas seladas', '#b68f9b', 'carta'), material('Xadrez de tinta', '#795b78', 'xadrez')),
  crepusculo: par(material('Bosque sob chuva', '#526f73', 'pinheiro'), material('Madeira de cedro', '#856356')),
};

// Small repeating motifs. Pairs of staggered rows keep the pattern aligned when the room grows.
const motivos = {
  escama: ['s.....s','s.....s','.s...s.','..sss..','...k...'],
  flecha: ['...k...','..kkk..','.k.k.k.','...k...','...k...','..sks..','...s...'],
  morcego: ['s.....s','ss.s.ss','sssssss','.sssss.','...s...'],
  lua: ['..kkk..','.kk....','kk.....','kk.....','kk....k','.kk..k.','..kkk..'],
  sol: ['...s...','.s...s.','..kkk..','s.kkk.s','..kkk..','.s...s.','...s...'],
  flor: ['..kk...','..kk...','kksskk.','kksskk.','..kk...','..kk...'],
  livro: ['kk...kk','k.k.k.k','k..k..k','k..k..k','kk.k.kk','..kkk..'],
  picos: ['.k.k.k.','.......','...k...','.sk.ks.','ks...sk'],
  pinheiro: ['...s...','..sss..','.sssss.','..sss..','.sssss.','sssssss','...s...'],
  carta: ['kkkkkkk','kskkksk','kkssskk','kkkskkk','kkkkkkk'],
};
export function estampa(r, p, x, y, k, s) {
  if (p === 'pauta') return r(x, y + 8, 16, 1, s);
  const linhas = motivos[p]; if (!linhas) return;
  linhas.forEach((l, j) => {
    for (let i = 0; i < l.length; i++) if (l[i] !== '.') r(x + i, y + j, 1, 1, l[i] === 'k' ? k : s);
  });
  r(x + 11, y + 10, 1, 2, k);
}
export function ladrilhos(r, p, W, H, chao, cx, claro, escuro) {
  if (!['laje','joia','greca','metal','areia','tatame','tecido'].includes(p)) return;
  for (let y = chao, j = 0, h = 8; y < H; y += h, j++, h = Math.min(14, h + 1)) {
    for (let x = cx % 24 - 24 + (p === 'laje' && j % 2 ? 12 : 0); x < W; x += 24) {
      if (p === 'areia') {
        r(x + (j * 7 % 16), y + 4, 3, 1, claro); r(x + (j * 11 % 20), y + 6, 2, 1, escuro);
        continue;
      }
      r(x, y, 24, 1, escuro); r(x, y, 1, h, escuro);
      if (p === 'laje') { r(x + 1, y + 1, 22, 1, claro); r(x + 2, y + 3, 3, 1, claro); }
      if (p === 'joia') {
        for (let i = -2; i <= 2; i++) r(x - 2 + Math.abs(i), y + i, 5 - 2 * Math.abs(i), 1, '#edc67d');
        r(x + 9, y + 4, 6, 1, claro); r(x + 12, y + 3, 4, 1, claro);
      }
      if (p === 'greca') for (const a of [x + 2, x + 14]) {
        r(a, y + 2, 8, 1, escuro); r(a, y + 2, 1, 5, escuro); r(a, y + 6, 6, 1, escuro); r(a + 5, y + 4, 1, 2, escuro); r(a + 3, y + 4, 2, 1, escuro);
      }
      if (p === 'metal') { r(x + 3, y + 1, 18, 1, claro); r(x + 2, y + 3, 1, 1, escuro); r(x + 21, y + 3, 1, 1, escuro); }
      if (p === 'tatame') for (let i = 2; i < 23; i += 2) r(x + i, y + 1, 1, h - 1, claro);
      if (p === 'tecido') { r(x + 2, y, 4, h, escuro); r(x, y + 2, 24, 2, escuro); r(x + 14, y, 1, h, claro); r(x, y + 6, 24, 1, claro); }
    }
  }
}
