// The house version of the machine: a full box, no rounds, and a claw that slips little by little.
(function (raiz) {
  'use strict';
  const no = typeof module !== 'undefined', F = no ? require('./grua-fisica.js') : raiz.Fisica, R = no ? require('./grua-regras.js') : raiz.GruaRegras, CHEIA = 44;
  R.GARRAS.classica.forca = 0.8;
  class Feira extends R.Partida {
    iniciarRodada() {
      const r = this.r, m = (this.mundo = F.criar()), b = m.buraco; m.paredes = [{ x0: b.x1, z0: b.z0, x1: b.x1, z1: b.z1, h: 1.1 }, { x0: -5, z0: b.z0, x1: b.x1, z1: b.z0, h: 1.1 }]; this.descidas = 99; this.coleta = []; this.pontos = 0; this.combos = []; this.carro = { x: 0, z: 0, vx: 0, vz: 0 }; this.bal = { x: 0, z: 0, vx: 0, vz: 0 }; this.alvo = { x: 0, z: 0 }; this.cabecaY = R.TRILHO - 2.2; this.aberta = 1; this.estado = 'caindo'; this.t = 0; this.presos = []; this.fechada = true; m.solidos = [];
      for (let n = 0; n < CHEIA; n++) this.jogar(n, 1 + Math.floor(n / 15) * 1.7); this.assentar(420); this.estado = 'mover';
    }
    jogar(n, y) { const r = this.r, u = r(), v = r() * 6.283, w = r() * 6.283, a = Math.sqrt(1 - u), c = Math.sqrt(u), b = this.mundo.buraco; let x = -4 + (n % 5) * 2 + (r() - 0.5) * 0.4, z = -2.9 + (Math.floor(n / 5) % 3) * 2 + (r() - 0.5) * 0.4; if (x < b.x1 + 0.9 && z > b.z0 - 0.9) { x = b.x1 + 1 + r() * 5; z = -2.6 + r() * 2.6; } return this.novoBrinquedo(R.COMUNS[n % 10], x, y, z, [a * Math.sin(v), a * Math.cos(v), c * Math.sin(w), c * Math.cos(w)]); }
    assentar(n) { const m = this.mundo; for (let i = 0; i < n; i++) { F.passo(m); for (const c of m.saidos.splice(0)) this.jogar(10 + (this.r() * 5 | 0), 4).tipo; } }
    /** toys that were won are replaced from above */
    repor() { let n = 0; while (this.mundo.corpos.length < CHEIA && n < 12) { const q = R.COMUNS.map((t) => this.mundo.corpos.filter((c) => c.tipo === t).length); this.jogar(q.indexOf(Math.min(...q)) + 10 * (this.r() * 20 | 0), 5 + n++ * 1.2); } if (n) this.assentar(200); }
    segurar(ev, ax, az) {
      if (!this.presos.length) return; const h = this.cabeca(), dt = F.DT, sacode = Math.hypot(this.bal.vx, this.bal.vz) * 0.1 + Math.hypot(ax, az) * 0.012 + (this.estado === 'subindo' ? 0.12 : 0);
      for (let i = this.presos.length - 1; i >= 0; i--) { const s = this.presos[i]; s.t += dt; const k = Math.min(0.22, 0.02 + s.t * 0.3), cai = s.cansaco * 1.9; for (const q of s.pontos) { q.p.x += (h.x + q.ox - q.p.x) * k; q.p.y += (h.y + q.oy - cai - q.p.y) * k; q.p.z += (h.z + q.oz - q.p.z) * k; } const carga = s.peso * (1 + sacode); if (this.estado !== 'fechando') { const antes = s.cansaco; if (carga > s.aperto) s.cansaco += Math.min(0.5, (carga - s.aperto) / s.peso * 1.5) * dt; if (antes < 0.05 && s.cansaco >= 0.05) ev.push({ t: 'raspou' }); } if (s.cansaco > 0.27) { s.c.preso = false; this.presos.splice(i, 1); ev.push({ t: 'escorregou' }); } }
    }
  }
  if (no) module.exports = Feira; else raiz.Feira = Feira;
})(typeof self !== 'undefined' ? self : this);
