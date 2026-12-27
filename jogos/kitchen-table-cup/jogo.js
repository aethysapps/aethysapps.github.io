// A partida na tela: gesto, vez, copa, menus.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), M = Motor, R = Regras, F = Fases, ls = Comum.ls, lim = M.lim, hip = M.hip, t = Comum.t;
  Comum.usarTextos({
    pt: { sair: 'Voltar', efeito: 'Efeito: de que lado o elástico puxa', cava: 'Cavadinha', pular: 'Pular', copa: 'Copa', copaN: 'Copa {n}', L_botao: 'Liga do Botão', L_prego: 'Liga do Prego', L_penalti: 'Liga do Pênalti', S_botao: 'Mata-mata em três jogos', S_prego: 'Cinco jogos, valem pontos', S_penalti: 'Uma escada de cobranças', tempN: 'Temporada {n}', subidaN: 'Subida {n}', treino: 'Treino', treinoTx: 'O que cada treino ensina. Os com visto você já fez.', bolas: 'Bolinhas', bolasTx: 'A bolinha vale para os dois lados.', caixas: 'Caixinhas', caixasTx: 'É ela que defende o seu gol.', venca: 'Ganhe de {n} na liga', forma: 'Formação', f_aberta: 'Aberta', f_fechada: 'Fechada', fx_aberta: 'Dois nas pontas, bons para receber o passe', fx_fechada: 'Todos no meio, na frente do seu gol', regraPrego: 'Vitória vale 3 pontos. Quem somar mais em 5 jogos leva o martelo.', regraPenal: 'Ganhou, sobe um degrau. Perdeu, tenta o mesmo de novo.', revTemp: 'Revanche (1 por temporada)', jogos: 'Jogos', pontos: 'Pontos', maisPontos: 'Mais 3 pontos', zeroPontos: '3 pontos para {n}', decisao: 'Decisão nos pênaltis', decisaoTx: 'Você e {n} terminaram com os mesmos pontos', lugar: 'Você terminou em {n}º lugar', temporadaNova: 'Jogar a temporada de novo', proxTemp: 'Próxima temporada', proxSubida: 'Próxima subida', martelo: 'O martelo de ouro é seu!', caixaOuro: 'A caixinha de ouro é sua!', sobe: 'Subiu um degrau', fica: 'Continua no mesmo degrau', verEscada: 'Ver a escada', degrauN: 'Degrau {n} de 5', rodadaN: 'Jogo {n} de 5', saidaTx: 'Na saída a bola sai reta. Efeito e cavadinha voltam no 2º toque', saidaP: 'Na saída a bolinha sai reta. Efeito e pulinho voltam na próxima vez', pipsTx: 'Cada botão aceso é um toque que você ainda tem', efTx: 'Efeito: arraste a bolinha amarela e a bola faz curva', cavaTx: 'Cavadinha ligada: a bola passa por cima', puloTx: 'Pulinho ligado: a bolinha passa por cima dos pregos', retaTx: 'Desligado: a bola vai pelo chão', tombaTx: 'Correndo, a caixinha tomba e fica baixa', defTx: 'Agora você defende. Arraste a caixinha', baterTx: 'Ele segue a sua mira. Vire na última hora', doisPen: 'Um puxa o botão, o outro arrasta a caixinha', umToque: 'Um toque para cada um, com a mesma bolinha', dica: 'Escolha o prego', credito: 'Trechos adaptados de Kevin MacLeod (incompetech.com)', rapido: 'Jogo rápido', dois: 'Dois jogadores', time: 'Meu time', ajustes: 'Ajustes', voce: 'Você', azul: 'Azul', vermelho: 'Vermelho', fraco: 'Fraco', forte: 'Forte', cancela: 'Solte para cancelar', sozinho: 'mexe sozinho', gol: 'Gol!', dele: 'Gol {n}', contra: 'Gol contra', falta: 'Falta. A bola é sua', faltaDele: 'Falta sua', faltaD: 'Falta. Bola do {n}', penalti: 'Pênalti para você', penaltiDele: 'Pênalti contra você', penaltiD: 'Pênalti para o {n}', meta: 'O goleiro repõe', boa: 'Boa!', denovo: 'Tentar de novo', faltou: 'Bateu no rival antes da bola', acabou: 'Acabaram os toques', curta: 'Faltou força', longa: 'Passou do círculo', lado: 'Foi para o lado', defendeu: 'Defendeu!', pegou: 'Ele pegou', fora: 'Fora', errouBola: 'Não tocou na bola', vezDe: 'Vez do {n}', ganhou: 'Você ganhou', perdeu: 'Não foi desta vez', ganhouD: '{n} ganhou', revanche: 'Revanche', outra: 'Jogar de novo', tabela: 'Ver a tabela', menu: 'Voltar ao começo', campeao: 'A taça é sua!', proxCopa: 'Próxima copa', jogar: 'Jogar', q0: 'Quartas', q1: 'Semifinal', q2: 'Final', contraN: 'contra {n}', desafio: 'Desafio', som: 'Efeitos', musica: 'Música', previsao: 'Mostrar onde a bola para', pNova: 'Só em mesa nova', pSempre: 'Sempre', idioma: 'Idioma', versao: 'Versão 0.1.0', ligado: 'Ligado', mudo: 'Mudo', apagar: 'Começar do zero', certeza: 'Apagar mesmo?', timeTx: 'Toque numa vaga e escolha o botão. O número 10 dá a saída.', mesa: 'Mesa', rival: 'Rival', pregue: 'Toque no seu lado da tábua para pregar', pregue2: 'Pregue mais um', aquiNao: 'Pregue na metade de baixo', quase: 'Últimos 6 toques', empate: 'Empate! Vai para os pênaltis', novaMesa: 'Mesa nova: a bolinha tracejada mostra onde a sua para' },
    en: { sair: 'Back', efeito: 'Spin: which side the band pulls', cava: 'Chip shot', pular: 'Skip', copa: 'Cup', copaN: 'Cup {n}', L_botao: 'Button League', L_prego: 'Nail League', L_penalti: 'Penalty League', S_botao: 'A three-match knockout', S_prego: 'Five matches, played for points', S_penalti: 'A ladder of shoot-outs', tempN: 'Season {n}', subidaN: 'Climb {n}', treino: 'Practice', treinoTx: 'What each drill teaches. Ticked ones are done.', bolas: 'Marbles', bolasTx: 'Both sides play with the same marble.', caixas: 'Boxes', caixasTx: 'It guards your goal.', venca: 'Beat {n} in the league', forma: 'Formation', f_aberta: 'Wide', f_fechada: 'Tight', fx_aberta: 'Two on the wings, ready for the pass', fx_fechada: 'Everyone in the middle, guarding your goal', regraPrego: 'A win is worth 3 points. Most points after 5 matches takes the hammer.', regraPenal: 'Win and climb a step. Lose and try the same one again.', revTemp: 'Rematch (1 per season)', jogos: 'Played', pontos: 'Points', maisPontos: '3 more points', zeroPontos: '3 points for {n}', decisao: 'Penalty decider', decisaoTx: 'You and {n} finished level on points', lugar: 'You finished number {n}', temporadaNova: 'Play the season again', proxTemp: 'Next season', proxSubida: 'Next climb', martelo: 'The golden hammer is yours!', caixaOuro: 'The golden box is yours!', sobe: 'Up one step', fica: 'Still on the same step', verEscada: 'See the ladder', degrauN: 'Step {n} of 5', rodadaN: 'Match {n} of 5', saidaTx: 'The kick-off goes straight. Spin and chip are back on flick 2', saidaP: 'The first flick goes straight. Spin and hop are back next turn', pipsTx: 'Each lit button is a flick you still have', efTx: 'Spin: drag the yellow dot and the ball curves', cavaTx: 'Chip on: the ball flies over', puloTx: 'Hop on: the marble flies over the nails', retaTx: 'Off: the ball stays on the ground', tombaTx: 'When it runs, the box tips over and gets low', defTx: 'Now you defend. Drag the matchbox', baterTx: 'He follows your aim. Switch at the last moment', doisPen: 'One pulls the button, the other drags the box', umToque: 'One flick each, same marble', dica: 'Pick a nail', credito: 'Edited excerpts by Kevin MacLeod (incompetech.com)', rapido: 'Quick match', dois: 'Two players', time: 'My team', ajustes: 'Settings', voce: 'You', azul: 'Blue', vermelho: 'Red', fraco: 'Soft', forte: 'Hard', cancela: 'Let go to cancel', sozinho: 'moves on his own', gol: 'Goal!', dele: '{n} scores', contra: 'Own goal', falta: 'Foul. Your ball', faltaDele: 'Your foul', faltaD: "Foul. {n}'s ball", penalti: 'Penalty to you', penaltiDele: 'Penalty against you', penaltiD: 'Penalty to {n}', meta: 'Goal kick', boa: 'Nice!', denovo: 'Try again', faltou: 'You hit the rival before the ball', acabou: 'Out of flicks', curta: 'Too soft', longa: 'Too hard', lado: 'Off to the side', defendeu: 'Saved!', pegou: 'He got it', fora: 'Wide', errouBola: 'Missed the ball', vezDe: "{n}'s turn", ganhou: 'You won', perdeu: 'Not this time', ganhouD: '{n} won', revanche: 'Rematch', outra: 'Play again', tabela: 'See the bracket', menu: 'Back to start', campeao: 'The cup is yours!', proxCopa: 'Next cup', jogar: 'Play', q0: 'Quarter-final', q1: 'Semi-final', q2: 'Final', contraN: 'against {n}', desafio: 'Challenge', som: 'Effects', musica: 'Music', previsao: 'Show where the ball stops', pNova: 'Only on a new table', pSempre: 'Always', idioma: 'Language', versao: 'Version 0.1.0', ligado: 'On', mudo: 'Muted', apagar: 'Start over', certeza: 'Really erase it?', timeTx: 'Tap a spot, then pick a button. Number 10 kicks off.', mesa: 'Table', rival: 'Rival', pregue: 'Tap your side of the board to hammer a nail', pregue2: 'Hammer one more', aquiNao: 'Nail it in the bottom half', quase: 'Last 6 flicks', empate: 'A draw! Penalties decide it', novaMesa: 'New table: the dashed ball shows where yours will stop' },
  }, 'ktc.idioma');
  const pt = () => Comum.idioma === 'pt', txt = (o) => (pt() ? o.pt : o.en), nome = (rv) => txt(rv)[0].split(' ').pop();
  const EU = { c1: '#2458b8', c2: '#fff6e2', num: '#ffffff' }, OUTRO = { c1: '#c8321f', c2: '#fff6e2', num: '#ffffff' };
  // ---------- progresso
  const NOVO = () => ({ v: 4, copa: 0, passo: 0, placares: [], tacas: 0, meus: ['plastico'], time: Array(5).fill('plastico'), forma: 'aberta', sabe: {}, feitas: {}, ditas: {}, vistas: {}, prever: 'nova',
    prego: { temp: 0, res: [], tacas: 0, bola: 'gude', bolas: ['gude'], kit: ['prego'] }, pen: { volta: 0, degrau: 0, tacas: 0, caixa: 'comum', caixas: ['comum'] } });
  const lido = ls.ler('ktc3.jogo', null), S = Object.assign(NOVO(), lido || {}), salvar = () => ls.gravar('ktc3.jogo', S);
  if (lido && lido.v !== 4) { // veio da versão 3: a copa continua na mesma fase; o que já se aprendeu conta como treino feito
    S.v = 4; S.copa = Math.max(0, S.copa | 0); if (!Array.isArray(S.placares)) S.placares = []; const c = F.copa(S.copa), rod = Math.min(2, S.placares.length); S.passo = c.passos.findIndex((p) => p.rodada === rod); for (const k in F.DESAFIOS) if (S.sabe?.[F.DESAFIOS[k].ensina]) S.feitas[k] = 1; salvar();
  }
  if (!R.FORM[S.forma]) S.forma = 'aberta';
  if (!Array.isArray(S.time) || S.time.length !== 5) S.time = Array(5).fill('plastico'); if (!Array.isArray(S.meus)) S.meus = ['plastico'];
  S.time = S.time.map((m) => (M.DISCOS.includes(m) ? m : 'plastico')); S.meus = S.meus.filter((m) => M.DISCOS.includes(m));
  const copaAgora = () => { const c = F.copa(S.copa); if (!(S.passo >= 0 && S.passo < c.passos.length)) { S.passo = 0; S.placares = []; } return c; };
  const rodadaDe = (c, passo) => c.passos.slice(0, passo).filter((p) => p.tipo === 'jogo').length;
  const meuTime = (n) => S.time.slice(5 - n), capitao = () => S.time[4];

  let E = null, w = null, acc = 0, ultimo = 0, relogio = 0, mira = null, ef = 0, cava = false, pedido = false, sujo = 2, espera = [], socorros = 0, pregoSel = 'prego', ondeEstou = 'botao';
  const depois = (s, f, pula) => espera.push({ s, f, e: E, pula });
  Tela.iniciar($('#mesa')); Tela.aoMudar = () => { sujo = 3; acordar(); };
  const folga = () => Tela.folga(innerHeight >= 740 ? 118 : 168, innerHeight >= 740 ? 96 : 14); // a mesma para tudo: treino e jogo têm o mesmo tamanho de mesa
  Tela.aoMedir = () => {}; folga(); addEventListener('resize', () => { folga(); if (w) Tela.enquadrar(Tela.vista, true); sujo = 4; acordar(); });

  // ---------- começar
  function limparTela() { $('#capa').hidden = true; $('#parede').hidden = true; fechar(); }
  /** o: {f, rv, nivel, liga, modo: 'liga' | 'treino' | 'rapido', passo, rapido, dois} */
  function comecar(o) { limparTela(); E = { cena: 0, tentou: 0, dois: false, liga: F.RIVAIS.includes(o.rv) ? (o.f.tipo === 'penalti' ? 'penalti' : o.f.tipo === 'prego' || o.f.prego ? 'prego' : 'botao') : o.rv.liga, modo: o.rapido ? 'rapido' : 'treino', ...o, tipo: o.f.tipo }; ondeEstou = E.liga; Som.musica(0.22); preparar(); }
  function passo(i) { // o passo i da copa
    const c = copaAgora(), p = c.passos[i]; S.passo = i; salvar();
    if (p.tipo === 'desafio') return licao(p.id, { modo: 'liga', liga: 'botao', passo: i });
    const rv = F.RIVAIS[p.rival]; cartao(rv, t('q' + p.rodada), () => comecar({ f: jogoBotao(p.n, p.alvo, S.sabe), rv, nivel: p.nivel, passo: i, rodada: p.rodada, modo: 'liga', liga: 'botao' }));
  }
  const vazio = { pt: [''], en: [''] }, jogoBotao = (n, alvo, sabe) => ({ tipo: 'jogo', n, alvo, faltas: !!sabe.falta, efeito: !!sabe.efeito, cava: !!sabe.cava, desempate: true, ...vazio });
  const TUDO = { falta: 1, efeito: 1, cava: 1, pcurva: 1, pulo: 1, kcurva: 1, kcava: 1 };
  const jogoPrego = (rv, sabe, pregar) => ({ tipo: 'prego', tabua: rv.tabua, tipos: rv.tipos, sup: rv.sup, alvo: 2, pregar, efeito: !!sabe.pcurva, cava: !!sabe.pulo, ...vazio });
  const jogoPenal = (rv, sabe, total) => ({ tipo: 'penalti', total: total || rv.gols || 3, efeito: !!(sabe.kcurva || sabe.efeito), cava: !!(sabe.kcava || sabe.cava), ...vazio });
  function licao(id, o = {}) { const f = F.DESAFIOS[id]; comecar({ f, rv: F.RIVAIS[f.rival], nivel: f.nivel || 1, liga: ligaDe(id), modo: 'treino', ...o }); }
  const TREINOS = { botao: ['chute', 'mini', 'feltro', 'falta', 'poca', 'efeito', 'cavadinha', 'rejunte'], prego: ['moeda', 'prego1', 'curvinha', 'prego2', 'pulinho', 'mola'], penalti: ['cobrar', 'defender', 'kcurva', 'kcava', 'penaltis'] }, ligaDe = (id) => Object.keys(TREINOS).find((l) => TREINOS[l].includes(id));
  /** o que vem agora na liga do prego ou do pênalti */
  const temporada = () => F.temporada(S.prego.temp);
  function proximo(liga) {
    if (liga === 'prego') { const T = temporada(), rod = S.prego.res.length; if (rod >= 5) { const f = F.fimTemporada(T, S.prego.res); return f.tipo === 'decisao' ? { tipo: 'decisao', rival: f.rival, nivel: T.nivel[4] } : f; } const id = F.ANTES_PREGO[rod].find((x) => !S.feitas[x]); return id ? { tipo: 'desafio', id } : { tipo: 'jogo', rival: T.ordem[rod], nivel: T.nivel[rod], rod }; }
    const d = S.pen.degrau, id = F.ANTES_PENAL[d].find((x) => !S.feitas[x]); return id ? { tipo: 'desafio', id } : { tipo: 'jogo', rival: d, nivel: Math.min(7, F.PENAL[d].nivel + Math.min(2, S.pen.volta)), rod: d };
  }
  function jogarLiga(liga) {
    if (liga === 'botao') return passo(S.passo); const p = proximo(liga); if (p.tipo === 'desafio') return licao(p.id, { modo: 'liga', liga }); const rv = F.POR_LIGA[liga][p.rival], o = { rv, nivel: p.nivel, modo: 'liga', liga, rod: p.rod };
    if (p.tipo === 'decisao') return cartao(rv, t('decisao'), () => comecar({ ...o, f: jogoPenal(rv, S.sabe, 3), decisao: true }), t('decisaoTx', { n: txt(rv)[0] }));
    if (p.tipo !== 'jogo') return parede(liga); cartao(rv, t(liga === 'prego' ? 'rodadaN' : 'degrauN', { n: p.rod + 1 }), () => comecar({ ...o, f: liga === 'prego' ? jogoPrego(rv, S.sabe, p.rod > 2 || S.prego.temp ? 1 : 0) : jogoPenal(rv, S.sabe) }));
  }
  function rapido(o) {
    const liga = o.liga || 'botao', V = F.POR_LIGA[liga], rv = { ...V[o.rival] }, me = V[o.mesa]; for (const k of ['sup', 'borda', 'pregos', 'luz', 'fundo', 'tabua', 'tipos', 'sala']) rv[k] = me[k]; if (!me.sala) rv.sala = me.id; rv.id = me.id; rv.foto = V[o.rival].id;
    const f = liga === 'botao' ? jogoBotao(4, 2, TUDO) : liga === 'prego' ? jogoPrego(rv, TUDO, o.dois ? 0 : 1) : jogoPenal(rv, TUDO, o.dois ? 5 : rv.gols); comecar({ f, rv: o.dois ? { ...rv, ...OUTRO, jeito: undefined } : rv, nivel: rv.nivel, rapido: { ...o, liga }, liga, modo: 'rapido', dois: !!o.dois });
  }
  const cores = () => [EU, E.rv], nomeR = () => (E.dois ? t('vermelho') : nome(E.rv));
  function preparar() {
    const { f, rv } = E, nv = IA.NIVEIS[E.nivel || 1], meuGol = { vmax: 46, reacao: 0.3, erro: 0, ronda: 5 }; espera = []; mira = null; dedo = null; maoGol = null; ef = 0; cava = !!f.id && !!f.cava; E.avisou = E.quase = false; E.pal = null; let P = null;
    if (f.tipo === 'licao') { w = F.montarCena(f, E.cena, M, { bolinha: S.prego.bola }); E.toques = f.cenas[E.cena].toques || 3; E.usados = 0; w.tocou = []; }
    else if (f.tipo === 'jogo') P = F.partida(R, rv, { times: [E.dois ? Array(f.n).fill('plastico') : meuTime(f.n), Array(f.n).fill('plastico').map((m, i) => (!E.dois && E.nivel > 2 && i === f.n - 1 ? rv.peca : m))], alvo: f.alvo, faltas: f.faltas, desempate: f.desempate, gol: [meuGol, E.dois ? meuGol : nv.gol], comeca: 0, forma: [S.forma, E.dois ? S.forma : rv.forma] });
    else if (f.tipo === 'prego') P = R.prego({ sup: f.sup, tabua: f.tabua, tipos: f.tipos, alvo: f.alvo, moeda: S.prego.bola, efeito: E.nivel > 3 });
    else { P = R.penalti({ sup: rv.sup === 'tabua' ? 'mogno' : rv.sup, total: f.total, so: f.so, precisa: f.precisa, mats: [E.dois ? 'plastico' : capitao(), E.dois ? 'plastico' : rv.peca || 'plastico'], gol: [{ ...F.CAIXAS[E.dois ? 'comum' : S.pen.caixa] }, E.dois ? { ...F.CAIXAS.comum } : {}] }); if (f.so) { P.vez = f.so; R.armar(P); } }
    E.P = P; if (P) w = P.w; w.ev = []; if (f.tipo === 'penalti') w.borda = rv.borda === 'elastico' ? 'livro' : rv.borda;
    E.caixa = E.dois ? 'comum' : S.pen.caixa; Tela.montar(w, rv, { times: cores(), caixa: E.caixa }); Som.chao(w.sup, w.borda); hud(); botoes();
    const cen = f.tipo === 'licao' ? f.cenas[E.cena] : null; Tela.alvo(cen?.alvo || null); Tela.enquadrar(f.tipo === 'penalti' ? (P.vez ? 'defende' : 'cobra') : 'mesa', !E.montou); E.montou = true;
    frase(cen ? (pt() ? cen.pt : cen.en) || txt(f)[0] : txt(f)[0]); guardarAnt(); acc = 0; if (f.tipo === 'jogo') Som.um('inicio', 0.4);
    if (f.pregar && !E.pregou) { E.estado = 'pregar'; E.faltam = f.pregar; Tela.pecas.d[0].visible = false; pregoSel = S.prego.kit[S.prego.kit.length - 1]; kit(); frase(t('pregue', { n: E.faltam })); } else { kit(); vezDe(); }
    acordar();
  }
  const preve = () => E.tipo === 'licao' || E.tipo === 'jogo' && (S.prever === 'sempre' || (S.vistas[w.sup] || 0) < 4);
  function vezDe() { // decide quem joga agora
    const P = E.P, eu = !P || E.dois || P.vez === 0; mira = null; Tela.mira(null); Tela.soltaElastico(); E.pen = null;
    if (E.tipo === 'penalti') return vezPenalti(); for (const g of w.gols) if (g) g.mao = false;
    E.estado = eu ? 'mira' : 'ia'; E.pensa = 0; E.puxa = 0; E.gen = null; E.jog = null; hud(); botoes();
    if (eu) {
      let k = 0; if (w.bola) { const tm = P ? P.vez : 0; let mb = 1e9; w.discos.forEach((d, i) => { if (d.time !== tm) return; const atras = (d.y - w.bola.y) * (tm ? -1 : 1), q = hip(d.x - w.bola.x, d.y - w.bola.y) + (atras < 0 ? 40 : 0); if (q < mb) { mb = q; k = i; } }); }
      E.sug = k; Tela.vez(k); mao(); if (E.tipo === 'jogo' && P.lances === 0 && preve() && S.prever !== 'sempre' && !E.dois && !(S.vistas[w.sup] > 0)) frase(t('novaMesa')); else if (E.tipo === 'prego' && !E.f.id && umaVez('umToque')) frase(t('umToque')); else if (P?.saindo && (E.f.efeito || E.f.cava)) { const q = E.tipo === 'prego' ? 'saidaP' : 'saidaTx'; if (umaVez(q)) frase(t(q)); }
    } else { Tela.vez(null); E.gen = E.tipo === 'prego' ? IA.prego(P, E.nivel) : IA.botao(P, E.nivel); }
  }
  /** cada explicação aparece sozinha uma vez só; depois, tocando na coisa */
  const umaVez = (k) => { if (S.ditas[k]) return false; S.ditas[k] = 1; salvar(); return true; };
  function vezPenalti() {
    const P = E.P; w = P.w; w.ev = []; w.borda = E.rv.borda === 'elastico' ? 'livro' : E.rv.borda; if (P.lances || E.batidas) { Tela.montar(w, E.rv, { times: cores(), caixa: E.caixa }); guardarAnt(); }
    const eu = P.vez === 0 || E.dois, g = w.gols.find(Boolean); E.ang = P.vez ? Math.PI / 2 : -Math.PI / 2; Tela.enquadrar(P.vez ? 'defende' : 'cobra'); g.mao = true; g.alvo = 50; E.vmax = g.vmax; E.estado = eu ? 'mira' : 'cobraIA'; E.sug = 0; E.lento = 50; hud(); botoes(); Tela.vez(eu ? 0 : null);
    if (eu) { if (P.vez === 0 && !E.dois) g.vmax = 20; mao(); if (E.dois) { if (!E.batidas) frase(t('doisPen')); } else if (!E.f.id && umaVez('baterTx')) frase(t('baterTx')); } else { E.pen = { ...IA.cobrar(E.nivel, Math.random, E.rv.jeito), k: 0, t: -0.5 }; if (!S.ditas.defTx || !E.batidas && E.f.id) mao(true); if (!E.f.id) { if (umaVez('defTx')) frase(t('defTx')); else if (S.caixaCaiu && umaVez('tombaTx')) frase(t('tombaTx')); } } E.batidas = (E.batidas || 0) + 1;
  }

  // ---------- soltar
  function soltar(j) {
    const P = E.P, d = w.discos[j.i]; E.estado = 'rola'; E.lento = 0; Tela.mira(null); Tela.vez(null); Tela.soltaElastico(); forca(null); frase(''); $('#mao').hidden = true; if (P) w.tocou = [];
    if (E.tipo === 'penalti') { const g = w.gols.find(Boolean); P.lances++; w.defesa = null; w.gol = null; g.vmax = E.vmax; if (P.vez === 0 && !E.dois) R.saltar(P, j, E.nivel); M.lancar(w, d, j.ang, j.f, j.ef || 0, !!j.cava); }
    else if (P) { if (E.tipo === 'jogo' && P.vez === 0 && !E.dois) { S.vistas[w.sup] = (S.vistas[w.sup] || 0) + 1; salvar(); } R.jogar(P, j); } else { E.usados++; w.tocou = []; w.defesa = null; M.lancar(w, d, j.ang, j.f, j.ef || 0, !!j.cava); }
    Som.sai(j.f, d.x, w.moeda); if (!P || P.vez === 0 || E.dois) Comum.vibrar(10 + j.f * 16, 60 + j.f * 160); acc = Math.max(acc, M.DT * 2); hud(); acordar();
  }

  // ---------- quando tudo para
  function parou() {
    const { f, P } = E; if (f.tipo === 'licao') return parouLicao(); E.estado = 'espera';
    if (f.tipo === 'penalti') {
      const r = R.assentarPenalti(P), meu = r.t === 0; hud(); if (r.tipo === 'gol') festa(r.t); else { aviso(r.trave ? t('fora') : t(meu && !E.dois ? 'pegou' : 'defendeu')); Som.um(!meu || E.dois ? 'acerto' : 'errou', 0.45); }
      return depois(r.tipo === 'gol' ? 1 : 0.8, () => { if (P.fim !== null) return acabou(P.fim); R.armar(P); vezDe(); }, true);
    }
    const v = P.vez, r = f.tipo === 'prego' ? R.assentarPrego(P) : R.assentar(P); hud();
    if (r.tipo === 'gol') { festa(r.t, r.contra); return depois(1, () => (P.fim !== null ? acabou(P.fim) : repor()), true); }
    if (P.fim !== null) { if (P.fim === 2) { aviso(t('empate')); return depois(1.6, desempatar, true); } return acabou(P.fim); }
    if (r.tipo === 'falta' || r.tipo === 'penalti') { Som.um('inicio', 0.4); aviso(E.dois ? t(r.tipo + 'D', { n: t(r.t ? 'vermelho' : 'azul').toLowerCase() }) : t(r.tipo + (r.t === 0 ? '' : 'Dele'))); return depois(1.1, repor, true); }
    if (r.tipo === 'meta' || r.tipo === 'centro') { aviso(t('meta')); return depois(0.8, repor, true); }
    if (r.tipo === 'segue') Som.nota(2 - P.toques + 1); else if (r.tipo === 'errou' && (v === 0 || E.dois)) aviso(t('errouBola'));
    else if (E.dois) aviso(t('vezDe', { n: t(P.vez ? 'vermelho' : 'azul').toLowerCase() }));
    if (P.limite && P.lances >= P.limite - 6 && !E.avisou) { E.avisou = true; aviso(t('quase')); }
    vezDe();
  }
  /** empate: três pênaltis para cada lado, em qualquer liga */
  function desempatar() { E.empate = E.P.placar.slice(); E.batidas = 0; E.f = { ...jogoPenal(E.rv, E.modo === 'rapido' ? TUDO : S.sabe, 3), pt: ['Três cobranças para cada lado'], en: ['Three kicks each'] }; E.tipo = 'penalti'; E.montou = false; preparar(); }
  function repor() { const de = w.discos.map((d) => [d.x, d.y]); R.arrumar(E.P); w.gol = null; E.anda = { t: 0, de }; guardarAnt(); E.estado = 'anda'; }
  function fimAnda() { w.discos.forEach((d, i) => { Tela.pecas.d[i].userData.h = 0; d.vis = null; }); guardarAnt(); Som.um('pousa', 0.3); vezDe(); }
  function parouLicao() {
    const { f } = E, c = f.cenas[E.cena], b = w.bola, falta = f.falta && w.primeiro === 1, ok = !falta && (c.meta === 'alvo' ? F.noAlvo(M, w, c.alvo) : w.gol === 0);
    hud(); E.estado = 'espera';
    if (ok) { if (w.gol === 0) festa(0); else { aviso(t('boa')); Som.um('acerto', 0.5); confete(); } return depois(1, () => { if (++E.cena < f.cenas.length) { E.tentou = 0; preparar(); } else cumprido(); }, true); }
    let msg = ''; if (falta) msg = t('faltou'); else if (c.meta === 'alvo') { const [ax, ay] = c.alvo, [bx, by] = c.b, l = hip(ax - bx, ay - by), k = ((b.x - bx) * (ax - bx) + (b.y - by) * (ay - by)) / l; msg = w.gol !== null || k > l + c.alvo[2] * 0.7 ? t('longa') : k < l - c.alvo[2] * 0.7 ? t('curta') : t('lado'); }
    if (w.gol === null && !falta && E.usados < E.toques) { if (msg) aviso(msg); else if (w.tocou.length) Som.nota(E.usados); M.frear(w); return vezDe(); }
    E.tentou++; aviso(msg || t('acabou')); Som.um('errou', 0.4); depois(1.1, preparar, true);
  }
  function festa(lado, contra) {
    const meu = lado === 0 || E.dois; aviso(contra ? t('contra') : meu ? t('gol') : t('dele', { n: (pt() ? 'de ' : '') + nomeR() }), 'gol' + (meu ? '' : ' dele')); Som.um(meu ? 'gol' : 'gol_dele', meu ? 0.75 : 0.5); if (meu) confete(lado); Tela.tremer(meu ? 0.5 : 0.2); Comum.vibrar(meu ? 45 : 20, 160); $('#gols').querySelector('.n' + lado)?.classList.add('bate');
  }
  let tConf = 0; function confete(lado = 0) { if (Comum.calmo()) return; const c = $('#confete'), v = [lado ? E.rv.c1 : EU.c1, '#f4b52e', '#fff6e2']; c.innerHTML = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283 + Math.random() * 0.3, d = 90 + Math.random() * 80; return `<i style="background:${v[i % 3]};--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * 0.8 + 30).toFixed(0)}px"></i>`; }).join(''); clearTimeout(tConf); tConf = setTimeout(() => { c.innerHTML = ''; }, 950); }

  // ---------- fim de partida ou de desafio
  function acabou(quem) {
    if (E.f.id) return quem === 0 ? cumprido() : perdi(); // treino com placar
    if (E.modo === 'rapido') return folhaRapida(quem); if (E.liga === 'prego') return fimPrego(quem); if (E.liga === 'penalti') return fimPenal(quem);
    if (quem !== 0) return perdi(); ganhei();
  }
  function cumprido() { const f = E.f, { modo, liga } = E; S.feitas[f.id] = 1; if (f.ensina) S.sabe[f.ensina] = 1; salvar(); if (modo !== 'liga') { parede(liga); return treino(liga); } if (liga === 'botao') return avancar(); jogarLiga(liga); }
  function avancar() { const c = copaAgora(); if (E.passo + 1 < c.passos.length) passo(E.passo + 1); else parede('botao'); }
  const placar = () => { const p = E.empate || E.P?.placar; return p ? p.slice() : [1, 0]; };
  const rosto = (rv) => (rv.brasao ? Flamula.html(rv) : `<img src="arte/${rv.foto || rv.id}.webp" alt="">`);
  const premioHtml = (m, tx) => `<div class="premio"><img src="${Tela.mini(m, EU, 7)}" alt=""><div><b>${txt(F.TRACOS[tx || m])[0]}</b>${txt(F.TRACOS[tx || m])[1]}</div></div>`;
  /** folha de fim de jogo de liga: rosto, fala, placar, linha extra, prêmio */
  function folhaFim({ venceu, extra, premio, botao, aoIr, topo = '', fala = true, revanche }) {
    const rv = E.rv, pl = placar(), d = E.empate ? E.P.placar : null; Tela.vez(null); E.estado = 'fim'; Som.um(venceu ? 'vitoria' : 'derrota', venceu ? 0.6 : 0.5);
    const p = papel(`${topo}<div class="rival">${rosto(rv)}<div>${venceu && fala ? `<p class="f">${txt(rv)[4]}</p>` : ''}<p class="n"><b>${t(venceu ? 'ganhou' : 'perdeu')}</b><br>${pl[0]} x ${pl[1]}${d ? ` (${d[0]} x ${d[1]})` : ''}</p></div></div>${extra ? `<p class="extra">${extra}</p>` : ''}${premio || ''}<button class="grande">${botao}</button>${revanche ? `<button class="leve">${t('revTemp')}</button>` : ''}`); p.querySelector('.grande').onclick = () => { Som.um('clique'); aoIr(); }; if (revanche) p.querySelector('.leve').onclick = () => { Som.um('clique'); revanche(); };
  }
  function ganhei() {
    const rv = E.rv, c = copaAgora(), pl = placar(); S.placares[E.rodada] = E.empate ? [pl[0] + 1, pl[1]] : pl; let novo = null; // no papel, o desempate conta um gol
    if (!S.meus.includes(rv.peca)) { novo = rv.peca; S.meus.push(novo); const k = [3, 2, 4, 1, 0].find((q) => S.time[q] === 'plastico'); S.time[k ?? 0] = novo; }
    const fim = E.passo + 1 >= c.passos.length; S.passo = E.passo + 1; if (fim) S.tacas++; salvar();
    folhaFim({ venceu: true, topo: fim ? '<img class="vitoria" src="arte/vitoria.webp" alt="">' : '', premio: novo ? premioHtml(novo) : '', botao: t('tabela'), aoIr: () => parede('botao', true, fim ? c : null) });
  }
  /** o rival entrega uma coisa na primeira vez que perde */
  function entrega(rv) { if (!rv.premio) return ''; const [o, q] = rv.premio, onde = { bola: S.prego.bolas, prego: S.prego.kit, caixa: S.pen.caixas }[o]; if (onde.includes(q)) return ''; onde.push(q); return premioHtml(o === 'caixa' ? 'cx-' + q : q, q); }
  function fimPrego(quem) {
    const G = S.prego, v = quem === 0; if (E.decisao) { const T = temporada(); if (v) { G.tacas++; G.temp++; } G.res = []; G.rev = null; salvar(); return folhaFim({ venceu: v, fala: false, topo: v ? trofeuGrande('prego') : '', extra: v ? '' : t('lugar', { n: 2 }), botao: t('tabela'), aoIr: () => parede('prego', v, v ? T : null) }); }
    const antes = G.res.slice(), tempo = G.temp, de = E, revanche = !v && G.rev !== G.temp ? () => { G.res = antes; G.temp = tempo; G.rev = tempo; salvar(); comecar({ f: jogoPrego(de.rv, S.sabe, antes.length > 2 || G.temp ? 1 : 0), rv: de.rv, nivel: de.nivel, modo: 'liga', liga: 'prego', rod: de.rod }); } : null; // uma revanche por temporada
    const pl = placar(); if (E.empate) pl[v ? 0 : 1]++; G.res.push(pl); const pr = v ? entrega(E.rv) : '', T = temporada(); let fim = null, topo = '', extra = t(v ? 'maisPontos' : 'zeroPontos', { n: nome(E.rv) });
    if (G.res.length >= 5) { fim = F.fimTemporada(T, G.res); if (fim.tipo === 'taca') { G.tacas++; topo = trofeuGrande('prego'); } else if (fim.tipo === 'lugar') extra += '. ' + t('lugar', { n: fim.lugar }); }
    const res = G.res.slice(); if (fim?.tipo === 'taca') { G.temp++; G.res = []; } else if (fim?.tipo === 'lugar') { G.res = []; G.rev = null; } salvar(); folhaFim({ venceu: v, extra, premio: pr, topo, revanche, botao: t('tabela'), aoIr: () => parede('prego', true, fim && fim.tipo !== 'decisao' ? { ...T, res, taca: fim.tipo === 'taca' } : null) });
  }
  function fimPenal(quem) {
    const G = S.pen, v = quem === 0, pr = v ? entrega(E.rv) : ''; let extra = t(v ? 'sobe' : 'fica'), topo = '', cheia = null; if (v) G.degrau++;
    if (G.degrau >= 5) { G.tacas++; G.volta++; G.degrau = 0; topo = trofeuGrande('penalti'); extra = ''; cheia = { taca: true }; } salvar(); folhaFim({ venceu: v, extra, premio: pr, topo, botao: t('verEscada'), aoIr: () => parede('penalti', true, cheia) });
  }
  const trofeuGrande = (l) => `<h2>${t(l === 'prego' ? 'martelo' : 'caixaOuro')}</h2><img class="trofeu" src="${Tela.mini('trofeu-' + l, EU, 7)}" alt="">`;
  function perdi() { // copa do botão ou treino: tenta de novo
    E.estado = 'fim'; Tela.vez(null); Som.um('derrota', 0.5); const de = E, pl = E.P?.placar, a = E.f.so !== undefined ? '' : ` ${pl[0]} x ${pl[1]}`; const p = papel(`<h2>${t('perdeu')}</h2><p style="margin-top:8px;font-size:22px">${a}</p><button class="grande">${t(E.f.id ? 'denovo' : 'revanche')}</button>${E.f.id && E.modo === 'liga' ? `<button class="leve" data-p="1">${t('pular')}</button>` : ''}<button class="leve" data-v="1">${t('sair')}</button>`);
    p.querySelector('.grande').onclick = () => { Som.um('clique'); if (de.empate) return passo(de.passo); fechar(); E = { ...de, cena: 0, batidas: 0, pregou: false }; preparar(); }; p.querySelector('[data-v]').onclick = () => parede(de.liga); const q = p.querySelector('[data-p]'); if (q) q.onclick = () => { fechar(); cumprido(); };
  }
  function folhaRapida(quem) {
    E.estado = 'fim'; Tela.vez(null); const o = E.rapido, pl = placar(), meu = quem === 0 || E.dois; Som.um(meu ? 'vitoria' : 'derrota', 0.55); const p = papel(`<h2>${E.dois ? t('ganhouD', { n: t(quem ? 'vermelho' : 'azul') }) : t(quem ? 'perdeu' : 'ganhou')}</h2><p style="margin-top:8px;font-size:22px">${pl[0]} x ${pl[1]}${E.empate ? ` (${E.P.placar.join(' x ')})` : ''}</p><button class="grande">${t('outra')}</button><button class="leve">${t('sair')}</button>`);
    p.querySelector('.grande').onclick = () => { Som.um('clique'); rapido(o); }; p.querySelector('.leve').onclick = () => parede(o.liga);
  }

  // ---------- gesto: puxar o elástico
  const cv = $('#mesa'); let dedo = null, maoGol = null, degrau = 0;
  const cancelar = () => { if (dedo || mira) { dedo = null; mira = null; if (E && w) { Tela.mira(null); Tela.soltaElastico(); } forca(null); acordar(); } if (maoGol) maoGol = null; };
  cv.addEventListener('pointerdown', (e) => {
    if (!E || !w) return; acordar(); if (e.isPrimary && (dedo || maoGol)) cancelar(); // o toque anterior se perdeu: não deixa a tela presa
    if (E.estado === 'espera') { const q = espera.find((x) => x.pula); if (q) q.s = 0; return; } // toque pula a comemoração
    const p = Tela.noChao(e.clientX, e.clientY, 1); if (E.estado === 'pregar') return pregar(p);
    const pega = () => { try { cv.setPointerCapture(e.pointerId); } catch { /* sem captura */ } };
    if (E.tipo === 'penalti' && E.P.vez === 1 && !E.dois && w.gols[0]) { if (maoGol) return; const g = w.gols[0]; maoGol = { id: e.pointerId, g, dx: g.x - p.x }; mover(p); return pega(); }
    if (E.tipo === 'penalti' && E.dois && !maoGol) { const g = w.gols.find(Boolean); if (Math.abs(p.y - g.y) < 13) { maoGol = { id: e.pointerId, g, dx: g.x - p.x }; mover(p); return pega(); } } // a dois: a outra pessoa segura a caixinha
    if (E.estado !== 'mira' || dedo) return; let i = E.sug;
    if (E.tipo !== 'penalti' && w.bola) { const tm = E.P ? E.P.vez : 0; let m = 9; w.discos.forEach((d, k) => { if (d.time !== tm) return; const q = hip(d.x - p.x, d.y - p.y); if (q < m) { m = q; i = k; } }); } // longe de todos: puxa o que está marcado
    if (i !== E.sug) Som.um('clique', 0.3); E.sug = i; Tela.vez(i); dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, p, foi: false }; degrau = 0; mira = { i, ang: E.ang ?? -Math.PI / 2, f: 0, l: 0, ef: podeEf() ? ef : 0, cava: podeCava() && cava }; Comum.vibrar(6, 50); $('#mao').hidden = true; pega();
  });
  addEventListener('pointermove', (e) => { if (maoGol && e.pointerId === maoGol.id) return mover(Tela.noChao(e.clientX, e.clientY, 1)); if (!dedo || e.pointerId !== dedo.id || !mira) return; if (e.pointerType === 'mouse' && !e.buttons) return cancelar(); puxar(e.clientX, e.clientY); });
  function larga(e) { if (maoGol && e.pointerId === maoGol.id) { maoGol = null; return; } if (!dedo || e.pointerId !== dedo.id) return; const j = mira; if (e.type !== 'pointerup' || !j || !E || E.estado !== 'mira' || j.f < 0.02) return cancelar(); dedo = null; mira = null; pedido = false; if (E.tipo === 'penalti') { R.mirarPenalti(E.P, j.ang); guardarAnt(); } soltar(j); }
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, larga); cv.addEventListener('lostpointercapture', (e) => { if (dedo?.id === e.pointerId || maoGol?.id === e.pointerId) setTimeout(() => { if (dedo?.id === e.pointerId || maoGol?.id === e.pointerId) cancelar(); }, 0); });
  addEventListener('blur', cancelar); document.addEventListener('visibilitychange', () => document.hidden && cancelar()); addEventListener('contextmenu', (e) => e.preventDefault());
  /** a régua é a mesma em toda tela: pontos do dedo viram cm de mesa, e cm viram força em Motor.puxada */
  function puxar(x, y) {
    const l = hip(x - dedo.x, y - dedo.y) / Tela.escala(), p = Tela.noChao(x, y, 1); mira.l = l; mira.f = M.puxada(l); if (l > 1.5) mira.ang = Math.atan2(dedo.p.y - p.y, dedo.p.x - p.x); if (mira.f > 0.05) dedo.foi = true;
    if (E.tipo === 'penalti') { const s = E.P.vez ? 1 : -1, e = Math.atan2(Math.sin(mira.ang - s * Math.PI / 2), Math.cos(mira.ang - s * Math.PI / 2)); mira.ang = s * Math.PI / 2 + lim(e, -0.75, 0.75); }
    const d = Math.ceil(mira.f * 9); if (d !== degrau) { if (d > degrau) { Som.puxa(mira.f); Comum.vibrar(4, 30 + mira.f * 60); } degrau = d; } mira.ef = podeEf() ? ef : 0; mira.cava = podeCava() && cava; pedido = true; forca(mira.f, dedo.foi && !mira.f); acordar();
  }
  function forca(f, solta) { const q = $('#forca'); if (f === null) { q.className = ''; return; } q.className = f > 0 || solta ? 'on' + (solta ? ' solta' : '') : ''; q.querySelector('i').style.left = (f * 100).toFixed(1) + '%'; if (f > 0) $('#frase').classList.remove('on'); }
  function mover(p) { const g = maoGol.g; g.mao = true; g.alvo = p.x + maoGol.dx; acordar(); $('#mao').hidden = true; }
  function pregar(p) {
    if (p.y < 69) { aviso(t('aquiNao')); return Som.um('errou', 0.3); }
    const v = p.y >= 76 && R.podePregar(w, p.x, p.y) ? p : R.vaga(w, p.x, p.y); if (!v) E.faltam = 1; // tábua cheia: o jogo começa
    const poe = (x, y, q) => { M.prego(w, x, y, q ? 'prego' : pregoSel, q); Tela.maisPrego(w.pregos[w.pregos.length - 1], cores()); Som.bate('pregar', 170, x, { v: 0.6, passa: 1 }); Tela.tremer(0.3); Comum.vibrar(18, 140); }; if (v) poe(v.x, v.y, 0);
    E.faltam--; frase(E.faltam ? t('pregue2') : ''); E.estado = 'espera'; depois(0.5, () => { const q = IA.pregar(w); if (q) poe(q.x, q.y, 1); if (E.faltam) E.estado = 'pregar'; else depois(0.6, () => { E.pregou = true; kit(); R.sairPrego(E.P); guardarAnt(); Tela.pecas.d[0].visible = true; Som.um('pousa', 0.35); vezDe(); }); });
  }

  // ---------- quadro a quadro
  let rodando = false, parar = false, vel = 1, vigia = 0, estAnt = '';
  function acordar() { sujo = Math.max(sujo, 2); if (!rodando && !parar) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); } }
  function guardarAnt() { for (const c of w.discos) { c.px = c.x; c.py = c.y; } const b = w.bola; if (b) { b.px = b.x; b.py = b.y; b.pz = b.z; } }
  function eventos() { for (const e of w.ev) { Som.evento(e); if (e.tipo === 'agua') Tela.onda(e.x, e.y, 9 + e.f * 0.05); else if (e.tipo === 'rede') Tela.bateuRede(e.y < 69 ? 1 : 0, e.x, e.f); else if (e.tipo === 'goleiro') { Tela.bateuGoleiro(e.o.lado, e.f); if (e.f > 60) Comum.vibrar(14, 120); } else if (e.tipo === 'prego' && e.f > 40) Comum.vibrar(8, Math.min(180, e.f * 1.3)); } w.ev.length = 0; }
  function quadro(agora) {
    if (parar) { rodando = false; return; }
    const dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016) * vel; ultimo = agora; relogio += dt; let vivo = true;
    try { vivo = viver(dt); } catch (e) { console.error(e); try { socorro(); } catch (e2) { console.error(e2); inicio(); } }
    if (vivo || sujo-- > 0) requestAnimationFrame(quadro); else rodando = false;
  }
  function viver(dt) {
    let vivo = false, v = 0;
    for (const q of [...espera]) { if (!espera.includes(q)) continue; if (q.e !== E) { espera.splice(espera.indexOf(q), 1); continue; } vivo = true; if ((q.s -= dt) <= 0) { espera.splice(espera.indexOf(q), 1); q.f(); } }
    if (E && w) {
      const livre = E.estado === 'mira' || E.estado === 'pregar' || E.estado === 'fim'; vigia = livre || estAnt !== E.estado + w.t0 ? 0 : vigia + dt; estAnt = E.estado + w.t0; if (vigia > 8) { vigia = 0; socorro(); }
      const est = E.estado;
      if (est === 'rola' || w.gols.some(Boolean)) {
        vivo = true; v = 1; acc = Math.min(acc + dt, 0.06 * vel); while (acc >= M.DT) { if (acc < M.DT * 2) guardarAnt(); M.passo(w); acc -= M.DT; } if (E.tipo === 'penalti' && w.gols[0]?.alto < 5) S.caixaCaiu = 1;
        eventos();
        if (est === 'rola') { const b = w.bola; let fim = false; if (w.gol !== null) { E.lento += dt; fim = E.lento > 0.2; } else if (w.t - w.t0 > 0.05) { fim = M.parado(w); if (E.tipo === 'penalti' && b && (w.defesa !== null || hip(b.vx, b.vy) < 14 && w.t - w.t0 > 0.6 || w.t - w.t0 > 2.6)) { E.lento += dt; fim ||= E.lento > 0.45; } } if (fim) parou(); }
      }
      if (est === 'mira' && E.estado === 'mira') {
        vivo = true; if (mira) {
          if (pedido) { pedido = false; if (E.tipo === 'penalti') { R.mirarPenalti(E.P, mira.ang); guardarAnt(); } Tela.elastico(mira.i, mira.ang, mira.l, mira.f, mira.ef); Tela.mira(mira.f > 0 ? R.prever(w, mira, preve() ? Infinity : 24) : null); }
          const g = E.tipo === 'penalti' && !E.dois && E.P.vez === 0 ? w.gols[1] : null; if (g && mira.f > 0) { E.lento = R.seguir(E.P, mira.ang, E.lento, dt, E.nivel); g.alvo = E.lento; }
        }
      } else if (est === 'ia') pensar(dt); else if (est === 'cobraIA') cobraIA(dt);
      else if (est === 'anda' && E.anda) { const a = E.anda; a.t += dt * 2.4; const k = a.t >= 1 ? 1 : 1 - Math.pow(1 - a.t, 3), h = Math.sin(Math.min(1, a.t) * Math.PI) * 7; w.discos.forEach((d, i) => { const [x0, y0] = a.de[i], l = hip(d.x - x0, d.y - y0); Tela.pecas.d[i].userData.h = l > 0.5 ? h : 0; d.vis = [x0 + (d.x - x0) * k, y0 + (d.y - y0) * k]; }); if (a.t >= 1) fimAnda(); }
      if (E) {
        if (E.estado !== 'fim') vivo = true;
        if (w.sup === 'laje' && Math.random() < dt * 9) { const p = w.pocas.length && Math.random() < 0.7 ? w.pocas[Math.floor(Math.random() * w.pocas.length)] : null, a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 0.8; Tela.onda(p ? p.x + Math.cos(a) * p.rx * q : Math.random() * 100, p ? p.y + Math.sin(a) * p.ry * q : Math.random() * 138, p ? 5 : 2.6, p ? 0.65 : 0.4); }
        moverMao(); placa(); const A = E.estado === 'anda' ? w.discos.map((d) => { const s = [d.x, d.y, d.px, d.py]; if (d.vis) { [d.x, d.y] = d.vis; d.px = d.py = undefined; } return s; }) : null;
        Tela.atualizar(dt, lim(acc / M.DT, 0, 1), v, relogio); if (A) w.discos.forEach((d, i) => { [d.x, d.y, d.px, d.py] = A[i]; });
      }
    }
    if ($('#capa').hidden && $('#parede').hidden && Tela.desenhar(dt, true)) vivo = true; return vivo;
  }
  /** nada aconteceu por 8 s (ou deu erro): resolve o lance e segue o jogo */
  function socorro() {
    socorros++; if (!E || !w) return; vigia = 0; const est = E.estado;
    if (est === 'rola') { const g = w.gol; M.frear(w); w.gol = g; return parou(); } if (est === 'ia') { const b = w.bola || { x: 50, y: 138 }, d = w.discos.filter((o) => o.time === E.P.vez || o.time < 0).sort((a, c) => hip(a.x - b.x, a.y - b.y) - hip(c.x - b.x, c.y - b.y))[0]; E.gen = null; return soltar({ i: d.k, ang: Math.atan2(b.y - d.y, b.x - d.x), f: 0.5 }); }
    if (est === 'cobraIA') return soltar({ i: 0, ang: E.ang, f: 0.6 }); if (est === 'anda') return fimAnda();
    espera = []; if (E.tipo === 'licao') return preparar(); if (E.P.fim === 2) return desempatar(); if (E.P.fim !== null) return acabou(E.P.fim); if (E.tipo === 'penalti') R.armar(E.P); else R.arrumar(E.P); vezDe();
  }
  setInterval(() => { if (E && !parar && !document.hidden && E.estado !== 'fim' && performance.now() - ultimo > 2000) { rodando = false; acordar(); } }, 1000); // o desenho parou sozinho? religa
  function pensar(dt) {
    E.pensa += dt; if (E.gen) { const t0 = performance.now(); while (performance.now() - t0 < 6) { const g = E.gen.next(); if (g.done) { E.jog = g.value; E.gen = null; break; } } return; }
    if (E.pensa < 0.4) return; if (!E.puxa) { E.puxa = 0.001; Tela.vez(E.jog.i); } E.puxa += dt; const k = Math.min(1, E.puxa / 0.6), q = 1 - Math.pow(1 - k, 2); Tela.elastico(E.jog.i, E.jog.ang + Math.sin(k * 5) * 0.05 * (1 - k), M.puxadaPara(E.jog.f * q), E.jog.f * q, E.jog.ef || 0); if (E.puxa > 0.75) { E.puxa = 0; soltar(E.jog); }
  }
  function cobraIA(dt) { const q = E.pen; q.t += dt; const p = q.passos[q.k], b = w.bola, fim = q.k === q.passos.length - 1; if (fim && (q.ef || q.cava) && q.a === undefined) q.a = IA.compensar(w, q.cava ? 50 + (p.x - 50) * 0.3 : 50 + (p.x - 50) * 0.8, q.f, q.ef || 0, !!q.cava); const alvo = fim && q.a ? q.a : Math.atan2(M.H - b.y, p.x - b.x); E.ang += (alvo - E.ang) * Math.min(1, dt * 7); R.mirarPenalti(E.P, E.ang); guardarAnt(); const f = 0.4 + 0.12 * Math.sin(relogio * 5); Tela.elastico(0, E.ang, M.puxadaPara(f), f, q.ef || 0); if (q.t > p.dura) { q.t = 0; if (++q.k >= q.passos.length) { q.k--; soltar({ i: 0, ang: E.ang + q.erro, f: q.f, ef: q.ef, cava: q.cava }); } } }

  // ---------- mão que ensina e placa do goleiro
  let gesto = null;
  function mao(gol) {
    const m = $('#mao'), f = E.f; gesto = null; m.hidden = true; if (gol) { gesto = { gol: 1 }; m.hidden = false; return; } let d = null;
    if (E.tipo === 'licao') { if (!E.usados && (E.cena === 0 && ['chute', 'moeda', 'efeito', 'cavadinha', 'curvinha', 'pulinho'].includes(f.id) || E.tentou > 1)) d = Dicas[f.id + E.cena]; } else if (E.tipo === 'penalti' && !E.batidas && !E.P.lances && !E.dois) { if (f.id === 'kcurva') d = { i: 0, ang: -Math.PI / 2 + 0.36, f: 0.68, ef: 1 }; else if (f.id === 'kcava') { d = { i: 0, ang: -1.25, f: 0.68, dois: -1.62 }; cava = true; $('#bCava').setAttribute('aria-pressed', true); } else if (f.id || !S.feitas.cobrar) d = { i: 0, ang: -1.3, f: 0.45, dois: -1.85 }; }
    if (!d) return; if (d.ef) { ef = d.ef; lente(); } gesto = { d }; m.hidden = false;
  }
  function moverMao() {
    const m = $('#mao'); if (m.hidden || !gesto) return; const s = (performance.now() / 1000) % 2.4; let p;
    if (gesto.gol) { const g = w.gols[0]; if (!g) return; p = Tela.naTela(50 + Math.sin(performance.now() / 420) * 11, g.y + 3, 2); m.style.opacity = 1; } else {
      const { d } = gesto, o = w.discos[d.i], a = d.dois && s > 1.1 ? d.ang + (d.dois - d.ang) * lim((s - 1.1) / 0.35, 0, 1) : d.ang, k = lim((s - 0.25) / 0.8, 0, 1), f = d.f * k * k * (3 - 2 * k), l = M.puxadaPara(f), c = Tela.naTela(o.x, o.y, 1), q = Tela.naTela(o.x - Math.cos(a) * 10, o.y - Math.sin(a) * 10, 1), h = hip(q.x - c.x, q.y - c.y) || 1, e = l * Tela.escala(); p = { x: c.x + (q.x - c.x) / h * e, y: c.y + (q.y - c.y) / h * e };
      m.style.opacity = s < 0.2 ? s / 0.2 : s > 1.75 ? Math.max(0, 1 - (s - 1.75) / 0.25) : 1; if (!mira && E.estado === 'mira') { if (E.tipo === 'penalti') { R.mirarPenalti(E.P, a); guardarAnt(); } if (k > 0.05 && s < 1.8) { Tela.elastico(d.i, a, l, f, d.ef); const n = Math.floor(relogio * 15); if (n !== gesto.q) { gesto.q = n; Tela.mira(R.prever(w, { i: d.i, ang: a, f, ef: d.ef, cava }, preve() ? Infinity : 24)); } } else { Tela.soltaElastico(); Tela.mira(null); } }
    }
    m.style.transform = `translate(${p.x}px,${p.y}px) scale(${s > 0.2 && s < 1.7 ? 0.92 : 1})`;
  }
  function placa() { const q = $('#gk'), g = w.gols[1], ve = E.f.id === 'chute' && E.estado === 'mira' && g; q.hidden = !ve; if (!ve) return; const p = Tela.naTela(g.x, g.y + 5, 0); q.style.transform = `translate(calc(${p.x.toFixed(1)}px - 50%),${(p.y + 5).toFixed(1)}px)`; }

  // ---------- placar, avisos, botões de baixo
  function hud() {
    const { P, f, rv } = E, tem = !!P; $('#placar').hidden = false; $('#pontos').hidden = !tem; $('#pontos').classList.toggle('so', f.so !== undefined);
    const jogo = f.tipo === 'jogo', cor = jogo && P.vez ? rv.c1 : EU.c1; $('#pips').hidden = !(jogo || f.tipo === 'licao'); const n = tem ? P.toques - (E.estado === 'rola' ? 1 : 0) : E.toques - E.usados; [...$('#pips').children].forEach((u, i) => { u.style.setProperty('--c', cor); u.classList.toggle('foi', i >= n); }); if (!tem) return;
    $('#t0').style.setProperty('--b', EU.c2); $('#t0 i').style.background = EU.c1; $('#t1 i').style.background = rv.c1; $('#t1').style.setProperty('--b', rv.c2); $('#t0 b').textContent = E.dois ? t('azul') : t('voce'); $('#t1 b').textContent = nomeR(); $('#t0').classList.toggle('vez', P.vez === 0 && P.fim === null); $('#t1').classList.toggle('vez', P.vez === 1 && P.fim === null);
    const b = (q) => { const v = P.marcas[q].slice(-P.total); let s = ''; for (let i = 0; i < Math.max(P.total, v.length); i++) s += `<span class="m ${v[i] === undefined ? '' : (f.so === 1 ? !v[i] : v[i]) ? 's' : 'n'}"></span>`; return s; };
    $('#gols').innerHTML = f.so !== undefined ? b(f.so) : `<span class="n0">${P.placar[0]}</span><s></s><span class="n1">${P.placar[1]}</span>`;
  }
  const minhaVez = () => !E.P || E.P.vez === 0 || E.dois, podeEf = () => !!(E.f.efeito && minhaVez() && !E.P?.saindo), podeCava = () => !!(E.f.cava && minhaVez() && !E.P?.saindo);
  function botoes() { const f = E.f, joga = E.estado !== 'pregar'; $('#barra').hidden = false; $('#bEfeito').hidden = !(podeEf() && joga); $('#bCava').hidden = !(podeCava() && joga); $('#bCava').setAttribute('aria-pressed', cava); $('#bPular').hidden = !(E.modo === 'liga' && f.id); lente(); }
  function kit() { // escolha do prego antes do jogo
    const k = $('#kit'), on = E?.estado === 'pregar' && S.prego.kit.length > 1; k.hidden = !on; if (!on) return; k.innerHTML = S.prego.kit.map((m) => `<button data-k="${m}" class="${m === pregoSel ? 'on' : ''}"><img src="${Tela.mini(m, EU, 7)}" alt=""><b>${txt(F.TRACOS[m])[0]}</b>${txt(F.TRACOS[m])[1]}</button>`).join('');
  }
  $('#kit').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { pregoSel = b.dataset.k; Som.um('clique', 0.4); kit(); } };
  function lente() { // o botão de perto: arraste a bolinha para o lado
    const g = $('#bEfeito canvas').getContext('2d'); g.clearRect(0, 0, 150, 150); g.fillStyle = 'rgba(20,34,30,.72)'; g.beginPath(); g.arc(75, 75, 74, 0, 7); g.fill(); const gd = !!w?.moeda; g.fillStyle = gd ? '#0f8f8c' : EU.c1; g.beginPath(); g.arc(75, 66, 47, 0, 7); g.fill(); if (gd) { g.lineCap = 'round'; for (const [c, l, k] of [['#f8e27a', 13, -20], ['#fff', 5, 0], ['#e2572f', 10, 16]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(75 + k - 10, 28); g.quadraticCurveTo(75 + k + 34, 66, 75 + k - 10, 104); g.stroke(); } } g.lineWidth = 7; g.strokeStyle = EU.c2; g.stroke(); g.strokeStyle = '#fff7'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(75, 66, 60, Math.PI / 2 - 1.05, Math.PI / 2 + 1.05); g.stroke(); const a = Math.PI / 2 - ef * 0.95; g.fillStyle = '#f4b52e'; g.strokeStyle = '#1b2b27'; g.lineWidth = 3; g.beginPath(); g.arc(75 + Math.cos(a) * 58, 66 + Math.sin(a) * 58, 13, 0, 7); g.fill(); g.stroke();
  }
  { const b = $('#bEfeito'); let on = false; const poe = (e) => { const r = b.getBoundingClientRect(); ef = lim((e.clientX - r.left - r.width / 2) / 30, -1, 1); if (Math.abs(ef) < 0.16) ef = 0; lente(); if (gesto?.d) gesto.d = { ...gesto.d, ef }; acordar(); }; b.addEventListener('pointerdown', (e) => { on = true; try { b.setPointerCapture(e.pointerId); } catch { /* sem captura */ } poe(e); Som.um('clique', 0.3); if (umaVez('efTx')) aviso(t('efTx')); }); b.addEventListener('pointermove', (e) => on && poe(e)); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, () => { on = false; }); }
  $('#bCava').onclick = () => { cava = !cava; $('#bCava').setAttribute('aria-pressed', cava); Som.um('clique', 0.4); if (E) aviso(t(!cava ? 'retaTx' : w?.moeda ? 'puloTx' : 'cavaTx')); acordar(); };
  $('#pips').onclick = () => aviso(t('pipsTx'));
  $('#bPular').onclick = () => { if (!E) return; Som.um('papel', 0.4); cumprido(); };
  $('#bSair').onclick = () => { Som.um('papel', 0.4); E ? parede(E.liga) : inicio(); };
  let tAviso = 0; function aviso(s, cl = '') { const a = $('#aviso'); a.textContent = s; a.className = 'on ' + cl; $('#frase').classList.remove('on'); clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = cl; }, cl ? 1000 : 1250); }
  let tFrase = 0; function frase(s) { const a = $('#frase'); clearTimeout(tFrase); if (!s) { a.classList.remove('on'); return; } a.textContent = s; a.classList.add('on'); if (E && E.tipo !== 'licao' && E.estado !== 'pregar') tFrase = setTimeout(() => a.classList.remove('on'), 4500); }

  // ---------- folhas e telas
  const folha = $('#folha'); function fechar() { folha.hidden = true; folha.innerHTML = ''; }
  function papel(h, cl = '') { folha.innerHTML = `<div class="papel ${cl}">${h}</div>`; folha.hidden = false; folha.scrollTop = 0; const x = folha.querySelector('.fecha-x'); if (x) x.onclick = () => { Som.um('papel', 0.4); fechar(); }; return folha.firstChild; }
  const X = () => `<button class="ic fecha-x" aria-label="${t('sair')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  function cartao(rv, titulo, ok, fala) { $('#capa').hidden = true; Som.um('papel', 0.45); const q = papel(`${X()}<h2>${titulo}</h2><div class="rival" style="margin-top:14px">${rosto(rv)}<div><p class="f">${fala || txt(rv)[3]}</p><p class="n"><b>${txt(rv)[0]}</b>, ${txt(rv)[1]}<br>${txt(rv)[2]}</p></div></div><button class="grande">${t('jogar')}</button>`); q.querySelector('.grande').onclick = () => { Som.um('clique'); ok(); }; q.querySelector('.fecha-x').onclick = () => parede(rv.liga); }
  function sairDoJogo() { Som.calar(); fechar(); E = null; w = null; espera = []; mira = null; dedo = null; maoGol = null; for (const s of ['#placar', '#barra', '#mao', '#gk', '#kit']) $(s).hidden = true; forca(null); frase(''); $('#aviso').className = ''; $('#confete').innerHTML = ''; }
  /** onde estou em cada liga, em poucas palavras */
  function situacao(l) {
    if (l === 'botao') { const c = copaAgora(), p = c.passos[S.passo]; return S.copa || S.passo ? `${t('copaN', { n: S.copa + 1 })}, ${t('q' + p.rodada).toLowerCase()}` : t('S_botao'); }
    if (l === 'prego') { const n = S.prego.res.length; return n || S.prego.temp ? `${t('tempN', { n: S.prego.temp + 1 })}, ${n >= 5 ? t('decisao').toLowerCase() : t('rodadaN', { n: n + 1 }).toLowerCase()}` : t('S_prego'); }
    return S.pen.degrau || S.pen.volta ? `${t('subidaN', { n: S.pen.volta + 1 })}, ${t('degrauN', { n: S.pen.degrau + 1 }).toLowerCase()}` : t('S_penalti');
  }
  const tacasDe = (l) => ({ botao: S.tacas, prego: S.prego.tacas, penalti: S.pen.tacas })[l], trofeu = (l) => (l === 'botao' ? 'arte/taca.webp' : Tela.mini('trofeu-' + l, EU, 7));
  function inicio() {
    sairDoJogo(); Som.musica(0.3); $('#parede').hidden = true; $('#capa').hidden = false; Comum.pintar();
    $('#ligas').innerHTML = ['botao', 'prego', 'penalti'].map((l) => { const n = tacasDe(l); return `<button data-liga="${l}"><img class="ico" data-l="${l}" alt=""><span><b>${t('L_' + l)}</b>${situacao(l)}</span><span class="tr ${n ? 'tem' : ''}"><img data-t="${l}" alt="">${n > 1 ? `<i>${n}</i>` : ''}</span></button>`; }).join('');
    // os botões aparecem já; as miniaturas 3D, uma por vez (cada uma é lenta em aparelho fraco)
    const fila = [...document.querySelectorAll('#ligas img')], prox = () => { const i = fila.shift(); if (!i) return; if (i.isConnected) { const l = i.dataset.l; i.src = l ? Tela.mini(l === 'botao' ? 'plastico' : l === 'prego' ? S.prego.bola : 'cx-' + S.pen.caixa, EU, 10) : trofeu(i.dataset.t); } setTimeout(prox, 16); };
    requestAnimationFrame(() => setTimeout(prox, 20));
  }
  /** a folha da liga na parede. nova: acabou de jogar; cheia: a liga terminou (dados do que acabou) */
  function parede(liga = ondeEstou, nova, cheia) {
    sairDoJogo(); ondeEstou = liga; Som.musica(0.3); $('#capa').hidden = true; const el = $('#parede'); el.hidden = false; let titulo, corpo, rot, fim = false;
    if (liga === 'botao') {
      const c = cheia || copaAgora(), rod = cheia ? 3 : rodadaDe(c, S.passo), p = c.passos[S.passo]; titulo = cheia ? t('campeao') : t('copaN', { n: S.copa + 1 }); corpo = Tabela.desenhar(c, rod, S.placares, nova, nome, t('voce'));
      rot = cheia ? t('proxCopa') : p.tipo === 'desafio' ? `${t('treino')}<small>${txt(F.DESAFIOS[p.id])[1]}</small>` : `${t('q' + p.rodada)}<small>${t('contraN', { n: txt(F.RIVAIS[p.rival])[0] })}</small>`; if (cheia) { fim = true; S.copa++; S.passo = 0; S.placares = []; salvar(); }
    } else {
      const p = proximo(liga), rv = p.rival !== undefined ? F.POR_LIGA[liga][p.rival] : null; fim = !!cheia?.taca; rot = p.tipo === 'desafio' ? `${t('treino')}<small>${txt(F.DESAFIOS[p.id])[1]}</small>` : `${p.tipo === 'decisao' ? t('decisao') : t(liga === 'prego' ? 'rodadaN' : 'degrauN', { n: p.rod + 1 })}<small>${t('contraN', { n: txt(rv)[0] })}</small>`;
      if (liga === 'prego') { titulo = fim ? t('martelo') : t('tempN', { n: (cheia?.t ?? S.prego.temp) + 1 }); corpo = Tabela.pontos(cheia?.rod ? cheia : temporada(), cheia?.res || S.prego.res, nome, t, p.rival, !cheia); if (cheia) rot = t(fim ? 'proxTemp' : 'temporadaNova'); }
      else { titulo = fim ? t('caixaOuro') : t('subidaN', { n: S.pen.volta + 1 }); corpo = Tabela.escada(fim ? 5 : S.pen.degrau, nova, nome, t); if (fim) rot = t('proxSubida'); }
    }
    const k = (d, tx) => `<button class="meu" data-f="${d}">${tx}</button>`;
    el.innerHTML = `<div id="papelao" class="${liga}"><h2>${titulo}</h2>${corpo}</div><div class="pe"><button class="ic" aria-label="${t('sair')}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="grande">${rot}</button></div><div class="mais">${k('rapido', t('rapido'))}${k('dois', t('dois'))}${k('treino', t('treino'))}${k('meu', t({ botao: 'time', prego: 'bolas', penalti: 'caixas' }[liga]))}</div>`;
    Som.um('lapis', 0.35, { em: 0.35 }); if (fim) Som.um('vitoria', 0.55);
    el.querySelector('.ic').onclick = () => { Som.um('papel', 0.4); inicio(); }; el.querySelector('.grande').onclick = () => { Som.um('clique'); cheia ? parede(liga) : jogarLiga(liga); };
    el.querySelector('.mais').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; Som.um('papel', 0.4); ({ rapido: () => folhaMesa(liga, false), dois: () => folhaMesa(liga, true), treino: () => treino(liga), meu: () => ({ botao: time, prego: () => colecao('prego'), penalti: () => colecao('penalti') })[liga]() })[b.dataset.f](); };
  }
  $('#capa').addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); const l = e.target.closest('[data-liga]'); if (l) { Som.um('clique', 0.45); return parede(l.dataset.liga); } if (b) { Som.um('clique', 0.45); ajustes(); } });
  const O = Object.assign({ mesa: 0, rival: 0 }, ls.ler('ktc3.rapido', {}));
  function folhaMesa(liga, dois) {
    const V = F.POR_LIGA[liga]; O.mesa = Math.min(O.mesa, V.length - 1); O.rival = Math.min(O.rival, V.length - 1);
    const p = papel('', 'l' + V.length), pinta = () => { p.innerHTML = `${X()}<h2>${t(dois ? 'dois' : 'rapido')}</h2><p style="margin-top:12px">${t('mesa')}</p><div class="mesas">${V.map((c, i) => `<button data-m="${i}" class="${O.mesa === i ? 'on' : ''}"><i style="background-image:url(${Tela.amostra(c.sup)})"></i>${txt(c)[2]}</button>`).join('')}</div>${dois ? '' : `<p>${t('rival')}</p><div class="mesas">${V.map((c, i) => `<button data-r="${i}" class="${O.rival === i ? 'on' : ''}">${c.brasao ? `<span class="fl">${Flamula.html(c)}</span>` : `<i style="background-image:url(arte/${c.id}.webp)"></i>`}${nome(c)}</button>`).join('')}</div>`}<button class="grande">${t('jogar')}</button>`; p.querySelector('.fecha-x').onclick = fechar; p.querySelector('.grande').onclick = () => { ls.gravar('ktc3.rapido', O); rapido({ mesa: O.mesa, rival: dois ? O.mesa : O.rival, dois, liga }); }; }; pinta();
    p.onclick = (e) => { const b = e.target.closest('[data-m],[data-r]'); if (!b) return; if (b.dataset.m) O.mesa = +b.dataset.m; else O.rival = +b.dataset.r; Som.um('clique', 0.4); const y = p.scrollTop; pinta(); p.scrollTop = y; };
  }
  function treino(liga) {
    const p = papel(`${X()}<h2>${t('treino')}</h2><p style="margin:6px 0 10px;opacity:.85">${t('treinoTx')}</p>${TREINOS[liga].map((id) => `<button class="tarefa" data-id="${id}"><i>${S.feitas[id] ? '<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-12"/></svg>' : ''}</i>${txt(F.DESAFIOS[id])[1]}</button>`).join('')}`); p.onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) { Som.um('clique', 0.4); licao(b.dataset.id); } };
  }
  /** bolinhas (prego) ou caixinhas (pênalti) que você já ganhou */
  function colecao(liga) {
    const pr = liga === 'prego', G = pr ? S.prego : S.pen, todas = pr ? M.BOLINHAS : Object.keys(F.CAIXAS), tem = pr ? G.bolas : G.caixas, k = pr ? 'bola' : 'caixa', dono = (q) => F.POR_LIGA[liga].find((v) => v.premio?.[0] === k && v.premio[1] === q);
    const p = papel(''), pinta = () => { p.innerHTML = `${X()}<h2>${t(pr ? 'bolas' : 'caixas')}</h2><p style="margin:6px 0 10px;opacity:.85">${t(pr ? 'bolasTx' : 'caixasTx')}</p><div class="cole">${todas.map((q) => { const a = tem.includes(q); return `<button data-q="${q}" class="${G[k] === q ? 'on' : ''}" ${a ? '' : 'disabled'}><img src="${Tela.mini(pr ? q : 'cx-' + q, EU, 7)}" alt=""><span><b>${txt(F.TRACOS[q])[0]}</b>${a ? txt(F.TRACOS[q])[1] : t('venca', { n: txt(dono(q))[0] })}</span></button>`; }).join('')}</div>`; p.querySelector('.fecha-x').onclick = fechar; }; pinta();
    p.onclick = (e) => { const b = e.target.closest('[data-q]'); if (!b || b.disabled) return; G[k] = b.dataset.q; salvar(); Som.um('pousa', 0.4); pinta(); };
  }
  /** desenho da formação: o campo de lado a lado, com o seu gol embaixo */
  const esquema = (f) => `<svg viewBox="0 0 100 74" aria-hidden="true"><rect x="1" y="1" width="98" height="72" rx="3"/><path d="M31 73v-6h38v6M36 1a14 14 0 0 0 28 0"/>${[...R.FORM[f][5], R.FECHA].map(([x, y]) => `<circle cx="${x}" cy="${y - 69}" r="5.5"/>`).join('')}</svg>`;
  function time() {
    let v = 4; const p = papel(''), pinta = () => { p.innerHTML = `${X()}<h2>${t('time')}</h2><div id="cinco">${S.time.map((m, i) => `<button data-v="${i}" class="${i === v ? 'on' : ''}"><img src="${Tela.mini(m, EU, [3, 4, 5, 6, 10][i])}" alt="${txt(F.TRACOS[m])[0]}"></button>`).join('')}</div><p><b>${txt(F.TRACOS[S.time[v]])[0]}.</b> ${txt(F.TRACOS[S.time[v]])[1]}</p><div id="banco">${S.meus.map((m) => `<button data-m="${m}" class="${S.time[v] === m ? 'on' : ''}"><img src="${Tela.mini(m, EU, 7)}" alt="">${txt(F.TRACOS[m])[0]}</button>`).join('')}</div><p style="margin-top:10px;opacity:.85">${t('timeTx')}</p><h3>${t('forma')}</h3><div class="formas">${['aberta', 'fechada'].map((f) => `<button data-fo="${f}" class="${S.forma === f ? 'on' : ''}">${esquema(f)}<span><b>${t('f_' + f)}</b>${t('fx_' + f)}</span></button>`).join('')}</div>`; p.querySelector('.fecha-x').onclick = fechar; }; pinta();
    p.onclick = (e) => { const o = e.target.closest('[data-fo]'); if (o) { S.forma = o.dataset.fo; salvar(); Som.um('pousa', 0.4); const y = p.scrollTop; pinta(); p.scrollTop = y; return; } const b = e.target.closest('[data-v],[data-m]'); if (!b) return; if (b.dataset.v) v = +b.dataset.v; else { const m = b.dataset.m, o = m === 'plastico' ? -1 : S.time.indexOf(m); if (o >= 0) S.time[o] = S.time[v]; S.time[v] = m; salvar(); Som.um('pousa', 0.4); } pinta(); };
  }
  function ajustes() {
    const faixas = [pt() ? 'Sem música' : 'No music', 'Bossa Antigua', 'Casa Bossa Nova', 'BossaBossa'];
    const l = (n, b) => `<div class="linha"><span>${n}</span><span>${b}</span></div>`, b = (a, n, on) => `<button data-a="${a}" class="${on ? 'on' : ''}">${n}</button> `; const p = papel(`${X()}<h2>${t('ajustes')}</h2>${l(t('som'), b('som', t(Comum.mudo ? 'mudo' : 'ligado'), !Comum.mudo))}${l(pt() ? 'Vibração' : 'Vibration', b('vibrar', t(Comum.vibracao() ? 'ligado' : 'mudo'), Comum.vibracao()))}
      <label class="linha">${t('musica')}<select id="faixa">${faixas.map((nome,i) => '<option value="'+i+'" '+(Som.faixa===i?'selected':'')+'>'+nome+'</option>').join('')}</select></label><div class="linha" style="flex-wrap:wrap;padding:8px 0"><span>${t('previsao')}</span><span>${b('nova', t('pNova'), S.prever !== 'sempre')}${b('sempre', t('pSempre'), S.prever === 'sempre')}</span></div>${l(t('idioma'), b('pt', 'Português', pt()) + b('en', 'English', !pt()))}<div class="linha"><button data-a="zero">${t('apagar')}</button></div><p class="cred">${t('credito')} <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>Barlow Condensed · Shrikhand · Kalam · SIL OFL 1.1<br><a href="https://aethysapps.github.io/kitchen-table-cup/privacy.html">${pt()?'Política de privacidade':'Privacy policy'}</a></p><p style="opacity:.7;margin-top:6px">${t('versao')}</p>`); let certo = false;
    p.querySelector('#faixa').onchange = e => Som.trocarMusica(Number(e.target.value));
    p.onclick = (e) => { const q = e.target.closest('[data-a]'); if (!q) return; const a = q.dataset.a; Som.um('clique', 0.4); if (a === 'som') Comum.mutar(!Comum.mudo); else if (a === 'vibrar') Comum.alternar(); else if (a === 'nova' || a === 'sempre') { S.prever = a; salvar(); } else if (a === 'zero') { if (!certo) { certo = true; q.textContent = t('certeza'); return; } for (const k in S) delete S[k]; Object.assign(S, NOVO()); salvar(); return inicio(); } else { Comum.trocarIdioma(a, 'ktc.idioma'); inicio(); } ajustes(); };
  }

  folha.addEventListener('click', (e) => { if (e.target === folha && folha.querySelector('.fecha-x')) folha.querySelector('.fecha-x').click(); });

  window.pausar = () => { parar = true; cancelar(); }; window.retomar = () => { parar = false; ultimo = performance.now(); acordar(); };
  window.voltar = () => { if (!folha.hidden && folha.querySelector('.fecha-x')) { folha.querySelector('.fecha-x').click(); return true; } if (E) { parede(E.liga); return true; } if ( !folha.hidden || !$('#parede').hidden) { inicio(); return true; } return false; };
  if (window.ARTE?.parede) $('#parede').style.background = `url(${window.ARTE.parede}) 50% 50%/cover`; if (window.ARTE?.['folha-copa']) document.documentElement.style.setProperty('--folha', `url(${window.ARTE['folha-copa']})`);
  document.fonts.load('400 40px Shrikhand').then(() => { sujo = 3; acordar(); }); document.fonts.load('700 20px "Barlow Condensed"'); document.fonts.load('400 16px Kalam'); inicio();
})();
