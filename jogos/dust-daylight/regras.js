// Pure logic, no DOM: cleaning grid, perspective, snapping and task order. Runs in Node for the tests.
const Regras = (() => {
  'use strict';
  const W = 768, H = 1216, CEL = 8, CW = W / CEL, CH = H / CEL;
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  // ---- bit grids as text (6 cells per character)
  function lerBits(s, n = CW * CH) { const o = new Uint8Array(n); for (let i = 0; i < n; i++) { const c = B64.indexOf(s[(i / 6) | 0]); if (c > 0 && (c >> (i % 6)) & 1) o[i] = 1; } return o; }
  function gravarBits(v) { let s = ''; for (let i = 0; i < v.length; i += 6) { let c = 0; for (let j = 0; j < 6; j++) if (v[i + j]) c |= 1 << j; s += B64[c]; } return s; }

  /** Cleaning progress of one zone. A cell is clean when its accumulated rubbing reaches 1. */
  class Grade {
    constructor(zona, feito) {
      this.zona = zona; this.v = new Float32Array(CW * CH); this.total = 0; this.limpas = 0;
      for (let i = 0; i < zona.length; i++) if (zona[i]) this.total++;
      if (feito) for (let i = 0; i < zona.length; i++) if (feito[i] && zona[i]) { this.v[i] = 1; this.limpas++; }
    }
    /** ellipse stamp rotated by ang; returns how many cells became clean */
    passar(x, y, rx, ry, ang, forca) {
      const c = Math.cos(ang), s = Math.sin(ang), r = Math.max(rx, ry), z = this.zona; let novas = 0;
      const i0 = Math.max(0, Math.floor((x - r) / CEL)), i1 = Math.min(CW - 1, Math.floor((x + r) / CEL)), j0 = Math.max(0, Math.floor((y - r) / CEL)), j1 = Math.min(CH - 1, Math.floor((y + r) / CEL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * CW + i; if (!z[k] || this.v[k] >= 1) continue;
        const dx = (i + 0.5) * CEL - x, dy = (j + 0.5) * CEL - y, a = (dx * c + dy * s) / rx, b = (-dx * s + dy * c) / ry, d = a * a + b * b;
        if (d < 1) { this.v[k] += forca * (d < 0.6 ? 1 : 0.6); if (this.v[k] >= 1) { this.v[k] = 1; this.limpas++; novas++; } }
      }
      return novas;
    }
    get parte() { return this.total ? this.limpas / this.total : 1; }
    completar() { for (let i = 0; i < this.zona.length; i++) if (this.zona[i]) this.v[i] = 1; this.limpas = this.total; }
    falta(k) { return this.zona[k] && this.v[k] < 1; }
    faltaEm(x, y) { const i = (x / CEL) | 0, j = (y / CEL) | 0; return i >= 0 && j >= 0 && i < CW && j < CH && !!this.falta(j * CW + i); }
    dentro(x, y) { const i = (x / CEL) | 0, j = (y / CEL) | 0; return i >= 0 && j >= 0 && i < CW && j < CH && !!this.zona[j * CW + i]; }
    texto() { const b = new Uint8Array(this.v.length); for (let i = 0; i < b.length; i++) b[i] = this.v[i] >= 1 && this.zona[i] ? 1 : 0; return gravarBits(b); }
  }

  // ---- one point perspective. p = {vx, vy, xl, yt, xr, yb, olhos}: vanishing point, back wall box, eye height in metres.
  // On the floor, one metre is (y - vy) / olhos pixels: that is what makes furniture sit inside the painting.
  const porMetro = (p, y) => (y - p.vy) / p.olhos;
  const paredeMetro = (p) => porMetro(p, p.yb);
  const chaoX = (p, y) => { const s = (y - p.vy) / (p.yb - p.vy); return [p.vx - (p.vx - p.xl) * s, p.vx + (p.xr - p.vx) * s]; };
  const TETO = 1.3;
  /** size in painting pixels of an object: o = {h, tipo}, a = width/height of the picture */
  function tamanho(p, o, a, it, base) {
    const m = o.tipo === 'parede' ? paredeMetro(p) : o.tipo === 'teto' ? paredeMetro(p) * TETO : porMetro(p, base ?? it.y);
    const h = o.h * m * (it.m || 1); return [h * a, h];
  }
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /** keeps an object inside the room; vis = [x0, x1, y0, y1] part of the painting on screen */
  function conter(p, o, a, it, vis = [0, W, 0, H]) {
    if (o.tipo === 'parede') {
      const [w, h] = tamanho(p, o, a, it); const x0 = Math.max(p.xl, vis[0]), x1 = Math.min(p.xr, vis[1]);
      it.x = x1 - x0 < w ? (x0 + x1) / 2 : lim(it.x, x0 + w / 2 + 4, x1 - w / 2 - 4); it.y = lim(it.y, Math.max(p.yt, vis[2]) + h + 6, p.yb - 60);
    } else if (o.tipo === 'teto') {
      const [w, h] = tamanho(p, o, a, it); it.x = lim(it.x, Math.max(vis[0], 0) + w / 2, Math.min(vis[1], W) - w / 2); it.y = lim(it.y, Math.max(p.yt * 0.5, vis[2] + 12), p.yb - h * 0.7);
    } else {
      const min = p.yb + (o.tipo === 'tapete' ? 70 : 14); it.y = lim(it.y, min, Math.min(H, vis[3]) - 10);
      const [w] = tamanho(p, o, a, it), [e, d] = chaoX(p, it.y), x0 = Math.max(e, vis[0]) + w * 0.42, x1 = Math.min(d, vis[1]) - w * 0.42;
      it.x = x0 > x1 ? (x0 + x1) / 2 : lim(it.x, x0, x1);
    }
    return it;
  }
  /** small object dropped near a table top (or window sill) lands on it. moveis = [{it, o, a}] */
  function apoio(p, o, it, moveis, peitoril) {
    if (!o.apoia) return null; let melhor = null, dist = 1e9;
    for (const mv of moveis) {
      if (!mv.o.topo || mv.it === it || mv.it.pai) continue; const [w, h] = tamanho(p, mv.o, mv.a, mv.it), y = mv.it.y - h * (1 - mv.o.topo[0]);
      const x0 = mv.it.x + w * (mv.o.topo[1] - 0.5), x1 = mv.it.x + w * (mv.o.topo[2] - 0.5), d = Math.abs(it.y - y);
      if (it.x > x0 - 14 && it.x < x1 + 14 && d < 85 && d < dist) { dist = d; melhor = { pai: mv.it.uid, y, x: lim(it.x, x0 + 8, x1 - 8), base: mv.it.y }; }
    }
    if (peitoril && Math.abs(it.y - peitoril[2]) < 60 && it.x > peitoril[0] && it.x < peitoril[1] && Math.abs(it.y - peitoril[2]) < dist) melhor = { pai: 'peitoril', y: peitoril[2], x: it.x, base: p.yb };
    return melhor;
  }
  /** next task still open, in the order the place lists them */
  const proxima = (tarefas, feito) => tarefas.find((t) => !feito[t]) || null;
  const progresso = (tarefas, feito) => tarefas.filter((t) => feito[t]).length / tarefas.length;
  /** place i is open when the one before it is finished */
  const aberto = (lugares, estado, i) => i === 0 || !!estado[lugares[i - 1].id]?.pronto;
  return { W, H, CEL, CW, CH, lerBits, gravarBits, Grade, porMetro, paredeMetro, chaoX, TETO, tamanho, conter, apoio, proxima, progresso, aberto, lim };
})();
if (typeof module !== 'undefined') module.exports = Regras;
