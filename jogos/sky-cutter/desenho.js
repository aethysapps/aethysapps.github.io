// Sky Cutter: everything that is painted. Reads the match, never changes it.
(function () {
  'use strict';
  const R = window.Regras, F = window.Fisica, Fo = window.Formas.F, RAB = window.Formas.RAB, { NL, lim, CHAO } = F;
  let g, S = 1, OX = 0, OY = 0, W = 0, H = 0, f = 1, img = {};
  const X = (x) => OX + x * S, Y = (y) => OY - y * S, mix = (a, b) => a + (b - a) * f;
  const EU = { cor: '#fbf1da', cor2: '#c8432b' }, cores = (id) => Fo[id] || EU;
  const ruido = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  // ---- background, painted once: picture + time of day + foreground hill
  let fundoCache = null;
  const CHAOCOR = { 1: ['#7d6a33', '#4d4a2a', '#c49a45'], 2: ['#4b5a3c', '#2f3a35', '#8a8a55'], 3: ['#6e5248', '#43343a', '#a07a5c'] };
  const LUZ = [null, 'rgba(255,196,170,.55)', 'rgba(112,112,178,.8)'];
  function morroY(x) { return CHAO - 6 + Math.sin(x * 0.011 + 1) * 5 + Math.sin(x * 0.03) * 2; }
  function fundo(def, c) {
    const chave = def.fundo + '|' + def.luz + '|' + c.width + '|' + c.height + '|' + !!img['morro' + def.fundo];
    if (!fundoCache || fundoCache.chave !== chave) {
      const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const x = k.getContext('2d'), i = img['morro' + def.fundo], q = c.width / W;
      const gr = x.createLinearGradient(0, 0, 0, k.height); gr.addColorStop(0, '#6fa3b8'); gr.addColorStop(1, '#f2b183'); x.fillStyle = gr; x.fillRect(0, 0, k.width, k.height);
      if (i) { const e = Math.max(k.width / i.width, k.height / i.height), w = i.width * e, h = i.height * e; x.save(); if (def.luz === 1) { x.translate(k.width, 0); x.scale(-1, 1); } x.drawImage(i, (k.width - w) / 2, k.height - h, w, h); x.restore(); }
      if (LUZ[def.luz]) { x.globalCompositeOperation = 'multiply'; x.fillStyle = LUZ[def.luz]; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'source-over'; }
      x.scale(q, q); const [a, b, cl] = CHAOCOR[def.fundo], esc = def.luz === 2 ? 0.62 : 1;
      if (def.fundo !== 3) {
        x.beginPath(); x.moveTo(0, H); for (let p = 0; p <= W + 8; p += 8) x.lineTo(p, Y(morroY((p - OX) / S))); x.lineTo(W, H); x.closePath();
        const t = x.createLinearGradient(0, Y(CHAO), 0, H + 20); t.addColorStop(0, a); t.addColorStop(1, b); x.fillStyle = t; x.fill(); x.save(); x.clip();
        for (let n = 0; n < W * 1.4; n++) { const px = ruido(n) * W, py = Y(CHAO) + ruido(n + 0.5) * (H - Y(CHAO)); x.strokeStyle = ruido(n + 0.2) < 0.4 ? cl : b; x.globalAlpha = 0.35; x.lineWidth = 1 + ruido(n + 0.7) * 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 6, py - 5, px + 16 * ruido(n + 0.9), py - 7); x.stroke(); } x.restore();
      } else { // rooftop slab
        const y = Y(CHAO); x.fillStyle = a; x.fillRect(0, y, W, H - y); x.fillStyle = cl; x.fillRect(0, y, W, 5 * S); x.fillStyle = 'rgba(40,20,25,.35)'; x.fillRect(0, y + 5 * S, W, 3 * S);
        x.globalAlpha = 0.16; for (let n = 0; n < W * 0.7; n++) { x.fillStyle = n % 2 ? '#fff0d8' : '#201418'; x.fillRect(ruido(n) * W, y + 8 * S + ruido(n + 0.4) * (H - y), 4 + ruido(n + 0.8) * 26, 1 + ruido(n + 0.6) * 2.5); }
      }
      x.globalAlpha = 1; if (esc < 1) { x.fillStyle = 'rgba(30,26,60,.38)'; x.fillRect(0, Y(CHAO) - 12, W, H); }
      fundoCache = k; k.chave = chave;
    }
    g.drawImage(fundoCache, 0, 0, W, H);
  }

  // ---- cloth: each sail point goes through the bow of the spar, the belly, the flutter, the bank and the tilt
  const NARIZ = [0, -24], OD = [22, -5], OE = [-22, -5], PE = [0, 28];
  function pano(k) {
    const vela = lim(k.vela ?? 1, 0, 1.6), mole = lim(0.75 - vela, 0, 1) * 1.6 + (k.estol || 0) * 0.9, fl = (0.35 + mole * 3.4) * 1.5, rol = lim(k.rol || 0, -0.7, 0.7), cr = Math.cos(rol), sr = Math.sin(rol), tomb = Math.min(0.68, lim(0.95 - vela, 0, 0.8) * 0.8 + (k.estol || 0) * 0.2), cp = Math.cos(tomb), sp = Math.sin(tomb), t = k.fase * 21;
    return (x, y, z0) => {
      const l = Math.abs(x) / 22, onda = Math.sin(y * 0.3 + l * 3.4 - t + (x < 0 ? 1.3 : 0)) * fl * l * (y > -6 ? 1 : 0.35);
      const z = -l * l * 7 * vela - Math.sin(Math.min(1, l) * Math.PI) * 4.5 * vela + onda * 1.5;
      if (z0) return z; const px = x * (1 - 0.05 * vela * l), rx = px * cr + z * sr, rz = z * cr - px * sr, py = y * cp - rz * sp, p = 1 + rz * 0.007;
      return [rx * p, py * p + onda * 0.5];
    };
  }
  function contorno(P) { // outline with taut scalloped edges
    const v = [], lado = (a, b, n, cur) => { for (let i = 0; i < n; i++) { const t = i / n, s = Math.sin(t * Math.PI) * cur, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; v.push(P(x * (1 + s), y * (1 + s))); } };
    lado(NARIZ, OD, 6, 0.09); lado(OD, PE, 9, -0.1); lado(PE, OE, 9, -0.1); lado(OE, NARIZ, 6, 0.09); return v;
  }
  const poli = (v) => { g.beginPath(); for (let i = 0; i < v.length; i++) g[i ? 'lineTo' : 'moveTo'](v[i][0], v[i][1]); g.closePath(); };
  const linhaP = (P, a, b, n) => { const v = []; for (let i = 0; i <= n; i++) v.push(P(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)); return v; };
  // papers of one kite, already bent by the wind: [{cor, v}]. The plain one keeps its own taut outline.
  const curvar = (P, v) => v.map((p) => P(p[0], p[1]));
  const papeis = (P, id) => (Fo[id] ? Fo[id].partes.map((p) => ({ cor: p.cor || Fo[id].cor, v: curvar(P, p.v) })) : [{ cor: EU.cor, v: contorno(P) }]);
  function pincel(P) { // what formas.js paints with
    const cheio = (pts) => { let v = []; if (pts.length > 14) v = curvar(P, pts); else for (let i = 0; i < pts.length; i++) v = v.concat(linhaP(P, pts[i], pts[(i + 1) % pts.length], 4)); return v; };
    return { pol(cor, pts) { g.fillStyle = cor; poli(cheio(pts)); g.fill(); }, bola(cor, x, y, r) { const v = []; for (let i = 0; i < 18; i++) v.push(P(x + Math.cos(i / 2.865) * r, y + Math.sin(i / 2.865) * r)); g.fillStyle = cor; poli(v); g.fill(); }, risco(cor, w, pts) { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); } };
  }
  function pipaEm(k, id, esc = 1, minha = false) {
    const fo = Fo[id], P = pano(k), ps = papeis(P, id), n = 10, q = pincel(P), traco = (p) => { g.beginPath(); p.forEach((c, i) => g[i ? 'lineTo' : 'moveTo'](c[0], c[1])); g.stroke(); };
    const todos = () => { g.beginPath(); for (const p of ps) { for (let i = 0; i < p.v.length; i++) g[i ? 'lineTo' : 'moveTo'](p.v[i][0], p.v[i][1]); g.closePath(); } };
    g.save(); g.translate(X(mix(k.ox, k.x)), Y(mix(k.oy, k.y))); g.rotate(mix(k.oa, k.a)); g.scale(S * esc * (k.visX || 1), S * esc); if (k.visA) g.rotate(k.visA); g.lineJoin = g.lineCap = 'round';
    if (minha && fo) { g.strokeStyle = 'rgba(255,250,235,.92)'; g.lineWidth = 5.5; todos(); g.stroke(); } // the player's kite has a pale rim, so nobody mistakes it for the rival's
    if (fo) { g.strokeStyle = '#5a3a22'; g.lineWidth = 1.8; for (const h of [...(fo.atras || []), ...fo.hastes]) traco(linhaP(P, h[0], h[1], 4)); }
    if (fo && fo.borlas) for (const b of fo.borlas) { const c = P(b[0], b[1]); for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? fo.cor : fo.cor2; g.lineWidth = 1.7; g.beginPath(); g.moveTo(c[0], c[1]); g.quadraticCurveTo(c[0] + Math.sign(b[0]) * 4, c[1] + 6 + i, c[0] + i * 1.8 + Math.sin(k.fase * 11 + i) * 2, c[1] + 13); g.stroke(); } }
    if (fo && fo.antenas) { g.strokeStyle = '#3b2a5a'; g.lineWidth = 1.5; for (const l of [-1, 1]) traco([P(0, -18), P(l * 3, -26), P(l * 8, -30)]); }
    for (const p of ps) { poli(p.v); g.fillStyle = p.cor; g.fill(); }
    g.save(); todos(); g.clip();
    if (fo) fo.pinta(q); else { q.pol(EU.cor2, [[0, -26], [25, -26], [25, -5], [0, -5]]); q.pol(EU.cor2, [[0, -5], [0, 30], [-25, 30], [-25, -5]]); }
    // light on the folds: slope of the cloth, strip by strip
    for (let i = -3; i < n + 3; i++) {
      const a = -22 + (44 * i) / n, b = a + 44 / n, y = 6, dz = (P(b, y, 1) - P(a, y, 1)) / (b - a), l = lim(-dz * 0.42 + Math.sin(k.rol || 0) * 0.55, -0.42, 0.42);
      if (Math.abs(l) < 0.02) continue; g.fillStyle = l > 0 ? `rgba(255,244,214,${l * 0.85})` : `rgba(60,16,40,${-l})`; poli([P(a - 0.3, -33), P(b + 0.3, -33), P(b + 0.3, 2), P(b + 0.3, 33), P(a - 0.3, 33), P(a - 0.3, 2)]); g.fill();
    }
    // brush marks travel with the paper
    g.lineWidth = 0.9; for (let i = 0; i < 18; i++) { const x = ruido(i + n) * 48 - 24, y = ruido(i + 7.3) * 50 - 25, p = P(x, y), c = P(x + 7, y + 1.5); g.strokeStyle = i % 2 ? 'rgba(255,250,230,.28)' : 'rgba(70,20,10,.16)'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(c[0], c[1]); g.stroke(); }
    g.restore();
    if (!fo) { g.strokeStyle = 'rgba(80,45,20,.8)'; g.lineWidth = 1.3; traco(linhaP(P, NARIZ, PE, 5)); const arco = []; for (let i = 0; i <= 10; i++) { const t = i / 10; arco.push(P(-22 + 44 * t, -5 - Math.sin(t * Math.PI) * 9)); } traco(arco); }
    g.strokeStyle = '#3a2419'; g.lineWidth = 1.5; for (const p of ps) { poli(p.v); g.stroke(); }
    if (id === 'ouro' && k.treino) { g.rotate(-mix(k.oa, k.a)); g.font = '700 25px Letra'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#5a2b12'; g.strokeText('2', 0, 0); g.fillStyle = '#fffaf0'; g.fillText('2', 0, 0); } g.restore();
  }
  function rabiola(k, id) {
    const { cor, cor2 } = cores(id), c = k.rab, NR = c.n, px = (i) => X(mix(c.ox[i], c.x[i])), py = (i) => Y(mix(c.oy[i], c.y[i])); g.lineCap = 'round';
    g.strokeStyle = 'rgba(60,35,25,.7)'; g.lineWidth = 1.1 * S; g.beginPath(); g.moveTo(px(0), py(0)); for (let i = 1; i < NR; i++) g.quadraticCurveTo(px(i), py(i), (px(i) + px(i + 1)) / 2, (py(i) + py(i + 1)) / 2); g.lineTo(px(NR), py(NR)); g.stroke();
    if (RAB[id] === 'disco') { for (let i = NR - (NR % 2); i >= 2; i -= 2) { const t = (8.6 - (i / NR) * 4.6) * S; g.fillStyle = i % 4 ? cor2 : '#e8b33a'; g.strokeStyle = '#3a2419'; g.lineWidth = 1.2 * S; g.beginPath(); g.arc(px(i), py(i), t, 0, 7); g.fill(); g.stroke(); g.fillStyle = cor; g.beginPath(); g.arc(px(i), py(i), t * 0.45, 0, 7); g.fill(); } return; }
    if (RAB[id] === 'petala') { for (let i = 2; i <= NR; i += 2) { const t = (i === NR ? 7 : 5.4) * S, a = k.fase * 2 + i; g.fillStyle = i % 4 ? cor2 : cor; g.beginPath(); for (let j = 0; j < 5; j++) { const x = px(i) + Math.cos(a + j * 1.257) * t * 0.62, y = py(i) + Math.sin(a + j * 1.257) * t * 0.62; g.moveTo(x + t * 0.52, y); g.arc(x, y, t * 0.52, 0, 7); } g.fill(); g.fillStyle = '#f7ead8'; g.beginPath(); g.arc(px(i), py(i), t * 0.36, 0, 7); g.fill(); } return; }
    for (let q = 0; q < 2; q++) { // paper strips: hang back along the string and flap
      g.fillStyle = q ? cor2 : id === 'eu' ? '#f0b040' : cor; g.beginPath();
      for (let i = 1 + q; i <= NR; i += 2) for (const l of [-1, 1]) {
        const x = px(i), y = py(i), tx = px(i) - px(i - 1), ty = py(i) - py(i - 1), vx = (c.x[i] - c.ox[i]) / F.PASSO, vy = (c.y[i] - c.oy[i]) / F.PASSO, vel = Math.min(1, Math.hypot(vx, vy) / 160);
        const an = Math.atan2(ty - (-vy) * 0.03 * S, tx - vx * 0.03 * S) + l * (0.95 - vel * 0.5) + Math.sin(k.fase * (13 + vel * 9) - i * 1.1 + l) * (0.25 + 0.3 * (1 - vel)), t = (i === NR ? 14 : 9.5) * S, w = 1.9 * S, cx = Math.cos(an), cy = Math.sin(an), o = Math.sin(k.fase * 17 - i + l * 2) * 2.6 * S;
        g.moveTo(x - cy * w * 0.4, y + cx * w * 0.4); g.quadraticCurveTo(x + cx * t * 0.55 - cy * (w + o), y + cy * t * 0.55 + cx * (w + o), x + cx * t, y + cy * t); g.quadraticCurveTo(x + cx * t * 0.55 + cy * (w - o), y + cy * t * 0.55 - cx * (w - o), x + cy * w * 0.4, y - cx * w * 0.4);
      }
      g.fill();
    }
  }
  function fio(c, cor, esp, ate, fim, claro) {
    if (!claro) esp *= Math.min(1, S * 1.25);
    const n = ate ?? c.n, px = (i) => X(mix(c.ox[i], c.x[i])), py = (i) => Y(mix(c.oy[i], c.y[i])); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(px(0), py(0));
    for (let i = 1; i < n; i++) g.quadraticCurveTo(px(i), py(i), (px(i) + px(i + 1)) / 2, (py(i) + py(i + 1)) / 2); if (fim) g.quadraticCurveTo(px(n), py(n), fim[0], fim[1]); else g.lineTo(px(n), py(n));
    if (!claro) { g.strokeStyle = 'rgba(50,25,25,.5)'; g.lineWidth = esp + 1.4 * Math.min(1, S * 1.25); g.stroke(); } g.strokeStyle = cor; g.lineWidth = esp; g.stroke();
  }
  const no = (k) => { const c = k.linha, dx = c.x[NL - 2] - k.x, dy = c.y[NL - 2] - k.y, d = Math.hypot(dx, dy) || 1, n = 9 + 5 * lim(k.vela, 0, 1); return [X(mix(k.ox, k.x) + dx / d * n), Y(mix(k.oy, k.y) + dy / d * n)]; };
  function cabresto(k, cor, esc) { // two short strings from the spine to the knot, pulled towards the hand
    const x = mix(k.ox, k.x), y = mix(k.oy, k.y), a = mix(k.oa, k.a), [kx, ky] = no(k);
    g.strokeStyle = cor; g.lineWidth = 1.2; g.beginPath(); for (const l of [14, -14]) { g.moveTo(X(x + Math.sin(a) * l * esc), Y(y + Math.cos(a) * l * esc)); g.lineTo(kx, ky); } g.stroke(); g.fillStyle = '#3a2419'; g.beginPath(); g.arc(kx, ky, 1.9 * S, 0, 7); g.fill();
  }

  // ---- wind you can see: grass or washing line in front, leaves in the air
  let folhas = [], capim = [], capimW = 0;
  function mundoVento(m, dt, calmo) {
    const mx = W / 2 / S + 30;
    if (capimW !== W + m.def.fundo * 1e4) { capimW = W + m.def.fundo * 1e4; capim = []; const passo = m.def.fundo === 3 ? 34 : 5; for (let x = -mx; x < mx; x += passo) capim.push({ x: x + ruido(x) * passo * 0.6, h: 13 + ruido(x + 0.3) * 17, a: 0, v: 0, c: ruido(x + 0.6), y: ruido(x + 0.8) * 16 }); }
    for (const c of capim) { const w = R.ar(m, c.x); c.v += ((w.wx * 0.0085 * w.u + Math.sin(m.tempo * 5 + c.x * 0.09) * 0.05 * w.u - c.a) * 60 - c.v * 5) * dt; c.a += c.v * dt; }
    const s = Math.sign(m.vento) || 1, raj = m.rajadas.find((r) => Math.abs(r.x) < mx + 60), quer = calmo ? 3 : raj ? 34 : 5;
    if (folhas.length < quer && Math.random() < dt * (raj ? 40 : 3)) folhas.push({ x: raj ? raj.x + (Math.random() - 0.3) * 90 * raj.lado : -s * mx, y: CHAO + Math.random() * (raj ? 520 : 260), a: Math.random() * 6, v: 0, t: 0, c: Math.floor(Math.random() * 3), e: 0.7 + Math.random() * 0.7 });
    for (const p of folhas) { const w = R.ar(m, p.x); p.t += dt; p.a += dt * (3 + Math.abs(w.wx) * 0.05); p.x += (w.wx * (0.6 + p.e * 1.1) + Math.sin(p.t * 2.3 + p.e * 40) * 30) * dt; p.v += (-16 + (w.u - 1) * 90 + Math.sin(p.t * 4 + p.c) * 26 - p.v) * 2 * dt; p.y += p.v * dt; }
    folhas = folhas.filter((p) => Math.abs(p.x) < mx + 90 && p.y > CHAO - 30 && p.t < 14);
  }
  const FOLHA = ['#6f7a34', '#c98a2e', '#9c4a26'];
  function ar(m) {
    for (const p of folhas) { g.save(); g.translate(X(p.x), Y(p.y)); g.rotate(p.a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(p.a * 1.7))); g.fillStyle = FOLHA[p.c]; const t = 6.5 * S * p.e; g.beginPath(); g.moveTo(-t, 0); g.quadraticCurveTo(0, -t * 0.8, t, 0); g.quadraticCurveTo(0, t * 0.8, -t, 0); g.fill(); g.restore(); }
    for (const r of m.rajadas) for (let i = 0; i < 9; i++) { // brush strokes inside the gust front
      const y = 40 + ruido(i + 3) * (m.h - 130), x = r.x + (ruido(i + 9) - 0.5) * 150, l = (50 + ruido(i) * 60) * r.lado; g.strokeStyle = 'rgba(255,250,232,.5)'; g.lineWidth = (1.4 + ruido(i + 1) * 1.6) * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(x - l), Y(y)); g.bezierCurveTo(X(x - l * 0.5), Y(y + 7), X(x), Y(y - 7), X(x + l * 0.3), Y(y + 5)); g.stroke();
    }
  }
  const PANOS = ['#e9dcc0', '#b8483a', '#3e7f86', '#e0a63c', '#f2ead6'];
  function varal(m) { // washing line on the roof
      const y = Y(CHAO + 58); g.fillStyle = '#4a3a3c'; for (const x of [-172, 172]) g.fillRect(X(x) - 2 * S, y - 5 * S, 4 * S, 64 * S);
      g.strokeStyle = 'rgba(40,25,25,.8)'; g.lineWidth = 1.4 * S; g.beginPath(); g.moveTo(X(-172), y); g.lineTo(X(172), y); g.stroke();
      capim.forEach((c, i) => { if (Math.abs(c.x) < 40 || c.x < -166 || c.x > 142 || i % 4 === 3) return; const x = X(c.x), w = 25 * S, h = (22 + c.h * 0.7) * S, d = lim(c.a, -1.1, 1.1), q = Math.sin(m.tempo * 6 + i) * 2.5 * S; g.fillStyle = PANOS[i % 5]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.bezierCurveTo(x + w + d * h * 0.3, y + h * 0.4, x + w + d * h * 0.6 + q, y + h * 0.7, x + w + d * h, y + h * Math.cos(d * 0.7)); g.quadraticCurveTo(x + w / 2 + d * h + q, y + h * Math.cos(d * 0.7) + 3 * S - q, x + d * h, y + h * Math.cos(d * 0.7)); g.bezierCurveTo(x + d * h * 0.6 + q, y + h * 0.7, x + d * h * 0.3, y + h * 0.4, x, y); g.fill(); g.fillStyle = 'rgba(50,20,40,.16)'; g.fillRect(x, y, w, 3 * S); });
      if (m.def.luz === 2) { g.fillStyle = 'rgba(30,26,60,.3)'; g.fillRect(X(-172), y, 344 * S, 44 * S); }
  }
  function frente(m) {
    if (m.def.fundo === 3) return; const n = m.def.luz === 2 ? 0.6 : 1;
    const cor = m.def.fundo === 1 ? ['#a98a3a', '#6d6a30', '#d8b25a'] : ['#5f7046', '#38483a', '#93945a'];
    for (let q = 0; q < 3; q++) { g.fillStyle = cor[q]; g.beginPath(); for (const c of capim) { if (Math.floor(c.c * 3) !== q) continue; const x = X(c.x), y = Y(CHAO - 17 - c.y), h = c.h * S, dx = Math.sin(c.a) * h, dy = Math.cos(c.a) * h; g.moveTo(x - 1.7 * S, y); g.quadraticCurveTo(x - S + dx * 0.25, y - dy * 0.6, x + dx, y - dy); g.quadraticCurveTo(x + S + dx * 0.3, y - dy * 0.5, x + 1.7 * S, y); } g.globalAlpha = n < 1 ? 0.75 : 1; g.fill(); } g.globalAlpha = 1;
  }

  // ---- the gang: little rigs with a real run cycle, they chase whatever falls
  const TURMA = [{ x: -120, cor: '#3f8f6a', sh: '#e0cfa0', pele: '#8a5232', cab: '#2a1a14', t: 1 }, { x: 96, cor: '#e7b43c', sh: '#a83a2c', pele: '#b87a50', cab: '#3a2116', t: 1.08, rabo: true }, { x: 140, cor: '#d9e3e0', sh: '#35587a', pele: '#dba57e', cab: '#5a2f1c', t: 0.9 }].map((c, i) => ({ ...c, foto: ['crianca-verde', 'crianca-amarela', 'crianca-branca'][i], corre: i ? null : 'crianca-corre', casa: c.x, v: 0, olha: 1, fase: Math.random() * 6, pulo: 0, vp: 0, festa: 0, leva: null }));
  function turma(m, dt, aoPegar) {
    const caindo = m.voadas.filter((v) => !v.pega && !v.levada && (v.y < m.h * 0.75 || v.caiu)).sort((a, b) => a.y - b.y)[0], lar = W / 2 / S;
    TURMA.forEach((c, i) => {
      let alvo = c.casa * Math.min(1.5, lar / 200);
      if (c.leva) { alvo = c.sai * (lar + 60); if (Math.abs(c.x) > lar + 35) { c.leva = null; c.festa = 0; } }
      else if (caindo) alvo = lim(caindo.x + (i - 1) * 17, -lar + 12, lar - 12);
      const d = alvo - c.x, max = (c.leva ? 95 : 150) * c.t, qv = c.festa > 0 ? 0 : Math.abs(d) < 7 ? 0 : Math.sign(d) * Math.min(max, Math.abs(d) * 3.2);
      c.v += (qv - c.v) * Math.min(1, dt * 6); c.x += c.v * dt; c.fase += Math.abs(c.v) * dt * 0.125; if (Math.abs(c.v) > 12) c.olha += (Math.sign(c.v) - c.olha) * Math.min(1, dt * 9); else c.olha += (Math.sign(m.eu.x - c.x) * 0.55 - c.olha) * Math.min(1, dt * 3);
      c.festa = Math.max(0, c.festa - dt); c.vp -= 420 * dt; c.pulo += c.vp * dt; if (c.pulo <= 0) { c.pulo = 0; c.vp = c.festa > 0.2 ? 95 + Math.random() * 40 : 0; }
      if (caindo && caindo.caiu && !c.leva && Math.abs(caindo.x - c.x) < 20) { caindo.levada = true; caindo.some = true; c.leva = { ...caindo, linha: null }; c.sai = Math.sign(c.x) || 1; TURMA.forEach((o) => { if (Math.abs(o.x - c.x) < 130) o.festa = 1.6; }); aoPegar?.(c); }
      if (c.leva) { const k = c.leva; k.ox = k.x; k.oy = k.y; k.oa = k.a; const g2 = Math.min(1, dt * 9); k.x += (c.x + c.olha * 4 - k.x) * g2; k.y += (morroY(c.x) + 74 * c.t + c.pulo - k.y) * g2; k.a += (-c.v * 0.003 - F.volta(k.a)) * g2; k.fase += dt; k.vela = 0.6; const n = Math.max(1, Math.round(dt / F.PASSO)); for (let q = 0; q < Math.min(6, n); q++) F.rabiola(k, m.vento - c.v, F.PASSO); }
    });
  }
  // painted children (img/crianca-*.webp, side view facing right). Without the file, the drawn ones below take over.
  function criancaPintada(c) {
    const anda = Math.abs(c.v) > 25, im = (anda && c.corre && img[c.corre]) || img[c.foto]; if (!im) return false;
    const x = X(c.x), y = Y(morroY(c.x) - 8), pinta = im === img[c.corre], h = 70 * c.t * S, w = (h * im.width) / im.height, passo = anda ? Math.abs(Math.sin(c.fase)) * (pinta ? 3 : 5) * S : 0, vira = lim(c.olha * 2.2, -1, 1), sx = Math.abs(vira) < 0.25 ? (vira < 0 ? -0.25 : 0.25) : vira, amassa = c.pulo > 0 ? 1.03 : 1 - Math.max(0, 0.12 - Math.abs(c.vp) / 900) * (c.festa > 0 ? 0.5 : 0);
    g.fillStyle = `rgba(30,20,25,${0.3 - Math.min(0.15, c.pulo * 0.01)})`; g.beginPath(); g.ellipse(x, y, w * 0.3, 2.6 * S, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y - passo - c.pulo * S); g.rotate((anda ? Math.sin(c.fase) * 0.05 + lim(c.v / 1500, -0.07, 0.07) : Math.sin(c.fase + relo * 1.6 + c.t * 9) * 0.012)); g.scale(sx, amassa); g.drawImage(im, -w / 2, -h, w, h); g.restore(); return true;
  }
  let relo = 0;
  function crianca(c) {
    if (criancaPintada(c)) return;
    const e = 0.98 * c.t * S, ox = X(c.x), corre = Math.min(1, Math.abs(c.v) / 90), s = c.olha, fz = c.fase; let y0 = Y(morroY(c.x) - 7) - c.pulo * S;
    const sobe = Math.abs(Math.sin(fz)) * 3.2 * corre; y0 -= sobe * e; const px = (x) => ox + x * e, py = (y) => y0 - y * e, lin = (cor, w, ...p) => { g.strokeStyle = cor; g.lineWidth = w * e; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](px(p[i]), py(p[i + 1])); g.stroke(); };
    g.lineCap = g.lineJoin = 'round'; g.fillStyle = 'rgba(30,20,25,.28)'; g.beginPath(); g.ellipse(ox, Y(morroY(c.x) - 8), 9 * e, 2.4 * e, 0, 0, 7); g.fill();
    const incl = s * corre * 4, q = [incl * 0.3, 19], om = [incl + 0.4 * s, 34], cab = [incl * 1.35 + s * 1.2, 43.5], alto = c.festa > 0 || c.leva;
    const perna = (f0, tras) => { const a = Math.sin(fz + f0) * 0.95 * corre, dob = Math.max(0, Math.cos(fz + f0)) * 1.5 * corre + 0.06 + (c.pulo > 1 ? 0.5 : 0), l = (tras ? -1 : 1) * 2.6 * (1 - Math.abs(s) * 0.55), jx = q[0] + l + Math.sin(a) * 10 * s, jy = q[1] - Math.cos(a) * 10, px2 = jx + Math.sin(a - dob) * 10 * s, py2 = jy - Math.cos(a - dob) * 10, pele = tras ? c.pele2 : c.pele; lin(pele, 4, jx, jy, px2, py2); lin(c.sh, 6, q[0] + l, q[1], q[0] + l + (jx - q[0] - l) * 0.8, q[1] + (jy - q[1]) * 0.8); lin('#e8dcc4', 3.6, px2, py2 + 0.4, px2 + 3 * s, py2); };
    const braco = (f0, tras) => { const l = (tras ? -1 : 1) * 5.2 * (1 - Math.abs(s) * 0.5), pele = tras ? c.pele2 : c.pele, o = [om[0] + l, om[1] - 1.5]; let j, m2; if (alto) { const b = Math.sin(fz * 0 + c.pulo * 0.2 + f0) * 1.5; j = [o[0] + l * 0.7, o[1] + 6.5]; m2 = [o[0] + l * 0.35 + b, o[1] + 14]; } else { const a = Math.sin(fz + f0) * 1.1 * corre; j = [o[0] + Math.sin(a) * 6.5 * s + l * 0.15, o[1] - Math.cos(a) * 6.5]; const a2 = a + 0.25 + 1.2 * corre; m2 = [j[0] + Math.sin(a2) * 6.5 * s, j[1] - Math.cos(a2) * 6.5]; } lin(pele, 3.1, j[0], j[1], m2[0], m2[1]); lin(tras ? c.cor2 : c.cor, 4.4, o[0], o[1], o[0] + (j[0] - o[0]) * 0.75, o[1] + (j[1] - o[1]) * 0.75); };
    if (!c.pele2) { const esc = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''); c.pele2 = esc(c.pele, 0.78); c.cor2 = esc(c.cor, 0.78); c.luz = esc(c.pele, 1.22).replace(/[0-9a-f]{3,}(?=[0-9a-f]{6}$)/, ''); }
    braco(Math.PI, true); perna(0, true); perna(Math.PI, false);
    g.fillStyle = c.cor; const lt = 5.8 - Math.abs(s) * 1.3; g.beginPath(); g.moveTo(px(om[0] - lt), py(om[1])); g.quadraticCurveTo(px(om[0]), py(om[1] + 2.6), px(om[0] + lt), py(om[1])); g.lineTo(px(q[0] + lt * 0.95), py(q[1] - 1)); g.lineTo(px(q[0] - lt * 0.95), py(q[1] - 1)); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,10,30,.2)'; g.beginPath(); g.moveTo(px(om[0]), py(om[1])); g.lineTo(px(om[0] - s * lt), py(om[1])); g.lineTo(px(q[0] - s * lt * 0.95), py(q[1] - 1)); g.lineTo(px(q[0] - s), py(q[1] - 1)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,240,205,.55)'; g.lineWidth = 1.1 * e; g.beginPath(); g.moveTo(px(om[0] - 2.4), py(om[1] + 0.8)); g.quadraticCurveTo(px(om[0] + s), py(om[1] - 1.6), px(om[0] + 2.4), py(om[1] + 0.8)); g.stroke();
    lin(c.pele2, 3.4, om[0], om[1], cab[0] - s, cab[1] - 5);
    if (c.rabo) { const b = -s * 6 - c.v * 0.02; g.strokeStyle = c.cab; g.lineWidth = 4 * e; g.beginPath(); g.moveTo(px(cab[0] - s * 4), py(cab[1] + 3)); g.quadraticCurveTo(px(cab[0] + b * 1.5), py(cab[1] + 3 + corre * 2), px(cab[0] + b * 1.7), py(cab[1] - 5 + corre * 5)); g.stroke(); }
    g.fillStyle = c.cab; g.beginPath(); g.arc(px(cab[0] - s * 0.8), py(cab[1] + 1), 7.1 * e, 0, 7); g.fill();
    g.fillStyle = c.pele; g.beginPath(); g.ellipse(px(cab[0] + s * 1.7), py(cab[1] - 1.3), (5.6 - Math.abs(s) * 0.6) * e, 5.8 * e, 0, 0, 7); g.fill(); g.beginPath(); g.arc(px(cab[0] + s * 7), py(cab[1] - 0.8), 1.25 * e, 0, 7); g.fill();
    g.fillStyle = c.cab; g.beginPath(); g.ellipse(px(cab[0] - s * 0.2), py(cab[1] + 4.3), 6.6 * e, 3.3 * e, -s * 0.25, 0, 7); g.fill(); g.fillStyle = '#2a1712'; for (const l of [-1, 1]) { const ex = cab[0] + s * 3.6 + l * 2 * (1 - Math.abs(s) * 0.5); if (Math.abs(s) > 0.75 && l * s < 0) continue; g.beginPath(); g.arc(px(ex), py(cab[1] - 0.4), 0.85 * e, 0, 7); g.fill(); }
    g.strokeStyle = '#fff1dc'; g.lineWidth = 1.2 * e; g.beginPath(); g.arc(px(cab[0] + s * 3.4), py(cab[1] - 2.6), 1.9 * e, 0.25, 2.8); g.stroke(); g.strokeStyle = 'rgba(255,214,150,.4)'; g.lineWidth = 1.2 * e; g.beginPath(); g.arc(px(cab[0] - s * 0.8), py(cab[1] + 1), 6.4 * e, -2.3, -1.2); g.stroke();
    braco(0, false);
  }

  function rosto(r) {
    const e = R.RIVAIS[r.estilo], x = X(r.anc.x), y = Y(r.anc.y) + 25 * S, raio = 23 * S, i = img['r_' + r.estilo];
    g.save(); g.beginPath(); g.arc(x, y, raio, 0, 7); g.fillStyle = '#fff6e3'; g.fill(); g.clip(); if (i) g.drawImage(i, x - raio * 1.08, y - raio * 1.02, raio * 2.16, (raio * 2.16 * i.height) / i.width); g.restore();
    g.lineWidth = 3.5 * S; g.strokeStyle = e.cor; g.beginPath(); g.arc(x, y, raio, 0, 7); g.stroke();
  }
  let inclina = 0, vIncl = 0, carr = 0;
  function soltador(m, dt) {
    const eu = m.eu, puxa = eu.viva && eu.hold, i = img.soltador, alvo = eu.viva ? lim(-eu.x / 1700, -0.1, 0.1) * (puxa ? 1.7 : 0.7) : 0; vIncl += ((alvo - inclina) * 120 - vIncl * 12) * dt; inclina += vIncl * dt; carr += (eu.vL || 0) * dt * 0.09;
    const cx = X(36), cy = Y(CHAO - 9), larg = 15 * S, gordo = (5 + 5.5 * (1 - lim(eu.L / (m.h * 1.08), 0, 1))) * S; // spool on the ground, thins as line goes out
    if (eu.viva) { g.strokeStyle = 'rgba(255,250,235,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), Y(0)); g.quadraticCurveTo(X(30), Y(-50 + (puxa ? 0 : 10)), cx + Math.sin(carr) * larg * 0.5, cy - gordo); g.stroke(); }
    g.fillStyle = '#7a4a26'; g.fillRect(cx - larg * 0.95, cy - 11 * S, 4 * S, 22 * S); g.fillRect(cx + larg * 0.7, cy - 11 * S, 4 * S, 22 * S); g.fillStyle = '#f4ead0'; g.fillRect(cx - larg * 0.7, cy - gordo, larg * 1.4, gordo * 2); g.strokeStyle = 'rgba(120,90,60,.6)'; g.lineWidth = 1; for (let n = 0; n < 5; n++) { const yy = ((n / 5 + carr / 6.283) % 1 + 1) % 1; g.beginPath(); g.moveTo(cx - larg * 0.7, cy - gordo + yy * gordo * 2); g.lineTo(cx + larg * 0.7, cy - gordo + yy * gordo * 2 + 2); g.stroke(); }
    if (!i) { g.fillStyle = '#c8432b'; g.fillRect(X(-10), Y(0), 20 * S, 60 * S); return; }
    const h = 116 * S, w = (h * i.width) / i.height, st = 1 - (puxa ? 0.035 + eu.puxo * 0.03 : 0); g.fillStyle = 'rgba(30,20,25,.3)'; g.beginPath(); g.ellipse(X(0) - w * 0.45, Y(0) + h * 0.965, w * 0.42, 3.4 * S, 0, 0, 7); g.fill(); g.save(); g.translate(X(0), Y(0)); g.rotate(-inclina); g.scale(1 + (1 - st) * 0.6, st); g.drawImage(i, -w * 0.9, -h * 0.02, w, h); g.restore();
  }

  function brilho(k, m) { // where the lines rub: loose fibres + how close each line is to breaking
    const x = X(k.x), y = Y(k.y), fibras = (v, cor, l) => { g.strokeStyle = cor; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < Math.floor(v * 9); i++) { const a = ruido(i + l) * 6.28, r = (5 + ruido(i + l + 0.4) * 9) * S; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 0.9) * r * 1.2, y + Math.sin(a + 0.9) * r * 1.2); } g.stroke(); };
    fibras(k.dele, R.RIVAIS[k.r.estilo].cor, 3); fibras(k.meu, '#fffaf0', 40);
    const arco = (v, cor, s) => { g.strokeStyle = 'rgba(40,20,20,.45)'; g.lineWidth = 7 * S; g.beginPath(); g.arc(x, y, 23 * S, Math.PI / 2 + s * 0.17, Math.PI / 2 + s * 2.97, s < 0); g.stroke(); if (v > 0.02) { g.strokeStyle = cor; g.lineWidth = 4.4 * S; g.beginPath(); g.arc(x, y, 23 * S, Math.PI / 2 + s * 0.17, Math.PI / 2 + s * (0.17 + 2.8 * Math.min(1, v)), s < 0); g.stroke(); } };
    g.lineCap = 'round'; arco(k.dele, '#fff6e3', 1); if (!m.def.manso) arco(k.meu, '#e53b2a', -1);
  }

  // ---- the tricks, all in the sky: what each kite is doing right now
  const px2 = (k) => X(mix(k.ox, k.x)), py2 = (k) => Y(mix(k.oy, k.y)), risco2 = (cor, w) => { g.strokeStyle = cor; g.lineWidth = w * S; g.lineCap = 'round'; };
  function linhaDe(k, cor, esp, esc) { // the King's line is really two
    if (k.dupla) { g.save(); g.translate(6 * S, 0); fio(k.linha, cor, esp, NL - 2, no(k)); g.restore(); }
    fio(k.linha, cor, esp, NL - 2, no(k)); cabresto(k, cor, esc);
  }
  function sombras(m) { for (const s of m.sombras) { g.save(); g.globalAlpha = Math.min(1, s.t * 2) * (0.5 + 0.12 * Math.sin(s.fase * 9)); fio(s.linha, '#4b3a5e', 1.6); rabiola(s, s.pipa); pipaEm(s, s.pipa, 1.1); g.globalAlpha *= 0.75; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#43345a'; g.beginPath(); g.arc(px2(s), py2(s), 9 * S, 0, 7); g.fill(); g.restore(); } }
  function poderes(m) {
    const eu = m.eu, H2 = R.HABIL;
    for (const s of m.sopros) { const p = s.t / 0.7; for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { risco2(`rgba(255,250,232,${0.85 * (1 - p)})`, 4.5 - i * 0.7); const r = (30 + p * 190 - i * 17) * S; if (r < 8) continue; g.beginPath(); g.arc(X(s.x), Y(s.y), r, l > 0 ? -0.6 + i * 0.08 : Math.PI - 0.6 + i * 0.08, l > 0 ? 0.6 - i * 0.08 : Math.PI + 0.6 - i * 0.08); g.stroke(); } }
    for (const k of [eu, ...m.rivais]) {
      if (!k.viva) continue; const x = px2(k), y = py2(k), meu = k === eu, cor = meu ? '#fff6e3' : R.RIVAIS[k.estilo].cor;
      if (k.avisa > 0) { risco2(cor, 4); g.beginPath(); g.arc(x, y, (34 + 7 * Math.sin(k.avisa * 40)) * S, 0, 7); g.stroke(); }
      if (k.hab === 'bento' && k.ativa) for (let i = 0; i < 3; i++) { risco2('rgba(255,246,220,.8)', 3); g.beginPath(); g.arc(x, y, (36 + i * 6) * S, k.visA + i * 2.1, k.visA + i * 2.1 + 1.3); g.stroke(); }
      if (k.hab === 'carrapeta' && k.embalo > 0.15) for (let i = 0; i < 4; i++) { risco2(`rgba(255,246,220,${0.8 * k.embalo})`, 1.5 + 2 * k.embalo); g.beginPath(); g.arc(x, y, 36 * S, k.visA + i * 1.57, k.visA + i * 1.57 + 0.25 + 0.95 * k.embalo); g.stroke(); }
      if (k.hab === 'nina' && k.ativa) for (let i = -2; i <= 2; i++) { risco2('rgba(255,246,220,.8)', 3); const l = (i & 1 ? 74 : 104) * S; g.beginPath(); g.moveTo(x + i * 9 * S, y - 30 * S); g.lineTo(x + (i * 9 - k.lado * 40) * S, y - 30 * S - l); g.stroke(); }
      if (k.hab === 'borboleta' && k.ativa) { fio(k.linha, 'rgba(255,240,160,.5)', 8 * S, NL - 2, no(k), true); for (const l of [0, Math.PI]) { risco2('rgba(255,240,160,.95)', 3.5); g.beginPath(); g.arc(x, y, (42 + 3 * Math.sin(k.fase * 12)) * S, l + 0.35 + k.fase, l + 2.75 + k.fase); g.stroke(); } }
      if (k.puxado > 0 && k.por.viva) anzol(k.por, k); if (k.flor > 0 || k.tonto > 0) for (let i = 0; i < 5; i++) { const a = k.fase * 5 + i * 1.257, px = x + Math.cos(a) * 33 * S, py = y - 10 * S + Math.sin(a) * 13 * S; if (k.flor > 0) { g.fillStyle = i % 2 ? '#f2b8c6' : '#f7ead8'; g.beginPath(); g.ellipse(px, py, 6.5 * S, 4 * S, a, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,40,.6)'; g.lineWidth = 1; g.stroke(); } else { risco2('#fff6e3', 2.6); g.beginPath(); g.arc(px, py, 3.6 * S, a, a + 4.4); g.stroke(); } }
      if (meu && k.hab === 'caravela') { const c = k.linha; for (let i = 0; i < 2; i++) { const j = NL - 4 - i * 2, a = X(c.x[j]), b = Y(c.y[j]), on = i < m.saque, w = Math.sin(k.fase * 9 + i) * 2 * S; g.beginPath(); g.moveTo(a, b - 8 * S); g.quadraticCurveTo(a + 9 * S, b - 7 * S + w, a + 19 * S, b + w); g.lineTo(a, b + 7 * S); g.closePath(); g.fillStyle = on ? '#e8b33a' : 'rgba(255,246,227,.35)'; g.fill(); g.strokeStyle = '#3a2419'; g.lineWidth = 1.2; g.stroke(); } }
      if (meu && H2[k.hab]?.toque && k.rec > 0 && !m.demo) { const p = 1 - k.rec / k.recMax; risco2('rgba(40,25,30,.4)', 5); g.beginPath(); g.arc(x, y, 45 * S, 0, 7); g.stroke(); risco2('#ffe08a', 3.4); g.beginPath(); g.arc(x, y, 45 * S, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke(); }
    }
    for (const v of m.voadas) {
      if (v.puxado > 0 && !v.pega && v.por.viva) anzol(v.por, v);
      if (v.ima > 0 && !v.pega && eu.viva) for (let i = -1; i <= 1; i++) { const dx = px2(eu) - px2(v), dy = py2(eu) - py2(v), t = (v.fase * 2.2 + i * 0.33 + 1) % 1, d = Math.hypot(dx, dy) || 1, nx = -dy / d * i * 9 * S, ny = dx / d * i * 9 * S, a = px2(v) + dx * t * 0.7 + nx, b = py2(v) + dy * t * 0.7 + ny; risco2('#ffe08a', 3.2); g.beginPath(); g.moveTo(a, b); g.lineTo(a + dx / d * 15 * S, b + dy / d * 15 * S); g.stroke(); }
      if (v.volta && !v.pega && !v.caiu) { risco2('#fff6e3', 3.4); g.setLineDash([8 * S, 7 * S]); g.lineDashOffset = -v.fase * 20; g.beginPath(); g.arc(px2(v), py2(v), 42 * S, 0, 7); g.stroke(); g.setLineDash([]); }
    }
    if (m.contato && m.contato.trava) { const x = X(m.contato.x), y = Y(m.contato.y), t = 8.5 * S; g.fillStyle = '#e8b33a'; g.strokeStyle = '#3a2419'; g.lineWidth = 2; for (const l of [-1, 1]) { g.beginPath(); g.rect(x - t, y + l * t * 0.62 - t * 0.45, t * 2, t * 0.9); g.fill(); g.stroke(); } }
  }
  function anzol(de, ate) { const ax = px2(de), ay = py2(de), bx = px2(ate), by = py2(ate), d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d; risco2('rgba(50,25,25,.5)', 4.6); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx - ux * 16 * S, by - uy * 16 * S); g.stroke(); risco2('#ffe08a', 2.6); g.stroke(); risco2('#3a2419', 4.5); g.save(); g.translate(bx, by); g.rotate(Math.atan2(uy, ux)); g.beginPath(); g.moveTo(-17 * S, 0); g.lineTo(-2 * S, 0); g.arc(-2 * S, 8 * S, 8 * S, -Math.PI / 2, Math.PI * 0.75); g.stroke(); g.restore(); }
  function ceu(m) {
    for (const r of m.restos) fio(r.linha, r.dono === 'eu' ? '#fffaf0' : R.RIVAIS[r.dono].cor, r.dono === 'eu' ? 2 : 1.5);
    for (const v of m.voadas) { if (v.linha) fio(v.linha, v.dono === 'eu' ? '#fffaf0' : R.RIVAIS[v.dono].cor, 1.3); rabiola(v, v.pipa || v.dono); pipaEm(v, v.pipa || v.dono, 1, v.dono === 'eu'); }
    const eu = m.eu; sombras(m);
    for (const r of m.rivais) if (r.viva) { rabiola(r, r.estilo); pipaEm(r, r.estilo, r.estilo === 'rei' ? 1.16 : 1); }
    if (eu.viva) { rabiola(eu, eu.pipa || 'eu'); pipaEm(eu, eu.pipa || 'eu', 1.14, true); }
    for (const r of m.rivais) if (r.viva) linhaDe(r, R.RIVAIS[r.estilo].cor, 1.6, 1);
    if (eu.viva) linhaDe(eu, '#fffaf0', 2.2, 1.14);
    poderes(m);
  }

  window.Desenho = {
    configurar(o) { ({ g, S, OX, OY, W, H } = o); }, imagens(i) { img = i; fundoCache = null; }, X, Y, get grude() { return CHAO; },
    mundoVento, turma, TURMA,
    cena(m, frac, dt, o = {}) {
      f = frac; relo += dt; fundo(m.def, o.canvas); const hora = m.def.tempo ? 1 - m.resta / m.def.tempo : 0; if (hora > 0) { g.fillStyle = `rgba(120,40,60,${hora * 0.2})`; g.fillRect(-W, -H, W * 3, H * 3); }
      if (m.def.fundo === 3) varal(m);
      if (!o.demo) for (const c of TURMA) crianca(c);
      if (!o.demo) for (const r of m.rivais) rosto(r);
      for (const c of TURMA) if (c.leva && !o.demo) { const q = f; f = 1; rabiola(c.leva, c.leva.pipa || c.leva.dono); pipaEm(c.leva, c.leva.pipa || c.leva.dono, 0.92); f = q; }
      ceu(m);
      ar(m); if (!o.demo) soltador(m, dt); if (m.contato) brilho(m.contato, m); frente(m);
    },
    vitrine(m, frac) { f = frac; ceu(m); if (m.contato) brilho(m.contato, m); },
    // one kite standing still, for the wall, the stall and the end screen. silhueta = not caught yet
    retrato(x, id, larg, alt, o = {}) {
      const antes = [g, S, OX, OY, W, H, f], seg = 5.2, nr = Math.min(o.nr || 10, Math.floor((alt - 74 * (o.esc || 1)) / seg / (o.esc || 1)) + 1), esc = o.esc || 1; g = x; S = esc; OX = larg / 2; OY = 34 * esc + (o.topo || 0); f = 1;
      const k = { x: 0, y: 0, ox: 0, oy: 0, a: o.a || 0, oa: o.a || 0, fase: 2.2, vela: 0.9, rol: 0.12, estol: 0, rab: F.corda(Math.max(2, nr), 0, -28, 0, -28) }; for (let i = 0; i <= k.rab.n; i++) { k.rab.x[i] = k.rab.ox[i] = Math.sin(i * 0.5) * 4 * Math.min(1, i / 3); k.rab.y[i] = k.rab.oy[i] = -28 - i * seg; }
      if (o.silhueta) { const P = pano(k); g.save(); g.translate(OX, OY); g.scale(S, S); g.fillStyle = g.strokeStyle = o.silhueta; g.lineWidth = 1.5; for (const p of papeis(P, id)) { poli(p.v); g.fill(); g.stroke(); } g.restore(); } else { rabiola(k, id); pipaEm(k, id, 1); }
      [g, S, OX, OY, W, H, f] = antes;
    },
    voando(k, fr, linha = true) { f = fr; rabiola(k, k.pipa || 'eu'); pipaEm(k, k.pipa || 'eu', 1.14, true); if (linha) { fio(k.linha, '#fffaf0', 2, NL - 2, no(k)); cabresto(k, '#fffaf0', 1.14); } }, folhas: (m) => ar(m), fundo: (def, c) => fundo(def, c), frente,
  };
})();
