// Sky Cutter: physics. No DOM (runs in Node). x right, y UP, px and seconds. Fixed step (PASSO).
(function (g) {
  'use strict';
  const PASSO = 1 / 120, NL = 22, NR = 13, LMIN = 230, GRAV = 125, CHAO = -84;
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // ---- cord: verlet points, only pulls (never pushes). ox/oy = last step, so drawing can interpolate.
  function corda(n, x0, y0, x1, y1) {
    const c = { n, x: new Float64Array(n + 1), y: new Float64Array(n + 1), ox: new Float64Array(n + 1), oy: new Float64Array(n + 1) };
    for (let i = 0; i <= n; i++) { const t = i / n; c.x[i] = c.ox[i] = x0 + (x1 - x0) * t; c.y[i] = c.oy[i] = y0 + (y1 - y0) * t; }
    return c;
  }
  // o: {seg, grav, arrasto, wx, wy, voltas, chao}; ini/fim = pinned points or null
  function passoCorda(c, dt, o, ini, fim) {
    const n = c.n, { x, y, ox, oy } = c, k = Math.min(0.9, o.arrasto * dt), gd = o.grav * dt * dt;
    for (let i = 0; i <= n; i++) {
      const vx = x[i] - ox[i], vy = y[i] - oy[i]; ox[i] = x[i]; oy[i] = y[i];
      x[i] += vx + ((o.wx || 0) * dt - vx) * k; y[i] += vy + ((o.wy || 0) * dt - vy) * k - gd;
    }
    const s = o.seg;
    for (let v = 0; v < o.voltas; v++) {
      if (ini) { x[0] = ini.x; y[0] = ini.y; } if (fim) { x[n] = fim.x; y[n] = fim.y; }
      for (let j = 0; j < n; j++) {
        const i = v & 1 ? n - 1 - j : j, dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy);
        if (d <= s || d < 1e-6) continue;
        const a = ini && i === 0 ? 0 : 1, b = fim && i + 1 === n ? 0 : 1; if (a + b === 0) continue;
        const f = (d - s) / d / (a + b);
        x[i] += dx * f * a; y[i] += dy * f * a; x[i + 1] -= dx * f * b; y[i + 1] -= dy * f * b;
      }
    }
    if (ini) { x[0] = ini.x; y[0] = ini.y; } if (fim) { x[n] = fim.x; y[n] = fim.y; }
    if (o.chao != null) for (let i = 0; i <= n; i++) if (y[i] < o.chao) { y[i] = o.chao; x[i] = ox[i] + (x[i] - ox[i]) * 0.3; }
  }

  // ---- kite
  function pipa(x, y, anc, dados) {
    const k = { x, y, ox: x, oy: y, vx: 0, vy: 0, a: 0, oa: 0, w: 0, anc, vL: 0, L: 0, T: 0, hold: false, seg0: false, q: 0, puxo: 0, carga: 1, estol: 0, rol: 0, vrol: 0, vela: 1, vvela: 0, fase: Math.random() * 50, giro: 1, solta: 1, leve: 1, nr: NR, ...dados }; // giro, vel, solta, leve, nr: what makes one kite fly unlike another (1 = the plain one)
    k.L = Math.hypot(x - anc.x, y - anc.y) + 2;
    k.linha = corda(NL, anc.x, anc.y, x, y); k.rab = corda(k.nr, x, y - 28, x, y - 28 - k.nr * 7.5);
    return k;
  }
  // amb: {u: wind into the sail (1 = normal), wx: sideways wind px/s, larg, teto, Lmax}
  function mover(k, amb, dt) {
    k.ox = k.x; k.oy = k.y; k.oa = k.a; k.fase += dt;
    if (k.hold && !k.seg0) k.puxo = 1; k.seg0 = k.hold; k.puxo = Math.max(0, k.puxo - dt * 5);
    let dx = k.x - k.anc.x, dy = k.y - k.anc.y, d = Math.hypot(dx, dy) || 1; const ux = dx / d, uy = dy / d, folga = k.L - d;
    // reel: the hand hauls line in; let go and the kite itself pulls line off the spool (no pull, no line)
    let alvo;
    const fora = Math.sin(k.a) * ux + Math.cos(k.a) * uy; // held: the hand follows the kite, a little line out when it flies away
    if (k.hold) alvo = folga > 6 ? -Math.min(330, 40 + folga * 9) : fora > 0.25 && k.L < amb.Lmax ? (k.L < amb.Lmax * 0.6 ? 125 : 45) * k.solta * fora * lim(k.carga, 0, 1.2) - 60 * k.puxo : k.L > LMIN ? -(24 + 95 * k.puxo) : 0;
    else alvo = folga > 9 || k.L >= amb.Lmax ? 0 : 190 * k.solta * lim(amb.u, 0.5, 1.35);
    k.vL += (alvo - k.vL) * Math.min(1, dt * (k.hold ? 18 : 6)); k.L = lim(k.L + k.vL * dt, Math.min(k.L, LMIN), amb.Lmax);
    // wind felt by the sail: hauling adds to it, paying out takes from it
    const teso = lim(1 - (folga - 2) / 22, 0, 1), sx = Math.sin(k.a), sy = Math.cos(k.a), vel = Math.hypot(k.vx, k.vy), rumo = (k.vx * sx + k.vy * sy) / (vel || 1);
    let c = amb.u * (1 - k.vL / 290) * (0.3 + 0.7 * teso) + (k.hold ? 0.22 : 0);
    const re = vel > 80 && rumo < -0.1; if (re) c *= 0.3; // tail first: the air lets go of the sail
    k.carga += (Math.max(0, c) - k.carga) * Math.min(1, dt * (re ? 26 : 11));
    k.estol = lim(k.estol + (k.carga < 0.3 ? (re ? 2.4 : 1.3) : k.hold ? -3.2 : -1.1) * dt, 0, 1);
    // forces
    const emp = 640 * k.vel * Math.min(1.6, k.carga) * (1 - 0.8 * k.estol), rvx = k.vx - amb.wx, ao = rvx * sx + k.vy * sy, at = rvx * sy - k.vy * sx;
    let fx = sx * emp - (sx * ao * 2.5 + sy * at * 4.2), fy = sy * emp - (sy * ao * 2.5 - sx * at * 4.2) - GRAV;
    if (!k.hold) { const f = 150 * k.leve * amb.u * amb.u; fx += ux * f; fy += uy * f; }
    // edge of the wind window: the sail loses the wind, no wall
    const bx = Math.abs(k.x) - (amb.larg - 34); if (bx > 0) fx -= Math.sign(k.x) * (bx * 34 + Math.max(0, Math.sign(k.x) * k.vx) * 7);
    const by = k.y - (amb.teto - 30); if (by > 0) fy -= by * 34 + Math.max(0, k.vy) * 7;
    // line tension
    const vr = k.vx * ux + k.vy * uy - k.vL; k.T = folga < 0 ? Math.max(0, -folga * 900 + vr * 55) : 0;
    fx -= ux * k.T; fy -= uy * k.T;
    k.vx += fx * dt; k.vy += fy * dt; k.x += k.vx * dt; k.y += k.vy * dt;
    k.bateu = 0; if (k.y < CHAO + 26) { k.bateu = Math.max(0, -k.vy); k.y = CHAO + 26; k.vy = Math.abs(k.vy) * 0.28; k.vx *= 0.7; k.w += volta(-k.a) * 6; k.estol = Math.min(k.estol, 0.3); }
    // turning: the bridle turns the nose only while there is wind in the sail
    const tur = Math.sin(k.fase * 5.3) + Math.sin(k.fase * 8.7 + 1) * 0.7;
    let tq;
    if (k.hold) tq = lim(volta(k.q - k.a), -1.5, 1.5) * 135 * k.giro * (0.3 + 0.7 * Math.min(1.2, k.carga)) - k.w * 15 + tur * 2;
    else tq = volta(-k.a) * 24 * (1 - k.estol) - k.w * 5 + tur * 7;
    if (k.estol > 0) tq += k.estol * (volta(Math.atan2(k.vx, k.vy) - k.a) * Math.min(1, vel / 120) * 26 + tur * 16);
    k.w = lim(k.w + tq * dt, -12, 12); k.a += k.w * dt;
    // bank and belly of the sail, both springy
    k.vrol += ((lim(k.w * 0.17, -0.9, 0.9) + k.estol * tur * 0.35 - k.rol) * 190 - k.vrol * 11) * dt; k.rol += k.vrol * dt;
    k.vvela += ((lim(k.carga, 0, 1.5) - k.vela) * 330 - k.vvela * 9) * dt; k.vela += k.vvela * dt;
    d = Math.hypot(k.x - k.anc.x, k.y - k.anc.y);
    passoCorda(k.linha, dt, { seg: Math.max(k.L, d) / NL, grav: 190, arrasto: 3.2, wx: amb.wx * 0.8, voltas: 14 }, k.anc, k);
    rabiola(k, amb.wx, dt);
  }
  function rabiola(k, wx, dt) {
    const b = { x: k.x - Math.sin(k.a) * 28, y: k.y - Math.cos(k.a) * 28 };
    passoCorda(k.rab, dt, { seg: 7.5, grav: 210, arrasto: 4.5, wx: wx * 1.5 + Math.sin(k.fase * 7) * 26, wy: Math.sin(k.fase * 4.1) * 14, voltas: 6 }, b, null);
  }

  // ---- cut line: the piece from node i up goes with the kite, the rest snaps back to the hand
  function partir(k, x, y, i) {
    const L = k.linha, seg = Math.hypot(L.x[1] - L.x[0], L.y[1] - L.y[0]), pega = (de, ate) => {
      const n = Math.max(2, ate - de), c = corda(n, 0, 0, 0, 0);
      for (let j = 0; j <= n; j++) { const t = lim(de + j, 0, NL); c.x[j] = c.ox[j] = L.x[t]; c.y[j] = c.oy[j] = L.y[t]; } return c;
    };
    const cima = pega(i, NL), baixo = pega(0, i); cima.x[0] = cima.ox[0] = x; cima.y[0] = cima.oy[0] = y; baixo.x[baixo.n] = baixo.ox[baixo.n] = x; baixo.y[baixo.n] = baixo.oy[baixo.n] = y;
    const f = 0.4 + Math.min(1, k.T / 500);
    for (const [c, livre, outro] of [[cima, 0, cima.n], [baixo, baixo.n, 0]]) { // stored stretch becomes speed, biggest at the loose end
      const ux = c.x[outro] - c.x[livre], uy = c.y[outro] - c.y[livre], d = Math.hypot(ux, uy) || 1;
      for (let j = 0; j <= c.n; j++) { const t = 1 - Math.abs(j - livre) / c.n, v = 520 * f * t * t, l = Math.sin(j * 1.3) * 190 * f * t; c.ox[j] -= (ux / d * v - uy / d * l) * PASSO; c.oy[j] -= (uy / d * v + ux / d * l) * PASSO; }
    }
    return { cima, baixo, seg };
  }
  // loose kite: a falling sheet, slides edge on and brakes flat on
  function cair(v, wx, dt, chao) {
    v.ox = v.x; v.oy = v.y; v.oa = v.a; v.t += dt; v.fase += dt;
    if (v.caiu) { v.vx *= 1 - 4 * dt; v.x += v.vx * dt; v.a += volta(1.25 * v.lado - v.a) * Math.min(1, 7 * dt); }
    else {
      const sx = Math.sin(v.a), sy = Math.cos(v.a), rx = v.vx - wx * 0.75, no = rx * sx + v.vy * sy, ta = rx * sy - v.vy * sx;
      v.vx += -(sx * no * 3.4 + sy * ta * 0.9) * dt; v.vy += (-(sy * no * 3.4 - sx * ta * 0.9) - 150) * dt;
      v.w += (-v.a * 9 - v.w * (Math.abs(v.a) > 0.75 ? 1.6 : -0.7) + Math.sin(v.fase * 1.7) * 1.2) * dt; v.a += v.w * dt;
      v.x += v.vx * dt; v.y += v.vy * dt;
      if (v.y < chao) { v.y = chao; v.caiu = true; v.lado = Math.sign(v.a) || 1; v.bateu = -v.vy; v.vy = 0; }
    }
    v.rol = Math.sin(v.a * 1.6) * 0.8; v.vela = 0.35 + Math.abs(v.w) * 0.15;
    rabiola(v, wx, dt);
    if (v.linha) passoCorda(v.linha, dt, { seg: v.seg, grav: 170, arrasto: 2.4, wx: wx * 0.7, voltas: 10, chao: chao - 8 }, null, v);
  }
  // where two lines cross: point, node index on each, sine of the angle
  function cruzamento(A, B) {
    const p = A.linha, q = B.linha;
    for (let i = NL - 1; i > 1; i--) {
      const ax = p.x[i], ay = p.y[i], rx = p.x[i + 1] - ax, ry = p.y[i + 1] - ay;
      for (let j = NL - 1; j > 1; j--) {
        const cx = q.x[j], cy = q.y[j], sx = q.x[j + 1] - cx, sy = q.y[j + 1] - cy, den = rx * sy - ry * sx; if (Math.abs(den) < 1e-9) continue;
        const t = ((cx - ax) * sy - (cy - ay) * sx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        return { x: ax + rx * t, y: ay + ry * t, i, j, seno: Math.abs(den) / (Math.hypot(rx, ry) * Math.hypot(sx, sy) || 1) };
      }
    }
    return null;
  }
  // how fast this line runs over the other one: spool plus the sweep of the line at that point
  function corre(k, i) { const c = k.linha; return Math.abs(k.vL) + Math.hypot(c.x[i] - c.ox[i], c.y[i] - c.oy[i]) / PASSO * 1.15; }
  const api = { PASSO, NL, NR, LMIN, GRAV, CHAO, lim, volta, corda, passoCorda, pipa, mover, rabiola, partir, cair, cruzamento, corre };
  g.Fisica = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
