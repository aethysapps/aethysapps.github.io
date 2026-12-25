// As cenas dos cinco jogos. Regras em regras-*.js; aqui só desenho, dedo e ritmo.
const Jogos = (() => {
  'use strict';
  const C = Caderno, L = Lapis, AZUL = '#1f4fa8', GRAF = '#34363f', AMARELO = '#f2c21a', som = (n, o) => C.ja || Amostras.tocar(n, o), vibrar = (a, b) => C.ja || Comum.vibrar(a, b);
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  /** ponta de dedo mostrando o gesto */
  function dedo(g, S, de, ate, agora) {
    const k = 24 / C.cam.s, t = (agora / 1000) % 2.2, u = Math.min(1, Math.max(0, (t - 0.45) / 0.75)), e = u * u * (3 - 2 * u), x = de[0] + (ate[0] - de[0]) * e, y = de[1] + (ate[1] - de[1]) * e, some = t > 1.75 ? Math.max(0, 1 - (t - 1.75) / 0.3) : Math.min(1, t / 0.25), aperta = t > 0.35 && t < 1.55;
    g.save(); g.globalAlpha = some; g.fillStyle = 'rgba(42,44,54,.22)'; g.beginPath(); g.arc(x, y, (aperta ? 0.62 : 0.85) * k, 0, 7); g.fill(); g.lineWidth = 0.1 * k; g.strokeStyle = 'rgba(42,44,54,.65)'; g.stroke();
    if (t > 1.5) { g.globalAlpha = some * 0.6; g.beginPath(); g.arc(x, y, (0.62 + (t - 1.5) * 2) * k, 0, 7); g.stroke(); } g.restore(); return !C.calmo;
  }

  // ======================================================= CORRIDA
  function carroAnel(g, x, y, r, cor, S, cheio) { g.fillStyle = cheio || '#fdfdfa'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); L.caneta(g, L.roda(x, y, r, x + y * 3), { cor, larg: 0.11, S }); }
  const spline = (p, u) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(u)), t = Math.min(1, u - i), P = (k) => p[Math.max(0, Math.min(n, i + k))], f = (a) => 0.5 * (2 * P(0)[a] + (P(1)[a] - P(-1)[a]) * t + (2 * P(-1)[a] - 5 * P(0)[a] + 4 * P(1)[a] - P(2)[a]) * t * t + (3 * P(0)[a] - P(-1)[a] - 3 * P(1)[a] + P(2)[a]) * t * t * t); return [f(0), f(1)]; };
  function correndo(g, pts, u, cor, S) {
    const v = []; for (let k = 0; k <= u; k += 0.2) v.push(spline(pts, k)); v.push(spline(pts, u)); L.caneta(g, v, { cor, larg: 0.14, S });
    const a = spline(pts, Math.max(0, u - 0.15)), b = spline(pts, Math.min(pts.length - 1, u + 0.15)), q = spline(pts, u); L.carro(g, q[0], q[1], Math.atan2(b[1] - a[1], b[0] - a[0]), cor, S);
  }
  function corrida(ctx) {
    const R = Corrida, p = ctx.fase.pista || ctx.fase.monta(), l = R.largadas(p), cores = [AZUL, ctx.cor], ang0 = R.ponto(p, p.aberta ? 1.6 : 0).ang;
    const jog = [0, 1].map((i) => ({ i, cor: cores[i], carro: { ...l[i] }, pos: { ...l[i] }, ang: ang0, rastro: [[l[i].x, l[i].y]], n: 0, tempo: null, mem: {} }));
    let vez = 0, anim = null, sel = null, arrasta = null, solto = null, fim = false, t0 = 0;
    const humano = () => !fim && !anim && (vez === 0 || ctx.dois) && !ctx.travado;
    const S0 = () => C.escala(p.w + 2, p.h + 2, 30), segue = () => S0() < 23;
    const opcoes = () => { const c = jog[vez].carro; return R.acoes(p, c).filter(([ax, ay]) => c.vx + ax || c.vy + ay).map(([ax, ay]) => ({ ax, ay, x: c.x + c.vx + ax, y: c.y + c.vy + ay, m: R.mover(p, c, ax, ay) })); };
    let ops = [];
    const cena = {
      w: p.w + 2, h: p.h + 2, smax: 30, margens: true, fundoM: 1, fundo: (S) => L.pista(p, S, 2),
      foco(a) {
        if (fim || !segue()) return null; if (solto) return solto;
        const j = jog[vez], c = anim ? j.pos : j.carro, s = 29, adiante = R.ponto(p, (j.carro.s || 0) + 5), mx = a.w / s / 2 - 1, my = a.h / s / 2 - 1;
        const x = c.x + (c.vx || 0) * 0.7 + (adiante.x - c.x) * 0.35 + 1, y = c.y + (c.vy || 0) * 0.7 + (adiante.y - c.y) * 0.35 + 1, lim = (v, m, t) => (t <= m * 2 ? t / 2 : Math.min(t - m, Math.max(m, v)));
        return { s, x: lim(x, mx, p.w + 2), y: lim(y, my, p.h + 2) };
      },
      down(x, y, e) { x--; y--; if (fim) return; const o = humano() && perto(x, y); if (o) { sel = o; C.riscoCurto(0.2, 1.4); vibrar(6, 40); } else arrasta = { x: e.clientX, y: e.clientY, cx: C.cam.ax, cy: C.cam.ay }; },
      move(x, y, e) { x--; y--; if (sel) { const o = perto(x, y, true); if (o !== sel) { sel = o || { fora: true }; if (o) vibrar(5, 30); } } else if (arrasta && segue()) { solto = { s: C.cam.as, x: arrasta.cx - (e.clientX - arrasta.x) / C.cam.s, y: arrasta.cy - (e.clientY - arrasta.y) / C.cam.s }; C.enquadrar(); C.cam.x = C.cam.ax; C.cam.y = C.cam.ay; } },
      up() { const s = sel; sel = arrasta = null; if (s && !s.fora && humano()) jogar(s.ax, s.ay); }, cancel() { sel = arrasta = null; },
      sobre(x, y) { cena.mira = humano() ? perto(x - 1, y - 1) : null; },
      tecla(k) { const i = '789456123'.indexOf(k), s = { ArrowUp: 1, ArrowLeft: 3, ArrowRight: 5, ArrowDown: 7, Enter: 4, ' ': 4 }[k], q = i >= 0 && k.length === 1 ? i : s; if (q == null || !humano()) return false; const a = R.ACEL[q]; if (ops.some((o) => o.ax === a[0] && o.ay === a[1])) jogar(...a); return true; },
      cima(g, S, agora, dt) { g.save(); g.translate(1, 1); const v = desenha(g, S, agora, dt); g.restore(); return v; },
    };
    function perto(x, y, preso) { let m = null; for (const o of ops) { const d = dist(o.x, o.y, x, y); if (!m || d < m.d) m = { d, o }; } return m && m.d < (preso ? 2.6 : 1.5) ? m.o : null; }
    function turno() { solto = null; ops = opcoes(); ctx.vez(vez); C.enquadrar(); if (!humano() && !fim) ctx.pensar(jog[vez].pos, () => jogar(...R.computador(p, jog[vez].carro, ctx.quem, jog[vez].mem)), 260); }
    function jogar(ax, ay) {
      const j = jog[vez], de = { ...j.carro }, m = R.mover(p, j.carro, ax, ay), vel = Math.hypot(de.vx + ax, de.vy + ay); solto = null; cena.mira = null;
      anim = { t: 0, d: C.calmo ? 0.05 : 0.3 + Math.min(vel, 6) * 0.045, de, para: m.bateu ? { x: m.onde[0], y: m.onde[1] } : m.carro, m, vel, alvo: vel ? Math.atan2(de.vy + ay, de.vx + ax) : j.ang }; if (vel < 2) C.riscoCurto(0.4, 1.2); vibrar(10, 60); C.enquadrar(); C.pedir();
    }
    const des = (v) => v.map(([x, y]) => [x + 1, y + 1]);
    function chegou() {
      const j = jog[vez], a = anim, m = a.m; anim = null; j.n++; j.carro = m.carro; j.pos = { ...m.carro }; const itens = [], q = j.rastro[j.rastro.length - 1];
      if (a.vel) itens.push({ k: 'caneta', v: des(L.mao(q, [a.para.x, a.para.y], j.n + j.i * 50, 0)), cor: j.cor, larg: 0.13, s: j.n });
      if (m.bateu) {
        som('quebra', { v: 0.8 }); vibrar(60, 200); C.lascas(a.para.x + 1, a.para.y + 1, j.cor, 14); j.rastro.push([a.para.x, a.para.y]);
        const b = []; for (let i = 0; i < 26; i++) b.push([a.para.x + 1 + Math.cos(i * 1.7) * (0.2 + i % 5 * 0.11), a.para.y + 1 + Math.sin(i * 2.3) * (0.2 + i % 3 * 0.14)]); C.jaRiscado(itens.splice(0)); C.riscar([{ k: 'lapis', v: b, cor: GRAF, larg: 0.09, alfa: 0.85, s: j.n }], { vel: 2 }); ctx.fala(vez === 0 ? 'batevoce' : 'bate');
      }
      itens.push({ k: 'ponto', x: m.carro.x + 1, y: m.carro.y + 1, r: 0.15, cor: j.cor }); C.jaRiscado(itens); j.rastro.push([m.carro.x, m.carro.y]);
      if (m.fim) { j.tempo = j.n - 1 + m.frac; som('folha', { v: 0.25, tom: 1.5 }); }
      if (vez === 1 && (j.tempo != null || jog[0].tempo != null) || j.n > 250) return acabar();
      vez = 1 - vez; if (vez === 0 && jog[0].tempo != null) return acabar(); turno();
    }
    function acabar() { fim = true; const a = jog[0].tempo ?? 1e9, b = jog[1].tempo ?? 1e9; t0 = performance.now() + 500; ctx.foto(); C.enquadrar(); C.apagar((o) => o.k === 'caneta' || o.k === 'ponto'); ctx.fim(Math.abs(a - b) < 0.05 ? -1 : a < b ? 0 : 1); }
    function desenha(g, S, agora, dt) {
      if (fim) {
        const m = Math.max(...jog.map((j) => j.rastro.length)), u = C.calmo ? m : Math.max(0, agora - t0) / 230 % (m + 6); for (const j of jog) if (j.rastro.length > 1) correndo(g, j.rastro, Math.min(u, j.rastro.length - 1), j.cor, S); return !C.calmo;
      }
      let vivo = false; const j = jog[vez];
      if (anim) {
        const a = anim; a.t += dt; const u = Math.min(1, a.t / a.d), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; j.pos = { x: a.de.x + (a.para.x - a.de.x) * e, y: a.de.y + (a.para.y - a.de.y) * e, vx: 0, vy: 0 };
        let d = a.alvo - j.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); j.ang += d * (1 - Math.pow(1e-7, dt)); if (a.vel >= 2 && u < 0.9) C.chiar(0.25 + a.vel * 0.08, 1 + a.vel * 0.07);
        if (a.vel) { const q = j.rastro[j.rastro.length - 1]; L.caneta(g, L.mao(q, [j.pos.x, j.pos.y], j.n + 1 + j.i * 50, 0), { cor: j.cor, larg: 0.13, S, semente: j.n + 1 }); }
        if (u >= 1) chegou(); vivo = true;
      }
      if (humano()) {
        const c = j.carro, cx = c.x + c.vx, cy = c.y + c.vy, foco = sel && !sel.fora ? sel : cena.mira;
        if (c.vx || c.vy) { g.setLineDash([0.25, 0.3]); g.strokeStyle = j.cor; g.globalAlpha = 0.6; g.lineWidth = 0.07; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(cx, cy); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
        for (const o of ops) if (o !== foco) { if (o.m.bateu) { for (const q of [1, -1]) L.caneta(g, [[o.x - 0.2, o.y - 0.2 * q], [o.x, o.y], [o.x + 0.2, o.y + 0.2 * q]], { cor: '#b9493e', larg: 0.09, S }); } else carroAnel(g, o.x, o.y, o.m.fim ? 0.38 : 0.29, j.cor, S, o.m.fim ? '#ffd84a' : null); }
        if (foco) { g.globalAlpha = 0.5; L.risco(g, L.reta([c.x, c.y], [foco.x, foco.y]), { cor: j.cor, larg: 0.12, S, alfa: 0.55 }); g.globalAlpha = 1; carroAnel(g, foco.x, foco.y, 0.5, foco.m.bateu ? '#b9493e' : j.cor, S, foco.m.bateu ? '#fbe0da' : '#ffd84a'); }
        else if (ctx.i === 0 && j.n < 3 && !ctx.dois && !fim) { const o = ops.reduce((a, b) => (b.y < a.y ? b : a)); vivo = dedo(g, S, [o.x + 1.6, o.y + 1.6], [o.x, o.y], agora) || vivo; }
      }
      const onde = (q) => (anim && q === j ? q.pos : q.carro), junto = dist(onde(jog[0]).x, onde(jog[0]).y, onde(jog[1]).x, onde(jog[1]).y) < 0.8;
      for (const q of [...jog].sort((a, b) => (a === j) - (b === j))) { const o = onde(q), d = junto ? (q.i ? 0.34 : -0.34) : 0; L.carro(g, o.x - Math.sin(q.ang) * d, o.y + Math.cos(q.ang) * d, q.ang, q.cor, S, { escala: q === j ? 0.86 : 0.8 }); }
      return vivo;
    }
    cena.pistaR = p; cena.comecar = turno; cena.adiantar = (n) => { for (let i = 0; i < n || vez; i++) { jogar(...R.computador(p, jog[vez].carro, 'bea', jog[vez].mem, ctx.r)); chegou(); } }; cena.estado = () => ({ jog, vez, fim, ops, humano: humano(), de: 1 }); return cena;
  }

  // ======================================================= PONTINHOS
  function pontinhos(ctx) {
    const R = Pontinhos, e = R.novo(ctx.fase), q = 3, m = 1.5, w = e.w * q + m * 2, h = e.h * q + m * 2, k = 24 / C.escala(w, h, 30), cores = [AZUL, ctx.cor]; let sel = -1;
    const pt = ([x, y]) => [m + x * q, m + y * q], linha = (l, cor, s = l) => { const [a, b] = R.pontas(e, l).map(pt); return { k: 'caneta', v: L.mao(a, b, s, 0.1), cor, larg: 0.17 * k, s }; };
    const humano = () => !e.fim && (e.vez === 0 || ctx.dois) && !ctx.travado;
    function perto(x, y) { let b = null; for (const l of R.livres(e)) { const [[ax, ay], [bx, by]] = R.pontas(e, l).map(pt), t = Math.max(0.12, Math.min(0.88, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (q * q))), d = dist(x, y, ax + (bx - ax) * t, ay + (by - ay) * t); if (!b || d < b.d) b = { d, l }; } return b && b.d < 1.5 ? b.l : -1; }
    const estrela = (x, y, r, cor) => Array.from({ length: 5 }, (_, i) => { const a = (j) => [x + Math.cos(-Math.PI / 2 + j * Math.PI * 0.8) * r, y + Math.sin(-Math.PI / 2 + j * Math.PI * 0.8) * r]; return { k: 'lapis', v: L.mao(a(i), a(i + 1), i + x, 0.05), cor, larg: 0.12 * k, s: i }; });
    const quadro = [];
    for (let y = 0; y <= e.h; y++) for (let x = 0; x <= e.w; x++) { const usa = [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]].some(([a, b]) => a >= 0 && b >= 0 && a < e.w && b < e.h && e.caixas[b * e.w + a]); if (usa) quadro.push({ k: 'ponto', x: m + x * q, y: m + y * q, r: 0.2 * k }); }
    e.caixas.forEach((c) => { if (c?.v > 1) quadro.push(estrela(...pt([c.x + 0.5, c.y + 0.5]), 0.62, '#c98a12')); });
    function jogar(l) {
      const r = R.jogar(e, l); if (!r) return; const itens = [linha(l, cores[r.quem])]; vibrar(10, 60);
      for (const i of r.fechou) { const c = e.caixas[i], [x, y] = pt([c.x, c.y]); itens.push({ k: 'lapis', v: L.vaivem(x + 0.28, y + 0.28, q - 0.56, q - 0.56, 0.5 * k, i + 1), cor: cores[r.quem], larg: 0.17 * k, alfa: 0.8, s: i }); if (c.v > 1) itens.push(estrela(x + q / 2, y + q / 2, 0.75, '#2f313a')); }
      if (r.fechou.length) { vibrar(22, 120); ctx.tic(r.quem ? 0 : e.pontos[0] - 1); }
      C.riscar(itens, { quem: r.quem && !ctx.dois ? 1 : 0, aoFim: () => { ctx.placar(...e.pontos); if (r.fechou.length) ctx.fala(r.quem ? 'ponto' : 'leva'); if (e.fim) return ctx.fim(R.vencedor(e)); turno(); } });
    }
    function turno() { ctx.vez(e.vez); if (!humano() && !e.fim) ctx.pensar({ x: w / 2, y: h / 2 }, () => jogar(R.computador(e, ctx.quem)), e.dono.some((d) => d >= 0) && C.tracos.length % 3 ? 260 : 420); }
    return { w, h, smax: 30, quadro, adiantar(n) { for (let i = 0; i < n || (e.vez && !e.fim); i++) jogar(R.computador(e, 'bea', ctx.r)); }, comecar() { ctx.placar(0, 0); turno(); }, estado: () => ({ e, pt, humano: humano() }),
      down(x, y) { if (humano()) { sel = perto(x, y); if (sel >= 0) { C.riscoCurto(0.22, 1.3); vibrar(5, 40); } } }, move(x, y) { if (humano() && sel !== -1) { const n = perto(x, y); if (n !== sel) { sel = n < 0 ? -2 : n; if (n >= 0) vibrar(4, 30); } } }, up() { const l = sel; sel = -1; if (l >= 0 && humano()) jogar(l); }, cancel() { sel = -1; }, sobre(x, y) { this.mira = humano() ? perto(x, y) : -1; },
      cima(g, S, agora) { const l = sel >= 0 ? sel : this.mira ?? -1; if (l >= 0 && !e.feita[l] && humano()) { const o = linha(l, cores[e.vez]); o.alfa = 0.45; o.larg *= 1.2; L.item(g, o, S); for (const p of R.pontas(e, l).map(pt)) { g.fillStyle = cores[e.vez]; g.beginPath(); g.arc(p[0], p[1], 0.27 * k, 0, 7); g.fill(); } } else if (ctx.i === 0 && humano() && !C.ocupado && e.pontos[0] + e.pontos[1] < 1 && R.livres(e).length > 7) { const f = R.livres(e).find((z) => e.vizinhas[z].some((b) => R.lados(e, b) === 3)) ?? R.livres(e)[0], [a, b] = R.pontas(e, f).map(pt); return dedo(g, S, a, b, agora); } } };
  }

  // ======================================================= FUTEBOL
  function futebol(ctx) {
    const R = Futebol, e = R.novo(ctx.fase), q = 2, m = 1, w = e.w * q + m * 2, h = (e.h + 2) * q + m, k = 24 / C.escala(w, h, 32), cores = [AZUL, ctx.cor], pt = (x, y) => [m + x * q, m / 2 + (y + 1) * q], meio = e.w / 2;
    const bola = { x: 0, y: 0, vx: 0, vy: 0, a: 0, pulo: 0 }; [bola.x, bola.y] = pt(e.x, e.y); let alvo = [bola.x, bola.y], sel = null, passos = [];
    const humano = () => !e.fim && (e.vez === 0 || ctx.dois) && !ctx.travado && !passos.length;
    const lp = (a, b, o = {}) => ({ k: 'lapis', v: L.mao(pt(...a), pt(...b), a[0] * 3 + a[1] * 7 + b[0], 0.12), larg: 0.15 * k, cor: GRAF, s: a[0] + b[1], ...o }), H = e.h, Wc = e.w, quadro = [];
    for (let y = 0; y <= H; y++) for (let x = 0; x <= Wc; x++) quadro.push({ k: 'ponto', x: pt(x, y)[0], y: pt(x, y)[1], r: 0.08 * k, cor: '#7b8090' });
    quadro.push(lp([meio - 1, 0], [0, 0]), lp([0, 0], [0, H]), lp([0, H], [meio - 1, H]), lp([meio + 1, H], [Wc, H]), lp([Wc, H], [Wc, 0]), lp([Wc, 0], [meio + 1, 0]));
    for (const [y0, y1, cor] of [[0, -1, AZUL], [H, H + 1, ctx.cor]]) { quadro.push(lp([meio - 1, y0], [meio - 1, y1]), lp([meio - 1, y1], [meio + 1, y1]), lp([meio + 1, y1], [meio + 1, y0])); const [a, b] = pt(meio - 1, Math.min(y0, y1)); quadro.push({ k: 'lapis', v: L.vaivem(a + 0.15, b + 0.15, q * 2 - 0.3, q - 0.3, 0.5, y0 + 2), cor, larg: 0.12 * k, alfa: 0.5 }); }
    if (H % 2 === 0) quadro.push(lp([0, H / 2], [Wc, H / 2], { larg: 0.09 * k, alfa: 0.35 }), { k: 'lapis', v: L.roda(...pt(meio, H / 2), q * 0.95, 4), cor: GRAF, larg: 0.09 * k, alfa: 0.35 });
    for (const [a, b] of e.muros) quadro.push(lp(a, b, { larg: 0.34 * k, cor: '#2f313a' }));
    function perto(x, y) { const [bx, by] = pt(e.x, e.y); let b = null; for (const s of R.saidas(e)) { const [ax, ay] = pt(...s), d = dist(x, y, ax, ay); if (!b || d < b.d) b = { d, s }; } if (!b) return null; if (dist(x, y, bx, by) < q * 0.42) return null; return b.d < q * 1.1 || dist(x, y, bx, by) < q * 2.4 && b.d < q * 1.6 ? b.s : null; }
    function andar(s) {
      const de = pt(e.x, e.y), r = R.jogar(e, ...s); if (!r) return; const ate = pt(...s); vibrar(12, 80); som('batida', { v: 0.35, tom: 1.5, corte: 4500 }); bola.vx = (ate[0] - de[0]) * 3; bola.vy = (ate[1] - de[1]) * 3; alvo = ate;
      C.riscar([{ k: 'caneta', v: L.mao(de, ate, s[0] * 7 + s[1], 0), cor: cores[r.quem], larg: 0.17 * k, s: s[0] + s[1] }], { quem: r.quem && !ctx.dois ? 1 : 0, vel: 0.8, aoFim: () => {
        if (r.quicou) { som('trave', { v: 0.4, tom: 1.3 }); bola.pulo = 1; }
        if (e.fim) { passos = []; if (e.motivo === 'gol') { som('papel', { v: 0.8 }); C.lascas(...ate, cores[e.vencedor], 18); vibrar(50, 180); } return ctx.fim(e.vencedor); }
        if (r.quicou && Math.random() < 0.4) ctx.fala(r.quem ? 'ponto' : 'leva');
        if (passos.length) return andar(passos.shift()); turno();
      } });
    }
    function turno() { ctx.vez(e.vez); if (!e.fim && !(e.vez === 0 || ctx.dois)) ctx.pensar({ x: alvo[0], y: alvo[1] }, () => { passos = R.computador(e, ctx.quem); andar(passos.shift()); }, 420); }
    return { w, h, smax: 32, quadro, comecar: turno, adiantar(n) { for (let i = 0; i < n || (e.vez && !e.fim); i++) { passos = R.computador(e, 'bea', ctx.r); andar(passos.shift()); } passos = []; [bola.x, bola.y] = alvo; bola.vx = bola.vy = bola.pulo = 0; }, estado: () => ({ e, pt, humano: humano() }),
      down(x, y) { if (!humano()) return; if (dist(x, y, ...pt(e.x, e.y)) < q * 2.3) { sel = { s: perto(x, y) }; vibrar(5, 40); } }, move(x, y) { if (sel) { const n = perto(x, y); if (String(n) !== String(sel.s)) { sel.s = n; if (n) vibrar(5, 30); } } }, up() { const s = sel?.s; sel = null; if (s && humano()) andar(s); }, cancel() { sel = null; }, sobre(x, y) { this.mira = humano() && dist(x, y, ...pt(e.x, e.y)) < q * 2 ? perto(x, y) : null; },
      cima(g, S, agora, dt) {
        let vivo = false; const s = sel ? sel.s : this.mira;
        if (humano() && !C.ocupado) {
          for (const o of R.saidas(e)) { const [x, y] = pt(...o), aqui = s && s[0] === o[0] && s[1] === o[1], quica = o[1] >= 0 && o[1] <= e.h && R.quica(e, ...o); g.globalAlpha = aqui ? 1 : 0.75; g.fillStyle = aqui || quica ? '#ffd84a' : '#fdfdfa'; g.beginPath(); g.arc(x, y, (aqui ? 0.42 : 0.24) * k, 0, 7); g.fill(); L.caneta(g, L.roda(x, y, (aqui ? 0.42 : 0.24) * k, x + y), { cor: cores[e.vez], larg: 0.08 * k, S }); }
          g.globalAlpha = 1; if (s) L.caneta(g, L.reta(pt(e.x, e.y), pt(...s)), { cor: cores[e.vez], larg: 0.15 * k, S, alfa: 0.4 }); else if (ctx.i === 0 && e.linhas.size < 5) { const o = R.saidas(e).reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && Math.abs(b[0] - meio) < Math.abs(a[0] - meio)) ? b : a)); vivo = dedo(g, S, pt(e.x, e.y), pt(...o), agora); }
        }
        // bola de papel: mola amortecida até o ponto
        let resto = Math.min(dt, 0.05); while (resto > 0) { const hh = Math.min(1 / 240, resto); resto -= hh; bola.vx += ((alvo[0] - bola.x) * 420 - bola.vx * 34) * hh; bola.vy += ((alvo[1] - bola.y) * 420 - bola.vy * 34) * hh; bola.x += bola.vx * hh; bola.y += bola.vy * hh; bola.a += (bola.vx - bola.vy) * hh * 0.9; }
        if (C.calmo) { [bola.x, bola.y] = alvo; bola.vx = bola.vy = 0; } if (dist(bola.x, bola.y, ...alvo) > 0.01 || Math.abs(bola.vx) + Math.abs(bola.vy) > 0.05) vivo = true;
        bola.pulo = Math.max(0, bola.pulo - dt * 4); if (bola.pulo) vivo = true; const r = 0.46 * k * (1 + Math.sin(bola.pulo * Math.PI) * 0.3), alto = Math.sin(bola.pulo * Math.PI) * 0.5;
        g.save(); g.fillStyle = 'rgba(35,38,60,.25)'; g.beginPath(); g.ellipse(bola.x + 0.12 + alto * 0.5, bola.y + 0.16 + alto * 0.7, r, r * 0.95, 0, 0, 7); g.fill(); g.translate(bola.x, bola.y - alto); g.rotate(bola.a);
        const v = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2, z = r * (0.92 + (i * 37 % 5) * 0.035); return [Math.cos(a) * z, Math.sin(a) * z]; }); g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = 'rgba(70,80,120,.16)'; g.beginPath(); g.moveTo(...v[1]); for (const i of [2, 3, 4, 5]) g.lineTo(...v[i]); g.lineTo(0, r * 0.1); g.fill();
        L.caneta(g, [...v, v[0]], { cor: '#2f313a', larg: 0.09 * k, S }); L.caneta(g, [v[7], [-r * 0.1, -r * 0.1], v[2]], { cor: '#7b8090', larg: 0.05 * k, S }); L.caneta(g, [v[10], [r * 0.25, -r * 0.2], [-r * 0.1, -r * 0.1]], { cor: '#7b8090', larg: 0.05 * k, S }); g.restore();
        return vivo;
      } };
  }

  // ======================================================= VELHA
  function velha(ctx) {
    const R = Velha, e = R.novo({ simples: ctx.fase.simples, cafe: ctx.fase.cafe }), sim = e.simples, q = sim ? 4 : 2, vao = 0.9, m = 0.7, lado = q * 3, w = (sim ? lado : lado * 3 + vao * 2) + m * 2, h = w, k = 24 / C.escala(w, h, 28), cores = [AZUL, ctx.cor]; let sel = -1, luz = { x: 0, y: 0, w: w, h: h, a: 0 };
    const bo = (b) => [m + (b % 3) * (lado + vao), m + ((b / 3) | 0) * (lado + vao)], cel = (n) => { const [x, y] = bo((n / 9) | 0), i = n % 9; return [x + (i % 3 + 0.5) * q, y + (((i / 3) | 0) + 0.5) * q]; };
    const humano = () => !e.fim && (e.vez === 0 || ctx.dois) && !ctx.travado, quadro = [];
    if (!sim) for (const t of [1, 2]) { const p = m + t * lado + (t - 0.5) * vao; quadro.push({ k: 'lapis', v: L.mao([p, m], [p, h - m], t, 0.2), cor: '#2f313a', larg: 0.26 * k, s: t }, { k: 'lapis', v: L.mao([m, p], [w - m, p], t + 5, 0.2), cor: '#2f313a', larg: 0.26 * k, s: t + 2 }); }
    for (let b = 0; b < (sim ? 1 : 9); b++) { if (e.cafe.includes(b)) continue; const [x, y] = bo(b), z = sim ? 0 : 0.25; for (const t of [1, 2]) quadro.push({ k: 'lapis', v: L.mao([x + t * q, y + z], [x + t * q, y + lado - z], b * 5 + t, 0.1), cor: GRAF, larg: (sim ? 0.18 : 0.11) * k, s: b + t }, { k: 'lapis', v: L.mao([x + z, y + t * q], [x + lado - z, y + t * q], b * 7 + t + 3, 0.1), cor: GRAF, larg: (sim ? 0.18 : 0.11) * k, s: b * 2 + t }); }
    const marca = (x, y, r, quem, o) => (quem === 0 ? [{ k: 'caneta', v: L.mao([x - r, y - r], [x + r, y + r], x + y, 0.1), cor: cores[0], s: x, ...o }, { k: 'caneta', v: L.mao([x + r, y - r], [x - r, y + r], x * 2 + y, 0.1), cor: cores[0], s: y, ...o }] : [{ k: 'caneta', v: L.roda(x, y, r * 1.05, x + y), cor: cores[1], s: x + y, ...o }]);
    const alvoLuz = () => { if (sim) return null; if (e.alvo < 0) return { x: m - 0.2, y: m - 0.2, w: w - 2 * m + 0.4, h: h - 2 * m + 0.4 }; const [x, y] = bo(e.alvo); return { x: x - 0.25, y: y - 0.25, w: lado + 0.5, h: lado + 0.5 }; };
    const perto = (x, y) => { let b = -1, d0 = q * 0.8; for (const n of R.jogadas(e)) { const d = dist(x, y, ...cel(n)); if (d < d0) { d0 = d; b = n; } } return b; };
    function jogar(n) {
      const r = R.jogar(e, n); if (!r) return; vibrar(10, 60); const itens = [marca(...cel(n), q * 0.29, r.quem, { larg: (sim ? 0.24 : 0.16) * k })];
      if (r.ganhou) { const [x, y] = bo(r.b); if (sim) { const a = cel(r.ganhou[0]), b = cel(r.ganhou[2]); itens.push({ k: 'lapis', v: L.mao(a, b, 3, 0.9), cor: cores[r.quem], larg: 0.4 * k, alfa: 0.8 }); } else itens.push(marca(x + lado / 2, y + lado / 2, lado * 0.4, r.quem, { k: 'lapis', larg: 0.5 * k })); vibrar(24, 130); if (!r.quem) ctx.tic(2); }
      if (r.cheio && !sim) { const [x, y] = bo(r.b); itens.push({ k: 'lapis', v: L.vaivem(x + 0.3, y + 0.3, lado - 0.6, lado - 0.6, 0.8, r.b), cor: '#8a8d96', larg: 0.16 * k, alfa: 0.5 }); }
      if (e.fim && e.trio && !sim) { const c = (b) => { const [x, y] = bo(b); return [x + lado / 2, y + lado / 2]; }; itens.push({ k: 'lapis', v: L.mao(c(e.trio[0]), c(e.trio[2]), 9, 3), cor: cores[r.quem], larg: 0.6 * k }); }
      C.riscar(itens, { quem: r.quem && !ctx.dois ? 1 : 0, aoFim: () => { if (r.ganhou && !e.fim) ctx.fala(r.quem ? 'ponto' : 'leva'); if (e.fim) return ctx.fim(e.vencedor); turno(); } });
    }
    function turno() { ctx.vez(e.vez); if (!humano() && !e.fim) { const [x, y] = e.alvo >= 0 ? bo(e.alvo).map((v) => v + lado / 2) : [w / 2, h / 2]; ctx.pensar({ x, y }, () => jogar(R.computador(e, ctx.quem)), 480); } C.pedir(); }
    return { w, h, smax: 28, quadro, adiantar(n) { for (const c of [4, 1, 8, 0].slice(0, n)) jogar(c); }, estado: () => ({ e, cel, humano: humano() }), comecar: turno,
      fundo(S) { const c = L.tela(w * S, h * S), g = c.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0); for (const b of e.cafe) { const [x, y] = bo(b), X = x + lado / 2, Y = y + lado / 2; for (const [r, a, l] of [[2.7, 0.42, 0.13], [2.74, 0.3, 0.24], [2.56, 0.16, 0.12]]) { g.fillStyle = `rgba(122,74,32,${a})`; g.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= 90; i++) { const u = (s > 0 ? i : 90 - i) / 90 * Math.PI * 2, z = r + s * l * (0.55 + Math.sin(u * 2 + r * 9) * 0.35 + Math.sin(u * 5 + r) * 0.14) + Math.sin(u * 3) * 0.03; g[i ? 'lineTo' : 'moveTo'](X + Math.cos(u) * z, Y + Math.sin(u) * z); } g.fill('evenodd'); } g.fillStyle = 'rgba(150,96,44,.09)'; g.beginPath(); g.arc(X, Y, 2.6, 0, 7); g.fill(); for (const [a, d, r] of [[0.7, 3.2, 0.16], [2.4, 3.15, 0.1], [2.7, 1.2, 0.22]]) { g.fillStyle = 'rgba(122,74,32,.4)'; g.beginPath(); g.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, r, 0, 7); g.fill(); } } return c; }, fundoM: 1e-9,
      down(x, y) { if (humano()) { sel = perto(x, y); if (sel >= 0) { C.riscoCurto(0.2, 1.4); vibrar(5, 40); } } }, move(x, y) { if (sel !== -1) { const n = perto(x, y); if (n !== sel) sel = n < 0 ? -2 : n; } }, up() { const n = sel; sel = -1; if (n >= 0 && humano()) jogar(n); }, cancel() { sel = -1; }, sobre(x, y) { this.mira = humano() ? perto(x, y) : -1; },
      baixo(g, S, agora) { // marca-texto no tabuleiro da vez
        const a = alvoLuz(); if (!a || e.fim) return false; const z = C.calmo ? 1 : 0.16; let d = 0; for (const c of ['x', 'y', 'w', 'h']) { luz[c] += (a[c] - luz[c]) * z; d += Math.abs(a[c] - luz[c]); } luz.a += ((e.alvo < 0 ? (e.n ? 0.24 : 0) : e.vez === 0 || ctx.dois ? 0.55 : 0.22) - luz.a) * z;
        g.globalAlpha = luz.a; g.fillStyle = '#ffe14d'; const n = Math.max(3, Math.round(luz.h / 1.5)), p = luz.h / n; for (let i = 0; i < n; i++) { const o = Math.sin(i * 2.3) * 0.18; g.beginPath(); g.roundRect(luz.x + o, luz.y + i * p - 0.05, luz.w + Math.cos(i * 1.7) * 0.15, p + 0.1, 0.2); g.fill(); } g.globalAlpha = 1; return d > 0.02;
      },
      cima(g, S, agora) { const n = sel >= 0 ? sel : this.mira ?? -1; if (n >= 0 && humano() && e.c[n] < 0) { for (const o of marca(...cel(n), q * 0.29, e.vez, { larg: 0.16 * k * (sim ? 1.5 : 1), alfa: 0.35 })) L.item(g, o, S); if (!sim && ctx.i < 3 && e.g[n % 9] < 0) { const [x, y] = bo(n % 9); g.setLineDash([0.5, 0.4]); g.strokeStyle = '#c98a12'; g.lineWidth = 0.16 * k; g.strokeRect(x - 0.2, y - 0.2, lado + 0.4, lado + 0.4); g.setLineDash([]); } } else if (sim && humano() && !C.ocupado && e.n < 2) { const j = R.jogadas(e).includes(4) ? 4 : R.jogadas(e)[0], c = cel(j); return dedo(g, S, [c[0] + 1.5, c[1] + 1.5], c, agora); } } };
  }

  // ======================================================= BATALHA NAVAL
  function navio(c, n, x0, y0, q, cor, k, cheio) { // casco de mão com proa, cabine e canhões
    const pe = c.length > 1 && c[1] - c[0] === n, a = c[0], t = c.length, X = x0 + (a % n) * q, Y = y0 + ((a / n) | 0) * q, comp = t * q, g = q * 0.13, f = ([u, v]) => (pe ? [X + v, Y + u] : [X + u, Y + v]);
    const casco = [[g, q * 0.3], [q * 0.32, g], [comp - q * 0.55, g], [comp - q * 0.25, q * 0.24], [comp - g * 0.5, q * 0.5], [comp - q * 0.25, q * 0.76], [comp - q * 0.55, q - g], [q * 0.32, q - g], [g, q * 0.7], [g, q * 0.3]].map(f), sai = [], s = a + 1;
    if (cheio) sai.push({ k: 'cheio', v: casco, cor: '#fbfbf7' }, { k: 'lapis', v: L.vaivem(...(pe ? [X + q * 0.2, Y + q * 0.25, q * 0.6, comp - q * 0.6] : [X + q * 0.25, Y + q * 0.2, comp - q * 0.6, q * 0.6]), 0.4 * Math.max(k, q / 3), s), cor, larg: 0.1 * k, alfa: 0.55, s });
    const v = []; for (let i = 1; i < casco.length; i++) for (let j = 0; j < 3; j++) v.push([casco[i - 1][0] + (casco[i][0] - casco[i - 1][0]) * j / 3, casco[i - 1][1] + (casco[i][1] - casco[i - 1][1]) * j / 3]); v.push(casco[0]); sai.push({ k: 'caneta', v, cor, larg: 0.12 * k, s });
    for (let i = 0; i < t; i++) sai.push({ k: 'caneta', v: L.roda(...f([(i + 0.5) * q, q * 0.5]), q * (i === (t >> 1) ? 0.2 : 0.12), s + i), cor, larg: 0.09 * k, s: i }); return sai;
  }
  function naval(ctx, meus) {
    const R = Naval, f = ctx.fase, n = f.n, cores = [AZUL, ctx.cor]; if (!meus && !f.pronta) return estaleiro(ctx);
    const larga = C.P.deitado, q = 2, p = larga ? 1.3 : 1, w = larga ? n * q + n * p + 2.4 : Math.max(n * q + 1, 13), h = larga ? n * q + 1 : n * q + n * p + 2, k = 24 / C.escala(w, h, 30), e = R.novo(f, meus || R.sortear(f, ctx.r), R.sortear(f, ctx.r));
    const o = [[larga ? 0.5 : (w - n * q) / 2, 0.5, q], [larga ? n * q + 1.7 : (w - n * p) / 2, larga ? (h - n * p) / 2 : n * q + 1.6, p]], cel = (m, i) => { const [x, y, z] = o[m]; return [x + (i % n + 0.5) * z, y + (((i / n) | 0) + 0.5) * z]; }; let sel = -1; const ondas = [];
    const humano = () => !e.fim && e.vez === 0 && !ctx.travado, quadro = [], grade = mar(o[0], n, k, 1).concat(mar(o[1], n, k, 0.6)); quadro.push(grade);
    for (const m of [0, 1]) for (const i of f.ilhas || []) quadro.push(ilha(...cel(m, i), o[m][2], k, i)); for (const v of e.mar[1].navios) quadro.push(navio(v.c, n, ...o[1], AZUL, k * 0.7, true));
    const perto = (x, y) => { const [a, b, z] = o[0], i = Math.floor((x - a) / z), j = Math.floor((y - b) / z); if (i < 0 || j < 0 || i >= n || j >= n) return -1; const c = j * n + i; return e.mar[0].t[c] ? -1 : c; };
    const agua = (m, i, leve) => ({ k: 'caneta', v: Array.from({ length: 9 }, (_, j) => { const [x, y] = cel(m, i), z = o[m][2]; return [x + (j / 8 - 0.5) * z * 0.5, y + Math.sin(j / 8 * Math.PI * 4) * z * 0.09]; }), cor: leve ? '#9db4d6' : '#4f7fc4', larg: (leve ? 0.09 : 0.13) * k * (m ? 0.75 : 1), s: i });
    function atirar(i) {
      const r = R.jogar(e, i); if (!r) return; const m = r.quem, [x, y] = cel(m, i), z = o[m][2], itens = [];
      if (r.acertou) { for (const d of [1, -1]) itens.push({ k: 'lapis', v: L.mao([x - z * 0.32, y - z * 0.32 * d], [x + z * 0.32, y + z * 0.32 * d], i + d, 0.1), cor: '#b8322a', larg: 0.3 * k * (m ? 0.6 : 1), s: i }); }
      else itens.push(agua(m, i));
      if (r.afundou) { if (m === 0) itens.push(navio(r.afundou.c, n, ...o[0], ctx.cor, k, false)); itens.push(r.volta.map((j) => agua(m, j, true))); }
      const q0 = r.acertou ? 'bomba' : 'agua'; som(q0, { v: r.afundou ? 0.75 : r.acertou ? 0.5 : 0.4, corte: r.acertou ? 2400 : 5000, tom: m ? 1.15 : 1 }); vibrar(r.acertou ? 35 : 8, r.acertou ? 160 : 50); ondas.push({ x, y, t: 0, z, cor: r.acertou ? '#b8322a' : '#4f7fc4', d: r.afundou ? 1 : 0.6 }); if (r.acertou) C.lascas(x, y, m ? AZUL : ctx.cor, r.afundou ? 22 : 9);
      C.riscar(itens, { quem: m ? 1 : 0, vel: r.afundou ? 1.6 : 1, aoFim: () => { placar(); if (r.afundou) ctx.fala(m ? 'ponto' : 'leva'); else if (!r.acertou && m && Math.random() < 0.3) ctx.fala('agua'); if (e.fim) { if (e.vencedor === 1) C.riscar(e.mar[0].navios.filter((v) => v.ac < v.c.length).map((v) => navio(v.c, n, ...o[0], ctx.cor, k, false)), { quem: 1 }); return ctx.fim(e.vencedor); } turno(); } });
    }
    const placar = () => ctx.placar(...e.mar.map((m) => m.navios.filter((v) => v.ac === v.c.length).length));
    function turno() { ctx.vez(e.vez); if (!humano() && !e.fim) { const [x, y] = [o[1][0] + n * p / 2, o[1][1] + n * p / 2]; ctx.pensar({ x, y }, () => atirar(R.computador(e, ctx.quem)), 520); } }
    return { w, h, smax: 30, quadro, estado: () => ({ e, cel, humano: humano() }), comecar() { placar(); turno(); }, adiantar(n) { for (let i = 0; i < n || (e.vez && !e.fim); i++) atirar(R.computador(e, 'bea', ctx.r)); ondas.length = 0; },
      down(x, y) { if (humano() && !C.ocupado) { sel = perto(x, y); if (sel >= 0) vibrar(5, 40); } }, move(x, y) { if (sel !== -1) { const i = perto(x, y); sel = i < 0 ? -2 : i; } }, up() { const i = sel; sel = -1; if (i >= 0 && humano()) atirar(i); }, cancel() { sel = -1; }, sobre(x, y) { this.mira = humano() ? perto(x, y) : -1; },
      cima(g, S, agora, dt) {
        let vivo = false; for (const a of ondas) { a.t += dt; const u = a.t / a.d; if (u < 1) { vivo = true; for (const j of [0, 0.25]) if (u > j) L.caneta(g, L.roda(a.x, a.y, a.z * (0.3 + (u - j) * 0.9), a.x + j), { cor: a.cor, larg: 0.1 * k, S, alfa: (1 - u) * 0.8 }); } }
        const i = sel >= 0 ? sel : this.mira ?? -1; if (i >= 0 && humano() && !e.mar[0].t[i]) { const [x, y] = cel(0, i); g.globalAlpha = 0.55; g.fillStyle = '#ffe14d'; g.fillRect(x - q / 2, y - q / 2, q, q); g.globalAlpha = 1; L.caneta(g, L.roda(x, y, q * 0.36, 3), { cor: AZUL, larg: 0.12 * k, S }); }
        else if (ctx.i === 0 && humano() && !C.ocupado && e.mar[0].t.every((t) => !t)) { const c = cel(0, e.mar[0].navios[0].c[0]); return dedo(g, S, [c[0] + 1.4, c[1] + 1.4], c, agora); } return vivo;
      } };
  }
  function mar([x, y, q], n, k, f) { const v = []; for (let i = 0; i <= n; i++) v.push({ k: 'lapis', v: L.mao([x + i * q, y], [x + i * q, y + n * q], i, 0.12), cor: '#5f6b86', larg: 0.11 * k * f, s: i }, { k: 'lapis', v: L.mao([x, y + i * q], [x + n * q, y + i * q], i + 20, 0.12), cor: '#5f6b86', larg: 0.11 * k * f, s: i + 9 }); return v; }
  const ilha = (x, y, q, k, s) => [{ k: 'lapis', v: L.vaivem(x - q * 0.3, y - q * 0.26, q * 0.6, q * 0.52, 0.18 * q, s), cor: '#4f9e55', larg: 0.09 * q, alfa: 0.75, s }, { k: 'caneta', v: Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = q * (0.38 + Math.sin(i * 1.6 + s) * 0.05); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85]; }), cor: '#3f6b43', larg: 0.055 * q, s }];
  /** antes da batalha: arrumar a frota */
  function estaleiro(ctx) {
    const R = Naval, f = ctx.fase, n = f.n, q = 2, w = n * q + 1, h = w, k = 24 / C.escala(w, h, 30), quadro = [mar([0.5, 0.5, q], n, k, 1), ...(f.ilhas || []).map((i) => ilha(0.5 + (i % n + 0.5) * q, 0.5 + (((i / n) | 0) + 0.5) * q, q, k, i))]; let nv = R.sortear(f), pega = null;
    const cena = { w, h, smax: 30, quadro, estaleiro: true, estado: () => ({ nv }), comecar() { ctx.vez(-1); ctx.botoes([['misturar', () => { nv = R.sortear(f); C.riscoCurto(0.5); som('borracha', { v: 0.35 }); C.pedir(); }], ['pronto', () => { C.rodape(66); ctx.trocar(naval(ctx, nv)); }]]); },
      down(x, y) { const i = Math.floor((x - 0.5) / q), j = Math.floor((y - 0.5) / q), a = nv.findIndex((v) => v.c.includes(j * n + i)); if (i >= 0 && i < n && a >= 0) { pega = { a, x, y, dx: 0, dy: 0, moveu: false }; vibrar(8, 60); C.riscoCurto(0.25); } },
      move(x, y) { if (!pega) return; pega.dx = x - pega.x; pega.dy = y - pega.y; if (Math.hypot(pega.dx, pega.dy) > 0.7) pega.moveu = true; }, cancel() { pega = null; },
      up() {
        if (!pega) return; const v = nv[pega.a], t = v.c.length; let novo = null;
        if (pega.moveu) { const x = v.c[0] % n + Math.round(pega.dx / q), y = ((v.c[0] / n) | 0) + Math.round(pega.dy / q); if (x >= 0 && y >= 0 && x < n && y < n) novo = { c: R.casas(n, y * n + x, t, v.pe), pe: v.pe }; }
        else if (t > 1) { // gira para o lugar livre mais perto
          const pe = !v.pe, meio = (c) => [(c[0] % n + c[t - 1] % n) / 2, (((c[0] / n) | 0) + ((c[t - 1] / n) | 0)) / 2], [mx, my] = meio(v.c); let melhor = 1e9;
          for (let i = 0; i < n * n; i++) { const c = R.casas(n, i, t, pe); if (!R.cabe(f, nv, c, pega.a)) continue; const d = dist(...meio(c), mx, my); if (d < melhor) { melhor = d; novo = { c, pe }; } }
        }
        if (novo && R.cabe(f, nv, novo.c, pega.a)) { nv[pega.a] = novo; som('batida', { v: 0.3, tom: 1.3 }); vibrar(12, 90); } else if (pega.moveu || t > 1) { vibrar(20, 60); cena.treme = 1; cena.quem = pega.a; } pega = null;
      },
      cima(g, S, agora, dt) { if (cena.treme) cena.treme = Math.max(0, cena.treme - dt * 3); nv.forEach((v, i) => { const mexe = pega?.a === i, dx = mexe ? pega.dx : cena.quem === i && cena.treme ? Math.sin(cena.treme * 22) * 0.2 * cena.treme : 0, dy = mexe ? pega.dy : 0; if (mexe) { g.save(); g.translate(dx + 0.2, dy + 0.3); g.globalAlpha = 0.18; for (const o of navio(v.c, n, 0.5, 0.5, q, '#222', k, true).slice(0, 1)) cheio(g, o); g.restore(); } g.save(); g.translate(dx, dy); for (const o of navio(v.c, n, 0.5, 0.5, q, AZUL, k, true)) o.k === 'cheio' ? cheio(g, o) : L.item(g, o, S); g.restore(); }); return !!cena.treme; } };
    return cena;
  }
  const cheio = (g, o) => { g.fillStyle = o.cor; g.beginPath(); o.v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); };

  // ======================================================= DESENHAR A PISTA
  function desenhar(avisar, pronto) {
    const R = Corrida, r = C.escala(1, 1, 1e9), A = C.A, cel = Math.max(11, Math.sqrt(A.w * A.h / 1000)), w = Math.round(Math.min(44, A.w / cel)), h = Math.round(Math.min(44, A.h / cel)); let v = [], risca = false, pista = null, falha = 0; void r;
    const cena = { w, h, smax: 60, fundoM: 2, fundo: (S) => (pista ? L.pista(pista, S, 2) : null), estado: () => ({ pista }), get pista() { return pista; }, comecar() { avisar('riscar'); }, limpar() { pista = null; v = []; som('borracha', { v: 0.6 }); C.enquadrar(true); C.apagar(() => true); avisar('riscar'); },
      down(x, y) { if (pista) { if (R.projetar(pista, x, y, pista.L / 2, pista.L / 2 + 1).d < pista.meia + 1) { C.riscoCurto(0.4); pista = R.remontar(pista, { perto: [x, y] }); C.apagar(() => true); } return; } risca = true; falha = 0; v = [[x, y]]; avisar('riscar'); vibrar(8, 50); },
      move(x, y) { if (!risca) return; const u = v[v.length - 1], d = dist(x, y, ...u); if (d > 0.18 && v.length < 4000) { v.push([Math.min(w, Math.max(0, x)), Math.min(h, Math.max(0, y))]); C.chiar(Math.min(1, 0.3 + d * 0.6)); } },
      up() { if (!risca) return; risca = false; avisar('apontando'); C.pedir(); setTimeout(() => { if (C.cena !== cena) return; const q = R.preparar(v, w, h); if (!q.ok) { falha = 1; avisar(q.motivo); vibrar(30, 100); return C.pedir(); } pista = q.pista; v = []; C.apagar(() => true); avisar('pistaOk'); pronto(pista); vibrar(20, 100); som('folha', { v: 0.3, tom: 1.4 }); }, 60); }, cancel() { risca = false; v = []; },
      cima(g, S, agora, dt) { if (falha) falha = Math.max(0, falha - dt * 0.8); if (v.length > 1) L.risco(g, v, { cor: '#2f313a', larg: 0.26, S, alfa: falha || !cena.falhou ? (falha || 1) : 1 }); if (falha > 0 && falha < 0.05) v = []; if (!v.length && !pista) { g.setLineDash([0.6, 0.7]); g.strokeStyle = 'rgba(52,54,63,.35)'; g.lineWidth = 0.2; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.33, h * 0.33, 0, 0, 7); g.stroke(); g.setLineDash([]); const a = agora / 900; if (!C.calmo) dedo2(g, w / 2 + Math.cos(a) * w * 0.33, h / 2 + Math.sin(a) * h * 0.33); return !C.calmo; } return falha > 0; } };
    const dedo2 = (g, x, y) => { g.fillStyle = 'rgba(42,44,54,.25)'; g.strokeStyle = 'rgba(42,44,54,.6)'; g.lineWidth = 0.14; g.beginPath(); g.arc(x, y, 0.95, 0, 7); g.fill(); g.stroke(); };
    return cena;
  }

  // ======================================================= DESENHINHOS (capa e lista de folhas), numa caixa de 10x10
  const mini = {
    corrida: () => {
      const p = Corrida.PRONTAS[1].traco.filter((_, i) => i % 3 === 0), n = p.length, z = 10 / 36, lado = (d) => { const v = p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], h = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(q[0] - (b[1] - a[1]) / h * d + 4) * z, (q[1] + (b[0] - a[0]) / h * d) * z]; }); return [...v, v[0]]; }, c = lado(0);
      return [{ k: 'lapis', v: lado(2.6), cor: GRAF, larg: 0.3 }, { k: 'lapis', v: lado(-2.2), cor: GRAF, larg: 0.3, s: 3 }, ...[[0, 5, '#cf3b30', 0.28], [0, 9, AZUL, -0.28]].flatMap(([a, b, cor, d]) => { const v = c.slice(a, b).map(([x, y]) => [x + d * 0.4, y + d]); return [{ k: 'caneta', v, cor, larg: 0.26 }, { k: 'ponto', x: v[v.length - 1][0], y: v[v.length - 1][1], r: 0.42, cor }]; })];
    },
    pontinhos: () => { const s = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s.push({ k: 'ponto', x: 1.8 + x * 3.2, y: 1.8 + y * 3.2, r: 0.38 }); s.push(...[[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0], [1, 1, 2, 1], [1, 1, 1, 2]].map(([a, b, c, d], i) => ({ k: 'caneta', v: L.mao([1.8 + a * 3.2, 1.8 + b * 3.2], [1.8 + c * 3.2, 1.8 + d * 3.2], i), cor: i % 3 ? AZUL : '#cf3b30', larg: 0.3 })), { k: 'lapis', v: L.vaivem(2.2, 2.2, 2.4, 2.4, 0.75), cor: AZUL, larg: 0.3, alfa: 0.8 }); return s; },
    futebol: () => [...[[1, 2.2, 1, 7.8], [1, 7.8, 9, 7.8], [9, 7.8, 9, 2.2], [9, 2.2, 6.4, 2.2], [1, 2.2, 3.6, 2.2], [3.6, 2.2, 3.6, 0.8], [3.6, 0.8, 6.4, 0.8], [6.4, 0.8, 6.4, 2.2]].map(([a, b, c, d], i) => ({ k: 'lapis', v: L.mao([a, b], [c, d], i), cor: GRAF, larg: 0.3, s: i })), { k: 'caneta', v: [[5, 5], [6, 5.8], [7, 6.6], [7, 5.4], [7, 4.4], [6, 3.5], [5, 2.6]], cor: AZUL, larg: 0.32 }, { k: 'ponto', x: 5, y: 2.4, r: 0.65, cor: '#2f313a' }],
    velha: () => [...[3.6, 6.4].flatMap((p, i) => [{ k: 'lapis', v: L.mao([p, 0.9], [p, 9.1], i), cor: GRAF, larg: 0.32, s: i }, { k: 'lapis', v: L.mao([0.9, p], [9.1, p], i + 4), cor: GRAF, larg: 0.32, s: i + 5 }]), ...[[5, 5], [2.2, 7.8]].flatMap(([x, y], i) => [1, -1].map((d) => ({ k: 'caneta', v: L.mao([x - 0.8, y - 0.8 * d], [x + 0.8, y + 0.8 * d], i + d), cor: AZUL, larg: 0.32 }))), { k: 'caneta', v: L.roda(2.2, 2.2, 0.9), cor: '#cf3b30', larg: 0.32 }, { k: 'caneta', v: L.roda(7.8, 5, 0.9, 4), cor: '#cf3b30', larg: 0.32 }],
    naval: () => [...navio([0, 1, 2], 9, 0.7, 2.2, 2.9, AZUL, 2.5, true).filter((o) => o.k !== 'cheio'), ...[0, 1].map((j) => ({ k: 'caneta', v: Array.from({ length: 25 }, (_, i) => [1 + j + i * 0.29, 6.7 + j * 1.4 + Math.sin(i * 0.8) * 0.3]), cor: '#4f7fc4', larg: 0.28 }))],
  };
  const levar = (o, x, y, t) => ({ ...o, larg: o.larg && o.larg * t, r: o.r && o.r * t, tam: o.tam && o.tam * t, v: o.v?.map(([a, b]) => [x + a * t, y + b * t]), x: o.x == null ? undefined : x + o.x * t, y: o.y == null ? undefined : y + o.y * t });
  return { dedo, corrida, pontinhos, futebol, velha, naval, desenhar, mini, levar, AZUL, GRAF };
})();
