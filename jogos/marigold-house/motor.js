// Small helpers left from version 2: loading pictures and two soft noise textures used by the desk and the jar.
const Motor = (() => {
  'use strict';
  { const orig = Comum.imagem; Comum.imagem = (s) => orig(window.IMAGENS?.[s] || s); }
  const imgs = {}, prontas = {};
  const carregar = (n) => imgs[n] ||= Comum.imagem('arte/' + n + '.webp').then((i) => (prontas[n] = i)).catch(() => null);
  const img = (n) => prontas[n] || (carregar(n), null);
  const nova = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---- procedural textures made once
  function nuvem(n, celulas, oitavas, sem) {
    const r = Comum.sorte(sem), c = nova(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), soma = new Float32Array(n * n); let a = 1, t = 0;
    for (let o = 0, q = celulas; o < oitavas; o++, q *= 2, a *= 0.55) {
      const v = Float32Array.from({ length: q * q }, r); t += a;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * q, fy = y / n * q, ix = fx | 0, iy = fy | 0; let u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const i1 = (ix + 1) % q, j1 = (iy + 1) % q; soma[y * n + x] += a * ((v[iy * q + ix] * (1 - u) + v[iy * q + i1] * u) * (1 - w) + (v[j1 * q + ix] * (1 - u) + v[j1 * q + i1] * u) * w); }
    }
    for (let i = 0; i < n * n; i++) { const s = soma[i] / t; d.data[i * 4 + 3] = lim((s - 0.32) * 2.6, 0, 1) * 255; }
    g.putImageData(d, 0, 0); return c;
  }
  const tingir = (c, cor) => { const o = nova(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, o.width, o.height); return o; };
  const T = {};
  function texturas() {
    if (T.nuvem) return; T.nuvem = nuvem(256, 4, 5, 7); T.fina = nuvem(256, 24, 3, 19);
    const s = nova(128, 128), gs = s.getContext('2d'), rs = gs.createRadialGradient(64, 64, 0, 64, 64, 64); rs.addColorStop(0, 'rgba(255,255,255,1)'); rs.addColorStop(0.25, 'rgba(255,255,255,.55)'); rs.addColorStop(1, 'rgba(255,255,255,0)'); gs.fillStyle = rs; gs.fillRect(0, 0, 128, 128); T.halo = s; T.sombra = tingir(s, '#1d1a22'); T.halos = {};
  }
  const halo = (cor) => T.halos[cor] ||= tingir(T.halo, `rgb(${cor})`);
  return { T, texturas, halo, carregar, img, nova, nuvem };
})();
