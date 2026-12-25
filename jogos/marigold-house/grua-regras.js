// Regras da partida: brinquedos, garras, manias, a máquina de estados da grua e a pontuação. Sem DOM.
(function (raiz) {
  'use strict';
  const F = typeof module !== 'undefined' ? require('./grua-fisica.js') : raiz.Fisica;

  // esferas de colisão de cada brinquedo (coordenadas locais, mesmas do modelo 3D)
  const TIPOS = {
    pato: { pts: 10, massa: 1, esf: [[0, 0, 0, 0.52], [0.28, 0.55, 0, 0.38], [-0.38, 0.02, 0, 0.36]] },
    urso: { pts: 15, massa: 1.25, esf: [[0, -0.1, 0, 0.5], [0, 0.6, 0, 0.45], [-0.34, -0.45, 0.2, 0.24], [0.34, -0.45, 0.2, 0.24]] },
    sapo: { pts: 10, massa: 1, esf: [[0, 0, 0, 0.55], [-0.27, 0.42, 0.22, 0.24], [0.27, 0.42, 0.22, 0.24]] },
    galinha: { pts: 12, massa: 1.1, esf: [[0, 0, -0.05, 0.54], [0, 0.55, 0.26, 0.34], [0, 0.18, -0.45, 0.3]] },
    robo: { pts: 20, massa: 1.3, metal: true, esf: [[-0.24, -0.15, 0, 0.36], [0.24, -0.15, 0, 0.36], [-0.17, 0.52, 0, 0.3], [0.17, 0.52, 0, 0.3]] },
    foguete: { pts: 20, massa: 1.15, metal: true, esf: [[0, -0.42, 0, 0.42], [0, 0.12, 0, 0.42], [0, 0.6, 0, 0.26]] },
    estrela: { pts: 25, massa: 0.9, esf: [[0, 0, 0, 0.36], [0, 0.55, 0, 0.21], [-0.52, 0.17, 0, 0.21], [0.52, 0.17, 0, 0.21], [-0.33, -0.45, 0, 0.21], [0.33, -0.45, 0, 0.21]] },
    rosquinha: { pts: 10, massa: 0.8, esf: [[0.46, 0, 0, 0.27], [0.23, 0, 0.4, 0.27], [-0.23, 0, 0.4, 0.27], [-0.46, 0, 0, 0.27], [-0.23, 0, -0.4, 0.27], [0.23, 0, -0.4, 0.27]] },
    bola: { pts: 8, massa: 0.75, esf: [[0, 0, 0, 0.62]] },
    polvo: { pts: 18, massa: 1.1, esf: [[0, 0.22, 0, 0.55], [0.42, -0.28, 0.24, 0.24], [-0.42, -0.28, 0.24, 0.24], [0, -0.28, -0.48, 0.24]] },
    ursao: { pts: 80, massa: 2.6, esf: [[0, -0.16, 0, 0.82], [0, 0.98, 0, 0.73], [-0.56, -0.74, 0.33, 0.4], [0.56, -0.74, 0.33, 0.4]] },
  };
  const COMUNS = ['pato', 'urso', 'sapo', 'galinha', 'robo', 'foguete', 'estrela', 'rosquinha', 'bola', 'polvo'];
  const CORES = ['vermelho', 'amarelo', 'azul', 'verde', 'rosa'];

  // raio = alcance lateral; forca = quanto peso segura; cabe = quantos de uma vez
  const GARRAS = {
    classica: { dedos: 3, raio: 0.95, forca: 1.5, cabe: 1 },
    larga: { dedos: 2, raio: 1.4, forca: 1.2, cabe: 2 },
    polvo: { dedos: 5, raio: 1.5, forca: 1.05, cabe: 3 },
    torno: { dedos: 3, raio: 0.8, forca: 3.6, cabe: 1 },
    ventosa: { dedos: 0, raio: 0.7, forca: 99, cabe: 1 },
    concha: { dedos: 4, raio: 1.2, forca: 1.6, cabe: 4, soLeves: 1.05 },
  };
  const MANIAS = ['ima', 'gelatina', 'galinha', 'patos', 'arcoiris', 'firme', 'descida', 'rampa', 'gigante', 'trio', 'estrelas', 'cola'];

  const METAS = [60, 80, 110, 140, 170, 200];
  const DESCIDAS = 6;
  const TRILHO = 7.6;

  function sorte(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  function quat(r) {
    const u = r(), v = r() * 6.283, w = r() * 6.283, a = Math.sqrt(1 - u), b = Math.sqrt(u);
    return [a * Math.sin(v), a * Math.cos(v), b * Math.sin(w), b * Math.cos(w)];
  }

  class Partida {
    constructor(semente) {
      this.r = sorte(semente);
      this.rodada = 0; this.manias = []; this.garra = 'classica'; this.total = 0; this.fim = null; this.entregues = 0;
      this.iniciarRodada();
    }
    tem(m) { return this.manias.includes(m); }
    meta() { return METAS[this.rodada]; }

    iniciarRodada() {
      const r = this.r, m = (this.mundo = F.criar());
      if (this.tem('rampa')) m.buraco = { x0: -5, x1: -1.6, z0: 0.6, z1: 4 };
      const b = m.buraco;
      m.paredes = [{ x0: b.x1, z0: b.z0, x1: b.x1, z1: b.z1, h: 1.1 }, { x0: -5, z0: b.z0, x1: b.x1, z1: b.z0, h: 1.1 }];
      m.quique = this.tem('gelatina') ? 0.55 : 0;
      const lista = [];
      const bolsa = COMUNS.slice();
      if (this.tem('galinha')) bolsa.push('galinha', 'galinha', 'galinha');
      if (this.tem('patos')) bolsa.push('pato', 'pato', 'pato');
      // cada tipo aparece pelo menos duas vezes para sempre haver par
      for (const t of COMUNS) lista.push(t, t);
      while (lista.length < 24) lista.push(bolsa[(r() * bolsa.length) | 0]);
      for (let i = lista.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [lista[i], lista[j]] = [lista[j], lista[i]]; }
      if (this.tem('gigante')) lista.push('ursao');
      let n = 0;
      for (const tipo of lista) {
        const col = n % 6, lin = Math.floor(n / 6) % 3, andar = Math.floor(n / 18);
        let x = -3.9 + col * 1.56 + (r() - 0.5) * 0.3, z = -2.8 + lin * 1.7 + (r() - 0.5) * 0.3;
        if (x < b.x1 + 0.8 && z > b.z0 - 0.8) { x = b.x1 + 0.9 + r() * 5; z = -2.8 + r() * 3; }
        if (tipo === 'ursao') { x = 2; z = 0; }
        this.novoBrinquedo(tipo, x, 1 + andar * 1.7 + r() * 0.3 + (tipo === 'ursao' ? 4 : 0), z, quat(r));
        n++;
      }
      this.descidas = DESCIDAS + (this.tem('descida') ? 1 : 0);
      this.coleta = []; this.pontos = 0; this.combos = [];
      this.carro = { x: 0, z: 0, vx: 0, vz: 0 };
      this.bal = { x: 0, z: 0, vx: 0, vz: 0 };
      this.alvo = { x: 0, z: 0 };
      this.cabecaY = TRILHO - 2.2; this.aberta = 1; this.estado = 'caindo'; this.t = 0; this.presos = [];
      m.solidos = [];
      for (let i = 0; i < 260; i++) F.passo(m);
      // o que caiu no buraco antes de começar volta para o monte
      for (const c of m.saidos.splice(0)) this.novoBrinquedo(c.tipo, r() * 4, 3 + r() * 2, -2 + r() * 2, c.q);
      for (let i = 0; i < 90; i++) F.passo(m);
      m.saidos.length = 0;
      this.estado = 'mover';
    }

    novoBrinquedo(tipo, x, y, z, q) {
      const T = TIPOS[tipo];
      let massa = T.massa, cor = CORES[(this.r() * CORES.length) | 0];
      if (tipo === 'galinha' && this.tem('galinha')) massa = 2.1;
      return F.corpo(this.mundo, T.esf, x, y, z, massa, q, { tipo, cor });
    }

    cabeca() { return { x: this.carro.x + this.bal.x, y: this.cabecaY, z: this.carro.z + this.bal.z }; }

    descer() {
      if (this.estado !== 'mover' || this.descidas <= 0 || this.fim) return false;
      this.descidas--; this.estado = 'descendo'; this.t = 0; this.pegouAlgo = false;
      return true;
    }

    mirar(x, z) {
      if (this.estado !== 'mover') return;
      this.alvo.x = Math.max(-4.3, Math.min(4.3, x));
      this.alvo.z = Math.max(-3.3, Math.min(3.3, z));
    }

    // um passo de 1/120 s; devolve os acontecimentos
    passo() {
      const ev = [], dt = F.DT, C = this.carro, B = this.bal, m = this.mundo;
      const G = GARRAS[this.garra];
      // carrinho no trilho e balanço do cabo (pêndulo)
      const vmax = this.estado === 'voltando' ? 3.6 : 5.5, amax = this.estado === 'voltando' ? 7 : 16;
      let alvo = this.alvo;
      if (this.estado === 'voltando' || this.estado === 'soltando') alvo = this.destino();
      let ax = 0, az = 0;
      for (const k of ['x', 'z']) {
        const vk = k === 'x' ? 'vx' : 'vz', d = alvo[k] - C[k];
        let v = Math.sign(d) * Math.min(vmax, Math.sqrt(2 * amax * 0.55 * Math.abs(d)));
        if (this.estado === 'descendo' || this.estado === 'fechando' || this.estado === 'subindo') v = 0;
        const a = Math.max(-amax, Math.min(amax, (v - C[vk]) / dt * 0.25));
        C[vk] += a * dt; C[k] += C[vk] * dt;
        if (k === 'x') ax = a; else az = a;
      }
      const L = Math.max(1.4, TRILHO - this.cabecaY), am = this.tem('firme') ? 2.8 : 0.9;
      B.vx += (-(F.G / L) * B.x - ax * 0.8 - am * B.vx) * dt; B.x += B.vx * dt;
      B.vz += (-(F.G / L) * B.z - az * 0.8 - am * B.vz) * dt; B.z += B.vz * dt;

      this.t += dt;
      const h = this.cabeca();
      if (this.estado === 'descendo') {
        this.cabecaY -= 4.2 * dt;
        this.aberta = 1;
        if (this.tem('ima')) this.puxarMetal(h, G);
        if (this.tocou(h, G) || this.cabecaY <= 1.55) { this.estado = 'fechando'; this.t = 0; this.agarrar(ev); }
      } else if (this.estado === 'fechando') {
        this.aberta = Math.max(0, 1 - this.t / 0.45);
        if (this.t > 0.55) { this.estado = 'subindo'; this.t = 0; ev.push({ t: 'subindo', n: this.presos.length }); }
      } else if (this.estado === 'subindo') {
        this.cabecaY = Math.min(TRILHO - 2.2, this.cabecaY + 3.2 * dt);
        if (this.cabecaY >= TRILHO - 2.2 && this.t > 0.4) { this.estado = 'voltando'; this.t = 0; }
      } else if (this.estado === 'voltando') {
        const d = this.destino();
        if ((Math.hypot(C.x - d.x, C.z - d.z) < 0.08 && Math.hypot(B.x, B.z) < 0.25) || this.t > 5) {
          this.estado = 'soltando'; this.t = 0;
          if (this.presos.length) ev.push({ t: 'soltou' });
          for (const s of this.presos) s.c.preso = false;
          this.presos = [];
        }
      } else if (this.estado === 'soltando') {
        this.aberta = Math.min(1, this.t / 0.3);
        if (this.t > 1.25) { this.estado = 'mover'; this.alvo.x = C.x; this.alvo.z = C.z; ev.push({ t: 'vez' }); }
      }

      this.segurar(ev, ax, az);
      this.dedos(G);
      F.passo(m);
      for (const c of m.saidos.splice(0)) this.entregar(c, ev);
      if (this.estado === 'mover' && this.descidas === 0 && !this.fim && !this.fechada) {
        this.fechada = true; this.estado = 'acabou'; this.t = 0;
      }
      if (this.estado === 'acabou' && this.t > 0.6) { this.estado = 'resultado'; ev.push({ t: 'rodada', ok: this.pontos >= this.meta() }); }
      return ev;
    }

    destino() { const b = this.mundo.buraco; return { x: (b.x0 + b.x1) / 2 + 0.05, z: (b.z0 + b.z1) / 2 - 0.05 }; }

    tocou(h, G) {
      const ponta = h.y - 0.75;
      for (const c of this.mundo.corpos) {
        for (const p of c.ps) {
          const d = Math.hypot(p.x - h.x, p.z - h.z);
          if (d < Math.min(0.55, G.raio * 0.6) && p.y + p.r > ponta + 0.15) return true;
        }
      }
      return false;
    }

    puxarMetal(h, G) {
      for (const c of this.mundo.corpos) {
        if (!TIPOS[c.tipo].metal) continue;
        const dx = h.x - c.x, dz = h.z - c.z, d = Math.hypot(dx, dz);
        if (d < G.raio * 2.2 && d > 0.1 && h.y - c.y < 4) for (const p of c.ps) { p.x += (dx / d) * 0.012; p.z += (dz / d) * 0.012; p.y += 0.0022; }
      }
    }

    agarrar(ev) {
      const G = GARRAS[this.garra], h = this.cabeca(), cand = [];
      for (const c of this.mundo.corpos) {
        let perto = 9, alto = -9;
        for (const p of c.ps) {
          if (p.y > h.y + 0.3 || p.y + p.r < h.y - 2.1) continue;
          const d = Math.hypot(p.x - h.x, p.z - h.z) - p.r * 0.4;
          if (d < perto) perto = d;
          alto = Math.max(alto, p.y);
        }
        if (perto > G.raio * 0.8) continue;
        const d = Math.hypot(c.x - h.x, c.z - h.z);
        if (d > G.raio * 1.15 || h.y - c.y > 2.3) continue;
        if (G.soLeves && c.massa > G.soLeves) continue;
        cand.push({ c, d, nota: d - (c.y - h.y) * 0.8 });
      }
      cand.sort((a, b) => a.nota - b.nota);
      let cabe = G.cabe;
      if (this.tem('cola')) cabe++;
      for (const { c, d } of cand.slice(0, cabe)) this.prender(c, h, d, G, this.presos.length);
      // cola: o vizinho encostado vem junto
      if (this.tem('cola') && this.presos.length === 1) {
        const a = this.presos[0].c;
        const viz = this.mundo.corpos.filter((c) => c !== a && c.massa < 2 && Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) < 1.5)[0];
        if (viz) this.prender(viz, h, Math.hypot(viz.x - h.x, viz.z - h.z) * 0.5, G, 1);
      }
      this.pegouAlgo = this.presos.length > 0;
      ev.push({ t: this.pegouAlgo ? 'pegou' : 'vazio', n: this.presos.length, firme: this.presos[0]?.folga });
    }

    prender(c, h, d, G, i) {
      const centrado = Math.max(0, 1 - (d / (G.raio * 1.15)) ** 2);
      let aperto = G.forca * (0.62 + 0.72 * centrado);
      if (this.tem('gelatina')) aperto *= 1.3;
      if (this.tem('ima') && TIPOS[c.tipo].metal) aperto = 99;
      const peso = c.massa * (i ? 1.15 : 1);
      // os dois pontos mais altos ficam na mão; o resto balança livre
      const ord = c.ps.slice().sort((a, b) => b.y - a.y).slice(0, 2);
      const ang = i * 2.4, desl = i ? 0.55 : 0;
      const alvoY = -0.75 - Math.max(0, c.raio - 0.9) * 0.6 - (i ? 0.35 : 0);
      const pontos = ord.map((p) => ({ p, ox: (p.x - c.x) * 0.9 + Math.cos(ang) * desl, oy: alvoY + (p.y - ord[0].y), oz: (p.z - c.z) * 0.9 + Math.sin(ang) * desl }));
      c.preso = true;
      this.presos.push({ c, pontos, aperto, peso, folga: aperto / peso, cansaco: 0, t: 0 });
    }

    segurar(ev, ax, az) {
      if (!this.presos.length) return;
      const h = this.cabeca(), dt = F.DT;
      const sacode = Math.hypot(this.bal.vx, this.bal.vz) * 0.1 + Math.hypot(ax, az) * 0.012 + (this.estado === 'subindo' ? 0.12 : 0);
      for (let i = this.presos.length - 1; i >= 0; i--) {
        const s = this.presos[i];
        s.t += dt;
        const k = Math.min(0.22, 0.02 + s.t * 0.3);
        for (const q of s.pontos) { q.p.x += (h.x + q.ox - q.p.x) * k; q.p.y += (h.y + q.oy - q.p.y) * k; q.p.z += (h.z + q.oz - q.p.z) * k; }
        const carga = s.peso * (1 + sacode);
        if (this.estado !== 'fechando' && carga > s.aperto) s.cansaco += (carga - s.aperto) * dt / Math.max(0.3, s.peso);
        if (s.cansaco > 0.2) { s.c.preso = false; this.presos.splice(i, 1); ev.push({ t: 'escorregou' }); }
      }
    }

    dedos(G) {
      const h = this.cabeca(), sol = (this.mundo.solidos = []);
      if (this.estado === 'mover' || this.estado === 'resultado' || this.estado === 'acabou') return;
      const abre = G.raio * (0.45 + 0.45 * this.aberta);
      if (!G.dedos) { sol.push({ x: h.x, y: h.y - 0.45, z: h.z, r: 0.3 }); return; }
      for (let i = 0; i < G.dedos; i++) {
        const a = (i / G.dedos) * 6.283 + 0.5;
        sol.push({ x: h.x + Math.cos(a) * abre, y: h.y - 0.7, z: h.z + Math.sin(a) * abre, r: 0.14 });
        sol.push({ x: h.x + Math.cos(a) * abre * 0.6, y: h.y - 0.1, z: h.z + Math.sin(a) * abre * 0.6, r: 0.14 });
      }
      sol.push({ x: h.x, y: h.y, z: h.z, r: 0.35 });
    }

    entregar(c, ev) {
      c.preso = false;
      this.presos = this.presos.filter((s) => s.c !== c);
      const antes = this.pontos;
      this.coleta.push({ tipo: c.tipo, cor: c.cor });
      this.entregues++;
      const r = this.contar(this.coleta);
      const novos = r.combos.filter((k) => !this.combos.some((o) => o.id === k.id && o.n >= k.n));
      this.pontos = r.total; this.combos = r.combos;
      ev.push({ t: 'entregou', tipo: c.tipo, cor: c.cor, ganho: r.total - antes, combos: novos });
    }

    valor(item) {
      let v = TIPOS[item.tipo].pts;
      if (item.tipo === 'galinha' && this.tem('galinha')) v *= 4;
      if (item.tipo === 'estrela' && this.tem('estrelas')) v *= 3;
      if (TIPOS[item.tipo].metal && this.tem('ima')) v = Math.round(v * 1.3);
      return v;
    }

    // combos: iguais multiplicam; mesma cor soma; muitas cores diferentes somam
    contar(coleta) {
      const combos = [], tipos = {}, cores = {};
      for (const it of coleta) {
        const peso = it.tipo === 'pato' && this.tem('patos') ? 2 : 1;
        (tipos[it.tipo] ||= { n: 0, v: 0 }).n += peso; tipos[it.tipo].v += this.valor(it);
        cores[it.cor] = (cores[it.cor] || 0) + 1;
      }
      let total = 0;
      for (const [id, g] of Object.entries(tipos)) {
        let x = [1, 1, 1.5, 2.5, 3.5][Math.min(4, g.n)];
        if (this.tem('trio') && g.n >= 3) x += 1.5;
        total += g.v * x;
        if (x > 1) combos.push({ id: 'tipo:' + id, tipo: id, n: g.n, x });
      }
      const arco = this.tem('arcoiris') ? 3 : 1;
      for (const [cor, n] of Object.entries(cores)) {
        if (n < 2) continue;
        const soma = (n - 1) * 8 * arco;
        total += soma; combos.push({ id: 'cor:' + cor, cor, n, soma });
      }
      const dif = Object.keys(cores).length;
      if (dif >= 4) { const soma = (dif - 3) * 20 * arco; total += soma; combos.push({ id: 'arco', n: dif, soma }); }
      return { total: Math.round(total), combos };
    }

    // depois do resultado: passa de rodada (devolve 3 ofertas) ou acaba
    fecharRodada() {
      this.total += this.pontos;
      if (this.pontos < this.meta()) { this.fim = 'perdeu'; return null; }
      if (this.rodada === METAS.length - 1) { this.fim = 'venceu'; return null; }
      const r = this.r;
      const tirar = (lista, n) => { const l = lista.slice(), o = []; while (o.length < n && l.length) o.push(l.splice((r() * l.length) | 0, 1)[0]); return o; };
      const garras = tirar(Object.keys(GARRAS).filter((g) => g !== this.garra), 1).map((id) => ({ tipo: 'garra', id }));
      const manias = tirar(MANIAS.filter((m) => !this.tem(m)), 2).map((id) => ({ tipo: 'mania', id }));
      return [manias[0], garras[0], manias[1]];
    }

    escolher(o) {
      if (o) { if (o.tipo === 'garra') this.garra = o.id; else this.manias.push(o.id); }
      this.rodada++; this.fechada = false;
      this.iniciarRodada();
    }
  }

  const Regras = { TIPOS, COMUNS, CORES, GARRAS, MANIAS, METAS, DESCIDAS, TRILHO, Partida };
  if (typeof module !== 'undefined') module.exports = Regras; else raiz.GruaRegras = Regras;
})(this);
