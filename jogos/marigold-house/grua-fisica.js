// Física própria: cada brinquedo é um punhado de esferas preso por "shape matching" (Müller).
// Empilha firme, roda livre e nunca explode. Sem DOM: roda no navegador e no Node.
(function (raiz) {
  'use strict';
  const G = 30, DT = 1 / 120;

  function criar() {
    return { corpos: [], solidos: [], paredes: [], buraco: { x0: -5, x1: -2.4, z0: 1.4, z1: 4 }, lim: { x: 5, z: 4 }, quique: 0, saidos: [] };
  }

  // esferas: [[x,y,z,r], ...] em coordenadas locais
  function corpo(m, esferas, x, y, z, massa = 1, q = [0, 0, 0, 1], extra = {}) {
    let cx = 0, cy = 0, cz = 0, sw = 0;
    for (const e of esferas) { const w = e[3] ** 3; cx += e[0] * w; cy += e[1] * w; cz += e[2] * w; sw += w; }
    cx /= sw; cy /= sw; cz /= sw;
    const ps = esferas.map((e) => ({ lx: e[0] - cx, ly: e[1] - cy, lz: e[2] - cz, r: e[3], w: e[3] ** 3 / sw, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0 }));
    const c = { ps, massa, q: q.slice(), off: [cx, cy, cz], x, y, z, raio: 0, preso: false, parado: 0, ...extra };
    for (const p of ps) {
      const [rx, ry, rz] = gira(c.q, p.lx, p.ly, p.lz);
      p.x = p.px = x + rx; p.y = p.py = y + ry; p.z = p.pz = z + rz;
      c.raio = Math.max(c.raio, Math.hypot(p.lx, p.ly, p.lz) + p.r);
    }
    m.corpos.push(c);
    return c;
  }

  function gira(q, x, y, z) {
    const [a, b, c, d] = q;
    const tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
    return [x + d * tx + b * tz - c * ty, y + d * ty + c * tx - a * tz, z + d * tz + a * ty - b * tx];
  }

  // rotação mais próxima (Müller 2016), partindo do quaternion anterior
  function encaixar(c, rig) {
    let cx = 0, cy = 0, cz = 0;
    for (const p of c.ps) { cx += p.x * p.w; cy += p.y * p.w; cz += p.z * p.w; }
    let a00 = 0, a01 = 0, a02 = 0, a10 = 0, a11 = 0, a12 = 0, a20 = 0, a21 = 0, a22 = 0;
    for (const p of c.ps) {
      const x = (p.x - cx) * p.w, y = (p.y - cy) * p.w, z = (p.z - cz) * p.w;
      a00 += x * p.lx; a01 += x * p.ly; a02 += x * p.lz;
      a10 += y * p.lx; a11 += y * p.ly; a12 += y * p.lz;
      a20 += z * p.lx; a21 += z * p.ly; a22 += z * p.lz;
    }
    const q = c.q;
    for (let it = 0; it < 3; it++) {
      const x = q[0], y = q[1], z = q[2], w = q[3];
      const r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w);
      const r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w);
      const r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
      let ox = r10 * a20 - r20 * a10 + r11 * a21 - r21 * a11 + r12 * a22 - r22 * a12;
      let oy = r20 * a00 - r00 * a20 + r21 * a01 - r01 * a21 + r22 * a02 - r02 * a22;
      let oz = r00 * a10 - r10 * a00 + r01 * a11 - r11 * a01 + r02 * a12 - r12 * a02;
      const den = Math.abs(r00 * a00 + r10 * a10 + r20 * a20 + r01 * a01 + r11 * a11 + r21 * a21 + r02 * a02 + r12 * a12 + r22 * a22) + 1e-9;
      ox /= den; oy /= den; oz /= den;
      const ang = Math.hypot(ox, oy, oz);
      if (ang < 1e-6) break;
      const s = Math.sin(ang / 2) / ang, dx = ox * s, dy = oy * s, dz = oz * s, dw = Math.cos(ang / 2);
      q[0] = dw * x + dx * w + dy * z - dz * y;
      q[1] = dw * y - dx * z + dy * w + dz * x;
      q[2] = dw * z + dx * y - dy * x + dz * w;
      q[3] = dw * w - dx * x - dy * y - dz * z;
      const n = Math.hypot(q[0], q[1], q[2], q[3]); q[0] /= n; q[1] /= n; q[2] /= n; q[3] /= n;
    }
    c.x = cx; c.y = cy; c.z = cz;
    // matriz uma vez por corpo (sem alocar nada por esfera)
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const m00 = 1 - 2 * (y * y + z * z), m01 = 2 * (x * y - z * w), m02 = 2 * (x * z + y * w);
    const m10 = 2 * (x * y + z * w), m11 = 1 - 2 * (x * x + z * z), m12 = 2 * (y * z - x * w);
    const m20 = 2 * (x * z - y * w), m21 = 2 * (y * z + x * w), m22 = 1 - 2 * (x * x + y * y);
    for (const p of c.ps) {
      p.x += (cx + m00 * p.lx + m01 * p.ly + m02 * p.lz - p.x) * rig;
      p.y += (cy + m10 * p.lx + m11 * p.ly + m12 * p.lz - p.y) * rig;
      p.z += (cz + m20 * p.lx + m21 * p.ly + m22 * p.lz - p.z) * rig;
    }
  }

  function empurra(p, nx, ny, nz, pen, atrito) {
    p.x += nx * pen; p.y += ny * pen; p.z += nz * pen;
    const vx = p.x - p.px, vy = p.y - p.py, vz = p.z - p.pz, vn = vx * nx + vy * ny + vz * nz;
    const tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz, t = Math.hypot(tx, ty, tz);
    if (t > 1e-9) { const f = Math.min(1, (pen * atrito) / t); p.x -= tx * f; p.y -= ty * f; p.z -= tz * f; }
  }

  function cenario(m, p) {
    const L = m.lim, b = m.buraco, r = p.r;
    const dentro = p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
    if (!dentro) {
      if (p.y < r) {
        if (p.y > -0.6) { // chão
          const v = p.y - p.py;
          empurra(p, 0, 1, 0, r - p.y, 0.6);
          if (m.quique && v < -0.03) p.py = p.y + v * m.quique;
        }
      }
    } else if (p.y < 0.2) { // dentro do buraco: as bordas seguram de lado
      if (p.x > b.x1 - r) p.x = b.x1 - r;
      if (p.z < b.z0 + r) p.z = b.z0 + r;
    }
    if (p.x < -L.x + r) empurra(p, 1, 0, 0, -L.x + r - p.x, 0.2);
    if (p.x > L.x - r) empurra(p, -1, 0, 0, p.x - (L.x - r), 0.2);
    if (p.z < -L.z + r) empurra(p, 0, 0, 1, -L.z + r - p.z, 0.2);
    if (p.z > L.z - r) empurra(p, 0, 0, -1, p.z - (L.z - r), 0.2);
    // muretas de acrílico: segmentos verticais com altura h
    for (const s of m.paredes) {
      const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
      const t = Math.max(0, Math.min(1, ((p.x - s.x0) * ex + (p.z - s.z0) * ez) / (ex * ex + ez * ez)));
      const qx = s.x0 + ex * t, qz = s.z0 + ez * t, qy = Math.max(0, Math.min(s.h, p.y));
      const dx = p.x - qx, dy = p.y - qy, dz = p.z - qz, d = Math.hypot(dx, dy, dz), R = r + 0.08;
      if (d < R && d > 1e-6) empurra(p, dx / d, dy / d, dz / d, R - d, 0.2);
    }
  }

  function passo(m) {
    const cs = m.corpos, g = G * DT * DT;
    for (const c of cs) {
      for (const p of c.ps) {
        let vx = (p.x - p.px) * 0.998, vy = (p.y - p.py) * 0.998, vz = (p.z - p.pz) * 0.998;
        const v2 = vx * vx + vy * vy + vz * vz;
        if (v2 < 2e-5 && !c.preso) { vx *= 0.9; vz *= 0.9; vy *= 0.96; }
        else if (v2 > 0.09) { const k = 0.3 / Math.sqrt(v2); vx *= k; vy *= k; vz *= k; }
        p.px = p.x; p.py = p.y; p.pz = p.z;
        p.x += vx; p.y += vy - g; p.z += vz;
      }
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < cs.length; i++) {
        const a = cs[i];
        for (let j = i + 1; j < cs.length; j++) {
          const b = cs[j];
          if (a.preso && b.preso) continue;
          const ex = a.x - b.x, ey = a.y - b.y, ez = a.z - b.z, R = a.raio + b.raio;
          if (ex * ex + ey * ey + ez * ez > R * R) continue;
          for (const p of a.ps) {
            for (const q of b.ps) {
              const dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, rr = p.r + q.r, d2 = dx * dx + dy * dy + dz * dz;
              if (d2 >= rr * rr || d2 < 1e-9) continue;
              const d = Math.sqrt(d2), pen = (rr - d) * 0.9, nx = dx / d, ny = dy / d, nz = dz / d;
              // o que está preso na garra quase não cede
              const wa = a.preso ? 0.1 : 1 / a.massa, wb = b.preso ? 0.1 : 1 / b.massa, s = pen / (wa + wb);
              empurra(p, nx, ny, nz, s * wa, 0.35);
              empurra(q, -nx, -ny, -nz, s * wb, 0.35);
            }
          }
        }
        for (const p of a.ps) {
          for (const s of m.solidos) { // esferas da garra, empurram e não cedem
            if (a.preso) break;
            const dx = p.x - s.x, dy = p.y - s.y, dz = p.z - s.z, rr = p.r + s.r, d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < rr * rr && d2 > 1e-9) { const d = Math.sqrt(d2), pen = Math.min(0.05, rr - d); empurra(p, dx / d, dy / d, dz / d, pen, 0.1); }
          }
          cenario(m, p);
        }
      }
      for (const c of cs) encaixar(c, 1);
    }
    for (let i = cs.length - 1; i >= 0; i--) {
      const c = cs[i];
      if (c.y < -1.6) { cs.splice(i, 1); m.saidos.push(c); }
    }
  }

  // velocidade média do corpo (unidades por segundo)
  function rapidez(c) {
    let s = 0;
    for (const p of c.ps) s += Math.hypot(p.x - p.px, p.y - p.py, p.z - p.pz) * p.w;
    return s / DT;
  }

  const Fisica = { G, DT, criar, corpo, passo, gira, rapidez };
  if (typeof module !== 'undefined') module.exports = Fisica; else raiz.Fisica = Fisica;
})(this);
