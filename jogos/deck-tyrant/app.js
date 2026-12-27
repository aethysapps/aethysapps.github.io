// Screens and the fight loop. Rules live in regras.js, the painting in retrato.js, sound in som.js.
(() => {
  'use strict';
  const { t, ls } = Comum, R = Regras, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const jogo = $('#jogo'), camada = $('#camada'), IDS = R.CHEFES.map((c) => c.id);
  // where the face is in each painting: olhos [x, y, rx, ry], boca [x, y, half width, height], rosto [x, y]
  const ROSTO = /*ROSTO*/{
    porteiro: { olhos: [[0.449, 0.263, 0.03, 0.012], [0.6, 0.262, 0.03, 0.012]], boca: [0.53, 0.388, 0.13, 0.075], rosto: [0.525, 0.3] },
    pega: { olhos: [[0.44, 0.325, 0.024, 0.016], [0.585, 0.322, 0.018, 0.015]], boca: [0.525, 0.4, 0.07, 0.08], rosto: [0.52, 0.335], zoom: 1.15 },
    bobo: { olhos: [[0.43, 0.388, 0.052, 0.018], [0.587, 0.388, 0.042, 0.018]], boca: [0.51, 0.485, 0.15, 0.09], rosto: [0.51, 0.39], zoom: 1.1 },
    arquivista: { olhos: [[0.42, 0.24, 0.048, 0.034], [0.597, 0.236, 0.048, 0.034]], boca: [0.508, 0.315, 0.1, 0.06], rosto: [0.51, 0.255], zoom: 1.1 },
    relojoeiro: { olhos: [[0.587, 0.357, 0.036, 0.02]], boca: [0.525, 0.475, 0.12, 0.07], rosto: [0.52, 0.35], zoom: 1.15 },
    esfinge: { olhos: [[0.405, 0.305, 0.042, 0.02], [0.608, 0.302, 0.042, 0.02], [0.512, 0.228, 0.048, 0.022]], boca: [0.51, 0.432, 0.1, 0.06], rosto: [0.51, 0.31], zoom: 1.1 },
    tirano: { olhos: [[0.467, 0.313, 0.04, 0.03], [0.56, 0.312, 0.04, 0.03]], boca: [0.512, 0.388, 0.1, 0.075], rosto: [0.51, 0.3], zoom: 1.15, caveira: true },
    capa: { olhos: [[0.475, 0.317, 0.034, 0.026], [0.548, 0.315, 0.034, 0.026]], boca: [0.51, 0.385, 0.08, 0.06], rosto: [0.51, 0.36], caveira: true },
    sapo: { olhos: [[0.4, 0.275, 0.036, 0.03], [0.635, 0.27, 0.034, 0.03]], boca: [0.53, 0.355, 0.24, 0.075], rosto: [0.525, 0.3], zoom: 1.2 },
  }/*FIM*/;
  const rostoDe = (id) => ROSTO[id] || { olhos: [], boca: [0.5, 0.45, 0.12, 0.12], rosto: [0.5, 0.33] };
  const F = (id) => FALAS[Comum.idioma][id], um = (v) => v[Math.floor(Math.random() * v.length)];
  Comum.usarTextos(TEXTOS, 'dt.idioma');
  let camp = ls.ler('dt.camp', null), cfg = ls.ler('dt.cfg', { n: 1, virtual: true, dif: 'justo' });
  const novaCamp = () => ({ nivel: 0, rel: [], tent: 0, rec: {}, luta: null });
  const gravar = () => ls.gravar('dt.camp', camp);

  // ---- drawings that are pure geometry
  const NAIPE = ['M12 1C9 6 2 9.5 2 15a5 5 0 0 0 8.7 3.400C10.5 20.6 9.6 22 8 23h8c-1.6-1-2.5-2.4-2.7-4.600A5 5 0 0 0 22 15C22 9.5 15 6 12 1z', 'M12 22C5 16 2 12.5 2 8.200A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.200C22 12.5 19 16 12 22z', 'M12 1l8 11-8 11L4 12z', 'M12 1.500a5 5 0 0 0-4.2 7.700A5 5 0 1 0 10.8 17c-.2 2.6-1 4.6-2.8 6h8c-1.8-1.4-2.6-3.4-2.8-6a5 5 0 1 0 3-7.800A5 5 0 0 0 12 1.500z'];
  const sn = (s) => `<svg class="n" viewBox="0 0 24 24"><path d="${NAIPE[s]}"/></svg>`;
  const SV = { espada: 'M20.5 2l-9.7 9 2.7 2.7 9-9.700V2zM9.5 12l-2-1.6-1.7 1.7 2 2L2.5 19.400l2.1 2.1 5.3-5.3 2 2 1.7-1.700L12 14.500z', escudo: 'M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z', gota: 'M12 2c2 5 6 7.5 6 12.500A6 6 0 0 1 12 21a6 6 0 0 1-6-6.500C6 11 9 9 9 6c1.5 1 2.3 2.3 2.6 3.700C12.6 7.5 12.5 5 12 2z', carta: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', cadeado: 'M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z' };
  const sv = (k) => `<svg class="n" viewBox="0 0 24 24"><path d="${SV[k]}"/></svg>`;
  const LI = { voltar: 'M15 4l-8 8 8 8', x: 'M5 5l14 14M19 5L5 19', ajuste: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5', ajuda: 'M8 9a4 4 0 1 1 5.5 3.700c-1 .5-1.5 1.2-1.5 2.300M12 19v.1', desfaz: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9' };
  const li = (k) => `<svg viewBox="0 0 24 24"><path d="${LI[k]}"/></svg>`;
  const ROT = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], CORTE = { 11: 'valete', 12: 'dama', 13: 'rei' };
  const htmlCarta = (c) => { const v = R.valor(c), s = R.naipe(c); return `<span class="c">${ROT[v]}${sn(s)}</span>${CORTE[v] ? `<img src="img/${CORTE[v]}.webp" alt="">` : `<span class="g">${sn(s)}</span>`}`; };
  const corN = (s) => (s === 1 || s === 2 ? 'rub' : '');
  const nomeJ = (j) => t('jogador', { n: j + 1 });

  // ---- one canvas for the painting, moved from screen to screen; one animation loop
  const cv = document.createElement('canvas'); cv.className = 'retrato'; let iniciado = false, rodando = 0, ultimo = 0, parado = false;
  async function pintar(onde, src, d) { onde.prepend(cv); if (!iniciado) { Retrato.iniciar(cv); iniciado = true; } Retrato.boca = Som.boca; try { await Retrato.chefe(src, d); } catch { /* picture missing: the screen still works */ } ligar(); }
  function ligar() { if (!rodando && !parado && cv.isConnected) { ultimo = performance.now(); rodando = requestAnimationFrame(quadro); } }
  function quadro(q) { rodando = 0; if (parado || !cv.isConnected) return; const dt = Math.min(0.05, (q - ultimo) / 1000); ultimo = q; Retrato.passo(dt); L?.tempo(dt); rodando = requestAnimationFrame(quadro); }
  window.pausar = () => { parado = true; Som.calar(); if (rodando) cancelAnimationFrame(rodando); rodando = 0; };
  window.retomar = () => { parado = false; ligar(); };

  // ---- overlays
  let aoFechar = null;
  function abrir(html, fechar) { camada.innerHTML = `<div class="folha" role="dialog">${html}</div>`; aoFechar = fechar || null; camada.onclick = (e) => { if (e.target === camada) fecharCamada(); }; const x = $('[data-x]', camada); if (x) x.onclick = () => { Som.toque(); fecharCamada(); }; return camada.firstChild; }
  function fecharCamada() { camada.innerHTML = ''; const f = aoFechar; aoFechar = null; f?.(); }
  const bx = () => `<button class="ic" data-x aria-label="${t('fechar')}">${li('x')}</button>`;
  function regras() {
    abrir(`${bx()}<h2 class="gotica">${t('regras')}</h2><p>${t('r1')}</p><div class="naipes4">${[['rE', 0], ['rC', 1], ['rO', 2], ['rP', 3]].map(([k, s]) => `<div><span class="${corN(s)}">${sn(s)}</span>${t(k)}</div>`).join('')}</div><p>${t('r2')}</p><p>${t('r3')}</p><p>${t('r4')}</p><p>${t('r6')}</p><p>${t('r5')}</p>`);
  }
  function ajustes() {
    let certeza = false; const d = abrir('');
    const p = () => { d.innerHTML = `${bx()}<h2 class="gotica">${t('ajustes')}</h2>${[['som', Comum.mudo ? 'desligado' : 'ligado'], ['voz', Som.voz ? 'ligado' : 'desligado'], ['idioma', null]].map(([k, v]) => `<button class="linha" data-k="${k}">${t(k)}<span>${v ? t(v) : Comum.idioma === 'pt' ? 'Português' : 'English'}</span></button>`).join('')}${L ? `<button class="linha" data-k="sair">${t('abandonar')}</button>` : `<button class="linha" data-k="modo">${t('modo')}<span>${t(cfg.virtual ? 'tela' : 'reais')}, ${cfg.n}</span></button>${camp ? `<button class="linha" data-k="apaga">${t(certeza ? 'certeza' : 'apagar')}</button>` : ''}`}`;
      $('[data-x]', d).onclick = () => { Som.toque(); fecharCamada(); };
      $$('[data-k]', d).forEach((b) => { b.onclick = () => { const k = b.dataset.k; if (k === 'som') Comum.mutar(!Comum.mudo); if (k === 'voz') { Som.voz = !Som.voz; Som.calar(); } if (k === 'idioma') { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt', 'dt.idioma'); if (L) L.redesenhar(); else tela(); } if (k === 'sair') { fecharCamada(); galeria(); return; } if (k === 'modo') { preparar(() => { if (camp) { camp.luta = null; gravar(); } tela(); }); return; } if (k === 'apaga') { if (certeza) { camp = null; ls.gravar('dt.camp', null); fecharCamada(); inicio(); return; } certeza = true; } Som.toque(); p(); }; }); };
    p();
  }
  function preparar(depois) {
    const c = { ...cfg }, d = abrir('');
    const p = () => { d.innerHTML = `${bx()}<h2 class="gotica">${t('comoTitulo')}</h2><div class="modos"><button class="modo" data-v="1" aria-pressed="${c.virtual}"><span class="des"><span class="fone" style="background-image:url(img/porteiro.webp)"><i></i><i></i><i></i></span></span><b>${t('tela')}</b><small>${t('telaSub')}</small></button><button class="modo" data-v="0" aria-pressed="${!c.virtual}"><span class="des"><span class="leque">${[-24, -8, 8, 24].map((a) => `<i style="transform:rotate(${a}deg)"></i>`).join('')}</span></span><b>${t('reais')}</b><small>${t('reaisSub')}</small></button></div><h3>${t('quantos')}</h3><div class="pilulas">${[1, 2, 3, 4].map((n) => `<button data-n="${n}" aria-pressed="${c.n === n}">${n}</button>`).join('')}</div><h3>${t('dificuldade')}</h3><div class="pilulas">${['leve', 'justo', 'cruel'].map((k) => `<button data-d="${k}" aria-pressed="${c.dif === k}">${t(k)}</button>`).join('')}</div><button class="bt" data-ok>${t('entrar')}</button>`;
      $('[data-x]', d).onclick = () => { Som.toque(); fecharCamada(); };
      $$('.modo', d).forEach((b) => { b.onclick = () => { c.virtual = b.dataset.v === '1'; Som.carta(); p(); }; }); $$('[data-n]', d).forEach((b) => { b.onclick = () => { c.n = +b.dataset.n; Som.toque(); p(); }; }); $$('[data-d]', d).forEach((b) => { b.onclick = () => { c.dif = b.dataset.d; Som.toque(); p(); }; });
      $('[data-ok]', d).onclick = () => { Som.larga(); cfg = c; ls.gravar('dt.cfg', cfg); aoFechar = null; fecharCamada(); depois(); }; };
    p();
  }

  // ---- cover and gallery
  let tela = null, L = null;
  function deixar() { L?.sair(); L = null; Som.calar(); camada.innerHTML = ''; aoFechar = null; window.Casca?.telaAcesa?.(false); }
  const diaDe = () => { const d = Comum.hoje(), r = Comum.sorte(d * 7 + 5); r(); const chefe = Math.floor(r() * 8), proprios = Object.assign({}, ...R.CHEFES[chefe].tr), op = [['trava', 1], ['furto', 3], ['memoria', 3]].filter(([k]) => !(k in proprios)), x = op[Math.floor(r() * op.length)] || null; return { d, chefe, emprestimo: x && { [x[0]]: x[1] }, extra: x && x[0], rel: Comum.embaralhar(R.RELIQUIAS, r).slice(0, chefe) }; };
  function inicio() {
    deixar(); tela = inicio; const feito = ls.ler('dt.dia', 0) === Comum.hoje();
    jogo.innerHTML = `<section class="tela capa"><div class="cantos"><button class="ic" data-r aria-label="${t('regras')}">${li('ajuda')}</button><button class="ic" data-a aria-label="${t('ajustes')}">${li('ajuste')}</button></div><h1><span>Deck</span><span>Tyrant</span></h1><div class="pe"><p>${t('sub')}</p><button class="bt" data-j>${t(camp ? 'continuar' : 'jogar')}</button>${camp && camp.nivel > 0 ? `<button class="bt liso" data-d>${t(feito ? 'diaFeito' : 'dia')}</button>` : ''}</div></section>`;
    pintar($('.capa'), 'img/capa.webp', rostoDe('capa')); Retrato.raiva(0.12);
    $('[data-j]').onclick = () => { Som.larga(); if (camp) galeria(); else preparar(() => { camp = novaCamp(); gravar(); duelo(0); }); };
    const d = $('[data-d]'); if (d) d.onclick = () => { Som.larga(); fichaDia(); }; $('[data-r]').onclick = () => { Som.toque(); regras(); }; $('[data-a]').onclick = () => { Som.toque(); ajustes(); };
  }
  function galeria() {
    deixar(); tela = galeria; if (!camp) camp = novaCamp();
    jogo.innerHTML = `<section class="tela parede"><header class="topo"><button class="ic" data-v aria-label="${t('voltar')}">${li('voltar')}</button><h2 class="gotica">${t('galeria')}</h2><button class="ic" data-a aria-label="${t('ajustes')}">${li('ajuste')}</button></header><div class="quadros">${IDS.map((id, i) => { const est = i < camp.nivel ? 'feito' : i === camp.nivel ? 'agora' : 'preso'; return `<button class="quadro ${est}" data-c="${i}"><span class="mold"><i style="background-image:url(img/${id}.webp)"></i>${est === 'feito' ? `<span class="lacre">${sn(i % 4)}</span>` : ''}</span><b>${est === 'preso' ? '?' : F(id).nome}</b><small>${est === 'feito' ? `${t('vencido')}${camp.rec[id] ? `, ${camp.rec[id]} ${t('jogadas').toLowerCase()}` : ''}` : est === 'agora' ? F(id).epi : ''}</small></button>`; }).join('')}</div>${camp.nivel >= 8 ? '' : ''}</section><div class="estante">${camp.nivel >= 8 ? `<button class="bt" data-nova>${t('recomecar')}</button>` : ''}${camp.rel.length ? camp.rel.map((r) => `<button data-r="${r}" aria-label="${t('rel_' + r)}"><img src="img/rel-${r}.webp" alt=""></button>`).join('') : `<p>${t('semReliquias')}</p>`}</div>`;
    $('[data-v]').onclick = () => { Som.toque(); inicio(); }; $('[data-a]').onclick = () => { Som.toque(); ajustes(); };
    $$('[data-r]').forEach((b) => { b.onclick = () => { Som.toque(); const r = b.dataset.r; abrir(`${bx()}<div class="ficha"><img src="img/rel-${r}.webp" alt="" style="width:130px;height:130px;object-fit:contain"><h2 class="gotica">${t('rel_' + r)}</h2><p>${t(`rel_${r}_d`)}</p></div>`); }; });
    const nv = $('[data-nova]'); if (nv) nv.onclick = () => { Som.larga(); const rec = camp.rec; preparar(() => { camp = { ...novaCamp(), rec }; gravar(); galeria(); }); };
    $$('.quadro').forEach((b) => { b.onclick = () => { const i = +b.dataset.c; if (i > camp.nivel) { Som.ferro(); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], 260); return; } Som.toque(); ficha(i); }; });
    $('.quadro.agora')?.scrollIntoView({ block: 'center' });
    if (camp.oferta) { abrir(`<div class="fim"><h2 class="gotica" style="margin:0">${t('escolhaRel')}</h2>${tresRel(camp.oferta)}</div>`); camada.onclick = null; ligarRel(galeria); }
  }
  const tresRel = (ops) => `<div class="tres">${ops.map((r) => `<button class="rel" data-rel="${r}"><img src="img/rel-${r}.webp" alt=""><b>${t('rel_' + r)}</b><small>${t(`rel_${r}_d`)}</small></button>`).join('')}</div>`;
  function ligarRel(depois) { let foi = false; $$('[data-rel]').forEach((b) => { b.onclick = () => { if (foi) return; foi = true; Som.reliquia(); camp.rel.push(b.dataset.rel); camp.oferta = null; gravar(); b.animate([{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'scale(.6) translateY(60px)', opacity: 0 }], { duration: 420, fill: 'forwards' }); setTimeout(depois, 430); }; }); }
  function ficha(i) {
    const id = IDS[i], tr = Object.keys(R.CHEFES[i].tr[0]).filter((k) => k !== 'carga'), salva = camp.luta && camp.luta.tipo === 'camp' && camp.luta.e.chefe === i;
    const d = abrir(`${bx()}<div class="ficha"><div class="foto" style="background-image:url(img/${id}.webp)"></div><h2 class="gotica">${F(id).nome}</h2><em>${F(id).epi}</em><p>${i === 7 ? t('regra_trava') + ' ' + t('regra_furto') + ' ' + t('regra_mentira') : tr.map((k) => t('regra_' + k)).join(' ')}</p><button class="bt" data-ok>${t(salva ? 'retomar' : 'enfrentar')}</button></div>`);
    $('[data-ok]', d).onclick = () => { Som.larga(); if (salva) lutar(camp.luta); else duelo(i); };
  }
  function fichaDia() {
    const x = diaDe(), id = IDS[x.chefe]; const d = abrir(`${bx()}<div class="ficha"><div class="foto" style="background-image:url(img/${id}.webp)"></div><h2 class="gotica">${F(id).nome}</h2><em>${F(id).epi}</em>${x.extra ? `<p>${t('truqueExtra', { n: t('regra_' + x.extra) })}</p>` : ''}${x.rel.length ? `<div class="estante" style="position:static;min-height:0;background:none;flex-wrap:wrap">${x.rel.map((r) => `<img src="img/rel-${r}.webp" alt="${t('rel_' + r)}">`).join('')}</div>` : ''}<button class="bt" data-ok>${t('enfrentar')}</button></div>`);
    $('[data-ok]', d).onclick = () => { Som.larga(); lutar({ tipo: 'dia', d: x.d, e: R.nova({ chefe: x.chefe, n: cfg.n, virtual: cfg.virtual, dificuldade: cfg.dif, reliquias: x.rel, emprestimo: x.emprestimo, semente: x.d }) }); };
  }
  function duelo(i) {
    const nivel = i === camp.nivel, extra = nivel ? Math.min(18, camp.tent * 6) : 0;
    lutar({ tipo: 'camp', e: R.nova({ chefe: i, n: cfg.n, virtual: cfg.virtual, dificuldade: cfg.dif, reliquias: nivel ? camp.rel : camp.rel.slice(0, i), extra, semente: (Math.random() * 2 ** 31) | 0 }) });
  }

  // ---- the fight
  function lutar(sessao) {
    deixar(); tela = galeria; let e = sessao.e, vis, sel = [], ocupado = true, vivo = true, duvido = false, coberta = false, antes = null, pik = { v: [], s: [] }, relogio = 0, tiqueS = 0, avisoCompra = '', embar = null, trava = null;
    const id = IDS[e.chefe], tutorial = sessao.tipo === 'camp' && e.chefe === 0 && camp.nivel === 0; let passoTut = e.turno; const calmo = Comum.calmo();
    window.Casca?.telaAcesa?.(true); if (!window.Casca) navigator.wakeLock?.request('screen').then((w) => { if (vivo) trava = w; else w.release(); }).catch(() => {});
    const espera = (ms) => new Promise((ok) => setTimeout(ok, calmo ? ms * 0.6 : ms));
    jogo.innerHTML = `<section class="tela luta"><div class="palco"><header class="sobre hud"><button class="ic" data-a>${li('ajuste')}</button><div class="meio"><b class="gotica nome"></b><div class="pv"><s></s><i></i><em style="left:66.6%"></em><em style="left:33.3%"></em><span></span></div></div><button class="ic" data-r>${li('ajuda')}</button></header><div class="sobre pavio" hidden><i></i></div><div class="sobre base"><div class="fala"></div><div class="intento"></div></div></div><div class="mesa"><div class="centro"></div></div></section>`;
    const palco = $('.palco'), mesa = $('.mesa'), centro = $('.centro'), fala = $('.fala');
    $('[data-a]').onclick = () => { Som.toque(); ajustes(); }; $('[data-r]').onclick = () => { Som.toque(); regras(); };
    const sincronizar = () => { vis = { pv: e.pv, vida: e.vida, escudo: e.escudo, maos: e.maos.map((m) => [...m]), monte: e.qMonte, j: e.vez, fase: e.fase }; };
    sincronizar();

    let tFala = 0;
    function dizer(txt, ms = 2600, mente) { if (!vivo) return 0; fala.textContent = txt; fala.style.opacity = 1; clearTimeout(tFala); const d = Som.falar(txt, id, mente); tFala = setTimeout(() => { fala.style.opacity = 0; }, Math.max(ms, d + 900)); return d; }
    function aviso(txt, ms = 1100) { const a = document.createElement('div'); a.className = 'aviso'; a.textContent = txt; palco.append(a); a.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.16 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) scale(1)' }], { duration: ms, easing: 'ease-out' }).onfinish = () => a.remove(); }
    function numero(txt, x, y, cl = '') { const a = document.createElement('div'); a.className = 'num ' + cl; a.textContent = txt; a.style.left = x + 'px'; a.style.top = y + 'px'; document.body.append(a); a.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(.4)' }, { transform: 'translate(-50%,-70%) scale(1.25)', offset: 0.18 }, { opacity: 1, transform: 'translate(-50%,-80%) scale(1)', offset: 0.6 }, { opacity: 0, transform: 'translate(-50%,-150%) scale(.95)' }], { duration: 1050, easing: 'ease-out' }).onfinish = () => a.remove(); }
    const cara = () => { const r = palco.getBoundingClientRect(), [x, y] = Retrato.naTela(...rostoDe(id).rosto); return [r.left + x, r.top + Math.max(90, Math.min(r.height * 0.7, y))]; };

    function hud() {
      $('.nome').textContent = F(id).nome; const k = vis.pv / e.pvMax; $('.pv i').style.transform = $('.pv s').style.transform = `scaleX(${k})`; $('.pv span').textContent = vis.pv; $$('.pv em').forEach((s, i) => s.classList.toggle('q', vis.fase > i));
    }
    function intento() {
      const i = e.int, tr = R.truques(e), s = [], sinal = (ic, tx, mau) => s.push(`<div class="sinal ${mau ? 'mau' : ''}">${ic}<span>${tx}</span></div>`);
      if (i.pesado) sinal(sv('espada'), t('pesado'), 1); if (i.carregando) sinal(sv('espada'), t('carregando', { n: i.quebra }), 1);
      if (i.cegas) sinal(sv('carta'), t(e.virtual ? 'cegasTela' : 'cegas'), 1);
      if (i.trava.length) sinal(sv('cadeado'), t('trava', { n: `<span class="cad">${i.trava.map((x) => `<span class="${corN(x)}">${sn(x)}</span>`).join('')}</span> ${i.trava.map((x) => t('trava' + x)).join(` ${t('e')} `)}` }), 1);
      if (i.pedido) sinal(sv('gota'), `<b>${t('quer', { n: t(i.pedido) })}</b><br>${t('querFx')}${tr.fome > 1 ? ', ' + t('querCome') : ''}`);
      if (i.furto) sinal(sv('carta'), t('furto'), 1); if (e.qTesouro) sinal(sv('carta'), t('tesouro', { n: e.qTesouro }));
      if (tr.memoria && e.memoria.length) sinal(sv('carta'), t('catalogo', { n: `<b>${e.memoria.map((v) => ROT[v]).join(', ')}</b>` }), 1);
      if (tr.relogio) sinal(mostrador(e.hora), t('sino', { h: `<b>${e.hora}</b>`, n: i.sino }), e.hora > 8);
      if (tr.segredo) sinal(sv('gota'), e.pistas.length ? e.pistas.slice(-4).map((p) => `<b>${p.v.map((v) => ROT[v]).filter((x, k, a) => a.indexOf(x) === k).join('-')}</b> ${t('q' + p.q)}`).join(', ') : t('segredo'));
      const b = R.blocoPublico(e); if (b) sinal('', !b.falta ? t('mentiu0') : b.resta === 1 ? t('mentiu1') : t('mentiu', { f: b.falta, r: b.resta }));
      if (i.silencio) s.push(`<button class="sinal" data-sil>${t('silencio')}${i.falaram ? '' : ': ' + t('falaram')}</button>`);
      if (b && b.falta) s.push(`<button class="sinal" data-duv aria-pressed="${duvido}">${t(duvido ? 'duvidando' : 'duvido')}</button>`);
      const g = i.carregando ? 0 : i.golpe + e.qTesouro + i.falaram * 5; $('.intento').innerHTML = `<div class="golpe ${g ? '' : 'zero'} ${b && b.falta ? 'duvida' : ''}">${sv('espada')}${i.carregando ? '...' : g}</div><div class="sinais">${s.slice(0, 5).join('')}</div>`;
      const d = $('[data-duv]'); if (d) d.onclick = () => { if (ocupado) return; duvido = !duvido; Som.toque(); intento(); }; const f = $('[data-sil]'); if (f) f.onclick = () => { if (ocupado || i.falaram > 2) return; i.falaram++; Som.selo(); dizer(um(F(id).bate)); Retrato.golpe(0.4); intento(); };
      $('.pavio').hidden = !tr.relogio;
    }
    const mostrador = (h) => `<svg class="n" viewBox="0 0 24 24" style="font-size:30px"><circle cx="12" cy="12" r="10.5" fill="#dfe0d2"/><path d="M12 12L${12 + 8 * Math.sin((h / 12) * 6.283)} ${12 - 8 * Math.cos((h / 12) * 6.283)}M12 1.800v2.500M12 19.700v2.500M1.8 12h2.500M19.7 12h2.5" stroke="#1b1d1b" stroke-width="2.2" stroke-linecap="round"/></svg>`;

    function painel() { // builds the table: status, hint, hand or keypad, actions
      const cego = e.int.cegas && e.virtual;
      centro.innerHTML = `<div class="estado ${vis.vida <= 10 ? 'pouca' : ''}"><div class="vela" aria-label="${t('vida')}"><b data-vida>${vis.vida}</b><div class="cera"><i></i></div></div><div class="placa ${vis.escudo ? '' : 'nada'}" aria-label="${t('escudo')}">${sv('escudo')}<b data-esc>${vis.escudo}</b></div>${!e.virtual && antes ? `<button class="ic" data-des aria-label="${t('desfazer')}">${li('desfaz')}</button>` : ''}<div class="montinho" aria-label="${t('monte')}"><i></i><span data-mt>${vis.monte}</span></div></div><div class="dica"></div>${e.virtual ? '<div class="mao"></div>' : `<div class="teclas vs">${ROT.slice(1).map((r, i) => `<button data-v="${i + 1}">${r}</button>`).join('')}<button class="limpa" data-l aria-label="${t('apagar')}">${li('x')}</button></div><div class="teclas ns">${['fxE', 'fxC', 'fxO', 'fxP'].map((k, s) => `<button data-s="${s}" class="${corN(s)}">${sn(s)}<small>${t(k)}</small></button>`).join('')}</div>`}<div class="acoes"><button class="bt liso" data-resp>${t('respirar')}<small>${t('respirarSub', { c: 3 + (e.rel.includes('dado') ? 1 : 0), e: 4 + (e.rel.includes('ouvido') ? 3 : 0) })}</small></button><button class="bt" data-at></button></div>`;
      medidor(); $('[data-resp]').onclick = () => jogar({ respirar: true }); $('[data-at]').onclick = () => jogar({ cartas: sel });
      const ds = $('[data-des]'); if (ds) ds.onclick = () => { if (ocupado) return; Som.carta(); e = JSON.parse(antes); antes = null; avisoCompra = ''; sincronizar(); comecarVez(true); };
      if (e.virtual) montarMao(cego); else teclado(); dica(); botao(); $('[data-resp]').disabled = coberta;
    }
    function medidor() { const c = $('.cera i'); if (!c) return; c.style.width = `${Math.max(0, (vis.vida / e.vidaMax) * 92)}%`; $('[data-vida]').textContent = vis.vida; $('[data-esc]').textContent = vis.escudo; $('.placa').classList.toggle('nada', !vis.escudo); $('.estado').classList.toggle('pouca', vis.vida <= 10); $('[data-mt]').textContent = vis.monte; }
    function dica() {
      const d = $('.dica'); if (!d) return; let x = '';
      if (coberta) x = ''; else if (tutorial && passoTut < 6 && !(passoTut === 3 && !e.int.trava.length)) x = t('d' + Math.min(5, passoTut)); else if (avisoCompra) x = avisoCompra; if (!e.virtual && avisoCompra) x = avisoCompra + (tutorial && passoTut < 6 ? '. ' + t('d' + passoTut) : '');
      if (e.n > 1 && !coberta) x = `<b>${t('vez', { j: nomeJ(e.vez) })}</b>${x ? '. ' + x : ''}`; d.innerHTML = x;
    }
    function botao() {
      const b = $('[data-at]'); if (!b) return; const p = sel.length ? R.prever(e, sel) : null, tr = R.truques(e); b.disabled = !p || coberta;
      if (coberta || !p) { b.innerHTML = `${t('atacar')}<small>${sel.length ? t('combo') : t(e.virtual ? 'escolhaMao' : 'escolha')}</small>`; return; }
      if (e.int.cegas && e.virtual) { b.innerHTML = `${t('atacar')}<small>?</small>`; return; }
      b.innerHTML = `${t('atacar')}<div class="fx"><span>${sv('espada')}<b>${tr.segredo ? Math.round(p.dano / 2) + '+' : p.dano}</b></span>${p.escudo ? `<span>${sv('escudo')}${p.escudo}</span>` : ''}${p.cura ? `<span>${sn(1)}${p.cura}</span>` : ''}${p.compra > 1 ? `<span>${sv('carta')}+${p.compra}</span>` : ''}</div>`;
    }

    // ---- hand on screen
    let els = new Map();
    function montarMao(cego) {
      const m = $('.mao'); els = new Map(); sel = [];
      for (const c of ordem(vis.maos[vis.j], cego)) criarCarta(c, m, coberta || cego); arrumar();
      if (coberta) { const v = document.createElement('div'); v.className = 'veu'; v.innerHTML = `<button class="bt">${nomeJ(e.vez)}: ${t('virar')}</button>`; m.append(v); v.firstChild.onclick = () => { coberta = false; v.remove(); $('[data-resp]').disabled = false; Som.carta(); Som.carta(0.07); els.forEach((x) => x.classList.toggle('costas', !!e.int.cegas)); arrumar(); dica(); botao(); }; }
      m.onpointerdown = toque;
    }
    const ordem = (v, cego) => (cego ? (embar ||= Comum.embaralhar(v)) : [...v].sort((a, b) => a - b));
    function criarCarta(c, m, costas) { const x = document.createElement('div'); x.className = `carta ${corN(R.naipe(c)) ? 'v' : ''} ${costas ? 'costas' : ''}`; x.dataset.c = c; x.innerHTML = htmlCarta(c); x.style.transform = 'translate(160px,60px) rotate(20deg)'; m.append(x); els.set(c, x); return x; }
    function arrumar(dy = 0, dx = 0) {
      const m = $('.mao'); if (!m) return; const cego = e.int.cegas && !ocupado, lista = ordem(vis.maos[vis.j], cego).filter((c) => els.has(c)), n = lista.length, W = m.clientWidth, l = els.size ? els.values().next().value.offsetWidth : 70, passo = n > 1 ? Math.min(l * 0.92, (W - l - 8) / (n - 1)) : 0, tr = R.truques(e);
      const pares = sel.length && !cego ? new Set(R.jogadas(vis.maos[vis.j]).filter((j) => sel.every((c) => j.includes(c))).flat()) : null;
      lista.forEach((c, i) => { const k = i - (n - 1) / 2, x = els.get(c), s = sel.includes(c), comb = pares?.has(c) && !s; m.append(x); x.classList.toggle('sel', s); x.classList.toggle('apag', !!pares && !s && !comb); x.classList.toggle('presa', !coberta && !cego && (tr.memoria && e.memoria.includes(R.valor(c)) || e.int.trava.includes(R.naipe(c)) && sel.length < 2));
        x.style.transform = `translate(${k * passo + (s ? dx : 0)}px,${Math.abs(k) ** 1.7 * 0.9 - (s ? 26 : comb ? 9 : 0) + (s ? dy : 0)}px) rotate(${s ? 0 : k * 1.6}deg)`; });
      const v = $('.veu', m); if (v) m.append(v);
    }
    function escolher(c) {
      const mao = vis.maos[vis.j]; if (e.int.cegas) { sel = sel[0] === c ? [] : [c]; return; }
      if (sel.includes(c)) { const r = sel.filter((x) => x !== c); sel = !r.length || R.tipo(r) ? r : [c]; return; }
      const j = R.jogadas(mao).filter((p) => p.includes(c) && sel.every((x) => p.includes(x))).sort((a, b) => a.length - b.length)[0]; sel = j ? [...j] : [c];
    }
    function toque(ev) {
      if (ocupado || coberta) return; const x = ev.target.closest('.carta'); if (!x) return; const c = +x.dataset.c, tinha = sel.includes(c), y0 = ev.clientY, x0 = ev.clientX, m = $('.mao'); let arr = false; relogioInicia();
      if (!tinha) { escolher(c); Som.carta(); Comum.vibrar(8, 60); arrumar(); botao(); }
      try { m.setPointerCapture(ev.pointerId); } catch { /* synthetic pointer */ }
      m.onpointermove = (a) => { const dy = a.clientY - y0; if (dy < -12) arr = true; if (arr) { sel.forEach((k) => { els.get(k).style.transition = 'none'; }); arrumar(Math.min(0, dy), (a.clientX - x0) * 0.6); } };
      m.onpointerup = m.onpointercancel = (a) => { m.onpointermove = m.onpointerup = m.onpointercancel = null; sel.forEach((k) => { els.get(k).style.transition = ''; }); if (arr && a.type === 'pointerup' && a.clientY - y0 < -70 && R.tipo(sel)) return jogar({ cartas: sel }); if (tinha && !arr) { escolher(c); Som.larga(); } arrumar(); botao(); };
    }

    // ---- keypad for a real deck: numbers x suits, so one card is two taps and a pair is three
    function teclado() {
      const faixa = () => { sel = []; for (const v of pik.v) for (const s of pik.s) sel.push(R.carta(v, s)); const tr = R.truques(e);
        $$('[data-v]', centro).forEach((b) => { const v = +b.dataset.v; b.setAttribute('aria-pressed', pik.v.includes(v)); b.classList.toggle('riscado', !!(tr.memoria && e.memoria.includes(v))); }); $$('[data-s]', centro).forEach((b) => { const s = +b.dataset.s; b.setAttribute('aria-pressed', pik.s.includes(s)); b.classList.toggle('riscado', pik.v.length === 1 && e.fora.includes(R.carta(pik.v[0], s))); }); botao(); };
      $$('[data-v]', centro).forEach((b) => { b.onclick = () => { if (ocupado) return; relogioInicia(); const v = +b.dataset.v; Som.toque(); if (pik.v.includes(v)) pik.v = pik.v.length === 1 ? [] : [v]; else if (!pik.v.length || pik.s.length > 1) pik.v = [v]; else { const a = Math.min(v, ...pik.v), z = Math.max(v, ...pik.v); pik.v = []; for (let k = a; k <= z; k++) pik.v.push(k); } faixa(); }; });
      $$('[data-s]', centro).forEach((b) => { b.onclick = () => { if (ocupado) return; relogioInicia(); const s = +b.dataset.s; Som.toque(); if (pik.s.includes(s)) pik.s = pik.s.length === 1 ? [] : [s]; else if (pik.v.length > 1) pik.s = [s]; else pik.s.push(s); faixa(); }; });
      $('[data-l]').onclick = () => { Som.larga(); pik = { v: [], s: [] }; faixa(); }; faixa();
    }
    /** real deck only: something the table must do before going on */
    function instruir(txt, des = '') { return new Promise((ok) => { centro.innerHTML = `<div class="instr">${des}<p>${txt}</p><button class="bt">${t('feito')}</button></div>`; $('.bt', centro).onclick = () => { Som.larga(); painel(); $$('.acoes .bt').forEach((b) => { b.disabled = true; }); ok(); }; }); }

    // ---- clockmaker
    const maxT = () => (R.TEMPO[e.fase] + (tutorial ? 10 : 0)) * (e.virtual ? 1 : 1.6); const relogioInicia = () => {};
    function tempo(dt) {
      if (!e.fim) Som.pulsar(dt, e.fase); if (!R.truques(e).relogio || ocupado || coberta || e.fim || camada.firstChild) return;
      relogio -= dt; const p = $('.pavio'); p.firstChild.style.transform = `scaleX(${Math.max(0, relogio / maxT())})`; p.classList.toggle('pouco', relogio < 6); const s = Math.ceil(relogio); if (s !== tiqueS) { tiqueS = s; Som.tique(relogio < 6); }
      if (relogio <= 0) { relogio = maxT(); ocupado = true; aviso(t('eTempo')); tocar(R.tempoEsgotado(e)).then(() => { if (!vivo || e.fim) return; ocupado = false; sincronizar(); medidor(); }); }
    }

    async function jogar(acao) {
      if (ocupado || coberta) return; if (!acao.respirar && !R.tipo(acao.cartas)) return; ocupado = true; antes = e.virtual ? null : JSON.stringify(e); avisoCompra = ''; const a = { ...acao, duvido }; duvido = false;
      const ev = R.agir(e, a); if (!ev.length) { ocupado = false; return; }
      if (e.fim) { if (sessao.tipo === 'camp') camp.luta = null; } else if (sessao.tipo === 'camp') camp.luta = { tipo: 'camp', e }; gravar();
      $$('.acoes .bt').forEach((b) => { b.disabled = true; }); embar = null; await tocar(ev); if (!vivo || e.fim) return; passoTut++; pik = { v: [], s: [] }; sel = []; sincronizar(); comecarVez();
    }
    function voar(cartas) { // cards leap from the hand (or the table) to the boss
      const [tx, ty] = cara(); cartas.forEach((c, i) => { const o = els.get(c); let r = o?.getBoundingClientRect(); if (!r) { const q = centro.getBoundingClientRect(); r = { left: q.left + q.width / 2 - 37 + (i - (cartas.length - 1) / 2) * 40, top: q.top + 60 }; } const x = document.createElement('div'); x.className = `carta ${corN(R.naipe(c)) ? 'v' : ''}`; x.innerHTML = htmlCarta(c); Object.assign(x.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', bottom: 'auto', margin: 0, zIndex: 11, transition: 'none' }); document.body.append(x); o?.remove(); els.delete(c);
        x.animate([{ transform: 'none' }, { transform: `translate(0,-26px) rotate(${i * 6 - 6}deg) scale(1.12)`, offset: 0.3, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: `translate(${tx - r.left - 37}px,${ty - r.top - 50}px) rotate(${200 + i * 40}deg) scale(.42)`, opacity: 1 }], { duration: 430, delay: i * 55, fill: 'both' }).onfinish = () => x.remove(); }); Som.voo(); }

    async function tocar(ev) {
      const G = F(id), fora = () => !vivo; let truque = false;
      for (let q = 0; q < ev.length; q++) {
        const x = ev[q]; if (fora()) return; const mesaR = centro.getBoundingClientRect();
        if (x.t === 'joga') { vis.maos[x.j] = (vis.maos[x.j] || []).filter((c) => !x.cartas.includes(c)); sel = []; voar(x.cartas); arrumar(); await espera(440 + x.cartas.length * 50); if (x.presas) Som.ferro(); }
        else if (x.t === 'dano') { vis.pv -= x.v; hud(); const [cx, cy] = cara(), f = Math.min(1, x.v / 40); if (x.v) { Retrato.golpe(0.35 + f * 0.65); Som.acerto(f); numero(x.v, cx, cy); if (!calmo) palco.animate([{ transform: 'none' }, { transform: `translate(${6 + 8 * f}px,${-4 * f}px)` }, { transform: `translate(${-6 - 5 * f}px,3px)` }, { transform: 'none' }], 240); } else { Som.vazio(); aviso(t('eGelou'), 900); if (Math.random() < 0.6) { dizer(um(G.truque)); truque = true; } }
          if (x.q >= 0 && x.q < 3) aviso(t('q' + x.q), 1100); await espera(x.forte ? 560 : 420); if (x.forte && Math.random() < 0.6 && !e.fim) { dizer(um(G.apanha)); truque = true; } }
        else if (x.t === 'pego') { vis.pv -= x.v; hud(); aviso(t('ePego')); Retrato.golpe(0.8); Som.acerto(0.5); await espera(900); }
        else if (x.t === 'verdade') { aviso(t('eVerdade')); Retrato.raiva(1); await espera(900); }
        else if (x.t === 'decifrou') { aviso(t('eDecifrou')); Som.reliquia(); await espera(800); }
        else if (x.t === 'respira') { ruidoRespira(); await espera(200); }
        else if (x.t === 'escudo') { vis.escudo += x.v; medidor(); Som.escudo(); numero('+' + x.v, mesaR.left + mesaR.width * 0.66, mesaR.top + 14, 'p esc'); await espera(260); }
        else if (x.t === 'cura') { vis.vida += x.v; medidor(); Som.cura(); numero('+' + x.v, mesaR.left + 40, mesaR.top + 10, 'p cura'); await espera(260); }
        else if (x.t === 'servido') { aviso(t('eServido')); await espera(500); }
        else if (x.t === 'quebra') { aviso(t('eQuebra')); Retrato.golpe(1); Som.ferro(); await espera(700); }
        else if (x.t === 'devolve') { if (e.virtual) { vis.maos[x.j].push(...x.cartas); x.cartas.forEach((c) => criarCarta(c, $('.mao'))); arrumar(); aviso(t('eDevolve')); Som.reliquia(); await espera(700); } else { await instruir(t('iDevolve', { j: nomeJ(x.j) })); } }
        else if (x.t === 'compra') { if (x.embaralhou) { if (e.virtual) Som.carta(0.1); else await instruir(t('iEmbaralha')); }
          if (e.virtual) { x.novas.forEach((c, i) => { vis.maos[x.j].push(c); criarCarta(c, $('.mao')); Som.carta(i * 0.09); }); requestAnimationFrame(() => arrumar()); vis.monte = Math.max(0, vis.monte - x.q); await espera(300 + 90 * x.q + (e.n > 1 ? 500 : 0)); } else { avisoCompra = `<b>${e.n > 1 ? t('compreJ', { j: nomeJ(x.j), n: x.q }) : t('compre', { n: x.q })}</b>`; const d = $('.dica'); if (d) d.innerHTML = avisoCompra; Som.carta(); } vis.monte = x.embaralhou ? e.qMonte : vis.monte; medidor(); }
        else if (x.t === 'fase') { vis.fase = x.f; hud(); Som.selo(); Retrato.golpe(1); Retrato.raiva(1); aviso(t('eFase'), 1300); await espera(700); const d = dizer(x.f === 1 ? G.f1 : G.f2, 3000); truque = true; await espera(Math.min(1800, d + 300)); Retrato.raiva(0.15 + 0.2 * x.f); }
        else if (x.t === 'passar') { aviso(t('ePassar'), 1500); if (e.virtual) { vis.maos.unshift(vis.maos.pop()); Som.carta(); await espera(1300); } else await instruir(t('iPassar')); }
        else if (x.t === 'renovar') { aviso(t('eRenovar'), 1300); if (e.virtual) { vis.maos[0] = []; els.forEach((c) => { c.style.transform = 'translate(-60vw,120px) rotate(-40deg)'; }); await espera(300); els.forEach((c) => c.remove()); els.clear(); } else { const c = ev[q + 1]; await instruir(t('iRenovar', { n: c?.t === 'compra' ? c.q : 5 })); if (c?.t === 'compra') { q++; vis.monte = e.qMonte; } } }
        else if (x.t === 'sino') { Som.sino(); aviso('XII', 1300); dizer(um(G.truque)); truque = true; await espera(900); }
        else if (x.t === 'carregou') { aviso(t('eCarregou')); Retrato.raiva(1); await espera(800); }
        else if (x.t === 'folga') { aviso(t('eFolga')); Som.reliquia(); await espera(800); }
        else if (x.t === 'osso') { vis.vida = 6; medidor(); aviso(t('eOsso'), 1700); Som.ferro(); await espera(1300); }
        else if (x.t === 'golpe') { Retrato.raiva(1); if (x.mentiu) { aviso(t('eMentiu')); await espera(500); } if (!truque && Math.random() < 0.55) dizer(um(G.bate)); await espera(260); if (!calmo) cv.animate([{ transform: 'scale(1)' }, { transform: 'scale(.97)', offset: 0.35 }, { transform: 'scale(1.13)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-in-out' }); await espera(270);
          vis.escudo -= x.bloq; vis.vida = Math.max(0, vis.vida - x.d); medidor(); if (x.d) { Som.levou(Math.min(1, x.d / 20)); mesa.classList.remove('ferida'); void mesa.offsetWidth; mesa.classList.add('ferida'); numero('-' + x.d, mesaR.left + 44, mesaR.top + 8, 'p'); } else { Som.escudo(); aviso(t('eBloq'), 800); } await espera(420); Retrato.raiva(0.1 + 0.15 * e.fase); }
        else if (x.t === 'volta') { vis.pv -= x.v; hud(); const [cx, cy] = cara(); numero(x.v, cx, cy, 'p'); Retrato.golpe(0.3); Som.ferro(); await espera(300); }
        else if (x.t === 'anula' && !x.fase) { aviso(t('eAnula'), 800); await espera(500); }
        else if (x.t === 'perde') { const alta = x.como === 'alta'; if (!truque) dizer(um(G.truque)); if (e.virtual) { aviso(t(alta ? 'eRoubou' : 'eComeu')); vis.maos[x.j] = vis.maos[x.j].filter((c) => c !== x.c); if (els.has(x.c)) voar([x.c]); arrumar(); await espera(900); } else await instruir(t(alta ? 'iAlta' : 'iCega', { j: nomeJ(x.j) })); }
        else if (x.t === 'fim') { await fim(x.venceu); return; }
      }
    }
    const ruidoRespira = () => { Comum.ruido({ f: 500, ate: 1100, q: 0.7, d: 0.5, v: 0.16, a: 0.25 }); };

    function comecarVez(retomada) {
      coberta = e.virtual && e.n > 1; relogio = maxT(); tiqueS = 0; duvido = false; embar = null; ocupado = false; hud(); intento(); painel(); Retrato.raiva(e.int.pesado || e.int.carregando ? 0.8 : 0.1 + 0.15 * e.fase);
      if (e.mente && !retomada) { setTimeout(() => { if (vivo) Retrato.tique(); }, 700); setTimeout(() => { if (vivo) Retrato.tique(); }, 1500); }
      if (e.int.duvidavel && !retomada && (e.mente || Math.random() < 0.4)) dizer(um(F(id).truque), 1800, e.mente);
      $('.intento').animate([{ transform: 'translateY(-14px) scale(1.06)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }

    async function fim(venceu) {
      ocupado = true; Som.calar(); $('.intento').innerHTML = ''; $('.pavio').hidden = true; const G = F(id), dia = sessao.tipo === 'dia', eraNivel = !dia && e.chefe === camp.nivel; let novo = false;
      if (venceu) { const r = camp.rec[id]; if (!dia) { if (!r || e.turno + 1 < r) { camp.rec[id] = e.turno + 1; novo = !!r; } if (eraNivel) { camp.nivel++; camp.tent = 0; if (camp.nivel < 8) camp.oferta = Comum.embaralhar(R.RELIQUIAS.filter((x) => !camp.rel.includes(x))).slice(0, 3); } camp.luta = null; gravar(); } else ls.gravar('dt.dia', sessao.d); }
      else if (eraNivel) { camp.tent++; gravar(); }
      centro.innerHTML = ''; const res = `<div class="res"><span>${t('jogadas')} <b>${e.turno + 1}</b></span><span>${t('maior')} <b>${e.maior}</b></span>${venceu ? (novo ? `<b>${t('novo')}</b>` : '') : `<span>${t('faltou', { n: e.pv })}</span>`}</div>`;
      if (venceu) {
        const ops = eraNivel && camp.oferta; Retrato.raiva(0); const d = dizer(G.perde, 4200); await espera(Math.min(2400, d + 500)); if (!vivo) return; Retrato.matar(); Som.vitoria(); await espera(1700); if (!vivo) return; fala.style.opacity = 0; aviso(t('venceu'), 2600);
        if (ops) { centro.innerHTML = `<div class="fim"><h2 class="gotica">${t('escolhaRel')}</h2>${res}${tresRel(ops)}</div>`; ligarRel(() => { if (vivo) galeria(); }); }
        else { const ultimo = eraNivel; centro.innerHTML = `<div class="fim"><h2 class="gotica">${ultimo ? t('fimCamp') : G.nome}</h2><p>${ultimo ? t('fimCampSub') : dia ? t('diaVolta') : ''}</p>${res}<button class="bt" data-g>${t(dia ? 'voltar' : 'galeriaIr')}</button></div>`; $('[data-g]').onclick = () => { Som.larga(); (dia ? inicio : galeria)(); }; }
      } else {
        Som.derrota(); Retrato.raiva(1); Retrato.sombra(0.93); await espera(900); if (!vivo) return; dizer(G.ganha, 5200); const mais = eraNivel ? Math.min(18, camp.tent * 6) : 0;
        centro.innerHTML = `<div class="fim"><h2 class="gotica">${t('perdeu')}</h2>${res}<div class="duo"><button class="bt liso" data-g>${t(dia ? 'voltar' : 'galeriaIr')}</button><button class="bt" data-de>${t('revanche')}${mais ? `<small>${t('revancheSub', { n: mais })}</small>` : ''}</button></div></div>`;
        $('[data-g]').onclick = () => { Som.larga(); (dia ? inicio : galeria)(); }; $('[data-de]').onclick = () => { Som.larga(); if (dia) { const x = diaDe(); lutar({ tipo: 'dia', d: x.d, e: R.nova({ chefe: x.chefe, n: cfg.n, virtual: cfg.virtual, dificuldade: cfg.dif, reliquias: x.rel, emprestimo: x.emprestimo, semente: (Math.random() * 2 ** 31) | 0 }) }); } else duelo(e.chefe); };
      }
    }
    async function abertura() {
      hud(); centro.innerHTML = ''; await pintar(palco, `img/${id}.webp`, rostoDe(id)); if (!vivo) return; Retrato.raiva(0.4); if (e.turno === 0) { await espera(350); if (!vivo) return; const d = dizer(F(id).entra, 3200); await espera(Math.min(1900, d)); if (!vivo) return; if (!e.virtual) { await instruir(t(e.n > 1 ? 'iMonta' : 'iMonta1', { n: R.MAO[e.n] }), `<div class="des"><span class="leque">${[-24, -8, 8, 24].map((a) => `<i style="transform:rotate(${a}deg)"></i>`).join('')}</span></div>`); if (!vivo) return; } }
      comecarVez();
    }
    const aoMudar = () => { if ($('.mao')) arrumar(); }; addEventListener('resize', aoMudar);
    L = { tempo, sair() { vivo = false; trava?.release().catch(() => {}); clearTimeout(tFala); removeEventListener('resize', aoMudar); $$('body > .num, body > .carta').forEach((x) => x.remove()); }, redesenhar() { hud(); if (!ocupado) { intento(); const c = coberta; painel(); coberta = c; } }, get e() { return e; }, get livre() { return !ocupado; } };
    abertura();
  }
  window.voltar = () => { if (camada.firstChild) { fecharCamada(); return true; } if (L) { if (L.e.fim) galeria(); else ajustes(); return true; } if (tela === galeria) { inicio(); return true; } return false; };
  window.DT = { get L() { return L; }, lutar, galeria, inicio, get camp() { return camp; }, set camp(c) { camp = c; gravar(); }, get cfg() { return cfg; }, set cfg(c) { cfg = c; } }; // used by the screen test
  inicio();
})();
