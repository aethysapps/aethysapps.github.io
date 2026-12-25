// Faded Corners: damage generation and cleaning progress. No DOM; runs in Node.
'use strict';
const RegQuadro = (() => {
  const W = 384, H = 512;          // damage map resolution (3:4)
  const GW = 48, GH = 64;          // progress grid
  const FERRAMENTAS = ['algodao', 'espatula', 'pincel', 'verniz'];
  const META = { algodao: 0.955, espatula: 0.94, pincel: 0.93, verniz: 0.94 };
  /** tools of one picture, in order; the varnish always comes last */
  const etapas = (ferr) => [0, 1, 2].slice(0, ferr).concat(3);

  function sorte(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  // value noise in [0,1], several octaves
  function ruido(r, escala, oitavas = 3) {
    const camadas = [];
    for (let o = 0; o < oitavas; o++) {
      const e = escala * 2 ** o, nx = Math.ceil(W * e / W) + 2, ny = Math.ceil(H * e / W) + 2, v = new Float32Array(nx * ny);
      for (let i = 0; i < v.length; i++) v[i] = r();
      camadas.push({ e: e / W, nx, v, a: 0.5 ** o });
    }
    const soma = camadas.reduce((s, c) => s + c.a, 0);
    return (x, y) => {
      let t = 0;
      for (const c of camadas) {
        const fx = x * c.e, fy = y * c.e, ix = fx | 0, iy = fy | 0;
        let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const i = iy * c.nx + ix;
        const a = c.v[i] + (c.v[i + 1] - c.v[i]) * u, b = c.v[i + c.nx] + (c.v[i + c.nx + 1] - c.v[i + c.nx]) * u;
        t += (a + (b - a) * v) * c.a;
      }
      return t / soma;
    };
  }
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /** obra: {semente, lacunas, fendas, cera, detalhe:[u,v,raio]}; returns RGBA map: grime, loss, wax height, spare */
  function mapa(obra) {
    const r = sorte(obra.semente), d = new Uint8Array(W * H * 4);
    const n1 = ruido(r, 5, 4), n2 = ruido(r, 22, 3), deforma = ruido(r, 14, 3);
    const escorre = new Float32Array(W);
    for (let i = 0; i < 9; i++) { const x0 = r() * W, larg = 3 + r() * 11, forca = 0.25 + r() * 0.5; for (let x = 0; x < W; x++) escorre[x] = Math.max(escorre[x], forca * Math.exp(-(((x - x0) / larg) ** 2))); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, borda = Math.max(Math.abs(x / W - 0.5), Math.abs(y / H - 0.5)) * 2;
      const g = 0.25 + n1(x, y) * 0.75 + (n2(x, y) - 0.5) * 0.35 + escorre[x] * suave(0, 0.5, n1(x + 40, y * 0.3)) * 0.6 + suave(0.7, 1, borda) * 0.3;
      d[i] = Math.min(255, Math.max(0, g * 255));
    }
    // craquelure: edges of a warped cell pattern, kept in the alpha channel
    const C = 13, nx = Math.ceil(W / C) + 4, ny = Math.ceil(H / C) + 4, px = new Float32Array(nx * ny), py = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { px[j * nx + i] = i - 2 + r() * 0.9; py[j * nx + i] = j - 2 + r() * 0.9; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const fx = x / C + (n2(x, y) - 0.5) * 0.7, fy = y / C + (n2(x + 57, y + 13) - 0.5) * 0.7, ix = Math.floor(fx), iy = Math.floor(fy);
      let a = 9, b = 9;
      for (let j = iy + 1; j <= iy + 3; j++) for (let i = ix + 1; i <= ix + 3; i++) {
        const k = j * nx + i, dx = fx - px[k], dy = fy - py[k], q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q;
      }
      d[(y * W + x) * 4 + 3] = 255 * suave(0.11, 0.01, Math.sqrt(b) - Math.sqrt(a)) * suave(0.25, 0.75, n1(x + 90, y + 90));
    }
    const pinta = (canal, cx, cy, rx, ry, borda, dobra, valor) => {
      const R = Math.max(rx, ry) * 1.8;
      for (let y = Math.max(0, cy - R | 0); y < Math.min(H, cy + R); y++) for (let x = Math.max(0, cx - R | 0); x < Math.min(W, cx + R); x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry) + (deforma(x, y) - 0.5) * dobra;
        const a = suave(1, 1 - borda, q) * valor(q);
        const i = (y * W + x) * 4 + canal; const h = canal === 2 ? a * (0.72 + 0.56 * n2(x, y)) * 255 : a * 255; if (h > d[i]) d[i] = h;
      }
    };
    const longe = (x, y, det) => !det || Math.hypot(x - det[0] * W, y - det[1] * H) > det[2] * W * 1.5;
    // paint losses (flakes)
    for (let k = 0, t = 0; k < obra.lacunas && t < 200; t++) {
      const x = 30 + r() * (W - 60), y = 30 + r() * (H - 60); if (!longe(x, y, obra.detalhe)) continue;
      const a = 9 + r() * 14; pinta(1, x, y, a, a * (0.55 + r() * 0.9), 0.14, 1.5, () => 1); k++;
    }
    // cracks: branching random walks
    for (let k = 0; k < obra.fendas; k++) {
      const lado = r(), galhos = [];
      let x = lado < 0.5 ? (lado < 0.25 ? 4 : W - 4) : 40 + r() * (W - 80), y = lado < 0.5 ? 40 + r() * (H - 80) : (lado < 0.75 ? 4 : H - 4);
      galhos.push({ x, y, a: Math.atan2(H / 2 - y, W / 2 - x) + (r() - 0.5), n: 40 + r() * 50, e: 2.6 });
      for (let g = 0; g < galhos.length && g < 4; g++) {
        const c = galhos[g];
        for (let p = 0; p < c.n; p++) {
          c.a += (r() - 0.5) * 0.7; c.x += Math.cos(c.a) * 2.2; c.y += Math.sin(c.a) * 2.2;
          if (c.x < 2 || c.y < 2 || c.x > W - 2 || c.y > H - 2) break;
          const e = c.e * (1 - p / c.n * 0.6);
          if (longe(c.x, c.y, obra.detalhe)) pinta(1, c.x, c.y, e, e, 0.4, 0.3, () => 1);
          if (r() < 0.03 && galhos.length < 4) galhos.push({ x: c.x, y: c.y, a: c.a + (r() < 0.5 ? 1 : -1) * (0.7 + r()), n: 14 + r() * 22, e: e * 0.8 });
        }
      }
    }
    // wax: the seal over the hidden detail, then drips
    const domo = (q) => 0.34 + 0.5 * Math.sqrt(Math.max(0, 1 - Math.min(1, q) ** 2));
    if (obra.detalhe) {
      const [u, v, raio] = obra.detalhe, x = u * W, y = v * H, a = raio * W;
      pinta(2, x, y, a, a, 0.1, 0.8, domo);
      for (let i = 0; i < 6; i++) { const an = r() * 6.283; pinta(2, x + Math.cos(an) * a, y + Math.sin(an) * a, a * 0.32, a * 0.32, 0.25, 0.8, (q) => domo(q) * 0.85); }
    }
    for (let k = 0, t = 0; k < obra.cera && t < 200; t++) {
      const x = 40 + r() * (W - 80), y = 30 + r() * (H - 110); if (!longe(x, y, obra.detalhe)) continue;
      const a = 14 + r() * 15; pinta(2, x, y, a, a * (0.7 + r() * 0.4), 0.16, 0.8, domo);
      if (r() < 0.6) { const l = 20 + r() * 45; pinta(2, x + a * 0.2, y + l * 0.6, a * 0.26, l, 0.3, 0.5, (q) => domo(q) * 0.75); pinta(2, x + a * 0.2, y + l * 1.45, a * 0.36, a * 0.4, 0.3, 0.4, domo); }
      k++;
    }
    return d;
  }

  /** progress state: cleaned amount per cell for each tool and how much each cell matters */
  function estado(dados) {
    const n = GW * GH, peso = [new Float32Array(n).fill(1), new Float32Array(n), new Float32Array(n), new Float32Array(n).fill(1)], limpo = [0, 0, 0, 0].map(() => new Float32Array(n));
    const cw = W / GW, ch = H / GH;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      let perda = 0, cera = 0;
      for (let y = j * ch; y < (j + 1) * ch; y++) for (let x = i * cw; x < (i + 1) * cw; x++) { const p = (y * W + x) * 4; if (dados[p + 1] > 110) perda++; if (dados[p + 2] > 50) cera++; }
      const k = j * GW + i; peso[1][k] = cera / (cw * ch); peso[2][k] = perda / (cw * ch);
    }
    const total = peso.map((p) => p.reduce((s, v) => s + v, 0));
    return { peso, limpo, total, feito: total.map((t) => (t ? 0 : 1)) };
  }

  /** one dab at (u,v) with radius raio (fraction of width); returns how much was newly removed (weighted cells) */
  function passar(e, f, u, v, raio, forca) {
    const peso = e.peso[f], limpo = e.limpo[f], cx = u * GW, cy = v * GH, R = raio * GW;
    let novo = 0;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(GH - 1, Math.floor(cy + R)); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(GW - 1, Math.floor(cx + R)); i++) {
      const a = forca * suave(1, 0.45, Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / R); if (a <= 0) continue;
      const k = j * GW + i, antes = limpo[k]; limpo[k] = antes + a * (1 - antes); novo += (limpo[k] - antes) * peso[k];
    }
    return novo;
  }
  /** fraction done for tool f (a cell at 80% already looks clean) */
  function progresso(e, f) {
    if (!e.total[f]) return 1;
    let s = 0; const p = e.peso[f], l = e.limpo[f];
    for (let k = 0; k < p.length; k++) if (p[k]) s += p[k] * Math.min(1, l[k] / 0.8);
    return s / e.total[f];
  }
  /** centre of the biggest leftover, for the hint */
  function sobra(e, f) {
    let melhor = 0, onde = null; const p = e.peso[f], l = e.limpo[f];
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
      let s = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const k = (j + y) * GW + i + x; s += p[k] * (1 - Math.min(1, l[k] / 0.8)); }
      if (s > melhor) { melhor = s; onde = [(i + 0.5) / GW, (j + 0.5) / GH]; }
    }
    return onde;
  }
  /** how uncovered the hidden detail is (0..1): needs varnish and wax gone there */
  function revelado(e, det) {
    const [u, v, raio] = det; let s = 0, n = 0;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      if (Math.hypot(i + 0.5 - u * GW, j + 0.5 - v * GH) > raio * GW) continue;
      const k = j * GW + i; n++; s += Math.min(1, e.limpo[0][k] / 0.7) * (e.peso[1][k] > 0.3 ? Math.min(1, e.limpo[1][k] / 0.7) : 1);
    }
    return n ? s / n : 1;
  }
  return { W, H, GW, GH, FERRAMENTAS, META, etapas, mapa, estado, passar, progresso, sobra, revelado, sorte };
})();
if (typeof module !== 'undefined') module.exports = RegQuadro;
