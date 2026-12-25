// Glue: house, rooms, objects with a screen of their own, sheets and Bastidores.
(() => {
  'use strict';
  const Telas = window.Telas;
  const $ = (s) => document.querySelector(s), { t } = Comum, d = Jogo.d; let tela = 'casa', objeto = null, ocupado = false, ficando = false;
  const veu = (f) => { $('#veu').classList.add('sim'); return new Promise((ok) => setTimeout(async () => { try { await f(); } finally { setTimeout(() => $('#veu').classList.remove('sim'), 50); ok(); } }, 300)); };
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };

  function placa() {
    const f = Jogo.fase(), b = $('#vez'); b.hidden = ficando; b.textContent = f ? t('f_' + f.id) : t('ficar'); $('#comeco').hidden = d.passo > 0 || ficando; trilha(); $('#dia').hidden = d.passo < 6 || ficando; $('#dia').classList.toggle('sim', d.noite); $('#eng').hidden = ficando;
    $('#lojaCasa').hidden = ficando || !d.feitas.cozinha;
    $('#lojaCasa').ariaLabel = Comum.idioma === 'pt' ? 'Feira' : 'Market'; $('#bast').hidden = ficando || Comum.idioma !== 'pt'; document.body.classList.toggle('ficando', ficando); document.body.classList.toggle('noite', !!d.noite);
  }
  // ---- the road through the house: every phase as a small drawing, so the picture, the tank and the garden are in sight from the start
  const DES = { comodo: '<path d="M4 11.5L12 5l8 6.500M6.5 10v9h11v-9M12 19v-5"/>', quadro: '<path d="M4.5 5h15v14h-15zM7.5 16l3.5-5 2.5 3 1.5-2 2 4z"/>', aquario: '<path d="M4 12c3-5 9-5 12 0-3 5-9 5-12 0zM16 12l4.5-3.500v7zM8 11.200v.1"/>', jardim: '<path d="M12 20v-8M12 13C12 8 8 6 4.5 6c0 5 3 7 7.5 7zM12 11c0-4 3-6 7-6 0 4.5-3 6.5-7 6.5"/>', terrario: '<path d="M8.5 4h7M9.5 4v3C6 9 5.5 11 5.5 14c0 4 2 6 6.5 6s6.5-2 6.5-6c0-3-.5-5-4-7V4M12 17v-4M12 14c-2 0-3-1-3-2.500M12 14c2 0 3-1 3-2.5"/>', mesa: '<path d="M7 14a3.5 3.5 0 0 1 .5-7A5 5 0 0 1 17 8.500a2.8 2.8 0 0 1 0 5.500zM8.5 17l-1 2.500M12.5 17l-1 2.500M16.5 17l-1 2.5"/>' };
  function trilha() {
    const b = $('#trilha'); b.hidden = ficando; b.replaceChildren(); FASES.forEach((f, i) => { if(f.tipo !== 'comodo') return; const e = el('button', null, d.feitas[f.id] ? 'ja' : i === d.passo ? 'agora' : ''); e.ariaLabel = `${FASES.slice(0,i+1).filter(q=>q.tipo==="comodo").length}. ${t('f_' + f.id)}`; e.innerHTML = `<svg viewBox="0 0 24 24">${DES[f.cuidar ? 'jardim' : f.tipo]}</svg>`; e.onclick = () => { Som.iniciar(); Som.toque(); dicaCasa(`${FASES.slice(0,i+1).filter(q=>q.tipo==="comodo").length}. ${t('f_' + f.id)}`); }; b.append(e); });
    const c = $('#cuidar'); c.replaceChildren(); if (ficando) return; const por = (id, s, ico, f) => { const e = el('button'); e.dataset.c = id; e.innerHTML = `<svg viewBox="0 0 24 24">${DES[ico]}</svg>`; e.append(el('span', t(s))); e.onclick = () => { Som.iniciar(); ir(id, f); }; c.append(e); };
    if (d.feitas.aquario && Cuidado.fome(d)) por('livraria', 'peixesFome', 'aquario', () => abrirVivo('aquario')); if (d.feitas.jardim && Cuidado.pedidos(d).length) por('estufa', 'plantasSede', 'jardim'); lugares();
    if (c.children.length && !d.visto.dia) { d.visto.dia = 1; Jogo.guardar(); dicaCasa(t('diaNovo'), 6000); }
  }
  // the two rooms stand side by side: each tag keeps to its own half
  function lugares() { if (tela !== 'casa' || !Mundo.cam) return; for (const e of $('#cuidar').children) { const [x, y] = Mundo.naTela(Casa.cel[e.dataset.c].clone().add(new THREE.Vector3(0, 2.35, 1.9))); const m = Mundo.naTela(Casa.cel[e.dataset.c].clone().setX(0).add(new THREE.Vector3(0, 2.35, 1.9)))[0], l = e.offsetWidth / 2 + 3, X = x < m ? Math.min(x, m - l) : Math.max(x, m + l); e.style.transform = `translate(${X}px,${y}px) translate(-50%,-50%)`; } }
  // ---- one loop for everything in 3D
  let antes = 0, laco = 0, lento = 0, meio = 0; Mundo.medir.max = Math.min(2, devicePixelRatio || 1);
  function quadro(agora) {
    laco = 0; if (document.hidden || parado) return; const real = agora - antes; laco = requestAnimationFrame(quadro); if (tela === 'casa' && !Casa.voando && real < 30) return; antes = agora; const dt = Math.min(0.05, real / 1000); Mundo.tempo.value += dt; const v = tela === 'casa' ? (lugares(), Casa.andar(dt)) : tela === 'comodo' ? Comodo.andar(dt) : false; if (v) Mundo.desenhar();
    if (tela === 'comodo' && real < 400) { meio += (real - meio) * 0.03; if (meio > 27 && ++lento > 80 && Mundo.medir.max > 1) { Mundo.medir.max = Math.max(1, Mundo.medir.max - 0.35); lento = 0; Mundo.medir(); } }
  }
  let parado = false; const rodar = () => { if (!laco && !parado) { antes = performance.now(); laco = requestAnimationFrame(quadro); } };
  /** keeps the last picture on top and lets it fade: the change of place is soft */
  function trocar(f) { const c = $('#troca'), m = $('#mundo'); c.width = m.width; c.height = m.height; Mundo.desenhar(); c.getContext('2d').drawImage(m, 0, 0); c.className = 'ver'; void c.offsetWidth; f(); requestAnimationFrame(() => requestAnimationFrame(() => { c.className = ''; })); }
  // ---- house <-> room
  function ir(id, depois) {
    if (ocupado || tela !== 'casa' || !Jogo.comodoAberto(id)) return; ocupado = true; $('#casa').classList.add('perto'); Som.porta(); Comum.vibrar(12);
    Casa.voar(id, false, () => trocar(() => { entrarComodo(id); if (depois) setTimeout(depois, 650); }));
  }
  function entrarComodo(id) { const f = Jogo.fase(); if (Jogo.extras(id).some(([obj]) => !Jogo.lugar(id).itens.some(i=>i.id===obj))) Quartos.desmontar(id); const q = Quartos.pega(id); Casa.parar(); q.g.position.copy(Casa.cel[id]); Mundo.cena.add(q.g); Mundo.cena.background = Casa.fundoQuarto(d.noite); tela = 'comodo'; $('#comodo').hidden = false; Comodo.bandeja0?.(); Comodo.entrar(id, f && f.c === id ? f : null); ocupado = false; }
  function casa() {
    if (ocupado || tela !== 'comodo') return; ocupado = true; const id = Comodo.id; Comodo.guardarJa();
    trocar(() => { const g = Quartos.pega(id).g; Comodo.sair(); Mundo.cena.remove(g); tela = 'casa'; Casa.retratarTudo(); Casa.acordar(); Som.ambiente('casa'); $('#casa').classList.remove('perto'); placa(); Casa.voar(id, true, () => { ocupado = false; if (Jogo.alvo() !== id) Casa.aquecer(Jogo.alvo()); if (!Jogo.fase() && !d.fim) { d.fim = 1; Jogo.guardar(); fim(); } }); });
  }
  // ---- objects
  async function abrirVivo(id) {
    if (tela !== 'comodo' || ocupado) return; ocupado = true; const v = OBJ[id].vivo, f = FASES.find(q => q.obj === id && !d.feitas[q.id] && q.tipo !== 'mesa'); Comodo.congelar(true); Som.pagina();
    await veu(async () => { $('#objeto').hidden = false; for (const o of document.querySelectorAll('.obj')) o.hidden = o.id.toLowerCase() !== 'o' + v; $('#oBarra').replaceChildren(); $('#oBarra').className = v; $('#objeto').classList.toggle('aberta', v === 'quadro' || v === 'terrario'); $('#oDica').classList.remove('ver'); tela = 'objeto'; objeto = { id, v, solto: 0, fase: f && f.obj === id ? f : null }; Som.ambiente(v); await Telas[v].abrir(id, objeto.fase); }); ocupado = false;
  }
  async function fecharVivo(mudar) {
    if (tela !== 'objeto' || ocupado) return; ocupado = true; const o = objeto; Som.toque();
    await veu(async () => { await Telas[o.v].fechar(); $('#objeto').hidden = true; objeto = null; tela = 'comodo'; if (o.solto) { tela = 'casa'; Casa.acordar(); Som.ambiente('casa'); return; } Vivos.atualizar(o.id); Som.ambiente('comodo'); Comodo.congelar(false); const acabou = o.fase && d.feitas[o.fase.id]; if (o.v === 'quadro' && (acabou || mudar === 1)) { Comodo.pendurar(o.id, acabou); return; } if (acabou) { $('#luzB').textContent = t('voltarCasa'); $('#luzB').hidden = false; } }); ocupado = false;
  }
  let dicaT = 0; function dica(s, ms = 3600) { const e = $('#oDica'); clearTimeout(dicaT); if (!s) return e.classList.remove('ver'); e.textContent = s; e.classList.add('ver'); if (ms) dicaT = setTimeout(() => e.classList.remove('ver'), ms); }
  function terminou(f) { if (!f || d.feitas[f.id] || (f.tipo === 'comodo' ? Jogo.fase() !== f : !Jogo.aberto(f.obj))) return; Jogo.fichas(); d.fichas.n++; Jogo.acabar(f); }

  // ---- sheets
  function folha(monta, cls = '') { const p = $('#papel'); p.className = cls; p.replaceChildren(); const x = el('button', null, 'fecha'); x.ariaLabel = t('fechar'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.onclick = fechar; monta(p); p.append(x); $('#folha').hidden = false; }
  function fechar() { $('#folha').hidden = true; Som.toque(); }
  $('#folha').onclick = (e) => { if (e.target.id === 'folha') fechar(); };
  function feira() {
    const pt = Comum.idioma === 'pt';
    const itens = [
      ['escova','Escova larga','Wide brush','cozinha'],
      ['espátula','Espátula fina','Fine scraper','quarto'],
      ['perolas','Pérolas para o aquário','Aquarium pearls','sala'],
      ['mudas','Violeta, begônia e palmeira','Violet, begonia and palm','jardim'],
      ['bordado','Bordado de mesa','Embroidered runner','escritorio'],
      ...FASES.filter(f=>f.chega && f.tipo==='quadro').map(f=>[f.id,t('f_'+f.id),t('f_'+f.id),'escritorio'])
    ];
    folha(p => {
      p.append(el('h2',(pt?'Feira · fichas ':'Market · tokens ')+Jogo.fichas()));
      p.append(el('p',pt?'Cada item custa uma ficha. Ganhe fichas arrumando os cômodos ou volte amanhã.':'Each item costs one token. Finish rooms for more or return tomorrow.'));
      for (const [id,nome,name,sala] of itens) {
        const b = el('button',null,'op');
        const tem = d.compras[id], livre = d.feitas[sala];
        b.append(el('span',pt?nome:name),el('b',tem?'✓':livre?'1':t('f_'+sala)));
        b.disabled = !!tem || !livre || !d.fichas.n;
        b.onclick = () => {
          if (d.compras[id] || !Jogo.fichas()) return;
          d.fichas.n--; d.compras[id]=1; Jogo.guardar(); Som.toque(); feira();
        };
        p.append(b);
      }
    });
  }
  $('#lojaCasa').onclick = feira;
  function ajustes() {
    folha((p) => { p.append(el('h2', t('ajustes'))); const op = (n, v, f) => { const b = el('button', null, 'op'); b.append(el('span', n), el('b', v)); b.onclick = () => f(b); p.append(b); };
      op(t('efeitos'), t(Som.efeitos ? 'ligado' : 'desligado'), () => { Som.ligarEfeitos(!Som.efeitos); Som.toque(); ajustes(); }); op(t('musicaB'), t(Som.musica ? 'ligado' : 'desligado'), () => { Som.ligarMusica(!Som.musica); ajustes(); }); op(t('idioma'), Comum.idioma === 'pt' ? 'Português' : 'English', () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt', 'mh-idioma'); placa(); Casa.idiomas(); Casa.medir(); ajustes(); });
      op(t('centroA'), '', () => { fechar(); dicaCasa(t(matchMedia('(pointer:coarse)').matches ? 'camToque' : 'camMouse'), 6000); }); let certo = 0; op(t('apagar'), '', (b) => { if (!certo++) { b.firstChild.textContent = t('certeza'); return; } Object.assign(d, Jogo.vazio()); Jogo.guardar(); fechar(); veu(refazer); }); p.append(el('p', t('versao'), 'miudo')); });
  }
  const ENSINA = { cozinha: 'Pano nas paredes e móveis, depois escova no chão. A caixa traz coisas que encaixam: a chaleira na boca do fogão, as cadeiras na mesa. O gato chega e fica por lá, ao lado da tigela.', quarto: 'Entra o aspirador: o carpete fica com a trilha penteada. Abajur e livros encaixam no criado.', quadro1: 'Primeiro quadro: algodão e verniz. No fim escolhe-se a parede.', sala: 'Entra o rodo: a janela limpa deixa o sol entrar. O tapete persa se desenrola empoeirado e é aspirado. Pedido: almofada na mancha de sol.', aquario: 'O aquário chega na sala. Soltar o cardume e dar comida. A fome só volta depois de cinco fases (ou cinco dias).', jardim: 'Jardim de inverno em 3D: gerânios na janela, depois regar, podar e replantar.', pote: 'O jarro em 3D: pedrinhas, terra, musgo, mudas, água e a rolha.', quadro2: 'Algodão, espátula e verniz. Uma raposa sob a cera.', escritorio: 'Entra o espanador. Dois pedidos ao mesmo tempo: cacto no sol e poltrona perto dos livros.', mesa: 'Tocar nos objetos liga os sons. Ampulheta marca o tempo.', quadro3: 'Algodão, espátula, pincel e verniz. Um balão sob a cera.', quadro4: 'Tela deitada, com a arte nova: enseada. Só algodão e verniz; escolher onde pendurar na estufa.', quadro5: 'Pôr do sol no porto, com cera.', quadro6: 'Cais antigo: três ferramentas e verniz.', quadro7: 'Baía da oliveira: a mais estragada.' };
  const FALTA = ['Oficina: a fachada está tapada. A máquina da feira morava nela e funciona, dá para abrir aqui embaixo.', 'A mesa de chuva por dentro continua com a pintura 2D. Quadros, aquário e jarro já abrem em 3D.'];
  function bastidores() {
    folha((p) => { p.append(el('h2', 'Bastidores'), el('p', 'Contém as respostas. Toque numa fase para ir direto a ela; o que vem antes fica pronto e o jogo atual é trocado.', 'miudo')); const linha = (a, b, f, cls = '') => { const e = el('button', null, 'op alto' + cls), q = el('span'); q.append(el('strong', a), el('i', b)); e.append(q); e.onclick = () => { fechar(); f(); }; p.append(e); };
      FASES.forEach((f, i) => linha(`${i + 1}. ${TEXTOS.pt['f_' + f.id]}`, ENSINA[f.id], () => { Jogo.pular(i); veu(refazer); }, i === d.passo ? ' agora' : '')); linha('Casa pronta', 'Os cinco cômodos abertos, para passear. Peixes e plantas já pedem cuidado.', () => { Jogo.pular(FASES.length); d.fim = 1; d.dia += 9; Jogo.guardar(); veu(refazer); }); p.append(el('h2', 'O que falta')); for (const f of FALTA) p.append(el('p', f, 'miudo')); linha('Abrir a máquina da feira', 'Tela da versão 2.', () => abrirSolto('grua')); }, 'largo');
  }
  async function abrirSolto(v) { if (ocupado || tela !== 'casa') return; ocupado = true; d.fichas.n = Math.max(3, d.fichas.n); await veu(async () => { $('#objeto').hidden = false; for (const o of document.querySelectorAll('.obj')) o.hidden = o.id.toLowerCase() !== 'o' + v; $('#oBarra').replaceChildren(); $('#oBarra').className = v; $('#objeto').classList.remove('aberta'); $('#oDica').classList.remove('ver'); tela = 'objeto'; objeto = { id: v, v, solto: 1, fase: null }; Casa.parar(); Som.ambiente(v); await Telas[v].abrir(v, null); }); ocupado = false; }
  function fim() { Som.final(); folha((p) => { p.append(el('h2', t('fimTitulo')), el('p', t('fim'))); const b = el('button', t('ficar'), 'placa'); b.onclick = () => { fechar(); ficar(true); }; p.append(b); }); }
  function ficar(v) { ficando = v; if (v && !(d.mix.chuva > 0)) Jogo.mix('chuva', 0.5); Casa.passear(v); placa(); if (v) dicaCasa(t('sairFicar')); }
  function dicaCasa(s, ms = 3500) { const e = $('#comeco'); e.textContent = s; e.hidden = false; setTimeout(() => { e.hidden = d.passo > 0; e.textContent = t('comeco'); }, ms); }
  async function refazer() { for (const id of Object.keys(Quartos.prontos)) Quartos.desmontar(id); for (const v of Object.keys(OBJ).filter((k) => OBJ[k].obra).concat('aquario')) Vivos.atualizar(v); window.Aquario?.recomecar(); Mundo.medir(); Casa.construir(); Casa.retratarTudo(); Casa.medir(); Casa.acordar(); Casa.aquecer(Jogo.alvo()); placa(); Som.ambiente('casa'); rodar(); }
  function semGL(v) { if (!v) { $('#folha').hidden = true; return; } folha((p) => { p.append(el('h2', t('sem3dT')), el('p', t('sem3d'))); const b = el('button', t('tentar'), 'placa'); b.onclick = () => location.reload(); p.append(b); }); }

  function aviso(s) { const e = $('#aviso'); e.textContent = s; e.classList.add('ver'); setTimeout(() => e.classList.remove('ver'), 6000); }
  Object.assign(Jogo, { semGL, folha, fecharFolha: fechar, aviso, casa, abrirVivo, fecharVivo, terminou, ficar, dica, tela: () => tela, tocarComodo: (id) => { if (!Jogo.comodoAberto(id)) { Som.bater('madeira', 0.4); Casa.tremer(id); return; } ir(id); } });
  $('#vez').onclick = () => { Som.iniciar(); Som.toque(); const f = Jogo.fase(); if (f) ir(f.c); else ficar(true); };
  $('#eng').onclick = () => { Som.toque(); ajustes(); }; $('#bast').onclick = () => { Som.toque(); bastidores(); }; $('#oSair').onclick = () => fecharVivo(); $('#dia').onclick = () => { d.noite = !d.noite; Jogo.guardar(); Som.luz(d.noite); Casa.noite(); placa(); };
  addEventListener('pointerdown', () => { Som.misturar(1.5); }, { once: true });
  let re = 0; addEventListener('resize', () => { clearTimeout(re); re = setTimeout(() => { if (!Mundo.medir()) return; if (tela === 'casa') { Casa.medir(); Casa.noite(); } else Comodo.medir(); }, 160); });
  addEventListener('blur', () => { if (tela === 'comodo') Comodo.soltarToque(); });
  window.pausar = () => { parado = true; cancelAnimationFrame(laco); laco = 0; Som.pausar(); if (tela === 'comodo') { Comodo.soltarToque(); Comodo.guardarJa(); } if (objeto) Telas[objeto.v].pausar?.(true); Jogo.guardar(); };
  window.retomar = () => { parado = false; Som.retomar(); if (objeto) Telas[objeto.v].pausar?.(false); rodar(); };
  window.contexto = () => { const c = tela === 'comodo' || objeto ? Comodo.id : null, f = Jogo.fase(), i = f ? FASES.indexOf(f) + 1 : 'fim'; return `Fase ${i}, ${c ? TEXTOS.pt[c] : 'casa'}${objeto ? ' (' + objeto.v + ')' : tela === 'comodo' ? (Comodo.ui.modo === 'limpar' ? ', limpando com ' + (TEXTOS.pt[Comodo.ui.ferr] || '') : ', arrumando') : ''}`; };
  window.voltar = () => { if (!$('#folha').hidden) { fechar(); return true; } if (ficando) { ficar(false); return true; } if (tela === 'objeto') { fecharVivo(); return true; } if (tela === 'comodo') { casa(); return true; } return false; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') window.voltar(); });
  window.Casca?.cor?.('#9cc3d2');
  (async () => { Regras.usar(OBJ, MODELOS); Motor.texturas(); await Promise.all([Vivos.carregar(), document.fonts?.load('700 40px Grand')]); if (!(await Mundo.iniciar())) { $('#veu').classList.remove('sim'); semGL(true); return; } await refazer(); $('#veu').classList.remove('sim'); window.PRONTO = 1; })();
})();
