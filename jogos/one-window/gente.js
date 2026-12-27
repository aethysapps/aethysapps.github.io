// Cut-paper people that really walk. Units: 100 = one adult, feet at y = 0, up = negative y.
// The gait is solved from the ground up: each foot is nailed to the pavement while it carries weight (it moves back at
// exactly the speed the body moves forward), the hip rides over it, and the knee comes out of two-bone IK.
// The body is a flat figure with a heading: c = cos (1 = profile, 0 = facing us), s = sin (+ = towards us).
const Gente = (() => {
  'use strict';
  const PRETO = '#0f0b08', BORDA = '#f3bd72', AMBAR = '#f2a63a', CLARO = '#ffd894';
  const TAU = Math.PI * 2, sen = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (x) => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const LARGO = { vestido: 1, saia: 1 };
  /** 0 to 1 to 0 envelope for a gesture lasting d seconds */
  const env = (t, d, s = 0.28) => suave(Math.min(t / s, (d - t) / s));
  // Four ways of walking. D = share of the cycle on the ground, bra = arm swing, erg = foot lift, cai = lower hip, incl = lean, cab = head, mola = bounce
  const JEITOS = [
    { D: 0.61, bra: 0.42, erg: 4, cai: 0.8, incl: 0.035, cab: 0, mola: 1 }, // steady
    { D: 0.66, bra: 0.2, erg: 2, cai: 2.6, incl: 0.13, cab: 0.16, mola: 0.7 }, // tired, looking at the ground
    { D: 0.58, bra: 0.5, erg: 6.5, cai: 0.2, incl: -0.02, cab: -0.07, mola: 1.5 }, // spring in the step
    { D: 0.62, bra: 0.3, erg: 3.4, cai: 0.5, incl: 0.0, cab: -0.05, mola: 0.9, gira: 1 }, // elegant, hips turn
  ];
  const jeito = (p) => JEITOS[p.guarda ? 0 : LARGO[p.corpo] ? [3, 0, 3, 2][p.id % 4] : [0, 1, 2, 0, 1][p.id % 5]];
  const COXA = 23.8, CANELA = 23.2, TORN = 3.1, CALC = -3.2, BOLA = 8.2, PE = 9.6;

  /** ankle [x, height] when the foot is pitched by a (toe up +) about a point of the sole */
  const gira = (px, a) => [px - px * cos(a) - TORN * sen(a), -px * sen(a) + TORN * cos(a)];
  /** one foot at phase u of the cycle; C = ground covered per cycle. Returns [ankle x, ankle height, pitch] */
  function pisada(u, D, C, erg, reta) {
    u -= Math.floor(u); const bate = reta ? 0.1 : 0.3, tira = reta ? -0.3 : -0.82;
    if (u < D) {
      const x = C * (D / 2 - u), v = u / D; let a = 0, px = 0; if (v < 0.16) { a = bate * (1 - v / 0.16); px = CALC; } else if (v > 0.6) { a = tira * ((v - 0.6) / 0.4) ** 1.7; px = BOLA; }
      const [gx, gy] = gira(px, a); return [x + gx, gy, a];
    }
    const w = (u - D) / (1 - D), [ax, ay] = gira(BOLA, tira), [bx, by] = gira(CALC, bate), x0 = -C * D / 2 + ax, x1 = C * D / 2 + bx, m = -C * (1 - D) * 0.8, w2 = w * w, w3 = w2 * w;
    return [(2 * w3 - 3 * w2 + 1) * x0 + (w3 - 2 * w2 + w) * m + (3 * w2 - 2 * w3) * x1 + (w3 - w2) * m, mix(ay, by, suave(w)) + erg * sen(Math.PI * Math.min(1, w * 1.08)), mix(tira, bate, suave(w * 1.25))];
  }
  /** two-bone IK in the walking plane (y up). Returns the joint; lado = 1 bends forward */
  function dobra(hx, hy, ax, ay, l1, l2, lado) {
    const dx = ax - hx, dy = ay - hy, d = lim(Math.hypot(dx, dy), 1, l1 + l2 - 0.05), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
    return [hx + ux * a - uy * h * lado, hy + uy * a + ux * h * lado];
  }
  /** everything about the legs for a phase: feet, knees, hip height */
  function pernas(p, u, C, J, w, pose) {
    const manca = p.mancando, D1 = manca ? 0.5 : J.D, D2 = manca ? 0.74 : J.D, a = pisada(u, D1, C, manca ? 1.2 : J.erg, manca), b = pisada(u + 0.5, D2, C, J.erg);
    const topo = COXA + CANELA + TORN - 0.7 - J.cai, meio = C * J.D / 2 * 0.94, baixo = TORN + Math.sqrt(Math.max(400, (COXA + CANELA - 0.5) ** 2 - meio * meio)) + 0.6, onda = 0.5 + 0.5 * cos(2 * TAU * (u - 0.05));
    let hip = mix(topo, Math.min(topo - 0.8, mix(topo, baixo, J.mola > 1.2 ? 1.08 : 1)), onda); if (manca) hip = topo - 1.6 - 5 * suave(1 - Math.abs(((u + 0.75) % 1) - 0.5) / 0.32) + 1.5 * suave(1 - Math.abs(((u + 0.25) % 1) - 0.5) / 0.3);
    const pes = [a, b].map((q, i) => { const e = pose.pes[i], alto = e[1] ?? 0; return [mix(e[0], q[0], w), mix(TORN + alto, q[1], w) + 7 * w * (1 - w) * (i ? 1 : 0.2), mix(e[2] || 0, q[2], w)]; });
    hip = mix(topo + 0.4 - pose.cai, hip, w); for (const q of pes) { const r = COXA + CANELA - 0.15; if (Math.abs(q[0]) < r) hip = Math.min(hip, q[1] + Math.sqrt(r * r - q[0] * q[0])); }
    return { hip, pes, joelhos: pes.map((q) => dobra(0, hip, q[0], q[1], COXA, CANELA, 1)) };
  }

  /** p: person from Regras (or a look-alike). u: phase of the near leg. t: seconds. w: 0 standing, 1 walking */
  function pose(p, u, t, w, J, pulo) {
    const a = p.a, n = a?.n, ta = a ? a.t : 0, e = a ? env(ta, Math.min(a.d, 90)) : 0, f = u * TAU;
    const q = { incl: (p.inclina || 0) * 0.5 + J.incl * w, cab: J.cab * w, olha: 0, b1: null, b2: null, extra: {}, cai: 0, pes: [[3.5], [-4]] };
    const s = cos(f - 0.42), br = J.bra * (p.g?.n === 'pressa' ? 1.35 : 1) * (p.mancando ? 0.6 : 1), res = sen(t * 1.5 + p.id * 1.7);
    const anda1 = [-br * s + 0.02, 0.2 + 0.5 * br * Math.max(0, -cos(f - 0.75))], anda2 = [br * s + 0.02, 0.2 + 0.5 * br * Math.max(0, cos(f - 0.75))];
    const fica1 = [0.05 + res * 0.015, 0.14], fica2 = [-0.05 - res * 0.015, 0.17]; q.b1 = anda1.map((v, i) => mix(fica1[i], v, w)); q.b2 = anda2.map((v, i) => mix(fica2[i], v, w)); q.incl += res * 0.008 * (1 - w);
    if (p.mancando) q.incl += (0.1 + 0.13 * suave(1 - Math.abs(((u + 0.75) % 1) - 0.5) / 0.4)) * w;
    if (!n && !w) { q.pes = [[4.5], [-3]]; }
    if (n === 'banco') { const k = env(ta, a.d, 0.5); q.pes = [[mix(3.5, 20, k)], [mix(-4, 15.5, k)]]; q.cai = 22.5 * k; q.incl += 0.28 * sen(Math.PI * k) - 0.06 * k; q.b1 = [0.62 * k, 0.75 * k]; q.b2 = [0.5 * k, 0.8 * k]; }
    if (n === 'poste') { q.cab = -0.36 * e; q.incl -= 0.05 * e; q.b1 = [0.05, 0.1]; }
    if (n === 'parada') { q.cab = 0.09 * sen(ta * 2.1); q.olha = 0.22 * suave(sen(ta * 1.7)); }
    if (n === 'relogio') { q.b2 = [0.35 * e, 1.55 * e]; q.cab = 0.34 * e; q.extra.relogio = e; }
    if (n === 'espelho') { const m = sen(ta * 9) * 0.1 * e; q.b1 = [0.6 * e, 2.1 * e + m]; q.b2 = [0.45 * e, 2.2 * e - m]; q.cab = -0.1 * e; }
    if (n === 'afaga') { q.incl += 0.74 * e; q.b1 = [0.7 * e + 0.14 * sen(ta * 7) * e, 0.12]; q.b2 = [0.5 * e, 1.1 * e]; q.pes = [[mix(3.5, 8, e)], [mix(-4, -9, e), 0.6 * e, -0.3 * e]]; q.cai = 8 * e; q.cab = -0.34 * e; }
    if (n === 'chapeu') { const m = env(ta, a.d, 0.45); q.b1 = [2.5 * m, 0.55 * m]; q.extra.troca = ta < a.d / 2 ? 0 : 1; q.extra.tira = m; }
    if (n === 'troca') { q.b1 = [0.65 * e, 0.12]; q.extra.passa = ta / a.d; q.incl += 0.08 * e; }
    if (n === 'fosforo') { const m = suave(ta / 0.5); q.b1 = [0.75 * m, 1.35 * m]; q.b2 = [0.7 * m, 1.15 * m]; q.cab = 0.18 * m; q.extra.fosforo = m; }
    if (n === 'escuro') { q.cab = 0.1 * sen(ta * 1.3 + p.id); q.olha = 0.3 * suave(sen(ta * 1.1 + p.id)); }
    const g = p.g;
    if (g?.n === 'tras') { const m = env(g.t, g.d, 0.3); q.olha = m; q.incl -= 0.04 * m; q.cab = 0.02; }
    if (g?.n === 'tira') { const m = env(g.t, g.d, 0.32); q.b1 = [2.35 * m + (1 - m) * q.b1[0], mix(q.b1[1], 0.75, m)]; q.extra.tira = m; q.cab = 0.2 * m; q.incl += 0.07 * m; }
    if (p.item === 'jornal' && !n) { const m = g?.n === 'jornal' ? env(g.t, g.d, 0.25) : 0; if (m > 0) { q.b1 = [mix(q.b1[0], 0.95, m), mix(q.b1[1], 1.15, m)]; q.b2 = [mix(q.b2[0], 0.85, m), mix(q.b2[1], 1.3, m)]; } q.extra.ergue = m; }
    if (p.item === 'mala' && n !== 'afaga' && n !== 'troca') { const chao = p.h?.mala && n && n !== 'banco' ? env(ta, a.d, 0.35) : 0; q.extra.chao = chao; if (n !== 'chapeu' && g?.n !== 'tira') q.b1 = [q.b1[0] * 0.3 + 0.05 + 0.25 * chao, 0.05]; q.incl -= 0.03 * w; }
    if (p.gc && p.aberto) q.b2 = [0.35 + 0.03 * s * w, 1.95]; else if (p.gc) q.b2 = [q.b2[0] * 0.35 + 0.1, 0.5];
    if (p.item === 'bengala' && !n) { if (p.h?.bengala) q.b1 = [0.25 + q.b1[0] * 0.3, 1.1]; else q.b1 = [0.26 + 0.3 * -s * w, 0.28]; }
    if (p.item === 'lanterna') q.b1 = [0.5 - 0.06 * s * w, 0.9];
    if (p.cao && n !== 'afaga') q.b1 = [0.55, 0.4];
    if (pulo != null) { const v = pulo, ar = sen(Math.PI * v); q.pes = [[mix(-6, 17, suave(v * 1.5)), 5 * ar, 0.2 * ar], [mix(-15, 6, suave(v * 1.3 - 0.3)), 9 * ar, -0.8 * (1 - v)]]; q.cai = 5 * (1 - ar) ** 2; q.incl += 0.12 * (1 - v); if (!p.item) q.b1 = [mix(-0.5, 0.6, suave(v * 1.6)), 0.5]; if (!p.gc) q.b2 = [mix(0.45, -0.45, suave(v * 1.6)), 0.4]; }
    return q;
  }

  function chapeu(g, tipo, cor, borda, det, detalhe) {
    // origin: crown of the head, brim line at y=0
    const F = (fn) => { g.beginPath(); fn(); g.fillStyle = cor; g.fill(); if (borda) { g.strokeStyle = cor; g.lineWidth = borda; g.stroke(); } };
    const faixa = (x, y, w, h) => { if (det) { g.fillStyle = detalhe === 'fita' ? AMBAR : '#3a2712'; g.fillRect(x, y, w, h); } };
    if (tipo === 'fedora') { F(() => { g.moveTo(-14, 1); g.quadraticCurveTo(-9, -2, -8, -2); g.lineTo(-7, -11); g.quadraticCurveTo(-3, -14, 0, -11.5); g.quadraticCurveTo(4, -14, 7, -10); g.lineTo(8, -2); g.quadraticCurveTo(12, -1, 15, 2.5); g.quadraticCurveTo(2, 3.5, -14, 1); }); faixa(-7.8, -4.6, 15.6, 2.8); }
    else if (tipo === 'coco') { F(() => { g.ellipse(0, -1, 9, 10, 0, Math.PI, 0); g.lineTo(9, -1); g.quadraticCurveTo(13, -2, 13, -3.5); g.quadraticCurveTo(12, 2, 0, 2); g.quadraticCurveTo(-12, 2, -13, -3.5); g.quadraticCurveTo(-12, -2, -9, -1); }); faixa(-8.8, -4.2, 17.6, 2.6); }
    else if (tipo === 'cartola') { F(() => { g.moveTo(-14, 0); g.lineTo(-8, -1); g.lineTo(-9, -21); g.lineTo(9, -21); g.lineTo(8, -1); g.lineTo(14, 0); g.quadraticCurveTo(0, 4, -14, 0); }); faixa(-8.2, -5, 16.4, 3.2); }
    else if (tipo === 'palheta') { F(() => { g.rect(-8, -8, 16, 8); g.rect(-14, -1.2, 28, 2.6); }); faixa(-8, -5, 16, 3); }
    else if (tipo === 'boina') { F(() => { g.moveTo(-9, 1); g.quadraticCurveTo(-13, -7, -3, -8.5); g.quadraticCurveTo(8, -9, 10, -2); g.lineTo(14.5, 1.2); g.quadraticCurveTo(8, 2.5, -9, 1); }); if (det && detalhe === 'fita') { g.fillStyle = AMBAR; g.beginPath(); g.arc(-1, -8.6, 1.5, 0, TAU); g.fill(); } }
    else if (tipo === 'larga') { F(() => { g.moveTo(-21, 3); g.quadraticCurveTo(-9, -2, -8, -3); g.quadraticCurveTo(-7, -11, 0, -11); g.quadraticCurveTo(8, -11, 8, -3); g.quadraticCurveTo(14, -4, 21, 0); g.quadraticCurveTo(2, 5.5, -21, 3); }); faixa(-8, -5, 16, 2.8); }
    else if (tipo === 'cloche') { F(() => { g.moveTo(-10, 6); g.quadraticCurveTo(-11, -9, 0, -9.5); g.quadraticCurveTo(10, -9, 9.5, 1); g.lineTo(12.5, 4); g.quadraticCurveTo(2, 2, -10, 6); }); if (det) { g.strokeStyle = detalhe === 'fita' ? AMBAR : '#3a2712'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, 1); g.quadraticCurveTo(0, -2.5, 9.6, -1); g.stroke(); } }
    else if (tipo === 'quepe') { F(() => { g.moveTo(-9, 0); g.lineTo(-12, -8); g.quadraticCurveTo(0, -13, 12, -7); g.lineTo(9, -1); g.lineTo(14, 2.4); g.quadraticCurveTo(6, 1.5, -9, 0); }); if (det) { g.fillStyle = AMBAR; g.fillRect(-9, -3.4, 18, 2); g.beginPath(); g.arc(5, -7, 1.8, 0, TAU); g.fill(); } }
  }


  /** closed soft outline through the middle of each pair of points; repeat a point for a sharp corner */
  function liso(g, v) { const n = v.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let k = m(v[n - 1], v[0]); g.beginPath(); g.moveTo(k[0], k[1]); for (let i = 0; i < n; i++) { k = m(v[i], v[(i + 1) % n]); g.quadraticCurveTo(v[i][0], v[i][1], k[0], k[1]); } g.closePath(); }
  // Hem half-widths and height per garment: [side back, side front, half width seen from the front, height below the hip, sway]
  const BARRA = { sobretudo: [7.5, 7, 11.5, 25, 1], capa: [15, 9, 15, 22, 2.2], vestido: [11, 9.5, 12, 24, 1.7], saia: [5.5, 5.5, 7.5, 25, 0.5], terno: [8, 8, 10, 6, 0.4], colete: [7.6, 7.2, 9.4, 2, 0], farda: [9.6, 9, 11.5, 13, 0.6] };
  function tronco(p, L, c, frente, tras, solta, prumo, curta) {
    const k = p.corpo, mu = LARGO[k], [bt, bf, bl, bh0, bs] = BARRA[k] || BARRA.terno, bh = bh0 > 15 ? bh0 * curta : bh0, X = (lado, fr) => (lado * c + fr * (1 - c)) * L, cint = mu ? 5 : 7.4, om = mu ? 9.6 : 12, larga = k === 'capa' ? 1.35 : 1;
    const segue = bh > 15 ? 1 : 0.25, ab = Math.min(tras, 0) * segue, af = Math.min(17, Math.max(frente, 0)) * segue, hb = X(-bt, -bl) + (ab * 0.92 + solta * bs) * c + prumo * bh * 0.85, hf = X(bf, bl) + (af * 0.92 + solta * bs * 0.5) * c + prumo * bh * 0.85, sobe = Math.abs(solta) * bs * 0.35;
    const v = [[X(-3.2, -3.6), -38], [X(-7.6, -om * 0.8), -35], [X(-9.4 * larga, -om - 0.4), -29], [X(mu ? -7.4 : -9 * larga, -om * 0.86 * larga), -19], [X(-cint * larga, -cint * 1.08 * larga), -9]];
    if (k === 'saia' || k === 'vestido') v.push([X(-5.4, -5.6), -8], [X(k === 'saia' ? -9.6 : -9, -9.4), 2]); else v.push([X(-8.2 * larga, -9 * larga), 2]);
    v.push([hb, bh - sobe], [hb, bh - sobe], [(hb + hf) / 2, bh + 2.4], [hf, bh - sobe * 0.4], [hf, bh - sobe * 0.4]);
    if (k === 'saia' || k === 'vestido') v.push([X(7.4, 9.4), 2], [X(5.2, 5.6), -8]); else v.push([X(7.4, 9), 2]);
    v.push([X(cint * 0.92, cint * 1.08), -9], [X(mu ? 9.4 : 8.6, om * 0.86), -21], [X(mu ? 7.8 : 8.2, om + 0.4), -29], [X(5.4, om * 0.8), -35], [X(3, 3.6), -38]); return v;
  }
  const PERFIL = [[-1, -19.4], [4.8, -17.6], [6.7, -13], [6.5, -11.6], [9.6, -8.9], [9.6, -8.9], [6.9, -7.9], [7.5, -6.2], [6.6, -2.7], [1.6, -2], [-3.6, -4.4], [-7, -8.4], [-7.6, -14], [-5.2, -18.6]];
  const FRONTE = [[0, -19.4], [4.6, -18], [6.3, -14], [6.5, -11.6], [6.7, -9.6], [6.4, -8.6], [6, -7.2], [5.2, -5], [2.8, -2], [-2.8, -2], [-5.4, -5], [-6.5, -9], [-6.4, -14], [-4.6, -18]];

  /** ctx is at the feet, scaled so that 100 = one adult and mirrored when walking left.
   * op: c, s = heading; K = drawing scale (so the nailed foot matches the ground); w = walking weight; luz = side the light comes from (-1..1, already mirrored);
   * solta = coat spring; esq = mirrored (swaps the legs); sombra = flat reflection; cor, borda = colours; pulo = 0..1 while hopping */
  function desenhar(g, p, f, t, op = {}) {
    const c = op.c ?? 1, s = op.s ?? 0, w = op.w ?? (p.anda ? 1 : 0), J = jeito(p), L = p.larg || 1, mu = LARGO[p.corpo], C = 2 * (p.passada || 32) / (op.K || 1), u = f / TAU + (op.esq ? 0.5 : 0);
    const q = pose(p, u, t, w, J, op.pulo), wp = op.pulo == null ? w : w * (1 - suave(Math.min(op.pulo, 1 - op.pulo) / 0.16)), P = pernas(p, u, C, J, wp, q), hy = -P.hip + (op.pouso || 0) * 5, Y = [-(mu ? 5.4 : 6.8) * s, (mu ? 5.4 : 6.8) * s], fundo = s * 0.62;
    const tela = (x, y, i) => [x * c + Y[i], -y + x * fundo]; // walking plane to paper
    const rebola = (J.gira ? 1.7 : 0.9) * sen(u * TAU) * w, tarde = pernas(p, u - 0.055, C, J, wp, q).joelhos, jx = tarde.map((k) => k[0] * c), solta = (op.solta || 0) + 1.7 * sen(u * 2 * TAU - 0.9) * w * 0.7 - 1.4 * w;
    const lx = op.luz ?? -0.8, grad = () => { if (op.sombra) return op.cor || 'rgba(10,6,3,.35)'; if (op.cor) return op.cor; const k = g.createLinearGradient(-13 * Math.sign(lx || 1) * -1, 0, 13 * Math.sign(lx || 1) * -1, 0), z = Math.abs(lx); k.addColorStop(0, z > 0.25 ? '#4d3018' : '#2a1b10'); k.addColorStop(0.42, '#1b120c'); k.addColorStop(1, '#0c0807'); return k; };
    const wl = mu ? 5.4 : 7.6, quadril = [[rebola * 0.8 * c + Y[0] * 0.9, hy], [-rebola * 0.8 * c + Y[1] * 0.9, hy]];
    const perna = (i, cor) => {
      const [ax, ay, an] = P.pes[i], [kx, ky] = P.joelhos[i], K2 = tela(kx, ky, i), A = tela(ax, ay, i), H = quadril[i]; g.fillStyle = cor; g.strokeStyle = cor; g.lineCap = 'round'; g.lineJoin = 'round';
      const membro = (a, b, ra, rb) => { const an2 = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -sen(an2), ny = cos(an2); g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb); g.lineTo(b[0] - nx * rb, b[1] - ny * rb); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.fill(); g.beginPath(); g.arc(a[0], a[1], ra, 0, TAU); g.arc(b[0], b[1], rb, 0, TAU); g.fill(); };
      membro(H, K2, wl * 0.62, wl * 0.46); membro(K2, A, wl * 0.46, mu ? 1.7 : wl * 0.36);
      g.save(); g.translate(A[0], A[1]); g.scale(Math.max(0.42, c), 1); g.rotate(-an + (1 - c) * 0); g.beginPath();
      if (mu) { g.moveTo(-3, -2); g.lineTo(-3.6, TORN); g.lineTo(-2.2, TORN); g.lineTo(-0.6, 0.6); g.quadraticCurveTo(4, 3.2, 8.8, TORN); g.quadraticCurveTo(8.6, 1.2, 5, 0); g.quadraticCurveTo(2.4, -1.4, 1.6, -3); } else { g.moveTo(-2.9, -3.4); g.quadraticCurveTo(-4, 0, -3.7, TORN); g.lineTo(PE, TORN); g.quadraticCurveTo(10, 0.4, 6.4, -0.4); g.quadraticCurveTo(3, -1.3, 2.7, -3.6); } g.closePath(); g.fill(); g.restore();
    };
    // arms: shoulder angle a (forward +), elbow bend k. Whatever is carried crosses in front of the body while turning.
    const OM = -31.5, l1 = 15.5, l2 = 14.5, carrega = p.item && p.item !== 'jornal', braco = ([a, k], i) => { const lad = (mu ? 8.4 : 10.6) * s * (i ? 1 : -1), z = i || !carrega ? 1 : 1 - Math.abs(s) * 0.55, x1 = sen(a) * l1, y1 = cos(a) * l1, x2 = x1 + sen(a + k) * l2, y2 = y1 + cos(a + k) * l2, o = (i ? -1 : 1) * -0.9 * sen(u * TAU + 1.2) * w * c; return { ox: lad + o, oy: OM, ex: lad * 1.12 + o + x1 * c, ey: OM + y1 + x1 * fundo * 0.5, mx: lad * 1.1 * z + o + x2 * c, my: OM + y2 + x2 * fundo * 0.5 }; };
    const B1 = braco(q.b1, 0), B2 = braco(q.b2, 1), wb = mu ? 4.4 : 6;
    const manga = (B, cor) => { g.strokeStyle = g.fillStyle = cor; g.lineCap = g.lineJoin = 'round'; g.lineWidth = wb; g.beginPath(); g.moveTo(B.ox, B.oy); g.lineTo(B.ex, B.ey); g.stroke(); g.lineWidth = wb * 0.82; g.beginPath(); g.moveTo(B.ex, B.ey); g.lineTo(B.mx, B.my); g.stroke(); g.beginPath(); g.arc(B.mx + (B.mx - B.ex) * 0.09, B.my + (B.my - B.ey) * 0.09, mu ? 1.9 : 2.4, 0, TAU); g.fill(); };
    const qual = () => (p.a?.n === 'chapeu' ? (q.extra.troca ? p.a.para : p.a.de) : p.chapeu);
    const cabeca = (cor, det) => {
      const ang = Math.acos(lim(c, -1, 1)) * (s < 0 ? -1 : 1) + q.olha * Math.PI * 0.94, hc = cos(ang), h = Math.abs(hc), sg = hc < 0 ? -1 : 1; g.save(); g.translate(0.9 * c, -36.5); g.rotate(q.cab - q.incl * 0.55); g.fillStyle = g.strokeStyle = cor;
      g.beginPath(); g.moveTo(-3.6, 3); g.lineTo(-2.9, -5); g.lineTo(3, -5); g.lineTo(3.6, 3); g.fill(); g.scale(0.9 * sg, 0.9);
      liso(g, PERFIL.map((a, i) => [mix(FRONTE[i][0], a[0], h), mix(FRONTE[i][1], a[1], h)])); g.fill();
      if (mu || p.chapeu === 'coque') { const cq = p.chapeu === 'coque'; g.beginPath(); if (cq) g.arc(-7.4 * h, -18, 4.8, 0, TAU); else { g.ellipse(-5.6 * h, -9.4, 3.8 + 3 * (1 - h), 5, 0, 0, TAU); } g.fill(); }
      if (!(q.extra.tira > 0.3)) { g.translate(-0.3, -14.2); g.rotate(-0.05 * h); g.scale((0.9 + 0.1 * h) * (qual() === 'cloche' ? 0.86 : 0.95), qual() === 'cloche' ? 0.86 : 0.95); chapeu(g, qual(), cor, 0, det, p.detalhe); } g.restore();
      if (q.extra.tira > 0.3) { g.save(); g.translate(B1.mx + 2, B1.my - 3); g.rotate(0.35 * q.extra.tira); g.scale(0.92, 0.92); chapeu(g, qual(), cor, 0, det, p.detalhe); g.restore(); }
    };
    const guarda = (cor, det) => { if (!p.gc) return; g.strokeStyle = g.fillStyle = cor;
      if (p.aberto) { const x = B2.mx, y = B2.my, b = 0.5 * sen(u * 2 * TAU) * w; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x - 2, y - 46); g.stroke(); g.save(); g.translate(x - 2, y - 30 + b); g.rotate(-0.07 + 0.02 * sen(u * TAU) * w); g.beginPath(); g.moveTo(-34, 4); g.bezierCurveTo(-30, -14, -14, -22, 0, -23); g.bezierCurveTo(14, -22, 30, -14, 34, 4); for (const a of [23, 11.5, 0, -11.5, -23]) g.quadraticCurveTo(a + 5.7, -3.2, a, 3.2); g.quadraticCurveTo(-28, -3, -34, 4); g.closePath(); g.fill(); if (det) { g.strokeStyle = 'rgba(255,196,110,.28)'; g.lineWidth = 0.7; g.beginPath(); for (const a of [-23, -11.5, 11.5, 23]) { g.moveTo(0, -23); g.quadraticCurveTo(a * 0.95, -17, a, 3); } g.stroke(); } g.restore(); }
      else { g.save(); g.translate(B2.mx, B2.my); g.rotate(-0.12 - 0.1 * sen(u * TAU) * w); g.lineWidth = 1.7; g.beginPath(); g.moveTo(-4, -3); g.quadraticCurveTo(-3, -8, 0, -5); g.lineTo(0, 4); g.stroke(); g.beginPath(); g.moveTo(-2.8, 2); g.lineTo(2.8, 2); g.lineTo(0.5, 29); g.lineTo(-0.5, 29); g.closePath(); g.fill(); if (det) { g.fillStyle = AMBAR; g.fillRect(-2.6, 8, 4.8, 1.8); } g.restore(); } };
    const item = (cor, det) => { const x = B1.mx, y = B1.my, bal = sen(u * TAU - 0.6) * w; g.strokeStyle = g.fillStyle = cor;
      if (p.item === 'mala') { const h = q.extra.chao || 0, yy = y + (-hy - y - 18.2) * h, xx = x + 4 * h; g.save(); g.translate(xx, yy); g.rotate(bal * 0.08 * (1 - h)); g.scale(Math.max(0.55, c), 1); g.lineWidth = 1.7; g.beginPath(); g.arc(0, 3, 3.2, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(-10, 3); g.quadraticCurveTo(-11.4, 3, -11.4, 4.6); g.lineTo(-11, 18); g.lineTo(11, 18); g.lineTo(11.4, 4.6); g.quadraticCurveTo(11.4, 3, 10, 3); g.closePath(); g.fill(); if (det) { g.fillStyle = p.h?.troca || p.detalhe === 'cinto' ? AMBAR : '#7a4f1f'; g.fillRect(-6.5, 3, 2, 15); g.fillRect(4.5, 3, 2, 15); g.strokeStyle = 'rgba(255,206,135,.35)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-10.6, 7.6); g.lineTo(10.6, 7.6); g.stroke(); } g.restore(); }
      if (p.item === 'bolsa' && !p.cao) { g.save(); g.translate(x, y); g.rotate(bal * 0.14); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, 7); g.lineTo(3, 0); g.stroke(); g.beginPath(); g.moveTo(-5, 6); g.lineTo(5, 6); g.lineTo(6.5, 15); g.lineTo(-6.5, 15); g.closePath(); g.fill(); if (det) { g.fillStyle = AMBAR; g.fillRect(-1.4, 7, 2.8, 2.4); } g.restore(); }
      if (p.item === 'bengala') { g.lineWidth = 2.1; g.beginPath(); if (p.h?.bengala) { g.moveTo(x - 15, y + 9); g.lineTo(x + 19, y - 13); g.quadraticCurveTo(x + 24, y - 15, x + 23, y - 9); } else { const ph = u + 0.5, [bx, by] = pisada(ph, 0.64, C, 6, 1), px = w ? mix(x + 4, bx * c + 7 * c, w) : x + 4; g.moveTo(px, -hy - (by - TORN) * w); g.lineTo(x, y - 1); g.quadraticCurveTo(x - 1.5, y - 6, x - 6, y - 3); } g.stroke(); if (det) { g.fillStyle = AMBAR; g.beginPath(); g.arc(p.h?.bengala ? x + 22 : x - 4, p.h?.bengala ? y - 13 : y - 4.2, 1.5, 0, TAU); g.fill(); } }
      if (p.item === 'lanterna') { g.save(); g.translate(x, y); g.rotate(bal * 0.16); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 5); g.stroke(); g.beginPath(); g.rect(-3.6, 4, 7.2, 10); g.fill(); if (det) { g.fillStyle = CLARO; g.fillRect(-2.2, 6, 4.4, 6); } g.restore(); }
      if (p.item === 'jornal') { const m = q.extra.ergue || 0; g.save(); if (m > 0.2) { g.translate(x + 2, y - 5); g.rotate(-0.12); if (det) g.fillStyle = '#c98a34'; g.beginPath(); g.moveTo(-4, -17); g.lineTo(6, -19); g.lineTo(6, 13); g.lineTo(-4, 15); g.closePath(); g.fill(); if (det) { g.strokeStyle = '#3a2508'; g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(-2, -12 + i * 4); g.lineTo(4.4, -13 + i * 4); } g.stroke(); } } else { g.translate(x * 0.5, y - 3); g.rotate(1.2); if (det) g.fillStyle = '#c98a34'; g.beginPath(); g.rect(-3, -9, 6, 20); g.fill(); if (det) { g.fillStyle = '#3a2508'; g.fillRect(-1.8, -6, 1, 14); g.fillRect(0.6, -6, 1, 14); } } g.restore(); }
    };
    const T = tronco(p, L, c, Math.max(jx[0], jx[1]), Math.min(jx[0], jx[1]), -solta, Math.tan(q.incl) * c, 1 - lim(q.cai / 22, 0, 1) * 0.62 - lim(q.incl - 0.25, 0, 1) * 0.5);
    const detalhes = () => { const d = p.detalhe, costas = s < -0.4; g.fillStyle = g.strokeStyle = AMBAR;
      if (p.corpo === 'sobretudo' || p.corpo === 'farda' || p.corpo === 'terno') { g.strokeStyle = 'rgba(255,200,125,.2)'; g.lineWidth = 0.8; g.beginPath(); if (!costas) { const m = 4.4 * c * L; g.moveTo(m * 0.8, -35); g.lineTo(m + 1.2, -20); g.lineTo(m + 0.6, p.corpo === 'terno' || q.cai > 5 || q.incl > 0.4 ? 2 : 22); } g.stroke(); }
      if (d === 'cachecol') { g.beginPath(); g.moveTo(-5.5, -39); g.quadraticCurveTo(0, -34.5, 6, -38.5); g.lineTo(6, -34.5); g.quadraticCurveTo(0, -31, -5.5, -35); g.closePath(); g.fill(); const v = 1.3 * sen(u * 2 * TAU - 1.4) * w - solta * 0.3; g.beginPath(); g.moveTo(-4 * c, -36); g.quadraticCurveTo(-12 * c - v, -34 + v, -(7 + 9 * w) * c - v * 2, -23 - 4 * w); g.lineTo(-(3 + 9 * w) * c - v * 2, -21.5 - 4 * w); g.quadraticCurveTo(-8 * c, -31, -1, -33); g.fill(); }
      if (d === 'cinto') { const a = T[4][0], b = -a; g.beginPath(); g.moveTo(a + 0.4, -10.4); g.lineTo(b * 0.96, -10.4); g.lineTo(b * 0.98, -7.8); g.lineTo(a + 0.2, -7.8); g.fill(); }
      if (d === 'flor' && !costas) { g.beginPath(); g.arc(5 * c * L + 4 * (1 - c), -27, 2.3, 0, TAU); g.fill(); }
      if (d === 'botoes') { if (!costas) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(4.6 * c, -29 + i * 8, 1.2, 0, TAU); g.fill(); } g.fillRect(-7.6, -4, 15.2, 2); }
    };
    const camada = (cor, det) => {
      const atras = s < 0 ? 0 : 1; perna(atras, cor); perna(1 - atras, cor);
      g.save(); g.translate(0, hy); g.rotate(q.incl * c); // leans from the hip; the hem stays plumb
      manga(B2, cor); if (det && p.detalhe === 'luvas') { g.fillStyle = AMBAR; g.beginPath(); g.arc(B2.mx, B2.my, 2.6, 0, TAU); g.fill(); } if (!p.aberto) guarda(cor, det); liso(g, T); g.fillStyle = cor; g.fill();
      if (p.corpo === 'sobretudo' && p.id % 2) { g.beginPath(); g.moveTo(-6.4 * c - 5 * (1 - c), -33); g.lineTo(-5.2 * c - 5 * (1 - c), -42.5); g.lineTo(1, -37); g.lineTo(5.4, -40); g.lineTo(6.4, -32); g.fill(); }
      if (det) detalhes(); cabeca(cor, det); if (p.aberto) guarda(cor, det);
      if (det && c > 0.35) { g.save(); g.translate(lx * 0.9, -0.3); manga(B1, 'rgba(255,196,120,' + 0.42 * c + ')'); g.restore(); } manga(B1, cor); if (det && p.detalhe === 'luvas') { g.fillStyle = AMBAR; g.beginPath(); g.arc(B1.mx, B1.my, 2.6, 0, TAU); g.fill(); }
      item(cor, det);
      if (det) {
        if (q.extra.relogio > 0.3) { g.fillStyle = CLARO; g.beginPath(); g.arc(B2.mx + 1, B2.my - 2, 3.2, 0, TAU); g.fill(); g.strokeStyle = AMBAR; g.lineWidth = 0.8; g.beginPath(); g.moveTo(B2.mx, B2.my); g.quadraticCurveTo(4, -6, 3, -14); g.stroke(); }
        if (q.extra.fosforo > 0.4) { const x = B1.mx + 3, y = B1.my - 4, tr = 1 + 0.2 * sen(t * 23); g.fillStyle = 'rgba(255,190,90,.22)'; g.beginPath(); g.arc(x, y, 26 * tr, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y, 12 * tr, 0, TAU); g.fill(); g.fillStyle = CLARO; g.beginPath(); g.ellipse(x, y - 2, 1.7, 3.8 * tr, 0, 0, TAU); g.fill(); } }
      g.restore();
    };
    if (!op.sombra && op.borda !== 0) { g.save(); g.translate(lx * 1.15, -0.7); camada(op.borda || BORDA, false); g.restore(); }
    camada(grad(), !op.sombra);
  }

  // Dog: four planted paws, lateral sequence walk. d = ground covered so far in the dog's own units.
  function cao(g, d, w, t, op = {}) {
    const C = 40, u = d / C, lx = op.luz ?? -0.8, sobe = 0.7 * sen(u * 2 * TAU) * w, cab = 1.6 * sen(u * 2 * TAU + 0.6) * w, tipo = op.tipo || 0;
    const forma = (cor, det) => { g.strokeStyle = g.fillStyle = cor; g.lineCap = g.lineJoin = 'round';
      const pata = (x, h, fase, sg, lado) => { const z = pisada(u + fase, 0.64, C, 3.4, 1), ax = z[0] * w, ay = mix(0.8, Math.max(0.6, z[1] - TORN + 0.8), w), [jx, jy] = dobra(0, h, ax, ay, h * 0.56, h * 0.54, sg); g.lineWidth = 4.6; g.beginPath(); g.moveTo(x, -h - 1 + sobe); g.lineTo(x + jx, -jy); g.stroke(); g.lineWidth = 2.7; g.beginPath(); g.moveTo(x + jx, -jy); g.lineTo(x + ax, -ay - 0.4); g.lineTo(x + ax + 2.6, -ay - 0.2); g.stroke(); };
      pata(-11.5, 17, 0.5, -1); pata(11, 17, 0.75, 1); pata(-12.5, 17, 0, -1); pata(12, 17, 0.25, 1);
      g.save(); g.translate(0, sobe); liso(g, [[-16, -25], [-10, -28.6], [2, -27.6], [11, -29.6], [15, -34 + cab], [19, -33 + cab], [18, -24], [14.5, -15], [7, -14.5], [-2, -18.6], [-9, -17], [-15.5, -16], [-17.4, -20]]); g.fill();
      g.save(); g.translate(18, -35 + cab); g.rotate(0.06 * sen(u * TAU) * w + (w ? 0.05 : 0.12 * sen(t * 0.9))); liso(g, [[-4.4, 2], [-4, -4.6], [0, -6.8], [4.4, -5], [6, -2.8], [12, -1.6], [12.6, 0.8], [11, 2.4], [5, 3], [1, 5]]); g.fill(); g.beginPath(); if (tipo) { g.moveTo(-3.6, -5); g.lineTo(-4.6, -11); g.lineTo(1.4, -6.2); } else { g.moveTo(-3.4, -5.4); g.quadraticCurveTo(-8, -3, -6.4, 3.4); g.quadraticCurveTo(-3, 3, -0.6, -4.6); } g.fill(); g.restore();
      g.lineWidth = 2.2; const r = sen(t * (w ? 6 : 10)) * 3; g.beginPath(); g.moveTo(-15.6, -24); if (tipo) g.quadraticCurveTo(-23, -28, -21 + r * 0.6, -36); else g.quadraticCurveTo(-23, -22, -27, -28 + r); g.stroke();
      if (det) { g.strokeStyle = AMBAR; g.lineWidth = 2.2; g.beginPath(); g.moveTo(12.6, -33.4 + cab); g.lineTo(18.6, -29 + cab); g.stroke(); } g.restore(); };
    if (op.sombra) return forma(op.cor); g.save(); g.translate(lx * 1.15, -0.7); forma(op.borda || BORDA); g.restore(); forma(op.cor || '#150e0a', true);
  }
  return { desenhar, cao, pernas, jeito, PRETO, AMBAR, CLARO, BORDA };
})();
