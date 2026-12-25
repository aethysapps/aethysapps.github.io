// Content: things, rooms, phases, pictures and texts. Metres; see regras.js for the axes.
// enc: places where a small thing clicks in [[which things], [[x, y, z, turn]...]] in the model's own axes. cuida: what the plant asks for.
// tipo: chao stands on the floor, parede hangs. topo: flat tops [y, x0, x1, z0, z1]. gato: the cat likes to sit there. pe: footprint when smaller than the leaves.
const OBJ = {
  bancada: { mat: 'madeira', enc: [[['frutas', 'flores', 'caneca'], [[-0.68, 0.905, 0.03, 0]]]], topo: [[0.905, 0.44, 0.93, -0.22, 0.28], [0.905, -0.93, -0.44, -0.22, 0.28]] }, fogao: { mat: 'metal', enc: [[['chaleira'], [[-0.19, 0.914, 0.14, 0.5], [0.19, 0.914, 0.14, 0.5], [-0.19, 0.914, -0.13, 0.5], [0.19, 0.914, -0.13, 0.5]]]], topo: [[0.905, -0.3, 0.3, -0.22, 0.24]] }, geladeira: { mat: 'metal', topo: [[1.6, -0.24, 0.24, -0.2, 0.18]], vida: 'porta' },
  mesa: { mat: 'madeira', enc: [[['flores', 'frutas'], [[0, 0.742, 0, 0]]]], topo: [[0.742, -0.4, 0.4, -0.4, 0.4]] }, cadeira: { mat: 'madeira', ima: 'mesa', dist: 0.6, topo: [[0.51, -0.12, 0.12, -0.1, 0.12]], gato: 1, macio: 1, alt: 0.85 }, chaleira: { mat: 'metal', apoia: 1, vida: 'vapor', leve: 1 }, frutas: { mat: 'louca', apoia: 1, leve: 1 }, flores: { mat: 'louca', apoia: 1, leve: 1, pe: [0.07, 0.07], vida: 'planta' },
  ervas: { mat: 'louca', apoia: 1 }, prateleira: { tipo: 'parede', mat: 'louca' }, panelas: { tipo: 'parede', mat: 'metal', vida: 'panelas' }, relogio: { tipo: 'parede', mat: 'madeira', vida: 'relogio' },
  cama: { mat: 'tecido', enc: [[['urso'], [[0.3, 0.5, -0.3, 0.2], [-0.3, 0.5, -0.3, -0.2]]]], macio: 1, topo: [[0.5, -0.5, 0.5, -0.3, 0.85]], gato: 1, alt: 0.6 }, criado: { mat: 'madeira', enc: [[['abajur'], [[0.13, 0.518, -0.05, 0]]], [['livros'], [[-0.11, 0.518, 0.03, 0]]]], topo: [[0.518, -0.2, 0.2, -0.17, 0.17]] }, abajur: { mat: 'louca', apoia: 1, luz: 0.34, vida: 'luz', pe: [0.1, 0.1] }, comoda: { mat: 'madeira', enc: [[['lavanda', 'livros', 'abajur'], [[-0.3, 0.8, 0, 0], [0.3, 0.8, 0, 0]]]], topo: [[0.8, -0.44, 0.44, -0.18, 0.18]], vida: 'gaveta' }, espelho: { tipo: 'parede', mat: 'louca' },
  livros: { mat: 'papel', apoia: 1, leve: 1 }, lavanda: { mat: 'louca', apoia: 1, pe: [0.09, 0.09], vida: 'planta' }, cesto: { mat: 'vime', macio: 1, topo: [[0.27, -0.12, 0.12, -0.12, 0.12]], gato: 1 }, puff: { mat: 'tecido', macio: 1, solto: 1, topo: [[0.34, -0.14, 0.14, -0.14, 0.14]], gato: 1 }, urso: { mat: 'tecido', apoia: 1, macio: 1, leve: 1 },
  sofa: { mat: 'tecido', enc: [[['almofadas'], [[-0.46, 0.47, 0.02, 0.2], [0.46, 0.47, 0.02, -0.2]]]], macio: 1, topo: [[0.47, -0.55, 0.55, -0.12, 0.3]], gato: 1 }, almofadas: { mat: 'tecido', apoia: 1, macio: 1, leve: 1, topo: [[0.27, -0.1, 0.1, -0.1, 0.1]], gato: 2 }, mesinha: { mat: 'madeira', enc: [[['vitrola'], [[-0.12, 0.4, 0, 0]]], [['caneca'], [[0.26, 0.4, 0.03, 0.6]]]], solto: 1, topo: [[0.4, -0.32, 0.32, -0.17, 0.17]] }, estante: { mat: 'madeira', enc: [[['livros'], [[0.09, 1.205, 0.02, 0]]]] }, luminaria: { mat: 'metal', luz: 1.36, vida: 'luz', pe: [0.14, 0.14] },
  monstera: { mat: 'louca', pe: [0.18, 0.18], vida: 'planta' }, vitrola: { mat: 'madeira', apoia: 1, vida: 'musica' }, caneca: { mat: 'louca', apoia: 1, leve: 1 }, globo: { mat: 'metal', apoia: 1, vida: 'globo' },
  poltrona: { mat: 'tecido', macio: 1, topo: [[0.47, -0.18, 0.18, -0.12, 0.26]], gato: 1 }, mala: { mat: 'couro', enc: [[['maquina'], [[0, 0.4, 0.02, 0]]]], topo: [[0.4, -0.2, 0.2, -0.13, 0.13]] }, cacto: { mat: 'louca', apoia: 1, leve: 1, pe: [0.06, 0.06] }, maquina: { mat: 'metal', apoia: 1, vida: 'maquina' }, telescopio: { mat: 'madeira', pe: [0.26, 0.26], vida: 'telescopio' },
  // things with a screen of their own (vivo = which one)
  quadro_jardim: { modelo: 'quadro', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'jardim' }, quadro_porto: { modelo: 'quadro', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'porto' }, quadro_serra: { modelo: 'quadro', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'serra' },
  quadro_enseada: { modelo: 'quadro_l', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'enseada' }, quadro_poente: { modelo: 'quadro_l', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'poente' }, quadro_cais: { modelo: 'quadro_l', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'cais' }, quadro_oliveira: { modelo: 'quadro_l', tipo: 'parede', mat: 'madeira', vivo: 'quadro', obra: 'oliveira' },
  aquario: { mat: 'madeira', vivo: 'aquario' }, mesa_chuva: { mat: 'madeira', vivo: 'mesa', topo: [[0.78,-0.58,0.59,0.035,0.30]], enc: [[['maquina'],[[-0.22,0.78,0.125,0]]],[['globo'],[[0.29,0.78,0.16,0]]]], luz: 1.06, alt: 1.1 },
  banca_jardim: { mat: 'madeira', topo: [[0.784, -0.52, 0.52, -0.18, 0.2]], alt: 0.8, enc: [[['regador'], [[0.17, 0.784, 0.02, 0.5]]], [['lampiao'], [[-0.14, 0.784, 0.02, 0]]]] }, escadinha: { mat: 'madeira', alt: 0.7, topo: [[0.222, -0.36, 0.36, 0.09, 0.23], [0.442, -0.36, 0.36, -0.07, 0.07], [0.662, -0.36, 0.36, -0.23, -0.09]], enc: [[['samambaia'], [[0, 0.662, -0.16, 0]]], [['regador', 'lampiao'], [[-0.24, 0.442, 0, 0], [0.24, 0.222, 0.16, 0]]]] },
  cadeira_vime: { mat: 'vime', macio: 1, topo: [[0.46, -0.13, 0.13, -0.1, 0.14]], gato: 1, alt: 0.9 }, trelica: { tipo: 'parede', mat: 'folha', vida: 'planta' }, regador: { mat: 'metal', apoia: 1, leve: 1, pe: [0.1, 0.09] }, lampiao: { mat: 'metal', apoia: 1, leve: 1, luz: 0.12, vida: 'luz' },
  geranio: { mat: 'louca', apoia: 1, leve: 1, pe: [0.085, 0.085], cuida: 'sede' }, geranio2: { mat: 'louca', apoia: 1, leve: 1, pe: [0.085, 0.085], cuida: 'sede' }, samambaia: { mat: 'louca', apoia: 1, pe: [0.14, 0.14], cuida: 'folhas' }, limoeiro: { mat: 'louca', pe: [0.19, 0.19], alt: 0.75, cuida: 'vaso' },
  pote: { mat: 'louca', vivo: 'terrario', pe: [0.16, 0.16], alt: 0.34 },
};
for (const k in OBJ) OBJ[k].tipo ||= 'chao';

// what stands well on a window sill
const PEITORIL = ['geranio', 'geranio2', 'flores', 'lavanda', 'cacto'];
const PI = Math.PI;
// fixos stay where they are: [object, x, z, turn, -, height]. coisas are placed by the player: [object, x, z, turn, stands on] is only the suggestion used by a plain tap.
// janelas: lado fundo (p = x) or esq (p = z), y = sill, w, h. tapete: [pattern, x, z, width, depth]
const COMODOS = [
  { id: 'cozinha', w: 3.2, d: 3.6, h: 2.6, parede: '#f3dc9c', papel: 'liso', barra: 'azulejo', piso: 'xadrez', teia: 0, desejo: 'mesa', cortina: '#fff6e3',
    janelas: [{ lado: 'fundo', p: -0.74, y: 1.16, w: 0.86, h: 1.02 }, { lado: 'esq', p: 0.5, y: 0.95, w: 1.0, h: 1.2 }], tapete: ['listras', 0.3, 0.45, 1.9, 1.5],
    fixos: [['bancada', -0.62, -1.48], ['fogao', -1.27, -0.68, PI / 2], ['geladeira', 1.2, -1.44], ['mesa', 0.3, 0.4], ['prateleira', 0.32, -1.79, 0, 0, 1.4], ['panelas', -1.59, -0.68, PI / 2, 0, 2.05], ['relogio', 1.2, -1.79, 0, 0, 2.12], ['ervas', 0.08, -1.56, 0, 0, 0.905]],
    coisas: [['cadeira', 0.3, 1.0, PI], ['cadeira', 0.9, 0.4, -PI / 2], ['chaleira', -1.27, -0.55, 1, 'fogao'], ['flores', 0.3, 0.4, 0, 'mesa'], ['frutas', -1.3, -1.45, 0, 'bancada']] },
  { id: 'farol', w: 3.2, d: 3.6, h: 2.6, parede: '#9fc0cc', papel: 'listras', barra: 'lambri', piso: 'carpete', teia: 0, desejo: 'ler', cortina: '#fdeecb',
    janelas: [{ lado: 'fundo', p: -0.35, y: 1.3, w: 1.0, h: 0.92 }, { lado: 'esq', p: 0.7, y: 0.98, w: 0.95, h: 1.18 }],
    fixos: [['cama', -0.35, -0.76], ['criado', 0.7, -1.56], ['comoda', -1.34, 0.75, PI / 2], ['espelho', -1.59, -0.55, PI / 2, 0, 1.6], ['quadro_jardim', 1.02, -1.79, 0, 0, 1.62]],
    coisas: [['abajur', 0.8, -1.6, 0, 'criado'], ['livros', -1.34, 1.0, 1.4, 'comoda'], ['urso', -0.1, -0.2, 0.3, 'cama'], ['lavanda', -1.34, 0.45, 0, 'comoda'], ['puff', 0.95, 0.75, 0], ['cesto', 1.2, -0.9, 0]] },
  { id: 'livraria', w: 3.2, d: 3.6, h: 2.6, parede: '#5f8a80', papel: 'ramos', barra: 'lambri', piso: 'espinha', teia: 0, desejo: 'sol', cortina: '#f0c878',
    janelas: [{ lado: 'fundo', p: 0.0, y: 1.1, w: 0.86, h: 1.12 }, { lado: 'esq', p: 0.55, y: 0.98, w: 1.15, h: 1.2 }], tapete: ['persa', 0.35, 0.35, 1.75, 2.1],
    fixos: [['estante', -1.04, -1.62], ['sofa', -1.14, 0.55, PI / 2], ['quadro_porto', 0.98, -1.79, 0, 0, 1.78]],
    coisas: [['mesinha', 0.55, 1.15, 0], ['luminaria', -0.3, -1.5, 0], ['almofadas', -1.1, 0.95, 0.3, 'sofa'], ['vitrola', 0.55, 1.15, 0, 'mesinha'], ['monstera', 1.25, -0.35, 0], ['caneca', 0.3, 1.15, 0.6, 'mesinha'], ['livros', -0.95, -1.6, 0, 'estante']] },
  { id: 'sotao', w: 3.2, d: 3.6, h: 2.6, parede: '#c9cfa6', papel: 'pontos', barra: 'rodape', piso: 'tabua', teia: 3, desejo: 'dois', cortina: '#fff3da',
    janelas: [{ lado: 'fundo', p: 0.1, y: 1.36, w: 1.0, h: 0.86 }, { lado: 'esq', p: 0.5, y: 0.9, w: 1.05, h: 1.25 }], tapete: ['redondo2', 0.2, 0.4, 1.8, 1.8],
    fixos: [['estante', -1.04, -1.62], ['mesa_chuva', 0.32, -1.46], ['quadro_serra', 1.12, -1.79, 0, 0, 1.75]],
    coisas: [['mala', 1.2, 0.5, -PI / 2], ['maquina', 1.2, 0.5, -PI / 2, 'mala'], ['poltrona', 0.9, 1.1, -2.4], ['globo', 1.25, -1.0, 0], ['cacto', 1.25, 1.4, 0], ['telescopio', -1.2, 1.3, 1.2]] },
  { id: 'estufa', w: 3.2, d: 3.6, h: 2.6, parede: '#cfe0cf', papel: 'liso', barra: 'lambri', piso: 'xadrez2', teia: 0, desejo: 'vasos', cortina: '',
    janelas: [{ lado: 'fundo', p: -0.35, y: 0.95, w: 1.9, h: 1.35 }, { lado: 'esq', p: 0.35, y: 0.95, w: 1.9, h: 1.35 }], tapete: null,
    fixos: [['banca_jardim', -0.35, -1.5], ['trelica', 1.12, -1.79, 0, 0, 1.75], ['pote', 1.2, -1.45, 0, 0, 0]],
    coisas: [['geranio', -0.8, -1.7, 0, 'jan'], ['geranio2', 0.1, -1.7, 0.6, 'jan'], ['escadinha', -1.3, 0.75, PI / 2], ['samambaia', -1.45, 0.75, 0, 'escadinha'], ['limoeiro', 1.15, 0.45, 0], ['cadeira_vime', 0.35, 0.75, -0.5], ['regador', -0.18, -1.5, 0.5, 'banca_jardim'], ['lampiao', -0.49, -1.5, 0, 'banca_jardim']] },
  // still shut: its front is boarded up on the house
  { id: 'oficina', fechado: 1 },
];
const FERR = { pano: 't_pano', vidro: 't_rodo', chao: 't_escova', teias: 't_espanador', tapete: 't_aspirador', regar: 't_regador', podar: 't_tesoura', replantar: 't_pavaso' };

// One phase = one new thing. tipo comodo cleans and furnishes a room; the others open the object that arrives (chega) in that room.
const FASES = [
  { id: 'cozinha', tipo: 'comodo', c: 'cozinha', tarefas: ['pano', 'chao'] },
  { id: 'quarto', tipo: 'comodo', c: 'farol', tarefas: ['pano', 'tapete'] },
  { id: 'quadro1', tipo: 'quadro', c: 'farol', obj: 'quadro_jardim' },
  { id: 'sala', tipo: 'comodo', c: 'livraria', tarefas: ['vidro', 'chao', 'tapete'] },
  { id: 'aquario', tipo: 'aquario', c: 'livraria', obj: 'aquario', chega: ['aquario', 0.98, -1.57, 0] },
  { id: 'jardim', tipo: 'comodo', c: 'estufa', tarefas: ['vidro', 'chao'] },
  { id: 'pote', tipo: 'terrario', c: 'estufa', obj: 'pote' },
  { id: 'quadro2', tipo: 'quadro', c: 'livraria', obj: 'quadro_porto' },
  { id: 'escritorio', tipo: 'comodo', c: 'sotao', tarefas: ['teias', 'pano', 'chao'] },
  { id: 'mesa', tipo: 'mesa', c: 'sotao', obj: 'mesa_chuva' },
  { id: 'quadro3', tipo: 'quadro', c: 'sotao', obj: 'quadro_serra' },
  // four more canvases turn up after the house is ready, one per room; the player hangs each where there is room
  { id: 'quadro4', tipo: 'quadro', c: 'estufa', obj: 'quadro_enseada', chega: ['quadro_enseada', 0, -1.79, 0, 0, 1.8] },
  { id: 'quadro5', tipo: 'quadro', c: 'farol', obj: 'quadro_poente', chega: ['quadro_poente', 0, -1.79, 0, 0, 1.8] },
  { id: 'quadro6', tipo: 'quadro', c: 'livraria', obj: 'quadro_cais', chega: ['quadro_cais', 0, -1.79, 0, 0, 1.8] },
  { id: 'quadro7', tipo: 'quadro', c: 'sotao', obj: 'quadro_oliveira', chega: ['quadro_oliveira', 0, -1.79, 0, 0, 1.8] },
];
// order of version 3, to bring an old save along
const FASES3 = ['cozinha', 'quarto', 'sala', 'quadro1', 'escritorio', 'mesa', 'aquario', 'quadro2', 'quadro3'];
// ferr: 1 cotton, 2 cotton + knife, 3 all. detalhe = [u, v, radius] of the wax over the hidden animal
const OBRAS = {
  enseada: { semente: 41, lacunas: 0, fendas: 0, cera: 0, ferr: 1, deitado: 1 }, poente: { semente: 47, lacunas: 0, fendas: 0, cera: 6, ferr: 2, deitado: 1 },
  cais: { semente: 53, lacunas: 7, fendas: 2, cera: 4, ferr: 3, deitado: 1 }, oliveira: { semente: 59, lacunas: 8, fendas: 3, cera: 5, ferr: 3, deitado: 1 },
  jardim: { semente: 11, lacunas: 0, fendas: 0, cera: 0, ferr: 1 },
  porto: { semente: 23, lacunas: 0, fendas: 0, cera: 3, detalhe: [0.245, 0.81, 0.14], ferr: 2 },
  serra: { semente: 41, lacunas: 6, fendas: 3, cera: 3, detalhe: [0.76, 0.13, 0.12], ferr: 3 },
};

const TEXTOS = {
  pt: {
    cozinha: 'Cozinha', farol: 'Quarto', livraria: 'Sala', sotao: 'Escritório', estufa: 'Jardim de inverno', oficina: 'Oficina',
    pano: 'Pano', vidro: 'Rodo', chao: 'Escova', teias: 'Espanador', tapete: 'Aspirador', regar: 'Regador', podar: 'Tesoura', replantar: 'Pá',
    s_pano: 'Paredes e móveis', s_vidro: 'Janelas', s_chao: 'Chão', s_teias: 'Teias', s_tapete: 'Tapete', s_carpete: 'Carpete', falta: 'Falta o que está brilhando', etapa: '{n} de {t}', agora: 'Agora: {s}', a_pano: 'Agora as paredes e os móveis', a_vidro: 'Agora as janelas', a_chao: 'Agora o chão', a_teias: 'Agora as teias', a_tapete: 'Agora aspire o tapete', a_carpete: 'Agora aspire o carpete', camToque: 'Use dois dedos para aproximar e girar o cômodo', camMouse: 'Roda do mouse aproxima. Botão direito gira.', centro: 'Ver o cômodo todo', caixa: 'Toque na caixa', faltam: 'Falta pôr {n}', falta1: 'Falta pôr 1', arraste: 'Arraste para dentro', girar: 'Girar', guardar: 'Guardar', assim: 'Deixar assim', pronto100: 'Limpo',
    q_mesa: 'Encoste as cadeiras na mesa', q_ler: 'Abajur e livros perto do travesseiro', q_sol: 'O gato quer a almofada no sol', q_dois: 'Cacto no sol, poltrona perto dos livros', q_ok: 'Ficou bom', q_vasos: 'Ponha os dois gerânios na janela', q_cuidar: 'Cuide das plantas', c_sede: 'Com sede: segure o regador em cima', c_folhas: 'Folhas secas: toque em cada uma', c_vaso: 'Vaso apertado: segure a pá em cima', c_ok: 'Plantas cuidadas. Elas crescem com o tempo.', peixesFome: 'Com fome', plantasSede: 'Pedem cuidado', filhote: 'Nasceu um filhote', diaNovo: 'De tempos em tempos, peixes e plantas pedem cuidado. Sem pressa.', centroA: 'Como mover a câmera',
    emObras: 'Ainda fechado', sem3dT: 'A casa não abriu', sem3d: 'Este navegador está sem gráficos 3D. Atualize a página ou abra em outro navegador.', tentar: 'Tentar de novo', efeitos: 'Efeitos', musicaB: 'Música',
    f_cozinha: 'Limpar a cozinha', f_quarto: 'Abrir o quarto', f_sala: 'Limpar a sala', f_quadro1: 'Restaurar o quadro do quarto', f_jardim: 'Abrir o jardim de inverno', f_pote: 'Plantar o jardim no jarro', f_escritorio: 'Subir ao escritório', f_mesa: 'Sentar à mesa', f_aquario: 'Montar o aquário', f_quadro2: 'Restaurar o quadro da sala', f_quadro3: 'Restaurar o quadro do escritório', f_quadro4: 'Um quadro para o jardim de inverno', f_quadro5: 'Mais um quadro para o quarto', f_quadro6: 'Mais um quadro para a sala', f_quadro7: 'O último quadro',
    comeco: 'A casa ficou fechada anos. Comece pela cozinha.', voltarCasa: 'Voltar para a casa', ficar: 'Ficar na casa', sairFicar: 'Toque para voltar',
    ajustes: 'Ajustes', som: 'Som', ligado: 'Ligado', desligado: 'Desligado', idioma: 'Idioma', versao: 'Versão 6', apagar: 'Começar tudo de novo', certeza: 'Toque de novo para apagar', fechar: 'Fechar', voltar: 'Voltar', bastidores: 'Bastidores', pendurar: 'Pendurar na parede', mudarLugar: 'Mudar de lugar', ondePor: 'Toque onde o quadro vai ficar', gato_comida: 'O gato fica na cozinha: a tigela está cheia.', gato_sol: 'O gato escolheu a almofada no sol.', gato_vidro: 'O gato veio pelo calor do vidro.', pronto: 'Pronto',
    algodao: 'Algodão', espatula: 'Espátula', pincel: 'Pincel', verniz: 'Verniz', d_algodao: 'Esfregue a sujeira', d_espatula: 'Raspe a cera que brilha', d_pincel: 'Pinte as falhas que brilham', d_verniz: 'Passe o verniz: a cor volta',
    a_porto: 'Tinha uma raposa no cais', a_serra: 'Tinha um balão no céu',
    por: 'Pôr', racao: 'Ração', plantas: 'Plantas', d_por: 'Toque num saquinho para soltar os peixes', d_racao: 'Toque na água para alimentar. Arraste para chamar os peixes.',
    neon: 'Tetra', guppy: 'Guppy', kinguio: 'Kinguio', betta: 'Betta', acara: 'Bandeira', disco: 'Disco',
    chuva: 'Chuva', fogo: 'Lareira', trem: 'Trem', passaros: 'Jardim', agua: 'Aquário', musica: 'Vitrola', virar: 'Virar', parar: 'Parar', min: '{n} min', d_mesa: 'Toque na lareira', d_mesa2: 'Agora a vitrola', d_ampulheta: 'Toque na ampulheta para marcar um tempo', acabou: 'Acabou o tempo', misturar: 'Volumes',
    terra: 'Terra', musgo: 'Musgo', planta: 'Mudas', borrifar: 'Água', d_pedra: 'Arraste as pedras para o jarro', d_terra: 'Arraste a terra para o jarro', d_musgo: 'Arraste o musgo para o jarro', d_mudas: 'Arraste três mudas para o jarro', d_borrifar: 'Toque no vidro para molhar', sede: 'Está seco. Molhe um pouco.', fechado: 'Agora é só esperar. Ele cresce sozinho.',
    pegar: 'Descer', d_grua: 'Arraste para mirar', fichas1: '1 ficha', fichas: '{n} fichas', semFichas: 'Acabaram as fichas de hoje. Amanhã tem mais 3.', ganhou: 'Foi para a estante', escapou: 'Escorregou', nada: 'Veio vazia',
    fimTitulo: 'A casa está pronta', fim: 'Cinco cômodos abertos e um gato. Os peixes e as plantas continuam vivos: volte para cuidar deles.',
  },
  en: {
    cozinha: 'Kitchen', farol: 'Bedroom', livraria: 'Living room', sotao: 'Study', estufa: 'Garden room', oficina: 'Workshop',
    pano: 'Cloth', vidro: 'Squeegee', chao: 'Brush', teias: 'Duster', tapete: 'Vacuum', regar: 'Watering can', podar: 'Shears', replantar: 'Trowel',
    s_pano: 'Walls and furniture', s_vidro: 'Windows', s_chao: 'Floor', s_teias: 'Cobwebs', s_tapete: 'Rug', s_carpete: 'Carpet', falta: 'The glowing bits are left', etapa: '{n} of {t}', agora: 'Now: {s}', a_pano: 'Now the walls and furniture', a_vidro: 'Now the windows', a_chao: 'Now the floor', a_teias: 'Now the cobwebs', a_tapete: 'Now vacuum the rug', a_carpete: 'Now vacuum the carpet', camToque: 'Use two fingers to zoom and turn the room', camMouse: 'Mouse wheel zooms. Right button turns.', centro: 'See the whole room', caixa: 'Tap the box', faltam: '{n} things to place', falta1: '1 thing to place', arraste: 'Drag it into the room', girar: 'Turn', guardar: 'Put away', assim: 'Leave it like this', pronto100: 'Clean',
    q_mesa: 'Tuck the chairs in at the table', q_ler: 'Lamp and books close to the pillow', q_sol: 'The cat wants the cushion in the sun', q_dois: 'Cactus in the sun, armchair by the books', q_ok: 'That looks right', q_vasos: 'Put both geraniums on the window sill', q_cuidar: 'Look after the plants', c_sede: 'Thirsty: hold the watering can over it', c_folhas: 'Dry leaves: tap each one', c_vaso: 'Pot too small: hold the trowel over it', c_ok: 'All looked after. They grow with time.', peixesFome: 'Hungry', plantasSede: 'Need care', filhote: 'A baby fish was born', diaNovo: 'Once in a while, fish and plants ask for care. No hurry.', centroA: 'How to move the camera',
    emObras: 'Still shut', sem3dT: 'The house did not open', sem3d: 'This browser has no 3D graphics right now. Reload the page or try another browser.', tentar: 'Try again', efeitos: 'Effects', musicaB: 'Music',
    f_cozinha: 'Clean the kitchen', f_quarto: 'Open the bedroom', f_sala: 'Scrub the living room', f_quadro1: 'Restore the bedroom picture', f_jardim: 'Open the garden room', f_pote: 'Plant the garden in a jar', f_escritorio: 'Go up to the study', f_mesa: 'Sit at the desk', f_aquario: 'Set up the fish tank', f_quadro2: 'Restore the living room picture', f_quadro3: 'Restore the study picture', f_quadro4: 'A picture for the garden room', f_quadro5: 'One more for the bedroom', f_quadro6: 'One more for the living room', f_quadro7: 'The last picture',
    comeco: 'Nobody has lived here for years. Start with the kitchen.', voltarCasa: 'Back to the house', ficar: 'Stay a while', sairFicar: 'Tap to come back',
    ajustes: 'Settings', som: 'Sound', ligado: 'On', desligado: 'Off', idioma: 'Language', versao: 'Version 6', apagar: 'Start over', certeza: 'Tap again to erase everything', fechar: 'Close', voltar: 'Back', bastidores: 'Bastidores', pendurar: 'Hang it on the wall', mudarLugar: 'Move it', ondePor: 'Tap where the picture goes', gato_comida: 'The cat stays in the kitchen: its bowl is full.', gato_sol: 'The cat picked the cushion in the sun.', gato_vidro: 'The cat came for the warm glass.', pronto: 'Done',
    algodao: 'Cotton', espatula: 'Knife', pincel: 'Brush', verniz: 'Varnish', d_algodao: 'Rub off the dirt', d_espatula: 'Scrape the glowing wax', d_pincel: 'Paint the glowing spots', d_verniz: 'Brush on varnish: colour comes back',
    a_porto: 'There was a fox on the quay', a_serra: 'There was a balloon up there',
    por: 'Add', racao: 'Food', plantas: 'Plants', d_por: 'Tap a bag to let the fish out', d_racao: 'Tap the water to feed. Drag to lead the fish.',
    neon: 'Tetra', guppy: 'Guppy', kinguio: 'Goldfish', betta: 'Betta', acara: 'Angelfish', disco: 'Discus',
    chuva: 'Rain', fogo: 'Fireplace', trem: 'Train', passaros: 'Garden', agua: 'Fish tank', musica: 'Records', virar: 'Turn it', parar: 'Stop', min: '{n} min', d_mesa: 'Tap the stove', d_mesa2: 'Now the record player', d_ampulheta: 'Tap the hourglass to set a time', acabou: 'Time is up', misturar: 'Volumes',
    terra: 'Soil', musgo: 'Moss', planta: 'Plants', borrifar: 'Water', d_pedra: 'Drag the pebbles into the jar', d_terra: 'Drag soil into the jar', d_musgo: 'Drag the moss into the jar', d_mudas: 'Drag three plants into the jar', d_borrifar: 'Tap the glass to water it', sede: 'It is dry. Give it some water.', fechado: 'Now leave it alone. It grows by itself.',
    pegar: 'Drop', d_grua: 'Drag to aim', fichas1: '1 token', fichas: '{n} tokens', semFichas: 'No tokens left today. You get 3 more tomorrow.', ganhou: 'It is on the shelf now', escapou: 'It slipped', nada: 'Nothing this time',
    fimTitulo: 'The house is ready', fim: 'Five rooms open and one cat. The fish and the plants stay alive: come back to look after them.',
  },
};
if (typeof module !== 'undefined') module.exports = { OBJ, COMODOS, FASES, FASES3, PEITORIL, OBRAS, TEXTOS, FERR };
