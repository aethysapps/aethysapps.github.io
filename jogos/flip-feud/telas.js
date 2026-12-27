// Home, Journey, troupe, how to play, results.
const Telas = (() => {
  'use strict';
  const { t, ls } = Comum, tela = document.getElementById('tela'), folha = document.getElementById('folha'), el = Luta.el, V = Rivais, BICHOS = Object.keys(Regras.CRIATURAS);
  const zero = () => ({ feitos: 0, volta: 0, colecao: [...V.INICIAIS], equipe: V.INICIAIS.slice(0, 5), estrelas: {}, vitorias: {}, seguidas: {}, comeca: 0, premio: null, vistos: {}, conhecidos: {}, lidas: {}, poderes: [], usa: { A: [], P: [] }, novoPoder: null });
  let S = { ...zero(), ...ls.ler('ff-salvo', {}) }, onde = 'inicio', fechaFolha = null;
  const PO = Regras.PODERES, TODOS = V.RIVAIS.map((r) => r.poder), DE = Object.fromEntries(V.RIVAIS.map((r, i) => [r.poder, i])), vagas = () => V.vagas(S.poderes.length), levando = () => [...S.usa.A, ...S.usa.P];
  const quadro = () => { if (S.poderes.length) document.body.dataset.naipes = 1; else delete document.body.dataset.naipes; };
  // progress from before the powers existed: whoever was beaten hands theirs over
  if (!S.poderes.length && (S.volta || S.feitos)) { S.poderes = S.volta ? [...TODOS] : TODOS.slice(0, S.feitos); const v = vagas(); for (const k of ['A', 'P']) S.usa[k] = [...S.poderes].reverse().filter((p) => PO[p].tipo === k).slice(0, v[k]); ls.gravar('ff-salvo', S); }
  const guardada = () => ls.ler('ff-luta', null), largarLuta = () => ls.gravar('ff-luta', null);
  const salvar = () => ls.gravar('ff-salvo', S), tem = (id) => S.colecao.includes(id);
  const clique = (raiz, mapa) => raiz.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { Som.toque(); mapa[b.dataset.a]?.(b); }; });
  const cena = (n) => { document.body.dataset.cena = n; quadro(); Som.ambiente(); };
  function abrir(html, { classe = '', aoFechar = () => {} } = {}) {
    folha.innerHTML = `<div class="cartaz ${classe}">${html}</div>`; folha.hidden = false; fechaFolha = () => { folha.hidden = true; folha.innerHTML = ''; fechaFolha = null; aoFechar(); };
    folha.onclick = (e) => { if (e.target === folha) { Som.toque(); fechaFolha?.(); } }; if (!Comum.calmo()) folha.firstChild.animate([{ transform: 'translateY(24px) rotate(-1.5deg) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); return folha.firstChild;
  }
  const X = (rot = 'fechar', ic = 'fechar') => `<button class="redondo x" data-a="x" aria-label="${t(rot)}">${Fig.I[ic]}</button>`;
  const descr = Zoom.descr;

  // ---------- which cards show a power outside the fight
  const lib = () => V.poderes(S.feitos, S.volta), acorda = (id) => Regras.CRIATURAS[id].poder !== 'golpe' && lib().includes(Regras.CRIATURAS[id].poder);
  /** the troupe's monsters whose power is on in the next fight */
  const acesos = (eq = S.equipe) => V.acesos(eq, V.naMesa(S.feitos, S.volta)[0], lib(), Regras, V.RIVAIS[S.feitos].regra === 'trio');
  const daTrupe = (id, eq) => Fig.cartaAberta(id, { casa: 0, comum: !acesos(eq).includes(id) }), solta = (id) => Fig.cartaAberta(id, { comum: !acorda(id) });

  // ---------- home
  function inicio() {
    Luta.encerrar(); fechaFolha?.(); onde = 'inicio'; cena('inicio'); tela.className = 'inicio'; const g = guardada(), jo = S.feitos || S.volta ? t('jornada') : t('jogar');
    tela.innerHTML = `<div class="capa">${Fig.titulo()}<div class="botoes">${g ? `<button class="grande" data-a="segue">${t('seguirLuta')}</button>` : `<button class="grande" data-a="jornada">${jo}</button>`}
      <div class="par2${g ? ' tres3' : ''}">${g ? `<button data-a="jornada">${t('jornada')}</button>` : ''}<button data-a="pc">${t('computador')}</button><button data-a="dois">${t('dois')}</button></div>
      <button class="varal" data-a="poderes" aria-label="${t('poderes')} ${S.poderes.length}/12"><span>${TODOS.map((p) => Poderes.med(p, S.poderes.includes(p) ? '' : 'falta')).join('')}</span><b>${t('poderes')} ${S.poderes.length}/12</b></button><div class="rodinhas"><button class="redondo" data-a="ajuda" aria-label="${t('comoJogar')}">${Fig.I.ajuda}</button><button class="redondo" data-a="colecao" aria-label="${t('colecao')}">${Fig.I.quatro}</button><button class="redondo" data-a="musicas" aria-label="${t('musica')}">${Fig.I.musica}</button><button class="redondo" data-a="ajustes" aria-label="${t('ajustes')}">${Fig.I.ajustes}</button></div></div>
      ${Comum.idioma === 'pt' ? '<button class="bastidores" data-a="bast">Bastidores</button>' : ''}</div>`;
    clique(tela, { segue: continuar, jornada: () => (S.feitos || S.volta || S.seguidas[0] || g ? jornada() : lutarRival(0)), pc, dois, ajuda, colecao, poderes: () => albumPoderes(inicio), musicas, ajustes, bast: bastidores });
  }
  function pc() {
    const f = abrir(`${X()}<h2>${t('computador')}</h2><div class="opcoes">${['facil', 'medio', 'dificil'].map((n, i) => { const v = S.vitorias[n] || 0; return `<button class="opcao" data-a="${n}"><span class="cerebro">${'<i></i>'.repeat(i + 1)}</span><span><b>${t(n)}</b><small>${t('d' + n)}</small></span><em>${v ? (v === 1 ? t('vitoria1') : t('vitorias', { n: v })) : ''}</em></button>`; }).join('')}</div>`);
    clique(f, { x: () => fechaFolha(), ...Object.fromEntries(['facil', 'medio', 'dificil'].map((n) => [n, () => { fechaFolha(); rapida(n); }])) });
  }
  function dois() {
    const f = abrir(`${X()}<h2>${t('dois')}</h2><div class="opcoes">${['frente', 'lado'].map((n) => `<button class="opcao" data-a="${n}"><span class="ic">${Fig.I[n]}</span><span><b>${t(n)}</b><small>${t('d' + n)}</small></span></button>`).join('')}</div>`);
    clique(f, { x: () => fechaFolha(), frente: () => { fechaFolha(); dupla(true); }, lado: () => { fechaFolha(); dupla(false); } });
  }
  // one, two or three powers against the computer, two between friends; only kinds the Journey has already shown, plus the two simplest
  const mesa = (n) => ({ ...V.mesa({ facil: 1, medio: 2, dificil: 3 }[n] || 2, [...new Set(['escudo', 'cura', ...lib()])], Regras, Math.random), primeiro: (S.comeca = 1 - (S.comeca || 0)) });
  /** first time a power is seen: true once (the fight then acts it out over the card) */
  function nova(id, p) { const primeira = !S.vistos[p]; S.vistos[p] = 1; S.conhecidos[id] = 1; salvar(); return primeira; }
  const terminar = (op) => { if (!op.meta.ensaio) largarLuta(); };
  function opDe(m) {
    if (m.modo === 'pc') {
      const op = { meta: m, nivel: m.n, nomes: [t('voce'), t(m.r)], retratos: ['jog1', m.r], nova, aoFim: (g, e) => { terminar(op); if (g === 0) { S.vitorias[m.n] = (S.vitorias[m.n] || 0) + 1; salvar(); } fim({ g, e, op, deNovo: () => rapida(m.n), sair: inicio }); } }; return op;
    }
    if (m.modo === 'dois') { const op = { meta: m, frente: m.frente, nomes: [t('vermelho'), t('azul')], retratos: ['jog1', 'jog2'], aoFim: (g, e) => { terminar(op); fim({ g, e, op, deNovo: () => dupla(m.frente), sair: inicio }); } }; return op; }
    const i = m.i, r = V.RIVAIS[i]; let jaViu = false;
    const op = { meta: m, nivel: m.nivel, nomes: [t('voce'), t(r.id)], retratos: ['jog1', r.id], equipe: S.equipe, poderRival: r.poder, sopro: (q) => { if (S.vistos['h_' + q]) return false; S.vistos['h_' + q] = 1; salvar(); return true; }, dica: i === 0 ? t('achePar') : i === 5 ? t('acheTrio') : null, entrada: m.ensaio || !S.lidas[i] ? t('f' + (i + 1)) : null,
      nova: !m.ensaio ? nova : (id, p) => { if (jaViu || p !== (V.ENSINA[i] || 'golpe')) return false; return (jaViu = true); },
      aoFim: (g, e) => {
        terminar(op);
        if (m.ensaio) return fim({ g, e, op, deNovo: () => lutarRival(i, true), sair: bastidores });
        if (g !== 0) { S.seguidas[i] = (S.seguidas[i] || 0) + 1; salvar(); return fim({ g, e, op, deNovo: () => lutarRival(i), sair: jornada }); }
        const p = e.lados[0].vida / e.lados[0].max, n = p >= 0.65 ? 3 : p >= 0.3 ? 2 : 1, k = S.volta + '-' + i, nv = i === S.feitos; S.estrelas[k] = Math.max(S.estrelas[k] || 0, n); S.seguidas[i] = 0;
        if (!S.poderes.includes(r.poder)) S.novoPoder = r.poder;
        if (nv) {
          S.feitos++; const fora = Comum.embaralhar(BICHOS.filter((b) => !tem(b))), serve = (b) => S.feitos < 12 && acorda(b);
          const ordem = S.feitos >= 2 ? fora : [...fora.filter(serve), ...fora.filter((b) => !serve(b))], quer = new Set([...levando(), r.poder].map((p) => PO[p].naipe)), falta = [];
          const p1 = ordem.find((b) => quer.has(Regras.naipeDe(b)) && (S.feitos >= 2 || serve(b))); if (p1) falta.push(p1); // always one that feeds what you carry, and different suits when there are any
          for (const so of [true, false]) for (const b of ordem) if (falta.length < 3 && !falta.includes(b) && !(so && falta.some((x) => Regras.naipeDe(x) === Regras.naipeDe(b)))) falta.push(b); if (falta.length) S.premio = Comum.embaralhar(falta);
        }
        const zerou = S.feitos >= V.RIVAIS.length; if (zerou) { S.volta++; S.feitos = 0; S.seguidas = {}; } salvar();
        fim({ g, e, op, estrelas: n, deNovo: () => lutarRival(i), sair: () => (zerou ? coroa() : jornada()), segue: nv || !!S.novoPoder });
      } };
    return op;
  }
  function comecar(m, cfg, salvo) {
    fechaFolha?.(); onde = 'luta'; cena('luta'); const op = opDe(m); op.cfg = cfg; if (m.modo === 'j' && !salvo) op.escudo = (S.seguidas[m.i] || 0) >= 2 ? 3 : 0;
    if (m.modo === 'j' && !m.ensaio) { S.lidas[m.i] = 1; salvar(); }
    if (m.modo !== 'j') delete document.body.dataset.naipes; else if (cfg.poderes?.[0]?.length) document.body.dataset.naipes = 1;
    Luta.iniciar(op, salvo); Luta.repetir = () => (m.modo === 'pc' ? rapida(m.n) : m.modo === 'dois' ? dupla(m.frente) : lutarRival(m.i, m.ensaio));
  }
  function continuar() { const g = guardada(); if (!g) return inicio(); try { comecar(g.meta, g.e.cfg, g); } catch (x) { console.warn(x); largarLuta(); inicio(); } }
  function rapida(n) {
    const faixa = { facil: [0, 4], medio: [4, 8], dificil: [8, 12] }[n], r = V.RIVAIS[faixa[0] + Math.floor(Math.random() * 4)].id, cfg = mesa(n); salvar(); comecar({ modo: 'pc', n, r }, cfg);
  }
  function dupla(frente) { const cfg = mesa(); salvar(); comecar({ modo: 'dois', frente }, cfg); }

  // ---------- journey
  const estrelasH = (n) => `<span class="estrelas">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'sim' : ''}">${Fig.I.estrela}</i>`).join('')}</span>`;
  function jornada() {
    Luta.encerrar(); fechaFolha?.(); if (S.novoPoder) return ganhou(); if (S.premio) return premio(); onde = 'jornada'; cena('muro'); tela.className = 'muro';
    tela.innerHTML = `<header><button class="redondo" data-a="volta" aria-label="${t('voltar')}">${Fig.I.voltar}</button><h1>${t('jornada')}${S.volta ? ` <small>${t('volta', { n: S.volta })}</small>` : ''}</h1><button class="chapa" data-a="trupe">${t('trupe')}</button></header>
      <div class="cartazes">${V.RIVAIS.map((r, i) => { const ab = i <= S.feitos, at = i === S.feitos; return `<button class="poster ${ab ? '' : 'fechado'} ${at ? 'atual' : ''}" style="--g:${[-1.4, .9, -.5, 1.3, -.9, .6][i % 6]}deg" data-a="r" data-i="${i}" ${ab ? '' : 'disabled'} aria-label="${ab ? t(r.id) : i + 1}">${ab ? `<img src="img/${r.id}.webp" alt=""><b>${t(r.id)}</b>${i < S.feitos ? estrelasH(S.estrelas[S.volta + '-' + i] || 0) : ''}` : `<span>${i + 1}</span>${Fig.I.cadeado}`}${Poderes.med(r.poder, S.poderes.includes(r.poder) ? 'pego' : 'falta')}</button>`; }).join('')}</div>`;
    clique(tela, { volta: inicio, trupe: () => trupe(jornada), r: (b) => rival(+b.dataset.i) }); tela.querySelector('.atual')?.scrollIntoView({ block: 'nearest' });
  }
  const equipeDe = (i) => V.config(i, S.equipe, Regras, Math.random, S.volta, S.feitos, levando()).cfg.equipes[0];
  // who and "fight"; everything else sits in the file behind the ? button
  function rival(i, aberta = false) {
    const r = V.RIVAIS[i], aj = (S.seguidas[i] || 0) >= 2;
    const f = abrir(`${X()}<div class="chega"><img src="img/${r.id}.webp" alt=""><h2>${t(r.id)}</h2></div>
      ${aberta ? '' : `<div class="leva"><small>${t(S.poderes.includes(r.poder) ? 'jaTem' : 'venceLeva')}</small>${Poderes.med(r.poder, 'm')}<span><b>${t('n_' + r.poder)}</b>${Poderes.frase(r.poder)}</span></div>`}
      ${aj ? `<p class="torcida">${Fig.I.escudo}<span>${t('torcida')}</span></p>` : ''}
      ${aberta ? `<div class="dados"><p class="vidas"><span>${Fig.I.cura}</span>${t('vidaDele', { n: r.vida + S.volta * 5 })}</p><p class="regra">${t('q' + (i + 1))}</p><div class="fila"><h3>${t('trupe')}</h3><button class="chapa" data-a="trupe">${t('trocarTrupe')}</button></div><div class="mao">${equipeDe(i).map((b) => `<span data-bicho="${b}">${daTrupe(b, i === S.feitos ? S.equipe : equipeDe(i))}</span>`).join('')}</div></div>` : ''}
      <div class="ir"><button class="grande" data-a="lutar">${t('lutar')}</button>${aberta ? '' : `<button class="redondo" data-a="ficha" aria-label="${t('ficha')}">${Fig.I.ajuda}</button>`}</div>`, { classe: aberta ? 'larga aberta' : 'larga' });
    clique(f, { x: () => fechaFolha(), ficha: () => rival(i, true), trupe: () => { fechaFolha(); trupe(() => { jornada(); rival(i, true); }); }, lutar: () => { fechaFolha(); lutarRival(i); } });
  }
  function lutarRival(i, ensaio = false) {
    const { cfg, nivel } = V.config(i, S.equipe, Regras, Math.random, ensaio ? 0 : S.volta, ensaio ? i : S.feitos, ensaio ? V.padrao(i, PO) : levando());
    comecar({ modo: 'j', i, nivel, ...(ensaio && { ensaio }) }, { ...cfg, primeiro: 0 });
  }
  // ---------- backstage (the owner's view, Portuguese only)
  const PODER_PT = { golpe: 'pares que batem', escudo: 'Escudo', cura: 'Cura', quatro: 'Vire 4', espiar: 'Espiar', dobro: 'Dobro', bomba: 'Bomba', gelo: 'Gelo', misturar: 'Misturar', roubar: 'Roubar' };
  const NIVEL_PT = { facil: 'fácil', morno: 'fácil para médio', medio: 'médio', quente: 'médio para difícil', dificil: 'difícil' };
  function bastidores() {
    Luta.encerrar(); fechaFolha?.(); onde = 'bast'; cena('muro'); tela.className = 'muro bast';
    tela.innerHTML = `<header><button class="redondo" data-a="volta" aria-label="${t('voltar')}">${Fig.I.voltar}</button><h1>Bastidores</h1></header>
      <div class="lista"><p class="aviso-resp">Contém as respostas. Luta aberta por aqui não mexe no progresso nem na luta salva.</p>${V.RIVAIS.map((r, i) => {
        const p = V.ENSINA[i], [meu, dele] = V.naMesa(i), ex = p && (r.equipe.find((b) => Regras.CRIATURAS[b].poder === p) || BICHOS.find((b) => Regras.CRIATURAS[b].poder === p)), n = V.config(i, S.equipe, Regras, Math.random).cfg.criaturas.length;
        return `<article><img src="img/${r.id}.webp" alt=""><div><h3>${i + 1}. ${t(r.id)}</h3><p><b>${p ? 'Carta nova: ' + PODER_PT[p] : i ? 'Sem carta nova' : 'Só cartas comuns'}</b>${p ? '. ' + descr(ex) : ''}</p><p>Regra: ${t('q' + (i + 1))}</p><p>${n} ${r.regra === 'trio' ? 'trios' : 'pares'}, ${meu + dele} com poder (${meu} da trupe, ${dele} do rival), vida ${r.vida}, memória ${NIVEL_PT[r.nivel]}.</p><p class="bpod">${Poderes.med(r.poder)}<span><b>Dá o poder ${t('n_' + r.poder)}.</b> ${Poderes.frase(r.poder)}</span></p><p class="fala">${t('f' + (i + 1))}</p><div class="acoes">${p ? `<button class="chapa" data-a="c" data-id="${ex}">Ver a carta</button>` : ''}<button class="chapa" data-a="j" data-i="${i}">Jogar esta</button></div></div></article>`; }).join('')}
      <p class="aviso-resp">Com poderes, os quatro estilos de baralho (um por naipe) ficam entre 64% e 75% de vitória nas lutas do meio, contra 52% a 54% sem poder nenhum. Vitórias do modelo de pessoa comum contra o computador, em simulação: Fácil 96%, Médio 58%, Difícil 32%. É um modelo de memória, ninguém mediu com gente.</p></div>`;
    clique(tela, { volta: inicio, c: (b) => Zoom.abrir(b.dataset.id), j: (b) => lutarRival(+b.dataset.i, true) });
  }
  // ---------- powers: winning one, choosing which come along, the twelve of them
  function ganhou() {
    const id = S.novoPoder, k = PO[id].tipo, antes = V.vagas(S.poderes.length), depois = V.vagas(S.poderes.length + 1), livre = S.usa[k].length < depois[k], abriu = depois[k] > antes[k] ? k : depois.A > antes.A ? 'A' : depois.P > antes.P ? 'P' : null;
    onde = 'ganhou'; cena('muro'); document.body.dataset.naipes = 1; tela.className = 'premio ganhou'; const quem = V.RIVAIS[DE[id]].id;
    tela.innerHTML = `<h1>${t('poderNovo')}</h1><div class="entrega"><img src="img/${quem}.webp" alt="">${Poderes.med(id, 'gg')}</div><h2>${t('n_' + id)}</h2>${Poderes.cena(id, { outro: quem, classe: 'gran' })}<p>${Poderes.frase(id)}</p><p class="liga">${Poderes.comoLiga(id)}</p>${abriu ? `<p class="abriu">${t('maisVaga' + abriu)}</p>` : ''}
      <div class="ir2">${livre ? `<button class="grande" data-a="leva">${t('levar')}</button>` : `${S.usa[k].map((p) => `<button class="chapa troca" data-a="troca" data-id="${p}">${Poderes.med(p)}<span>${t('noLugar', { n: t('n_' + p) })}</span></button>`).join('')}<button class="chapa" data-a="guarda">${t('guardarP')}</button>`}</div>`;
    const m = tela.querySelector('.entrega .med'); if (!Comum.calmo()) m.animate([{ transform: 'translate(-50px,0) scale(.2)', opacity: 0 }, { transform: 'scale(1.2) rotate(-8deg)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 620, delay: 200, fill: 'backwards', easing: 'ease-out' }); Som.estrela(2);
    let foi = false; const fecha = (f) => () => { if (foi) return; foi = true; S.poderes.push(id); S.novoPoder = null; f?.(); salvar(); jornada(); };
    clique(tela, { leva: fecha(() => S.usa[k].push(id)), guarda: fecha(), troca: (b) => fecha(() => { S.usa[k][S.usa[k].indexOf(b.dataset.id)] = id; })() });
  }
  /** the four places above the troupe; each one shows how many of the five cards feed it */
  function lugares(eq) {
    const v = vagas(), um = (k, i, abre) => { const id = S.usa[k][i]; if (i >= v[k]) return `<span class="vaga fechada">${Fig.I.cadeado}<small>${t('vagaFecha', { n: abre })}</small></span>`;
      return `<button class="vaga ${id ? 'n-' + PO[id].naipe : 'vazia'}" data-a="vaga" data-k="${k}" data-i="${i}">${id ? `${Poderes.med(id)}<span><b>${t('n_' + id)}</b>${Poderes.luzes(id, eq)}</span><em>${Poderes.conta(id, eq)}</em>` : `<small>${t('vagaLivre')}</small>`}</button>`; };
    return `<div class="lugares"><small>${t('tagA')}</small><small>${t('tagP')}</small>${um('A', 0)}${um('P', 0)}${um('A', 1, 9)}${um('P', 1, 6)}</div>`;
  }
  function escolhePoder(k, i, eq, refaz) {
    const tem2 = S.poderes.filter((p) => PO[p].tipo === k), f = abrir(`${X()}<h2>${t('escolhaPoder')}</h2><div class="listap">${tem2.map((p) => `<button class="itemp ${S.usa[k][i] === p ? 'sel' : ''}" data-a="p" data-id="${p}">${Poderes.med(p, 'm')}<span><b>${t('n_' + p)}</b><small>${Poderes.frase(p)}</small>${Poderes.luzes(p, eq)}</span></button>`).join('') || `<p>${t('semPoder')}</p>`}</div>`, { classe: 'alta2' });
    clique(f, { x: () => fechaFolha(), p: (b) => { const id = b.dataset.id, u = S.usa[k], j = u.indexOf(id); if (j >= 0 && j !== i) u[j] = u[i]; u[i] = id; S.usa[k] = u.filter(Boolean); salvar(); fechaFolha(); refaz(id); } });
  }
  function albumPoderes(volta) {
    onde = 'poderes'; cena('muro'); tela.className = 'album poderes12';
    tela.innerHTML = `<header><button class="redondo" data-a="volta" aria-label="${t('voltar')}">${Fig.I.voltar}</button><h1>${t('poderes')}</h1><span class="conta">${S.poderes.length}/12</span></header><div class="doze">${TODOS.map((p, i) => { const s = S.poderes.includes(p); return `<button data-a="p" data-id="${p}">${Poderes.med(p, 'gg ' + (s ? '' : 'falta'))}<b>${t('n_' + p)}</b><small>${s ? t(PO[p].tipo === 'A' ? 'tagA' : 'tagP') : i <= S.feitos || S.volta ? t('estaCom', { n: t(V.RIVAIS[i].id), i: i + 1 }) : t('estaComX', { i: i + 1 })}</small></button>`; }).join('')}</div>`;
    clique(tela, { volta, p: (b) => { const id = b.dataset.id, s = S.poderes.includes(id); Poderes.explica(id, { equipe: s ? S.equipe : null }); } });
  }
  function premio() {
    onde = 'premio'; cena('muro'); tela.className = 'premio'; tela.innerHTML = `<h1>${t('escolhaNovo')}</h1><div class="tres">${S.premio.map((id) => `<button data-a="p" data-id="${id}" data-bicho="${id}" aria-label="${t('b_' + id)}">${solta(id)}<b>${t('b_' + id)}</b><small>${!acorda(id) ? '' : t('l_' + Regras.CRIATURAS[id].poder)}</small>${ativaQuais(id)}</button>`).join('')}</div><div class="mao">${S.equipe.map((b) => `<span data-bicho="${b}">${daTrupe(b)}</span>`).join('')}</div>`;
    tela.querySelectorAll('.tres button').forEach((b, i) => { if (!Comum.calmo()) b.animate([{ transform: 'translateY(60vh) rotate(20deg)' }, { transform: 'none' }], { duration: 520, delay: i * 110, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1.05)' }); }); Som.distribui(3);
    let foi = false; clique(tela, { p: (b) => { if (foi) return; foi = true; const id = b.dataset.id; S.colecao.push(id); S.premio = null; const vaga = entraNaTrupe(id); salvar(); Som.par(2); const r = b.getBoundingClientRect(); Luta.papelada(r.left + r.width / 2, r.top + r.height / 3, 22, 1.4); tela.querySelectorAll('.tres button').forEach((o) => { o.className = o === b ? 'eleito' : 'nao'; }); troca(b, tela.querySelectorAll('.mao>span')[vaga], id); setTimeout(() => { if (onde === 'premio') jornada(); }, 1500); } });
  }
  const ativaQuais = (id) => { const ps = levando().filter((p) => PO[p].naipe === Regras.naipeDe(id)); return ps.length ? `<span class="ativa">${ps.map((p) => Poderes.med(p)).join('')}${t('ativaN', { n: ps.map((p) => t('n_' + p)).join(', ') })}</span>` : ''; };
  /** the newcomer takes the seat of someone who feeds none of your powers, or of whoever has been there longest; never of a lit one */
  function entraNaTrupe(id) {
    if (S.equipe.length < 5) return S.equipe.push(id) - 1; const luz = V.acesos(S.equipe, Math.max(1, V.naMesa(S.feitos, S.volta)[0]), lib(), Regras), quer = new Set(levando().map((p) => PO[p].naipe)); let k = quer.size ? S.equipe.findIndex((b) => !quer.has(Regras.naipeDe(b)) && !luz.includes(b)) : -1; if (k < 0) { k = S.troca = ((S.troca ?? -1) + 1) % 5; if (luz.includes(S.equipe[k]) && luz.length < 5) k = S.equipe.findIndex((b) => !luz.includes(b)); } S.equipe[k] = id; return k;
  }
  function troca(de, para, id) { // the chosen card flies to its seat and the old one drops out
    if (!para) return; const a = de.querySelector('.cartao').getBoundingClientRect(), b = para.getBoundingClientRect(), v = para.firstElementChild;
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(70px) rotate(24deg)', opacity: 0 }], { duration: 380, delay: 350, fill: 'forwards', easing: 'ease-in' }).onfinish = () => { if (!para.isConnected) return; para.dataset.bicho = id; para.innerHTML = daTrupe(id); Som.assenta(); para.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.8,.4,1)' }); };
  }
  function trupe(volta, novo) {
    onde = 'trupe'; cena('muro'); Luta.encerrar(); let eq = [...S.equipe], sel = novo || eq[0]; tela.className = 'album';
    const ordem = () => [...S.colecao].sort((a, b) => { const q = levando().map((p) => PO[p].naipe), n = (x) => { const y = Regras.naipeDe(x); return (q.includes(y) ? 0 : 10) + Poderes.NAIPES.indexOf(y); }; return n(a) - n(b); }), combina = (id) => levando().some((p) => PO[p].naipe === Regras.naipeDe(id));
    const quantos = () => V.naMesa(S.feitos, S.volta)[0];
    const pinta = () => {
      const topo = tela.querySelector('.grade')?.scrollTop || 0;
      tela.innerHTML = `<header><button class="redondo" data-a="volta" aria-label="${t('voltar')}">${Fig.I.voltar}</button><h1>${t('trupe')}</h1><button class="chapa" data-a="volta" ${eq.length === 5 ? '' : 'disabled'}>${t('pronto')}</button></header>${S.poderes.length ? lugares(eq) : ''}<p class="nota">${eq.length !== 5 ? t('escolha5', { n: eq.length }) : quantos() ? t(quantos() > 1 ? 'acendeN' : 'acende1', { n: quantos() }) : t(S.poderes.length ? 'brilha' : 'dtrupe')}</p>
        <div class="grade">${ordem().map((id) => `<button class="${combina(id) ? 'combina n-' + Regras.naipeDe(id) : ''} ${eq.includes(id) ? 'dentro' : 'fora'} ${sel === id ? 'sel' : ''}" data-a="b" data-id="${id}" data-bicho="${id}" aria-pressed="${eq.includes(id)}" aria-label="${t('b_' + id)}">${eq.includes(id) ? daTrupe(id, eq) : solta(id)}</button>`).join('')}</div><footer>${ficha(sel, eq)}</footer>`; tela.querySelector('.grade').scrollTop = topo;
      clique(tela, { volta: sair, vaga: (b) => escolhePoder(b.dataset.k, +b.dataset.i, eq, () => pinta()), tira: () => { eq = eq.filter((x) => x !== sel); pinta(); }, acende: () => { eq = [sel, ...eq.filter((x) => x !== sel)]; Som.estrela(0); pinta(); }, b: (b) => { const id = b.dataset.id; const ja = sel === id; sel = id; if (eq.includes(id)) { if (ja) eq = eq.filter((x) => x !== id); } // first tap shows it, the second takes it out
         else if (eq.length < 5) eq.push(id); else Som.nao(); pinta(); } });
    };
    const sair = () => { if (eq.length === 5) { S.equipe = eq; salvar(); } volta(); }; trupe.sair = sair; pinta();
  }
  /** eq = the troupe being put together: a monster in it with an awake power that is off gets the button that turns it on */
  function ficha(id, eq) {
    const forte = acorda(id), aceso = !!eq?.includes(id) && acesos(eq).includes(id), da = forte && eq?.includes(id) && !aceso && V.naMesa(S.feitos, S.volta)[0] > 0 && acesos([id]).length, comum = !forte || (eq?.includes(id) && !aceso);
    return `<i class="sim-p">${Fig.I[forte ? Regras.CRIATURAS[id].poder : 'golpe']}</i><div><b>${t('b_' + id)}</b><span>${t('dano', { n: (comum ? Regras.semPoder(id) : Regras.CRIATURAS[id]).dano })}. ${da ? t('apagado') + ' ' : ''}${da || !comum ? descr(id) : descr(id, true)}</span>${S.poderes.length ? ativaQuais(id) : ''}</div>${eq?.includes(id) ? `<p class="acoes2">${da ? `<button class="chapa ouro" data-a="acende">${t('acender')}</button>` : ''}<button class="chapa" data-a="tira">${t('tirar')}</button></p>` : ''}`;
  }
  function colecao() {
    onde = 'colecao'; cena('muro'); let sel = S.colecao[0]; tela.className = 'album'; const visto = (id) => tem(id) || !!S.conhecidos[id];
    const pinta = () => { const topo = tela.querySelector('.grade')?.scrollTop || 0; tela.innerHTML = `<header><button class="redondo" data-a="volta" aria-label="${t('voltar')}">${Fig.I.voltar}</button><h1>${t('colecao')}</h1><span class="conta">${t('monstrosN', { n: BICHOS.filter(visto).length })}</span></header><div class="grade">${BICHOS.map((id) => `<button class="${sel === id ? 'sel' : ''} ${visto(id) ? '' : 'oculto'}" data-a="b" data-id="${id}" ${visto(id) ? `data-bicho="${id}"` : ''} aria-label="${visto(id) ? t('b_' + id) : '?'}">${solta(id)}</button>`).join('')}</div><footer>${visto(sel) ? ficha(sel) : `<i class="sim-p">${Fig.I.cadeado}</i><div><span>${t('bloqueado')}</span></div>`}</footer>`; tela.querySelector('.grade').scrollTop = topo; clique(tela, { volta: inicio, b: (b) => { const id = b.dataset.id; if (id === sel && visto(id)) Zoom.abrir(id, { comum: !acorda(id) }); sel = id; pinta(); } }); }; pinta();
  }
  function coroa() { onde = 'coroa'; cena('muro'); tela.className = 'premio coroa'; tela.innerHTML = `<img src="img/r12.webp" alt=""><h1>${t('fimJornada')}</h1><p>${t('dfimJornada')}</p><button class="grande" data-a="v">${t('proximo')}</button>`; clique(tela, { v: jornada }); chuva(); Som.venceu(); }

  // ---------- result
  function chuva() { let n = 0; const id = setInterval(() => { if (++n > 9 || onde === 'luta') return clearInterval(id); Luta.papelada(innerWidth * (0.1 + Math.random() * 0.8), innerHeight * (0.1 + Math.random() * 0.35), 9, 1.5); }, 170); }
  function fim({ g, e, op, estrelas, deNovo, sair, segue }) {
    onde = 'fim'; const solo = !!op.nivel, bom = !solo || g === 0, vida = e.lados[g].vida;
    const quem = solo && g === 0 ? op.retratos[1] : op.retratos[g], n = op.nomes[solo ? 1 : g];
    const f = abrir(`<div class="final ${bom ? 'bom' : 'ruim'} ${solo && g === 0 ? 'batido' : ''}"><div class="moldura"><img src="img/${quem}.webp" alt="">${solo && g === 0 ? '<i class="rasgo"></i>' : ''}</div><h2>${solo ? t(bom ? 'venceu' : 'perdeu') : t('venceuN', { n })}</h2>
      ${estrelas ? estrelasH(0) : ''}<p>${solo && !bom ? t('faltou', { n, v: vida }) : ''}</p>
      <button class="grande" data-a="${segue ? 'sair' : 'novo'}">${segue ? t('proximo') : t(solo && !bom ? 'revanche' : 'deNovo')}</button><button class="chapa" data-a="${segue ? 'novo' : 'sair'}">${segue ? t('deNovo') : t('voltar')}</button></div>`, { classe: 'fim' + (op.frente && g === 1 ? ' gira' : ''), aoFechar: () => {} });
    folha.onclick = null; clique(f, { novo: () => { fechaFolha(); deNovo(); }, sair: () => { fechaFolha(); sair(); } }); fim.sair = () => { fechaFolha(); sair(); };
    if (bom) { Som.venceu(); chuva(); } else Som.perdeu();
    if (estrelas) [...f.querySelectorAll('.estrelas i')].forEach((s, i) => { if (i < estrelas) setTimeout(() => { if (onde !== 'fim' || !s.isConnected) return; s.className = 'sim'; s.animate([{ transform: 'scale(3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.85)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 300 }); Som.estrela(i); }, 700 + i * 380); });
  }

  // ---------- sheets
  function ajuda() {
    const pod = ['golpe', 'escudo', 'cura', 'quatro', 'espiar', 'misturar', 'roubar', 'gelo', 'bomba', 'dobro'].filter((p) => ['escudo', 'cura'].includes(p) || lib().includes(p) || S.vistos[p]); // only what can turn up by now
    const f = abrir(`${X()}<h2>${t('comoJogar')}</h2><div class="rola"><ol><li>${t('regra1')}</li><li>${t('regra2')}</li><li>${t('regra3')}</li><li>${t('regra4')}</li></ol>${S.poderes.length ? `<h3>${t('naipes')}</h3><p>${t('ajNaipe')}</p><p class="naipes4">${Poderes.NAIPES.map((n) => `<span>${Poderes.nai(n)}${t('x_' + n)}</span>`).join('')}</p>` : ''}<ul class="poderes">${pod.map((p) => `<li><i class="sim-p">${Fig.I[p]}</i><span>${TEXTOS.en['p_' + p + '_'] ? t('p_' + p + '_') : t('p_' + p)}</span></li>`).join('')}</ul></div>`, { classe: 'alta', aoFechar: soltar }); clique(f, { x: () => fechaFolha() });
  }
  const escolheMusica = () => `<div class="trilhas" role="radiogroup" aria-label="${t('musica')}"><span>${t('musica')}</span>${[...Som.MUSICAS, false].map((m) => `<button role="radio" aria-checked="${Som.musica === m}" class="${Som.musica === m ? 'sel' : ''}" data-a="trilha" data-m="${m || ''}">${m ? Fig.I.musica : Fig.I.fechar}${t('mus_' + (m || 'nada'))}</button>`).join('')}</div>`;
  const trilha = (refaz) => (b) => { Som.musica = b.dataset.m || false; refaz(); };
  /** the same choice, one tap from the home screen */
  function musicas() { const f = abrir('', { aoFechar: inicioSeInicio }), pinta = () => { f.innerHTML = `${X()}${escolheMusica()}`; clique(f, { x: () => fechaFolha(), trilha: trilha(pinta) }); }; pinta(); }
  function linhasAjuste() { return `<button class="linha" data-a="som"><span>${t('som')}</span><b>${t(Comum.mudo ? 'desligado' : 'ligado')}</b></button>${escolheMusica()}<button class="linha" data-a="idioma"><span>${t('idioma')}</span><b>${Comum.idioma === 'pt' ? 'Português' : 'English'}</b></button>`; }
  const acoesAjuste = (refaz) => ({ som: () => { Comum.mutar(!Comum.mudo); refaz(); }, trilha: trilha(refaz), idioma: () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt'); refaz(); } });
  function ajustes() {
    let certeza = false; const f = abrir('', { aoFechar: inicioSeInicio });
    const pinta = () => { f.innerHTML = `${X()}<h2>${t('ajustes')}</h2>${linhasAjuste()}<button class="linha perigo" data-a="apagar"><span>${t(certeza ? 'apagar2' : 'apagar')}</span></button><p class="credito">${t('credMusica')}<br>“Porch Swing Days”, “Moonlight Beach”, “George Street Shuffle”: Kevin MacLeod (incompetech.com). Creative Commons Attribution 4.0<br><a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0</a><br>${t('credCorte')}</p><p class="versao">${t('versao')}</p>`; clique(f, { x: () => fechaFolha(), ...acoesAjuste(pinta), apagar: () => { if (!certeza) { certeza = true; return pinta(); } S = { ...zero(), vitorias: S.vitorias }; salvar(); largarLuta(); fechaFolha(); } }); }; pinta();
  }
  const inicioSeInicio = () => { if (onde === 'inicio') inicio(); };
  const soltar = () => { Luta.parado = false; };
  function pausar() {
    if (!Luta.ativa || fechaFolha || onde !== 'luta') return; Luta.parado = true; const f = abrir('', { aoFechar: soltar });
    const pinta = () => { f.innerHTML = `<h2>${t('pausa')}</h2><button class="grande" data-a="x">${t('continuar')}</button>${linhasAjuste()}<button class="linha" data-a="ajuda"><span>${t('comoJogar')}</span></button><button class="linha" data-a="re"><span>${t('recomecar')}</span></button><button class="linha" data-a="sair"><span>${t('sair')}</span></button>`; clique(f, { x: () => fechaFolha(), ...acoesAjuste(pinta), ajuda: () => { fechaFolha(); Luta.parado = true; ajuda(); }, re: () => { fechaFolha(); Luta.repetir(); }, sair: () => { fechaFolha(); const m = Luta.ativa.op.meta; if (m.ensaio) return bastidores(); largarLuta(); if (m.modo === 'j') jornada(); else inicio(); } }); }; pinta();
  }
  window.voltar = () => {
    if (Zoom.fechar()) return true;
    if (onde === 'fim') { fim.sair(); return true; } if (fechaFolha) { fechaFolha(); return true; }
    if (onde === 'luta') { pausar(); return true; } if (onde === 'trupe') { trupe.sair(); return true; } if (onde === 'inicio') return false; if (onde === 'premio' || onde === 'ganhou') return true; if (onde === 'coroa') { jornada(); return true; } inicio(); return true;
  };
  window.contexto = () => { const m = Luta.ativa?.op.meta; return m && (onde === 'luta' || onde === 'fim') ? (m.modo === 'j' ? `Luta ${m.i + 1}, ${TEXTOS.pt[V.RIVAIS[m.i].id]}` : m.modo === 'pc' ? 'Contra o computador, ' + TEXTOS.pt[m.n] : 'Dois jogadores') + (onde === 'fim' ? ', fim' : '') : onde; };
  window.pausar = () => { if (onde === 'luta' && Luta.ativa && Luta.ativa.e.fim == null) pausar(); };
  window.retomar = () => {};
  addEventListener('keydown', (e) => { if (e.key === 'Escape') window.voltar(); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  Comum.usarTextos(TEXTOS, 'ff-idioma'); inicio();
  return { pausar, get levando() { return levando(); }, trupe, albumPoderes, get estado() { return S; }, rival, lutarRival, jornada, inicio, premio, continuar, bastidores };
})();
