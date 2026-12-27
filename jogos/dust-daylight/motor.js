// Draws one place: painting, dirt masks, wet edges, paint, furniture inside the perspective, light and small life.
const Motor = (() => {
  'use strict';
  const { W, H, CEL, CW, CH } = Regras, D = 0.75, DW = W * D, DH = H * D, AG = 0.375;
  const imgs = {}, prontas = {};
  const carregar = (n) => imgs[n] ||= Comum.imagem('arte/' + n + '.webp').then((i) => (prontas[n] = i)).catch(() => null);
  const img = (n) => prontas[n] || (carregar(n), null);
  const nova = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const ale = (a, b) => a + Math.random() * (b - a), lim = Regras.lim, TAU = Math.PI * 2;

  // ---- procedural textures made once
  function nuvem(n, celulas, oitavas, sem) {
    const r = Comum.sorte(sem), c = nova(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), soma = new Float32Array(n * n); let a = 1, t = 0;
    for (let o = 0, q = celulas; o < oitavas; o++, q *= 2, a *= 0.55) {
      const v = Float32Array.from({ length: q * q }, r); t += a;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * q, fy = y / n * q, ix = fx | 0, iy = fy | 0; let u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const i1 = (ix + 1) % q, j1 = (iy + 1) % q; soma[y * n + x] += a * ((v[iy * q + ix] * (1 - u) + v[iy * q + i1] * u) * (1 - w) + (v[j1 * q + ix] * (1 - u) + v[j1 * q + i1] * u) * w); }
    }
    for (let i = 0; i < n * n; i++) { const s = soma[i] / t; d.data[i * 4 + 3] = lim((s - 0.32) * 2.6, 0, 1) * 255; }
    g.putImageData(d, 0, 0); return c;
  }
  const tingir = (c, cor) => { const o = nova(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, o.width, o.height); return o; };
  const T = {};
  function texturas() {
    if (T.nuvem) return; T.nuvem = nuvem(256, 4, 5, 7); T.fina = nuvem(256, 24, 3, 19);
    // brush: soft disc whose rim is broken by bristles
    const pincel = (dureza, furos) => { const n = 128, c = nova(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 64 * dureza, 64, 64, 63); gr.addColorStop(0, '#000'); gr.addColorStop(0.55, 'rgba(0,0,0,.72)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < furos; i++) { const a = Math.random() * TAU, r = ale(34, 62); g.globalAlpha = ale(0.2, 0.7); g.beginPath(); g.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, ale(1, 4), ale(5, 14), a + 1.57, 0, TAU); g.fill(); } return c; };
    T.macio = pincel(0.45, 60); T.molhado = tingir(pincel(0.7, 0), '#2c2a26'); T.brilho = tingir(pincel(0.3, 40), '#eaf6ff');
    const reta = nova(160, 48), gr = reta.getContext('2d'), l = gr.createLinearGradient(0, 0, 0, 48); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(0.25, '#000'); l.addColorStop(0.75, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); gr.fillStyle = l; gr.fillRect(3, 0, 154, 48); gr.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { gr.globalAlpha = ale(0.1, 0.5); gr.fillRect(ale(0, 160), i % 2 ? 0 : 34, ale(1, 4), 14); } T.reta = reta;
    const s = nova(128, 128), gs = s.getContext('2d'), rs = gs.createRadialGradient(64, 64, 0, 64, 64, 64); rs.addColorStop(0, 'rgba(255,255,255,1)'); rs.addColorStop(0.25, 'rgba(255,255,255,.55)'); rs.addColorStop(1, 'rgba(255,255,255,0)'); gs.fillStyle = rs; gs.fillRect(0, 0, 128, 128); T.halo = s; T.sombra = tingir(s, '#1d1a22'); T.halos = {};
    const e = nova(48, 48), ge = e.getContext('2d'); ge.translate(24, 24); ge.fillStyle = '#fff'; ge.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 23, a = i * TAU / 8; ge.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ge.fill(); T.estrela = tingir(e, '#fff3c4');
  }
  const halo = (cor) => T.halos[cor] ||= tingir(T.halo, `rgb(${cor})`);

  // ---- the place on screen
  let S = null; const V = { w: 0, h: 0, k: 1, ox: 0, oy: 0, dpr: 1, vis: [0, W, 0, H] };
  function enquadrar(w, h, dpr) {
    const kx = w / W, ky = h / H, menor = Math.min(kx, ky), corta = kx > ky ? (w > h && h > 560 ? 1.0 : 1.3) : 1.14; V.w = w; V.h = h; V.dpr = dpr; V.k = Math.min(Math.max(kx, ky), menor * corta);
    V.ox = (w - W * V.k) / 2; const sobra = h - H * V.k; V.oy = sobra; if (sobra < 0) V.oy = sobra * 0.82; // extra room goes to the title strip, a crop eats the ceiling first
    V.vis = [Math.max(0, -V.ox / V.k), Math.min(W, (w - V.ox) / V.k), Math.max(0, -V.oy / V.k), Math.min(H, (h - V.oy) / V.k)];
  }
  const paraPintura = (x, y) => [(x - V.ox) / V.k, (y - V.oy) / V.k], paraTela = (x, y) => [x * V.k + V.ox, y * V.k + V.oy];

  async function abrir(lugar, est) {
    texturas(); const m = MASC[lugar.id], nomes = [lugar.id, ...Object.keys(m.zonas).map((z) => `m-${lugar.id}-${z}`), 'pano', 'rodo', 'esfregao', 'vassoura', 'espanador', 'rolo', 'balde', 'saco', 'caixa', ...Array.from({ length: 9 }, (_, i) => 'folha-' + i), ...Array.from({ length: 9 }, (_, i) => 'lixo-' + i)];
    const itens = new Set([...lugar.caixas.flat(), ...est.itens.map((i) => i.id)].filter((i) => !OBJ[i].desenho)); await Promise.all([...nomes, ...itens].map(carregar));
    S = { lugar, m, p: m.p, est, img: prontas[lugar.id], zonas: {}, sujo: {}, grade: {}, parts: [], motas: [], sprites: {}, t: 0, frio: est.pronto ? 0 : 1, quente: est.pronto ? 1 : 0, luz: 0, agua: null, aguaAte: 0, tinta: null, viva: null, arrasto: null, zoom: 1, teias: [], lixo: [], folhas: [] };
    for (const z in m.zonas) S.zonas[z] = Regras.lerBits(m.zonas[z]);
    const c = nova(W * AG, H * AG); S.agua = { c, g: c.getContext('2d') };
    const b = nova(192, 304), gb = b.getContext('2d'); gb.filter = 'blur(9px)'; gb.drawImage(S.img, -24, -38, 240, 380); gb.filter = 'none'; gb.fillStyle = 'rgba(28,38,36,.45)'; gb.fillRect(0, 0, 192, 304); S.fundo = b;
    luzes(); if (est.cor) { S.tinta = parede(est.cor, est.papel); S.viva = S.tinta; }
    for (let i = 0; i < 30; i++) S.motas.push({ x: ale(0, 1), y: ale(0, 1), f: ale(0, 9), v: ale(0.004, 0.014), r: ale(1.4, 3.6) });
    return S;
  }
  const mascara = (z) => prontas[`m-${S.lugar.id}-${z}`];
  function visivel(z) { const o = new Uint8Array(CW * CH), v = V.vis, a = S.zonas[z]; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const x = i * CEL + 4, y = j * CEL + 4; if (a[j * CW + i] && x > v[0] && x < v[1] && y > v[2] && y < v[3]) o[j * CW + i] = 1; } return o; }

  // ---- dirt of one zone, built over the same painting so the brushwork shows through
  function sujar(z, feito) {
    const c = nova(DW, DH), g = c.getContext('2d'), n = S.lugar.noite, r = Comum.sorte(z.length * 77 + S.lugar.id.length * 13 + 5), cla = n ? 0.25 : 0;
    const camada = (t, cor, a, esc, op = 'source-over') => { g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.scale(esc, esc); g.fillStyle = g.createPattern(tingir(t, cor), 'repeat'); g.fillRect(0, 0, DW / esc, DH / esc); g.restore(); };
    g.filter = z === 'vidro' ? 'saturate(.5) brightness(.85) blur(3px)' : `saturate(.8) brightness(${(z === 'chao' ? 0.9 : 0.95) + cla * 0.5}) contrast(.82)`; g.drawImage(S.img, 0, 0, DW, DH); g.filter = 'none';
    if (z === 'chao') {
      camada(T.nuvem, '#7a654c', 0.5, 3.4); camada(T.nuvem, '#a59a83', 0.42, 2.2); camada(T.fina, '#c9c0aa', 0.1, 1.2); const [y0, y1] = [S.p.yb * D, DH];
      for (let i = 0; i < 16; i++) { const y = y0 + (y1 - y0) * r(), q = (0.4 + (y - y0) / (y1 - y0)) * (12 + r() * 34), x = r() * DW; g.globalAlpha = 0.16 + r() * 0.26; g.fillStyle = r() < 0.6 ? '#33291f' : '#6b5a3e'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * q * 2.2, y + (r() - 0.5) * q * 0.6, q * (0.3 + r() * 0.6), q * (0.14 + r() * 0.22), 0, 0, TAU); g.fill(); } }
    } else if (z === 'parede') {
      camada(T.nuvem, '#7d735e', 0.46, 3.6); camada(T.nuvem, '#a39c86', 0.34, 2); camada(T.fina, '#4a4740', 0.07, 1.4);
      for (let i = 0; i < 16; i++) { const x = r() * DW, y = r() * DH * 0.5, h = 90 + r() * 230, w = 16 + r() * 60; g.globalAlpha = 0.1 + r() * 0.16; g.drawImage(T.sombra, x - w, y, w * 2, h); g.globalAlpha *= 0.7; g.drawImage(T.sombra, x - w * 0.3, y + h * 0.3, w * 0.5, h * 0.9); }
    } else {
      g.fillStyle = n ? 'rgba(70,72,84,.6)' : 'rgba(150,143,122,.6)'; g.fillRect(0, 0, DW, DH); camada(T.nuvem, '#736b55', 0.5, 3.2); camada(T.nuvem, '#d5ccb2', 0.3, 2.1);
      for (let i = 0; i < 70; i++) { const x = r() * DW, y = r() * DH; g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = r() < 0.5 ? '#ddd6be' : '#3e3b33'; g.fillRect(x, y, 1 + r() * 2.5, 30 + r() * 130); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const m = mascara(z); if (m) g.drawImage(m, 0, 0, DW, DH);
    g.globalCompositeOperation = 'destination-out';
    if (feito) for (let k = 0; k < feito.length; k++) if (feito[k]) g.drawImage(T.macio, ((k % CW) * CEL + 4) * D - 15, (((k / CW) | 0) * CEL + 4) * D - 15, 30, 30);
    S.sujo[z] = { c, g, sai: 0 }; S.grade[z] = new Regras.Grade(visivel(z), feito); return S.grade[z];
  }
  /** one brush stamp. Dirt around the brush first turns dark (wet), then the centre opens. */
  function passar(z, x, y, rx, ry, ang, forca, tipo) {
    const s = S.sujo[z]; if (!s) return 0; const g = s.g; g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.translate(x, y); g.rotate(ang);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.13; g.drawImage(T.molhado, -rx * 1.35, -ry * 1.35, rx * 2.7, ry * 2.7); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = lim(forca, 0.1, 1);
    if (tipo === 'rodo') g.drawImage(T.reta, -rx, -ry, rx * 2, ry * 2); else { g.rotate(Math.random() * 0.8); g.drawImage(T.macio, -rx * 1.12, -ry * 1.12, rx * 2.24, ry * 2.24); } g.restore();
    const a = S.agua.g; a.save(); a.setTransform(AG, 0, 0, AG, 0, 0); a.translate(x, y); a.rotate(ang); a.globalAlpha = 0.2; a.drawImage(T.brilho, -rx * 1.1, -ry * 1.1, rx * 2.2, ry * 2.2); a.restore(); S.aguaAte = S.t + 2.4;
    return S.grade[z].passar(x, y, rx, ry, ang, forca);
  }
  function limparTudo(z) { const s = S.sujo[z]; if (s) s.sai = 0.0001; S.grade[z]?.completar(); }

  // ---- wall paint and wallpaper: grey light of the painting times the colour, pattern follows the three walls
  const padrao = (tipo) => (tipo === 'liso' ? null : desenhoPapel(tipo, true));
  function desenhoPapel(tipo, tela) {
    const n = 64, c = nova(n, n), g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#000'; g.lineCap = 'round';
    if (tipo === 'listras') { g.fillRect(0, 0, 20, n); g.globalAlpha = 0.6; g.fillRect(28, 0, 3, n); g.fillRect(53, 0, 3, n); }
    if (tipo === 'bolas') for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 6.5, 0, TAU); g.fill(); }
    if (tipo === 'losangos') { g.lineWidth = 3; g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.lineTo(0, 32); g.closePath(); g.stroke(); g.beginPath(); g.arc(32, 32, 4, 0, TAU); g.arc(0, 0, 4, 0, TAU); g.arc(64, 0, 4, 0, TAU); g.arc(0, 64, 4, 0, TAU); g.arc(64, 64, 4, 0, TAU); g.fill(); }
    if (tipo === 'ondas') { g.lineWidth = 4; for (const y of [0, 32, 64]) { g.beginPath(); for (const x of [-32, 0, 32, 64]) g.arc(x + (y === 32 ? 16 : 0), y + 8, 14, Math.PI, TAU); g.stroke(); } }
    if (tipo === 'ramos') for (const [x, y, v] of [[17, 24, 1], [49, 54, -1]]) { g.save(); g.translate(x, y); g.scale(v, 1); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-2, 14); g.quadraticCurveTo(4, 2, 0, -13); g.stroke(); for (const [a, b, r] of [[7, 5, 0.6], [-6, 1, -0.7], [7, -5, 0.5], [-5, -9, -0.6], [0, -16, 0]]) { g.beginPath(); g.ellipse(a, b, 3, 6.5, r, 0, TAU); g.fill(); } g.restore(); }
    return tela ? c : g.getImageData(0, 0, n, n).data;
  }
  function parede(cor, papel) {
    const c = nova(DW, DH), g = c.getContext('2d'), p = S.p; g.filter = `grayscale(1) brightness(${lim(0.8 / (S.m.lum || 0.55), 0.8, 2.2).toFixed(2)}) contrast(1.04)`; g.drawImage(S.img, 0, 0, DW, DH); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = cor; g.fillRect(0, 0, DW, DH);
    if (papel && papel !== 'liso') {
      const pad = desenhoPapel(papel), o = nova(DW, DH), go = o.getContext('2d'), d = go.createImageData(DW, DH), F = 900, esc = 64 / (Regras.paredeMetro(p) * 0.3), zona = S.zonas.parede, claro = parseInt(cor.slice(1, 3), 16) * 0.3 + parseInt(cor.slice(3, 5), 16) * 0.59 + parseInt(cor.slice(5, 7), 16) * 0.11 < 120;
      for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
        const X = x / D, Y = y / D; if (!zona[((Y / CEL) | 0) * CW + ((X / CEL) | 0)] && !zona[Math.min(CH - 1, ((Y / CEL) | 0) + 1) * CW + ((X / CEL) | 0)] && !zona[Math.max(0, ((Y / CEL) | 0) - 1) * CW + ((X / CEL) | 0)]) continue;
        let s = 1, u = X; if (X < p.xl) { s = (p.vx - X) / (p.vx - p.xl); u = p.xl - F * (1 - 1 / s); } else if (X > p.xr) { s = (X - p.vx) / (p.xr - p.vx); u = p.xr + F * (1 - 1 / s); }
        const v = p.vy + (Y - p.vy) / s, i = (((u * esc) % 64) + 64) % 64 | 0, j = (((v * esc) % 64) + 64) % 64 | 0, k = (y * DW + x) * 4, a = pad[(j * 64 + i) * 4 + 3]; if (a) { d.data[k] = claro ? 255 : 60; d.data[k + 1] = claro ? 240 : 48; d.data[k + 2] = claro ? 205 : 40; d.data[k + 3] = a * (claro ? 0.3 : 0.2); }
      }
      go.putImageData(d, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(o, 0, 0);
    }
    g.globalCompositeOperation = 'destination-in'; const m = mascara('parede'); if (m) g.drawImage(m, 0, 0, DW, DH); return c;
  }
  let selo = null;
  function rolar(x, y, rx, ry, ang) {
    selo ||= nova(200, 200); const n = 200, g = selo.getContext('2d'); if (!S.viva || S.viva === S.tinta) { const v = nova(DW, DH); if (S.viva) v.getContext('2d').drawImage(S.viva, 0, 0); S.viva = v; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.translate(n / 2, n / 2); g.rotate(ang); g.drawImage(T.reta, -rx * D, -ry * D, rx * 2 * D, ry * 2 * D); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(S.tinta, x * D - n / 2, y * D - n / 2, n, n, 0, 0, n, n);
    const v = S.viva.getContext('2d'); v.drawImage(selo, x * D - n / 2, y * D - n / 2); return S.grade.pintar.passar(x, y, rx, ry, ang, 1);
  }

  // ---- light: beam from the window to the floor, warm wash
  function luzes() {
    const m = S.m, n = S.lugar.noite, c = nova(192, 304), g = c.getContext('2d'); g.scale(0.25, 0.25); g.filter = 'blur(5px)'; const cor = n ? '170,195,255' : '255,232,170';
    for (const f of m.feixes || []) { const [x0, y0, x1, y1, X0, X1, Y] = f, l = g.createLinearGradient((x0 + x1) / 2, (y0 + y1) / 2, (X0 + X1) / 2, Y); l.addColorStop(0, `rgba(${cor},.62)`); l.addColorStop(0.55, `rgba(${cor},.26)`); l.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = l; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(X1, Y); g.lineTo(X0, Y); g.lineTo(x0, y1); g.fill(); }
    S.feixe = c; const q = nova(96, 152), gq = q.getContext('2d'), [jx, jy, jr] = m.sol, r = gq.createRadialGradient(jx / 8, jy / 8, 2, jx / 8, jy / 8, jr / 8 * 3.4); r.addColorStop(0, n ? 'rgba(255,214,150,.55)' : 'rgba(255,226,150,.95)'); r.addColorStop(0.5, n ? 'rgba(255,190,120,.35)' : 'rgba(255,196,116,.6)'); r.addColorStop(1, n ? 'rgba(120,90,160,.2)' : 'rgba(255,170,110,.34)'); gq.fillStyle = r; gq.fillRect(0, 0, 96, 152); S.quenteC = q;
  }

  // ---- furniture pictures: tinted by the light of the place, plus a blurred outline for the shadow
  function sprite(id) {
    if (S.sprites[id]) return S.sprites[id]; let c, a; if (OBJ[id].desenho) { c = fio(); a = c.width / c.height; } else {
      const i = img(id); if (!i) return null; a = i.width / i.height; c = nova(i.width, i.height); const g = c.getContext('2d'); g.drawImage(i, 0, 0); const [lr, lg, lb] = S.m.tom || [255, 246, 230];
      g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${lr},${lg},${lb})`; g.fillRect(0, 0, c.width, c.height); const l = g.createLinearGradient(0, 0, 0, c.height); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(0.6, 'rgb(246,240,236)'); l.addColorStop(1, 'rgb(198,186,186)'); g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0);
    }
    const s = nova(140, 140), gs = s.getContext('2d'); gs.filter = 'blur(3px)'; gs.drawImage(c, 14, 14, 112, 112); gs.filter = 'none'; gs.globalCompositeOperation = 'source-in'; gs.fillStyle = '#1c1820'; gs.fillRect(0, 0, 140, 140);
    const e = nova(140, 140), ge = e.getContext('2d'); ge.drawImage(s, 0, 0); ge.globalCompositeOperation = 'destination-in'; const l = ge.createLinearGradient(0, 0, 0, 140); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(0.35, 'rgba(0,0,0,.25)'); l.addColorStop(1, '#000'); ge.fillStyle = l; ge.fillRect(0, 0, 140, 140);
    return (S.sprites[id] = { c, a, som: s, chao: e });
  }
  const pontosFio = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [0.02 + t * 0.96, 0.08 + Math.sin(t * Math.PI) * 0.55 + (i % 2) * 0.04]; });
  function fio() { const c = nova(660, 120), g = c.getContext('2d'); g.strokeStyle = '#2b2a2e'; g.lineWidth = 3; g.beginPath(); pontosFio.forEach(([x, y], i) => (i ? g.lineTo(x * 660, y * 120) : g.moveTo(x * 660, y * 120))); g.stroke(); for (const [x, y] of pontosFio) { g.fillStyle = '#2b2a2e'; g.fillRect(x * 660 - 4, y * 120, 8, 9); g.fillStyle = '#f3dba0'; g.beginPath(); g.ellipse(x * 660, y * 120 + 19, 9, 12, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x * 660 - 3, y * 120 + 15, 2.5, 4, 0, 0, TAU); g.fill(); } return c; }
  const aspecto = (id) => sprite(id)?.a || 1;
  const pai = (it) => it.pai && it.pai !== 'peitoril' ? S.est.itens.find((o) => o.uid === it.pai) : null;
  /** floor line that rules the size and depth of an object (the furniture under it, or the back wall for the sill) */
  const chaoDe = (it) => { const f = pai(it); return f ? f.y : it.pai === 'peitoril' ? S.p.yb : it.y; };
  const medida = (it) => Regras.tamanho(S.p, OBJ[it.id], aspecto(it.id), it, chaoDe(it));
  const FOCO = 1000;
  const linhaTapete = (y, prof) => { const p = S.p, Z = FOCO * p.olhos / (y - p.vy) + prof; return p.vy + FOCO * p.olhos / Z; };
  function caixaDe(it) { const o = OBJ[it.id], [w, h] = medida(it); if (o.tipo === 'tapete') { const y1 = linhaTapete(it.y, o.h * (it.m || 1)); return [it.x - w * 0.45, y1, w * 0.9, it.y - y1]; } if (o.tipo === 'teto') return [it.x - w / 2, it.y, w, h]; return [it.x - w / 2, it.y - h, w, h]; }
  function tapete(g, it) {
    const s = sprite(it.id); if (!s) return; const p = S.p, o = OBJ[it.id], prof = o.h * (it.m || 1), larg = prof * s.a, pm0 = Regras.porMetro(p, it.y), xm = (it.x - p.vx) / pm0, N = 44, ih = s.c.height; let yA = it.y;
    const sobe = it.solta ? 4 : 0; g.save(); g.globalAlpha = 0.3; for (let k = 0; k < 2; k++) { const y1 = linhaTapete(it.y, prof), pa = Regras.porMetro(p, it.y) * larg / 2 + 5, pb = Regras.porMetro(p, y1) * larg / 2 + 3, xb = p.vx + xm * Regras.porMetro(p, y1); g.fillStyle = '#1d1a22'; g.globalAlpha = 0.14; g.beginPath(); if (it.id === 'tapete_redondo') g.ellipse((it.x + xb) / 2, (it.y + y1) / 2 + 3 + k * 3, (pa + pb) / 2 + 2, (it.y - y1) / 2 + 2, 0, 0, TAU); else { g.moveTo(it.x - pa, it.y + 3 + k * 3); g.lineTo(it.x + pa, it.y + 3 + k * 3); g.lineTo(xb + pb, y1); g.lineTo(xb - pb, y1); } g.fill(); } g.restore();
    for (let i = 0; i < N; i++) { const y1 = linhaTapete(it.y, prof * (i + 1) / N), ym = (yA + y1) / 2, pm = Regras.porMetro(p, ym), w = larg * pm, x = p.vx + xm * pm; g.drawImage(s.c, 0, ih * (1 - (i + 1) / N), s.c.width, ih / N, x - w / 2 * (it.v ? -1 : 1), y1 - sobe, w * (it.v ? -1 : 1), yA - y1 + 0.8); yA = y1; }
  }
  function objeto(g, it) {
    const o = OBJ[it.id]; if (o.tipo === 'tapete') return tapete(g, it); const s = sprite(it.id); if (!s) return; const [w, h] = medida(it), t = S.t, f = it.uid * 1.7, janela = S.est.janela ? 1.8 : 1, lx = S.m.sol[0]; let ang = 0, sx = 1, sy = 1, inc = 0, dx = 0, dy = it.solta ? -8 : 0;
    if (it.pulo != null) { const e = Math.exp(-it.pulo * 7), q = Math.cos(it.pulo * 24) * e; sy = 1 - 0.09 * q; sx = 1 + 0.06 * q; }
    if (!Comum.calmo()) {
      if (o.vida === 'planta') inc = Math.sin(t * 1.1 + f) * 0.011 * janela; if (o.vida === 'pendulo') ang = Math.sin(t * 0.9 + f) * 0.014 * janela; if (o.vida === 'gato' || o.vida === 'cao') sy *= 1 + Math.sin(t * 1.7 + f) * 0.011;
      if (it.mexe > 0) { const q = Math.sin(t * 4.4) * Math.min(1, it.mexe / 2) * 0.075; if (o.vida === 'balanca') { ang = q; dx = q * h * 0.35; } else if (o.vida === 'pendulo') ang += q; else if (o.vida === 'planta') inc += q * 0.9; else { ang = q * 0.18; } }
    }
    if (o.tipo === 'parede') { g.globalAlpha = 0.3; g.drawImage(s.som, it.x - w * 0.625 + (it.x - lx) * 0.02, it.y - h * 1.125 + 9, w * 1.25, h * 1.25); g.globalAlpha = 1; } else if (o.tipo === 'teto') { if (!o.desenho) { const yg = S.p.vy - (S.p.vy - S.p.yt) * Regras.TETO; if (yg < it.y) { g.strokeStyle = 'rgba(60,48,40,.75)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(it.x, yg); g.lineTo(it.x, it.y + h * 0.02); g.stroke(); } } } else {
      const b = Math.max(9, w * 0.09), ap = !!it.pai; g.globalAlpha = it.solta ? 0.3 : 0.62; g.drawImage(T.sombra, it.x - w * 0.56, it.y - b * 0.75, w * 1.12, b * 1.5); g.globalAlpha = 0.5; g.drawImage(T.sombra, it.x - w * 0.46, it.y - b * 0.42, w * 0.92, b * 0.8);
      if (!ap) { g.save(); g.globalAlpha = (S.lugar.noite ? 0.2 : 0.2 + 0.12 * S.quente) * (it.solta ? 0.5 : 1); g.translate(it.x, it.y - h * 0.012); g.transform(1, 0, -lim((it.x - lx) / 620, -0.45, 0.45), -0.3, 0, 0); g.drawImage(s.chao, -w * 0.625, -h * 1.125, w * 1.25, h * 1.25); g.restore(); } g.globalAlpha = 1;
    }
    g.save(); g.translate(it.x + dx, it.y + dy); if (ang) g.rotate(ang); if (inc) g.transform(1, 0, -inc, 1, 0, 0); g.scale((it.v ? -1 : 1) * sx, sy); g.drawImage(s.c, -w / 2, o.tipo === 'teto' ? 0 : -h, w, h); g.restore();
    if (o.vida === 'relogio' && S.m) ponteiros(g, it, w, h);
  }
  function ponteiros(g, it, w, h) { const d = new Date(), m = d.getMinutes() / 60, q = (d.getHours() % 12 + m) / 12, cx = it.x, cy = it.y - h * 0.5; g.strokeStyle = '#2f3134'; g.lineCap = 'round'; for (const [a, l, e] of [[q, 0.17, 0.035], [m, 0.26, 0.024]]) { g.lineWidth = w * e; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a * TAU) * w * l, cy - Math.cos(a * TAU) * w * l); g.stroke(); } g.fillStyle = '#2f3134'; g.beginPath(); g.arc(cx, cy, w * 0.03, 0, TAU); g.fill(); }
  function brilhos(g) {
    const n = S.lugar.noite, forte = n ? 1 : 0.42 + 0.35 * S.frio; g.globalCompositeOperation = 'lighter';
    for (const it of S.est.itens) { const o = OBJ[it.id]; if (!o.luz || !it.on) continue; const [w, h] = medida(it), topo = o.tipo === 'teto' ? it.y : it.y - h, [lx, ly, al, cor, fogo] = o.luz, tr = Comum.calmo() ? 1 : fogo ? 1 + Math.sin(S.t * 11 + it.uid) * 0.035 + Math.sin(S.t * 17.3) * 0.025 : 1, H_ = halo(cor), a = forte * (it.acende ?? 1);
      if (o.desenho) { const q = lim((it.acende ?? 1) * 12, 0, 12); pontosFio.forEach(([x, y], i) => { const on = lim(q - i, 0, 1); if (!on) return; const r = w * 0.055 * (1 + Math.sin(S.t * 2 + i * 1.9) * 0.05), X = it.x + (x - 0.5) * w * (it.v ? -1 : 1), Y = it.y + (y + 0.16) * h; g.globalAlpha = 0.95 * on; g.drawImage(H_, X - r, Y - r, r * 2, r * 2); g.globalAlpha = 0.2 * on; g.drawImage(H_, X - r * 3.4, Y - r * 3.4, r * 6.8, r * 6.8); }); continue; }
      const X = it.x + (lx - 0.5) * w * (it.v ? -1 : 1), Y = topo + h * ly, r = al * Regras.porMetro(S.p, o.tipo === 'chao' ? chaoDe(it) : S.p.yb) * tr * 0.8; g.globalAlpha = 0.5 * a; g.drawImage(H_, X - r, Y - r, r * 2, r * 2); g.globalAlpha = 0.42 * a; g.drawImage(H_, X - r * 0.3, Y - r * 0.3, r * 0.6, r * 0.6); if (!it.pai && o.tipo === 'chao') { g.globalAlpha = 0.2 * a; g.drawImage(H_, X - r * 0.9, it.y - r * 0.22, r * 1.8, r * 0.44); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  const ordem = () => { const c = { tapete: 0, parede: 1, teto: 2, chao: 3 }; return S.est.itens.map((it, i) => ({ it, a: c[OBJ[it.id].tipo], b: OBJ[it.id].tipo === 'chao' ? chaoDe(it) + (it.pai ? 0.5 : 0) + (it.solta && !it.pai ? 0 : 0) : i })).sort((x, y) => x.a - y.a || x.b - y.b).map((x) => x.it); };

  // ---- cobwebs, note, litter
  function teia(g, w) { const q = w.vida; if (q <= 0) return; g.save(); g.translate(w.x, w.y); g.rotate(w.a + (1 - q) * 0.5); g.scale(0.4 + 0.6 * q, 0.4 + 0.6 * q); const im = w.c ||= pintarTeia(w); g.globalAlpha = 0.9 * Math.min(1, q * 1.6); g.drawImage(im, 0, 0, w.r, w.r); g.restore(); }
  function pintarTeia(w) {
    const n = 220, c = nova(n, n), g = c.getContext('2d'), r = Comum.sorte((w.x * 7 + w.y) | 0), R = Array.from({ length: 7 }, (_, i) => [i * Math.PI / 12, 0.72 + r() * 0.28]); const neb = g.createRadialGradient(0, 0, 0, 0, 0, n * 0.85); neb.addColorStop(0, 'rgba(226,230,232,.42)'); neb.addColorStop(1, 'rgba(226,230,232,0)'); g.fillStyle = neb; g.fillRect(0, 0, n, n); g.strokeStyle = 'rgba(240,243,245,.9)'; g.lineWidth = 1.7;
    for (const [a, l] of R) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * n * l, Math.sin(a) * n * l); g.stroke(); } g.lineWidth = 1.2;
    for (let k = 1; k < 8; k++) { g.beginPath(); for (let i = 0; i < 6; i++) { const q = k / 8 * n * 0.92, [a, l] = R[i], [b, m] = R[i + 1], x0 = Math.cos(a) * q * l, y0 = Math.sin(a) * q * l, x1 = Math.cos(b) * q * m, y1 = Math.sin(b) * q * m, e = 0.86; if (r() < 0.12) continue; g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 * e, (y0 + y1) / 2 * e, x1, y1); } g.stroke(); } return c;
  }
  function papelzinho(g) { const b = S.papel; if (!b || S.est.bilhete) return; const e = Regras.porMetro(S.p, b[1]) * 0.24, q = b[2] ? 1 + Math.max(0, Math.sin(S.t * 3)) * 0.08 : 1; g.save(); g.translate(b[0], b[1]); g.scale(q, q * 0.72); g.rotate(-0.24); g.fillStyle = 'rgba(25,20,25,.35)'; g.fillRect(-e / 2 + 4, -e * 0.36 + 7, e, e * 0.72); g.fillStyle = '#f7f1df'; g.fillRect(-e / 2, -e * 0.36, e, e * 0.72); g.fillStyle = '#e2d8bd'; g.beginPath(); g.moveTo(-e / 2, -e * 0.36); g.lineTo(0, e * 0.08); g.lineTo(e / 2, -e * 0.36); g.fill(); g.fillStyle = '#b8463a'; g.beginPath(); g.arc(0, e * 0.06, e * 0.085, 0, TAU); g.fill(); g.restore(); if (b[2] && !Comum.calmo()) { const a = Math.max(0, Math.sin(S.t * 3)); g.globalAlpha = a; g.drawImage(T.estrela, b[0] + e * 0.3 - 16, b[1] - e * 0.5 - 16, 32, 32); g.globalAlpha = 1; } }
  function solto(g, b, nome) { const i = img(nome); if (!i) return; const h = b.h * Regras.porMetro(S.p, Math.max(b.y, S.p.yb)) * (b.e ?? 1), w = h * i.width / i.height; if (!b.voa) { g.globalAlpha = 0.42; g.drawImage(T.sombra, b.x - w * 0.6, b.y + h * 0.12, w * 1.2, h * 0.52); g.globalAlpha = 1; } g.save(); g.translate(b.x, b.y - (b.z || 0)); g.scale(1, nome[0] === 'f' ? 0.72 : 0.92); g.rotate(b.a); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
  const SACO = { h: 0.56 };
  function saco(g) { const s = S.saco; if (!s || s.some <= 0) return; const i = img('saco'); if (!i) return; const h = SACO.h * Regras.porMetro(S.p, s.y), w = h * i.width / i.height, q = s.pulo != null ? Math.exp(-s.pulo * 6) * Math.cos(s.pulo * 20) : 0; g.globalAlpha = 0.6 * s.some; g.drawImage(T.sombra, s.x - w * 0.6, s.y - 16, w * 1.2, 32); g.globalAlpha = s.some; g.save(); g.translate(s.x, s.y); g.scale(1 + q * 0.09, 1 - q * 0.12); g.drawImage(i, -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1; s.w = w; s.hh = h; }
  function caixas(g) { for (const b of S.caixas || []) { if (b.some <= 0) continue; const i = img('caixa'); if (!i) continue; const h = 0.6 * Regras.porMetro(S.p, b.y), w = h * i.width / i.height, q = b.pulo != null ? Math.exp(-b.pulo * 6) * Math.cos(b.pulo * 22) : 0; g.globalAlpha = 0.6 * b.some; g.drawImage(T.sombra, b.x - w * 0.6, b.y - 18, w * 1.2, 36); g.globalAlpha = b.some; g.save(); g.translate(b.x, b.y); g.scale((1 + q * 0.08) * (0.6 + 0.4 * b.some), (1 - q * 0.1) * (0.6 + 0.4 * b.some)); g.drawImage(i, -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1; b.w = w; b.hh = h; } }

  // ---- particles
  function solta(tipo, x, y, n = 1, o = {}) { if (S.parts.length > 170) return; for (let i = 0; i < n; i++) S.parts.push({ tipo, x: x + ale(-1, 1) * (o.e ?? 12), y: y + ale(-1, 1) * (o.e ?? 12) * 0.7, vx: ale(-1, 1) * (o.v ?? 60) + (o.vx || 0), vy: ale(-1, 1) * (o.v ?? 60) + (o.vy || 0), r: ale(0.6, 1.2) * (o.r ?? 6), t: 0, d: ale(0.7, 1.2) * (o.d ?? 0.8), a: Math.random() * 6, cor: o.cor }); }
  function particulas(g, dt) {
    for (let i = S.parts.length - 1; i >= 0; i--) { const p = S.parts[i]; p.t += dt; if (p.t >= p.d) { S.parts.splice(i, 1); continue; } const q = p.t / p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; if (p.tipo === 'gota' || p.tipo === 'isopor') p.vy += 900 * dt; else p.vy *= 1 - 2 * dt;
      if (p.tipo === 'po') { g.globalAlpha = 0.34 * (1 - q); const r = p.r * (1.5 + q * 3); g.drawImage(halo(p.cor || '196,186,164'), p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.tipo === 'bolha') { const r = p.r * (0.6 + q * 0.5); g.globalAlpha = q > 0.92 ? 0.3 : 0.85; g.fillStyle = 'rgba(240,250,255,.34)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.22, 0, TAU); g.fill(); }
      else if (p.tipo === 'brilho') { const r = p.r * Math.sin(q * Math.PI) * 2; g.globalAlpha = 0.95; g.drawImage(T.estrela, p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.tipo === 'gota') { g.globalAlpha = 1 - q * 0.5; g.fillStyle = p.cor || '#6d5b44'; g.beginPath(); g.ellipse(p.x, p.y, p.r * 0.5, p.r, 0, 0, TAU); g.fill(); }
      else if (p.tipo === 'isopor') { g.globalAlpha = 1 - q * q; g.fillStyle = '#f4f2ea'; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.7, p.a + p.t * 3, 0, TAU); g.fill(); }
      else if (p.tipo === 'vapor') { g.globalAlpha = 0.24 * Math.sin(q * Math.PI); const r = p.r * (1 + q * 2.4); g.drawImage(T.halo, p.x - r + Math.sin(p.t * 3 + p.a) * 6, p.y - r, r * 2, r * 2); }
      else if (p.tipo === 'nota') { g.globalAlpha = Math.sin(q * Math.PI) * 0.9; g.fillStyle = '#fff4d2'; const X = p.x + Math.sin(p.t * 3 + p.a) * 12; g.beginPath(); g.ellipse(X, p.y, 8, 6, -0.4, 0, TAU); g.fill(); g.fillRect(X + 6, p.y - 28, 2.6, 28); g.fillRect(X + 6, p.y - 28, 10, 5); }
      else if (p.tipo === 'petala') { g.globalAlpha = Math.min(1, (1 - q) * 3); g.fillStyle = p.cor || '#f4c9c4'; g.save(); g.translate(p.x + Math.sin(p.t * 2 + p.a) * 20, p.y); g.rotate(p.a + p.t * 1.6); g.beginPath(); g.ellipse(0, 0, p.r, p.r * 0.55 * Math.abs(Math.cos(p.t * 2 + p.a)) + 1, 0, 0, TAU); g.fill(); g.restore(); }
    } g.globalAlpha = 1;
  }
  // ---- outline of what is still dirty
  let ajudaC = null;
  function ajuda(g, gr) { ajudaC ||= nova(CW, CH); const a = ajudaC.getContext('2d'); if (!gr._img || S.t - gr._t > 0.35) { gr._t = S.t; const d = a.createImageData(CW, CH); for (let i = 0; i < CW * CH; i++) if (gr.falta(i)) { d.data[i * 4] = 255; d.data[i * 4 + 1] = 214; d.data[i * 4 + 2] = 96; d.data[i * 4 + 3] = 255; } a.putImageData(d, 0, 0); gr._img = 1; } g.globalAlpha = 0.24 + 0.2 * Math.sin(S.t * 4.5); g.imageSmoothingEnabled = true; g.drawImage(ajudaC, 0, 0, W, H); g.globalAlpha = 1; }

  /** draws the place in painting coordinates */
  function cena(g, dt, o = {}) {
    const n = S.lugar.noite, fr = o.frio ?? S.frio, qu = o.quente ?? S.quente; g.drawImage(S.img, 0, 0, W, H); if (S.viva) g.drawImage(S.viva, 0, 0, W, H); if (!o.foto) papelzinho(g);
    for (const z in S.sujo) { const s = S.sujo[z]; if (s.sai) { s.sai += dt * 1.6; if (s.sai >= 1) { delete S.sujo[z]; continue; } g.globalAlpha = 1 - s.sai; } g.drawImage(s.c, 0, 0, W, H); g.globalAlpha = 1; }
    if (S.t < S.aguaAte) { const a = S.agua.g; g.globalAlpha = 0.6; g.drawImage(S.agua.c, 0, 0, W, H); g.globalAlpha = 1; a.save(); a.globalCompositeOperation = 'destination-out'; a.fillStyle = `rgba(0,0,0,${lim(dt * 2.4, 0.012, 0.2)})`; a.fillRect(0, 0, S.agua.c.width, S.agua.c.height); a.restore(); }
    for (const w of S.teias) teia(g, w); for (const b of S.folhas) if (!b.fim) solto(g, b, 'folha-' + b.n);
    for (const it of ordem()) objeto(g, it); caixas(g); if (!o.semSaco) saco(g); for (const b of S.lixo) if (!b.fim) solto(g, b, 'lixo-' + b.n);
    if (fr > 0.004) { const c = n ? 0.4 : 1; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6 * fr * c; g.fillStyle = '#a3b2cc'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.12 * fr; g.fillStyle = n ? '#4a5468' : '#7a8898'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (qu > 0.004) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.62 * qu; g.drawImage(S.quenteC, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    const l = o.luz ?? S.luz; if (l > 0.004) { g.globalCompositeOperation = 'screen'; g.globalAlpha = l * (0.42 + 0.4 * qu) * (Comum.calmo() ? 1 : 0.95 + 0.05 * Math.sin(S.t * 0.7)) * (n ? 0.4 : 1); g.drawImage(S.feixe, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    brilhos(g); if (l > 0.05 && !o.foto && S.m.feixes?.length) for (const m of S.motas) { if (!Comum.calmo()) { m.y = (m.y + m.v * dt * 1.4) % 1; m.x += Math.sin(S.t * 0.5 + m.f) * 0.0004; } const [x0, , x1, y1, X0, X1, Y] = S.m.feixes[(m.f | 0) % S.m.feixes.length], a = x0 + (X0 - x0) * m.y, b = x1 + (X1 - x1) * m.y, y = y1 - 40 + (Y - y1) * m.y; g.globalAlpha = l * (0.35 + 0.35 * qu) * (0.5 + 0.5 * Math.sin(S.t * 1.3 + m.f * 5)) * Math.sin(m.y * Math.PI); g.drawImage(halo('255,240,200'), a + (b - a) * m.x - m.r * 2, y - m.r * 2, m.r * 4, m.r * 4); } g.globalAlpha = 1;
  }
  /** tool picture held a little above the finger */
  function ferramenta(g, f) {
    const i = img(f.nome); if (!i) return; const alt = { pano: 118, esfregao: 104, rodo: 210, vassoura: 270, espanador: 270, rolo: 220 }[f.nome] || 150, w = alt * i.width / i.height; g.save(); g.globalAlpha = f.alfa ?? 1; g.translate(f.x, f.y); g.save(); g.globalAlpha *= 0.42; g.drawImage(T.sombra, -w * 0.5, -10, w * 1.05, 62); g.restore(); g.rotate(f.ang || 0); const cabo = !['pano', 'esfregao'].includes(f.nome), q = f.aperta || 0;
    g.scale(1 + q * 0.05, 1 - q * 0.07); g.drawImage(i, -w / 2, cabo ? -alt * 0.14 : -alt * 0.56, w, alt); if (f.sujo > 0.05) { const c = nodoa(f.nome, i); g.globalAlpha = (f.alfa ?? 1) * f.sujo * 0.85; g.drawImage(c, -w / 2, cabo ? -alt * 0.14 : -alt * 0.56, w, alt); } g.restore();
  }
  const nodoas = {};
  function nodoa(n, i) { if (nodoas[n]) return nodoas[n]; const c = nova(i.width, i.height), g = c.getContext('2d'); g.fillStyle = '#4c4031'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 0.6; g.drawImage(T.nuvem, 0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); return (nodoas[n] = c); }
  function torcendo(g, w) {
    const b = img('balde'), p = img('pano'), q = w.t / 1.25; if (!b) return; const x = (V.vis[0] + V.vis[1]) / 2, y = V.vis[3] - 24, h = 210, l = h * b.width / b.height, ent = Math.min(1, q * 5) * (q > 0.86 ? (1 - q) / 0.14 : 1), Y = y + (1 - ent) * 260; g.drawImage(T.sombra, x - l * 0.65, Y - 24, l * 1.3, 48); g.drawImage(b, x - l / 2, Y - h, l, h);
    const f = img(w.nome) || p, fh = 130, fw = fh * f.width / f.height, tw = Math.sin(lim((q - 0.18) / 0.5, 0, 1) * Math.PI); g.save(); g.translate(x, Y - h - 46 + Math.sin(q * 30) * 3 * tw); g.rotate(tw * 0.5); g.scale(1 + tw * 0.35, 1 - tw * 0.55); g.drawImage(f, -fw / 2, -fh / 2, fw, fh); g.globalAlpha = Math.max(0, w.sujo * (1 - q * 1.7)) * 0.85; g.drawImage(nodoa(w.nome, f), -fw / 2, -fh / 2, fw, fh); g.restore(); if (tw > 0.3 && Math.random() < 0.7) solta('gota', x, Y - h - 14, 1, { e: 46, v: 20, r: 7, d: 0.5, cor: q < 0.55 ? '#5d4c38' : '#a9c3cc' });
  }
  function quadro(g, dt, ui) {
    S.t += dt; const k = V.k * V.dpr; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.imageSmoothingEnabled = true; if (V.ox > 0.5 || V.oy > 0.5) { const e = Math.max(V.w / 24, V.h / 38); g.drawImage(S.fundo, (V.w - 24 * e) / 2, (V.h - 38 * e) / 2, 24 * e, 38 * e); }
    const z = S.zoom, cx = V.ox + W * V.k / 2, cy = V.oy + H * V.k * 0.55; g.save(); if (V.ox > 0.5 || V.oy > 0.5) { g.beginPath(); g.rect(Math.max(0, V.ox), Math.max(0, V.oy), Math.min(V.w, W * V.k), Math.min(V.h, H * V.k)); g.clip(); } g.setTransform(k * z, 0, 0, k * z, (cx + (V.ox - cx) * z) * V.dpr, (cy + (V.oy - cy) * z) * V.dpr); cena(g, dt); if (ui.ajuda) ajuda(g, ui.ajuda); particulas(g, dt); ui.depois?.(g); if (ui.torce) torcendo(g, ui.torce); g.restore();
  }
  function foto(o = {}) { const c = nova(480, 760), g = c.getContext('2d'); g.scale(480 / W, 760 / H); cena(g, 0, { foto: 1, ...o }); try { return c.toDataURL('image/jpeg', 0.74); } catch { return null; } }
  function miniatura(id, el) { const o = OBJ[id]; if (!o.desenho) return; const c = fio(); el.getContext('2d').drawImage(c, 0, 0, el.width, el.height); }
  return { V, abrir, enquadrar, paraPintura, paraTela, sujar, passar, limparTudo, parede, padrao, rolar, visivel, quadro, foto, solta, ferramenta, sprite, aspecto, medida, caixaDe, chaoDe, ordem, carregar, img, miniatura, fio, get S() { return S; }, fechar() { S = null; } };
})();
