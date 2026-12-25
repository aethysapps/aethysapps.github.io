// Clássico: telas e ritmo da batalha naval em grade. Regras e capitães em frota.js; navios, água e fogo são os mesmos da Caçada.
const Classico = (() => {
  'use strict';
  const $ = (q) => document.querySelector(q), F = Frota, C = Carta, S = Cena, t = Comum.t, LET = 'ABCDEFGHIJ', espera = Cena.espera, SELO = { 1: 2, 2: 3, 3: 5, 4: 6 }; // vitórias na campanha que capturam cada capitão
  const op = Object.assign({ cap: 1, n: 8, denovo: false }, Comum.ls.ler('bb3-livre', {})); const A = Arsenal; if (![8, 10].includes(op.n)) op.n = 8; if (![1, 2, 3, 4].includes(op.cap)) op.cap = 1;
  let h = null, ativo = false, fase = '', cfg = null, mares = [], eu = 0, vez = 0, token = 0, ocupado = false, W = 0, H = 0, folha = null, camada = null, sujo = true, mira = null, alvoMini = null, ultimo = null, dedo = null, pega = null, revela = false, fr = [''], T = 0, nev = [0, 0], lados = null;
  const G = { x: 0, y: 0, c: 30 }, M = { x: 0, y: 0, c: 15 }, B = { x: 0, y: 0, w: 1, h: 1 }, P = { x: 0, y: 0, w: 1, h: 1 }, R = 20;
  const cara = (c) => `arte/${c === 3 ? 'fantasma' : 'cap-' + c}.webp`, nomeDe = (i) => (cfg.dois ? t('jog', { n: i + 1 }) : t('cap' + cfg.cap)), coord = (x, y) => LET[x] + (y + 1), nb = (b) => t('b_' + b.tipo);
  const contexto = () => (cfg?.poder ? `Clássico com poderes, ${cfg.pod >= 0 ? 'batalha ' + (cfg.pod + 1) : 'livre'}, capitão ${cfg.cap}, poderes ${cfg.meus}` : cfg?.dois ? 'Clássico, dois jogadores' : `Clássico, ${cfg?.camp >= 0 ? 'batalha ' + (cfg.camp + 1) : 'partida livre, capitão ' + cfg?.cap}`) + `, ${fase === 'pos' ? 'posicionando' : fase === 'luta' ? `tiro ${Object.keys(mares[1 - eu]?.tiros || {}).length + 1}` : fase}`;

  // ---------- menu
  function menu(aba) {
    if (typeof aba === 'string') { op.aba = aba; Comum.ls.gravar('bb3-livre', op); } const comP = op.aba === 'poder', abas = `<div class="abas"><button class="${comP ? '' : 'sel'}" data-cl="aba" data-n="0"><b data-t="puro"></b></button><button class="${comP ? 'sel' : ''}" data-cl="aba" data-n="1">${['luneta', 'nevoa', 'fogo'].map((p) => A.disco(p)).join('')}<b data-t="poderes"></b></button></div>`;
    sair(); const lv = comP ? A.livre() : null, cp = lv ? Math.min(op.cap, lv.caps) : op.cap, v = h.prog.venc, k = F.CAMPANHA;
    h.tela('carta classico', `<div class="topo"><h2 data-t="classico"></h2><button class="ico" data-a="capa" data-t-aria="fechar"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="cmenu">${abas}${comP ? A.menu() : `<div class="cartazes">${k.map((q, i) => `<button class="mini ${i > v ? 'fechada' : ''} ${i === v ? 'agora' : ''}" ${i > v ? 'disabled' : ''} data-cl="camp" data-n="${i}"><img src="${cara(q.cap)}" alt=""><b>${t('cap' + q.cap)}</b><span>${q.n}×${q.n}, ${q.frota.length} <svg viewBox="0 0 30 16"><path d="M2 10h26l-4 5H7zM14 1v8M15 2l8 6h-8z"/></svg></span>${i < v ? `<i>${t(SELO[q.cap] === i + 1 ? 'capturado' : 'vencida')}</i>` : ''}</button>`).join('')}</div>`}
      ${comP && !lv ? '' : `<h3 data-t="livre"></h3><div class="caps">${[1, 2, 3, 4].filter((c) => !lv || c <= lv.caps).map((c) => `<button class="${cp === c ? 'sel' : ''}" data-cl="cap" data-n="${c}"><img src="${cara(c)}" alt=""><b>${t('nv' + c)}</b></button>`).join('')}</div><p class="quem">${t('cap' + cp)}${!comP && h.prog.melhor[op.cap + '-' + op.n] ? `. ${t('precisao', { n: h.prog.melhor[op.cap + '-' + op.n] })}` : ''}</p>
      <div class="opc"><b data-t="tamanho"></b>${[8, 10].map((n) => `<button class="${op.n === n ? 'sel' : ''}" data-cl="tam" data-n="${n}">${n}×${n}</button>`).join('')}</div>${comP ? '<br>' : `<button class="op" data-cl="tempero"><b data-t="tempero"></b><span>${op.denovo ? '✓' : '✕'}</span></button>`}
      <div class="col2"><button class="bt" data-cl="livre" data-t="comecar"></button>${comP ? '' : '<button class="b2" data-cl="dois" data-t="dois"></button>'}</div>`}</div>`);
  }
  function clique(b) {
    const a = b.dataset.cl, n = +b.dataset.n; if (!a) return false; const s = $('#tela').scrollTop, refaz = () => { Comum.ls.gravar('bb3-livre', op); menu(); $('#tela').scrollTop = s; };
    if (A.clique(a, b)) return true;
    ({ aba: () => menu(n ? 'poder' : 'puro'), pmenu: () => menu('poder'), camp: () => campanha(n), cap: () => { op.cap = n; refaz(); }, tam: () => { op.n = n; refaz(); }, tempero: () => { op.denovo = !op.denovo; refaz(); }, livre: () => op.aba === 'poder' ? A.abrirLivre({ cap: op.cap, n: op.n, frota: F.LIVRE[op.n] }) : comecar({ camp: -1, cap: op.cap, n: op.n, frota: F.LIVRE[op.n], denovo: op.denovo }), dois: () => comecar({ camp: -1, dois: true, cap: 0, n: op.n, frota: F.LIVRE[op.n], denovo: op.denovo }), menu, denovo, sou: () => assumir(n) })[a]?.(); return true;
  }
  const campanha = (i) => comecar({ ...F.CAMPANHA[i], camp: i, denovo: false });
  function comecar(q) { sair(); cfg = q; ativo = true; mares = [0, 1].map(() => F.novoMar(cfg.n, cfg.frota)); eu = 0; if (!cfg.dois) F.sortear(mares[1]); $('#cla').hidden = false; $('#cla').classList.toggle('poder', !!cfg.poder); $('#tela').hidden = true; h.ambiente(); posicionar(); }
  const denovo = () => comecar(cfg);
  function sair() { token++; A.sair(); nev = [0, 0]; lados = null; ativo = false; fase = ''; ocupado = false; pega = mira = alvoMini = ultimo = dedo = null; revela = false; S.entrar(null); $('#cla').hidden = true; }
  function frase(q, v = {}, mais) { fr = [q, v, mais]; const p = $('#c-frase'); p.textContent = q ? t(q, typeof v === 'function' ? v() : v) + (mais ? ' ' + t(mais) + '.' : '') : ''; p.classList.remove('novo'); void p.offsetWidth; p.classList.add('novo'); }
  function traduz() { frase(...fr); topo(); if (fase === 'pos') botoes(); else if (cfg.poder) A.barra(); sujo = true; }
  function topo() { const o = cfg.dois ? eu : 1; $('#c-nome').textContent = nomeDe(o); const c = $('#c-cara'); c.hidden = !!cfg.dois; if (!cfg.dois && c.getAttribute('src') !== cara(cfg.cap)) c.src = cara(cfg.cap); $('#c-placar').setAttribute('aria-label', t('frotaDele')); }

  // ---------- medidas: grade grande embaixo (perto do polegar), a minha frota pequena em cima; deitado, lado a lado
  function medir(w, a) {
    W = w; H = a; if (!ativo) return; const n = cfg.n, deita = W > H, p = $('#c-frase').style, pe = $('#c-pe').style; pe.left = pe.right = pe.width = pe.margin = $('#c-dele').style.right = $('#c-nome').style.right = '';
    if (deita) {
      const lado = Math.min(H - 14 - R * 2, W * 0.5 - R * 2), sobra = Math.max(0, (W - (lado + R * 2) * 1.95) / 2); G.c = lado / n; G.x = W - 8 - sobra - R - lado; G.y = (H - lado) / 2; const ex = 10 + sobra, lw = G.x - R - 16 - ex;
      p.left = ex + 'px'; p.width = lw + 'px';
      if (fase === 'pos') { p.top = '50px'; Object.assign(B, { x: ex, y: 104, w: lw, h: H - 104 - 72 }); pe.left = ex + 'px'; pe.right = 'auto'; pe.margin = '0'; pe.width = lw + 'px'; }
      else { const m = Math.min(H - 54 - (cfg.poder ? 126 : 62), lw * 0.6, 420); if (cfg.poder) { pe.left = ex + 'px'; pe.right = 'auto'; pe.margin = '0'; pe.width = lw + 'px'; } M.c = (m - 8) / n; M.x = ex + 4; M.y = 58; Object.assign(P, { x: ex + m + 10, y: 54, w: lw - m - 10, h: m }); p.top = 58 + m + 'px'; }
      if (cfg.poder) { const f = W - G.x + R + 8; $('#c-dele').style.right = f + 'px'; $('#c-nome').style.right = f + 104 + 'px'; }
    } else if (fase === 'pos') {
      const lado = Math.min(W - 12 - R * 2, H - 100 - R * 2 - (H < 700 ? 172 : 210), 640); G.c = lado / n; G.x = (W - lado) / 2; G.y = 98 + R; p.left = '14px'; p.width = W - 28 + 'px'; p.top = '50px'; const y = G.y + lado + R + 6; Object.assign(B, { x: 10, y, w: W - 20, h: H - y - 72 });
    } else {
      const H = cfg.poder ? a - 74 : a, lado = Math.min(W - 12 - R * 2, (H - 100) * 0.6 - R * 2 + (H < 700 ? 24 : 0), 700); G.c = lado / n; G.x = (W - lado) / 2; const livre = H - 52 - 48 - lado - R * 2 - 6, m = Math.min(livre - 4, W * 0.58, 420), folga = Math.max(0, livre - m - 4); G.y = H - 6 - R - lado - folga * 0.4; M.c = (m - 8) / n; const larg = Math.min(W - 16, m + 230), ex = (W - larg) / 2; M.x = ex + 4; M.y = 56 + folga * 0.3; Object.assign(P, { x: ex + m + 10, y: M.y - 4, w: larg - m - 10, h: m }); p.left = '12px'; p.width = W - 24 + 'px'; p.top = (M.y + m + G.y - R) / 2 - 24 + 'px';
    }
    const pl = $('#c-placar'); pl.hidden = fase !== 'luta'; Object.assign(pl.style, { left: P.x + 'px', top: P.y + 'px', width: P.w + 'px', height: P.h + 'px' });
    Object.assign(C.m, { c: G.c, x0: G.x, y0: G.y, W, H }); pintarFolha(); sujo = true;
  }
  const folhaNova = () => { const k = Math.min(devicePixelRatio || 1, 2), o = C.nova(W * k, H * k), g = o.getContext('2d'); g.scale(k, k); g.lineCap = 'round'; return [o, g]; };
  function moldura(g, A, n, r, agua, s, letras) { // mar com quadriculado e régua; letras e números na grade grande
    const l = n * A.c, x = A.x - r, y = A.y - r, w = l + r * 2; g.fillStyle = '#0003'; g.fillRect(x + 2, y + 3, w, w); g.fillStyle = C.CREME; g.fillRect(x, y, w, w); C.mar(g, A.x, A.y, l, l, agua, s); g.fillStyle = '#eaf3e4'; g.globalAlpha = 0.12; g.fillRect(A.x, A.y, l, l);
    g.strokeStyle = C.TINTA; for (let i = 0; i <= n; i++) { g.globalAlpha = i % n ? 0.45 : 0.9; g.lineWidth = i % n ? (letras ? 1.1 : 0.7) : 1.8; C.pena(g, A.x + i * A.c, A.y, A.x + i * A.c, A.y + l, i * 9 + s, letras ? 0.7 : 0.3); C.pena(g, A.x, A.y + i * A.c, A.x + l, A.y + i * A.c, i * 7 + s + 90, letras ? 0.7 : 0.3); } g.globalAlpha = 1; g.lineWidth = 1.6; g.strokeRect(x + 0.8, y + 0.8, w - 1.6, w - 1.6);
    if (!letras) return; g.fillStyle = C.TINTA; g.font = `800 14px Corpo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < n; i++) { const m = (i + 0.5) * A.c; g.fillText(LET[i], A.x + m, A.y - r / 2 + 1); g.fillText(i + 1, A.x - r / 2 + 0.5, A.y + m); if (i % 2) { g.fillRect(A.x + i * A.c, A.y + l + 6, A.c, r - 12); g.fillRect(A.x + l + 6, A.y + i * A.c, r - 12, A.c); } }
  }
  function pintarFolha() { const [o, g] = folhaNova(), n = cfg.n, a = C.AGUAS; folha = o; C.manchasPapel(g, W, H); const pos = fase === 'pos', meu = pos || A.minha; moldura(g, G, n, R, meu ? a[0] : a[3], 5 + (cfg.cap || 0), true); if (!pos) moldura(g, M, n, 4, meu ? a[3] : a[0], 3, false); C.papelSobre(g, W, H, 0.9); C.semear(G.x, G.y, n * G.c, n * G.c, 7 + (cfg.cap || 0)); }

  // ---------- navios e marcas (repintados só quando algo muda)
  const centro = (A, b, x = b.x, y = b.y, d = b.h) => [A.x + (x + (d ? b.tam / 2 : 0.5)) * A.c, A.y + (y + (d ? 0.5 : b.tam / 2)) * A.c];
  function navio(g, A, b, meu, o = {}) { const [x, y] = centro(A, b), an = b.h ? 0 : Math.PI / 2, f = F.afundou(b); Navio.desenhar(g, (meu ? 'm-' : '') + b.tipo, x, y, an, A.c, { T: 0, afunda: f ? 0.18 : 0, alfa: (f ? 0.8 : 1) * (o.alfa ?? 1) }); if (b.furos.some(Boolean)) Navio.partes(g, b.furos.map((q) => !q), x, y, an, A.c); if (f) { const [p, q] = [x - Math.cos(an) * b.tam * A.c * 0.5, y - Math.sin(an) * b.tam * A.c * 0.5]; for (const [cor, w] of [['#f6f3e2', 0.17], [C.VERM, 0.1]]) { g.strokeStyle = cor; g.lineWidth = Math.max(2, A.c * w); C.pena(g, p, q, x * 2 - p, y * 2 - q, 3, 1); } } }
  function anelAgua(g, x, y, c) { for (const [cor, w] of [[C.TINTA, 0.17], ['#fdfef8', 0.1]]) { g.strokeStyle = cor; g.lineWidth = Math.max(w * 20, c * w); g.beginPath(); g.arc(x, y, c * 0.24, 0, 7); g.stroke(); } }
  function marcas(g, A, mar, escondido) { for (const q in mar.tiros) { if (mar.tiros[q] === 'duvida') continue; const [x, y] = q.split(',').map(Number), px = A.x + (x + 0.5) * A.c, py = A.y + (y + 0.5) * A.c; if (mar.tiros[q] === 'agua') anelAgua(g, px, py, A.c); else if (escondido && !mar.barcos.some((b) => F.afundou(b) && F.casas(b).some(([a, c]) => a === x && c === y))) Navio.partes(g, [false], px, py, 0, A.c); } }
  function pintarCamada() {
    sujo = false; const [o, g] = folhaNova(); camada = o; const meu = mares[eu];
    if (fase === 'pos') { for (const b of meu.barcos) if (b.x != null && b !== pega?.b) navio(g, G, b, true); bandeja(g); return; }
    const dele = mares[1 - eu], [X, Y] = A.minha ? [M, G] : [G, M]; for (const b of dele.barcos) if (F.afundou(b)) navio(g, X, b, false); else if (revela || h.raioX) navio(g, X, b, false, { alfa: 0.55 }); marcas(g, X, dele, true);
    for (const b of meu.barcos) if (!b.some && b !== pega?.b) navio(g, Y, b, true); marcas(g, Y, meu, false); if (cfg.poder) { A.marcas(g, X, dele); A.marcas(g, Y, meu); } placar(g, meu, dele);
  }
  function placar(g, meu, dele) { // as duas frotas no tamanho certo; as afundadas riscadas
    const linhas = (m) => { const v = [...m.barcos].sort((a, b) => b.tam - a.tam), l = []; for (const b of v) { const u = l.at(-1); if (u && u.reduce((a, q) => a + q.tam, 0) + b.tam <= 6) u.push(b); else l.push([b]); } return l; }, a = linhas(dele), b = linhas(meu), tit = Math.min(20, P.h * 0.1), alt = (P.h - tit * 2 - 10) / (a.length + b.length), u = Math.min(P.w / 6.7, alt / 0.98, 26); let y = P.y;
    for (const [m, l, nome, meus] of [[dele, a, 'frotaDele', false], [meu, b, 'frotaSua', true]]) {
      g.fillStyle = C.TINTA; g.textAlign = 'left'; g.textBaseline = 'middle'; let z = tit * 0.8; const tx = `${t(nome)}: ${F.restam(m).length}/${m.barcos.length}`; g.font = `800 ${z}px Corpo, sans-serif`; const lw = g.measureText(tx).width; if (lw > P.w) { z *= P.w / lw; g.font = `800 ${z}px Corpo, sans-serif`; } g.fillText(tx, P.x, y + tit / 2); y += tit;
      for (const r of l) { let x = P.x; for (const q of r) { const f = F.afundou(q), cx = x + q.tam * u / 2, cy = y + u * 0.5; Navio.desenhar(g, (meus ? 'm-' : '') + q.tipo, cx, cy, 0, u * 0.98, { T: 0, alfa: f ? 0.4 : 1 }); if (meus && !f && q.furos.some(Boolean)) Navio.partes(g, q.furos.map((c) => !c), cx, cy, 0, u); if (f) { g.strokeStyle = C.VERM; g.lineWidth = 2.6; C.pena(g, x + 1, cy + u * 0.3, x + q.tam * u - 1, cy - u * 0.3, 3, 0.6); } A.selo(g, q, x + u * 0.42, cy, u); x += (q.tam + 0.45) * u; } y += Math.min(alt, u * 1.35); }
      y = Math.max(y + 6, P.y); if (!meus) y = Math.min(y, P.y + P.h * 0.55); }
  }

  // ---------- posicionar: arrastar, tocar para girar, sortear
  function lugares() { // navios ainda fora do mar, arrumados na faixa de baixo
    const v = mares[eu].barcos.filter((b) => b.x == null && b !== pega?.b); let c = Math.min(G.c, B.h / 1.3, 46), l; for (;; c *= 0.93) { l = [[]]; let s = 0; for (const b of v) { const w = (b.tam + 0.5) * c; if (s + w > B.w && l.at(-1).length) { l.push([]); s = 0; } l.at(-1).push(b); s += w; } if ((l.length * 1.3 * c <= B.h && v.every((b) => b.tam * c <= B.w)) || c < 9) break; }
    const r = []; l.forEach((q, i) => { let x = B.x + (B.w - q.reduce((a, b) => a + (b.tam + 0.5) * c, -0.5 * c)) / 2; for (const b of q) { r.push({ b, x, y: B.y + B.h / 2 + (i - l.length / 2) * 1.3 * c + 0.15 * c, w: b.tam * c, c }); x += (b.tam + 0.5) * c; } }); return r;
  }
  function bandeja(g) { for (const q of lugares()) { g.fillStyle = '#1c2b3518'; g.strokeStyle = '#1c2b3566'; g.lineWidth = 1.2; g.beginPath(); g.rect(q.x - 3, q.y, q.w + 6, q.c); g.fill(); g.stroke(); Navio.desenhar(g, 'm-' + q.b.tipo, q.x + q.w / 2, q.y + q.c / 2, 0, q.c, { T: 0 }); } }
  function posicionar() { fase = 'pos'; ocupado = false; vez = eu; S.entrar(null); topo(); h.medir(); if (cfg.dois) { $('#c-nome').textContent = t('jog', { n: eu + 1 }); } frase('posicione'); botoes(); h.toca('papel'); }
  function botoes() { const p = $('#c-pe'); if (fase !== 'pos') { p.innerHTML = ''; return; } const f = mares[eu].barcos.filter((b) => b.x == null).length; p.innerHTML = `<button class="b2" data-c="sortear">${t('sortear')}</button><button class="bt" data-c="pronto" ${f ? 'disabled' : ''}>${f ? t('faltam', { n: f }) : t('pronto')}</button>`; }
  function mudou() { sujo = true; botoes(); if (F.pronta(mares[eu]) && fr[0] !== 'posOk') frase('posOk'); }
  function girar(b, i) { const [cx, cy] = b.h ? [b.x + i, b.y] : [b.x, b.y + i], x = b.h ? cx : cx - i, y = b.h ? cy - i : cy, o = F.perto(mares[eu], b, x, y, !b.h, 2.9); if (!o) { h.toca('range'); return frase('semGiro'); } Object.assign(b, { x: o.x, y: o.y, h: !b.h }); h.toca('leme'); Comum.vibrar(12); mudou(); }
  function pegar(v) {
    const [x, y] = [v.clientX, v.clientY], gx = (x - G.x) / G.c, gy = (y - G.y) / G.c; let b = mares[eu].barcos.find((q) => q.x != null && F.casas(q).some(([a, c]) => a === Math.floor(gx) && c === Math.floor(gy)));
    if (b) { pega = { b, de: { x: b.x, y: b.y, h: b.h }, ox: gx - b.x, oy: gy - b.y, i: b.h ? Math.floor(gx) - b.x : Math.floor(gy) - b.y, x0: x, y0: y, X: x, Y: y, andou: false, alto: 0 }; return true; }
    const q = lugares().find((r) => x >= r.x - 12 && x <= r.x + r.w + 12 && y >= r.y - 10 && y <= r.y + r.c + 10); if (!q) return false; pega = { b: q.b, de: null, ox: (x - q.x) / q.c, oy: 0.5, i: 0, x0: x, y0: y, X: x, Y: y, andou: false, alto: 1.1 }; return true;
  }
  const solto = () => { const p = pega; return { x: Math.round((p.X - G.x) / G.c - p.ox), y: Math.round((p.Y - G.y) / G.c - p.oy - p.alto) }; };
  function largar(cancela) {
    const p = pega; pega = null; if (!p) return; sujo = true; const b = p.b, m = mares[eu]; if (fase === 'luta') { if (cancela || !A.minha) return; if (!p.andou) return A.soltar(b, A.lugar(b, b.x, b.y, !b.h, 2.9)); pega = p; const s = solto(); pega = null; return A.soltar(b, A.lugar(b, s.x, s.y, b.h)); } if (!p.andou) { if (cancela) return; if (p.de) return girar(b, p.i); const o = F.perto(m, b, Math.floor(Math.random() * cfg.n), Math.floor(Math.random() * cfg.n), b.h); if (o) { b.x = o.x; b.y = o.y; h.toca('vela'); mudou(); } return; }
    pega = p; const s = solto(); pega = null; const o = cancela ? null : F.perto(m, b, s.x, s.y, b.h, 1.6); if (o) { b.x = o.x; b.y = o.y; h.toca('vela'); Comum.vibrar(14); } else { h.toca('range'); if (!p.de || s.y >= cfg.n) b.x = b.y = null; else Object.assign(b, p.de); } mudou();
  }
  function pronto() {
    if (!F.pronta(mares[eu]) || fase !== 'pos') return; h.toca('sino', { v: 0.7 }); if (cfg.dois) return cobrir(1 - eu, eu === 0 ? 'pos' : 'luta'); lutar(); frase('suaVez');
  }
  function lutar() { fase = 'luta'; ocupado = false; botoes(); topo(); if (cfg.poder) A.lutar(); h.medir(); h.ambiente(); h.toca('papel'); }

  // ---------- dois jogadores: tela de cobertura entre as vezes
  let depois = 'luta'; function cobrir(quem, para) { depois = para; fase = 'cobre'; ocupado = false; const n = t('jog', { n: quem + 1 }); h.tela('cobre', `<div class="papel"><h2 data-t="passe"></h2><p class="fala">${t('passeSub', { n })}</p><div class="col"><button class="bt" data-cl="sou" data-n="${quem}">${t('sou', { n })}</button></div></div>`); }
  function assumir(q) { eu = q; $('#tela').hidden = true; if (depois === 'pos') return posicionar(); vez = eu; lutar(); if (!ultimo) return frase('suaVez'); const u = ultimo; frase(u.r === 'agua' ? 'dAgua' : u.r === 'acerto' ? 'dAcerto' : 'perdeuNavio', () => ({ n: nomeDe(1 - eu), c: coord(u.x, u.y), b: u.b ? nb(u.b) : '' }), 'suaVez2'); }

  // ---------- batalha
  const noG = (px, py) => [(px - G.x) / G.c, (py - G.y) / G.c], meioCasa = (A, x, y) => [A.x + (x + 0.5) * A.c, A.y + (y + 0.5) * A.c];
  function fogo(quem, x, y) { // a bala voa e só na queda o mar é consultado
    const grande = quem === eu, A = grande ? G : M, O = grande ? M : G, [dx, dy] = noG(...meioCasa(A, x, y)), [ox, oy] = noG(O.x + cfg.n * O.c / 2, O.y + cfg.n * O.c / 2), f = grande ? 1 : 0.62; h.toca(grande ? 'tiro' : 'tiro_longe'); h.toca('assobio', { em: 0.24, v: 0.7 }); Comum.vibrar(18); S.estrela(ox, oy, 0.6); for (let i = 0; i < 4; i++) S.sopro(ox, oy, { r: 0.1, vida: 1 });
    return new Promise((ok) => S.voos.push({ x0: ox, y0: oy, x1: dx, y1: dy, pico: 1.2, d: grande ? 0.78 : 0.7, t: 0, fim: () => {
      const r = F.atirar(mares[1 - quem], x, y); sujo = true; ultimo = { x, y, r: r.t, b: r.barco, quem };
      if (r.t === 'agua') { S.respingo(dx, dy, f); h.toca('agua'); Comum.vibrar(8); if (grande) h.zeraSeq(); }
      else { S.estrela(dx, dy, f); S.lascas(dx, dy, grande ? 12 : 7); for (let i = 0; i < 4; i++) S.sopro(dx, dy, { cor: 2, r: 0.09 * f }); S.anel(dx, dy, 0.9 * f); h.toca('acerto', grande ? {} : { tom: 0.85 }); Comum.vibrar(grande ? 40 : 90); if (grande) h.premio(); if (r.t === 'afundou') { h.toca('afunda', { em: 0.3 }); for (const [a, b] of F.casas(r.barco)) { const q = noG(...meioCasa(A, a, b)); S.anel(q[0], q[1], 0.9 * f); S.lascas(q[0], q[1], 3); } } }
      ok(r); } }));
  }
  async function meuTiro(x, y) {
    if (mares[1 - eu].tiros[F.k(x, y)]) { h.toca('toque', { v: 0.5 }); return frase('jaFoi'); } ocupado = true; ultimo = null; const k = token, r = await fogo(eu, x, y); if (k !== token) return; const acertou = r.t !== 'agua', p = meioCasa(G, x, y);
    frase(r.t === 'agua' ? 'fAgua' : r.t === 'acerto' ? 'fAcerto' : 'fAfundou', () => (r.barco ? { b: nb(r.barco) } : {})); await espera(r.t === 'afundou' ? 1 : 0.35); if (k !== token) return; if (r.fim) return acabar(eu);
    await h.explica(acertou ? 'x_acerto' : 'x_agua', ...p); if (k !== token) return; if (r.t === 'afundou') { await h.explica('x_placar', P.x + P.w / 2, P.y + P.h * 0.4); if (k !== token) return; }
    if (cfg.denovo && acertou) { frase('outraVez'); ocupado = false; return; } if (cfg.dois) { await espera(1); if (k === token) cobrir(1 - eu, 'luta'); return; } vezDele(k);
  }
  async function vezDele(k) {
    vez = 1; await espera(0.25); if (k !== token) return; await h.explica('x_mini', M.x + cfg.n * M.c / 2, M.y + cfg.n * M.c); if (k !== token) return;
    for (;;) {
      frase('vezDele', () => ({ n: nomeDe(1) })); await espera(0.5); if (k !== token) return; const a = F.decidir(F.vista(mares[0]), cfg.cap); alvoMini = a; h.toca('toque', { v: 0.5 }); await espera(0.45); if (k !== token) return; const r = await fogo(1, a.x, a.y); if (k !== token) return; alvoMini = null; const mais = cfg.denovo && r.t !== 'agua' && !r.fim;
      frase(r.t === 'agua' ? 'dAgua' : r.t === 'acerto' ? 'dAcerto' : 'perdeuNavio', () => ({ n: nomeDe(1), c: coord(a.x, a.y), b: r.barco ? nb(r.barco) : '' }), mais || r.fim ? '' : 'suaVez2'); await espera(r.t === 'agua' ? 0.3 : 0.7); if (k !== token) return; if (r.fim) return acabar(1); if (!mais) break; await espera(0.6); if (k !== token) return;
    } vez = 0; ocupado = false;
  }
  async function acabar(quem) {
    const k = token, ganhei = cfg.dois || quem === eu, pr = h.prog, dele = mares[1 - eu], tiros = Object.keys(dele.tiros).length, certos = Object.values(dele.tiros).filter((q) => q === 'acerto').length; fase = 'fim'; ocupado = true; $('#c-placar').hidden = true; if (!ganhei) { revela = true; sujo = true; } if (ganhei) h.toca('fim', { v: 1 }); h.ambiente(); let selo = 0, ganhou = false;
    if (cfg.poder) { $('#c-pe').innerHTML = ''; if (ganhei && cfg.pod >= 0 && cfg.pod + 1 > pr.passo) { pr.passo = cfg.pod + 1; ganhou = true; h.guardar(); } if (ganhei && cfg.pod >= 0 && cfg.pod % 4 === 3) selo = cfg.cap; } else if (ganhei && !cfg.dois) { if (cfg.camp >= 0) { if (cfg.camp + 1 > pr.venc) { pr.venc = cfg.camp + 1; if (SELO[cfg.cap] === pr.venc) selo = cfg.cap; } } const c = cfg.cap + '-' + cfg.n; pr.melhor[c] = Math.min(pr.melhor[c] || 999, tiros); h.guardar(); }
    await espera(ganhei ? 1.2 : 2.6); if (k !== token) return; const camp = cfg.camp >= 0 || cfg.pod >= 0, ult = camp && (cfg.poder ? cfg.pod === Poderes.FIM - 1 : cfg.camp === F.CAMPANHA.length - 1), gan = ganhou && !ult ? A.premio(cfg.pod) : '', falta = F.restam(dele).reduce((a, b) => a + b.furos.filter((q) => !q).length, 0);
    h.tela('veu', `<div class="papel">${gan ? '' : selo ? `<div class="preso"><img src="${cara(selo)}" alt=""><i>${t('capturado')}</i></div>` : `<img class="quadro" src="arte/${ganhei ? 'vitoria' : 'derrota'}.webp" alt="">`}<h2>${cfg.dois ? t('venceuDois', { n: nomeDe(quem) }) : t(ganhei ? 'clVenceu' : 'clPerdeu')}</h2><p class="fala">${ganhei ? t('clTiros', { n: tiros, p: Math.round(certos / Math.max(1, tiros) * 100) }) : t('clFaltou', { n: falta })}${gan && selo ? `<br>${nomeDe(1)} ${t('capturado').toLowerCase()}` : ''}${ult && ganhei ? '<br>' + t(cfg.poder ? 'fimPod' : 'fimCamp') : ''}</p>${gan}<div class="col">${camp && ganhei && !ult ? `<button class="bt" data-cl="${cfg.poder ? 'pcamp' : 'camp'}" data-n="${(cfg.poder ? cfg.pod : cfg.camp) + 1}">${t('proximo')}</button><button class="lnk" data-cl="menu" data-t="clMenu"></button>` : `<button class="bt" data-cl="denovo" data-t="denovo"></button><button class="lnk" data-cl="menu" data-t="clMenu"></button>`}</div></div>`); const cv = $('#tela [data-demo]'); if (cv) A.demo(cv, cv.dataset.demo, cv.dataset.nv === 'sobe' ? 'sobe' : +cv.dataset.nv);
  }

  // ---------- quadro
  function quadro(dt, g) {
    if (!ativo || !folha || fase === 'cobre') return; S.avancar(dt); T += dt; const calmo = Comum.calmo(), l = cfg.n * G.c; g.globalAlpha = 1; g.drawImage(folha, 0, 0, W, H); g.save(); g.beginPath(); g.rect(G.x, G.y, l, l); g.clip(); C.vivo(g, calmo ? 0 : T); g.restore(); if (sujo) pintarCamada(); g.drawImage(camada, 0, 0, W, H);
    if (fase === 'pos') { if (pega?.andou) arrasto(g); return; }
    if (fase === 'luta' && !ocupado) { g.strokeStyle = C.VERM; g.globalAlpha = 0.55 + 0.35 * Math.sin(T * 4); g.lineWidth = 3.5; g.strokeRect(G.x - 2, G.y - 2, l + 4, l + 4); g.globalAlpha = 1; }
    if (ultimo && ultimo.quem !== eu && !alvoMini) cantos(g, M, ultimo.x, ultimo.y, 0.9); if (alvoMini) cantos(g, M, alvoMini.x, alvoMini.y, 0.6 + 0.4 * Math.sin(T * 12));
    if (cfg.poder) { nev.forEach((_, i) => { nev[i] = Math.max(0, Math.min(1, nev[i] + (lados?.[i].nevoa ? dt * 1.5 : -dt * 1.2))); }); if (pega?.andou) arrasto(g); if (mira) A.mirar(g, mira); }
    if (mira) { const x = G.x + mira.x * G.c, y = G.y + mira.y * G.c; g.fillStyle = C.VERM; g.globalAlpha = 0.16; g.fillRect(G.x, y, l, G.c); g.fillRect(x, G.y, G.c, l); g.globalAlpha = 1; S.marca(g, mira.x, mira.y, C.VERM, 1, 0.3); const by = Math.max(G.y + 4, y - G.c - 34), bx = Math.max(G.x + 24, Math.min(G.x + l - 24, x + G.c / 2)); g.fillStyle = C.TINTA; g.beginPath(); g.roundRect(bx - 24, by, 48, 30, 6); g.fill(); g.fillStyle = '#fff6e6'; g.font = '800 20px Corpo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(coord(mira.x, mira.y), bx, by + 16); }
    if (!calmo && Math.random() < dt * 2.5) { const v = Object.keys(mares[1 - eu].tiros).filter((q) => mares[1 - eu].tiros[q] === 'acerto'), q = v[Math.floor(Math.random() * v.length)]; if (q) { const [x, y] = q.split(',').map(Number); S.sopro(x + 0.5, y + 0.3, { cor: 2, r: 0.06, vida: 1.3, a: 0.6, vx: 0.15, vy: -0.25, cresce: 0.1 }); } }
    S.efeitos(g); if (cfg.poder && fase !== 'cobre') A.sobre(g, dt, T);
  }
  function cantos(g, A, x, y, a) { const px = A.x + x * A.c, py = A.y + y * A.c, k = A.c; g.globalAlpha = Math.max(0, a); for (const [cor, w] of [['#f6f3e2', 5], [C.VERM, 2.6]]) { g.strokeStyle = cor; g.lineWidth = w; g.strokeRect(px - 1, py - 1, k + 2, k + 2); } g.globalAlpha = 1; }
  function arrasto(g) { const p = pega, b = p.b, s = solto(), o = fase === 'luta' ? A.lugar(b, s.x, s.y, b.h) : F.perto(mares[eu], b, s.x, s.y, b.h, 1.6); if (o) for (const [x, y] of F.casas(b, o.x, o.y)) { g.globalAlpha = 0.5; g.fillStyle = '#f6f3e2'; g.fillRect(G.x + x * G.c + 1, G.y + y * G.c + 1, G.c - 2, G.c - 2); g.globalAlpha = 1; } const x = p.X - p.ox * G.c, y = p.Y - (p.oy + p.alto) * G.c; Navio.desenhar(g, 'm-' + b.tipo, x + (b.h ? b.tam / 2 : 0.5) * G.c, y + (b.h ? 0.5 : b.tam / 2) * G.c, b.h ? 0 : Math.PI / 2, G.c * 1.06, { T, alfa: o ? 1 : 0.6 }); }

  // ---------- toque
  const casa = (v) => { const x = Math.floor((v.clientX - G.x) / G.c), y = Math.floor((v.clientY - G.y) / G.c); return x >= 0 && y >= 0 && x < cfg.n && y < cfg.n ? { x, y } : null; };
  function ligar(q) {
    h = q; A.ligar({ h, get cfg() { return cfg; }, get n() { return cfg.n; }, get W() { return W; }, get G() { return G; }, get M() { return M; }, get P() { return P; }, get fase() { return fase; }, get mares() { return mares; }, get lados() { return lados; }, get token() { return token; }, get pega() { return pega; }, get nevoa() { return nev; }, get ocupado() { return ocupado; }, set ocupado(v) { ocupado = v; }, set alvoMini(v) { alvoMini = v; }, set ultimo(v) { ultimo = v; },
      ver: (f) => { lados = f; mares = f.map((l) => l.mar); sujo = true; }, sujar: () => { sujo = true; }, medir: () => h.medir(), comecar, acabar, frase, coord, noG, meioCasa, anelAgua }); const cv = h.cena, solta = (v) => { if (v.pointerId !== dedo) return; dedo = null; mira = null; if (pega) largar(true); };
    cv.addEventListener('pointerdown', (v) => { if (!ativo || h.pausa || ocupado || dedo != null) return; if (fase === 'pos') { if (!pegar(v)) return; dedo = v.pointerId; try { cv.setPointerCapture(dedo); } catch { /* dedo já saiu */ } return; } if (fase !== 'luta') return; mira = casa(v); if (!mira) return; if (A.arma === 'manobra') { const b = A.pegavel(mira.x, mira.y), d = b && mares[0].barcos.find((q) => q.tipo === b.tipo); mira = null; if (!d) return; pega = { b: d, de: { x: d.x, y: d.y, h: d.h }, ox: (v.clientX - G.x) / G.c - d.x, oy: (v.clientY - G.y) / G.c - d.y, i: 0, x0: v.clientX, y0: v.clientY, X: v.clientX, Y: v.clientY, andou: false, alto: 0 }; } dedo = v.pointerId; try { cv.setPointerCapture(dedo); } catch { /* idem */ } h.toca('toque', { v: 0.7 }); });
    cv.addEventListener('pointermove', (v) => { if (!ativo || v.pointerId !== dedo) return; if (pega) { pega.X = v.clientX; pega.Y = v.clientY; if (!pega.andou && Math.hypot(pega.X - pega.x0, pega.Y - pega.y0) > 9) { pega.andou = true; sujo = true; } } else if (fase === 'luta') mira = casa(v); });
    cv.addEventListener('pointerup', (v) => { if (!ativo || v.pointerId !== dedo) return; dedo = null; if (pega) return largar(false); const m = mira; mira = null; if (m && fase === 'luta' && !ocupado && !h.pausa) (cfg.poder ? A.toque : meuTiro)(m.x, m.y); });
    cv.addEventListener('pointercancel', solta); cv.addEventListener('lostpointercapture', solta);
    $('#c-pe').addEventListener('click', (v) => { const b = v.target.closest('button'); if (!b || b.disabled || fase !== 'pos') return; if (b.dataset.c === 'sortear') { pega = dedo = null; F.sortear(mares[eu]); h.toca('papel'); mudou(); } else pronto(); });
    $('#c-menu').onclick = () => { if (!$('#tela').hidden) return; h.toca('toque'); if (pega) largar(true); mira = dedo = null; h.ajustes(true); };
    $('#c-placar').onclick = () => { if (fase === 'luta' && !ocupado && cfg.poder) A.painel(); else if (fase === 'luta' && !ocupado) h.explica('x_placar', P.x + P.w / 2, P.y + P.h * 0.4, true); };
  }
  function voltar() { if (fase === 'luta' && cfg.poder && !$('#tela').hidden) { $('#tela').hidden = true; return true; } if (A.arma && fase === 'luta') { A.desarmar(); return true; } if (fase === 'cobre' || fase === 'fim' && !$('#tela').hidden) { menu(); return true; } h.ajustes(true); return true; }
  return { get ativo() { return ativo; }, get lutando() { return ativo && (fase === 'luta' || fase === 'cobre'); }, get estado() { return { fase, cfg, mares, eu, vez, ocupado, G, M, B, P }; }, lugares, ligar, menu, medir, quadro, sair, clique, denovo, traduz, voltar, contexto, comecar, campanha };
})();
