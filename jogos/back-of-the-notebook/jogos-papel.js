// Cenas dos passatempos de uma pessoa só. Regras em regras-papel.js. Entram em Jogos ao lado dos cinco com rival.
(() => {
  'use strict';
  const C = Caderno, L = Lapis, { AZUL, GRAF, dedo } = Jogos, dist = (a, b, c, d) => Math.hypot(a - c, b - d), VERM = '#cf3b30', AMAR = '#ffdf45';
  const som = (n, o) => C.ja || Amostras.tocar(n, o), vibrar = (a, b) => C.ja || Comum.vibrar(a, b);
  const CORES = ['#cf3b30', '#1f4fa8', '#1f8a5b', '#d98a12', '#6b3fa0', '#c2478f', '#2a8fa8', '#7a5230', '#5c6270'];
  const estrela = (x, y, r, cor, larg) => Array.from({ length: 5 }, (_, i) => { const a = (j) => [x + Math.cos(-Math.PI / 2 + j * Math.PI * 0.8) * r, y + Math.sin(-Math.PI / 2 + j * Math.PI * 0.8) * r]; return { k: 'lapis', v: L.mao(a(i), a(i + 1), i + x, 0.05), cor, larg, s: i }; });
  const casaLuz = (g, x, y, q, cor = AMAR, a = 0.8) => { g.globalAlpha = a; g.fillStyle = cor; g.beginPath(); g.roundRect(x + 0.1, y + 0.1, q - 0.2, q - 0.2, 0.15); g.fill(); g.globalAlpha = 1; };
  const grade = (x, y, w, h, q, k, forte = () => false) => { const v = []; for (let i = 0; i <= w; i++) v.push({ k: 'lapis', v: L.mao([x + i * q, y], [x + i * q, y + h * q], i, 0.12), cor: forte(i, 0) ? '#2f313a' : '#7b8090', larg: (forte(i, 0) ? 0.2 : 0.1) * k, s: i }); for (let i = 0; i <= h; i++) v.push({ k: 'lapis', v: L.mao([x, y + i * q], [x + w * q, y + i * q], i + 30, 0.12), cor: forte(i, 1) ? '#2f313a' : '#7b8090', larg: (forte(i, 1) ? 0.2 : 0.1) * k, s: i + 9 }); return v; };
  /** abelha e flor, do tamanho de uma casa */
  const abelha = (x, y, t) => [{ k: 'cheio', v: L.roda(x, y, 0.3 * t), cor: '#ffd23e' }, ...[-0.1, 0.1].map((d) => ({ k: 'caneta', v: [[x + d * t, y - 0.26 * t], [x + (d + 0.03) * t, y], [x + d * t, y + 0.26 * t]], cor: '#2f313a', larg: 0.09 * t })), { k: 'caneta', v: L.roda(x, y, 0.3 * t, 2), cor: '#2f313a', larg: 0.05 * t }, { k: 'caneta', v: L.roda(x - 0.04 * t, y - 0.38 * t, 0.16 * t, 5), cor: '#6d9bd6', larg: 0.05 * t }, { k: 'caneta', v: L.roda(x + 0.16 * t, y - 0.36 * t, 0.13 * t, 7), cor: '#6d9bd6', larg: 0.05 * t }];
  const flor = (x, y, t) => [0, 1, 2, 3, 4].flatMap((i) => { const a = i * 1.257 - 1.57, X = x + Math.cos(a) * 0.23 * t, Y = y + Math.sin(a) * 0.23 * t; return [{ k: 'cheio', v: L.roda(X, Y, 0.15 * t, i), cor: '#f08aa0' }, { k: 'caneta', v: L.roda(X, Y, 0.15 * t, i), cor: '#b8324a', larg: 0.045 * t }]; }).concat({ k: 'ponto', x, y, r: 0.13 * t, cor: '#d99a12' });

  // ======================================================= LABIRINTO
  function labirinto(ctx) {
    const R = Labirinto, e = R.novo(ctx.fase), m = e.m, f = 0.7, w = m.w + f * 2, h = m.h + f * 2, k = 24 / C.escala(w, h, 44), c = (i) => [f + i % m.w + 0.5, f + ((i / m.w) | 0) + 0.5], quadro = []; let ativo = false, treme = 0, naFlor = false;
    const parede = (a, b) => quadro.push({ k: 'lapis', v: L.mao(a, b, a[0] * 3 + a[1] * 7, 0.04), cor: '#2f313a', larg: 0.15 * k, s: a[0] + a[1] });
    for (let y = 0; y <= m.h; y++) { let de = -1; for (let x = 0; x <= m.w; x++) { const tem = x < m.w && (y === 0 || y === m.h || !(m.abre[y * m.w + x] & 1)); if (tem && de < 0) de = x; if (!tem && de >= 0) { parede([f + de, f + y], [f + x, f + y]); de = -1; } } }
    for (let x = 0; x <= m.w; x++) { let de = -1; for (let y = 0; y <= m.h; y++) { const tem = y < m.h && (x === 0 || x === m.w || !(m.abre[y * m.w + x] & 8)); if (tem && de < 0) de = y; if (!tem && de >= 0) { parede([f + x, f + de], [f + x, f + y]); de = -1; } } }
    quadro.push(abelha(...c(m.ini), 0.95), flor(...c(m.fim), 1.15), m.estrelas.map((s) => estrela(...c(s), 0.32, '#c98a12', 0.09 * Math.min(k, 1.4))));
    const linha = () => e.c.map((i, n) => { const [x, y] = c(i); return [x + Math.sin(n * 1.7) * 0.05, y + Math.cos(n * 2.1) * 0.05]; }), casa = (x, y) => { const X = Math.floor(x - f), Y = Math.floor(y - f); return X < 0 || Y < 0 || X >= m.w || Y >= m.h ? -1 : Y * m.w + X; };
    function levar(j) {
      const antes = R.faltam(e), n = R.ir(e, j); if (!n) return; const agora = R.faltam(e); if (n > 0) C.chiar(0.55, 1.05); else som('borracha', { v: 0.3 });
      if (agora < antes) { ctx.tic(m.estrelas.length - agora - 1); vibrar(18, 100); } const p = e.c[e.c.length - 1]; if (p === m.fim && agora && !naFlor) { naFlor = true; treme = 1; ctx.erro(); ctx.dica('faltaEstrela'); } if (p !== m.fim) naFlor = false;
      if (e.fim) { ativo = false; C.chiar(0); C.riscar([{ k: 'caneta', v: linha(), cor: AZUL, larg: 0.17 * k, s: 3 }], { vel: 5, mudo: true, aoFim: () => ctx.fim(true) }); }
    }
    return { w, h, smax: 44, quadro, comecar() {}, estado: () => ({ e, c }), adiantar() { for (const j of m.solucao.slice(0, Math.ceil(m.solucao.length * 0.4))) R.ir(e, j); },
      down(x, y) { if (e.fim) return; const j = casa(x, y), p = c(e.c[e.c.length - 1]); if (e.c.includes(j) || dist(x, y, ...p) < 2.4) { ativo = true; vibrar(6, 40); levar(j); } }, move(x, y) { if (ativo) { C.chiar(0.38, 1.05); levar(casa(x, y)); } }, up() { ativo = false; C.chiar(0); }, cancel() { ativo = false; C.chiar(0); },
      tecla(t) { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[t], p = e.c[e.c.length - 1]; if (d == null || e.fim) return false; if (m.abre[p] & (1 << d)) levar(Papel.lados(m.w, m.h, p)[d]); C.chiar(0); return true; },
      cima(g, S, agora, dt) {
        if (e.fim) return false; const v = linha(), p = v[v.length - 1]; if (v.length > 1) L.caneta(g, v, { cor: AZUL, larg: 0.17 * k, S });
        for (const s of m.estrelas) if (e.c.includes(s)) { g.globalAlpha = 0.55; g.fillStyle = AMAR; g.beginPath(); g.arc(...c(s), 0.42, 0, 7); g.fill(); g.globalAlpha = 1; for (const o of estrela(...c(s), 0.34, '#c98a12', 0.12)) L.item(g, o, S); }
        if (treme) { treme = Math.max(0, treme - dt * 0.6); for (const s of m.estrelas) if (!e.c.includes(s)) L.caneta(g, L.roda(...c(s), 0.52 + Math.sin(treme * 20) * 0.06, 3), { cor: VERM, larg: 0.1 * k, S }); }
        const u = C.calmo ? 0.5 : (agora / 1100) % 1; g.fillStyle = AZUL; g.beginPath(); g.arc(...p, 0.2, 0, 7); g.fill(); g.globalAlpha = 1 - u; g.strokeStyle = AZUL; g.lineWidth = 0.06; g.beginPath(); g.arc(...p, 0.2 + u * 0.4, 0, 7); g.stroke(); g.globalAlpha = 1;
        if (ctx.guia && !ativo && e.c.length < 4) { const s = m.solucao; dedo(g, S, c(s[0]), c(s[1]), agora); } return !C.calmo;
      } };
  }

  // ======================================================= SUDOKU
  function sudoku(ctx) {
    const R = Sudoku, e = R.novo(ctx.fase), n = e.n, q = 2, m = 0.5, w = n * q + m * 2, py = n * q + m + 0.9, h = py + q * 1.15 + 0.2, k = 24 / C.escala(w, h, 44), [a, b] = R.caixa[n], quadro = [grade(m, m, n, n, q, k, (i, d) => i % (d ? b : a) === 0)], sol = R.contar(n, e.v, 1).sol, notas = {}, feitos = new Set(); let sel = -1, rascunho = false, toque = 0;
    const cel = (i) => [m + (i % n + 0.5) * q, m + (((i / n) | 0) + 0.5) * q], txt = (i, v, cor) => ({ k: 'texto', x: cel(i)[0], y: cel(i)[1] + 0.08, t: String(v), tam: 1.55, cor, dens: 0.95, id: i }), pad = (j) => [m + (j + 0.5) * (n * q / n), py + q * 0.55];
    e.v.forEach((v, i) => v && quadro.push(txt(i, v, GRAF)));
    for (let j = 0; j < n; j++) quadro.push({ k: 'caneta', v: L.roda(...pad(j), 0.86, j), cor: AZUL, larg: 0.09 * k, s: j }, { k: 'texto', x: pad(j)[0], y: pad(j)[1] + 0.06, t: String(j + 1), tam: 1.45, cor: AZUL, dens: 0.95 });
    const vaga = () => { const o = e.v.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); return o.sort((x, y) => Math.abs(x - n * n / 2) - Math.abs(y - n * n / 2))[0] ?? -1; }, grupos = R.grupos(n);
    const cheios = () => grupos.map((g, i) => (g.every((j) => e.v[j] && !R.briga(e, j).length) ? i : -1)).filter((i) => i >= 0);
    function por(i, v) {
      if (i < 0 || e.fixo[i] || e.fim) return; if (rascunho && !e.v[i]) { const s = (notas[i] ||= new Set()); s.has(v) ? s.delete(v) : s.add(v); C.riscoCurto(0.3, 1.2); return; }
      const apaga = e.v[i] === v, tinha = e.v[i]; R.por(e, i, v); if (tinha) C.apagar((o) => o.id === i); if (apaga) { som('borracha', { v: 0.45 }); return; } vibrar(10, 60);
      const ruim = R.briga(e, i).length > 0; C.riscar([txt(i, v, ruim ? VERM : AZUL)]); C.riscoCurto(0.5); if (ruim) { ctx.erro(); ctx.dica('brigou'); return; }
      const c = cheios(), novos = c.filter((x) => !feitos.has(x)); feitos.clear(); c.forEach((x) => feitos.add(x)); for (const j in notas) if (R.contar && notas[j].has(v) && grupos.some((g) => g.includes(i) && g.includes(+j))) notas[j].delete(v);
      e.v.forEach((x, j) => { if (x && !e.fixo[j] && !R.briga(e, j).length) { const o = C.tracos.find((z) => z.id === j); if (o && o.cor === VERM) { C.apagar((z) => z.id === j); C.jaRiscado([txt(j, x, AZUL)]); } } });
      if (novos.length) { ctx.tic(c.length % 6); brilho = { g: novos.flatMap((x) => grupos[x]), t: 1 }; } if (e.fim) return ctx.fim(true); if (n === 4) sel = vaga();
    }
    let brilho = null;
    return { w, h, smax: 44, quadro, estado: () => ({ e, cel, pad, sol, sel }), comecar() { sel = vaga(); if (n > 4) ctx.botoes([['rascunho', () => { rascunho = !rascunho; return rascunho; }]]); }, adiantar() { let c = 0; e.v.forEach((v, i) => { if (!v && c < 3 && i % 3 !== 1) { por(i, sol[i]); c++; } }); sel = vaga(); },
      down(x, y) { if (e.fim) return; const X = Math.floor((x - m) / q), Y = Math.floor((y - m) / q); if (X >= 0 && Y >= 0 && X < n && Y < n) { sel = Y * n + X; C.riscoCurto(0.15, 1.4); vibrar(5, 40); } else if (y > py - 0.4) { const j = Math.max(0, Math.min(n - 1, X)); toque = j + 1; por(sel, j + 1); } }, up() { toque = 0; }, cancel() { toque = 0; },
      tecla(t) { const d = { ArrowUp: -n, ArrowRight: 1, ArrowDown: n, ArrowLeft: -1 }[t]; if (d) { sel = (sel + d + n * n) % (n * n); return true; } if (+t >= 1 && +t <= n) { por(sel, +t); return true; } if (t === 'Backspace' && sel >= 0 && e.v[sel]) { por(sel, e.v[sel]); return true; } return false; },
      baixo(g, S) {
        if (!e.fim && sel >= 0) { const z = (i, cor, al) => casaLuz(g, m + (i % n) * q, m + ((i / n) | 0) * q, q, cor, al); if (n > 4) for (let i = 0; i < n * n; i++) if (i !== sel && (e.v[sel] ? e.v[i] === e.v[sel] : i % n === sel % n || ((i / n) | 0) === ((sel / n) | 0) || (((i % n) / a) | 0) === (((sel % n) / a) | 0) && (((i / n) | 0) / b | 0) === (((sel / n) | 0) / b | 0))) z(i, e.v[sel] ? '#a9c6f2' : '#fff2ae', 0.6); z(sel, AMAR, 0.95); }
        if (brilho) { for (const i of brilho.g) casaLuz(g, m + (i % n) * q, m + ((i / n) | 0) * q, q, '#9fdcb5', brilho.t * 0.9); } if (toque) { g.fillStyle = AMAR; g.beginPath(); g.arc(...pad(toque - 1), 0.95, 0, 7); g.fill(); } return !!brilho;
      },
      cima(g, S, agora, dt) {
        if (brilho) { brilho.t -= dt * 1.3; if (brilho.t <= 0) brilho = null; } e.v.forEach((v, i) => { if (v && !e.fim && !e.fixo[i] && R.briga(e, i).length) for (const j of [i, ...R.briga(e, i)]) L.caneta(g, L.roda(...cel(j), 0.82, j), { cor: VERM, larg: 0.1 * k, S }); });
        for (const i in notas) if (!e.v[i]) for (const v of notas[i]) L.item(g, { k: 'texto', x: cel(i)[0] + ((v - 1) % 3 - 1) * 0.58, y: cel(i)[1] + (((v - 1) / 3 | 0) - (n > 6 ? 1 : 0.5)) * 0.58, t: String(v), tam: 0.62, cor: '#6d7180' }, S);
        if (ctx.guia && !e.fim && !C.ocupado && e.v.filter((v) => v).length < ctx.fase.t.replace(/0/g, '').length + (ctx.amostra ? 4 : 2) && sel >= 0 && !e.v[sel]) { const p = pad(sol[sel] - 1); return dedo(g, S, [p[0] + 1, p[1] + 1], p, agora); } return !!brilho;
      } };
  }

  // ======================================================= CAÇA-PALAVRAS
  function caca(ctx) {
    const R = Caca, f = ctx.fase, [nome, lista] = PALAVRAS[Comum.idioma].caca[f.tema], e = R.novo(f, ctx.lista || lista, Comum.sorte(ctx.semente)), q = 2, m = 0.5, w = e.w * q + m * 2, col = w > 17 ? 3 : 2, lin = Math.ceil(e.pal.length / col), tl = w > 17 ? 1.55 : 1.4, y0 = e.h * q + m + 1.5 + (ctx.amostra ? 0 : 1.6), h = y0 + lin * tl * 1.25, k = 24 / C.escala(w, h, 40); let de = -1, ate = -1;
    const cel = (i) => [m + (i % e.w + 0.5) * q, m + (((i / e.w) | 0) + 0.5) * q], casa = (x, y) => { const X = Math.max(0, Math.min(e.w - 1, Math.floor((x - m) / q))), Y = Math.max(0, Math.min(e.h - 1, Math.floor((y - m) / q))); return Y * e.w + X; }, lugar = (i) => [w * ((i % col) + 0.5) / col, y0 + ((i / col) | 0) * tl * 1.25];
    const cara = (p) => (f.dica === 'inicial' && !e.achou.includes(p) ? p[0] + ' _'.repeat(p.length - 1) : p), quadro = [e.L.map((l, i) => ({ k: 'texto', x: cel(i)[0], y: cel(i)[1] + 0.08, t: l, tam: 1.45, cor: '#2f313a', dens: 0.92 })), e.pal.map((p, i) => ({ k: 'texto', x: lugar(i)[0], y: lugar(i)[1], t: cara(p), tam: f.dica ? tl * 0.86 : tl, cor: GRAF, id: 'p' + i }))]; if (!ctx.amostra) quadro.push({ k: 'texto', x: w / 2, y: y0 - 2, t: nome, tam: 1.5, cor: AZUL, dens: 0.95 });
    const cor = () => ['#ffdf45', '#a6e07a', '#8fd0f5', '#ffb3c7', '#ffc27a'][e.achou.length % 5];
    function fechar(c) {
      const cr = cor(), p = R.marcar(e, c); if (!p) return false; const i = e.pal.indexOf(p); som('marca', { v: 0.55 }); vibrar(22, 120); const itens = [{ k: 'marca', v: L.reta(cel(c[0]), cel(c[c.length - 1])), cor: cr, larg: 1.55 }]; const [x, y] = lugar(i);
      if (f.dica) { C.apagar((o) => o.id === 'p' + i); itens.push({ k: 'texto', x, y, t: p, tam: tl, cor: GRAF }); } const t = p.length * tl * 0.27; itens.push({ k: 'lapis', v: L.mao([x - t, y + 0.1], [x + t, y - 0.05], i, 0.2), cor: AZUL, larg: 0.16 * k });
      C.riscar(itens, { mudo: true, vel: 1.4, aoFim: () => { if (e.fim) ctx.fim(true); } }); ctx.tic(e.achou.length - 1); return true;
    }
    return { w, h, smax: 40, quadro, estado: () => ({ e, cel }), comecar() {}, adiantar() { for (const p of e.pal.slice(0, 2)) fechar(e.onde[p]); },
      down(x, y) { if (e.fim || y > e.h * q + m + 0.5) return; de = ate = casa(x, y); vibrar(6, 40); }, move(x, y) { if (de >= 0) { const c = R.reta(e.w, e.h, de, casa(x, y)), z = c[c.length - 1]; if (z !== ate) { ate = z; som('caneta', { v: 0.16 }); vibrar(4, 30); } } }, up() { if (de < 0) return; const c = R.reta(e.w, e.h, de, ate); de = -1; if (c.length > 2 && !fechar(c)) som('borracha', { v: 0.25 }); }, cancel() { de = -1; },
      baixo(g, S) { if (de >= 0) { g.globalAlpha = 0.85; g.strokeStyle = cor(); g.lineCap = 'round'; g.lineWidth = 1.55; g.beginPath(); g.moveTo(...cel(de)); g.lineTo(cel(ate)[0] + 0.01, cel(ate)[1]); g.stroke(); g.globalAlpha = 1; } return false; },
      cima(g, S, agora) { if (ctx.guia && de < 0 && !e.achou.length && !C.ocupado) { const c = e.onde[e.pal[0]]; return dedo(g, S, cel(c[0]), cel(c[c.length - 1]), agora); } } };
  }

  // ======================================================= PARES
  function pares(ctx) {
    const R = Pares, e = R.novo(ctx.fase), q = 2, m = 0.5, w = e.w * q + m * 2, h = e.h * q + m * 2, k = 24 / C.escala(w, h, 46), cel = (i) => [m + (i % e.w + 0.5) * q, m + (((i / e.w) | 0) + 0.5) * q], quadro = [grade(m, m, e.w, e.h, q, k)]; let fio = 0, sobra = 0, prontos = new Set();
    const casa = (x, y) => { const X = Math.floor((x - m) / q), Y = Math.floor((y - m) / q); return X < 0 || Y < 0 || X >= e.w || Y >= e.h ? -1 : Y * e.w + X; };
    const bolinha = (i) => { const t = e.t[i], c = CORES[t - 1]; return [{ k: 'cheio', v: L.roda(...cel(i), 0.7, i, 1), cor: '#fdfdfa' }, { k: 'caneta', v: L.roda(...cel(i), 0.7, i), cor: c, larg: 0.13 * k, s: i }, { k: 'texto', x: cel(i)[0], y: cel(i)[1] + 0.06, t: String(t), tam: 1.2, cor: c, dens: 0.97 }]; };
    e.t.forEach((t, i) => t && quadro.push(bolinha(i))); const risco = (n) => ({ k: 'caneta', v: e.cam[n].map((i, z) => { const [x, y] = cel(i); return [x + Math.sin(i * 1.3 + z) * 0.06, y + Math.cos(i * 1.9) * 0.06]; }), cor: CORES[n - 1], larg: 0.42, s: +n });
    function andou() {
      const agora = new Set(Object.keys(e.cam).filter((n) => R.ligado(e, +n))); for (const n of agora) if (!prontos.has(n)) { ctx.tic(agora.size - 1); vibrar(20, 110); } prontos = agora;
      if (e.fim) { fio = 0; C.jaRiscado(Object.keys(e.cam).map(risco)); C.jaRiscado(e.t.map((t, i) => (t ? bolinha(i) : []))); return ctx.fim(true); }
      if (agora.size === Math.max(...e.t) && !e.fim) { sobra = 1; ctx.dica('sobrou'); ctx.erro(); }
    }
    return { w, h, smax: 46, quadro, comecar() {}, estado: () => ({ e, cel }), adiantar() { ctx.fase.pronto?.forEach((c) => { const n = R.pegar(e, c[0]); c.slice(1).forEach((j) => R.levar(e, n, j)); prontos.add(String(n)); }); },
      down(x, y) { const i = casa(x, y); if (i < 0 || e.fim) return; fio = R.pegar(e, i); if (fio) { C.riscoCurto(0.25, 1.2); vibrar(6, 40); prontos = new Set(Object.keys(e.cam).filter((n) => R.ligado(e, +n))); } }, move(x, y) { if (!fio) return; C.chiar(0.38, 1.15); const n = R.levar(e, fio, casa(x, y)); if (n) { C.chiar(0.5, 1.15); vibrar(4, 30); if (R.ligado(e, fio)) { fio = 0; C.chiar(0); andou(); } } }, up() { fio = 0; C.chiar(0); }, cancel() { fio = 0; C.chiar(0); },
      cima(g, S, agora, dt) {
        if (e.fim) return false; for (const n in e.cam) if (e.cam[n].length > 1) L.item(g, risco(n), S); e.t.forEach((t, i) => { if (t && e.cam[t]?.length > 1) for (const o of bolinha(i)) L.item(g, o, S); });
        if (fio) { const p = cel(e.cam[fio][e.cam[fio].length - 1]); g.globalAlpha = 0.25; g.fillStyle = CORES[fio - 1]; g.beginPath(); g.arc(...p, 1, 0, 7); g.fill(); g.globalAlpha = 1; }
        if (sobra) { sobra = Math.max(0, sobra - dt * 0.4); const u = new Set(Object.values(e.cam).flat()); e.t.forEach((t, i) => { if (!t && !u.has(i)) casaLuz(g, cel(i)[0] - 1, cel(i)[1] - 1, q, VERM, 0.4 * sobra); }); return true; }
        if (ctx.guia && !fio && (ctx.amostra ? prontos.size < 3 : !Object.keys(e.cam).length)) { const i = e.t.findIndex((t) => t && !prontos.has(String(t))), j = i < 0 ? -1 : e.t.lastIndexOf(e.t[i]); if (i >= 0) { const v = Papel.lados(e.w, e.h, i).find((z) => z >= 0 && !e.t[z]) ?? j; return dedo(g, S, cel(i), cel(v), agora); } }
      } };
  }

  // Palavra secreta. Uma pétala por tentativa incorreta.
  function florSecreta(n = 7) {
    const traco = (v, cor, s) => ({k:'lapis', v, cor, s, larg:0.16});
    const verde = '#348353';
    const base = [
      traco(L.mao([4,4],[4,8],1,0.05),verde,1),
      traco([[4,7.6],[3,7.4],[2,6.5],[2.9,6.5],[4,7.6]],verde,2),
      traco([[4,7],[5,6.2],[6,6.1],[5.3,6.9],[4,7]],verde,3),
      traco(L.roda(4,3.2,0.76,4),'#cc8515',4)
    ];
    const partes = Array.from({length:n}, (_,i) => {
      const a = i * Math.PI * 2 / n - Math.PI / 2;
      const v = Array.from({length:33}, (_,j) => {
        const t = j * Math.PI / 16, r = 1.81 - Math.cos(t), d = 0.64 * Math.sin(t);
        return [4+r*Math.cos(a)-d*Math.sin(a),3.2+r*Math.sin(a)+d*Math.cos(a)];
      });
      return [traco(v,'#c54c65',10+i)];
    });
    return {base, partes};
  }
  /** Posiciona o desenho na folha. */
  const noLugar = (v, x, y, z, mais = {}) => v.map((o) => { const n = Jogos.levar(o, x, y, z); if (o.clipe) n.clipe = o.clipe.map(([a, b]) => [x + a * z, y + b * z]); return { ...n, ...mais }; });
  function palavra(ctx) {
    const R = Palavra, [nome, lista] = PALAVRAS[Comum.idioma].secreta[ctx.fase.tema], p = ctx.palavra || lista[Math.floor(Comum.sorte(ctx.semente)() * lista.length)], e = R.novo(p, ctx.fase.erros), linhas = p.length > 11 && p.includes(' ') ? p.split(' ').reduce((v, x) => { const u = v[v.length - 1]; if (u != null && (u + ' ' + x).length <= 9) v[v.length - 1] = u + ' ' + x; else v.push(x); return v; }, []) : [p];
    const lado = C.P.deitado && !ctx.amostra, w = lado ? 30 : 18, cx = lado ? 21 : 9, topo = lado ? 4.4 : 10.3, y1 = topo + linhas.length * 2.6 - (lado ? 0.6 : 0.4), cw = 2.5, ch = 2.3, h = y1 + ch * 4 + 0.2, k = 24 / C.escala(w, h, 34), quadro = [], pos = []; let sel = -1;
    const z = lado ? Math.min(1.45, (h - 1) / 8.6) : 1, bx = lado ? 0.6 : 0.4, by = lado ? (h - 8.6 * z) / 2 : 0.2, no = (v, m) => noLugar(v, bx, by, z, m), {base, partes} = florSecreta(e.max);
    { let i = 0; linhas.forEach((l, n) => { const z = Math.min(1.75, 17 / l.length), x0 = cx - l.length * z / 2; [...l].forEach((c, j) => { pos[i] = [x0 + (j + 0.5) * z, topo + n * 2.6, z]; i++; }); i++; }); }
    quadro.push(...no(partes.flat().filter((o) => !o.clipe), { alfa: 0.13, id: 'fan', cor: '#6d7180' }).filter((o) => o.k !== 'ponto'), ...no(base));
    [...e.palavra].forEach((c, i) => { if (/[A-Z]/.test(e.pura[i]) && pos[i]) { const [x, y, z] = pos[i]; quadro.push({ k: 'caneta', v: L.mao([x - z * 0.4, y + 1], [x + z * 0.4, y + 1], i, 0.05), cor: GRAF, larg: 0.15 * k, s: i }); } });
    { const tx = lado ? cx : 12.9, ty = lado ? 1.5 : 3, tam = Math.min(1.7, (lado ? 26 : 16) / nome.length); quadro.push({ k: 'texto', x: tx, y: ty, t: nome, tam, cor: AZUL, dens: 0.95 }, { k: 'lapis', v: L.mao([tx - 2.2, ty + tam * 0.62], [tx + 2.2, ty + tam * 0.62], 4, 0.06), cor: AZUL, larg: 0.1 * k, s: 4 }); }
    const tecla = (j) => { const l = (j / 7) | 0, x = cx - cw * (l === 3 ? 5 : 7) / 2 + (j % 7 + 0.5) * cw; return [x, y1 + (l + 0.5) * ch]; }; for (let j = 0; j < 26; j++) quadro.push({ k: 'texto', x: tecla(j)[0], y: tecla(j)[1], t: String.fromCharCode(65 + j), tam: 1.7, cor: '#2f313a', dens: 0.94 });
    const perto = (x, y) => { let b = -1, d = 1.5; for (let j = 0; j < 26; j++) { const z = dist(x, y, ...tecla(j)); if (z < d) { d = z; b = j; } } return b; };
    function dizer(j) {
      const l = String.fromCharCode(65 + j), tem = R.tentar(e, l); if (!tem) return; const [x, y] = tecla(j), letra = (i, cor) => ({ k: 'texto', x: pos[i][0], y: pos[i][1] + 0.1, t: e.palavra[i], tam: Math.min(1.9, pos[i][2] * 1.15), cor, dens: 0.96 }); vibrar(12, 70);
      if (tem.length) { C.riscar([{ k: 'caneta', v: L.roda(x, y, 1, j), cor: '#1f8a5b', larg: 0.13 * k }, tem.map((i) => letra(i, AZUL))], { mudo: true }); C.riscoCurto(0.5); ctx.tic(Math.min(5, new Set(e.tentou.filter((z) => e.pura.includes(z))).size - 1)); }
      else {
        C.riscar([1, -1].map((d) => ({ k: 'lapis', v: L.mao([x - 0.7, y - 0.7 * d], [x + 0.7, y + 0.7 * d], j + d, 0.1), cor: VERM, larg: 0.17 * k })), { mudo: true, vel: 3 }); vibrar(24, 100);
        const parte = partes[e.erros - 1]; if (parte) C.riscar(no(parte), { vel: 2 });
      }
      if (!e.fim) return;
      if (e.ganhou) {
        C.apagar(o => o.id === 'fan');
        C.riscar(no(partes.slice(e.erros).flat(), {cor:'#348353'}), {vel:5, aoFim:()=>ctx.fim(true)});
      }
      else { C.riscar([...[...e.palavra].map((c, i) => (pos[i] && !R.mostra(e, i) ? letra(i, VERM) : []))], { mudo: true, aoFim: () => ctx.fim(false) }); }
    }

    return { w, h, smax: 34, quadro, comecar() {}, estado: () => ({ e, tecla }), adiantar() { for (const c of ctx.fase.ja || '') dizer(c.charCodeAt(0) - 65); },
      down(x, y) { if (!e.fim) { sel = perto(x, y); if (sel >= 0) vibrar(5, 40); } }, move(x, y) { if (sel !== -1) { const j = perto(x, y); sel = j < 0 ? -2 : j; } }, up() { const j = sel; sel = -1; if (j >= 0) dizer(j); }, cancel() { sel = -1; },
      tecla(t) { if (/^[a-z]$/i.test(t) && !e.fim) { dizer(t.toUpperCase().charCodeAt(0) - 65); return true; } return false; }, baixo(g) { if (sel >= 0) { g.fillStyle = AMAR; g.beginPath(); g.arc(...tecla(sel), 1.05, 0, 7); g.fill(); } return false; },
      cima(g, S, agora) { if (ctx.guia && !ctx.amostra && !e.tentou.length && !C.ocupado) { const q = tecla(0); dedo(g, S, [q[0] + 1.4, q[1] + 1.4], q, agora); return !C.calmo; } return false; } };
  }

  // ======================================================= CAMPO MINADO
  /** bomba desenhada: bola, pavio e faísca */
  const bomba = (x, y, r, o = {}) => [{ k: 'ponto', x, y: y + r * 0.15, r, cor: '#2a2d36', ...o }, { k: 'caneta', v: [[x + r * 0.5, y - r * 0.6], [x + r * 0.8, y - r * 1.1], [x + r * 1.15, y - r * 1.05]], cor: '#7a4a20', larg: r * 0.26, ...o }, ...[[0.2, -0.45], [0.5, -0.05], [0.42, -0.42]].map(([a, b], i) => ({ k: 'caneta', v: [[x + r * 1.15, y - r * 1.05], [x + r * (1.15 + a), y + r * (b - 1.05)]], cor: '#e8821e', larg: r * 0.16, s: i, ...o }))];
  function borroes(ctx) {
    const R = Borroes, e = R.novo(ctx.fase), q = 2, m = 0.5, w = e.w * q + m * 2, h = e.h * q + m * 2, k = 24 / C.escala(w, h, 44), cel = (i) => [m + (i % e.w + 0.5) * q, m + (((i / e.w) | 0) + 0.5) * q], NUM = ['', '#1f4fa8', '#1f8a5b', '#cf3b30', '#6b3fa0', '#7a4a20', '#2a8fa8', '#333', '#333'], quadro = [], minas = e.t.filter((x) => x).length; let marcando = false, sel = -1, tempo = 0, longo = false, culpa = null, seguidas = 0, explica = null, explicou = false;
    const tampa = (i) => { const [x, y] = cel(i); return { k: 'lapis', v: L.vaivem(x - 0.82, y - 0.82, 1.64, 1.64, 0.5, i + 1), cor: '#8d93a3', larg: 0.17 * Math.min(k, 1.5), alfa: 0.75, s: i, id: 't' + i }; }, num = (i) => (R.num(e, i) ? { k: 'texto', x: cel(i)[0], y: cel(i)[1] + 0.08, t: String(R.num(e, i)), tam: 1.5, cor: NUM[R.num(e, i)], dens: 0.96 } : []), xis = (i) => [1, -1].map((d) => ({ k: 'caneta', v: L.mao([cel(i)[0] - 0.55, cel(i)[1] - 0.55 * d], [cel(i)[0] + 0.55, cel(i)[1] + 0.55 * d], i + d, 0.1), cor: VERM, larg: 0.18 * k, id: 'x' + i }));
    e.t.forEach((_, i) => quadro.push(e.ab.has(i) ? num(i) : tampa(i))); quadro.push(grade(m, m, e.w, e.h, q, k)); const casa = (x, y) => { const X = Math.floor((x - m) / q), Y = Math.floor((y - m) / q); return X < 0 || Y < 0 || X >= e.w || Y >= e.h ? -1 : Y * e.w + X; };
    const placar = () => ctx.conta(`${e.marca.size + e.borrou.size} / ${minas}`);
    function marcar(i) { if (!R.marcar(e, i)) return; vibrar(16, 90); if (e.marca.has(i)) { C.riscar(xis(i)); som('caneta', { v: 0.45 }); } else { C.apagar((o) => o.id === 'x' + i); som('borracha', { v: 0.4 }); } placar(); }
    function abrir(i) {
      const r = R.abrir(e, i); if (!r) return; explica = null; vibrar(10, 60);
      if (r.borrao != null) { som('bomba', { v: 0.55 }); vibrar(50, 170); seguidas = 0; C.apagar((o) => o.id === 't' + i); { const [x, y] = cel(i), v = Array.from({ length: 19 }, (_, j) => { const a = j * Math.PI / 9, r = j % 2 ? 0.48 : 0.92; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }); C.jaRiscado([{ k: 'cheio', v, cor: '#ffb43c' }, { k: 'caneta', v: v.flatMap((p, j) => (j ? L.reta(v[j - 1], p, 3) : [p])), cor: VERM, larg: 0.12 * k }, bomba(x, y, 0.4)]); if (!C.ja) C.lascas(x, y, '#3a3d47', 12); } culpa = { v: R.roda8(e.w, e.h, i).filter((j) => e.ab.has(j)), t: 1 }; ctx.erro(true); ctx.dica(e.max - e.borrou.size === 1 ? 'ultimoBorrao' : 'borrou'); placar(); if (e.fim) { C.riscar(e.t.map((t, j) => (t && !e.borrou.has(j) ? bomba(...cel(j), 0.46) : []))); ctx.fim(false); } return; }
      const s = new Set(r.novas.flatMap((j) => ['t' + j, 'x' + j])); C.apagar((o) => s.has(o.id)); C.jaRiscado(r.novas.map(num)); som('borracha', { v: r.novas.length > 4 ? 0.5 : 0.35 }); seguidas++; if (r.novas.length > 5) ctx.tic(seguidas % 6); placar(); if (e.fim) { C.riscar(e.t.map((t, j) => (t && !e.borrou.has(j) ? bomba(...cel(j), 0.46) : []))); ctx.fim(true); }
    }
    /** tocar num número aberto: acende as casas em volta e diz o que já dá para saber */
    function explicar(i) {
      const n = R.num(e, i); if (!n) return; const v = R.roda8(e.w, e.h, i), feitas = v.filter((j) => e.marca.has(j) || e.borrou.has(j)).length, f = v.filter((j) => !e.ab.has(j) && !e.marca.has(j) && !e.borrou.has(j)); explica = { i, v: f, t: 1 }; explicou = true; vibrar(6, 40); som('caneta', { v: 0.2 });
      ctx.dica(!f.length ? 'pronto1' : feitas >= n ? 'livre' : f.length + feitas === n && !feitas ? (n === 1 ? 'saoTodas1' : 'saoTodasN') : n === 1 ? 'conta1' : 'contaN', { n });
    }
    return { w, h, smax: 44, quadro, estado: () => ({ e, cel }), comecar() { placar(); ctx.botoes([['marcar', () => (marcando = !marcando)]]); }, adiantar() { const s = e.t.map((t, i) => (t || e.ab.has(i) ? -1 : i)).filter((i) => i >= 0); if (s.length > 5) abrir(s[0]); const x = e.t.findIndex((t) => t); marcar(x); },
      down(x, y) { sel = e.fim ? -1 : casa(x, y); tempo = performance.now(); longo = false; }, move(x, y) { if (sel >= 0 && casa(x, y) !== sel) sel = -1; }, up() { const i = sel; sel = -1; if (i < 0 || longo) return; if (e.ab.has(i)) explicar(i); else if (marcando) marcar(i); else if (e.marca.has(i)) marcar(i); else abrir(i); }, cancel() { sel = -1; },
      cima(g, S, agora, dt) {
        if (sel >= 0 && !longo && !e.ab.has(sel)) { casaLuz(g, cel(sel)[0] - 1, cel(sel)[1] - 1, q, AMAR, 0.5); if (performance.now() - tempo > 380) { longo = true; marcar(sel); } return true; }
        if (explica) { explica.t -= dt * 0.28; const a = Math.min(1, explica.t * 3); if (explica.t <= 0) explica = null; else { for (const j of explica.v) if (!e.ab.has(j)) casaLuz(g, cel(j)[0] - 1, cel(j)[1] - 1, q, AMAR, 0.6 * a); L.caneta(g, L.roda(...cel(explica.i), 0.88, 3), { cor: AZUL, larg: 0.13 * k, S, alfa: Math.max(0, a) }); return true; } }
        if (culpa) { culpa.t -= dt * 0.35; g.globalAlpha = Math.max(0, Math.min(1, culpa.t * 2)); for (const j of culpa.v) L.caneta(g, L.roda(...cel(j), 0.85, j), { cor: VERM, larg: 0.12 * k, S, alfa: g.globalAlpha }); g.globalAlpha = 1; if (culpa.t <= 0) culpa = null; return true; }
        if (ctx.guia && !ctx.amostra && !explicou && !e.fim && !C.ocupado) { const i = [...e.ab].find((j) => R.num(e, j)); if (i != null) return dedo(g, S, [cel(i)[0] + 1, cel(i)[1] + 1], cel(i), agora); }
        if (ctx.guia && !e.fim && !C.ocupado && e.ab.size < 16) { const i = [...e.ab].filter((j) => R.num(e, j)).flatMap((j) => { const v = R.roda8(e.w, e.h, j), f = v.filter((z) => !e.ab.has(z)), b = f.filter((z) => e.marca.has(z)); return b.length === R.num(e, j) ? f.filter((z) => !e.marca.has(z)) : []; })[0]; if (i != null) return dedo(g, S, [cel(i)[0] + 1, cel(i)[1] + 1], cel(i), agora); }
      } };
  }

  // ======================================================= LIGUE OS PONTOS
  function ligue(ctx) {
    const R = Ligue, f = ctx.fase, d = DESENHOS[f.des], z = 1.12, dx = 1.4, dy = 1.4, P = (v) => v.map(([x, y]) => [x * z + dx, y * z + dy]), pts = P(d.pts), e = R.novo(f, { pts }), w = 28, h = Math.max(...d.pts.map((p) => p[1]), ...d.extra.flat().map((p) => p[1])) * 1.12 + 3, k = 24 / C.escala(w, h, 40), r = Comum.sorte(f.des.length * 31 + 5), todos = pts.map((p, i) => ({ p, t: e.rot[i], i })); let pega = null, livre = null, ajuda = 0;
    { let n = 0, g = 0; const usados = new Set(e.rot); while (n < (f.falsos || 0) && g++ < 4000) { const p = [1.6 + r() * 24.6, 1.6 + r() * (h - 3.2)], t = String(1 + Math.floor(r() * (+e.rot[e.rot.length - 1] + 4))); if (usados.has(t) || todos.some((o) => dist(...o.p, ...p) < 2.3)) continue; usados.add(t); todos.push({ p, t, i: -1 }); n++; } }
    const lab = []; for (const o of todos) { let b = null; for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6, q = [o.p[0] + Math.cos(t) * 1.25, o.p[1] + Math.sin(t) * 1.1], nota = Math.min(1.6, ...todos.filter((x) => x !== o).map((x) => dist(...x.p, ...q)), ...lab.map((x) => dist(...x, ...q) * 0.85)) - (q[0] < 0.7 || q[0] > w - 0.7 || q[1] < 0.6 || q[1] > h - 0.6 ? 3 : 0) + (a === 9 ? 0.05 : 0); if (!b || nota > b.nota) b = { q, nota }; } o.l = b.q; lab.push(b.q); }
    const quadro = todos.map((o) => [{ k: 'ponto', x: o.p[0], y: o.p[1], r: 0.26, cor: '#2f313a', id: 'n' }, { k: 'texto', x: o.l[0], y: o.l[1], t: o.t, tam: 1.5, cor: '#3b3f4a', dens: 0.95, id: 'n' }]), seg = (a, b, s) => ({ k: 'lapis', v: L.mao(a, b, s, 0), cor: '#2f313a', larg: 0.2 * k, s, id: 'l' });
    function ligar(i) {
      if (R.tocar(e, i) !== true) return false; const a = pts[i - 1], b = pts[i]; ajuda = 0; livre = null; vibrar(8, 60); C.jaRiscado([seg(a, b, i)]); C.riscoCurto(0.45); if (i % 5 === 0) ctx.tic((i / 5 - 1) % 6);
      if (e.fim) { const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1])); pega = null; C.apagar((o) => o.id === 'n'); C.riscar([seg(b, pts[0], 99), { k: 'lapis', v: L.vaivem(x0, y0, x1 - x0, y1 - y0, 0.62, 4), clipe: pts, cor: d.cor, larg: 0.42, alfa: 0.75 }, ...d.extra.map((v, i) => ({ k: 'caneta', v: P(v).flatMap((p, j, u) => (j && v.length < 9 ? L.reta(u[j - 1], p, 4).slice(1) : [p])), cor: '#2f313a', larg: 0.16 * k, s: i })), ...(d.pinta || []).map(([x, y, r]) => ({ k: 'ponto', x: x * z + dx, y: y * z + dy, r: r * z, cor: '#2f313a' }))], { vel: 1.1, aoFim: () => ctx.fim(true) }); }
      return true;
    }
    const alvo = () => pts[e.n], perto = (x, y) => { let b = null, m = 1.7; for (const o of todos) { const u = dist(x, y, ...o.p); if (u < m) { m = u; b = o; } } return b; };
    return { w, h, smax: 40, quadro, comecar() {}, estado: () => ({ e, pts }), adiantar() { for (let i = 1; i < (f.ate || 5); i++) ligar(i); },
      down(x, y) { if (e.fim) return; pega = { x, y, andou: 0 }; livre = [x, y]; if (dist(x, y, ...alvo()) < 1.5) { ligar(e.n); pega && (pega.andou = 9); } }, move(x, y) { if (!pega || e.fim) return; pega.andou = Math.max(pega.andou, dist(x, y, pega.x, pega.y)); livre = [x, y]; if (dist(x, y, ...alvo()) < 1.05) { ligar(e.n); livre = [x, y]; } else if (pega.andou > 0.5) C.chiar(0.3, 1.1); },
      up(x, y) { C.chiar(0); const p = pega; pega = null; livre = null; if (!p || p.andou > 1 || e.fim) return; const o = perto(x, y); if (o && (o.i < 0 || o.i > e.n)) { e.erros++; ajuda++; pisca = { p: o.p, t: 1 }; ctx.erro(); if (f.tipo) ctx.dica('t_' + f.tipo); } }, cancel() { pega = null; livre = null; C.chiar(0); },
      cima(g, S, agora, dt) {
        if (e.fim) return false; let vivo = false; const u = pts[e.n - 1]; if (livre && pega?.andou > 0.5) L.risco(g, L.reta(u, livre), { cor: '#2f313a', larg: 0.16 * k, S, alfa: 0.55 }); g.fillStyle = AMAR; g.globalAlpha = 0.9; g.beginPath(); g.arc(...u, 0.5, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#2f313a'; g.beginPath(); g.arc(...u, 0.24, 0, 7); g.fill();
        if (pisca) { pisca.t -= dt; if (pisca.t > 0) { L.caneta(g, L.roda(...pisca.p, 0.75, 2), { cor: VERM, larg: 0.13 * k, S, alfa: Math.min(1, pisca.t * 2) }); vivo = true; } else pisca = null; }
        if (ajuda >= 2) { const o = alvo(), q = 0.8 + Math.sin(agora / 160) * 0.12; L.caneta(g, L.roda(...o, q, 4), { cor: '#1f8a5b', larg: 0.13 * k, S }); vivo = true; } if (ctx.guia && !pega && e.n < (ctx.amostra ? 7 : 3)) { dedo(g, S, u, alvo(), agora); vivo = !C.calmo; } return vivo;
      } };
  }
  let pisca = null;

  // ======================================================= desenhinhos, numa caixa de 10x10
  const lp = (a, b, s = 1, o = {}) => ({ k: 'lapis', v: L.mao(a, b, s), cor: GRAF, larg: 0.28, s, ...o }), tx = (x, y, t, cor = GRAF, tam = 2.4) => ({ k: 'texto', x, y, t, tam, cor, dens: 0.95 });
  Object.assign(Jogos.mini, {
    labirinto: () => [...[[1, 1, 9, 1], [9, 1, 9, 6.4], [9, 9, 1, 9], [1, 9, 1, 3.6], [3.6, 1, 3.6, 6.4], [1, 6.4, 1.2, 6.4], [6.2, 3.6, 6.2, 9], [6.2, 3.6, 7, 3.6]].map(([a, b, c, d], i) => lp([a, b], [c, d], i)), { k: 'caneta', v: [[0.4, 2.3], [2.3, 2.3], [2.3, 5], [2.4, 7.7], [4.9, 7.7], [4.9, 5], [5, 2.3], [7.7, 2.4], [7.7, 5], [7.6, 7.7], [9.8, 7.7]].flatMap((p, i, v) => (i ? L.reta(v[i - 1], p, 5) : [p])), cor: AZUL, larg: 0.36 }],
    sudoku: () => [...[1, 5, 9].flatMap((p, i) => [lp([p, 1], [p, 9], i, { larg: 0.34 }), lp([1, p], [9, p], i + 4, { larg: 0.34 })]), ...[3, 7].flatMap((p, i) => [lp([p, 1], [p, 9], i, { larg: 0.14 }), lp([1, p], [9, p], i + 4, { larg: 0.14 })]), tx(2, 2.1, '1'), tx(6, 2.1, '4'), tx(4, 4.1, '3', AZUL), tx(8, 4.1, '2'), tx(2, 6.1, '3'), tx(6, 6.1, '2', AZUL), tx(4, 8.1, '4'), tx(8, 8.1, '1', AZUL)],
    caca: () => [{ k: 'marca', v: L.reta([2, 5], [8, 5]), cor: '#ffdf45', larg: 2 }, { k: 'marca', v: L.reta([8, 2.2], [8, 7.9]), cor: '#8fd0f5', larg: 2 }, ...(Comum.idioma === 'pt' ? ['RVS', 'LUA', 'EOR'] : ['RVS', 'SUN', 'EOE']).flatMap((l, y) => [...l].map((c, x) => tx(2 + x * 3, 2.2 + y * 2.85, c, '#2f313a', 2.7)))],
    pares: () => [...[['#cf3b30', [[1.8, 1.8], [1.8, 8.2], [5, 8.2]], '1'], ['#1f8a5b', [[5, 1.8], [5, 5], [8.2, 5], [8.2, 8.2]], '2']].flatMap(([c, v, n]) => [{ k: 'caneta', v: v.flatMap((p, i) => (i ? L.reta(v[i - 1], p, 5) : [p])), cor: c, larg: 0.6 }, ...[v[0], v[v.length - 1]].flatMap(([x, y]) => [{ k: 'cheio', v: L.roda(x, y, 1.15), cor: '#fdfdfa' }, { k: 'caneta', v: L.roda(x, y, 1.15), cor: c, larg: 0.26 }, tx(x, y + 0.1, n, c, 2)])]), { k: 'ponto', x: 8.2, y: 1.8, r: 0.3, cor: '#7b8090' }],
    palavra: () => [...noLugar([...florSecreta().base, ...florSecreta().partes.slice(0, 4).flat()].map((o) => ({ ...o, larg: (o.larg || 0) * 1.35 })), 1, 0.2, 0.9), ...[0, 1, 2, 3].map((i) => lp([1.2 + i * 2.1, 9.7], [2.6 + i * 2.1, 9.7], i))],
    borroes: () => [...[1, 3.67, 6.33, 9].flatMap((p, i) => [lp([p, 1], [p, 9], i, { larg: 0.18 }), lp([1, p], [9, p], i + 4, { larg: 0.18 })]), tx(2.3, 2.5, '1', AZUL), tx(5, 2.5, '2', '#1f8a5b'), tx(2.3, 5.1, '2', '#1f8a5b'), ...bomba(4.9, 5.1, 0.72), ...[[6.6, 1.3], [1.3, 6.6], [6.6, 6.6]].map(([x, y], i) => ({ k: 'lapis', v: L.vaivem(x, y, 2.1, 2.1, 0.6, i), cor: '#8d93a3', larg: 0.26, alfa: 0.8 })), tx(7.7, 5.1, '1', AZUL), tx(5, 7.8, '1', AZUL)],
    ligue: () => { const v = DESENHOS.peixe.pts.map(([x, y]) => [x * 0.44 + 0.3, y * 0.44 + 0.4]); return [{ k: 'lapis', v: v.slice(0, 8).flatMap((p, i, u) => (i ? L.reta(u[i - 1], p, 4) : [p])), cor: '#2f313a', larg: 0.32 }, ...v.map(([x, y]) => ({ k: 'ponto', x, y, r: 0.3, cor: '#2f313a' })), { k: 'ponto', x: 2.8, y: 4.5, r: 0.26, cor: '#2f313a' }]; },
  });
  Object.assign(Jogos, { bomba, labirinto, sudoku, caca, pares, palavra, borroes, ligue, estrela });
})();
