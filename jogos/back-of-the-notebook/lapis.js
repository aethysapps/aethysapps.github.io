// Papel, grafite e lápis de cor em canvas. Tudo em unidades de quadradinho; S = pixels reais por quadradinho.
const Lapis = (() => {
  'use strict';
  const rnd = Comum.sorte(11);
  const tiles = new Map();
  /** grão do papel: o grafite só "pega" nos altos da fibra, por isso o traço sai falhado como lápis de verdade */
  function grao(cor, densidade = 0.62) {
    const k = cor + densidade; if (tiles.has(k)) return tiles.get(k);
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), d = g.createImageData(N, N);
    const r = Comum.sorte(5), baixo = new Float32Array(65 * 65).map(() => r());
    const fibra = (x, y) => { const fx = x / 4, fy = y / 4, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, a = baixo[j * 65 + i], b = baixo[j * 65 + i + 1], e = baixo[(j + 1) * 65 + i], f = baixo[(j + 1) * 65 + i + 1]; return a + (b - a) * u + (e + (f - e) * u - a - (b - a) * u) * v; };
    const n = parseInt(cor.slice(1), 16);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = fibra(x, y) * 0.55 + r() * 0.45, i = (y * N + x) * 4, a = Math.max(0, Math.min(1, (v - (1 - densidade)) * 4));
      d.data[i] = n >> 16; d.data[i + 1] = (n >> 8) & 255; d.data[i + 2] = n & 255; d.data[i + 3] = a * (200 + r() * 55);
    }
    g.putImageData(d, 0, 0); tiles.set(k, c); return c;
  }
  function tinta(g, cor, S, dens) { const p = g.createPattern(grao(cor, dens), 'repeat'); p.setTransform(new DOMMatrix().scale(1.15 / S)); return p; }
  const caminho = (g, v, fechado) => { g.beginPath(); v.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (fechado) g.closePath(); };
  const onda = (i, s) => Math.sin(i * 0.37 + s) * 0.6 + Math.sin(i * 0.91 + s * 2.3) * 0.4;
  /** um traço de lápis: passadas levemente desencontradas, pressão variando ao longo do risco */
  function risco(g, v, { cor = '#34363f', larg = 0.14, S, alfa = 1, fechado = false, semente = 1 } = {}) {
    if (v.length < 2) return;
    const pts = fechado ? [...v, v[0]] : v, fina = tinta(g, cor, S, 0.7), macia = tinta(g, cor, S, 0.5);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [passo, w, a, tom] of [[0, 1, 0.95, fina], [1, 0.75, 0.8, fina], [2, 1.7, 0.4, macia]]) {
      g.strokeStyle = tom; const dv = larg * (passo ? 0.3 : 0.08);
      const q = pts.map((p, i) => [p[0] + onda(i, semente + passo * 3) * dv, p[1] + onda(i, semente + passo * 5 + 2) * dv]);
      for (let i = 0; i < q.length - 1; i += 5) {
        g.globalAlpha = alfa * a; g.lineWidth = larg * w * (1 + onda(i / 3, semente + passo) * 0.22);
        caminho(g, q.slice(i, i + 6), false); g.stroke();
      }
    }
    g.restore();
  }
  const reta = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);

  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  /** desenho da pista pronto (transparente), com m quadradinhos de folga em volta */
  function pista(p, S, m = 2) {
    const W = (p.w + m * 2) * S, H = (p.h + m * 2) * S, out = tela(W, H), g = out.getContext('2d');
    const nova = () => { const c = tela(W, H), x = c.getContext('2d'); x.setTransform(S, 0, 0, S, m * S, m * S); x.lineCap = x.lineJoin = 'round'; return [c, x]; };
    const larga = (x, v, w, cor = '#000') => { x.strokeStyle = cor; x.lineWidth = w; caminho(x, v, !p.aberta); x.stroke(); };
    // trecho aberto: por dentro a pista passa das pontas, para o papel ficar aberto
    const M = p.meia, longa = (v) => { if (!p.aberta) return v; const e = (a, b) => [a[0] + (a[0] - b[0]) * 8, a[1] + (a[1] - b[1]) * 8], n = v.length; return [e(v[0], v[1]), ...v, e(v[n - 1], v[n - 2])]; };
    // grama riscada de lápis de cor, só numa faixa em volta
    let [c, x] = nova();
    const r = Comum.sorte(p.n);
    for (let y = -m; y < p.h + m; y += 0.62) for (let px = -m; px < p.w + m; px += 1.9) {
      const a = [px + r() * 0.6, y + r() * 0.3 + 0.9]; risco(x, reta(a, [a[0] + 1.2 + r() * 0.6, a[1] - 1.1 - r() * 0.4], 3), { cor: '#4f9e55', larg: 0.15, S, alfa: 0.55 + r() * 0.3, semente: r() * 9 });
    }
    x.globalCompositeOperation = 'destination-in'; larga(x, p.pts, M * 2 + 2.6);
    x.globalCompositeOperation = 'destination-out'; larga(x, longa(p.pts), M * 2 + 0.25);
    g.drawImage(c, 0, 0);
    // bordas: contorno da união (cruzamentos ficam limpos), em duas passadas de mão
    const borda = (amp, fora, dentro, alfa, s) => {
      const [c2, x2] = nova(), v = p.pts.map((q, i) => [q[0] + onda(i, s) * amp, q[1] + onda(i, s + 4) * amp]);
      larga(x2, v, M * 2 + fora); x2.globalCompositeOperation = 'destination-out'; larga(x2, longa(v), M * 2 - dentro);
      x2.globalCompositeOperation = 'source-in'; x2.setTransform(1, 0, 0, 1, 0, 0); x2.fillStyle = x2.createPattern(grao('#2f313a', 0.72), 'repeat'); x2.fillRect(0, 0, W, H);
      g.globalAlpha = alfa; g.drawImage(c2, 0, 0); g.globalAlpha = 1;
    };
    borda(0.03, 0.2, 0.06, 1, 1); borda(0.11, 0.1, -0.02, 0.7, 7);
    g.setTransform(S, 0, 0, S, m * S, m * S);
    // linha do meio tracejada, bem de leve
    for (let i = 4; i < p.n - 3; i += 4) risco(g, p.pts.slice(i, i + 2), { larg: 0.09, S, alfa: 0.45, semente: i });
    // borrões de tinta
    for (const [k, b] of (p.manchas || []).entries()) mancha(g, b.x, b.y, b.r, S, k + 3);
    // largada, chegada quadriculada e seta
    const marco = (s, xadrez, seta) => {
      const o = Corrida.ponto(p, s); g.save(); g.translate(o.x, o.y); g.rotate(o.ang);
      const q = 0.5, nq = Math.floor((M * 2 - 0.1) / q), alt = nq * q;
      if (xadrez) { g.fillStyle = tinta(g, p.aberta ? '#24262e' : '#7d818c', S, 0.7); for (let i = 0; i < 2; i++) for (let j = 0; j < nq; j++) if ((i + j) % 2 === 0) g.fillRect(-q + i * q, -alt / 2 + j * q, q, q); }
      for (const xx of xadrez ? [-q, q] : [0]) risco(g, reta([xx, -M], [xx, M]), { larg: 0.09, S });
      if (seta) for (const [s0, s1] of [[[1.3, 0], [2.9, 0]], [[2.2, -0.55], [2.9, 0]], [[2.2, 0.55], [2.9, 0]]]) risco(g, reta(s0, s1), { cor: '#8a8d96', larg: 0.13, S });
      g.restore();
    };
    if (p.aberta) { marco(1.1, false, false); marco(p.meta, true, false); } else marco(0, true, true);
    return out;
  }

  /** borrão de tinta com respingos */
  function mancha(g, x, y, r, S, s = 1) {
    const rr = Comum.sorte(s * 77), bola = (cx, cy, q, lob) => { const v = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, w = q * (1 + lob * (Math.sin(a * 3 + s) * 0.5 + Math.sin(a * 5 + s * 2) * 0.35 + Math.sin(a * 8 + s * 3) * 0.15)); v.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]); } caminho(g, v, true); g.fill(); };
    g.save(); g.fillStyle = tinta(g, '#2a3357', S, 0.93); bola(x, y, r * 0.92, 0.16); g.globalAlpha = 0.5; bola(x, y, r * 0.7, 0.2); g.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const a = rr() * 7, d = r * (1.12 + rr() * 0.4); bola(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.04 + rr() * 0.08), 0.1); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.1, -0.6, 0, 7); g.fill(); g.restore();
  }

  // ---- traços soltos das folhas (o mesmo lápis e a mesma caneta em todos os jogos)
  /** esferográfica: tinta cheia, pressão variando, bolinha de tinta na ponta */
  function caneta(g, v, { cor, larg = 0.12, S, alfa = 1, semente = 1 }) {
    if (v.length < 2) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = alfa; g.strokeStyle = g.fillStyle = tinta(g, cor, S, 0.93);
    const q = v.map((p, i) => [p[0] + onda(i, semente) * larg * 0.22, p[1] + onda(i, semente + 5) * larg * 0.22]);
    for (let i = 0; i < q.length - 1; i += 3) { g.lineWidth = larg * (1 + onda(i / 2, semente + 1) * 0.2); caminho(g, q.slice(i, i + 4), false); g.stroke(); }
    g.beginPath(); g.arc(q[0][0], q[0][1], larg * 0.66, 0, 7); g.fill(); g.restore();
  }
  /** reta de mão: leve barriga e pontas que passam um tiquinho */
  function mao(a, b, s = 1, sobra = 0.08) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, n = Math.max(3, Math.round(d * 2.2)), r = Comum.sorte(Math.round(s * 1013) + 7), arco = (r() - 0.5) * Math.min(0.16, d * 0.03), t0 = (r() - 0.5) * 0.07, t1 = (r() - 0.5) * 0.07, e0 = sobra * r(), e1 = sobra * r();
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = -e0 + (d + e0 + e1) * t, w = Math.sin(t * Math.PI) * arco + t0 * (1 - t) + t1 * t; return [a[0] + ux * k - uy * w, a[1] + uy * k + ux * w]; });
  }
  /** círculo de mão: não fecha certinho */
  function roda(x, y, r, s = 1, volta = 1.08) { const q = Comum.sorte(Math.round(s * 911) + 3), a0 = -1.9 + q() * 0.8, ov = 0.92 + q() * 0.1, n = Math.max(26, Math.round(r * 16)); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 - t * Math.PI * 2 * volta, k = r * (1 + (t - 0.5) * 0.09); return [x + Math.cos(a) * k, y + Math.sin(a) * k * ov]; }); }
  /** vai e vem de lápis enchendo um retângulo */
  function vaivem(x, y, w, h, passo = 0.42, s = 1) {
    const q = Comum.sorte(Math.round(s * 577) + 1), v = []; let ida = true;
    for (let k = passo * 0.6; k < w + h; k += passo * (0.8 + q() * 0.4)) {
      const a = [x + Math.min(k, w), y + Math.max(0, k - w)], b = [x + Math.max(0, k - h), y + Math.min(k, h)], j = () => (q() - 0.5) * passo * 0.5, [m, n] = ida ? [a, b] : [b, a], c = Math.max(1, Math.round(Math.hypot(n[0] - m[0], n[1] - m[1]) * 1.4)), dx = j(), dy = j();
      for (let i = 0; i <= c; i++) v.push([m[0] + (n[0] - m[0]) * i / c + dx, m[1] + (n[1] - m[1]) * i / c + dy]); ida = !ida;
    }
    return v;
  }
  /** desenha um item (ou só a parte já riscada, 0..1) */
  function item(g, o, S, parte = 1) {
    if (o.k === 'texto') { g.save(); g.translate(o.x, o.y); g.rotate(o.ang || 0); g.globalAlpha = (o.alfa ?? 1) * parte; g.font = `${o.tam}px ${o.fonte || 'Mao'}, cursive`; g.textAlign = o.lado || 'center'; g.textBaseline = 'middle'; if (o.cor2) { g.fillStyle = o.cor2; } g.fillStyle = tinta(g, o.cor || '#34363f', S, o.dens || 0.86); g.fillText(o.t, 0, 0); g.restore(); return; }
    if (o.k === 'ponto') { g.fillStyle = tinta(g, o.cor || '#2f313a', S, 0.93); g.beginPath(); g.ellipse(o.x, o.y, o.r * parte, o.r * parte * 0.92, o.x, 0, 7); g.fill(); return; }
    if (o.k === 'cheio') { caminho(g, o.v, true); g.fillStyle = o.cor; g.globalAlpha = parte; g.fill(); g.globalAlpha = 1; return; }
    if (o.k === 'marca') { const v = o.v, i = Math.max(1, Math.round((v.length - 1) * parte)); g.save(); g.globalCompositeOperation = 'multiply'; g.strokeStyle = o.cor; g.globalAlpha = 0.8; g.lineWidth = o.larg; g.lineCap = g.lineJoin = 'round'; caminho(g, v.slice(0, i + 1), false); g.stroke(); g.restore(); return; }
    if (o.clipe) { g.save(); caminho(g, o.clipe, true); g.clip(); item(g, { ...o, clipe: null }, S, parte); g.restore(); return; }
    if (o.k === 'mancha') { mancha(g, o.x, o.y, o.r, S, o.s); return; }
    let v = o.v; if (parte < 1) { const n = (v.length - 1) * parte, i = Math.floor(n), t = n - i; v = v.slice(0, i + 1); if (t > 0.01) v.push([o.v[i][0] + (o.v[i + 1][0] - o.v[i][0]) * t, o.v[i][1] + (o.v[i + 1][1] - o.v[i][1]) * t]); }
    const op = { cor: o.cor, larg: o.larg, S, alfa: o.alfa ?? 1, semente: o.s || 1 };
    if (o.k === 'caneta') caneta(g, v, op); else risco(g, v, op);
  }
  /** caneta do rival: ponta em (x,y), corpo subindo para fora da folha. alt = altura acima do papel */
  function canetaRival(g, x, y, cor, alt, e = 1) {
    const L = 190 * e, w = 13 * e; g.save();
    g.save(); g.translate(x + 5 + alt * 16, y + 7 + alt * 22); g.rotate(-1.02); g.fillStyle = `rgba(30,34,60,${0.2 - alt * 0.08})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(26 * e, -w / 2); g.lineTo(L, -w / 2); g.lineTo(L, w / 2); g.lineTo(26 * e, w / 2); g.closePath(); g.fill(); g.restore();
    g.translate(x, y - alt * 12); g.rotate(-1.02);
    g.fillStyle = '#c9ced6'; g.beginPath(); g.moveTo(0, -0.8 * e); g.lineTo(9 * e, -2.6 * e); g.lineTo(9 * e, 2.6 * e); g.lineTo(0, 0.8 * e); g.closePath(); g.fill();
    g.fillStyle = cor; g.beginPath(); g.moveTo(9 * e, -2.8 * e); g.lineTo(28 * e, -w / 2); g.lineTo(28 * e, w / 2); g.lineTo(9 * e, 2.8 * e); g.closePath(); g.fill();
    g.fillStyle = '#eef3f6'; g.fillRect(28 * e, -w / 2, L - 60 * e, w); g.fillStyle = cor; g.fillRect(28 * e, -1.6 * e, L - 74 * e, 3.2 * e);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(28 * e, -w / 2 + 2 * e, L - 60 * e, 2 * e); g.fillStyle = 'rgba(20,24,44,.2)'; g.fillRect(9 * e, w / 2 - 3.4 * e, L - 41 * e, 3.4 * e);
    g.fillStyle = cor; g.beginPath(); g.roundRect(L - 34 * e, -w / 2, 34 * e, w, [0, 5, 5, 0]); g.fill(); g.restore();
  }

  /** carrinho visto de cima, colorido a lápis */
  function carro(g, x, y, ang, cor, S, { fantasma = false, escala = 1 } = {}) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(escala, escala);
    const forma = (v) => { caminho(g, v, true); };
    const corpo = [[-0.72, -0.34], [-0.55, -0.45], [0.35, -0.42], [0.76, -0.24], [0.8, 0], [0.76, 0.24], [0.35, 0.42], [-0.55, 0.45], [-0.72, 0.34]];
    if (!fantasma) { g.fillStyle = 'rgba(40,45,70,.18)'; g.translate(0.1, 0.14); forma(corpo); g.fill(); g.translate(-0.1, -0.14); }
    g.globalAlpha = fantasma ? 0.45 : 1;
    g.fillStyle = '#2b2d35'; for (const [a, b] of [[-0.5, -0.56], [0.22, -0.56], [-0.5, 0.34], [0.22, 0.34]]) { g.beginPath(); g.roundRect(a, b, 0.36, 0.22, 0.07); g.fill(); }
    g.fillStyle = '#fbfbf7'; forma(corpo); g.fill(); g.fillStyle = tinta(g, cor, S, 0.82); g.fill(); g.fillStyle = cor; g.globalAlpha *= 0.45; g.fill(); g.globalAlpha = fantasma ? 0.45 : 1;
    risco(g, [...corpo, corpo[0]], { larg: 0.08, S, alfa: g.globalAlpha });
    g.fillStyle = '#e8f1f8'; forma([[0.04, -0.27], [0.3, -0.22], [0.3, 0.22], [0.04, 0.27]]); g.fill(); risco(g, [[0.04, -0.27], [0.3, -0.22], [0.3, 0.22], [0.04, 0.27], [0.04, -0.27]], { larg: 0.05, S });
    g.fillStyle = '#fbfbf7'; g.beginPath(); g.arc(-0.3, 0, 0.17, 0, 7); g.fill(); risco(g, Array.from({ length: 11 }, (_, i) => [-0.3 + Math.cos(i * 0.628) * 0.17, Math.sin(i * 0.628) * 0.17]), { larg: 0.05, S });
    g.restore();
  }

  /** folha quadriculada: ret = área da folha em quadradinhos */
  let fundo = null, fundoS = 0;
  function papel(g, ret, S) {
    g.fillStyle = '#f6f7f4'; g.fillRect(ret.x, ret.y, ret.w, ret.h);
    const lado = Math.max(8, Math.round(S * 4));
    if (!fundo || fundoS !== lado) {
      fundo = tela(lado, lado); fundoS = lado; const x = fundo.getContext('2d'), c = lado / 4, r = Comum.sorte(3);
      for (let i = 0; i < lado * lado / 26; i++) { x.fillStyle = r() < 0.5 ? 'rgba(130,135,125,.09)' : 'rgba(255,255,255,.6)'; x.fillRect(r() * lado, r() * lado, 1 + r(), 1 + r()); }
      x.fillStyle = 'rgba(88,140,196,.34)'; const e = Math.max(1, S / 22);
      for (let i = 0; i < 4; i++) { x.fillRect(Math.round(i * c), 0, e, lado); x.fillRect(0, Math.round(i * c), lado, e); }
    }
    const p = g.createPattern(fundo, 'repeat'); p.setTransform(new DOMMatrix().scale(4 / lado)); g.fillStyle = p; g.fillRect(ret.x, ret.y, ret.w, ret.h);
  }

  /** rabiscos de margem: estrela, jogo da velha, conta, seta */
  function rabisco(g, tipo, x, y, t, S) {
    const L = (v, o = {}) => risco(g, v.map(([a, b]) => [x + a * t, y + b * t]), { larg: 0.09, S, alfa: 0.75, ...o });
    if (tipo === 'estrela') { const v = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; v.push([Math.cos(a), Math.sin(a)]); } for (let i = 0; i < 5; i++) L(reta(v[i], v[i + 1], 5), { cor: '#c98a12' }); }
    if (tipo === 'velha') { for (const k of [-0.33, 0.33]) { L(reta([k, -1], [k, 1])); L(reta([-1, k], [1, k])); } L(reta([-0.9, -0.9], [-0.45, -0.45]), { cor: '#2b62b8' }); L(reta([-0.45, -0.9], [-0.9, -0.45]), { cor: '#2b62b8' }); L(Array.from({ length: 13 }, (_, i) => [Math.cos(i / 2) * 0.24, Math.sin(i / 2) * 0.24]), { cor: '#d0463a' }); L(reta([-0.9, 0.9], [0.9, -0.9]), { cor: '#d0463a', larg: 0.12 }); }
    if (tipo === 'conta') { g.save(); g.font = `${t * 1.1}px Mao, cursive`; g.fillStyle = tinta(g, '#34363f', S, 0.9); g.textAlign = 'center'; g.fillText('7 × 8 = 54', x, y); L(reta([0.7, -0.2], [2, -0.5]), { cor: '#d0463a' }); g.fillStyle = tinta(g, '#d0463a', S, 0.9); g.fillText('56!', x + t * 1.3, y - t * 0.9); g.restore(); }
    if (tipo === 'mola') { L(Array.from({ length: 80 }, (_, i) => [i / 40 - 1 + Math.cos(i * 0.5) * 0.22, Math.sin(i * 0.5) * 0.3]), { cor: '#7a4fa0' }); }
    if (tipo === 'bandeira') { L(reta([-0.6, 1], [-0.6, -1])); L([[-0.6, -1], [0.8, -0.8], [0.7, 0.05], [-0.6, -0.15]]); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) for (let k = 0; k < 3; k++) L(reta([-0.55 + i * 0.44, -0.92 + j * 0.42 + k * 0.12], [-0.2 + i * 0.44, -0.86 + j * 0.42 + k * 0.12], 3), { larg: 0.1 }); }
  }

  // ---- mesa de madeira (só aparece em telas largas)
  let mesa = null;
  function madeira(g, w, h) {
    if (!mesa || mesa.width < w || mesa.height < h) {
      mesa = tela(w, h); const x = mesa.getContext('2d'), r = Comum.sorte(21);
      x.fillStyle = '#9a6b43'; x.fillRect(0, 0, w, h);
      const tabua = 150;
      for (let y = 0; y < h; y += tabua) {
        x.fillStyle = `rgba(${r() < 0.5 ? '60,30,10' : '255,220,170'},${0.05 + r() * 0.08})`; x.fillRect(0, y, w, tabua);
        for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(70,38,16,${0.06 + r() * 0.16})`; x.lineWidth = 0.6 + r() * 1.8; const yy = y + r() * tabua, f = r() * 7, amp = 1 + r() * 5; x.beginPath(); for (let px = 0; px <= w + 20; px += 20) x[px ? 'lineTo' : 'moveTo'](px, yy + Math.sin(px / (90 + amp * 20) + f) * amp); x.stroke(); }
        x.fillStyle = 'rgba(45,22,8,.55)'; x.fillRect(0, y, w, 2);
      }
      const luz = x.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.7); luz.addColorStop(0, 'rgba(255,240,210,.22)'); luz.addColorStop(1, 'rgba(25,10,0,.45)'); x.fillStyle = luz; x.fillRect(0, 0, w, h);
    }
    g.drawImage(mesa, 0, 0);
  }
  /** lápis sextavado e borracha deitados na mesa (coordenadas de tela) */
  function objetos(g, x, y, comp, ang, cor) {
    g.save(); g.translate(x, y); g.rotate(ang); const e = comp * 0.055;
    g.fillStyle = 'rgba(30,14,4,.3)'; g.beginPath(); g.roundRect(-comp / 2 + 6, -e / 2 + 9, comp, e, 4); g.fill();
    const faces = [['#ffffff', 0.28], ['#ffffff', 0], ['#000000', 0.25]];
    for (let i = 0; i < 3; i++) { g.fillStyle = cor; g.fillRect(-comp / 2, -e / 2 + i * e / 3, comp * 0.84, e / 3 + 0.5); g.globalAlpha = faces[i][1]; g.fillStyle = faces[i][0]; g.fillRect(-comp / 2, -e / 2 + i * e / 3, comp * 0.84, e / 3 + 0.5); g.globalAlpha = 1; }
    g.fillStyle = '#e8c9a0'; g.beginPath(); g.moveTo(comp * 0.34, -e / 2); g.lineTo(comp / 2, 0); g.lineTo(comp * 0.34, e / 2); g.closePath(); g.fill();
    g.fillStyle = '#3a3c44'; g.beginPath(); g.moveTo(comp * 0.455, -e * 0.14); g.lineTo(comp / 2, 0); g.lineTo(comp * 0.455, e * 0.14); g.closePath(); g.fill();
    g.fillStyle = '#c9ced4'; g.fillRect(-comp / 2 - e * 0.9, -e / 2, e * 0.9, e); g.fillStyle = '#d98089'; g.beginPath(); g.roundRect(-comp / 2 - e * 1.6, -e / 2, e * 0.8, e, [e * 0.3, 0, 0, e * 0.3]); g.fill();
    g.restore();
  }
  return { mancha, caneta, mao, roda, vaivem, item, canetaRival, tela, grao, tinta, risco, reta, pista, carro, papel, rabisco, madeira, objetos };
})();
