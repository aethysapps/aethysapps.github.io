// Sky Cutter: screens, finger, sound and the clock. Physics in fisica.js, match in regras.js, painting in desenho.js.
(() => {
  'use strict';
  const R = window.Regras, F = window.Fisica, D = window.Desenho, C = window.Colecao, $ = (s) => document.querySelector(s), t = Comum.t, lim = F.lim;
  const L = (k, v) => Comum.ls.ler('skycutter.' + k, v), G = (k, v) => Comum.ls.gravar('skycutter.' + k, v);
  Comum.usarTextos(window.TEXTOS, 'skycutter.idioma');
  let feitos = L('morros2', {}); if (!feitos || typeof feitos !== 'object' || Array.isArray(feitos)) feitos = {};
  let col = C.abrir(L('pipas', null), feitos); const guardar = () => G('pipas', col), nomeP = (id) => t('p_' + id), fraseP = (id) => t('f_' + id);
  const img = {}, N = R.MORROS.length;
  for (const n of ['morro1', 'morro2', 'morro3', 'soltador', 'vitoria', 'crianca-verde', 'crianca-amarela', 'crianca-branca', 'crianca-corre', ...Object.keys(R.RIVAIS).map((i) => 'r_' + i)]) Comum.imagem(`img/${n}.webp`).then((i) => { img[n] = i; D.imagens(img); sujo = true; }).catch(() => {});

  let comMusica = L('musica', true) !== false;
  let partida = null, menu = null, prev = null, cena = 'inicio', sujo = true, W = 360, H = 700, S = 1, OX = 180, OY = 600, HM = 700, LARG = 188;
  const c = $('#c'), g = Comum.tela(c, (w, h) => {
    W = w; H = h; const deitado = w > h && h < 500; S = deitado ? h / 640 : Math.min(w / 400, h / 700);
    OX = w / 2; OY = h - 112 * S; HM = Math.max(deitado ? 520 : 600, Math.min(860, OY / S + 10)); LARG = Math.max(188, Math.min(320, w / 2 / S - 12));
    menu = null; sujo = true; requestAnimationFrame(() => { if (cena === 'inicio' || cena === 'ficha') mapa(); }); if (partida) { partida.h = HM; partida.larg = LARG; }
  });

  // ---- finger: press anywhere, drag to point the kite. The base follows a long drag, so turning back is always short.
  let toqueIni = 0, toqueFim = -1e9, toqueCurto = false; // two quick taps = the kite's trick
  function poder() { if (jogando() && R.usar(partida, partida.eu)) { Comum.vibrar(25, 120); if (dicaK === 'f_' + col.equip) dicaT = Math.min(dicaT, 1.2); } }
  let dedo = null; const RAIO = 58, teclas = {};
  const jogando = () => cena === 'jogo' && partida && !partida.fim && !partida.robo;
  c.addEventListener('pointerdown', (e) => {
    if (!jogando() || dedo) return; const q = performance.now(); if (q - toqueFim < 280 && toqueCurto) poder(); toqueIni = q; dedo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: 0, longe: 0 };
    try { c.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
    partida.curto = false; const eu = partida.eu; if (eu.viva) { eu.hold = true; eu.q = 0; Comum.vibrar(8, 60); }
  });
  addEventListener('pointermove', (e) => {
    if (!dedo || e.pointerId !== dedo.id) return; dedo.x = e.clientX; dedo.y = e.clientY; const dx = dedo.x - dedo.x0, dy = dedo.y - dedo.y0, d = Math.hypot(dx, dy);
    if (d > RAIO) { dedo.x0 += dx * (1 - RAIO / d); dedo.y0 += dy * (1 - RAIO / d); } if (d > 12 && partida) { partida.eu.q = Math.atan2(dx, -dy); dedo.longe = Math.max(dedo.longe, d); }
  });
  const largar = (e) => { if (!dedo || (e && e.pointerId !== dedo.id)) return; toqueFim = performance.now(); toqueCurto = toqueFim - toqueIni < 230; dedo = null; if (partida && !partida.robo) partida.eu.hold = false; };
  addEventListener('pointerup', largar); addEventListener('pointercancel', largar); addEventListener('blur', () => { largar(); for (const k in teclas) teclas[k] = false; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { window.voltar(); return; } if (!e.repeat && cena === 'jogo') { const q = performance.now(); if (e.key === ' ') { if (q - toqueFim < 280 && toqueCurto) poder(); toqueIni = q; } else if (e.key === 'x' || e.key === 'X') poder(); } teclas[e.key] = true; if (cena === 'jogo' && (e.key === ' ' || e.key.startsWith('Arrow'))) e.preventDefault(); });
  addEventListener('keyup', (e) => { if (e.key === ' ') { toqueFim = performance.now(); toqueCurto = toqueFim - toqueIni < 230; } teclas[e.key] = false; });
  function mandar(eu) { // same step the finger moved
    if (!jogando()) { if (!partida.robo) eu.hold = false; return; }
    const kx = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0), ky = (teclas.ArrowUp ? 1 : 0) - (teclas.ArrowDown ? 1 : 0), k = kx || ky || teclas[' '];
    if (k) eu.q = kx || ky ? Math.atan2(kx, ky) : 0; eu.hold = !!(dedo || k); if (k) partida.curto = false;
    if (dedo && Math.hypot(dedo.x - dedo.x0, dedo.y - dedo.y0) > 12) eu.q = Math.atan2(dedo.x - dedo.x0, dedo.y0 - dedo.y);
  }

  // ---- screens
  const CENAS = ['inicio', 'ficha', 'parede', 'banca', 'ajuda', 'ajustes', 'pausa', 'fim', 'bastidores'];
  function mostrar(n) {
    cena = n; for (const id of CENAS) $('#' + id).hidden = id !== n && !(id === 'inicio' && n === 'ficha'); $('#cMapa').hidden = $('#inicio').hidden; $('#hud').hidden = n !== 'jogo'; if (n !== 'jogo') $('#dica').hidden = true; else if (dicaTxt) $('#dica').hidden = false;
    $('#aviso').hidden = true; if (n !== 'parede') prev = null; if (n === 'parede') { esc = col.equip; } rotulos(); if (n === 'banca') $('#bLista').scrollTop = 0; if (n === 'parede') $('#pGrade').scrollTop = 0; sujo = true; if (n !== 'jogo') calar(); lacos?.musica.volume(volMus(), 0.8);
  }
  const aberto = (i) => i === 0 || !!feitos[i] || !!feitos[i - 1], proximo = () => { for (let i = 0; i < N; i++) if (!feitos[i]) return i; return -1; };
  const estrelas = (p, n) => (p ? [0, 1, 2].map((q) => `<i class="${q < n ? '' : 'n'}"></i>`).join('') : '');
  const solto = 'crianca-verde', rostoDe = (i) => `img/${R.MORROS[i].rivais[0] ? 'r_' + R.MORROS[i].rivais[0] : solto}.webp`, corDe = (i) => R.RIVAIS[R.MORROS[i].rivais[0]]?.cor || '#3f9a94', corrida = (i) => !!R.MORROS[i].contra;
  // every kite picture on the screens: a canvas painted once
  function tela2(cv, w, h, f) { const k = Math.min(devicePixelRatio || 1, 2.5); cv.width = w * k; cv.height = h * k; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const x = cv.getContext('2d'); x.scale(k, k); f(x); }
  function retratos(raiz) { raiz.querySelectorAll('canvas[data-p]').forEach((cv) => { const w = +cv.dataset.w, h = +cv.dataset.h; tela2(cv, w, h, (x) => D.retrato(x, cv.dataset.p, w, h, { esc: +cv.dataset.e || 1, silhueta: cv.dataset.s || null, topo: +cv.dataset.o || 0, nr: +cv.dataset.r || 10 })); }); }
  const foto = (id, w, h, e, s2 = '', r2 = 10) => `<canvas data-p="${id}" data-w="${w}" data-h="${h}" data-e="${e}" data-s="${s2}" data-r="${r2}"></canvas>`;
  const mini = (id, n) => `<button class="mini" data-pipa="${id}" aria-label="${nomeP(id)}">${foto(id, 52, 58, 0.78, '', 4)}<b>${n}</b></button>`;
  function rotulos() {
    Comum.pintar(); $('#bSom').textContent = $('#bSom2').textContent = t(Comum.mudo ? 'somNao' : 'somSim'); $('#bMusica').textContent = $('#bMusica2').textContent = t(comMusica ? 'musSim' : 'musNao'); $('#bIdioma').textContent = t('idioma'); $('#bBastidores').hidden = Comum.idioma !== 'pt';
    if (cena === 'inicio') inicio(); if (cena === 'parede') parede(); if (cena === 'banca') banca();
    if (cena === 'ajuda') $('#regras').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li>${t('r' + i)}</li>`).join('');
    if (cena === 'bastidores') $('#fases').innerHTML = R.MORROS.map((m, i) => `<li><b>${i + 1}. ${t('m' + (i + 1))}</b><p>${window.BASTIDORES[i]}</p><div><button class="medio" data-ir="${i}">Jogar</button><button class="medio" data-ver="${i}">Ver o robô</button></div></li>`).join('');
  }

  // ---- start screen: ten hills in one view. Bottom row 1-4, then back 5-8, then 9, 10 and the free wind.
  const ONDE = [[0, 2], [1, 2], [2, 2], [3, 2], [3, 1], [2, 1], [1, 1], [0, 1], [0, 0], [1, 0], [2.4, 0]], ALTO = [0.015, -0.015, 0.01, -0.02, 0.015, -0.015, 0.02, -0.01, 0.02, -0.015, 0.01];
  function inicio() {
    const at = proximo(), r = L('livre2', 0);
    $('#jOnde').textContent = at < 0 ? t('ondeFim') : t('onde', { n: at + 1, m: t('m' + (at + 1)) }); $('#jPegas').textContent = col.total === 1 ? t('pegas1') : col.total ? t('pegas', { n: col.total }) : t('pegas0');
    const da = C.daParaTrocar(col); $('#jTroca').textContent = t(da ? 'trocaJa' : 'trocaVe'); $('#bTroca').classList.toggle('tem', da); $('#chipPipa').textContent = t('chip', { p: nomeP(col.equip) });
    $('#nos').innerHTML = R.MORROS.map((m, i) => {
      const f = feitos[i], ab = aberto(i), est = `left:${12.5 + ONDE[i][0] * 25}%;top:${ONDE[i][1] * 32.5 + 3 + ALTO[i] * 100}%;--cor:${corDe(i)}`, baixo = f ? (corrida(i) ? (f.a ? t('placar', f) : '') : t('pts', { n: f.pts })) : '';
      return `<button class="no ${i === at ? 'atual' : f ? 'feito' : ab ? '' : 'fechado'}" data-morro="${i}" style="${est}" aria-label="${t('m' + (i + 1))}"><span class="cara">${ab ? `<img src="${rostoDe(i)}" alt="">` : i + 1}</span>${ab ? `<span class="num">${i + 1}</span>` : ''}${i === at ? `<em>${t('aqui')}</em>` : f ? (corrida(i) && f.a ? '' : `<span class="pp">${estrelas(1, f.pipas)}</span>`) + `<span>${baixo}</span>` : ''}</button>`;
    }).join('') + (feitos[3] ? `<button class="no feito" data-morro="-1" style="left:75%;top:5%;--cor:#fff6e3"><span class="cara">${foto('eu', 38, 38, 0.6, '', 2)}</span><span>${t('livre')}</span><span>${r ? t('pts', { n: r }) : ''}</span></button>` : '');
    retratos($('#nos')); requestAnimationFrame(mapa);
  }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), junta = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k))})`; };
  function mapa() { // three rows of hills behind the faces: won ones in the sun, closed ones in the mist
    const cv = $('#cMapa'); if (cv.hidden) return; const nos = [...$('#nos').children].map((e) => { const q = e.querySelector('.cara').getBoundingClientRect(); return { i: +e.dataset.morro, x: q.left + q.width / 2, y: q.bottom - 5, c: e.className }; }); if (!nos.length) return;
    const topo = $('#nos').getBoundingClientRect(), cel = topo.width / 4, passo = topo.height / 3, at = proximo();
    tela2(cv, W, H, (x) => {
      for (let l = 0; l < 3; l++) {
        const fila = nos.filter((n) => n.i >= 0 && ONDE[n.i][1] === l), vento = l === 0 ? nos.find((n) => n.i < 0) : null; if (l === 0) fila.push(vento || { i: 10, x: topo.left + cel * 2.9, y: fila[0].y + 6, c: 'fechado' });
        fila.sort((p, q) => p.x - q.x); const base = Math.max(...fila.map((n) => n.y)) + passo * 0.42, y = (px) => { let s2 = 0, h = 0; for (const n of fila) { const d = (px - n.x) / (cel * 0.5), e = Math.exp(-d * d); s2 += e; h = Math.max(h, e * (base - n.y)); } return base - h + Math.sin(px * 0.05 + l * 2) * 1.6 + (l < 2 && W > H && H < 500 ? Math.max(0, fila[0].x - cel * 0.45 - px) * 1.5 : 0); }; // lying down, the left side stays open sky for the kite
        const longe = [0.42, 0.2, 0][l], cor = (n) => (/atual/.test(n.c) ? '#c99a35' : /feito/.test(n.c) || n.i < 0 ? ['#7f9a58', '#7d9047', '#838a3a'][l] : '#85778a'), gr = x.createLinearGradient(0, 0, W, 0); for (const n of fila) gr.addColorStop(lim(n.x / W, 0, 1), junta(cor(n).startsWith('#') ? cor(n) : '#85778a', '#b9c3b8', longe));
        const forma = () => { x.beginPath(); x.moveTo(-4, H + 4); for (let px = -4; px <= W + 6; px += 4) x.lineTo(px, y(px)); x.lineTo(W + 6, H + 4); x.closePath(); };
        x.save(); forma(); x.fillStyle = gr; x.fill(); x.clip(); const som2 = x.createLinearGradient(0, base - passo * 0.5, 0, base + passo * 0.9); som2.addColorStop(0, 'rgba(255,226,150,.22)'); som2.addColorStop(0.45, 'rgba(70,40,60,.05)'); som2.addColorStop(1, 'rgba(45,30,55,.5)'); x.fillStyle = som2; x.fillRect(0, 0, W, H);
        for (let n = 0; n < W * 0.9; n++) { const a = Math.sin(n * 91.7 + l * 7) * 43758.5, u = a - Math.floor(a), b2 = Math.sin(n * 37.3 + l) * 24634.6, v = b2 - Math.floor(b2), px = u * W, py = y(px) + 3 + v * passo * 1.1; x.strokeStyle = n % 3 ? 'rgba(255,236,170,.17)' : 'rgba(50,40,50,.1)'; x.lineWidth = 1.2 + v * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 7, py - 4, px + 10 + 14 * v, py - 2); x.stroke(); } x.restore();
        x.strokeStyle = 'rgba(255,240,190,.45)'; x.lineWidth = 2; x.beginPath(); for (let px = -4; px <= W + 6; px += 4) x[px < 0 ? 'moveTo' : 'lineTo'](px, y(px)); x.stroke();
        const cam2 = nos.filter((n) => n.i >= 0 && ONDE[n.i][1] === l).sort((p, q) => p.i - q.i); x.lineCap = 'round'; for (let k = 0; k + 1 < cam2.length; k++) { const p = cam2[k], q = cam2[k + 1], ja = !!feitos[p.i]; x.setLineDash([1, 8]); x.lineWidth = 4; x.strokeStyle = ja ? '#fff6e3' : 'rgba(255,246,227,.4)'; x.beginPath(); for (let u = 0; u <= 20; u++) { const px = p.x + 30 + ((q.x - p.x - 60) * u) / 20; x[u ? 'lineTo' : 'moveTo'](px, y(px) + 7); } x.stroke(); }
        const sai = cam2.at(-1), vai = nos.find((n) => n.i === sai.i + 1); if (l && vai) { const lado = Math.sign(sai.x - (topo.left + topo.width / 2)); x.strokeStyle = feitos[sai.i] ? '#fff6e3' : 'rgba(255,246,227,.4)'; x.lineWidth = 4; x.setLineDash([1, 8]); x.beginPath(); x.moveTo(sai.x + lado * 24, sai.y - 6); x.quadraticCurveTo(sai.x + lado * Math.min(40, cel * 0.46), (sai.y + vai.y) / 2, vai.x + lado * 24, vai.y); x.stroke(); }
      } x.setLineDash([]);
    });
    const e = nos.find((n) => n.i === (at < 0 ? -1 : at)) || nos[0]; if (menu) menu.no = e.x; else noX = e.x;
  }
  let noX = 0, qual = 0;
  function ficha(i) {
    qual = i; const f = feitos[i], ab = i < 0 || aberto(i), rec = L('livre2', 0), m = i < 0 ? { rivais: ['bento', 'nina'] } : R.MORROS[i]; $('#cRosto').hidden = i < 0; if (i >= 0) { $('#cRosto').src = rostoDe(i); $('#cRosto').style.borderColor = corDe(i); $('#cRosto').style.filter = ab ? '' : 'grayscale(1)'; }
    $('#cNome').textContent = i < 0 ? t('livre') : `${i + 1}. ${t('m' + (i + 1))}`; $('#cSub').textContent = t(i < 0 ? 'livreSub' : 's' + (i + 1));
    $('#cMelhor').textContent = i < 0 ? (rec ? t('livreMelhor', { n: rec }) : '') : !ab ? t('fechado', { n: i }) : !f ? t('semMelhor') : corrida(i) ? (f.a ? t('melhorCorrida', f) : t('passou')) : f.pts ? t('melhorDuelo', { n: f.pts, k: f.pipas }) : t('passou');
    const cai = [...(m.contra ? ['turma', 'ouro'] : []), ...m.rivais]; $('#cCai').innerHTML = `<small>${t('caiAqui')}</small><div>${cai.map((id) => `<span class="mini">${foto(id, 64, 70, 0.92, '', 4)}${nomeP(id)}</span>`).join('')}</div>`; $('#cJogar').hidden = !ab; mostrar('ficha'); retratos($('#cCai'));
  }

  // ---- the wall
  let esc = 'eu';

  function parede() {
    const vistas = C.PIPAS.filter((p) => col.vistas[p.id]).length; $('#pConta').textContent = t('conta', { a: vistas, b: C.PIPAS.length, n: col.total });
    $('#pGrade').innerHTML = C.PIPAS.map((p) => { const n = col.tem[p.id] || 0, v = col.vistas[p.id]; return `<button class="peca ${v ? (n ? '' : 'foi') : 'nada'} ${p.id === esc ? 'sel' : ''}" data-pipa="${p.id}">${foto(p.id, 84, 88, 1, v ? '' : 'rgba(80,48,22,.5)', 6)}<span>${v ? nomeP(p.id) : p.receita ? t('naTroca') : p.vale < 3 && p.id !== 'bento' ? t('deQuem', { r: t('m1'), n: 1 }).replace(/.*, /, '').replace(/^./, (c2) => c2.toUpperCase()) : t('deQuem', { r: R.RIVAIS[p.id].nome, n: p.morro + 1 })}</span>${n > 1 ? `<b>${n}</b>` : ''}${p.id === col.equip ? '<em>✓</em>' : ''}</button>`; }).join('');
    retratos($('#pGrade')); detalhe();
  }
  function detalhe() {
    const p = C.POR[esc], v = col.vistas[esc], n = col.tem[esc]; $('#pNome').textContent = nomeP(esc); prev = null;
    $('#pBarras').innerHTML = !v ? '' : esc === 'eu' ? '' : `<b>${t('h_' + esc)}</b><i>${t(R.HABIL[esc].toque ? 'toque2' : 'sempre')}</i>`;
    const b = $('#bVoar'); b.disabled = !n || esc === col.equip; b.textContent = t(esc === col.equip ? 'voando' : n ? 'voarCom' : p.receita ? 'naTroca' : 'semEla');
    $('#pFrase').innerHTML = n ? fraseP(esc) : p.receita ? `${t('comoRara')} ${Object.entries(p.receita).map(([k, q]) => `<span>${q}× ${nomeP(k)}</span>`).join(' ')}` : esc === 'turma' || esc === 'ouro' ? t('comoTurma') : t('comoRival', { r: R.RIVAIS[esc].nome, n: p.morro + 1 });
    document.querySelectorAll('#pGrade .peca').forEach((e) => e.classList.toggle('sel', e.dataset.pipa === esc));
  }

  // ---- the stall
  let ofertas = [], falou = '';
  function banca() {
    if (!col.ofertas.length) { C.sortear(col, aberto); guardar(); } ofertas = [...col.ofertas, ...C.prateleira()]; const nA = col.ofertas.length; $('#bFala').textContent = falou || t(C.daParaTrocar(col) ? 'fala2' : 'fala1');
    const linha = (o, k) => { const id = Object.keys(o.leva)[0], q = o.leva[id], sua = C.POR[id].receita && col.tem[id], f = C.falta(col, o), rara = !!C.POR[id].receita;
      return `<div class="oferta ${sua || o.feita ? 'nao' : ''}"><div class="da">${Object.entries(o.da).map(([a, n]) => mini(a, `${Math.min(col.tem[a] || 0, n)}/${n}`)).join('')}</div><i class="seta"></i><button class="mini tem" data-pipa="${id}" aria-label="${nomeP(id)}">${foto(id, 70, 66, 0.9, '', 4)}${q > 1 ? `<b>${q}</b>` : ''}</button><button class="medio ${C.pode(col, o) ? 'sim' : ''}" data-oferta="${k}" ${C.pode(col, o) ? '' : 'disabled'}>${t(o.feita ? 'feita' : sua ? 'eSua' : !f ? 'trocar' : f === 1 ? 'falta1' : 'faltam', { n: f })}</button><p><b>${nomeP(id)}</b>${o.menos ? ` (${t('menos1')})` : ''}${rara || C.especial(id) ? '. ' + fraseP(id) : ''}</p></div>`; };
    const l = $('#bLista'), y = l.scrollTop; l.innerHTML = `<h3>${t('agora')}<small>${t('agoraSub')}</small></h3>${col.ofertas.map(linha).join('')}<h3>${t('raras')}<small>${t('rarasSub')}</small></h3>${C.prateleira().map((o, i) => linha(o, nA + i)).join('')}`; retratos(l); l.scrollTop = y;
  }
  let sim = null, nao = null;
  function avisar(id, titulo, texto, bSim, bNao, f, f2) { $('#aviso').hidden = false; tela2($('#cAviso'), 150, 190, (x) => D.retrato(x, id, 150, 190, { esc: 1.9, topo: 6, nr: 9 })); $('#aTitulo').textContent = titulo; $('#aTexto').textContent = texto; $('#aSim').textContent = bSim; $('#aNao').textContent = bNao; sim = f; nao = f2 || null; }
  $('#aSim').onclick = () => { $('#aviso').hidden = true; const f = sim; sim = null; f?.(); }; $('#aNao').onclick = () => { $('#aviso').hidden = true; nao?.(); };
  function negociar(o) {
    if (!C.pode(col, o)) return; const fim2 = C.acaba(col, o), eq = fim2.includes(col.equip);
    const fazer = () => { const id = Object.keys(o.leva)[0], q = o.leva[id]; if (!C.trocar(col, o)) return; guardar(); som('pegar', { passo: 2 }); Comum.vibrar(30, 120); falou = ''; banca(); avisar(id, t('ganhou'), (q > 1 ? q + '× ' : '') + nomeP(id) + '. ' + fraseP(id), t('voarCom'), t('ok'), () => { C.equipar(col, id); guardar(); mostrar('inicio'); }); };
    if (eq) avisar(col.equip, t('certeza'), t('equipada', { p: nomeP(col.equip) }), t('trocarSim'), t('trocarNao'), fazer); else if (fim2.length) avisar(fim2[0], t('certeza'), t('ultima', { p: nomeP(fim2[0]) }), t('trocarSim'), t('trocarNao'), fazer); else fazer();
  }
  $('#bLista').onclick = (e) => { const b = e.target.closest('[data-oferta]'); if (b) { if (!b.disabled) negociar(ofertas[+b.dataset.oferta]); return; } const p = e.target.closest('[data-pipa]'); if (p) { $('#bFala').textContent = falou = `${nomeP(p.dataset.pipa)}. ${fraseP(p.dataset.pipa)}`; } };
  $('#pGrade').onclick = (e) => { const b = e.target.closest('[data-pipa]'); if (b) { esc = b.dataset.pipa; detalhe(); } };
  $('#bVoar').onclick = () => { if (C.equipar(col, esc)) { guardar(); som('sobe'); parede(); } };
  let dicaTxt = '', dicaK = null, dicaT = 0, aula = 0, filaDica = null;
  function dicaUma(k, tempo) { if (col.sabe['_' + k] || L('viu_' + k, 0)) return; G('viu_' + k, 1); dica(k, tempo); } // said once in a lifetime, when it happens
  function dica(k, tempo = 1e9) { const d = $('#dica'); dicaK = k; dicaTxt = !k ? '' : k.startsWith('f_') ? `${nomeP(k.slice(2))}. ${t(k)}` : t(k); dicaT = tempo; if (!k) { d.hidden = true; return; } d.textContent = dicaTxt; d.hidden = false; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
  function iniciar(i, robo = false) {
    partida = R.partida(i, HM, Math.random, LARG, robo ? null : C.voo(col.equip)); partida.bolsa = {}; menu = null; partida.robo = robo ? {} : null; partida.de = robo ? 'bastidores' : null; parts = []; textos = []; dedo = null; acum = 0; cam = { z: 1, x: 0, y: 0, vai: 0 }; lento = 0; fimVisto = false; D.TURMA.forEach((k) => { k.leva = null; k.festa = 0; });
    partida.curto = i >= 0 && i < 3 && !robo; aulaT = aulaOk = 0; aula = i >= 0 && i < 3 && !robo ? 1 : 0; filaDica = null; const dM = i >= 0 ? 'd' + (i + 1) : null; if (!robo && C.especial(col.equip) && !col.sabe[col.equip]) { col.sabe[col.equip] = 1; guardar(); dica('f_' + col.equip, 7); filaDica = dM; } else dica(dM, aula ? 12 : 5.5); mostrar('jogo'); hud(true); habilidade(true); ligarSom();
    som('sobe');
  }
  // the badge in the corner: fills while the trick recharges, bounces when it is ready. Tapping it also works.
  let habAnt = null;
  function habilidade(novo) {
    const b = $('#hab'), k = partida.eu, h = R.HABIL[k.hab], tem = !!h?.toque && !partida.robo; if (novo) { b.hidden = !tem; habAnt = null; if (tem) { $('#hab b').textContent = t('toque2'); tela2($('#hab canvas'), 40, 44, (x) => D.retrato(x, k.hab, 40, 44, { esc: 0.62, nr: 2 })); } } if (!tem) return;
    const p = Math.round((k.rec > 0 ? 1 - k.rec / k.recMax : 1) * 40) / 40, pr = p >= 1 && k.viva; if (p + '' + pr === habAnt) return; habAnt = p + '' + pr; b.style.setProperty('--p', p * 100 + '%'); b.classList.toggle('pronta', pr);
  }
  $('#hab').addEventListener('pointerdown', (e) => { e.preventDefault(); poder(); });
  let hudAnt = '';
  function hud(forca) {
    const m = partida, s = `${Math.ceil(m.resta)}|${m.cortes}|${m.aparadas}|${m.deles}|${m.pipas}|${m.pontos}`; if (s === hudAnt && !forca) return; hudAnt = s;
    const tp = $('#hTempo'), tem = !!m.def.tempo; tp.style.visibility = tem ? '' : 'hidden'; if (tem) { tp.textContent = Math.ceil(m.resta); tp.classList.toggle('pouco', m.resta <= 10); }
    const ap = m.def.alvo === 'aparar', ico = ap ? '<svg viewBox="0 0 24 24"><path d="M12 2l8 7-8 13L4 9zM12 2v20M4 9h16"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><path d="M8 8l13 10M8 16L21 6"/></svg>';
    $('#hMeta').innerHTML = m.livre ? String(m.pontos) : `${ico}<span>${Math.min(m.meta, ap ? m.aparadas : m.cortes)}/${m.meta}</span>`; $('#hDeles').hidden = !m.def.contra; if (m.def.contra) { $('#hDeles').innerHTML = `${m.def.contra === 'turma' ? '<svg viewBox="0 0 34 34"><circle cx="10" cy="12" r="5"/><circle cx="24" cy="10" r="5"/><path d="M2 30c0-8 3-12 8-12s8 4 8 12zM17 30c1-3 0-8-2-10 2-3 5-4 9-4 5 0 8 5 8 14z"/></svg>' : `<img src="img/r_${m.def.contra}.webp" alt="">`}<span>${Math.min(m.meta, m.deles)}/${m.meta}</span>`; $('#hDeles').classList.toggle('quase', m.deles >= m.meta - 2); }
    $('#hPipas').hidden = !m.def.vidas; $('#hPipas').innerHTML = [0, 1, 2].map((i) => `<i class="${i < m.pipas ? '' : 'n'}"></i>`).join('');
  }
  let fimVisto = false;
  function terminar() {
    const m = partida, i = m.i, venceu = m.fim === 'venceu', treino = m.def.alvo === 'aparar'; let novo = false; fimVisto = true;
    if (m.robo) { partida = null; mostrar('bastidores'); return; }
    if (m.livre) { if (m.pontos > L('livre2', 0)) { G('livre2', m.pontos); novo = true; } }
    else if (venceu) { const p = feitos[i]; novo = !!p && m.pontos > p.pts; feitos[i] = { pts: Math.max(m.pontos, p?.pts || 0), pipas: Math.max(m.pipas, p?.pipas || 0) }; if (treino) { const a = Math.min(m.meta, m.aparadas), d = m.deles, igual = p?.a && p.a - p.d >= a - d; feitos[i].a = igual ? p.a : a; feitos[i].d = igual ? p.d : d; } G('morros2', feitos); }
    $('#fTitulo').textContent = t(m.livre ? 'livreFim' : venceu ? (i < 2 ? 'aula' : 'venceu') : m.fim); const id = m.def.rivais[0]; const festa = venceu && i === N - 1 && img.vitoria; $('#fVitoria').hidden = !festa; if (festa) $('#fVitoria').src = img.vitoria.src; $('#fRosto').hidden = !id || !!festa; if (id) { $('#fRosto').src = `img/r_${id}.webp`; $('#fRosto').style.borderColor = R.RIVAIS[id].cor; }
    $('#fTexto').textContent = treino ? t(m.def.contra === 'bento' ? 'aparouB' : 'aparou', { a: m.aparadas, d: m.deles }) : t(m.livre ? 'feitoLivre' : 'cortes', { c: m.cortes, m: m.meta, a: m.aparadas });
    $('#fEstrelas').innerHTML = venceu && m.def.vidas ? estrelas(1, m.pipas) : ''; $('#fPontos').textContent = treino || !m.pontos ? '' : m.pontos; const rec = m.livre ? L('livre2', 0) : feitos[i]?.pts;
    $('#fRecorde').textContent = treino ? '' : novo ? t('novo') : rec ? t('recorde', { n: rec }) : '';
    const prox = venceu && i < N - 1; $('#bProximo').hidden = !prox; $('#bDeNovo').className = prox ? 'medio' : 'grande'; C.sortear(col, aberto); falou = ''; guardar(); pegas(m); mostrar('fim'); retratos($('#fPegas'));
    som(venceu ? 'venceu' : 'acabou');
  }
  function pegas(m) { const v = Object.entries(m.bolsa); $('#fPegas').hidden = !v.length; $('#fPegas').innerHTML = `<small>${t('foram')}</small><div>${v.map(([id, o]) => `<span class="mini">${foto(id, 54, 58, 0.8, '', 4)}${o.n > 1 ? `<b>${o.n}</b>` : ''}${o.nova ? `<em>${t('nova')}</em>` : ''}</span>`).join('')}</div>`; }
  function pegou(m, id) { if (m.robo) return; const nova = C.capturar(col, id), o = (m.bolsa[id] ||= { n: 0 }); o.n++; if (nova) o.nova = 1; guardar(); }
  $('#fPegas').onclick = () => { partida = null; mostrar('parede'); };
  $('#bJogar').onclick = () => iniciar(proximo()); $('#cJogar').onclick = () => iniciar(qual); $('#nos').onclick = (e) => { const b = e.target.closest('[data-morro]'); if (b) ficha(+b.dataset.morro); };
  $('#bPipa').onclick = $('#bParede').onclick = $('#bIrParede').onclick = () => mostrar('parede'); $('#bTroca').onclick = $('#bIrTroca').onclick = () => { falou = ''; mostrar('banca'); };
  $('#bEncher').onclick = () => { for (const id of C.CAPTURA) for (let q = 0; q < 5; q++) C.capturar(col, id); C.sortear(col, () => true); guardar(); mostrar('banca'); };
  $('#bAjuda').onclick = () => mostrar('ajuda'); $('#bAjustes').onclick = () => mostrar('ajustes'); $('#bBastidores').onclick = () => mostrar('bastidores');
  document.querySelectorAll('[data-volta]').forEach((b) => (b.onclick = () => mostrar('inicio')));
  $('#fases').onclick = (e) => { const b = e.target.closest('button'); if (b) iniciar(+(b.dataset.ir ?? b.dataset.ver), b.dataset.ver != null); };
  $('#bPausa').onclick = () => { largar(); $('#bPular').hidden = !(partida.i >= 0 && partida.i < 3 && !partida.robo); mostrar('pausa'); }; $('#bSeguir').onclick = () => { mostrar('jogo'); ligarSom(); };
  $('#bPular').onclick = () => { const i = partida.i; feitos[i] ||= { pts: 0, pipas: 0 }; G('morros2', feitos); iniciar(i + 1); };
  $('#bSair').onclick = () => { const d = partida.de; partida = null; menu = null; mostrar(d || 'inicio'); };
  $('#bSom').onclick = $('#bSom2').onclick = () => { Comum.mutar(!Comum.mudo); rotulos(); }; $('#bMusica').onclick = $('#bMusica2').onclick = () => { comMusica = !comMusica; G('musica', comMusica); ligarSom(); lacos.musica.volume(volMus(), 0.5); rotulos(); }; $('#bIdioma').onclick = () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt', 'skycutter.idioma'); rotulos(); };
  $('#bProximo').onclick = () => iniciar(partida.i + 1); $('#bDeNovo').onclick = () => iniciar(partida.i); $('#bMorros').onclick = () => { partida = null; mostrar('inicio'); };
  document.addEventListener('click', (e) => { if (e.target.closest('button') && !e.target.closest('#hab')) { som('botao'); Comum.vibrar(8, 50); } });
  window.pausar = () => { if (cena === 'jogo') $('#bPausa').onclick(); }; window.retomar = () => { sujo = true; };
  window.voltar = () => { if (cena === 'inicio') return false; if (cena === 'jogo') { window.pausar(); return true; } if (cena === 'pausa') { $('#bSeguir').onclick(); return true; } if (!$('#aviso').hidden) { $('#aviso').hidden = true; return true; } partida = null; mostrar('inicio'); return true; };

  // ---- sound: everything recorded and already mixed to level in sons/fazer.py, so v = 1 is "as mixed"
  let lacos = null, vAnt = 0; const recente = {}, soando = [];
  const volMus = () => (!comMusica ? 0 : cena === 'jogo' ? 0.22 : 0.3); // tracks come at -20 dB rms
  const VOL = { fundo: 1, musica: 0.3, seda: 0, linha: 0, raspa: 0 };
  function som(n, o = {}) { // never the same sound twice in 60 ms, never more than 3 at once
    const q = performance.now(); if (q - (recente[n] || -1e9) < 60) return; while (soando.length && soando[0] < q) soando.shift(); if (soando.length >= 3 && !['corte', 'pegar', 'perdi', 'venceu', 'acabou'].includes(n)) return;
    recente[n] = q; const s = Amostras.tocar(n, { v: 1, var: 0.03, ...o }); if (s) { soando.push(q + Math.min(900, s.buffer.duration * 1000)); soando.sort((x, y) => x - y); }
  }
  function ligarSom() { if (!lacos) lacos = Object.fromEntries(Object.keys(VOL).map((n) => [n, Amostras.laco(n, { v: n === 'musica' ? volMus() : VOL[n] })])); }
  function calar() { if (lacos) for (const n of ['seda', 'linha', 'raspa']) lacos[n].volume(0, 0.15); }
  addEventListener('pointerup', () => ligarSom(), { once: true });
  function sons(m) {
    if (!lacos) return; const eu = m.eu, v = eu.viva ? Math.hypot(eu.vx, eu.vy) : 0, vl = eu.viva ? Math.abs(eu.vL) : 0, k = m.contato;
    // O movimento comum fica com a brisa de fundo. Só o contato entre linhas faz som.
    lacos.seda.volume(0, 0.2);
    lacos.linha.volume(0, 0.2);
    lacos.raspa.volume(k ? lim(0.06 + ((k.a + k.b) / 3200) * k.aperto, 0, 0.18) : 0, 0.08); if (k) lacos.raspa.tom(lim(0.9 + (k.a + k.b) / 1400, 0.9, 1.25));
    vAnt = eu.w;
  }
  window.contexto = () => (partida ? `${partida.livre ? 'Vento livre' : `Morro ${partida.i + 1}, ${window.TEXTOS.pt['m' + (partida.i + 1)]}`}${cena === 'jogo' ? '' : ', ' + cena}` : cena);

  // ---- events
  let parts = [], textos = [], cam = { z: 1, x: 0, y: 0, vai: 0 }, lento = 0, relogio = 0;
  const grito = (x, y, txt, cor = '#fff6e3', tam = 30) => textos.push({ x: lim(x, -110, 110), y: Math.min(y, HM - 165), txt, cor, tam, t: 1.4 });
  function fiapos(x, y, cores2, n) { if (Comum.calmo()) n = 4; for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 240, vy: (Math.random() - 0.25) * 200, r: Math.random() * 7, vr: (Math.random() - 0.5) * 14, t: 0.7 + Math.random() * 0.9, l: 4 + Math.random() * 8, cor: cores2[i % cores2.length] }); }
  function eventos(m) {
    for (const e of m.eventos) {
      const pan = (e.x || 0) / 260;
      if (e.tipo === 'corte') { const r = R.RIVAIS[e.r.estilo]; fiapos(e.x, e.y, [r.cor, '#fff6e3'], 16); grito(e.x + (e.r.anc.x > e.x ? -85 : 85), e.y - 58, t(e.mergulho ? 'mergulho' : 'corte')); lento = Comum.calmo() ? 0 : 1; cam.x = e.x; cam.y = e.y; cam.vai = Comum.calmo() ? 0 : 1.2; som('corte', { passo: m.seguidas - 1, pan: pan * 0.5 }); Comum.vibrar(45, 160); }
      else if (e.tipo === 'perdi') { fiapos(e.x, e.y, ['#fffaf0', '#c8432b'], 14); grito(e.x, e.y - 62, t('perdi'), '#ffd9cc', 26); lento = Comum.calmo() ? 0 : 0.8; cam.x = e.x; cam.y = e.y; cam.vai = Comum.calmo() ? 0 : 0.8; som('perdi', { pan: pan * 0.5 }); Comum.vibrar(90, 200); if (!m.robo) dicaUma('dVolta', 4.5); }
      else if (e.tipo === 'apara') { grito(e.x, e.y + 28, t(e.vale > 1 ? 'vale2' : 'apara'), '#ffe7a0', e.vale > 1 ? 32 : 26); if (e.vale > 1) fiapos(e.x, e.y, ['#f7b81f', '#fff6e3'], 12); som('pegar', { passo: m.seguidas - 1, pan: pan * 0.5 }); Comum.vibrar(20, 100); pegou(m, e.dono); if (!m.robo) dicaUma('dParede', 4); }
      else if (e.tipo === 'poder') { const meu = e.k === m.eu; grito(e.x, e.y + 52, t('h_' + e.id) + '!', meu ? '#ffe7a0' : '#ffd9cc', 24); som('poder', { pan: pan * 0.5, v: meu ? 1 : 0.7 }); }
      else if (e.tipo === 'pronta') som('pronta');
      else if (e.tipo === 'segurou') { const meu = e.k === m.eu; fiapos(e.x, e.y, ['#fffaf0', '#e8b33a'], 9); grito(e.x, e.y - 50, t(meu ? 'aguentou' : 'falta1linha'), meu ? '#ffe7a0' : '#ffd9cc', 26); som('segurou', { pan: pan * 0.5 }); Comum.vibrar(35, 140); }
      else if (e.tipo === 'voltou') { grito(e.x, e.y + 40, t('voltou'), '#ffe7a0', 28); fiapos(e.x, e.y, ['#f7b81f', '#fff6e3'], 12); som('pegar', { passo: 3 }); Comum.vibrar(20, 100); }
      else if (e.tipo === 'mao') { D.TURMA.forEach((k) => { k.festa = 0.9; }); som('mao'); }
      else if (e.tipo === 'caiu') { if (m.def.contra !== 'turma') som('chao', { pan: e.v.x / 260 }); }
      else if (e.tipo === 'deles') { grito(e.x, Math.max(e.y, 20) + 34, '+' + e.vale, '#ffd9cc', 24); som('deles', { pan }); }
      else if (e.tipo === 'rajada') som('rajada', { pan: -e.lado * 0.4 });
      else if (e.tipo === 'chao') som('chao', { v: lim(e.v / 250, 0.4, 1.2) });
      else if (e.tipo === 'sobe') som('sobe');
    } m.eventos.length = 0;
  }

  // ---- lessons: hand on the screen, ring on the target
  function mao(m, dt) {
    if (!aula || m.fim) return; const eu = m.eu; aulaT += dt; let gesto = null;
    const alvo = m.voadas.filter((v) => !v.pega && !v.caiu && v.dono !== 'eu' && (m.aparadas || v.vale === 1)).sort((p, q) => Math.hypot(p.x - eu.x, p.y - eu.y) - Math.hypot(q.x - eu.x, q.y - eu.y))[0], ouro = m.voadas.find((v) => v.vale > 1 && !v.pega && !v.caiu);
    if (m.i === 0) { // first catch = drag; then, once, a gold one far up = let go to give line
      if (!m.aparadas) { if (alvo) gesto = 'arrasta'; } else { if (!eu.hold) aulaOk += dt; if (aulaOk < 0.7 && ouro && ouro.y > eu.y + 40) gesto = 'solta'; if (dicaK === 'd1' && m.aparadas > 1) dica(null); }
    } else if (dicaK === 'd' + (m.i + 1) && m.cortes) dica(null);
    const r = m.rivais[0], anel = m.i === 0 ? !m.aparadas && alvo : !m.cortes && m.tempo > 2 && r && r.viva && !r.contato ? { x: r.linha.x[14], y: r.linha.y[14] } : null;
    if (anel) { const p = 1 + Math.sin(relogio * 5) * 0.07; g.strokeStyle = 'rgba(255,250,235,.95)'; g.lineWidth = 3 * S; g.setLineDash([9 * S, 8 * S]); g.lineDashOffset = -relogio * 18; g.beginPath(); g.arc(D.X(anel.x), D.Y(anel.y), (m.i ? 26 : 42) * S * p, 0, 7); g.stroke(); g.setLineDash([]); }
    if (!gesto || dedo) return; const c2 = (aulaT % 2.4) / 2.4, bx = W / 2 + 74 * S, by = H - 190 * S; let x = bx, y = by, toca = 0;
    if (gesto === 'arrasta') { const al = alvo ? Math.atan2(alvo.x - eu.x, alvo.y - eu.y) : 0.7, k = lim((c2 - 0.25) / 0.4, 0, 1), s = k * k * (3 - 2 * k) * 62 * S; toca = c2 > 0.12 && c2 < 0.86 ? 1 : 0; x += Math.sin(al) * s; y -= Math.cos(al) * s; if (toca) { g.strokeStyle = 'rgba(255,250,235,.8)'; g.lineWidth = 5 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke(); } }
    else toca = c2 < 0.35 ? 1 : 0;
    dedoDesenhado(x, y + (toca ? 0 : -13 * S), toca);
  }
  let aulaT = 0, aulaOk = 0;
  function dedoDesenhado(x, y, toca) {
    if (toca) { g.fillStyle = 'rgba(255,250,235,.35)'; g.beginPath(); g.arc(x, y, 21 * S, 0, 7); g.fill(); }
    g.save(); g.translate(x, y); g.scale(S * 1.15, S * 1.15); g.rotate(-0.28); g.beginPath(); g.moveTo(-6, 2); g.quadraticCurveTo(-6, -5, 0, -5); g.quadraticCurveTo(6, -5, 6, 2); g.lineTo(6, 20); g.quadraticCurveTo(12, 17, 15, 22); g.quadraticCurveTo(21, 20, 23, 25); g.quadraticCurveTo(30, 24, 30, 32); g.lineTo(29, 45); g.quadraticCurveTo(27, 56, 14, 56); g.lineTo(6, 56); g.quadraticCurveTo(-3, 55, -9, 45); g.lineTo(-17, 34); g.quadraticCurveTo(-18, 27, -11, 28); g.lineTo(-6, 33); g.closePath(); g.fillStyle = '#fff6e3'; g.fill(); g.strokeStyle = '#33251c'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); g.beginPath(); g.moveTo(6, 20); g.lineTo(6, 30); g.moveTo(15, 23); g.lineTo(15, 31); g.moveTo(23, 26); g.lineTo(23, 33); g.stroke(); g.restore();
  }
  function manche() { // faint stick under the finger + nose arrow on the kite
    const eu = partida.eu; if (!eu.viva || partida.fim) return;
    if (dedo) { g.strokeStyle = 'rgba(255,250,235,.4)'; g.lineWidth = 2.5; g.beginPath(); g.arc(dedo.x0, dedo.y0, RAIO, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,250,235,.34)'; g.beginPath(); g.arc(dedo.x, dedo.y, 25, 0, 7); g.fill(); }
  }
  function seta(eu) { if (!eu.viva || !eu.hold || partida.fim) return; g.save(); g.translate(D.X(eu.x), D.Y(eu.y)); g.rotate(eu.q); g.fillStyle = 'rgba(255,250,235,.92)'; g.beginPath(); g.moveTo(0, -53 * S); g.lineTo(7 * S, -42 * S); g.lineTo(0, -45 * S); g.lineTo(-7 * S, -42 * S); g.closePath(); g.fill(); g.restore(); }

  // ---- frame
  let antes = 0, acum = 0;
  function simular(m, dt, robo) {
    acum += dt; let n = 0; while (acum >= R.PASSO && n++ < 14) { if (robo) R.robo(m, robo, R.PASSO); else if (m === partida) mandar(m.eu); R.passo(m); acum -= R.PASSO; } if (n >= 14) acum = 0; return acum / R.PASSO;
  }
  // your kite over the hills: the same flight as the match, on a short line, chasing a slow figure of eight
  function voltear(k, cx, cy, rx, ry, tt) { const x = cx + Math.sin(tt * 0.9) * rx, y = cy + Math.sin(tt * 1.8) * ry, d = Math.hypot(x - k.x, y - k.y); k.hold = d > 14; k.q = Math.atan2(x - k.x, y - k.y); }
  function criarMenu() {
    const at = proximo(), q = $('#bPipa').getBoundingClientRect(), x = (q.left + q.width / 2 - OX) / S, alto = Math.max(q.height, 90) / S, y = (OY - q.top - q.height * 0.42) / S, anc = { x: ((noX || W / 2) - OX) / S, y: y - 330 };
    menu = { m: R.partida(at < 0 ? N - 1 : at, HM, Math.random, W / 2 / S), id: col.equip, x, y, rx: Math.min(120, (q.width / S) * 0.3), ry: Math.max(0, Math.min(46, alto * 0.16)), k: F.pipa(x, y, anc, { ...C.voo(col.equip), vel: 1, giro: 1, solta: 1, nr: Math.min(C.voo(col.equip).nr, alto > 230 ? 26 : 13) }), ac: 0, t: 0 }; menu.m.rivais = [];
  }
  function pintarMenu(real) {
    if (!menu || menu.id !== col.equip) criarMenu(); const { m, k } = menu; menu.ac += real; let n = 0; while (menu.ac >= R.PASSO && n++ < 14) { menu.ac -= R.PASSO; menu.t += R.PASSO; m.tempo += R.PASSO; const a = R.ar(m, k.x); voltear(k, menu.x, menu.y, menu.rx, menu.ry, menu.t * 0.75); F.mover(k, { u: a.u, wx: a.wx, larg: W / 2 / S, teto: 1e4, Lmax: 520 }, R.PASSO); }
    D.configurar({ g, S, OX, OY, W, H }); D.mundoVento(m, real, Comum.calmo()); D.fundo(m.def, c); D.voando(k, menu.ac / R.PASSO); D.folhas(m);
    if (cena === 'parede') pintarPrev(real);
  }
  function pintarPrev(real) { // the picked kite doing its trick, over and over
    const cv = $('#cPrev'), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const e = Math.max(0.42, h / 215); if (!prev || !prev.m) { const kd = Math.min(devicePixelRatio || 1, 2.5); if (!prev) { cv.width = w * kd; cv.height = h * kd; } prev = { g: cv.getContext('2d'), kd, ac: 0, m: R.vitrine(esc, C.voo(esc), w / e / 2) }; }
    const p = prev; p.g.setTransform(p.kd, 0, 0, p.kd, 0, 0); const gr = p.g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fbdb8'); gr.addColorStop(1, '#f0c193'); p.g.fillStyle = gr; p.g.fillRect(0, 0, w, h);
    if (!col.vistas[esc]) { D.retrato(p.g, esc, w, h, { esc: 1.5, topo: h / 2 - 52, silhueta: 'rgba(80,48,22,.55)' }); return; }
    p.ac += real; let n = 0, segue = true; while (p.ac >= R.PASSO && n++ < 14) { p.ac -= R.PASSO; segue = R.passoVitrine(p.m) && segue; }
    D.configurar({ g: p.g, S: e, OX: w / 2, OY: h * 0.5 + (['caixa', 'bento', 'rei', 'caravela'].includes(esc) ? 375 : 430) * e, W: w, H: h }); D.vitrine(p.m, Math.min(1, p.ac / R.PASSO)); if (!segue) p.m = null;
  }
  function pintar(m, frac, dt) {
    D.configurar({ g, S, OX, OY, W, H }); D.mundoVento(m, dt, Comum.calmo()); D.turma(m, dt, () => som('mao', { v: 0.7 }));
    g.save(); if (cam.z > 1.001) { const k = (cam.z - 1) / 0.42, x = D.X(cam.x), y = D.Y(cam.y), hw = W / 2 / cam.z, hh = H / 2 / cam.z, cx = lim(W / 2 + (x - W / 2) * k, hw, W - hw), cy = lim(H / 2 + (y - H / 2) * k, hh, H - hh); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cx, -cy); }
    D.cena(m, frac, dt, { canvas: c }); seta(m.eu);
    for (const p of parts) { p.t -= dt; p.vy -= 210 * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 0.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.translate(D.X(p.x), D.Y(p.y)); g.rotate(p.r); g.globalAlpha = lim(p.t * 2, 0, 1); g.strokeStyle = p.cor; g.lineWidth = 1.7 * S; g.beginPath(); g.moveTo(-p.l * S, 0); g.quadraticCurveTo(0, -p.l * 0.8 * S, p.l * S, 0); g.stroke(); g.restore(); } parts = parts.filter((p) => p.t > 0);
    for (const q of textos) { q.t -= dt; const e = 1.4 - q.t, sc = e < 0.25 ? 0.4 + e * 3.4 - e * e * 5 : 1; g.save(); g.translate(D.X(q.x), D.Y(q.y + e * 22)); g.scale(sc, sc); g.rotate(-0.06); g.globalAlpha = lim(q.t * 2, 0, 1); g.font = `700 ${q.tam * Math.max(0.85, S)}px Letra`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#4a2318'; g.strokeText(q.txt, 0, 0); g.fillStyle = q.cor; g.fillText(q.txt, 0, 0); g.restore(); } textos = textos.filter((q) => q.t > 0);
    g.restore(); if (cena === 'jogo') { mao(m, dt); manche(); }
  }
  function avancar(real) {
    relogio += real; const m = partida;
    if (m && cena !== 'bastidores') {
      lento = Math.max(0, lento - real); const ritmo = lento > 0 ? 0.2 + 0.8 * Math.pow(1 - Math.min(1, lento / 0.55), 2) : 1, dt = cena === 'pausa' ? 0 : real * ritmo;
      cam.vai = Math.max(0, cam.vai - real); cam.z += ((cam.vai > 0.25 ? 1.42 : 1) - cam.z) * Math.min(1, real * (cam.vai > 0.25 ? 9 : 4));
      if (cena === 'jogo' && dicaT < 1e8 && (dicaT -= real) <= 0 && dicaTxt) { dica(filaDica, 5.5); filaDica = null; }
      const frac = simular(m, dt, m.robo); if (cena === 'jogo') { eventos(m); sons(m); hud(); habilidade(); } else m.eventos.length = 0; pintar(m, frac, dt);
      if (cena === 'jogo' && m.fim && !fimVisto && m.tempo - m.fimEm > 1.9) terminar();
    } else pintarMenu(real);
    sujo = false;
  }
  function quadro(agora) { requestAnimationFrame(quadro); const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016); antes = agora; if (window.__parado || document.hidden || (cena === 'pausa' && !sujo)) return; avancar(dt); }
  mostrar('inicio'); requestAnimationFrame(quadro);
  window.__jogo = { get m() { return partida; }, iniciar: (i, r) => iniciar(i, r), avancar, get dedo() { return dedo; }, get col() { return col; }, set col(v) { col = v; guardar(); }, sortear: () => C.sortear(col, aberto), feitos: (f) => { feitos = f; G('morros2', f); menu = null; }, mostrar };
})();
