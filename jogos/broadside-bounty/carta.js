// A carta náutica: papel com dobras, mar em aguada, ilhas, quadriculado, régua e ondas a pena que se mexem devagar.
// O que não muda é pintado uma vez numa folha guardada; por quadro só entram as ondas, a névoa e o que está vivo.
const Carta = (() => {
  'use strict';
  const TINTA = '#1c2b35', VERM = '#b02e1c', OCRE = '#c18b22', CREME = '#e9e6d2', PI2 = Math.PI * 2, IMG = {};
  const AGUAS = [{ mar: '#4f98a0', funda: '#2c6f7d', terra: '#dcd2a4' }, { mar: '#3f8291', funda: '#245c6b', terra: '#d3cf9f' }, { mar: '#7fa3a0', funda: '#4e7a7c', terra: '#cfcdb2' }, { mar: '#2f6d86', funda: '#1c4a63', terra: '#d2c698' }];
  const jit = (s) => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, nova = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const carregar = (ids) => Promise.all(ids.map((n) => Comum.imagem(`arte/${n}.webp`).then((i) => { IMG[n] = i; }).catch(() => {})));
  /** traço de pena, um pouco trêmulo */
  function pena(g, x1, y1, x2, y2, s = 1, a = 1.1) { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14)); g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, m = i && i < n ? a : 0; g.lineTo(x1 + (x2 - x1) * t + (jit(s + i) - 0.5) * 2 * m, y1 + (y2 - y1) * t + (jit(s + i + 50) - 0.5) * 2 * m); } g.stroke(); }
  function mancha(g, x, y, r, cor, s, a) { g.globalAlpha = a; g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = (i % 26) / 26 * PI2, q = r * (0.78 + 0.22 * Math.sin(t * 3 + s) + 0.1 * jit(s + (i % 26))); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.fill(); g.globalAlpha = 1; }
  function rosa(g, x, y, r, cor = TINTA) {
    g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = cor; g.lineWidth = Math.max(0.8, r / 40); for (const q of [0.62, 0.68]) { g.beginPath(); g.arc(0, 0, r * q, 0, PI2); g.stroke(); }
    for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * PI2 / 32); g.beginPath(); g.moveTo(0, -r * 0.62); g.lineTo(0, -r * (i % 2 ? 0.65 : 0.68)); g.stroke(); g.restore(); }
    for (let i = 0; i < 16; i++) { const l = i % 4 === 0 ? 1 : i % 2 === 0 ? 0.74 : 0.5, w = i % 2 ? 0.05 : 0.13; g.save(); g.rotate(i * Math.PI / 8); g.beginPath(); g.moveTo(0, -r * l); g.lineTo(r * w, -r * w * 1.3); g.lineTo(0, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, -r * l); g.lineTo(-r * w, -r * w * 1.3); g.lineTo(0, 0); g.closePath(); g.stroke(); g.restore(); }
    g.restore();
  }
  // ---------- terra: contorno torto fechado, com linhas de costa que se afastam
  function contorno(s, rx, ry, lobos = 3) { const p = []; for (let i = 0; i < 44; i++) { const t = i / 44 * PI2, q = 0.74 + 0.13 * Math.sin(t * 2 + s) + 0.08 * Math.sin(t * lobos + s * 2.3) + 0.05 * Math.sin(t * 7 + s * 4) + 0.045 * jit(s * 7 + i); p.push([Math.cos(t) * rx * q, Math.sin(t) * ry * q]); } return p; }
  function fecha(g, p, k = 1, m = 0) { g.beginPath(); const n = p.length, q = (i) => { const [x, y] = p[(i + n) % n], d = Math.hypot(x, y) || 1; return [x * k + x / d * m, y * k + y / d * m]; }; for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1); if (!i) g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); else g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.quadraticCurveTo(...q(0), (q(0)[0] + q(1)[0]) / 2, (q(0)[1] + q(1)[1]) / 2); }
  function ilha(g, x, y, rx, ry, s, terra, { morros = 3, mato = 8 } = {}) {
    const p = contorno(s, rx, ry); g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.strokeStyle = '#e9f1e6'; for (const [m, a, w] of [[15, 0.16, 7], [8, 0.3, 6]]) { g.globalAlpha = a; g.lineWidth = w; fecha(g, p, 1, m); g.stroke(); }
    g.strokeStyle = TINTA; for (const [m, a] of [[4, 0.5], [8.5, 0.32], [14, 0.2]]) { g.globalAlpha = a; g.lineWidth = 0.9; fecha(g, p, 1, m); g.stroke(); }
    g.globalAlpha = 1; fecha(g, p); g.fillStyle = terra; g.fill(); g.save(); g.clip(); mancha(g, -rx * 0.2, ry * 0.25, Math.min(rx, ry) * 0.75, '#8fa06a', s, 0.42); mancha(g, rx * 0.4, -ry * 0.2, Math.min(rx, ry) * 0.5, '#b99a5c', s + 2, 0.3); g.restore();
    g.lineWidth = 1.7; g.strokeStyle = TINTA; fecha(g, p); g.stroke();
    const e = Math.min(rx, ry), alt = Math.min(20, e * 0.42); g.lineCap = 'round'; g.save(); fecha(g, p, 1, -1); g.clip(); const m = []; for (let i = 0; i < morros; i++) m.push([(jit(s + i * 3) - 0.5) * rx * 0.95, (jit(s + i * 5 + 1) - 0.62) * ry * 0.7, alt * (0.7 + jit(s + i) * 0.5)]); m.sort((a, b) => a[1] - b[1]);
    for (const [mx, my, h] of m) { g.beginPath(); g.moveTo(mx - h, my + h * 0.3); g.quadraticCurveTo(mx - h * 0.4, my - h * 0.75, mx, my - h * 0.7); g.quadraticCurveTo(mx + h * 0.5, my - h * 0.6, mx + h, my + h * 0.3); g.fillStyle = '#c9bd86'; g.fill(); g.lineWidth = 1.3; g.stroke(); g.lineWidth = 0.8; for (let i = 1; i < 6; i++) { const u = i / 6; g.beginPath(); g.moveTo(mx + h * u * 0.75, my - h * (0.62 - u * 0.55)); g.lineTo(mx + h * (u * 0.8 - 0.18), my + h * 0.24); g.stroke(); } }
    for (let i = 0; i < mato; i++) { const mx = (jit(s * 2 + i * 7) - 0.5) * rx * 1.05, my = ry * (0.05 + jit(s * 3 + i) * 0.38), r = 2.6 + jit(i + s) * 1.8; g.beginPath(); g.arc(mx, my - r, r, 0, PI2); g.fillStyle = '#6f8a55'; g.fill(); g.lineWidth = 0.9; g.stroke(); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my + r * 0.8); g.stroke(); } g.restore();
    g.restore();
  }
  /** pedra vista de cima, com espuma e linhas de costa */
  function recife(g, x, y, c, s) {
    g.save(); g.translate(x, y); g.lineJoin = 'round'; const p = contorno(s * 1.7 + 3, c * 0.42, c * 0.36, 4);
    g.strokeStyle = '#eef4ea'; g.globalAlpha = 0.55; g.lineWidth = c * 0.08; fecha(g, p, 1, c * 0.05); g.stroke(); g.strokeStyle = TINTA; g.globalAlpha = 0.4; g.lineWidth = 0.9; fecha(g, p, 1, c * 0.1); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = '#6c766f'; fecha(g, p); g.fill(); g.lineWidth = 1.7; g.stroke(); g.save(); fecha(g, p); g.clip(); g.fillStyle = '#a3a994'; g.beginPath(); g.moveTo(-c * 0.5, -c * 0.5); g.lineTo(c * 0.28, -c * 0.5); g.lineTo(c * 0.05, -c * 0.02); g.lineTo(-c * 0.1, c * 0.1); g.lineTo(-c * 0.5, c * 0.12); g.fill(); g.fillStyle = '#cfd0ba'; g.beginPath(); g.moveTo(-c * 0.2, -c * 0.2); g.lineTo(c * 0.04, -c * 0.22); g.lineTo(-c * 0.02, -c * 0.06); g.lineTo(-c * 0.18, -c * 0.02); g.fill(); g.lineWidth = 1.1; g.beginPath(); g.moveTo(c * 0.28, -c * 0.5); g.lineTo(c * 0.05, -c * 0.02); g.lineTo(-c * 0.1, c * 0.1); g.lineTo(-c * 0.5, c * 0.12); g.moveTo(c * 0.05, -c * 0.02); g.lineTo(c * 0.16, c * 0.4); g.stroke(); g.lineWidth = 0.8; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(c * (0.12 + i * 0.05), c * (-0.05 + i * 0.03)); g.lineTo(c * (0.05 + i * 0.05), c * (0.12 + i * 0.03)); g.stroke(); } g.restore(); g.restore();
  }
  // ---------- medidas da folha
  const m = { c: 60, x0: 0, y0: 0, F: { x: 0, y: 0, w: 1, h: 1 }, n: 5, l: 5 }; let folha = null, ondas = [];
  const em = (X, Y) => [m.x0 + X * m.c, m.y0 + Y * m.c, m.c], de = (x, y) => [(x - m.x0) / m.c, (y - m.y0) / m.c];
  const FAIXA = 1.78; // água do jogador, em casas, abaixo do quadriculado
  function enquadrar(W, H, topo, base, n, l) {
    const R = 13, alt = base - topo, larg = Math.min(W - 12, Math.max(330, alt * 0.86)), c = Math.min((larg - R * 2 - 10) / n, (alt - R * 2 - 6) / (l + FAIXA), 92); Object.assign(m, { c, n, l, W, H }); const usa = n * c + R * 2 + 10, w = Math.min(larg, Math.max(usa, W < 600 ? larg : usa + 120));
    m.F = { x: (W - w) / 2, y: topo, w, h: alt }; m.R = R; m.x0 = (W - n * c) / 2; const sobra = alt - R * 2 - (l + FAIXA) * c; m.sobra = sobra; m.y0 = topo + R + 3 + Math.max(0, sobra - 6) * 0.86;
  }
  function mar(g, x, y, w, h, A, s) { // aguada: base, manchas claras e fundas, grão da pintura
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = A.mar; g.fillRect(x, y, w, h); if (IMG.mar) { const k = Math.max(w, h) / IMG.mar.width * 1.05; g.globalAlpha = 0.34; g.drawImage(IMG.mar, x, y, IMG.mar.width * k, IMG.mar.height * k); g.globalAlpha = 1; }
    for (let i = 0; i < 26; i++) mancha(g, x + jit(i + s) * w, y + jit(i + 7 + s) * h, w * (0.1 + jit(i + 2) * 0.22), i % 3 ? A.funda : '#d5e6d8', i + s, i % 3 ? 0.1 : 0.12);
    for (let i = 0; i < 9; i++) { g.globalAlpha = 0.13; g.strokeStyle = A.funda; g.lineWidth = 2.5; fecha(g, contorno(i + s, w * (0.13 + jit(i) * 0.16), h * (0.06 + jit(i + 3) * 0.1))); g.save(); g.translate(x + jit(i * 3 + s) * w, y + jit(i * 5 + s) * h); fecha(g, contorno(i + s, w * (0.13 + jit(i) * 0.16), h * (0.06 + jit(i + 3) * 0.1))); g.stroke(); g.restore(); } g.globalAlpha = 1; g.restore();
  }
  function papelSobre(g, w, h, a = 1) { if (!IMG.papel) return; g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; const i = IMG.papel, k = Math.max(w / i.width, h / i.height); g.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); g.restore(); }
  function manchasPapel(g, W, H) { g.fillStyle = '#dcdcc6'; g.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) mancha(g, jit(i) * W, jit(i + 9) * H, 60 + jit(i + 3) * 160, i % 3 ? '#f2f0de' : '#a99f78', i, 0.1); const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.hypot(W, H) * 0.56); q.addColorStop(0, '#6b5a2a00'); q.addColorStop(1, '#6b5a2a55'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  /** pinta a folha inteira de uma fase */
  function pintar(agua, s, nome, pedras) {
    const { W, H, F, R, c, x0, y0, n, l } = m, k = Math.min(devicePixelRatio || 1, 2), A = AGUAS[agua]; folha = nova(W * k, H * k); const g = folha.getContext('2d'); g.scale(k, k); g.lineCap = 'round'; manchasPapel(g, W, H);
    const x = F.x + R, y = F.y + R, w = F.w - R * 2, h = F.h - R * 2; g.fillStyle = '#0002'; g.fillRect(F.x + 2, F.y + 3, F.w, F.h); mar(g, x, y, w, h, A, s);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const rx = x0 + n * c * 0.5, ry = y0 + l * c * 0.5; g.strokeStyle = TINTA; g.globalAlpha = 0.13; g.lineWidth = 0.9; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.02; pena(g, rx, ry, rx + Math.cos(a) * 1400, ry + Math.sin(a) * 1400, i, 0.5); } g.globalAlpha = 1; g.save(); g.globalAlpha = 0.13; rosa(g, rx, ry, Math.min(n, l) * c * 0.42); g.restore();
    let rotulo = null; const topo = y0 - y; if (topo > 34) { // terra ao longe, na sobra de cima
      const e = Math.min(1, topo / 110), lado = s % 2 ? 1 : -1, ax = lado > 0 ? x + w : x; ilha(g, ax - lado * w * 0.1, y + topo * 0.2, w * 0.3 * (0.6 + e * 0.4), topo * 0.82, s % 9 + 1, A.terra, { morros: 4, mato: 10 }); const orn = topo > 90 && IMG[s % 2 ? 'serpente' : 'vento']; if (orn) { const lw = w * 0.26, q = lw / orn.width; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; g.drawImage(orn, ax - lado * w * 0.76 - lw / 2, y + 10, lw, orn.height * q); g.restore(); } else if (topo > 62) ilha(g, ax - lado * w * 0.74, y + topo * 0.36, w * 0.085, topo * 0.26, s % 7 + 4, A.terra, { morros: 1, mato: 2 });
      if (nome && topo > 62) { g.fillStyle = TINTA; g.globalAlpha = 0.95; rotulo = [ax - lado * w * 0.56, y + topo * 0.78]; g.font = `700 ${Math.min(27, w * 0.066)}px Titulo, serif`; g.textAlign = 'center'; g.fillText(nome, ax - lado * w * 0.56, y + topo * 0.78); g.globalAlpha = 1; } }
    g.fillStyle = '#eaf3e4'; g.globalAlpha = 0.13; g.fillRect(x0, y0, n * c, l * c); g.globalAlpha = 1;
    g.strokeStyle = TINTA; for (let i = 0; i <= n; i++) { g.globalAlpha = i % n ? 0.42 : 0.75; g.lineWidth = i % n ? 1.1 : 1.8; pena(g, x0 + i * c, y0, x0 + i * c, y0 + l * c, i * 9 + s, 0.8); } for (let i = 0; i <= l; i++) { g.globalAlpha = i % l ? 0.42 : 0.75; g.lineWidth = i % l ? 1.1 : 1.8; pena(g, x0, y0 + i * c, x0 + n * c, y0 + i * c, i * 7 + s + 90, 0.8); }
    g.globalAlpha = 0.28; g.lineWidth = 1.2; g.setLineDash([2, 6]); for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x0 + i * c, y0 + l * c + 6); g.lineTo(x0 + i * c, y0 + (l + FAIXA) * c); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
    for (const p of pedras) { const [px, py] = p.split(',').map(Number); recife(g, x0 + (px + 0.5) * c, y0 + (py + 0.5) * c, c, px * 7 + py + 1); }
    g.restore();
    // régua preta e branca
    g.fillStyle = CREME; g.fillRect(F.x, F.y, F.w, R); g.fillRect(F.x, F.y + F.h - R, F.w, R); g.fillRect(F.x, F.y, R, F.h); g.fillRect(F.x + F.w - R, F.y, R, F.h); g.fillStyle = TINTA; const nx = Math.round(F.w / (c / 2) / 2) * 2, ny = Math.round(F.h / (c / 2) / 2) * 2; for (let i = 0; i < nx; i += 1) { const a = F.x + R + (F.w - R * 2) / nx * i, b = (F.w - R * 2) / nx; g.fillRect(a, i % 2 ? F.y + 3 : F.y + F.h - R + 3, b, R - 7); } for (let i = 0; i < ny; i++) { const a = F.y + R + (F.h - R * 2) / ny * i, b = (F.h - R * 2) / ny; g.fillRect(i % 2 ? F.x + 3 : F.x + F.w - R + 3, a, R - 7, b); }
    g.strokeStyle = TINTA; g.lineWidth = 1.6; g.strokeRect(F.x + 0.8, F.y + 0.8, F.w - 1.6, F.h - 1.6); g.lineWidth = 2; g.strokeRect(x - 1, y - 1, w + 2, h + 2);
    papelSobre(g, W, H, 0.9);
    semear(x, y, w, h, s, (a, b) => (topo > 34 && b < y0 - 6 && ondas.length % 4) || (rotulo && Math.abs(a - rotulo[0]) < w * 0.24 && Math.abs(b - rotulo[1] + 8) < 26) || pedras.some((p) => { const [px, py] = p.split(',').map(Number); return Math.hypot(a + 8 - x0 - (px + 0.5) * c, b - y0 - (py + 0.5) * c) < c * 0.55; }));
  }
  /** ondas a pena: posições fixas, evitando se encostar */
  function semear(x, y, w, h, s, foge = () => false) {
    ondas = []; const r = Comum.sorte(s * 31 + 7), quer = Math.min(150, w * h / 1500); for (let t = 0; t < 1400 && ondas.length < quer; t++) { const a = x + 12 + r() * (w - 34), b = y + 10 + r() * (h - 18); if (foge(a, b)) continue; if (ondas.some((o) => Math.abs(o.x - a) < 36 && Math.abs(o.y - b) < 13)) continue; ondas.push({ x: a, y: b, f: r() * 6.28, w: 6 + r() * 4.5, q: 2 + (r() * 2 | 0), v: 0.5 + r() * 0.35 }); }
  }
  /** ondas vivas: cada uma cresce, desliza um pouco e some, como se a pena a refizesse */
  function vivo(g, T, vento = 0) {
    for (const faixa of [0, 1, 2]) { const a = [0.2, 0.36, 0.5][faixa]; for (const luz of [1, 0]) { g.beginPath(); for (const o of ondas) { const u = Math.sin(T * o.v + o.f), f = u < -0.35 ? -1 : u < 0.2 ? 0 : u < 0.7 ? 1 : 2; if (f !== faixa) continue; const cr = 0.55 + 0.45 * u, dx = Math.sin(T * o.v * 0.5 + o.f) * 5 + vento * ((T * 9 + o.f * 20) % 14), h = 3.4 * (0.5 + cr * 0.6), y = o.y + (luz ? 2.1 : 0) - cr * 1.2; let x = o.x + dx; g.moveTo(x, y); for (let i = 0; i < o.q; i++) { g.quadraticCurveTo(x + o.w * 0.5, y - h * 1.7, x + o.w, y); x += o.w; } } g.strokeStyle = luz ? '#e6f1e6' : '#173e4b'; g.globalAlpha = luz ? a * 0.8 : a; g.lineWidth = luz ? 1.5 : 1.2; g.stroke(); } } g.globalAlpha = 1;
  }
  /** névoa: nuvens de gravura sobre as casas, contorno único */
  function nevoa(g, casas, T) {
    const b = []; for (const q of casas) { const [x, y] = q.split(',').map(Number); b.push([m.x0 + (x + 0.5) * m.c, m.y0 + (y + 0.5) * m.c, m.c * 0.44]); for (let i = 0; i < 6; i++) { const s = x * 13 + y * 31 + i * 5; b.push([m.x0 + (x + 0.14 + jit(s) * 0.72) * m.c + Math.sin(T * 0.35 + s) * m.c * 0.05, m.y0 + (y + 0.2 + jit(s + 2) * 0.64) * m.c + Math.cos(T * 0.28 + s) * m.c * 0.03, m.c * (0.23 + jit(s + 3) * 0.1)]); } }
    const camada = (cor, d, dx, dy) => { g.fillStyle = cor; g.beginPath(); for (const [x, y, r] of b) { g.moveTo(x + r + d + dx, y + dy); g.arc(x + dx, y + dy, r + d, 0, PI2); } g.fill(); };
    camada('#12303a33', 1, 4, 7); camada(TINTA, 1.4, 0, 0); camada('#c3cdc4', 0, 0, 0); camada('#e4e8da', -m.c * 0.035, -m.c * 0.02, -m.c * 0.035);
    g.strokeStyle = TINTA; g.globalAlpha = 0.34; g.lineWidth = 1; for (let i = 0; i < b.length; i += 2) { const [x, y, r] = b[i]; g.beginPath(); g.arc(x, y, r * 0.62, 0.3, 2.2); g.stroke(); g.beginPath(); g.arc(x - r * 0.05, y, r * 0.42, 0.5, 1.9); g.stroke(); } g.globalAlpha = 1;
  }
  /** fundo comprido da tela de fases */
  function rota(cv, w, h, pts) {
    const k = Math.min(devicePixelRatio || 1, 1.6); cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d'); g.scale(k, k); const q = h / 4;
    for (let i = 0; i < 4; i++) mar(g, 0, i * q, w, q + 1, AGUAS[i], i * 5 + 2); for (let i = 1; i < 4; i++) { const f = g.createLinearGradient(0, i * q - 70, 0, i * q + 2); f.addColorStop(0, AGUAS[i].mar + '00'); f.addColorStop(1, AGUAS[i].mar); g.fillStyle = f; g.fillRect(0, i * q - 70, w, 71); const f2 = g.createLinearGradient(0, i * q, 0, i * q + 90); f2.addColorStop(0, AGUAS[i].mar); f2.addColorStop(1, AGUAS[i].mar + '00'); g.fillStyle = f2; g.fillRect(0, i * q, w, 90); }
    g.lineCap = 'round'; g.strokeStyle = TINTA; g.globalAlpha = 0.12; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const y = jit(i) * h, a = jit(i + 4) * 3; pena(g, w / 2 - Math.cos(a) * 900, y - Math.sin(a) * 900, w / 2 + Math.cos(a) * 900, y + Math.sin(a) * 900, i, 0.6); } g.globalAlpha = 1;
    const r = Comum.sorte(77), pos = []; for (let t = 0; t < 900 && pos.length < 26; t++) { const x = r() < 0.5 ? r() * w * 0.2 : w - r() * w * 0.2, y = 60 + r() * (h - 110), e = 24 + r() * 44; if (pts.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) < e + 46) || pos.some(([a, b, z]) => Math.hypot(a - x, b - y) < e + z + 26)) continue; pos.push([x, y, e]); }
    pos.forEach(([x, y, e], i) => ilha(g, x, y, e * 1.35, e, i + 2, AGUAS[Math.min(3, Math.floor(y / q))].terra, { morros: e > 40 ? 3 : 1, mato: e > 40 ? 6 : 3 }));
    g.strokeStyle = '#173e4b'; g.lineWidth = 1.2; for (let i = 0; i < h / 9; i++) { const x = r() * w, y = r() * h; if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < 44) || pos.some(([a, b, z]) => Math.hypot(a - x, b - y) < z * 1.4 + 12)) continue; g.globalAlpha = 0.18 + r() * 0.25; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 6, x + 8, y); g.quadraticCurveTo(x + 12, y - 6, x + 16, y); g.stroke(); } g.globalAlpha = 1;
    if (IMG.papel) { g.globalCompositeOperation = 'multiply'; const i = IMG.papel, a = w / i.width * i.height; for (let y = 0; y < h; y += a) g.drawImage(i, 0, y, w, a + 1); g.globalCompositeOperation = 'source-over'; }
  }
  return { TINTA, VERM, OCRE, CREME, IMG, m, FAIXA, AGUAS, mar, semear, carregar, enquadrar, pintar, vivo, nevoa, rota, em, de, pena, mancha, rosa, ilha, contorno, fecha, jit, nova, manchasPapel, papelSobre, get folha() { return folha; } };
})();
