// Everything drawn by hand on canvas: acrylic buttons, crests, matchbox keepers, the board. Light always comes from the upper left of the screen.
const Desenho = (() => {
  'use strict';
  const TAU = Math.PI * 2, cache = new Map();
  const novo = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const cor = (h, a = 1, l = 0) => { const c = rgb(h).map((v) => Math.round(l > 0 ? v + (255 - v) * l : v * (1 + l))); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  const claro = (h) => { const [r, g, b] = rgb(h); return r * 0.3 + g * 0.59 + b * 0.11 > 150; };
  const contra = (h) => (claro(h) ? '#1f2226' : '#fff8e6');
  const dist = (a, b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  function estrela(g, x, y, r, n = 5, k = 0.42, a0 = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
  // ---- patterns: fill a disc/shape already clipped, unit = radius r at centre 0,0
  function padrao(g, id, r, a, b) {
    g.fillStyle = a; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = b;
    if (id === 'metade') g.fillRect(0, -r, r, 2 * r);
    else if (id === 'faixa') { g.save(); g.rotate(-Math.PI / 4); g.fillRect(-r * 1.5, -r * 0.27, r * 3, r * 0.54); g.restore(); }
    else if (id === 'listras') for (let i = -3; i < 4; i += 2) g.fillRect(i * r * 0.29 - r * 0.145, -r, r * 0.29, 2 * r);
    else if (id === 'alvo') { circ(g, 0, 0, r * 0.82); g.fill(); g.fillStyle = a; circ(g, 0, 0, r * 0.62); g.fill(); }
    else if (id === 'cruz') { g.fillRect(-r * 0.17, -r, r * 0.34, 2 * r); g.fillRect(-r, -r * 0.17, 2 * r, r * 0.34); }
    else if (id === 'quartos') { g.fillRect(0, -r, r, r); g.fillRect(-r, 0, r, r); }
    else if (id === 'xadrez') { const q = r / 2.5; for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) if ((i + j) & 1) g.fillRect(i * q, j * q, q, q); }
    else if (id === 'sol') { for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.1, i * TAU / 12, (i + 0.5) * TAU / 12); g.fill(); } }
    else if (id === 'estrela') { estrela(g, 0, 0, r * 0.98); g.fill(); }
    else if (id === 'chefe') g.fillRect(-r, -r, 2 * r, r * 0.72);
    else if (id === 'chevron') { g.beginPath(); g.moveTo(-r, r * 0.55); g.lineTo(0, -r * 0.35); g.lineTo(r, r * 0.55); g.lineTo(r, r * 1.05); g.lineTo(0, r * 0.2); g.lineTo(-r, r * 1.05); g.fill(); }
  }
  // ---- crest
  function forma(g, id, r) {
    g.beginPath();
    if (id === 'redondo') g.arc(0, 0, r * 0.96, 0, TAU);
    else if (id === 'losango') { g.moveTo(0, -r * 1.05); g.lineTo(r * 0.95, 0); g.lineTo(0, r * 1.05); g.lineTo(-r * 0.95, 0); }
    else if (id === 'hexagono') for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6 + Math.PI / 6) * r, Math.sin(i * TAU / 6 + Math.PI / 6) * r);
    else if (id === 'quadrado') g.roundRect(-r * 0.86, -r * 0.86, r * 1.72, r * 1.72, r * 0.26);
    else if (id === 'flamula') { g.moveTo(-r * 0.86, -r * 0.9); g.lineTo(r * 0.86, -r * 0.9); g.lineTo(0, r * 1.1); }
    else { g.moveTo(-r * 0.84, -r * 0.86); g.quadraticCurveTo(-r * 0.4, -r * 0.7, 0, -r * 0.98); g.quadraticCurveTo(r * 0.4, -r * 0.7, r * 0.84, -r * 0.86); g.lineTo(r * 0.84, r * 0.05); g.quadraticCurveTo(r * 0.8, r * 0.7, 0, r * 1.06); g.quadraticCurveTo(-r * 0.8, r * 0.7, -r * 0.84, r * 0.05); }
    g.closePath();
  }
  function simbolo(g, id, r, c, fundo, letra) {
    g.fillStyle = c; g.strokeStyle = c; g.lineJoin = 'round';
    if (id === 'estrela') { estrela(g, 0, 0, r); g.fill(); }
    else if (id === 'bola') { circ(g, 0, 0, r * 0.86); g.fill(); g.fillStyle = fundo; estrela(g, 0, 0, r * 0.36, 5, 0.81); g.fill(); g.strokeStyle = fundo; g.lineWidth = r * 0.09; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.stroke(); } }
    else if (id === 'raio') { g.beginPath(); for (const [x, y] of [[0.25, -1], [-0.6, 0.15], [-0.08, 0.15], [-0.25, 1], [0.6, -0.2], [0.08, -0.2]]) g.lineTo(x * r, y * r); g.closePath(); g.fill(); }
    else if (id === 'coroa') { g.beginPath(); for (const [x, y] of [[-0.9, 0.6], [-0.95, -0.45], [-0.45, 0.02], [0, -0.75], [0.45, 0.02], [0.95, -0.45], [0.9, 0.6]]) g.lineTo(x * r, y * r); g.closePath(); g.fill(); }
    else if (id === 'sol') { estrela(g, 0, 0, r, 12, 0.66); g.fill(); g.fillStyle = fundo; circ(g, 0, 0, r * 0.5); g.fill(); g.fillStyle = c; circ(g, 0, 0, r * 0.38); g.fill(); }
    else if (id === 'lua') { g.beginPath(); g.arc(0, 0, r * 0.92, 0.6, TAU - 0.6); g.arc(r * 0.42, 0, r * 0.62, TAU - 0.95, 0.95, true); g.closePath(); g.fill(); }
    else if (id === 'coracao') { g.beginPath(); g.moveTo(0, r * 0.88); g.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.6, -r * 1.15, 0, -r * 0.4); g.bezierCurveTo(r * 0.6, -r * 1.15, r * 1.5, -r * 0.2, 0, r * 0.88); g.fill(); }
    else if (id === 'torre') { g.beginPath(); for (const [x, y] of [[-0.6, 0.9], [-0.5, -0.3], [-0.7, -0.3], [-0.7, -0.9], [-0.35, -0.9], [-0.35, -0.62], [-0.17, -0.62], [-0.17, -0.9], [0.17, -0.9], [0.17, -0.62], [0.35, -0.62], [0.35, -0.9], [0.7, -0.9], [0.7, -0.3], [0.5, -0.3], [0.6, 0.9]]) g.lineTo(x * r, y * r); g.closePath(); g.fill(); g.fillStyle = fundo; g.beginPath(); g.arc(0, r * 0.45, r * 0.2, Math.PI, 0); g.lineTo(r * 0.2, r * 0.9); g.lineTo(-r * 0.2, r * 0.9); g.fill(); }
    else if (id === 'trevo') { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; circ(g, Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46 - r * 0.08, r * 0.42); g.fill(); } g.beginPath(); g.moveTo(-r * 0.08, 0); g.lineTo(r * 0.08, 0); g.lineTo(r * 0.24, r * 0.95); g.lineTo(-r * 0.12, r * 0.95); g.fill(); }
    else if (id === 'peixe') { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(-r * 0.2, -r * 0.85, r * 0.5, 0); g.quadraticCurveTo(-r * 0.2, r * 0.85, -r, 0); g.moveTo(r * 0.35, 0); g.lineTo(r, -r * 0.55); g.lineTo(r, r * 0.55); g.fill(); g.fillStyle = fundo; circ(g, -r * 0.58, -r * 0.1, r * 0.1); g.fill(); }
    else if (id === 'letra') { g.font = `${r * 2.1}px Shrikhand`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(letra), h = m.actualBoundingBoxAscent; g.fillText(letra, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, h / 2); }
  }
  function escudo(g, e, r, nome = '') {
    g.save(); forma(g, e.forma, r); g.save(); g.clip(); padrao(g, e.div, r * 1.12, e.a, e.b); g.restore();
    forma(g, e.forma, r); g.lineWidth = r * 0.13; g.strokeStyle = e.c; g.stroke();
    if (e.simb !== 'nenhum') { const k = e.simb === 'letra' ? 0.5 : 0.46; g.translate(0, e.forma === 'flamula' ? -r * 0.3 : -r * 0.02); if (e.div !== 'liso') { g.fillStyle = e.a; circ(g, 0, 0, r * 0.6); g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = e.c; g.stroke(); simbolo(g, e.simb, r * 0.42, e.c, e.a, (nome.trim()[0] || 'B').toUpperCase()); } else simbolo(g, e.simb, r * k, dist(e.a, e.c) > 90 ? e.c : e.b, e.a, (nome.trim()[0] || 'B').toUpperCase()); }
    g.restore();
  }
  // ---- the button itself. base spins with the disc, luz never turns
  function manchas(g, r, n, rnd, f) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; f(Math.cos(a) * d, Math.sin(a) * d, rnd, i); } }
  function corpo(g, t, R) {
    const c = t.c1, m = t.material, rnd = Comum.sorte(7); g.save(); circ(g, 0, 0, R); g.clip();
    if (m === 'acrilico') { const q = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R); q.addColorStop(0, cor(c, 0.62, 0.12)); q.addColorStop(0.72, cor(c, 0.74, 0.05)); q.addColorStop(0.9, cor(c, 0.9, -0.12)); q.addColorStop(1, cor(c, 0.96, -0.3)); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); }
    else if (m === 'vidrilha') { const q = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R); q.addColorStop(0, 'rgba(235,245,240,.42)'); q.addColorStop(0.8, 'rgba(225,240,235,.35)'); q.addColorStop(1, 'rgba(150,185,175,.75)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); circ(g, 0, 0, R * 0.84); g.fillStyle = cor(c); g.fill(); }
    else if (m === 'madeira') { g.fillStyle = cor(c, 1, -0.05); g.fillRect(-R, -R, 2 * R, 2 * R); g.fillStyle = 'rgba(120,72,34,.42)'; g.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(50,24,8,${0.12 + rnd() * 0.22})`; g.lineWidth = R * (0.012 + rnd() * 0.03); g.beginPath(); const y = -R + i * R / 12.5; g.moveTo(-R, y); g.bezierCurveTo(-R * 0.3, y + R * 0.14 * (rnd() - 0.2), R * 0.3, y - R * 0.12 * rnd(), R, y + R * 0.05); g.stroke(); } }
    else if (m === 'metal') { const q = g.createConicGradient(0.4, 0, 0); for (let i = 0; i <= 16; i++) q.addColorStop(i / 16, cor(c, 1, i % 4 === 0 ? 0.55 : i % 2 ? 0 : -0.28)); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 1; i < 16; i++) { circ(g, 0, 0, R * i / 16); g.strokeStyle = `rgba(255,255,255,${i % 2 ? 0.1 : 0.03})`; g.lineWidth = R * 0.012; g.stroke(); } }
    else {
      g.fillStyle = cor(c); g.fillRect(-R, -R, 2 * R, 2 * R);
      if (m === 'purpurina') manchas(g, R, 260, rnd, (x, y, q, i) => { g.fillStyle = i % 3 ? 'rgba(255,255,255,.75)' : cor(t.c3, 0.8, 0.3); g.save(); g.translate(x, y); g.rotate(q() * 3); const s = R * (0.02 + q() * 0.035); g.fillRect(-s, -s / 2, s * 2, s); g.restore(); });
      if (m === 'galalite') { g.lineCap = 'round'; for (let i = 0; i < 22; i++) { const a = rnd() * TAU, d = R * (0.55 + rnd() * 0.45); g.strokeStyle = i % 2 ? cor(t.c3, 0.5) : cor(c, 0.6, i % 4 ? 0.45 : -0.4); g.lineWidth = R * (0.03 + rnd() * 0.12); g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.bezierCurveTo(Math.cos(a + 0.4) * d * 1.15, Math.sin(a + 0.4) * d * 1.15, Math.cos(a + 0.7) * d * 0.8, Math.sin(a + 0.7) * d * 0.8, Math.cos(a + 1.1) * d, Math.sin(a + 1.1) * d); g.stroke(); } }
      if (m === 'tartaruga') { g.fillStyle = 'rgba(214,132,40,.55)'; g.fillRect(-R, -R, 2 * R, 2 * R); manchas(g, R, 46, rnd, (x, y, q) => { g.fillStyle = `rgba(52,18,10,${0.35 + q() * 0.45})`; g.beginPath(); g.ellipse(x, y, R * (0.05 + q() * 0.17), R * (0.04 + q() * 0.1), q() * 3, 0, TAU); g.fill(); }); }
      if (m === 'perola') { manchas(g, R, 90, rnd, (x, y, q, i) => { g.fillStyle = ['rgba(255,190,220,.3)', 'rgba(170,225,235,.34)', 'rgba(255,255,255,.5)', 'rgba(205,195,250,.28)', 'rgba(190,240,205,.26)'][i % 5]; g.beginPath(); g.ellipse(x, y, R * (0.06 + q() * 0.24), R * (0.03 + q() * 0.08), q() * 3, 0, TAU); g.fill(); }); }
      const q = g.createRadialGradient(0, 0, R * 0.7, 0, 0, R); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R);
    }
    g.restore();
  }
  function anel(g, id, R, t) {
    const r = R * 0.7, c = dist(t.c3, t.c1) > 110 || dist(t.c3, t.c2) > 110 ? t.c3 : contra(t.c1); g.strokeStyle = cor(c); g.fillStyle = cor(c); g.lineCap = 'butt';
    if (id === 'fino') { circ(g, 0, 0, r); g.lineWidth = R * 0.055; g.stroke(); }
    else if (id === 'grosso') { circ(g, 0, 0, r + R * 0.03); g.lineWidth = R * 0.13; g.stroke(); }
    else if (id === 'duplo') { g.lineWidth = R * 0.045; circ(g, 0, 0, r); g.stroke(); circ(g, 0, 0, r + R * 0.12); g.stroke(); }
    else if (id === 'dentes') { circ(g, 0, 0, r); g.lineWidth = R * 0.04; g.stroke(); g.lineWidth = R * 0.11; const p = TAU * (r + R * 0.09) / 36; g.setLineDash([p, p]); circ(g, 0, 0, r + R * 0.09); g.stroke(); g.setLineDash([]); }
    else if (id === 'pontos') { circ(g, 0, 0, r); g.lineWidth = R * 0.035; g.stroke(); for (let i = 0; i < 16; i++) { circ(g, Math.cos(i * TAU / 16) * (r + R * 0.12), Math.sin(i * TAU / 16) * (r + R * 0.12), R * 0.042); g.fill(); } }
    else if (id === 'ouro') { const q = g.createLinearGradient(-R, -R, R, R); q.addColorStop(0, '#fff0b0'); q.addColorStop(0.35, '#d99a22'); q.addColorStop(0.55, '#ffe27a'); q.addColorStop(1, '#a86d10'); g.strokeStyle = q; circ(g, 0, 0, r + R * 0.05); g.lineWidth = R * 0.15; g.stroke(); g.strokeStyle = 'rgba(80,45,0,.5)'; g.lineWidth = R * 0.018; circ(g, 0, 0, r - R * 0.025); g.stroke(); circ(g, 0, 0, r + R * 0.125); g.stroke(); }
  }
  function numero(g, n, r, c, borda, letra) {
    const s = String(n); g.font = letra === 'reta' ? `700 ${r * (s.length > 1 ? 1.45 : 1.7)}px "Barlow Condensed"` : `${r * (s.length > 1 ? 1.12 : 1.42)}px Shrikhand`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const m = g.measureText(s), x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y = m.actualBoundingBoxAscent / 2; g.lineJoin = 'round'; if (borda) { g.strokeStyle = borda; g.lineWidth = r * 0.3; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y);
  }
  const chave = (t) => [t.material, t.c1, t.c2, t.c3, t.anel, t.padrao, t.letra, t.centro, t.centro === 'num' ? '' : Object.values(t.escudo).join() + (t.nome || '')[0]].join('|');
  /** sprites for a button of radius px: {base, luz, sombra, m (canvas half size)} */
  function botao(t, n, px) {
    px = Math.max(6, Math.round(px)); const k = chave(t) + '#' + n + '@' + px; let s = cache.get(k); if (s) return s; if (cache.size > 260) cache.clear();
    const m = px + 2, base = novo(m * 2), g = base.getContext('2d'); g.translate(m, m); corpo(g, t, px);
    const ri = px * (t.anel === 'nenhum' ? 0.74 : 0.7); g.save(); circ(g, 0, 0, ri); g.clip(); padrao(g, t.padrao, ri, cor(t.c2), cor(dist(t.c2, t.c3) < 60 ? t.c1 : t.c3)); const q = g.createRadialGradient(0, 0, ri * 0.7, 0, 0, ri); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = q; g.fillRect(-ri, -ri, 2 * ri, 2 * ri); g.restore();
    anel(g, t.anel, px, t);
    if (t.centro === 'escudo') escudo(g, t.escudo, ri * 0.72, t.nome); else { const cn = contra(t.c2), liso = t.padrao === 'liso' || t.padrao === 'alvo'; numero(g, n, ri, cn, liso ? null : cor(t.c2), t.letra); }
    s = { base, luz: luzDe(t.material, px), sombra: sombraDe(t, px), m }; cache.set(k, s); return s;
  }
  function luzDe(mat, R) {
    const k = 'luz' + mat + R; let c = cache.get(k); if (c) return c; const m = R + 2; c = novo(m * 2); const g = c.getContext('2d'); g.translate(m, m); g.save(); circ(g, 0, 0, R); g.clip();
    const vidro = mat === 'acrilico' || mat === 'vidrilha', brilho = mat === 'madeira' ? 0.45 : mat === 'leitoso' ? 0.75 : 1;
    let q = g.createRadialGradient(R * 0.52, R * 0.52, 0, R * 0.52, R * 0.52, R * 0.75); q.addColorStop(0, vidro ? 'rgba(255,240,190,.5)' : 'rgba(0,0,0,.16)'); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); // light that crossed the piece
    // turned edge: bright on the upper left, dark on the lower right
    q = g.createLinearGradient(-R * 0.75, -R * 0.75, R * 0.75, R * 0.75); q.addColorStop(0, `rgba(255,252,235,${0.95 * brilho})`); q.addColorStop(0.36, 'rgba(255,250,230,.12)'); q.addColorStop(0.62, 'rgba(20,10,0,.1)'); q.addColorStop(1, vidro ? 'rgba(30,12,0,.34)' : 'rgba(30,12,0,.5)'); g.strokeStyle = q; g.lineWidth = Math.max(1.2, R * 0.13); circ(g, 0, 0, R - g.lineWidth / 2); g.stroke();
    g.strokeStyle = `rgba(255,250,230,${0.3 * brilho})`; g.lineWidth = Math.max(0.6, R * 0.02); circ(g, 0, 0, R * 0.855); g.stroke();
    if (vidro) { g.strokeStyle = 'rgba(255,248,215,.7)'; g.lineWidth = Math.max(1, R * 0.07); g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * 0.8, 0.35, 1.2); g.stroke(); }
    // window reflection
    g.save(); g.rotate(-0.72); q = g.createLinearGradient(0, -R * 0.86, 0, -R * 0.2); q.addColorStop(0, `rgba(255,255,255,${0.72 * brilho})`); q.addColorStop(1, 'rgba(255,255,255,.04)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, -R * 0.52, R * 0.5, R * 0.27, 0, 0, TAU); g.fill(); g.restore();
    g.restore(); cache.set(k, c); return c;
  }
  const SX = 0.62, SY = 0.5; // shadow direction on screen
  function sombraDe(t, R) {
    const tr = t.material === 'acrilico' ? t.c1 : t.material === 'vidrilha' ? '#cfe8dc' : null, k = 'som' + (tr || '') + R; let c = cache.get(k); if (c) return c; const w = R * 4.2; c = novo(w); const g = c.getContext('2d'), o = R * 1.6; g.translate(o, o);
    for (let i = 0; i < 12; i++) { const f = i / 11; g.fillStyle = 'rgba(14,16,6,.075)'; circ(g, SX * R * f * 1.05, SY * R * f * 1.05, R * (1.06 - f * 0.05)); g.fill(); } // smeared, longer away from the light
    if (tr) { const x = SX * R * 1.18, y = SY * R * 1.18, q = g.createRadialGradient(x, y, 0, x, y, R * 0.95); q.addColorStop(0, cor(tr, 0.85, 0.35)); q.addColorStop(0.6, cor(tr, 0.42, 0.1)); q.addColorStop(1, cor(tr, 0)); g.fillStyle = q; circ(g, x, y, R * 0.95); g.fill(); }
    cache.set(k, c); return c;
  }
  function porBotao(g, t, n, x, y, r, ang = 0, esc = 1, sombra = true, k = 2) {
    const s = botao(t, n, r * k), q = 1 / k; if (sombra) { const c = s.sombra; g.drawImage(c, x - r * 1.6, y - r * 1.6, c.width * q, c.height * q); }
    const m = s.m * q * esc; g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(s.base, -m, -m, m * 2, m * 2); g.restore(); g.drawImage(s.luz, x - m, y - m, m * 2, m * 2);
  }
  // ---- ball / little dice
  function bola(g, tipo, x, y, r, a, z, e) {
    const h = z * e; g.fillStyle = `rgba(14,16,6,${0.42 - Math.min(0.2, z * 0.02)})`; g.beginPath(); g.ellipse(x + r * 0.45 + h * 0.8, y + r * 0.4 + h * 0.65, r * (1.05 + z * 0.03), r * (0.98 + z * 0.03), 0.6, 0, TAU); g.fill();
    const R = r * (1 + z * 0.045); y -= h * 0.35;
    if (tipo === 'dado') { g.save(); g.translate(x, y); g.rotate(a); const l = R * 0.92; g.fillStyle = '#d9cfb6'; g.beginPath(); g.roundRect(-l, -l, l * 2, l * 2, l * 0.35); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-l * 0.84, -l * 0.84, l * 1.68, l * 1.68, l * 0.3); g.fill(); g.fillStyle = '#c23028'; circ(g, 0, 0, l * 0.32); g.fill(); g.restore(); return; }
    let q = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); q.addColorStop(0, '#ffffff'); q.addColorStop(0.55, '#f6efe0'); q.addColorStop(1, '#a89a80'); g.fillStyle = q; circ(g, x, y, R); g.fill();
    g.save(); circ(g, x, y, R); g.clip(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(38,34,36,.86)'; estrela(g, 0, 0, R * 0.36, 5, 0.81); g.fill(); for (let i = 0; i < 5; i++) { const b = -Math.PI / 2 + i * TAU / 5; circ(g, Math.cos(b) * R * 1.02, Math.sin(b) * R * 1.02, R * 0.27); g.fill(); } g.restore();
  }
  // ---- matchbox keeper: w,h half sizes on screen
  function goleiro(g, t, x, y, w, h, alt, deitado) {
    const sx = alt * 0.5, sy = alt * 0.42; g.fillStyle = 'rgba(14,16,6,.34)'; g.beginPath(); g.moveTo(x - w, y + h); g.lineTo(x - w + sx * 1.5, y + h + sy * 1.5); g.lineTo(x + w + sx * 1.5, y + h + sy * 1.5); g.lineTo(x + w + sx * 1.5, y - h + sy * 1.5); g.lineTo(x + w, y - h); g.lineTo(x + w, y + h); g.fill();
    const dx = -alt * 0.12, dy = -alt * 0.3; g.fillStyle = cor(t.c1, 1, -0.45); g.fillRect(x - w, y - h, 2 * w, 2 * h); g.fillStyle = '#4a3024'; g.beginPath(); g.moveTo(x - w, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w + dx, y + h + dy); g.lineTo(x - w + dx, y + h + dy); g.fill(); g.fillStyle = cor(t.c1, 1, -0.55); g.beginPath(); g.moveTo(x + w, y - h); g.lineTo(x + w, y + h); g.lineTo(x + w + dx, y + h + dy); g.lineTo(x + w + dx, y - h + dy); g.fill();
    g.save(); g.translate(x + dx, y + dy); g.fillStyle = cor(t.c1); g.fillRect(-w, -h, 2 * w, 2 * h); const comp = deitado ? h : w, larg = deitado ? w : h; if (deitado) g.rotate(Math.PI / 2);
    g.fillStyle = cor(t.c2); g.fillRect(-comp * 0.62, -larg, comp * 1.24, larg * 2); g.fillStyle = cor(t.c3); g.fillRect(-comp * 0.68, -larg, comp * 0.06, larg * 2); g.fillRect(comp * 0.62, -larg, comp * 0.06, larg * 2); escudo(g, t.escudo, larg * 0.78, t.nome); g.restore();
    g.strokeStyle = 'rgba(255,250,225,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - w + dx, y + h + dy); g.lineTo(x - w + dx, y - h + dy); g.lineTo(x + w + dx, y - h + dy); g.stroke();
  }
  /** pick (palheta): amber celluloid disc */
  function palheta(g, x, y, r) {
    g.fillStyle = 'rgba(14,16,6,.25)'; circ(g, x + r * 0.45, y + r * 0.4, r); g.fill(); let q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, 'rgba(255,214,120,.92)'); q.addColorStop(0.75, 'rgba(226,150,40,.86)'); q.addColorStop(1, 'rgba(150,80,10,.95)'); g.fillStyle = q; circ(g, x, y, r); g.fill();
    g.strokeStyle = 'rgba(255,250,220,.85)'; g.lineWidth = Math.max(1, r * 0.1); g.beginPath(); g.arc(x, y, r * 0.84, Math.PI * 0.95, Math.PI * 1.6); g.stroke();
  }
  const mini = (t, n, px, cv = novo(px * 2.6)) => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); porBotao(g, t, n, cv.width * 0.44, cv.height * 0.44, px, 0, 1, true, 1); return cv; };
  return { TAU, SX, SY, novo, cor, claro, contra, circ, estrela, padrao, escudo, simbolo, forma, botao, porBotao, bola, goleiro, palheta, mini, limpar: () => cache.clear() };
})();
