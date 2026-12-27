// The street: painted facades (arte/*.webp) on a code-drawn wet ground, props, cars, rain and light.
// To swap art: run gerador/preparar.py novas. It writes fachadas.js (window.FACHADAS), which overrides SEG and CENAS below:
// SEG = file, width in street units, base = where the pavement starts (0..1 of the height).
const Cena = (() => {
  'use strict';
  const SEG = {
    predio: { img: ['predio'], w: 480, base: 0.872 }, teatro: { img: ['teatro'], w: 480, base: 0.862, letreiro: [0.045, 0.52, 0.89, 0.11] }, bar: { img: ['bar'], w: 480, base: 0.865 },
    estacao: { img: ['relogio', 'plataforma'], w: 960, base: 0.73 }, porto: { img: ['porto'], w: 960, base: 0.83, some: 1 }, praca: { img: ['praca'], w: 960, base: 0.74, some: 1 },
  };
  // '-' = mirrored
  const CENAS = {
    predios: ['predio', 'bar', '-predio', 'predio', '-bar', '-predio'], teatro: ['bar', 'teatro', 'predio', '-bar', 'teatro', '-predio'], estacao: ['estacao', '-estacao', 'estacao'],
    porto: ['bar', 'porto', '-predio', '-porto'], praca: ['predio', 'praca', '-bar', '-praca'],
  };
  if (window.FACHADAS) { Object.assign(SEG, FACHADAS.SEG); Object.assign(CENAS, FACHADAS.CENAS); }
  const X0 = -240, LARG = 2880, ALTO = 580, CHAO = 330, K = 1.4, TAU = Math.PI * 2, imgs = {};
  const carregar = () => Promise.all([...new Set([...Object.values(SEG).flatMap((x) => x.img), 'ceu', 'capa', 'erro', ...(window.FACHADAS?.extras || []), ...(window.NOVAS || [])])].map((n) => Comum.imagem(`arte/${n}.webp`).then((i) => { imgs[n] = i; }).catch(() => {})));
  let fundo = null, qual = '', brilho = null, grao = null, padrao = null;

  /** two planes of far buildings in the haze, for streets whose painted front is low */
  function horizonte(g, x, w, y, r) {
    g.save(); g.beginPath(); g.rect(x, -ALTO, w + 1, y + ALTO + 1); g.clip(); let q = g.createLinearGradient(0, -ALTO, 0, y); q.addColorStop(0, '#0f0e10'); q.addColorStop(0.6, '#2c2018'); q.addColorStop(1, '#3a2817'); g.fillStyle = q; g.fillRect(x, -ALTO, w + 1, y + ALTO + 1);
    for (const [cor, alt, jan] of [['#221a15', 210, 0.1], ['#1a130e', 120, 0.24]]) for (let a = x - 20; a < x + w;) { const l = 46 + r() * 74, h = alt * (0.45 + r() * 0.75); g.fillStyle = cor; g.fillRect(a, y - h, l + 1, h + 2); if (r() < 0.3) g.fillRect(a + l * 0.4, y - h - 22, 3, 22); if (r() < 0.25) { g.fillRect(a + 8, y - h - 16, 20, 11); g.fillRect(a + 11, y - h - 6, 2, 7); g.fillRect(a + 23, y - h - 6, 2, 7); }
      for (let b = a + 8; b < a + l - 9; b += 13) for (let v = y - h + 10; v < y - 8; v += 17) if (r() < jan) { g.fillStyle = r() < 0.3 ? 'rgba(255,205,125,.6)' : 'rgba(214,140,56,.36)'; g.fillRect(b, v, 5, 8); } a += l; }
    g.restore();
  }
  function pintar(cena, geo) {
    const idi = Comum.idioma; if (qual === cena + idi) return; qual = cena + idi; fundo ||= document.createElement('canvas'); fundo.width = LARG * K; fundo.height = (ALTO + CHAO) * K;
    const g = fundo.getContext('2d'), r = Regras.sorte(77); g.setTransform(K, 0, 0, K, -X0 * K, ALTO * K);
    let x = X0;
    for (const nome of CENAS[cena]) {
      const vira = nome[0] === '-', s = SEG[nome.replace(/^-/, '')], us = s.img.map((n) => imgs[n]).filter(Boolean); if (!us.length) { x += s.w; continue; }
      let y = 0; for (let i = us.length - 1; i >= 0; i--) {
        const im = us[i], h = im.height * s.w / im.width, b = i === us.length - 1 ? s.base : 1, topo = y - h * b; g.save(); if (vira) { g.translate(x + s.w, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(im, 0, 0, im.width, im.height * b, 0, topo, s.w + 0.6, h * b + 0.6); g.restore();
        if (s.letreiro) { const [a, c, d, e] = s.letreiro; g.save(); g.fillStyle = '#1a0f05'; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = ['ONE WINDOW', idi === 'pt' ? 'HOJE · SÓ UMA CHAPA' : 'TONIGHT · ONE PLATE ONLY']; g.font = '31px Limelight, serif'; g.fillText(f[0], x + s.w * (a + d / 2), topo + h * (c + e * 0.3), s.w * d * 0.94); g.font = '19px Limelight, serif'; g.fillText(f[1], x + s.w * (a + d / 2), topo + h * (c + e * 0.8), s.w * d * 0.9); g.restore(); }
        if (s.some) { const q = g.createLinearGradient(0, topo, 0, topo + 130); q.addColorStop(0, '#1a130e'); q.addColorStop(1, 'rgba(26,19,14,0)'); g.fillStyle = q; g.fillRect(x, topo - 1, s.w, 131); }
        y = topo;
      }
      if (y > -ALTO) horizonte(g, x, s.w, y, r);
      x += s.w;
    }
    // night: walls sink into the dark towards the roofs, slightly cool, so the windows and the lamps do the lighting
    g.globalCompositeOperation = 'multiply'; let q = g.createLinearGradient(0, -ALTO, 0, 0); q.addColorStop(0, '#77727c'); q.addColorStop(0.55, '#a59a94'); q.addColorStop(1, '#d8c4ac'); g.fillStyle = q; g.fillRect(X0, -ALTO, LARG, ALTO); g.globalCompositeOperation = 'source-over';
    // mist at the foot of the walls: this is what makes black paper readable against a black wall
    q = g.createLinearGradient(0, -170, 0, 0); q.addColorStop(0, 'rgba(176,112,44,0)'); q.addColorStop(0.55, 'rgba(176,112,44,.2)'); q.addColorStop(1, 'rgba(186,118,46,.5)'); g.fillStyle = q; g.fillRect(X0, -170, LARG, 171);
    const faixa = (y0, y1, a, b) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(X0, y0, LARG, y1 - y0 + 0.5); };
    faixa(0, 58, '#6e4820', '#80552a'); faixa(58, 64, '#a87436', '#2c1b0e'); faixa(64, 142, '#3b2716', '#54371d'); faixa(142, 148, '#23150b', '#ab783a'); faixa(148, 214, '#80562a', '#64421f'); faixa(214, CHAO, '#38230f', '#0d0906');
    // stones, joints and tyre polish
    for (let i = 0; i < 900; i++) { const y = 66 + r() * 74, a = X0 + r() * LARG; g.fillStyle = r() < 0.5 ? 'rgba(255,190,100,.07)' : 'rgba(14,8,4,.2)'; g.fillRect(a, y, 5 + r() * 9, 1 + (y - 60) / 40); }
    g.strokeStyle = 'rgba(28,15,5,.5)'; g.lineWidth = 1; g.beginPath(); for (let i = X0; i < X0 + LARG; i += 46) { g.moveTo(i, 0); g.lineTo(i - 9, 58); g.moveTo(i + 30, 148); g.lineTo(i + 15, 214); } for (const y of [17, 36, 169, 191]) { g.moveTo(X0, y); g.lineTo(X0 + LARG, y); } g.stroke();
    for (const f of geo.faixas) { g.fillStyle = 'rgba(238,204,146,.62)'; for (let i = 0; i < 6; i++) { const a = f - 57 + i * 20; g.beginPath(); g.moveTo(a + 4, 66); g.lineTo(a + 15, 66); g.lineTo(a + 13, 140); g.lineTo(a, 140); g.fill(); } }
    // doors and shop displays: fixed marks the clues talk about
    for (const v of geo.portas) { g.fillStyle = '#0f0a06'; g.fillRect(v - 25, -106, 50, 106); g.fillStyle = '#1f140a'; g.fillRect(v - 20, -84, 40, 84); g.fillStyle = '#f0b354'; g.fillRect(v - 20, -101, 40, 13); g.fillStyle = '#c98a34'; g.fillRect(v + 12, -44, 3, 7); }
    for (const v of geo.vitrines) { // the window throws its light on the pavement
      { const l = g.createLinearGradient(0, 0, 0, 58); l.addColorStop(0, 'rgba(255,196,104,.6)'); l.addColorStop(1, 'rgba(255,186,92,0)'); g.fillStyle = l; g.globalCompositeOperation = 'screen'; g.beginPath(); g.moveTo(v - 38, 0); g.lineTo(v + 38, 0); g.lineTo(v + 62, 58); g.lineTo(v - 62, 58); g.fill(); g.globalCompositeOperation = 'source-over'; }
      g.fillStyle = '#0f0a06'; g.fillRect(v - 45, -108, 90, 108); const l = g.createLinearGradient(0, -98, 0, -14); l.addColorStop(0, '#ffe0a0'); l.addColorStop(1, '#eba544'); g.fillStyle = l; g.fillRect(v - 39, -98, 78, 82);
      g.fillStyle = '#0f0a06'; g.beginPath(); g.moveTo(v - 52, -108); g.lineTo(v + 52, -108); g.lineTo(v + 58, -96); g.lineTo(v - 58, -96); g.fill(); g.fillStyle = '#7d4f1c'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(v - 46 + i * 21, -108); g.lineTo(v - 36 + i * 21, -108); g.lineTo(v - 37 + i * 21, -96); g.lineTo(v - 49 + i * 21, -96); g.fill(); }
      g.fillStyle = '#6b431a'; for (const dx of [-24, 22]) { g.fillRect(v + dx - 1.5, -44, 3, 28); g.beginPath(); g.ellipse(v + dx, -45, 13, 3, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(v + dx, -48, 7, 7, 0, Math.PI, 0); g.fill(); } g.strokeStyle = 'rgba(255,245,220,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(v - 30, -56); g.lineTo(v - 4, -92); g.moveTo(v - 22, -56); g.lineTo(v + 1, -88); g.stroke();
    }
    molhado(g, geo, r);
  }
  /** wet ground: the wall upside down in the pavement, then the pool and the long streak under every lamp */
  function molhado(g, geo, r) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const base = ALTO * K; g.globalCompositeOperation = 'screen';
const alt = 188 * K, [m, gm] = quadro(LARG * K / 2, alt / 2); gm.translate(0, alt / 2); gm.scale(0.5, -0.5); gm.drawImage(fundo, 0, base - alt, LARG * K, alt, 0, 0, LARG * K, alt); gm.setTransform(1, 0, 0, 1, 0, 0);
    gm.globalCompositeOperation = 'multiply'; let q = gm.createLinearGradient(0, 0, 0, alt / 2); q.addColorStop(0, '#e09a4a'); q.addColorStop(0.5, '#7a4a1c'); q.addColorStop(1, '#000'); gm.fillStyle = q; gm.fillRect(0, 0, m.width, m.height);
    for (const [d, a] of [[-7, 0.16], [0, 0.22], [7, 0.16]]) { g.globalAlpha = a; g.drawImage(m, d * K, base, LARG * K, alt * 1.15); } g.restore();
    sprites(); g.save(); g.globalCompositeOperation = 'screen';
    for (const [x, l] of geo.postes) { const y = l ? 151 : 57; g.globalAlpha = 0.55; g.drawImage(brilho, x - 190, y - 46, 380, 92); g.globalAlpha = 0.25; g.drawImage(brilho, x - 80, y - 20, 160, 40); g.globalAlpha = 0.5; g.drawImage(brilho, x - 9, y - 6, 18, 120); if (!l) { g.globalAlpha = 0.5; g.drawImage(brilho, x - 190, -340, 380, 380); } }
    g.globalAlpha = 1; for (let i = 0; i < 700; i++) { const p = geo.postes[Math.floor(r() * geo.postes.length)], x = p[0] + (r() + r() - 1) * 170, y = Math.min(212, Math.max(2, (p[1] ? 151 : 57) + (r() + r() - 1) * 44)); g.fillStyle = `rgba(255,212,140,${0.05 + r() * 0.16})`; g.fillRect(x, y, 4 + r() * 20, 0.8 + r()); }
    g.restore();
  }
  const quadro = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  let espelho = null, ge = null, sombra = null, cone = null, nevoa = null, grade = null;
  function sprites() {
    if (brilho) return; let g; [brilho, g] = quadro(128, 128); let q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,205,126,.95)'); q.addColorStop(0.14, 'rgba(255,172,76,.55)'); q.addColorStop(0.5, 'rgba(226,126,40,.16)'); q.addColorStop(1, 'rgba(226,126,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    [grao, g] = quadro(160, 160); let d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v * 0.86; d.data[i + 2] = v * 0.62; d.data[i + 3] = 26; } g.putImageData(d, 0, 0);
    // light cone under a lamp: soft sides, thins out towards the ground
    [cone, g] = quadro(200, 180); d = g.createImageData(200, 180); for (let y = 0; y < 180; y++) for (let x = 0; x < 200; x++) { const v = y / 180, m = 9 + 88 * v, b = Math.max(0, 1 - Math.abs(x - 100) / m), i = (y * 200 + x) * 4; d.data[i] = 255; d.data[i + 1] = 190; d.data[i + 2] = 104; d.data[i + 3] = 150 * b ** 0.8 * (1 - v) ** 0.65 * (0.35 + 0.65 * Math.min(1, v * 14)) * 0.72; } g.putImageData(d, 0, 0);
    [sombra, g] = quadro(64, 64); q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(6,3,1,.85)'); q.addColorStop(0.45, 'rgba(6,3,1,.5)'); q.addColorStop(1, 'rgba(6,3,1,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    // drifting mist, wraps at 512
    [nevoa, g] = quadro(512, 96); const r = Regras.sorte(5); for (let i = 0; i < 46; i++) { const x = r() * 512, y = 30 + r() * 40, a = 50 + r() * 70, h = 10 + r() * 18, k = 0.05 + r() * 0.07; for (const o of [-512, 0, 512]) { g.save(); g.translate(x + o, y); g.scale(a / 40, h / 40); const z = g.createRadialGradient(0, 0, 0, 0, 0, 40); z.addColorStop(0, `rgba(226,176,112,${k})`); z.addColorStop(1, 'rgba(226,176,112,0)'); g.fillStyle = z; g.fillRect(-40, -40, 80, 80); g.restore(); } }
    // nearest plane: a railing out of focus on our side of the street
    const [p, f] = quadro(150, 50); f.fillStyle = '#070504'; f.fillRect(0, 12, 150, 4); f.fillRect(0, 42, 150, 3); for (let i = 0; i < 10; i++) { f.fillRect(i * 15 + 6, 14, 2.4, 36); f.beginPath(); f.arc(i * 15 + 7, 9, 2.6, 0, TAU); f.fill(); } [grade, g] = quadro(150, 50); g.globalAlpha = 0.2; for (const [a, b] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.4], [0, -1.4], [1, 1], [-1, -1], [1, -1], [-1, 1]]) g.drawImage(p, a, b);
  }
  const luz = (g, x, y, r, a) => { g.globalAlpha = a; g.drawImage(brilho, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

  function poste(g, x, z, aceso) {
    g.fillStyle = Gente.PRETO; g.strokeStyle = Gente.PRETO; g.fillRect(x - 6, z - 8, 12, 8); g.fillRect(x - 4, z - 24, 8, 17); g.fillRect(x - 2, z - 196, 4, 176); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 11, z - 172); g.lineTo(x + 11, z - 172); g.stroke();
    g.fillStyle = aceso ? '#ffe3a6' : '#2a1b0d'; g.beginPath(); g.moveTo(x - 6, z - 196); g.lineTo(x + 6, z - 196); g.lineTo(x + 10, z - 219); g.lineTo(x - 10, z - 219); g.fill(); g.fillStyle = Gente.PRETO; g.beginPath(); g.moveTo(x - 13, z - 218); g.lineTo(x, z - 231); g.lineTo(x + 13, z - 218); g.fill(); g.fillRect(x - 1, z - 219, 2, 23); g.fillRect(x - 7, z - 198, 14, 3);
  }
  function banco(g, x, z) { g.fillStyle = 'rgba(20,10,4,.3)'; g.beginPath(); g.ellipse(x, z + 1, 44, 5, 0, 0, TAU); g.fill(); g.fillStyle = Gente.PRETO; for (const y of [-46, -38, -30]) g.fillRect(x - 38, z + y, 76, 5); g.fillRect(x - 40, z - 24, 80, 5); for (const a of [-35, 31]) { g.fillRect(x + a, z - 46, 4, 46); } g.fillStyle = 'rgba(255,196,120,.45)'; g.fillRect(x - 40, z - 24.6, 80, 1); g.fillRect(x - 38, z - 46.6, 76, 0.9); }
  function carro(g, c, x, t, aceso) {
    const E = 1.12, giro = x * c.d / (17 * E), treme = Math.sin(t * 17 + c.tipo) * 0.25 * Math.min(1, c.v / 80), freia = c.v < 40 ? 1 : 0; g.save(); g.translate(x, c.z + 16); g.scale(c.d * E, E);
    g.fillStyle = 'rgba(8,4,2,.6)'; g.beginPath(); g.ellipse(0, 1, 114, 8, 0, 0, TAU); g.fill();
    if (aceso) { g.globalCompositeOperation = 'screen'; let q = g.createLinearGradient(100, 0, 300, 0); q.addColorStop(0, 'rgba(255,214,130,.36)'); q.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(102, -31); g.lineTo(300, -58); g.lineTo(300, 6); g.lineTo(102, -24); g.fill(); g.globalAlpha = 0.7; g.drawImage(brilho, 90, -8, 230, 26); g.globalAlpha = 0.4; g.drawImage(brilho, 92, -2, 16, 70); g.globalAlpha = freia ? 0.55 : 0.28; g.drawImage(brilho, -126, -44, 36, 36); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // painted bodies, once arte/ has them (gerador/preparar.py extras): the drawing keeps shadow and lights, the picture is the car
    { const im = imgs[c.tipo === 2 ? 'n-carro-taxi' : 'n-carro-seda']; if (im) { const L = 226, A = L * im.height / im.width; g.drawImage(im, -L / 2, 5 - A + treme, L, A); g.restore(); return; } }
    const rodas = [-67, 68]; for (const a of rodas) { g.fillStyle = '#060403'; g.beginPath(); g.arc(a, -14, 21, 0, TAU); g.fill(); }
    g.save(); g.translate(0, treme); const ch = g.createLinearGradient(0, -80, 0, -8), cor = [['#8a5a26', '#2a1a0f', '#110b07'], ['#6b5a46', '#221b16', '#0e0a08'], ['#a06a2a', '#3a230f', '#120b06']][c.tipo]; ch.addColorStop(0, cor[0]); ch.addColorStop(0.42, cor[1]); ch.addColorStop(1, cor[2]);
    // body in one piece: trunk, roof, long bonnet
    g.fillStyle = ch; g.beginPath(); g.moveTo(-106, -14); g.bezierCurveTo(-112, -32, -100, -46, -78, -50); if (c.tipo === 2) { g.bezierCurveTo(-76, -62, -72, -78, -60, -79); g.lineTo(14, -79); g.bezierCurveTo(26, -78, 32, -62, 38, -50); } else { g.bezierCurveTo(-62, -70, -44, -80, -16, -80); g.bezierCurveTo(12, -80, 24, -68, 38, -50); } g.bezierCurveTo(66, -50, 94, -47, 102, -36); g.bezierCurveTo(108, -28, 108, -18, 106, -12); g.lineTo(92, -10); g.lineTo(-92, -10); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,214,146,.75)'; g.lineWidth = 1.3; g.beginPath(); if (c.tipo === 2) { g.moveTo(-68, -76); g.quadraticCurveTo(-64, -79, -58, -79.4); g.lineTo(14, -79.4); g.quadraticCurveTo(26, -76, 34, -56); } else { g.moveTo(-70, -60); g.bezierCurveTo(-56, -76, -38, -80.4, -16, -80.4); g.bezierCurveTo(12, -80, 24, -68, 36, -52); } g.moveTo(44, -50.4); g.bezierCurveTo(70, -50, 92, -47, 100, -38); g.stroke();
    // windows, with somebody at the wheel
    g.fillStyle = '#7c5122'; const jan = () => { g.beginPath(); g.moveTo(-56, -52); g.quadraticCurveTo(-48, -71, -24, -73); g.lineTo(-18, -73); g.lineTo(-18, -52); g.closePath(); g.moveTo(-12, -52); g.lineTo(-12, -73); g.quadraticCurveTo(10, -73, 27, -52); g.closePath(); }; jan(); g.fill(); g.save(); jan(); g.clip(); g.fillStyle = '#0d0806'; g.beginPath(); g.arc(3, -61, 5.4, 0, TAU); g.ellipse(2, -49, 11, 7, 0, 0, TAU); g.fill(); g.fillRect(-6, -67.4, 18, 2.2); g.fillRect(-2, -72, 10, 5); g.strokeStyle = 'rgba(255,232,186,.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-50, -50); g.lineTo(-30, -76); g.moveTo(12, -48); g.lineTo(30, -76); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(8,5,3,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-15, -50); g.lineTo(-15, -14); g.moveTo(34, -48); g.lineTo(30, -14); g.moveTo(-60, -50); g.quadraticCurveTo(-56, -30, -42, -14); g.stroke(); g.strokeStyle = 'rgba(255,214,146,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-88, -41); g.lineTo(94, -39); g.moveTo(-8, -44); g.lineTo(0, -44); g.stroke();
    // fenders over the wheels
    for (const [a, l] of [[-67, 34], [68, 36]]) { const f = g.createLinearGradient(0, -42, 0, -10); f.addColorStop(0, cor[0]); f.addColorStop(0.35, cor[1]); f.addColorStop(1, '#0c0806'); g.fillStyle = f; g.beginPath(); g.moveTo(a - l, -10); g.bezierCurveTo(a - l, -34, a - 20, -42, a, -42); g.bezierCurveTo(a + 20, -42, a + l, -32, a + l + 3, -10); g.lineTo(a + 20, -10); g.arc(a, -14, 20, 0.2, Math.PI - 0.2, true); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,214,146,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(a - l + 2, -20); g.bezierCurveTo(a - l + 6, -36, a - 16, -42, a, -42); g.bezierCurveTo(a + 18, -42, a + l - 4, -34, a + l, -20); g.stroke(); }
    g.fillStyle = '#0c0806'; g.fillRect(-34, -15, 66, 6); g.fillStyle = 'rgba(255,214,146,.55)'; g.fillRect(-32, -15.6, 62, 1); g.fillStyle = '#b98744'; g.fillRect(100, -19, 11, 4); g.fillRect(-111, -19, 11, 4); g.fillStyle = aceso ? '#fff0cc' : '#6d4a22'; g.beginPath(); g.ellipse(103, -30, 3.6, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = freia ? '#ffb45a' : '#a2521c'; g.fillRect(-106, -33, 4, 7); g.restore();
    for (const a of rodas) { g.save(); g.translate(a, -14); g.fillStyle = '#0a0706'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,214,146,.22)'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#c4a071'; g.beginPath(); g.arc(0, 0, 10.6, 0, TAU); g.arc(0, 0, 8.6, 0, TAU, true); g.fill(); g.rotate(giro); g.fillStyle = '#7d5526'; g.beginPath(); g.arc(0, 0, 7.4, 0, TAU); g.fill(); g.fillStyle = '#e2b26a'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.fillStyle = '#1a100a'; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.fillRect(-0.9, -6.6, 1.8, 2.6); } g.restore(); }
    g.restore();
  }

  /** what the puppet needs and the simulation does not know: heading, coat, landing. Lives on the person, only for drawing. */
  function corpo(p, t) {
    const alvo = p.anda && p.cruza ? (p.zs[1 - p.lado] > p.z ? 90 - p.dir * 17 : p.dir > 0 ? -73 : 253) : p.dir > 0 ? 0 : 180; let r = p.r; const w = p.anda || p.pulo ? 1 : 0;
    if (!r || t < r.t - 0.01 || t - r.t > 0.6) { r = p.r = { a: alvo, w, m: 0, vm: 0, t, chao: 0 }; }
    let dt = Math.min(0.06, Math.max(0, t - r.t)); r.t = t; if (!dt) return r; let d = ((alvo - r.a + 540) % 360 + 360) % 360 - 180; if (Math.abs(d) > 176) d = Math.cos(r.a * Math.PI / 180) > 0 ? 180 : -180; // turn towards us, never flip
    const gira = Math.sign(d) * Math.min(Math.abs(d), Math.max(160, Math.abs(d) * 7) * dt); r.a += gira; r.w += (w - r.w) * (1 - Math.exp(-dt * 9)); if (Math.abs(w - r.w) < 0.01) r.w = w;
    const puxa = -2.6 * r.w - Math.abs(gira / dt) * 0.012 + (p.pulo ? -4 : 0); for (let i = 0; i < 2; i++) { r.vm += (-130 * (r.m - puxa) - 11 * r.vm) * dt / 2; r.m += r.vm * dt / 2; }
    if (p.pulo) r.ar = 1; else if (r.ar) { r.ar = 0; r.chao = 1; } r.chao *= Math.exp(-dt * 9); return r;
  }

  /** cam {x, y, z}; screen point (cx, cy) shows (cam.x, cam.y). al = fraction between two simulation steps. */
  function mundo(g, S, cam, w, h, cx, cy, al, op = {}) {
    sprites(); pintar(S.caso.cena, S.geo); const t = S.t + al * Regras.DT, z = cam.z, aceso = !S.escuro, piscou = S.ev.find((e) => e.n === 'acendeu'), pisca = aceso && !(piscou && t - piscou.t < 0.5 && Math.sin(t * 60) > 0.2);
    g.save(); g.fillStyle = '#17100b'; g.fillRect(0, 0, w, h);
    if (imgs.ceu) { const im = imgs.ceu, L = 700 * z, dx = cx - (cam.x * 0.25 + 60) * z, y = cy + (-ALTO - cam.y * 0.6 - 400) * z; for (let i = -2; i < 4; i++) if (dx + i * L < w && dx + (i + 1) * L > 0) g.drawImage(im, 0, 4, im.width, im.height * 0.5, dx + i * L, y, L + 1, L * im.height * 0.5 / im.width); }
    if (imgs['n-horizonte']) { const im = imgs['n-horizonte'], L = 1100 * z, A = L * im.height / im.width, dx = cx - cam.x * 0.45 * z, y = cy + (-ALTO + 40 - cam.y * 0.85) * z - A * 0.55; for (let i = -2; i < 5; i++) if (dx + i * L < w && dx + (i + 1) * L > 0) g.drawImage(im, dx + i * L, y, L + 1, A); }
    g.translate(cx, cy); g.scale(z, z); g.translate(-cam.x, -cam.y);
    const garoa = Math.max(S.chove, S.garoa || 0), ex = cam.x - cx / z - 30, dx = cam.x + (w - cx) / z + 30;
    { const a = Math.max(X0, ex), b = Math.min(X0 + LARG, dx); if (b > a) g.drawImage(fundo, (a - X0) * K, 0, (b - a) * K, (ALTO + CHAO) * K, a, -ALTO, b - a, ALTO + CHAO); }
    g.fillStyle = '#0d0906'; g.fillRect(ex, CHAO - 1, dx - ex, 2000); if (ex < X0) g.fillRect(ex, -ALTO, X0 - ex, ALTO + CHAO); if (dx > X0 + LARG) g.fillRect(X0 + LARG, -ALTO, dx - X0 - LARG, ALTO + CHAO);
    if (!pisca) { g.fillStyle = 'rgba(9,7,8,.8)'; g.fillRect(ex, -ALTO, dx - ex, ALTO + CHAO); const q = g.createLinearGradient(0, -120, 0, 200); q.addColorStop(0, 'rgba(150,120,90,0)'); q.addColorStop(0.5, 'rgba(150,118,84,.3)'); q.addColorStop(1, 'rgba(150,118,84,.12)'); g.fillStyle = q; g.fillRect(ex, -120, dx - ex, 330); }
    const visto = (x, m) => x > ex - m && x < dx + m;
    // mist behind the people
    const bruma = (y, h, v, a, L) => { g.globalAlpha = a; const o = ((t * v) % L + L) % L; for (let i = Math.floor((ex - o) / L); i * L + o < dx; i++) g.drawImage(nevoa, i * L + o, y, L + 0.5, h); g.globalAlpha = 1; };
    if (pisca) bruma(-120, 170, 7, 0.75, 620);
    // puddles
    for (const [x, l] of S.geo.pocas) if (visto(x, 60)) { const y = l ? 171 : 31; g.fillStyle = 'rgba(24,13,5,.75)'; g.beginPath(); g.ellipse(x, y, 28, 14.5, 0, 0, TAU); g.fill(); const q = g.createLinearGradient(0, y - 12, 0, y + 12); q.addColorStop(0, pisca ? '#e9b25c' : '#6d5a48'); q.addColorStop(0.45, pisca ? '#8d5b25' : '#41352b'); q.addColorStop(1, pisca ? '#3d2611' : '#241c17'); g.fillStyle = q; g.beginPath(); g.ellipse(x - 0.5, y - 0.6, 25, 12.2, 0, 0, TAU); g.fill(); g.fillStyle = pisca ? 'rgba(255,236,190,.7)' : 'rgba(190,160,130,.3)'; g.beginPath(); g.ellipse(x - 7, y - 6, 10, 2, -0.08, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,222,160,.55)'; g.lineWidth = 0.9; const n = S.ev.find((e) => e.n === 'pocada' && e.x === x); for (const f of [(t * 0.8 + x) % 1, (t * 0.8 + x + 0.5) % 1, n ? (t - n.t) : -1]) if (f >= 0 && (n || garoa > 0.2)) { g.globalAlpha = 1 - f; g.beginPath(); g.ellipse(x + (f * 7 % 1) - 3, y, 3 + f * 17, 1.5 + f * 8, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    // drops hitting the ground
    if (garoa > 0.05) { g.strokeStyle = 'rgba(255,220,158,.42)'; g.lineWidth = 0.8; g.beginPath(); const n = Math.round(34 * garoa / Math.max(0.7, z)); for (let i = 0; i < n; i++) { const c = t * 2.6 + i * 0.37, k = Math.floor(c), f = c - k, s1 = Math.abs(Math.sin(k * 12.98 + i * 78.2) * 43758.5) % 1, s2 = Math.abs(Math.sin(k * 39.4 + i * 11.1) * 24634.6) % 1; if (f > 0.55) continue; const x = ex + s1 * (dx - ex), y = 4 + s2 * 206, R = 1 + f * 9; g.moveTo(x + R, y); g.ellipse(x, y, R, R * 0.42, 0, 0, TAU); } g.stroke(); }
    const lamp = (x, l, a) => { g.globalAlpha = a; g.globalCompositeOperation = 'screen'; g.drawImage(cone, x - 118, (l ? 146 : 57) - 206, 236, 212); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
    if (pisca) for (const [x, l] of S.geo.postes) if (visto(x, 160)) lamp(x, l, 0.62);
    const claro = (x, lado) => { let m = null, md = 1e9; for (const q of S.geo.postes) { const d = Math.abs(q[0] - x) + (q[1] === lado ? 0 : 70); if (d < md) { md = d; m = q; } } return [Math.max(-1, Math.min(1, (m[0] - x) / 46)), Math.max(0, 1 - md / 300)]; };
    const itens = [];
    for (const [x, l] of S.geo.postes) if (visto(x, 60)) itens.push([l ? 146 : 57, 0, x, x]);
    for (const [x, l] of S.geo.bancos) if (visto(x, 60)) itens.push([l ? 176 : 12, 1, x, x]);
    for (const c of S.carros) { const x = (c.ax ?? c.x) + (c.x - (c.ax ?? c.x)) * al; if (visto(x, 330)) itens.push([c.z + 16, 2, c, x]); }
    for (const p of S.gente) { const x = (p.ax ?? p.x) + (p.x - (p.ax ?? p.x)) * al; let zz = (p.az ?? p.z) + (p.z - (p.az ?? p.z)) * al; if (!visto(x, 90)) continue; let alfa = 1; if (p.oculto) { alfa = p.some != null ? 1 - (t - p.some) / 0.6 : 0; if (alfa <= 0 || alfa > 1) continue; zz -= (1 - alfa) * 14; } else if (p.nasce && t - p.nasce < 0.6) { alfa = Math.max(0, (t - p.nasce) / 0.6); zz = zz * alfa; } if (p.a?.n === 'banco') { const k = Math.min(1, p.a.t / 0.4, (p.a.d - p.a.t) / 0.4); zz += ((p.lado ? 179 : 15) - zz) * Math.max(0, k); } itens.push([zz, 3, p, x, alfa]); }
    if (op.ateZ != null) for (let i = itens.length - 1; i >= 0; i--) if (itens[i][0] > op.ateZ && (itens[i][1] > 1 || Math.abs(itens[i][3] - cam.x) < 50)) itens.splice(i, 1);
    itens.sort((a, b) => a[0] - b[0]);
    const feitos = new Map(), dados = (p, x, y) => { if (feitos.has(p)) return feitos.get(p);
      const f = (p.af ?? p.f) + (p.f - (p.af ?? p.f)) * al, k = (0.9 + y / 200 * 0.2) * p.alt, pv = p.pulo ? Math.min(1, (p.pulo.t + al * Regras.DT) / p.pulo.d) : null, pulo = pv == null ? 0 : Math.sin(pv * Math.PI) * 15, fora = op.descartados?.has(p.id), r = corpo(p, t), ca = Math.cos(r.a * Math.PI / 180), lado = ca < 0 ? -1 : 1, [lx, perto] = claro(x, p.lado);
      const jeito = { c: Math.abs(ca), s: Math.sin(r.a * Math.PI / 180), K: k, w: r.w, luz: lx * lado, solta: r.m + 2.6 * r.w, esq: lado < 0, pulo: pv, pouso: r.chao, borda: !pisca ? '#8d8078' : perto > 0.6 ? '#f7c67f' : perto > 0.3 ? '#cf954e' : '#9c6a31' };
      const v = { f, k, pulo, fora, r, ca, lado, lx, jeito }; feitos.set(p, v); return v; };
    // reflections go to their own half-size sheet first, so overlapping paper does not show and the edges come out soft
    if (z > 0.8 && !op.semReflexo) {
      if (!espelho) [espelho, ge] = quadro(8, 8); const ew = Math.ceil(w / 2), eh = Math.ceil(h / 2); if (espelho.width !== ew || espelho.height !== eh) { espelho.width = ew; espelho.height = eh; } else { ge.setTransform(1, 0, 0, 1, 0, 0); ge.clearRect(0, 0, ew, eh); }
      ge.setTransform(z / 2, 0, 0, z / 2, (cx - cam.x * z) / 2, (cy - cam.y * z) / 2);
      for (const [y, tipo, o, x, alfa] of itens) { if (tipo !== 3) { if (tipo === 0) { ge.fillStyle = '#0a0502'; ge.fillRect(x - 2, y, 4, 60); } continue; } const { f, k, pulo, fora, r, lado, lx, jeito, ca } = dados(o, x, y); if (fora || alfa < 0.5) continue; ge.save(); ge.translate(x, y + 1 + pulo * 0.7); ge.scale(k * lado, -k * 0.7); Gente.desenhar(ge, o, f, t, { ...jeito, sombra: 1, cor: '#0a0502' }); ge.restore(); if (o.cao) { const cc = Math.max(0.5, Math.abs(ca)), kk = k * 0.84; ge.save(); ge.translate(x + lado * 42 * cc, y + 2); ge.scale(lado * kk * cc, -kk * 0.7); Gente.cao(ge, f * o.passada / Math.PI / kk, r.w, t + o.id, { sombra: 1, cor: '#0a0502', luz: lx }); ge.restore(); } }
      g.globalAlpha = 0.36; g.drawImage(espelho, cam.x - cx / z, cam.y - cy / z, ew * 2 / z, eh * 2 / z); g.globalAlpha = 1;
    }
    for (const [y, tipo, o, x, alfa] of itens) {
      if (tipo === 0) { poste(g, o, y, pisca); if (pisca) luz(g, o, y - 207, 120, 0.85); }
      else if (tipo === 1) banco(g, o, y); else if (tipo === 2) carro(g, o, x, t, true);
      else {
        const p = o, { f, k, pulo, fora, r, ca, lado, lx, jeito } = dados(p, x, y);
        g.globalAlpha = alfa * (1 - pulo / 40); g.drawImage(sombra, x - lx * 8 - 27 * k, y + 1 - 6 * k, 54 * k, 12 * k); g.globalAlpha = alfa;
        if (p.guarda && pisca) luz(g, x + p.dir * 16, y - 50, 34, 0.5); if (p.guarda && !pisca) luz(g, x + p.dir * 16, y - 50, 90, 0.8);
        if (p.cao) { const cc = Math.max(0.5, Math.abs(ca)), cx2 = x + lado * 42 * cc, kk = k * 0.84, an = f * p.passada / Math.PI / kk; g.drawImage(sombra, cx2 - 26 * k * cc, y + 2 - 5 * k, 52 * k * cc, 10 * k); g.save(); g.translate(cx2, y + 1.5); g.scale(lado * kk * cc, kk); Gente.cao(g, an, r.w, t + p.id, { cor: fora ? '#57391a' : undefined, borda: fora ? '#57391a' : jeito.borda, luz: lx * lado, tipo: p.id % 2 }); g.restore(); g.strokeStyle = fora ? '#57391a' : Gente.AMBAR; g.lineWidth = 1; g.beginPath(); g.moveTo(x + lado * 21 * k * Math.abs(ca), y - 61 * k); g.quadraticCurveTo(x + lado * 34 * k * cc, y - 32 * k, cx2 + lado * 13 * k * cc, y - 26 * k); g.stroke(); }
        g.save(); g.translate(x, y - pulo); g.scale(k * lado, k); Gente.desenhar(g, p, f, t, fora ? { ...jeito, sombra: 1, cor: '#4f331a' } : jeito); g.restore(); g.globalAlpha = 1;
        if (fora) { g.strokeStyle = 'rgba(255,224,170,.85)'; g.lineWidth = 2.4 / Math.max(0.8, z); g.beginPath(); const s = 6, yy = y - 128 * k; g.moveTo(x - s, yy - s); g.lineTo(x + s, yy + s); g.moveTo(x + s, yy - s); g.lineTo(x - s, yy + s); g.stroke(); }
        const poca = p.anda && S.ev.find((e) => e.n === 'pocada' && Math.abs(e.x - x) < 30 && Math.abs(e.z - y) < 3 && t - e.t < 0.5); if (poca) { const u = (t - poca.t) / 0.5; g.fillStyle = 'rgba(255,224,160,' + (0.9 - u * 0.9) + ')'; for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.45; g.beginPath(); g.arc(poca.x + Math.cos(a) * 22 * u, y + Math.sin(a) * 20 * u + 16 * u * u, 1.8, 0, TAU); g.fill(); } }
      }
    }
    // air in front of the people: cones, near mist, the railing on our side
    if (pisca) { for (const [x, l] of S.geo.postes) if (visto(x, 160)) lamp(x, l, l ? 0.3 : 0.2); bruma(120, 150, -11, 0.6, 760); }
    if (!op.semGrade) { const px = 1.35, o = cam.x * (px - 1), L = 190; g.save(); g.translate(-o, 0); for (let i = Math.floor((ex + o) / L); i * L < dx + o; i++) g.drawImage(grade, i * L, 234, L + 0.5, 74); g.restore(); }
    // rain that catches the lamp light
    if (garoa > 0.05 && pisca && !op.semChuva) { g.strokeStyle = 'rgba(255,228,172,.5)'; g.lineWidth = 0.9; g.beginPath(); for (const [x, l] of S.geo.postes) if (visto(x, 90)) { const topo = (l ? 146 : 57) - 200, n = Math.round(26 * garoa); for (let i = 0; i < n; i++) { const s = ((i * 7919) % 97) / 97, v = ((t * (2.6 + s) + i * 0.173) % 1), m = 6 + 84 * v, X = x + (((i * 37) % 100) / 50 - 1) * m; g.moveTo(X, topo + v * 196); g.lineTo(X - 1.4, topo + v * 196 + 9); } } g.stroke(); }
    g.restore();
    // three depths of rain
    if (garoa > 0.02 && !op.semChuva) for (const [dens, vel, comp, larg, cor, par] of [[9000, 620, 9, 0.8, 'rgba(226,188,136,.2)', 0.5], [7600, 980, 20, 1.1, 'rgba(255,220,160,.3)', 1], [42000, 1500, 52, 2.4, 'rgba(255,224,170,.13)', 1.7]]) { const n = Math.round((w * h / dens) * garoa), a = 0.6 + z * 0.3; g.strokeStyle = cor; g.lineWidth = larg; g.beginPath(); for (let i = 0; i < n; i++) { const s = ((i * 7919 + dens) % 997) / 997, L = comp * (0.8 + s * 0.5) * a, y = ((t * vel * (0.85 + s * 0.3) + i * 137.5) % (h + 90)) - 70, x = (((i * 97.13 - t * 70 * par - cam.x * z * par * 0.8) % (w + 40)) + w + 40) % (w + 40) - 20; g.moveTo(x, y); g.lineTo(x - L * 0.09, y + L); } g.stroke(); }
  }
  function granular(g, w, h, a = 1) { sprites(); padrao ||= g.createPattern(grao, 'repeat'); const x = Math.floor(performance.now() / 70) * 53 % 160, y = Math.floor(performance.now() / 70) * 89 % 160; g.save(); g.globalAlpha = a; g.translate(-x, -y); g.fillStyle = padrao; g.fillRect(0, 0, w + 160, h + 160); g.restore(); }
  return { carregar, mundo, granular, graoURL() { sprites(); return grao.toDataURL(); }, imgs, ALTO };
})();
