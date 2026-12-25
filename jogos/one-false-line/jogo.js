(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const por = Object.fromEntries(VERBETES.map((v) => [v.id, v]));
  const PRE = 'ofl_';
  const ler = (k, d) => Comum.ls.ler(PRE + k, d), gravar = (k, v) => Comum.ls.gravar(PRE + k, v);
  Comum.usarTextos({
    pt: { album: 'Seu livro', c_aprendiz: 'Aprendiz', c_conferente: 'Conferente', c_revisor: 'Revisor', c_redator: 'Redator', c_editor: 'Editor', c_chefe: 'Editor-chefe', c_mestre: 'Dono da enciclopédia',
      p_lupa: 'Lupa', p_rubra: 'Capa vermelha', p_lupa2: 'Segunda lupa', p_noite: 'Capa azul', p_lapis: 'Lápis dourado', p_ouro: 'Capa dourada',
      d_lupa: 'Uma por edição. Ela confirma uma das frases verdadeiras, e aí sobram três.', d_rubra: 'Seu livro ganhou uma encadernação nova. Dá para trocar em “Seu livro”.', d_lupa2: 'Agora são duas lupas por edição.', d_noite: 'Mais uma encadernação para o seu livro.', d_lapis: 'Daqui em diante, seu risco é de ouro.', d_ouro: 'As 40 gravuras têm cor. O livro está completo.',
      gravuras: '{n} de {m} gravuras coloridas', faltaP: 'Falta {n} para ganhar: {p}', faltamP: 'Faltam {n} para ganhar: {p}', completo: 'Livro completo', subiu: 'Você subiu de cargo', usarCapa: 'Usar a capa nova', oba: 'Oba', encad: 'Encadernação', verde: 'verde', rubra: 'vermelha', noite: 'azul', ouro: 'dourada', trancada: 'Com {n} gravuras coloridas',
      gCor: 'A gravura ganhou cor e entrou no seu livro.', gOuro: 'Apostou 3 e acertou: gravura dourada!', gTinta: 'A gravura ficou sem cor. Ela volta em outra edição.', gJa: 'Esta já estava colorida.', usarLupa: 'Usar a lupa', lupaN: 'Lupa: {n}', lupaOk: 'A lupa confirmou: esta é verdade.', vazia: 'Ainda não vista', semCor: 'Sem cor', ajustes: 'Ajustes', comoJogar: 'Como jogar', som: 'Efeitos', ambiente: 'Lenha na lareira', musica: 'Música', ligado: 'Ligado', desligado: 'Desligado', idioma: 'Idioma', versao: 'Versão 4', pronto: 'Pronto', sub: 'Quatro frases por verbete. Uma é falsa.',
      abrir: 'Abrir a {n}ª edição', continuar: 'Continuar a {n}ª edição', misturar: 'Folhear misturado', facil: 'fácil', medio: 'médio', dificil: 'difícil', nivelDe: 'Nível {n}', todas: 'Você já abriu todas as edições.', mista: 'Misturada',
      indice: 'Índice', voltar: 'Voltar', pede: 'Uma destas frases é falsa. Toque nela.', certeza: 'Tem certeza? Aposte mais selos. Na dúvida, um só.', cuidado: 'Se os selos acabarem, a edição é recolhida.', riscar: 'Riscar', errata: 'Errata', rever: 'Ver a página', reler: 'Ler a errata', prox: 'Virar a página', fechar: 'Fechar a edição', fonte: 'Fonte: {a}', copiarLink: 'Copiar link', copiado: 'Copiado', abrirFonte: 'abrir',
      certo: 'Era essa mesmo', errado: 'Essa era verdadeira', selos: 'selos', selo1: 'selo', acertos: 'de 5', copiar: 'Copiar resultado', capa: 'Ir à capa', entendi: 'Entendi', edicaoN: '{n}ª edição', pagina: '{i} de {n}', prancha: 'Prancha {r}', rec: 'Seu melhor nesta edição: {r}', denovo: 'Tentar de novo', fechada: 'fechada', jogarEd: 'Jogar',
      n0: 'Edição recolhida', n1: 'Revisão apressada', n2: 'Boa revisão', n3: 'Ótima revisão', n4: 'Edição impecável',
      t0: 'Seus selos acabaram antes do fim. Na dúvida, aposte só um.', t1: 'Algumas mentiras foram parar na gráfica.', t2: 'Passou pouca mentira.', t3: 'Quase nada escapou do seu lápis.', t4: 'Não passou nenhuma mentira.',
      r1: 'Cada verbete tem quatro frases. Três são verdade e uma é mentira.', r2: 'Toque na mentira e aposte de 1 a 3 selos nela. Só a primeira página não tem aposta.', r3: 'Acertou, ganha o que apostou. Errou, perde. Se os selos acabarem, a edição é recolhida.' },
    en: { album: 'Your book', c_aprendiz: 'Apprentice', c_conferente: 'Checker', c_revisor: 'Proofreader', c_redator: 'Writer', c_editor: 'Editor', c_chefe: 'Editor-in-chief', c_mestre: 'Owner of the encyclopedia',
      p_lupa: 'Magnifier', p_rubra: 'Red binding', p_lupa2: 'Second magnifier', p_noite: 'Blue binding', p_lapis: 'Golden pencil', p_ouro: 'Golden binding',
      d_lupa: 'One per edition. It confirms one of the true lines, which leaves three.', d_rubra: 'Your book has a new binding. You can change it in “Your book”.', d_lupa2: 'You now get two magnifiers per edition.', d_noite: 'One more binding for your book.', d_lapis: 'From now on you strike lines in gold.', d_ouro: 'All 40 plates have colour. The book is complete.',
      gravuras: '{n} of {m} plates in colour', faltaP: '{n} more to win: {p}', faltamP: '{n} more to win: {p}', completo: 'Book complete', subiu: 'You’ve been promoted', usarCapa: 'Use the new binding', oba: 'Nice', encad: 'Binding', verde: 'green', rubra: 'red', noite: 'blue', ouro: 'gold', trancada: 'With {n} plates in colour',
      gCor: 'The plate got its colours and went into your book.', gOuro: 'You bet 3 and got it: a golden plate!', gTinta: 'The plate stays without colour. It will be back in another edition.', gJa: 'This one was already in colour.', usarLupa: 'Use the magnifier', lupaN: 'Magnifier: {n}', lupaOk: 'The magnifier confirmed it: this one is true.', vazia: 'Not seen yet', semCor: 'No colour yet', ajustes: 'Settings', comoJogar: 'How to play', som: 'Effects', ambiente: 'Log fire', musica: 'Music', ligado: 'On', desligado: 'Off', idioma: 'Language', versao: 'Version 4', pronto: 'Done', sub: 'Four lines in every entry. One is false.',
      abrir: 'Open edition {n}', continuar: 'Resume edition {n}', misturar: 'Open a mixed edition', facil: 'easy', medio: 'medium', dificil: 'hard', nivelDe: 'Level: {n}', todas: 'You have opened every edition.', mista: 'Mixed',
      indice: 'Index', voltar: 'Back', pede: 'One of these lines is false. Tap it.', certeza: 'Sure? Bet more seals. In doubt? Just one.', cuidado: 'Run out of seals and the edition is withdrawn.', riscar: 'Strike it', errata: 'Errata', rever: 'See the page', reler: 'Read the errata', prox: 'Turn the page', fechar: 'Close the edition', fonte: 'Source: {a}', copiarLink: 'Copy link', copiado: 'Copied', abrirFonte: 'open',
      certo: 'You got it', errado: 'That one was true', selos: 'seals', selo1: 'seal', acertos: 'out of 5', copiar: 'Copy result', capa: 'Back to cover', entendi: 'Got it', edicaoN: 'Edition {n}', pagina: '{i} of {n}', prancha: 'Plate {r}', rec: 'Your best on this edition: {r}', denovo: 'Try again', fechada: 'locked', jogarEd: 'Play',
      n0: 'Edition withdrawn', n1: 'Rushed proofreading', n2: 'Good proofreading', n3: 'Fine proofreading', n4: 'Flawless edition',
      t0: 'You ran out of seals before the end. When in doubt, bet just one.', t1: 'A few lies made it to the printer.', t2: 'Only a few lies got through.', t3: 'Very little got past your pencil.', t4: 'Not a single lie got through.',
      r1: 'Every entry has four lines. Three are true and one is a lie.', r2: 'Tap the lie, then bet 1 to 3 seals on it. The very first page has no bet.', r3: 'Get it right and you win your bet. Get it wrong and you lose it. Run out of seals and the edition is withdrawn.' },
  }, PRE + 'idioma');
  const romano = (n) => { let r = ''; for (const [v, s] of [[40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += s; n -= v; } return r; };
  const L = () => Comum.idioma;

  // ---------- ícones
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONE = { ajuste: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'), volta: svg('<path d="M15 5l-7 7 7 7"/>'), lupa: svg('<circle cx="10" cy="10" r="6"/><path d="M14.500 14.500L21 21"/>') };
  $('bSair').innerHTML = $('bFechaIndice').innerHTML = $('bFechaBast').innerHTML = ICONE.volta; $('bAjustes').innerHTML = ICONE.ajuste;

  // ---------- sons gravados: papel, lápis, carimbo (sons.js)
  const A = Amostras;
  // o volume de cada um já vem acertado no arquivo; o mesmo som não repete em 60 ms
  const ultimoToque = {};
  const toca = (n, o = {}) => { if (!ler('efeitos', true)) return; const q = performance.now(); if (q - (ultimoToque[n] ?? -1e3) < 60) return; ultimoToque[n] = q; A.tocar(n, { v: 1, var: 0.03, ...o }); };
  const ESCALA = [0, 2, 4, 7, 9]; // pentatônica: sobe um degrau a cada acerto seguido
  const som = {
    toque() { toca('botao'); Comum.vibrar(8, 60); },
    lapis() { toca('lapis', { var: 0.08 }); Comum.vibrar(10, 60); },
    pagina() { toca('pagina'); },
    gaveta() { toca('gaveta'); },
    cera(n) { toca('selo', { var: 0, tom: 2 ** (ESCALA[n - 1] / 12) }); Comum.vibrar(10, 40 + n * 30); },
    carimbo() { toca('carimbo'); Comum.vibrar(30, 150); },
    acerto(n) { toca('acerto', { var: 0, tom: 2 ** (ESCALA[Math.min(n, 5) - 1] / 12), em: 0.2 }); },
    erro() { toca('erro', { var: 0, em: 0.24 }); },
    errata() { toca('errata'); },
    fim() { toca('fim', { var: 0 }); },
    recolhida() { toca('recolhida', { var: 0 }); },
  };
  // fundo: começa no primeiro toque; ambiente e música têm botão próprio
  const FUNDO = { ambiente: 0.35, musica: 0.26 }, lacos = {}; let tocou = false;
  function fundo() {
    if (!tocou) return;
    for (const n in FUNDO) {
      if (ler(n, true) && !lacos[n]) lacos[n] = A.laco(n === 'musica' && ler('faixa',0) ? 'musica@'+ler('faixa',0) : n, { v: FUNDO[n] });
      else if (!ler(n, true) && lacos[n]) { lacos[n].parar(0.8); delete lacos[n]; }
    }
  }
  addEventListener('click', () => { if (!tocou) { tocou = true; fundo(); } }, { capture: true });

  // ---------- estado: feitas = { edição: melhor resultado }, aberta = última liberada
  let partida = null, edicao = 0, sel = -1, aposta = 1, tela = 'capa';
  const TOTAL = Regras.edicoes(VERBETES), nivel = (e) => Comum.t(por[Regras.daEdicao(VERBETES, e)[0]].n);
  const feitas = () => ler('feitas2', {});
  const proximaEdicao = () => { const f = feitas(); for (let e = 1; e <= TOTAL; e++) if (f[e] == null) return e; return 0; };
  const nomeEdicao = (e) => (e ? Comum.t('edicaoN', { n: e }) : Comum.t('mista'));
  const salvar = () => gravar('partida2', partida && !Regras.acabou(partida) ? { e: edicao, p: partida } : null);
  const salva = () => { const s = ler('partida2', null); return s && s.p && Array.isArray(s.p.ids) && s.p.ids.every((id) => por[id]) ? s : null; };

  // ---------- progressão: gravuras que ganham cor, cargo, lupa e encadernações
  const CAPAS = ['verde', 'rubra', 'noite', 'ouro'];
  const gravuras = () => ler('gravuras', null) || Object.fromEntries(Object.entries(ler('vistos2', {})).filter(([k]) => por[k]).map(([k, v]) => [k, v === 2 ? 2 : 1]));
  const cores = () => Regras.coloridas(gravuras());
  const vestir = () => { const c = ler('encad', 'verde'); document.documentElement.dataset.capa = c === 'verde' || Regras.tem(cores(), c) ? c : 'verde'; document.documentElement.classList.toggle('lapisOuro', Regras.tem(cores(), 'lapis')); };
  function placar(nome, conta, barra, prox) {
    const n = cores(), k = Regras.cargo(n), c = Regras.CARGOS[k], x = Regras.CARGOS[k + 1];
    nome.textContent = Comum.t('c_' + c.id); conta.textContent = Comum.t('gravuras', { n, m: VERBETES.length });
    const total = Regras.CARGOS.at(-1).n; barra.style.width = n / total * 100 + '%'; const cx = barra.parentElement; cx.querySelectorAll('u').forEach((e) => e.remove()); Regras.CARGOS.slice(1, -1).forEach((q) => { const u = document.createElement('u'); u.style.left = q.n / total * 100 + '%'; if (n >= q.n) u.className = 'foi'; cx.append(u); }); prox.textContent = x ? Comum.t(x.n - n === 1 ? 'faltaP' : 'faltamP', { n: x.n - n, p: Comum.t('p_' + x.premio) }) : Comum.t('completo');
  }
  const FIG = { lupa: '<svg viewBox="0 0 120 120"><circle cx="48" cy="48" r="32" fill="#dfeef0" stroke="#b79a55" stroke-width="9"/><path d="M34 40q6-12 20-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M73 73l30 30" stroke="#5a3a1c" stroke-width="14" stroke-linecap="round"/><path d="M71 71l7 7" stroke="#b79a55" stroke-width="12"/></svg>', lapis: '<svg viewBox="0 0 120 120"><path d="M20 100l8-24 58-58 16 16-58 58z" fill="#d9b24c" stroke="#7d5f1c" stroke-width="2.500"/><path d="M20 100l8-24 16 16z" fill="#f1dfb8" stroke="#7d5f1c" stroke-width="2.500"/><path d="M20 100l3-9 6 6z" fill="#b8860b"/><path d="M28 76l58-58 5 5-58 58z" fill="#f3d57e"/><path d="M78 26l16 16" stroke="#7d5f1c" stroke-width="5"/></svg>' };
  const livroFig = (c) => `<span class="livrinho c-${c}"></span>`;
  function premiar(k, depois) {
    const c = Regras.CARGOS[k], capaNova = CAPAS.includes(c.premio); $('prAntes').textContent = Comum.t('subiu'); $('prNome').textContent = Comum.t('c_' + c.id);
    $('prFig').innerHTML = capaNova ? livroFig(c.premio) : FIG[c.premio.replace('2', '')]; $('prTexto').innerHTML = `<b>${Comum.t('p_' + c.premio)}.</b> ${Comum.t('d_' + c.premio)}`;
    $('bFechaPremio').textContent = Comum.t(capaNova ? 'usarCapa' : 'oba'); $('bFechaPremio').onclick = () => { if (capaNova) gravar('encad', c.premio); vestir(); som.toque(); $('premio').hidden = true; depois?.(); };
    $('premio').hidden = false; som.fim(); Comum.vibrar(60, 160); vestir();
  }
  /** a folha de agora se curva, mostra o verso e passa por cima da lombada; a seguinte ja esta embaixo */
  let virada = null;
  function virar(depois) {
    virada?.(); som.pagina(); const f = document.querySelector('.tela:not([hidden]) > .folha'); if (!f || Comum.calmo()) return depois();
    const q = f.getBoundingClientRect(), N = 14, w = q.width / N, molde = f.cloneNode(true), rolos = [...f.querySelectorAll('.rolo,ol')].map((e) => e.scrollTop);
    // as copias guardam os id de proposito: o estilo depende deles, e getElementById acha sempre a original, que vem antes no documento
    const caixa = document.createElement('div'); caixa.className = 'virando'; caixa.setAttribute('aria-hidden', 'true'); caixa.inert = true;
    Object.assign(caixa.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px' });
    const tiras = []; let pai = caixa;
    for (let k = 0; k < N; k++) {
      const t = document.createElement('div'), frente = document.createElement('div'), copia = k ? molde.cloneNode(true) : molde, luz = document.createElement('i'), verso = document.createElement('div');
      t.className = 'tirav'; frente.className = 'frente'; verso.className = 'verso'; t.style.width = w + 0.6 + 'px'; t.style.left = k ? w + 'px' : '0';
      Object.assign(copia.style, { position: 'absolute', margin: 0, left: -k * w + 'px', top: 0, width: q.width + 'px', height: q.height + 'px', maxWidth: 'none', maxHeight: 'none', animation: 'none' });
      frente.append(copia, luz); t.append(frente, verso); pai.append(t); tiras.push({ t, luz, verso }); pai = t;
    }
    depois(); document.body.append(caixa); caixa.querySelectorAll('.frente > *').forEach((c) => { if (c.tagName !== 'I') c.querySelectorAll('.rolo,ol').forEach((e, i) => { e.scrollTop = rolos[i] || 0; }); });
    const T = 1150, ini = performance.now(); let vivo = true; const acaba = virada = () => { vivo = false; caixa.remove(); if (virada === acaba) virada = null; };
    const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    (function quadro(ag) {
      if (!vivo) return; const x = Math.min(1, Math.max(0, (ag - ini) / T)); if (x >= 1) return acaba();
      const base = -172 * suave((x - 0.12) / 0.88), dobra = -95 * Math.sin(Math.PI * Math.min(1, x * 1.15)) * (1 - x * 0.6) / (N - 1); let ang = base, antes = base; // a ponta sai antes da lombada
      tiras.forEach((o, k) => { if (k) ang += dobra; o.t.style.transform = `rotateY(${(k ? dobra : base).toFixed(2)}deg)`; const so = (g) => Math.abs(Math.sin(g * Math.PI / 180)), a = so(antes), b = so(ang); antes = ang; o.luz.style.background = `linear-gradient(90deg, rgba(43,26,8,${(a * 0.38).toFixed(3)}), rgba(43,26,8,${(b * 0.38).toFixed(3)}))`; o.verso.style.background = `linear-gradient(270deg, rgba(43,26,8,${(a * 0.3).toFixed(3)}), rgba(43,26,8,${(b * 0.3).toFixed(3)})), #eadfc6`; });
      caixa.style.opacity = x > 0.86 ? (1 - x) / 0.14 : 1; requestAnimationFrame(quadro);
    })(ini);
  }

  function mostrar(qual) {
    tela = qual;
    for (const id of ['capa', 'verbete', 'fim', 'indice', 'bastidores']) $(id).hidden = id !== qual;
  }
  function capa() {
    $('tFaixa').textContent = L() === 'pt' ? 'Faixa' : 'Track';
    $('vFaixa').textContent = (L() === 'pt' ? ['Satie','Fim de edição','Piano e cello'] : ['Satie','Final edition','Piano & cello'])[ler('faixa',0)];
    $('bFaixa').onclick = () => {
      gravar('faixa',(ler('faixa',0)+1)%3);
      gravar('musica',true);
      lacos.musica?.parar(.4);
      delete lacos.musica;
      fundo(); capa();
    };
    mostrar('capa');
    const s = salva(), e = s ? s.e : proximaEdicao();
    $('edicaoTxt').textContent = e ? Comum.t('nivelDe', { n: nivel(e) }) : Comum.t(s ? 'mista' : 'todas');
    $('bHoje').textContent = !e ? Comum.t('misturar') : Comum.t(s ? 'continuar' : 'abrir', { n: e });
    placar($('cargoNome'), $('cargoConta'), $('cargoBarra'), $('cargoProx')); vestir();
    $('bBastidores').hidden = L() !== 'pt';
    for (const [b, k] of [['vSom', 'efeitos'], ['vAmbiente', 'ambiente'], ['vMusica', 'musica']]) $(b).textContent = Comum.t(ler(k, true) ? 'ligado' : 'desligado'); $('vIdioma').textContent = L() === 'pt' ? 'Português' : 'English';
  }
  function comecar(e) {
    edicao = e; relendo = false;
    partida = Regras.nova(e ? Regras.daEdicao(VERBETES, e) : Regras.misturada(VERBETES, ler('vistos2', {})), e === 1);
    partida.lupas = Regras.lupasPorEdicao(cores()); partida.antes = cores();
    salvar(); pagina();
  }
  function abrirPrincipal() {
    const s = salva(); if (!s) return comecar(proximaEdicao());
    edicao = s.e; partida = s.p; relendo = false;
    // recarregada depois do lance: passa à página seguinte
    if (partida.lances.length > partida.i) Regras.proximo(partida);
    if (Regras.acabou(partida)) fim(); else pagina();
  }

  function pagina() {
    const v = por[partida.ids[partida.i]], tx = v[L()], feito = partida.lances.length > partida.i ? partida.lances[partida.i] : null;
    mostrar('verbete');
    sel = -1; aposta = Math.min(aposta, Regras.apostaMaxima(partida)) || 1;
    $('errata').hidden = true; $('errata').classList.remove('espiando');
    $('guiaCat').textContent = nomeEdicao(relendo ? v.ed : edicao);
    $('guiaNum').textContent = Comum.t('pagina', { i: partida.i + 1, n: partida.ids.length });
    $('nSelos').textContent = partida.selos; $('bolsa').style.visibility = partida.livre || relendo || Regras.semAposta(partida) ? 'hidden' : '';
    $('titulo').textContent = tx.t;
    const temFoto = PRANCHAS.includes(v.id), im = $('est'), or = $('ornamento'), g = gravuras()[v.id] || 0;
    im.hidden = !temFoto; or.hidden = temFoto; or.innerHTML = '';
    const ornar = () => { im.hidden = true; or.hidden = false; or.innerHTML = Ornamento.desenhar(tx.t, VERBETES.indexOf(v), or.clientHeight / or.clientWidth); };
    im.className = 'est' + (g >= 2 ? ' colorida' : ''); $('prancha').classList.toggle('ouro', g === 3); $('img').onerror = ornar;
    if (temFoto) $('img').src = $('imgCor').src = `img/v/${v.id}.webp`; else requestAnimationFrame(ornar);
    $('legenda').textContent = Comum.t('prancha', { r: romano(VERBETES.indexOf(v) + 1) });
    const ol = $('frases'); ol.innerHTML = ''; ol.classList.remove('fechado'); ol.scrollTop = 0;
    tx.f.forEach((f, i) => {
      const li = document.createElement('li'); li.tabIndex = 0; li.innerHTML = '<span><em></em></span>'; li.querySelector('em').textContent = f;
      li.onclick = () => escolher(i); li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(i); } };
      ol.appendChild(li);
    });
    $('aposta').hidden = true; $('pede').hidden = false; $('pede').textContent = Comum.t('pede'); lupa();
    if (partida.lupa?.i === partida.i) $('frases').children[partida.lupa.k].classList.add('verdade');
    if (feito) revelar(feito, false);
  }
  function lupa() { const b = $('bLupa'), n = partida.lupas || 0; b.hidden = relendo || !n || partida.lances.length > partida.i || partida.lupa?.i === partida.i; b.innerHTML = ICONE.lupa + `<span>${Comum.t(n > 1 ? 'lupaN' : 'usarLupa', { n })}</span>`; }
  function usarLupa() {
    const k = Regras.usarLupa(partida, por[partida.ids[partida.i]]); if (k < 0) return; const li = $('frases').children[k]; som.gaveta(); Comum.vibrar(14, 80); li.classList.add('verdade');
    if (sel === k) { sel = -1; li.classList.remove('marcada'); $('aposta').hidden = true; } $('pede').hidden = false; $('pede').textContent = Comum.t('lupaOk'); li.scrollIntoView({ block: 'nearest' }); lupa(); salvar();
  }
  function escolher(i) {
    if (partida.lances.length > partida.i || (partida.lupa?.i === partida.i && partida.lupa.k === i)) return;
    if (sel === i) return;
    sel = i; som.lapis();
    [...$('frases').children].forEach((li, k) => li.classList.toggle('marcada', k === i));
    // ajuda de uma linha, só na hora em que serve: a primeira aposta e quando os selos estão no fim
    const dica = Regras.semAposta(partida) ? '' : partida.estreia && partida.i === 1 ? 'certeza' : edicao && edicao <= 2 && partida.selos <= 3 ? 'cuidado' : '';
    $('pede').hidden = !dica; if (dica) $('pede').textContent = Comum.t(dica);
    if ($('aposta').hidden) { $('aposta').hidden = false; desenharSelos(); }
    $('frases').children[i].scrollIntoView({ block: 'nearest' });
  }
  function desenharSelos() {
    const max = Regras.apostaMaxima(partida); aposta = Math.min(aposta, max);
    const c = $('selos'); c.innerHTML = ''; c.hidden = Regras.semAposta(partida); if (c.hidden) { aposta = 1; return; }
    for (let n = 1; n <= 3; n++) {
      const b = document.createElement('button'); b.className = 'selo' + (n <= aposta ? ' on' : ''); b.disabled = n > max;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', n === aposta); b.setAttribute('aria-label', `${n} ${Comum.t(n === 1 ? 'selo1' : 'selos')}`);
      b.innerHTML = `<i></i>${n}`;
      b.onclick = () => { aposta = n; [...c.children].forEach((x, k) => { x.classList.toggle('on', k < n); x.setAttribute('aria-checked', k === n - 1); }); som.cera(n); };
      c.appendChild(b);
    }
  }
  function riscar() {
    if (sel < 0 || partida.lances.length > partida.i) return;
    const v = por[partida.ids[partida.i]];
    Regras.lance(partida, v, sel, aposta);
    const g = gravuras(), vistos = ler('vistos2', {}); vistos[v.id] = partida.lances[partida.i].certo ? 2 : 1; gravar('vistos2', vistos); // gravuras() antes: sem progresso salvo, ela parte de vistos2
    const antes = g[v.id] || 0, vale = Regras.valeGravura(partida.lances[partida.i]); g[v.id] = Math.max(antes, vale); gravar('gravuras', g); partida.gravura = { antes, vale }; $('bLupa').hidden = true;
    gravar('partida2', { e: edicao, p: partida }); som.carimbo();
    if (partida.lances[partida.i].certo) som.acerto(Regras.seguidos(partida)); else som.erro();
    revelar(partida.lances[partida.i], true);
  }
  function revelar(l, animar) {
    const v = por[partida.ids[partida.i]], ol = $('frases');
    ol.classList.add('fechado');
    [...ol.children].forEach((li, k) => { li.classList.remove('marcada'); li.classList.toggle('falsa', k === v.x); li.classList.toggle('certa', k === l.frase && !l.certo); });
    $('aposta').hidden = true; $('pede').hidden = true;
    $('nSelos').textContent = partida.selos;
    const b = $('bolsa'); if (!partida.livre && !relendo) b.style.visibility = ''; b.classList.remove('pula'); if (animar) { void b.offsetWidth; b.classList.add('pula'); }
    if (animar && l.certo) setTimeout(() => { $('est').classList.add('pintando', 'colorida'); $('prancha').classList.toggle('ouro', gravuras()[v.id] === 3); }, 350);
    const abre = () => {
      if (tela !== 'verbete' || por[partida.ids[partida.i]] !== v) return;
      $('veredito').className = 'veredito ' + (l.certo ? 'bom' : 'mau');
      $('veredito').textContent = relendo ? v[L()].t : Comum.t(l.certo ? 'certo' : 'errado') + (partida.livre || (!l.certo && Regras.semAposta(partida)) ? '' : `: ${l.certo ? '+' : '−'}${l.aposta} ${Comum.t(l.aposta === 1 ? 'selo1' : 'selos')}`);
      if (!relendo && partida.gravura) { const { antes, vale } = partida.gravura, s = document.createElement('small'); s.textContent = Comum.t(vale === 1 ? (antes >= 2 ? 'gJa' : 'gTinta') : vale > antes ? (vale === 3 ? 'gOuro' : 'gCor') : 'gJa'); $('veredito').append(s); }
      $('correcao').textContent = v[L()].c;
      $('trecho').hidden = L() !== 'en'; $('trecho').textContent = L() === 'en' ? v.q : '';
      const f = $('fontes'); f.innerHTML = '';
      for (const s of v.fontes) {
        const d = document.createElement('div'); const nome = document.createElement('span'); nome.textContent = Comum.t('fonte', { a: s.a }); d.appendChild(nome);
        if (!window.Casca) { const a = document.createElement('a'); a.href = s.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = Comum.t('abrirFonte'); d.appendChild(a); }
        const c = document.createElement('button'); c.textContent = Comum.t('copiarLink'); c.onclick = () => copiar(s.u, c); d.appendChild(c);
        f.appendChild(d);
      }
      $('bProx').textContent = Comum.t(relendo ? 'indice' : partida.i + 1 >= partida.ids.length || Regras.recolhida(partida) ? 'fechar' : 'prox');
      $('bRever').textContent = Comum.t('rever');
      $('errata').hidden = false; $('errata').classList.remove('espiando'); $('errata').querySelector('.rolo').scrollTop = 0;
      if (animar) { som.errata(); if (!l.certo) Comum.vibrar(60, 120); }
    };
    if (animar) setTimeout(abre, Comum.calmo() ? 100 : l.certo ? 1500 : 900); else abre();
  }
  function copiar(texto, botao) {
    const ok = () => { botao.textContent = Comum.t('copiado'); som.toque(); };
    const manual = () => { const s = document.createElement('span'); s.className = 'url'; s.textContent = texto; botao.replaceWith(s); getSelection().selectAllChildren(s); };
    if (window.Casca?.compartilhar) { window.Casca.compartilhar(texto); return; }
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(texto).then(ok, manual); else manual();
  }
  function seguir() {
    if (Regras.proximo(partida)) virar(() => { salvar(); pagina(); }); else virar(() => { salvar(); fim(); });
  }
  function fim() {
    mostrar('fim');
    const n = Regras.nota(partida), f = feitas();
    if (n && edicao) { f[edicao] = Math.max(f[edicao] || 0, partida.selos); gravar('feitas2', f); }
    $('fimTitulo').textContent = Comum.t('n' + n);
    $('fimSelos').textContent = partida.selos; $('fimSelos').nextElementSibling.textContent = Comum.t(partida.livre ? 'acertos' : partida.selos === 1 ? 'selo1' : 'selos');
    $('fimTexto').textContent = Comum.t('t' + (n === 4 && partida.lances.some((l) => !l.certo) ? 3 : n));
    const m = $('medalha'); m.classList.toggle('zero', n === 0); m.style.animation = 'none'; void m.offsetWidth; m.style.animation = '';
const g = gravuras(), c = $('fimGravuras'); c.innerHTML = '';
    partida.lances.forEach((l, i) => { const v = por[partida.ids[i]], d = document.createElement('div'); d.innerHTML = '<b></b><span></span>'; d.prepend(selinho(v, l.certo ? Regras.valeGravura(l) : 1)); d.style.animationDelay = 0.35 + i * 0.12 + 's'; d.className = l.certo ? '' : 'errou'; d.children[1].textContent = v[L()].t; d.children[2].textContent = (l.certo ? '✓' : '✗') + (partida.livre || (!l.certo && Regras.semAposta(partida, i)) ? '' : (l.certo ? ' +' : ' −') + l.aposta); c.append(d); });
    $('fimCargo').innerHTML = '<span class="linhac"><b></b><i></i></span><span class="barra"><i></i></span><small></small>'; { const f0 = $('fimCargo'); placar(f0.querySelector('b'), f0.querySelector('.linhac i'), f0.querySelector('.barra i'), f0.querySelector('small')); }
    const k = Regras.cargo(cores()), visto = ler('cargoVisto', Regras.cargo(partida.antes || 0)); if (k > visto) { gravar('cargoVisto', k); let q = visto + 1; const um = () => { if (q <= k) premiar(q++, () => setTimeout(um, 250)); }; setTimeout(() => { if (tela === 'fim') um(); }, Comum.calmo() ? 100 : 1500); }
    $('fimRec').textContent = edicao && f[edicao] > partida.selos ? Comum.t('rec', { r: f[edicao] }) : '';
    const e = proximaEdicao(); $('bDeNovo').textContent = !n ? Comum.t('denovo') : e ? Comum.t('abrir', { n: e }) : Comum.t('misturar');
    $('bDeNovo').onclick = () => virar(() => comecar(n ? e : edicao));
    $('bCopiar').textContent = Comum.t('copiar');
    if (n) som.fim(); else som.recolhida();
  }
  /** miniatura da gravura no estado em que está no livro */
  function selinho(v, g) { const m = document.createElement('i'); m.className = 'mini-g g' + g; if (g) { const x = new Image(); x.loading = 'lazy'; x.alt = ''; x.src = `img/v/${v.id}.webp`; m.append(x); } else m.textContent = '?'; return m; }
  function indice() {
    mostrar('indice');
    const g = gravuras(), f = feitas(), c = $('listaIndice'), libera = proximaEdicao() || TOTAL, n = cores(); c.innerHTML = '';
    $('contagem').textContent = `${n}/${VERBETES.length}`;
    const p = document.createElement('div'); p.className = 'cargo'; p.innerHTML = '<span class="linhac"><b></b><i></i></span><span class="barra"><i></i></span><small></small>'; c.append(p); placar(p.querySelector('b'), p.querySelector('.linhac i'), p.querySelector('.barra i'), p.querySelector('small'));
    const e0 = document.createElement('div'); e0.className = 'encad'; e0.innerHTML = `<small>${Comum.t('encad')}</small>`; const fala = e0.firstChild;
    for (const k of CAPAS) { const b = document.createElement('button'), ok = k === 'verde' || Regras.tem(n, k), x = Regras.CARGOS.find((q) => q.premio === k); b.innerHTML = livroFig(k); b.className = (ok ? '' : 'nao') + (document.documentElement.dataset.capa === k ? ' on' : ''); b.setAttribute('aria-label', Comum.t(k)); b.onclick = () => { som.toque(); if (!ok) { fala.textContent = Comum.t('trancada', { n: x.n }); return; } gravar('encad', k); vestir(); [...e0.querySelectorAll('button')].forEach((y) => y.classList.toggle('on', y === b)); fala.textContent = Comum.t('encad'); }; e0.append(b); } c.append(e0);
    for (let e = 1; e <= TOTAL; e++) {
      const h = document.createElement('h4'), nome = document.createElement('span'); nome.textContent = `${nomeEdicao(e)}, ${Comum.t('nivelDe', { n: nivel(e) }).toLowerCase()}`; h.append(nome); c.appendChild(h);
      if (e > libera) { const x = document.createElement('i'); x.textContent = Comum.t('fechada'); h.append(x); h.className = 'trancada'; }
      else { const j = document.createElement('button'); j.className = 'ligado'; j.textContent = Comum.t('jogarEd'); j.onclick = () => virar(() => comecar(e)); h.append(j); }
      const gr = document.createElement('div'); gr.className = 'grade'; c.append(gr);
      for (const id of Regras.daEdicao(VERBETES, e)) { const v = por[id], b = document.createElement('button'), t = document.createElement('span'); t.textContent = g[id] ? v[L()].t : ''; b.append(selinho(v, g[id] || 0), t); b.disabled = !g[id]; b.setAttribute('aria-label', g[id] ? v[L()].t + (g[id] === 1 ? ', ' + Comum.t('semCor') : '') : Comum.t('vazia')); b.onclick = () => reler(v); gr.append(b); }
    }
  }
  // releitura de um verbete já visto: mostra a página já corrigida
  let relendo = false;
  function reler(v) {
    relendo = true; som.pagina();
    partida = { ids: [v.id], i: 0, livre: true, selos: 0, lances: [{ frase: v.x, aposta: 1, certo: true }] };
    pagina(); $('guiaNum').textContent = '';
  }
  const sairDaReleitura = () => { relendo = false; partida = null; indice(); };
  // bastidores: todos os verbetes com a resposta e o porquê (só em português)
  function bastidores() {
    mostrar('bastidores');
    const c = $('listaBast'); c.innerHTML = '';
    const el = (pai, tag, texto, classe) => { const x = document.createElement(tag); if (texto) x.textContent = texto; if (classe) x.className = classe; pai.appendChild(x); return x; };
    el(c, 'p', 'Contém as respostas. A frase riscada é a falsa.', 'aviso');
    for (let e = 1; e <= TOTAL; e++) {
      const h = el(c, 'h4'); el(h, 'span', `${e}ª edição, nível ${nivel(e)}`); const j = el(h, 'button', 'Jogar', 'ligado'); j.onclick = () => { som.pagina(); comecar(e); };
      el(c, 'p', e === 1 ? 'Começa com 5 selos. A 1ª página não tem aposta e errar não custa nada; da 2ª em diante, aposta de 1 a 3.' : e === 2 ? 'Mesmas regras. Avisa quando os selos estão no fim.' : e === 3 ? 'As mentiras ficam mais parecidas com as verdades.' : e === 6 ? 'A mentira muda só um detalhe.' : 'Mesmas regras.', 'nota');
      for (const id of Regras.daEdicao(VERBETES, e)) {
        const v = por[id], d = el(c, 'div', '', 'ficha'); el(d, 'b', v.pt.t);
        v.pt.f.forEach((x, k) => el(d, 'p', x, k === v.x ? 'falsa' : '')); el(d, 'p', v.pt.c, 'porque'); el(d, 'p', v.fontes.map((x) => x.a).join('; '), 'nota');
      }
    }
    c.scrollTop = 0;
  }

  $('bHoje').onclick = () => virar(abrirPrincipal); $('bLupa').onclick = usarLupa; $('bCargo').onclick = () => { som.gaveta(); indice(); };
  $('bIndice').onclick = () => { som.gaveta(); indice(); };
  $('bBastidores').onclick = () => { som.pagina(); bastidores(); };
  $('bCapa').onclick = () => { som.pagina(); capa(); };
  $('bFechaIndice').onclick = $('bFechaBast').onclick = () => { som.toque(); capa(); };
  $('bSair').onclick = () => { som.toque(); window.voltar(); };
  $('bRiscar').onclick = riscar;
  $('bProx').onclick = () => { if (relendo) { som.pagina(); sairDaReleitura(); } else seguir(); };
  $('bRever').onclick = () => { const e = $('errata'); e.classList.toggle('espiando'); $('bRever').textContent = Comum.t(e.classList.contains('espiando') ? 'reler' : 'rever'); som.toque(); };
  $('bCopiar').onclick = () => copiar(`One False Line, ${nomeEdicao(edicao)}\n${partida.lances.map((l) => (l.certo ? '✓' : '✗') + (partida.livre ? '' : l.aposta)).join(' ')}\n${partida.selos} ${Comum.t(partida.livre ? 'acertos' : 'selos')}`, $('bCopiar'));
  $('bAjustes').onclick = () => { som.toque(); $('ajustes').hidden = false; };
  $('bFechaAjustes').onclick = () => { som.toque(); $('ajustes').hidden = true; };
  $('bAjuda').onclick = () => { som.toque(); $('ajuda').hidden = false; };
  $('bFechaAjuda').onclick = () => { som.toque(); $('ajuda').hidden = true; };
  if (Comum.mudo) { gravar('efeitos', false); gravar('ambiente', false); gravar('musica', false); Comum.mutar(false); } // mudo da versão antiga
  for (const [b, k] of [['bSom', 'efeitos'], ['bAmbiente', 'ambiente'], ['bMusica', 'musica']]) $(b).onclick = () => { gravar(k, !ler(k, true)); fundo(); capa(); som.toque(); };
  $('bIdioma').onclick = () => { Comum.trocarIdioma(L() === 'pt' ? 'en' : 'pt', PRE + 'idioma'); som.toque(); capa(); };

  window.voltar = () => {
    if (!$('premio').hidden) { $('bFechaPremio').click(); return true; }
    for (const m of ['ajuda', 'ajustes']) if (!$(m).hidden) { $(m).hidden = true; return true; }
    if (tela === 'capa') return false;
    if (relendo) sairDaReleitura(); else capa();
    return true;
  };
  // lugar do jogo, para o comentário do painel chegar com o contexto
  window.contexto = () => {
    const v = tela === 'verbete' && partida && por[partida.ids[partida.i]]; // ao fechar a edição, a página já passou da última
    if (v) { return `${relendo ? 'Relendo' : nomeEdicao(edicao)}, página ${partida.i + 1}, ${v.pt.t}${$('errata').hidden ? '' : ', na errata'}`; }
    return tela === 'fim' ? `Fim da ${nomeEdicao(edicao)}` : { capa: 'Capa', indice: 'Índice', bastidores: 'Bastidores' }[tela];
  };
  window.pausar = () => {}; window.retomar = () => {};
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') window.voltar();
    if (tela === 'verbete' && ['1', '2', '3', '4'].includes(e.key)) escolher(+e.key - 1);
  });
  capa();
})();
