// Navios vistos de cima, sempre, desenhados em camadas: sombra, casco com convés (guardado numa folha), mastros, vergas e velas (vivas).
// Medidas em casas; proa para +x. As velas giram um pouco depois do casco (verga) e se deslocam quando ele inclina (rola).
const Navio = (() => {
  'use strict';
  const TINTA = '#1c2b35', PI2 = Math.PI * 2, jit = (s) => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const T = {
    chalupa: { L: 1.66, W: 0.25, casco: '#7a4a2a', borda: '#d2a566', conves: '#cfa870', vela: '#c96a45', velaS: '#9c4530', mastros: [[0.1, 0.42, 2]], canhoes: 2, latina: true },
    fragata: { L: 2.68, W: 0.29, casco: '#243942', borda: '#e6d6a8', conves: '#c79f68', vela: '#f1ead4', velaS: '#c9bf9f', mastros: [[-0.78, 0.38, 2], [0.02, 0.47, 3], [0.8, 0.41, 2]], canhoes: 5, bote: true, latina: true },
    galeao: { L: 3.62, W: 0.37, casco: '#7e2824', borda: '#dca945', conves: '#c2965c', vela: '#f0e2c0', velaS: '#c6ae80', risca: '#b02e1c', mastros: [[-1.22, 0.38, 2], [-0.42, 0.52, 3], [0.45, 0.55, 3], [1.18, 0.44, 2]], canhoes: 7, bote: true, latina: true, castelo: 0.24 },
    veloz: { L: 1.76, W: 0.2, casco: '#27496f', borda: '#dfe2d2', conves: '#cda974', vela: '#e8ebe0', velaS: '#aebbbd', risca: '#27496f', mastros: [[-0.36, 0.38, 2], [0.3, 0.4, 2]], canhoes: 2 },
    tesouro: { L: 1.68, W: 0.32, casco: '#8a5a24', borda: '#e9bd4c', conves: '#c89a5c', vela: '#eccb72', velaS: '#bd9238', mastros: [[-0.42, 0.36, 1], [0.44, 0.42, 2]], canhoes: 0, arcas: true, castelo: 0.24 },
    brulote: { L: 0.94, W: 0.2, casco: '#4a3426', borda: '#8d6a47', conves: '#6e4f35', vela: '#8c6a50', velaS: '#5c4030', mastros: [[0.06, 0.26, 1]], canhoes: 0, barris: true },
    meu: { L: 1.46, W: 0.27, casco: '#1d6a6b', borda: '#efe6cc', conves: '#d3ab70', vela: '#faf6e8', velaS: '#ccc7af', mastros: [[-0.26, 0.42, 2], [0.32, 0.45, 2]], canhoes: 3, latina: true, flamula: '#c8321d' },
  };
  // frota do Clássico: nau de 5 casas, brigue de 3 e a minha frota, com o casco verde-água e a flâmula vermelha
  T.nau = { ...T.galeao, L: 4.64, W: 0.4, casco: '#2b2f45', risca: undefined, vela: '#efe3c6', velaS: '#bfa877', mastros: [[-1.72, 0.38, 2], [-0.9, 0.5, 3], [0, 0.56, 3], [0.9, 0.52, 3], [1.7, 0.42, 2]], canhoes: 9 };
  T.brigue = { ...T.fragata, casco: '#5d3a22', borda: '#e0b872', vela: '#e3c79a', velaS: '#b08c5a', mastros: [[-0.5, 0.42, 3], [0.55, 0.44, 3]], canhoes: 4 };
  T.assombro = { ...T.galeao, casco: '#2a5a50', borda: '#b6e6c8', conves: '#7fae95', vela: '#c4efd4', velaS: '#7fbd9f', risca: undefined };
  for (const q of ['nau', 'galeao', 'fragata', 'brigue', 'chalupa']) T['m-' + q] = { ...T[q], casco: q === 'brigue' ? '#2f7f74' : '#1d6a6b', borda: '#efe6cc', conves: '#d3ab70', vela: '#faf6e8', velaS: '#ccc7af', risca: undefined, flamula: '#c8321d' };
  T.fantasma = { ...T.fragata, casco: '#2a5a50', borda: '#b6e6c8', conves: '#7fae95', vela: '#c4efd4', velaS: '#7fbd9f' };
  /** contorno do casco; k encolhe para dentro (borda, convés) */
  function casco(g, t, u, k = 0) { const a = t.L / 2 * u - k * u, w = t.W * u - k * u; g.beginPath(); g.moveTo(-a, -w * 0.66); g.bezierCurveTo(-a * 0.75, -w * 0.98, -a * 0.3, -w * 1.06, a * 0.12, -w); g.bezierCurveTo(a * 0.55, -w * 0.92, a * 0.84, -w * 0.5, a, 0); g.bezierCurveTo(a * 0.84, w * 0.5, a * 0.55, w * 0.92, a * 0.12, w); g.bezierCurveTo(-a * 0.3, w * 1.06, -a * 0.75, w * 0.98, -a, w * 0.66); g.quadraticCurveTo(-a - t.W * u * 0.13, 0, -a, -w * 0.66); g.closePath(); }
  const larg = (t, x) => { const a = t.L / 2, q = x / a; return t.W * (q > 0.1 ? Math.pow(Math.max(0, 1 - Math.pow((q - 0.1) / 0.9, 2.2)), 0.72) : 1 - 0.3 * Math.pow((-q + 0.1) / 1.1, 2.4)); };
  const folhas = new Map();
  function folha(tipo, c) { // casco e convés: pintados uma vez por tamanho
    const id = tipo + Math.round(c); if (folhas.has(id)) return folhas.get(id); if (folhas.size > 40) folhas.clear(); const t = T[tipo], u = Math.max(40, c * 2.2), w = Math.ceil((t.L + 0.7) * u), h = Math.ceil((t.W * 2 + 0.34) * u), o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; const fino = u * 0.012, a = t.L / 2;
    g.strokeStyle = TINTA; g.lineWidth = u * 0.055; g.beginPath(); g.moveTo(a * u * 0.8, 0); g.lineTo((a + 0.2) * u, 0); g.stroke(); g.strokeStyle = '#9b6c3d'; g.lineWidth = u * 0.03; g.stroke(); // gurupés
    for (let i = 0; i < t.canhoes; i++) { const x = (-0.5 + (i + 0.5) / t.canhoes * 1.05) * a * 1.25; for (const l of [-1, 1]) { const y = larg(t, x) * l; g.fillStyle = TINTA; g.fillRect((x - 0.026) * u, (l > 0 ? y - 0.02 : y - 0.075) * u, 0.052 * u, 0.095 * u); g.fillStyle = '#59686c'; g.fillRect((x - 0.012) * u, (l > 0 ? y : y - 0.065) * u, 0.012 * u, 0.06 * u); } }
    casco(g, t, u); g.fillStyle = t.casco; g.fill(); g.lineWidth = u * 0.034; g.strokeStyle = TINTA; g.stroke(); g.save(); g.clip(); g.fillStyle = '#ffffff26'; g.fillRect(-w, -h, w * 2, h * 0.86); g.strokeStyle = '#0f1c2466'; g.lineWidth = fino; for (let i = 0; i < t.L * 26; i++) { const x = (-a + i / 26) * u; g.beginPath(); g.moveTo(x, t.W * u * 0.78); g.lineTo(x - u * 0.02, t.W * u * 1.1); g.stroke(); } g.restore();
    casco(g, t, u, 0.052); g.fillStyle = t.borda; g.fill(); g.lineWidth = u * 0.014; g.strokeStyle = TINTA; g.stroke();
    casco(g, t, u, 0.078); g.fillStyle = t.conves; g.fill(); g.lineWidth = u * 0.018; g.stroke(); g.save(); g.clip();
    // tábuas, com emendas e veios
    for (let i = -6; i <= 6; i++) { const y = i * 0.052; g.globalAlpha = 0.09 + jit(i + 9) * 0.1; g.fillStyle = i % 2 ? '#7a4d24' : '#fff2cf'; g.fillRect(-a * u, y * u, t.L * u, 0.052 * u); g.globalAlpha = 0.5; g.strokeStyle = '#5b3a1e'; g.lineWidth = fino * 0.8; g.beginPath(); g.moveTo(-a * u, y * u); g.lineTo(a * u, y * u); g.stroke(); for (let q = 0; q < t.L * 2.2; q++) { const x = (-a + (q + jit(i * 7 + q)) / 2.2) * u; g.beginPath(); g.moveTo(x, y * u); g.lineTo(x, (y + 0.052) * u); g.stroke(); } } g.globalAlpha = 1;
    g.lineWidth = u * 0.05; g.strokeStyle = '#4a2c1450'; g.save(); g.translate(0.02 * u, 0.03 * u); casco(g, t, u, 0.075); g.stroke(); g.restore(); // sombra da amurada
    const cx = (x, y, w2, h2, cor) => { g.fillStyle = '#3a22104d'; g.fillRect((x - w2 / 2 + 0.018) * u, (y - h2 / 2 + 0.022) * u, w2 * u, h2 * u); g.fillStyle = cor; g.fillRect((x - w2 / 2) * u, (y - h2 / 2) * u, w2 * u, h2 * u); g.strokeStyle = TINTA; g.lineWidth = u * 0.014; g.strokeRect((x - w2 / 2) * u, (y - h2 / 2) * u, w2 * u, h2 * u); };
    // tombadilho na popa e castelo na proa: degrau, roda do leme, lanterna
    const pq = t.castelo || 0.2, xp = -a + t.L * pq; g.fillStyle = '#8a5527'; g.globalAlpha = 0.35; g.fillRect(-a * u - 9, -t.W * u, t.L * pq * u + 9, t.W * 2 * u); g.globalAlpha = 1; g.strokeStyle = TINTA; g.lineWidth = u * 0.026; g.beginPath(); g.moveTo(xp * u, -t.W * u); g.lineTo(xp * u, t.W * u); g.stroke(); g.strokeStyle = t.borda; g.lineWidth = u * 0.012; g.stroke(); g.fillStyle = '#3a221055'; g.fillRect(xp * u, -t.W * u, 0.035 * u, t.W * 2 * u);
    if (t.L > 1.2) { g.strokeStyle = TINTA; g.lineWidth = u * 0.016; const lx = xp - 0.075; g.beginPath(); g.arc(lx * u, 0, 0.042 * u, 0, PI2); g.stroke(); for (let i = 0; i < 6; i++) { const q = i * PI2 / 6; g.beginPath(); g.moveTo(lx * u, 0); g.lineTo((lx + Math.cos(q) * 0.058) * u, Math.sin(q) * 0.058 * u); g.stroke(); } }
    const esc = (x, w2, h2) => { cx(x, 0, w2, h2, '#6d4524'); g.strokeStyle = '#e0c088'; g.globalAlpha = 0.6; g.lineWidth = fino * 0.7; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((x - w2 / 2 + w2 * i / 4) * u, -h2 / 2 * u); g.lineTo((x - w2 / 2 + w2 * i / 4) * u, h2 / 2 * u); g.moveTo((x - w2 / 2) * u, (-h2 / 2 + h2 * i / 4) * u); g.lineTo((x + w2 / 2) * u, (-h2 / 2 + h2 * i / 4) * u); g.stroke(); } g.globalAlpha = 1; };
    if (t.barris) for (const [x, y] of [[-0.12, -0.05], [-0.1, 0.07], [0.02, 0.0], [0.2, -0.03]]) { g.fillStyle = '#a06a36'; g.beginPath(); g.arc(x * u, y * u, 0.052 * u, 0, PI2); g.fill(); g.strokeStyle = TINTA; g.lineWidth = u * 0.016; g.stroke(); }
    else if (t.arcas) for (const [x, y] of [[-0.12, -0.1], [-0.1, 0.1], [0.1, 0.02], [0.23, -0.11], [0.22, 0.12]]) { cx(x, y, 0.13, 0.1, '#e2b13c'); g.fillStyle = '#fff3b0'; g.fillRect((x - 0.05) * u, (y - 0.032) * u, 0.1 * u, 0.018 * u); g.fillStyle = TINTA; g.fillRect((x - 0.012) * u, (y - 0.01) * u, 0.024 * u, 0.03 * u); }
    else { esc(a * 0.2 - (t.L > 2 ? 0.18 : 0.1), 0.15, 0.15); if (t.L > 2) { esc(a * 0.66, 0.12, 0.12); esc(-a * 0.36, 0.13, 0.13); } }
    if (t.bote) { const bx = -a * 0.1, by = -0.12; g.fillStyle = '#efe6cc'; g.beginPath(); g.ellipse(bx * u, by * u, 0.13 * u, 0.045 * u, 0, 0, PI2); g.fill(); g.strokeStyle = TINTA; g.lineWidth = u * 0.014; g.stroke(); g.beginPath(); g.moveTo((bx - 0.04) * u, (by - 0.04) * u); g.lineTo((bx - 0.04) * u, (by + 0.04) * u); g.moveTo((bx + 0.05) * u, (by - 0.04) * u); g.lineTo((bx + 0.05) * u, (by + 0.04) * u); g.stroke(); }
    g.restore(); // lanterna da popa e friso
    g.fillStyle = '#f2c64f'; g.strokeStyle = TINTA; g.lineWidth = u * 0.014; g.beginPath(); g.arc((-a - 0.015) * u, 0, 0.032 * u, 0, PI2); g.fill(); g.stroke();
    const r = { o, u, w, h }; folhas.set(id, r); return r;
  }
  const cores = new Map(); function cor(t, c, w, f) { const id = t.vela + t.velaS + Math.round(w) + Math.round(f * 10); let q = cores.get(id); if (!q) { if (cores.size > 90) cores.clear(); q = [t.vela, t.velaS]; cores.set(id, q); } return q; }
  /** vela redonda vista de cima: pano enfunado à frente da verga */
  function vela(g, t, w, b, c, s) {
    const [cl, es] = cor(t, c, w, b), y = w * c, f = b * c; g.beginPath(); g.moveTo(0, -y); g.bezierCurveTo(f * 0.9, -y * 0.9, f * 1.32, -y * 0.45, f * 1.32, 0); g.bezierCurveTo(f * 1.32, y * 0.45, f * 0.9, y * 0.9, 0, y); g.quadraticCurveTo(-f * 0.12, 0, 0, -y); g.closePath();
    g.fillStyle = cl; g.fill(); g.save(); g.clip(); g.fillStyle = es; g.globalAlpha *= 0.75; g.beginPath(); g.moveTo(f * 0.35, y); g.quadraticCurveTo(f * 1.12, y * 0.4, f * 1.08, -y * 0.75); g.lineTo(f * 2, -y); g.lineTo(f * 2, y); g.fill(); g.globalAlpha /= 0.75;
    if (t.risca) { g.fillStyle = t.risca; for (const k of [-0.5, 0, 0.5]) g.fillRect(-f, (k - 0.1) * y, f * 3, y * 0.2); }
    g.strokeStyle = '#5a4a2e'; g.lineWidth = Math.max(0.5, c * 0.008); g.globalAlpha *= 0.55; for (let i = -3; i <= 3; i++) { const v = i / 3.6 * y; g.beginPath(); g.moveTo(0, v); g.quadraticCurveTo(f * 0.7, v * 1.02, f * 1.4, v * 0.86); g.stroke(); } g.restore();
    g.strokeStyle = TINTA; g.lineWidth = Math.max(0.9, c * 0.02); g.beginPath(); g.moveTo(0, -y); g.bezierCurveTo(f * 0.9, -y * 0.9, f * 1.32, -y * 0.45, f * 1.32, 0); g.bezierCurveTo(f * 1.32, y * 0.45, f * 0.9, y * 0.9, 0, y); g.stroke();
    g.lineWidth = c * 0.05; g.beginPath(); g.moveTo(0, -y * 1.1); g.lineTo(0, y * 1.1); g.stroke(); g.strokeStyle = '#a87443'; g.lineWidth = c * 0.024; g.stroke();
  }
  /** o = {verga, rola (-1..1), pano (0..1 vento nas velas), alfa, afunda, dano, T} ; ang em radianos, x,y em pontos da tela, c = casa em pontos */
  function desenhar(g, tipo, x, y, ang, c, o = {}) {
    const t = T[tipo], { verga = 0, rola = 0, pano = 1, alfa = 1, afunda = 0, dano = 0, T: tp = 0, s = 1 } = o; if (alfa < 0.01) return; const a = t.L / 2, F = folha(tipo, c), so = Math.sin(ang), co = Math.cos(ang); g.save(); const A0 = alfa * (1 - Math.max(0, afunda - 0.35) / 0.65), esc = 1 - afunda * 0.16; g.lineCap = g.lineJoin = 'round';
    // sombra: o casco perto, as velas mais longe
    g.save(); g.globalAlpha = A0 * 0.3 * (1 - afunda); g.fillStyle = '#0c2630'; g.translate(x + c * 0.05, y + c * 0.08); g.rotate(ang); g.scale(esc, esc); casco(g, t, c); g.fill(); g.restore();
    g.translate(x, y); g.rotate(ang + afunda * 0.35 * (s % 2 ? 1 : -1)); g.scale(esc, esc * (1 - Math.abs(rola) * 0.06)); g.globalAlpha = A0;
    g.drawImage(F.o, -F.w / 2 / F.u * c, -F.h / 2 / F.u * c, F.w / F.u * c, F.h / F.u * c);
    for (let i = 0; i < dano; i++) { const dx = (jit(i * 3 + s) - 0.5) * t.L * 0.7 * c, dy = (jit(i * 5 + s) - 0.5) * t.W * 1.1 * c, r = c * (0.055 + jit(i + s) * 0.035); g.fillStyle = '#1a1512'; g.beginPath(); for (let q = 0; q < 9; q++) { const an = q / 9 * PI2, z = r * (q % 2 ? 0.62 : 1.15); g.lineTo(dx + Math.cos(an) * z, dy + Math.sin(an) * z); } g.fill(); }
    // sombra das velas sobre o convés e a água (direção fixa na tela)
    const sx = (0.085 * co + 0.12 * so) * c, sy = (-0.085 * so + 0.12 * co) * c, bal = rola * 0.16 * c, cai = afunda * 0.5; g.fillStyle = '#132a33'; g.globalAlpha = A0 * 0.24; for (const [mx, mw] of t.mastros) { g.save(); g.translate(mx * c + sx, bal * 0.4 + sy); g.rotate(verga); const w = mw * c, f = 0.2 * pano * c; g.beginPath(); g.moveTo(0, -w); g.quadraticCurveTo(f * 2, 0, 0, w); g.quadraticCurveTo(-f * 0.2, 0, 0, -w); g.fill(); g.restore(); } g.globalAlpha = A0;
    // brandais
    g.strokeStyle = TINTA; g.lineWidth = Math.max(0.5, c * 0.009); g.globalAlpha = A0 * 0.65; for (const [mx] of t.mastros) for (const l of [-1, 1]) for (const d of [-0.07, 0, 0.07]) { g.beginPath(); g.moveTo(mx * c, bal * 0.7); g.lineTo((mx - 0.06 + d) * c, larg(t, mx) * l * c * 0.93); g.stroke(); } g.globalAlpha = A0;
    // bujarronas entre o gurupés e o mastro da frente
    const fr = t.mastros[t.mastros.length - 1]; if (!t.barris) for (const [p, q] of [[a + 0.18, 0.13], [a - 0.02, 0.1]]) { const mx = (fr[0] + 0.1) * c, lado = verga >= 0 ? 1 : -1; g.beginPath(); g.moveTo(p * c, 0); g.quadraticCurveTo((p * c + mx) / 2, (q + 0.07) * lado * c * pano, mx, bal * 0.8 + 0.09 * lado * c); g.quadraticCurveTo((p * c + mx) / 2, 0.02 * lado * c, p * c, 0); g.fillStyle = t.vela; g.fill(); g.strokeStyle = TINTA; g.lineWidth = Math.max(0.7, c * 0.014); g.stroke(); }
    // vela latina na popa
    if (t.latina) { const p0 = t.mastros[0][0] - 0.02, p1 = -a - 0.02; g.save(); g.translate(p0 * c, bal * 0.5); g.rotate(-verga * 0.8 + 0.06); const l = (p1 - p0) * c * (t.L < 2 ? 0.86 : 1), k = 0.1 * c * (verga >= 0 ? -1 : 1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, k * 1.6, l, 0); g.quadraticCurveTo(l * 0.5, -k * 0.1, 0, 0); g.fillStyle = t.vela; g.fill(); g.strokeStyle = TINTA; g.lineWidth = Math.max(0.8, c * 0.016); g.stroke(); g.lineWidth = c * 0.034; g.beginPath(); g.moveTo(0, 0); g.lineTo(l, 0); g.stroke(); g.strokeStyle = '#a87443'; g.lineWidth = c * 0.016; g.stroke(); g.restore(); }
    // mastros, de trás para a frente: cada andar é menor, mais alto e desloca mais quando o navio inclina
    t.mastros.forEach(([mx, mw, n], i) => { for (let q = 0; q < n; q++) { const w = mw * [1, 0.74, 0.5][q], b = (0.2 - q * 0.035) * (0.35 + 0.65 * pano) * (1 + 0.05 * Math.sin(tp * 1.7 + i + q)); g.save(); g.translate((mx + q * 0.012 - cai * 0.1 * i) * c, bal * [0.45, 0.8, 1.1][q]); g.rotate(verga * (1 + q * 0.12) + cai * (i % 2 ? 0.6 : -0.5)); vela(g, t, w, b, c, i * 3 + q); g.restore(); }
      const by = bal * 1.15; g.fillStyle = '#c08a4e'; g.strokeStyle = TINTA; g.lineWidth = Math.max(0.8, c * 0.018); g.beginPath(); g.arc(mx * c, by, c * 0.042, 0, PI2); g.fill(); g.stroke();
      if (i === (t.mastros.length >> 1) || t.flamula) { const v = tp * 5 + i, L = (t.flamula ? 0.36 : 0.27) * c; g.beginPath(); g.moveTo(mx * c, by - c * 0.022); g.quadraticCurveTo(mx * c - L * 0.5, by + Math.sin(v) * c * 0.05 - c * 0.02, mx * c - L, by + Math.sin(v - 1) * c * 0.06); g.quadraticCurveTo(mx * c - L * 0.5, by + Math.sin(v) * c * 0.05 + c * 0.03, mx * c, by + c * 0.022); g.closePath(); g.fillStyle = t.flamula || '#1c2b35'; g.fill(); g.lineWidth = Math.max(0.6, c * 0.011); g.stroke(); } });
    g.restore();
  }
  /** só o contorno tracejado: onde o navio vai parar */
  function vulto(g, tipo, x, y, ang, c, cor1, a = 1, solido) { const t = T[tipo], A = t.L / 2; g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = g.lineCap = 'round'; g.globalAlpha = a * 0.16; g.fillStyle = cor1; casco(g, t, c); g.fill(); g.globalAlpha = a; g.setLineDash(solido ? [] : [c * 0.09, c * 0.075]); g.strokeStyle = cor1; g.lineWidth = Math.max(1.6, c * 0.035); g.stroke(); g.setLineDash([]); g.lineWidth = Math.max(2, c * 0.05); g.beginPath(); g.moveTo((A - 0.3) * c, -0.1 * c); g.lineTo((A - 0.17) * c, 0); g.lineTo((A - 0.3) * c, 0.1 * c); g.stroke(); g.restore(); }
  const TAM = { chalupa: 2, veloz: 2, tesouro: 2, brulote: 1, fragata: 3, brigue: 3, fantasma: 3, galeao: 4, assombro: 4, nau: 5 };
  /** partes do navio, uma por casa: a quebrada vira rombo queimado com X vermelho; com alvo, a inteira ganha um círculo onde falta acertar */
  function partes(g, v, x, y, ang, c, { alvo = 0, a = 1, risco = true } = {}) {
    g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = 'round';
    v.forEach((ok, i) => { const px = (i - (v.length - 1) / 2) * c; if (ok) { if (!alvo) return; g.globalAlpha = a * alvo; for (const [cor, w] of [['#f6f3e2', 0.1], ['#b02e1c', 0.05]]) { g.strokeStyle = cor; g.lineWidth = Math.max(w * 26, c * w); g.beginPath(); g.arc(px, 0, c * 0.2, 0, PI2); g.stroke(); } return; }
      g.globalAlpha = a * 0.86; g.fillStyle = '#17120f'; g.beginPath(); for (let q = 0; q < 16; q++) { const an = q / 16 * PI2, z = c * (q % 2 ? 0.2 : 0.29 + 0.07 * jit(q + i * 5)); g.lineTo(px + Math.cos(an) * z, Math.sin(an) * z); } g.fill(); g.globalAlpha = a; if (!risco) return; const k = c * 0.17; for (const [cor, w] of [['#f6f3e2', 0.13], ['#d33a22', 0.075]]) { g.strokeStyle = cor; g.lineWidth = Math.max(w * 22, c * w); g.beginPath(); g.moveTo(px - k, -k); g.lineTo(px + k, k); g.moveTo(px - k, k); g.lineTo(px + k, -k); g.stroke(); } });
    g.restore();
  }
  /** portinholas abertas dos dois lados: tampa vermelha erguida, boca do canhão e brasa. u = quanto já abriram (0..1) */
  function portas(g, tipo, x, y, ang, c, u, pulso = 0) {
    const t = T[tipo], a = t.L / 2, n = Math.max(2, t.canhoes); g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = TINTA;
    for (let i = 0; i < n; i++) { const px = (-0.5 + (i + 0.5) / n * 1.05) * a * 1.25 * c, w = Math.min(0.13, 0.9 / n * a * 0.62) * c; for (const l of [-1, 1]) { const py = larg(t, px / c) * l * c, h = 0.17 * c * u; g.globalAlpha = u * (0.35 + pulso * 0.35); g.fillStyle = '#ff9a2e'; g.beginPath(); g.arc(px, py + l * h * 1.2, c * 0.13, 0, PI2); g.fill(); g.globalAlpha = u; g.fillStyle = '#d33a22'; g.lineWidth = Math.max(0.8, c * 0.014); g.fillRect(px - w / 2, l > 0 ? py : py - h, w, h); g.strokeRect(px - w / 2, l > 0 ? py : py - h, w, h); g.fillStyle = TINTA; const m = w * 0.46; g.fillRect(px - m / 2, l > 0 ? py : py - h * 1.75, m, h * 1.75); g.fillStyle = '#ffd56a'; g.beginPath(); g.arc(px, py + l * h * 1.75, m * 0.42, 0, PI2); g.fill(); } }
    g.restore();
  }
  return { T, TAM, desenhar, vulto, partes, portas };
})();
