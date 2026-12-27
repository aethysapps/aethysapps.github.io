// The computer: lists plausible flicks, plays each one in the real physics and keeps the best. Generator, so the page can spread it over frames.
const IA = (() => {
  'use strict';
  const R = typeof Regras !== 'undefined' ? Regras : require('./regras.js');
  const { RB, RD, LARG, COMP, N, lim } = R;
  // sigma: hand error (rad), forca: strength error, sims: how many ideas are tried, ver: how many touches ahead it cares about
  const NIVEIS = [
    { sigma: 0.052, forca: 0.15, sims: 18, robusto: 0, pos: 0.3, gol: 4.6, ef: false, cav: false, limiar: [0.25, 0.14, 0.03] },
    { sigma: 0.031, forca: 0.10, sims: 34, robusto: 0, pos: 0.6, gol: 3, ef: false, cav: true, limiar: [0.34, 0.2, 0.04] },
    { sigma: 0.026, forca: 0.065, sims: 90, robusto: 2, pos: 1, gol: 1.4, ef: true, cav: true, limiar: [0.5, 0.34, 0.08] },
    { sigma: 0.0095, forca: 0.025, sims: 170, robusto: 4, pos: 1.25, gol: 0.4, ef: true, cav: true, limiar: [0.6, 0.42, 0.06] },
  ];
  const ANG = Math.atan2;
  function livre(S, x0, y0, x1, y1, rr, pula, soRival = -1) { // is the lane x0,y0 -> x1,y1 free of buttons?
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let i = 1; i < S.d.length; i++) { if (i === pula) continue; const o = S.d[i]; if (soRival >= 0 && o.t !== soRival) continue; const k = lim(((o.x - x0) * dx + (o.y - y0) * dy) / l2, 0, 1), a = o.x - x0 - dx * k, b = o.y - y0 - dy * k, m = o.r + rr; if (a * a + b * b < m * m) return false; }
    for (const g of S.gk) for (let i = 0; i <= 6; i++) { const x = x0 + dx * i / 6, y = y0 + dy * i / 6; if (Math.abs(x - g.x) < R.GW + rr && Math.abs(y - g.y) < R.GH + rr) return false; }
    return true;
  }
  /** distance the ball runs with initial speed v, and its inverse */
  function alcance(S, v) { const { a, k } = R.BOLAS[S.bola]; return v / k - a / (k * k) * Math.log(1 + k * v / a); }
  function velPara(S, d) { let a = 0, b = 420; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (alcance(S, m) < d) a = m; else b = m; } return b; }
  /** flick of button i that sends the ball along (ux,uy) with speed vb; null when impossible */
  function mirar(S, i, ux, uy, vb, cav) {
    const b = S.d[0], o = S.d[i], gx = b.x - ux * (RB + RD), gy = b.y - uy * (RB + RD); let dx = gx - o.x, dy = gy - o.y; const m = Math.hypot(dx, dy);
    if (m < 0.3) { dx = ux; dy = uy; } else { dx /= m; dy /= m; }
    const c = dx * ux + dy * uy; if (c < 0.42) return null;
    if (!livre(S, o.x, o.y, gx, gy, RB - 0.2, i)) return null;
    const vc = vb / c * 1.2 / 1.62 * (cav ? 1.4 : 1), v0 = Math.sqrt(vc * vc + 2 * R.AT_BOTAO * m); if (v0 > R.VMAX * 1.25) return null;
    return { i, ang: ANG(dy, dx), f: lim(Math.pow(v0 / R.VMAX, 1 / 0.75), 0.03, 1), ef: 0, cav: !!cav, corte: c };
  }
  /** how good is it for team t to have the ball where it is now: 0..1.2 */
  function potencial(S, t) {
    const b = S.d[0], gy = R.golDe(t), g = S.gk[1 - t]; let vis = 0, chega = 0; const D = Math.abs(b.y - gy);
    for (let k = 0; k < 7; k++) {
      const gx = R.G0 + 3 + k * (R.G1 - R.G0 - 6) / 6, l = Math.hypot(gx - b.x, gy - b.y) || 1, ux = (gx - b.x) / l, uy = (gy - b.y) / l;
      const kg = (g.y - b.y) / ((gy - b.y) || 1), xg = b.x + (gx - b.x) * kg; if (kg > 0 && kg < 1 && Math.abs(xg - g.x) < R.GW + RD) { vis += 0.12; continue; }
      if (!livre(S, b.x, b.y, b.x + ux * l * 0.9, b.y + uy * l * 0.9, RD, -1, -1)) continue; vis += 1;
      if (!chega) for (let i = 1 + t * N; i < 1 + t * N + N; i++) if (mirar(S, i, ux, uy, 170)) { chega = 1; break; }
    }
    const perto = lim(1 - (D - 14) / 115, 0, 1), ang = lim(1.25 - Math.abs(b.x - 50) / Math.max(20, D * 1.1), 0.15, 1);
    return perto * 0.42 + perto * perto * ang * (vis / 7) * (chega ? 0.8 : 0.35);
  }
  const nota = (S, t, A, r, nv) => { // value for t of the position after result r
    if (r.tipo === 'gol') return r.t === t ? 10 : -10;
    const meu = S.vez === t, p = potencial(S, S.vez);
    let v = meu ? 0.5 + p * 2.2 * (0.55 + 0.15 * S.toques) : -0.5 - p * 1.7 * nv.pos;
    if (r.tipo === 'falta') v += r.t === t ? 0.2 : -0.45; if (r.tipo === 'penalti') v += r.t === t ? 3 : -4; if (r.tipo === 'naovale') v -= 0.4; if (r.tipo === 'escanteio') v += r.t === t ? 0.2 : -0.2;
    if (r.tipo === 'semBola') v -= 0.35; return v;
  };
  function testar(S, j, fino) { const Z = R.copiar(S); Z.dt = fino ? R.DT : R.DT * 2; R.aplicar(Z, j); R.rolar(Z); return Z; }
  function tremer(j, sa, sf, rnd) { return { ...j, ang: j.ang + R.gauss(rnd) * sa, f: lim(j.f * (1 + R.gauss(rnd) * sf), 0.02, 1) }; }
  function chutes(S, t, nv) {
    const b = S.d[0], gy = R.golDe(t), v = []; const D = Math.abs(gy - b.y); if (D > 100) return v;
    for (let i = 1 + t * N; i < 1 + t * N + N; i++) for (let k = 0; k < 9; k++) {
      const gx = R.G0 + 2.3 + k * (R.G1 - R.G0 - 4.6) / 8, l = Math.hypot(gx - b.x, gy - b.y) || 1, ux = (gx - b.x) / l, uy = (gy - b.y) / l;
      for (const vb of [lim(velPara(S, l + 18), 110, 300), 285]) { const j = mirar(S, i, ux, uy, vb); if (j) { j.pri = j.corte + (livre(S, b.x, b.y, b.x + ux * l * 0.93, b.y + uy * l * 0.93, RD, i) ? 1.5 : 0) + (vb > 200 ? 0.2 : 0); v.push(j); } }
      if (nv.cav) for (const vb of [85, 118]) { const j = mirar(S, i, ux, uy, vb, true); if (j) { j.pri = j.corte + (livre(S, b.x, b.y, gx, gy, RD, i) ? -1 : 0.6); v.push(j); } }
    }
    return v.sort((a, c) => c.pri - a.pri);
  }
  function passes(S, t, nv, rnd) {
    const b = S.d[0], v = [], alvos = [], f = R.frente(t), gy = R.golDe(t);
    for (let i = 1 + t * N; i < 1 + t * N + N; i++) { const o = S.d[i]; alvos.push([o.x, o.y + f * 9, 0.5], [o.x + (o.x < 50 ? 8 : -8), o.y + f * 6, 0.3]); }
    for (let k = -4; k <= 4; k++) for (const l of [16, 30, 48]) alvos.push([b.x + Math.sin(k * 0.3) * l, b.y + f * Math.cos(k * 0.3) * l, 0.2]);
    alvos.push([50, gy - f * 30, 0.6], [38, gy - f * 34, 0.5], [62, gy - f * 34, 0.5]);
    for (const [x, y, p] of alvos) {
      if (x < 5 || x > LARG - 5 || y < 5 || y > COMP - 5) continue; const l = Math.hypot(x - b.x, y - b.y); if (l < 6) continue; const ux = (x - b.x) / l, uy = (y - b.y) / l, vb = velPara(S, l), ok = livre(S, b.x, b.y, x, y, RD, -1, 1 - t);
      for (let i = 1 + t * N; i < 1 + t * N + N; i++) { const j = mirar(S, i, ux, uy, vb); if (j) { j.pri = j.corte + (ok ? 1 : 0) + p + lim((y - b.y) * f / 60, -0.6, 0.8) * nv.pos + rnd() * 0.3; v.push(j); } if (nv.cav && !ok && l > 20) { const c = mirar(S, i, ux, uy, vb * 0.95, true); if (c) { c.pri = c.corte + p + 0.2 + lim((y - b.y) * f / 60, -0.6, 0.8) + rnd() * 0.3; v.push(c); } } }
    }
    return v.sort((a, c) => c.pri - a.pri);
  }
  /** real chance of a goal from here for the side in possession: plays its best shots against a well placed keeper */
  function sonda(S, nv, k, rnd) {
    const t = S.vez, Z = R.copiar(S); if (S.avisar) { if (!R.podeAvisar(S)) return 0; Z.aviso = true; const g = goleiro(Z, 1 - t, 2, () => 0.5); R.porGoleiro(Z, 1 - t, g.x, g.y); }
    let m = 0; for (const j of chutes(Z, t, nv).slice(0, k)) { let g = 0; if (testar(Z, j).L.gol !== t) continue; g = 1; for (let i = 0; i < 2; i++) { const W = testar(Z, tremer(j, Math.max(nv.sigma, 0.012), nv.forca, rnd)); if (W.L.gol === t && !W.L.falta) g++; } if (g > m) m = g; if (m === 3) break; } return m / 3;
  }
  /** where the keeper of team t should stand against the ball: covers the middle of the open angle */
  function goleiro(S, t, nivel, rnd = Math.random) {
    const nv = NIVEIS[nivel], b = S.d[0], gy = t === 0 ? COMP : 0, sai = [3, 4.4, 5.6, 6.8][nivel], y = t === 0 ? COMP - sai : sai;
    const l0 = Math.hypot(R.G0 - b.x, gy - b.y), l1 = Math.hypot(R.G1 - b.x, gy - b.y), xb = R.G0 + (R.G1 - R.G0) * l0 / (l0 + l1), k = (y - b.y) / ((gy - b.y) || 1);
    let x = b.x + (xb - b.x) * lim(k, 0, 1);
    if (nivel >= 2) { // covers the widest lane left open by the defenders
      let m = 0, s = 0; for (let i = 0; i < 13; i++) { const gx = R.G0 + 2 + i * (R.G1 - R.G0 - 4) / 12; if (livre(S, b.x, b.y, gx, gy, RD * 0.8, -1)) { s += b.x + (gx - b.x) * lim(k, 0, 1); m++; } } if (m > 2) x = x * 0.45 + s / m * 0.55;
    }
    return { x: x + R.gauss(rnd) * nv.gol, y };
  }
  /** keeper for the strong levels: tries a few spots against the shots that are really there */
  function* goleiroBom(S, t, nivel, rnd = Math.random) {
    const base = goleiro(S, t, nivel, rnd); if (nivel < 2) return base;
    const Z = R.copiar(S); Z.aviso = true; const nv = NIVEIS[nivel], c = goleiro(S, t, 2, () => 0.5); let m = 1e9, q = base;
    for (const dx of nivel === 3 ? [0, -2.5, 2.5, -5, 5] : [0, -3, 3]) for (const y of nivel === 3 ? [3.4, 7] : [5]) {
      R.porGoleiro(Z, t, c.x + dx, t === 0 ? COMP - y : y); let n = Math.abs(dx) * 0.05; for (const j of chutes(Z, 1 - t, { cav: false }).slice(0, 10)) { if (testar(Z, j).L.gol === 1 - t) n += 1; } yield;
      if (n < m) { m = n; q = { x: c.x + dx + R.gauss(rnd) * nv.gol, y: t === 0 ? COMP - y : y }; }
    }
    return q;
  }
  const ate = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
  /** yields while thinking; returns {i, ang, f, ef, cav} or {avisar: true} */
  function* pensar(S, nivel, rnd = Math.random) {
    const nv = NIVEIS[nivel], t = S.vez; let cont = 0; const D = Math.abs(S.d[0].y - R.golDe(t)), chutando = S.aviso || !S.avisar;
    const afinar = function* (j0, medir, voltas) { let m = j0, n = medir(j0); for (let k = 0; k < voltas; k++) { const c = tremer(m, 0.03, 0.12, rnd); if (nv.ef && k % 2) c.ef = lim(c.ef + (rnd() - 0.5) * 1.2, -1, 1); const q = medir(c); if (q > n) { n = q; m = c; } yield; } return [m, n]; };
    // shot?
    let chute = null, pg = 0;
    if ((chutando || R.podeAvisar(S)) && D < 95) {
      const Z = R.copiar(S); if (!S.aviso && S.avisar) { Z.aviso = true; const g = goleiro(Z, 1 - t, 2, () => 0.5); R.porGoleiro(Z, 1 - t, g.x, g.y); }
      const medir = (j) => { const W = testar(Z, j); if (W.L.gol === t && !(W.L.falta)) return 1; if (W.L.falta || W.L.gol >= 0) return -1; const b = W.L.fora; return b && b.l === 'fundo' ? 0.3 - Math.abs(b.x - 50) / 200 : 0; };
      const lista = chutes(Z, t, nv).slice(0, Math.ceil(nv.sims * 0.6)), bons = [];
      for (const j of lista) { const n = medir(j); if (n > 0) bons.push([n, j]); if (++cont % 2 === 0) yield; if (bons.length > 9 && n === 1) break; }
      bons.sort((a, b) => b[0] - a[0]);
      if (nv.robusto && bons.length && bons[0][0] < 1) for (const c of bons.slice(0, 2)) { const [m, n] = yield* afinar(c[1], medir, 8 + nivel * 4); c[0] = n; c[1] = m; }
      const ns = 3 + nv.robusto * 2;
      for (const [n, j] of bons.slice(0, 2 + nv.robusto * 2)) { if (n < 1) continue; let g = 1; for (let k = 0; k < ns; k++) { if (medir(tremer(j, nv.sigma, nv.forca, rnd)) === 1) g++; if (++cont % 2 === 0) yield; } const p = g / (ns + 1); if (p > pg || !chute) { pg = Math.max(p, pg); chute = j; } }
      if (!chute && bons.length) chute = bons[0][1];
      if (S.aviso) return tremer(chute || lista[0] || desespero(S, t, rnd), nv.sigma, nv.forca, rnd);
      if (chute && pg >= nv.limiar[3 - S.toques]) return S.avisar ? { avisar: true, pg } : tremer(chute, nv.sigma, nv.forca, rnd);
    } else if (S.aviso) return tremer(desespero(S, t, rnd), nv.sigma, nv.forca, rnd);
    // build-up
    const medir = (j) => { const W = testar(S, j), r = R.resolver(W); return nota(W, t, S, r, nv); };
    const lista = passes(S, t, nv, rnd), usados = []; let melhor = null, mv = -99;
    for (const j of lista) { if (usados.length >= nv.sims * 0.6) break; if (usados.some((u) => u.i === j.i && Math.abs(u.ang - j.ang) < 0.02 && Math.abs(u.f - j.f) < 0.05 && u.cav === j.cav)) continue; usados.push(j); j.n = medir(j); if (j.n > mv) { mv = j.n; melhor = j; } if (++cont % 2 === 0) yield; }
    if (nv.robusto && usados.length) {
      usados.sort((a, b) => b.n - a.n); mv = -99;
      for (const j of usados.slice(0, 5 + nivel * 2)) {
        const W = testar(S, j), rr = R.resolver(W); yield; let s = j.n; const extra = rr.tipo === 'gol' ? 0 : sonda(W, nv, nivel === 3 ? 12 : 4, rnd) * (W.vez === t ? 2.2 : -1.6) * nv.pos; yield; for (let k = 0; k < nv.robusto; k++) { s += medir(tremer(j, nv.sigma, nv.forca, rnd)); if (++cont % 2 === 0) yield; } s = s / (nv.robusto + 1) + extra; if (s > mv) { mv = s; melhor = j; } }
      if (nivel === 3) { const [m, n] = yield* afinar(melhor, medir, 12); if (n > melhor.n + 0.3) melhor = m; }
    }
    // near its own goal even a beginner avoids what could end in its own net
    if (melhor && D > COMP - 48) for (const j of [melhor, ...usados.sort((x, y) => y.n - x.n)].slice(0, 6)) { let risco = false; for (let k = 0; k < 5 && !risco; k++) { if (testar(S, tremer(j, nv.sigma * 1.3, nv.forca, rnd)).L.gol === 1 - t) risco = true; yield; } if (!risco) { melhor = j; break; } }
    return tremer(melhor || desespero(S, t, rnd), nv.sigma, nv.forca, rnd);
  }
  /** no clean way to the ball: nearest button goes for it, or runs into open space */
  function desespero(S, t, rnd) {
    const b = S.d[0]; let q = null, m = 1e9;
    for (let i = 1 + t * N; i < 1 + t * N + N; i++) { const o = S.d[i], d = Math.hypot(o.x - b.x, o.y - b.y), l = livre(S, o.x, o.y, b.x, b.y, RB - 0.4, i, 1 - t), v = d + (l ? 0 : 90) + ((b.y - o.y) * R.frente(t) < 0 ? 25 : 0); if (v < m) { m = v; q = i; } }
    const o = S.d[q], d = Math.hypot(o.x - b.x, o.y - b.y), v0 = Math.sqrt(2 * R.AT_BOTAO * Math.max(4, d - 3)); return { i: q, ang: ANG(b.y - o.y, b.x - o.x), f: lim(Math.pow(v0 / R.VMAX, 1 / 0.75), 0.05, 1), ef: 0, cav: false };
  }
  const jogar = (S, nivel, rnd) => ate(pensar(S, nivel, rnd));
  return { NIVEIS, pensar, jogar, ate, goleiro, goleiroBom, livre, tremer, chutes, testar };
})();
if (typeof module !== 'undefined') module.exports = IA;
