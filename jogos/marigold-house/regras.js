// Pure rules of a room, no DOM: footprints, collisions, magnets, surfaces, inventory, wishes and the cat's path. Runs in Node for the tests.
// Metres. Room: x from -w/2 to w/2, z from -d/2 (back wall) to d/2 (open front), y up. Rotation r in radians.
const Regras = (() => {
  'use strict';
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, SOL = [-0.72, 0.62, 0.31];
  let OBJ = {}, MOD = {}; const usar = (o, m) => { OBJ = o; MOD = m; const q = m.quadro; if (q && !m.quadro_l) m.quadro_l = { ...q, a: [q.a[1], q.a[0], q.a[2]], b: [q.b[1], q.b[0], q.b[2]], gira: Math.PI / 2 }; }; // quadro_l: the same frame lying on its side
  const def = (it) => OBJ[it.id];
  /** footprint of a thing where it stands: centre, half sizes, height interval */
  function caixa(it) {
    const o = def(it), m = MOD[o.modelo || it.id], c = Math.cos(it.r || 0), s = Math.sin(it.r || 0); let hx, hz, cx = 0, cz = 0;
    if (o.pe) [hx, hz] = o.pe; else { hx = (m.b[0] - m.a[0]) / 2 * 0.97; hz = (m.b[2] - m.a[2]) / 2 * 0.97; cx = (m.a[0] + m.b[0]) / 2; cz = (m.a[2] + m.b[2]) / 2; }
    return { x: it.x + cx * c + cz * s, z: it.z - cx * s + cz * c, hx, hz, r: it.r || 0, y0: it.y || 0, y1: (it.y || 0) + (o.alt || m.b[1]) };
  }
  const eixos = (r) => [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]];
  /** two boxes: shortest push that takes A out of B, or null */
  function toca(A, B, folga = 0) {
    if (A.y1 <= B.y0 + 0.012 || B.y1 <= A.y0 + 0.012) return null; const a = eixos(A.r), b = eixos(B.r), dx = A.x - B.x, dz = A.z - B.z; let melhor = 1e9, v = null;
    for (const [ex, ez] of [...a, ...b]) { const p = dx * ex + dz * ez, ra = A.hx * Math.abs(a[0][0] * ex + a[0][1] * ez) + A.hz * Math.abs(a[1][0] * ex + a[1][1] * ez), rb = B.hx * Math.abs(b[0][0] * ex + b[0][1] * ez) + B.hz * Math.abs(b[1][0] * ex + b[1][1] * ez), f = ra + rb + folga - Math.abs(p); if (f <= 0.0005) return null; if (f < melhor) { melhor = f; const s = p < 0 ? -1 : 1; v = [ex * f * s, ez * f * s]; } }
    return v;
  }
  function conter(it, sala) { const b = caixa(it), [a0, a1] = eixos(b.r), ex = b.hx * Math.abs(a0[0]) + b.hz * Math.abs(a1[0]), ez = b.hx * Math.abs(a0[1]) + b.hz * Math.abs(a1[1]), m = 0.02; it.x += lim(b.x, -sala.w / 2 + ex + m, sala.w / 2 - ex - m) - b.x; it.z += lim(b.z, -sala.d / 2 + ez + m, sala.d / 2 - ez - m) - b.z; return it; }
  const solido = (o) => o.tipo === 'chao';
  const filhoDe = (it, uid, itens) => { for (let p = it.pai, n = 0; p && n < 9; n++) { if (p === uid) return true; p = itens.find((q) => q.uid === p)?.pai; } return false; };
  const obstaculos = (it, itens) => itens.filter((q) => q !== it && q.uid !== it.uid && !q.fora && solido(def(q)) && q.uid !== it.pai && !filhoDe(q, it.uid, itens));
  const bate = (it, itens) => { const a = caixa(it); return obstaculos(it, itens).find((q) => toca(a, caixa(q))) || null; };
  /** pushes the thing out of everything; false when it does not fit there */
  function acomodar(it, itens, sala) {
    const obs = obstaculos(it, itens).map(caixa); for (let n = 0; n < 14; n++) { conter(it, sala); let mexeu = false; for (const b of obs) { const v = toca(caixa(it), b); if (v) { it.x += v[0] * 1.02; it.z += v[1] * 1.02; mexeu = true; } } if (!mexeu) return true; }
    conter(it, sala); return !bate(it, itens);
  }
  /** slides towards (x, z) in short steps: never through anything. Returns what it bumped into */
  function mover(it, x, z, itens, sala) {
    const n = Math.min(60, Math.max(1, Math.ceil(Math.hypot(x - it.x, z - it.z) / 0.05))), x0 = it.x, z0 = it.z; let bateu = null;
    for (let i = 1; i <= n; i++) { const px = it.x, pz = it.z; it.x = x0 + (x - x0) * i / n; it.z = z0 + (z - z0) * i / n; const b = bate(it, itens); if (b) bateu = b; if (!acomodar(it, itens, sala)) { it.x = px; it.z = pz; } } return bateu;
  }
  /** flat tops where small things can stand: [{uid, y, x, z, hx, hz, r}] */
  function tampos(itens, menos) { const v = []; for (const q of itens) { if (q === menos || q.uid === menos?.uid || q.fora || (menos && filhoDe(q, menos.uid, itens))) continue; for (const [y, x0, x1, z0, z1] of def(q).topo || []) { const c = Math.cos(q.r || 0), s = Math.sin(q.r || 0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; v.push({ uid: q.uid, y: (q.y || 0) + y, x: q.x + cx * c + cz * s, z: q.z - cx * s + cz * c, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, r: q.r || 0 }); } } return v; }
  const noTampo = (t, x, z, f = 0) => { const dx = x - t.x, dz = z - t.z, [a, b] = eixos(t.r); return Math.abs(dx * a[0] + dz * a[1]) <= t.hx + f && Math.abs(dx * b[0] + dz * b[1]) <= t.hz + f; };
  function prender(t, it) { const b = caixa(it), dx = it.x - t.x, dz = it.z - t.z, [a, e] = eixos(t.r), r = Math.min(b.hx, b.hz) * 0.75, u = lim(dx * a[0] + dz * a[1], -Math.max(0, t.hx - r), Math.max(0, t.hx - r)), w = lim(dx * e[0] + dz * e[1], -Math.max(0, t.hz - r), Math.max(0, t.hz - r)); it.x = t.x + u * a[0] + w * e[0]; it.z = t.z + u * a[1] + w * e[1]; }
  /** small thing over (x, z) at a chosen top (or the floor): settles there without overlapping its neighbours */
  function apoiar(it, tampo, x, z, itens, sala) {
    it.x = x; it.z = z; it.jan = null; it.pai = tampo ? tampo.uid : null; it.y = tampo ? tampo.y : 0; if (!tampo) return acomodar(it, itens, sala);
    const viz = itens.filter((q) => q !== it && !q.fora && q.pai === it.pai && Math.abs((q.y || 0) - it.y) < 0.05).map(caixa); for (let n = 0; n < 10; n++) { prender(tampo, it); let m = false; for (const b of viz) { const v = toca(caixa(it), b); if (v) { it.x += v[0] * 1.02; it.z += v[1] * 1.02; m = true; } } if (!m) return true; } prender(tampo, it); const a = caixa(it); return !viz.some((b) => toca(a, b));
  }
  /** magnets: a chair turns to the table and tucks in; furniture near a wall squares up against it */
  function ima(it, itens, sala) {
    const o = def(it), t0 = { x: it.x, z: it.z, r: it.r || 0 }, volta = () => { Object.assign(it, t0); return null; };
    if (o.ima) { let m = null, dm = 9; for (const q of itens) if (q.id === o.ima && !q.fora) { const d = Math.hypot(it.x - q.x, it.z - q.z); if (d < dm) { dm = d; m = q; } } if (m && dm < o.dist + 0.45) { const a = Math.atan2(it.x - m.x, it.z - m.z); it.x = m.x + Math.sin(a) * o.dist; it.z = m.z + Math.cos(a) * o.dist; it.r = a + Math.PI; const b = caixa(it); conter(it, sala); if (!obstaculos(it, itens).some((q) => q !== m && toca(caixa(it), caixa(q))) && Math.hypot(b.x - caixa(it).x, b.z - caixa(it).z) < 0.08) return m.uid; volta(); } }
    if (o.apoia || it.pai) return null;
    const b = caixa(it), par = [[b.z + sala.d / 2, 0, 'z', -1], [b.x + sala.w / 2, Math.PI / 2, 'x', -1], [sala.w / 2 - b.x, -Math.PI / 2, 'x', 1]].sort((p, q) => p[0] - q[0])[0]; if (o.solto || par[0] > b.hz + 0.22) return null;
    it.r = par[1]; it[par[2]] += par[3] * 0.4; if (acomodar(it, itens, sala) && Math.hypot(it.x - t0.x, it.z - t0.z) < 0.5) return 'parede'; return volta();
  }
  /** a free place, starting from the suggested one. Always answers; ok says whether it is really free */
  function lugarLivre(it, itens, sala, [x, z, r, sobre]) {
    it.r = r || 0; it.jan = null; const o = def(it); if (o.apoia && sobre) { const e = encaixes(it, itens, sala).filter((e) => (sobre === 'jan' ? e.jan : e.pai && itens.find((i) => i.uid === e.pai).id === sobre)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (e) { encaixar(it, e); return true; } } if (o.apoia) { const ts = tampos(itens, it), t = sobre && ts.find((q) => itens.find((i) => i.uid === q.uid).id === sobre && noTampo(q, x, z, 0.3)) || (sobre && ts.find((q) => itens.find((i) => i.uid === q.uid).id === sobre)); if (t && apoiar(it, t, x, z, itens, sala)) return true; if (sobre) for (const q of ts) for (let i = 0; i < 9; i++) if (apoiar(it, q, q.x + ((i % 3) - 1) * q.hx * 0.6, q.z + ((i / 3 | 0) - 1) * q.hz * 0.6, itens, sala)) return true; }
    it.pai = null; it.y = 0; for (let k = 0; k < 240; k++) { const a = k * 2.39996, q = 0.1 * Math.sqrt(k); it.x = x + Math.cos(a) * q * 1.5; it.z = z + Math.sin(a) * q * 1.5; conter(it, sala); if (!bate(it, itens)) return true; }
    for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) for (const g of [0, Math.PI / 2]) { it.r = g; it.x = -sala.w / 2 + sala.w * i / 25; it.z = -sala.d / 2 + sala.d * j / 25; conter(it, sala); if (!bate(it, itens)) return true; } it.x = x; it.z = z; it.r = r || 0; conter(it, sala); return false;
  }

  // ---- places where a small thing clicks in: burner, bedside table, shelf, sofa corner, window sill
  function encaixes(it, itens, sala) {
    const v = []; for (const q of itens) { if (q === it || q.uid === it.uid || q.fora || filhoDe(q, it.uid, itens)) continue; const c = Math.cos(q.r || 0), s = Math.sin(q.r || 0); for (const [quem, P] of def(q).enc || []) if (quem.includes(it.id)) for (const [x, y, z, r] of P) v.push({ x: q.x + x * c + z * s, y: (q.y || 0) + y, z: q.z - x * s + z * c, r: (q.r || 0) + (r || 0), pai: q.uid, jan: null }); }
    if (typeof PEITORIL !== 'undefined' ? PEITORIL.includes(it.id) : encaixes.peitoril?.includes(it.id)) for (const j of sala.janelas || []) for (const k of j.w > 1.5 ? [-0.32, 0, 0.32] : [-0.24, 0.24]) { const p = j.p + k * j.w * (j.lado === 'esq' ? -1 : 1); v.push(j.lado === 'fundo' ? { x: p, y: j.y + 0.003, z: -sala.d / 2 + 0.1, r: 0, pai: null, jan: 'fundo' } : { x: -sala.w / 2 + 0.1, y: j.y + 0.003, z: p, r: Math.PI / 2, pai: null, jan: 'esq' }); }
    return v.filter((e) => { const a = caixa({ ...it, ...e }); return !itens.some((q) => q !== it && q.uid !== it.uid && !q.fora && def(q).tipo !== 'parede' && q.uid !== e.pai && !filhoDe(q, it.uid, itens) && toca(a, caixa(q), -0.02)); });
  }
  // ---- walls. Two of them are played: the back and the left one. The right one is only for the picture of the whole house.
  /** on which wall a thing hangs or stands */
  const lado = (it, sala) => it.jan || (def(it).tipo !== 'parede' ? null : Math.abs(it.x + sala.w / 2) < 0.1 && Math.abs(Math.sin(it.r || 0)) > 0.7 ? 'esq' : 'fundo');
  /** can the eye at (x, z), in room metres, still see that wall well enough to work on it? */
  function vista(qual, sala, x, z) { if (qual === 'dir') return false; if (!qual) return true; const d = qual === 'esq' ? x + sala.w / 2 : z + sala.d / 2, l = qual === 'esq' ? z : x; return d / Math.hypot(d, l) > 0.16; }
  /** free places for a picture on the two walls: clear of windows, of what hangs there and of tall furniture. The place where it hangs now is always one of them */
  function pregos(it, itens, sala, todos) {
    const m = MOD[def(it).modelo || it.id], hw = m.b[0] + 0.04, hh = m.b[1] + 0.03, v = [{ x: it.x, y: it.y, z: it.z, r: it.r || 0, lado: lado(it, sala), aqui: 1 }];
    for (const l of ['fundo', 'esq']) {
      const folga = sala.cortina ? 0.17 : 0.06, esq = l === 'esq', L = (esq ? sala.d : sala.w) / 2, ruim = sala.janelas.filter((j) => j.lado === l).map((j) => [j.p - j.w / 2 - folga, j.p + j.w / 2 + folga, j.y - 0.12, j.y + j.h + 0.2]);
      for (const q of itens) { if (q === it || q.uid === it.uid || q.fora) continue; const o = def(q), k = MOD[o.modelo || q.id]; if (o.tipo === 'parede') { if (lado(q, sala) === l) { const c = esq ? q.z : q.x; ruim.push([c - Math.max(-k.a[0], k.b[0]) - 0.02, c + Math.max(-k.a[0], k.b[0]) + 0.02, q.y + k.a[1], q.y + k.b[1]]); } continue; }
        const b = caixa(q), [a0, a1] = eixos(b.r), ex = b.hx * Math.abs(a0[0]) + b.hz * Math.abs(a1[0]), ez = b.hx * Math.abs(a0[1]) + b.hz * Math.abs(a1[1]), c = esq ? b.z : b.x, e = esq ? ez : ex, longe = esq ? b.x - ex + sala.w / 2 : b.z - ez + sala.d / 2; if (longe < 0.3) ruim.push([c - e, c + e, 0, (q.y || 0) + k.b[1]]); }
      for (const y of [1.76, 1.64, 1.88, 1.52, 2.0, 1.4, 2.12, 1.28, 2.2]) for (let u = -L + hw + 0.1; u <= L - hw - 0.06; u += 0.07) { if (y + hh > sala.h - 0.1 || ruim.some(([a, b, c, d]) => u + hw > a && u - hw < b && y + hh > c && y - hh < d)) continue; const e = esq ? { x: -sala.w / 2 + 0.01, y, z: u, r: Math.PI / 2, lado: l } : { x: u, y, z: -sala.d / 2 + 0.01, r: 0, lado: l }; if (!todos && v.some((p) => p.lado === l && Math.abs((esq ? p.z - u : p.x - u)) < hw * 2 - 0.04 && Math.abs(p.y - y) < hh * 2 - 0.02)) continue; v.push(e); }
    } return v;
  }
  const encaixar = (it, e) => Object.assign(it, { x: e.x, y: e.y, z: e.z, r: e.r, pai: e.pai, jan: e.jan });

  // ---- inventory: one record per physical thing, for ever. Storing only turns "fora" on. Nothing here can create a second one.
  const uid = (v) => { const n = {}; return v.map((q) => [`${q[0]}#${n[q[0]] = (n[q[0]] || 0) + 1}`, q]); };
  function sincronizar(sala, est, extras = []) {
    const quer = [...uid([...sala.fixos, ...extras]).map(([u, q]) => ['F' + u, q, 0]), ...uid(sala.coisas).map(([u, q]) => ['C' + u, q, 1])], tem = new Map(); for (const it of est.itens || []) if (it && !tem.has(it.uid)) tem.set(it.uid, it);
    est.itens = quer.map(([u, q, solta]) => { const v = tem.get(u); if (v && v.id === q[0] && isFinite(v.x + v.z + v.r + v.y)) return v; return { novo: q[0].startsWith('quadro_') && !solta ? 1 : undefined, uid: u, id: q[0], x: q[1], z: q[2], r: q[3] || 0, y: q[5] || 0, pai: null, fora: !!solta, on: !!OBJ[q[0]].luz && !solta }; });
    for (const it of est.itens) if (it.pai && !est.itens.some((q) => q.uid === it.pai && !q.fora)) { it.pai = null; it.y = 0; }
    // a picture that has just arrived goes to a free place of the walls that still leaves a choice for all of them
    for (const it of est.itens) { if (!it.novo) continue; delete it.novo; if (!extras.some((q) => q[0] === it.id)) continue; const telas = est.itens.filter((q) => OBJ[q.id].obra); let m = -1, onde = null; for (const p of pregos(it, est.itens, sala, 1)) { if (p.aqui) continue; Object.assign(it, { x: p.x, y: p.y, z: p.z, r: p.r }); const n = Math.min(...telas.map((q) => Math.min(3, pregos(q, est.itens, sala).length))) - Math.abs(p.y - 1.75) * 0.3; if (n > m) { m = n; onde = p; } } if (onde) Object.assign(it, { x: onde.x, y: onde.y, z: onde.z, r: onde.r }); } return est.itens;
  }
  const guardar = (it, itens) => { it.fora = true; it.pai = null; it.jan = null; it.y = 0; for (const q of itens) if (q.pai === it.uid) guardar(q, itens); };
  const guardados = (itens) => itens.filter((i) => i.fora);
  const sugestao = (it, sala) => { const [, n] = it.uid.slice(1).split('#'), q = sala.coisas.filter((c) => c[0] === it.id)[n - 1]; return q ? [q[1], q[2], q[3], q[4]] : [0, 0.3, 0]; };

  // ---- sun: where the light of a window lands on the floor
  function mancha(sala) { const j = sala.janelas.find((q) => q.lado === 'esq'); if (!j) return null; const p = (y, z) => [-sala.w / 2 - SOL[0] * y / SOL[1], z - SOL[2] * y / SOL[1]]; return [p(j.y, j.p - j.w / 2), p(j.y, j.p + j.w / 2), p(j.y + j.h, j.p + j.w / 2), p(j.y + j.h, j.p - j.w / 2)]; }
  const dentro = (P, x, z) => { let s = 0; for (let i = 0; i < 4; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % 4], k = (c - a) * (z - b) - (d - b) * (x - a); if (k > 0) s++; else s--; } return Math.abs(s) === 4; };
  const noSol = (it, sala) => { if (it.jan === 'esq') return true; const P = mancha(sala); if (!P || (it.y || 0) > 0.9) return false; const h = (it.y || 0) + 0.15, dx = SOL[0] * h / SOL[1], dz = SOL[2] * h / SOL[1], b = caixa(it); let n = 0; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(P, b.x + i * b.hx * 0.7 - dx, b.z + j * b.hz * 0.7 - dz)) n++; return n >= 2; };
  const DESEJOS = {
    mesa: (I) => { const m = I.find((i) => i.id === 'mesa'); return I.filter((i) => i.id === 'cadeira').map((c) => [c, !c.fora && Math.hypot(c.x - m.x, c.z - m.z) < OBJ.cadeira.dist + 0.14]); },
    ler: (I) => { const c = I.find((i) => i.id === 'cama'), s = Math.sin(c.r), k = Math.cos(c.r), x = c.x - s * 0.7, z = c.z - k * 0.7; return I.filter((i) => i.id === 'abajur' || i.id === 'livros').map((q) => [q, !q.fora && !!q.pai && Math.hypot(q.x - x, q.z - z) < 1.25]); },
    sol: (I, sala) => I.filter((i) => i.id === 'almofadas').map((q) => [q, !q.fora && noSol(q, sala)]),
    vasos: (I) => I.filter((i) => i.id === 'geranio' || i.id === 'geranio2').map((q) => [q, !q.fora && !!q.jan]),
    dois: (I, sala) => [...I.filter((i) => i.id === 'cacto').map((q) => [q, !q.fora && noSol(q, sala)]), ...I.filter((i) => i.id === 'poltrona').map((q) => { const e = I.find((i) => i.id === 'estante'); return [q, !q.fora && Math.hypot(q.x - e.x, q.z - e.z) < 1.35]; })],
  };
  /** [[item, satisfied]...] */
  const desejo = (sala, itens) => (sala.desejo ? DESEJOS[sala.desejo](itens, sala) : []);

  // ---- the cat's map
  const CEL = 0.12;
  function mapa(itens, sala, folga = 0.07) { const W = Math.round(sala.w / CEL), D = Math.round(sala.d / CEL), g = new Uint8Array(W * D), v = itens.filter((q) => !q.fora && solido(def(q)) && (q.y || 0) < 0.3).map(caixa); for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) * CEL - sala.w / 2, z = (j + 0.5) * CEL - sala.d / 2; g[j * W + i] = i < 1 || j < 1 || i > W - 2 || j > D - 2 || v.some((b) => { const [a, e] = eixos(b.r), dx = x - b.x, dz = z - b.z; return Math.abs(dx * a[0] + dz * a[1]) < b.hx + folga && Math.abs(dx * e[0] + dz * e[1]) < b.hz + folga; }) ? 1 : 0; } return { W, D, g, sala }; }
  const celula = (m, x, z) => [lim(Math.floor((x + m.sala.w / 2) / CEL), 0, m.W - 1), lim(Math.floor((z + m.sala.d / 2) / CEL), 0, m.D - 1)];
  const centro = (m, k) => [(k % m.W + 0.5) * CEL - m.sala.w / 2, ((k / m.W | 0) + 0.5) * CEL - m.sala.d / 2];
  function perto(m, x, z) { let b = -1, d = 1e9; for (let k = 0; k < m.g.length; k++) if (!m.g[k]) { const [a, c] = centro(m, k), q = (a - x) ** 2 + (c - z) ** 2; if (q < d) { d = q; b = k; } } return b; }
  /** walkable way between two points, or null */
  function caminho(m, x0, z0, x1, z1) {
    const a = perto(m, x0, z0), b = perto(m, x1, z1); if (a < 0 || b < 0) return null; const n = m.g.length, de = new Int32Array(n).fill(-1), c = new Float32Array(n).fill(1e9), vis = new Uint8Array(n), fila = [a]; c[a] = 0; const [bx, bz] = centro(m, b), h = (k) => { const [x, z] = centro(m, k); return Math.hypot(x - bx, z - bz); };
    while (fila.length) { let mi = 0; for (let i = 1; i < fila.length; i++) if (c[fila[i]] + h(fila[i]) < c[fila[mi]] + h(fila[mi])) mi = i; const k = fila.splice(mi, 1)[0]; if (k === b) break; if (vis[k]) continue; vis[k] = 1; const i = k % m.W, j = (k / m.W) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= m.W || y >= m.D) continue; const q = y * m.W + x; if (m.g[q] || vis[q] || (di && dj && (m.g[j * m.W + x] || m.g[y * m.W + i]))) continue; const cc = c[k] + CEL * (di && dj ? 1.414 : 1); if (cc < c[q]) { c[q] = cc; de[q] = k; fila.push(q); } } }
    if (b !== a && de[b] < 0) return null; const v = []; for (let k = b; k >= 0; k = de[k]) v.unshift(centro(m, k)); return v;
  }
  return { usar, lado, vista, pregos, caixa, toca, conter, bate, acomodar, mover, tampos, noTampo, apoiar, ima, encaixes, encaixar, lugarLivre, sincronizar, guardar, guardados, sugestao, mancha, dentro, noSol, desejo, mapa, caminho, perto, centro, SOL, lim, TAU, PRONTO: 0.995 };
})();
if (typeof module !== 'undefined') module.exports = Regras;
