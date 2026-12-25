// Sky Cutter: hills, rivals, cutting and catching. No DOM (runs in Node). Physics lives in fisica.js.
(function (g) {
  'use strict';
  const F = g.Fisica || require('./fisica.js'), { lim, volta, LMIN, PASSO, NL, CHAO } = F;
  const RIVAIS = {
    bento: { nome: 'Seu Bento', cor: '#3f7d4a', cor2: '#f3e3b0', forca: 0.5, vel: 0.72, giro: 0.5, ataque: 0.1, reage: 1.1 },
    nina: { nome: 'Nina', cor: '#e8a300', cor2: '#c2352b', forca: 0.8, vel: 0.95, giro: 0.8, ataque: 0.5, reage: 0.6 },
    tadeu: { nome: 'Tadeu', cor: '#7a3fa0', cor2: '#f4f0e6', forca: 0.85, vel: 0.92, giro: 0.7, ataque: 0.38, reage: 0.7 },
    olga: { nome: 'Dona Olga', cor: '#2f6fb3', cor2: '#f2b8c6', forca: 0.9, vel: 0.85, giro: 0.7, ataque: 0.42, reage: 0.55 },
    duda: { nome: 'Duda', cor: '#e2601c', cor2: '#1d4f57', forca: 0.85, vel: 1.12, giro: 1.2, ataque: 0.45, reage: 0.35 },
    rei: { nome: 'Rei do Morro', cor: '#b3202a', cor2: '#232020', forca: 1, vel: 1.02, giro: 1, ataque: 0.6, reage: 0.3 },
  };
  // One trick per special kite. toque: used with a double tap, rec = seconds to recharge, dura = seconds it lasts. The others are always on.
  const HABIL = {
    turma: {}, ouro: { alcance: 210 }, olga: { rec: 5, tonto: 1.7 }, rei: {}, carrapeta: { enche: 4 }, caixa: {}, dragao: { rec: 5, dura: 1.2 }, caravela: { cortes: 2 },
    bento: { toque: 1, rec: 10, dura: 1.2 }, nina: { toque: 1, rec: 5.5, dura: 0.75 }, tadeu: { toque: 1, rec: 8, dura: 0.6, alcance: 280 },
    duda: { toque: 1, rec: 9, dura: 4.5 }, borboleta: { toque: 1, rec: 8, dura: 2.6 }, peixe: { toque: 1, rec: 7, dura: 1.3, alcance: 330 },
  };
  // One new thing per hill. alvo: 'aparar' (catch) or 'cortar'. raj: seconds between gusts.
  const MORROS = [
    // 1 and 2 are races: contra = who else wants the loose kites. Gold ones are worth 2, higher up and quicker to fall.
    { fundo: 1, luz: 0, vento: 14, alvo: 'aparar', meta: 7, contra: 'turma', faixa: [0.44, 0.54], rivais: [] },
    { fundo: 1, luz: 1, vento: -16, alvo: 'aparar', meta: 6, contra: 'bento', faixa: [0.5, 0.66], manso: true, rivais: ['bento'] },
    { fundo: 2, luz: 0, vento: 18, alvo: 'cortar', meta: 2, vidas: 3, dif: 0.7, rivais: ['bento'] },
    { fundo: 2, luz: 1, vento: -22, alvo: 'cortar', meta: 2, vidas: 3, rivais: ['nina'] },
    { fundo: 3, luz: 0, vento: 24, alvo: 'cortar', meta: 2, vidas: 3, dif: 1.25, raj: 7, rivais: ['tadeu'] },
    { fundo: 1, luz: 2, vento: -20, alvo: 'cortar', meta: 3, vidas: 3, dif: 1.8, rivais: ['olga'] },
    { fundo: 3, luz: 1, vento: 30, alvo: 'cortar', meta: 3, vidas: 3, dif: 1, tempo: 90, rivais: ['duda'] },
    { fundo: 2, luz: 2, vento: -26, alvo: 'cortar', meta: 4, vidas: 3, dif: 0.93, tempo: 90, raj: 9, rivais: ['tadeu', 'nina'] },
    { fundo: 1, luz: 1, vento: 32, alvo: 'cortar', meta: 4, vidas: 3, dif: 1.08, tempo: 90, vira: 13, rivais: ['olga', 'duda'] },
    { fundo: 3, luz: 2, vento: -30, alvo: 'cortar', meta: 5, vidas: 3, dif: 0.78, tempo: 120, raj: 8, rivais: ['rei', 'duda', 'olga'] },
  ];

  // ---- wind: steady part + gust fronts that cross the sky from upwind
  function ar(m, x) {
    let u = 1 + Math.sin(m.tempo * 0.63) * 0.06 + Math.sin(m.tempo * 1.9) * 0.04, wx = m.vento;
    for (const r of m.rajadas) { const d = (x - r.x) / r.larg, f = Math.exp(-d * d) * r.forca; u += 0.55 * f; wx += r.lado * 95 * f; }
    return { u, wx };
  }
  const amb = (m, x) => ({ ...ar(m, x), larg: m.larg, teto: m.h - 92, Lmax: m.h * 1.08 });

  // ---- tricks. k = who uses it; the same code serves the player and the rivals
  const contra = (m, k) => (k === m.eu ? m.rivais.filter((r) => r.viva) : m.eu.viva ? [m.eu] : []);
  const pronta = (k) => !!(k.viva && HABIL[k.hab]?.toque && k.rec <= 0 && !(k.tonto > 0));
  function usar(m, k) {
    if (!pronta(k) || m.fim) return false; const h = HABIL[k.hab], perto = (l, d) => l.map((r) => [Math.hypot(r.x - k.x, r.y - k.y), r]).filter((p) => p[0] < d).sort((a, b) => a[0] - b[0]);
    if (k.hab === 'peixe') { // the hook takes the nearest thing: a loose kite or a rival
      const v = [...perto(contra(m, k), h.alcance), ...(k === m.eu ? perto(m.voadas.filter((q) => !q.caiu && !q.pega && (q.dono !== 'eu' || q.volta)), h.alcance) : [])].sort((a, b) => a[0] - b[0])[0]; if (!v) return false;
      k.fisga = v[1]; v[1].puxado = h.dura; v[1].por = k;
    }
    k.rec = k.recMax = h.rec * (k === m.eu ? 1 : 1.7); k.ativa = h.dura;
    if (k.hab === 'nina') { k.lado = k.hold ? lim(Math.sin(k.q), -0.8, 0.8) : 0; k.estol = 0; }
    if (k.hab === 'tadeu') { m.sopros.push({ x: k.x, y: k.y, t: 0 }); for (const [, r] of perto(contra(m, k), h.alcance)) { const s = Math.sign(r.x - k.x) || 1; r.vx += s * (k === m.eu ? 420 : 260); r.vy += 40; r.w += s * 5; r.tonto = Math.max(r.tonto, k === m.eu ? 1.3 : 0.7); r.meu = 0; } }
    if (k.hab === 'duda') m.sombras.push({ x: k.x, y: k.y, ox: k.x, oy: k.y, x0: k.x, y0: k.y, vx: 0, vy: 0, a: 0, oa: 0, w: 0, fase: k.fase, vela: 1, rol: 0, estol: 0, viva: true, linha: F.corda(NL, k.anc.x, k.anc.y, k.x, k.y), rab: F.corda(k.nr, k.x, k.y - 28, k.x, k.y - 28 - k.nr * 7.5), anc: k.anc, L: k.L, t: h.dura, pipa: k.hab, dono: k === m.eu ? 'eu' : k.estilo });
    m.eventos.push({ tipo: 'poder', k, id: k.hab, x: k.x, y: k.y }); return true;
  }
  function antesVoo(k, dt) { // what a trick does to the hand
    if (k.tonto > 0) { k.tonto -= dt; k.hold = true; k.q = k.a + Math.sin(k.fase * 9) * 1.6; k.vL *= 0.8; }
    if (k.hab === 'carrapeta') { k.embalo = lim(k.embalo + (k.hold ? dt / HABIL.carrapeta.enche : -dt * 1.6), 0, 1); k.vel = 1 + 0.4 * k.embalo; k.visA += (2 + 20 * k.embalo) * dt; }
  }
  function depoisVoo(m, k, dt) { // and to the kite
    const h = HABIL[k.hab], era = k.rec; k.rec = Math.max(0, k.rec - dt); k.ativa = Math.max(0, k.ativa - dt); if (h?.toque && era > 0 && !k.rec && k === m.eu) m.eventos.push({ tipo: 'pronta' });
    if (k.puxado > 0) { k.puxado -= dt; const o = k.por; if (o.viva) { const s = Math.sign(o.x - k.anc.x) || 1, gx = o.x + s * 60, gy = Math.min(o.y - 30, k.y + 60), d = Math.hypot(gx - k.x, gy - k.y) || 1, v = Math.min(300, d * 5); k.vx += ((gx - k.x) / d * v - k.vx) * Math.min(1, dt * 9); k.vy += ((gy - k.y) / d * v - k.vy) * Math.min(1, dt * 9); } }
    if (k.hab === 'bento') k.visA = k.ativa ? (1 - k.ativa / h.dura) * Math.PI * 8 : 0;
    if (k.hab === 'nina' && k.ativa) { if (k.y < m.h * 0.2) k.ativa = 0; k.vy += (-520 - k.vy) * Math.min(1, dt * 12); k.vx += (k.lado * 240 - k.vx) * Math.min(1, dt * 8); k.a += volta(Math.PI * (Math.sign(volta(k.a)) || 1) * 0.98 - k.a) * Math.min(1, dt * 16); k.w = 0; k.estol = 0; }
    if (k.hab === 'borboleta') { if (k.ativa) { const f = Math.min(1, dt * 10); k.vx -= k.vx * f; k.vy -= k.vy * f; k.a += volta(-k.a) * Math.min(1, dt * 8); k.w *= 1 - f; k.estol = 0; } k.visX = k.ativa ? 0.72 + 0.28 * Math.cos(k.fase * 22) : 1; }
    if (k.hab === 'olga' && !k.rec) for (const r of contra(m, k)) if (!(r.tonto > 0) && !(r.imune > 0) && raspaRabo(k, r)) { r.tonto = k === m.eu ? h.tonto : 0.9; r.flor = r.tonto; k.rec = k.recMax = h.rec * (k === m.eu ? 1 : 1.7); m.eventos.push({ tipo: 'poder', k, id: 'olga', x: r.x, y: r.y }); break; }
    if (k.flor > 0) k.flor -= dt;
  }
  function raspaRabo(k, r) { // does the tail of k touch the kite or the line of r? -> { x, y, j }
    for (let i = 5; i <= k.nr; i++) { const x = k.rab.x[i], y = k.rab.y[i]; if (Math.hypot(r.x - x, r.y - y) < 26) return { x, y, j: NL - 2 }; for (let j = 8; j < NL; j++) if (Math.abs(r.linha.y[j] - y) < 14 && Math.hypot(r.linha.x[j] - x, r.linha.y[j] - y) < 11) return { x, y, j }; }
    return null;
  }

  // ---- rivals: they steer with the same two things as the player (hold + where to point)
  function pensar(r, m, dt) {
    const e = RIVAIS[r.estilo], h = m.h, eu = m.eu, az = m.sorte, lado = Math.sign(r.anc.x) || 1, esp = m.larg / 188;
    r.pensa = (r.pensa || 0) - dt; r.ataca = Math.max(0, (r.ataca || 0) - dt);
    const sombra = m.sombras.find((s) => s.dono === 'eu'), vitima = sombra || eu; if (sombra) r.ataca = Math.max(r.ataca, 0.3);
    if (r.avisa > 0) { if ((r.avisa -= dt) <= 0) usar(m, r); } // it shakes for a moment before the trick, so there is time to react
    else if (pronta(r) && eu.viva && !eu.imune && m.tempo > 6 && !m.fim) { const d = Math.hypot(eu.x - r.x, eu.y - r.y), ja = r.hab === 'tadeu' ? d < 200 : r.hab === 'nina' ? r.ataca > 0 && r.y > eu.linha.y[17] + 40 && Math.abs(r.x - eu.linha.x[17]) < 90 : r.hab === 'duda' ? r.contato > 0 || d < 120 : r.contato > 0; if (ja) r.avisa = r.hab === 'duda' ? 0.05 : 0.5; }
    if (r.pensa <= 0) {
      r.pensa = e.reage * (0.7 + az() * 0.8);
      if (m.tempo > 5 && eu.viva && r.ataca <= 0 && !m.def.manso) {
        const chance = r.estilo === 'rei' && !eu.hold ? 0.9 : e.ataque; if (az() < chance) r.ataca = r.estilo === 'nina' ? 2.2 : 1.6;
      }
      const xa = r.anc.x;
      if (r.estilo === 'tadeu') { if (!r.alvo || Math.abs(r.x - r.alvo.x) < 55 || r.cansa++ > 5) { r.cansa = 0; r.alvo = { x: r.alvo && r.alvo.x > 0 ? -150 * esp : 150 * esp, y: h * (0.4 + az() * 0.2) }; } }
      else if (r.estilo === 'olga') r.alvo = { x: xa + lado * (az() * 60 - 60), y: h * (0.35 + az() * 0.25) };
      else if (r.estilo === 'duda') r.alvo = { x: (az() - 0.5) * 320 * esp, y: h * (0.32 + az() * 0.45) };
      else if (r.estilo === 'bento') r.alvo = { x: -lado * (az() * 150 - 40), y: h * (0.5 + az() * 0.2) };
      else r.alvo = { x: lado * (20 + az() * 140), y: h * (0.48 + az() * 0.3) };
    }
    const quer = m.def.contra === r.estilo && m.tempo > 4 && !(r.descansa > m.tempo) ? m.voadas.filter((v) => !v.caiu && !v.pega && v.treino).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0] : null;
    let gx = r.alvo.x, gy = r.alvo.y, puxa; if (quer) { gx = quer.x; gy = quer.y; }
    if (r.ataca > 0 && eu.viva) {
      const n = r.estilo === 'nina' ? 17 : 15, px = vitima.linha.x[n], py = vitima.linha.y[n];
      if (r.estilo === 'nina' && r.y < py + 70 && !r.mergulho) { gx = px; gy = py + 150; }
      else { r.mergulho = r.estilo === 'nina'; gx = px + (px - r.anc.x) * 0.3; gy = py - (r.estilo === 'nina' ? 90 : 25); }
      gy = Math.max(gy, h * 0.3); puxa = true;
    } else {
      r.mergulho = false;
      const dist = Math.hypot(gx - r.x, gy - r.y), Lg = Math.hypot(gx - r.anc.x, gy - r.anc.y);
      puxa = (dist > 34 && r.L > Math.min(Lg - 30, h * 0.9) && r.L > LMIN + 12) || r.estol > 0.4;
      if (r.y < h * 0.24) { puxa = true; gy = h * 0.55; }
    }
    if (r.contato > 0 && r.estilo === 'olga') puxa = false; // the old hand answers with line
    if (r.estilo === 'rei' && r.contato > 0 && eu.hold && r.ataca <= 0) puxa = false;
    r.q = Math.atan2(gx - r.x, gy - r.y); r.hold = puxa;
  }

  // ---- match. i = -1 is free wind (endless)
  // voo = Colecao.voo(id): how the player's kite flies; none = the plain one
  function partida(i, h, sorte = Math.random, larg = 188, voo = null) {
    const livre = i < 0;
    const d = livre ? { fundo: 1 + Math.floor(sorte() * 3), luz: Math.floor(sorte() * 3), vento: (sorte() < 0.5 ? -1 : 1) * (18 + sorte() * 14), raj: 10, alvo: 'cortar', meta: Infinity, vidas: 3, rivais: ['bento', 'nina'] } : MORROS[i];
    const m = { voo, i, h, larg, livre, def: d, sorte, tempo: 0, resta: d.tempo || Infinity, pipas: d.vidas || 3, cortes: 0, aparadas: 0, deles: 0, seguidas: 0, pontos: 0, meta: d.meta, vento: d.vento, rajadas: [], proxRaj: 5, fim: null, fimEm: 0, voadas: [], restos: [], eventos: [], sombras: [], sopros: [], saque: 0, contato: null, prox: 1.2 };
    m.eu = nova(m, null, 0); const xs = d.rivais.length > 2 ? [-0.8, 0.8, 0.4] : d.rivais.length > 1 ? [-0.77, 0.77] : [0.7];
    m.rivais = d.rivais.map((id, n) => nova(m, id, xs[n] * Math.min(larg, 260)));
    return m;
  }
  const TRUQUE = { rec: 0, recMax: 1, ativa: 0, tonto: 0, puxado: 0, embalo: 0, visA: 0, visX: 1, flor: 0, avisa: 0 };
  function nova(m, id, ax) {
    if (!id) return F.pipa(0, m.def.curta ? 190 : m.h * 0.3, { x: 0, y: 0 }, { estilo: 'eu', viva: true, imune: 1.8, vel: 1, forca: 1, fio: 1, volta: 0, ...TRUQUE, ...m.voo, hab: m.voo?.pipa, dupla: m.voo?.pipa === 'rei' });
    const e = RIVAIS[id], k = F.pipa(ax * 0.7, m.h * (0.5 + m.sorte() * 0.15), { x: ax, y: 8 }, { estilo: id, viva: true, imune: 1.5, vel: e.vel, giro: e.giro, forca: e.forca, desgaste: 0, meu: 0, contato: 0, cansa: 0, ...TRUQUE, rec: 2, hab: m.livre || m.i >= 4 ? id : null }); k.dupla = k.hab === 'rei';
    k.alvo = { x: k.x, y: k.y }; return k;
  }
  function soltar(m, k, dono, c, i) {
    const p = F.partir(k, c.x, c.y, i);
    m.voadas.push({ x: k.x, y: k.y, ox: k.x, oy: k.y, vx: k.vx * 0.5, vy: k.vy * 0.4 + 30, a: volta(k.a), oa: volta(k.a), w: k.w * 0.5, t: 0, fase: m.sorte() * 6, dono, pipa: k.pipa, linha: p.cima, seg: p.seg, rab: k.rab, vela: k.vela, rol: 0, volta: k.hab === 'turma' && k === m.eu, casa: lim(k.x, -m.larg * 0.6, m.larg * 0.6) });
    m.restos.push({ linha: p.baixo, anc: k.anc, seg: p.seg, t: 0, dono }); k.viva = false; k.hold = false;
  }
  function lancarSolta(m) { // loose kite drifting in from upwind; every second one is gold
    m.lancadas = (m.lancadas || 0) + 1; const ouro = m.lancadas % 2 === 0, s = Math.sign(m.vento) || 1, f = m.def.faixa, y = m.h * (ouro ? 0.74 : f[0] + m.sorte() * (f[1] - f[0])), x = -s * (ouro ? 0.8 + m.sorte() * 0.2 : 0.3 + m.sorte() * 0.3) * Math.min(m.larg - 30, 150), d = ouro ? 'ouro' : 'turma';
    m.voadas.push({ vale: ouro ? 2 : 1, casa: x, x, y, ox: x, oy: y, vx: 0, vy: 0, a: 0.5, oa: 0.5, w: 0, t: 0, fase: m.sorte() * 6, dono: d, treino: true, linha: null, rab: F.corda(F.NR, x, y - 28, x, y - 110), vela: 0.5, rol: 0 });
    m.eventos.push({ tipo: 'veio' });
  }
  function passo(m) {
    const dt = PASSO; m.tempo += dt; if (!m.fim) m.resta = Math.max(0, m.resta - dt);
    const d = m.def, base = d.vira ? d.vento * lim(Math.cos((m.tempo / d.vira) * Math.PI) * 4, -1, 1) : d.vento; m.vento = base;
    if (d.raj && (m.proxRaj -= dt) <= 0) { m.proxRaj = d.raj * (0.8 + m.sorte() * 0.5); const s = Math.sign(base) || 1; m.rajadas.push({ x: -s * (m.larg + 260), lado: s, larg: 85, forca: 0.8 + m.sorte() * 0.4 }); m.eventos.push({ tipo: 'rajada', lado: s }); }
    for (const r of m.rajadas) r.x += r.lado * 170 * dt; m.rajadas = m.rajadas.filter((r) => Math.abs(r.x) < m.larg + 300);
    const eu = m.eu;
    for (const s of m.sombras) { s.t -= dt; s.ox = s.x; s.oy = s.y; s.oa = s.a; s.fase += dt; s.x = s.x0 + Math.sin(s.fase * 1.7) * 9; s.y = s.y0 + Math.sin(s.fase * 2.3) * 6; s.a = Math.sin(s.fase * 1.7) * 0.12; F.passoCorda(s.linha, dt, { seg: s.L / NL, grav: 190, arrasto: 3.2, wx: m.vento * 0.8, voltas: 8 }, s.anc, s); F.rabiola(s, m.vento, dt); } m.sombras = m.sombras.filter((s) => s.t > 0);
    for (const s of m.sopros) s.t += dt; m.sopros = m.sopros.filter((s) => s.t < 0.7);
    if (eu.viva) { antesVoo(eu, dt); F.mover(eu, m.curto ? { ...amb(m, eu.x), Lmax: m.h * 0.56 } : amb(m, eu.x), dt); depoisVoo(m, eu, dt); if (eu.bateu > 50) m.eventos.push({ tipo: 'chao', v: eu.bateu }); eu.imune = Math.max(0, eu.imune - dt); }
    else if (m.pipas > 0 && !m.fim && (eu.volta -= dt) <= 0) { m.eu = nova(m, null, 0); m.eventos.push({ tipo: 'sobe' }); }
    m.contato = null;
    for (let n = 0; n < m.rivais.length; n++) {
      const r = m.rivais[n];
      if (!r.viva) { if (!m.fim && (r.volta -= dt) <= 0) m.rivais[n] = nova(m, r.estilo, r.anc.x); continue; }
      pensar(r, m, dt); if (m.demo) m.demo(r); antesVoo(r, dt); F.mover(r, amb(m, r.x), dt); depoisVoo(m, r, dt); r.contato = Math.max(0, r.contato - dt); r.imune = Math.max(0, r.imune - dt);
      const c = !m.fim && m.eu.viva && m.eu.imune <= 0 && r.imune <= 0 ? F.cruzamento(m.eu, r) : null;
      if (!m.fim && m.eu.viva && m.eu.hab === 'dragao' && r.imune <= 0 && (m.eu.ativa || !m.eu.rec)) { const q = raspaRabo(m.eu, r); if (q) { if (!m.eu.ativa) { m.eu.ativa = HABIL.dragao.dura; m.eu.rec = HABIL.dragao.rec; } r.desgaste += 0.27 * dt; r.contato = 0.15; if (!c) { m.contato = { x: q.x, y: q.y, a: 160, b: 40, aperto: 0.6, dele: r.desgaste, meu: r.meu, soma: r.desgaste + r.meu, r }; decidir(m, m.eu, r, { ...q, i: NL - 2 }); continue; } } }
      if (!c) { r.desgaste = Math.max(0, r.desgaste - 0.35 * dt); r.meu = Math.max(0, r.meu - 0.35 * dt); continue; }
      serrar(m, m.eu, r, c, dt);
    }
    if (d.alvo === 'aparar' && !m.fim && m.voadas.filter((v) => v.treino && !v.caiu && !v.pega).length < 2 && (m.prox -= dt) <= 0) { m.prox = m.lancadas ? 2.2 : 3; lancarSolta(m); }
    for (const v of m.voadas) voar(m, v, dt);
    m.voadas = m.voadas.filter((v) => !v.some && v.t < 40);
    for (const r of m.restos) { r.t += dt; r.seg = Math.max(2, r.seg - 9 * dt); F.passoCorda(r.linha, dt, { seg: r.seg, grav: 260, arrasto: 1.6, wx: m.vento, voltas: 10, chao: CHAO - 6 }, r.anc, null); }
    m.restos = m.restos.filter((r) => r.t < 2.4);
    if (!m.fim) {
      const feito = d.alvo === 'aparar' ? m.aparadas : m.cortes;
      if (feito >= m.meta) { m.fim = 'venceu'; if (d.vidas) m.pontos += m.pipas * 150; if (d.tempo) m.pontos += Math.round(m.resta) * 3; }
      else if (d.contra && m.deles >= m.meta) m.fim = d.contra; else if (m.pipas <= 0) m.fim = 'pipas'; else if (m.resta <= 0) m.fim = 'tempo';
      if (m.fim) { m.fimEm = m.tempo; m.eventos.push({ tipo: 'fim' }); }
    }
  }
  // two lines rubbing: the one that runs saws the other. Press comes from the tension of both.
  function serrar(m, eu, r, c, dt) {
    let a = F.corre(eu, c.i), b = F.corre(r, c.j);
    const gira = (k) => k.hab === 'bento' && k.ativa > 0, trava = eu.hab === 'caixa', pousa = eu.hab === 'borboleta' && eu.ativa > 0;
    if (gira(eu)) a += 95; if (gira(r)) b += 110; if (pousa) a = Math.max(a, 190); if (trava) b *= 0.88;
    const aperto = 0.45 + 0.55 * Math.min(1.5, (eu.T + r.T) / 700), s = (0.35 + 0.65 * c.seno) * aperto;
    const nele = 0.0062 * s * a * (a / (a + b + 25)) * (eu.hab === 'nina' && eu.ativa ? 1.6 : 1 + 0.2 * eu.embalo) * (m.def.manso ? 1.5 : 1), emMim = m.def.manso || pousa ? 0 : 0.0062 * s * b * (b / (a + b + 25)) * r.forca * (m.def.dif || 1);
    r.desgaste += nele * dt; r.meu += emMim * dt; r.contato = 0.15;
    // friction shakes both lines at the crossing
    const tr = Math.sin(m.tempo * 190) * Math.min(1.1, (a + b) / 260) * aperto; eu.linha.x[c.i] += tr; r.linha.x[c.j] -= tr;
    if (!m.contato || r.desgaste + r.meu > m.contato.soma) m.contato = { x: c.x, y: c.y, a, b, aperto, dele: r.desgaste, meu: r.meu, soma: r.desgaste + r.meu, r, trava };
    decidir(m, eu, r, c);
  }
  function decidir(m, eu, r, c) {
    if (r.desgaste >= 1 && r.desgaste >= r.meu && r.dupla) { // the King's double line: the first cut only takes one of the two
      r.dupla = false; r.desgaste = r.meu = 0; r.imune = 1.2; sobra(m, r, c.j); m.eventos.push({ tipo: 'segurou', x: c.x, y: c.y, k: r }); return;
    }
    if (r.desgaste < 1 && r.meu >= 1 && eu.dupla) { eu.dupla = false; for (const o of m.rivais) o.meu = 0; r.desgaste = 0; eu.imune = 1.2; sobra(m, eu, c.i); m.eventos.push({ tipo: 'segurou', x: c.x, y: c.y, k: eu }); return; }
    if (r.desgaste >= 1 && r.desgaste >= r.meu) {
      const mergulho = eu.vy < -110, pts = mergulho ? 160 : 100; m.cortes++; m.seguidas++; m.pontos += pts;
      m.eventos.push({ tipo: 'corte', x: c.x, y: c.y, r, pts, mergulho }); if (eu.hab === 'caravela') { m.saque = Math.min(HABIL.caravela.cortes, m.saque + 1); resgatar(m, eu); } soltar(m, r, r.estilo, c, c.j); r.volta = 4; r.desgaste = r.meu = 0; eu.imune = Math.max(eu.imune, 0.4);
    } else if (r.meu >= 1) {
      m.pipas--; m.seguidas = 0; m.eventos.push({ tipo: 'perdi', x: c.x, y: c.y, r }); soltar(m, eu, 'eu', c, c.i); eu.volta = 2.6; for (const o of m.rivais) o.meu = o.desgaste = 0;
    }
  }
  function resgatar(m, k) { if (m.saque >= HABIL.caravela.cortes && m.pipas < (m.def.vidas || 3)) { m.saque = 0; m.pipas++; m.eventos.push({ tipo: 'voltou', x: k.x, y: k.y }); } }
  function sobra(m, k, i) { const L = k.linha, c = F.corda(Math.max(3, i), 0, 0, 0, 0); for (let j = 0; j <= c.n; j++) { c.x[j] = L.x[j] + 4; c.y[j] = L.y[j]; c.ox[j] = c.x[j] - 0.5; c.oy[j] = c.y[j]; } m.restos.push({ linha: c, anc: k.anc, seg: Math.hypot(L.x[1] - L.x[0], L.y[1] - L.y[0]), t: 0, dono: k === m.eu ? 'eu' : k.estilo }); }
  function voar(m, v, dt) {
    if (v.pega) { // tangled in the line: slides down to the hand
      const k = v.quem; v.u += dt * (0.25 + v.t2 * 1.1); v.t2 += dt; if (!k.viva) { if (k === m.eu) v.pega = false; else v.some = true; return; }
      const f = Math.max(0, (1 - v.u) * v.n0), i = Math.min(NL - 1, Math.floor(f)), t = f - i, L = k.linha, px = L.x[i] + (L.x[i + 1] - L.x[i]) * t, py = L.y[i] + (L.y[i + 1] - L.y[i]) * t, g2 = Math.min(1, v.t2 * 7);
      v.ox = v.x; v.oy = v.y; v.oa = v.a; v.x += (px - v.x) * g2; v.y += (py - v.y) * g2; v.a += Math.sin(v.t2 * 9) * 3 * dt; v.linha = null; F.rabiola(v, m.vento, dt);
      if (v.u >= 1) { v.some = true; if (k === m.eu) m.eventos.push({ tipo: 'mao' }); } return;
    }
    if (v.caiu && (v.chaoT = (v.chaoT || 0) + dt) > 5) { v.some = true; return; }
    const w = ar(m, v.x).wx, era = v.caiu; let wx = v.treino ? Math.sin(v.t * 0.9 + v.vale) * 26 - Math.sign(v.x) * 3 : w; if (Math.abs(v.x) > m.larg - 25 && v.x * wx > 0) wx = -wx * 0.3; F.cair(v, wx, dt, CHAO);
    if (v.treino && !v.caiu) { v.vx += ((v.casa - v.x) * 2.2 - v.vx * 0.8) * dt; v.vy = Math.max(v.vy, m.def.contra === 'turma' ? (v.vale > 1 ? -72 : -56) : -30); }
    if (v.volta && !v.caiu) { v.vx += ((v.casa - v.x) * 2 - v.vx) * dt; v.vy = Math.max(v.vy, -34); }
    if (!v.caiu && v.puxado > 0 && v.por.viva) { v.puxado -= dt; const d = Math.hypot(v.por.x - v.x, v.por.y - v.y) || 1; v.vx = (v.por.x - v.x) / d * 420; v.vy = (v.por.y - v.y) / d * 420; v.ima = 0.2; }
    if (v.ima > 0) v.ima -= dt; if (!v.caiu && m.eu.viva && m.eu.hab === 'ouro' && v.dono !== 'eu' && v.t > 0.6) { const d = Math.hypot(m.eu.x - v.x, m.eu.y - v.y); if (d < HABIL.ouro.alcance) { const f = Math.min(1, dt * 7); v.vx += ((m.eu.x - v.x) / d * 240 - v.vx) * f; v.vy += ((m.eu.y - v.y) / d * 240 - v.vy) * f; v.ima = 0.2; } }
    if (v.caiu && !era) { m.eventos.push({ tipo: 'caiu', v }); if (!m.fim && m.def.contra === 'turma' && v.dono !== 'eu') { m.deles += v.vale || 1; m.seguidas = 0; m.eventos.push({ tipo: 'deles', x: v.x, y: v.y, vale: v.vale || 1 }); } }
    if (!v.caiu && v.treino && v.t > 0.6) for (const r of m.rivais) if (m.def.contra === r.estilo && r.viva && !m.fim && Math.hypot(r.x - v.x, r.y - v.y) < 30) { Object.assign(v, { pega: true, quem: r, n0: NL, u: 0, t2: 0 }); m.deles += v.vale; r.descansa = m.tempo + 5.5; r.alvo = { x: r.anc.x * 0.6, y: m.h * 0.45 }; m.eventos.push({ tipo: 'deles', x: v.x, y: v.y, vale: v.vale }); return; }
    const k = m.eu; if ((v.dono === 'eu' && !v.volta) || v.caiu || v.t < 0.6 || !k.viva || (m.fim && m.fim !== 'venceu')) return;
    let n0 = Math.hypot(k.x - v.x, k.y - v.y) < 36 ? NL : -1;
    if (n0 < 0) for (let i = 6; i <= NL; i++) if (Math.hypot(k.linha.x[i] - v.x, k.linha.y[i] - v.y) < 17) { n0 = i; break; }
    if (n0 < 0) return;
    v.pega = true; v.quem = k; v.n0 = n0; v.u = 0; v.t2 = 0; if (v.volta) { v.volta = false; if (m.pipas < (m.def.vidas || 3)) m.pipas++; m.eventos.push({ tipo: 'voltou', x: v.x, y: v.y }); return; }
    const vale = v.contou ? 0 : v.vale || 1; if (vale) { v.contou = true; m.aparadas += vale; m.seguidas++; m.pontos += 60 * vale; } k.vx += v.vx * 0.25; k.vy -= 40; k.w += (v.x > k.x ? 1 : -1) * 2.5; if (vale) m.eventos.push({ tipo: 'apara', x: v.x, y: v.y, pts: 60 * vale, vale, dono: v.dono });
  }

  // ---- the wall shows each trick happening: a tiny staged flight that starts over every few seconds
  const CENA = { // t = seconds, m = match -> where the kite and the rival want to go
    eu: (t) => [Math.sin(t * 2.2) * 90, 430 + Math.sin(t * 4.4) * 30],
    turma(t, m) { if (t > 0.8 && !m.k1) { m.k1 = 1; cruza(m, 'meu'); m.eu.volta = 0.5; } const v = m.voadas.find((q) => q.volta); if (m.k1 && m.eu.viva && !m.k2) { m.k2 = 1; posta(m.eu, -70, 380); } return v ? [v.x, v.y] : [20, 430, 200, 440]; },
    ouro(t, m) { if (!m.k1) { m.k1 = 1; for (const [x, y, d] of [[125, 465, 'ouro'], [-140, 440, 'turma']]) m.voadas.push({ vale: 1, casa: x, x, y, ox: x, oy: y, vx: 0, vy: 0, a: 0.3, oa: 0.3, w: 0, t: 0, fase: x, dono: d, treino: true, linha: null, rab: F.corda(F.NR, x, y - 28, x, y - 110), vela: 0.5, rol: 0 }); } return [Math.sin(t * 2) * 25, 420]; },
    bento(t, m) { if (t > 0.7) usar(m, m.eu); if (t > 1.7) cruza(m); return [30, 440, 6, 452]; },
    nina(t, m) { if (t > 0.8) usar(m, m.eu); if (t > 1.15) cruza(m); return t < 1.8 ? [-30, 520, -70, 440] : [20, 420]; },
    tadeu(t, m) { if (t > 1) usar(m, m.eu); return [-40, 430, t < 1 ? 20 : 200, 440]; },
    olga(t, m) { return [-30, 510, t < 1.6 ? -50 : 60, 410]; },
    duda(t, m) { if (t > 0.6) usar(m, m.eu); return t < 0.6 ? [30, 440, 170, 440] : [-130, 430, 20, 430]; },
    rei(t, m) { if (t > 1.1 && !m.k1) { m.k1 = 1; cruza(m, 'meu'); } return t < 1.3 ? [30, 440, 6, 452] : [-70, 440, 130, 450]; },
    borboleta(t, m) { if (t > 0.6) usar(m, m.eu); return [30, 440, 6 + Math.sin(t * 3) * 40, 455]; },
    peixe(t, m) { if (t > 0.8) usar(m, m.eu); return [-70, 430, 190, 440]; },
    carrapeta(t, m) { if (t > 3) cruza(m); return t < 2.7 ? [Math.sin(t * (1.5 + t)) * 120, 430 + Math.cos(t * (1.5 + t)) * 40, 190, 450] : [30, 440, 6, 452]; },
    caixa(t, m) { if (t > 2) cruza(m); return [30, 440, 6, 452]; },
    dragao(t, m) { const r = m.rivais[0], q = t > 1.5 && r.viva && !m.k1 && raspaRabo(m.eu, r); if (q) { m.k1 = 1; r.desgaste = 1; r.meu = 0; decidir(m, m.eu, r, { ...q, j: Math.min(q.j, 18), i: 18 }); } return [-40, 515, -60, 400]; },
    caravela(t, m) { if (!m.k1) { m.k1 = 1; m.saque = 1; m.pipas = 2; } if (t > 1.5) cruza(m); return [30, 440, 6, 452]; },
  };
  function posta(k, x, y) { k.x = k.ox = x; k.y = k.oy = y; k.vx = k.vy = 0; k.a = k.oa = 0; k.L = Math.hypot(x - k.anc.x, y - k.anc.y) + 2; k.linha = F.corda(NL, k.anc.x, k.anc.y, x, y); k.rab = F.corda(k.nr, x, y - 28, x, y - 28 - k.nr * 7.5); }
  function cruza(m, quem = 'desgaste') { const r = m.rivais[0], c = m.eu.viva && r.viva && F.cruzamento(m.eu, r); if (!c && quem === 'desgaste') return; r[quem] = 1; r[quem === 'meu' ? 'desgaste' : 'meu'] = 0; decidir(m, m.eu, r, c || { x: m.eu.linha.x[19], y: m.eu.linha.y[19], i: 19, j: 19 }); }
  function vitrine(id, voo, larg) {
    const m = partida(-1, 640, () => 0.5, Math.max(larg, 260), voo), r = id === 'bento' ? 'tadeu' : 'bento';
    Object.assign(m, { i: -2, tempo: 10, vento: 10, def: { fundo: 1, luz: 0, vento: 10, alvo: 'cortar', meta: Infinity, vidas: 3, rivais: [] }, cena: CENA[id], larg: Math.max(larg, 260) }); m.livre = false; m.rivais = [];
    const p = m.cena(0, { ...m, voadas: [], rivais: [{}], k1: 1 }); posta(m.eu, p[0], p[1] - 20); m.eu.imune = 0; if (id === 'carrapeta') m.eu.embalo = 0.15;
    if (p.length > 2) { const k = nova(m, r, 150); k.imune = 0; posta(k, p[2] + 40, p[3] - 15); m.rivais.push(k); }
    m.t0 = m.tempo; m.demo = (k) => { const q = m.alvo; mirar(k, q[2] ?? 170, q[3] ?? 440); }; return m;
  }
  function mirar(k, x, y) { const d = Math.hypot(x - k.x, y - k.y); k.hold = d > 10; k.q = Math.atan2(x - k.x, y - k.y); }
  function passoVitrine(m) { const t = m.tempo - m.t0; m.alvo = m.cena(t, m) || [0, 430]; if (m.eu.viva) mirar(m.eu, m.alvo[0], m.alvo[1]); passo(m); m.eventos.length = 0; return t < 4.6; }
  // would a decent player use the trick now?
  function convem(m, eu) {
    const vivos = m.rivais.filter((r) => r.viva), d = (r) => Math.hypot(r.x - eu.x, r.y - eu.y), toca = vivos.find((r) => r.contato > 0), risco = vivos.some((r) => r.meu > 0.3);
    if (eu.hab === 'bento') return !!toca; if (eu.hab === 'borboleta') return risco || (toca && toca.meu > 0.15);
    if (eu.hab === 'nina') return vivos.some((r) => eu.y > r.linha.y[14] + 50 && Math.abs(eu.x - r.linha.x[14]) < 70);
    if (eu.hab === 'tadeu') return risco || vivos.some((r) => r.ataca > 0 && d(r) < 200); if (eu.hab === 'duda') return vivos.some((r) => r.ataca > 0 && d(r) < 260);
    if (eu.hab === 'peixe') return m.def.alvo === 'aparar' ? m.voadas.some((v) => !v.caiu && !v.pega && v.dono !== 'eu' && d(v) < 320) : !toca && vivos.some((r) => d(r) < 300);
    return false;
  }
  // ---- robot: used by the tests and by "ver jogando" in Bastidores
  function robo(m, b, dt) {
    const eu = m.eu; if (!eu.viva) return; b.pensa = (b.pensa || 0) - dt;
    if (b.pensa <= 0) {
      b.pensa = 0.3; const solta = m.voadas.filter((v) => !v.caiu && !v.pega && (v.dono !== 'eu' || v.volta) && v.y > 40).sort((p, q) => Math.hypot(p.x - eu.x, p.y - eu.y) - Math.hypot(q.x - eu.x, q.y - eu.y))[0], vivos = m.rivais.filter((r) => r.viva);
      let gx = 0, gy = m.h * 0.6; b.dar = eu.L < (b.dar ? 470 : 330); if (!b.semPoder && m.sorte() < 0.6 && pronta(eu) && convem(m, eu)) usar(m, eu);
      if (solta && (!vivos.length || m.def.alvo === 'aparar' || ((b.coleta || solta.volta) && !vivos.some((r) => r.contato > 0) && solta.y > m.h * 0.25))) { gx = solta.x + solta.vx * 0.5; gy = solta.y - 10; b.dar = eu.L < Math.hypot(gx, gy) + 14; }
      else if (vivos.length) { const r = vivos.sort((p, q) => Math.abs(p.x - eu.x) - Math.abs(q.x - eu.x))[0]; if (r.contato > 0) { b.lado ||= m.sorte() < 0.5 ? -1 : 1; gx = eu.x + b.lado * 90; gy = eu.y - 60; b.dar = false; if (Math.abs(eu.x) > m.larg - 60) b.lado = -Math.sign(eu.x); } else { gx = r.linha.x[15] + (r.linha.x[15] - eu.x) * 0.4; gy = r.linha.y[15] + 20; } }
      if (m.def.alvo === 'cortar') gy = Math.max(gy, m.h * 0.32); eu.q = Math.atan2(gx - eu.x, gy - eu.y) + (m.sorte() - 0.5) * (b.erro ?? 0.6);
    }
    eu.hold = !b.dar || eu.y < 90;
  }
  const api = { RIVAIS, MORROS, HABIL, vitrine, passoVitrine, usar, pronta, CHAO, PASSO, ar, amb, partida, passo, robo, volta };
  g.Regras = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
