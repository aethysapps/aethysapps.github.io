(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], t = Comum.t, ls = Comum.ls, C = Caderno, L = Lapis, { AZUL, GRAF, mini, levar } = Jogos;
  const MOD = { corrida: Corrida, pontinhos: Pontinhos, futebol: Futebol, velha: Velha, naval: Naval, labirinto: Labirinto, sudoku: Sudoku, caca: Caca, pares: Pares, palavra: Palavra, borroes: Borroes, ligue: Ligue }, VERM = '#cf3b30';
  Comum.usarTextos(TEXTOS, 'caderno.idioma');
  const objeto = (k) => { const v = ls.ler(k, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  let feito = objeto('caderno.feito'), fotos = objeto('caderno.fotos'), clipes = objeto('caderno.clipes'), ultima = ls.ler('caderno.ultima', null), tela = 'livro', atual = null, jogo = null;
  const valido = (id) => { const m = /^([a-z]+)(\d+)$/.exec(id || ''); return !!m && NOMES.includes(m[1]) && +m[2] > 0 && +m[2] <= MOD[m[1]].FASES.length; }, partes = (id) => [id.replace(/\d+$/, ''), +id.match(/\d+$/)[0] - 1], solo = (n) => !MOD[n].FASES[0].quem;
  /** a próxima folha de um estilo: a primeira por ganhar */
  const seguinte = (n) => { const i = MOD[n].FASES.findIndex((_, k) => !feito[n + (k + 1)]); return n + ((i < 0 ? 0 : i) + 1); };
  const el = (tag, cl, tx) => { const e = document.createElement(tag); if (cl) e.className = cl; if (tx != null) e.textContent = tx; return e; };

  // ---------- botões riscados à mão
  const vistos = new WeakMap(), obs = new ResizeObserver((v) => v.forEach((x) => vestir(x.target)));
  function vestir(b) {
    const w = b.offsetWidth, h = b.offsetHeight; if (!w || !h || vistos.get(b) === w + 'x' + h) return; vistos.set(b, w + 'x' + h);
    const d = 2, S = 20 * d, c = L.tela(w * d, h * d), g = c.getContext('2d'), W = w / 20, H = h / 20, m = 0.22; g.setTransform(S, 0, 0, S, 0, 0);
    if (b.classList.contains('marca')) { g.globalAlpha = 0.95; const n = Math.round(H / 0.62), p = (H - m * 2) / n; g.fillStyle = '#ffdf45'; for (let i = 0; i < n; i++) { g.beginPath(); g.roundRect(m + Math.sin(i * 2.1) * 0.12, m + i * p - 0.03, W - m * 2 - Math.cos(i * 1.7) * 0.12, p + 0.08, 0.18); g.fill(); } g.globalAlpha = 1; }
    else { g.fillStyle = b.closest('.bilhete') ? 'rgba(255,255,255,.35)' : '#fbfcf8'; g.fillRect(m, m, W - m * 2, H - m * 2); }
    const q = [[m, m], [W - m, m], [W - m, H - m], [m, H - m]]; for (let i = 0; i < 4; i++) L.risco(g, L.mao(q[i], q[(i + 1) % 4], i + w, 0.16), { cor: '#2f313a', larg: 0.12, S, semente: i + 1 });
    b.style.backgroundImage = `url(${c.toDataURL()})`;
  }
  const botao = (chave, f, marca) => { const b = el('button', 'papel' + (marca ? ' marca' : ''), t(chave)); b.dataset.t = chave; b.onclick = () => { toque(); f(); }; obs.observe(b); return b; };
  $$('.papel').forEach((b) => obs.observe(b));
  const toque = () => { C.riscoCurto(0.4, 1.2); Comum.vibrar(8, 60); };
  const SV = { volta: 'M15.500 4.500C12 7.500 9.500 9.500 7 12c2.800 2.500 5 4.500 8.700 7.400', engre: 'M4 7.200c5-.3 10 .2 16 0M4 16.800c5 .3 11-.2 16 0M9 4.600c-2.600.2-2.700 4.800 0 5 2.800-.1 2.700-4.900 0-5M15.500 14.300c-2.700.2-2.700 4.800 0 5 2.700-.2 2.600-4.900 0-5', regra: 'M8.500 8.500c.3-5.200 7.800-4.800 7.200 0-.4 3-3.800 3-3.700 6.500M12 19v.3' };
  const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SV[n]}"/></svg>`;
  $$('.volta').forEach((b) => { b.innerHTML = ico('volta'); b.onclick = () => { toque(); window.voltar(); }; }); $('#irRegras').innerHTML = ico('regra');

  // ---------- música e notinhas




  const tic = () => {};
  const errar = () => { if (!C.ja) { Amostras.tocar('erro', { v: 0.5 }); Comum.vibrar(24, 90); } };
  function guardarFoto(id, u) { if (!u) return; fotos[id] = { u, t: Date.now() }; const v = Object.keys(fotos).sort((a, b) => fotos[b].t - fotos[a].t); for (const k of v.slice(100)) delete fotos[k]; ls.gravar('caderno.fotos', fotos); }

  // ---------- telas
  function ir(nome) { tela = nome; $$('.tela').forEach((e) => (e.hidden = e.id !== nome)); limparEspera(); if (nome !== 'jogo') atual = null; }

  // ---------- o caderno: cada página é desenhada no papel em unidades U (a folha tem 18 de largura, 38 deitada)
  let PAG = [], pos = 0, amostra = null; const imgs = {};
  const LARG = () => (C.P.deitado ? 38 : 18), U = () => C.P.w / LARG(), ALT = () => C.P.h / U();
  const feitas = () => Object.keys(feito).filter(valido).sort((a, b) => (fotos[b]?.t || 0) - (fotos[a]?.t || 0)), porPagina = 4;
  function numerar() { const agora = PAG[pos]; PAG = ['capa', 'indice', ...NOMES]; for (let i = 0; i < Math.ceil(feitas().length / porPagina); i++) PAG.push('f' + i); if (agora) pos = Math.max(0, Math.min(PAG.length - 1, PAG.indexOf(agora) < 0 ? pos : PAG.indexOf(agora))); }
  const tx = (g, S, x, y, s, tam, o = {}) => L.item(g, { k: 'texto', x, y, t: s, tam, cor: '#2a2c36', dens: 0.95, ...o }, S);
  function quebrar(g, s, tam, larg) { g.font = `${tam}px Mao, cursive`; const v = ['']; for (const p of s.split(' ')) { const q = (v[v.length - 1] + ' ' + p).trim(); if (g.measureText(q).width > larg && v[v.length - 1]) v.push(p); else v[v.length - 1] = q; } return v; }
  const desenhinho = (g, S, n, x, y, z) => { for (const o of mini[n]()) { const q = levar(o, x, y, z); L.item(g, q, S); } };
  const luzTexto = (g, x, y, w, h) => { g.fillStyle = '#ffdf45'; const n = 3; for (let i = 0; i < n; i++) { g.beginPath(); g.roundRect(x + Math.sin(i * 2.1) * 0.12, y + i * h / n, w - Math.cos(i * 1.7) * 0.12, h / n + 0.05, 0.15); g.fill(); } };
  function clipePapel(g, S, x, y, preso, e = 1) { // clipe de arame, preso na borda de cima da folha
    const v = [[0.5, 1.7], [0.5, 0.35], [0.4, 0.05], [0, -0.1], [-0.4, 0.05], [-0.5, 0.35], [-0.5, 2.4], [-0.35, 2.75], [0, 2.9], [0.6, 2.75], [0.85, 2.4], [0.85, 0]].map(([a, b]) => [x + a * e, y + b * e]);
    if (!preso) { g.save(); g.setLineDash([0.16, 0.2]); g.strokeStyle = '#a9aeba'; g.lineWidth = 0.11; g.lineJoin = g.lineCap = 'round'; g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); g.restore(); return; }
    for (const [d, c, w] of [[0.12, 'rgba(30,35,60,.2)', 0.24 * e], [0, '#b8322a', 0.24 * e], [-0.04, '#f0897f', 0.07 * e]]) { g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + d, p[1] + d)); g.stroke(); g.restore(); }
  }
  const seta = (g, S, x, y, d) => { L.risco(g, L.mao([x - 0.8 * d, y], [x + 0.8 * d, y], 2), { larg: 0.17, S }); L.risco(g, [[x + 0.2 * d, y - 0.65], [x + 0.85 * d, y], [x + 0.2 * d, y + 0.65]], { larg: 0.17, S }); };
  function botaoPapel(g, S, x, y, w, h, s, marca) { if (marca) luzTexto(g, x + 0.1, y + 0.1, w - 0.2, h - 0.2); else { g.fillStyle = '#fbfcf8'; g.fillRect(x, y, w, h); } const q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; for (let i = 0; i < 4; i++) L.risco(g, L.mao(q[i], q[(i + 1) % 4], i + w, 0.16), { cor: '#2f313a', larg: 0.12, S, semente: i + 1 }); let tam = h * 0.56; g.font = `${tam}px Mao, cursive`; tam *= Math.min(1, (w - 0.8) / g.measureText(s).width); tx(g, S, x + w / 2, y + h / 2 + 0.05, s, tam); }

  /** o que há em cada página: { pinta(g,S), alvos:[{x,y,w,h,r,f}], area? } */
  function pagina(n) {
    const W = LARG(), H = ALT(), dt = C.P.deitado, alvos = [], partesP = [], add = (x, y, w, h, r, f) => alvos.push({ x, y, w, h, r, f }), por = (f) => partesP.push(f), virar = (k) => () => C.folhear(k);
    const nav = () => { const y = H - 1.7; if (pos > 0) { por((g, S) => seta(g, S, 2, y, -1)); add(0.6, y - 1.2, 2.9, 2.4, t('antPag'), virar(-1)); } if (pos < PAG.length - 1) { const x = dt ? 16 : 16; por((g, S) => seta(g, S, x, y, 1)); add(x - 1.5, y - 1.2, 2.9, 2.4, t('proxPag'), virar(1)); }
      if (n !== 'indice') { por((g, S) => { for (let i = 0; i < 4; i++) { const a = 8.25 + (i % 2) * 0.8, b = y - 0.75 + ((i / 2) | 0) * 0.8; L.risco(g, [[a, b], [a + 0.6, b], [a + 0.6, b + 0.6], [a, b + 0.6], [a, b]], { larg: 0.13, S, semente: i }); } }); add(7.6, y - 1.2, 2.8, 2.4, t('indice'), () => irPara('indice')); } };
    if (n === 'capa') {
      const cx = dt ? 11 : 9, ty = dt ? 3 : Math.max(3.4, H * 0.12), e = dt ? 0.85 : Math.min(1, H / 30), fav = NOMES.filter((k) => clipes[k]), v = [...fav, ...['corrida', 'futebol', 'pontinhos', 'pares', 'labirinto', 'naval'].filter((k) => !fav.includes(k))].slice(0, dt ? 6 : 6);
      por((g, S) => { L.risco(g, L.vaivem(cx - 6.9, ty + 2.1 * e, 13.8, 3.6 * e, 0.5, 3), { cor: '#ffd02e', larg: 0.5, S, alfa: 0.85 }); tx(g, S, cx - 1.2, ty + 0.2, 'Back of the', 2.7 * e, { ang: -0.05 }); tx(g, S, cx, ty + 3.7 * e, 'Notebook', 4.6 * e, { ang: -0.04, cor: '#23252e' }); });
      const y0 = dt ? 2.2 : ty + 7.6 * e, y1 = dt ? H - 1 : H - (ultima && valido(ultima) ? 10.6 : 7.4), cw = dt ? 5.6 : 5.4, ch = (y1 - y0) / 2, z = Math.min(cw * 0.8, ch * 0.84), x0 = dt ? 20.4 : 0.9;
      v.forEach((k, i) => { const x = x0 + (i % 3) * cw + (cw - z) / 2, y = y0 + ((i / 3) | 0) * ch + (ch - z) / 2 + (i % 3 === 1 ? 0.35 : 0); por((g, S) => { desenhinho(g, S, k, x, y, z / 10); if (clipes[k]) clipePapel(g, S, x + z * 0.8, y - 0.5, true, 0.6); }); add(x - 0.3, y - 0.3, z + 0.6, z + 0.6, t(k), () => irPara(k)); });
      let y = dt ? H - 6.6 : H - 7; if (ultima && valido(ultima)) { const [a] = partes(ultima), prox = seguinte(a), s = `${t(a)} ${partes(prox)[1] + 1}`, yy = dt ? H - 4.6 : y; if (!dt) { por((g, S) => botaoPapel(g, S, 3.5, yy, 11, 2.7, s, false)); add(3.5, yy, 11, 2.7, s, () => jogar(prox)); y -= 3.5; } else { por((g, S) => botaoPapel(g, S, 9.6, H - 6.4, 7.6, 2.8, s)); add(9.6, H - 6.4, 7.6, 2.8, s, () => jogar(prox)); } }
      const bx = dt ? 2 : 4.5, bw = dt ? 6.8 : 9, by = dt ? H - 6.6 : y - 0.4; por((g, S) => botaoPapel(g, S, bx, by, bw, dt ? 3 : 3.3, t('abrir'), true)); add(bx, by, bw, 3.3, t('abrir'), virar(1));
      const yb = H - 1.8; por((g, S) => { for (const [a, b] of [[-0.45, 0.25], [0.45, -0.3]]) { L.risco(g, L.mao([15.2, yb + a], [17, yb + a], a), { larg: 0.14, S }); g.fillStyle = '#f6f7f4'; g.beginPath(); g.arc(16.1 + b, yb + a, 0.32, 0, 7); g.fill(); L.risco(g, L.roda(16.1 + b, yb + a, 0.3, 2), { larg: 0.13, S }); } }); add(14.7, yb - 1.2, 2.8, 2.4, t('ajustes'), ajustes);

    } else if (n === 'indice') {
      const col = dt ? 6 : 3, lin = 12 / col, y0 = dt ? 2.2 : 4.9, y1 = dt ? H - 2.6 : H - (feitas().length ? 4.9 : 3), cw = (W - 1.6) / col, ch = (y1 - y0) / lin, z = Math.min(cw * 0.72, ch - 1.55);
      if (!dt) por((g, S) => tx(g, S, 1.5, 3, t('indice'), 2.3, { lado: 'left' }));
      NOMES.forEach((k, i) => { const x = 1.1 + (i % col) * cw, y = y0 + ((i / col) | 0) * ch, a = MOD[k].FASES.filter((_, j) => feito[k + (j + 1)]).length; por((g, S) => { desenhinho(g, S, k, x + (cw - z) / 2, y, z / 10); if (clipes[k]) clipePapel(g, S, x + (cw + z) / 2 - 0.1, y - 0.45, true, 0.62); let tam = 1.12; g.font = `${tam}px Mao, cursive`; tam *= Math.min(1, (cw - 0.35) / g.measureText(t(k)).width); tx(g, S, x + cw / 2, y + z + 0.62, t(k), tam); if (a) for (let j = 0; j < MOD[k].FASES.length; j++) L.item(g, { k: 'ponto', x: x + cw / 2 + (j - (MOD[k].FASES.length - 1) / 2) * 0.42, y: y + z + 1.42, r: 0.13, cor: feito[k + (j + 1)] ? AZUL : '#c9cdd6' }, S); }); add(x, y - 0.2, cw, z + 1.6, t(k), () => irPara(k)); });
      if (feitas().length) { const s = `${t('feitas')} (${feitas().length})`, y = dt ? H - 1.7 : H - 3.6, x = dt ? 26 : 9; por((g, S) => { tx(g, S, x, y, s, 1.25, { cor: AZUL }); g.font = '1.25px Mao, cursive'; const l = g.measureText(s).width; L.risco(g, L.mao([x - l / 2, y + 0.75], [x + l / 2, y + 0.75], 3), { cor: AZUL, larg: 0.08, S }); }); add(x - 5, y - 1.1, 10, 2.2, s, () => irPara('f0')); }
    } else if (n[0] === 'f' && /^f\d+$/.test(n)) {
      const v = feitas().slice(+n.slice(1) * porPagina, (+n.slice(1) + 1) * porPagina), col = dt ? 4 : 2, y0 = dt ? 4.2 : 5, cw = (W - 1.4) / col, ch = dt ? H - 7 : (H - 3.2 - y0) / 2, z = Math.min(cw - 1, ch - 1.8);
      por((g, S) => tx(g, S, 1.5, dt ? 2.4 : 3, t('feitas'), dt ? 1.9 : 2.3, { lado: 'left' }));
      v.forEach((id, i) => { const [k, j] = partes(id), x = 1.1 + (i % col) * cw + (cw - z) / 2, y = y0 + ((i / col) | 0) * ch, s = `${t(k)} ${j + 1}`, a = (i % 2 ? 1 : -1) * 0.018; por((g, S) => { g.save(); g.translate(x + z / 2, y + z / 2); g.rotate(a); g.translate(-z / 2, -z / 2); g.fillStyle = 'rgba(35,38,60,.16)'; g.fillRect(0.12, 0.16, z, z); g.fillStyle = '#fbfcf8'; g.fillRect(0, 0, z, z); const im = fotos[id] && carregar(id); if (im) g.drawImage(im, 0.1, 0.1, z - 0.2, z - 0.2); else if (!fotos[id]) desenhinho(g, S, k, z * 0.12, z * 0.12, z * 0.076); g.strokeStyle = 'rgba(60,65,80,.35)'; g.lineWidth = 0.05; g.strokeRect(0, 0, z, z); g.fillStyle = 'rgba(255,226,120,.72)'; g.translate(z / 2, 0); g.rotate(-a * 3); g.fillRect(-1.1, -0.35, 2.2, 0.75); g.restore(); tx(g, S, x + z / 2, y + z + 0.7, s, 1.12, { cor: feito[id] ? '#2a2c36' : '#8a8f9c' }); }); add(x, y, z, z + 1.3, s, () => jogar(id)); });
    } else {
      const F = MOD[n].FASES, extras = [], y2 = H - 3.9; if (!solo(n) && n !== 'naval') extras.push(['dois', () => jogar(n + ({ corrida: 3, pontinhos: 2, futebol: 2, velha: 1 }[n] + 1), { dois: true })]); if (n === 'corrida') extras.push(['minhaPista', desenhar], ['dia', diaria]);
      const yn = dt ? 8.2 : extras.length ? H - 5.9 : H - 4.3, prox = seguinte(n), passo = Math.min(2.05, 16.6 / F.length), x0 = 9 - passo * F.length / 2, limpo = solo(n) ? '#5f6470' : null;
      por((g, S) => { let tam = 2.3; g.font = `${tam}px Mao, cursive`; tam *= Math.min(1, 12.6 / g.measureText(t(n)).width); tx(g, S, 1.5, 3, t(n), tam, { lado: 'left' }); clipePapel(g, S, 15.9, 1.3, clipes[n], 0.95); const fez = amostra?.n === n && amostra.fez; quebrar(g, t(fez ? 'boa' : 's_' + n), 1.08, dt ? 16 : 15.6).slice(0, 2).forEach((s, i) => tx(g, S, 1.5, 4.75 + i * 1.12, s, 1.08, { lado: 'left', cor: fez ? '#1f8a5b' : '#5a5d69' })); });
      add(14.6, 0.9, 2.8, 3.4, t('clipe'), () => { if (clipes[n]) delete clipes[n]; else clipes[n] = 1; ls.gravar('caderno.clipes', clipes); Amostras.tocar('clipe', { v: 0.5 }); Comum.vibrar(14, 90); C.redecorar(); });
      F.forEach((f, i) => { const id = n + (i + 1), x = x0 + (i + 0.5) * passo, cor = limpo || RIVAIS[f.quem].cor; por((g, S) => { if (id === prox) { g.fillStyle = '#ffdf45'; g.beginPath(); g.arc(x, yn, 0.95, 0, 7); g.fill(); } L.caneta(g, L.roda(x, yn, 0.82, i + 2), { cor, larg: 0.1, S }); tx(g, S, x, yn + 0.05, String(i + 1), 1.2); if (feito[id]) L.caneta(g, [[x + 0.1, yn + 0.55], [x + 0.35, yn + 0.85], [x + 0.6, yn + 0.45], [x + 0.95, yn - 0.05]], { cor: AZUL, larg: 0.17, S }); }); add(x - passo / 2, yn - 1.1, passo, 2.2, `${t(n)} ${i + 1}${f.quem ? ', ' + RIVAIS[f.quem].nome : ''}`, () => jogar(id)); });
      const ye = dt ? 11 : y2; extras.forEach(([k, f], i) => { const w = 16.4 / extras.length, x = 0.8 + (i + 0.5) * w; por((g, S) => { let tam = 1.12; g.font = `${tam}px Mao, cursive`; tam *= Math.min(1, (w - 0.6) / g.measureText(t(k)).width); g.font = `${tam}px Mao, cursive`; const l = g.measureText(t(k)).width; tx(g, S, x, ye, t(k), tam, { cor: AZUL }); L.risco(g, L.mao([x - l / 2, ye + 0.68], [x + l / 2, ye + 0.68], i), { cor: AZUL, larg: 0.07, S }); }); add(x - w / 2, ye - 1, w, 2, t(k), f); });
      partesP.area = (P) => { const u = P.w / LARG(); return dt ? { x: P.x + 19 * u, y: P.y + 24, w: 18.4 * u, h: P.h - 32 } : { x: P.x + 0.9 * u, y: P.y + 6.5 * u, w: 16.4 * u, h: (yn - 1.5 - 6.5) * u }; };
    }
    if (n !== 'capa') nav();
    return { pinta: (g, S) => partesP.forEach((f) => f(g, S)), alvos, area: partesP.area };
  }
  function carregar(id) { const f = fotos[id], o = imgs[id]; if (o?.u === f.u) return o.ok ? o.im : null; const im = new Image(), q = (imgs[id] = { u: f.u, im, ok: false }); im.onload = () => { q.ok = true; clearTimeout(carregar.t); const f = () => { if (tela !== 'livro') return; if (C.virando) carregar.t = setTimeout(f, 120); else C.redecorar(); }; carregar.t = setTimeout(f, 20); }; im.src = f.u; return null; }
  const EXEMPLO = { corrida: [2], pontinhos: [5], futebol: [2], velha: [4], naval: [5] };
  function faseExemplo(n) {
    const pt = Comum.idioma === 'pt'; if (n === 'corrida') return { quem: 'theo', monta: () => Corrida.aberta([[3.5, 18], [3.5, 13], [5, 9.5], [8.5, 7], [9.5, 4], [9.5, 1]], 13, 19, 2.3) }; if (!solo(n)) return MOD[n].FASES[0];
    return { labirinto: { w: 9, h: 9, s: 12 }, sudoku: { n: 4, t: '0420320100000102' }, caca: { tema: 'bicho', w: 7, h: 6, n: 4, dirs: 2 }, pares: FASES_PAPEL.exemplo.pares, palavra: { tema: 'bicho', ja: pt ? 'ATXZ' : 'EFXZ' }, borroes: FASES_PAPEL.exemplo.borroes, ligue: { des: 'barco', ate: 6 } }[n];
  }
  /** monta a página pos. provisoria = só para aparecer enquanto a folha vira */
  function montar(provisoria = false, virar = false) {
    ir('livro'); numerar(); C.livro = livro; const n = PAG[pos], tem = NOMES.includes(n); amostra = tem ? { n, fez: false } : null; const pg = pagina(n); let cena;
    if (tem) {
      const eu = amostra, quem = MOD[n].FASES[0].quem || 'theo', r = RIVAIS[quem]; let preparando = true; C.areaNova = pg.area; C.pen.cor = r.cor;
      const ctx = { fase: faseExemplo(n), i: 1, quem, dois: false, cor: r.cor, amostra: true, guia: !provisoria, travado: provisoria, r: Comum.sorte(7), semente: 5, tic, erro: errar, foto() {}, dica() {}, conta() {}, vez() {}, placar() {}, fala() {}, botoes() {}, trocar() {}, palavra: n === 'palavra' ? (Comum.idioma === 'pt' ? 'tartaruga' : 'giraffe') : null, lista: n === 'caca' ? PALAVRAS[Comum.idioma].caca.bicho[1].filter((p) => p.length <= 6) : null,
        pensar(p, f, ms) { if (preparando || provisoria) return; C.pen.pensa = true; C.pen.ax = p.x; C.pen.ay = p.y; C.pedir(); espera = { t: setTimeout(() => { if (amostra !== eu || C.virando) return; C.pen.pensa = false; espera = null; f(); }, ms) }; },
        fim(v) { if (preparando || amostra !== eu) return; const bom = v === true || v === 0; if (bom) { eu.fez = true; C.confete(26); Comum.vibrar(30, 130); } else errar(); C.redecorar(); } };
      try { cena = Jogos[n](ctx); } finally { C.areaNova = null; }
      Object.assign(cena, { area: pg.area, foco: null, margens: false, pagina: true, dentro: (x, y) => !eu.fez && x > -0.4 && y > -0.4 && x < cena.w + 0.4 && y < cena.h + 0.4 }); cena.decor = pg.pinta;
      C.mostrar(cena, { virar }); C.pronto(() => { if (cena.quadro) C.riscar(cena.quadro); cena.comecar(); cena.adiantar?.(...(EXEMPLO[n] || [])); }); preparando = false;
    } else { cena = { w: LARG(), h: ALT(), smax: 99, pagina: true, decor: pg.pinta, area: (P) => ({ x: P.x, y: P.y, w: P.w, h: P.h }), tecla: (k) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[k]; return d ? C.folhear(d) : false; } }; C.mostrar(cena, { virar }); }
    const nv = $('#alvos'), u = U(); nv.classList.toggle('fora', provisoria); if (!provisoria) nv.replaceChildren(...pg.alvos.map((a) => { const b = el('button'); b.setAttribute('aria-label', a.r); Object.assign(b.style, { left: a.x * u + 'px', top: a.y * u + 'px', width: a.w * u + 'px', height: a.h * u + 'px' }); b.onclick = () => { if (C.virando) return; toque(); a.f(); }; return b; }));
  }
  const livro = { tem: (d) => tela === 'livro' && pos + d >= 0 && pos + d < PAG.length, abrir(d, provisoria = false) { pos = Math.max(0, Math.min(PAG.length - 1, pos + d)); montar(provisoria); } };
  function irPara(n) { numerar(); const i = PAG.indexOf(n); if (i < 0) return; pos = i; montar(false, true); }
  const abrirEm = (n) => { ir('livro'); C.rodape(118); irPara(n); };
  function desenhar() {
    ir('jogo'); C.livro = null; C.rodape(118); $('#irRegras').hidden = true; $('#placar').textContent = ''; $('#acoes').textContent = ''; let cena = null; atual = { id: 'desenho', n: 'corrida' };
    C.mostrar({ w: 1, h: 1, smax: 1 }); cena = Jogos.desenhar((k) => { margem(t(k)); if (k === 'riscar') $('#acoes').textContent = ''; }, (pista) => { $('#acoes').replaceChildren(botao('apagar', () => cena.limpar()), botao('correr', () => jogar('minha', { fase: { quem: 'bea', pista: cena.pista || pista } }), true)); });
    C.mostrar(cena, { virar: false }); cena.comecar();
  }
  function diaria() { const h = Comum.hoje(), r = Corrida.doDia(h, Comum.sorte); if (r.ok) jogar('dia', { fase: { quem: 'bea', pista: r.pista } }); }

  // ---------- folha de uma pessoa só
  function sozinho(id) {
    const [n, i] = partes(id), fase = MOD[n].FASES[i]; ir('jogo'); C.livro = null; ultima = id; ls.gravar('caderno.ultima', id); C.rodape(66); $('#irRegras').hidden = false; $('#acoes').textContent = ''; const eu = (atual = { id, n, i, fim: false }), nome = el('div', '', t(n) + ' '), conta = el('span'); nome.id = 'nomeFolha'; conta.id = 'conta'; nome.append(el('b', '', i + 1)); $('#placar').replaceChildren(nome, conta);
    const ctx = { fase, i, guia: i === 0, travado: false, semente: Math.floor(Math.random() * 1e9), tic, erro(quieto) { if (quieto) Comum.vibrar(24, 90); else errar(); }, foto() {}, dica(k, o) { margem(t(k, o)); }, conta(s) { conta.textContent = s; }, vez() {}, placar() {}, fala() {},
      botoes(v) { C.rodape(118); $('#acoes').replaceChildren(...v.map(([k, f]) => { const b = botao(k, () => { const on = f(); b.classList.toggle('marca', !!on); b.setAttribute('aria-pressed', !!on); vistos.delete(b); vestir(b); }); return b; })); },
      fim(ganhei) {
        if (eu.fim) return; eu.fim = true; if (ganhei) { feito[id] = 1; ls.gravar('caderno.feito', feito); C.confete(44); Comum.vibrar(40, 150); } else errar();
        fimT = setTimeout(() => { if (atual !== eu) return; if (ganhei) guardarFoto(id, C.retrato()); const d = el('div', '', t(ganhei ? 'pronta' : 'quase')); d.id = 'resultado'; d.style.color = ganhei ? AZUL : '#cf3b30'; $('#placar').replaceChildren(d); margem(''); const mais = i + 1 < MOD[n].FASES.length; C.rodape(118); $('#acoes').replaceChildren(botao('denovo', () => sozinho(id), !ganhei), mais ? botao('proxima', () => sozinho(n + (i + 2)), ganhei) : botao('aoCaderno', () => abrirEm(n), ganhei)); }, ganhei ? 650 : 1100);
      } };
    margem(TEXTOS[Comum.idioma]['d_' + n][i] || ''); const cena = Jogos[n](ctx); jogo = cena; C.mostrar(cena, { virar: true }); C.riscar(cena.quadro, { vel: Math.max(4, cena.quadro.flat(9).length * 0.3), mudo: true }); cena.comecar();
  }


  // ---------- partida
  let espera = null, tempoFala = 0, ultFala = {}, fimT = 0;
  const limparEspera = () => { if (espera) clearTimeout(espera.t); espera = null; clearTimeout(fimT); C.pen.pensa = false; };
  function margem(tx, quem) { const m = $('#margem'); m.className = quem ? RIVAIS[quem].fonte : ''; m.style.color = quem ? RIVAIS[quem].cor : ''; m.textContent = tx; m.style.setProperty('--t', Math.min(1.4, 0.15 + tx.length * 0.035) + 's'); void m.offsetWidth; if (tx) m.classList.add('escreve'); }
  function falar(quem, tipo, sempre) { const v = TEXTOS[Comum.idioma].falas[quem][tipo]; if (!v || (!sempre && (performance.now() - tempoFala < 5000 || Math.random() < 0.35))) return; tempoFala = performance.now(); let i = Math.floor(Math.random() * v.length); if (v.length > 1 && ultFala[quem + tipo] === i) i = (i + 1) % v.length; ultFala[quem + tipo] = i; margem(v[i], quem); }
  function jogar(id, opc = {}) {
    if (!opc.fase && solo(partes(id)[0])) return sozinho(id);
    limparEspera(); const especial = !/\d$/.test(id), [n, i] = especial ? ['corrida', 98] : partes(id), fase = opc.fase || MOD[n].FASES[i], quem = fase.quem, dois = !!opc.dois, r = RIVAIS[quem];
    ir('jogo'); C.livro = null; if (!especial) { ultima = id; ls.gravar('caderno.ultima', id); } C.rodape(66); $('#irRegras').hidden = false; $('#acoes').textContent = ''; const placar = $('#placar'); placar.textContent = '';
    const lados = [[dois ? t('azul') : t('voce'), AZUL, ''], [dois ? t('vermelho') : r.nome, dois ? VERM : r.cor, dois ? '' : r.fonte]].map(([nome, cor, fonte]) => { const d = el('div', 'lado'), b = el('b'); d.style.color = cor; d.append(el('span', fonte, nome), b); d.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 100 9" preserveAspectRatio="none"><path d="M2 5C20 2 34 7 52 4s34 1 46-1"/></svg>'); placar.append(d); return { d, b }; });
    C.pen.cor = r.cor; const eu = (atual = { id, n, i, opc, fim: false });
    const ctx = {
      fase, i: dois ? 99 : i, quem, dois, r: Math.random, tic, foto() { eu.foto = C.retrato(); }, cor: dois ? VERM : r.cor, travado: false,
      vez(q) { lados.forEach((l, k) => l.d.classList.toggle('vez', k === q)); }, placar(...v) { v.forEach((x, k) => { if (lados[k].b.textContent !== String(x)) { lados[k].b.textContent = x; if (x && !C.calmo) lados[k].b.animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], 300); } }); },
      fala(tipo) { if (!dois) falar(quem, tipo); }, botoes(v) { C.rodape(118); $('#acoes').replaceChildren(...v.map(([k, f], j) => botao(k, f, j === v.length - 1))); },
      pensar(p, f, ms) { C.pen.pensa = true; C.pen.ax = p.x; C.pen.ay = p.y; C.pedir(); const e = (espera = { f: () => { if (atual !== eu) return; if (C.parado) { e.pendente = true; return; } espera = null; C.pen.pensa = false; f(); } }); e.t = setTimeout(e.f, ms * (quem === 'theo' ? 0.8 : quem === 'otto' ? 1.35 : 1.05)); },
      trocar(cena) { $('#acoes').textContent = ''; margem(''); ctx.vez(0); por(cena, false); som('borracha'); },
      fim(v) {
        eu.fim = true; limparEspera(); lados.forEach((l) => l.d.classList.remove('vez')); const ganhei = v === 0;
        if (!dois && !especial) { feito[id] = feito[id] || (ganhei ? 1 : 0); ls.gravar('caderno.feito', feito); }
        const guardar = !dois && !especial;
        fimT = setTimeout(() => {
          if (atual !== eu) return; if (guardar) guardarFoto(id, eu.foto || C.retrato()); const nome = v < 0 ? t('empate') : dois ? t('ganhouN', { n: t(v ? 'vermelho' : 'azul') }) : ganhei ? t('ganhou') : t('perdeu', { n: r.nome }), d = el('div', '', nome); d.id = 'resultado'; d.style.color = v < 0 ? GRAF : v === 0 ? AZUL : ctx.cor;
          const pts = lados.map((l) => l.b.textContent); placar.replaceChildren(d); if (pts[0] !== '') { if (v === 1) pts.reverse(); d.append(` ${pts[0]} × ${pts[1]}`); }
          if (dois) margem(''); else falar(quem, v < 0 ? 'empate' : ganhei ? 'perde' : 'ganha', true);
          if (ganhei || (dois && v >= 0)) { C.confete(); Comum.vibrar(40, 150); } else som('erro');
          const novo = botao('denovo', () => jogar(id, opc), !ganhei || especial || dois), prox = especial || dois || i + 1 >= MOD[n].FASES.length ? botao('aoCaderno', () => abrirEm(n), ganhei && !dois) : botao('proxima', () => jogar(n + (i + 2)), ganhei); C.rodape(118); $('#acoes').replaceChildren(novo, prox);
        }, n === 'corrida' ? 700 : 500);
      },
    };
    const som = (x) => Amostras.tocar(x, { v: { fim: 0.7, erro: 0.6, borracha: 0.5 }[x] });
    function por(cena, virar) { jogo = cena; C.mostrar(cena, { virar }); if (cena.quadro) C.riscar(cena.quadro, { vel: cena.quadro.flat(9).length > 60 ? 7 : 3 }); cena.comecar(); }
    const dica = !dois && !especial && t.call ? TEXTOS[Comum.idioma]['d_' + n][i] : ''; if (dica) { margem(dica); tempoFala = performance.now() + 2500; } else if (dois) margem(''); else falar(quem, 'inicio', true);
    por(Jogos[n](ctx), true);
  }

  // ---------- bilhetes
  function aviso(titulo, corpo, classe = '') { const a = $('#aviso'); a.querySelector('h2').textContent = titulo; const c = a.querySelector('.corpo'); c.className = 'corpo ' + classe; c.replaceChildren(...corpo); a.querySelector('.bilhete > .papel')?.remove(); a.querySelector('.bilhete').append(botao('fechar', fechar)); a.hidden = false; som2('papel'); }
  const som2 = (n) => Amostras.tocar(n, { v: 0.45 }), fechar = () => { $('#aviso').hidden = true; };
  $('#aviso').onclick = (e) => { if (e.target.id === 'aviso') fechar(); };
  const op = (a, b, f) => { const o = el(f ? 'button' : 'div', 'op'); o.append(el('span', '', a), el('span', '', b)); if (f) o.onclick = () => { toque(); f(); }; return o; };
  function ajustes() { aviso(t('ajustes'), [op(t('som'), t(Comum.mudo ? 'desligado' : 'ligado'), () => { Comum.mutar(!Comum.mudo); ajustes(); }), op(Comum.idioma === 'pt' ? 'Vibração' : 'Vibration', t(Comum.vibracao() ? 'ligado' : 'desligado'), () => { Comum.alternar(); ajustes(); }), op(t('idioma'), t('linguaNome'), () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt', 'caderno.idioma'); if (tela === 'livro') montar(); ajustes(); }), op(t('versao'), ''), credito()]); }
  function credito() {
    const p = el('p', 'pequeno credito', 'Patrick Hand · Reenie Beanie · Gochi Hand · Caveat · SIL OFL 1.1');
    const a = el('a', '', Comum.idioma === 'pt' ? 'Política de privacidade' : 'Privacy policy');
    a.href = 'https://aethysapps.github.io/back-of-the-notebook/privacy.html';
    p.append(document.createElement('br'), a);
    return p;
  }
  /** desenho da ajuda do campo minado: um 2 com duas bombas encostadas */
  function figuraMinas() { const c = L.tela(300, 300), g = c.getContext('2d'), S = 30; g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#fbfcf8'; g.fillRect(0.4, 0.4, 9.2, 9.2); g.fillStyle = '#ffdf45'; g.fillRect(3.67, 3.67, 2.67, 2.67); for (const [i, p] of [1, 3.67, 6.33, 9].entries()) for (const v of [[[p, 1], [p, 9]], [[1, p], [9, p]]]) L.risco(g, L.mao(...v, i), { larg: 0.16, S, semente: i }); for (const o of [{ k: 'texto', x: 5, y: 5.1, t: '2', tam: 2.4, cor: '#1f8a5b', dens: 0.96 }, ...Jogos.bomba(2.25, 2.4, 0.75), ...Jogos.bomba(7.55, 5.1, 0.75)].flat()) L.item(g, o, S); c.className = 'figura'; c.setAttribute('aria-hidden', 'true'); return c; }

  $('#irRegras').onclick = () => { toque(); const n = atual?.n; if (n) aviso(t(n), [...(n === 'borroes' ? [figuraMinas()] : []), el('p', '', t('r_' + n))]); };

  window.voltar = () => { if (!$('#aviso').hidden) { fechar(); return true; } if (tela === 'jogo') { abrirEm(atual?.n || 'corrida'); return true; } if (C.virando) return true; if (pos === 0) return false; pos = pos > 1 ? 1 : 0; montar(false, true); return true; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') window.voltar(); });
  window.pausar = () => C.pausar(); window.retomar = () => { C.retomar(); if (espera?.pendente) { espera.pendente = false; espera.f(); } };

  let primeiro = true, medida = '';
  Promise.all(['Mao', 'Theo', 'Bea', 'Otto'].map((f) => document.fonts.load('20px ' + f))).finally(() => C.iniciar(() => {
    const m = C.P.w + 'x' + C.P.h + C.P.deitado; if (primeiro) { primeiro = false; medida = m; montar(); } else if (m !== medida) { medida = m; if (tela === 'livro') montar(); }
  }));
})();
