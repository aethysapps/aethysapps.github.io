// O caderno: folha, câmera, traços riscados um a um, caneta do rival, virar a página. Cada jogo entrega uma "cena".
const Caderno = (() => {
  'use strict';
  const canvas = document.querySelector('#c'), calmo = Comum.calmo();
  let areaNova = null, W = 0, H = 0, DPR = 1, g = null, quadro = 0, parado = false, ultimo = 0, aoMedir = null;
  const P = { x: 0, y: 0, w: 0, h: 0, larga: false, deitado: false }, A = { x: 0, y: 0, w: 1, h: 1 };
  const cam = { x: 0, y: 0, s: 20, ax: 0, ay: 0, as: 20 };
  let cena = null, camada = null, camS = 1, tracos = [], fila = [], vira = null, efeitos = [], decor = null, ja = false, chiado = null, chiando = 0, fimDoRisco;
  const FOLGA = 4, pen = { x: 0, y: 0, alt: 1, vis: 0, cor: '#cf3b30', pensa: false, ax: 0, ay: 0 };
  const pedir = () => { if (!quadro && !parado && g) quadro = requestAnimationFrame(passo); };

  // ---- som: a gravação do lápis fica em laço e o volume acompanha o risco
  const riscoCurto = (v = 0.5, tom = 1) => ja || Amostras.tocar(tom > 1.15 ? 'caneta' : 'risco', { v, tom, var: 0.1 });
  function chiar(forca, tom = 1) {
    if (Comum.mudo || ja) return; chiado ||= Amostras.laco('hachura', { v: 0 });
    clearTimeout(fimDoRisco); if (forca > 0) { fimDoRisco = setTimeout(() => chiar(0), 145); chiado.volume(forca * 0.55, 0.05); chiado.tom(tom); chiando = performance.now(); } else if (chiando) { chiado.volume(0, 0.12); chiando = 0; }
  }

  // ---- medidas
  function medir(w, h) {
    W = w; H = h; DPR = canvas.width / w; P.deitado = w > h && h < 500; P.larga = !P.deitado && w > h * 0.86 && w > 560;
    if (P.larga) { P.h = Math.min(h - 36, 940); P.w = Math.min(w - 60, Math.round(P.h * 0.74)); P.x = Math.round((w - P.w) / 2); P.y = Math.round((h - P.h) / 2) + 4; } else Object.assign(P, { x: 0, y: 0, w, h });
    const f = document.querySelector('#folha').style; f.left = P.x + 'px'; f.top = P.y + 'px'; f.width = P.w + 'px'; f.height = P.h + 'px'; document.body.classList.toggle('deitado', P.deitado); document.body.classList.toggle('larga', P.larga);
    vira = null; puxa = null; if (cena) { enquadrar(true); assar(); redecorar(); } aoMedir?.(); pedir();
  }
  let baixo = 118; // altura do rodapé: menor durante a partida, maior quando há botões
  function rodape(v) { if (v === baixo) return; baixo = v; document.querySelector('#rodape').style.height = P.deitado ? '' : v + 'px'; enquadrar(); }
  function area() {
    if (P.deitado) Object.assign(A, { x: 214, y: 26, w: W - 222, h: H - 32 });
    else Object.assign(A, { x: P.x + 8, y: P.y + 84, w: P.w - 16, h: P.h - 84 - baixo });
    const q = (cena ? cena.area : areaNova)?.(P); if (q) return Object.assign(A, q);
    if (cena?.cheia) Object.assign(A, { x: P.x, y: P.y + 24, w: P.w, h: P.h - 24 });
    return A;
  }
  function enquadrar(ja) {
    if (!cena) return; const a = area(), t = cena.foco?.(a);
    let s = Math.min(a.w / cena.w, a.h / cena.h, cena.smax || 34), x = cena.w / 2, y = cena.h / 2;
    if (t) { s = t.s; x = t.x; y = t.y; }
    cam.as = s; cam.ax = x; cam.ay = y; if (ja || calmo) { cam.x = x; cam.y = y; cam.s = s; } pedir();
  }
  /** px por quadradinho que uma folha w x h terá (para o traço ter a mesma grossura em todas) */
  const escala = (w, h, smax = 34) => { const c = cena; cena = null; const a = area(), s = Math.min(a.w / w, a.h / h, smax); cena = c; return s; };
  const px = (x, y) => [A.x + A.w / 2 + (x - cam.x) * cam.s, A.y + A.h / 2 + (y - cam.y) * cam.s];
  const mundo = (x, y) => [(x - A.x - A.w / 2) / cam.s + cam.x, (y - A.y - A.h / 2) / cam.s + cam.y];

  // ---- traços
  function assar() {
    camS = Math.max(4, Math.min(cam.as, 40) * Math.min(DPR, 2)); camada = Lapis.tela((cena.w + FOLGA * 2) * camS, (cena.h + FOLGA * 2) * camS); cena.fundoTela = cena.fundo ? cena.fundo(camS) : null;
    for (const o of tracos) gravar(o);
  }
  function gravar(o) { const c = camada.getContext('2d'); c.setTransform(camS, 0, 0, camS, FOLGA * camS, FOLGA * camS); Lapis.item(c, o, camS); }
  /** risca uma lista de itens em sequência; o som e a caneta do rival acompanham */
  function riscar(itens, { quem = 0, vel = 1, mudo = false, aoFim } = {}) { if (ja) { jaRiscado(itens); aoFim?.(); return; } fila.push({ itens: itens.flat(9), i: 0, t: 0, quem, vel, mudo, aoFim }); pedir(); }
  const jaRiscado = (itens) => { for (const o of itens.flat(9)) { tracos.push(o); if (camada) gravar(o); } pedir(); };
  function apagar(teste) { tracos = tracos.filter((o) => !teste(o)); assar(); pedir(); }
  /** o que ainda estava sendo riscado por você ou pela folha aparece pronto: o dedo nunca espera o desenho */
  function terminar() { let n = 0; while (fila[0] && !fila[0].quem && n++ < 20) { const f = fila.shift(); jaRiscado(f.itens.slice(f.i)); f.aoFim?.(); } }
  const comp = (v) => { let L = 0; for (let i = 1; i < v.length; i++) L += Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]); return L; };
  function riscando(dt) {
    let f = fila[0], tinta = 0; pen.alvo = null;
    while (f) {
      if (f.i >= f.itens.length) { fila.shift(); const q = f; f = fila[0]; q.aoFim?.(); f = fila[0]; continue; }
      const o = f.itens[f.i];
      if (!f.d) { const L = o.v ? comp(o.v) * cam.as : 0; f.L = L; f.d = calmo ? 0.001 : (o.k === 'texto' ? 0.12 : o.v ? Math.min(0.75, 0.05 + L / 1500) : 0.03) / f.vel; f.t = 0; if (!f.mudo && L && L < 70 && f.vel < 4) riscoCurto(o.k === 'caneta' ? 0.4 : 0.5, o.k === 'caneta' ? 1.2 : 1); }
      if (f.quem && pen.vis < 0.9 && !calmo) { pen.alvo = o.v ? o.v[0] : [o.x, o.y]; pen.alt = 1; if (Math.hypot(pen.x - pen.alvo[0], pen.y - pen.alvo[1]) > 1.2 || pen.vis < 0.75) break; }
      f.t += dt; const u = Math.min(1, f.t / f.d);
      if (f.quem) { const v = o.v; pen.alvo = v ? v[Math.min(v.length - 1, Math.round(u * (v.length - 1)))] : [o.x, o.y]; pen.escreve = true; }
      if (u < 1) { if (f.L >= 70 && !f.mudo) tinta = Math.min(1, 0.35 + f.L / f.d / 2600); f.u = u; break; }
      dt = f.t - f.d; tracos.push(o); gravar(o); f.i++; f.d = 0;
    }
    if (tinta) chiar(tinta, fila[0]?.itens[fila[0].i]?.k === 'caneta' ? 1.25 : 1); 
  }

  // ---- cenas e folha virando
  const foto = () => { const c = Lapis.tela(P.w * DPR, P.h * DPR); c.getContext('2d').drawImage(canvas, -P.x * DPR, -P.y * DPR); return c; };
  function mostrar(nova, { virar = true } = {}) {
    if (virar && g && canvas.width && cena && !calmo) { vira = { c: foto(), u: 0, alvo: 1 }; Amostras.tocar('folha', { v: 0.6 }); Comum.vibrar(14, 50); }
    cena?.sair?.(); cena = nova; tracos = []; fila = []; efeitos = []; pen.vis = 0; pen.pensa = false; pen.escreve = false; enquadrar(true); assar(); redecorar(); pedir();
  }
  /** desenho fixo da página (título, números, cantos), em unidades de 1/18 da largura */
  function redecorar() {
    decor = null; if (!cena?.decor || !P.w) return; const U = P.w / (P.deitado ? 38 : 18), S = U * DPR; decor = Lapis.tela(P.w * DPR, P.h * DPR); const x = decor.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); cena.decor(x, S, P.h / U); pedir();
  }
  /** faz tudo o que for riscado dentro de f aparecer pronto, sem animação nem som */
  function pronto(f) { const v = ja; ja = true; try { f(); } finally { ja = v; } }

  // ---- folhear: a folha vira presa na espiral e acompanha o dedo. livro = { tem(d), abrir(d) } troca a cena sem animar
  let livro = null, puxa = null;
  function comecarFolha(d) {
    if (vira || !livro?.tem(d)) return false; if (d > 0) { const c = foto(); livro.abrir(1, true); vira = { c, u: 0, alvo: 1, d }; }
    else { livro.abrir(-1, true); cancelAnimationFrame(quadro); quadro = 0; passo(performance.now()); const c = foto(); livro.abrir(1, true); vira = { c, u: 1, alvo: 0, d, volta: true }; }
    return true;
  }
  function folhear(d) { if (vira || !livro?.tem(d)) return false; if (calmo) { livro.abrir(d); return true; } if (!comecarFolha(d)) return false; Amostras.tocar('folha', { v: 0.6 }); Comum.vibrar(14, 50); pedir(); return true; }
  function fimDaFolha() { const f = vira; vira = null; if (f.d === undefined) return; if (f.d > 0) f.u >= 1 ? livro.abrir(0) : livro.abrir(-1); else f.u <= 0 ? livro.abrir(-1) : livro.abrir(0); }
  function desenharVirada(dt) {
    if (!vira.preso) { const s = Math.sign(vira.alvo - vira.u); vira.u += s * dt / 0.58; if (s >= 0 ? vira.u >= vira.alvo : vira.u <= vira.alvo) vira.u = vira.alvo; }
    const u = vira.u, e = vira.preso ? u : u * u * (3 - 2 * u), N = 26, h = P.h / N, k = DPR;
    g.setTransform(k, 0, 0, k, 0, 0); let y = P.y + 10, z = 0;
    g.fillStyle = `rgba(40,30,20,${0.28 * (1 - e)})`; g.fillRect(P.x, P.y, P.w, P.h);
    for (let i = 0; i < N; i++) {
      const a = Math.min(Math.PI * 1.05, e * Math.PI * (0.55 + 0.75 * i / N)), dy = Math.cos(a) * h; z += Math.sin(a) * h; const esc = 1 + z / P.h * 0.13, w = P.w * esc, x = P.x + (P.w - w) / 2, topo = Math.min(y, y + dy), alt = Math.abs(dy) + 0.8;
      if (dy > 0) { g.drawImage(vira.c, 0, i * h * k, vira.c.width, h * k, x, topo, w, alt); g.fillStyle = `rgba(35,35,60,${0.3 * Math.sin(a)})`; }
      else { g.fillStyle = '#eceee9'; g.fillRect(x, topo, w, alt); g.fillStyle = `rgba(35,35,60,${0.26 * Math.sin(a)})`; }
      g.fillRect(x, topo, w, alt); y += dy;
    }
    if (!vira.preso && u === vira.alvo) fimDaFolha();
  }

  // ---- efeitos: pedacinhos de papel do furador, com arrasto e tombo
  function confete(n = 60, cores = ['#fdfdfa', '#ffd84a', '#1f4fa8', '#cf3b30', '#1f8a5b']) { if (calmo) return; for (let i = 0; i < n; i++) efeitos.push({ x: P.x + Math.random() * P.w, y: P.y - 10 - Math.random() * 160, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120, a: Math.random() * 7, w: (Math.random() - 0.5) * 9, r: 2.6 + Math.random() * 2.2, cor: cores[i % cores.length], vida: 4 }); pedir(); }
  function lascas(x, y, cor, n = 12) { if (calmo || ja) return; const [a, b] = px(x, y); for (let i = 0; i < n; i++) { const d = Math.random() * 7, v = 60 + Math.random() * 190; efeitos.push({ x: a, y: b, vx: Math.cos(d) * v, vy: Math.sin(d) * v, a: d, w: (Math.random() - 0.5) * 20, r: 1.3 + Math.random() * 1.6, cor: i % 3 ? '#34363f' : cor, vida: 0.7, lasca: true }); } pedir(); }
  let resto = 0;
  function mexerEfeitos(dt) {
    resto = Math.min(resto + dt, 0.1); const h = 1 / 120;
    while (resto >= h) { resto -= h; for (const f of efeitos) { const arr = f.lasca ? 5 : 2.4; f.vy += (f.lasca ? 0 : 260) * h; f.vx -= f.vx * arr * h; f.vy -= f.vy * arr * h; if (!f.lasca) f.vx += Math.sin(f.a) * 90 * h; f.a += f.w * h; f.x += f.vx * h; f.y += f.vy * h; f.vida -= h; } }
    efeitos = efeitos.filter((f) => f.vida > 0 && f.y < P.y + P.h + 20);
    for (const f of efeitos) { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = Math.min(1, f.vida * 3); g.fillStyle = f.cor; g.beginPath(); if (f.lasca) g.rect(-f.r * 1.6, -f.r / 2, f.r * 3.2, f.r); else g.ellipse(0, 0, f.r, f.r * Math.max(0.18, Math.abs(Math.cos(f.a * 1.7))), 0, 0, 7); g.fill(); if (!f.lasca) { g.lineWidth = 0.6; g.strokeStyle = 'rgba(40,45,70,.35)'; g.stroke(); } g.restore(); }
  }

  function espiral() {
    const passoE = 22, n = Math.floor((P.w - 16) / passoE), x0 = P.x + (P.w - (n - 1) * passoE) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * passoE, y = P.y + 13; g.fillStyle = P.larga ? '#5d3d24' : '#7b7f88'; g.beginPath(); g.roundRect(x - 4, y - 4, 8, 8, 2); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 4, y - 4, 8, 2);
      const yt = P.larga ? P.y - 9 : P.y - 6; g.lineWidth = 2.6; for (const [d, c] of [[0, '#4b4f59'], [-0.7, '#d8dde4']]) { g.strokeStyle = c; g.lineWidth = d ? 1 : 2.8; g.beginPath(); g.moveTo(x - 1.6 + d, y + 1); g.bezierCurveTo(x - 4 + d, yt, x + 3 + d, yt - 2, x + 2.4 + d, y - 1); g.stroke(); }
    }
  }
  function passo(agora) {
    quadro = 0; if (parado || !g || !cena) return; const dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016); ultimo = agora; let vivo = false;
    const k = 1 - Math.pow(0.002, dt); for (const [a, b] of [['x', 'ax'], ['y', 'ay'], ['s', 'as']]) { cam[a] += (cam[b] - cam[a]) * k; if (Math.abs(cam[b] - cam[a]) > 0.004) vivo = true; else cam[a] = cam[b]; }
    const D = DPR, S = cam.s * D; g.setTransform(1, 0, 0, 1, 0, 0);
    if (P.larga) {
      Lapis.madeira(g, canvas.width, canvas.height); g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = 'rgba(35,16,4,.4)'; g.fillRect(P.x + 8, P.y + 10, P.w, P.h); g.fillStyle = '#e4e6e0'; g.fillRect(P.x + 4, P.y + 4, P.w, P.h);
      if (P.x > 130) { Lapis.objetos(g, P.x / 2, H * 0.55, Math.min(H * 0.6, 420), -1.45, '#e0a100'); Lapis.objetos(g, W - P.x / 2, H * 0.42, Math.min(H * 0.5, 360), 1.35, '#1f4fa8'); }
    }
    g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip();
    const [ox, oy] = px(0, 0); g.setTransform(S, 0, 0, S, ox * D, oy * D);
    const [x0, y0] = mundo(P.x, P.y), [x1, y1] = mundo(P.x + P.w, P.y + P.h); Lapis.papel(g, { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0) + 2, h: Math.ceil(y1 - y0) + 2 }, S);
    g.fillStyle = 'rgba(214,80,70,.42)'; const mx = mundo(P.x + 13, 0)[0]; g.fillRect(mx, y0, 1.2 / cam.s, y1 - y0);
    const F = FOLGA;
    if (cena.baixo?.(g, S, agora)) vivo = true;
    if (cena.fundoTela) g.drawImage(cena.fundoTela, -(cena.fundoM || 2), -(cena.fundoM || 2), cena.fundoTela.width / camS, cena.fundoTela.height / camS);
    if (decor) { g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(decor, P.x, P.y, P.w, P.h); g.setTransform(S, 0, 0, S, ox * D, oy * D); }
    if (!vira || (vira.d === undefined && vira.u > 0.6)) riscando(dt);
    g.drawImage(camada, -F, -F, camada.width / camS, camada.height / camS);
    const f = fila[0]; if (f && f.d && f.i < f.itens.length && f.t > 0) Lapis.item(g, f.itens[f.i], S, Math.min(1, f.t / f.d));
    if (cena.cima?.(g, S, agora, dt)) vivo = true;
    if (cena.margens) { // o desenho acaba antes do cabeçalho e do rodapé
      for (const [ya, yb, s] of P.deitado ? [[0, H, 0]] : [[P.y, P.y + 80, 1], [P.y + P.h - baixo + 6, P.y + P.h, -1]]) {
        g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.beginPath(); g.rect(P.x, ya, s ? P.w : 208, yb - ya); g.clip(); g.setTransform(S, 0, 0, S, ox * D, oy * D); Lapis.papel(g, { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0) + 2, h: Math.ceil(y1 - y0) + 2 }, S); g.fillStyle = 'rgba(214,80,70,.42)'; g.fillRect(mx, y0, 1.2 / cam.s, y1 - y0); g.restore();
        g.setTransform(D, 0, 0, D, 0, 0); if (!s) continue; const b = s > 0 ? yb : ya, n = g.createLinearGradient(0, b, 0, b + 12 * s); n.addColorStop(0, 'rgba(246,247,244,1)'); n.addColorStop(1, 'rgba(246,247,244,0)'); g.fillStyle = n; g.fillRect(P.x, Math.min(b, b + 12 * s), P.w, 12);
      }
    }
    // caneta do rival
    g.setTransform(D, 0, 0, D, 0, 0);
    if (!calmo) {
      const fora = !(f?.quem || pen.pensa), alvo = pen.alvo || (pen.pensa ? [pen.ax + Math.sin(agora / 420) * 0.35, pen.ay + Math.cos(agora / 530) * 0.25] : null), q = 1 - Math.pow(pen.escreve ? 1e-13 : 1e-4, dt);
      if (alvo) { if (pen.vis <= 0.01) { pen.x = alvo[0] + 7; pen.y = alvo[1] - 9; } pen.x += (alvo[0] - pen.x) * q; pen.y += (alvo[1] - pen.y) * q; pen.ax = alvo[0]; pen.ay = alvo[1]; }
      else { pen.x += (pen.ax + 9 - pen.x) * (1 - Math.pow(0.02, dt)); pen.y += (pen.ay - 12 - pen.y) * (1 - Math.pow(0.02, dt)); }
      pen.vis += ((fora ? 0 : 1) - pen.vis) * (1 - Math.pow(fora ? 0.01 : 1e-5, dt)); pen.alt += ((pen.escreve ? 0 : 1) - pen.alt) * (1 - Math.pow(1e-6, dt)); pen.escreve = false;
      if (pen.vis > 0.02) { vivo = true; const [a, b] = px(pen.x, pen.y); g.globalAlpha = Math.min(1, pen.vis * 1.6); Lapis.canetaRival(g, a, b, pen.cor, pen.alt); g.globalAlpha = 1; } else pen.vis = 0;
    }
    if (efeitos.length) { mexerEfeitos(dt); vivo = true; }
    g.restore(); g.setTransform(D, 0, 0, D, 0, 0);
    if (vira) { desenharVirada(dt); vivo = true; }
    g.setTransform(D, 0, 0, D, 0, 0); espiral();
    if (vivo || fila.length) pedir(); 
  }

  // ---- dedo
  let dedo = null;
  canvas.addEventListener('pointerdown', (e) => { if (dedo !== null || !cena || vira) return; if (cena.pagina && !cena.dentro?.(...mundo(e.clientX, e.clientY))) { puxa = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, v: 0, t: performance.now(), l: 0 }; dedo = e.pointerId; try { canvas.setPointerCapture(dedo); } catch { /* sem captura */ } return; } dedo = e.pointerId; try { canvas.setPointerCapture(dedo); } catch { /* sem captura */ } terminar(); cena.down?.(...mundo(e.clientX, e.clientY), e); pedir(); });
  const puxar = (e) => { // para cima ou para a esquerda = próxima; para baixo ou para a direita = anterior
    const dx = puxa.x - e.clientX, dy = puxa.y - e.clientY, a = Math.abs(dy) >= Math.abs(dx) ? dy / (P.h * 0.62) : dx / (P.w * 0.85), n = performance.now();
    if (!puxa.d) { if (Math.hypot(dx, dy) < 12) return; const d = a > 0 ? 1 : -1; if (calmo) { puxa.d = d; return; } if (!comecarFolha(d)) { puxa.x = e.clientX; puxa.y = e.clientY; return; } puxa.d = d; vira.preso = true; Amostras.tocar('folha', { v: 0.4 }); }
    if (!vira) return; const u = Math.max(0, Math.min(1, puxa.d > 0 ? a : 1 + a)); puxa.v = puxa.v * 0.6 + (u - vira.u) / Math.max(1, n - puxa.t) * 400; puxa.t = n; vira.u = u; pedir();
  };
  const soltarFolha = (cancela) => { const q = puxa; puxa = null; if (calmo && q.d && !cancela) return livro.abrir(q.d); if (!q.d || !vira) return; vira.preso = false; const andou = q.d > 0 ? vira.u : 1 - vira.u, vai = !cancela && (andou > 0.32 || q.v * q.d > 0.25); vira.alvo = q.d > 0 ? (vai ? 1 : 0) : vai ? 0 : 1; if (vira.u === vira.alvo) vira.u += vira.alvo ? -0.001 : 0.001; if (vai) Comum.vibrar(12, 50); pedir(); };
  canvas.addEventListener('pointermove', (e) => { if (!cena) return; if (puxa) { if (e.pointerId === dedo) puxar(e); return; } if (e.pointerId === dedo) cena.move?.(...mundo(e.clientX, e.clientY), e); else if (dedo === null && e.pointerType === 'mouse') cena.sobre?.(...mundo(e.clientX, e.clientY), e); pedir(); });
  canvas.addEventListener('pointerup', (e) => { if (e.pointerId !== dedo) return; dedo = null; if (puxa) return soltarFolha(); cena?.up?.(...mundo(e.clientX, e.clientY), e); pedir(); });
  canvas.addEventListener('pointercancel', (e) => { if (e.pointerId !== dedo) return; dedo = null; if (puxa) return soltarFolha(true); cena?.cancel?.(); pedir(); });
  addEventListener('keydown', (e) => { if (cena?.tecla?.(e.key)) { e.preventDefault(); pedir(); } });

  const iniciar = (f) => { aoMedir = f; g = Comum.tela(canvas, (w, h) => { queueMicrotask(() => medir(w, h)); }); };
  const pausar = () => { parado = true; cancelAnimationFrame(quadro); quadro = 0; chiado?.volume(0, 0.05); }, retomar = () => { parado = false; ultimo = performance.now(); pedir(); };
  /** a folha como ficou, em miniatura */
  function retrato(lado = 220) { const c = Lapis.tela(lado, lado), x = c.getContext('2d'), s = lado / Math.max(cena.w, cena.h) * 0.94, dx = (lado - cena.w * s) / 2, dy = (lado - cena.h * s) / 2; x.setTransform(s, 0, 0, s, dx, dy); Lapis.papel(x, { x: -Math.ceil(dx / s) - 1, y: -Math.ceil(dy / s) - 1, w: Math.ceil(lado / s) + 3, h: Math.ceil(lado / s) + 3 }, s); if (cena.fundoTela) x.drawImage(cena.fundoTela, -(cena.fundoM || 2), -(cena.fundoM || 2), cena.fundoTela.width / camS, cena.fundoTela.height / camS); x.drawImage(camada, -FOLGA, -FOLGA, camada.width / camS, camada.height / camS); try { return c.toDataURL('image/webp', 0.72); } catch { return null; } }
  const DP = () => DPR;
  return { get ja() { return ja; }, set areaNova(f) { areaNova = f; }, DP, retrato, pronto, redecorar, folhear, set livro(v) { livro = v; }, get virando() { return !!vira; }, rodape, escala, P, A, cam, pen, calmo, pedir, iniciar, mostrar, enquadrar, riscar, jaRiscado, apagar, confete, lascas, chiar, riscoCurto, px, mundo, pausar, retomar, get cena() { return cena; }, get ocupado() { return fila.length > 0; }, get parado() { return parado; }, get tracos() { return tracos; } };
})();
