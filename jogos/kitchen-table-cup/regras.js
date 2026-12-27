// Kitchen Table Cup: regras dos três jogos (botão, prego, pênalti) em cima do Motor. Sem DOM.
const Regras = (() => {
  'use strict';
  const M = typeof Motor !== 'undefined' ? Motor : require('./motor.js'); const { W, H, RD, RB } = M, lim = M.lim, hip = M.hip;
  // formações: [os outros], do goleiro para a frente. O último botão não está aqui: na saída ele fica atrás da bola; na defesa, fecha o caminho reto do gol
  const FORM = {
    fechada: { 1: [], 2: [[50, 110]], 3: [[37, 101], [63, 101]], 4: [[50, 118], [36, 99], [64, 99]], 5: [[38, 118], [62, 118], [34, 98], [66, 98]] },
    aberta: { 1: [], 2: [[62, 106]], 3: [[20, 86], [80, 86]], 4: [[50, 112], [18, 84], [82, 84]], 5: [[34, 112], [66, 112], [16, 82], [84, 82]] },
  };
  const NA_BOLA = [50, 81], FECHA = [50, 89];
  const lado = (t, x, y) => (t ? [W - x, H - y] : [x, y]);
  const golY = (t) => (t === 0 ? 0 : H); // linha que o time t ataca

  const naMeta = (b) => (b.x < 26 || b.x > 74 ? -1 : b.y < 10 ? 1 : b.y > H - 10 ? 0 : -1);
  // ---------- botão
  /** cfg: {sup, times:[[mat..],[mat..]], alvo, faltas, gol:[{},{}], pocas, queda, comeca} */
  function botao(cfg) {
    const P = { modo: 'botao', cfg, placar: [0, 0], alvo: cfg.alvo || 2, limite: cfg.limite || 30, vez: cfg.comeca || 0, toques: 3, seco: 0, lances: 0, fim: null, falta: null };
    const w = P.w = M.mundo(cfg.sup, { pocas: cfg.pocas, queda: cfg.queda, borda: cfg.borda }); M.traves(w);
    cfg.times.forEach((v, t) => v.forEach((mat) => M.disco(w, 0, 0, t, mat))); M.bola(w, 50, 69); for (const [x, y] of cfg.pregos || []) M.prego(w, x, y);
    for (const t of [0, 1]) M.goleiro(w, t, cfg.gol?.[t]); saida(P); return P;
  }
  function saida(P) { // cada um no seu lugar, quem sai fica mais perto da bola
    const w = P.w; M.frear(w); for (const t of [0, 1]) { const v = w.discos.filter((d) => d.time === t), f = [...((FORM[P.cfg.forma?.[t]] || FORM.fechada)[v.length] || []), t === P.vez ? NA_BOLA : FECHA]; v.forEach((d, i) => { [d.x, d.y] = lado(t, ...f[i]); d.a = 0; }); }
    w.bola.x = 50; w.bola.y = 69; w.gol = null; w.ult = -1; P.saindo = true; /* o 1º toque sai pelo chão, sem cavadinha */ for (const g of w.gols) if (g) { g.fila = []; g.alvo = 50; }
  }
  const foto = (w) => ({ d: w.discos.map((d) => [d.x, d.y, d.a]), b: [w.bola.x, w.bola.y] });
  function jogar(P, j) { P.antes = P.w.bola ? foto(P.w) : null; P.w.tocou = []; P.w.defesa = null; P.lances++; M.lancar(P.w, P.w.discos[j.i], j.ang, j.f, P.saindo ? 0 : j.ef || 0, !!j.cava && !P.saindo); P.saindo = false; }
  /** afasta botões de um lugar para caber bola ou batedor */
  function abrir(w, x, y, r, menos) { for (const d of w.discos) if (d !== menos) { let q = hip(d.x - x, d.y - y); if (q < r) { const nx = q > 0.1 ? (d.x - x) / q : 1, ny = q > 0.1 ? (d.y - y) / q : 0; d.x = lim(x + nx * r, RD, W - RD); d.y = lim(y + ny * r, RD + 4, H - RD - 4); if (hip(d.x - x, d.y - y) < r - 0.1) d.x = lim(x + (x < 50 ? r : -r), RD, W - RD); } } }
  function desencostar(w) { for (let k = 0; k < 30; k++) for (const a of w.discos) for (const b of w.discos) if (a.k < b.k) { const q = hip(a.x - b.x, a.y - b.y) || 0.01; if (q < 10.05) { const s = (10.1 - q) / 2, nx = (a.x - b.x) / q || 1, ny = (a.y - b.y) / q; a.x = lim(a.x + nx * s, RD, W - RD); a.y = lim(a.y + ny * s, RD, H - RD); b.x = lim(b.x - nx * s, RD, W - RD); b.y = lim(b.y - ny * s, RD, H - RD); } } }
  function cobranca(P, t, x, y) { // bola parada com um botão do time t atrás dela, mirando o gol
    const w = P.w, b = w.bola, s = t ? 1 : -1; b.x = lim(x, 8, W - 8); b.y = lim(y, 16, H - 16);
    const gx = 50 - b.x, gy = golY(t) - b.y, q = hip(gx, gy), bx = lim(b.x - gx / q * 11, RD, W - RD), by = b.y - gy / q * 11;
    const d = w.discos.filter((o) => o.time === t).sort((a, c) => hip(a.x - bx, a.y - by) - hip(c.x - bx, c.y - by))[0];
    d.x = bx; d.y = by; for (let i = 0; i < 4; i++) { abrir(w, b.x, b.y, 11, d); abrir(w, bx, by, 10.4, d); desencostar(w); d.x = bx; d.y = by; } void s;
  }
  function passarVez(P, t) { P.vez = t; P.toques = 3; }
  /** chamada quando tudo parou (ou foi gol). devolve {tipo, t} */
  function assentar(P) { // passou do limite: quem está na frente ganha quando a vez acaba; empatado, vai para o desempate (fim = 2) ou vale o próximo gol
    const r = lance(P); if (P.fim === null && P.lances >= P.limite && (r.tipo === 'acabou' || r.tipo === 'perdeu' || r.tipo === 'errou')) { if (P.placar[0] !== P.placar[1]) P.fim = P.placar[0] > P.placar[1] ? 0 : 1; else if (P.cfg.desempate) P.fim = 2; }
    return r;
  }
  function lance(P) {
    const w = P.w, t = P.vez, b = w.bola; let r;
    if (w.gol !== null) {
      const g = w.gol; P.placar[g]++; P.seco = 0; r = { tipo: 'gol', t: g, contra: g !== t };
      if (P.placar[g] >= P.alvo || P.lances >= P.limite && P.placar[0] !== P.placar[1]) { P.fim = g; return r; } P.vez = 1 - g; P.toques = 3; P.depois = () => saida(P); return r;
    }
    if (P.cfg.faltas && w.primeiro === 1 - t) {
      const o = 1 - t, area = Math.abs(P.antes.b[1] - golY(o)) < 34 && Math.abs(P.antes.b[0] - 50) < 32; passarVez(P, o); r = { tipo: area ? 'penalti' : 'falta', t: o };
      const f = P.antes; P.depois = () => { M.frear(w); w.discos.forEach((d, i) => { [d.x, d.y, d.a] = f.d[i]; }); [b.x, b.y] = f.b; if (area) { cobranca(P, o, 50, o ? H - 30 : 30); for (const d of w.discos) if (Math.abs(d.y - golY(o)) < 30 && Math.abs(d.x - 50) < 26) d.x = d.x < 50 ? 14 : 86; desencostar(w); } else cobranca(P, o, b.x, b.y); };
      return r;
    }
    M.frear(w); const tocou = w.ult >= 0 || w.defesa !== null;
    const meta = naMeta(b); // bola morta na boca do gol: o goleiro repõe
    if (meta >= 0) { passarVez(P, meta); P.seco = 0; P.depois = () => cobranca(P, meta, lim(b.x, 30, 70), meta ? 24 : H - 24); return { tipo: 'meta', t: meta }; }
    if (!tocou) { if (++P.seco > 5) { P.seco = 0; passarVez(P, 1 - t); P.depois = () => saida(P); return { tipo: 'centro', t: 1 - t }; } passarVez(P, 1 - t); return { tipo: 'errou', t: 1 - t }; }
    P.seco = 0;
    if (w.ult === t && --P.toques > 0) return { tipo: 'segue', t }; const perdeu = w.ult !== t; passarVez(P, 1 - t); return { tipo: perdeu ? 'perdeu' : 'acabou', t: 1 - t };
  }
  const arrumar = (P) => { if (P.depois) { P.depois(); P.depois = null; if (P.modo === 'botao') for (const d of P.w.discos) for (const p of P.w.pregos) { const q = hip(d.x - p.x, d.y - p.y); if (p.mat !== 'trave' && q < 6.4) { d.x = p.x + (d.x - p.x) / (q || 1) * 6.5 || p.x + 6.5; d.y = p.y + (d.y - p.y) / (q || 1) * 6.5; } } } P.w.gol = null; };

  // ---------- prego
  const k = H / 160, m = (v) => v.map(([x, y]) => [x, y * k]);
  const TABUAS = { // metade de baixo; a de cima é o espelho em ponto
    tres: m([[50, 128]]), cerca: m([[21, 140], [79, 140], [50, 127], [32, 120], [68, 120], [20, 113], [80, 113], [43, 104], [57, 104]]), molas: m([[40, 141], [60, 141], [17, 141], [83, 141], [35, 121], [65, 121], [16, 120], [84, 120], [45, 106], [55, 106], [27, 105], [73, 105], [50, 133]]), poucos: m([[24, 138], [76, 138], [50, 122], [28, 102], [72, 102]]), quintal: m([[24, 143], [76, 143], [50, 134], [14, 118], [38, 114], [62, 114], [86, 118], [27, 96], [73, 96], [50, 100]]),
    muralha: m([[30, 140], [50, 138], [70, 140], [12, 122], [88, 122], [26, 108], [42, 108], [58, 108], [74, 108], [50, 95], [26, 124], [77, 122]]), losango: m([[50, 140], [36, 127], [64, 127], [22, 112], [50, 112], [78, 112], [36, 97], [64, 97], [9, 135], [91, 135]]),
    chuva: m([[20, 146], [58, 142], [80, 132], [38, 130], [12, 118], [63, 118], [28, 106], [86, 101], [50, 99], [74, 148], [61, 99], [67, 132], [72, 110], [75, 90], [83, 115], [49, 130.3], [31, 141.3]]),
  };
  /** cfg: {tabua, tipos:{indice: material}, alvo, mats:[moeda], extras:[{x,y,time,mat}]} */
  function prego(cfg) {
    const P = { modo: 'prego', cfg, placar: [0, 0], alvo: cfg.alvo || 2, limite: cfg.limite || 24, vez: cfg.comeca || 0, toques: 1, lances: 0, fim: null }, w = P.w = M.mundo(cfg.sup || 'tabua', { moeda: true, borda: 'elastico' });
    M.disco(w, 50, 69, -1, cfg.moeda || 'gude', M.RM); M.traves(w); (TABUAS[cfg.tabua] || []).forEach(([x, y], i) => { const mat = cfg.tipos?.[i] || 'prego'; M.prego(w, x, y, mat, 0); M.prego(w, W - x, H - y, mat, 1); });
    for (const e of cfg.extras || []) M.prego(w, e.x, e.y, e.mat || 'prego', e.time); sairPrego(P); return P;
  }
  /** a saída é do próprio campo, para ninguém fazer gol de primeira */
  function sairPrego(P) { const w = P.w, d = w.discos[0], y = P.vez ? H - 94 : 94; M.frear(w); P.saindo = true; d.y = y; d.x = [50, 44, 56, 38, 62, 32, 68].find((x) => w.pregos.every((p) => hip(p.x - x, p.y - y) > 7.5)) || 50; }
  function podePregar(w, x, y) { return x > 6 && x < W - 6 && y > 9 && y < H - 9 && hip(x - 50, y - 69) > 13 && w.pregos.every((p) => hip(p.x - x, p.y - y) > 11.5) && !((y < 16 || y > H - 16) && x > 40 && x < 60); }
  /** lugar livre mais perto do toque, na metade de baixo; null se a tábua encheu */
  function vaga(w, x, y) { let m = null, d = 1e9; for (let b = 76; b < H - 9; b++) for (let a = 7; a < W - 6; a++) { const q = hip(a - x, b - y); if (q < d && podePregar(w, a, b)) { d = q; m = { x: a, y: b }; } } return m; }
  function assentarPrego(P) {
    const w = P.w; if (w.gol !== null) { const g = w.gol, r = { tipo: 'gol', t: g, contra: g !== P.vez }; P.placar[g]++; if (P.placar[g] >= P.alvo || P.lances >= P.limite && P.placar[0] !== P.placar[1]) { P.fim = g; return r; } P.vez = 1 - g; P.depois = () => sairPrego(P); return r; }
    M.frear(w); if (P.lances >= P.limite) P.fim = P.placar[0] === P.placar[1] ? 2 : P.placar[0] > P.placar[1] ? 0 : 1; P.vez = 1 - P.vez; return { tipo: 'acabou', t: P.vez };
  }

  // ---------- pênalti: sempre o gol de cima quando eu cobro, o de baixo quando eu defendo
  const PB = 32, PD = 11.5;
  /** t cobra. o batedor gira em volta da bola: a linha botão-bola é a mira */
  function penalti(cfg) { const P = { modo: 'penalti', cfg, placar: [0, 0], feitas: [0, 0], marcas: [[], []], total: cfg.total || 3, vez: 0, lances: 0, fim: null }; armar(P); return P; }
  function armar(P) { const t = P.vez, w = P.w = M.mundo(P.cfg.sup, {}); w.deita = true; w.efK = 4.5; w.cavaK = 0.5; M.traves(w); M.bola(w, 50, t ? H - PB : PB); M.disco(w, 50, 50, t, P.cfg.mats?.[t] || 'plastico'); M.goleiro(w, 1 - t, P.cfg.gol?.[1 - t]); mirarPenalti(P, t ? Math.PI / 2 : -Math.PI / 2); return P; }
  function mirarPenalti(P, ang) { const d = P.w.discos[0], b = P.w.bola; d.x = b.x - Math.cos(ang) * PD; d.y = b.y - Math.sin(ang) * PD; d.a = 0; }
  /** onde a mira cruza a linha do goleiro */
  function cruza(P, ang) { const g = P.w.gols.find(Boolean), b = P.w.bola, s = Math.sin(ang); return Math.abs(s) < 0.2 ? 50 : b.x + Math.cos(ang) / s * (g.y - b.y); }
  // goleiro do computador no pênalti: antes, vai devagar atrás da sua mira; na batida, salta para onde a linha reta do elástico aponta
  const LE = [null, [2.2, 22], [2.5, 26], [2.8, 31], [3.1, 35], [3.4, 38], [3.8, 42], [4.2, 46]]; // [pressa de seguir a mira, velocidade do salto]
  const seguir = (P, ang, lento, dt, nivel) => lento + (lim(cruza(P, ang), 47, 53) - lento) * Math.min(1, dt * LE[nivel][0]);
  /** j: {ang, f, ef, cava}. Bola torta engana, porque ele lê a linha reta; os melhores às vezes percebem a curva, ou ficam em pé na cavadinha */
  function saltar(P, j, nivel, r = Math.random) {
    const w = P.w, g = w.gols.find(Boolean); g.mao = true; g.vmax = LE[nivel][1]; g.amax = 1500; g.alvo = cruza(P, j.ang); g.firme = false;
    if (r() < 0.22) g.alvo = 50 + (r() < 0.5 ? -1 : 1) * 12; // às vezes aposta num canto
    else if (j.ef && r() < 0.08 * nivel) { const c = M.clonar(w); c.gols = [null, null]; M.lancar(c, c.discos[0], j.ang, j.f, j.ef); M.ate(c, 1.5, () => { if (Math.abs(c.bola.y - g.y) < 3) { g.alvo = c.bola.x; return false; } }); }
    else if (j.cava && r() < 0.07 * nivel) g.firme = true;
  }
  function assentarPenalti(P) {
    const t = P.vez, foi = P.w.gol !== null; if (foi) P.placar[t]++; P.feitas[t]++; P.marcas[t].push(foi); const r = { tipo: foi ? 'gol' : 'defesa', t, trave: !foi && P.w.defesa === null }; // trave: ninguém pegou, foi para fora
    if (P.cfg.so !== undefined) { if (P.feitas[t] >= P.total || P.placar[t] >= (P.cfg.precisa ?? 99) || (P.cfg.so === 1 && P.feitas[1] - P.placar[1] >= (P.cfg.precisa ?? 99))) P.fim = P.cfg.so === 0 ? (P.placar[0] >= P.cfg.precisa ? 0 : 1) : (P.feitas[1] - P.placar[1] >= P.cfg.precisa ? 0 : 1); P.vez = P.cfg.so; return r; }
    const [a, b] = P.placar, ra = Math.max(0, P.total - P.feitas[0]), rb = Math.max(0, P.total - P.feitas[1]); // acaba quando não dá mais para alcançar; empate segue alternado
    if (a > b + rb && (ra || rb || P.feitas[0] === P.feitas[1])) P.fim = 0; else if (b > a + ra && (ra || rb || P.feitas[0] === P.feitas[1])) P.fim = 1;
    P.vez = 1 - t; return r;
  }

  /** o que mostrar antes de soltar: caminho do botão até a primeira batida e um pedaço da bola. pedaco = Infinity: até onde ela para (fim) */
  function prever(w, j, pedaco = 16) {
    const c = M.clonar(w), d = c.discos[j.i], a = [[d.x, d.y]], b = []; c.gols = [null, null]; /* o goleiro se mexe: a linha mostra o caminho sem ele */ M.lancar(c, d, j.ang, j.f, j.ef || 0, j.cava); c.ev = []; let x0, y0, n = 0, bate = -1;
    M.ate(c, pedaco === Infinity ? 8 : 4, () => {
      if (++n % 6 === 0 && bate < 0) a.push([d.x, d.y]);
      if (bate < 0 && c.ev.some((e) => e.tipo !== 'rejunte' && e.tipo !== 'agua')) { bate = n; a.push([d.x, d.y]); const q = c.ev.find((e) => e.tipo !== 'rejunte' && e.tipo !== 'agua'); if (q.tipo !== 'bola') { b.tipo = q.tipo; return false; } x0 = c.bola.x; y0 = c.bola.y; b.push([x0, y0]); }
      if (bate >= 0 && n % 5 === 0) { b.push([c.bola.x, c.bola.y, c.bola.z]); if (hip(c.bola.x - x0, c.bola.y - y0) > pedaco) return false; }
    }); return { a, b, fim: pedaco === Infinity && b.length ? [c.bola.x, c.bola.y, c.gol] : null };
  }
  return { sairPrego, FORM, FECHA, NA_BOLA, naMeta, TABUAS, PB, PD, golY, botao, saida, jogar, assentar, arrumar, cobranca, prego, podePregar, vaga, assentarPrego, penalti, armar, mirarPenalti, cruza, seguir, saltar, assentarPenalti, prever, desencostar };
})();
if (typeof module !== 'undefined') module.exports = Regras;
