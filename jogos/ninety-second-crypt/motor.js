// Software renderer: one 8-bit buffer, 32 fixed colours, a light table with ordered dither (like the engines of 1992).
// Every pixel on screen, letters included, belongs to the same grid: the canvas is scaled by a whole number.
const Motor = (() => {
  'use strict';
  const PAL = ['07060b', '14111c', '231d2e', '352d42', '4e4459', '6e6473', '948a8f', 'bdb3a8', 'e6dcc0', 'fff6dc', '21110f', '3b1f17', '5c3220', '85492a', 'b06a35', 'd8964a', 'f2c14e', 'ffe58a', 'e8702a', 'b8391f', '7a1f1f', '471323', '14241f', '264034', '45664a', '7d9960', 'b9cf86', '172741', '274a68', '3f7f8f', '7cc0b5', 'c3ecd8'].map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
  const NIVEIS = 32, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), WH = 1.5, TEX = 64;
  // ---- light table: colour x level -> nearest of the 32
  const lab = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; r = f(r); g = f(g); b = f(b); const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, (1.978 * l - 2.4286 * m + 0.4506 * s) * 1.6, (0.0259 * l + 0.7828 * m - 0.8087 * s) * 1.6]; };
  const LABS = PAL.map(lab), proxima = (c) => { const q = lab(c); let m = 9, k = 0; for (let i = 0; i < 32; i++) { const p = LABS[i], d = (p[0] - q[0]) ** 2 * 1.6 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < m) { m = d; k = i; } } return k; };
  const luz = new Uint8Array(NIVEIS * 32), luzViva = new Uint8Array(NIVEIS * 32);
  for (let n = 0; n < NIVEIS; n++) for (let c = 0; c < 32; c++) { const f = Math.pow(n / 25, 1.12), q = Math.min(1.12, f), [r, g, b] = PAL[c], frio = Math.max(0, 1 - f) * 16; luz[n * 32 + c] = proxima([Math.min(255, r * q + frio * 0.5), Math.min(255, g * q + frio * 0.35), Math.min(255, b * q + frio)]); luzViva[n * 32 + c] = c >= 16 && c <= 18 ? c : luz[n * 32 + c]; }

  let cv, ctx, img, px, buf, zb, topo, base, W = 0, H = 0, X0 = 0, CW = 0, K = 1, DPR = 1; const cores = new Uint32Array(256);
  const cor32 = ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r;
  /** palette shift: [r, g, b] mixed in by k (0..1); the picture still has 32 colours */
  function tinta(rgb, k) { for (let i = 0; i < 32; i++) { const p = PAL[i]; cores[i] = rgb && k > 0 ? cor32(p.map((v, j) => (v + (rgb[j] - v) * k) | 0)) : cor32(p); } }
  tinta(); for (let i = 0; i < 32; i++) cores[32 + i] = cores[i]; // 32..63: same colours, never tinted (scenery beside the game on wide screens)
  function medir(canvas) {
    cv = canvas; DPR = window.devicePixelRatio || 1; const w = Math.round(innerWidth * DPR), h = Math.round(innerHeight * DPR);
    K = Math.max(1, Math.min(Math.floor(w / 172), Math.floor(h / 262))); if (h / K > 470) K = Math.max(K, 1); W = Math.ceil(w / K); H = Math.ceil(h / K); CW = Math.min(W, Math.max(172, Math.round(H * 0.6))); X0 = (W - CW) >> 1;
    canvas.width = W; canvas.height = H; canvas.style.width = W * K / DPR + 'px'; canvas.style.height = H * K / DPR + 'px'; ctx = canvas.getContext('2d', { alpha: false }); img = ctx.createImageData(W, H); px = new Uint32Array(img.data.buffer); buf = new Uint8Array(W * H); zb = new Float32Array(CW); topo = new Int16Array(CW); base = new Int16Array(CW);
  }
  function mostrar() { for (let i = 0; i < px.length; i++) px[i] = cores[buf[i]]; ctx.putImageData(img, 0, 0); }

  // ---- 2D
  const limpa = (c = 0) => buf.fill(c);
  function ret(x, y, w, h, c) { x |= 0; y |= 0; w |= 0; h |= 0; const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); x = Math.max(0, x); y = Math.max(0, y); if (x1 <= x) return; for (; y < y1; y++) buf.fill(c, y * W + x, y * W + x1); }
  /** darken what is already drawn by whole light levels; pontos = dither share 0..1 */
  function escurece(x, y, w, h, nivel) { x = Math.max(0, x | 0); y = Math.max(0, y | 0); const x1 = Math.min(W, x + w | 0), y1 = Math.min(H, y + h | 0); for (let j = y; j < y1; j++) for (let i = x; i < x1; i++) { const n = typeof nivel === 'function' ? nivel(i, j) : nivel; buf[j * W + i] = luz[Math.max(0, Math.min(25, (n * 25 + BAYER[(j & 3) * 4 + (i & 3)]) | 0)) * 32 + buf[j * W + i]]; } }
  /** pixel picture 1:1. op: {esp mirror, sil silhouette colour, n light 0..1, x0,y0,w,h crop, parte dissolve 0..1} */
  function blit(s, x, y, op = {}) { if (!s) return; x = Math.round(x); y = Math.round(y); const { esp, sil, n, parte } = op, sx = op.x0 || 0, sy = op.y0 || 0, w = op.w || s.w - sx, h = op.h || s.h - sy, nv = n == null ? -1 : Math.max(0, Math.min(31, n * 25 | 0)) * 32;
    for (let j = 0; j < h; j++) { const Y = y + j; if (Y < 0 || Y >= H) continue; for (let i = 0; i < w; i++) { const X = x + i; if (X < 0 || X >= W) continue; let c = s.d[(sy + j) * s.w + (esp ? s.w - 1 - sx - i : sx + i)]; if (c >= 254) continue; if (parte && BAYER[(j & 3) * 4 + (i & 3)] < parte) continue; if (sil != null) c = sil; else if (nv >= 0) c = luzViva[nv + c]; buf[Y * W + X] = c; } } }
  // ---- bitmap letters (Fontes: {nome:{alt, base, g:{char:[w, rows...]}}})
  function largura(s, f = 'corpo') { const F = Fontes[f]; let w = 0; for (const c of s) w += (F.g[c] || F.g['?'])[0]; return w; }
  function texto(s, x, y, c = 8, op = {}) { const F = Fontes[op.f || 'corpo']; s = String(s); if (op.al === 'c') x -= largura(s, op.f) >> 1; else if (op.al === 'd') x -= largura(s, op.f); x = Math.round(x); y = Math.round(y); if (op.sombra != null) { const o = { f: op.f }; texto(s, x + 1, y + 1, op.sombra, o); texto(s, x, y + 1, op.sombra, o); if (op.contorno) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [-1, 1], [1, -1], [-1, -1], [0, 2], [1, 2]]) texto(s, x + a, y + b, op.sombra, o); } for (const ch of s) { const g = F.g[ch] || F.g['?']; for (let j = 1; j < g.length; j++) { let b = g[j]; const Y = y + j - 1; if (!b || Y < 0 || Y >= H) continue; for (let i = 0; b; i++, b = Math.floor(b / 2)) if (b % 2) { const X = x + i - 2; if (X >= 0 && X < W) buf[Y * W + X] = op.grad ? op.grad[Math.min(op.grad.length - 1, (j - 1) * op.grad.length / F.alt | 0)] : c; } } x += g[0]; } return x; }
  function quebra(s, larg, f) { const r = []; let l = ''; for (const p of String(s).split(' ')) { const q = l ? l + ' ' + p : p; if (largura(q, f) > larg && l) { r.push(l); l = p; } else l = q; } if (l) r.push(l); return r; }
  function paragrafo(s, x, y, larg, c, op = {}) { const L = quebra(s, larg, op.f), a = op.linha || Fontes[op.f || 'corpo'].alt; L.forEach((l, i) => texto(l, op.al === 'c' ? x + larg / 2 : x, y + i * a, c, op)); return y + L.length * a; }

  // ---- world
  let mapaLuz = null, mapaDin = null, LW = 0, LH = 0; const LR = 4;
  function acender(M, luzes, forca = 0.75, raio = 4.6) {
    LW = M.W * LR; LH = M.H * LR; mapaLuz = new Float32Array(LW * LH); mapaDin = new Float32Array(LW * LH);
    for (const l of luzes) for (let j = Math.max(0, (l.y - raio) * LR | 0); j < Math.min(LH, (l.y + raio) * LR); j++) for (let i = Math.max(0, (l.x - raio) * LR | 0); i < Math.min(LW, (l.x + raio) * LR); i++) { const x = (i + 0.5) / LR, y = (j + 0.5) / LR, d = Math.hypot(x - l.x, y - l.y); if (d >= raio || M.m[(y | 0) * M.W + (x | 0)]) continue; if (d > 0.4 && !Regras.ve(M, x, y, l.x, l.y)) continue; mapaLuz[j * LW + i] += forca * (1 - d / raio) ** 1.7; }
  }
  function carimbar(l) { const r = l.r, a = l.v; for (let j = Math.max(0, (l.y - r) * LR | 0); j < Math.min(LH, (l.y + r) * LR); j++) for (let i = Math.max(0, (l.x - r) * LR | 0); i < Math.min(LW, (l.x + r) * LR); i++) { const d = Math.hypot((i + 0.5) / LR - l.x, (j + 0.5) / LR - l.y); if (d < r) mapaDin[j * LW + i] += a * (1 - d / r); } }
  const TAB = 1024, porDist = new Float32Array(TAB + 1);
  const luzEm = (x, y) => { const i = (x * LR) | 0, j = (y * LR) | 0; return i >= 0 && j >= 0 && i < LW && j < LH ? mapaDin[j * LW + i] : 0; };
  /** cam {x,y,ang,hor,olho}; amb {tocha, alcance, brilho, tremor}; tex {parede,nicho,coluna,porta,chao,teto}; spr sorted here */
  function cena(cam, M, tex, amb, luzes, spr, portas) {
    const f = CW * 0.8, ca = Math.cos(cam.ang), sa = Math.sin(cam.ang), hor = cam.hor, olho = cam.olho;
    mapaDin.set(mapaLuz); if (amb.tremor !== 1) for (let i = 0; i < mapaDin.length; i++) mapaDin[i] *= amb.tremor; for (const l of luzes) carimbar(l);
    for (let i = 0; i <= TAB; i++) { const d = i / 32; porDist[i] = 0.055 * Math.max(0, 1 - d / 16) + amb.brilho * 0.6 / (1 + d * d * 0.12) + amb.tocha * Math.max(0, 1 - d / amb.alcance) ** 1.35; }
    const Lm = M.m, MW = M.W;
    for (let c = 0; c < CW; c++) {
      const s = (c + 0.5 - CW / 2) / f, dx = ca - sa * s, dy = sa + ca * s; let mx = cam.x | 0, my = cam.y | 0; const ex = Math.abs(1 / (dx || 1e-9)), ey = Math.abs(1 / (dy || 1e-9)), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1; let tx = (dx < 0 ? cam.x - mx : mx + 1 - cam.x) * ex, ty = (dy < 0 ? cam.y - my : my + 1 - cam.y) * ey, lado = 0, d = 0, cel = 1;
      for (let k = 0; k < 64; k++) { if (tx < ty) { d = tx; tx += ex; mx += sx; lado = 0; } else { d = ty; ty += ey; my += sy; lado = 1; } if (mx < 0 || my < 0 || mx >= M.W || my >= M.H) { cel = 1; break; } cel = Lm[my * MW + mx]; if (cel) break; }
      if (d < 0.02) d = 0.02; zb[c] = d; const hx = cam.x + dx * d, hy = cam.y + dy * d; let u = lado ? hx - Math.floor(hx) : hy - Math.floor(hy); if ((lado === 0 && dx < 0) || (lado === 1 && dy > 0)) u = 1 - u;
      const T = cel === 3 ? tex.porta : cel === 2 ? tex.nicho : cel === 4 ? tex.coluna : tex.parede, tw = T.w, th = T.h, U = Math.min(tw - 1, (u * tw) | 0), yt = hor - (WH - olho) * f / d, yb = hor + olho * f / d, a0 = Math.max(0, Math.ceil(yt - 0.5)), a1 = Math.min(H, Math.ceil(yb - 0.5));
      topo[c] = a0; base[c] = a1; const passoV = th / (yb - yt); let v = (a0 + 0.5 - yt) * passoV; const nx = lado ? 0 : -sx * 0.13, ny = lado ? -sy * 0.13 : 0, lz = (porDist[Math.min(TAB, d * 32 | 0)] * (lado ? 1 : 0.84) + luzEm(hx + nx, hy + ny)) * 25, P = cel === 3 ? portas.find((p) => p.x === mx && p.y === my) : null, sobe = P ? P.abre * th * 0.86 : 0, tab = T.vivo ? luzViva : luz;
      for (let y = a0, o = (a0 * W + X0 + c) | 0; y < a1; y++, o += W, v += passoV) {
        let V = v | 0; if (V < 0) V = 0; else if (V >= th) V = th - 1; let q, extra = 0;
        if (P) { const dentro = U > 9 && U < tw - 10 && V > 17; if (dentro) { const V2 = V + sobe; if (V2 < th) q = T.d[(V2 | 0) * tw + U]; else { q = P.cores[Math.min(3, ((V / th) * 4 + BAYER[(y & 3) * 4 + ((c + X0) & 3)] - 0.6) | 0) < 0 ? 0 : Math.min(3, ((V / th) * 4 + BAYER[(y & 3) * 4 + ((c + X0) & 3)] - 0.6) | 0)]; extra = 16; } } else q = T.d[V * tw + U]; } else q = T.d[V * tw + U];
        let n = (lz + extra + BAYER[(y & 3) * 4 + ((c + X0) & 3)] * 1.7) | 0; if (n > 29) n = 29; buf[o] = tab[n * 32 + q];
      }
    }
    // floor and ceiling, row by row
    const lx = ca - sa * ((0.5 - CW / 2) / f), ly = sa + ca * ((0.5 - CW / 2) / f), px1 = -sa / f, py1 = ca / f;
    for (let y = 0; y < H; y++) {
      const teto = y + 0.5 < hor, dh = teto ? hor - y - 0.5 : y + 0.5 - hor; if (dh < 0.6) { for (let c = 0; c < CW; c++) if (y < topo[c] || y >= base[c]) buf[y * W + X0 + c] = 0; continue; }
      const d = (teto ? WH - olho : olho) * f / dh, T = teto ? tex.teto : tex.chao, tw = T.w, lz = porDist[Math.min(TAB, d * 32 | 0)] * (teto ? 0.72 : 0.95); let wx = cam.x + lx * d, wy = cam.y + ly * d; const ix = px1 * d, iy = py1 * d; let o = y * W + X0;
      for (let c = 0; c < CW; c++, o++, wx += ix, wy += iy) { if (y >= topo[c] && y < base[c]) continue; const cx = Math.floor(wx), cy = Math.floor(wy), q = T.d[(((wy - cy) * tw) | 0) * tw + (((wx - cx) * tw) | 0)], li = (wx * LR) | 0, lj = (wy * LR) | 0; let n = ((lz + (li >= 0 && lj >= 0 && li < LW && lj < LH ? mapaDin[lj * LW + li] : 0)) * 25 + BAYER[(y & 3) * 4 + ((c + X0) & 3)] * 1.7) | 0; if (n > 29) n = 29; buf[o] = luz[n * 32 + q]; }
    }
    for (const s of spr) { const rx = s.x - cam.x, ry = s.y - cam.y; s.prof = rx * ca + ry * sa; s.lat = -rx * sa + ry * ca; }
    spr.sort((a, b) => b.prof - a.prof);
    for (const s of spr) if (s.prof > 0.12) { if (s.ponto) ponto(s, f, hor, olho); else sprite(s, f, hor, olho); }
  }
  /** s: {im, x, y, z base height, branco, contorno colour, some 0..1 dither, morre 0..1 dissolve, incl lean, minimo light, esc, raioX} */
  function sprite(s, f, hor, olho) {
    const im = s.im; if (!im) return; const e = f / s.prof / TEX * (s.esc || 1), w = im.w * e, h = im.h * e, cx = X0 + CW / 2 + s.lat * f / s.prof, yb = hor + (olho - (s.z || 0)) * f / s.prof, x0 = cx - w / 2, y0 = yb - h; if (x0 > X0 + CW || x0 + w < X0 || h > H * 6) return;
    const a = Math.max(X0, Math.ceil(x0 - 0.5)), b = Math.min(X0 + CW, Math.ceil(x0 + w - 0.5)), t = Math.max(0, Math.ceil(y0 - 0.5)), u = Math.min(H, Math.ceil(yb - 0.5)), lz = Math.max(s.minimo ?? 0.3, porDist[Math.min(TAB, s.prof * 32 | 0)] + luzEm(s.x, s.y)) * 25, tabela = s.vivo === false ? luz : luzViva;
    for (let y = t; y < u; y++) {
      const V = Math.min(im.h - 1, ((y + 0.5 - y0) / e) | 0), sh = s.incl ? s.incl * (1 - V / im.h) : 0, by = (y & 3) * 4; let o = y * W + a;
      for (let x = a; x < b; x++, o++) {
        const c = x - X0, atras = zb[c] < s.prof; if (atras && !s.raioX) continue; let U = ((x + 0.5 - x0) / e + sh) | 0; if (U < 0 || U >= im.w) continue; if (s.esp) U = im.w - 1 - U; let q = im.d[V * im.w + U]; if (q === 255) continue; const B = BAYER[by + (x & 3)];
        if (atras) { if (q === 254) buf[o] = 28; else if (B < 0.16) buf[o] = 29; continue; }
        if (s.some && B < s.some) continue; if (s.morre && ((U * 73856093 ^ V * 19349663) >>> 0) % 97 / 97 < s.morre) continue;
        if (q === 254) { buf[o] = s.contorno ?? 0; continue; } if (s.branco) { buf[o] = q < 4 ? 8 : 9; continue; } let n = (lz + B * 1.7) | 0; if (n > 29) n = 29; buf[o] = tabela[n * 32 + q];
      }
    }
  }
  function ponto(s, f, hor, olho) { const t = Math.max(1, Math.min(7, Math.round(f * (s.tam || 0.02) / s.prof))), x = Math.round(X0 + CW / 2 + s.lat * f / s.prof - t / 2), y = Math.round(hor + (olho - s.z) * f / s.prof - t / 2); let q = s.c; if (!s.luz) q = luz[Math.min(29, Math.max(9, (porDist[Math.min(TAB, s.prof * 32 | 0)] + luzEm(s.x, s.y)) * 25 | 0)) * 32 + q]; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const X = x + i, Y = y + j; if (X < X0 || X >= X0 + CW || Y < 0 || Y >= H || zb[X - X0] < s.prof) continue; buf[Y * W + X] = q; } }
  /** loads {nome:{w,h,d:base64}}; world sprites get a 1-pixel outline (index 254) */
  function abrir(arte, comContorno) {
    const r = {}; for (const k in arte) { const { w, h, d } = arte[k], b = atob(d), a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); r[k] = comContorno(k) ? contornar({ w, h, d: a }) : { w, h, d: a }; } return r;
  }
  function contornar(s) { const w = s.w + 2, h = s.h + 1, d = new Uint8Array(w * h).fill(255); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) d[(y + 1) * w + x + 1] = s.d[y * s.w + x]; const e = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x] === 255 && ((x && d[y * w + x - 1] < 254) || (x < w - 1 && d[y * w + x + 1] < 254) || (y && d[y * w + x - w] < 254) || (y < h - 1 && d[y * w + x + w] < 254))) e[y * w + x] = 254; return { w, h, d: e }; }
  return { PAL, BAYER, medir, mostrar, tinta, limpa, ret, escurece, blit, texto, largura, quebra, paragrafo, acender, cena, abrir, contornar, get W() { return W; }, get H() { return H; }, get X0() { return X0; }, get CW() { return CW; }, get escala() { return K / DPR; }, get buf() { return buf; } };
})();
