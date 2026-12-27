// The living tank. A fish is one picture bent along its body: every slice has its own heading (yaw), the head leads
// and the tail follows late, so turns curl and swimming ripples. Depth is real (z), seen slightly from above.
const Vida = (() => {
  'use strict';
  const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, lim = R.lim, ac = Math.random;
  let cv, g, W = 0, H = 0, aq = null, peixes = [], deco = [], bolhas = [], pos = [], flocos = [], ondas = [], fundo = null, fundoChave = '';
  let sujo = 0, alvoSujo = 0, noite = 0, alvoNoite = 0, raf = 0, antes = 0, t = 0, pausado = true, aoTocar = null, limpa = 0;
  const imgs = {}, tons = new Map();
  const pede = (n) => { if (!imgs[n]) { const i = new Image(); imgs[n] = i; i.onload = () => { fundoChave = ''; acorda(); }; i.src = `arte/${n}.webp`; } return imgs[n]; };
  const pronta = (n) => { const i = pede(n); return i.complete && i.naturalWidth ? i : null; };
  const surf = () => 16, chao = (z) => lerp(H * 0.83, H * 0.965, z);

  // ---- colours of the water: clean -> murky, day -> night
  const mix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k)));
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function agua() { const sal = aq && R.TIPOS[aq.tipo].sal, dia = sal ? [86, 158, 196] : [112, 172, 162]; return mix(mix(dia, [139, 138, 74], sujo * 0.85), [16, 42, 88], noite * 0.86); }

  /** picture tinted with water: far fish melt into the background. Cached by picture and step. */
  function tom(n, z) {
    const im = pronta(n); if (!im) return null; const passo = Math.round(lim(1 - z, 0, 1) * 4), q = Math.round(sujo * 5), nt = Math.round(noite * 5), k = `${n}|${passo}|${q}|${nt}|${aq.tipo}`;
    let c = tons.get(k); if (c) return c; if (tons.size > 160) tons.clear();
    c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgb(agua(), 0.03 + passo * 0.1 + q * 0.035 + nt * 0.05); x.fillRect(0, 0, c.width, c.height);
    if (nt) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(70,105,190,${nt * 0.11})`; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); }
    tons.set(k, c); return c;
  }

  // ---- background, painted once per state
  function pintarFundo() {
    const n = R.TIPOS[aq.tipo].sal ? 'fundo-salgado' : 'fundo-doce', im = pronta(n), k = [n, W, H, sujo.toFixed(2), noite.toFixed(2), !!im].join(); if (k === fundoChave) return; fundoChave = k;
    fundo = fundo || document.createElement('canvas'); const d = Math.min(devicePixelRatio || 1, 1.5); fundo.width = W * d; fundo.height = H * d; const x = fundo.getContext('2d'); x.scale(d, d); const a = agua();
    x.fillStyle = rgb(a); x.fillRect(0, 0, W, H);
    if (im) {
      const iw = im.naturalWidth, ih = im.naturalHeight, y0 = n === 'fundo-doce' ? 0.215 : 0.02, meio = 0.42, topo = H * 0.24, resto = H - topo, larg = Math.min(iw, (ih * (0.968 - meio)) * W / resto * 1.25), sx = (iw - larg) * 0.55;
      x.drawImage(im, sx, ih * y0, larg, ih * (meio - y0), 0, 0, W, topo + 1); x.drawImage(im, sx, ih * meio, larg, ih * (0.968 - meio), 0, topo, W, resto);
    }
    if (sujo > 0.01) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(168,160,84,${sujo * 0.75})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.fillStyle = rgb(a, sujo * 0.42); x.fillRect(0, 0, W, H); }
    if (noite > 0.01) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(38,66,140,${noite * 0.9})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; const l = x.createRadialGradient(W * 0.4, -H * 0.1, 0, W * 0.4, 0, H * 0.95); l.addColorStop(0, `rgba(120,165,255,${noite * 0.34})`); l.addColorStop(1, 'rgba(120,165,255,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); }
    const v = x.createLinearGradient(0, 0, W, 0); v.addColorStop(0, 'rgba(6,40,48,.32)'); v.addColorStop(0.09, 'rgba(6,40,48,0)'); v.addColorStop(0.91, 'rgba(6,40,48,0)'); v.addColorStop(1, 'rgba(6,40,48,.32)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  }

  let feixe = null; // one soft light shaft, painted once
  function raio() {
    if (feixe) return feixe; feixe = document.createElement('canvas'); feixe.width = 64; feixe.height = 128; const x = feixe.getContext('2d'), h = x.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 8; i++) h.addColorStop(i / 8, `rgba(255,255,232,${Math.sin(i / 8 * Math.PI) ** 2})`); x.fillStyle = h; x.fillRect(0, 0, 64, 128);
    x.globalCompositeOperation = 'destination-in'; const v = x.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 128); return feixe;
  }

  // ---- population
  const ficha = (b) => (b.sp === 'outro' ? { cm: b.cm || 6, fx: [0.15, 0.8], g: b.g, mole: 1 } : R.ESPECIES[b.sp]), figura = (b) => (b.sp === 'outro' ? b.vis : b.sp);
  function compr(f) { return Math.min(W, H * 1.15) * (0.05 + 0.041 * Math.sqrt(f.cm)) * (peixes.length > 16 ? 0.84 : 1); }
  function criar(b, i, f, grupo) {
    const z = f.chao ? 0.35 + ac() * 0.6 : grupo ? lim(grupo.z + (ac() - 0.5) * 0.5, 0, 1) : ac(), dir = ac() < 0.5 ? 0 : Math.PI;
    const p = { b: b.id, i, f, im: figura(b), z, x: 0.12 + ac() * 0.76, y: 0, yaw: dir, seg: [], fase: ac() * TAU, vel: 0.5, gana: 0, ox: (ac() - 0.5) * 0.34, oy: (ac() - 0.5) * 0.2, oz: (ac() - 0.5) * 0.5, tam: 0.88 + ac() * 0.2, pit: 0, grupo, N: f.chao ? 1 : 18, alvo: null, espera: 0, ritmo: 0.85 + ac() * 0.3 };
    p.y = f.chao ? 1 : lerp(f.fx[0], f.fx[1], ac()); for (let k = 0; k < p.N; k++) p.seg.push(dir); return p;
  }
  function montar(novo) {
    const troca = !aq || aq.id !== novo.id; aq = novo; if (troca) { peixes = []; flocos = []; tons.clear(); }
    const vivos = R.vivos(aq), quer = []; let total = 0;
    for (const b of vivos) { const n = Math.min(b.n, 12, 34 - total); total += Math.max(0, n); for (let i = 0; i < n; i++) quer.push([b, i]); }
    const velho = new Map(peixes.map((p) => [p.b + p.i, p])), grupos = {}; peixes.forEach((p) => { if (p.grupo) grupos[p.b] = p.grupo; });
    peixes = quer.map(([b, i]) => { const f = ficha(b), q = velho.get(b.id + i); if (q) { q.f = f; q.im = figura(b); return q; } if (f.g && !f.chao) grupos[b.id] = grupos[b.id] || { x: ac(), y: 0.5, z: 0.5, t: 0 }; const p = criar(b, i, f, grupos[b.id]); if (!troca) { p.y = f.chao ? 1 : 0.02; ondas.push({ x: p.x * W, r: 0 }); } return p; });
    const LUG = { vallisneria: [0.1, 0.12, 0.62], espada: [0.84, 0.35, 0.42], capim: [0.27, 0.3, 0.36], samambaia: [0.66, 0.78, 0.33], vermelha: [0.95, 0.08, 0.5], tronco: [0.36, 0.5, 0.36], pedras: [0.2, 0.86, 0.17], coral: [0.82, 0.3, 0.42], anemona: [0.42, 0.55, 0.23] };
    deco = aq.deco.map((n) => { const [x, z, a] = LUG[n]; return { n, x, z, a, fase: ac() * TAU }; });
    acorda();
  }

  // ---- movement
  const giro = (de, para) => { let d = (para - de) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function mover(p, dt) {
    const f = p.f, L = compr(f) * p.tam / W;
    if (f.chao) {
      p.espera -= dt; if (p.espera < 0) { p.anda = ac() < 0.6; p.espera = 1.5 + ac() * (f.chao === 'rasteja' ? 9 : 3); if (ac() < 0.35) p.yaw = p.yaw ? 0 : Math.PI; }
      if (p.anda) { const v = f.chao === 'rasteja' ? 0.0035 : 0.022 * (0.4 + Math.abs(Math.sin(t * 5 + p.fase))); p.x += Math.cos(p.yaw) * v * dt; }
      if (p.x < 0.08) p.yaw = 0; if (p.x > 0.92) p.yaw = Math.PI; p.seg[0] += (p.yaw - p.seg[0]) * Math.min(1, dt * 5); return;
    }
    const gr = p.grupo; if (gr) { gr.t -= dt / Math.max(1, peixes.filter((q) => q.grupo === gr).length); if (gr.t < 0) { gr.t = 4 + ac() * 5; gr.x = gr.x > 0.5 ? 0.12 + ac() * 0.25 : 0.63 + ac() * 0.25; gr.y = ac(); gr.z = ac(); } }
    let ax, ay, az, pressa = 0; const cima = f.fx[0], baixo = f.fx[1];
    const fl = flocos.length && !p.cheio ? flocos.reduce((m, q) => { const d = Math.hypot(q.x - p.x, (q.y - p.y) * H / W); return !m || d < m.d ? { q, d } : m; }, null) : null;
    if (fl) { ax = fl.q.x; ay = fl.q.y; az = fl.q.z; pressa = 1; if (fl.d < 0.05) { flocos.splice(flocos.indexOf(fl.q), 1); p.bocado = (p.bocado || 0) + 1; if (p.bocado > 3) { p.cheio = 6; p.bocado = 0; } } }
    else if (gr) { ax = lim(gr.x + p.ox, 0.06, 0.94); ay = lim(lerp(cima, baixo, gr.y) + p.oy, cima * 0.8, 0.88); az = lim(gr.z + p.oz, 0, 1); }
    else { if (!p.alvo || p.espera < 0) { p.espera = 4 + ac() * 6; p.alvo = { x: p.x > 0.5 ? 0.1 + ac() * 0.35 : 0.55 + ac() * 0.35, y: lerp(cima, baixo, ac()), z: ac() }; } p.espera -= dt; ax = p.alvo.x; ay = p.alvo.y; az = p.alvo.z; }
    if (p.cheio) p.cheio = Math.max(0, p.cheio - dt);
    ay = Math.max(ay, compr(f) * (f.alto ? 0.62 : 0.34) / H);
    if (sujo > 0.7) ay = lerp(ay, 0.1, (sujo - 0.7) * 1.6); // poor water: they gather near the surface
    if (p.gana > 0) { p.gana -= dt * 0.7; pressa = Math.max(pressa, p.gana * 1.6); ax = p.fx; ay = p.fy; }
    const dx = ax - p.x, dz = (az - p.z) * 0.35, dist = Math.hypot(dx, dz);
    // prefers to swim across the glass: heading leans toward/away from the viewer only a little, except while turning
    let quer = Math.atan2(lim(dz, -0.5, 0.5) * 0.8, dx); if (Math.abs(dx) < 0.05 && !pressa) quer = Math.cos(p.yaw) > 0 ? 0 : Math.PI;
    const dg = giro(p.yaw, quer), taxa = (1.5 + p.vel * 1.6) * (1 + pressa); p.yaw += lim(dg * 2.2, -taxa, taxa) * dt * (f.lento || 1) + Math.sin(t * 0.7 + p.fase) * 0.05 * dt;
    // burst and glide
    const pulso = 0.5 + 0.5 * Math.sin(t * 0.9 * p.ritmo + p.fase * 3), alvoV = (0.28 + 0.5 * lim(dist * 2.4, 0, 1) * (0.55 + 0.45 * pulso) + pressa * 0.9 + Math.min(0.4, Math.abs(dg) * 0.2)) * (f.lento || 1) * (1 - sujo * 0.3) * (1 - noite * 0.25);
    p.vel += (alvoV - p.vel) * Math.min(1, dt * (alvoV > p.vel ? 3 : 1.1));
    const v = p.vel * (0.055 + L * 0.38); p.x += Math.cos(p.yaw) * v * dt; p.z = lim(p.z + Math.sin(p.yaw) * v * dt * 1.7 + (az - p.z) * dt * 0.07, 0, 1);
    const vy = lim((ay - p.y) * 0.6, -0.07, 0.07) * (0.5 + p.vel) * (1 + pressa * 1.5); p.y = lim(p.y + vy * dt + Math.sin(t * 1.1 + p.fase) * 0.0012 * dt * 10, 0.05, 0.9); p.pit += (lim(vy * 5, -0.36, 0.36) - p.pit) * Math.min(1, dt * 2.5);
    p.x = lim(p.x, 0.02, 0.98);
    for (const q of peixes) if (q !== p && !q.f.chao && Math.abs(q.z - p.z) < 0.35) { const ex = p.x - q.x, ey = p.y - q.y, d = Math.hypot(ex, ey) || 0.001, m = 0.09 + L * 0.35; if (d < m) { const k = (m - d) * 0.55 * dt; p.x += ex / d * k; p.y = lim(p.y + ey / d * k * 1.5, 0.05, 0.9); } }
    p.fase += dt * (3.2 + p.vel * 8.5) * (f.cm > 14 ? 0.72 : 1) * 0.8;
    p.seg[0] += giro(p.seg[0], p.yaw) * Math.min(1, dt * 14); for (let k = 1; k < p.N; k++) p.seg[k] += (p.seg[k - 1] - p.seg[k]) * Math.min(1, dt * 34);
  }

  // ---- drawing
  function desenharPeixe(p) {
    const c = tom(p.im, p.z); if (!c) return; const f = p.f, esc = lerp(0.66, 1.06, p.z), L = compr(f) * p.tam * esc, A = L * c.height / c.width, k = g.getTransform().a;
    if (f.chao) {
      const rasteja = f.chao === 'rasteja', y = chao(p.z) - A * (rasteja ? 0.46 : 0.34), s = Math.cos(p.seg[0]) * (rasteja ? 1 : -1), m = Math.abs(s) < 0.12 ? 0.12 * (s < 0 ? -1 : 1) : s;
      g.fillStyle = 'rgba(30,45,40,.2)'; g.beginPath(); g.ellipse(p.x * W, chao(p.z) + 1, L * 0.42, L * 0.055, 0, 0, TAU); g.fill();
      g.save(); g.translate(p.x * W, y + (rasteja ? 0 : Math.sin(t * 9 + p.fase) * (p.anda ? 0.8 : 0.15))); g.scale(m, 1); g.drawImage(c, -L / 2, -A / 2, L, A); g.restore(); p.cx = p.x * W; p.cy = y; p.raio = L * 0.55; return;
    }
    const N = p.N, sw = c.width / N, ds = L / N, amp = (0.1 + 0.3 * Math.min(1, p.vel)) * (f.mole || 1) * 0.95, px = p.x * W, py = surf() + p.y * (H - surf()), dir = Math.cos(p.seg[4]) >= 0 ? 1 : -1;
    // walk back from the nose
    const xs = [0], ys = [0]; let mx = 0;
    for (let i = 0; i < N; i++) { const u = i / (N - 1), a = p.seg[i] + Math.sin(p.fase - u * 4.1) * amp * (0.12 + u * u * 1.25) * (dir > 0 ? 1 : -1); xs.push(xs[i] - Math.cos(a) * ds); ys.push(ys[i] - Math.sin(a) * ds * 0.3); }
    mx = xs[Math.round(N * 0.42)]; const my = ys[Math.round(N * 0.42)], cs = Math.cos(p.pit * dir), sn = Math.sin(p.pit * dir);
    for (let i = N - 1; i >= 0; i--) { // each slice: shear + signed scale, so it can fold through the turn without seams
      const x0 = xs[i] - mx, y0 = ys[i] - my, w = xs[i + 1] - xs[i]; let a = w / sw; if (Math.abs(a) < 0.012) a = a < 0 ? -0.012 : 0.012; const b = (ys[i + 1] - ys[i]) / sw, d = A / c.height;
      g.setTransform(k * (a * cs - b * sn), k * (a * sn + b * cs), k * (-d * sn), k * (d * cs), k * (px + x0 * cs - y0 * sn), k * (py + x0 * sn + y0 * cs));
      const sx = i * sw, extra = i < N - 1 ? Math.min(1.4, 0.7 / Math.abs(a)) : 0; g.drawImage(c, sx, 0, sw + extra, c.height, 0, -c.height / 2, sw + extra, c.height);
    }
    g.setTransform(k, 0, 0, k, 0, 0); p.cx = px + (xs[N] / 2 - mx); p.cy = py; p.raio = L * 0.5;
  }
  function desenharDeco(d) {
    const c = tom(d.n, 0.35 + d.z * 0.65); if (!c) return; const h = H * d.a * lerp(0.82, 1.08, d.z), w = h * c.width / c.height, x = d.x * W - w / 2, y = chao(d.z) + h * 0.03 - h, duro = d.n === 'pedras' || d.n === 'tronco' || d.n === 'coral';
    if (duro || Comum.calmo()) { g.drawImage(c, x, y, w, h); return; }
    const N = 14, sh = c.height / N, dh = h / N; let of = 0; const forca = d.n === 'anemona' ? 0.5 : 1;
    for (let i = N - 1; i >= 0; i--) { const u = 1 - i / N; of = (Math.sin(t * 0.9 + d.fase - u * 2.1) * 0.05 + Math.sin(t * 0.37 + d.fase) * 0.035) * u * u * h * forca; g.drawImage(c, 0, i * sh, c.width, sh, x + of, y + i * dh, w, dh + 0.6); }
  }
  function quadro(dt) {
    t += dt; const vai = Math.min(1, dt * 1.3); if (Math.abs(sujo - alvoSujo) > 0.004) sujo += (alvoSujo - sujo) * vai; else sujo = alvoSujo; if (Math.abs(noite - alvoNoite) > 0.004) noite += (alvoNoite - noite) * vai * 1.6; else noite = alvoNoite;
    pintarFundo(); g.drawImage(fundo, 0, 0, W, H);
    // light shafts, weaker in murky water and at night
    const luz = (1 - sujo * 0.85) * (1 - noite * 0.55); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) { const x = W * (0.02 + i * 0.2 + Math.sin(t * 0.13 + i * 2) * 0.05), l = W * (0.2 + 0.05 * Math.sin(t * 0.2 + i)), a = (0.2 + 0.1 * Math.sin(t * 0.35 + i * 1.7)) * luz; g.save(); g.globalAlpha = a; g.transform(1, 0, 0.16, 1, x, 0); g.drawImage(raio(), 0, 0, l, H * 0.85); g.restore(); } g.globalCompositeOperation = 'source-over';
    peixes.forEach((p) => mover(p, dt));
    const cena = [...deco.map((d) => [d.z, desenharDeco, d]), ...peixes.map((p) => [p.f.chao ? p.z : p.z * 0.98, desenharPeixe, p])].sort((a, b) => a[0] - b[0]); for (const c of cena) c[1](c[2]);
    // food
    for (const q of flocos) { q.y += dt * 0.065; q.x += Math.sin(t * 2 + q.f) * dt * 0.012; q.vida -= dt; g.fillStyle = q.c; g.save(); g.translate(q.x * W, surf() + q.y * (H - surf())); g.rotate(t * 1.5 + q.f); g.scale(1, 0.55 + 0.4 * Math.sin(t * 3 + q.f)); g.fillRect(-2.6, -2, 5.2, 4); g.restore(); } flocos = flocos.filter((q) => q.vida > 0 && q.y < 0.92);
    // motes: a few in clean water, a cloud when it is bad
    const np = Math.round(14 + sujo * 70); while (pos.length < np) pos.push({ x: ac(), y: ac(), r: 0.6 + ac() * 1.5, f: ac() * TAU }); g.fillStyle = noite > 0.5 ? `rgba(170,200,255,${0.22 + sujo * 0.2})` : `rgba(${sujo > 0.3 ? '92,84,36' : '255,255,240'},${0.28 + sujo * 0.22})`; g.beginPath();
    for (let i = 0; i < np; i++) { const m = pos[i]; m.y += dt * 0.004; m.x += Math.sin(t * 0.3 + m.f) * dt * 0.006; if (m.y > 1) m.y = 0; const x = m.x * W, y = surf() + m.y * (H - surf()); g.moveTo(x + m.r, y); g.arc(x, y, m.r, 0, TAU); } g.fill();
    // bubbles from the air stone
    if (ac() < dt * (limpa > 0 ? 30 : 2.6)) bolhas.push({ x: limpa > 0 ? ac() * W : W * 0.56 + ac() * 6, y: H * 0.93, r: 1 + ac() * 2.6, f: ac() * TAU }); limpa = Math.max(0, limpa - dt);
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.62)'; g.fillStyle = 'rgba(255,255,255,.2)'; for (const b of bolhas) { b.y -= dt * (34 + b.r * 15); b.x += Math.sin(t * 4 + b.f) * dt * 7; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); g.stroke(); } bolhas = bolhas.filter((b) => b.y > surf());
    // surface and air
    g.fillStyle = noite > 0.5 ? '#17233f' : '#e9f3f0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); const nivel = (x) => surf() - 4 + Math.sin(x * 0.03 + t * 1.3) * 1.3 + Math.sin(x * 0.071 - t * 0.9) * 0.9 + ondas.reduce((s, o) => { const d = Math.abs(x - o.x) - o.r; return s + Math.exp(-d * d / 90) * 3.4 * Math.max(0, 1 - o.r / 170); }, 0); for (let x = W; x >= -6; x -= 6) g.lineTo(x, nivel(x)); g.fill();
    g.strokeStyle = noite > 0.5 ? 'rgba(150,190,255,.65)' : 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.beginPath(); for (let x = -6; x <= W + 6; x += 6) g.lineTo(x, nivel(x)); g.stroke(); ondas.forEach((o) => { o.r += dt * 95; }); ondas = ondas.filter((o) => o.r < 170);
  }
  function laco(agora) { raf = 0; if (pausado || !W || !aq) return; const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016); antes = agora; quadro(dt); if (!Comum.calmo()) raf = requestAnimationFrame(laco); }
  function acorda() { if (!raf && !pausado && W) { antes = performance.now(); if (Comum.calmo()) { sujo = alvoSujo; noite = alvoNoite; } raf = requestAnimationFrame(laco); } }

  function iniciar(canvas, tocar) {
    cv = canvas; aoTocar = tocar; g = Comum.tela(cv, (w, h) => { W = w; H = h; fundoChave = ''; if (raf) cancelAnimationFrame(raf); raf = 0; acorda(); });
    cv.addEventListener('pointerdown', (e) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const p = [...peixes].sort((a, b) => b.z - a.z).find((q) => q.cx != null && Math.abs(x - q.cx) < Math.max(24, q.raio) && Math.abs(y - q.cy) < Math.max(22, q.raio * 0.6));
      if (p) return aoTocar(p.b);
      Comum.tom({ f: 520, ate: 240, d: 0.12, v: 0.1 }); Comum.vibrar(8, 50); ondas.push({ x, r: 0 });
      for (let i = 0; i < 4; i++) bolhas.push({ x: x + (ac() - 0.5) * 16, y, r: 1 + ac() * 2, f: ac() * 6 });
      for (const q of peixes) { const dx = q.x - x / W, dy = q.y - y / H; if (!q.f.chao && Math.hypot(dx, dy) < 0.24) { q.gana = 1; q.fx = lim(q.x + Math.sign(dx || 1) * 0.35, 0.05, 0.95); q.fy = lim(q.y + dy, 0.08, 0.85); } }
      acorda();
    });
  }
  const alimentar = () => { const cx = 0.25 + ac() * 0.5; for (let i = 0; i < 22; i++) flocos.push({ x: lim(cx + (ac() - 0.5) * 0.3, 0.05, 0.95), y: -0.02 - ac() * 0.05, z: ac(), f: ac() * 6, vida: 16, c: ['#c4552d', '#d98a35', '#8d9c3c', '#e3b654'][i % 4] }); peixes.forEach((p) => { p.cheio = 0; }); ondas.push({ x: cx * W, r: 0 }); };
  return { iniciar, montar, alimentar, estado(nivel, noturno) { alvoSujo = nivel == null ? 0.12 : [0, 0.5, 1][nivel]; alvoNoite = noturno ? 1 : 0; acorda(); }, trocarAgua() { limpa = 1.3; ondas.push({ x: W * 0.3, r: 0 }, { x: W * 0.7, r: 0 }); }, pausar() { pausado = true; if (raf) cancelAnimationFrame(raf); raf = 0; }, retomar() { pausado = false; acorda(); }, pronto(estadoJa) { if (estadoJa) { sujo = alvoSujo; noite = alvoNoite; } } };
})();
