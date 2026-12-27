// Content: objects, places, story and texts. Positions are in the 768 x 1216 painting.
// Object: h = real height in metres, tipo = chao | parede | teto | tapete, topo = [height of the usable top (0..1 from the top), x0, x1],
// apoia = small thing that can stand on a table, luz = [x, y, reach in metres, colour, flame?], vida = how it moves or answers.
const OBJ = {
  cama: { h: 1.02, mat: 'tecido' }, poltrona: { h: 1.05, mat: 'tecido' }, criado: { h: 0.62, mat: 'madeira', topo: [0.05, 0.08, 0.92] },
  abajur: { h: 0.52, mat: 'metal', apoia: 1, luz: [0.5, 0.3, 1.5, '255,196,110'], vida: 'luz' }, mala: { h: 0.52, mat: 'tecido', topo: [0.1, 0.12, 0.88] }, quadro: { h: 0.62, tipo: 'parede', mat: 'madeira' },
  movel_lua: { h: 0.8, tipo: 'teto', mat: 'metal', vida: 'pendulo', som: 'estrela' }, livros: { h: 0.27, mat: 'papel', apoia: 1 },
  fogao: { h: 0.98, mat: 'metal', topo: [0.08, 0.08, 0.92] }, louceiro: { h: 1.95, mat: 'madeira' }, mesa: { h: 0.78, mat: 'madeira', topo: [0.12, 0.14, 0.86] }, cadeira: { h: 0.86, mat: 'madeira' },
  chaleira: { h: 0.27, mat: 'metal', apoia: 1, vida: 'vapor' }, panelas: { h: 0.55, tipo: 'parede', mat: 'metal', som: 'sino' }, relogio: { h: 0.42, tipo: 'parede', mat: 'madeira', som: 'sino' }, ervas: { h: 0.38, mat: 'folha', apoia: 1, vida: 'planta' },
  bancada: { h: 0.95, mat: 'madeira', topo: [0.56, 0.08, 0.92] }, limoeiro: { h: 1.6, mat: 'folha', vida: 'planta' }, monstera: { h: 1.15, mat: 'folha', vida: 'planta' }, regador: { h: 0.38, mat: 'metal', apoia: 1 },
  samambaia: { h: 0.95, tipo: 'teto', mat: 'folha', vida: 'pendulo' }, banco: { h: 0.88, mat: 'madeira', topo: [0.56, 0.1, 0.9] }, flores: { h: 0.45, mat: 'folha', apoia: 1, vida: 'planta' }, cactos: { h: 0.26, mat: 'louca', apoia: 1 },
  estante: { h: 2.05, mat: 'madeira' }, escrivaninha: { h: 0.92, mat: 'madeira', topo: [0.09, 0.3, 0.94] }, globo: { h: 0.5, mat: 'metal', apoia: 1 }, escada: { h: 1.15, mat: 'madeira' },
  luminaria: { h: 1.6, mat: 'metal', luz: [0.5, 0.16, 2, '255,206,120'], vida: 'luz' }, poltrona_couro: { h: 0.95, mat: 'tecido' }, gramofone: { h: 0.62, mat: 'metal', apoia: 1, vida: 'musica' },
  balcao: { h: 1.0, mat: 'madeira', topo: [0.04, 0.05, 0.95] }, baguetes: { h: 0.78, mat: 'folha' }, bolo: { h: 0.34, mat: 'louca', apoia: 1 }, bistro: { h: 0.76, mat: 'madeira', topo: [0.06, 0.1, 0.9] },
  lousa: { h: 0.85, mat: 'madeira' }, farinha: { h: 0.62, mat: 'tecido' }, forno: { h: 1.45, mat: 'madeira', luz: [0.5, 0.6, 1.5, '255,140,60', 1], vida: 'luz' },
  marcenaria: { h: 0.98, mat: 'madeira', topo: [0.2, 0.2, 0.75] }, berco: { h: 0.82, mat: 'madeira', vida: 'balanca' }, cavalinho: { h: 0.82, mat: 'madeira', vida: 'balanca' }, ferramentas: { h: 0.72, tipo: 'parede', mat: 'madeira' },
  bicicleta: { h: 1.05, mat: 'metal', som: 'sino' }, banqueta: { h: 0.52, mat: 'madeira', topo: [0.08, 0.12, 0.88] },
  telescopio: { h: 1.35, mat: 'metal', som: 'estrela' }, bau: { h: 0.56, mat: 'madeira', topo: [0.08, 0.06, 0.94] }, boia: { h: 0.66, tipo: 'parede', mat: 'tecido' }, barco: { h: 0.5, mat: 'madeira', apoia: 1 },
  balanco: { h: 1.08, mat: 'madeira', vida: 'balanca' }, lampiao: { h: 0.4, mat: 'metal', apoia: 1, luz: [0.5, 0.58, 1.3, '255,176,84', 1], vida: 'luz' },
  suspensa: { h: 1.85, mat: 'tecido', vida: 'balanca' }, lavanda: { h: 0.62, mat: 'folha', vida: 'planta' }, almofadas: { h: 0.48, mat: 'tecido', topo: [0.1, 0.2, 0.8] },
  gato: { h: 0.27, mat: 'bicho', apoia: 1, vida: 'gato' }, gato_sentado: { h: 0.46, mat: 'bicho', apoia: 1, vida: 'gato' }, cachorro: { h: 0.45, mat: 'bicho', vida: 'cao' }, violao: { h: 1.0, mat: 'corda', som: 'corda' },
  tapete_redondo: { h: 1.7, tipo: 'tapete', mat: 'tecido' }, tapete_persa: { h: 1.5, tipo: 'tapete', mat: 'tecido' }, tapete_listras: { h: 1.3, tipo: 'tapete', mat: 'tecido' },
};
for (const k in OBJ) OBJ[k].tipo ||= 'chao';

const PAPEIS = ['liso', 'listras', 'ramos', 'bolas', 'losangos', 'ondas'];
const LUGARES = [
  { id: 'sotao', som: 'jardim', raiz: 196, modo: 'maior', tarefas: ['lixo', 'teias', 'parede', 'vidro', 'chao', 'pintar'], nLixo: 7, teias: 4,
    cores: ['#8fb088', '#d9b86a', '#c98d7a', '#7fa3b5', '#b9a7c4', '#e3dccb', '#5f7f78', '#d8a3a0'], caixas: [['cama', 'poltrona', 'criado', 'tapete_redondo'], ['abajur', 'movel_lua', 'ervas'], ['mala', 'livros', 'quadro', 'gato']] },
  { id: 'cozinha', som: 'jardim', raiz: 220, modo: 'maior', tarefas: ['lixo', 'vidro', 'parede', 'pintar', 'chao'], nLixo: 9, teias: 0,
    cores: ['#ecd58c', '#a9c4a4', '#e8b59c', '#9dbfd0', '#f0e8d8', '#c77f6a', '#cfd7a0', '#7d9c9a'], caixas: [['fogao', 'louceiro', 'mesa', 'cadeira', 'cadeira'], ['ervas', 'flores', 'relogio'], ['chaleira', 'panelas', 'tapete_listras', 'gato_sentado']] },
  { id: 'estufa', som: 'jardim', raiz: 174.6, modo: 'lidio', tarefas: ['folhas', 'teias', 'vidro', 'chao'], nFolhas: 34, teias: 4,
    caixas: [['bancada', 'banco', 'tapete_listras'], ['limoeiro', 'monstera', 'samambaia', 'flores', 'flores'], ['regador', 'cactos', 'lampiao', 'gato']] },
  { id: 'livraria', som: 'rua', raiz: 185, modo: 'dorico', tarefas: ['teias', 'lixo', 'parede', 'chao', 'vidro', 'pintar'], nLixo: 8, teias: 6,
    cores: ['#3f7078', '#6f8a5c', '#a5574a', '#d2a95c', '#54597c', '#e6dcc4', '#8a6f8f', '#b98f6d'], caixas: [['estante', 'estante', 'escrivaninha', 'poltrona_couro', 'tapete_persa'], ['luminaria', 'monstera'], ['globo', 'escada', 'livros', 'livros', 'gramofone', 'gato']] },
  { id: 'padaria', som: 'rua', raiz: 207.7, modo: 'maior', tarefas: ['lixo', 'folhas', 'vidro', 'parede', 'chao', 'pintar'], nLixo: 6, nFolhas: 16, teias: 0,
    cores: ['#d9a5a0', '#9fc0b4', '#ecd9a0', '#b7c7dd', '#c9785f', '#f1e6da', '#8aa07a', '#a98bb0'], caixas: [['balcao', 'forno', 'bistro', 'cadeira', 'cadeira'], ['flores', 'luminaria'], ['baguetes', 'bolo', 'lousa', 'farinha', 'cachorro']] },
  { id: 'oficina', som: 'jardim', raiz: 164.8, modo: 'dorico', tarefas: ['teias', 'lixo', 'folhas', 'chao', 'vidro', 'parede', 'pintar'], nLixo: 8, nFolhas: 14, teias: 5,
    cores: ['#e9e4d8', '#a8b9a0', '#d3b27a', '#8fa9ba', '#c08a72', '#6d8580', '#d9c7b0', '#b3a0a8'], caixas: [['marcenaria', 'banqueta', 'bicicleta'], ['lampiao', 'abajur', 'cactos'], ['berco', 'cavalinho', 'ferramentas', 'violao', 'cachorro']] },
  { id: 'farol', som: 'mar', raiz: 196, modo: 'lidio', tarefas: ['vidro', 'teias', 'lixo', 'parede', 'chao', 'pintar'], nLixo: 7, teias: 4,
    cores: ['#a9c8d6', '#f0ead9', '#e5c58a', '#8fb3a6', '#d99c8a', '#6f8fae', '#c3b7d0', '#dfe5d2'], caixas: [['cama', 'balanco', 'bau', 'tapete_redondo'], ['lampiao', 'lavanda'], ['telescopio', 'boia', 'barco', 'mala', 'gato_sentado']] },
  { id: 'varanda', som: 'noite', raiz: 174.6, modo: 'lidio', noite: 1, tarefas: ['folhas', 'lixo', 'teias', 'parede', 'chao'], nLixo: 7, nFolhas: 26, teias: 3,
    caixas: [['suspensa', 'bistro', 'cadeira', 'tapete_persa'], ['luzinhas', 'lampiao', 'lampiao', 'lavanda', 'lavanda', 'limoeiro'], ['almofadas', 'telescopio', 'gramofone', 'violao', 'gato', 'cachorro']] },
];
OBJ.luzinhas = { h: 0.55, tipo: 'teto', mat: 'metal', desenho: 1, vida: 'luz', luz: [0.5, 0.5, 2.4, '255,205,120'] };

const TEXTOS = {
  pt: {
    entrar: 'Abrir a porta', seguir: 'Continuar', rua: 'Rua', album: 'Álbum', ajustes: 'Ajustes', fechar: 'Fechar', voltar: 'Voltar', idioma: 'Idioma', som: 'Som', musica: 'Música', ligado: 'Ligado', desligado: 'Desligado', apagar: 'Começar tudo de novo', apagarCerteza: 'Toque de novo para apagar tudo', ajuda: 'Como se joga',
    ajuda1: 'Escolha uma ferramenta e passe o dedo na pintura. Se tocar numa sujeira de outro tipo, a ferramenta troca sozinha.', ajuda2: 'O pano e a escova vão ficando sujos. Toque no balde para torcer.', ajuda3: 'Na hora de arrumar, arraste as coisas para onde quiser. Mais embaixo fica mais perto. Toque numa coisa para ver o que ela faz.', ajuda4: 'Não há lugar errado, nem pressa. Tudo fica guardado.',
    sotao: 'Sótão', cozinha: 'Cozinha', estufa: 'Estufa', livraria: 'Livraria', padaria: 'Padaria', oficina: 'Oficina', farol: 'Quarto do farol', varanda: 'Terraço',
    lixo: 'Lixo', folhas: 'Vassoura', teias: 'Espanador', parede: 'Pano', vidro: 'Rodo', chao: 'Escova', pintar: 'Rolo', torcer: 'Torcer', manter: 'Deixar assim', abrirLuz: 'Deixar a luz entrar', abrirNoite: 'Acender a noite', abraCaixas: 'Abra as caixas', virar: 'Virar', maior: 'Aumentar', menor: 'Diminuir', guardar: 'Guardar',
    antes: 'Antes', depois: 'Depois', arrumarMais: 'Arrumar mais', proximo: 'Voltar à rua', bilhetes: 'Bilhetes', semFotos: 'As fotos dos lugares prontos ficam aqui.', deposito: 'Depósito', repintar: 'Pintar', dicaLixo: 'Leve para o saco', dicaPintar: 'Escolha a cor e o papel', dicaLuz: 'Quando gostar, deixe a luz entrar',
    b_sotao: 'Marlow, aluguei o sótão da janela redonda. Daqui eu vejo o seu farol.', b_cozinha: 'Ines, ontem pisquei a luz duas vezes. A segunda foi para você.', b_estufa: 'Marlow, os limoeiros pegaram. Agora só falta você descer dessa torre.', b_livraria: 'Ines, deixei a pergunta na página 88 do livro azul.', b_padaria: 'Marlow, achei a página 88. Sim! Fiz pão para a rua inteira.', b_oficina: 'Ines, o berço ficou pronto. Só falta lixar os cantinhos.', b_farol: 'Marlow, a pequena acha que o farol pisca para ela. Não contei que é você.', b_varanda: 'Para quem abriu todas as janelas: a chave da rua agora é sua. Deixe sempre uma luz acesa.',
    as_sotao: 'Ines', as_cozinha: 'Marlow', as_estufa: 'Ines', as_livraria: 'Marlow', as_padaria: 'Ines', as_oficina: 'Marlow', as_farol: 'Ines', as_varanda: 'Ines e Marlow', fim: 'A rua acordou', fimTexto: 'Oito lugares limpos e cheios de vida. As portas ficam abertas: volte e mude tudo quando quiser.',
  },
  en: {
    entrar: 'Open the door', seguir: 'Continue', rua: 'Street', album: 'Album', ajustes: 'Settings', fechar: 'Close', voltar: 'Back', idioma: 'Language', som: 'Sound', musica: 'Music', ligado: 'On', desligado: 'Off', apagar: 'Start all over', apagarCerteza: 'Tap again to erase everything', ajuda: 'How to play',
    ajuda1: 'Pick a tool and rub the painting with your finger. Touch a different kind of dirt and the right tool comes by itself.', ajuda2: 'The cloth and the brush get dirty. Tap the bucket to wring them out.', ajuda3: 'When it is time to furnish, drag things wherever you like. Lower is closer. Tap a thing to see what it does.', ajuda4: 'There is no wrong place and no hurry. Everything is saved.',
    sotao: 'Attic', cozinha: 'Kitchen', estufa: 'Glasshouse', livraria: 'Bookshop', padaria: 'Bakery', oficina: 'Workshop', farol: 'Lighthouse room', varanda: 'Rooftop',
    lixo: 'Litter', folhas: 'Broom', teias: 'Duster', parede: 'Cloth', vidro: 'Squeegee', chao: 'Brush', pintar: 'Roller', torcer: 'Wring', manter: 'Keep it as is', abrirLuz: 'Let the daylight in', abrirNoite: 'Light up the night', abraCaixas: 'Open the boxes', virar: 'Flip', maior: 'Bigger', menor: 'Smaller', guardar: 'Put away',
    antes: 'Before', depois: 'After', arrumarMais: 'Keep arranging', proximo: 'Back to the street', bilhetes: 'Notes', semFotos: 'Photos of finished places are kept here.', deposito: 'Storeroom', repintar: 'Paint', dicaLixo: 'Take it to the sack', dicaPintar: 'Pick a colour and a paper', dicaLuz: 'When you like it, let the daylight in',
    b_sotao: 'Marlow, I took the attic with the round window. I can see your lighthouse from here.', b_cozinha: 'Ines, last night I blinked the light twice. The second one was for you.', b_estufa: 'Marlow, the lemon trees took root. Now all we need is you, down from that tower.', b_livraria: 'Ines, I left the question on page 88 of the blue book.', b_padaria: 'Marlow, I found page 88. Yes! I baked bread for the whole street.', b_oficina: 'Ines, the cradle is done. Only the corners left to sand.', b_farol: 'Marlow, the little one thinks the lighthouse winks at her. I never said it was you.', b_varanda: 'To whoever opened every window: the key to the street is yours now. Always leave a light on.',
    as_sotao: 'Ines', as_cozinha: 'Marlow', as_estufa: 'Ines', as_livraria: 'Marlow', as_padaria: 'Ines', as_oficina: 'Marlow', as_farol: 'Ines', as_varanda: 'Ines and Marlow', fim: 'The street is awake', fimTexto: 'Eight places clean and full of life. The doors stay open: come back and change everything whenever you like.',
  },
};
if (typeof module !== 'undefined') module.exports = { OBJ, LUGARES, PAPEIS, TEXTOS };
