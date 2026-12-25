// Ampulheta: autômato de grãos num vidro de dois bojos, com válvula no gargalo que garante o tempo exato. Sem DOM.
(function (raiz) {
  'use strict';
  const L = 150, A = 300, MEIO = A / 2, CX = L / 2;

  // meia largura do vidro a d linhas do gargalo (parede sempre mais íngreme que 45° perto do gargalo, para escorrer tudo)
  const FIM = 140;
  function meia(d) {
    if (d > FIM) return 0;
    if (d < 96) { const u = d / 96; return 3.4 + 63 * (u * u * (3 - 2 * u) * 0.6 + u * 0.4); }
    const v = (d - 92) / (FIM - 92);
    return 66.4 * Math.sqrt(Math.max(0, 1 - v * v * 0.93));
  }
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  class Vidro {
    constructor(sorteio = Math.random) {
      this.r = sorteio;
      this.g = new Uint8Array(L * A);        // 0 vazio, 1..255 grão (tom)
      this.dentro = new Uint8Array(L * A);
      const lista = [];
      for (let y = 0; y < A; y++) {
        const w = meia(Math.abs(y + 0.5 - MEIO));
        for (let x = 0; x < L; x++) if (Math.abs(x + 0.5 - CX) < w) { this.dentro[y * L + x] = 1; lista.push(y * L + x); }
      }
      this.cels = Int32Array.from(lista);
      // ordem de varredura para cada direção: primeiro quem está mais "embaixo"
      this.ordens = [];
      for (let k = 0; k < 8; k++) {
        const [dx, dy] = DIRS[k], par = [];
        for (let v = 0; v < 2; v++) {
          const alt = lista.map((i) => [i, -((i % L) * dx + ((i / L) | 0) * dy) + this.r() * 0.9]);
          alt.sort((a, b) => a[1] - b[1]);
          par.push(Int32Array.from(alt, (a) => a[0]));
        }
        this.ordens.push(par);
      }
      // bocas do gargalo: células de cada metade, da mais próxima para a mais distante
      this.bocas = [0, 1].map((metade) => Int32Array.from(lista.filter((i) => (((i / L) | 0) >= MEIO ? 1 : 0) === metade).sort((a, b) => this.dist(a) - this.dist(b))));
      this.conta = [0, 0]; this.total = 0; this.passos = 0; this.mexeu = 0;
    }
    dist(i) { const x = (i % L) + 0.5 - CX, y = ((i / L) | 0) + 0.5 - MEIO; return x * x * 1.6 + y * y; }

    // enche a metade (0 = de cima, 1 = de baixo) com n grãos, assentados
    encher(metade, n, tom = () => 1 + ((this.r() * 250) | 0)) {
      this.g.fill(0);
      const ordem = this.ordens[metade ? 2 : 6][0];
      let posto = 0;
      for (let k = 0; k < ordem.length && posto < n; k++) {
        const i = ordem[k];
        if ((((i / L) | 0) >= MEIO ? 1 : 0) !== metade) continue;
        this.g[i] = tom(); posto++;
      }
      // com a areia em cima o "chão" é o gargalo
      if (!metade) { this.g.fill(0); posto = 0; const o = this.ordens[2][0]; for (let k = 0; k < o.length && posto < n; k++) { const i = o[k]; if (((i / L) | 0) < MEIO) { this.g[i] = tom(); posto++; } } }
      this.total = posto; this.contar();
    }
    contar() {
      let a = 0, b = 0; const c = this.cels, meio = MEIO * L;
      for (let k = 0; k < c.length; k++) if (this.g[c[k]]) { if (c[k] < meio) a++; else b++; }
      this.conta[0] = a; this.conta[1] = b;
    }

    // um passo com a gravidade no ângulo ang (0 = para baixo, horário)
    passo(ang) {
      const g = this.g, dentro = this.dentro, r = this.r;
      let a = (Math.PI / 2 + ang) / (Math.PI / 4); a = ((a % 8) + 8) % 8;
      const k0 = a | 0, frac = a - k0, k = frac < 0.5 ? k0 : (k0 + 1) % 8;
      const ordem = this.ordens[k][this.passos++ & 1];
      const meio = MEIO * L;
      let mexeu = 0;
      for (let n = 0; n < ordem.length; n++) {
        const i = ordem[n], v = g[i];
        if (!v) continue;
        const d = frac && r() < frac ? (k0 + 1) % 8 : k0;
        const lado = r() < 0.5 ? 1 : 7;
        const x = i % L;
        for (let t = 0; t < 3; t++) {
          const dd = t === 0 ? d : (d + (t === 1 ? lado : 8 - lado)) % 8;
          const dx = DIRS[dd][0], nx = x + dx;
          if (nx < 0 || nx >= L) continue;
          const j = i + dx + DIRS[dd][1] * L;
          if (j < 0 || j >= g.length || !dentro[j] || g[j] || (i < meio) !== (j < meio)) continue;
          g[j] = v; g[i] = 0; mexeu++;
          break;
        }
      }
      this.mexeu = mexeu;
      return mexeu;
    }

    // passa um grão da metade "de" para a outra pelo gargalo
    passar(de) {
      const g = this.g, origem = this.bocas[de], destino = this.bocas[1 - de];
      let i = -1, j = -1;
      for (let k = 0; k < origem.length; k++) if (g[origem[k]]) { i = origem[k]; break; }
      if (i < 0) return false;
      const ini = (this.r() * 5) | 0;
      for (let k = ini; k < destino.length; k++) if (!g[destino[k]]) { j = destino[k]; break; }
      if (j < 0) return false;
      g[j] = g[i]; g[i] = 0; this.conta[de]--; this.conta[1 - de]++;
      return true;
    }

    // muitos de uma vez (voltou do segundo plano): tira do alto e despeja em monte na outra metade
    despejar(de, n) {
      const g = this.g, dentro = this.dentro, sent = de === 0 ? 1 : -1; // sentido da gravidade em y
      const alto = this.ordens[de === 0 ? 2 : 6][0];
      const tons = [];
      for (let k = alto.length - 1; k >= 0 && tons.length < n; k--) {
        const i = alto[k];
        if (g[i] && (((i / L) | 0) >= MEIO ? 1 : 0) === de) { tons.push(g[i]); g[i] = 0; }
      }
      for (const v of tons) {
        let i = -1;
        for (let t = 0; t < 8 && i < 0; t++) {
          const x = Math.round(CX + (this.r() + this.r() - 1) * 3), y = sent > 0 ? MEIO + t : MEIO - 1 - t;
          if (dentro[y * L + x] && !g[y * L + x]) i = y * L + x;
        }
        if (i < 0) { const d = this.bocas[1 - de]; for (let k = 0; k < d.length; k++) if (!g[d[k]]) { i = d[k]; break; } }
        for (;;) {
          let j = i + sent * L;
          if (!(dentro[j] && !g[j])) {
            const l = this.r() < 0.5 ? 1 : -1;
            if (dentro[j + l] && !g[j + l]) j += l; else if (dentro[j - l] && !g[j - l]) j -= l; else break;
          }
          i = j;
        }
        g[i] = v;
      }
      this.contar();
      return tons.length;
    }
  }

  // O relógio: grãos saem a uma vazão constante (total / duração) medida no relógio de parede
  class Relogio {
    constructor(vidro, segundos) { this.v = vidro; this.dur = segundos; this.credito = 0; this.cima = 0; this.acabou = false; }
    virarPara(cima) { if (cima !== this.cima) { this.cima = cima; this.credito = 0; this.acabou = false; } }
    restante() { return Math.max(0, ((this.v.conta[this.cima] - this.credito) * this.dur) / this.v.total); }
    // dt = segundos reais passados; corre = o vidro está de pé. devolve quantos grãos passaram
    andar(dt, corre) {
      if (!corre || this.acabou || !this.v.total) return 0;
      this.credito += (dt * this.v.total) / this.dur;
      const tem = this.v.conta[this.cima];
      let n = Math.min(tem, Math.floor(this.credito + 1e-7));
      this.credito -= n;
      const pediu = n;
      if (n > 120) this.v.despejar(this.cima, n);
      else while (n > 0 && this.v.passar(this.cima)) n--;
      if (n > 0 && pediu <= 120) this.credito += n;
      if (this.v.conta[this.cima] === 0) { this.acabou = true; this.credito = 0; }
      return pediu;
    }
  }

  const Areia = { L, A, MEIO, CX, FIM, meia, Vidro, Relogio };
  if (typeof module !== 'undefined') module.exports = Areia; else raiz.Areia = Areia;
})(this);
