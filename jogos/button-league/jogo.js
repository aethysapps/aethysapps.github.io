// The match on screen: view, input, turns, computer, penalties, narration.
const Jogo = (() => {
  'use strict';
  const R = Regras, D = Desenho, t = Comum.t, $ = (s) => document.querySelector(s), TAU = Math.PI * 2;
  const el = $('#jogo'), mesa = $('#mesa'), lente = $('#lente'), bChute = $('#bChute'), bCav = $('#bCav'), faixa = $('#faixa'), dica = $('#dica'), radioT = $('#radio span');
  const PASTA = 'arte/'; const img = {}; for (const n of ['mesa', 'madeira']) Comum.imagem(PASTA + n + '.webp').then((i) => { img[n] = i; fundo = null; acordar(); }).catch(() => {});
  let S = null, cfg = null, P = null, est = 'fora', g = null, W = 0, H = 0, k = 3, cx = 0, cy = 0, rot = 0, C = 1, SN = 0, fundo = null;
  let sel = -1, mira = null, ef = 0, cav = false, golpe = null, pens = null, troca = null, part = [], raf = 0, ante = 0, acum = 0, lento = 1, pausado = false, espera = [], rede = [0, 0], redeX = [50, 50], pulo = null, anelT = 0, stats = null, fant = null, viva = 0;
  const hum = (v) => cfg.humanos[v], cal = () => Comum.calmo();
  const pref = () => Object.assign({ mira: 'media', vibrar: true }, Comum.ls.ler('bl.pref', {}));
  const vib = (ms, f) => { if (pref().vibrar) Comum.vibrar(ms, f); };

  // ---- view
  const P2 = (x, y) => { const a = x - 50, b = y - 69; return [cx + k * (C * a - SN * b), cy + k * (SN * a + C * b)]; };
  const inv = (dx, dy) => [C * dx + SN * dy, -SN * dx + C * dy];
  const virado = () => !!(cfg && cfg.frente && est !== 'fora' && quemOlha() === 1);
  const quemOlha = () => (est === 'goleiro' ? 1 - S.vez : S.vez);
  function enquadrar() {
    if (!W || !S) return; const larga = W > H * 1.12, v = virado() ? 2 : 0; const q = (larga ? 1 : 0) + v; C = [1, 0, -1, 0][q]; SN = [0, 1, 0, -1][q]; rot = q * Math.PI / 2;
    const topo = $('#placar').offsetHeight + 4, barra = larga ? $('#radio').offsetHeight + 6 : $('#barra').offsetHeight + 4, lw = 100 + 2 * R.MX + 7, lh = 138 + 2 * R.MY + 7, hh = H - topo - barra, lat = larga ? Math.max(112, Math.min(170, W * 0.13)) : 0;
    k = larga ? Math.min((W - 2 * lat) / lh, hh / lw) : Math.min(W / lw, hh / lh); cx = W / 2; cy = topo + hh / 2; el.classList.toggle('larga', larga); fundo = null;
  }
  g = Comum.tela(mesa, (w, h) => { W = w; H = h; enquadrar(); acordar(); });
  const PX = () => mesa.width / W;

  // ---- the board, painted once
  function pintarFundo() {
    const px = PX(); fundo = D.novo(mesa.width, mesa.height); const b = fundo.getContext('2d'); b.scale(px, px);
    if (img.madeira) { const e = Math.max(W / img.madeira.width, H / img.madeira.height); b.save(); if (H > W) { b.translate(W / 2, H / 2); b.rotate(Math.PI / 2); const f = Math.max(H / img.madeira.width, W / img.madeira.height); b.drawImage(img.madeira, -img.madeira.width * f / 2, -img.madeira.height * f / 2, img.madeira.width * f, img.madeira.height * f); } else b.drawImage(img.madeira, (W - img.madeira.width * e) / 2, (H - img.madeira.height * e) / 2, img.madeira.width * e, img.madeira.height * e); b.restore(); } else { b.fillStyle = '#6b3f25'; b.fillRect(0, 0, W, H); }
    b.fillStyle = 'rgba(28,10,4,.34)'; b.fillRect(0, 0, W, H);
    const ex = (R.MX + 3.5) * k, ey = (R.MY + 3.5) * k, lw = 100 * k + 2 * ex, lh = 138 * k + 2 * ey, deit = SN !== 0, w = deit ? lh : lw, h = deit ? lw : lh, x0 = cx - w / 2, y0 = cy - h / 2, tr = 3 * k;
    for (let i = 0; i < 14; i++) { b.fillStyle = 'rgba(10,4,0,.05)'; b.fillRect(x0 + i * 1.6, y0 + i * 1.5, w, h); }
    // rail
    b.save(); b.beginPath(); b.roundRect(x0, y0, w, h, 4); b.clip(); if (img.madeira) { b.drawImage(img.madeira, x0, y0, w, h * 1.4); } b.fillStyle = 'rgba(214,138,62,.42)'; b.fillRect(x0, y0, w, h); b.restore();
    const lv = 'rgba(255,232,180,.55)', es = 'rgba(30,10,0,.55)'; b.fillStyle = lv; b.fillRect(x0, y0, w, 1.4); b.fillRect(x0, y0, 1.4, h); b.fillStyle = es; b.fillRect(x0, y0 + h - 1.6, w, 1.6); b.fillRect(x0 + w - 1.6, y0, 1.6, h);
    const ix = x0 + tr, iy = y0 + tr, iw = w - 2 * tr, ih = h - 2 * tr; b.save(); b.beginPath(); b.rect(ix, iy, iw, ih); b.clip();
    b.save(); b.translate(cx, cy); b.rotate(rot); const mw = lw - 2 * tr, mh = lh - 2 * tr; if (img.mesa) b.drawImage(img.mesa, -mw / 2, -mh / 2, mw, mh); else { b.fillStyle = '#4f7f4a'; b.fillRect(-mw / 2, -mh / 2, mw, mh); }
    b.scale(k, k); b.translate(-50, -69); for (let i = 0; i < 12; i += 2) { b.fillStyle = 'rgba(255,255,190,.05)'; b.fillRect(0, i * 11.5, 100, 11.5); } b.restore();
    b.drawImage(linhas(px), 0, 0, W, H);
    // rail shadow on the board (light from the upper left)
    let q = b.createLinearGradient(0, iy, 0, iy + 4 * k); q.addColorStop(0, 'rgba(8,14,4,.5)'); q.addColorStop(1, 'rgba(8,14,4,0)'); b.fillStyle = q; b.fillRect(ix, iy, iw, 4 * k); q = b.createLinearGradient(ix, 0, ix + 4 * k, 0); q.addColorStop(0, 'rgba(8,14,4,.5)'); q.addColorStop(1, 'rgba(8,14,4,0)'); b.fillStyle = q; b.fillRect(ix, iy, 4 * k, ih); b.restore();
    luz(b);
  }
  function linhas(px) { // worn white paint
    const c = D.novo(mesa.width, mesa.height), b = c.getContext('2d'); b.scale(px, px); b.translate(cx, cy); b.rotate(rot); b.scale(k, k); b.translate(-50, -69); b.strokeStyle = b.fillStyle = 'rgba(250,246,226,.86)'; b.lineWidth = 0.75;
    b.strokeRect(0, 0, 100, 138); b.beginPath(); b.moveTo(0, 69); b.lineTo(100, 69); b.stroke(); b.beginPath(); b.arc(50, 69, 14, 0, TAU); b.stroke(); b.beginPath(); b.arc(50, 69, 1.1, 0, TAU); b.fill();
    for (const s of [1, -1]) { b.save(); b.translate(0, s === 1 ? 0 : 138); b.scale(1, s); b.strokeRect(21, 0, 58, 25); b.strokeRect(31, 0, 38, 10); b.beginPath(); b.arc(50, 27, 0.9, 0, TAU); b.fill(); b.beginPath(); b.arc(50, 18, 12, 0.62, Math.PI - 0.62); b.stroke(); for (const x of [0, 100]) { b.beginPath(); b.arc(x, 0, 4, x ? Math.PI / 2 : 0, x ? Math.PI : Math.PI / 2); b.stroke(); } b.restore(); }
    b.globalCompositeOperation = 'destination-out'; const r = Comum.sorte(11); for (let i = 0; i < 900; i++) { b.globalAlpha = 0.25 + r() * 0.6; b.save(); b.translate(r() * 104 - 2, r() * 142 - 2); b.rotate(r() * 3); b.fillRect(0, 0, 0.3 + r() * 2.2, 0.08 + r() * 0.22); b.restore(); } return c;
  }
  function luz(b) { // late sun through a window, leaves in the way
    b.save(); b.globalCompositeOperation = 'multiply'; let q = b.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#fff3da'); q.addColorStop(0.55, '#ecd0a6'); q.addColorStop(1, '#a08a92'); b.fillStyle = q; b.fillRect(0, 0, W, H); b.restore();
    const m = D.novo(W / 6, H / 6), a = m.getContext('2d'); a.scale(1 / 6, 1 / 6); const u = Math.max(W, H); a.translate(W * 0.5, H * 0.46); a.rotate(-0.42); a.transform(1, 0, -0.32, 1, 0, 0); a.fillStyle = 'rgba(255,214,128,1)'; const jw = u * 0.23, jh = u * 0.19; for (let i = -1; i <= 1; i++) for (let j = -2; j <= 1; j++) a.fillRect(i * jw * 1.07 - jw / 2, j * jh * 1.08, jw, jh);
    a.globalCompositeOperation = 'destination-out'; const r = Comum.sorte(4); for (let i = 0; i < 64; i++) { const x = -u * 0.42 + r() * u * 0.5, y = -u * 0.42 + r() * u * 0.36 - x * 0.25; a.beginPath(); a.ellipse(x, y, u * 0.032, u * 0.012, r() * 3, 0, TAU); a.fill(); }
    b.save(); b.globalCompositeOperation = 'soft-light'; b.globalAlpha = 0.6; b.imageSmoothingQuality = 'high'; b.drawImage(m, 0, 0, W, H); b.globalCompositeOperation = 'screen'; b.globalAlpha = 0.1; b.drawImage(m, 0, 0, W, H); b.restore();
  }
  function golFrente(t0) { // net and goal frame of the goal attacked by t0
    const y = t0 === 0 ? 0 : 138, s = t0 === 0 ? -1 : 1, f = R.MY - 1.4, bal = rede[t0], bx = redeX[t0]; g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(k, k); g.translate(-50, -69);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(R.G0, Math.min(y, y + s * f), R.G1 - R.G0, f); g.strokeStyle = 'rgba(255,255,250,.6)'; g.lineWidth = 0.22; const pux = (x, v) => { const d = Math.max(0, 1 - Math.abs(x - bx) / 13); return y + s * (v * f + bal * d * v * 2.4); };
    g.beginPath(); for (let i = 0; i <= 12; i++) { const x = R.G0 + (R.G1 - R.G0) * i / 12; g.moveTo(x, y); g.lineTo(x + (x - 50) * -0.04, pux(x, 1)); } for (let j = 1; j <= 4; j++) for (let i = 0; i <= 16; i++) { const x = R.G0 + (R.G1 - R.G0) * i / 16; g[i ? 'lineTo' : 'moveTo'](x + (x - 50) * -0.04 * j / 4, pux(x, j / 4)); } g.stroke();
    g.restore(); const [ax, ay] = P2(R.G0, y), [qx, qy] = P2(R.G1, y); g.lineCap = 'round'; g.strokeStyle = 'rgba(12,16,4,.32)'; g.lineWidth = 1.7 * k; g.beginPath(); g.moveTo(ax + 1.6 * k, ay + 1.4 * k); g.lineTo(qx + 1.6 * k, qy + 1.4 * k); g.stroke();
    g.strokeStyle = '#cfc6b0'; g.lineWidth = 1.8 * k; g.beginPath(); g.moveTo(ax, ay); g.lineTo(qx, qy); g.stroke(); g.strokeStyle = '#fffdf3'; g.lineWidth = 1.1 * k; g.beginPath(); g.moveTo(ax - 0.25 * k, ay - 0.25 * k); g.lineTo(qx - 0.25 * k, qy - 0.25 * k); g.stroke();
  }

  // ---- drawing a frame
  const posDe = (o, i) => { if (!troca) return [o.x, o.y]; const a = troca.de[i], q = troca.q; return [a[0] + (o.x - a[0]) * q, a[1] + (o.y - a[1]) * q]; };
  function desenhar(agora) {
    if (!fundo) pintarFundo(); g.drawImage(fundo, 0, 0, W, H); if (!S) return; const esc = PX(), r = R.RB * k, meuT = est === 'mirar' ? S.vez : -1;
    const ps = S.d.map((o, i) => P2(...posDe(o, i))), alt = troca ? Math.sin(Math.PI * troca.q) * 0.12 : 0;
    if (meuT >= 0 && !mira) { const p = 0.5 + 0.5 * Math.sin(anelT * 3.4); for (let i = 1; i < S.d.length; i++) if (S.d[i].t === meuT) { g.strokeStyle = `rgba(255,252,235,${i === sel ? 0.95 : 0.22 + 0.3 * p})`; g.lineWidth = i === sel ? 2.4 : 1.6; D.circ(g, ps[i][0], ps[i][1], r + 3 + p * 1.5); g.stroke(); } }
    if (est === 'goleiro') { const y = S.vez === 0 ? 0 : 138, a = P2(R.G0 - 3.5, y), b = P2(R.G1 + 3.5, y + (S.vez === 0 ? 10.4 : -10.4)); g.fillStyle = `rgba(255,240,170,${0.16 + 0.1 * Math.sin(anelT * 4)})`; g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); }
    if (mira && mira.f > 0) desenharMira();
    const T = cfg.times;
    for (let i = 1; i < S.d.length; i++) { const o = S.d[i], s = D.botao(T[o.t], T[o.t].num[o.n], r * esc), c = s.sombra, l = 1 + alt * 3; g.drawImage(c, ps[i][0] - r * 1.6 + alt * r * 2, ps[i][1] - r * 1.6 + alt * r * 2, c.width / esc * l, c.height / esc * l); }
    for (let i = 1; i < S.d.length; i++) { const o = S.d[i], s = D.botao(T[o.t], T[o.t].num[o.n], r * esc); let e = 1 + alt, dy = 0; if (pulo && pulo.i === i) { const q = Math.abs(Math.sin(pulo.t * 7)) * Math.max(0, 1 - pulo.t / 1.6); e += q * 0.35; dy = -q * r * 0.5; } const m = s.m / esc * e; g.save(); g.translate(ps[i][0], ps[i][1] + dy); g.rotate(o.a); g.drawImage(s.base, -m, -m, 2 * m, 2 * m); g.restore(); g.drawImage(s.luz, ps[i][0] - m, ps[i][1] + dy - m, 2 * m, 2 * m); }
    for (let q = 0; q < 2; q++) { const a = S.gk[q], v = troca ? troca.gk[q] : null, x = v ? v.x + (a.x - v.x) * troca.q : a.x, y = v ? v.y + (a.y - v.y) * troca.q : a.y, [sx, sy] = P2(x, y), d = SN !== 0; D.goleiro(g, T[q], sx, sy, (d ? R.GH : R.GW) * k, (d ? R.GW : R.GH) * k, 5 * k, d); }
    const b = S.d[0]; if (b.z < 3) { D.bola(g, S.bola, ps[0][0], ps[0][1], R.RD * k, b.a, b.z, k * 0.8); golFrente(0); golFrente(1); } else { golFrente(0); golFrente(1); D.bola(g, S.bola, ps[0][0], ps[0][1], R.RD * k, b.a, b.z, k * 0.8); }
    if (meuT >= 0 && !mira && S.toques === 3) { const [x, y] = ps[0], p = (anelT * 0.8) % 1; if (anelT < 4) { g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; g.lineWidth = 2; D.circ(g, x, y, R.RD * k + 3 + p * 12); g.stroke(); } }
    if (golpe || (mira && mira.f > 0)) desenharPalheta();
    if (fant) desenharFantasma();
    for (const p of part) { g.globalAlpha = Math.min(1, p.v * 2); g.fillStyle = p.c; if (p.papel) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r, -p.r * 0.5 * Math.abs(Math.cos(p.a * 1.7)), p.r * 2, p.r * Math.abs(Math.cos(p.a * 1.7)) + 0.5); g.restore(); } else { D.circ(g, p.x, p.y, p.r * p.v * 2); g.fill(); } } g.globalAlpha = 1;
  }
  function desenharPalheta() { const j = golpe || mira, o = S.d[j.i], f = j.f, q = golpe ? golpe.q : 1, dist = R.RB + 1.1 + (1.5 + 9 * f) * q, lat = j.ef * R.RB * 0.72, ca = Math.cos(j.ang), sa = Math.sin(j.ang), [x, y] = P2(o.x - ca * dist - sa * lat * -1, o.y - sa * dist + ca * lat * -1); D.palheta(g, x, y, 3.5 * k); }
  function desenharMira() {
    const v = mira.prev; if (!v) return; const o = S.d[mira.i], [x0, y0] = P2(o.x, o.y), r = R.RB * k;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(10,20,6,.35)'; for (const s of [1, 0]) { if (!s) g.strokeStyle = v.falta ? 'rgba(255,120,95,.95)' : 'rgba(255,253,238,.95)'; g.lineWidth = s ? 4.4 : 2.4; g.setLineDash([1, 7]); g.beginPath(); v.cam.forEach(([x, y], i) => { const p = P2(x, y); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); } g.setLineDash([]);
    const u = v.cam[v.cam.length - 1], [ux, uy] = P2(u[0], u[1]); g.lineWidth = 2; g.strokeStyle = v.falta ? 'rgba(255,120,95,.95)' : 'rgba(255,253,238,.85)'; D.circ(g, ux, uy, r); g.stroke();
    if (v.falta) { const c = r * 0.36; g.lineWidth = 3.4; g.beginPath(); g.moveTo(ux - c, uy - c); g.lineTo(ux + c, uy + c); g.moveTo(ux + c, uy - c); g.lineTo(ux - c, uy + c); g.stroke(); }
    if (v.bola.length > 1) { g.strokeStyle = 'rgba(255,226,120,.98)'; g.lineWidth = 2.6; if (mira.cav) g.setLineDash([5, 6]); g.beginPath(); v.bola.forEach(([x, y], i) => { const p = P2(x, y); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); g.setLineDash([]); const e = P2(...v.bola[v.bola.length - 1]), a = P2(...v.bola[Math.max(0, v.bola.length - 3)]), an = Math.atan2(e[1] - a[1], e[0] - a[0]); g.beginPath(); g.moveTo(e[0] - Math.cos(an - 0.55) * 8, e[1] - Math.sin(an - 0.55) * 8); g.lineTo(e[0], e[1]); g.lineTo(e[0] - Math.cos(an + 0.55) * 8, e[1] - Math.sin(an + 0.55) * 8); g.stroke(); }
    // power: arc around the button
    g.strokeStyle = 'rgba(10,20,6,.4)'; g.lineWidth = 6; D.circ(g, x0, y0, r + 7); g.stroke(); const h = mira.f; g.strokeStyle = h > 0.8 ? '#ff7a4d' : h > 0.45 ? '#ffc93c' : '#fff6dc'; g.lineWidth = 4; g.beginPath(); g.arc(x0, y0, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * h); g.stroke();
  }
  function desenharFantasma() { // the first turn: a hand-drawn pull, repeated
    const q = (fant.t % 2.2) / 2.2, o = S.d[fant.i], b = S.d[0], a = Math.atan2(b.y - o.y, b.x - o.x), f = q < 0.6 ? Math.sin(q / 0.6 * Math.PI / 2) : q < 0.68 ? 1 - (q - 0.6) / 0.08 : 0, d = R.RB + 1 + 15 * f, [x, y] = P2(o.x - Math.cos(a) * d, o.y - Math.sin(a) * d), [x0, y0] = P2(o.x, o.y); if (q > 0.85) return;
    g.globalAlpha = q > 0.72 ? (0.85 - q) / 0.13 : 1; g.strokeStyle = 'rgba(255,253,238,.9)'; g.lineWidth = 2.5; g.setLineDash([2, 7]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,253,238,.35)'; D.circ(g, x, y, 17); g.fill(); g.lineWidth = 2.5; g.stroke(); g.globalAlpha = 1;
  }
  function pintarLente() {
    const w = lente.clientWidth; if (!w || !S) return; const e = Math.min(devicePixelRatio || 1, 2.5); if (lente.width !== Math.round(w * e)) { lente.width = lente.height = Math.round(w * e); } const c = lente.getContext('2d'); c.setTransform(e, 0, 0, e, 0, 0); c.clearRect(0, 0, w, w); const T = cfg.times[S.vez], q = S.d[sel] && S.d[sel].t === S.vez ? S.d[sel] : null, n = q ? T.num[q.n] : T.num[0], R0 = w * 0.36;
    D.porBotao(c, T, n, w / 2, w * 0.44, R0, 0, 1, true, e); const a = Math.PI / 2 - ef * 1.0; c.strokeStyle = 'rgba(255,253,238,.75)'; c.lineWidth = 2; c.setLineDash([1, 5]); c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, w * 0.44, R0 + 5, Math.PI / 2 - 1.05, Math.PI / 2 + 1.05); c.stroke(); c.setLineDash([]);
    D.palheta(c, w / 2 + Math.cos(a) * (R0 + 4), w * 0.44 + Math.sin(a) * (R0 + 4), w * 0.13);
    if (Math.abs(ef) > 0.05) { c.strokeStyle = '#ffe278'; c.lineWidth = 3; const s = ef > 0 ? -1 : 1, x = w / 2 + s * w * 0.05; c.beginPath(); c.moveTo(w / 2, w * 0.1); c.quadraticCurveTo(w / 2, -w * 0.0 + 4, w / 2 + s * w * 0.3 * Math.abs(ef), 5); c.stroke(); }
  }

  // ---- loop: runs only while something moves
  function acordar() { viva = 3; if (!raf && !pausado && S && est !== 'fora') { ante = performance.now(); raf = requestAnimationFrame(quadro); } }
  function depois(ms, f) { espera.push({ t: ms / 1000, f }); acordar(); }
  function quadro(ts) {
    raf = 0; if (pausado || !S || est === 'fora') return; const dt = Math.min(0.034, Math.max(0.001, (ts - ante) / 1000)); ante = ts; anelT += dt; let anda = espera.length > 0;
    for (const e of espera.splice(0)) { e.t -= dt; if (e.t <= 0) e.f(); else espera.push(e); }
    if (golpe) { anda = true; golpe.t += dt; if (golpe.t < golpe.arma) golpe.q = 1 - Math.pow(1 - golpe.t / golpe.arma, 3); else if (golpe.t < golpe.arma + golpe.para) golpe.q = 1; else { golpe.q = Math.max(0, 1 - (golpe.t - golpe.arma - golpe.para) / 0.055); if (golpe.q <= 0) { const j = golpe; golpe = null; bater(j); } } }
    if (est === 'rolando') {
      anda = true; const b = S.d[0], v = Math.hypot(b.vx, b.vy), perto = S.aviso && S.L && S.L.gol < 0 && !S.L.fora && v > 45 && Math.abs(b.y - R.golDe(S.L.t)) < 24 && (b.y - R.golDe(S.L.t)) * b.vy < 0; lento += ((perto && !cal() ? 0.38 : 1) - lento) * Math.min(1, dt * 16);
      acum += dt * lento; let vivo = true, soma = 0; while (acum >= R.DT && vivo) { acum -= R.DT; vivo = R.passo(S, evento); } for (const o of S.d) soma += o.vx || o.vy ? Math.hypot(o.vx, o.vy) * (o === S.d[0] ? 0.25 : 1) : 0; Som.deslizar(vivo ? soma : 0);
      if (!vivo) { est = 'parou'; Som.deslizar(0); lento = 1; acum = 0; fimDoLance(); }
    }
    if (pens) { anda = true; const t0 = performance.now(); let r; do r = pens.g.next(); while (!r.done && performance.now() - t0 < 7); if (r.done && !pens.pronto) pens.pronto = r; pens.t += dt; if (pens.pronto && pens.t >= pens.min) { const f = pens.f, v = pens.pronto.value; pens = null; f(v); } else if (pens && pens.pronto) pens.g = { next: () => pens.pronto }; }
    if (troca) { anda = true; troca.t += dt; const q = Math.max(0, Math.min(1, troca.t / troca.d)); troca.q = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; if (q >= 1) { const f = troca.f; troca = null; f && f(); } }
    for (let q = 0; q < 2; q++) if (rede[q] > 0.01) { anda = true; rede[q] *= Math.exp(-dt * 3.2); } if (pulo) { anda = true; pulo.t += dt; if (pulo.t > 1.6) pulo = null; } if (fant) { anda = true; fant.t += dt; }
    if (part.length) { anda = true; for (const p of part) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.papel) { p.vy += 190 * dt; p.vx *= 0.985; p.a += p.w * dt; } p.v -= dt * p.k; } part = part.filter((p) => p.v > 0); }
    if (est === 'mirar' || est === 'goleiro') anda = true;
    desenhar(ts); if (anda || --viva > 0) { if (!raf) raf = requestAnimationFrame(quadro); }
  }
  function evento(tipo, x, y, f) {
    const [sx, sy] = P2(x, y);
    if (tipo === 'botao') { Som.botao(f); if (f > 60) { faisca(sx, sy, f, '#fffbe8'); vib(8, 60); } } else if (tipo === 'bola') { Som.bola(f); if (f > 40) faisca(sx, sy, f * 0.6, '#fffbe8'); } else if (tipo === 'cima' || tipo === 'quica') Som.bola(f * 0.7); else if (tipo === 'madeira') Som.madeira(f);
    else if (tipo === 'goleiro') { Som.goleiro(f); vib(20, 140); faisca(sx, sy, f, '#ffe9b0'); } else if (tipo === 'trave') { Som.trave(f); vib(28, 180); faisca(sx, sy, 200, '#ffffff'); avisoGrande('f_trave', 0, 900); } else if (tipo === 'rede') { Som.rede(); const q = y < 60 ? 0 : 1; rede[q] = Math.min(1.6, 0.5 + f / 180); redeX[q] = x; vib(40, 200); }
  }
  function faisca(x, y, f, c) { if (cal()) return; const n = Math.min(9, 2 + f / 30); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 20 + Math.random() * f * 0.7; part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.8 + Math.random() * 1.3, v: 0.5, k: 1.7, c }); } }
  function confete(T) { if (cal()) return; const cs = [T.c1, T.c2, T.c3, '#efb32f', '#fffaf0']; for (let i = 0; i < 110; i++) part.push({ papel: 1, x: W * Math.random(), y: -20 - Math.random() * H * 0.35, vx: (Math.random() - 0.5) * 90, vy: 90 + Math.random() * 170, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, r: 3 + Math.random() * 3.6, v: 1.7 + Math.random(), k: 0.62, c: cs[i % 5] }); }

  // ---- words
  let ultRadio = '';
  function radio(c, v = {}) { const l = TEXTOS[Comum.idioma].N[c]; if (!l) return; let s = l[Math.floor(Math.random() * l.length)]; if (s === ultRadio && l.length > 1) s = l[(l.indexOf(s) + 1) % l.length]; ultRadio = s; radioT.textContent = s.replace(/\{(\w)\}/g, (_, q) => v[q] ?? ''); radioT.classList.remove('novo'); void radioT.offsetWidth; radioT.classList.add('novo'); }
  let viradoAntes = false, tFaixa = 0; function avisoGrande(c, cor = 0, ms = 1100) { faixa.textContent = t(c); faixa.className = 'vem c' + cor; clearTimeout(tFaixa); tFaixa = setTimeout(() => { faixa.className = ''; }, ms); }
  const vista = (c) => Comum.ls.ler('bl.dicas', {})[c]; const marcar = (c) => { const v = Comum.ls.ler('bl.dicas', {}); if (!v[c]) { v[c] = 1; Comum.ls.gravar('bl.dicas', v); } };
  function dizer(c, v) { dica.textContent = c ? t(c, v) : ''; dica.className = c ? 'vem' : ''; }
  const nomeT = (q) => cfg.times[q].nome, nomeB = (i) => { const o = S.d[i]; return o ? cfg.times[o.t].nomes[o.n] || '#' + cfg.times[o.t].num[o.n] : ''; };
  function painel() {
    const T = cfg.times, sig = el.querySelectorAll('.sig'), num = el.querySelectorAll('.num span'), mi = el.querySelectorAll('#placar .mini');
    for (let q = 0; q < 2; q++) { sig[q].textContent = T[q].sigla; const c = mi[q]; if (c.dataset.k !== T[q].nome + cfg.id) { c.dataset.k = T[q].nome + cfg.id; c.width = c.height = 96; const a = c.getContext('2d'); a.translate(48, 48); D.escudo(a, T[q].escudo, 42, T[q].nome); } const n = String(P ? P.g[q].reduce((a, b) => a + b, 0) : S.placar[q]); if (num[q].textContent !== n) { num[q].textContent = n; num[q].classList.remove('vira'); void num[q].offsetWidth; num[q].classList.add('vira'); } sig[q].parentNode.classList.toggle('vez', S.vez === q && est !== 'acabou'); }
    $('#min').textContent = cfg.modo === 'desafio' ? t('vezes', { n: cfg.desafio + 1 }) : P ? t('penal') : R.minuto(S) + "'"; el.classList.toggle('desafio', cfg.modo === 'desafio');
    $('#pips').classList.toggle('dir', S.vez === 1); $('#pips').hidden = !!P || cfg.modo === 'desafio'; [...$('#pips').children].forEach((u, i) => { u.className = i < S.toques ? 'on' : ''; });
    const meu = est === 'mirar', pode = meu && S.avisar && !S.aviso && R.podeAvisar(S); el.classList.toggle('minha', meu); el.classList.toggle('gol', est === 'goleiro');
    bChute.hidden = !(pode || est === 'goleiro'); bChute.firstElementChild.textContent = t(est === 'goleiro' ? 'pronto' : 'avisar'); bCav.setAttribute('aria-pressed', cav); if (!mira) bChute.classList.remove('pulsa'); const vi = virado(); el.classList.toggle('virada', vi); if (vi !== viradoAntes) { viradoAntes = vi; enquadrar(); acordar(); } pintarLente();
  }

  // ---- turns
  const guardar = () => { if (cfg.modo !== 'desafio') Comum.ls.gravar('bl.partida', { S, P, cfg, stats }); };
  function comecar(c, salvo) {
    cfg = c; cfg.id = Math.random(); S = salvo ? salvo.S : c.modo === 'desafio' ? Desafios.montar(c.desafio) : R.nova({ formacoes: c.times.map((x) => x.form), lances: c.lances, bola: c.bola, avisar: c.avisar, tabela: c.tabela, comeca: c.comeca || 0 }); P = salvo ? salvo.P : null; stats = salvo ? salvo.stats : { chutes: [0, 0], gols: [], tent: 1 };
    el.hidden = false; document.body.classList.add('jogando'); est = 'abre'; pausado = false; part = []; espera = []; golpe = pens = troca = mira = fant = pulo = null; ef = 0; cav = false; sel = -1; faixa.className = ''; dizer(); window.Casca?.telaAcesa?.(true);
    const r = mesa.getBoundingClientRect(); W = r.width || W; H = r.height || H; painel(); enquadrar(); if (c.modo !== 'desafio') radio('inicio', { a: nomeT(0), b: nomeT(1) }); else radioT.textContent = t('tentativas', { n: stats.tent });
    if (!salvo && c.modo !== 'desafio') { const alvo = S.d.map((o) => [o.x, o.y]); entrar(alvo); Som.apito(1); depois(900, vez); } else depois(200, P ? proximoPenal : vez); acordar();
  }
  function entrar(alvo) { troca = { t: 0, d: cal() ? 0.01 : 0.75, q: 0, de: S.d.map((o, i) => (i ? [o.x + (o.x - 50) * 0.5, o.t === 0 ? 170 : -32] : [alvo[0][0], alvo[0][1]])), gk: S.gk.map((o) => ({ ...o })) }; }
  /** plays f, sliding every piece from where it was to where the rules put it */
  function mover(de, gk, d, f) { let m = 0; S.d.forEach((o, i) => { m = Math.max(m, Math.abs(o.x - de[i][0]) + Math.abs(o.y - de[i][1])); }); S.gk.forEach((o, i) => { m = Math.max(m, Math.abs(o.x - gk[i].x) + Math.abs(o.y - gk[i].y)); }); if (m < 0.3 || cal()) { f(); return; } if (m > 12) Som.toque(); troca = { t: 0, d, q: 0, de, gk, f }; acordar(); }
  const foto = () => [S.d.map((o) => [o.x, o.y]), S.gk.map((o) => ({ ...o }))];
  function vez() {
    if (est === 'fora') return; const v = S.vez, h = hum(v); mira = null; ef = 0; cav = false; anelT = 0; fant = null;
    if (h) {
      est = 'mirar'; if (!(S.d[sel] && S.d[sel].t === v)) { let m = 1e9; for (let i = 1; i < S.d.length; i++) { const o = S.d[i], q = Math.hypot(o.x - S.d[0].x, o.y - S.d[0].y); if (o.t === v && q < m) { m = q; sel = i; } } }
      if (!vista('puxe')) { dizer('dica_puxe'); fant = { t: 0, i: sel }; } else if (S.aviso) dizer(vista('mire') || cfg.modo === 'desafio' ? null : 'dica_mire'); else if (S.avisar && R.podeAvisar(S) && !vista('chute')) { dizer('dica_chute'); bChute.classList.add('pulsa'); } else if (!vista('bola') && vista('puxe')) dizer('dica_bola'); else if (!vista('efeito') && Comum.ls.ler('bl.jogos', 0) >= 1) dizer('dica_efeito'); else if (!vista('cav') && Comum.ls.ler('bl.jogos', 0) >= 2) dizer('dica_cav'); else dizer();
      painel(); guardar();
    } else { est = 'pensar'; dizer(); painel(); guardar(); pensar(); }
    acordar();
  }
  function pensar() {
    const nv = cfg.nivel; pens = { t: 0, min: S.aviso ? 0.7 : 0.55, g: IA.pensar(S, nv), f: (j) => {
      if (j.avisar) { S.aviso = true; Som.apito(1); radio('avisa', { t: nomeT(S.vez) }); pedirGoleiro(); return; }
      sel = j.i; est = 'golpe'; golpe = { ...j, t: 0, arma: 0.32, para: 0.14, q: 0 };
    } }; acordar();
  }
  /** the side that defends places its keeper */
  function pedirGoleiro() {
    const d = 1 - S.vez; if (hum(d)) { est = 'goleiro'; dizer(cfg.humanos[S.vez] ? 'dica_gol2' : 'dica_gol', { t: nomeT(d) }); painel(); acordar(); return; }
    est = 'pensar'; painel(); pens = { t: 0, min: 0.45, g: IA.goleiroBom(S, d, P ? Math.min(cfg.nivel, 2) : cfg.nivel), f: (p) => { const f = foto(); if (P) p.x += (Math.random() - 0.5) * 7; R.porGoleiro(S, d, p.x, p.y); R.separar(S); mover(...f, 0.32, vez); } }; acordar();
  }
  bChute.addEventListener('click', () => {
    if (est === 'goleiro') { Som.toque(); marcar('gol'); const f = foto(); R.separar(S); est = 'pensar'; dizer(); painel(); mover(...f, 0.2, vez); return; }
    if (est !== 'mirar' || S.aviso || !R.podeAvisar(S)) return; S.aviso = true; marcar('chute'); Som.apito(1); vib(20, 120); radio('avisa', { t: nomeT(S.vez) }); dizer(); pedirGoleiro();
  });
  bCav.addEventListener('click', () => { if (est === 'mirar') { trocarCav(); } });
  function trocarCav() { cav = !cav; marcar('cav'); Som.toque(); vib(10, 80); if (cav) ef = 0; painel(); acordar(); }

  // ---- input
  let ap = null, tap = { t: 0, i: -1 };
  function local(e) { const r = mesa.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top; if (virado()) { x = r.width - x; y = r.height - y; } return [x, y]; }
  mesa.addEventListener('pointerdown', (e) => {
    if (pausado || ap || !S) return; const [x, y] = local(e);
    if (est === 'goleiro') { ap = { id: e.pointerId, gk: true }; mesa.setPointerCapture(e.pointerId); arrastarGk(x, y); return; }
    if (est !== 'mirar') return; let q = -1, m = Math.max(R.RB * k * 1.7, 27); for (let i = 1; i < S.d.length; i++) { const o = S.d[i]; if (o.t !== S.vez) continue; const p = P2(o.x, o.y), d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; q = i; } }
    if (q > 0) { if (q !== sel) { sel = q; Som.toque(); vib(6, 50); } } else if (sel < 1 || S.d[sel].t !== S.vez) return;
    ap = { id: e.pointerId, x, y, emBotao: q > 0, t: performance.now(), h: [], mexeu: false }; mesa.setPointerCapture(e.pointerId); painel(); acordar();
  });
  const LIMIAR = 11, alcance = () => Math.min(150, Math.max(92, Math.min(W, H) * 0.36));
  function calcular(x, y) { const dx = ap.x - x, dy = ap.y - y, l = Math.hypot(dx, dy); if (l < LIMIAR) return { f: 0 }; const [a, b] = inv(dx, dy); return { i: sel, ang: Math.atan2(b, a), f: R.lim((l - LIMIAR) / alcance(), 0.02, 1), ef, cav }; }
  mesa.addEventListener('pointermove', (e) => {
    if (!ap || e.pointerId !== ap.id || pausado) return; const [x, y] = local(e); if (ap.gk) { arrastarGk(x, y); return; } const ag = performance.now(); ap.h.push([ag, x, y]); if (ap.h.length > 14) ap.h.shift(); const j = calcular(x, y); if (j.f > 0) { ap.mexeu = true; if (fant) fant = null; const deg = Math.floor(j.f * 12); if (deg !== ap.deg) { ap.deg = deg; Som.puxar(j.f); vib(3, 30 + deg * 8); } } mira = j.f > 0 ? j : null; if (mira) prever(); acordar();
  });
  function soltar(e) {
    if (!ap || e.pointerId !== ap.id) return; const a = ap; ap = null; if (a.gk) return; if (est !== 'mirar') { mira = null; return; }
    if (!a.mexeu) { const n = performance.now(); if (a.emBotao && tap.i === sel && n - tap.t < 340) { tap.i = -1; trocarCav(); } else tap = { t: n, i: a.emBotao ? sel : -1 }; mira = null; acordar(); return; }
    // a finger rolls as it leaves the glass: use where it was a moment earlier
    let j = mira; if (j) { const n = performance.now(), u = a.h[a.h.length - 1], q = [...a.h].reverse().find((p) => n - p[0] > 40) || u; if (u && Math.hypot(u[1] - q[1], u[2] - q[2]) < 9) { ap = a; const z = calcular(q[1], q[2]); ap = null; if (z.f > 0) j = z; } }
    mira = null; if (!j || e.type === 'pointercancel') { acordar(); return; } if (S.toques === 3 || vista('puxe')) { if (vista('puxe')) marcar('bola'); marcar('puxe'); } if (S.aviso) marcar('mire'); if (Math.abs(j.ef) > 0.1) marcar('efeito'); dizer(); est = 'golpe'; golpe = { ...j, t: 0, arma: 0, para: 0, q: 1 }; painel(); acordar();
  }
  mesa.addEventListener('pointerup', soltar); mesa.addEventListener('pointercancel', soltar);
  function arrastarGk(x, y) { const [a, b] = inv((x - cx) / k, (y - cy) / k), d = 1 - S.vez, g0 = S.gk[d].x; R.porGoleiro(S, d, a + 50, b + 69); if (Math.abs(g0 - S.gk[d].x) > 0.4) Som.puxar(0.2); acordar(); }
  function efLente(e) { if (est !== 'mirar') return; const r = lente.getBoundingClientRect(); let u = (e.clientX - r.left) / r.width * 2 - 1; if (virado()) u = -u; u *= 1.35; ef = Math.abs(u) < 0.18 ? 0 : R.lim(u, -1, 1); if (ef && cav) cav = false; if (ef) marcar('efeito'); painel(); acordar(); }
  lente.addEventListener('pointerdown', (e) => { lente.setPointerCapture(e.pointerId); Som.toque(); efLente(e); }); lente.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') efLente(e); });
  /** plays the flick on a copy, but only shows the run up to the first touch and a stub of the ball */
  function prever() {
    const Z = R.copiar(S), cam = [], bola = [], L = { curta: 11, media: 24, longa: 46 }[pref().mira] || 24; let hit = null, n = 0, vivo = true, corre = 0; const o = Z.d[mira.i]; R.aplicar(Z, mira); cam.push([o.x, o.y]);
    const ev = (tp) => { if (!hit && (tp === 'botao' || tp === 'bola' || tp === 'goleiro')) hit = tp; };
    while (vivo && !hit && n < 900) { vivo = R.passo(Z, ev); if (++n % 4 === 0) cam.push([o.x, o.y]); } cam.push([o.x, o.y]);
    let boca = false; if (hit === 'bola' && Z.L.ult === mira.i) { const b = Z.d[0]; let px = b.x, py = b.y; bola.push([px, py]); const gy = R.golDe(S.vez), v = Math.hypot(b.vx, b.vy) || 1, lg = b.vy ? (gy - b.y) / b.vy : -1; boca = lg > 0 && v > 60 && Math.abs(b.x + b.vx * lg - 50) < 16.5; const max = L * Math.min(1, 0.35 + v / 200); while (corre < max && n++ < 1800 && (b.vx || b.vy)) { R.passo(Z); const d = Math.hypot(b.x - px, b.y - py); if (d > 1.2) { corre += d; px = b.x; py = b.y; bola.push([px, py]); } } }
    mira.prev = { cam, bola, falta: hit === 'botao' && !!Z.L.falta }; const pede = boca && S.avisar && !S.aviso && R.podeAvisar(S); bChute.classList.toggle('pulsa', pede); if (pede && !dica.textContent) dizer('dica_chute');
  }
  function bater(j) { Som.palheta(j.f); vib(12 + j.f * 16, 80 + j.f * 120); stats.chutes[S.vez] += S.aviso ? 1 : 0; R.aplicar(S, j); est = 'rolando'; acum = 0; }

  // ---- after everything stops
  function fimDoLance() {
    if (cfg.modo === 'desafio') return fimDesafio(); if (P) return fimPenal();
    const de0 = S.d.map((o) => [o.x, o.y]), gk0 = S.gk.map((o) => ({ ...o })), ladoDe = S.L.t, ang = S.d.map((o) => o.a), foi = S.aviso, r = R.resolver(S); S.d.forEach((o, i) => { o.a = ang[i]; }); const v = { t: nomeT(r.t), q: r.quem > 0 ? nomeB(r.quem) : '', a: nomeT(0), b: nomeT(1), x: S.placar[0], y: S.placar[1] };
    const adiante = () => { troca = null; mover(de0, gk0, r.tipo === 'cortou' || r.tipo === 'toque' ? 0.25 : 0.55, () => { if (r.apito) return acabou(); if (r.intervalo) { avisoGrande('f_intervalo', 0, 1500); radio('intervalo'); Som.apito(2); depois(1300, vez); return; } vez(); }); };
    const parada = (ms) => { est = 'pausa'; troca = { t: -1e9, d: 1, q: 0, de: de0, gk: gk0 }; painel(); depois(cal() ? ms * 0.7 : ms, adiante); }; // pieces wait where they stopped
    if (r.tipo === 'gol') {
      const q = r.t, bom = hum(q); stats.gols.push({ t: q, n: r.quem > 0 ? S.d[r.quem].n : -1, m: R.minuto(S), contra: r.quem < 0 }); est = 'pausa'; if (r.quem > 0) pulo = { i: r.quem, t: 0 }; avisoGrande(r.quem < 0 ? 'f_golcontra' : 'f_gol', q === 0 ? 1 : 2, 1900); radio(r.quem < 0 ? 'golcontra' : r.cav ? 'golcav' : 'gol', v); if (bom) { Som.gol(); confete(cfg.times[q]); vib(120, 220); } else { Som.sofreu(); vib(60, 120); } parada(2100); return;
    }
    const F = { falta: ['f_falta', 900], penalti: ['f_penalti', 1200], lateral: ['f_lateral', 750], escanteio: ['f_escanteio', 850], meta: ['f_meta', 750], defesa: ['f_defesa', 950], naovale: ['f_naovale', 1300] }[r.tipo]; if (['falta', 'penalti', 'naovale'].includes(r.tipo)) Som.apito(1); if (r.tipo === 'defesa' && foi) Som.torcida(0.6, 1); if (r.tipo === 'meta' && foi) Som.lamento();
    radio(r.trave && r.tipo !== 'defesa' ? 'trave' : r.tipo === 'meta' && foi ? 'metaChute' : r.tipo, v); if (!r.apito && S.tempo === 2 && S.lances === S.limite - 1) radio('ultimo');
    if (r.tipo === 'penalti' && !r.apito && !r.intervalo) { avisoGrande('f_penalti', 0, 1200); est = 'pausa'; troca = { t: -1e9, d: 1, q: 0, de: de0, gk: gk0 }; painel(); depois(1000, () => { troca = null; mover(de0, gk0, 0.55, pedirGoleiro); }); return; }
    if (F) { avisoGrande(F[0], 0, F[1]); parada(F[1]); } else if (r.t !== ladoDe) parada(420); else { est = 'pausa'; adiante(); }
  }
  function acabou() {
    if (cfg.penaltis && S.placar[0] === S.placar[1]) { P = { g: [[], []], vez: 0 }; Som.apito(2); avisoGrande('penal', 0, 1500); radio('pen', { t: nomeT(0) }); depois(1200, proximoPenal); return; }
    Som.apito(3); avisoGrande('f_fim', 0, 1700); radio('fim', { a: nomeT(0), b: nomeT(1), x: S.placar[0], y: S.placar[1] }); est = 'acabou'; painel(); terminar(1700);
  }
  function terminar(ms) { Comum.ls.gravar('bl.partida', null); Comum.ls.gravar('bl.jogos', Comum.ls.ler('bl.jogos', 0) + 1); const r = { cfg, placar: [...S.placar], pen: P ? P.g.map((a) => a.reduce((x, y) => x + y, 0)) : null, stats }; depois(ms, () => { sair(); Telas.fimDeJogo(r); }); }
  function proximoPenal() { S.vez = P.vez; const f = foto(); R.armarPenalti(S, P.vez, true, [5, 6, 4, 3, 2, 1, 0][P.g[P.vez].length % 7]); sel = -1; est = 'pausa'; painel(); radio('pen', { t: nomeT(P.vez) }); mover(...f, 0.5, pedirGoleiro); }
  function fimPenal() {
    const v = S.vez, ok = S.L.gol === v && !S.L.falta, de = S.d.map((o) => [o.x, o.y]); R.parar(S); S.L = null; P.g[v].push(ok ? 1 : 0); avisoGrande(ok ? 'f_gol' : 'f_errou', v === 0 ? 1 : 2, 1300); radio(ok ? 'penGol' : 'penErro', { t: nomeT(v) }); if (ok) { if (hum(v)) Som.gol(); else Som.sofreu(); } else if (hum(1 - v)) Som.torcida(0.8, 1.3); else Som.lamento(); est = 'pausa'; painel();
    const q = R.vencedorPenaltis(P); P.vez = 1 - v; guardar(); if (q >= 0) { est = 'acabou'; Som.apito(3); terminar(1800); } else depois(1500, proximoPenal);
  }
  function fimDesafio() {
    const ok = Desafios.valeu(S); est = 'pausa'; if (ok) { avisoGrande('f_passou', 1, 1500); Som.gol(); confete(cfg.times[0]); const f = Comum.ls.ler('bl.desafios', {}); if (!f[cfg.desafio] || f[cfg.desafio] > stats.tent) f[cfg.desafio] = stats.tent; Comum.ls.gravar('bl.desafios', f); depois(1700, () => { if (cfg.desafio + 1 < Desafios.LISTA.length) comecar({ ...cfg, desafio: cfg.desafio + 1 }); else { sair(); Telas.ir('desafios'); } }); }
    else { const falta = S.L.falta; if (!falta) Som.lamento(); avisoGrande(falta ? 'f_falta' : S.L.trave ? 'f_trave' : 'f_quase', 0, 800); const f = foto(); depois(750, () => { stats.tent++; S = Desafios.montar(cfg.desafio); radioT.textContent = t('tentativas', { n: stats.tent }); mover(...f, 0.4, vez); }); }
  }

  // ---- pause, leave
  function sair() { est = 'fora'; cancelAnimationFrame(raf); raf = 0; espera = []; pens = golpe = troca = null; Som.deslizar(0); el.hidden = true; document.body.classList.remove('jogando'); window.Casca?.telaAcesa?.(false); }
  function pausar(v) { if (est === 'fora') return; pausado = v; if (v) { cancelAnimationFrame(raf); raf = 0; ap = null; mira = null; Som.deslizar(0); } else acordar(); }
  $('#bPausa').addEventListener('click', () => { Som.toque(); Telas.pausa(); });
  addEventListener('resize', () => { if (est !== 'fora') { requestAnimationFrame(() => { enquadrar(); painel(); acordar(); }); } });
  return { comecar, sair, pausar, painel: () => { if (est !== 'fora') { painel(); } }, get ativo() { return est !== 'fora'; }, get cfg() { return cfg; }, _: { get S() { return S; }, get est() { return est; }, get P() { return P; }, tela: (x, y) => P2(x, y), get k() { return k; }, alcance, LIMIAR, acelerar: (nv) => { cfg.humanos = [false, false]; cfg.nivel = nv ?? cfg.nivel; vez(); } } };
})();
