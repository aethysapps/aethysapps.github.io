// Kitchen Table Cup: o motor de física, um só para botão, prego e pênalti. Sem DOM (página e Node).
// Unidades: 1 = 1 cm, segundos. Campo 100 x 138; o time 0 ataca y = 0. Passo fixo de 1/480 s, sem sorteio:
// a mesma jogada dá sempre o mesmo resultado. O maior passo possível (0,67 cm) é menor que o raio de tudo,
// então nada atravessa nada.
const Motor = (() => {
  'use strict';
  const DT = 1 / 480, G = 1000, VMAX = 320, W = 100, H = 138, G0 = 31, G1 = 69, FUNDO = 11;
  const RD = 5, RB = 1.9, HD = 2.2, HG = 8, BARRA = 10, LG = 13, EG = 3.4, YG = 4.6;
  const RAMPA = 13.5, SOBE = 1.4; // beirada da mesa
  const RM = 3.6, RP = 1.25, RT = 1.3; // RM: bolinha de gude do futebol de prego
  const GUDE = 2.2, ALTO = 5; // a bolinha é grande e freia mais que a bola de cortiça; acima de ALTO ela passa por cima do prego
  // at: disco arrastando; roda: bola rolando; desl: bola patinando; quica: pulo; curva: quanto o giro entorta a bola
  const SUPERFICIES = {
    formica:  { at: 0.150, roda: 0.028, desl: 0.22, quica: 0.62, curva: 0.030 },
    feltro:   { at: 0.250, roda: 0.062, desl: 0.45, quica: 0.40, curva: 0.050 },
    tabua:    { at: 0.140, roda: 0.040, desl: 0.28, quica: 0.50, curva: 0.030 },
    ceramica: { at: 0.135, roda: 0.022, desl: 0.18, quica: 0.70, curva: 0.026, rejunte: { passo: 25, x0: 0, y0: 6.5, meia: 1.15, fundo: 0.11 } },
    laje:     { at: 0.230, roda: 0.048, desl: 0.40, quica: 0.50, curva: 0.036, agua: 0.012 },
    tapete:   { at: 0.360, roda: 0.100, desl: 0.60, quica: 0.22, curva: 0.055 },
    mogno:    { at: 0.120, roda: 0.024, desl: 0.20, quica: 0.58, curva: 0.030 },
  };
  // m: massa (o botão comum é 1); e: devolve; at: atrito na batida; liso: multiplica o arrasto na mesa
  const MATERIAIS = {
    plastico: { m: 1.00, e: 0.80, at: 0.20, liso: 1.00 }, tampinha: { m: 0.60, e: 0.70, at: 0.32, liso: 1.12 },
    ficha:    { m: 1.10, e: 0.74, at: 0.22, liso: 0.86 }, borracha: { m: 1.05, e: 0.88, at: 0.55, liso: 1.25 },
    jacaranda: { m: 0.90, e: 0.78, at: 0.24, liso: 0.92 }, aco:      { m: 1.90, e: 0.86, at: 0.14, liso: 0.95 },
    osso:     { m: 1.20, e: 0.84, at: 0.18, liso: 0.88 }, vidro:    { m: 1.30, e: 0.90, at: 0.10, liso: 0.76 },
    gude:     { m: 1.00, e: 0.80, at: 0.12, liso: 1.00 }, leitosa:  { m: 1.05, e: 0.50, at: 0.20, liso: 1.10 }, esfera:   { m: 1.30, e: 0.72, at: 0.08, liso: 0.62 }, pulapula: { m: 0.90, e: 1.00, at: 0.40, liso: 1.25 },
    bola:     { m: 0.20, e: 0.80, at: 0.02, liso: 1 },
    madeira:  { e: 0.62, at: 0.25 }, regua: { e: 0.66, at: 0.22 }, vassoura: { e: 0.60, at: 0.20 }, tijolo: { e: 0.50, at: 0.50 }, livro: { e: 0.42, at: 0.35 }, toalha: { e: 0.12, at: 0.55 }, elastico: { e: 0.93, at: 0.35 }, caixa: { e: 0.32, at: 0.35 }, rede: { e: 0.02, at: 0.6 }, trave: { e: 0.74, at: 0.15 },
    prego:    { e: 0.72, at: 0.12 }, tachinha: { e: 0.22, at: 0.40 }, mola: { e: 1.00, at: 0.10 },
  };
  const DISCOS = ['plastico', 'tampinha', 'ficha', 'borracha', 'jacaranda', 'aco', 'osso', 'vidro'], BOLINHAS = ['gude', 'leitosa', 'esfera', 'pulapula'];
  // a puxada do dedo em cm de mesa vira força: a mesma conta no treino, na copa, no pênalti e no prego
  const FOLGA = 4, PUXA = 34;
  const puxada = (cm) => lim((cm - FOLGA) / PUXA, 0, 1), puxadaPara = (f) => FOLGA + PUXA * f;
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hip = (a, b) => Math.sqrt(a * a + b * b);

  function mundo(sup = 'formica', o = {}) {
    return { sup, s: SUPERFICIES[sup], discos: [], bola: null, pregos: [], gols: [null, null], pocas: o.pocas || [], queda: o.queda || null,
      borda: o.borda || 'madeira', moeda: !!o.moeda, t: 0, n: 0, gol: null, ev: null, ult: -1, primeiro: null, mov: false };
  }
  const disco = (w, x, y, time, mat = 'plastico', r = RD) => { const m = MATERIAIS[mat].m; const d = { k: w.discos.length, tipo: 'd', x, y, time, mat, r, m, i: (w.moeda ? 0.4 : 0.5) * m * r * r, vx: 0, vy: 0, w: 0, a: 0, imp: null, cava: false, z: 0, vz: 0, wx: 0, wy: 0 }; w.discos.push(d); return d; };
  const bola = (w, x, y) => (w.bola = { k: -1, tipo: 'b', time: -1, x, y, z: 0, vz: 0, r: RB, m: 0.2, i: 0.4 * 0.2 * RB * RB, mat: 'bola', vx: 0, vy: 0, w: 0, wx: 0, wy: 0 });
  const prego = (w, x, y, mat = 'prego', time = -1) => { const p = { x, y, r: mat === 'trave' ? RT : RP, mat, time, qx: 0, qy: 0, ux: 0, uy: 0 }; w.pregos.push(p); return p; };
  /** goleiro (caixinha de fósforo): lado 0 defende y = H, lado 1 defende y = 0 */
  const goleiro = (w, lado, o = {}) => (w.gols[lado] = { lado, x: 50, y: lado ? YG : H - YG, vx: 0, l: o.l || LG, h: EG, vmax: o.vmax ?? 60, amax: o.amax ?? 700, reacao: o.reacao ?? 0.25, erro: o.erro || 0, ronda: o.ronda || 0, mao: false, alvo: 50, fila: [], alto: HG, firme: false, depe: !!o.depe });
  function traves(w) { for (const [x, y] of [[G0, 0], [G1, 0], [G0, H], [G1, H]]) prego(w, x, y, 'trave'); }

  function clonar(w) {
    return { ...w, ev: null, discos: w.discos.map((d) => ({ ...d, imp: d.imp && { ...d.imp } })), bola: w.bola && { ...w.bola }, pregos: w.pregos.map((p) => ({ ...p })), gols: w.gols.map((g) => g && { ...g, fila: g.fila.slice() }) };
  }
  /** petel. ang = direção; f = força 0..1; ef = onde a palheta aperta (-1 esquerda .. 1 direita); cava = por baixo da bola */
  function lancar(w, d, ang, f, ef = 0, cava = false) {
    const v = velocidade(d, f) * Math.sqrt(1 - 0.35 * ef * ef) * (w.moeda ? 0.72 : 1), n = 10; // a palheta empurra por 10 passos (21 ms), o corpo já anda no 1º
    d.imp = { n, x: Math.cos(ang) * v / n, y: Math.sin(ang) * v / n, w: (w.moeda ? 0.3 : 0.24) * v * ef / n }; d.cava = cava; if (w.moeda && cava) { d.vz = lim(52 + v * 0.42, 60, 118); d.z = 0.01; d.imp.x *= 0.8; d.imp.y *= 0.8; d.cava = false; } d.ef = Math.abs(ef); w.ult = -1; w.primeiro = null; w.autor = d.k; w.mov = true; w.t0 = w.t;
  }
  const velocidade = (d, f) => 262 * Math.pow(lim(f, 0, 1), 1.25) * Math.pow(d.m, -0.35) + 6;
  const forcaPara = (d, v) => lim(Math.pow(Math.max(0, v - 6) / (262 * Math.pow(d.m, -0.35)), 0.8), 0, 1);

  const ev = (w, tipo, x, y, f, a, b, o) => { if (w.ev && f > 1.5) w.ev.push({ tipo, x, y, f, a, b, t: w.t, o }); };

  /** batida de a em b (b nulo = parede fixa). nx,ny aponta de b para a. bvx: velocidade do obstáculo. Só tira energia. */
  function bater(w, a, b, nx, ny, matB, bvx = 0, pega = 1) {
    const ma = MATERIAIS[a.mat], mb = MATERIAIS[matB], ia = 1 / a.m, ib = b ? 1 / b.m : 0, tx = -ny, ty = nx;
    const rx = a.vx - (b ? b.vx : bvx), ry = a.vy - (b ? b.vy : 0), vn = rx * nx + ry * ny;
    if (vn >= 0) return 0;
    let e = Math.sqrt(ma.e * mb.e) * lim(0.35 + -vn / 30, 0.35, 1); // devagar, quase não quica
    const jn = -(1 + e) * vn / (ia + ib);
    // ponto de contato: a em -n*ra, b em +n*rb. velocidade tangencial = v·t - ra*wa - rb*wb
    const vt = rx * tx + ry * ty - a.r * a.w - (b ? b.r * b.w : 0), kt = ia + ib + a.r * a.r / a.i + (b ? b.r * b.r / b.i : 0);
    const mu = Math.sqrt(ma.at * mb.at) * pega, jt = lim(-vt / kt, -mu * jn, mu * jn);
    a.vx += (jn * nx + jt * tx) * ia; a.vy += (jn * ny + jt * ty) * ia; a.w -= jt * a.r / a.i;
    if (b) { b.vx -= (jn * nx + jt * tx) * ib; b.vy -= (jn * ny + jt * ty) * ib; b.w -= jt * b.r / b.i; }
    return -vn;
  }

  function campo(w, x, y, o) { // força do relevo (gradiente de um potencial: conserva energia)
    let gx = 0, gy = 0; const j = w.s.rejunte;
    if (w.queda) { gx += w.queda[0]; gy += w.queda[1]; }
    // a beirada sobe de leve: bola fraca volta para o jogo em vez de morrer encostada
    const q0 = w.s.roda * G * SOBE; if (x < RAMPA) gx += q0; else if (x > W - RAMPA) gx -= q0; const ry = y < RAMPA ? RAMPA - y : y > H - RAMPA ? y - H + RAMPA : 0; if (ry) { const k = lim(Math.abs(x - 50) / 10 - 2.2, 0, 1); gy += y < 69 ? q0 * k : -q0 * k; if (k > 0 && k < 1) gx -= Math.sign(x - 50) * q0 * ry / 10; } // na boca do gol é plano
    if (j) {
      const k = Math.PI / j.meia, q = j.fundo * G * k / 2;
      let s = x - j.x0; s -= Math.round(s / j.passo) * j.passo; if (s > -j.meia && s < j.meia && x > 3 && x < W - 3) gx -= q * Math.sin(k * s);
      s = y - j.y0; s -= Math.round(s / j.passo) * j.passo; if (s > -j.meia && s < j.meia) gy -= q * Math.sin(k * s);
    }
    o[0] = gx; o[1] = gy;
  }
  function potencial(w, x, y) { let v = 0; const j = w.s.rejunte, q0 = w.s.roda * G * SOBE; v += q0 * (Math.max(0, RAMPA - x) + Math.max(0, x - W + RAMPA)); v += q0 * (Math.max(0, RAMPA - y) + Math.max(0, y - H + RAMPA)) * lim(Math.abs(x - 50) / 10 - 2.2, 0, 1); if (w.queda) v -= w.queda[0] * x + w.queda[1] * y; if (j) { const f = (s) => { s -= Math.round(s / j.passo) * j.passo; return Math.abs(s) < j.meia ? -j.fundo * G * (1 + Math.cos(Math.PI * s / j.meia)) / 2 : 0; }; if (x > 3 && x < W - 3) v += f(x - j.x0); v += f(y - j.y0); } return v; }
  /** as quinas do rejunte raspam a bola: come só a velocidade atravessada ao vão */
  function raspar(j, B) {
    let s = B.x - j.x0; s -= Math.round(s / j.passo) * j.passo; if (s > -j.meia && s < j.meia) { const q = 1 - 14 * DT / (1 + B.vx * B.vx / 144); B.vx *= q; B.wy *= q; }
    s = B.y - j.y0; s -= Math.round(s / j.passo) * j.passo; if (s > -j.meia && s < j.meia) { const q = 1 - 14 * DT / (1 + B.vy * B.vy / 144); B.vy *= q; B.wx *= q; }
  }
  const naPoca = (w, x, y) => { for (const p of w.pocas) { const a = (x - p.x) / p.rx, b = (y - p.y) / p.ry; if (a * a + b * b < 1) return true; } return false; };
  const cel = (j, x, y) => Math.floor((x - j.x0) / j.passo) * 100 + Math.floor((y - j.y0) / j.passo);
  const g2 = [0, 0];

  function passo(w) {
    const s = w.s, D = w.discos, B = w.bola; w.t += DT; w.n++;
    // 1) discos: arrasto e giro dividem o mesmo atrito, por isso param juntos
    for (const d of D) {
      if (w.moeda) { if (d.imp) { d.vx += d.imp.x; d.vy += d.imp.y; d.w += d.imp.w; d.wy += d.imp.x / d.r; d.wx -= d.imp.y / d.r; if (!--d.imp.n) d.imp = null; } andarBola(w, d, s, GUDE * MATERIAIS[d.mat].liso); continue; } // bolinha de gude: rola
      if (d.imp) { d.vx += d.imp.x; d.vy += d.imp.y; d.w += d.imp.w; if (!--d.imp.n) d.imp = null; }
      if (!d.vx && !d.vy && !d.w) continue;
      const j = s.rejunte && w.ev ? cel(s.rejunte, d.x, d.y) : 0, molhado = w.pocas.length && naPoca(w, d.x, d.y);
      const v = hip(d.vx, d.vy), giro = 0.7 * d.r * d.w, q = hip(v, giro);
      const mu = s.at * MATERIAIS[d.mat].liso * (molhado ? 0.45 : 1) * (0.5 + 0.5 * Math.min(1, q / 9));
      let f = mu * G * DT / q + (molhado ? 0.012 * v * DT : 0);
      if (f >= 1 || q < 0.12) { d.vx = d.vy = d.w = 0; } else { d.vx *= 1 - f; d.vy *= 1 - f; d.w *= 1 - 0.98 * f; }
      const k = v > VMAX ? VMAX / v : 1; d.vx *= k; d.vy *= k; d.x += d.vx * DT; d.y += d.vy * DT; d.a += d.w * DT;
      if (w.ev) { if (s.rejunte && cel(s.rejunte, d.x, d.y) !== j) ev(w, 'rejunte', d.x, d.y, v, d); if (molhado !== d.mol) { d.mol = molhado; if (molhado) ev(w, 'agua', d.x, d.y, v, d); } }
    }
    // 2) bola: patina, pega rolamento, rola; no ar só cai
    if (B) andarBola(w, B, s);
    // 3) goleiros
    for (const g of w.gols) if (g) andarGoleiro(w, g);
    // 4) contatos, duas passadas para pilhas de botões
    for (let it = 0; it < 2; it++) {
      for (let i = 0; i < D.length; i++) {
        const a = D[i], ma = a.vx || a.vy || a.w;
        for (let j = i + 1; j < D.length; j++) { const b = D[j]; if (!ma && !b.vx && !b.vy && !b.w && it === 0) continue; discoDisco(w, a, b); }
        if (B) discoBola(w, a, B);
      }
      for (const d of D) if (d.vx || d.vy || it) fixos(w, d);
      if (B) fixos(w, B);
    }
    // 5) pregos tremem (só para ver e ouvir; a posição de batida não muda)
    for (const p of w.pregos) if (p.qx || p.qy || p.ux || p.uy) { p.ux += (-p.qx * 24000 - p.ux * 14) * DT; p.uy += (-p.qy * 24000 - p.uy * 14) * DT; p.qx += p.ux * DT; p.qy += p.uy * DT; if (Math.abs(p.qx) + Math.abs(p.qy) + (Math.abs(p.ux) + Math.abs(p.uy)) / 150 < 0.004) p.qx = p.qy = p.ux = p.uy = 0; }
    cansar(w); if (w.n % 24 === 0) adormecer(w);
    // 6) gol
    if (w.gol === null) { const c = w.moeda ? D[0] : B; if (c && c.x > G0 && c.x < G1) { const q = w.moeda ? 0.8 : c.r; if (c.y < -q) w.gol = 0; else if (c.y > H + q) w.gol = 1; if (w.gol !== null) ev(w, 'gol', c.x, c.y, 50, c); } }
  }

  /** lance comprido demais: depois de 4 s tudo vai perdendo velocidade aos poucos e acaba antes dos 8 s */
  function cansar(w) {
    if (w.t0 === undefined || w.t - w.t0 < 4) return; const q = 1 - Math.min(0.5, DT * 0.9 * (w.t - w.t0 - 4)), B = w.bola;
    if (w.moeda) for (const d of w.discos) if (!d.z && !d.vz && !d.imp && hip(d.vx, d.vy) < 2.5) d.vx = d.vy = d.w = d.wx = d.wy = 0; // bolinha rastejando na quina: para ali
    for (const d of w.discos) { d.vx *= q; d.vy *= q; d.w *= q; d.wx *= q; d.wy *= q; } if (B) { B.vx *= q; B.vy *= q; B.wx *= q; B.wy *= q; B.w *= q; }
  }
  /** peça apoiada em outra ficava tremendo milésimos de milímetro para sempre (a rampa da beirada empurra, o botão segura).
   *  Se em 0,2 s nada saiu do lugar, está parado de verdade. */
  function adormecer(w) {
    const B = w.bola, so = []; let anda = false, mexe = 0; for (const d of w.discos) { so.push(d.x, d.y); if (d.imp || d.vz || d.z > 0) mexe = 9; if (d.vx || d.vy || d.w) { anda = true; mexe = Math.max(mexe, Math.abs(d.w) * 0.02); } }
    if (B) { so.push(B.x, B.y, B.z); if (B.vx || B.vy || B.vz || B.z > 0) anda = true; mexe = Math.max(mexe, Math.abs(B.vz) * 0.01); }
    const a = w.so; w.so = so; if (!anda || !a || a.length !== so.length) { w.sono = 0; return; } for (let i = 0; i < so.length; i++) mexe = Math.max(mexe, Math.abs(so[i] - a[i]));
    if (mexe > 0.02) { w.sono = 0; return; } if (++w.sono < 4) return; w.sono = 0;
    for (const d of w.discos) d.vx = d.vy = d.w = d.wx = d.wy = 0;
    if (B) { if (B.z > 0) { const l = hip(50 - B.x, 69 - B.y) || 1; B.vx = (50 - B.x) / l * 45; B.vy = (69 - B.y) / l * 45; } else B.vx = B.vy = B.wx = B.wy = B.w = 0; } // presa em cima de um botão: escorrega para o meio
  }
  function andarBola(w, B, s, freio = 1) {
    const r = B.r;
    if (B.vx || B.vy || B.w || B.wx || B.wy || B.vz || B.z > 0) {
      let chao = 0, sobre = null;
      if (B.z > 0 && !w.moeda) for (const d of w.discos) { const q = hip(B.x - d.x, B.y - d.y); if (q < d.r && B.z > HD - 0.8) { chao = HD; sobre = d; } }
      const noChao = B.z <= chao + 1e-9 && B.vz === 0, j = s.rejunte && w.ev && noChao && !sobre ? cel(s.rejunte, B.x, B.y) : 0;
      const molhado = noChao && !sobre && w.pocas.length && naPoca(w, B.x, B.y);
      const patina = (orc) => { // atrito no ponto de apoio, com teto; nunca passa do rolamento
        const ux = B.vx - r * B.wy, uy = B.vy + r * B.wx, u = hip(ux, uy); if (u < 1e-9) return;
        const q = Math.min(orc, u / 3.5) / u; B.vx -= ux * q; B.vy -= uy * q; const c = 2.5 / r; B.wx -= uy * q * c; B.wy += ux * q * c;
      };
      if (noChao) {
        if (sobre) { const q = hip(B.x - sobre.x, B.y - sobre.y) || 1; B.vx += ((B.x - sobre.x) / q || 1) * 90 * DT; B.vy += (B.y - sobre.y) / q * 90 * DT; }
        else { campo(w, B.x, B.y, g2); const v = hip(B.vx, B.vy); if (v > 0.35 || hip(g2[0], g2[1]) > s.roda * G * 0.5) { B.vx += g2[0] * DT; B.vy += g2[1] * DT; } if (s.rejunte) raspar(s.rejunte, B); }
        patina(s.desl * G * DT);
        const v = hip(B.vx, B.vy);
        if (v > 0) {
          let f = freio * s.roda * G * DT * (0.45 + 0.55 * Math.min(1, v / 12)) / v + (molhado ? (0.05 * v + 1.2) * DT : 0);
          if (f >= 1) { B.vx = B.vy = B.wx = B.wy = 0; } else { B.vx *= 1 - f; B.vy *= 1 - f; B.wx *= 1 - f; B.wy *= 1 - f; }
          if (w.ev && molhado && !B.mol) ev(w, 'agua', B.x, B.y, v, B); B.mol = molhado;
        }
      }
      // o giro de lado entorta o caminho sem dar nem tirar velocidade
      if (B.w && (B.vx || B.vy)) { const q = s.curva * (w.efK || 1) * B.w * DT * (noChao ? 1 : 0.5), c = Math.cos(q), n = Math.sin(q); let x = B.vx; B.vx = x * c - B.vy * n; B.vy = x * n + B.vy * c; x = B.wx; B.wx = x * c - B.wy * n; B.wy = x * n + B.wy * c; }
      B.w *= 1 - (noChao ? 1.5 : 0.3) * DT; if (Math.abs(B.w) < 0.15 && !B.vx && !B.vy) B.w = 0;
      const v = hip(B.vx, B.vy); if (v > VMAX) { B.vx *= VMAX / v; B.vy *= VMAX / v; }
      B.x += B.vx * DT; B.y += B.vy * DT;
      if (!noChao) {
        const z0 = B.z; B.vz -= G * DT; B.z += B.vz * DT;
        if (B.z <= chao && (z0 >= chao || chao === 0)) { const q = -B.vz; B.z = chao; ev(w, 'quique', B.x, B.y, q, B, sobre); const e = sobre ? 0.45 : s.quica; patina(s.desl * (1 + e) * q); B.vz = q * e > 14 ? q * e : 0; }
      } else if (B.z > 0 && !w.moeda && !w.discos.some((d) => hip(B.x - d.x, B.y - d.y) < d.r)) B.vz = -1e-6;
      if (j && cel(s.rejunte, B.x, B.y) !== j) ev(w, 'rejunte', B.x, B.y, hip(B.vx, B.vy), B);
    }
  }

  function andarGoleiro(w, g) {
    const B = w.bola, a0 = G0 + g.l / 2 - 4, a1 = G1 - g.l / 2 + 4;
    if (!g.mao && B) { // enxerga com atraso e corre com limite
      if (w.n % 8 === 0) { g.fila.push(B.x, B.y, B.vx, B.vy); if (g.fila.length > 480) g.fila.splice(0, 4); }
      const n = Math.round(g.reacao * 60) * 4, k = Math.max(0, g.fila.length - 4 - n), f = g.fila;
      if (f.length) {
        const bx = f[k], by = f[k + 1], vx = f[k + 2], vy = f[k + 3], perto = g.lado ? -vy : vy, dist = Math.abs(by - g.y);
        if (perto > 12) { let x = bx + vx * dist / perto; if (x < 2) x = 4 - x; if (x > W - 2) x = 2 * W - 4 - x; g.alvo = lim(x, a0, a1) + g.erro; }
        else g.alvo = g.ronda * Math.sin(w.t * 1.9 + g.lado * 2) + 50 + (bx - 50) * Math.min(0.42, 14 / (dist + 14)) + g.erro * 0.4;
      }
    }
    if (w.deita && !g.depe && !g.firme) { const q = HG - (HG - EG) * lim((Math.abs(g.vx) - 8) / 8, 0, 1); g.alto += (q - g.alto) * DT * (q < g.alto ? 60 : 1.2); } // no pênalti a caixinha tomba quando corre, e demora a levantar
    const v = lim((lim(g.alvo, a0, a1) - g.x) * 14, -g.vmax, g.vmax); g.vx += lim(v - g.vx, -g.amax * DT, g.amax * DT); if (Math.abs(g.vx) < 0.02) g.vx = 0; g.x += g.vx * DT;
  }

  function discoDisco(w, a, b) {
    const dx = a.x - b.x, dy = a.y - b.y, q = dx * dx + dy * dy, R = a.r + b.r; if (q >= R * R) return;
    const d = Math.sqrt(q) || 1e-6, nx = dx / d, ny = dy / d, ap = R - d, k = b.m / (a.m + b.m);
    a.x += nx * ap * k; a.y += ny * ap * k; b.x -= nx * ap * (1 - k); b.y -= ny * ap * (1 - k);
    const f = bater(w, a, b, nx, ny, b.mat); if (!f) return;
    if (w.primeiro === null) { if (a.k === w.autor) w.primeiro = b.time; else if (b.k === w.autor) w.primeiro = a.time; }
    ev(w, 'disco', a.x - nx * a.r, a.y - ny * a.r, f, a, b);
  }
  function discoBola(w, d, B) {
    if (B.z >= HD - 0.05) return; const dx = B.x - d.x, dy = B.y - d.y, q = dx * dx + dy * dy, R = d.r + B.r; if (q >= R * R) return;
    const l = Math.sqrt(q) || 1e-6, nx = dx / l, ny = dy / l, ap = R - l, k = d.m / (d.m + B.m);
    B.x += nx * ap * k; B.y += ny * ap * k; d.x -= nx * ap * (1 - k); d.y -= ny * ap * (1 - k);
    const f = bater(w, B, d, nx, ny, d.mat, 0, 1 + 5 * (d.ef || 0)); if (!f) return; d.ef = 0; // com efeito, o botão raspa a bola
    w.ult = d.time; w.ultK = d.k; (w.tocou ||= []).push(d.k); if (w.primeiro === null && d.k === w.autor) w.primeiro = -1;
    if (d.cava) { d.cava = false; const v = B.vx * nx + B.vy * ny; if (v > 20) { B.vx *= 0.7; B.vy *= 0.7; B.vz = Math.min(135, (w.cavaK || 0.66) * v); B.z = 0.01; } }
    ev(w, 'bola', B.x - nx * B.r, B.y - ny * B.r, f, B, d);
  }
  function fixos(w, c) {
    const r = c.r, passa = c.tipo === 'b' || w.moeda, naBoca = passa && c.x > G0 && c.x < G1;
    if (passa && (c.y < 0 || c.y > H)) { // dentro da caixinha do gol: rede segura
      const topo = c.y < 0, base = topo ? -FUNDO + r : H + FUNDO - r, rede = (nx, ny) => { const f = bater(w, c, null, nx, ny, 'rede'); if (f) { c.vx *= 0.55; c.vy *= 0.55; ev(w, 'rede', c.x, c.y, f, c); } };
      if (c.x < G0 + r) { c.x = G0 + r; rede(1, 0); } if (c.x > G1 - r) { c.x = G1 - r; rede(-1, 0); }
      if (topo ? c.y < base : c.y > base) { c.y = base; rede(0, topo ? 1 : -1); }
      const k = 1 - 3 * DT; c.vx *= k; c.vy *= k;
    } else {
      const bordo = (nx, ny) => { const f = bater(w, c, null, nx, ny, w.borda, 0, c.tipo === 'b' ? 3 : 1); if (f && w.moeda) { c.wy = c.vx / r; c.wx = -c.vy / r; } if (f) ev(w, 'borda', c.x - nx * r, c.y - ny * r, f, c); };
      if (c.x < r) { c.x = r; bordo(1, 0); } else if (c.x > W - r) { c.x = W - r; bordo(-1, 0); }
      if (!naBoca || (c.tipo === 'b' && c.z > BARRA - r)) { if (c.y < r) { c.y = r; bordo(0, 1); } else if (c.y > H - r) { c.y = H - r; bordo(0, -1); } }
    }
    const gira = w.moeda ? () => { c.wy = c.vx / r; c.wx = -c.vy / r; } : null;
    for (const p of w.pregos) {
      if (gira && c.z > ALTO && p.mat !== 'trave') continue;
      const dx = c.x - p.x, dy = c.y - p.y, R = r + p.r, q = dx * dx + dy * dy; if (q >= R * R) continue;
      const d = Math.sqrt(q) || 1e-6, nx = dx / d, ny = dy / d; c.x = p.x + nx * R; c.y = p.y + ny * R;
      const f = bater(w, c, null, nx, ny, p.mat); if (f) { if (gira) gira(); const k = Math.min(60, f * 0.45) * (p.mat === 'mola' ? 1.6 : p.mat === 'tachinha' ? 0.3 : p.mat === 'trave' ? 0.2 : 1); p.ux -= nx * k; p.uy -= ny * k; ev(w, 'prego', p.x + nx * p.r, p.y + ny * p.r, f, c, null, p); }
    }
    for (const g of w.gols) {
      if (!g || (c.tipo === 'b' && c.z > g.alto)) continue; const hx = g.l / 2, hy = g.h / 2, px = lim(c.x, g.x - hx, g.x + hx), py = lim(c.y, g.y - hy, g.y + hy);
      let dx = c.x - px, dy = c.y - py, d = hip(dx, dy); if (d >= r) continue;
      if (d < 1e-6) { dx = 0; dy = g.lado ? 1 : -1; d = 0; c.y = g.y + dy * (hy + r); } else { dx /= d; dy /= d; c.x = px + dx * r; c.y = py + dy * r; }
      const f = bater(w, c, null, dx, dy, 'caixa', g.vx); if (c.tipo === 'b') w.defesa = g.lado; if (f) ev(w, 'goleiro', px, py, f, c, null, g);
    }
  }

  function parado(w) {
    for (const d of w.discos) if (d.vx || d.vy || d.w || d.imp || d.vz || d.z > 0) return false;
    const b = w.bola; return !(b && (b.vx || b.vy || b.vz || b.z > 0));
  }
  /** roda até parar (ou gol). devolve o mesmo mundo */
  function ate(w, max = 9, cb) { const n = Math.round(max / DT); for (let i = 0; i < n; i++) { passo(w); if (cb && cb(w) === false) break; if (w.gol !== null || (i > 12 && i % 4 === 0 && parado(w))) break; } return w; }
  function frear(w) { for (const d of w.discos) { d.vx = d.vy = d.w = d.vz = d.z = d.wx = d.wy = 0; d.imp = null; d.cava = false; } const b = w.bola; if (b) { b.vx = b.vy = b.vz = b.z = b.w = b.wx = b.wy = 0; } w.tocou = []; }
  function energia(w) {
    let e = 0; for (const d of w.discos) e += 0.5 * d.m * (d.vx * d.vx + d.vy * d.vy) + 0.5 * d.i * d.w * d.w;
    const b = w.bola; if (b) e += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) + 0.5 * b.i * (b.w * b.w + b.wx * b.wx + b.wy * b.wy) + b.m * (G * b.z + potencial(w, b.x, b.y)); return e;
  }
  return { DT, G, W, H, G0, G1, FUNDO, RD, RB, RM, RP, RT, HD, HG, BARRA, LG, EG, YG, VMAX, SUPERFICIES, MATERIAIS, DISCOS, BOLINHAS, ALTO, mundo, disco, bola, prego, goleiro, traves, clonar, lancar, velocidade, forcaPara, puxada, puxadaPara, passo, ate, parado, frear, energia, potencial, naPoca, lim, hip };
})();
if (typeof module !== 'undefined') module.exports = Motor;
